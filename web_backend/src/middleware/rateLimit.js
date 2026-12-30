/** Request limits, counted per visitor IP address unless said otherwise. Counters reset when the server restarts. */
const rateLimit = require('express-rate-limit');
const { limits } = require('../config');

const limit = (max, minutes, message = 'Too many requests. Please try again later.', extra = {}) =>
  rateLimit({ windowMs: minutes * 60_000, limit: max, standardHeaders: true, legacyHeaders: false, message: { error: message }, ...extra });

const DAY = 24 * 60;
const LOGIN_MESSAGE = 'Too many sign-in attempts. Try again in 15 minutes.';

module.exports = {
  // Sign-in: only failed attempts count. Limited per IP, and per account against guessing from many IPs.
  login: [
    limit(limits.loginPerIp, 15, LOGIN_MESSAGE, { skipSuccessfulRequests: true }),
    limit(limits.loginPerAccount, 15, LOGIN_MESSAGE, { skipSuccessfulRequests: true, keyGenerator: (req) => String(req.body?.email ?? '').trim().toLowerCase() }),
  ],
  password: limit(6, 15),
  adminAi: limit(150, 60, 'Hourly AI limit reached.'),
  track: limit(120, 1),
  publicLead: limit(6, 60),
  download: limit(60, 60, 'Too many downloads from this address. Please try again later.'),
  // Website AI chat.
  chatStart: limit(limits.chatStartsPerIpDay, DAY, 'You have started too many chats today. Please use the contact page.'),
  chatMessage: [
    limit(limits.chatPerIpMinute, 1, 'You are sending messages too quickly. Please wait a moment.'),
    limit(limits.chatPerIpDay, DAY, 'You have reached today’s chat limit. Please use the contact page.'),
  ],
};
