import { useState } from 'react';
import api, { errMsg } from '../api';
import { Field, Loaded, Messages, PageBanner, useAction, useLoad, useUnsavedWarning } from '../components/ui';

const KINDS = {
  training: 'Trains AI models',
  search: 'Builds an AI search index (sends visitors to you)',
  user: 'Opens a page when a person asks the assistant',
};

export default function Geo() {
  const state = useLoad(() => api.get('/geo'));
  return (
    <>
      <PageBanner title="GEO" subtitle="Generative Engine Optimisation: how AI assistants describe your company" />
      <Loaded state={state}>{(data) => <Editor initial={data} />}</Loaded>
    </>
  );
}

function Editor({ initial }) {
  const [s, setS] = useState(initial.settings);
  const [brief, setBrief] = useState('');
  const [writing, setWriting] = useState(false);
  const [aiError, setAiError] = useState('');
  const [dirty, setDirty] = useState(false);
  const save = useAction();
  useUnsavedWarning(dirty);

  const set = (changes) => { setS((x) => ({ ...x, ...changes })); setDirty(true); };
  const field = (key, label, props = {}) => <Field label={label} value={s[key]} onChange={(v) => set({ [key]: v })} {...props} />;

  const write = async () => {
    setWriting(true);
    setAiError('');
    try {
      const { data } = await api.post('/ai/geo', { brief, current: { entityDescription: s.entityDescription, keyFacts: s.keyFacts, serviceAreas: s.serviceAreas } });
      // Keep what is already there when the AI returns nothing for a field.
      set(Object.fromEntries(Object.entries(data).filter(([, v]) => v)));
    } catch (e) {
      setAiError(errMsg(e));
    }
    setWriting(false);
  };

  const submit = (e) => {
    e.preventDefault();
    save.act(async () => {
      const { data } = await api.put('/geo', s);
      setS(data.settings);
      setDirty(false);
    }, 'Saved.');
  };

  return (
    <form onSubmit={submit}>
      <div className="card form wide">
        <h2>Write with AI</h2>
        <label>Facts the AI should use
          <textarea value={brief} onChange={(e) => setBrief(e.target.value)} placeholder="e.g. We install and train on site in Pattaya and Chonburi. Support in English and Thai." />
        </label>
        {aiError && <div className="alert err">{aiError}</div>}
        <div><button type="button" className="btn primary" disabled={writing} onClick={write}>{writing ? <><span className="spin" />Writing…</> : '✨ Write with AI'}</button></div>
        <p className="muted" style={{ margin: 0 }}>It fills the fields below. Check every fact before saving.</p>
      </div>

      <div className="card form wide">
        <h2>Facts for AI assistants</h2>
        <label className="check"><input type="checkbox" checked={s.llmsEnabled} onChange={(e) => set({ llmsEnabled: e.target.checked })} />Publish llms.txt (a plain-text summary of your company for AI assistants)</label>
        {field('entityName', 'Company name', { max: 120, placeholder: 'CloudNet Softwares' })}
        {field('entityDescription', 'Description', { max: 700, textarea: true, rows: 4 })}
        {field('audience', 'Who you help', { max: 300 })}
        {field('keyFacts', 'Key facts', { textarea: true, rows: 5, hint: 'One per line' })}
        <div className="row">
          {field('services', 'Services', { textarea: true, rows: 5, hint: 'One per line' })}
          {field('serviceAreas', 'Areas served', { textarea: true, rows: 5, hint: 'One per line' })}
        </div>
        {field('citationNote', 'How to cite you', { max: 300 })}
        {field('extraNotes', 'Extra notes', { max: 4000, textarea: true })}
      </div>

      <div className="card">
        <h2>AI crawlers</h2>
        <p className="muted">“Default” follows the general rules. Blocking a search crawler means that assistant can no longer recommend your pages.</p>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Crawler</th><th>Company</th><th>What it does</th><th>Access</th></tr></thead>
            <tbody>
              {initial.bots.map((b) => (
                <tr key={b.id}>
                  <td><strong>{b.id}</strong></td><td>{b.vendor}</td><td>{KINDS[b.kind]}</td>
                  <td>
                    <select aria-label={`Access for ${b.id}`} value={s.crawlers[b.id]} onChange={(e) => set({ crawlers: { ...s.crawlers, [b.id]: e.target.value } })}>
                      <option value="default">Default</option><option value="allow">Allow</option><option value="block">Block</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="savebar">
        <button className="btn primary" disabled={save.busy}>{save.busy ? 'Saving…' : 'Save GEO settings'}</button>
        {dirty && <span className="muted">You have unsaved changes.</span>}
        <Messages error={save.error} ok={dirty ? '' : save.ok} />
        <a className="link" href={`${initial.siteUrl}/llms.txt`} target="_blank" rel="noreferrer">llms.txt</a>
        <a className="link" href={`${initial.siteUrl}/robots.txt`} target="_blank" rel="noreferrer">robots.txt</a>
      </div>
    </form>
  );
}
