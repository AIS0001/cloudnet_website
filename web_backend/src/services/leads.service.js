/** Leads, follow-ups and viewings. Admins and managers see every lead; staff see only leads assigned to them. */
const { rows, row, run } = require('../db');
const { HttpError } = require('../utils/http');
const { str, oneLine, isEmail } = require('../utils/text');
const { bangkokToday } = require('../utils/dates');
const { notify, adminLink } = require('./notify.service');
const { isManager } = require('./users.service');
const { PRODUCTS } = require('../data/products');
const meta = require('./meta.service');

const STATUSES = ['new', 'contacted', 'viewing', 'negotiation', 'won', 'lost'];
const KINDS = ['call', 'whatsapp', 'email', 'meeting', 'viewing', 'note'];
const MANUAL_SOURCES = ['existing-customer', 'walk-in', 'phone', 'line', 'facebook', 'referral', 'other'];
const MANUAL_STATUSES = ['new', 'contacted', 'viewing', 'negotiation', 'won'];

const SELECT = `SELECT l.*, u.name assignee_name,
  (SELECT MIN(f.due_at) FROM web_lead_followups f WHERE f.lead_id=l.id AND f.done_at IS NULL AND f.due_at IS NOT NULL) next_due
  FROM web_leads l LEFT JOIN web_users u ON u.id=l.assigned_to`;

const addSystemNote = (leadId, userId, note) =>
  run("INSERT INTO web_lead_followups (lead_id,user_id,kind,note,done_at) VALUES (?,?, 'system', ?, UTC_TIMESTAMP())", [leadId, userId, note]);

/** A lead from the website (contact form, reseller form, chat). Waits for a manager to assign it. */
async function createLead(input) {
  const lead = {
    name: oneLine(input.name, 120), company: oneLine(input.company, 150) || null, email: oneLine(input.email, 190), phone: oneLine(input.phone, 60),
    message: str(input.message, 4000), topic: oneLine(input.topic, 160) || null, product: oneLine(input.product, 200) || null,
    page_url: oneLine(input.pageUrl, 300) || null, source: oneLine(input.source, 30) || 'website', visitor_id: input.visitorId || null,
  };
  const { insertId: id } = await run('INSERT INTO web_leads SET ?', [lead]);
  await addSystemNote(id, null, 'Lead received. Waiting to be assigned.');
  if (lead.visitor_id) await run('UPDATE web_visitors SET lead_id=? WHERE id=?', [id, lead.visitor_id]);
  await notify({
    kind: 'lead', leadId: id, title: `New enquiry: ${lead.name}`,
    body: [`Phone: ${lead.phone || '-'}`, `Email: ${lead.email || '-'}`, `About: ${lead.product || lead.topic || 'general enquiry'}`, '', lead.message.slice(0, 600), '', `Open lead: ${adminLink(id)}`].join('\n'),
  });
  meta.sendStage({ ...lead, id }, 'new'); // fire and forget
  return id;
}

async function listLeads(user, f = {}, limit = 500) {
  const where = [];
  const p = [];
  if (!isManager(user)) { where.push('l.assigned_to=?'); p.push(user.id); }
  else if (f.assignee === 'none') where.push('l.assigned_to IS NULL');
  else if (Number(f.assignee)) { where.push('l.assigned_to=?'); p.push(Number(f.assignee)); }
  if (STATUSES.includes(f.status)) { where.push('l.status=?'); p.push(f.status); }
  else if (f.status === 'open') where.push("l.status NOT IN ('won','lost')");
  if (f.q) {
    where.push('(l.name LIKE ? OR l.company LIKE ? OR l.email LIKE ? OR l.phone LIKE ? OR l.product LIKE ?)');
    p.push(...Array(5).fill(`%${String(f.q).slice(0, 80)}%`));
  }
  if (['hot', 'warm', 'cold'].includes(f.temp)) { where.push('l.ai_temperature=?'); p.push(f.temp); }
  if (f.overdue === '1') where.push('EXISTS (SELECT 1 FROM web_lead_followups f WHERE f.lead_id=l.id AND f.done_at IS NULL AND f.due_at < UTC_TIMESTAMP())');
  const order = f.sort === 'score' ? 'l.ai_score DESC, ' : '';
  return rows(`${SELECT} ${where.length ? `WHERE ${where.join(' AND ')}` : ''} ORDER BY ${order}l.created_at DESC, l.id DESC LIMIT ${Number(limit)}`, p);
}

/** Throws 404 both for missing leads and for leads this user may not see. */
async function getLead(user, id) {
  const l = await row(`${SELECT} WHERE l.id=?`, [Number(id) || 0]);
  if (!l || (!isManager(user) && l.assigned_to !== user.id)) throw new HttpError(404, 'Lead not found.');
  return l;
}

