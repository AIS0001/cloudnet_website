// Cookie consent, then page views and time on page for the admin panel's Visitors screen.
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getConsent, getVisitorId, webFetch, write } from '../../lib/webApi'

const VisitorTracking = ({ path }) => {
  const [consent, setConsent] = useState(getConsent)

  useEffect(() => {
    if (consent !== 'yes') return undefined
    const visitorId = getVisitorId()
    let viewId = null
    let seconds = 0
    let since = document.hidden ? null : Date.now()

    const pause = () => {
      if (since) seconds += (Date.now() - since) / 1000
      since = null
    }
    const report = () => {
      pause()
      if (viewId && seconds >= 1) webFetch('/track', { method: 'POST', body: { visitorId, id: viewId, seconds: Math.round(seconds) }, keepalive: true }).catch(() => {})
    }
    const onVisibility = () => {
      if (document.hidden) report()
      else since = Date.now()
    }
    // A short delay lets the new page set its title, and skips pages the visitor only passes through.
    const timer = setTimeout(() => {
      webFetch('/track', { method: 'POST', body: { visitorId, path, title: document.title, referrer: document.referrer, language: navigator.language } })
        .then((r) => { viewId = r.id })
        .catch(() => {})
    }, 800)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', onVisibility)
      report()
    }
  }, [path, consent])

  if (consent) return null
  const choose = (value) => { write('cn-consent', value); setConsent(value) }
  return (
    <div role="dialog" aria-label="Cookie consent" className="fixed bottom-4 left-4 right-4 md:left-24 md:right-auto md:max-w-md z-[70] bg-white border border-gray-200 shadow-2xl rounded-2xl p-5">
      <p className="text-sm text-gray-700">
        May we use cookies to see which pages are useful to you? <Link to="/privacy-policy" className="text-orange-600 underline">Privacy policy</Link>
      </p>
      <div className="mt-3 flex gap-3">
        <button type="button" onClick={() => choose('yes')} className="px-5 py-2 rounded-lg bg-orange-600 text-white text-sm font-semibold hover:bg-orange-700">Accept</button>
        <button type="button" onClick={() => choose('no')} className="px-5 py-2 rounded-lg border border-gray-300 text-gray-700 text-sm font-semibold hover:bg-gray-50">Decline</button>
      </div>
    </div>
  )
}

export default VisitorTracking
