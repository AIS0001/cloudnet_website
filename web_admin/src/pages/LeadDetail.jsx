import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../AuthContext';
import InterestPicker from '../components/InterestPicker';
import { Loaded, Messages, PageBanner, StatusBadge, TempBadge, useAction, useLoad } from '../components/ui';
import { KIND_LABELS, SOURCE_LABELS, STATUS_LABELS, baht, bangkokDay, dateTime, day, digits, duration, isOverdue, place, time } from '../util';

export default function LeadDetail() {
  const { id } = useParams();
  const state = useLoad(() => api.get(`/leads/${id}`), id);
  return (
    <Loaded state={state}>
      {(data) => <Lead key={data.lead.id} data={data} reload={state.reload} />}
    </Loaded>
  );
}

function Lead({ data, reload }) {
  const { lead, followups, interests, transcript, visitor, pages, profile } = data;
  const { isManager } = useAuth();
  const action = useAction();
  const closed = lead.status === 'won' || lead.status === 'lost';
  const open = followups.filter((f) => !f.done_at).sort((a, b) => new Date(a.due_at) - new Date(b.due_at));
  const history = followups.filter((f) => f.done_at);

  /** Runs a change, then refreshes the page data. */
  const change = (request, message) => action.act(async () => { await request(); await reload(); }, message);

  return (
    <>
      <PageBanner title={lead.name} subtitle={`${SOURCE_LABELS[lead.source] || lead.source} · received ${dateTime(lead.created_at)}`}>
        <StatusBadge status={lead.status} />
        <Link className="btn outline" to={`/leads/${lead.id}/brief?print=1`}>Print briefing (PDF)</Link>
        <Link className="btn outline" to="/leads">Back to leads</Link>
      </PageBanner>
      <Messages error={action.error} ok={action.ok} />

      <div className="split">
        <div className="stack">
          <div className="card">
            <h2>Contact</h2>
            <dl className="kv">
              {lead.company && (<><dt>Company</dt><dd>{lead.company}</dd></>)}
              <dt>Phone</dt>
              <dd>{lead.phone ? (<><a href={`tel:${lead.phone}`}>{lead.phone}</a> · <a href={`https://wa.me/${digits(lead.phone)}`} target="_blank" rel="noreferrer">WhatsApp</a></>) : '—'}</dd>
              <dt>Email</dt><dd>{lead.email ? <a href={`mailto:${lead.email}`}>{lead.email}</a> : '—'}</dd>
              {lead.product && (<><dt>Product</dt><dd>{lead.product}</dd></>)}
              {lead.topic && (<><dt>Subject</dt><dd>{lead.topic}</dd></>)}
              {lead.viewing_date && (<><dt>Viewing</dt><dd>{day(lead.viewing_date)} {time(lead.viewing_time)}</dd></>)}
              {lead.page_url && (<><dt>Sent from</dt><dd>{lead.page_url}</dd></>)}
              {lead.deal_value && (<><dt>Deal value</dt><dd>{baht(lead.deal_value)}</dd></>)}
              {lead.lost_reason && (<><dt>Lost because</dt><dd>{lead.lost_reason}</dd></>)}
              <dt>Assigned to</dt><dd>{lead.assignee_name || 'Nobody yet'}</dd>
            </dl>
            {lead.message && <><h2 style={{ marginTop: 18 }}>Message</h2><p className="pre">{lead.message}</p></>}
          </div>

          <Interests lead={lead} interests={interests} change={change} />

          {(profile.length > 0 || lead.ai_summary || transcript.length > 0) && (
            <div className="card">
              <div className="card-head"><h2>Clario Assistant</h2><TempBadge temp={lead.ai_temperature} score={lead.ai_score} /></div>
              {profile.length > 0 && <ul>{profile.map((line) => <li key={line}>{line}</li>)}</ul>}
              {lead.ai_summary && <p className="pre">{lead.ai_summary}</p>}
              {transcript.length > 0 && (
                <details>
                  <summary>Chat transcript ({transcript.length} messages)</summary>
                  <div className="chat" style={{ marginTop: 10 }}>{transcript.map((m) => <div key={m.id} className={m.role}>{m.content}</div>)}</div>
                </details>
              )}
            </div>
          )}

          {visitor && (
            <div className="card">
              <div className="card-head"><h2>Website activity</h2>{isManager && <Link className="link" to={`/visitors/${visitor.id}`}>Full history</Link>}</div>
              <p className="muted">{place(visitor)} · {visitor.device} · {visitor.visits} visit(s) · {visitor.pages} page views</p>
              <ul className="list">
                {pages.map((p) => <li key={p.id}>{p.path}<div className="muted">{dateTime(p.created_at)} · {duration(p.seconds)}</div></li>)}
              </ul>
            </div>
          )}
        </div>

        <div className="stack">
          <div className="no-print stack">
            <StatusForm lead={lead} change={change} busy={action.busy} />
            {isManager && <AssignForm lead={lead} change={change} busy={action.busy} />}
            {!closed && <ViewingForm lead={lead} change={change} busy={action.busy} />}
            {!closed && <FollowupForm lead={lead} change={change} busy={action.busy} />}
          </div>

          <div className="card">
            <h2>Open follow-ups</h2>
            {open.length === 0 ? <p className="empty">Nothing planned.</p> : (
              <ul className="list">{open.map((f) => <OpenFollowup key={f.id} followup={f} change={change} busy={action.busy} />)}</ul>
            )}
          </div>

          <div className="card">
            <h2>History</h2>
            {history.length === 0 ? <p className="empty">No activity yet.</p> : (
              <ul className="list">
                {history.map((f) => (
                  <li key={f.id}>
                    <strong>{KIND_LABELS[f.kind]}</strong> — <span className="pre">{f.note}</span>
                    <div className="muted">{dateTime(f.done_at)}{f.user_name ? ` · ${f.user_name}` : ''}</div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

function StatusForm({ lead, change, busy }) {
  const [status, setStatus] = useState(lead.status);
  const [dealValue, setDealValue] = useState(lead.deal_value || '');
  const [lostReason, setLostReason] = useState(lead.lost_reason || '');
  useEffect(() => setStatus(lead.status), [lead.status]);
  return (
    <form className="card form" onSubmit={(e) => { e.preventDefault(); change(() => api.put(`/leads/${lead.id}/status`, { status, dealValue, lostReason }), 'Status updated.'); }}>
      <h2 style={{ margin: 0 }}>Status</h2>
      <label>Stage
        <select value={status} onChange={(e) => setStatus(e.target.value)}>{Object.entries(STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
      </label>
      {status === 'won' && <label>Deal value (THB)<input type="number" min="1" required value={dealValue} onChange={(e) => setDealValue(e.target.value)} /></label>}
      {status === 'lost' && <label>Why was it lost?<input value={lostReason} onChange={(e) => setLostReason(e.target.value)} placeholder="e.g. Chose another supplier" /></label>}
      <button className="btn primary" disabled={busy}>Save status</button>
    </form>
  );
}

function AssignForm({ lead, change, busy }) {
  const [staff, setStaff] = useState([]);
  const [userId, setUserId] = useState(lead.assigned_to || '');
  useEffect(() => { api.get('/users/options').then((r) => setStaff(r.data.staff)).catch(() => {}); }, []);
  useEffect(() => setUserId(lead.assigned_to || ''), [lead.assigned_to]);
  return (
    <form className="card form" onSubmit={(e) => { e.preventDefault(); change(() => api.put(`/leads/${lead.id}/assignee`, { userId }), 'Assignment saved.'); }}>
      <h2 style={{ margin: 0 }}>Assign</h2>
      <label>Staff member
        <select value={userId} onChange={(e) => setUserId(e.target.value)}>
          <option value="">Nobody</option>
          {staff.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.role})</option>)}
        </select>
      </label>
      <button className="btn outline" disabled={busy}>Assign</button>
    </form>
  );
}

function ViewingForm({ lead, change, busy }) {
  const [date, setDate] = useState(lead.viewing_date || '');
  const [at, setAt] = useState(time(lead.viewing_time));
  const save = (d, t, message) => change(() => api.put(`/leads/${lead.id}/viewing`, { date: d, time: t }), message);
  return (
    <form className="card form" onSubmit={(e) => { e.preventDefault(); save(date, at, 'Viewing saved.'); }}>
      <h2 style={{ margin: 0 }}>Viewing / demo</h2>
      <div className="row">
        <label>Date<input type="date" required min={bangkokDay()} value={date} onChange={(e) => setDate(e.target.value)} /></label>
        <label>Time (Bangkok)<input type="time" value={at} onChange={(e) => setAt(e.target.value)} /></label>
      </div>
      <div className="actions">
        <button className="btn outline" disabled={busy}>Save viewing</button>
        {lead.viewing_date && <button type="button" className="btn danger" disabled={busy} onClick={async () => { if (await save('', '', 'Viewing cancelled.')) { setDate(''); setAt(''); } }}>Cancel viewing</button>}
      </div>
    </form>
  );
}

function FollowupForm({ lead, change, busy }) {
  const [kind, setKind] = useState('call');
  const [due, setDue] = useState('');
  const [note, setNote] = useState('');
  const submit = async (e) => {
    e.preventDefault();
    // The picker has no time zone: the office works on Bangkok time.
    const dueAt = due ? `${due}:00+07:00` : null;
    if (await change(() => api.post(`/leads/${lead.id}/followups`, { kind, note, dueAt }), due ? 'Follow-up planned.' : 'Activity logged.')) {
      setNote('');
      setDue('');
    }
  };
  return (
    <form className="card form" onSubmit={submit}>
      <h2 style={{ margin: 0 }}>Plan or log a follow-up</h2>
      <div className="row">
        <label>Type
          <select value={kind} onChange={(e) => setKind(e.target.value)}>{Object.entries(KIND_LABELS).filter(([k]) => k !== 'system').map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        </label>
        <label>Due (leave empty if already done)<input type="datetime-local" value={due} onChange={(e) => setDue(e.target.value)} /></label>
      </div>
      <label>Note<textarea required value={note} onChange={(e) => setNote(e.target.value)} /></label>
      <button className="btn primary" disabled={busy}>{due ? 'Plan follow-up' : 'Log activity'}</button>
    </form>
  );
}

function OpenFollowup({ followup: f, change, busy }) {
  const [outcome, setOutcome] = useState('');
  return (
    <li>
      <strong>{KIND_LABELS[f.kind]}</strong> — {f.note}
      <div className={isOverdue(f.due_at) ? 'overdue' : 'muted'}>{isOverdue(f.due_at) ? 'Overdue · ' : 'Due '}{dateTime(f.due_at)}{f.user_name ? ` · ${f.user_name}` : ''}</div>
      <form className="actions no-print" style={{ marginTop: 8, flexWrap: 'nowrap' }} onSubmit={(e) => { e.preventDefault(); change(() => api.post(`/followups/${f.id}/complete`, { outcome }), 'Follow-up done.'); }}>
        <input aria-label="Outcome" placeholder="Outcome (optional)" value={outcome} onChange={(e) => setOutcome(e.target.value)} />
        <button className="btn sm" disabled={busy} style={{ whiteSpace: 'nowrap' }}>Mark done</button>
      </form>
    </li>
  );
}

function Interests({ lead, interests, change }) {
  const [editing, setEditing] = useState(false);
  const [products, setProducts] = useState([]);
  const [refs, setRefs] = useState([]);
  const [custom, setCustom] = useState('');
  const edit = () => {
    setRefs(interests.filter((i) => !i.ref.startsWith('custom:')).map((i) => i.ref));
    setCustom(interests.filter((i) => i.ref.startsWith('custom:')).map((i) => i.title).join('\n'));
    setEditing(true);
    if (!products.length) api.get('/leads/options').then((r) => setProducts(r.data.products)).catch(() => {});
  };
  const save = async (e) => {
    e.preventDefault();
    if (await change(() => api.put(`/leads/${lead.id}/interests`, { refs, custom }), 'Interests saved.')) setEditing(false);
  };
  return (
    <div className="card">
      <div className="card-head">
        <h2>Interested products</h2>
        {!editing && <button className="btn sm outline" onClick={edit}>Edit</button>}
      </div>
      {editing ? (
        <form className="form wide" onSubmit={save}>
          <InterestPicker products={products} refs={refs} custom={custom} onChange={(r, c) => { setRefs(r); setCustom(c); }} />
          <div className="actions">
            <button className="btn primary sm">Save</button>
            <button type="button" className="btn outline sm" onClick={() => setEditing(false)}>Cancel</button>
          </div>
        </form>
      ) : interests.length === 0 ? <p className="empty">None recorded yet.</p> : (
        <ul>{interests.map((i) => <li key={i.ref}>{i.title}</li>)}</ul>
      )}
    </div>
  );
}
