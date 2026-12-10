import axios from 'axios';

const TOKEN = 'cn-admin-token';
export const getToken = () => localStorage.getItem(TOKEN);
export const setToken = (t) => (t ? localStorage.setItem(TOKEN, t) : localStorage.removeItem(TOKEN));

const api = axios.create({ baseURL: `${(import.meta.env.VITE_API_URL || '').replace(/\/+$/, '')}/api` });

api.interceptors.request.use((cfg) => {
  const t = getToken();
  if (t) cfg.headers.Authorization = `Bearer ${t}`;
  return cfg;
});

// An expired or revoked session goes back to the sign-in page.
api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err.response?.status === 401 && !err.config.url.startsWith('/auth/login') && getToken()) {
      setToken(null);
      window.location.assign('/login');
    }
    return Promise.reject(err);
  }
);

export const errMsg = (e) => e.response?.data?.error || (e.response ? 'Something went wrong.' : 'Cannot reach the server. Is web_backend running?');

export default api;
