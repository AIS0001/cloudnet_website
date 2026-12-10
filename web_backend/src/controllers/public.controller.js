/** Called by the public website. No sign-in, so everything is validated and rate limited. */
const config = require('../config');
const seo = require('../services/seo.service');
const aeo = require('../services/aeo.service');
const geo = require('../services/geo.service');
const company = require('../services/company.service');
const tracking = require('../services/tracking.service');
const leads = require('../services/leads.service');
const chat = require('../services/chat.service');
const agent = require('../services/agent.service');
const publish = require('../services/publish.service');
const { aiConfigured } = require('../services/ai.service');
const { wrap, HttpError } = require('../utils/http');
const { oneLine, str, isEmail } = require('../utils/text');

const visitorId = (v) => (tracking.validVisitorId(v) ? v : null);

exports.site = wrap(async (_req, res) => {
  const [s, a, g, c] = await Promise.all([seo.getSeo(), aeo.getAeo(), geo.getGeo(), company.getCompany()]);
  res.set('Cache-Control', 'public, max-age=60');
  res.json({
    seo: s,
    faqs: a.enabled ? a.faqs : [],
    entity: { name: g.entityName, description: g.entityDescription },
    company: c.saved ? c.details : null,
    chat: aiConfigured(),
  });
});

exports.track = wrap(async (req, res) => {
  const b = req.body || {};
  if (!visitorId(b.visitorId)) throw new HttpError(400, 'Invalid visitor.');
  if (b.id !== undefined) {
    await tracking.recordDuration(b.visitorId, b.id, b.seconds);
    return res.json({ ok: true });
  }
  if (typeof b.path !== 'string' || !b.path.startsWith('/') || seo.isPrivate(b.path)) throw new HttpError(400, 'Invalid page.');
  const id = await tracking.recordPageview({ visitorId: b.visitorId, path: b.path, title: b.title, referrer: b.referrer, language: b.language, ua: req.get('user-agent') || '', ip: req.ip });
  res.json({ ok: true, id });
});

exports.lead = wrap(async (req, res) => {
  const b = req.body || {};
  if (b.website) return res.json({ ok: true }); // honeypot field, filled in only by bots
  const name = oneLine(b.name, 120);
  const email = oneLine(b.email, 190);
  const phone = oneLine(b.phone, 60);
  if (name.length < 2 || (!phone && !email) || (email && !isEmail(email))) throw new HttpError(422, 'Please enter your name and a phone number or valid email.');
  await leads.createLead({
    name, email, phone, company: b.company, message: str(b.message, 4000), topic: b.topic, product: b.product, pageUrl: b.pageUrl,
    source: b.source === 'reseller' ? 'reseller' : 'contact-form', visitorId: visitorId(b.visitorId),
  });
  res.status(201).json({ ok: true });
});

exports.startChat = wrap(async (req, res) => {
  if (!aiConfigured()) throw new HttpError(503, 'The assistant is not available right now. Please use the contact page.');
  const b = req.body || {};
  if (b.website) throw new HttpError(422, 'Please check your details.');
  res.status(201).json(await chat.createSession(b, visitorId(b.visitorId)));
});

exports.chatHistory = wrap(async (req, res) => {
  const s = await chat.getSession(req.get('x-chat-token'));
  if (!s) throw new HttpError(401, 'Please start the chat again.');
  res.json({ name: s.name, messages: (await chat.history(s.id, 40)).map((m) => ({ role: m.role, content: m.content })) });
});

// Daily ceiling on paid AI replies, so abuse cannot run up an unlimited bill. Resets with the process.
const used = { day: '', count: 0 };
function spendDaily() {
  const day = new Date().toISOString().slice(0, 10);
  if (used.day !== day) Object.assign(used, { day, count: 0 });
  if (used.count >= config.ai.chatDailyLimit) throw new HttpError(503, 'The assistant is resting for today. Please use the contact page.');
  used.count += 1;
}

const busy = new Set();
exports.chatMessage = wrap(async (req, res) => {
  if (!aiConfigured()) throw new HttpError(503, 'The assistant is not available right now.');
  const session = await chat.getSession(req.get('x-chat-token'));
  if (!session) throw new HttpError(401, 'Please start the chat again.');
  const text = str(req.body?.text, 1000);
  if (!text) throw new HttpError(400, 'Type a message first.');
  if (session.user_msgs >= config.limits.chatPerSession) throw new HttpError(429, 'This chat has reached its limit. Our team will contact you.');
  if (busy.has(session.id)) throw new HttpError(429, 'Please wait for the reply first.');
  spendDaily();
  busy.add(session.id);
  try {
    res.json({ reply: await agent.reply(session, text, req.body?.language) });
  } finally {
    busy.delete(session.id);
  }
});

exports.robots = wrap(async (_req, res) => res.type('text/plain').send(await publish.robotsTxt()));
exports.llms = wrap(async (_req, res) => {
  const text = await publish.llmsTxt();
  if (text === null) throw new HttpError(404, 'Not found.');
  res.type('text/plain').send(text);
});
