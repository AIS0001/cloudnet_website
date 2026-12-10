import { useState } from 'react';
import api, { errMsg } from '../api';
import { Field, Loaded, Messages, PageBanner, useAction, useLoad, useUnsavedWarning } from '../components/ui';

export default function Aeo() {
  const state = useLoad(() => api.get('/aeo'));
  return (
    <>
      <PageBanner title="AEO" subtitle="Answer Engine Optimisation: questions and answers Google and AI assistants can quote" />
      <Loaded state={state}>{(data) => <Editor initial={data} />}</Loaded>
    </>
  );
}

const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => b.toString(16).padStart(2, '0')).join('');
const words = (s) => s.trim().split(/\s+/).filter(Boolean).length;

function Editor({ initial }) {
  const [enabled, setEnabled] = useState(initial.enabled);
  const [faqs, setFaqs] = useState(initial.faqs);
  const [brief, setBrief] = useState('');
  const [path, setPath] = useState('/');
  const [writing, setWriting] = useState('');
  const [aiError, setAiError] = useState('');
  const [dirty, setDirty] = useState(false);
  const save = useAction();
  useUnsavedWarning(dirty);

  const change = (next) => { setFaqs(next); setDirty(true); };
  const update = (id, key, value) => change((list) => list.map((f) => (f.id === id ? { ...f, [key]: value } : f)));
  const add = () => change((list) => [...list, { id: newId(), path, question: '', answer: '', fresh: true }]);

  const ai = async (label, fn) => {
    setWriting(label);
    setAiError('');
    try {
      await fn();
    } catch (e) {
      setAiError(errMsg(e));
    }
    setWriting('');
  };
  const suggest = () => ai('suggest', async () => {
    const { data } = await api.post('/ai/aeo', { mode: 'suggest', path, brief, existing: faqs.filter((f) => f.path === path).map((f) => f.question) });
    change((list) => [...list, ...data.faqs.map((f) => ({ ...f, id: newId(), path, fresh: true }))]);
  });
  const answer = (f) => ai(f.id, async () => {
    const { data } = await api.post('/ai/aeo', { mode: 'answer', path: f.path, question: f.question, brief });
    update(f.id, 'answer', data.answer);
  });

  const submit = (e) => {
    e.preventDefault();
    const incomplete = faqs.filter((f) => !f.path.trim() || !f.question.trim() || !f.answer.trim()).length;
    if (incomplete && !window.confirm(`${incomplete} item(s) are missing a page, question or answer and will be discarded. Save anyway?`)) return;
    save.act(async () => {
      const { data } = await api.put('/aeo', { enabled, faqs });
      setFaqs(data.faqs);
      setDirty(false);
    }, 'Saved. The website shows the answers within a minute.');
  };

  const perPage = faqs.reduce((m, f) => m.set(f.path, (m.get(f.path) || 0) + 1), new Map());

  return (
    <form onSubmit={submit}>
      <div className="alert info">
        Good answers reply in the first sentence, use 40–80 words and answer one question. Write the questions the way a customer would ask them.
      </div>

      <div className="card form wide">
        <label className="check"><input type="checkbox" checked={enabled} onChange={(e) => { setEnabled(e.target.checked); setDirty(true); }} />Show questions and answers on the website</label>
        <p className="muted" style={{ margin: 0 }}>
          {perPage.size ? [...perPage].map(([p, n]) => `${p} (${n})`).join(' · ') : 'No pages have answers yet.'}
        </p>
      </div>

      <div className="card form wide">
        <h2>Let AI suggest questions</h2>
        <div className="row">
          <label>Page
            <input list="aeo-pages" value={path} onChange={(e) => setPath(e.target.value)} />
            <datalist id="aeo-pages">{initial.knownPages.map((p) => <option key={p.path} value={p.path}>{p.label}</option>)}</datalist>
          </label>
          <label>Anything the AI should know (optional)<input value={brief} onChange={(e) => setBrief(e.target.value)} placeholder="e.g. We offer free setup training" /></label>
        </div>
        {aiError && <div className="alert err">{aiError}</div>}
        <div className="actions">
          <button type="button" className="btn primary" disabled={Boolean(writing) || !path.trim()} onClick={suggest}>
            {writing === 'suggest' ? <><span className="spin" />Writing…</> : '✨ Suggest 5 questions'}
          </button>
          <button type="button" className="btn outline" onClick={add}>+ Add my own</button>
        </div>
        <p className="muted" style={{ margin: 0 }}>Check every AI answer before saving.</p>
      </div>

      <div className="card">
        <h2>Questions ({faqs.length})</h2>
        {faqs.length === 0 && <p className="empty">Nothing yet.</p>}
        {faqs.map((f) => (
          <details className="fold" key={f.id} open={f.fresh || undefined}>
            <summary><span>{f.question || 'New question'}</span><span className="badge">{f.path}</span></summary>
            <div className="fold-body form wide">
              <label>Page<input list="aeo-pages" value={f.path} onChange={(e) => update(f.id, 'path', e.target.value)} /></label>
              <Field label="Question" value={f.question} max={220} onChange={(v) => update(f.id, 'question', v)} />
              <Field label="Answer" value={f.answer} max={1500} textarea rows={4} onChange={(v) => update(f.id, 'answer', v)} hint={`${words(f.answer)} words (aim for 40–80)`} />
              <div className="actions">
                <button type="button" className="btn sm outline" disabled={Boolean(writing) || !f.question.trim()} onClick={() => answer(f)}>
                  {writing === f.id ? <><span className="spin" />Writing…</> : '✨ Write answer with AI'}
                </button>
                <button type="button" className="btn sm danger" onClick={() => change((list) => list.filter((x) => x.id !== f.id))}>Remove</button>
              </div>
            </div>
          </details>
        ))}
      </div>

      <div className="savebar">
        <button className="btn primary" disabled={save.busy}>{save.busy ? 'Saving…' : 'Save questions'}</button>
        {dirty && <span className="muted">You have unsaved changes.</span>}
        <Messages error={save.error} ok={dirty ? '' : save.ok} />
      </div>
    </form>
  );
}
