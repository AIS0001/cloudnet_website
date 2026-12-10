const router = require('express').Router();
const c = require('../controllers/leads.controller');

router.get('/', c.followups);
router.post('/:id/complete', c.completeFollowup);

module.exports = router;
