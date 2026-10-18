import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Fails the build if the SEO / Google tags are ever removed from index.html,
// so a deploy can never silently drop Search Console verification or analytics.
const requireSeoTags = () => ({
  name: 'require-seo-tags',
  apply: 'build',
  transformIndexHtml(html) {
    const required = [
      ['Google Search Console verification', 'name="google-site-verification" content="zUAHx6TcD0Y4ZAUL8a2AnzVZ-_EtKlyhszzAWDdDHqQ"'],
      ['Google Analytics (gtag)', 'G-F53PS2M24Z'],
      ['Google Tag Manager', 'GTM-P9CND576'],
    ]
    const missing = required.filter(([, needle]) => !html.includes(needle)).map(([name]) => name)
    if (missing.length) {
      throw new Error(`index.html is missing required SEO tags: ${missing.join(', ')}`)
    }
    return html
  },
})

export default defineConfig({
  plugins: [react(), requireSeoTags()],
  server: {
    port: 3000,
    open: true
  }
})
