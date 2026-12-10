import { useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { errMsg } from '../api';
import { Footer, Logo } from '../components/ui';
import { Icon } from '../components/Layout';

const FEATURES = [
  ['leads', 'Leads & customers', 'Every website enquiry and chat in one list, assigned to your team.'],
  ['followups', 'Follow-ups & viewings', 'Calls, demos and site visits with due dates, so nothing is forgotten.'],
  ['visitors', 'Visitors', 'See which products people look at and where they come from.'],
  ['seo', 'SEO', 'Edit page titles, descriptions and keywords without touching code.'],
  ['aeo', 'AEO & GEO', 'Publish answers and facts that Google and AI assistants can quote.'],
  ['ai', 'Clario Assistant', 'Answers visitors on the website and books demos for you.'],
];

export default function Login() {
  const { user, login } = useAuth();
  const from = useLocation().state?.from || '/';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={from} replace />;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await login(email, password, remember);
    } catch (err) {
      setError(errMsg(err));
      setBusy(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-hero">
        <div className="hero-bg" aria-hidden="true"><span className="hero-glow" /></div>
        <div className="hero-inner">
          <h1 className="sr-only">CloudNet Softwares admin</h1>
          <Logo className="hero-logo" />
          <p>Run your website and sales from one place: leads, follow-ups, visitors and search visibility.</p>
          <div className="feature-grid">
            {FEATURES.map(([icon, title, text]) => (
              <div className="feature" key={title}>
                <div className="feature-icon"><Icon name={icon} /></div>
                <div><h3>{title}</h3><p>{text}</p></div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="login-form">
        <form className="form" onSubmit={submit}>
          <div className="login-badge" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" />
            </svg>
          </div>
          <h2 style={{ fontSize: 24, margin: 0 }}>Sign in</h2>
          <p className="muted" style={{ margin: '-8px 0 0' }}>CloudNet website admin</p>
          {error && <div className="alert err" role="alert">{error}</div>}
          <label>Email
            <input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} autoFocus required />
          </label>
          <label>Password
            <input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </label>
          <label className="check"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />Keep me signed in for 30 days</label>
          <button className="btn primary" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        </form>
        <Footer className="login-foot" />
      </div>
    </div>
  );
}