const followupsFor = (leadId) => rows(
  'SELECT f.*, u.name user_name FROM web_lead_followups f LEFT JOIN web_users u ON u.id=f.user_id WHERE f.lead_id=? ORDER BY COALESCE(f.done_at, f.created_at) DESC, f.id DESC', [leadId]);
const interestsFor = (leadId) => rows('SELECT ref,title,url FROM web_lead_interests WHERE lead_id=? ORDER BY title', [leadId]);

/** Replaces the customer's list. `refs` are product refs; `custom` is free text, one item per line. */
async function saveInterests(leadId, refs, custom) {
  const wanted = PRODUCTS.filter((p) => Array.isArray(refs) && refs.includes(p.ref)).map((p) => ({ ref: p.ref, title: p.title, url: p.url }));
  str(custom, 4000).split(/\r?\n/).map((s) => oneLine(s, 200)).filter(Boolean).slice(0, 20)
    .forEach((title, n) => wanted.push({ ref: `custom:${n}`, title, url: null }));
  await run('DELETE FROM web_lead_interests WHERE lead_id=?', [leadId]);
  for (const w of wanted) await run('INSERT INTO web_lead_interests (lead_id,ref,title,url) VALUES (?,?,?,?)', [leadId, w.ref, w.title, w.url]);
  // Keep the one-line "interest" shown in the list in step for customers typed in by staff.
  const summary = wanted.length ? `${wanted[0].title}${wanted.length > 1 ? ` +${wanted.length - 1} more` : ''}`.slice(0, 200) : null;
  await run('UPDATE web_leads SET product=? WHERE id=? AND source IN (?)', [summary, leadId, MANUAL_SOURCES]);
}

async function createManualLead(user, b) {
  const name = oneLine(b.name, 120);
  const phone = oneLine(b.phone, 60);
  const email = oneLine(b.email, 190);
  if (name.length < 2) throw new HttpError(400, 'Enter the customer’s name.');
  if (!phone && !email) throw new HttpError(400, 'Enter a phone number or an email address.');
  if (email && !isEmail(email)) throw new HttpError(400, 'Enter a valid email address.');
  const digits = phone.replace(/\D/g, '');
  if (phone && digits.length < 7) throw new HttpError(400, 'That phone number looks too short.');
  if (!b.allowDuplicate) {
    // The same person typed twice is the usual mistake when entering an old customer list.
    const dup = await row(
      `SELECT id,name FROM web_leads WHERE (? <> '' AND email=?) OR (? <> '' AND REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(phone,' ',''),'-',''),'+',''),'(',''),')','')=?) LIMIT 1`,
      [email, email, digits, digits]);
    if (dup) throw new HttpError(409, `${dup.name} already has this phone number or email.`, { duplicate: dup });
  }
  const assignee = Number(b.assignedTo) || null;
  if (assignee && !(await row('SELECT id FROM web_users WHERE id=? AND active=1', [assignee]))) throw new HttpError(400, 'Choose an active staff member.');
  const status = MANUAL_STATUSES.includes(b.status) ? b.status : 'new';
  const dealValue = status === 'won' ? Math.max(0, Math.round(Number(b.dealValue) || 0)) || null : null;
  const { insertId: id } = await run('INSERT INTO web_leads SET ?', [{
    name, company: oneLine(b.company, 150) || null, email, phone, message: str(b.notes, 4000), topic: oneLine(b.topic, 160) || null,
    source: MANUAL_SOURCES.includes(b.source) ? b.source : 'other', status, assigned_to: assignee, deal_value: dealValue, closed_at: status === 'won' ? new Date() : null,
  }]);
  await saveInterests(id, b.refs, b.custom);
  await addSystemNote(id, user.id, `Customer added manually by ${user.name}.`);
  if (assignee && assignee !== user.id) {
    await notify({ userId: assignee, kind: 'assigned', leadId: id, title: `Customer assigned to you: ${name}`, body: `${user.name} added a customer and assigned them to you.\n\nPhone: ${phone || '-'}\nEmail: ${email || '-'}\n\nOpen: ${adminLink(id)}` });
  }
  // Manually entered customers are not ad leads, so only report them once they reach a later stage.
  if (status !== 'new') meta.sendStage({ id, name, email, phone }, status, { value: dealValue });
  return id;
}

