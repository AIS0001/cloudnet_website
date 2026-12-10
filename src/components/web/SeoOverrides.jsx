// Applies the titles and descriptions saved in the admin panel on top of what each page sets itself.
// It edits the <head> directly and re-applies whenever the page (react-helmet) changes it.
import { useEffect } from 'react'

const absolute = (url) => (url && url.startsWith('/') ? window.location.origin + url : url)

function wantedTags(path, seo) {
  const g = seo.global
  const page = seo.pages[path] || {}
  // Site-wide defaults apply to the home page; other pages keep their own text unless overridden.
  const home = path === '/'
  const title = page.title ? [page.title, g.titleSuffix].filter(Boolean).join(' ') : ''
  const description = page.description || (home ? g.defaultDescription : '')
  const keywords = page.keywords || (home ? g.keywords : '')
  const image = absolute(page.ogImage || (home ? g.ogImage : ''))
  const tags = [
    ['name', 'description', description], ['name', 'keywords', keywords],
    ['property', 'og:title', title], ['property', 'og:description', description], ['property', 'og:image', image],
    ['name', 'twitter:title', title], ['name', 'twitter:description', description], ['name', 'twitter:image', image],
    ['name', 'twitter:site', g.twitterHandle], ['name', 'robots', page.noindex ? 'noindex, nofollow' : ''],
    ['name', 'msvalidate.01', g.bingVerification], ['name', 'yandex-verification', g.yandexVerification],
  ]
  return { title, tags: tags.filter(([, , value]) => value) }
}

const SeoOverrides = ({ path, seo }) => {
  useEffect(() => {
    const { title, tags } = wantedTags(path, seo)
    const code = seo.global.googleVerification
    if (!title && !tags.length && !code) return undefined

    const originals = new Map() // element -> content before we changed it
    const created = []
    let originalTitle = null

    const create = (attr, name, value) => {
      const el = document.createElement('meta')
      el.setAttribute(attr, name)
      el.content = value
      document.head.appendChild(el)
      created.push(el)
    }
    const apply = () => {
      if (title && document.title !== title) {
        originalTitle = document.title
        document.title = title
      }
      for (const [attr, name, value] of tags) {
        const found = document.head.querySelectorAll(`meta[${attr}="${name}"]`)
        if (!found.length) create(attr, name, value)
        found.forEach((el) => {
          if (el.content === value) return
          originals.set(el, el.content)
          el.content = value
        })
      }
      // A second Google verification tag is added next to any existing one, never replacing it.
      if (code && ![...document.head.querySelectorAll('meta[name="google-site-verification"]')].some((el) => el.content === code)) {
        create('name', 'google-site-verification', code)
      }
    }

    apply()
    const observer = new MutationObserver(apply)
    observer.observe(document.head, { childList: true, subtree: true, attributes: true, characterData: true })
    return () => {
      observer.disconnect()
      created.forEach((el) => el.remove())
      originals.forEach((content, el) => { if (el.isConnected) el.content = content })
      if (title && originalTitle !== null && document.title === title) document.title = originalTitle
    }
  }, [path, seo])

  return null
}

export default SeoOverrides
