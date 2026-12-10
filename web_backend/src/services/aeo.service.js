/** AEO: question-and-answer content, shown on a page and published as FAQPage structured data. */
const crypto = require('crypto');
const { readJson, writeJson } = require('./settings.service');
const { normalisePath, isPrivate } = require('./seo.service');
const { str, oneLine } = require('../utils/text');

function cleanAeo(input) {
  const b = input && typeof input === 'object' ? input : {};
  const faqs = [];
  const seen = new Set();
  for (const f of (Array.isArray(b.faqs) ? b.faqs : []).slice(0, 400)) {
    if (!f || typeof f !== 'object') continue;
    const path = normalisePath(f.path);
    const question = oneLine(f.question, 220);
    const answer = str(f.answer, 1500);
    if (!path || isPrivate(path) || !question || !answer) continue;
    const key = `${path}\n${question.toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const id = /^[\w-]{4,40}$/.test(String(f.id ?? '')) ? String(f.id) : crypto.randomBytes(6).toString('hex');
    faqs.push({ id, path, question, answer });
  }
  return { enabled: b.enabled !== false, faqs };
}

const getAeo = async () => cleanAeo(await readJson('aeo'));
async function saveAeo(body) {
  const clean = cleanAeo(body);
  await writeJson('aeo', clean);
  return clean;
}

module.exports = { cleanAeo, getAeo, saveAeo };
