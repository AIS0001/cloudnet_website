/** Staff accounts. Role rules are enforced here, not in the admin UI. */
const bcrypt = require('bcryptjs');
const { rows, row, run } = require('../db');
const { HttpError } = require('../utils/http');
const { oneLine, isEmail } = require('../utils/text');

const ROLES = ['admin', 'manager', 'staff'];
const isAdmin = (u) => u.role === 'admin';
const isManager = (u) => u.role === 'admin' || u.role === 'manager';
/** Admins may create any role; managers only staff. */
const creatableRoles = (u) => (isAdmin(u) ? ROLES : isManager(u) ? ['staff'] : []);

const checkPassword = (p) => {
  if (p.length < 10) throw new HttpError(400, 'Password must be at least 10 characters.');
  if (Buffer.byteLength(p) > 72) throw new HttpError(400, 'Password is too long (72 characters at most).');
};

const listUsers = () => rows('SELECT id,name,email,role,phone,whatsapp,active,last_login FROM web_users ORDER BY active DESC, role, name');
const staffOptions = () => rows('SELECT id,name,role FROM web_users WHERE active=1 ORDER BY name');

async function createUser(actor, b) {
  const name = oneLine(b.name, 120);
  const email = oneLine(b.email, 190).toLowerCase();
  const password = String(b.password ?? '');
  const role = String(b.role ?? '');
  if (name.length < 2 || !isEmail(email)) throw new HttpError(400, 'Enter a name and a valid email.');
  checkPassword(password);
  if (!creatableRoles(actor).includes(role)) throw new HttpError(403, 'You cannot create that role.');
  if (await row('SELECT id FROM web_users WHERE email=?', [email])) throw new HttpError(409, 'That email already has an account.');
  await run('INSERT INTO web_users (name,email,phone,whatsapp,password_hash,role,created_by) VALUES (?,?,?,?,?,?,?)',
    [name, email, oneLine(b.phone, 40) || null, oneLine(b.whatsapp, 40) || null, await bcrypt.hash(password, 12), role, actor.id]);
  return `Account created for ${name}.`;
}

async function updateUser(actor, id, b) {
  const target = await row('SELECT id,role FROM web_users WHERE id=?', [id]);
  if (!target) throw new HttpError(404, 'User not found.');
  if (!isAdmin(actor) && target.role !== 'staff') throw new HttpError(403, 'Only an administrator can change that account.');

  if (b.action === 'toggle') {
    if (target.id === actor.id) throw new HttpError(400, 'You cannot deactivate your own account.');
    await run('UPDATE web_users SET active = 1 - active, token_version = token_version + 1 WHERE id=?', [target.id]);
    return 'Account updated.';
  }
  if (b.action === 'role') {
    if (!isAdmin(actor) || target.id === actor.id) throw new HttpError(403, 'Not allowed.');
    if (!ROLES.includes(b.role)) throw new HttpError(400, 'Invalid role.');
    await run('UPDATE web_users SET role=? WHERE id=?', [b.role, target.id]);
    return 'Role updated.';
  }
  if (b.action === 'password') {
    if (target.id === actor.id) throw new HttpError(400, 'Use "Change password" for your own account.');
    const password = String(b.password ?? '');
    checkPassword(password);
    await run('UPDATE web_users SET password_hash=?, token_version = token_version + 1 WHERE id=?', [await bcrypt.hash(password, 12), target.id]);
    return 'Password changed and the user was signed out.';
  }
  if (b.action === 'contact') {
    await run('UPDATE web_users SET phone=?, whatsapp=? WHERE id=?', [oneLine(b.phone, 40) || null, oneLine(b.whatsapp, 40) || null, target.id]);
    return 'Contact details saved.';
  }
  throw new HttpError(400, 'Unknown action.');
}

module.exports = { ROLES, isAdmin, isManager, creatableRoles, checkPassword, listUsers, staffOptions, createUser, updateUser };
