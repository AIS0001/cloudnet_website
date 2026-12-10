const mysql = require('mysql2/promise');
const config = require('./config');

// All DATETIME values are stored and read as UTC. DATE columns stay plain 'YYYY-MM-DD' strings.
// MySQL 8 password login without TLS needs the server's public key. Only fetch it when the server is this machine
// or on its private network (a container reaching its host), never across the internet.
const local = /^(localhost|::1|127\.\d+\.\d+\.\d+|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+)$/.test(config.db.host);

const pool = mysql.createPool({
  ...config.db,
  allowPublicKeyRetrieval: local,
  charset: 'utf8mb4',
  timezone: 'Z',
  dateStrings: ['DATE'],
  waitForConnections: true,
  connectionLimit: 10,
});
pool.on('connection', (conn) => conn.query("SET time_zone = '+00:00'"));

const rows = async (sql, params = []) => (await pool.query(sql, params))[0];
const row = async (sql, params = []) => (await rows(sql, params))[0] || null;
const run = async (sql, params = []) => (await pool.query(sql, params))[0];

module.exports = { pool, rows, row, run };
