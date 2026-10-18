import { Helmet } from 'react-helmet-async'
import { Link } from 'react-router-dom'
import {
  DatabaseBackup,
  CloudCog,
  Globe2,
  ShieldCheck,
  Clock,
  History,
  Download,
  RefreshCw,
  Users,
  ClipboardList,
  MonitorSmartphone,
  FilePlus2,
  LayoutDashboard,
  Lock,
  PlugZap,
  HardDrive,
  AlertTriangle,
  Laptop,
  Cloud,
  Server,
  MessageCircle,
  ArrowRight,
  CheckCircle2,
  ArrowDown,
  Zap,
  Code2,
} from 'lucide-react'
import ScrollReveal from '../components/animations/ScrollReveal'
import logo from '../assets/img/datavault/logo.png'

import tallyLogo from '../assets/img/datavault/tally-prime.svg'
import margLogo from '../assets/img/datavault/marg.png'

const DATAVAULT_WHATSAPP = '918679470007'
const WA_LINK = `https://wa.me/${DATAVAULT_WHATSAPP}?text=${encodeURIComponent(
  'Hello CloudNet, I am interested in DataVault 360 for Tally / Marg backup and cloud access.'
)}`

const CUSTOM_WA_LINK = `https://wa.me/${DATAVAULT_WHATSAPP}?text=${encodeURIComponent(
  'Hello CloudNet, I use custom / other accounting software and want to connect it with DataVault 360.'
)}`

const SoftwareLogos = ({ className = '', showButton = false }) => (
  <div className={`flex flex-wrap items-center gap-3 ${className}`}>
    <span className="inline-flex items-center bg-white rounded-xl shadow px-4 h-12">
      <img src={tallyLogo} alt="Tally Prime" className="h-6 w-auto" />
    </span>
    <span className="inline-flex items-center gap-2 bg-white rounded-xl shadow px-4 h-12">
      <img src={margLogo} alt="Marg ERP" className="h-7 w-7 object-contain" />
      <span className="font-bold text-gray-900 text-lg leading-none">Marg ERP</span>
    </span>
    <span className="inline-flex items-center gap-2 bg-white rounded-xl shadow px-4 h-12">
      <Code2 size={24} className="text-primary" />
      <span className="font-bold text-gray-900 text-lg leading-none">Custom Software</span>
    </span>
    {showButton && (
      <a
        href={CUSTOM_WA_LINK}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 h-12 px-5 rounded-xl bg-primary hover:bg-primary-600 text-white font-semibold shadow transition-colors"
      >
        <MessageCircle size={18} /> Connect your software
      </a>
    )}
  </div>
)

const WhatsAppButton = ({ className = '', children = 'Chat on WhatsApp: +91 86794 70007' }) => (
  <a
    href={WA_LINK}
    target="_blank"
    rel="noopener noreferrer"
    className={`inline-flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-7 rounded-lg shadow-lg transition-all duration-300 hover:scale-105 ${className}`}
  >
    <MessageCircle size={20} /> {children}
  </a>
)

const PROBLEMS = [
  { icon: HardDrive, text: 'Hard disk crash or a corrupted Tally data folder' },
  { icon: AlertTriangle, text: 'Virus / ransomware locking your accounting data' },
  { icon: Laptop, text: 'Laptop lost, stolen or replaced without a backup' },
  { icon: Clock, text: 'Forgetting to take a manual backup on the busy days' }
]

const FEATURE_GROUPS = [
  {
    icon: DatabaseBackup,
    title: 'Automatic Tally Backup',
    items: [
      { icon: Clock, t: 'Scheduled backups', d: 'Choose every few hours, daily, weekly or fortnightly. Set it once and forget it.' },
      { icon: RefreshCw, t: 'Backup now', d: 'Need a safe copy before a big entry or audit? Start a backup with one click.' },
      { icon: History, t: 'Backup history & retention', d: 'See every backup with its size and status. Keep the latest copies you need.' },
      { icon: Download, t: 'Download anytime', d: 'Download any backup as a ZIP of readable XML / JSON files, even if your PC is gone.' }
    ]
  },
  {
    icon: Globe2,
    title: 'Access From Anywhere in Browser',
    items: [
      { icon: MonitorSmartphone, t: 'Cloud Tally in your browser', d: 'Open your Tally data on any laptop, tablet or phone. No installation needed.' },
      { icon: ClipboardList, t: 'View ledgers, stock & vouchers', d: 'Check groups, ledgers, stock items and vouchers live from the web portal.' },
      { icon: FilePlus2, t: 'Create vouchers & ledgers', d: 'Enter new vouchers and ledgers directly from the portal while you are away.' },
      { icon: RefreshCw, t: 'Two-way sync', d: 'Office Tally and cloud Tally stay in step automatically, in both directions.' }
    ]
  },
  {
    icon: ShieldCheck,
    title: 'Security & Control',
    items: [
      { icon: Lock, t: 'Encrypted connection', d: 'All data travels over HTTPS. Your login is protected with lockout after repeated wrong attempts.' },
      { icon: PlugZap, t: 'No router or firewall changes', d: 'The agent only makes outgoing connections, so nothing in your office network is opened up.' },
      { icon: Users, t: 'Separate login per user', d: 'Every customer has their own account. Your data is never mixed with anyone else’s.' },
      { icon: ClipboardList, t: 'Activity log', d: 'See who logged in, what was backed up and what was changed, with a full audit trail.' }
    ]
  }
]

