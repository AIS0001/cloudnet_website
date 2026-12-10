import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../AuthContext';
import { Loaded, PageBanner, Pagination, StatusBadge, TempBadge, useLoad } from '../components/ui';
import { STATUS_LABELS, date, dateTime, day, isOverdue, time } from '../util';

export default function Leads() {
  const { isManager } = useAuth();
  const [params, setParams] = useSearchParams();
  const query = params.toString();
  const state = useLoad(() => api.get(`/leads?${query}`), query);
  const [staff, setStaff] = useState([]);
  const [search, setSearch] = useState(params.get('q') || '');
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(25);

  useEffect(() => { if (isManager) api.get('/users/options').then((r) => setStaff(r.data.staff)).catch(() => {}); }, [isManager]);
  useEffect(() => { setSearch(params.get('q') || ''); setPage(1); }, [query]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  return (
    <>
      <PageBanner title="Leads" subtitle={isManager ? 'Every enquiry and customer' : 'Customers assigned to you'}>
        {isManager && <Link className="btn primary" to="/leads/new">+ Add customer</Link>}
      </PageBanner>

      <form className="card filters" onSubmit={(e) => { e.preventDefault(); set('q', search.trim()); }}>
        <label>Search
          <input value={search} onChange={(e) => setSearch(e.target.value)} onBlur={() => set('q', search.trim())} placeholder="Name, company, phone, email, product" />
        </label>
        <label>Status
          <select value={params.get('status') || ''} onChange={(e) => set('status', e.target.value)}>
            <option value="">Any status</option><option value="open">Open</option>
            {Object.entries(STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
        {isManager && (
          <label>Assigned to
            <select value={params.get('assignee') || ''} onChange={(e) => set('assignee', e.target.value)}>
              <option value="">Anyone</option><option value="none">Unassigned</option>
              {staff.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </label>
        )}
        <label>Priority
          <select value={params.get('temp') || ''} onChange={(e) => set('temp', e.target.value)}>
            <option value="">Any</option><option value="hot">Hot</option><option value="warm">Warm</option><option value="cold">Cold</option>
          </select>
        </label>
        <label>Sort
          <select value={params.get('sort') || ''} onChange={(e) => set('sort', e.target.value)}>
            <option value="">Newest first</option><option value="score">Highest AI score</option>
          </select>
        </label>
        <label className="check"><input type="checkbox" checked={params.get('overdue') === '1'} onChange={(e) => set('overdue', e.target.checked ? '1' : '')} />Overdue only</label>
        <button className="btn outline">Search</button>
      </form>

      <Loaded state={state}>
        {({ leads }) => (
          <div className="card">
            {leads.length === 0 ? <p className="empty">No leads match these filters.</p> : (
              <>
                <div className="table-wrap">
                  <table>
                    <thead><tr><th>Received</th><th>Lead</th><th>Interest</th><th>Priority</th><th>Status</th><th>Assigned</th><th>Next follow-up</th></tr></thead>
                    <tbody>
                      {leads.slice((page - 1) * size, page * size).map((l) => (
                        <tr key={l.id}>
                          <td>{date(l.created_at)}</td>
                          <td><Link to={`/leads/${l.id}`}>{l.name}</Link><small>{[l.company, l.phone, l.email].filter(Boolean).join(' · ')}</small></td>
                          <td>{l.product || l.topic || '—'}</td>
                          <td><TempBadge temp={l.ai_temperature} score={l.ai_score} /></td>
                          <td><StatusBadge status={l.status} />{l.viewing_date && <small>{day(l.viewing_date)} {time(l.viewing_time)}</small>}</td>
                          <td>{l.assignee_name || <span className="badge warn">Unassigned</span>}</td>
                          <td className={isOverdue(l.next_due) ? 'overdue' : ''}>{l.next_due ? dateTime(l.next_due) : '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <Pagination page={page} pageSize={size} total={leads.length} onPage={setPage} onSize={(s) => { setSize(s); setPage(1); }} />
              </>
            )}
          </div>
        )}
      </Loaded>
    </>
  );
}
