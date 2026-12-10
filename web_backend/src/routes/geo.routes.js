const router = require('express').Router();
const c = require('../controllers/content.controller');

router.get('/', c.getGeo);
router.put('/', c.saveGeo);

module.exports = router;
