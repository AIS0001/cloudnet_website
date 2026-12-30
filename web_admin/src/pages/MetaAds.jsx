import { useState } from 'react';
import api from '../api';
import { Field, Loaded, Messages, PageBanner, useAction, useLoad, useUnsavedWarning } from '../components/ui';

const STAGES = [
  ['new', 'New lead arrives'], ['contacted', 'Contacted'], ['viewing', 'Viewing / demo booked'],
  ['negotiation', 'Negotiation'], ['won', 'Won (sent with the deal value)'], ['lost', 'Lost'],
];

export default function MetaAds() {
  const state = useLoad(() => api.get('/meta'));
  return (
    <>
      <PageBanner title="Meta Ads" subtitle="Send lead stages to Facebook so your ads find more customers like your best ones" />
      <Loaded state={state}>{(data) => <Editor initial={data} />}</Loaded>
    </>
  );
}

function Editor({ initial }) {
  const [d, setD] = useState({ ...initial.settings, accessToken: '' });
  const [meta, setMeta] = useState(initial.settings);
  const [last, setLast] = useState(initial.last);
  const [dirty, setDirty] = useState(false);
  const save = useAction();
  const test = useAction();
  useUnsavedWarning(dirty);
  const set = (key, v) => { setD((x) => ({ ...x, [key]: v })); setDirty(true); };
  const field = (key, label, props = {}) => <Field label={label} value={d[key] ?? ''} onChange={(v) => set(key, v)} {...props} />;

  const submit = (e) => {
    e.preventDefault();
    save.act(async () => {
      const { data } = await api.put('/meta', d);
      setMeta(data.settings);
      setLast(data.last);
      setD({ ...data.settings, accessToken: '' });
      setDirty(false);
    }, 'Meta settings saved.');
  };
  const sendTest = () => test.act(async () => {
    try { await api.post('/meta/test'); } finally { setLast((await api.get('/meta')).data.last); }
  }, 'Test event sent. Check Events Manager → Test events.');

  return (
    <form onSubmit={submit}>
      <div className="card form wide">
        <h2>Connection</h2>
        <label className="check"><input type="checkbox" checked={!!d.enabled} onChange={(e) => set('enabled', e.target.checked)} /> Send lead events to Meta</label>
        {field('datasetId', 'Dataset ID', { placeholder: '1122156239776359', hint: 'Events Manager → your dataset → Settings.' })}
        {field('accessToken', 'Access token', {
          type: 'password', autoComplete: 'off', placeholder: meta.hasToken ? `Saved (${meta.tokenHint}). Leave empty to keep it.` : 'Paste the token from Events Manager',
          hint: 'Stored on the server and never shown again.',
        })}
        <div className="row">
          {field('crmName', 'CRM name', { hint: 'Shown in Meta as the lead source.' })}
          {field('apiVersion', 'Graph API version', { placeholder: 'v21.0' })}
        </div>
        <div className="row">
          {field('currency', 'Currency', { placeholder: 'THB' })}
          {field('countryCode', 'Default phone country code', { hint: 'Used to turn 094… into 6694… (Thailand = 66).' })}
        </div>
      </div>
      <div className="card form wide">
        <h2>Event names</h2>
        <p className="muted">The name Meta receives when a lead reaches each stage. Leave empty to not send that stage.</p>
        {STAGES.map(([k, label]) => (
          <Field key={k} label={label} value={d.events?.[k] ?? ''} onChange={(v) => { setD((x) => ({ ...x, events: { ...x.events, [k]: v } })); setDirty(true); }} />
        ))}
      </div>
      <div className="card form wide">
        <h2>Test</h2>
        {field('testEventCode', 'Test event code', { placeholder: 'TEST12345', hint: 'Events Manager → Test events. While filled in, ALL events go to the test tab only. Clear it before running real ads.' })}
        <div><button type="button" className="btn outline" disabled={test.busy || dirty} onClick={sendTest}>{test.busy ? 'Sending…' : 'Send test event'}</button> {dirty && <span className="muted">Save first.</span>}</div>
        <Messages error={test.error} ok={test.ok} />
        {last && (
          <p className="muted">
            Last attempt {new Date(last.at).toLocaleString()}: {last.ok ? `sent “${last.event}”${last.test ? ' (test mode)' : ''}` : `failed — ${last.error}`}
          </p>
        )}
      </div>
      <div className="savebar">
        <button className="btn primary" disabled={save.busy}>{save.busy ? 'Saving…' : 'Save Meta settings'}</button>
        {dirty && <span className="muted">You have unsaved changes.</span>}
        <Messages error={save.error} ok={dirty ? '' : save.ok} />
      </div>
    </form>
  );
}
