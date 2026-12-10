/**
 * Consent-based visitor tracking: the website only calls this after the visitor accepts cookies.
 * Raw IP addresses are never stored, only a salted hash plus the city/country looked up offline.
 */
const crypto = require('crypto');
const config = require('../config');
const { rows, row, run } = require('../db');

let geoip;
function lookup(ip) {
  if (geoip === undefined) {
    try { geoip = require('geoip-lite'); } catch { geoip = null; }
  }
  return geoip?.lookup(ip) || null;
}

const validVisitorId = (v) => typeof v === 'string' && /^[a-f0-9]{32}$/.test(v);
const BOT = /bot|crawl|spider|slurp|facebookexternalhit|preview|headless/i;

function parseAgent(ua) {
  const device = /iPad|Tablet/i.test(ua) ? 'tablet' : /Mobi|Android|iPhone/i.test(ua) ? 'mobile' : 'desktop';
  const browser = /Edg\//.test(ua) ? 'Edge' : /OPR\//.test(ua) ? 'Opera' : /Chrome\//.test(ua) ? 'Chrome' : /Firefox\//.test(ua) ? 'Firefox' : /Safari\//.test(ua) ? 'Safari' : 'Other';
  return { device, browser };
}

/** Returns the pageview id, or null for bots. */
async function recordPageview({ visitorId, path, title, referrer, ua, ip, language }) {
  if (BOT.test(ua)) return null;
  const ownHost = new URL(config.siteUrl).host.replace(/^www\./, '');
  const ref = referrer && !String(referrer).includes(ownHost) ? String(referrer).slice(0, 255) : null;
  const g = lookup(ip);
  const { device, browser } = parseAgent(ua);
  // A new visit is counted when the last activity is over 30 minutes old.
  await run(
    `INSERT INTO web_visitors (id,country,region,city,device,browser,language,ip_hash,first_referrer) VALUES (?,?,?,?,?,?,?,?,?)
     ON DUPLICATE KEY UPDATE visits = visits + (last_seen < UTC_TIMESTAMP() - INTERVAL 30 MINUTE), last_seen=UTC_TIMESTAMP()`,
    [visitorId, g?.country || null, g?.region || null, g?.city || null, device, browser, String(language || '').slice(0, 20) || null,
      ip ? crypto.createHash('sha256').update(`${config.jwtSecret}|${ip}`).digest('hex') : null, ref]);
  const r = await run('INSERT INTO web_pageviews (visitor_id,path,title,referrer) VALUES (?,?,?,?)', [visitorId, path.slice(0, 300), String(title || '').slice(0, 200) || null, ref]);
  return r.insertId;
}

const recordDuration = (visitorId, id, seconds) =>
  run('UPDATE web_pageviews SET seconds=? WHERE id=? AND visitor_id=?', [Math.max(0, Math.min(3600, Math.round(seconds) || 0)), Number(id) || 0, visitorId]);

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const like = (s) => `%${s.replace(/[\\%_]/g, (m) => `\\${m}`)}%`;
const text = (v, n) => (typeof v === 'string' ? v.trim().slice(0, n) : '');

/** Pure, so it can be tested. Every value is validated and bound as a parameter. Dates are Bangkok days. */
function buildVisitorWhere(f = {}) {
  const w = [];
  const p = [];
  const col = f.basis === 'first' ? 'v.first_seen' : 'v.last_seen';
  const at = (d, time) => (typeof d === 'string' && DAY.test(d) ? new Date(`${d}T${time}+07:00`) : null);
  const from = at(f.from, '00:00:00');
  const to = at(f.to, '23:59:59');
  if (from && !Number.isNaN(+from)) { w.push(`${col} >= ?`); p.push(from); }
  if (to && !Number.isNaN(+to)) { w.push(`${col} <= ?`); p.push(to); }
  if (text(f.country, 8)) { w.push('v.country = ?'); p.push(text(f.country, 8)); }
  if (text(f.city, 120)) { w.push('v.city = ?'); p.push(text(f.city, 120)); }
  if (['desktop', 'mobile', 'tablet'].includes(f.device)) { w.push('v.device = ?'); p.push(f.device); }
  if (text(f.language, 5)) { w.push('v.language LIKE ?'); p.push(`${text(f.language, 5)}%`); }
  const intents = { hot: 'v.ai_score >= 70', warm: 'v.ai_score >= 40 AND v.ai_score < 70', cold: 'v.ai_score < 40', none: 'v.ai_score IS NULL' };
  if (Object.hasOwn(intents, f.intent || '')) w.push(intents[f.intent]);
  if (f.lead === 'yes') w.push('v.lead_id IS NOT NULL');
  else if (f.lead === 'no') w.push('v.lead_id IS NULL');
  if (f.returning === '1') w.push('v.visits >= 2');
  if (text(f.page, 80)) { w.push('EXISTS (SELECT 1 FROM web_pageviews pv WHERE pv.visitor_id = v.id AND pv.path LIKE ?)'); p.push(like(text(f.page, 80))); }
  if (text(f.q, 80)) {
    const l = like(text(f.q, 80));
    w.push('(v.city LIKE ? OR v.region LIKE ? OR l.name LIKE ? OR v.first_referrer LIKE ?)');
    p.push(l, l, l, l);
  }
  const orders = { last: 'v.last_seen DESC', first: 'v.first_seen DESC', visits: 'v.visits DESC, v.last_seen DESC', pages: 'pages DESC, v.last_seen DESC', score: 'v.ai_score DESC, v.last_seen DESC' };
  return { where: w.length ? `WHERE ${w.join(' AND ')}` : '', params: p, order: Object.hasOwn(orders, f.sort || '') ? orders[f.sort] : orders.last };
}