const HOW = [
  {
    icon: Laptop,
    title: 'Install the DataVault Agent',
    desc: 'A small program is installed on the computer where Tally runs. Our team can do it for you, remotely.'
  },
  {
    icon: Cloud,
    title: 'Backups go to the CloudNet cloud',
    desc: 'On your schedule, your Tally data is exported and sent securely to your private DataVault space.'
  },
  {
    icon: LayoutDashboard,
    title: 'Check everything on the dashboard',
    desc: 'See agent status, last backup, storage used and full backup history in one simple screen.'
  },
  {
    icon: Globe2,
    title: 'Open your data from anywhere',
    desc: 'Log in from any browser to view reports, check ledgers and enter vouchers. Download backups whenever you need.'
  }
]

const SOFTWARE = ['Tally Prime', 'Tally ERP 9', 'Marg ERP', 'Other Windows accounting / billing software']

const WHO = [
  'Small businesses running Tally on one computer',
  'Chartered accountants & accounting firms handling many clients',
  'Traders, distributors & pharmacies using Marg or Tally',
  'Owners who want to see their books from home or while travelling',
  'Teams with multiple users who need the same live data'
]

const FAQ = [
  {
    q: 'What is DataVault 360?',
    a: 'DataVault 360 is CloudNet’s service for Indian businesses that run Tally, Marg or similar software. It keeps automatic, safe backups of your data in the cloud and lets you access your data from any browser.'
  },
  {
    q: 'Do I need to change how I work in Tally?',
    a: 'No. You keep using your Tally exactly as before. DataVault works in the background.'
  },
  {
    q: 'Will it work if my internet is slow or goes down?',
    a: 'Your Tally keeps working normally on your computer. Backups and sync resume automatically when the internet is back.'
  },
  {
    q: 'Can my accountant also access the data?',
    a: 'Yes. Cloud access is made for businesses and accountants working together. Talk to us on WhatsApp to set up the right access.'
  },
  {
    q: 'Does it support software other than Tally?',
    a: 'Yes. For Marg and other Windows software, we can host it on a cloud desktop so you open it from a browser. Message us with your software name and we will confirm the best setup.'
  },
  {
    q: 'How do I get started?',
    a: 'Send us a WhatsApp message on +91 86794 70007. We will explain the plans, set up your account and help install the agent.'
  }
]

