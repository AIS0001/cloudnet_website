const router = require('express').Router();
const c = require('../controllers/users.controller');
const { requireManager } = require('../middleware/auth');

router.get('/options', c.options);
router.get('/', requireManager, c.list);
router.post('/', requireManager, c.create);
router.patch('/:id', requireManager, c.update);

module.exports = router;
