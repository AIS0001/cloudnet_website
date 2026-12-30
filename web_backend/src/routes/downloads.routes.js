const router = require('express').Router();
const c = require('../controllers/downloads.controller');

router.get('/', c.list);
router.post('/', c.create);
router.get('/:id', c.get);
router.put('/:id', c.update);
router.delete('/:id', c.remove);
router.put('/:id/file', c.upload);
router.delete('/:id/file', c.removeFile);

module.exports = router;