async function setStatus(user, id, b) {
  const status = String(b.status ?? '');
  if (!STATUSES.includes(status)) throw new HttpError(400, 'Unknown status.');
  const lead = await getLead(user, id);
  const dealValue = status === 'won' ? Math.max(0, Math.round(Number(b.dealValue) || 0)) || null : null;
  if (status === 'won' && !dealValue) throw new HttpError(400, 'Enter the deal value to mark a lead as won.');
  const lostReason = status === 'lost' ? oneLine(b.lostReason, 255) || null : null;
  const closed = status === 'won' || status === 'lost';
  const closedAt = !closed ? null : lead.closed_at && lead.status === status ? lead.closed_at : new Date();
  await run('UPDATE web_leads SET status=?, deal_value=?, lost_reason=?, closed_at=? WHERE id=?', [status, dealValue, lostReason, closedAt, lead.id]);
  if (lead.status !== status) {
    await addSystemNote(lead.id, user.id, `Status changed: ${lead.status} → ${status}${dealValue ? ` (THB ${dealValue.toLocaleString('en-US')})` : ''}${lostReason ? ` – ${lostReason}` : ''}`);
    meta.sendStage(lead, status, { value: dealValue });
  }
  if (closed) await run("UPDATE web_lead_followups SET done_at=UTC_TIMESTAMP() WHERE lead_id=? AND done_at IS NULL AND kind<>'system'", [lead.id]);
}

async function assignLead(user, id, toUserId) {
  if (!isManager(user)) throw new HttpError(403, 'Only a manager can assign leads.');
  const lead = await getLead(user, id);
  const to = Number(toUserId) || null;
  if (lead.assigned_to === to) return;
  const target = to ? await row('SELECT name FROM web_users WHERE id=? AND active=1', [to]) : null;
  if (to && !target) throw new HttpError(400, 'Choose an active staff member.');
  await run('UPDATE web_leads SET assigned_to=? WHERE id=?', [to, lead.id]);
  await run("UPDATE web_lead_followups SET user_id=? WHERE lead_id=? AND done_at IS NULL AND kind<>'system'", [to, lead.id]);
  await addSystemNote(lead.id, user.id, to ? `Assigned to ${target.name}` : 'Unassigned');
  if (!to) return;
  const open = ['won', 'lost'].includes(lead.status) ? false : !lead.next_due;
  // Nothing planned yet: give the new owner a first task so the lead is not forgotten.
  if (open) await run("INSERT INTO web_lead_followups (lead_id,user_id,kind,note,due_at) VALUES (?,?, 'call', 'First contact', UTC_TIMESTAMP() + INTERVAL 1 DAY)", [lead.id, to]);
  if (to !== user.id) {
    await notify({ userId: to, kind: 'assigned', leadId: lead.id, title: `Lead assigned to you: ${lead.name}`, body: `${user.name} assigned you a lead.\n\nPhone: ${lead.phone || '-'}\nEmail: ${lead.email || '-'}\nInterest: ${lead.product || lead.topic || 'general enquiry'}\n\nOpen lead: ${adminLink(lead.id)}` });
  }
}

async function addFollowup(user, leadId, b) {
  const lead = await getLead(user, leadId);
  const note = str(b.note, 2000);
  if (!note) throw new HttpError(400, 'Write a note.');
  const kind = KINDS.includes(b.kind) ? b.kind : 'note';
  const due = b.dueAt ? new Date(b.dueAt) : null;
  if (due && Number.isNaN(+due)) throw new HttpError(400, 'Invalid due date.');
  await run('INSERT INTO web_lead_followups (lead_id,user_id,kind,note,due_at,done_at) VALUES (?,?,?,?,?,?)', [lead.id, user.id, kind, note, due, due ? null : new Date()]);
  // Logging a contact with a brand-new lead moves it forward.
  if (lead.status === 'new' && kind !== 'note' && !due) await setStatus(user, lead.id, { status: 'contacted' });
}

async function completeFollowup(user, followupId, outcome) {
  const f = await row('SELECT id,lead_id FROM web_lead_followups WHERE id=? AND done_at IS NULL', [Number(followupId) || 0]);
  if (!f) throw new HttpError(404, 'Follow-up not found or already done.');
  await getLead(user, f.lead_id);
  const result = oneLine(outcome, 500);
  await run('UPDATE web_lead_followups SET done_at=UTC_TIMESTAMP(), note=CONCAT(note, ?) WHERE id=?', [result ? ` — ${result}` : '', f.id]);
}

