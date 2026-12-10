import { useState } from 'react';
import api from '../api';
import { useAuth } from '../AuthContext';
import { Loaded, Messages, PageBanner, useAction, useLoad } from '../components/ui';
import { dateTime } from '../util';

const EMPTY = { name: '', email: '', phone: '', whatsapp: '', role: 'staff', password: '' };

export default function Staff() {
  const { user, setUser } = useAuth();
  const state = useLoad(() => api.get('/users'));
  const action = useAction();
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState(null); // { id, name, type: 'password' | 'contact', ... }
  const bind = (key) => ({ value: form[key], onChange: (e) => setForm((f) => ({ ...f, [key]: e.target.value })) });

  const create = (e) => {
    e.preventDefault();
    action.act(async () => {
      await api.post('/users', form);
      setForm(EMPTY);
      await state.reload();
    }, `Account created for ${form.name}.`);
  };
  const update = (id, body, message) => action.act(async () => {
    await api.patch(`/users/${id}`, body);
    if (id === user.id && body.action === 'contact') setUser({ ...user, phone: body.phone, whatsapp: body.whatsapp });
    await state.reload();
  }, message);

  const submitEdit = async (e) => {
    e.preventDefault();
    const { id, type, password, phone, whatsapp } = editing;
    const body = type === 'password' ? { action: 'password', password } : { action: 'contact', phone, whatsapp };
    if (await update(id, body, type === 'password' ? 'Password changed and the user was signed out.' : 'Contact details saved.')) setEditing(null);
  };

  return (
    <>
      <PageBanner title="Staff" subtitle="Who can sign in to this admin panel" />
      <Messages error={action.error} ok={action.ok} />
      <Loaded state={state}>
        {({ users, creatableRoles }) => (
          <>
            <div className="card">
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Name</th><th>Contact</th><th>Role</th><th>Status</th><th>Last sign-in</th><th>Actions</th></tr></thead>
                  <tbody>
                    {users.map((u) => {
                      const self = u.id === user.id;
                      const canEdit = user.role === 'admin' || u.role === 'staff';
                      return (
                        <tr key={u.id}>
                          <td><strong>{u.name}</strong>{self && ' (you)'}<small>{u.email}</small></td>
                          <td>{u.phone || '—'}{u.whatsapp && <small>WhatsApp {u.whatsapp}</small>}</td>
                          <td>
                            {user.role === 'admin' && !self ? (
                              <select aria-label={`Role of ${u.name}`} value={u.role} disabled={action.busy} onChange={(e) => update(u.id, { action: 'role', role: e.target.value }, 'Role updated.')}>
                                <option value="admin">Admin</option><option value="manager">Manager</option><option value="staff">Staff</option>
                              </select>
                            ) : <span className="badge">{u.role}</span>}
                          </td>
                          <td><span className={`badge ${u.active ? 'ok' : 'fail'}`}>{u.active ? 'Active' : 'Disabled'}</span></td>
                          <td>{dateTime(u.last_login)}</td>
                          <td className="actions-cell">
                            {canEdit && <button className="btn sm outline" onClick={() => setEditing({ id: u.id, name: u.name, type: 'contact', phone: u.phone || '', whatsapp: u.whatsapp || '' })}>Contact</button>}
                            {canEdit && !self && <button className="btn sm outline" onClick={() => setEditing({ id: u.id, name: u.name, type: 'password', password: '' })}>Reset password</button>}
                            {canEdit && !self && (
                              <button className={`btn sm ${u.active ? 'danger' : 'outline'}`} disabled={action.busy}
                                onClick={() => window.confirm(`${u.active ? 'Disable' : 'Enable'} ${u.name}?`) && update(u.id, { action: 'toggle' }, 'Account updated.')}>
                                {u.active ? 'Disable' : 'Enable'}
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <form className="card form" onSubmit={create}>
              <h2 style={{ margin: 0 }}>Add a team member</h2>
              <div className="row">
                <label>Name<input required minLength={2} {...bind('name')} /></label>
                <label>Email<input type="email" required autoComplete="off" {...bind('email')} /></label>
              </div>
              <div className="row">
                <label>Phone<input type="tel" {...bind('phone')} /></label>
                <label>WhatsApp<input type="tel" {...bind('whatsapp')} /></label>
              </div>
              <div className="row">
                <label>Role
                  <select {...bind('role')}>{creatableRoles.map((r) => <option key={r} value={r}>{r[0].toUpperCase() + r.slice(1)}</option>)}</select>
                </label>
                <label>Password (10+ characters)<input type="password" required minLength={10} autoComplete="new-password" {...bind('password')} /></label>
              </div>
              <p className="muted" style={{ margin: 0 }}>Admin and Manager see everything. Staff see only the leads assigned to them.</p>
              <button className="btn primary" disabled={action.busy}>Create account</button>
            </form>
          </>
        )}
      </Loaded>

      {editing && (
        <div className="overlay" onClick={() => setEditing(null)}>
          <form className="modal form" onClick={(e) => e.stopPropagation()} onSubmit={submitEdit}>
            <h2 style={{ margin: 0 }}>{editing.type === 'password' ? 'Reset password' : 'Contact details'} — {editing.name}</h2>
            {action.error && <div className="alert err">{action.error}</div>}
            {editing.type === 'password' ? (
              <label>New password (10+ characters)
                <input type="password" required minLength={10} autoComplete="new-password" autoFocus value={editing.password} onChange={(e) => setEditing({ ...editing, password: e.target.value })} />
              </label>
            ) : (
              <>
                <label>Phone<input type="tel" autoFocus value={editing.phone} onChange={(e) => setEditing({ ...editing, phone: e.target.value })} /></label>
                <label>WhatsApp<input type="tel" value={editing.whatsapp} onChange={(e) => setEditing({ ...editing, whatsapp: e.target.value })} /></label>
              </>
            )}
            <div className="actions">
              <button className="btn primary" disabled={action.busy}>Save</button>
              <button type="button" className="btn outline" onClick={() => setEditing(null)}>Cancel</button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
