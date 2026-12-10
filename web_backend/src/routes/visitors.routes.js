const router = require('express').Router();
const c = require('../controllers/visitors.controller');
const limit = require('../middleware/rateLimit');

router.get('/', c.list);
router.get('/filters', c.filters);
router.get('/:id', c.detail);
router.post('/:id/insight', limit.adminAi, c.insight);

module.exports = router;
