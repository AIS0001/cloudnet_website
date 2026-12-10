import { createContext, useContext, useEffect, useState } from 'react';
import api, { getToken, setToken } from './api';

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(getToken()));

  useEffect(() => {
    if (!getToken()) return;
    api.get('/auth/me')
      .then((r) => setUser(r.data.user))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, password, remember) => {
    const { data } = await api.post('/auth/login', { email, password, remember });
    setToken(data.token);
    setUser(data.user);
  };
  const logout = () => {
    setToken(null);
    setUser(null);
  };
  const isManager = user?.role === 'admin' || user?.role === 'manager';

  return <Ctx.Provider value={{ user, setUser, loading, login, logout, isManager }}>{children}</Ctx.Provider>;
}
