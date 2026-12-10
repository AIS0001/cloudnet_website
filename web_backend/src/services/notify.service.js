/** Staff notifications: always stored in the admin inbox; also emailed / posted to a webhook when configured. */
const config = require('../config');
const { rows, row, run } = require('../db');

const adminLink = (leadId) => `${config.adminUrl}/leads/${leadId}`;

async function recipients(userId) {
  if (userId) {
    const u = await row('SELECT email FROM web_users WHERE id=? AND active=1', [userId]);
    return u ? [u.email] : [];
  }
  const staff = await rows("SELECT email FROM web_users WHERE active=1 AND role IN ('admin','manager')");
  return [...new Set([...config.notifyEmailTo, ...staff.map((s) => s.email)])];
}

async function sendEmail(to, subject, text) {
  const s = config.smtp;
  if (!s.host || !s.user || !to.length) return;
  const nodemailer = require('nodemailer');
  await nodemailer.createTransport({ host: s.host, port: s.port, secure: s.secure, auth: { user: s.user, pass: s.password } })
    .sendMail({ from: s.from || s.user, to: to.join(', '), subject, text });
}

async function sendWebhook(title, body) {
  if (!config.notifyWebhookUrl) return;
  const text = `*${title}*\n${body}`;
  await fetch(config.notifyWebhookUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text, content: text }), signal: AbortSignal.timeout(8000) });
}

/** userId null = every admin and manager. A delivery failure never breaks the request that caused it. */
async function notify({ userId = null, kind, title, body, leadId = null }) {
  try {
    await run('INSERT INTO web_notifications (user_id,kind,title,body,lead_id) VALUES (?,?,?,?,?)', [userId, kind, title.slice(0, 200), body, leadId]);
  } catch (e) {
    console.error('[notify] inbox', e.message);
    return;
  }
  // Not awaited: a slow mail server must not delay the visitor.
  Promise.allSettled([recipients(userId).then((to) => sendEmail(to, title, body)), sendWebhook(title, body)])
    .then((r) => r.forEach((x) => x.status === 'rejected' && console.error('[notify] delivery', x.reason?.message)));
}

const scope = (u) => (u.role === 'staff' ? 'user_id=?' : '(user_id=? OR user_id IS NULL)');
const inbox = (u) => rows(`SELECT id,kind,title,body,lead_id,read_at,created_at FROM web_notifications WHERE ${scope(u)} ORDER BY id DESC LIMIT 100`, [u.id]);
const unreadCount = async (u) => Number((await row(`SELECT COUNT(*) n FROM web_notifications WHERE read_at IS NULL AND ${scope(u)}`, [u.id])).n);
const markAllRead = (u) => run(`UPDATE web_notifications SET read_at=UTC_TIMESTAMP() WHERE read_at IS NULL AND ${scope(u)}`, [u.id]);

module.exports = { notify, inbox, unreadCount, markAllRead, adminLink };
