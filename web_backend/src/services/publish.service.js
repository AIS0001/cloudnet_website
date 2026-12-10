/** Text files for search engines and AI assistants, built from the GEO, SEO and company settings. */
const config = require('../config');
const { getGeo, AI_BOTS } = require('./geo.service');
const { getCompany } = require('./company.service');
const { getAeo } = require('./aeo.service');
const { PRODUCTS, SITE_PAGES } = require('../data/products');

const bullet = (text) => text.split('\n').filter(Boolean).map((l) => `- ${l}`).join('\n');
const PRIVATE = ['Disallow: /admin', 'Disallow: /staff'];

function buildRobots(geo, siteUrl) {
  const general = ['User-agent: *', 'Allow: /', ...PRIVATE];
  const bots = AI_BOTS.filter(({ id }) => geo.crawlers[id] !== 'default').flatMap(({ id }) => [
    '', `User-agent: ${id}`, ...(geo.crawlers[id] === 'block' ? ['Disallow: /'] : ['Allow: /', ...PRIVATE]),
  ]);
  return [...general, ...bots, '', `Sitemap: ${siteUrl}/sitemap-index.xml`, `Sitemap: ${siteUrl}/sitemap.xml`, ''].join('\n');
}

function buildLlms(geo, company, faqs, siteUrl) {
  const name = geo.entityName || company.company;
  const out = [`# ${name}`, ''];
  if (geo.entityDescription) out.push(`> ${geo.entityDescription}`, '');
  if (geo.audience) out.push(`Who we help: ${geo.audience}`, '');
  const section = (title, body) => body && out.push(`## ${title}`, '', body, '');
  section('Key facts', bullet(geo.keyFacts));
  section('Services', bullet(geo.services));
  section('Areas served', bullet(geo.serviceAreas));
  section('Products', PRODUCTS.map((p) => `- [${p.title}](${siteUrl}${p.url}): ${p.summary}`).join('\n'));
  section('Main pages', SITE_PAGES.map((p) => `- [${p.label}](${siteUrl}${p.path})`).join('\n'));
  section('Questions and answers', faqs.slice(0, 40).map((f) => `### ${f.question}\n${f.answer}`).join('\n\n'));
  section('Contact', [
    `- Company: ${company.company}`, `- Phone: ${company.phone}`, `- WhatsApp: ${company.whatsapp}`,
    company.email && `- Email: ${company.email}`, company.lineId && `- LINE: ${company.lineId}`, `- Address: ${company.address}`,
  ].filter(Boolean).join('\n'));
  section('How to cite', geo.citationNote);
  section('Notes', geo.extraNotes);
  return out.join('\n');
}

const robotsTxt = async () => buildRobots(await getGeo(), config.siteUrl);

/** Returns null when publishing is switched off. */
async function llmsTxt() {
  const geo = await getGeo();
  if (!geo.llmsEnabled) return null;
  const [{ details }, aeo] = await Promise.all([getCompany(), getAeo()]);
  return buildLlms(geo, details, aeo.enabled ? aeo.faqs : [], config.siteUrl);
}

module.exports = { buildRobots, buildLlms, robotsTxt, llmsTxt };
