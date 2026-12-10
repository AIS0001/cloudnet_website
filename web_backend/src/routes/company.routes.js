const router = require('express').Router();
const c = require('../controllers/content.controller');

router.get('/', c.getCompany);
router.put('/', c.saveCompany);

module.exports = router;
