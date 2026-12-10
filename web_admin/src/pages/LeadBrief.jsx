/**
 * Printable customer briefing for one lead, so staff can read everything before a call or meeting.
 * A4. "Save as PDF" uses the browser's print dialog, which also handles Thai and Korean text.
 */
import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import api from '../api';
import logo from '../assets/logo-white.png';
import { Loaded, useLoad } from '../components/ui';
import { KIND_LABELS, SOURCE_LABELS, STATUS_LABELS, baht, date, dateTime, day, duration, isOverdue, place, time } from '../util';
import css from './brief.css?inline';

/** Used until the details on the Company page have been saved. */
const COMPANY = {
  company: 'CloudNet Softwares', phone: '+66 94 871 2350', email: 'info@cloudnetsoftwares.com', lineId: '@cloudnetsoftwares',
  address: '109/19, Soi 14, Pattaya, Moo 10, Nong Prue, Banglamung, Chonburi',
};

/** Chat replies may contain Markdown links and bold: print them as plain text. */
const plain = (text) => String(text || '').replace(/\[([^\]]+)\]\([^)\s]+\)/g, '$1').replace(/\*\*(.+?)\*\*/g, '$1');

export default function LeadBrief() {
  const { id } = useParams();
  const state = useLoad(() => api.get(`/leads/${id}`), id);
  const [business, setBusiness] = useState(null);

  useEffect(() => {
    api.get('/public/site')
      .then((r) => setBusiness({ ...COMPANY, ...(r.data.company || {}) }))
      .catch(() => setBusiness(COMPANY));
  }, []);

  return (
    <div className="bf">
      <style>{css}</style>
      <Loaded state={state}>
        {(data) => (business ? <Document data={data} business={business} /> : <p className="bf-wait">Preparing…</p>)}
      </Loaded>
    </div>
  );
}

