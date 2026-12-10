const router = require('express').Router();
const c = require('../controllers/leads.controller');

router.get('/', c.viewings);

module.exports = router;
