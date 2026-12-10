const router = require('express').Router();
const c = require('../controllers/content.controller');

router.get('/', c.getSeo);
router.put('/', c.saveSeo);

module.exports = router;
