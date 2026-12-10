import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api';
import { Loaded, Messages, PageBanner, Pagination, useAction, useLoad } from '../components/ui';
import { dateTime, duration, flag, languageName, place } from '../util';

const SECTIONS = [
  ['Products', /^\/(products|clario-ai)/, '#ff6a00'],
  ['Services', /^\/services/, '#111111'],
  ['Resources', /^\/resources/, '#1f8a4c'],
  ['Contact', /^\/(contact|freelancer-reseller-program)/, '#c62828'],
  ['Home', /^\/$/, '#f5b301'],
  ['Other', /./, '#9a9a9a'],
];

export default function VisitorDetail() {
  const { id } = useParams();
  const state = useLoad(() => api.get(`/visitors/${id}`), id);
  return <Loaded state={state}>{(data) => <Visitor data={data} reload={state.reload} />}</Loaded>;
}

/** Total seconds, views and session grouping from the raw page views (newest first). */
function summarise(pages) {
  const byPath = new Map();
  const bySection = new Map();
  const sessions = [];
  let seconds = 0;
  let timed = 0;
  for (const p of [...pages].reverse()) {
    seconds += p.seconds;
    if (p.seconds) timed += 1;
    const path = byPath.get(p.path) || { path: p.path, views: 0, seconds: 0 };
    path.views += 1;
    path.seconds += p.seconds;
    byPath.set(p.path, path);
    const [section] = SECTIONS.find(([, re]) => re.test(p.path));
    bySection.set(section, (bySection.get(section) || 0) + 1);
    const at = new Date(p.created_at).getTime();
    const last = sessions[sessions.length - 1];
    // More than 30 minutes of silence starts a new session.
    if (last && at - last.end <= 30 * 60_000) Object.assign(last, { end: at, views: last.views + 1, seconds: last.seconds + p.seconds });
    else sessions.push({ start: at, end: at, views: 1, seconds: p.seconds });
  }
  const useTime = seconds > 0;
  const top = [...byPath.values()].sort((a, b) => (useTime ? b.seconds - a.seconds : b.views - a.views)).slice(0, 8);
  return { seconds, average: timed ? Math.round(seconds / timed) : 0, distinct: byPath.size, top, useTime, bySection, sessions: sessions.reverse().slice(0, 10) };
}

function Gauge({ score }) {
  const length = Math.PI * 80;
  const color = score >= 67 ? '#c62828' : score >= 34 ? '#ff6a00' : '#7a7a7a';
  return (
    <svg className="gauge" viewBox="0 0 200 125" role="img" aria-label={`Buying intent ${score} out of 100`}>
      <path d="M20 100a80 80 0 0 1 160 0" fill="none" stroke="#e4e4e4" strokeWidth="18" strokeLinecap="round" />
      <path d="M20 100a80 80 0 0 1 160 0" fill="none" stroke={color} strokeWidth="18" strokeLinecap="round" strokeDasharray={`${(score / 100) * length} ${length}`} />
      <text x="100" y="90" textAnchor="middle" fontSize="32">{score}</text>
      <text x="100" y="118" textAnchor="middle" fontSize="14">{score >= 67 ? 'Hot' : score >= 34 ? 'Warm' : 'Cold'}</text>
    </svg>
  );
}

