/** Claude client. The API key stays on the server. */
const config = require('../config');
const { HttpError } = require('../utils/http');

const aiConfigured = () => Boolean(config.ai.apiKey);

let Anthropic;
let client;
function getClient() {
  if (!aiConfigured()) throw new HttpError(503, 'AI is not configured. Add ANTHROPIC_API_KEY to web_backend/.env.');
  Anthropic ??= require('@anthropic-ai/sdk').default;
  client ??= new Anthropic({ apiKey: config.ai.apiKey, timeout: 90_000, maxRetries: 2 });
  return client;
}

/** One Messages request with refusal fallback enabled, and SDK errors turned into messages staff can act on. */
async function createMessage(params) {
  const api = getClient();
  try {
    const res = await api.beta.messages.create({
      model: config.ai.model,
      max_tokens: 8000,
      output_config: { effort: 'low' },
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      ...params,
    });
    if (res.stop_reason === 'refusal') throw new HttpError(502, 'The assistant could not answer that request.');
    return res;
  } catch (e) {
    if (e instanceof HttpError) throw e;
    if (e instanceof Anthropic.RateLimitError) throw new HttpError(502, 'The AI service is busy. Please try again shortly.');
    if (e instanceof Anthropic.AuthenticationError) throw new HttpError(502, 'The AI key is not valid.');
    if (e instanceof Anthropic.APIError) {
      console.error('[ai]', e.status, e.message);
      throw new HttpError(502, 'The AI service returned an error.');
    }
    throw e;
  }
}

const textOf = (res) => res.content.filter((b) => b.type === 'text').map((b) => b.text).join('').trim();

/** Extracts the JSON object from a model reply. */
function parseJson(text) {
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  try {
    if (start >= 0 && end > start) return JSON.parse(text.slice(start, end + 1));
  } catch { /* fall through */ }
  throw new HttpError(502, 'The assistant did not return usable data. Please try again.');
}

async function askJson(system, content) {
  const res = await createMessage({ system, messages: [{ role: 'user', content }] });
  return parseJson(textOf(res));
}

module.exports = { aiConfigured, createMessage, textOf, parseJson, askJson };