const DataVault = () => {
  const title = 'DataVault 360 - Tally & Marg Cloud Backup with Browser Access | CloudNet'
  const description =
    'DataVault 360 by CloudNet: automatic Tally / Marg backup to the cloud and access to your accounting data from any browser, anywhere in India. Never lose your data again.'

  return (
    <div>
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={description} />
        <meta
          name="keywords"
          content="DataVault 360, Tally backup, Tally cloud, Marg cloud backup, Tally on browser, Tally remote access India, cloud Tally, accounting data backup"
        />
        <link rel="canonical" href="https://www.cloudnetsoftwares.com/products/datavault" />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:url" content="https://www.cloudnetsoftwares.com/products/datavault" />
        <meta property="og:type" content="website" />
      </Helmet>

      {/* HERO */}
      <section className="relative pt-32 pb-20 overflow-hidden bg-gray-950 text-white">
        <div className="absolute inset-0 opacity-40 bg-[radial-gradient(circle_at_15%_20%,#f97316_0,transparent_35%),radial-gradient(circle_at_85%_75%,#0ea5e9_0,transparent_35%)]" />
        <div className="absolute inset-0 opacity-[0.06] bg-[linear-gradient(#fff_1px,transparent_1px),linear-gradient(90deg,#fff_1px,transparent_1px)] bg-[size:48px_48px]" />
        <div className="relative container mx-auto px-4">
          <div className="grid lg:grid-cols-[1.3fr_1fr] gap-12 items-center">
            <div>
              <img src={logo} alt="DataVault 360" className="h-14 w-auto mb-6 mix-blend-lighten" />
              <span className="inline-flex items-center gap-2 bg-primary/15 border border-primary/40 text-orange-300 text-sm font-semibold px-4 py-1.5 rounded-full mb-6">
                Made for Indian businesses using Tally / Marg
              </span>
              <h1 className="text-4xl md:text-6xl font-bold leading-tight mb-6">
                Never Lose Your <span className="text-primary">Accounting Data</span> Again
              </h1>
              <p className="text-lg md:text-xl text-gray-300 leading-relaxed mb-8 max-w-2xl">
                Automatic cloud backup for Tally and other business software, plus a secure way to{' '}
                <strong className="text-white">open your data from any browser, anywhere</strong>.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <WhatsAppButton />
                <a href="#features" className="border-2 border-white/40 text-white hover:bg-white hover:text-gray-900 font-semibold py-3 px-8 rounded-lg transition-all duration-300 text-center">
                  See Features
                </a>
              </div>
              <p className="text-sm text-gray-400 mt-4">India sales &amp; support WhatsApp: +91 86794 70007</p>
              <div className="mt-8">
                <p className="text-xs uppercase tracking-wider text-gray-400 mb-3">Works with</p>
                <SoftwareLogos showButton />
              </div>
            </div>

            {/* Vault illustration */}
            <div className="hidden lg:flex items-center justify-center">
              <div className="relative w-full max-w-sm">
                <div className="absolute -inset-4 bg-primary/20 blur-3xl rounded-full" />
                <div className="relative bg-gray-900/80 border border-white/10 rounded-3xl p-8 backdrop-blur">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-orange-600 flex items-center justify-center">
                        <Lock size={24} />
                      </div>
                      <div>
                        <div className="font-bold">Your Data Vault</div>
                        <div className="text-xs text-green-400 flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" /> Agent online</div>
                      </div>
                    </div>
                    <Cloud className="text-sky-300" size={28} />
                  </div>
                  {['Daily backup completed', 'Cloud Tally in sync', 'Accessible on browser'].map((x) => (
                    <div key={x} className="flex items-center gap-3 bg-white/5 rounded-lg px-4 py-3 mb-3 text-sm">
                      <CheckCircle2 size={18} className="text-green-400 flex-shrink-0" /> {x}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PROBLEM */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              One Crash Can Cost You <span className="text-primary">Years of Records</span>
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Copying Tally data to a pen drive is easy to forget. DataVault does it for you, automatically.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {PROBLEMS.map(({ icon: Icon, text }, i) => (
              <ScrollReveal key={text} delay={i * 0.08} className="bg-red-50 border border-red-100 rounded-2xl p-6 text-center">
                <div className="w-14 h-14 mx-auto rounded-full bg-white shadow flex items-center justify-center text-red-500 mb-4">
                  <Icon size={26} />
                </div>
                <p className="text-gray-700 font-medium">{text}</p>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="py-20 bg-gray-50 scroll-mt-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-5xl font-bold mb-4">
              Everything You Get With <span className="text-primary">DataVault 360</span>
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">Simple to use, built for accountants and business owners.</p>
          </div>

          <div className="space-y-14">
            {FEATURE_GROUPS.map(({ icon: GroupIcon, title: gt, items }) => (
              <div key={gt}>
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-orange-600 text-white flex items-center justify-center">
                    <GroupIcon size={26} />
                  </div>
                  <h3 className="text-2xl font-bold">{gt}</h3>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {items.map(({ icon: Icon, t, d }, i) => (
                    <ScrollReveal
                      key={t}
                      delay={i * 0.06}
                      className="bg-white rounded-2xl p-6 border-2 border-gray-100 hover:border-primary hover:shadow-lg transition-all duration-300"
                    >
                      <Icon className="text-primary mb-3" size={28} />
                      <h4 className="font-bold mb-2">{t}</h4>
                      <p className="text-gray-600 text-sm leading-relaxed">{d}</p>
                    </ScrollReveal>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              How <span className="text-primary">DataVault</span> Works
            </h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 relative">
            {HOW.map(({ icon: Icon, title: t, desc }, i) => (
              <ScrollReveal key={t} delay={i * 0.08} className="relative bg-gradient-to-b from-orange-50 to-white border border-orange-100 rounded-2xl p-6">
                <div className="absolute -top-4 -left-2 w-9 h-9 rounded-full bg-primary text-white font-bold flex items-center justify-center shadow">{i + 1}</div>
                <Icon className="text-primary mb-4" size={32} />
                <h3 className="font-bold text-lg mb-2">{t}</h3>
                <p className="text-gray-600 text-sm leading-relaxed">{desc}</p>
              </ScrollReveal>
            ))}
          </div>

          {/* mini flow */}
          <div className="mt-14 bg-gray-900 rounded-3xl p-8 grid md:grid-cols-[1fr_auto_1fr_auto_1fr] items-center gap-4 text-center">
            {[
              { icon: Laptop, t: 'Your office PC', s: 'Tally + DataVault Agent' },
              { icon: Server, t: 'CloudNet Secure Cloud', s: 'Backups + Cloud Tally' },
              { icon: MonitorSmartphone, t: 'Any browser', s: 'Phone, tablet or laptop' }
            ].map(({ icon: Icon, t, s }, i, arr) => (
              <div key={t} className="contents">
                <div>
                  <div className="mx-auto w-16 h-16 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center mb-2">
                    <Icon className="text-primary" size={30} />
                  </div>
                  <div className="text-white font-bold">{t}</div>
                  <div className="text-gray-400 text-sm">{s}</div>
                </div>
                {i < arr.length - 1 && (
                  <>
                    <ArrowRight className="hidden md:block text-primary mx-auto" size={28} />
                    <ArrowDown className="md:hidden text-primary mx-auto" size={28} />
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SOFTWARE + WHO */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4 grid lg:grid-cols-2 gap-10">
          <ScrollReveal className="bg-white rounded-2xl p-8 border border-gray-100 shadow">
            <h2 className="text-2xl font-bold mb-2 flex items-center gap-2"><Zap className="text-primary" /> Works With Your Software</h2>
            <p className="text-gray-600 mb-5">Built around Tally, with cloud desktop options for other accounting and billing software.</p>
            <SoftwareLogos showButton className="mb-5 [&>span]:border [&>span]:border-gray-200" />
            <div className="flex flex-wrap gap-2">
              {SOFTWARE.map((s) => (
                <span key={s} className="bg-orange-50 border border-orange-200 text-orange-800 text-sm font-semibold px-4 py-2 rounded-full">{s}</span>
              ))}
            </div>
          </ScrollReveal>
          <ScrollReveal delay={0.1} className="bg-white rounded-2xl p-8 border border-gray-100 shadow">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2"><Users className="text-primary" /> Who Is It For?</h2>
            <ul className="space-y-3">
              {WHO.map((w) => (
                <li key={w} className="flex items-start gap-3 text-gray-700">
                  <CheckCircle2 size={20} className="text-green-500 flex-shrink-0 mt-0.5" /> {w}
                </li>
              ))}
            </ul>
          </ScrollReveal>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 max-w-3xl">
          <h2 className="text-3xl md:text-4xl font-bold mb-10 text-center">
            Frequently Asked <span className="text-primary">Questions</span>
          </h2>
          <div className="space-y-3">
            {FAQ.map(({ q, a }) => (
              <details key={q} className="group bg-gray-50 rounded-xl border border-gray-200 open:border-primary open:shadow-md transition-all">
                <summary className="cursor-pointer list-none flex items-center justify-between gap-4 p-5 font-semibold">
                  {q}
                  <ArrowDown size={18} className="text-primary flex-shrink-0 transition-transform group-open:rotate-180" />
                </summary>
                <p className="px-5 pb-5 text-gray-600 leading-relaxed">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-r from-primary to-orange-500">
        <div className="container mx-auto px-4 text-center">
          <CloudCog className="mx-auto text-white mb-4" size={48} />
          <h2 className="text-3xl md:text-5xl font-bold text-white mb-4">Protect Your Books Today</h2>
          <p className="text-lg text-white/90 mb-8 max-w-2xl mx-auto">
            Message our India team on WhatsApp to get plan details and a quick demo of DataVault 360.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <WhatsAppButton className="!bg-white !text-green-700 hover:!bg-gray-100" />
            <Link to="/contact" className="inline-flex items-center justify-center gap-2 border-2 border-white text-white hover:bg-white/10 font-semibold py-3 px-8 rounded-lg transition-all">
              Contact Form <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}

export default DataVault