function Visitor({ data, reload }) {
  const { visitor: v, pages, ai } = data;
  const action = useAction();
  const [page, setPage] = useState(1);
  const s = summarise(pages);
  const max = s.top[0] ? (s.useTime ? s.top[0].seconds : s.top[0].views) : 1;
  const analyse = () => action.act(async () => { await api.post(`/visitors/${v.id}/insight`); await reload(); });

  return (
    <>
      <PageBanner title={`${flag(v.country)} ${place(v)}`} subtitle={v.lead_name ? `Lead: ${v.lead_name}` : 'Anonymous visitor'}>
        {v.lead_id && <Link className="btn primary" to={`/leads/${v.lead_id}`}>Open lead</Link>}
        <Link className="btn outline" to="/visitors">Back to visitors</Link>
      </PageBanner>
      <Messages error={action.error} />

      <div className="split">
        <div className="card">
          <h2>Visitor</h2>
          <dl className="kv">
            <dt>First visit</dt><dd>{dateTime(v.first_seen)}</dd>
            <dt>Last seen</dt><dd>{dateTime(v.last_seen)}</dd>
            <dt>Location</dt><dd>{[v.city, v.region, v.country].filter(Boolean).join(', ') || 'Unknown'}</dd>
            <dt>Device</dt><dd>{v.device} · {v.browser}</dd>
            <dt>Language</dt><dd>{v.language ? `${languageName(v.language.slice(0, 2))} (${v.language})` : '—'}</dd>
            <dt>Came from</dt><dd>{v.first_referrer || 'Direct / unknown'}</dd>
          </dl>
        </div>
        <div className="card">
          <div className="card-head">
            <h2>AI insight</h2>
            <button className="btn sm primary" disabled={!ai || action.busy} onClick={analyse}>
              {action.busy ? <><span className="spin" />Analysing…</> : v.ai_score == null ? 'Generate' : 'Refresh'}
            </button>
          </div>
          {v.ai_score == null ? (
            <p className="empty">{ai ? 'Generate a short summary of what this visitor wants and how likely they are to buy.' : 'AI is not configured. Add ANTHROPIC_API_KEY to web_backend/.env.'}</p>
          ) : (
            <>
              <Gauge score={v.ai_score} />
              <p className="pre">{v.ai_summary}</p>
              <p className="muted">Updated {dateTime(v.ai_updated_at)}</p>
            </>
          )}
        </div>
      </div>

      <div className="grid">
        <div className="stat hl"><div className="label">Visits</div><div className="value">{v.visits}</div></div>
        <div className="stat"><div className="label">Page views</div><div className="value">{v.pages}</div></div>
        <div className="stat"><div className="label">Different pages</div><div className="value">{s.distinct}</div></div>
        <div className="stat"><div className="label">Total time</div><div className="value">{duration(s.seconds)}</div></div>
        <div className="stat"><div className="label">Average per page</div><div className="value">{duration(s.average)}</div></div>
      </div>

      <div className="split">
        <div className="card">
          <h2>{s.useTime ? 'Where they spent time' : 'Most viewed pages'}</h2>
          {s.top.map((p) => (
            <div className="hbar" key={p.path}>
              <span title={p.path}>{p.path}</span>
              <strong>{s.useTime ? duration(p.seconds) : `${p.views}×`}</strong>
              <div className="bar"><i style={{ width: `${((s.useTime ? p.seconds : p.views) / max) * 100}%` }} /></div>
            </div>
          ))}
          {!s.top.length && <p className="empty">No page views.</p>}
        </div>
        <div className="card">
          <h2>Interest by section</h2>
          <div className="stackbar">
            {SECTIONS.map(([name, , color]) => s.bySection.get(name) ? <span key={name} title={name} style={{ width: `${(s.bySection.get(name) / pages.length) * 100}%`, background: color }} /> : null)}
          </div>
          <div className="legend">
            {SECTIONS.map(([name, , color]) => s.bySection.get(name) ? <span key={name}><i style={{ background: color }} />{name} {Math.round((s.bySection.get(name) / pages.length) * 100)}%</span> : null)}
          </div>
          <h2 style={{ marginTop: 22 }}>Recent sessions</h2>
          {s.sessions.map((x) => (
            <div className="hbar" key={x.start}>
              <span>{dateTime(x.start)} · {x.views} page(s)</span><strong>{duration(x.seconds)}</strong>
              <div className="bar"><i style={{ width: `${(x.views / Math.max(...s.sessions.map((y) => y.views))) * 100}%` }} /></div>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <h2>Page history</h2>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Time</th><th>Page</th><th>Time on page</th><th>Came from</th></tr></thead>
            <tbody>
              {pages.slice((page - 1) * 15, page * 15).map((p) => (
                <tr key={p.id}>
                  <td>{dateTime(p.created_at)}</td>
                  <td>{p.path}<small>{p.title}</small></td>
                  <td>{duration(p.seconds)}</td>
                  <td>{p.referrer || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination page={page} pageSize={15} sizes={[15]} total={pages.length} onPage={setPage} />
      </div>
    </>
  );
}
