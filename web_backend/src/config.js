const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const env = (name, fallback = '') => (process.env[name] ?? '').trim() || fallback;
const list = (v) => v.split(',').map((s) => s.trim().replace(/\/+$/, '')).filter(Boolean);

const num = (name, fallback) => Math.floor(Number(env(name))) || fallback;

const config = {
  // Which proxies may report the visitor's real IP: 'loopback' (proxy on this server) or a number of hops.
  trustProxy: Number(env('TRUST_PROXY')) || env('TRUST_PROXY', 'loopback'),
  limits: {
    loginPerIp: num('LOGIN_MAX_PER_IP', 5),
    loginPerAccount: num('LOGIN_MAX_PER_ACCOUNT', 10),
    chatStartsPerIpDay: num('CHAT_STARTS_PER_IP_DAY', 3),
    chatPerIpMinute: num('CHAT_MESSAGES_PER_IP_MINUTE', 6),
    chatPerIpDay: num('CHAT_MESSAGES_PER_IP_DAY', 30),
    chatPerSession: num('CHAT_MESSAGES_PER_CHAT', 20),
  },
  port: Number(env('PORT')) || 4100,
  corsOrigins: list(env('CORS_ORIGIN', 'http://localhost:3000,http://localhost:5174')),
  db: {
    host: env('DB_HOST', 'localhost'),
    port: Number(env('DB_PORT')) || 3306,
    user: env('DB_USER', 'root'),
    password: process.env.DB_PASSWORD || '',
    database: env('DB_NAME', 'website_db'),
    // Encrypts the connection. MySQL 8 needs this to accept a password login from another machine or container.
    // The server's certificate is usually self-signed, so it is not verified.
    ...(env('DB_SSL') === 'true' && { ssl: { rejectUnauthorized: false } }),
  },
  // Where uploaded downloads (drivers, software) are kept. Put this OUTSIDE the app folder on a server so a redeploy never touches it.
  uploadsDir: path.resolve(env('UPLOAD_DIR') || path.join(__dirname, '..', 'uploads')),
  uploadMaxMb: num('UPLOAD_MAX_MB', 1024),
  jwtSecret: env('JWT_SECRET'),
  jwtExpiresIn: env('JWT_EXPIRES_IN', '12h'),
  admin: { email: env('ADMIN_EMAIL').toLowerCase(), password: process.env.ADMIN_PASSWORD || '' },
  siteUrl: env('PUBLIC_SITE_URL', 'https://www.cloudnetsoftwares.com').replace(/\/+$/, ''),
  adminUrl: env('ADMIN_URL', 'http://localhost:5174').replace(/\/+$/, ''),
  ai: {
    apiKey: env('ANTHROPIC_API_KEY'),
    model: env('AI_MODEL', 'claude-opus-5-5'),
    chatModel: env('AI_CHAT_MODEL') || env('AI_MODEL', 'claude-opus-5-5'),
    chatDailyLimit: num('AI_CHAT_DAILY_LIMIT', 300),
  },
  smtp: {
    host: env('SMTP_HOST'),
    port: Number(env('SMTP_PORT')) || 465,
    secure: env('SMTP_SECURE', 'true') !== 'false',
    user: env('SMTP_USER'),
    password: process.env.SMTP_PASSWORD || '',
    from: env('MAIL_FROM'),
  },
  notifyEmailTo: list(env('NOTIFY_EMAIL_TO')),
  notifyWebhookUrl: env('NOTIFY_WEBHOOK_URL'),
};

module.exports = config;
