/** Job vacancies: managed in the admin panel, shown on the website's Jobs / Vacancy pages. */
const { rows, row, run } = require('../db');
const { HttpError } = require('../utils/http');
const { str, oneLine, lines, isEmail } = require('../utils/text');
const { bangkokToday } = require('../utils/dates');

const STATUSES = ['draft', 'open', 'closed'];
const JOB_TYPES = ['Full-time', 'Part-time', 'Contract', 'Internship', 'Freelance'];
const WORK_MODES = ['On-site', 'Hybrid', 'Remote', 'Field work'];

const list = (text) => (text ? text.split('\n') : []);

/** What the website and the admin panel receive. */
const toJob = (r) => ({
  id: r.id,
  slug: r.slug,
  title: r.title,
  department: r.department || '',
  location: r.location,
  jobType: r.job_type,
  workMode: r.work_mode || '',
  experience: r.experience || '',
  salary: r.salary || '',
  openings: r.openings,
  summary: r.summary,
  description: r.description || '',
  responsibilities: list(r.responsibilities),
  requirements: list(r.requirements),
  benefits: list(r.benefits),
  applyEmail: r.apply_email || '',
  featured: Boolean(r.featured),
  status: r.status,
  closingDate: r.closing_date || null,
  postedAt: r.published_at || r.created_at,
  updatedAt: r.updated_at,
});

const slugify = (title) => {
  const base = oneLine(title, 120).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);
  return base || 'job';
};

async function uniqueSlug(title) {
  const base = slugify(title);
  let slug = base;
  for (let n = 2; await row('SELECT id FROM web_jobs WHERE slug=?', [slug]); n++) slug = `${base}-${n}`;
  return slug;
}

/** The three bullet lists arrive as text with one point per line, or as an array when a job is sent back unchanged. */
const asText = (v) => (Array.isArray(v) ? v.join('\n') : v);

/** Checks and cleans what the admin typed. Throws a message the admin can act on. */
function clean(b) {
  const title = oneLine(b.title, 160);
  const location = oneLine(b.location, 160);
  const summary = oneLine(b.summary, 400);
  if (title.length < 3) throw new HttpError(400, 'Enter the job title.');
  if (!location) throw new HttpError(400, 'Enter where the job is based.');
  if (summary.length < 10) throw new HttpError(400, 'Write a short summary (at least 10 characters). It appears on the job card.');
  const jobType = JOB_TYPES.includes(b.jobType) ? b.jobType : 'Full-time';
  const workMode = WORK_MODES.includes(b.workMode) ? b.workMode : null;
  const status = STATUSES.includes(b.status) ? b.status : 'draft';
  const applyEmail = oneLine(b.applyEmail, 190).toLowerCase();
  if (applyEmail && !isEmail(applyEmail)) throw new HttpError(400, 'The apply email is not a valid email address.');
  const closing = oneLine(b.closingDate, 30);
  // Date() quietly rolls 31 February over to March, so the date must read back exactly as typed.
  const realDate = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(+new Date(`${v}T00:00:00Z`)) && new Date(`${v}T00:00:00Z`).toISOString().slice(0, 10) === v;
  if (closing && !realDate(closing)) throw new HttpError(400, 'Give the closing date as YYYY-MM-DD, or leave it empty.');
  const openings = Math.min(99, Math.max(1, Math.round(Number(b.openings)) || 1));
  return {
    title, location, summary, job_type: jobType, work_mode: workMode, status, openings,
    department: oneLine(b.department, 80) || null,
    experience: oneLine(b.experience, 80) || null,
    salary: oneLine(b.salary, 120) || null,
    description: str(b.description, 6000) || null,
    responsibilities: lines(asText(b.responsibilities), 30, 300) || null,
    requirements: lines(asText(b.requirements), 30, 300) || null,
    benefits: lines(asText(b.benefits), 30, 300) || null,
    apply_email: applyEmail || null,
    featured: b.featured ? 1 : 0,
    closing_date: closing || null,
  };
}

/** Every vacancy, for the admin panel. Open ones first. */
async function listAll() {
  const found = await rows("SELECT * FROM web_jobs ORDER BY FIELD(status,'open','draft','closed'), featured DESC, created_at DESC");
  return found.map(toJob);
}

async function getById(id) {
  const found = await row('SELECT * FROM web_jobs WHERE id=?', [id]);
  if (!found) throw new HttpError(404, 'Vacancy not found.');
  return toJob(found);
}

async function create(user, b) {
  const data = clean(b);
  const slug = await uniqueSlug(data.title);
  const { insertId } = await run('INSERT INTO web_jobs SET ?', [{ ...data, slug, created_by: user.id, published_at: data.status === 'open' ? new Date() : null }]);
  return getById(insertId);
}

async function update(id, b) {
  const current = await row('SELECT id, status, published_at FROM web_jobs WHERE id=?', [id]);
  if (!current) throw new HttpError(404, 'Vacancy not found.');
  const data = clean(b);
  // The address of a job never changes after it was published, so shared links keep working.
  if (data.status === 'open' && !current.published_at) data.published_at = new Date();
  await run('UPDATE web_jobs SET ? WHERE id=?', [data, id]);
  return getById(id);
}

async function remove(id) {
  const result = await run('DELETE FROM web_jobs WHERE id=?', [id]);
  if (!result.affectedRows) throw new HttpError(404, 'Vacancy not found.');
}

/** Open vacancies that have not passed their closing date, for the public website. */
const openFilter = "status='open' AND (closing_date IS NULL OR closing_date >= ?)";

async function listPublic() {
  const found = await rows(`SELECT * FROM web_jobs WHERE ${openFilter} ORDER BY featured DESC, COALESCE(published_at, created_at) DESC`, [bangkokToday()]);
  return found.map(toPublic);
}

async function getPublic(slug) {
  const found = await row(`SELECT * FROM web_jobs WHERE slug=? AND ${openFilter}`, [String(slug).slice(0, 120), bangkokToday()]);
  if (!found) throw new HttpError(404, 'This position is no longer open.');
  return toPublic(found);
}

/** The website never needs the id, the status or when it was last edited. */
function toPublic(r) {
  const { id, status, updatedAt, ...job } = toJob(r);
  return job;
}

module.exports = { listAll, getById, create, update, remove, listPublic, getPublic, JOB_TYPES, WORK_MODES, STATUSES };
