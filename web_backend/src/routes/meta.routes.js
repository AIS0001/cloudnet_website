const router = require('express').Router();
const c = require('../controllers/content.controller');

router.get('/', c.getMeta);
router.put('/', c.saveMeta);
router.post('/test', c.testMeta);

module.exports = router;
