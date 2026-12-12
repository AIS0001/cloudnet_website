// Runs the real routes and job service against a small in-memory fake of the database,
// so vacancies can be tested without MySQL.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

const root = path.join(__dirname, '..');
const stub = (file, exports) => {
  const resolved = require.resolve(path.join(root, file));
  require.cache[resolved] = { id: resolved, filename: resolved, loaded: true, exports };
};

const table = [];
let nextId = 1;
const today = new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 10);
const withDefaults = (data) => ({ id: nextId++, created_at: new Date(), updated_at: new Date(), published_at: null, closing_date: null, ...data });

stub('src/db', {
  pool: {},
  rows: async (sql, params = []) => {
    if (sql.includes("status='open'")) return table.filter((j) => j.status === 'open' && (!j.closing_date || j.closing_date >= params[0]));
    if (sql.includes('FROM web_jobs')) return [...table];
    return [];
  },
  row: async (sql, params = []) => {
    if (sql.includes('WHERE slug=?') && sql.includes("status='open'")) return table.find((j) => j.slug === params[0] && j.status === 'open' && (!j.closing_date || j.closing_date >= params[1])) || null;
    if (sql.includes('WHERE slug=?')) return table.find((j) => j.slug === params[0]) || null;
    if (sql.includes('WHERE id=?')) return table.find((j) => j.id === params[0]) || null;
    return null;
  },
  run: async (sql, params = []) => {
    if (sql.startsWith('INSERT INTO web_jobs')) {
      const job = withDefaults(params[0]);
      table.push(job);
      return { insertId: job.id };
    }
    if (sql.startsWith('UPDATE web_jobs')) {
      Object.assign(table.find((j) => j.id === params[1]), params[0]);
      return { affectedRows: 1 };
    }
    if (sql.startsWith('DELETE FROM web_jobs')) {
      const at = table.findIndex((j) => j.id === params[0]);
      if (at >= 0) table.splice(at, 1);
      return { affectedRows: at >= 0 ? 1 : 0 };
    }
    return {};
  },
});
const manager = { id: 1, role: 'manager', name: 'Boss' };
stub('src/services/auth.service', { userFromToken: async (token) => (token === 'manager' ? manager : token === 'staff' ? { id: 2, role: 'staff' } : null) });

const app = require('../src/app');
let server;
let base;
test.before(async () => {
  await new Promise((resolve) => { server = app.listen(0, resolve); });
  base = `http://127.0.0.1:${server.address().port}/api`;
});
test.after(() => server.close());

const call = async (method, url, { token, body } = {}) => {
  const res = await fetch(base + url, {
    method,
    headers: { ...(token && { authorization: `Bearer ${token}` }), ...(body && { 'content-type': 'application/json' }) },
    body: body && JSON.stringify(body),
  });
  return { status: res.status, data: await res.json() };
};

const job = {
  title: 'Sales Executive', location: 'Pattaya', summary: 'Find new customers and look after them.', department: 'Sales', jobType: 'Full-time', workMode: 'On-site',
  salary: '฿20,000 - ฿30,000', openings: 2, description: 'About the role.', responsibilities: 'Call leads\nVisit customers\n\n', requirements: 'Good English', benefits: '', status: 'open',
};

test('only managers can use the admin endpoints', async () => {
  assert.equal((await call('GET', '/jobs')).status, 401);
  assert.equal((await call('GET', '/jobs', { token: 'staff' })).status, 403);
  assert.equal((await call('POST', '/jobs', { token: 'staff', body: job })).status, 403);
});

test('rejects incomplete vacancies with a message', async () => {
  const noTitle = await call('POST', '/jobs', { token: 'manager', body: { ...job, title: '' } });
  assert.equal(noTitle.status, 400);
  assert.match(noTitle.data.error, /job title/i);
  assert.equal((await call('POST', '/jobs', { token: 'manager', body: { ...job, summary: 'short' } })).status, 400);
  assert.equal((await call('POST', '/jobs', { token: 'manager', body: { ...job, applyEmail: 'not-an-email' } })).status, 400);
  assert.equal((await call('POST', '/jobs', { token: 'manager', body: { ...job, closingDate: '2026-02-31x' } })).status, 400);
});

test('creates a vacancy with a clean slug and one bullet per line', async () => {
  const { status, data } = await call('POST', '/jobs', { token: 'manager', body: job });
  assert.equal(status, 201);
  assert.equal(data.job.slug, 'sales-executive');
  assert.deepEqual(data.job.responsibilities, ['Call leads', 'Visit customers']);
  assert.deepEqual(data.job.benefits, []);
  assert.equal(data.job.status, 'open');
  assert.ok(data.job.postedAt);
  const second = await call('POST', '/jobs', { token: 'manager', body: job });
  assert.equal(second.data.job.slug, 'sales-executive-2');
});

test('the public list shows open vacancies only, without private fields', async () => {
  await call('POST', '/jobs', { token: 'manager', body: { ...job, title: 'Hidden draft', status: 'draft' } });
  await call('POST', '/jobs', { token: 'manager', body: { ...job, title: 'Closed role', status: 'open', closingDate: '2020-01-01' } });
  const { status, data } = await call('GET', '/public/jobs');
  assert.equal(status, 200);
  const titles = data.jobs.map((j) => j.title);
  assert.ok(titles.includes('Sales Executive'));
  assert.ok(!titles.includes('Hidden draft'));
  assert.ok(!titles.includes('Closed role'));
  assert.ok(!('id' in data.jobs[0]) && !('status' in data.jobs[0]));
});

test('a public job page loads by slug, and a closed one is gone', async () => {
  assert.equal((await call('GET', '/public/jobs/sales-executive')).data.job.title, 'Sales Executive');
  assert.equal((await call('GET', '/public/jobs/hidden-draft')).status, 404);
  assert.equal((await call('GET', '/public/jobs/closed-role')).status, 404);
});

test('editing keeps the address, and closing a job removes it from the website', async () => {
  const all = (await call('GET', '/jobs', { token: 'manager' })).data.jobs;
  const target = all.find((j) => j.slug === 'sales-executive');
  const edited = await call('PUT', `/jobs/${target.id}`, { token: 'manager', body: { ...job, title: 'Senior Sales Executive', status: 'closed' } });
  assert.equal(edited.data.job.slug, 'sales-executive');
  assert.equal(edited.data.job.title, 'Senior Sales Executive');
  assert.equal((await call('GET', '/public/jobs/sales-executive')).status, 404);
});

test('sending a job back with its lists as arrays keeps every point on its own line', async () => {
  const all = (await call('GET', '/jobs', { token: 'manager' })).data.jobs;
  const target = all.find((j) => j.slug === 'sales-executive-2');
  const again = await call('PUT', `/jobs/${target.id}`, { token: 'manager', body: { ...target, status: 'closed' } });
  assert.deepEqual(again.data.job.responsibilities, ['Call leads', 'Visit customers']);
  assert.equal(again.data.job.status, 'closed');
});

test('deleting removes the vacancy', async () => {
  const all = (await call('GET', '/jobs', { token: 'manager' })).data.jobs;
  const target = all.find((j) => j.slug === 'sales-executive-2');
  assert.equal((await call('DELETE', `/jobs/${target.id}`, { token: 'manager' })).status, 200);
  assert.equal((await call('DELETE', `/jobs/${target.id}`, { token: 'manager' })).status, 404);
  assert.equal((await call('GET', '/jobs/abc', { token: 'manager' })).status, 400);
  assert.ok(today);
});
