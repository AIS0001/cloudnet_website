import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../api';
import { IntentBadge, Loaded, PageBanner, Pagination, useLoad } from '../components/ui';
import { bangkokDay, countryName, dateTime, flag, languageName, place } from '../util';

const PRESETS = [
  ['Today', () => [bangkokDay(), bangkokDay()]],
  ['Yesterday', () => [bangkokDay(1), bangkokDay(1)]],
  ['Last 7 days', () => [bangkokDay(6), bangkokDay()]],
  ['Last 30 days', () => [bangkokDay(29), bangkokDay()]],
  ['This month', () => [`${bangkokDay().slice(0, 8)}01`, bangkokDay()]],
];

export default function Visitors() {
  const [params, setParams] = useSearchParams();
  const query = params.toString();
  const state = useLoad(() => api.get(`/visitors?${query}`), query);
  const [options, setOptions] = useState({ countries: [], cities: [], languages: [] });
  const [text, setText] = useState({ q: params.get('q') || '', page: params.get('page') || '' });

  useEffect(() => { api.get('/visitors/filters').then((r) => setOptions(r.data)).catch(() => {}); }, []);

  /** Any filter change goes back to page 1. */
  const set = (changes) => {
    const next = new URLSearchParams(params);
    next.delete('pageNo');
    for (const [k, v] of Object.entries(changes)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    setParams(next, { replace: true });
  };
  const select = (key, label, children) => (
    <label>{label}
      <select value={params.get(key) || ''} onChange={(e) => set(key === 'country' ? { country: e.target.value, city: '' } : { [key]: e.target.value })}>{children}</select>
    </label>
  );
  const country = params.get('country');

  return (
    <>
      <PageBanner title="Visitors" subtitle="People who accepted cookies on the website" />
      <form className="card" onSubmit={(e) => { e.preventDefault(); set(text); }}>
        <div className="chips">
          <button type="button" className={`chip${!params.get('from') && !params.get('to') ? ' sel' : ''}`} onClick={() => set({ from: '', to: '' })}>All</button>
          {PRESETS.map(([label, range]) => {
            const [from, to] = range();
            const selected = params.get('from') === from && params.get('to') === to;
            return <button type="button" key={label} className={`chip${selected ? ' sel' : ''}`} onClick={() => set({ from, to })}>{label}</button>;
          })}
          <button type="button" className="chip" onClick={() => { setText({ q: '', page: '' }); setParams({}, { replace: true }); }}>Clear filters</button>
        </div>
        <div className="filters">
          <label>From<input type="date" value={params.get('from') || ''} onChange={(e) => set({ from: e.target.value })} /></label>
          <label>To<input type="date" value={params.get('to') || ''} onChange={(e) => set({ to: e.target.value })} /></label>
          {select('basis', 'Date means', <><option value="">Last seen</option><option value="first">First visit</option></>)}
          {select('country', 'Country', <><option value="">Any</option>{options.countries.map((c) => <option key={c.country} value={c.country}>{countryName(c.country)} ({c.n})</option>)}</>)}
          {select('city', 'City', <><option value="">Any</option>{options.cities.filter((c) => !country || c.country === country).map((c) => <option key={`${c.city}-${c.country}`} value={c.city}>{c.city} ({c.n})</option>)}</>)}
          {select('device', 'Device', <><option value="">Any</option><option value="desktop">Desktop</option><option value="mobile">Mobile</option><option value="tablet">Tablet</option></>)}
          {select('language', 'Language', <><option value="">Any</option>{options.languages.map((l) => <option key={l.lang} value={l.lang}>{languageName(l.lang)} ({l.n})</option>)}</>)}
          {select('intent', 'AI intent', <><option value="">Any</option><option value="hot">Hot (70+)</option><option value="warm">Warm (40–69)</option><option value="cold">Cold (under 40)</option><option value="none">Not analysed</option></>)}
          {select('lead', 'Sent an enquiry', <><option value="">Either</option><option value="yes">Yes</option><option value="no">No</option></>)}
          {select('returning', 'Returning', <><option value="">Any</option><option value="1">2+ visits only</option></>)}
          {select('sort', 'Sort by', <><option value="">Last seen</option><option value="first">Newest visitor</option><option value="visits">Most visits</option><option value="pages">Most pages</option><option value="score">Highest intent</option></>)}
          <label>Viewed page<input value={text.page} onChange={(e) => setText({ ...text, page: e.target.value })} placeholder="e.g. nightpulse" /></label>
          <label>Search<input value={text.q} onChange={(e) => setText({ ...text, q: e.target.value })} placeholder="City, lead name, referrer" /></label>
          <button className="btn outline">Search</button>
        </div>
      </form>

      <Loaded state={state}>
        {({ visitors, total, page, pageSize }) => (
          <div className="card">
            {visitors.length === 0 ? <p className="empty">No visitors match. Visits are recorded once the website is connected and a visitor accepts cookies.</p> : (
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Last seen</th><th>First visit</th><th>Location</th><th>Device</th><th>Visits</th><th>Pages</th><th>Intent</th><th>Lead</th><th /></tr></thead>
                  <tbody>
                    {visitors.map((v) => (
                      <tr key={v.id}>
                        <td>{dateTime(v.last_seen)}</td>
                        <td>{dateTime(v.first_seen)}</td>
                        <td>{flag(v.country)} {place(v)}</td>
                        <td>{v.device}<small>{v.browser}</small></td>
                        <td>{v.visits}</td>
                        <td>{v.pages}</td>
                        <td><IntentBadge score={v.ai_score} /></td>
                        <td>{v.lead_id ? <Link to={`/leads/${v.lead_id}`}>{v.lead_name || 'Open lead'}</Link> : '—'}</td>
                        <td><Link className="link" to={`/visitors/${v.id}`}>History</Link></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <Pagination page={page} pageSize={pageSize} total={total}
              onPage={(n) => { const next = new URLSearchParams(params); next.set('pageNo', n); setParams(next, { replace: true }); }}
              onSize={(s) => set({ size: String(s) })} />
          </div>
        )}
      </Loaded>
    </>
  );
}
