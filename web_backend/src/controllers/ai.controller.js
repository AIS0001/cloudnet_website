const config = require('../config');
const { aiConfigured } = require('../services/ai.service');
const writers = require('../services/writers.service');
const chat = require('../services/chat.service');
const { wrap } = require('../utils/http');

exports.status = wrap(async (_req, res) => res.json({
  ai: aiConfigured(),
  model: config.ai.model,
  chatModel: config.ai.chatModel,
  dailyLimit: config.ai.chatDailyLimit,
  limits: config.limits,
  email: Boolean(config.smtp.host && config.smtp.user),
  webhook: Boolean(config.notifyWebhookUrl),
  ...(await chat.stats()),
  recent: await chat.recentSessions(),
}));
exports.seo = wrap(async (req, res) => res.json(await writers.writeSeo(req.body || {})));
exports.aeo = wrap(async (req, res) => res.json(await writers.writeAeo(req.body || {})));
exports.geo = wrap(async (req, res) => res.json(await writers.writeGeo(req.body || {})));
exports.job = wrap(async (req, res) => res.json(await writers.writeJob(req.body || {})));
