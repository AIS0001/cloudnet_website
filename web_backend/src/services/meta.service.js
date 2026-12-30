/**
 * Meta (Facebook) Conversions API for CRM. Reports lead stages back to Meta so ad delivery can optimise for real customers.
 * The dataset id, access token and stage names are saved from the admin (Meta Ads page), never in code.
 */
const crypto = require('crypto');
const { readJson, writeJson } = require('./settings.service');
const { oneLine } = require('../utils/text');
const { HttpError } = require('../utils/http');

const KEY = 'meta_capi';
const LAST_KEY = 'meta_capi_last';
const STAGES = ['new', 'contacted', 'viewing', 'negotiation', 'won', 'lost'];
/** Blank = do not send that stage. "Purchase" for won carries the deal value. */
const DEFAULTS = {
  enabled: false, datasetId: '', accessToken: '', apiVersion: 'v21.0', crmName: 'CloudNet CRM', testEventCode: '',
  currency: 'THB', countryCode: '66',
  events: { new: 'Lead', contacted: 'Contacted', viewing: 'Viewing', negotiation: 'Negotiation', won: 'Purchase', lost: '' },
};

const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');

async function load() {
  const saved = (await readJson(KEY)) || {};
  return { ...DEFAULTS, ...saved, events: { ...DEFAULTS.events, ...(saved.events || {}) } };
}

/** What the admin page may see: the token is never sent back, only whether one is saved. */
async function getSettings() {
  const s = await load();
  const { accessToken, ...rest } = s;
  return { settings: { ...rest, hasToken: Boolean(accessToken), tokenHint: accessToken ? `…${accessToken.slice(-4)}` : '' }, last: await readJson(LAST_KEY) };
}

async function saveSettings(b = {}) {
  const old = await load();
  const events = {};
  for (const st of STAGES) events[st] = oneLine(b.events?.[st], 40).replace(/[^\w ]/g, '');
  const next = {
    enabled: Boolean(b.enabled),
    datasetId: oneLine(b.datasetId, 40).replace(/\D/g, ''),
    accessToken: oneLine(b.accessToken, 600) || old.accessToken, // blank keeps the saved token
    apiVersion: /^v\d{1,2}\.\d$/.test(oneLine(b.apiVersion, 10)) ? oneLine(b.apiVersion, 10) : old.apiVersion,
    crmName: oneLine(b.crmName, 60) || DEFAULTS.crmName,
    testEventCode: oneLine(b.testEventCode, 30),
    currency: /^[A-Za-z]{3}$/.test(oneLine(b.currency, 3)) ? oneLine(b.currency, 3).toUpperCase() : 'THB',
    countryCode: oneLine(b.countryCode, 4).replace(/\D/g, '') || '66',
    events,
  };
  if (next.enabled && (!next.datasetId || !next.accessToken)) throw new HttpError(400, 'Enter the dataset ID and access token before turning the integration on.');
  await writeJson(KEY, next);
  return getSettings();
}

function normalisePhone(phone, countryCode) {
  let d = String(phone || '').replace(/\D/g, '');
  if (!d) return '';
  if (d.startsWith('00')) d = d.slice(2);
  else if (d.startsWith('0')) d = countryCode + d.slice(1); // local format, e.g. 094… → 6694…
  return d.length >= 8 ? d : '';
}

function userData(lead, cfg) {
  const u = { external_id: [sha(String(lead.id))] };
  const email = String(lead.email || '').trim().toLowerCase();
  if (email) u.em = [sha(email)];
  const ph = normalisePhone(lead.phone, cfg.countryCode);
  if (ph) u.ph = [sha(ph)];
  const parts = String(lead.name || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (parts[0]) u.fn = [sha(parts[0])];
  if (parts.length > 1) u.ln = [sha(parts[parts.length - 1])];
  return u;
}

async function post(cfg, payload) {
  const url = `https://graph.facebook.com/${cfg.apiVersion}/${cfg.datasetId}/events`;
  const res = await fetch(url, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...payload, access_token: cfg.accessToken, ...(cfg.testEventCode && { test_event_code: cfg.testEventCode }) }),
    signal: AbortSignal.timeout(10000),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body?.error?.message || `Meta answered HTTP ${res.status}`);
  return body;
}

async function remember(result) {
  await writeJson(LAST_KEY, { at: new Date().toISOString(), ...result }).catch(() => {});
}

/** Reports one lead stage to Meta. Never throws: the CRM must keep working when Meta is down. */
async function sendStage(lead, stage, { value } = {}) {
  try {
    const cfg = await load();
    const eventName = cfg.events[stage];
    if (!cfg.enabled || !cfg.datasetId || !cfg.accessToken || !eventName) return;
    const now = Math.floor(Date.now() / 1000);
    const event = {
      event_name: eventName, event_time: now, action_source: 'system_generated', event_id: `lead-${lead.id}-${stage}-${now}`,
      user_data: userData(lead, cfg),
      custom_data: { event_source: 'crm', lead_event_source: cfg.crmName, ...(value > 0 && { value: Number(value), currency: cfg.currency }) },
    };
    const body = await post(cfg, { data: [event] });
    await remember({ ok: true, event: eventName, leadId: lead.id, received: body.events_received ?? null, test: Boolean(cfg.testEventCode) });
  } catch (e) {
    console.error('[meta] event not sent:', e.message);
    await remember({ ok: false, event: stage, leadId: lead.id, error: String(e.message).slice(0, 300) });
  }
}

/** Sends a sample event so the connection can be checked in Events Manager > Test events. */
async function sendTest() {
  const cfg = await load();
  if (!cfg.datasetId || !cfg.accessToken) throw new HttpError(400, 'Save the dataset ID and access token first.');
  if (!cfg.testEventCode) throw new HttpError(400, 'Enter the test event code from Events Manager > Test events, save, then try again. This keeps the sample out of your real data.');
  const now = Math.floor(Date.now() / 1000);
  try {
    const body = await post(cfg, { data: [{
      event_name: cfg.events.new || 'Lead', event_time: now, action_source: 'system_generated', event_id: `test-${now}`,
      user_data: userData({ id: 0, email: 'test@example.com', phone: '+66000000000', name: 'Test Lead' }, cfg),
      custom_data: { event_source: 'crm', lead_event_source: cfg.crmName },
    }] });
    await remember({ ok: true, event: 'test', received: body.events_received ?? null, test: true });
    return body;
  } catch (e) {
    await remember({ ok: false, event: 'test', error: String(e.message).slice(0, 300) });
    throw new HttpError(502, `Meta rejected the test: ${e.message}`);
  }
}

module.exports = { getSettings, saveSettings, sendStage, sendTest };
