import { Link } from 'react-router-dom';
import api from '../api';
import { Loaded, PageBanner, StatusBadge, TempBadge, useLoad } from '../components/ui';
import { bangkokDay, day, time } from '../util';

export default function Viewings() {
  const state = useLoad(() => api.get('/viewings'));
  return (
    <>
      <PageBanner title="Viewings" subtitle="Upcoming product demos and site visits (Bangkok time)" />
      <Loaded state={state}>
        {({ viewings }) => {
          if (!viewings.length) {
            return <div className="card"><p className="empty">No upcoming viewings. Set one from a lead’s page, or Clario Assistant books them from the website chat.</p></div>;
          }
          const days = viewings.reduce((m, v) => m.set(v.viewing_date, [...(m.get(v.viewing_date) || []), v]), new Map());
          return [...days].map(([d, list]) => (
            <div className="card" key={d}>
              <div className="card-head">
                <h2>{day(d)}</h2>
                {d === bangkokDay() && <span className="badge dark">Today</span>}
              </div>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Time</th><th>Customer</th><th>About</th><th>Status</th><th>Priority</th><th>Assigned</th></tr></thead>
                  <tbody>
                    {list.map((v) => (
                      <tr key={v.id}>
                        <td><strong>{time(v.viewing_time) || '—'}</strong></td>
                        <td><Link to={`/leads/${v.id}`}>{v.name}</Link><small>{[v.company, v.phone].filter(Boolean).join(' · ')}</small></td>
                        <td>{v.product || '—'}</td>
                        <td><StatusBadge status={v.status} /></td>
                        <td><TempBadge temp={v.ai_temperature} score={v.ai_score} /></td>
                        <td>{v.assignee_name || <span className="badge warn">Unassigned</span>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ));
        }}
      </Loaded>
    </>
  );
}
