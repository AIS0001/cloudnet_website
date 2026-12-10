import { Link } from 'react-router-dom';
import api from '../api';
import { Loaded, PageBanner, TempBadge, useLoad } from '../components/ui';
import { dateTime } from '../util';

const Row = ({ on, label, help }) => (
  <li><span className={`status-dot${on ? '' : ' off'}`} /><strong>{label}:</strong> {on ? 'on' : 'off'}{!on && help && <div className="muted">{help}</div>}</li>
);

export default function AiAssistant() {
  const state = useLoad(() => api.get('/ai/status'));
  return (
    <>
      <PageBanner title="Clario Assistant" subtitle="Our AI agent: answers website visitors, collects their needs and books demos" />
      <Loaded state={state}>
        {(s) => (
          <>
            {!s.ai && (
              <div className="alert info">
                Clario is switched off. Add <code>ANTHROPIC_API_KEY</code> to <code>web_backend/.env</code> and restart the server. The “Write with AI” buttons need it too.
              </div>
            )}
            <div className="grid">
              <div className="stat hl"><div className="label">Chats started</div><div className="value">{s.sessions}</div></div>
              <div className="stat"><div className="label">Hot chats</div><div className="value">{s.hot}</div></div>
              <div className="stat"><div className="label">Messages</div><div className="value">{s.messages}</div></div>
            </div>
            <div className="split">
              <div className="card">
                <h2>Status</h2>
                <ul className="list">
                  <Row on={s.ai} label="AI model" help="No API key set." />
                  <Row on label="Admin inbox notifications" />
                  <Row on={s.email} label="Email alerts" help="Set the SMTP_ values in web_backend/.env." />
                  <Row on={s.webhook} label="Webhook alerts (Slack, Discord…)" help="Set NOTIFY_WEBHOOK_URL in web_backend/.env." />
                </ul>
                {s.ai && <p className="muted">Chat model: {s.chatModel}</p>}
                <h2 style={{ marginTop: 18 }}>Chat limits</h2>
                <dl className="kv">
                  <dt>Per visitor</dt><dd>{s.limits.chatStartsPerIpDay} new chats and {s.limits.chatPerIpDay} messages a day, at most {s.limits.chatPerIpMinute} a minute</dd>
                  <dt>Per chat</dt><dd>{s.limits.chatPerSession} messages</dd>
                  <dt>Whole website</dt><dd>{s.dailyLimit} replies a day</dd>
                </dl>
                <p className="muted">Change these in web_backend/.env. Visitors are counted by IP address.</p>
              </div>
              <div className="card">
                <h2>How it works</h2>
                <ul>
                  <li>A visitor opens the chat and leaves a name and phone or email. That creates a lead.</li>
                  <li>It answers questions about your products and never quotes a price you have not published.</li>
                  <li>It records business type, budget and timeframe, and scores the lead hot, warm or cold.</li>
                  <li>It books a demo only after the visitor confirms the date and time, then notifies your team.</li>
                  <li>Answers you publish on the <Link to="/aeo">AEO page</Link> and your <Link to="/company">company details</Link> are what it knows.</li>
                </ul>
              </div>
            </div>
            <div className="card">
              <h2>Recent chats</h2>
              {s.recent.length === 0 ? <p className="empty">No chats yet.</p> : (
                <div className="table-wrap">
                  <table>
                    <thead><tr><th>Last message</th><th>Visitor</th><th>Messages</th><th>Priority</th><th /></tr></thead>
                    <tbody>
                      {s.recent.map((c) => (
                        <tr key={c.id}>
                          <td>{dateTime(c.last_active)}</td><td>{c.name}</td><td>{c.user_msgs}</td>
                          <td><TempBadge temp={c.temperature} score={c.score} /></td>
                          <td>{c.lead_id && <Link className="link" to={`/leads/${c.lead_id}`}>Open lead</Link>}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </Loaded>
    </>
  );
}