const VISITOR = 'SELECT v.*, l.name lead_name, (SELECT COUNT(*) FROM web_pageviews p WHERE p.visitor_id=v.id) pages FROM web_visitors v LEFT JOIN web_leads l ON l.id=v.lead_id';
const publicVisitor = ({ ip_hash, ...v }) => ({ ...v, pages: Number(v.pages) });

async function listVisitors(query) {
  const { where, params, order } = buildVisitorWhere(query);
  const pageSize = Math.max(10, Math.min(200, Math.floor(Number(query.size)) || 25));
  const page = Math.max(1, Math.floor(Number(query.pageNo)) || 1);
  const [visitors, count] = await Promise.all([
    rows(`${VISITOR} ${where} ORDER BY ${order} LIMIT ${pageSize} OFFSET ${(page - 1) * pageSize}`, params),
    row(`SELECT COUNT(*) n FROM web_visitors v LEFT JOIN web_leads l ON l.id=v.lead_id ${where}`, params),
  ]);
  return { visitors: visitors.map(publicVisitor), total: Number(count.n), page, pageSize };
}

async function filterOptions() {
  const [countries, cities, languages] = await Promise.all([
    rows('SELECT country, COUNT(*) n FROM web_visitors WHERE country IS NOT NULL GROUP BY country ORDER BY n DESC'),
    rows('SELECT city, country, COUNT(*) n FROM web_visitors WHERE city IS NOT NULL GROUP BY city, country ORDER BY n DESC LIMIT 300'),
    rows("SELECT LEFT(language,2) lang, COUNT(*) n FROM web_visitors WHERE language IS NOT NULL AND language <> '' GROUP BY lang ORDER BY n DESC LIMIT 20"),
  ]);
  return { countries, cities, languages };
}

async function getVisitor(id) {
  const v = await row(`${VISITOR} WHERE v.id=?`, [id]);
  return v ? publicVisitor(v) : null;
}
const visitorPages = (id, limit = 200) =>
  rows(`SELECT id,path,title,referrer,seconds,created_at FROM web_pageviews WHERE visitor_id=? ORDER BY created_at DESC, id DESC LIMIT ${Number(limit)}`, [id]);

async function trafficStats() {
  const count = async (sql) => Number((await row(sql)).n);
  return {
    today: await count('SELECT COUNT(DISTINCT visitor_id) n FROM web_pageviews WHERE created_at > (UTC_TIMESTAMP() - INTERVAL 1 DAY)'),
    week: await count('SELECT COUNT(DISTINCT visitor_id) n FROM web_pageviews WHERE created_at > (UTC_TIMESTAMP() - INTERVAL 7 DAY)'),
    total: await count('SELECT COUNT(*) n FROM web_visitors'),
    cities: await rows('SELECT city,country,COUNT(*) n FROM web_visitors WHERE city IS NOT NULL GROUP BY city,country ORDER BY n DESC LIMIT 8'),
    top: await rows('SELECT path, COUNT(*) n FROM web_pageviews WHERE created_at > (UTC_TIMESTAMP() - INTERVAL 30 DAY) GROUP BY path ORDER BY n DESC LIMIT 10'),
  };
}

module.exports = { validVisitorId, parseAgent, buildVisitorWhere, recordPageview, recordDuration, listVisitors, filterOptions, getVisitor, visitorPages, trafficStats };
