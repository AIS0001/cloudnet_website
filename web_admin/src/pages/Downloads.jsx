import { Link } from 'react-router-dom';
import api from '../api';
import { Loaded, Messages, PageBanner, useAction, useLoad } from '../components/ui';
import { PLATFORM_LABELS, date, fileSize } from '../util';

const SITE = 'https://www.cloudnetsoftwares.com';

export default function Downloads() {
  const state = useLoad(() => api.get('/downloads'));
  const action = useAction();

  const setStatus = (d, status, message) => action.act(async () => {
    await api.put(`/downloads/${d.id}`, { ...d, status });
    await state.reload();
  }, message);
  const remove = (d) => window.confirm(`Delete “${d.title}” and its file for good?`) && action.act(async () => {
    await api.delete(`/downloads/${d.id}`);
    await state.reload();
  }, 'Download deleted.');

  return (
    <>
      <PageBanner title="Downloads" subtitle="Printer drivers and software customers can download from the website">
        <Link className="btn primary" to="/downloads/new">+ Add a download</Link>
      </PageBanner>
      <Messages error={action.error} ok={action.ok} />
      <Loaded state={state}>
        {({ downloads }) => (
          <div className="card">
            {downloads.length === 0 ? (
              <p className="muted">Nothing here yet. Press “Add a download” to upload the first driver or program.</p>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Title</th><th>System</th><th>File</th><th>Status</th><th>Downloads</th><th>Actions</th></tr></thead>
                  <tbody>
                    {downloads.map((d) => (
                      <tr key={d.id}>
                        <td><strong>{d.title}</strong><small>{[d.category, d.version && `v${d.version}`].filter(Boolean).join(' · ')}</small></td>
                        <td>{PLATFORM_LABELS[d.platform]}</td>
                        <td>
                          {d.hasFile ? <>{d.fileName}<small>{fileSize(d.fileSize)} · {date(d.updatedAt)}</small></>
                            : d.externalUrl ? <small>External link</small> : <span className="badge warn">No file</span>}
                        </td>
                        <td>
                          <span className={`badge ${d.status === 'published' ? 'ok' : 'warn'}`}>{d.status === 'published' ? 'On website' : 'Draft'}</span>
                          {d.status === 'published' && <small><a href={`${SITE}/downloads`} target="_blank" rel="noreferrer">View on website ↗</a></small>}
                        </td>
                        <td>{d.downloadCount}</td>
                        <td className="actions-cell">
                          <Link className="btn sm outline" to={`/downloads/${d.id}`}>Edit</Link>
                          {d.status === 'published'
                            ? <button className="btn sm outline" disabled={action.busy} onClick={() => setStatus(d, 'draft', 'Hidden from the website.')}>Hide</button>
                            : <button className="btn sm outline" disabled={action.busy || (!d.hasFile && !d.externalUrl)} onClick={() => setStatus(d, 'published', 'Now on the website.')}>Publish</button>}
                          <button className="btn sm danger" disabled={action.busy} onClick={() => remove(d)}>Delete</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </Loaded>
    </>
  );
}
