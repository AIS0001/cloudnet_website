const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('../config');
const { row, run } = require('../db');
const { HttpError } = require('../utils/http');
const { oneLine } = require('../utils/text');
const { checkPassword } = require('./users.service');

const PUBLIC_FIELDS = 'id,name,email,role,phone,whatsapp';
// Compared against when the email is unknown, so response time does not reveal which accounts exist.
const DUMMY_HASH = bcrypt.hashSync('no-such-user', 12);

const sign = (u, remember) => jwt.sign({ sub: String(u.id), tv: u.token_version }, config.jwtSecret, { expiresIn: remember ? '30d' : config.jwtExpiresIn });

async function login(email, password, remember) {
  const u = await row(`SELECT ${PUBLIC_FIELDS},password_hash,active,token_version FROM web_users WHERE email=?`, [String(email ?? '').trim().toLowerCase()]);
  const good = await bcrypt.compare(String(password ?? ''), u?.password_hash || DUMMY_HASH);
  if (!u || !u.active || !good) throw new HttpError(401, 'Incorrect email or password.');
  await run('UPDATE web_users SET last_login=UTC_TIMESTAMP() WHERE id=?', [u.id]);
  const { password_hash, active, token_version, ...user } = u;
  return { token: sign(u, remember), user };
}

/** Re-reads the user so deactivation, role changes and password resets take effect immediately. */
async function userFromToken(token) {
  let payload;
  try {
    payload = jwt.verify(token, config.jwtSecret);
  } catch {
    return null;
  }
  const u = await row(`SELECT ${PUBLIC_FIELDS},active,token_version FROM web_users WHERE id=?`, [payload.sub]);
  if (!u || !u.active || u.token_version !== payload.tv) return null;
  const { active, token_version, ...user } = u;
  return user;
}

/** Name and contact details only: role and email can never be changed here. */
async function updateProfile(user, b) {
  const name = oneLine(b.name, 120);
  if (name.length < 2) throw new HttpError(400, 'Enter your name.');
  const phone = oneLine(b.phone, 40) || null;
  const whatsapp = oneLine(b.whatsapp, 40) || null;
  await run('UPDATE web_users SET name=?, phone=?, whatsapp=? WHERE id=?', [name, phone, whatsapp, user.id]);
  return { ...user, name, phone, whatsapp };
}

/** Signs out every other device and returns a fresh token for this one. */
async function changePassword(user, current, next) {
  const u = await row('SELECT id,password_hash,token_version FROM web_users WHERE id=?', [user.id]);
  if (!(await bcrypt.compare(String(current ?? ''), u.password_hash))) throw new HttpError(400, 'The current password is not correct.');
  const password = String(next ?? '');
  checkPassword(password);
  if (password === current) throw new HttpError(400, 'Choose a password different from the current one.');
  await run('UPDATE web_users SET password_hash=?, token_version = token_version + 1 WHERE id=?', [await bcrypt.hash(password, 12), u.id]);
  return sign({ id: u.id, token_version: u.token_version + 1 }, false);
}

module.exports = { login, userFromToken, updateProfile, changePassword };
