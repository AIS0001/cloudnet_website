const { row, run } = require('../db');

/** Returns the parsed JSON stored under `key`, or null when nothing (or something unreadable) is stored. */
async function readJson(key) {
  const r = await row('SELECT v FROM web_settings WHERE k=?', [key]);
  try {
    return r ? JSON.parse(r.v) : null;
  } catch {
    return null;
  }
}
const writeJson = (key, value) => run('INSERT INTO web_settings (k,v) VALUES (?,?) ON DUPLICATE KEY UPDATE v=VALUES(v)', [key, JSON.stringify(value)]);

module.exports = { readJson, writeJson };
