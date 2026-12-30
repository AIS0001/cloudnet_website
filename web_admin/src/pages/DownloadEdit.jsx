import { useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../api';
import { Field, Loaded, Messages, PageBanner, useAction, useLoad, useUnsavedWarning } from '../components/ui';
import { PLATFORM_LABELS, fileSize } from '../util';

/** useAction shows errors that look like an API answer, so a form check is raised the same way. */
const fail = (message) => Object.assign(new Error(message), { response: { data: { error: message } } });

const EMPTY = { title: '', description: '', category: 'Printer drivers', platform: 'windows', version: '', externalUrl: '', status: 'published', hasFile: false };

export default function DownloadEdit() {
  const { id } = useParams();
  const state = useLoad(async () => {
    const [{ data: list }, one] = await Promise.all([api.get('/downloads'), id ? api.get(`/downloads/${id}`) : null]);
    return { data: { options: list.options, download: one ? one.data.download : EMPTY } };
  }, id || 'new');
  return (
    <>
      <PageBanner title={id ? 'Edit download' : 'Add a download'} subtitle="Upload the file customers will download">
        <Link className="btn outline" to="/downloads">Back to downloads</Link>
      </PageBanner>
      <Loaded state={state}>{({ download, options }) => <Editor key={download.id || 'new'} initial={download} options={options} />}</Loaded>
    </>
  );
}

function Editor({ initial, options }) {
  const nav = useNavigate();
  const fileInput = useRef(null);
  const [d, setD] = useState(initial);
  const [file, setFile] = useState(null);
  const [progress, setProgress] = useState(null);
  const [dirty, setDirty] = useState(false);
  const save = useAction();
  useUnsavedWarning(dirty);

  const change = (key) => (value) => { setD((x) => ({ ...x, [key]: value })); setDirty(true); };
  const input = (key, label, props = {}) => <Field label={label} value={d[key] ?? ''} onChange={change(key)} {...props} />;
  const tooBig = file && file.size > options.maxMb * 1024 * 1024;

  const submit = (e) => {
    e.preventDefault();
    save.act(async () => {
      if (d.status === 'published' && !file && !d.hasFile && !d.externalUrl.trim()) throw fail('Choose a file or paste an external link, or set the status to Draft.');
      // Details first (saved as a draft when a file is still to come), then the file, then publish.
      const wantPublish = d.status === 'published';
      const body = { ...d, status: file && !d.hasFile ? 'draft' : d.status };
      const { data } = d.id ? await api.put(`/downloads/${d.id}`, body) : await api.post('/downloads', { ...body, status: 'draft' });
      let saved = data.download;
      if (file) {
        setProgress(0);
        try {
          const up = await api.put(`/downloads/${saved.id}/file`, file, {
            params: { name: file.name },
            headers: { 'Content-Type': 'application/octet-stream' },
            timeout: 0,
            onUploadProgress: (ev) => setProgress(ev.total ? Math.round((ev.loaded / ev.total) * 100) : null),
          });
          saved = up.data.download;
        } catch (err) {
          setProgress(null);
          // The details are saved already; stay on the page so the file can be sent again.
          nav(`/downloads/${saved.id}`, { replace: true });
          throw err;
        }
        setProgress(null);
        if (wantPublish) await api.put(`/downloads/${saved.id}`, { ...saved, ...d, status: 'published', id: saved.id });
      } else if (!d.id && wantPublish) {
        await api.put(`/downloads/${saved.id}`, { ...d, status: 'published' });
      }
      setDirty(false);
      nav('/downloads');
    });
  };

  return (
    <form onSubmit={submit}>
      <div className="card form wide">
        <h2>What it is</h2>
        {input('title', 'Title', { required: true, max: 160, placeholder: 'e.g. Epson TM-T82 printer driver' })}
        {input('description', 'Short description (optional)', { textarea: true, rows: 3, max: 600, hint: 'Shown under the title, e.g. which models it supports.' })}
        <div className="row three">
          <label>Type
            <select value={d.category} onChange={(e) => change('category')(e.target.value)}>{options.categories.map((c) => <option key={c}>{c}</option>)}</select>
          </label>
          <label>Operating system
            <select value={d.platform} onChange={(e) => change('platform')(e.target.value)}>{options.platforms.map((p) => <option key={p} value={p}>{PLATFORM_LABELS[p]}</option>)}</select>
          </label>
          {input('version', 'Version (optional)', { max: 40, placeholder: 'e.g. 3.2.1' })}
        </div>
      </div>

      <div className="card form wide">
        <h2>The file</h2>
        {d.hasFile && !file && (
          <p>Current file: <strong>{d.fileName}</strong> ({fileSize(d.fileSize)}). Choose a new file below to replace it.</p>
        )}
        <label>{d.hasFile ? 'Replace the file' : 'Choose the file'}
          <input ref={fileInput} type="file" onChange={(e) => { setFile(e.target.files[0] || null); setDirty(true); }} />
          <small>Any type: .exe, .msi, .zip, .deb, .rpm, .dmg, .pkg, .apk … up to {options.maxMb} MB. Make one entry per operating system.</small>
        </label>
        {file && <p className={tooBig ? 'error' : 'muted'}>{file.name} · {fileSize(file.size)}{tooBig && ` · too large (limit ${options.maxMb} MB)`}</p>}
        {progress !== null && (
          <div role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} style={{ background: '#e5e7eb', borderRadius: 8, overflow: 'hidden', height: 14 }}>
            <div style={{ width: `${progress}%`, height: '100%', background: '#f97316', transition: 'width .2s' }} />
          </div>
        )}
        {progress !== null && <p className="muted">Uploading… {progress}%. Keep this page open.</p>}
        {input('externalUrl', 'Or an external download link (optional)', { placeholder: 'https://…', hint: 'For very large files hosted elsewhere. Used only when no file is uploaded here.' })}
      </div>

      <div className="card form wide">
        <h2>Publishing</h2>
        <label>Status
          <select value={d.status} onChange={(e) => change('status')(e.target.value)}>
            <option value="published">Published: shown on the website</option>
            <option value="draft">Draft: hidden</option>
          </select>
        </label>
      </div>

      <div className="savebar">
        <button className="btn primary" disabled={save.busy || tooBig}>{save.busy ? (progress !== null ? 'Uploading…' : 'Saving…') : d.id ? 'Save changes' : 'Save download'}</button>
        {dirty && <span className="muted">You have unsaved changes.</span>}
        <Messages error={save.error} />
      </div>
    </form>
  );
}
