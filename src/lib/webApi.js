// Connection to web_backend (the website admin panel's API). Everything here is switched off
// unless VITE_WEB_API_URL is set, so the website works exactly as before without it.
const BASE = (import.meta.env.VITE_WEB_API_URL || '').replace(/\/+$/, '')

export const webEnabled = Boolean(BASE)
export const webBase = BASE

export async function webFetch(path, { method = 'GET', body, headers = {}, keepalive } = {}) {
  const res = await fetch(`${BASE}/api/public${path}`, {
    method,
    keepalive,
    headers: { ...(body && { 'Content-Type': 'application/json' }), ...headers },
    body: body ? JSON.stringify(body) : undefined,
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw Object.assign(new Error(data.error || 'Something went wrong. Please try again.'), { status: res.status })
  return data
}

// First-party cookies on the website's own domain. Their lifetime in days:
const DAYS = { 'cn-consent': 180, 'cn-visitor': 365, 'cn-chat-token': 30, 'cn-chat-lang': 365 }

const read = (key) => {
  const found = document.cookie.split('; ').find((c) => c.startsWith(`${key}=`))
  return found ? decodeURIComponent(found.slice(key.length + 1)) : null
}
/** Passing null deletes the cookie. */
export const write = (key, value) => {
  const age = value === null ? 0 : DAYS[key] * 86400
  const secure = window.location.protocol === 'https:' ? '; Secure' : ''
  document.cookie = `${key}=${encodeURIComponent(value ?? '')}; Max-Age=${age}; Path=/; SameSite=Lax${secure}`
}

export const getConsent = () => read('cn-consent')
export const getChatToken = () => read('cn-chat-token')
export const getChatLanguage = () => read('cn-chat-lang')

/** A random id for this browser. Only ever created after the visitor accepted cookies. */
export function getVisitorId() {
  if (getConsent() !== 'yes') return null
  let id = read('cn-visitor')
  if (!id) {
    id = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('')
    write('cn-visitor', id)
  }
  return id
}

/** Copies a website enquiry into the admin panel's Leads. Never blocks or breaks the form that calls it. */
export function sendLead(lead) {
  if (!webEnabled) return
  webFetch('/lead', { method: 'POST', body: { ...lead, pageUrl: window.location.pathname, visitorId: getVisitorId() }, keepalive: true })
    .catch((err) => console.warn('Lead was not copied to the admin panel:', err.message))
}
