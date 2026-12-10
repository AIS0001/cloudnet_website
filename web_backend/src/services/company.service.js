/** Company details: used by the AI assistant, llms.txt and the website's structured data. */
const { readJson, writeJson } = require('./settings.service');
const { oneLine, isEmail } = require('../utils/text');
const { HttpError } = require('../utils/http');

/** The details already printed on the website, shown until someone saves. */
const DEFAULTS = {
  company: 'CloudNet Softwares', phone: '+66 94 871 2350', whatsapp: '+66 94 871 2350', email: 'info@cloudnetsoftwares.com',
  lineId: '@cloudnetsoftwares', lineUrl: '', wechat: '', facebookName: 'CloudNet Softwares', facebookUrl: 'https://www.facebook.com/cloudnetsoftwares',
  address: '109/19, Soi 14, Pattaya, Moo 10, Nong Prue, Banglamung, Chonburi', addressTh: '', mapUrl: 'https://maps.app.goo.gl/khD19HsDttQkMzXB8', lat: '', lng: '',
};
const LENGTHS = { company: 120, phone: 30, whatsapp: 30, email: 120, lineId: 60, lineUrl: 500, wechat: 60, facebookName: 80, facebookUrl: 500, address: 200, addressTh: 200, mapUrl: 500, lat: 20, lng: 20 };
const PHONE = /^\+?[\d ()-]{6,30}$/;

/** Wrong values are reported, never silently dropped. */
function cleanCompany(b = {}) {
  const v = Object.fromEntries(Object.entries(LENGTHS).map(([k, n]) => [k, oneLine(b[k], n)]));
  const fail = (m) => { throw new HttpError(400, m); };
  const inRange = (s, limit) => Number.isFinite(Number(s)) && Math.abs(Number(s)) <= limit;
  if (!v.company) fail('Enter the company name.');
  if (!PHONE.test(v.phone)) fail('Enter the phone number using digits, for example +66 94 871 2350.');
  if (!PHONE.test(v.whatsapp) || !v.whatsapp.startsWith('+')) fail('Enter the WhatsApp number with its country code, for example +66 94 871 2350.');
  if (v.email && !isEmail(v.email)) fail('The email address is not valid.');
  if (!v.address) fail('Enter the office address.');
  for (const [value, name] of [[v.lineUrl, 'LINE'], [v.facebookUrl, 'Facebook'], [v.mapUrl, 'map']]) {
    if (value && !/^https:\/\/[^\s"'<>]+$/.test(value)) fail(`The ${name} link must start with https://`);
  }
  if (Boolean(v.lat) !== Boolean(v.lng) || (v.lat && (!inRange(v.lat, 90) || !inRange(v.lng, 180)))) fail('Enter both map numbers (latitude and longitude), or leave both empty.');
  return v;
}

async function getCompany() {
  const saved = await readJson('company');
  return { saved: Boolean(saved), details: { ...DEFAULTS, ...(saved || {}) } };
}
async function saveCompany(body) {
  const details = cleanCompany(body);
  await writeJson('company', details);
  return { saved: true, details };
}

module.exports = { DEFAULTS, cleanCompany, getCompany, saveCompany };
