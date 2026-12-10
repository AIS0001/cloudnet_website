const { userFromToken } = require('../services/auth.service');
const { isManager } = require('../services/users.service');
const { wrap } = require('../utils/http');

const requireAuth = wrap(async (req, res, next) => {
  const header = req.headers.authorization || '';
  const user = header.startsWith('Bearer ') ? await userFromToken(header.slice(7)) : null;
  if (!user) return res.status(401).json({ error: 'Please sign in.' });
  req.user = user;
  next();
});

/** Admins and managers. */
function requireManager(req, res, next) {
  if (!isManager(req.user)) return res.status(403).json({ error: 'Manager access required.' });
  next();
}

module.exports = { requireAuth, requireManager };
