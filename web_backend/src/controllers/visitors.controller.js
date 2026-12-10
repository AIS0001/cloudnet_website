const tracking = require('../services/tracking.service');
const writers = require('../services/writers.service');
const { aiConfigured } = require('../services/ai.service');
const { wrap, HttpError } = require('../utils/http');

exports.list = wrap(async (req, res) => res.json(await tracking.listVisitors(req.query)));
exports.filters = wrap(async (_req, res) => res.json(await tracking.filterOptions()));
exports.detail = wrap(async (req, res) => {
  const visitor = await tracking.getVisitor(req.params.id);
  if (!visitor) throw new HttpError(404, 'Visitor not found.');
  res.json({ visitor, pages: await tracking.visitorPages(visitor.id), ai: aiConfigured() });
});
exports.insight = wrap(async (req, res) => res.json(await writers.visitorInsight(req.params.id)));
