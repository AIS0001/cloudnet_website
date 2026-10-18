import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Mail, Phone, MapPin, MessageCircle, MessageSquare, ArrowRight, Eye, UserCheck, RefreshCw, Lock } from 'lucide-react'
import logoWhite from '../assets/img/logowhite.png'

// CounterAPI v1 (used previously) was permanently discontinued (HTTP 410).
// v2 needs a workspace + 3 counters (total, unique, repeat) created once
// in the CounterAPI dashboard (https://app.counterapi.dev) under this
// workspace slug - the API has no "create workspace" endpoint, so that
// one-time setup step can't be done from here. The key itself is already
// wired up via VITE_COUNTERAPI_KEY.
// Until the workspace/counters exist, requests 404 and the widget simply
// stays hidden - it never gets stuck on "loading…".
const COUNTER_NS = import.meta.env.VITE_COUNTERAPI_WORKSPACE || 'cloudnetsoftwares-www'
const COUNTER_KEY = import.meta.env.VITE_COUNTERAPI_KEY
const COUNTER_BASE = 'https://api.counterapi.dev/v2'
const VISITED_KEY = 'cn_v'

function useVisitorCounter() {
  const [stats, setStats] = useState({ total: null, unique: null, repeat: null })
  const [status, setStatus] = useState(COUNTER_KEY ? 'loading' : 'unconfigured')

  useEffect(() => {
    if (!COUNTER_KEY) return

    const isRepeat = !!localStorage.getItem(VISITED_KEY)
    if (!isRepeat) localStorage.setItem(VISITED_KEY, '1')

    const typeKey = isRepeat ? 'repeat' : 'unique'
    const otherKey = isRepeat ? 'unique' : 'repeat'
    const headers = { Authorization: `Bearer ${COUNTER_KEY}` }
    const getJson = (url) => fetch(url, { headers }).then(r => (r.ok ? r.json() : null))

    Promise.all([
      getJson(`${COUNTER_BASE}/${COUNTER_NS}/total/up`),
      getJson(`${COUNTER_BASE}/${COUNTER_NS}/${typeKey}/up`),
      getJson(`${COUNTER_BASE}/${COUNTER_NS}/${otherKey}`),
    ]).then(([totalData, typeData, otherData]) => {
      const get = (d) => d?.data?.up_count ?? null
      const total = get(totalData)
      setStats({
        total,
        unique: isRepeat ? get(otherData) : get(typeData),
        repeat: isRepeat ? get(typeData) : get(otherData),
      })
      setStatus(total !== null ? 'ready' : 'error')
    }).catch(() => setStatus('error'))
  }, [])

  return { stats, status }
}

