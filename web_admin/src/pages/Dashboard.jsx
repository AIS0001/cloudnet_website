import { Link } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../AuthContext';
import { Loaded, PageBanner, StatusBadge, useLoad } from '../components/ui';
import { KIND_LABELS, STATUS_LABELS, baht, date, dateTime, flag, isOverdue, place } from '../util';

const Stat = ({ label, value, to, highlight }) => {
  const body = (<><div className="label">{label}</div><div className="value">{value}</div></>);
  const className = `stat${highlight ? ' hl' : ''}`;
  return to ? <Link to={to} className={className}>{body}</Link> : <div className={className}>{body}</div>;
};

export default function Dashboard() {
  const { user, isManager } = useAuth();
  const state = useLoad(() => api.get('/dashboard'));

  return (
    <>
      <PageBanner title="Dashboard" subtitle={`Welcome back, ${user.name}`} />
      <Loaded state={state}>
        {({ stats, followups, recent, viewings, team, traffic }) => (
          <>
            <div className="grid">
              <Stat label={isManager ? 'All leads' : 'My leads'} value={stats.total} to="/leads" highlight />
              <Stat label="New in last 30 days" value={stats.last30} />
              <Stat label="Overdue follow-ups" value={<span className={stats.overdue ? 'overdue' : ''}>{stats.overdue}</span>} to="/leads?overdue=1" />
              <Stat label="Hot leads" value={stats.hot} to="/leads?temp=hot&status=open" />
              <Stat label="Upcoming viewings" value={viewings} to="/viewings" />
              <Stat label="Won" value={`${stats.won}${stats.winRate == null ? '' : ` · ${stats.winRate}%`}`} to="/leads?status=won" />
              <Stat label="Won value" value={baht(stats.revenue)} />
            </div>

            <div className="card">
              <h2>Pipeline</h2>
              <div className="grid" style={{ margin: 0 }}>
                {Object.entries(STATUS_LABELS).map(([key, label]) => <Stat key={key} label={label} value={stats.byStatus[key] || 0} to={`/leads?status=${key}`} />)}
              </div>
            </div>

            <div className="split">
              <div className="card">
                <div className="card-head"><h2>My open follow-ups</h2><Link className="link" to="/followups">View all</Link></div>
                {followups.length === 0 ? <p className="empty">Nothing to follow up. 🎉</p> : (
                  <ul className="list">
                    {followups.map((f) => (
                      <li key={f.id}>
                        <Link to={`/leads/${f.lead_id}`}>{f.lead_name}</Link> — {KIND_LABELS[f.kind]}: {f.note}
                        <div className={isOverdue(f.due_at) ? 'overdue' : 'muted'}>{isOverdue(f.due_at) ? 'Overdue · ' : 'Due '}{dateTime(f.due_at)}</div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="card">
                <div className="card-head"><h2>Latest leads</h2><Link className="link" to="/leads">View all</Link></div>
                {recent.length === 0 ? <p className="empty">No leads yet. Website enquiries will appear here.</p> : (
                  <ul className="list">
                    {recent.map((l) => (
                      <li key={l.id}>
                        <div className="card-head" style={{ margin: 0 }}><Link to={`/leads/${l.id}`}>{l.name}</Link><StatusBadge status={l.status} /></div>
                        <div className="muted">{l.product || l.topic || 'General enquiry'} · {date(l.created_at)}</div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            {isManager && (
              <div className="card">
                <h2>Team performance</h2>
                <div className="table-wrap">
                  <table>
                    <thead><tr><th>Staff</th><th>Role</th><th>Leads</th><th>Open</th><th>Won</th><th>Lost</th><th>Won value</th></tr></thead>
                    <tbody>
                      {team.map((t) => (
                        <tr key={t.id}>
                          <td><Link to={`/leads?assignee=${t.id}`}>{t.name}</Link></td><td><span className="badge">{t.role}</span></td>
                          <td>{t.total}</td><td>{t.open}</td><td>{t.won}</td><td>{t.lost}</td><td>{baht(t.revenue)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {traffic && (
              <>
                <div className="grid">
                  <Stat label="Visitors, last 24 hours" value={traffic.today} to="/visitors" />
                  <Stat label="Visitors, last 7 days" value={traffic.week} to="/visitors" />
                  <Stat label="Visitors, all time" value={traffic.total} to="/visitors" />
                </div>
                <div className="split">
                  <div className="card">
                    <h2>Top locations</h2>
                    {traffic.cities.length === 0 ? <p className="empty">No location data yet.</p> : (
                      <ul className="list">{traffic.cities.map((c) => <li key={`${c.city}-${c.country}`} className="card-head" style={{ margin: 0 }}><span>{flag(c.country)} {place(c)}</span><strong>{c.n}</strong></li>)}</ul>
                    )}
                  </div>
                  <div className="card">
                    <h2>Most viewed pages (30 days)</h2>
                    {traffic.top.length === 0 ? <p className="empty">No page views yet.</p> : traffic.top.map((p) => (
                      <div className="hbar" key={p.path}>
                        <span title={p.path}>{p.path}</span><strong>{p.n}</strong>
                        <div className="bar"><i style={{ width: `${(p.n / traffic.top[0].n) * 100}%` }} /></div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </>
        )}
      </Loaded>
    </>
  );
}
