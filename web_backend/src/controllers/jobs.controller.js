const jobs = require('../services/jobs.service');
const { wrap, HttpError } = require('../utils/http');

const idOf = (req) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) throw new HttpError(400, 'Invalid vacancy.');
  return id;
};

// Admin panel (managers only, see routes/index.js)
exports.list = wrap(async (_req, res) => res.json({ jobs: await jobs.listAll(), options: { statuses: jobs.STATUSES, jobTypes: jobs.JOB_TYPES, workModes: jobs.WORK_MODES } }));
exports.get = wrap(async (req, res) => res.json({ job: await jobs.getById(idOf(req)) }));
exports.create = wrap(async (req, res) => res.status(201).json({ job: await jobs.create(req.user, req.body || {}) }));
exports.update = wrap(async (req, res) => res.json({ job: await jobs.update(idOf(req), req.body || {}) }));
exports.remove = wrap(async (req, res) => {
  await jobs.remove(idOf(req));
  res.json({ ok: true });
});

// Public website (no sign-in)
exports.publicList = wrap(async (_req, res) => {
  res.set('Cache-Control', 'public, max-age=60');
  res.json({ jobs: await jobs.listPublic() });
});
exports.publicGet = wrap(async (req, res) => {
  res.set('Cache-Control', 'public, max-age=60');
  res.json({ job: await jobs.getPublic(req.params.slug) });
});
