import { Link } from 'react-router-dom';
import api from '../api';
import { Loaded, Messages, PageBanner, useAction, useLoad } from '../components/ui';
import { date } from '../util';

const SITE = 'https://www.cloudnetsoftwares.com';
const BADGE = { open: 'ok', draft: 'warn', closed: 'fail' };
const LABEL = { open: 'Open', draft: 'Draft', closed: 'Closed' };

/** Open on the website until its closing date has passed. */
const expired = (job) => job.status === 'open' && job.closingDate && job.closingDate < new Date().toISOString().slice(0, 10);

export default function Jobs() {
  const state = useLoad(() => api.get('/jobs'));
  const action = useAction();

  const setStatus = (job, status, message) => action.act(async () => {
    await api.put(`/jobs/${job.id}`, { ...job, status });
    await state.reload();
  }, message);
  const remove = (job) => window.confirm(`Delete “${job.title}” for good? Use Close instead if you may want it again.`)
    && action.act(async () => {
      await api.delete(`/jobs/${job.id}`);
      await state.reload();
    }, 'Vacancy deleted.');

  return (
    <>
      <PageBanner title="Jobs / Vacancies" subtitle="Vacancies shown on the website’s Jobs page">
        <Link className="btn primary" to="/jobs/new">+ Post a vacancy</Link>
      </PageBanner>
      <Messages error={action.error} ok={action.ok} />
      <Loaded state={state}>
        {({ jobs }) => (
          <div className="card">
            {jobs.length === 0 ? (
              <p className="muted">No vacancies yet. Press “Post a vacancy” to add the first one.</p>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Position</th><th>Where</th><th>Type</th><th>Status</th><th>Closes</th><th>Actions</th></tr></thead>
                  <tbody>
                    {jobs.map((job) => (
                      <tr key={job.id}>
                        <td>
                          <strong>{job.title}</strong>{job.featured && <> <span className="badge dark">Urgent</span></>}
                          <small>{[job.department, `${job.openings} opening${job.openings === 1 ? '' : 's'}`].filter(Boolean).join(' · ')}</small>
                        </td>
                        <td>{job.location}{job.workMode && <small>{job.workMode}</small>}</td>
                        <td>{job.jobType}</td>
                        <td>
                          <span className={`badge ${expired(job) ? 'fail' : BADGE[job.status]}`}>{expired(job) ? 'Expired' : LABEL[job.status]}</span>
                          {job.status === 'open' && !expired(job) && <small><a href={`${SITE}/jobs-vacancy/${job.slug}`} target="_blank" rel="noreferrer">View on website ↗</a></small>}
                        </td>
                        <td>{job.closingDate ? date(job.closingDate) : '—'}</td>
                        <td className="actions-cell">
                          <Link className="btn sm outline" to={`/jobs/${job.id}`}>Edit</Link>
                          {job.status === 'open'
                            ? <button className="btn sm outline" disabled={action.busy} onClick={() => setStatus(job, 'closed', 'Vacancy closed. It is no longer on the website.')}>Close</button>
                            : <button className="btn sm outline" disabled={action.busy} onClick={() => setStatus(job, 'open', 'Vacancy is now on the website.')}>{job.status === 'draft' ? 'Publish' : 'Re-open'}</button>}
                          <button className="btn sm danger" disabled={action.busy} onClick={() => remove(job)}>Delete</button>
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
