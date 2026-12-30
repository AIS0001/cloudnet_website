import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, X, ChevronDown, MessageCircle, MessageSquare, ArrowRight } from 'lucide-react'
import mainLogo from '../assets/img/3840x2160logo-optimized.png'
import LanguageSwitcher, { useMenuTranslator } from './LanguageSwitcher'

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [isProductsOpen, setIsProductsOpen] = useState(false)
  const [isMobileProductsOpen, setIsMobileProductsOpen] = useState(false)
  const [isMobileResourcesOpen, setIsMobileResourcesOpen] = useState(false)
  const location = useLocation()
  const isDataVault = location.pathname === '/products/datavault'
  // The navbar carries hand-written Thai labels (and translate="no"), so
  // Google Translate doesn't mangle menu items or product names.
  const t = useMenuTranslator()

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const navLinks = [
    { path: '/', label: t('Home', 'หน้าแรก') },
    { path: '/about', label: t('About', 'เกี่ยวกับเรา') },
    { path: '/services', label: t('Services', 'บริการ') },
    { path: '/portfolio', label: t('Case Studies', 'ผลงาน') }
  ]

  const resourcesSubmenu = [
    { path: '/resources/food-cost-calculator', label: t('Food Cost Calculator', 'คำนวณต้นทุนอาหาร') },
    { path: '/resources/profit-loss-calculator', label: t('Profit & Loss Calculator', 'คำนวณกำไรขาดทุน') },
    { path: '/downloads', label: t('Downloads (Drivers & Software)', 'ดาวน์โหลด (ไดรเวอร์และซอฟต์แวร์)') },
  ]
  // The Resources menu also holds the Downloads page, which lives outside /resources.
  const inResources = location.pathname.includes('/resources') || location.pathname === '/downloads'

  const softwareSubmenu = [
    { path: '/products/nightpulse', label: 'NightPulse' },
    { path: '/products/navigo', label: 'Navigo' },
    { path: '/products/erp-solution', label: 'ERP Solution' },
    { path: '/products/cloudscreen', label: 'CloudScreen' },
    { path: '/products/cloudeye', label: 'CloudEye' },
    { path: '/products/datavault', label: 'DataVault 360' }
  ]

  const hardwareSubmenu = [
    { path: '/products/pos-machine', label: t('POS Machine', 'เครื่อง POS') },
    { path: '/products/kiosk-machine', label: t('Kiosk Machine', 'ตู้คีออสก์') },
    { path: '/products/access-gate-system', label: t('Access Gate System', 'ระบบประตูควบคุมการเข้าออก') },
    { path: '/products/printer', label: t('Printer', 'เครื่องพิมพ์') },
    { path: '/products/thermal-paper', label: t('Thermal Paper', 'กระดาษความร้อน') },
    { path: '/products/barcode-scanner', label: t('Barcode Scanner', 'เครื่องสแกนบาร์โค้ด') }
  ]

  const isActive = (path) => location.pathname === path

  const desktopLink = (active) =>
    `group/link relative px-3 py-2 text-[15px] font-medium transition-colors duration-300 ${
      active ? 'text-white' : 'text-gray-300 hover:text-white'
    }`

  const Underline = ({ active }) => (
    <span
      className={`absolute left-3 right-3 -bottom-0.5 h-0.5 rounded-full bg-gradient-to-r from-primary-400 to-primary-600 origin-left transition-transform duration-300 ${
        active ? 'scale-x-100' : 'scale-x-0 group-hover/link:scale-x-100'
      }`}
    />
  )

  const DropdownItem = ({ item }) => (
    <Link
      to={item.path}
      className={`group/item flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-all duration-200 hover:bg-white/10 hover:translate-x-0.5 ${
        isActive(item.path) ? 'text-primary-400 font-semibold bg-white/5' : 'text-gray-300 hover:text-white'
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full transition-all duration-200 ${
        isActive(item.path) ? 'bg-primary' : 'bg-white/20 group-hover/item:bg-primary group-hover/item:scale-125'
      }`} />
      {item.label}
    </Link>
  )

  const dropdownPanel =
    'absolute left-1/2 -translate-x-1/2 top-full pt-4 opacity-0 invisible translate-y-2 group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 transition-all duration-300 z-50'
  const dropdownBox =
    'rounded-2xl bg-neutral-900/95 backdrop-blur-xl border border-white/10 shadow-2xl shadow-black/50 ring-1 ring-primary/10'
  const sectionLabel =
    'block px-3 pb-2 mb-1 text-[11px] font-bold uppercase tracking-[0.18em] text-primary-400 border-b border-white/10'

  const mobileLink = (active) =>
    `flex items-center justify-between py-3 px-4 rounded-xl text-[15px] font-medium transition-colors ${
      active ? 'bg-primary/15 text-primary-400' : 'text-gray-200 hover:bg-white/5 hover:text-white'
    }`

  const mobileSub = (path) =>
    `block py-2.5 pl-4 pr-3 text-sm border-l-2 transition-colors ${
      isActive(path)
        ? 'border-primary text-primary-400 font-semibold'
        : 'border-white/10 text-gray-400 hover:border-primary hover:text-white'
    }`

  return (
    <>
      <nav translate="no" className={`notranslate fixed w-full z-50 transition-all duration-300 md:backdrop-blur-xl border-b border-white/10 ${
        scrolled ? 'bg-black md:bg-black/85 shadow-lg shadow-black/40 py-3' : 'bg-black md:bg-black/95 py-5'
      }`}>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-primary/70 to-transparent" />
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center">
          {/* Logo */}
          <Link to="/" className="flex items-center transition-transform duration-300 hover:scale-105">
            <img
              src={mainLogo}
              alt="CloudNet Softwares"
              className="h-10 md:h-12 w-auto"
            />
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-0.5 lg:gap-1 whitespace-nowrap">
            {navLinks.map((link) => (
              <Link key={link.path} to={link.path} className={desktopLink(isActive(link.path))}>
                {link.label}
                <Underline active={isActive(link.path)} />
              </Link>
            ))}

            {/* Products Dropdown */}
            <div className="relative group">
              <button className={`${desktopLink(location.pathname.includes('/products'))} flex items-center gap-1`}>
                <span>{t('Products', 'สินค้า')}</span>
                <ChevronDown size={16} className="group-hover:rotate-180 transition-transform duration-300" />
                <Underline active={location.pathname.includes('/products')} />
              </button>
              <div className={`${dropdownPanel} w-[32rem]`}>
                <div className={`${dropdownBox} p-4`}>
                  <div className="grid grid-cols-2 gap-5">
                    <div>
                      <span className={sectionLabel}>{t('Software', 'ซอฟต์แวร์')}</span>
                      {softwareSubmenu.map((item) => <DropdownItem key={item.path} item={item} />)}
                    </div>
                    <div>
                      <span className={sectionLabel}>{t('Hardware', 'ฮาร์ดแวร์')}</span>
                      {hardwareSubmenu.map((item) => <DropdownItem key={item.path} item={item} />)}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <Link to="/clario-ai" className={`${desktopLink(isActive('/clario-ai'))} flex items-center gap-1.5`}>
              Clario AI
              <span className="rounded-full bg-primary/20 text-primary-400 text-[10px] font-bold px-1.5 py-0.5 leading-none">AI</span>
              <Underline active={isActive('/clario-ai')} />
            </Link>

            {/* Resources Dropdown */}
            <div className="relative group">
              <button className={`${desktopLink(inResources)} flex items-center gap-1`}>
                <span>{t('Resources', 'แหล่งข้อมูล')}</span>
                <ChevronDown size={16} className="group-hover:rotate-180 transition-transform duration-300" />
                <Underline active={inResources} />
              </button>
              <div className={`${dropdownPanel} w-64`}>
                <div className={`${dropdownBox} p-2`}>
                  {resourcesSubmenu.map((item) => <DropdownItem key={item.path} item={item} />)}
                </div>
              </div>
            </div>

            <Link to="/jobs-vacancy" className={desktopLink(isActive('/jobs-vacancy'))}>
              {t('Jobs/Vacancy', 'ร่วมงานกับเรา')}
              <Underline active={isActive('/jobs-vacancy')} />
            </Link>

            <Link to="/contact" className={desktopLink(isActive('/contact'))}>
              {t('Contact', 'ติดต่อเรา')}
              <Underline active={isActive('/contact')} />
            </Link>

            <div className="mx-2 h-6 w-px bg-white/15" />

            <LanguageSwitcher />

            <Link
              to="/contact"
              className="ml-2 group/cta inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-primary-500 to-primary-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-primary/30 transition-all duration-300 hover:shadow-primary/50 hover:-translate-y-0.5"
            >
              {t('Get Started', 'เริ่มต้นใช้งาน')}
              <ArrowRight size={16} className="transition-transform duration-300 group-hover/cta:translate-x-1" />
            </Link>
          </div>

          {/* Mobile: language switcher + menu button */}
          <div className="md:hidden flex items-center gap-3">
            <LanguageSwitcher />
            <button
              onClick={() => setIsOpen(!isOpen)}
              aria-label="Toggle menu"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white transition-colors hover:bg-white/10"
            >
              {isOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <div className="md:hidden mt-4 max-h-[75vh] overflow-y-auto space-y-1 rounded-2xl border border-white/10 bg-neutral-900/95 p-2 shadow-2xl animate-fade-in">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setIsOpen(false)}
                className={mobileLink(isActive(link.path))}
              >
                {link.label}
              </Link>
            ))}

            {/* Mobile Products Menu */}
            <button
              onClick={() => setIsMobileProductsOpen(!isMobileProductsOpen)}
              className={`w-full ${mobileLink(location.pathname.includes('/products'))}`}
            >
              <span>{t('Products', 'สินค้า')}</span>
              <ChevronDown size={18} className={`transition-transform ${isMobileProductsOpen ? 'rotate-180' : ''}`} />
            </button>
            {isMobileProductsOpen && (
              <div className="ml-4 mb-2">
                <span className="block pt-2 pb-1 pl-4 text-[11px] font-bold uppercase tracking-[0.18em] text-primary-400">{t('Software', 'ซอฟต์แวร์')}</span>
                {softwareSubmenu.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => { setIsOpen(false); setIsMobileProductsOpen(false) }}
                    className={mobileSub(item.path)}
                  >
                    {item.label}
                  </Link>
                ))}
                <span className="block pt-3 pb-1 pl-4 text-[11px] font-bold uppercase tracking-[0.18em] text-primary-400">{t('Hardware', 'ฮาร์ดแวร์')}</span>
                {hardwareSubmenu.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => { setIsOpen(false); setIsMobileProductsOpen(false) }}
                    className={mobileSub(item.path)}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            )}

            <Link
              to="/clario-ai"
              onClick={() => setIsOpen(false)}
              className={mobileLink(isActive('/clario-ai'))}
            >
              Clario AI
            </Link>

            {/* Mobile Resources Menu */}
            <button
              onClick={() => setIsMobileResourcesOpen(!isMobileResourcesOpen)}
              className={`w-full ${mobileLink(inResources)}`}
            >
              <span>{t('Resources', 'แหล่งข้อมูล')}</span>
              <ChevronDown size={18} className={`transition-transform ${isMobileResourcesOpen ? 'rotate-180' : ''}`} />
            </button>
            {isMobileResourcesOpen && (
              <div className="ml-4 mb-2">
                {resourcesSubmenu.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => { setIsOpen(false); setIsMobileResourcesOpen(false) }}
                    className={mobileSub(item.path)}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            )}

            <Link
              to="/jobs-vacancy"
              onClick={() => setIsOpen(false)}
              className={mobileLink(isActive('/jobs-vacancy'))}
            >
              {t('Jobs/Vacancy', 'ร่วมงานกับเรา')}
            </Link>

            <Link
              to="/contact"
              onClick={() => setIsOpen(false)}
              className={mobileLink(isActive('/contact'))}
            >
              {t('Contact', 'ติดต่อเรา')}
            </Link>

            <div className="pt-2">
              <Link
                to="/contact"
                onClick={() => setIsOpen(false)}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary-500 to-primary-600 py-3 font-semibold text-white shadow-lg shadow-primary/30"
              >
                {t('Get Started', 'เริ่มต้นใช้งาน')}
                <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        )}
      </div>
    </nav>

    {/* The Clario chat button (components/web/ChatWidget.jsx) sits just above this stack. */}
    <div translate="no" className="notranslate fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
      {isDataVault ? (
        <a
          href="https://wa.me/918679470007?text=Hello%20CloudNet%2C%20I%20am%20interested%20in%20DataVault%20360."
          className="flex items-center gap-2 rounded-full bg-green-700 text-white shadow-lg px-4 py-3 hover:bg-green-800 transition-colors"
          aria-label="Chat on WhatsApp India +91 86794 70007"
          rel="noopener noreferrer"
          target="_blank"
        >
          <MessageCircle size={18} />
          <span className="text-sm font-semibold">WhatsApp India</span>
        </a>
      ) : (
        <>
          <a
            href="https://wa.me/66948712350"
            className="flex items-center gap-2 rounded-full bg-green-600 text-white shadow-lg px-4 py-3 hover:bg-green-700 transition-colors"
            aria-label="Chat on WhatsApp"
            rel="noopener noreferrer"
            target="_blank"
          >
            <MessageCircle size={18} />
            <span className="text-sm font-semibold">WhatsApp</span>
          </a>
          <a
            href="https://line.me/R/ti/p/@540krqkm"
            className="hidden md:flex items-center gap-2 rounded-full bg-emerald-500 text-white shadow-lg px-4 py-3 hover:bg-emerald-600 transition-colors"
            aria-label="Chat on LINE"
            rel="noopener noreferrer"
            target="_blank"
          >
            <MessageSquare size={18} />
            <span className="text-sm font-semibold">LINE</span>
          </a>
        </>
      )}
    </div>
    </>
  )
}

export default Navbar
