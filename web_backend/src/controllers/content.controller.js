/** SEO, AEO, GEO and company details. */
const seo = require('../services/seo.service');
const aeo = require('../services/aeo.service');
const geo = require('../services/geo.service');
const company = require('../services/company.service');
const config = require('../config');
const { PRODUCTS, SITE_PAGES } = require('../data/products');
const { wrap } = require('../utils/http');

const pages = () => {
  const known = new Map(SITE_PAGES.map((p) => [p.path, p.label]));
  for (const p of PRODUCTS) if (!known.has(p.url)) known.set(p.url, p.title);
  return [...known].map(([path, label]) => ({ path, label }));
};

exports.getSeo = wrap(async (_req, res) => res.json({ ...(await seo.getSeo()), knownPages: pages(), siteUrl: config.siteUrl }));
exports.saveSeo = wrap(async (req, res) => res.json(await seo.saveSeo(req.body || {})));
exports.getAeo = wrap(async (_req, res) => res.json({ ...(await aeo.getAeo()), knownPages: pages() }));
exports.saveAeo = wrap(async (req, res) => res.json(await aeo.saveAeo(req.body)));
exports.getGeo = wrap(async (_req, res) => res.json({ settings: await geo.getGeo(), bots: geo.AI_BOTS, siteUrl: config.siteUrl }));
exports.saveGeo = wrap(async (req, res) => res.json({ settings: await geo.saveGeo(req.body) }));
exports.getCompany = wrap(async (_req, res) => res.json(await company.getCompany()));
exports.saveCompany = wrap(async (req, res) => res.json(await company.saveCompany(req.body || {})));

const meta = require('../services/meta.service');
exports.getMeta = wrap(async (_req, res) => res.json(await meta.getSettings()));
exports.saveMeta = wrap(async (req, res) => res.json(await meta.saveSettings(req.body || {})));
exports.testMeta = wrap(async (_req, res) => res.json({ ok: true, result: await meta.sendTest() }));
