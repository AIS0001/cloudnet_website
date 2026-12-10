/**
 * Creates the web_* tables and the first admin. Safe to run repeatedly; also runs on server start.
 * It never reads or changes any table that does not start with web_.
 * To change the schema later, APPEND a statement to ALTERS (never edit a table definition that already shipped).
 */
const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');
const config = require('./src/config');
const { pool, row, run } = require('./src/db');

const TABLES = [
  `CREATE TABLE IF NOT EXISTS web_users (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    email VARCHAR(190) NOT NULL UNIQUE,
    phone VARCHAR(40) NULL,
    whatsapp VARCHAR(40) NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('admin','manager','staff') NOT NULL DEFAULT 'staff',
    active TINYINT(1) NOT NULL DEFAULT 1,
    token_version INT UNSIGNED NOT NULL DEFAULT 0,
    created_by INT UNSIGNED NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    last_login DATETIME NULL
  ) CHARACTER SET utf8mb4`,
  `CREATE TABLE IF NOT EXISTS web_visitors (
    id CHAR(32) PRIMARY KEY,
    first_seen DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    last_seen DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    country VARCHAR(8) NULL,
    region VARCHAR(80) NULL,
    city VARCHAR(120) NULL,
    device VARCHAR(20) NULL,
    browser VARCHAR(40) NULL,
    language VARCHAR(20) NULL,
    ip_hash CHAR(64) NULL,
    first_referrer VARCHAR(255) NULL,
    visits INT UNSIGNED NOT NULL DEFAULT 1,
    lead_id INT UNSIGNED NULL,
    ai_summary TEXT NULL,
    ai_score TINYINT UNSIGNED NULL,
    ai_updated_at DATETIME NULL,
    INDEX (last_seen), INDEX (lead_id)
  ) CHARACTER SET utf8mb4`,
  `CREATE TABLE IF NOT EXISTS web_pageviews (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    visitor_id CHAR(32) NOT NULL,
    path VARCHAR(300) NOT NULL,
    title VARCHAR(200) NULL,
    referrer VARCHAR(255) NULL,
    seconds INT UNSIGNED NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX (visitor_id, created_at), INDEX (created_at)
  ) CHARACTER SET utf8mb4`,
  `CREATE TABLE IF NOT EXISTS web_leads (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    company VARCHAR(150) NULL,
    email VARCHAR(190) NOT NULL DEFAULT '',
    phone VARCHAR(60) NOT NULL DEFAULT '',
    message TEXT NOT NULL,
    topic VARCHAR(160) NULL,
    product VARCHAR(200) NULL,
    page_url VARCHAR(300) NULL,
    viewing_date DATE NULL,
    viewing_time TIME NULL,
    source VARCHAR(30) NOT NULL DEFAULT 'website',
    status ENUM('new','contacted','viewing','negotiation','won','lost') NOT NULL DEFAULT 'new',
    assigned_to INT UNSIGNED NULL,
    visitor_id CHAR(32) NULL,
    deal_value BIGINT NULL,
    lost_reason VARCHAR(255) NULL,
    ai_score TINYINT UNSIGNED NULL,
    ai_temperature ENUM('hot','warm','cold') NULL,
    ai_summary TEXT NULL,
    ai_profile JSON NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    closed_at DATETIME NULL,
    INDEX (status), INDEX (assigned_to), INDEX (created_at), INDEX (viewing_date)
  ) CHARACTER SET utf8mb4`,
  `CREATE TABLE IF NOT EXISTS web_lead_followups (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    lead_id INT UNSIGNED NOT NULL,
    user_id INT UNSIGNED NULL,
    kind ENUM('call','whatsapp','email','meeting','viewing','note','system') NOT NULL DEFAULT 'note',
    note TEXT NOT NULL,
    due_at DATETIME NULL,
    done_at DATETIME NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX (lead_id), INDEX (user_id, due_at), INDEX (due_at, done_at)
  ) CHARACTER SET utf8mb4`,
  `CREATE TABLE IF NOT EXISTS web_lead_interests (
    lead_id INT UNSIGNED NOT NULL,
    ref VARCHAR(160) NOT NULL,
    title VARCHAR(200) NOT NULL,
    url VARCHAR(300) NULL,
    PRIMARY KEY (lead_id, ref)
  ) CHARACTER SET utf8mb4`,
  `CREATE TABLE IF NOT EXISTS web_chat_sessions (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    token_hash CHAR(64) NOT NULL UNIQUE,
    visitor_id CHAR(32) NULL,
    name VARCHAR(120) NOT NULL,
    phone VARCHAR(60) NOT NULL DEFAULT '',
    email VARCHAR(190) NOT NULL DEFAULT '',
    lead_id INT UNSIGNED NULL,
    profile JSON NULL,
    score TINYINT UNSIGNED NOT NULL DEFAULT 0,
    temperature ENUM('hot','warm','cold') NOT NULL DEFAULT 'cold',
    user_msgs INT UNSIGNED NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    last_active DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX (lead_id), INDEX (last_active)
  ) CHARACTER SET utf8mb4`,
  `CREATE TABLE IF NOT EXISTS web_chat_messages (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    session_id BIGINT UNSIGNED NOT NULL,
    role ENUM('user','assistant') NOT NULL,
    content TEXT NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX (session_id, id)
  ) CHARACTER SET utf8mb4`,
  // user_id NULL = every admin and manager.
  `CREATE TABLE IF NOT EXISTS web_notifications (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNSIGNED NULL,
    kind VARCHAR(30) NOT NULL,
    title VARCHAR(200) NOT NULL,
    body TEXT NOT NULL,
    lead_id INT UNSIGNED NULL,
    read_at DATETIME NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX (user_id, read_at), INDEX (created_at)
  ) CHARACTER SET utf8mb4`,
  `CREATE TABLE IF NOT EXISTS web_settings (
    k VARCHAR(80) NOT NULL PRIMARY KEY,
    v MEDIUMTEXT NOT NULL,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  ) CHARACTER SET utf8mb4`,
];
const ALTERS = [];

