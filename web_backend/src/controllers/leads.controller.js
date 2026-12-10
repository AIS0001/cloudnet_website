const leads = require('../services/leads.service');
const chat = require('../services/chat.service');
const tracking = require('../services/tracking.service');
const { describeProfile } = require('../services/scoring');
const { PRODUCTS } = require('../data/products');
const { wrap } = require('../utils/http');

exports.options = (_req, res) => res.json({ statuses: leads.STATUSES, kinds: leads.KINDS, sources: leads.MANUAL_SOURCES, products: PRODUCTS });

exports.list = wrap(async (req, res) => res.json({ leads: await leads.listLeads(req.user, req.query) }));

exports.create = wrap(async (req, res) => res.status(201).json({ id: await leads.createManualLead(req.user, req.body || {}) }));

/** Everything the lead page shows, in one request. */
exports.detail = wrap(async (req, res) => {
  const lead = await leads.getLead(req.user, req.params.id);
  const [followups, interests, transcript, visitor, pages] = await Promise.all([
    leads.followupsFor(lead.id),
    leads.interestsFor(lead.id),
    chat.transcript(lead.id),
    lead.visitor_id ? tracking.getVisitor(lead.visitor_id) : null,
    lead.visitor_id ? tracking.visitorPages(lead.visitor_id, 25) : [],
  ]);
  const profile = typeof lead.ai_profile === 'string' ? JSON.parse(lead.ai_profile) : lead.ai_profile;
  res.json({ lead, followups, interests, transcript, visitor, pages, profile: profile ? describeProfile(profile) : [] });
});

const ok = (res) => res.json({ ok: true });
exports.setStatus = wrap(async (req, res) => { await leads.setStatus(req.user, req.params.id, req.body || {}); ok(res); });
exports.assign = wrap(async (req, res) => { await leads.assignLead(req.user, req.params.id, req.body?.userId); ok(res); });
exports.setViewing = wrap(async (req, res) => { await leads.setViewing(req.user, req.params.id, req.body || {}); ok(res); });
exports.addFollowup = wrap(async (req, res) => { await leads.addFollowup(req.user, req.params.id, req.body || {}); ok(res); });
exports.saveInterests = wrap(async (req, res) => {
  const lead = await leads.getLead(req.user, req.params.id);
  await leads.saveInterests(lead.id, req.body?.refs, req.body?.custom);
  ok(res);
});

exports.followups = wrap(async (req, res) => res.json({ followups: await leads.dueFollowups(req.user, req.query.all === '1') }));
exports.completeFollowup = wrap(async (req, res) => { await leads.completeFollowup(req.user, req.params.id, req.body?.outcome); ok(res); });
exports.viewings = wrap(async (req, res) => res.json({ viewings: await leads.upcomingViewings(req.user) }));
