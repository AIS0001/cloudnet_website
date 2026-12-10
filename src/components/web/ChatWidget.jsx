// The AI sales assistant. Shown only when the admin panel's backend has AI switched on.
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { MessageCircle, Send, X } from 'lucide-react'
import { getChatLanguage, getChatToken, getVisitorId, webFetch, write } from '../../lib/webApi'
import { LANGUAGES, TEXT } from './chatText'

const input = 'w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500'

/** Turns [label](/path) into a link to a page of this website; everything else stays plain text. */
const withLinks = (text) => text.split(/(\[[^\]]+\]\(\/(?!\/)[^)\s]*\))/g).map((part, i) => {
  const m = part.match(/^\[([^\]]+)\]\((\/[^)\s]*)\)$/)
  return m ? <Link key={i} to={m[2]} className="underline font-semibold">{m[1]}</Link> : part
})

/** The visitor's last choice, otherwise their browser's language when we support it. */
const firstLanguage = () => {
  const wanted = getChatLanguage() || navigator.language.slice(0, 2)
  return TEXT[wanted] ? wanted : 'en'
}

const ChatWidget = () => {
  const [lang, setLang] = useState(firstLanguage)
  const t = TEXT[lang]
  const chooseLanguage = (code) => { write('cn-chat-lang', code); setLang(code) }
  const [open, setOpen] = useState(false)
  const [token, setToken] = useState(getChatToken)
  const [messages, setMessages] = useState([])
  const [form, setForm] = useState({ name: '', phone: '', email: '', consent: false, website: '' })
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const end = useRef(null)

  const restart = () => { write('cn-chat-token', null); setToken(null); setMessages([]) }

  // Reload the conversation of a returning visitor.
  useEffect(() => {
    if (!open || !token || messages.length) return
    webFetch('/chat/session', { headers: { 'x-chat-token': token } })
      .then((r) => setMessages((m) => (m.length ? m : r.messages)))
      .catch((e) => { if (e.status === 401) restart() })
  }, [open, token]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { end.current?.scrollIntoView({ block: 'nearest' }) }, [messages, busy, open])

  const start = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const r = await webFetch('/chat/session', { method: 'POST', body: { ...form, visitorId: getVisitorId() } })
      write('cn-chat-token', r.token)
      setToken(r.token)
    } catch (err) {
      setError(err.message)
    }
    setBusy(false)
  }

  const send = async (e) => {
    e.preventDefault()
    const message = text.trim()
    if (!message || busy) return
    setText('')
    setError('')
    setBusy(true)
    setMessages((m) => [...m, { role: 'user', content: message }])
    try {
      const r = await webFetch('/chat/messages', { method: 'POST', body: { text: message, language: lang }, headers: { 'x-chat-token': token } })
      setMessages((m) => [...m, { role: 'assistant', content: r.reply }])
    } catch (err) {
      if (err.status === 401) restart()
      setError(err.message)
    }
    setBusy(false)
  }

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))

  if (!open) {
    // Placed above the WhatsApp button (and LINE, which only shows on wider screens).
    return (
      <div translate="no" className="notranslate fixed right-6 bottom-20 md:bottom-[8.75rem] z-[60]">
        <span className="absolute inset-0 rounded-full bg-orange-500 opacity-60 motion-safe:animate-ping" aria-hidden="true" />
        <button type="button" onClick={() => setOpen(true)} aria-label="Chat with Clario Assistant" className="relative flex items-center gap-2 rounded-full bg-gradient-to-r from-orange-500 to-orange-600 text-white pl-4 pr-5 py-3.5 ring-4 ring-white/90 shadow-[0_8px_30px_rgba(234,88,12,0.65)] transition-transform hover:scale-105">
          <MessageCircle size={22} />
          <span className="text-sm font-bold whitespace-nowrap">{t.ask}</span>
          <span className="absolute -top-0.5 right-1 w-3.5 h-3.5 rounded-full bg-green-400 border-2 border-white" aria-hidden="true" />
        </button>
      </div>
    )
  }

  return (
    <div role="dialog" aria-label="Clario Assistant" lang={lang} translate="no" className="notranslate fixed bottom-4 right-4 left-4 sm:left-auto sm:w-96 z-[80] bg-white rounded-2xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden" style={{ height: 'min(560px, calc(100vh - 6rem))' }}>
      <div className="bg-gray-900 text-white px-4 py-3 flex items-center justify-between">
        <div>
          <div className="font-semibold">Clario Assistant</div>
          <div className="text-xs text-gray-300">{t.subtitle}</div>
        </div>
        <button type="button" onClick={() => setOpen(false)} aria-label="Close chat" className="p-1 hover:text-orange-400"><X size={20} /></button>
      </div>

      <div className="flex gap-1.5 px-4 py-2 border-b border-gray-200" role="group" aria-label="Chat language">
        {LANGUAGES.map((l) => (
          <button key={l.code} type="button" lang={l.code} aria-pressed={lang === l.code} onClick={() => chooseLanguage(l.code)} className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${lang === l.code ? 'bg-orange-600 border-orange-600 text-white' : 'border-gray-300 text-gray-700 hover:border-orange-500'}`}>
            {l.label}
          </button>
        ))}
      </div>

      {!token ? (
        <form onSubmit={start} className="p-4 space-y-3 overflow-y-auto">
          <p className="text-sm text-gray-600">{t.intro}</p>
          <input className={input} placeholder={t.name} aria-label={t.name} required minLength={2} value={form.name} onChange={set('name')} />
          <input className={input} placeholder={t.phone} aria-label={t.phone} type="tel" value={form.phone} onChange={set('phone')} />
          <input className={input} placeholder={t.email} aria-label={t.email} type="email" value={form.email} onChange={set('email')} />
          <p className="text-xs text-gray-500">{t.contactNeeded}</p>
          <input type="text" name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} className="hidden" aria-hidden="true" />
          <label className="flex gap-2 text-xs text-gray-600">
            <input type="checkbox" required checked={form.consent} onChange={set('consent')} />
            <span>{t.consent} <Link to="/privacy-policy" className="underline">{t.privacy}</Link></span>
          </label>
          {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
          <button disabled={busy} className="w-full bg-orange-600 text-white rounded-lg py-2 font-semibold hover:bg-orange-700 disabled:opacity-60">{busy ? t.starting : t.start}</button>
        </form>
      ) : (
        <>
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50" aria-live="polite">
            <div className="max-w-[85%] rounded-2xl px-3 py-2 text-sm bg-white border border-gray-200">{t.greeting}</div>
            {messages.map((m, i) => (
              <div key={i} className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm whitespace-pre-wrap break-words ${m.role === 'user' ? 'ml-auto bg-orange-600 text-white' : 'bg-white border border-gray-200 text-gray-800'}`}>
                {m.role === 'assistant' ? withLinks(m.content) : m.content}
              </div>
            ))}
            {busy && <div className="text-sm text-gray-500">{t.typing}</div>}
            {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
            <div ref={end} />
          </div>
          <form onSubmit={send} className="p-3 border-t border-gray-200 flex gap-2">
            <input className={input} placeholder={t.message} aria-label={t.message} maxLength={1000} value={text} onChange={(e) => setText(e.target.value)} />
            <button disabled={busy || !text.trim()} aria-label="Send" className="bg-orange-600 text-white rounded-lg px-3 disabled:opacity-50"><Send size={18} /></button>
          </form>
        </>
      )}
    </div>
  )
}

export default ChatWidget
