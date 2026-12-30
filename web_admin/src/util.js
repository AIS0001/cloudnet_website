const TZ = 'Asia/Bangkok';
const fmt = (opts) => new Intl.DateTimeFormat('en-GB', { timeZone: TZ, ...opts });
const DATE = fmt({ day: 'numeric', month: 'short', year: 'numeric' });
const DATE_TIME = fmt({ day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export const date = (v) => (v ? DATE.format(new Date(v)) : '—');
export const dateTime = (v) => (v ? DATE_TIME.format(new Date(v)) : '—');
/** A plain 'YYYY-MM-DD' (viewing dates) without any time-zone shifting. */
export const day = (v) => (v ? new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(`${v}T00:00:00Z`)) : '—');
export const time = (v) => (v ? v.slice(0, 5) : '');
/** 'YYYY-MM-DD' in Bangkok, optionally some days ago. */
export const bangkokDay = (daysAgo = 0) => new Date(Date.now() + 7 * 3600e3 - daysAgo * 86400e3).toISOString().slice(0, 10);
export const isOverdue = (v) => Boolean(v) && new Date(v) < new Date();
export const baht = (n) => `฿${Number(n || 0).toLocaleString('en-US')}`;

export const STATUS_LABELS = { new: 'New', contacted: 'Contacted', viewing: 'Viewing', negotiation: 'Negotiation', won: 'Won', lost: 'Lost' };
export const KIND_LABELS = { call: 'Call', whatsapp: 'WhatsApp', email: 'Email', meeting: 'Meeting', viewing: 'Viewing', note: 'Note', system: 'System' };
export const SOURCE_LABELS = {
  'contact-form': 'Contact form', reseller: 'Reseller application', 'ai-chat': 'Clario chat', website: 'Website',
  'existing-customer': 'Existing customer', 'walk-in': 'Walk-in', phone: 'Phone call', line: 'LINE', facebook: 'Facebook', referral: 'Referral', other: 'Other',
};

const regions = typeof Intl.DisplayNames === 'function' ? new Intl.DisplayNames(['en'], { type: 'region' }) : null;
const languages = typeof Intl.DisplayNames === 'function' ? new Intl.DisplayNames(['en'], { type: 'language' }) : null;
export const countryName = (c) => { try { return c ? regions?.of(c) || c : ''; } catch { return c; } };
export const languageName = (c) => { try { return c ? languages?.of(c) || c : ''; } catch { return c; } };
export const flag = (c) => (/^[A-Z]{2}$/.test(c || '') ? String.fromCodePoint(...[...c].map((x) => 127397 + x.charCodeAt(0))) : '🌐');
export const place = (v) => [v.city, countryName(v.country)].filter(Boolean).join(', ') || 'Unknown location';
export const duration = (s) => (!s ? '—' : s < 60 ? `${s}s` : s < 3600 ? `${Math.floor(s / 60)}m ${s % 60}s` : `${Math.floor(s / 3600)}h ${Math.floor((s % 3600) / 60)}m`);
export const digits = (v) => String(v || '').replace(/\D/g, '');

export const fileSize = (n) => {
  if (n === null || n === undefined || n === '') return '—';
  const u = ['B', 'KB', 'MB', 'GB'];
  let i = 0;
  let v = Number(n);
  while (v >= 1024 && i < u.length - 1) { v /= 1024; i += 1; }
  return `${v.toFixed(v >= 100 || i === 0 ? 0 : 1)} ${u[i]}`;
};
export const PLATFORM_LABELS = { windows: 'Windows', linux: 'Linux', macos: 'macOS', android: 'Android', ios: 'iOS', any: 'All / other' };
