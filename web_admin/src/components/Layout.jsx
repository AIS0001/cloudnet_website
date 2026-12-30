import { useEffect, useState } from 'react';
import { NavLink, Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../AuthContext';
import { Footer, Logo } from './ui';

// 24x24 line icons (stroke follows the text colour)
const PATHS = {
  dashboard: 'M3 3h7v9H3zM14 3h7v5h-7zM14 12h7v9h-7zM3 16h7v5H3z',
  leads: 'M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20M10 12a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM18 8v6M15 11h6',
  viewings: 'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4M9 15l2 2 4-4',
  followups: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  bell: 'M6 9a6 6 0 0 1 12 0c0 7 2 8 2 8H4s2-1 2-8M10 21h4',
  visitors: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  seo: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4M8 12l2-2 2 2 2-3',
  aeo: 'M4 5h16v11H9l-5 4zM10 9a2 2 0 1 1 3 1.7c-.7.4-1 .8-1 1.5M12 14h.01',
  geo: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c2.5 2.5 3.8 5.5 3.8 9S14.500 18.500 12 21c-2.500-2.500-3.800-5.500-3.800-9S9.500 5.500 12 3z',
  company: 'M4 21V4h10v17M14 9h6v12M2 21h20M8 8h2M8 12h2M8 16h2',
  staff: 'M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20M10 12a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM20 20v-1.5a3.5 3.5 0 0 0-2.5-3.3M15.5 5.2a3.5 3.5 0 0 1 0 6.600',
  ai: 'M12 3l1.8 4.7L18.5 9.500l-4.7 1.8L12 16l-1.8-4.7L5.500 9.500l4.7-1.8zM18 15l.9 2.100L21 18l-2.100.9L18 21l-.9-2.100L15 18l2.100-.9z',
  jobs: 'M3 8h18v12H3zM8 8V5h8v3M3 13h18M11 13h2',
  download: 'M12 3v12M7 10l5 5 5-5M4 20h16',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
};
export function Icon({ name }) {
  return (
    <svg className="nav-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}

const stored = () => { try { return localStorage.getItem('cn-sidebar') === 'collapsed'; } catch { return false; } };

export default function Layout() {
  const { user, logout, isManager } = useAuth();
  const nav = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(stored); // desktop only: icon-only sidebar
  const [unread, setUnread] = useState(0);

  useEffect(() => { setOpen(false); window.scrollTo(0, 0); }, [pathname]);
  useEffect(() => {
    const check = () => api.get('/notifications/unread-count').then((r) => setUnread(r.data.count)).catch(() => {});
    check();
    const timer = setInterval(check, 60_000);
    window.addEventListener('cn-notifications-read', check);
    return () => { clearInterval(timer); window.removeEventListener('cn-notifications-read', check); };
  }, [pathname]);

  const toggle = () => setCollapsed((c) => {
    try { localStorage.setItem('cn-sidebar', c ? 'expanded' : 'collapsed'); } catch { /* private mode */ }
    return !c;
  });
  const item = (to, name, label, count, end) => (
    <NavLink to={to} end={end} className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')} title={collapsed ? label : undefined}>
      <Icon name={name} /><span className="nav-label">{label}</span>
      {count > 0 && <span className="nav-count">{count > 99 ? '99+' : count}</span>}
    </NavLink>
  );
  const signOut = () => { logout(); nav('/login'); };

  return (
    <div className={`shell ${collapsed ? 'collapsed' : ''}`}>
      <header className="topbar">
        <div className="brand"><Logo /></div>
        <button className="burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? '✕' : '☰'}</button>
      </header>
      {open && <div className="scrim" onClick={() => setOpen(false)} />}
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="brand">{collapsed ? <img src="/favicon.png" alt="CloudNet Softwares" className="logo-mini" /> : <Logo />}</div>
        <button className="collapse-btn" onClick={toggle} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={collapsed ? 'M9 6l6 6-6 6' : 'M15 6l-6 6 6 6'} />
          </svg>
          <span className="nav-label">Collapse</span>
        </button>
        <nav>
          {item('/', 'dashboard', 'Dashboard', 0, true)}
          <div className="nav-section">Sales</div>
          {item('/leads', 'leads', 'Leads')}
          {item('/viewings', 'viewings', 'Viewings')}
          {item('/followups', 'followups', 'Follow-ups')}
          {item('/notifications', 'bell', 'Notifications', unread)}
          {isManager && (
            <>
              <div className="nav-section">Website</div>
              {item('/visitors', 'visitors', 'Visitors')}
              {item('/seo', 'seo', 'SEO')}
              {item('/aeo', 'aeo', 'AEO')}
              {item('/geo', 'geo', 'GEO')}
              {item('/jobs', 'jobs', 'Jobs / Vacancies')}
              {item('/downloads', 'download', 'Downloads')}
              <div className="nav-section">Manage</div>
              {item('/company', 'company', 'Company')}
              {item('/meta', 'seo', 'Meta Ads')}
              {item('/staff', 'staff', 'Staff')}
              {item('/ai', 'ai', 'Clario Assistant')}
            </>
          )}
          <div className="nav-section">Account</div>
          {item('/profile', 'user', 'My profile')}
        </nav>
        <div className="sidebar-foot">
          <div className="who">
            <strong>{user.name}</strong>
            <span className="badge dark">{user.role}</span>
          </div>
          <button className="btn ghost-light" onClick={signOut} title="Sign out">
            <span className="nav-label">Sign out</span><span className="out-icon" aria-hidden="true">⎋</span>
          </button>
        </div>
      </aside>
      <div className="main">
        <main className="content">
          <div className="topline">
            <Link to="/notifications" className="bell" aria-label={`Notifications (${unread} unread)`}>
              <Icon name="bell" />{unread > 0 && <span className="nav-count">{unread > 99 ? '99+' : unread}</span>}
            </Link>
            <Link to="/profile" className="bell"><Icon name="user" /><span>{user.name}</span></Link>
          </div>
          <Outlet />
        </main>
        <Footer />
      </div>
    </div>
  );
}