async function seedAdmin(log) {
  if (await row("SELECT id FROM web_users WHERE role='admin' LIMIT 1")) return;
  const { email, password } = config.admin;
  if (!email || password.length < 10) {
    log('! No admin account yet. Set ADMIN_EMAIL and ADMIN_PASSWORD (10+ characters) in .env, then restart.');
    return;
  }
  await run("INSERT INTO web_users (name,email,password_hash,role) VALUES ('Administrator',?,?,'admin')", [email, await bcrypt.hash(password, 12)]);
  log(`+ created admin ${email}`);
}

/** On a developer machine the database itself is created too. On a server, create it in your hosting panel. */
async function createLocalDatabase() {
  const { host, port, user, password, database } = config.db;
  if (!['localhost', '127.0.0.1', '::1'].includes(host)) return;
  const conn = await mysql.createConnection({ host, port, user, password, allowPublicKeyRetrieval: true });
  try {
    await conn.query('CREATE DATABASE IF NOT EXISTS ?? CHARACTER SET utf8mb4', [database]);
  } finally {
    await conn.end();
  }
}

async function migrate({ log = console.log } = {}) {
  await createLocalDatabase();
  for (const sql of TABLES) await run(sql);
  for (const sql of ALTERS) {
    try {
      await run(sql);
    } catch (e) {
      if (!['ER_DUP_FIELDNAME', 'ER_DUP_KEYNAME'].includes(e.code)) throw e;
    }
  }
  await seedAdmin(log);
}

module.exports = { migrate };

if (require.main === module) {
  migrate()
    .then(() => console.log('Database ready.'))
    .catch((e) => { console.error('Migration failed:', e.message); process.exitCode = 1; })
    .finally(() => pool.end());
}
