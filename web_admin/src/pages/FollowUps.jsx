import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../AuthContext';
import { Loaded, Messages, PageBanner, StatusBadge, useAction, useLoad } from '../components/ui';
import { KIND_LABELS, dateTime, isOverdue } from '../util';

export default function FollowUps() {
  const { isManager } = useAuth();
  const [all, setAll] = useState(false);
  const state = useLoad(() => api.get(`/followups${all ? '?all=1' : ''}`), String(all));
  const action = useAction();
  const done = (f) => {
    const outcome = window.prompt(`Mark done: ${KIND_LABELS[f.kind]} — ${f.lead_name}\n\nWhat happened? (optional)`, '');
    if (outcome === null) return;
    action.act(async () => { await api.post(`/followups/${f.id}/complete`, { outcome }); await state.reload(); }, 'Follow-up done.');
  };

  return (
    <>
      <PageBanner title="Follow-ups" subtitle={all ? 'Open tasks for the whole team' : 'Your open tasks'}>
        {isManager && <button className="btn outline" onClick={() => setAll(!all)}>{all ? 'Show only mine' : 'Show whole team'}</button>}
      </PageBanner>
      <Messages error={action.error} ok={action.ok} />
      <Loaded state={state}>
        {({ followups }) => (
          <div className="card">
            {followups.length === 0 ? <p className="empty">Nothing to follow up. 🎉</p> : (
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Due</th><th>Lead</th><th>Task</th><th>Staff</th><th /></tr></thead>
                  <tbody>
                    {followups.map((f) => (
                      <tr key={f.id}>
                        <td className={isOverdue(f.due_at) ? 'overdue' : ''}>{dateTime(f.due_at)}{isOverdue(f.due_at) && <small className="overdue">Overdue</small>}</td>
                        <td><Link to={`/leads/${f.lead_id}`}>{f.lead_name}</Link><small>{f.lead_phone}</small><StatusBadge status={f.lead_status} /></td>
                        <td><strong>{KIND_LABELS[f.kind]}</strong><small>{f.note}</small></td>
                        <td>{f.user_name || <span className="badge warn">Unassigned</span>}</td>
                        <td><button className="btn sm outline" disabled={action.busy} onClick={() => done(f)}>Done</button></td>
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
