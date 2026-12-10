/** Site-wide SEO defaults and per-page overrides. Values are validated here because the website prints them into <head>. */
const { readJson, writeJson } = require('./settings.service');
const { str, oneLine } = require('../utils/text');

const pattern = (v, re, max = 120) => { const s = str(v, max); return re.test(s) ? s : ''; };
const url = (v) => { const s = str(v, 500); return /^(\/[^\s"<>]*|https:\/\/[^\s"<>]+)$/.test(s) && !s.startsWith('//') ? s : ''; };
const num = (v, lo, hi) => { const s = str(v, 20); const n = Number(s); return s !== '' && Number.isFinite(n) && n >= lo && n <= hi ? String(n) : ''; };

function cleanGlobal(b = {}) {
  const handle = pattern(b.twitterHandle, /^@?\w{1,30}$/, 31);
  return {
    titleSuffix: oneLine(b.titleSuffix, 60),
    defaultDescription: oneLine(b.defaultDescription, 320),
    keywords: oneLine(b.keywords, 1200),
    ogImage: url(b.ogImage),
    twitterHandle: handle && !handle.startsWith('@') ? `@${handle}` : handle,
    googleVerification: pattern(b.googleVerification, /^[\w-]{10,120}$/),
    bingVerification: pattern(b.bingVerification, /^[\w-]{10,120}$/),
    yandexVerification: pattern(b.yandexVerification, /^[\w-]{10,120}$/),
    ga4Id: pattern(b.ga4Id, /^G-[A-Z0-9]{4,20}$/, 30),
    gtmId: pattern(b.gtmId, /^GTM-[A-Z0-9]{4,12}$/, 30),
    businessName: oneLine(b.businessName, 120),
    phone: pattern(b.phone, /^\+?[\d\s()-]{6,30}$/, 30),
    email: pattern(b.email, /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/, 120),
    streetAddress: oneLine(b.streetAddress, 200),
    locality: oneLine(b.locality, 80),
    region: oneLine(b.region, 80),
    postalCode: pattern(b.postalCode, /^[\w -]{3,12}$/, 12),
    lat: num(b.lat, -90, 90),
    lng: num(b.lng, -180, 180),
    priceRange: oneLine(b.priceRange, 20),
    sameAs: str(b.sameAs, 2000).split(/\s*[\n,]\s*/).map(url).filter((x) => x.startsWith('https://')).slice(0, 12).join('\n'),
  };
}

/** "/About/" and "about" both become "/about"; query strings and hashes are dropped. */
function normalisePath(v) {
  const p = str(v, 300).split(/[?#]/)[0].toLowerCase().replace(/\s+/g, '');
  if (!p) return '';
  const full = p.startsWith('/') ? p : `/${p}`;
  if (!/^\/[a-z0-9\-_./%]*$/.test(full) || full.startsWith('//')) return '';
  return full.replace(/\/+$/, '') || '/';
}

const isPrivate = (path) => /^\/(admin|staff)(\/|$)/i.test(path);

function cleanPages(input) {
  const out = {};
  const entries = input && typeof input === 'object' ? Object.entries(input) : [];
  for (const [rawPath, v] of entries.slice(0, 500)) {
    const path = normalisePath(rawPath);
    if (!path || isPrivate(path) || !v || typeof v !== 'object') continue;
    const page = {
      title: oneLine(v.title, 120),
      description: oneLine(v.description, 320),
      keywords: oneLine(v.keywords, 600),
      ogImage: url(v.ogImage),
      noindex: v.noindex === true,
    };
    if (page.title || page.description || page.keywords || page.ogImage || page.noindex) out[path] = page;
  }
  return out;
}

async function getSeo() {
  const [g, p] = await Promise.all([readJson('seo.global'), readJson('seo.pages')]);
  return { global: cleanGlobal(g || {}), pages: cleanPages(p) };
}

async function saveSeo(body = {}) {
  if (body.global) await writeJson('seo.global', cleanGlobal(body.global));
  if (body.pages !== undefined) await writeJson('seo.pages', cleanPages(body.pages));
  return getSeo();
}

module.exports = { cleanGlobal, cleanPages, normalisePath, isPrivate, getSeo, saveSeo };
