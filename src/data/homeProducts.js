// Software and hardware shown on the home page.
// `for` lists the kinds of business each product suits (used by the "find your solution" filter).
import { Music2, Plane, Database, Sparkles, MonitorPlay, ScanEye, DatabaseBackup, Lock, CreditCard, Tablet } from 'lucide-react'
import npScreen from '../assets/img/nightpulse-app/screen-3.webp'
import npScreenTable from '../assets/img/nightpulse-app/screen-4.webp'
import navigoScreen from '../assets/img/navigo-app/screen-dashboard.webp'
import eyeScreen from '../assets/img/cloudeye-app/screen-liveview.webp'
import clarioScreen from '../assets/img/clario/screen-4.webp'

export const INDUSTRIES = [
  { id: 'all', label: 'All software' },
  { id: 'restaurant', label: 'Restaurant & Cafe' },
  { id: 'nightlife', label: 'Bar, Club & Karaoke' },
  { id: 'retail', label: 'Retail Shop' },
  { id: 'travel', label: 'Travel Agency' },
  { id: 'enterprise', label: 'Enterprise & Factory' }
]

export const PRODUCTS = [
  {
    id: 'nightpulse',
    name: 'NightPulse POS',
    tagline: 'The POS for restaurants, bars and clubs',
    description: 'Billing, tables, rooms, stock and staff commission in one cloud POS, with manager and cashier mobile apps.',
    points: ['Table & room billing', 'Kayotee commission', '20+ live reports', 'Manager & POS apps'],
    to: '/products/nightpulse',
    badge: 'Best seller',
    icon: Music2,
    gradient: 'from-fuchsia-600 via-purple-600 to-indigo-700',
    screens: [npScreen, npScreenTable],
    for: ['restaurant', 'nightlife', 'retail']
  },
  {
    id: 'navigo',
    name: 'Navigo',
    tagline: 'Travel agency software, quote to payment',
    description: 'Build packages, send quotations, take bookings and track payments and profit for B2C, B2B and group customers.',
    points: ['Package & itinerary builder', 'Quotation to booking', 'B2B agent portal', 'Profit reports'],
    to: '/products/navigo',
    icon: Plane,
    gradient: 'from-sky-600 via-blue-600 to-indigo-700',
    screens: [navigoScreen],
    for: ['travel']
  },
  {
    id: 'clario',
    name: 'Clario AI',
    tagline: 'Ask your business anything',
    description: 'Talk to your data by voice or text and get instant answers from your real sales and stock, plus automation for the busywork.',
    points: ['Voice & text assistant', 'English, Thai, Hindi', 'Works across CloudNet apps', 'Plain-language automation'],
    to: '/clario-ai',
    badge: 'AI',
    icon: Sparkles,
    gradient: 'from-slate-800 via-blue-800 to-orange-500',
    screens: [clarioScreen],
    for: ['restaurant', 'nightlife', 'retail', 'enterprise']
  },
  {
    id: 'erp',
    name: 'CloudNet ERP',
    tagline: 'Inventory, finance and supply chain as one',
    description: 'One platform for stock, purchasing, accounts and reporting that grows from a single outlet to an enterprise.',
    points: ['Inventory & purchasing', 'Finance & accounts', 'Supply chain tools', 'Real-time analytics'],
    to: '/products/erp-solution',
    icon: Database,
    gradient: 'from-blue-700 via-blue-600 to-cyan-500',
    for: ['restaurant', 'retail', 'enterprise']
  },
  {
    id: 'cloudeye',
    name: 'CloudEye',
    tagline: 'AI people and vehicle counting',
    description: 'Count visitors and vehicles from your live cameras and see footfall, peak hours and alerts on one dashboard.',
    points: ['Live camera view', 'Unique visitor counts', 'Alerts', 'Traffic reports'],
    to: '/products/cloudeye',
    badge: 'New',
    icon: ScanEye,
    gradient: 'from-orange-500 via-amber-500 to-yellow-500',
    screens: [eyeScreen],
    for: ['retail', 'enterprise', 'nightlife']
  },
  {
    id: 'cloudscreen',
    name: 'CloudScreen',
    tagline: 'Turn screens into an ad network',
    description: 'Manage LED and digital signage from the cloud, sell time slots and run event packages on every screen remotely.',
    points: ['Prime-time ad slots', 'Event packages', 'Remote screen control', 'Slot performance'],
    to: '/products/cloudscreen',
    icon: MonitorPlay,
    gradient: 'from-purple-700 via-fuchsia-600 to-orange-500',
    for: ['retail', 'enterprise', 'nightlife']
  },
  {
    id: 'gate',
    name: 'Access Gate System',
    tagline: 'Face, RFID and QR entry control',
    description: 'Cloud-managed entry and exit control for clubs, offices and venues, with every gate on one dashboard.',
    points: ['Face recognition', 'RFID & QR codes', 'One cloud dashboard', 'Entry logs'],
    to: '/products/access-gate-system',
    icon: Lock,
    gradient: 'from-teal-700 via-emerald-600 to-teal-500',
    for: ['nightlife', 'enterprise']
  },
  {
    id: 'datavault',
    name: 'DataVault 360',
    tagline: 'Automatic, secure Tally backups',
    description: 'Never lose your accounting data: automatic cloud backups of Tally and Marg, and access to it from any browser.',
    points: ['Scheduled backups', 'Tally & Marg', 'Encrypted connection', 'Access from any browser'],
    to: '/products/datavault',
    icon: DatabaseBackup,
    gradient: 'from-slate-700 via-slate-600 to-blue-600',
    for: ['retail', 'enterprise']
  },
  {
    id: 'kiosk',
    name: 'Self-Order Kiosk',
    tagline: 'Let customers order themselves',
    description: 'Touch kiosks that take orders and payment, so your counter moves faster and customers do not queue.',
    points: ['32" touch screen', 'QR, card & e-wallet payment', 'Built-in receipt printer', 'Fewer queues'],
    to: '/products/kiosk-machine',
    icon: Tablet,
    gradient: 'from-rose-600 via-pink-600 to-orange-500',
    for: ['restaurant', 'retail']
  },
  {
    id: 'pos-hardware',
    name: 'POS Machines & Bundles',
    tagline: 'From ฿7,560, ready to run NightPulse',
    description: 'A10, X1 and handheld terminals, printers, cash drawers and KDS screens in priced bundles.',
    points: ['Bundles from ฿18,499', 'Printers from ฿3,500', '1 month NightPulse free', 'PDF spec sheets'],
    to: '/products/pos-machine',
    badge: 'Offer',
    icon: CreditCard,
    gradient: 'from-orange-600 via-orange-500 to-amber-500',
    for: ['restaurant', 'nightlife', 'retail']
  }
]

// Products with real app screenshots, used in the auto-rotating showcase.
export const SHOWCASE = ['nightpulse', 'navigo', 'clario', 'cloudeye'].map((id) => PRODUCTS.find((p) => p.id === id))
