const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const config = require('./config');
const publicController = require('./controllers/public.controller');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();
app.set('trust proxy', config.trustProxy); // the real visitor IP, which the rate limits count by
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
// Sign-in uses a Bearer token, not cookies, so only the listed websites need access.
app.use(cors({ origin: config.corsOrigins, methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'], maxAge: 86400 }));
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.get('/robots.txt', publicController.robots);
app.get('/llms.txt', publicController.llms);
app.use('/api', require('./routes'));
app.use(notFound);
app.use(errorHandler);

module.exports = app;
