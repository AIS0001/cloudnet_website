const users = require('../services/users.service');
const { wrap } = require('../utils/http');

exports.options = wrap(async (_req, res) => res.json({ staff: await users.staffOptions() }));
exports.list = wrap(async (req, res) => res.json({ users: await users.listUsers(), creatableRoles: users.creatableRoles(req.user) }));
exports.create = wrap(async (req, res) => res.status(201).json({ message: await users.createUser(req.user, req.body || {}) }));
exports.update = wrap(async (req, res) => res.json({ message: await users.updateUser(req.user, Number(req.params.id), req.body || {}) }));