function fmtCount(n) {
  if (n === null || n === undefined) return '—'
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`
  return String(n)
}

const PRODUCT_LINKS = [
  ['/products/restaurant-pos', 'Restaurant POS'],
  ['/products/nightpulse', 'NightPulse'],
  ['/products/navigo', 'Navigo'],
  ['/products/erp-solution', 'ERP Solution'],
  ['/products/cloudscreen', 'CloudScreen'],
  ['/products/cloudeye', 'CloudEye'],
  ['/products/datavault', 'DataVault 360'],
  ['/clario-ai', 'Clario AI'],
  ['/products', 'All Products & Hardware'],
]

const COMPANY_LINKS = [
  ['/', 'Home'],
  ['/about', 'About Us'],
  ['/services', 'Services'],
  ['/services/private-server', 'Private Server Setup'],
  ['/portfolio', 'Portfolio'],
  ['/jobs-vacancy', 'Careers'],
  ['/freelancer-reseller-program', 'Reseller Program'],
  ['/resources/food-cost-calculator', 'Food Cost Calculator'],
  ['/contact', 'Contact'],
]

const Footer = () => {
  const currentYear = new Date().getFullYear()
  const { stats, status } = useVisitorCounter()
  const showCounter = status === 'ready'

  return (
    <footer className="bg-gray-900 text-white">
      <div className="container mx-auto px-4 py-12">
        {/* CTA strip */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-primary/20 to-orange-500/5 border border-primary/30 p-6 mb-12">
          <div>
            <h3 className="text-xl font-bold">Ready to grow your business with CloudNet?</h3>
            <p className="text-gray-400 text-sm mt-1">Talk to our team for a free demo and a quote that fits your business.</p>
          </div>
          <Link to="/contact" className="inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors flex-shrink-0">
            Get a Free Demo <ArrowRight size={18} />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Company Info */}
          <div className="sm:col-span-2 lg:col-span-4">
            <div className="mb-4">
              <img src={logoWhite} alt="CloudNet Softwares" className="h-12 md:h-14 w-auto" />
            </div>
            <p className="text-gray-400 mb-5">
              Delivering innovative software solutions that transform businesses and drive digital excellence.
            </p>
            <p className="text-gray-500 text-sm mb-5">
              POS, ERP, cloud backup and custom software for restaurants, retail, travel and growing businesses in Thailand and India.
            </p>
            <div className="flex gap-3">
              <a href="https://wa.me/66948712350" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="w-10 h-10 rounded-full bg-gray-800 hover:bg-green-600 flex items-center justify-center transition-colors">
                <MessageCircle size={18} />
              </a>
              <a href="https://line.me/R/ti/p/@540krqkm" target="_blank" rel="noopener noreferrer" aria-label="LINE" className="w-10 h-10 rounded-full bg-gray-800 hover:bg-emerald-500 flex items-center justify-center transition-colors">
                <MessageSquare size={18} />
              </a>
              <a href="mailto:info@cloudnetsoftwares.com" aria-label="Email" className="w-10 h-10 rounded-full bg-gray-800 hover:bg-primary flex items-center justify-center transition-colors">
                <Mail size={18} />
              </a>
              <a href="tel:+66948712350" aria-label="Call" className="w-10 h-10 rounded-full bg-gray-800 hover:bg-primary flex items-center justify-center transition-colors">
                <Phone size={18} />
              </a>
            </div>
          </div>

          {/* Products */}
          <div className="lg:col-span-2">
            <h3 className="text-lg font-semibold mb-4">Products</h3>
            <ul className="space-y-2">
              {PRODUCT_LINKS.map(([to, label]) => (
                <li key={to}><Link to={to} className="text-gray-400 hover:text-primary transition-colors">{label}</Link></li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div className="lg:col-span-2">
            <h3 className="text-lg font-semibold mb-4">Company</h3>
            <ul className="space-y-2">
              {COMPANY_LINKS.map(([to, label]) => (
                <li key={to}><Link to={to} className="text-gray-400 hover:text-primary transition-colors">{label}</Link></li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div className="sm:col-span-2 lg:col-span-4">
            <h3 className="text-lg font-semibold mb-4">Contact Us</h3>
            <ul className="space-y-3 text-gray-400">
              <li className="flex items-start gap-3">
                <Mail size={20} className="text-primary mt-1 flex-shrink-0" />
                <a href="mailto:info@cloudnetsoftwares.com" className="hover:text-primary transition-colors">info@cloudnetsoftwares.com</a>
              </li>
              <li className="flex items-start gap-3">
                <Phone size={20} className="text-primary mt-1 flex-shrink-0" />
                <span>
                  <a href="tel:+66948712350" className="hover:text-primary transition-colors">+66-948712350</a> (English)<br />
                  <a href="tel:+66952477020" className="hover:text-primary transition-colors">+66-952477020</a> (Thai)
                </span>
              </li>
              <li className="flex items-start gap-3">
                <MessageCircle size={20} className="text-green-500 mt-1 flex-shrink-0" />
                <span>
                  <a href="https://wa.me/918679470007" target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors">+91 86794 70007</a> (India, DataVault 360)
                </span>
              </li>
              <li className="flex items-start gap-3">
                <MessageSquare size={20} className="text-emerald-400 mt-1 flex-shrink-0" />
                <a href="https://line.me/R/ti/p/@540krqkm" target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors">LINE: @540krqkm</a>
              </li>
              <li className="flex items-start gap-3">
                <MapPin size={20} className="text-primary mt-1 flex-shrink-0" />
                <span>109/19, Soi 14, Pattaya, Moo 10, Nong Prue, Banglamung, Chonburi, Thailand</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Visitor Counter - only renders once VITE_COUNTERAPI_KEY is configured */}
        {showCounter && (
          <div className="border-t border-gray-800 mt-8 pt-6">
            <div className="flex flex-wrap justify-center gap-6 md:gap-10">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                  <Eye size={15} className="text-primary" />
                </div>
                <div>
                  <p className="text-xs text-gray-500 leading-none mb-0.5">Total Visitors</p>
                  <p className="text-lg font-bold text-white leading-none">
                    {fmtCount(stats.total)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center">
                  <UserCheck size={15} className="text-emerald-400" />
                </div>
                <div>
                  <p className="text-xs text-gray-500 leading-none mb-0.5">Unique Visitors</p>
                  <p className="text-lg font-bold text-white leading-none">
                    {fmtCount(stats.unique)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center">
                  <RefreshCw size={15} className="text-blue-400" />
                </div>
                <div>
                  <p className="text-xs text-gray-500 leading-none mb-0.5">Returning Visitors</p>
                  <p className="text-lg font-bold text-white leading-none">
                    {fmtCount(stats.repeat)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="border-t border-gray-800 mt-6 pt-6 pb-20 md:pb-28 flex flex-col items-center gap-3 text-center text-gray-400">
          <p>&copy; {currentYear} CloudNet Softwares. All rights reserved.</p>
          <div className="flex flex-wrap items-center justify-center gap-6">
            <Link to="/privacy-policy" className="hover:text-primary transition-colors">Privacy Policy</Link>
            <Link to="/staff/login" className="inline-flex items-center gap-1.5 hover:text-primary transition-colors">
              <Lock size={14} />
              <span>Staff Login</span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
