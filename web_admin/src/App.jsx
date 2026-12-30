import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useAuth } from './AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Leads from './pages/Leads';
import LeadNew from './pages/LeadNew';
import LeadDetail from './pages/LeadDetail';
import LeadBrief from './pages/LeadBrief';
import Viewings from './pages/Viewings';
import FollowUps from './pages/FollowUps';
import Notifications from './pages/Notifications';
import Visitors from './pages/Visitors';
import VisitorDetail from './pages/VisitorDetail';
import Seo from './pages/Seo';
import Aeo from './pages/Aeo';
import Geo from './pages/Geo';
import Company from './pages/Company';
import MetaAds from './pages/MetaAds';
import Staff from './pages/Staff';
import Downloads from './pages/Downloads';
import DownloadEdit from './pages/DownloadEdit';
import Jobs from './pages/Jobs';
import JobEdit from './pages/JobEdit';
import AiAssistant from './pages/AiAssistant';
import Profile from './pages/Profile';

function Protected({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <div className="center muted">Loading…</div>;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  return children;
}

/** The server enforces this too; here it just avoids showing a page full of errors. */
function Managers({ children }) {
  return useAuth().isManager ? children : <Navigate to="/" replace />;
}

export default function App() {
  const manager = (el) => <Managers>{el}</Managers>;
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      {/* Printable page: signed in, but without the sidebar. */}
      <Route path="/leads/:id/brief" element={<Protected><LeadBrief /></Protected>} />
      <Route element={<Protected><Layout /></Protected>}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/leads" element={<Leads />} />
        <Route path="/leads/new" element={manager(<LeadNew />)} />
        <Route path="/leads/:id" element={<LeadDetail />} />
        <Route path="/viewings" element={<Viewings />} />
        <Route path="/followups" element={<FollowUps />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/visitors" element={manager(<Visitors />)} />
        <Route path="/visitors/:id" element={manager(<VisitorDetail />)} />
        <Route path="/seo" element={manager(<Seo />)} />
        <Route path="/aeo" element={manager(<Aeo />)} />
        <Route path="/geo" element={manager(<Geo />)} />
        <Route path="/meta" element={manager(<MetaAds />)} />
        <Route path="/company" element={manager(<Company />)} />
        <Route path="/staff" element={manager(<Staff />)} />
        <Route path="/downloads" element={manager(<Downloads />)} />
        <Route path="/downloads/new" element={manager(<DownloadEdit />)} />
        <Route path="/downloads/:id" element={manager(<DownloadEdit />)} />
        <Route path="/jobs" element={manager(<Jobs />)} />
        <Route path="/jobs/new" element={manager(<JobEdit />)} />
        <Route path="/jobs/:id" element={manager(<JobEdit />)} />
        <Route path="/ai" element={manager(<AiAssistant />)} />
        <Route path="/profile" element={<Profile />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
