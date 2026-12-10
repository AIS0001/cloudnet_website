import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { Loaded, PageBanner, useLoad } from '../components/ui';
import { dateTime } from '../util';

export default function Notifications() {
  const state = useLoad(() => api.get('/notifications'));
  const loaded = Boolean(state.data);
  // Opening the page marks everything read; the list already on screen keeps its "New" markers.
  useEffect(() => {
    if (loaded) api.post('/notifications/read-all').then(() => window.dispatchEvent(new Event('cn-notifications-read'))).catch(() => {});
  }, [loaded]);

  return (
    <>
      <PageBanner title="Notifications" subtitle="New enquiries, assignments and viewing requests" />
      <Loaded state={state}>
        {({ notifications }) => (
          <div className="card">
            {notifications.length === 0 ? <p className="empty">No notifications yet.</p> : (
              <ul className="list">
                {notifications.map((n) => (
                  <li key={n.id}>
                    <div className="card-head" style={{ margin: 0 }}>
                      <strong>{n.title}</strong>
                      {!n.read_at && <span className="badge dark">New</span>}
                    </div>
                    <div className="muted">{dateTime(n.created_at)}</div>
                    <details><summary>Details</summary><p className="pre">{n.body.replace(/\n*Open( lead)?: \S+\s*$/, '')}</p></details>
                    {n.lead_id && <Link to={`/leads/${n.lead_id}`}>Open lead →</Link>}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </Loaded>
    </>
  );
}
