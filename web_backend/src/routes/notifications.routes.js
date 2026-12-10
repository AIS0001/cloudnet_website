const router = require('express').Router();
const c = require('../controllers/notifications.controller');

router.get('/', c.list);
router.get('/unread-count', c.unread);
router.post('/read-all', c.readAll);

module.exports = router;
