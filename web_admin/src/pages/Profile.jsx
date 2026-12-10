import { useState } from 'react';
import api, { setToken } from '../api';
import { useAuth } from '../AuthContext';
import { Messages, PageBanner, useAction } from '../components/ui';

export default function Profile() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({ name: user.name, phone: user.phone || '', whatsapp: user.whatsapp || '' });
  const [pw, setPw] = useState({ current: '', next: '', repeat: '' });
  const profile = useAction();
  const password = useAction();
  const bind = (state, set, key) => ({ value: state[key], onChange: (e) => set((s) => ({ ...s, [key]: e.target.value })) });

  const saveProfile = (e) => {
    e.preventDefault();
    profile.act(async () => setUser((await api.patch('/auth/profile', form)).data.user), 'Profile saved.');
  };
  const savePassword = (e) => {
    e.preventDefault();
    if (pw.next !== pw.repeat) return password.setError('The two new passwords do not match.');
    password.act(async () => {
      const { data } = await api.post('/auth/password', { current: pw.current, next: pw.next });
      setToken(data.token);
      setPw({ current: '', next: '', repeat: '' });
    }, 'Password changed. Other devices have been signed out.');
  };

  return (
    <>
      <PageBanner title="My profile" subtitle={`${user.email} · ${user.role}`} />
      <div className="split">
        <form className="card form" onSubmit={saveProfile}>
          <h2 style={{ margin: 0 }}>Details</h2>
          <Messages error={profile.error} ok={profile.ok} />
          <label>Name<input required minLength={2} {...bind(form, setForm, 'name')} /></label>
          <label>Phone<input type="tel" {...bind(form, setForm, 'phone')} /></label>
          <label>WhatsApp<input type="tel" {...bind(form, setForm, 'whatsapp')} /></label>
          <button className="btn primary" disabled={profile.busy}>Save profile</button>
        </form>
        <form className="card form" onSubmit={savePassword}>
          <h2 style={{ margin: 0 }}>Change password</h2>
          <Messages error={password.error} ok={password.ok} />
          <label>Current password<input type="password" required autoComplete="current-password" {...bind(pw, setPw, 'current')} /></label>
          <label>New password (10+ characters)<input type="password" required minLength={10} autoComplete="new-password" {...bind(pw, setPw, 'next')} /></label>
          <label>Repeat new password<input type="password" required minLength={10} autoComplete="new-password" {...bind(pw, setPw, 'repeat')} /></label>
          <button className="btn primary" disabled={password.busy}>Change password</button>
        </form>
      </div>
    </>
  );
}
