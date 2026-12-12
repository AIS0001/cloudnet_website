const router = require('express').Router();
const c = require('../controllers/ai.controller');
const limit = require('../middleware/rateLimit');

router.get('/status', c.status);
router.post('/seo', limit.adminAi, c.seo);
router.post('/aeo', limit.adminAi, c.aeo);
router.post('/geo', limit.adminAi, c.geo);
router.post('/job', limit.adminAi, c.job);

module.exports = router;
