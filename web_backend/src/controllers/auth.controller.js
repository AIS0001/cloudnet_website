const auth = require('../services/auth.service');
const { wrap } = require('../utils/http');

exports.login = wrap(async (req, res) => res.json(await auth.login(req.body?.email, req.body?.password, req.body?.remember === true)));
exports.me = (req, res) => res.json({ user: req.user });
exports.updateProfile = wrap(async (req, res) => res.json({ user: await auth.updateProfile(req.user, req.body || {}) }));
exports.changePassword = wrap(async (req, res) => res.json({ token: await auth.changePassword(req.user, req.body?.current, req.body?.next) }));
