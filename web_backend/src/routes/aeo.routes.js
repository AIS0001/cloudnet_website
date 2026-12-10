const router = require('express').Router();
const c = require('../controllers/content.controller');

router.get('/', c.getAeo);
router.put('/', c.saveAeo);

module.exports = router;
