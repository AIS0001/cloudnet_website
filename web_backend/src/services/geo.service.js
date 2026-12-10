/** GEO: which AI crawlers may read the site, and the facts published for AI assistants in llms.txt. */
const { readJson, writeJson } = require('./settings.service');
const { str, oneLine, lines } = require('../utils/text');

const AI_BOTS = [
  ['GPTBot', 'OpenAI', 'training'], ['OAI-SearchBot', 'OpenAI', 'search'], ['ChatGPT-User', 'OpenAI', 'user'],
  ['ClaudeBot', 'Anthropic', 'training'], ['Claude-SearchBot', 'Anthropic', 'search'], ['Claude-User', 'Anthropic', 'user'],
  ['PerplexityBot', 'Perplexity', 'search'], ['Perplexity-User', 'Perplexity', 'user'], ['Google-Extended', 'Google (Gemini training)', 'training'],
  ['Applebot-Extended', 'Apple', 'training'], ['Meta-ExternalAgent', 'Meta', 'training'], ['CCBot', 'Common Crawl', 'training'],
  ['Bytespider', 'ByteDance', 'training'], ['cohere-ai', 'Cohere', 'training'],
].map(([id, vendor, kind]) => ({ id, vendor, kind }));

function cleanGeo(input) {
  const b = input && typeof input === 'object' ? input : {};
  const given = b.crawlers && typeof b.crawlers === 'object' ? b.crawlers : {};
  return {
    llmsEnabled: b.llmsEnabled !== false,
    entityName: oneLine(b.entityName, 120),
    entityDescription: oneLine(b.entityDescription, 700),
    keyFacts: lines(b.keyFacts, 25, 240),
    services: lines(b.services, 20, 120),
    serviceAreas: lines(b.serviceAreas, 30, 80),
    audience: oneLine(b.audience, 300),
    citationNote: oneLine(b.citationNote, 300),
    extraNotes: str(b.extraNotes, 4000),
    crawlers: Object.fromEntries(AI_BOTS.map(({ id }) => [id, ['allow', 'block'].includes(given[id]) ? given[id] : 'default'])),
  };
}

const getGeo = async () => cleanGeo(await readJson('geo'));
async function saveGeo(body) {
  const clean = cleanGeo(body);
  await writeJson('geo', clean);
  return clean;
}

module.exports = { AI_BOTS, cleanGeo, getGeo, saveGeo };
