/** Website chat sessions. The browser holds a random token; only its hash is stored. */
const crypto = require('crypto');
const { rows, row, run } = require('../db');
const { HttpError } = require('../utils/http');
const { oneLine, isEmail } = require('../utils/text');
const { createLead } = require('./leads.service');
const { notify, adminLink } = require('./notify.service');
const { scoreLead, describeProfile } = require('./scoring');

const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');
const parse = (v) => (typeof v === 'string' ? JSON.parse(v) : v || {});

async function createSession(b, visitorId) {
  const name = oneLine(b.name, 120);
  const phone = oneLine(b.phone, 60);
  const email = oneLine(b.email, 190).toLowerCase();
  if (name.length < 2) throw new HttpError(422, 'Enter your name.');
  if (!phone && !email) throw new HttpError(422, 'Enter a phone number or an email.');
  if (phone && !/^\+?[\d\s\-().]{6,25}$/.test(phone)) throw new HttpError(422, 'Enter a valid phone number.');
  if (email && !isEmail(email)) throw new HttpError(422, 'Enter a valid email.');
  if (b.consent !== true) throw new HttpError(422, 'Please agree to the privacy notice.');
  // A returning person continues their open lead instead of creating a duplicate.
  const existing = await row(
    `SELECT id FROM web_leads WHERE status NOT IN ('won','lost') AND created_at > (UTC_TIMESTAMP() - INTERVAL 60 DAY)
       AND ((? <> '' AND phone=?) OR (? <> '' AND email=?)) ORDER BY id DESC LIMIT 1`, [phone, phone, email, email]);
  const leadId = existing?.id ?? (await createLead({ name, phone, email, message: 'Started a chat with Clario Assistant on the website.', topic: 'Clario Assistant chat', source: 'ai-chat', visitorId }));
  const token = crypto.randomBytes(32).toString('hex');
  await run('INSERT INTO web_chat_sessions (token_hash,visitor_id,name,phone,email,lead_id) VALUES (?,?,?,?,?,?)', [sha(token), visitorId, name, phone, email, leadId]);
  return { token, name };
}

async function getSession(token) {
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
  const s = await row('SELECT * FROM web_chat_sessions WHERE token_hash=?', [sha(token)]);
  return s ? { ...s, profile: parse(s.profile) } : null;
}

const history = (sessionId, limit = 30) =>
  rows('SELECT role,content,created_at FROM (SELECT id,role,content,created_at FROM web_chat_messages WHERE session_id=? ORDER BY id DESC LIMIT ?) t ORDER BY id', [sessionId, limit]);

async function addMessage(sessionId, role, content) {
  await run('INSERT INTO web_chat_messages (session_id,role,content) VALUES (?,?,?)', [sessionId, role, content.slice(0, 6000)]);
  await run('UPDATE web_chat_sessions SET last_active=UTC_TIMESTAMP(), user_msgs = user_msgs + ? WHERE id=?', [role === 'user' ? 1 : 0, sessionId]);
}

/** Merges new facts, re-scores, copies the result to the lead and alerts managers when it turns hot. */
async function updateProfile(session, patch, viewingRequested = false) {
  const profile = { ...session.profile, ...Object.fromEntries(Object.entries(patch).filter(([, v]) => v !== undefined && v !== '')) };
  if (patch.products) profile.products = [...new Set([...(session.profile.products || []), ...patch.products])].slice(0, 8);
  const lead = session.lead_id ? await row('SELECT viewing_date FROM web_leads WHERE id=?', [session.lead_id]) : null;
  const { score, temperature } = scoreLead(profile, {
    userMsgs: session.user_msgs, hasPhone: Boolean(session.phone), hasEmail: Boolean(session.email), viewingRequested: viewingRequested || Boolean(lead?.viewing_date),
  });
  await run('UPDATE web_chat_sessions SET profile=?, score=?, temperature=? WHERE id=?', [JSON.stringify(profile), score, temperature, session.id]);
  if (session.lead_id) await run('UPDATE web_leads SET ai_score=?, ai_temperature=?, ai_profile=? WHERE id=?', [score, temperature, JSON.stringify(profile), session.lead_id]);
  if (temperature === 'hot' && session.temperature !== 'hot' && session.lead_id) {
    await notify({ kind: 'hot-lead', leadId: session.lead_id, title: `Hot lead: ${session.name} (score ${score})`, body: [`Phone: ${session.phone || '-'}`, `Email: ${session.email || '-'}`, '', ...describeProfile(profile), '', `Open lead: ${adminLink(session.lead_id)}`].join('\n') });
  }
  Object.assign(session, { profile, score, temperature });
}

const transcript = (leadId) => rows(
  'SELECT m.id,m.role,m.content,m.created_at FROM web_chat_messages m JOIN web_chat_sessions s ON s.id=m.session_id WHERE s.lead_id=? ORDER BY m.id LIMIT 400', [leadId]);

const stats = async () => {
  const s = await row("SELECT (SELECT COUNT(*) FROM web_chat_sessions) sessions, (SELECT COUNT(*) FROM web_chat_sessions WHERE temperature='hot') hot, (SELECT COUNT(*) FROM web_chat_messages) messages");
  return { sessions: Number(s.sessions), hot: Number(s.hot), messages: Number(s.messages) };
};
const recentSessions = () => rows('SELECT id,name,lead_id,score,temperature,user_msgs,last_active FROM web_chat_sessions ORDER BY last_active DESC LIMIT 15');

module.exports = { createSession, getSession, history, addMessage, updateProfile, transcript, stats, recentSessions };
