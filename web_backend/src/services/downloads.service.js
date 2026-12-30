/** Downloads (printer drivers, software, manuals): managed in the admin panel, listed on the website's Downloads page. */
const fs = require('fs');
const fsp = require('fs/promises');
const path = require('path');
const crypto = require('crypto');
const { Transform } = require('stream');
const { pipeline } = require('stream/promises');
const config = require('../config');
const { rows, row, run } = require('../db');
const { HttpError } = require('../utils/http');
const { oneLine } = require('../utils/text');

const PLATFORMS = ['windows', 'linux', 'macos', 'android', 'ios', 'any'];
const CATEGORIES = ['Printer drivers', 'Software', 'Mobile apps', 'Tools & utilities', 'Manuals', 'Other'];
const STATUSES = ['draft', 'published'];
const MAX_BYTES = config.uploadMaxMb * 1024 * 1024;

const toDownload = (r) => ({
  id: r.id, title: r.title, description: r.description || '', category: r.category, platform: r.platform, version: r.version || '',
  fileName: r.file_name || '', fileSize: r.file_size === null ? null : Number(r.file_size), sha256: r.sha256 || '',
  externalUrl: r.external_url || '', hasFile: Boolean(r.stored_name), status: r.status, downloadCount: r.download_count,
  createdAt: r.created_at, updatedAt: r.updated_at,
});
/** The website needs less than the admin panel, and must never see where the file is kept. */
const toPublic = (d) => ({
  id: d.id, title: d.title, description: d.description, category: d.category, platform: d.platform, version: d.version,
  fileName: d.fileName, fileSize: d.fileSize, sha256: d.sha256, external: Boolean(d.externalUrl && !d.hasFile), updatedAt: d.updatedAt,
});

function clean(b) {
  const title = oneLine(b.title, 160);
  if (title.length < 2) throw new HttpError(400, 'Enter a title.');
  const externalUrl = oneLine(b.externalUrl, 500);
  if (externalUrl && !/^https?:\/\/[^\s"'<>]+$/i.test(externalUrl)) throw new HttpError(400, 'The external link must start with https://');
  return {
    title, description: oneLine(b.description, 600) || null,
    category: CATEGORIES.includes(b.category) ? b.category : 'Other',
    platform: PLATFORMS.includes(b.platform) ? b.platform : 'any',
    version: oneLine(b.version, 40) || null, external_url: externalUrl || null,
    status: STATUSES.includes(b.status) ? b.status : 'draft',
  };
}

const listAll = async () => (await rows('SELECT * FROM web_downloads ORDER BY created_at DESC, id DESC')).map(toDownload);
async function getById(id) {
  const r = await row('SELECT * FROM web_downloads WHERE id=?', [id]);
  if (!r) throw new HttpError(404, 'Download not found.');
  return toDownload(r);
}
const listPublic = async () => (await rows("SELECT * FROM web_downloads WHERE status='published' AND (stored_name IS NOT NULL OR external_url IS NOT NULL) ORDER BY category, title, platform")).map((r) => toPublic(toDownload(r)));

async function create(user, b) {
  const { insertId } = await run('INSERT INTO web_downloads SET ?', [{ ...clean(b), created_by: user.id }]);
  return getById(insertId);
}
async function update(id, b) {
  await getById(id);
  const d = clean(b);
  const cur = await row('SELECT stored_name FROM web_downloads WHERE id=?', [id]);
  if (d.status === 'published' && !cur.stored_name && !d.external_url) throw new HttpError(400, 'Upload a file or enter an external link before publishing.');
  await run('UPDATE web_downloads SET ? WHERE id=?', [d, id]);
  return getById(id);
}

const filePath = (storedName) => path.join(config.uploadsDir, storedName);
const removeFile = (storedName) => (storedName ? fsp.rm(filePath(storedName), { force: true }).catch(() => {}) : null);

async function remove(id) {
  const r = await row('SELECT stored_name FROM web_downloads WHERE id=?', [id]);
  if (!r) throw new HttpError(404, 'Download not found.');
  await run('DELETE FROM web_downloads WHERE id=?', [id]);
  await removeFile(r.stored_name);
}

/** Keeps the readable file name the customer will see, without any folder part or odd characters. */
const safeName = (n) => oneLine(path.basename(String(n || '').replace(/\\/g, '/')), 200).replace(/[<>:"|?*\x00-\x1f]/g, '_') || 'download';

/**
 * Streams the request body to disk (nothing is held in memory, so large installers are fine), counting size and
 * hashing as it goes. The file replaces the previous one only when it arrived completely.
 */
async function saveUpload(id, req, name) {
  await getById(id);
  const declared = Number(req.headers['content-length']) || 0;
  if (declared > MAX_BYTES) throw new HttpError(413, `That file is larger than the ${config.uploadMaxMb} MB limit.`);
  await fsp.mkdir(config.uploadsDir, { recursive: true });
  const stored = `${crypto.randomBytes(16).toString('hex')}`;
  const tmp = filePath(`${stored}.part`);
  const hash = crypto.createHash('sha256');
  let size = 0;
  const meter = new Transform({
    transform(chunk, _enc, cb) {
      size += chunk.length;
      if (size > MAX_BYTES) return cb(new HttpError(413, `That file is larger than the ${config.uploadMaxMb} MB limit.`));
      hash.update(chunk);
      return cb(null, chunk);
    },
  });
  try {
    await pipeline(req, meter, fs.createWriteStream(tmp, { flags: 'wx' }));
    if (size === 0) throw new HttpError(400, 'The file is empty.');
    await fsp.rename(tmp, filePath(stored));
  } catch (e) {
    await fsp.rm(tmp, { force: true }).catch(() => {});
    throw e instanceof HttpError ? e : new HttpError(400, 'The upload was interrupted. Please try again.');
  }
  const old = await row('SELECT stored_name FROM web_downloads WHERE id=?', [id]);
  await run('UPDATE web_downloads SET stored_name=?, file_name=?, file_size=?, sha256=? WHERE id=?', [stored, safeName(name), size, hash.digest('hex'), id]);
  await removeFile(old?.stored_name);
  return getById(id);
}

async function removeStoredFile(id) {
  const r = await row('SELECT stored_name FROM web_downloads WHERE id=?', [id]);
  if (!r) throw new HttpError(404, 'Download not found.');
  await run("UPDATE web_downloads SET stored_name=NULL, file_name=NULL, file_size=NULL, sha256=NULL, status=IF(external_url IS NULL,'draft',status) WHERE id=?", [id]);
  await removeFile(r.stored_name);
  return getById(id);
}

/** What the public download route needs: a published item, and either a file on disk or an external link. */
async function forDownload(id) {
  const r = await row("SELECT * FROM web_downloads WHERE id=? AND status='published'", [id]);
  if (!r) throw new HttpError(404, 'This download is not available.');
  return r;
}
const countDownload = (id) => run('UPDATE web_downloads SET download_count=download_count+1 WHERE id=?', [id]).catch(() => {});

module.exports = {
  PLATFORMS, CATEGORIES, STATUSES, MAX_MB: config.uploadMaxMb,
  listAll, getById, listPublic, create, update, remove, saveUpload, removeStoredFile, forDownload, countDownload, filePath,
};
