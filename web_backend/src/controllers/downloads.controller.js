const fs = require('fs');
const dl = require('../services/downloads.service');
const { wrap, HttpError } = require('../utils/http');

const idOf = (req) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) throw new HttpError(400, 'Invalid download.');
  return id;
};

// Admin panel (managers only, see routes/index.js)
exports.list = wrap(async (_req, res) => res.json({ downloads: await dl.listAll(), options: { platforms: dl.PLATFORMS, categories: dl.CATEGORIES, maxMb: dl.MAX_MB } }));
exports.get = wrap(async (req, res) => res.json({ download: await dl.getById(idOf(req)) }));
exports.create = wrap(async (req, res) => res.status(201).json({ download: await dl.create(req.user, req.body || {}) }));
exports.update = wrap(async (req, res) => res.json({ download: await dl.update(idOf(req), req.body || {}) }));
exports.remove = wrap(async (req, res) => { await dl.remove(idOf(req)); res.json({ ok: true }); });
/** The file itself is the request body (not a form), so big files stream straight to disk. */
exports.upload = wrap(async (req, res) => res.json({ download: await dl.saveUpload(idOf(req), req, req.query.name) }));
exports.removeFile = wrap(async (req, res) => res.json({ download: await dl.removeStoredFile(idOf(req)) }));

// Public website (no sign-in)
exports.publicList = wrap(async (_req, res) => {
  res.set('Cache-Control', 'public, max-age=60');
  res.json({ downloads: await dl.listPublic() });
});
exports.publicFile = wrap(async (req, res) => {
  const r = await dl.forDownload(idOf(req));
  if (!r.stored_name) {
    if (!r.external_url) throw new HttpError(404, 'This download is not available.');
    dl.countDownload(r.id);
    return res.redirect(302, r.external_url);
  }
  const file = dl.filePath(r.stored_name);
  if (!fs.existsSync(file)) throw new HttpError(404, 'This file is no longer available. Please contact us.');
  // A resumed download (Range request that does not start at 0) is not a new download.
  if (!/^bytes=[1-9]/.test(req.get('range') || '')) dl.countDownload(r.id);
  return res.download(file, r.file_name || 'download');
});
