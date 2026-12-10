const router = require('express').Router();
const c = require('../controllers/auth.controller');
const { requireAuth } = require('../middleware/auth');
const limit = require('../middleware/rateLimit');

router.post('/login', limit.login, c.login);
router.get('/me', requireAuth, c.me);
router.patch('/profile', requireAuth, c.updateProfile);
router.post('/password', requireAuth, limit.password, c.changePassword);

module.exports = router;
