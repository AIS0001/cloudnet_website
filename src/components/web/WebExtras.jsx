// Everything the admin panel adds to the public website: SEO overrides, FAQs, business data,
// visitor tracking and the chat assistant.
import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { webFetch } from '../../lib/webApi'
import SeoOverrides from './SeoOverrides'
import { BusinessData, FaqSection } from './StructuredData'
import VisitorTracking from './VisitorTracking'
import ChatWidget from './ChatWidget'

const WebExtras = () => {
  const { pathname } = useLocation()
  const [site, setSite] = useState(null)
  const path = pathname.toLowerCase().replace(/\/+$/, '') || '/'

  useEffect(() => {
    // If the admin server is down the website simply shows without these extras.
    webFetch('/site').then(setSite).catch(() => {})
  }, [])

  return (
    <>
      {site && (
        <>
          <SeoOverrides path={path} seo={site.seo} />
          <BusinessData site={site} />
          <FaqSection faqs={site.faqs.filter((f) => f.path === path)} />
          {site.chat && <ChatWidget />}
        </>
      )}
      <VisitorTracking path={path} />
    </>
  )
}

export default WebExtras
