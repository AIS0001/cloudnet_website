const router = require('express').Router();
const c = require('../controllers/leads.controller');
const { requireManager } = require('../middleware/auth');

router.get('/options', c.options);
router.get('/', c.list);
router.post('/', requireManager, c.create);
router.get('/:id', c.detail);
router.put('/:id/status', c.setStatus);
router.put('/:id/assignee', c.assign);
router.put('/:id/viewing', c.setViewing);
router.put('/:id/interests', c.saveInterests);
router.post('/:id/followups', c.addFollowup);

module.exports = router;
