import { useState } from 'react';
import api, { errMsg } from '../api';
import { Field, Loaded, Messages, PageBanner, useAction, useLoad, useUnsavedWarning } from '../components/ui';

const EMPTY_PAGE = { title: '', description: '', keywords: '', ogImage: '', noindex: false };

export default function Seo() {
  const state = useLoad(() => api.get('/seo'));
  return (
    <>
      <PageBanner title="SEO" subtitle="How your pages appear in Google and when shared" />
      <Loaded state={state}>{(data) => <Editor initial={data} />}</Loaded>
    </>
  );
}

function Editor({ initial }) {
  const [global, setGlobal] = useState(initial.global);
  const [pages, setPages] = useState(initial.pages);
  const [extra, setExtra] = useState([]);
  const [newPath, setNewPath] = useState('');
  const [brief, setBrief] = useState('');
  const [overwrite, setOverwrite] = useState(false);
  const [writing, setWriting] = useState('');
  const [aiError, setAiError] = useState('');
  const [dirty, setDirty] = useState(false);
  const save = useAction();
  useUnsavedWarning(dirty);

  const known = new Map(initial.knownPages.map((p) => [p.path, p.label]));
  const paths = [...new Set([...known.keys(), ...Object.keys(pages), ...extra])];

  const setG = (key) => (value) => { setGlobal((g) => ({ ...g, [key]: value })); setDirty(true); };
  const setPage = (path, changes) => { setPages((p) => ({ ...p, [path]: { ...EMPTY_PAGE, ...p[path], ...changes } })); setDirty(true); };
  const field = (key, label, props = {}) => <Field label={label} value={global[key]} onChange={setG(key)} {...props} />;

  /** Latitude and longitude copied from Google Maps arrive as "12.93, 100.88": split them. */
  const setLatitude = (value) => {
    const both = value.match(/^\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*$/);
    if (both) { setG('lat')(both[1]); setG('lng')(both[2]); } else setG('lat')(value);
  };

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

  const writeSite = () => ai('site', async () => {
    const { data } = await api.post('/ai/seo', { scope: 'site', brief, current: { description: global.defaultDescription, keywords: global.keywords } });
    setGlobal((g) => ({ ...g, titleSuffix: data.titleSuffix || g.titleSuffix, defaultDescription: data.description || g.defaultDescription, keywords: data.keywords || g.keywords }));
    setDirty(true);
  });

  const writePage = async (path, current) => {
    const { data } = await api.post('/ai/seo', { scope: 'page', path, brief: [known.get(path), brief].filter(Boolean).join('. '), current: { title: current?.title, description: current?.description } });
    setPage(path, { title: data.title, description: data.description, keywords: data.keywords });
  };

  const writeAll = () => ai('all', async () => {
    const todo = paths.filter((p) => overwrite || !pages[p]?.title || !pages[p]?.description);
    for (const [i, path] of todo.entries()) {
      setWriting(`all ${i + 1}/${todo.length}`);
      await writePage(path, pages[path]);
    }
  });

  const addPath = () => {
    const path = `/${newPath.trim().replace(/^\/+|\/+$/g, '').toLowerCase()}`;
    if (!paths.includes(path)) setExtra((x) => [...x, path]);
    setNewPath('');
  };

  const submit = (e) => {
    e.preventDefault();
    save.act(async () => {
      const { data } = await api.put('/seo', { global, pages });
      setGlobal(data.global);
      setPages(data.pages);
      setDirty(false);
    }, 'Saved. The website picks the changes up within a minute. Values in a wrong format were cleared.');
  };

  const checklist = [
    ['Google Search Console verification', global.googleVerification],
    ['Analytics ID saved here', global.ga4Id || global.gtmId],
    ['Business address', global.streetAddress && global.locality],
    ['Keywords', global.keywords],
  ];

  return (
    <form onSubmit={submit}>
      <div className="card">
        <h2>Checklist</h2>
        <ul className="list">{checklist.map(([label, done]) => <li key={label}><span className={`status-dot${done ? '' : ' off'}`} />{label}: <strong>{done ? 'set' : 'missing'}</strong></li>)}</ul>
      </div>

      <div className="card form wide">
        <h2>Site-wide</h2>
        <div className="alert info">
          <label>Tell the AI what to focus on (optional)
            <input value={brief} onChange={(e) => setBrief(e.target.value)} placeholder="e.g. POS for restaurants and bars in Pattaya" />
          </label>
          <button type="button" className="btn sm primary" style={{ marginTop: 10 }} disabled={Boolean(writing)} onClick={writeSite}>
            {writing === 'site' ? <><span className="spin" />Writing…</> : '✨ Write with AI'}
          </button>
        </div>
        {field('titleSuffix', 'Title ending', { max: 60, placeholder: '| CloudNet Softwares', hint: 'Added after the titles you write under Page by page.' })}
        {field('defaultDescription', 'Home page description', { max: 320, ideal: 160, textarea: true, hint: 'Used on the home page unless you write one under Page by page.' })}
        {field('keywords', 'Home page keywords', { max: 1200, textarea: true, hint: 'Comma separated' })}
        <div className="row">
          {field('ogImage', 'Share image', { placeholder: '/logo.png', hint: 'Shown when a link is shared. A /path or https:// address.' })}
          {field('twitterHandle', 'X (Twitter) handle', { placeholder: '@cloudnetsoftwares' })}
        </div>
      </div>

      <div className="card form wide">
        <h2>Google and analytics</h2>
        {field('googleVerification', 'Google Search Console code', { hint: 'Only the code from the content="…" part of the meta tag.' })}
        <div className="row">
          {field('bingVerification', 'Bing code')}
          {field('yandexVerification', 'Yandex code')}
        </div>
        <div className="row">
          {field('ga4Id', 'Google Analytics 4 ID', { placeholder: 'G-XXXXXXXXXX' })}
          {field('gtmId', 'Google Tag Manager ID', { placeholder: 'GTM-XXXXXXX' })}
        </div>
        <p className="muted">Your website’s page already contains its Google tags, so these IDs are kept here for reference and are not added a second time.</p>
      </div>

      <div className="card form wide">
        <h2>Business details</h2>
        <div className="row">{field('businessName', 'Business name')}{field('priceRange', 'Price range', { placeholder: '฿฿' })}</div>
        <div className="row">{field('phone', 'Phone')}{field('email', 'Email')}</div>
        {field('streetAddress', 'Street address')}
        <div className="row three">{field('locality', 'City')}{field('region', 'Province')}{field('postalCode', 'Postal code')}</div>
        <div className="row">
          <Field label="Latitude" value={global.lat} onChange={setLatitude} hint="In Google Maps, right-click your office, click the numbers to copy, and paste them here." />
          {field('lng', 'Longitude')}
        </div>
        {field('sameAs', 'Your profiles', { textarea: true, hint: 'One https:// link per line: Facebook, LinkedIn, YouTube…' })}
      </div>

      <div className="card">
        <div className="card-head">
          <h2>Page by page</h2>
          <div className="actions">
            <label className="check"><input type="checkbox" checked={overwrite} onChange={(e) => setOverwrite(e.target.checked)} />Overwrite existing</label>
            <button type="button" className="btn sm outline" disabled={Boolean(writing)} onClick={writeAll}>
              {writing.startsWith('all') ? <><span className="spin" />Writing {writing.slice(4)}</> : '✨ Write all pages with AI'}
            </button>
          </div>
        </div>
        <p className="muted">Empty fields keep what the page already has.</p>
        {aiError && <div className="alert err">{aiError}</div>}
        {paths.map((path) => {
          const p = pages[path] || EMPTY_PAGE;
          const filled = p.title || p.description || p.noindex;
          return (
            <details className="fold" key={path}>
              <summary>
                <span>{known.get(path) || 'Custom page'} <span className="muted">{path}</span></span>
                <span className={`badge ${p.noindex ? 'fail' : filled ? 'ok' : ''}`}>{p.noindex ? 'Hidden from Google' : filled ? 'Customised' : 'Default'}</span>
              </summary>
              <div className="fold-body form wide">
                <Field label="Title" value={p.title} max={120} ideal={60} onChange={(v) => setPage(path, { title: v })} />
                <Field label="Description" value={p.description} max={320} ideal={160} textarea onChange={(v) => setPage(path, { description: v })} />
                <Field label="Keywords" value={p.keywords} max={600} onChange={(v) => setPage(path, { keywords: v })} />
                <Field label="Share image" value={p.ogImage} onChange={(v) => setPage(path, { ogImage: v })} placeholder="/logo.png" />
                <label className="check"><input type="checkbox" checked={p.noindex} onChange={(e) => setPage(path, { noindex: e.target.checked })} />Hide this page from search engines</label>
                <div><button type="button" className="btn sm outline" disabled={Boolean(writing)} onClick={() => ai(path, () => writePage(path, p))}>
                  {writing === path ? <><span className="spin" />Writing…</> : '✨ Write with AI'}
                </button></div>
              </div>
            </details>
          );
        })}
        <div className="actions" style={{ marginTop: 14 }}>
          <input style={{ maxWidth: 320 }} aria-label="Another page address" value={newPath} onChange={(e) => setNewPath(e.target.value)} placeholder="/another-page" />
          <button type="button" className="btn sm outline" disabled={!newPath.trim()} onClick={addPath}>Add page</button>
        </div>
      </div>

      <div className="savebar">
        <button className="btn primary" disabled={save.busy}>{save.busy ? 'Saving…' : 'Save SEO settings'}</button>
        {dirty && <span className="muted">You have unsaved changes.</span>}
        <Messages error={save.error} ok={dirty ? '' : save.ok} />
        <a className="link" href={`${initial.siteUrl}/sitemap.xml`} target="_blank" rel="noreferrer">View sitemap</a>
      </div>
    </form>
  );
}
