const { Router } = require('express');
const { requireAuth, requireManager } = require('../middleware/auth');

const router = Router();
router.use('/auth', require('./auth.routes'));
router.use('/public', require('./public.routes'));

// Everything below needs a signed-in staff member.
router.use(requireAuth);
router.use('/dashboard', require('./dashboard.routes'));
router.use('/leads', require('./leads.routes'));
router.use('/followups', require('./followups.routes'));
router.use('/viewings', require('./viewings.routes'));
router.use('/notifications', require('./notifications.routes'));
router.use('/users', require('./users.routes'));
router.use('/jobs', requireManager, require('./jobs.routes'));
router.use('/downloads', requireManager, require('./downloads.routes'));
router.use('/visitors', requireManager, require('./visitors.routes'));
router.use('/seo', requireManager, require('./seo.routes'));
router.use('/aeo', requireManager, require('./aeo.routes'));
router.use('/geo', requireManager, require('./geo.routes'));
router.use('/company', requireManager, require('./company.routes'));
router.use('/meta', requireManager, require('./meta.routes'));
router.use('/ai', requireManager, require('./ai.routes'));

module.exports = router;