/** Open follow-ups the user is responsible for; managers can ask for the whole team. */
function dueFollowups(user, all = false) {
  const mine = !all || !isManager(user);
  return rows(
    `SELECT f.*, l.name lead_name, l.status lead_status, l.phone lead_phone, u.name user_name FROM web_lead_followups f
     JOIN web_leads l ON l.id=f.lead_id LEFT JOIN web_users u ON u.id=f.user_id
     WHERE f.done_at IS NULL AND f.due_at IS NOT NULL AND l.status NOT IN ('won','lost') ${mine ? 'AND f.user_id=?' : ''}
     ORDER BY f.due_at ASC LIMIT 500`,
    mine ? [user.id] : []);
}

/** Sets or clears a lead's viewing (product demo / site visit). */
async function setViewing(user, id, b) {
  const lead = await getLead(user, id);
  const date = String(b.date ?? '');
  const time = String(b.time ?? '');
  if (!date) {
    await run('UPDATE web_leads SET viewing_date=NULL, viewing_time=NULL WHERE id=?', [lead.id]);
    await addSystemNote(lead.id, user.id, 'Viewing cancelled.');
    return;
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date)) || date < bangkokToday()) throw new HttpError(400, 'Choose today or a later date.');
  if (time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) throw new HttpError(400, 'Invalid time.');
  await run("UPDATE web_leads SET viewing_date=?, viewing_time=?, status=IF(status IN ('new','contacted'),'viewing',status) WHERE id=?", [date, time || null, lead.id]);
  await addSystemNote(lead.id, user.id, `Viewing scheduled: ${date}${time ? ` at ${time}` : ''} (Bangkok time).`);
}

function upcomingViewings(user) {
  const all = isManager(user);
  return rows(
    `SELECT l.id,l.name,l.company,l.phone,l.viewing_date,l.viewing_time,l.product,l.status,l.ai_temperature,l.ai_score,u.name assignee_name
     FROM web_leads l LEFT JOIN web_users u ON u.id=l.assigned_to
     WHERE l.viewing_date >= ? AND l.status NOT IN ('won','lost') ${all ? '' : 'AND l.assigned_to=?'}
     ORDER BY l.viewing_date, l.viewing_time LIMIT 200`,
    all ? [bangkokToday()] : [bangkokToday(), user.id]);
}

async function leadStats(user) {
  const mine = isManager(user) ? '' : 'AND assigned_to=?';
  const p = mine ? [user.id] : [];
  const grouped = await rows(`SELECT status, COUNT(*) n, SUM(deal_value) value FROM web_leads WHERE 1=1 ${mine} GROUP BY status`, p);
  const byStatus = Object.fromEntries(grouped.map((x) => [x.status, Number(x.n)]));
  const count = async (sql) => Number((await row(sql, p)).n);
  const won = byStatus.won || 0;
  const lost = byStatus.lost || 0;
  return {
    total: grouped.reduce((s, x) => s + Number(x.n), 0),
    byStatus,
    won,
    winRate: won + lost ? Math.round((won / (won + lost)) * 100) : null,
    revenue: Number(grouped.find((x) => x.status === 'won')?.value || 0),
    last30: await count(`SELECT COUNT(*) n FROM web_leads WHERE created_at > (UTC_TIMESTAMP() - INTERVAL 30 DAY) ${mine}`),
    hot: await count(`SELECT COUNT(*) n FROM web_leads WHERE ai_temperature='hot' AND status NOT IN ('won','lost') ${mine}`),
    overdue: await count(`SELECT COUNT(*) n FROM web_leads WHERE status NOT IN ('won','lost') ${mine}
      AND EXISTS (SELECT 1 FROM web_lead_followups f WHERE f.lead_id=web_leads.id AND f.done_at IS NULL AND f.due_at < UTC_TIMESTAMP())`),
  };
}

const teamPerformance = async () => (await rows(
  `SELECT u.id,u.name,u.role, COUNT(l.id) total,
     COALESCE(SUM(l.status NOT IN ('won','lost')),0) open_count, COALESCE(SUM(l.status='won'),0) won,
     COALESCE(SUM(l.status='lost'),0) lost, COALESCE(SUM(l.deal_value),0) revenue
   FROM web_users u LEFT JOIN web_leads l ON l.assigned_to=u.id WHERE u.active=1 GROUP BY u.id,u.name,u.role ORDER BY won DESC, total DESC`))
  .map((t) => ({ id: t.id, name: t.name, role: t.role, total: Number(t.total), open: Number(t.open_count), won: Number(t.won), lost: Number(t.lost), revenue: Number(t.revenue) }));

module.exports = {
  STATUSES, KINDS, MANUAL_SOURCES, createLead, createManualLead, listLeads, getLead, followupsFor, interestsFor, saveInterests,
  setStatus, assignLead, addFollowup, completeFollowup, dueFollowups, setViewing, upcomingViewings, leadStats, teamPerformance, addSystemNote,
};
