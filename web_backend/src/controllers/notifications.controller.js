const notify = require('../services/notify.service');
const { wrap } = require('../utils/http');

exports.list = wrap(async (req, res) => res.json({ notifications: await notify.inbox(req.user) }));
exports.unread = wrap(async (req, res) => res.json({ count: await notify.unreadCount(req.user) }));
exports.readAll = wrap(async (req, res) => { await notify.markAllRead(req.user); res.json({ ok: true }); });