function Document({ data, business }) {
  const { lead, followups, interests, transcript, visitor, pages, profile } = data;
  const [params] = useSearchParams();
  const open = followups.filter((f) => !f.done_at && f.due_at).sort((a, b) => new Date(a.due_at) - new Date(b.due_at));
  const history = followups.filter((f) => f.done_at);
  const next = open[0];
  const autoPrint = params.has('print');

  // The page title becomes the suggested PDF file name.
  useEffect(() => {
    const before = document.title;
    document.title = `Customer briefing - ${lead.name} - Lead ${lead.id}`;
    return () => { document.title = before; };
  }, [lead.id, lead.name]);

  useEffect(() => {
    if (!autoPrint) return undefined;
    let cancelled = false;
    let timer;
    const images = [...document.images].map((i) => i.decode().catch(() => {}));
    Promise.all([...images, document.fonts.ready]).then(() => { if (!cancelled) timer = setTimeout(() => window.print(), 300); });
    return () => { cancelled = true; clearTimeout(timer); };
  }, [autoPrint]);

  const details = [
    ['Company', lead.company],
    ['Phone', lead.phone],
    ['Email', lead.email],
    ['Product', lead.product],
    ['Subject', lead.topic],
    ['Source', SOURCE_LABELS[lead.source] || lead.source],
    ['Sent from', lead.page_url],
    ['Deal value', lead.deal_value ? baht(lead.deal_value) : ''],
    ['Lost because', lead.lost_reason],
  ].filter(([, value]) => value);

  return (
    <>
      <div className="bf-toolbar">
        <Link to={`/leads/${lead.id}`}>← Back to lead</Link>
        <button type="button" onClick={() => window.print()}>Print / Save as PDF</button>
      </div>

      <div className="bf-sheet">
        <table className="bf-doc">
          <thead>
            <tr><td>
              <header className="bf-head">
                <img src={logo} alt={business.company} />
                <div>
                  <b>Customer briefing</b>
                  <span>Lead #{lead.id} · Prepared {date(new Date())}</span>
                </div>
              </header>
            </td></tr>
          </thead>
          <tfoot>
            <tr><td><div className="bf-footspace" /></td></tr>
          </tfoot>
          <tbody>
            <tr><td className="bf-body">
              <div className="bf-title">
                <div>
                  <h1>{lead.name}</h1>
                  <p>{lead.company ? `${lead.company} · ` : ''}Received {dateTime(lead.created_at)}</p>
                </div>
                <div className="bf-badges">
                  <span className="bf-badge">{STATUS_LABELS[lead.status] || lead.status}</span>
                  {lead.ai_temperature && <span className={`bf-badge bf-${lead.ai_temperature}`}>{lead.ai_temperature} · {lead.ai_score ?? 0}/100</span>}
                </div>
              </div>

              <div className="bf-tiles">
                <div><small>Phone</small><strong>{lead.phone || '—'}</strong></div>
                <div><small>Assigned to</small><strong>{lead.assignee_name || 'Nobody yet'}</strong></div>
                <div><small>Viewing / demo</small><strong>{lead.viewing_date ? `${day(lead.viewing_date)} ${time(lead.viewing_time)}` : 'Not booked'}</strong></div>
                <div><small>Next follow-up</small><strong className={next && isOverdue(next.due_at) ? 'bf-late' : ''}>{next ? dateTime(next.due_at) : 'None planned'}</strong></div>
              </div>

              <section>
                <h2>Customer details</h2>
                <dl>
                  {details.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
                </dl>
                {lead.message && <blockquote>{lead.message}</blockquote>}
              </section>

              {interests.length > 0 && (
                <section>
                  <h2>Interested products</h2>
                  <ul className="bf-chips">{interests.map((i) => <li key={i.ref}>{i.title}</li>)}</ul>
                </section>
              )}

              {(profile.length > 0 || lead.ai_summary) && (
                <section>
                  <h2>Clario Assistant insights</h2>
                  {profile.length > 0 && <ul className="bf-chips">{profile.map((line) => <li key={line}>{line}</li>)}</ul>}
                  {lead.ai_summary && <div className="bf-summary"><h3>Summary and next step</h3><p>{lead.ai_summary}</p></div>}
                </section>
              )}

              {open.length > 0 && (
                <section>
                  <h2>Open follow-ups</h2>
                  <Activity items={open} when="due_at" label="Due" />
                </section>
              )}

              {history.length > 0 && (
                <section>
                  <h2>Contact history</h2>
                  <Activity items={history} when="done_at" label="Date" />
                </section>
              )}

              {transcript.length > 0 && (
                <section>
                  <h2>Chat with Clario Assistant</h2>
                  <div className="bf-chat">
                    {transcript.map((m) => (
                      <div key={m.id} className={m.role === 'user' ? 'bf-them' : 'bf-us'}>
                        <small>{m.role === 'user' ? lead.name : 'Clario Assistant'}</small>
                        <p>{plain(m.content)}</p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {visitor && (
                <section>
                  <h2>Website activity</h2>
                  <p>{place(visitor)} · {visitor.device} · {visitor.visits} visit(s) · {visitor.pages} page views</p>
                  {pages.length > 0 && (
                    <table className="bf-table">
                      <thead><tr><th>Recently viewed page</th><th>When</th><th>Time spent</th></tr></thead>
                      <tbody>{pages.slice(0, 8).map((p) => <tr key={p.id}><td>{p.path}</td><td>{dateTime(p.created_at)}</td><td>{duration(p.seconds)}</td></tr>)}</tbody>
                    </table>
                  )}
                </section>
              )}

              <section className="bf-notes">
                <h2>Meeting notes</h2>
                {[1, 2, 3, 4, 5, 6].map((n) => <i key={n} />)}
              </section>
            </td></tr>
          </tbody>
        </table>

        <footer className="bf-foot">
          <div>
            <b>{business.company}</b>
            <span>{[business.phone, business.email, business.lineId && `LINE ${business.lineId}`].filter(Boolean).join('  ·  ')}</span>
            <span>{business.address}</span>
          </div>
          <em>Confidential<br />Internal use only</em>
        </footer>
      </div>
    </>
  );
}

function Activity({ items, when, label }) {
  return (
    <table className="bf-table">
      <thead><tr><th>{label}</th><th>Type</th><th>Note</th><th>By</th></tr></thead>
      <tbody>
        {items.map((f) => (
          <tr key={f.id}>
            <td className={when === 'due_at' && isOverdue(f.due_at) ? 'bf-late' : ''}>{dateTime(f[when])}</td>
            <td>{KIND_LABELS[f.kind] || f.kind}</td>
            <td className="bf-note">{f.note}</td>
            <td>{f.user_name || '—'}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
