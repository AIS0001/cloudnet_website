import { useCallback, useEffect, useRef, useState } from 'react';
import { errMsg } from '../api';
import logo from '../assets/logo-white.png';
import { STATUS_LABELS } from '../util';

/** Runs `load` on mount and whenever `key` changes. A slow, outdated response never overwrites a newer one. */
export function useLoad(load, key = '') {
  const [state, setState] = useState({ data: null, error: '', loading: true });
  const latest = useRef(0);
  const fn = useRef(load);
  fn.current = load;
  const reload = useCallback(async () => {
    const mine = ++latest.current;
    setState((s) => ({ ...s, loading: true }));
    try {
      const { data } = await fn.current();
      if (mine === latest.current) setState({ data, error: '', loading: false });
    } catch (e) {
      if (mine === latest.current) setState((s) => ({ data: s.data, error: errMsg(e), loading: false }));
    }
  }, []);
  useEffect(() => { reload(); }, [reload, key]);
  return { ...state, reload };
}

/** Runs an action with busy / success / error state for a button or form. */
export function useAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');
  const act = async (fn, success = '') => {
    setBusy(true);
    setError('');
    setOk('');
    try {
      await fn();
      setOk(success);
      return true;
    } catch (e) {
      setError(errMsg(e));
      return false;
    } finally {
      setBusy(false);
    }
  };
  return { busy, error, ok, act, setError, setOk };
}

export const Messages = ({ error, ok }) => (
  <>
    {error && <div className="alert err" role="alert">{error}</div>}
    {ok && <div className="alert ok" role="status">{ok}</div>}
  </>
);

/** Shows a spinner or the error until the data is there. */
export function Loaded({ state, children }) {
  if (state.data) return <>{state.error && <div className="alert err">{state.error}</div>}{children(state.data)}</>;
  if (state.error) return <div className="alert err">{state.error} <button className="btn sm outline" onClick={state.reload}>Try again</button></div>;
  return <p className="muted"><span className="spin" /> Loading…</p>;
}

export const Logo = ({ className = '' }) => <img src={logo} alt="CloudNet Softwares" className={`logo ${className}`} />;

export const Footer = ({ className = '' }) => (
  <footer className={`app-footer ${className}`}>
    <span>© {new Date().getFullYear()} <strong>CloudNet Softwares</strong></span>
    <span>Website admin</span>
  </footer>
);

export function PageBanner({ title, subtitle, children }) {
  return (
    <div className="banner">
      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {children ? <div className="actions">{children}</div> : <Logo className="banner-logo" />}
    </div>
  );
}

const STATUS_CLASS = { new: 'dark', contacted: 'run', viewing: 'warn', negotiation: 'warn', won: 'ok', lost: 'fail' };
export const StatusBadge = ({ status }) => <span className={`badge ${STATUS_CLASS[status] || ''}`}>{STATUS_LABELS[status] || status}</span>;

const TEMP_CLASS = { hot: 'fail', warm: 'warn', cold: '' };
export const TempBadge = ({ temp, score }) => (temp ? <span className={`badge ${TEMP_CLASS[temp]}`}>{temp}{score != null ? ` ${score}` : ''}</span> : <span className="muted">—</span>);
export const IntentBadge = ({ score }) => (score == null ? <span className="muted">—</span> : <TempBadge temp={score >= 70 ? 'hot' : score >= 40 ? 'warm' : 'cold'} score={score} />);

export function Pagination({ page, pageSize, total, onPage, onSize, sizes = [25, 50, 100] }) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (total <= sizes[0] && pages === 1) return null;
  return (
    <div className="pager">
      <span className="muted">{total} total · page {page} of {pages}</span>
      <div className="actions">
        {onSize && (
          <select aria-label="Rows per page" value={pageSize} onChange={(e) => onSize(Number(e.target.value))}>
            {sizes.map((s) => <option key={s} value={s}>{s} per page</option>)}
          </select>
        )}
        <button type="button" className="btn sm outline" disabled={page <= 1} onClick={() => onPage(page - 1)}>Previous</button>
        <button type="button" className="btn sm outline" disabled={page >= pages} onClick={() => onPage(page + 1)}>Next</button>
      </div>
    </div>
  );
}

/** Label with a live character counter. */
export function Field({ label, value = '', ideal, max, hint, textarea, onChange, ...rest }) {
  const Tag = textarea ? 'textarea' : 'input';
  return (
    <label>
      <span className="label-row">
        {label}
        {ideal && <small className={value.length > ideal ? 'over' : ''}>{value.length}/{ideal}</small>}
      </span>
      <Tag value={value} maxLength={max} onChange={(e) => onChange(e.target.value)} {...rest} />
      {hint && <small>{hint}</small>}
    </label>
  );
}

/** Warns before the tab is closed while there are unsaved changes. */
export function useUnsavedWarning(dirty) {
  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (e) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);
}
