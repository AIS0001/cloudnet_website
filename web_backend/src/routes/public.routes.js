const router = require('express').Router();
const c = require('../controllers/public.controller');
const jobs = require('../controllers/jobs.controller');
const downloads = require('../controllers/downloads.controller');
const limit = require('../middleware/rateLimit');

router.get('/site', c.site);
router.get('/jobs', jobs.publicList);
router.get('/jobs/:slug', jobs.publicGet);
router.get('/downloads', downloads.publicList);
router.get('/downloads/:id/file', limit.download, downloads.publicFile);
router.post('/track', limit.track, c.track);
router.post('/lead', limit.publicLead, c.lead);
router.post('/chat/session', limit.chatStart, c.startChat);
router.get('/chat/session', c.chatHistory);
router.post('/chat/messages', limit.chatMessage, c.chatMessage);

module.exports = router;
