import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { errMsg } from '../api';
import InterestPicker from '../components/InterestPicker';
import { Messages, PageBanner } from '../components/ui';
import { SOURCE_LABELS, STATUS_LABELS } from '../util';

const EMPTY = { name: '', company: '', phone: '', email: '', source: 'existing-customer', status: 'new', dealValue: '', assignedTo: '', topic: '', notes: '', refs: [], custom: '' };

export default function LeadNew() {
  const nav = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [options, setOptions] = useState({ products: [], sources: [] });
  const [staff, setStaff] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');
  const [duplicate, setDuplicate] = useState(null);

  useEffect(() => {
    api.get('/leads/options').then((r) => setOptions(r.data)).catch((e) => setError(errMsg(e)));
    api.get('/users/options').then((r) => setStaff(r.data.staff)).catch(() => {});
  }, []);

  const bind = (key) => ({ value: form[key], onChange: (e) => setForm((f) => ({ ...f, [key]: e.target.value })) });

  const save = async ({ another = false, allowDuplicate = false } = {}) => {
    setBusy(true);
    setError('');
    setOk('');
    setDuplicate(null);
    try {
      const { data } = await api.post('/leads', { ...form, allowDuplicate });
      if (!another) return nav(`/leads/${data.id}`);
      setOk(`${form.name} saved. Add the next customer.`);
      // Keep the source, status and owner: they are usually the same for a whole list.
      setForm((f) => ({ ...EMPTY, source: f.source, status: f.status, assignedTo: f.assignedTo }));
      window.scrollTo(0, 0);
    } catch (e) {
      setDuplicate(e.response?.data?.duplicate || null);
      setError(errMsg(e));
    }
    setBusy(false);
  };

  return (
    <>
      <PageBanner title="Add customer" subtitle="Enter a walk-in, phone or existing customer by hand">
        <Link className="btn outline" to="/leads">Back to leads</Link>
      </PageBanner>
      <Messages ok={ok} />
      <form className="form wide" onSubmit={(e) => { e.preventDefault(); save(); }}>
        <div className="card form wide">
          <h2>Customer</h2>
          <div className="row">
            <label>Name *<input {...bind('name')} required minLength={2} /></label>
            <label>Company / business<input {...bind('company')} /></label>
          </div>
          <div className="row">
            <label>Phone<input type="tel" {...bind('phone')} /></label>
            <label>Email<input type="email" {...bind('email')} /></label>
          </div>
          <p className="muted" style={{ margin: 0 }}>A phone number or an email address is required.</p>
        </div>

        <div className="card form wide">
          <h2>Details</h2>
          <div className="row three">
            <label>Where from
              <select {...bind('source')}>{options.sources.map((s) => <option key={s} value={s}>{SOURCE_LABELS[s] || s}</option>)}</select>
            </label>
            <label>Status
              <select {...bind('status')}>{Object.entries(STATUS_LABELS).filter(([k]) => k !== 'lost').map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
            </label>
            <label>Assign to
              <select {...bind('assignedTo')}><option value="">Not assigned yet</option>{staff.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
            </label>
          </div>
          {form.status === 'won' && <label>Deal value (THB)<input type="number" min="0" {...bind('dealValue')} /></label>}
          <label>Subject<input {...bind('topic')} placeholder="e.g. Wants a POS for a second branch" /></label>
          <label>Notes<textarea {...bind('notes')} /></label>
        </div>

        <div className="card form wide">
          <h2>Interested in</h2>
          <InterestPicker products={options.products} refs={form.refs} custom={form.custom} onChange={(refs, custom) => setForm((f) => ({ ...f, refs, custom }))} />
        </div>

        {error && (
          <div className="alert err" role="alert">
            {error}
            {duplicate && (
              <div className="actions" style={{ marginTop: 8 }}>
                <Link to={`/leads/${duplicate.id}`}>Open {duplicate.name}</Link>
                <button type="button" className="btn sm danger" onClick={() => save({ allowDuplicate: true })}>Save anyway</button>
              </div>
            )}
          </div>
        )}
        <div className="actions">
          <button className="btn primary" disabled={busy}>{busy ? 'Saving…' : 'Save customer'}</button>
          <button type="button" className="btn outline" disabled={busy} onClick={(e) => e.currentTarget.form.reportValidity() && save({ another: true })}>Save and add another</button>
        </div>
      </form>
    </>
  );
}
