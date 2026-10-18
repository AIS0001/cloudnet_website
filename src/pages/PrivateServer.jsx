import { useEffect, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  Server,
  ShieldCheck,
  Globe2,
  Lock,
  HardDrive,
  Wallet,
  Building2,
  Laptop,
  Smartphone,
  Cable,
  Network,
  FolderSync,
  DatabaseBackup,
  GraduationCap,
  Headphones,
  ClipboardCheck,
  ShoppingCart,
  Settings,
  KeyRound,
  ArrowRight,
  ArrowDown,
  CheckCircle2,
  Phone,
  XCircle,
  Zap,
  Play,
  Pause
} from 'lucide-react'
import ScrollReveal from '../components/animations/ScrollReveal'
import ShareSection from '../components/ShareSection'
import datacenterImg from '../assets/img/private-server/datacenter.png'
import serverRacksImg from '../assets/img/private-server/server-racks.png'

/* ------------------------------------------------------------------ */
/* "Cloudy" mascot (inline SVG)                                        */
/* ------------------------------------------------------------------ */
const CloudyMascot = ({ className = '' }) => {
  const reduce = useReducedMotion()
  return (
    <motion.svg
      viewBox="0 0 200 240"
      className={className}
      role="img"
      aria-label="Cloudy, the CloudNet server assistant mascot"
      animate={reduce ? undefined : { y: [0, -8, 0] }}
      transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
    >
      <defs>
        <linearGradient id="cl-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1e293b" />
          <stop offset="1" stopColor="#0b1220" />
        </linearGradient>
        <linearGradient id="cl-accent" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fb923c" />
          <stop offset="1" stopColor="#ea580c" />
        </linearGradient>
      </defs>
      <ellipse cx="100" cy="228" rx="52" ry="7" fill="#000" opacity="0.25" />
      <line x1="100" y1="22" x2="100" y2="42" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" />
      <circle cx="100" cy="16" r="8" fill="url(#cl-accent)" />
      {!reduce && (
        <motion.circle
          cx="100" cy="16" r="8" fill="none" stroke="#22d3ee" strokeWidth="2"
          animate={{ r: [8, 22], opacity: [0.9, 0] }}
          transition={{ duration: 1.8, repeat: Infinity }}
        />
      )}
      <rect x="40" y="42" width="120" height="86" rx="26" fill="url(#cl-body)" />
      <rect x="40" y="42" width="120" height="86" rx="26" fill="none" stroke="#22d3ee" strokeWidth="3" />
      <rect x="54" y="56" width="92" height="58" rx="16" fill="#020617" />
      <motion.g
        animate={reduce ? undefined : { scaleY: [1, 1, 0.1, 1, 1] }}
        transition={{ duration: 4, repeat: Infinity, times: [0, 0.45, 0.5, 0.55, 1] }}
        style={{ transformOrigin: '100px 82px' }}
      >
        <circle cx="80" cy="82" r="9" fill="#22d3ee" />
        <circle cx="120" cy="82" r="9" fill="#22d3ee" />
        <circle cx="83" cy="79" r="3" fill="#fff" />
        <circle cx="123" cy="79" r="3" fill="#fff" />
      </motion.g>
      <path d="M84 100 Q100 112 116 100" stroke="#fb923c" strokeWidth="4" fill="none" strokeLinecap="round" />
      <circle cx="66" cy="98" r="5" fill="#f97316" opacity="0.4" />
      <circle cx="134" cy="98" r="5" fill="#f97316" opacity="0.4" />
      <rect x="52" y="134" width="96" height="76" rx="14" fill="url(#cl-body)" />
      <rect x="52" y="134" width="96" height="76" rx="14" fill="none" stroke="#334155" strokeWidth="2" />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x="64" y={144 + i * 21} width="72" height="15" rx="4" fill="#0f172a" stroke="#334155" />
          <circle cx="74" cy={151.5 + i * 21} r="3" fill={i === 1 ? '#fb923c' : '#22d3ee'} />
          {!reduce && (
            <motion.circle
              cx="74" cy={151.5 + i * 21} r="3" fill={i === 1 ? '#fb923c' : '#22d3ee'}
              animate={{ opacity: [1, 0.15, 1] }}
              transition={{ duration: 1.2 + i * 0.4, repeat: Infinity }}
            />
          )}
          <rect x="88" y={149 + i * 21} width="38" height="5" rx="2.5" fill="#334155" />
        </g>
      ))}
      <path d="M52 150 Q30 160 34 186" stroke="#334155" strokeWidth="9" fill="none" strokeLinecap="round" />
      <circle cx="34" cy="188" r="8" fill="url(#cl-accent)" />
      <motion.g
        animate={reduce ? undefined : { rotate: [0, -18, 6, -18, 0] }}
        transition={{ duration: 2.4, repeat: Infinity, repeatDelay: 1.2 }}
        style={{ transformOrigin: '148px 150px' }}
      >
        <path d="M148 150 Q176 140 172 108" stroke="#334155" strokeWidth="9" fill="none" strokeLinecap="round" />
        <circle cx="172" cy="104" r="8" fill="url(#cl-accent)" />
      </motion.g>
      <rect x="66" y="210" width="26" height="12" rx="6" fill="#334155" />
      <rect x="108" y="210" width="26" height="12" rx="6" fill="#334155" />
    </motion.svg>
  )
}

/* Glass speech bubble */
const CloudySays = ({ children, className = '' }) => (
  <div className={`relative rounded-2xl border border-cyan-400/30 bg-white/10 backdrop-blur px-4 py-3 text-sm font-medium text-cyan-50 shadow-lg ${className}`}>
    {children}
  </div>
)

/* Small section label */
const Eyebrow = ({ children, dark = false }) => (
  <span className={`inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.2em] mb-4 ${dark ? 'text-cyan-300' : 'text-orange-600'}`}>
    <span className={`h-px w-8 ${dark ? 'bg-cyan-300' : 'bg-orange-500'}`} /> {children}
  </span>
)

/* ------------------------------------------------------------------ */
/* Content                                                             */
/* ------------------------------------------------------------------ */
const STATS = [
  { v: '100%', l: 'Data stays in your office' },
  { v: '24/7', l: 'Access from anywhere' },
  { v: '0', l: 'Monthly storage fees' },
  { v: '10', l: 'Simple steps, we do them all' }
]

const BENEFITS = [
  { icon: ShieldCheck, title: 'You Own Your Data', desc: 'Files, customer records and accounting data stay on a machine in YOUR office, not on someone else’s cloud.', span: 'lg:col-span-2 lg:row-span-2', big: true },
  { icon: Globe2, title: 'Access From Anywhere', desc: 'Home, hotel or another branch. Open company files securely on a laptop or phone.' },
  { icon: Wallet, title: 'No Monthly Cloud Fees', desc: 'Pay once for hardware and setup. No per-user, per-GB subscriptions.' },
  { icon: Zap, title: 'Fast On Your Network', desc: 'Staff open big files at full office-network speed.', span: 'lg:col-span-2' },
  { icon: Lock, title: 'Secure & Controlled', desc: 'Every staff member gets their own login and folder permissions.' },
  { icon: DatabaseBackup, title: 'Automatic Backups', desc: 'Protection from deletion, hardware failure and ransomware.' }
]

const STEPS = [
  {
    icon: ClipboardCheck,
    title: 'Free Consultation & Site Check',
    short: 'Consultation',
    plain: 'We talk about your business first.',
    detail:
      'A CloudNet engineer visits (or calls) to learn how many staff you have, what files and software you use, and how much data you have today. We then recommend the right server size so you never overpay or run out of space.',
    bullets: ['Number of users & branches', 'Amount of data & growth plan', 'Which apps must run on the server']
  },
  {
    icon: ShoppingCart,
    title: 'Choose & Buy the Server Machine',
    short: 'Buy hardware',
    plain: 'We select, order and prepare the hardware for you.',
    detail:
      'We quote a server that fits your needs: a tower server for a small office or a rack server for larger companies, together with storage drives, a UPS battery backup and a network switch. You approve the quote, we order and pre-test everything.',
    bullets: ['Tower or rack server', 'RAID disks (data is safe if one disk fails)', 'UPS battery backup & network switch']
  },
  {
    icon: Cable,
    title: 'Install in Your Office',
    short: 'Install',
    plain: 'We set the machine up in a safe, cool place.',
    detail:
      'Our team mounts the server, connects power through the UPS and runs proper network cables to your router and switch. We pick a spot with good ventilation, away from dust, water and foot traffic.',
    bullets: ['Rack / shelf mounting', 'Tidy, labelled cabling', 'Power protection through UPS']
  },
  {
    icon: Settings,
    title: 'Install Operating System & Software',
    short: 'Software',
    plain: 'We make the server ready to work.',
    detail:
      'We install the server operating system (Windows Server or Linux), apply all security updates and set up the services you need: file sharing, database, your POS / ERP system, or other business applications.',
    bullets: ['Windows Server or Linux', 'File server + database + your apps', 'Latest security updates']
  },
  {
    icon: KeyRound,
    title: 'Create Users, Folders & Permissions',
    short: 'Users & folders',
    plain: 'Everyone gets the right access, nothing more.',
    detail:
      'We create a login for every staff member and organise company folders such as Accounts, Sales, HR and Shared. Managers can see everything; staff only see what they need.',
    bullets: ['One account per employee', 'Department folders', 'Read / edit / no-access rules']
  },
  {
    icon: FolderSync,
    title: 'Network Mapping on Every Computer',
    short: 'Mapping',
    plain: 'The server appears as a normal drive (like Z:) on each PC.',
    detail:
      '"Mapping" simply means connecting each office computer to the server folders. After mapping, your staff open the Z: drive in File Explorer just like a USB drive, except it is the shared company storage. We also connect printers and scanners.',
    bullets: ['Map shared drives on all PCs', 'Connect printers & scanners', 'Auto-connect every time the PC starts']
  },
  {
    icon: Network,
    title: 'Secure Remote Access Setup',
    short: 'Remote access',
    plain: 'This is how you reach the office from anywhere.',
    detail:
      'We configure your router and firewall, set up a secure VPN (an encrypted tunnel into your office) and, where needed, a static IP or domain name. Remote staff log in with their own credentials and see the same files as in the office.',
    bullets: ['Encrypted VPN tunnel', 'Firewall & strong password rules', 'Works on laptop and phone']
  },
  {
    icon: DatabaseBackup,
    title: 'Backup & Monitoring',
    short: 'Backup',
    plain: 'Your data is protected, even if something goes wrong.',
    detail:
      'We schedule automatic daily backups to a second drive and, optionally, to an off-site location. We also set up health alerts so we know about a failing disk or a full storage drive before it becomes a problem.',
    bullets: ['Daily automatic backup', 'Optional off-site copy', 'Disk & temperature alerts']
  },
  {
    icon: GraduationCap,
    title: 'Staff Training & Handover',
    short: 'Training',
    plain: 'We teach your team how to use it. It’s easy.',
    detail:
      'We show your team how to open files, connect remotely and where to ask for help. You also get a simple written guide with logins and instructions for your records.',
    bullets: ['Hands-on training session', 'Simple user guide', 'Admin credentials handed over']
  },
  {
    icon: Headphones,
    title: 'Ongoing Support & Maintenance',
    short: 'Support',
    plain: 'We stay with you after go-live.',
    detail:
      'Choose a support plan for remote help, regular health checks, updates and hardware replacement. If something breaks, you call one number: CloudNet.',
    bullets: ['Remote & on-site support', 'Regular updates & checks', 'One contact for everything']
  }
]

const COMPARE = [
  { label: 'Where your data lives', ours: 'In your own office', other: 'On the provider’s servers' },
  { label: 'Monthly fees', ours: 'None for storage', other: 'Per user / per GB, forever' },
  { label: 'Speed inside the office', ours: 'Full local network speed', other: 'Limited by internet speed' },
  { label: 'Control & privacy', ours: 'You decide everything', other: 'Shared with provider rules' },
  { label: 'Remote access', ours: 'Yes, secure VPN', other: 'Yes' }
]

const WHO = [
  { icon: Building2, title: 'Offices & Companies', desc: 'Shared files, accounting data and email archives.' },
  { icon: ShoppingCart, title: 'Shops & Restaurants', desc: 'Keep POS and inventory data safe, view reports from home.' },
  { icon: Server, title: 'Hotels & Clubs', desc: 'Guest records, CCTV and management software in one place.' },
  { icon: HardDrive, title: 'Clinics & Studios', desc: 'Large files and private records that must stay confidential.' }
]

const FAQ = [
  { q: 'What is a private server?', a: 'It is a powerful computer that lives in your office and stores your company’s files and software. Your staff connect to it like a shared drive, and with a secure connection you can reach it from outside too.' },
  { q: 'Do I need IT knowledge to use it?', a: 'No. We do the setup and training. For your staff it feels like opening another folder on their computer.' },
  { q: 'Is it safe to access from the internet?', a: 'Yes. We use an encrypted VPN, a firewall and individual logins. Your server is never left openly exposed to the internet.' },
  { q: 'What happens if the server breaks or power goes out?', a: 'A UPS keeps it running through short power cuts, RAID protects against a single disk failure, and daily backups let us restore your data on a replacement machine.' },
  { q: 'How long does the setup take?', a: 'Most small-office installations are completed in a few days after the hardware arrives. Larger or multi-branch setups are planned during the consultation.' },
  { q: 'Can I add more storage or users later?', a: 'Yes. Servers are built to grow. We can add disks, memory and user accounts when your business expands.' }
]

/* ------------------------------------------------------------------ */
/* Hero visual: glowing server stack                                   */
/* ------------------------------------------------------------------ */
const ServerStack = () => {
  const reduce = useReducedMotion()
  return (
    <div className="relative w-full max-w-md mx-auto">
      <div className="absolute -inset-10 bg-cyan-500/20 blur-3xl rounded-full" />
      <div className="relative space-y-3">
        {[0, 1, 2, 3].map((i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15 * i, duration: 0.6 }}
            style={{ marginLeft: i % 2 ? 24 : 0 }}
            className="flex items-center gap-4 rounded-xl border border-white/10 bg-gradient-to-r from-slate-800/90 to-slate-900/90 px-5 py-4 shadow-2xl backdrop-blur"
          >
            <div className="flex gap-1.5">
              {[0, 1, 2].map((d) => (
                <motion.span
                  key={d}
                  className={`h-2.5 w-2.5 rounded-full ${d === 1 && i % 2 ? 'bg-orange-400' : 'bg-cyan-400'}`}
                  animate={reduce ? undefined : { opacity: [1, 0.2, 1] }}
                  transition={{ duration: 1.2 + d * 0.5 + i * 0.15, repeat: Infinity }}
                />
              ))}
            </div>
            <div className="flex-1 space-y-1.5">
              <div className="h-1.5 rounded bg-slate-600/70 w-3/4" />
              <div className="h-1.5 rounded bg-slate-700/70 w-1/2" />
            </div>
            <div className="font-mono text-[10px] text-cyan-300/80">
              {['FILES', 'APPS', 'BACKUP', 'VPN'][i]}
            </div>
          </motion.div>
        ))}
        <div className="flex items-center justify-center gap-2 pt-3 font-mono text-xs text-cyan-200/80">
          <span className="inline-block h-2 w-2 rounded-full bg-green-400 animate-pulse" /> ALL SYSTEMS ONLINE · YOUR OFFICE
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Connection diagram with travelling packets                          */
/* ------------------------------------------------------------------ */
const Wire = ({ label, vertical }) => {
  const reduce = useReducedMotion()
  return (
    <div className={`relative flex items-center justify-center ${vertical ? 'h-20 w-full' : 'h-10 w-full min-w-[90px]'}`}>
      <div className={`${vertical ? 'h-full w-0 border-l-2' : 'w-full h-0 border-t-2'} border-dashed border-cyan-400/50`} />
      {!reduce && (
        <motion.span
          className="absolute h-2.5 w-2.5 rounded-full bg-orange-400 shadow-[0_0_12px_#fb923c]"
          animate={vertical ? { top: ['0%', '100%'] } : { left: ['0%', '100%'] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
        />
      )}
      <span className={`absolute whitespace-nowrap rounded-full border border-cyan-400/30 bg-slate-900 px-2.5 py-0.5 font-mono text-[10px] text-cyan-200 ${vertical ? 'left-6' : '-top-3'}`}>
        {label}
      </span>
    </div>
  )
}

const ConnectionDiagram = () => (
  <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-slate-900 p-6 md:p-10">
    <div className="absolute inset-0 opacity-[0.07] bg-[linear-gradient(#fff_1px,transparent_1px),linear-gradient(90deg,#fff_1px,transparent_1px)] bg-[size:32px_32px]" />
    <div className="relative grid items-center gap-4 md:grid-cols-[auto_1fr_auto_1fr_auto]">
      {[
        { icon: Laptop, t: 'You, anywhere', s: 'Laptop or phone', tone: 'from-sky-500 to-cyan-500' },
        { icon: Globe2, t: 'Internet + Firewall', s: 'Only approved users pass', tone: 'from-violet-500 to-indigo-500' },
        { icon: Server, t: 'Your Office Server', s: 'Files, apps & backups', tone: 'from-orange-500 to-orange-600' }
      ].map(({ icon: Icon, t, s, tone }, i, arr) => (
        <div key={t} className="contents">
          <div className="text-center">
            <div className={`mx-auto mb-3 flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br ${tone} shadow-lg`}>
              <Icon className="text-white" size={34} />
            </div>
            <div className="font-bold text-white">{t}</div>
            <div className="text-sm text-slate-400">{s}</div>
          </div>
          {i < arr.length - 1 && (
            <>
              <div className="hidden md:block"><Wire label={i === 0 ? 'secure VPN' : 'encrypted'} /></div>
              <div className="md:hidden"><Wire vertical label={i === 0 ? 'secure VPN' : 'encrypted'} /></div>
            </>
          )}
        </div>
      ))}
    </div>
    <div className="relative mt-8 flex flex-wrap justify-center gap-x-8 gap-y-3 border-t border-white/10 pt-6 text-sm text-slate-300">
      <span className="flex items-center gap-2"><Building2 size={16} className="text-cyan-300" /> Office PCs connect directly over the local network</span>
      <span className="flex items-center gap-2"><Smartphone size={16} className="text-cyan-300" /> Phones & tablets connect through the VPN</span>
    </div>
  </div>
)

/* ------------------------------------------------------------------ */
/* Interactive step explorer                                           */
/* ------------------------------------------------------------------ */
const StepExplorer = () => {
  const reduce = useReducedMotion()
  const [active, setActive] = useState(0)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    if (!playing || reduce) return undefined
    const id = setInterval(() => setActive((a) => (a + 1) % STEPS.length), 7000)
    return () => clearInterval(id)
  }, [playing, reduce])

  const step = STEPS[active]
  const Icon = step.icon
  const pick = (i) => { setActive(i); setPlaying(false) }

  return (
    <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
      {/* step list */}
      <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-lg lg:self-start">
        <ol className="flex gap-2 overflow-x-auto pb-2 lg:block lg:space-y-1 lg:overflow-visible lg:pb-0">
          {STEPS.map((s, i) => {
            const SIcon = s.icon
            const on = i === active
            const done = i < active
            return (
              <li key={s.title} className="flex-shrink-0">
                <button
                  onClick={() => pick(i)}
                  aria-current={on ? 'step' : undefined}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-all ${
                    on ? 'bg-slate-900 text-white shadow-md' : 'text-slate-700 hover:bg-orange-50'
                  }`}
                >
                  <span className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg font-mono text-sm font-bold ${
                    on ? 'bg-orange-500 text-white' : done ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'
                  }`}>
                    {done ? <CheckCircle2 size={18} /> : String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="whitespace-nowrap text-sm font-semibold lg:whitespace-normal">{s.short}</span>
                  <SIcon size={16} className={`ml-auto hidden lg:block ${on ? 'text-cyan-300' : 'text-slate-300'}`} />
                </button>
              </li>
            )
          })}
        </ol>
      </div>

      {/* detail panel */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 text-white shadow-xl">
        <img
          src={active % 2 ? serverRacksImg : datacenterImg}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover opacity-20"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-900/95 to-slate-900/70" />
        <div className="relative p-6 md:p-10">
          <div className="mb-6 flex items-center justify-between">
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-cyan-300">
              Step {active + 1} of {STEPS.length}
            </span>
            <button
              onClick={() => setPlaying((p) => !p)}
              className="flex items-center gap-1.5 rounded-full border border-white/20 px-3 py-1 text-xs text-slate-200 hover:bg-white/10"
              aria-label={playing ? 'Pause auto-play' : 'Play auto-play'}
            >
              {playing ? <Pause size={12} /> : <Play size={12} />} {playing ? 'Pause' : 'Auto-play'}
            </button>
          </div>

          <div className="mb-8 h-1 overflow-hidden rounded-full bg-white/10">
            <motion.div
              className="h-full bg-gradient-to-r from-cyan-400 to-orange-400"
              animate={{ width: `${((active + 1) / STEPS.length) * 100}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="min-h-[360px]"
            >
              <div className="mb-5 flex items-start gap-4">
                <div className="flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-orange-600 shadow-lg shadow-orange-500/30">
                  <Icon size={32} />
                </div>
                <h3 className="text-2xl font-bold leading-snug md:text-3xl">{step.title}</h3>
              </div>
              <p className="mb-3 text-lg font-semibold text-cyan-300">{step.plain}</p>
              <p className="mb-6 leading-relaxed text-slate-300">{step.detail}</p>
              <div className="grid gap-3 sm:grid-cols-3">
                {step.bullets.map((b) => (
                  <div key={b} className="rounded-xl border border-white/10 bg-white/5 p-4 text-sm backdrop-blur">
                    <CheckCircle2 size={18} className="mb-2 text-green-400" />
                    {b}
                  </div>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="mt-6 flex justify-between">
            <button
              onClick={() => pick((active - 1 + STEPS.length) % STEPS.length)}
              className="rounded-lg border border-white/20 px-4 py-2 text-sm hover:bg-white/10"
            >
              ← Previous
            </button>
            <button
              onClick={() => pick((active + 1) % STEPS.length)}
              className="rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold hover:bg-orange-600"
            >
              Next step →
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */
const PrivateServer = () => {
  const title = 'Private Server Setup for Your Office | CloudNet Softwares'
  const description =
    'CloudNet sets up your own private server in your office, from buying the hardware and network mapping to secure remote access, backup and training. Own your data and access it from anywhere.'

  return (
    <div className="bg-slate-50">
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={description} />
        <meta
          name="keywords"
          content="private server setup, office server, file server, NAS alternative, VPN remote access, network drive mapping, on-premise server Thailand, CloudNet Softwares"
        />
        <link rel="canonical" href="https://www.cloudnetsoftwares.com/services/private-server" />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:url" content="https://www.cloudnetsoftwares.com/services/private-server" />
        <meta property="og:type" content="website" />
      </Helmet>

      {/* HERO */}
      <section className="relative overflow-hidden bg-slate-950 pb-24 pt-32 text-white">
        <img src={datacenterImg} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover opacity-20 mix-blend-luminosity" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(34,211,238,0.18),transparent_40%),radial-gradient(circle_at_85%_70%,rgba(249,115,22,0.2),transparent_40%)]" />
        <div className="absolute inset-0 opacity-[0.07] bg-[linear-gradient(#fff_1px,transparent_1px),linear-gradient(90deg,#fff_1px,transparent_1px)] bg-[size:48px_48px]" />

        <div className="container relative mx-auto px-4">
          <div className="grid items-center gap-14 lg:grid-cols-[1.2fr_1fr]">
            <div>
              <Eyebrow dark>CloudNet Service · Private Server</Eyebrow>
              <h1 className="mb-6 text-4xl font-bold leading-[1.05] md:text-6xl">
                Your data.
                <br />
                <span className="bg-gradient-to-r from-cyan-300 via-sky-300 to-orange-400 bg-clip-text text-transparent">
                  Your server.
                </span>
                <br />
                Your office.
              </h1>
              <p className="mb-8 max-w-xl text-lg leading-relaxed text-slate-300 md:text-xl">
                We buy, build, install and connect a secure server for your business so you{' '}
                <strong className="text-white">own your data</strong> and can open your files{' '}
                <strong className="text-white">from anywhere in the world</strong>.
              </p>
              <div className="mb-10 flex flex-col gap-4 sm:flex-row">
                <Link to="/contact" className="inline-flex items-center justify-center gap-2 rounded-lg bg-orange-500 px-8 py-3 font-semibold shadow-lg shadow-orange-500/30 transition hover:scale-105 hover:bg-orange-600">
                  Get a Free Consultation <ArrowRight size={18} />
                </Link>
                <a href="#how-it-works" className="rounded-lg border border-cyan-300/40 px-8 py-3 text-center font-semibold text-cyan-100 transition hover:bg-cyan-300/10">
                  See How It Works
                </a>
              </div>
              <div className="flex items-center gap-4">
                <div className="hidden w-24 sm:block"><CloudyMascot /></div>
                <CloudySays className="max-w-xs">
                  Hi, I’m <span className="font-bold text-orange-300">Cloudy</span>! Let me walk you through it, step by step.
                </CloudySays>
              </div>
            </div>
            <div className="hidden lg:block"><ServerStack /></div>
          </div>
        </div>
      </section>

      {/* STATS STRIP */}
      <section className="relative z-10 -mt-10">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-slate-200 shadow-xl md:grid-cols-4">
            {STATS.map((s) => (
              <div key={s.l} className="bg-white p-6 text-center">
                <div className="bg-gradient-to-r from-orange-500 to-orange-600 bg-clip-text font-mono text-4xl font-bold text-transparent">{s.v}</div>
                <div className="mt-1 text-sm text-slate-600">{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* WHAT IS IT */}
      <section className="py-24">
        <div className="container mx-auto px-4">
          <div className="grid items-center gap-14 lg:grid-cols-2">
            <ScrollReveal direction="right">
              <Eyebrow>In plain English</Eyebrow>
              <h2 className="mb-5 text-3xl font-bold text-slate-900 md:text-5xl">
                What is a <span className="text-orange-600">private server?</span>
              </h2>
              <p className="mb-5 text-lg leading-relaxed text-slate-600">
                Think of it as your company’s <strong>own digital warehouse</strong>. Instead of files scattered across
                computers, USB sticks or someone else’s paid cloud, everything lives on{' '}
                <strong>one strong, secure machine in your office</strong>.
              </p>
              <p className="mb-8 text-lg leading-relaxed text-slate-600">
                Everyone on your team connects to it, in the office <em>or</em> from home, and sees the same up-to-date
                files. CloudNet handles every technical step.
              </p>
              <div className="grid gap-4 sm:grid-cols-3">
                {[
                  { n: '01', t: 'One place', d: 'for all company data' },
                  { n: '02', t: 'Your rules', d: 'you control who sees what' },
                  { n: '03', t: 'Anywhere', d: 'office, home or abroad' }
                ].map((x) => (
                  <div key={x.n} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                    <div className="mb-2 font-mono text-sm font-bold text-orange-500">{x.n}</div>
                    <div className="font-bold text-slate-900">{x.t}</div>
                    <div className="text-sm text-slate-600">{x.d}</div>
                  </div>
                ))}
              </div>
            </ScrollReveal>

            <ScrollReveal direction="left">
              <div className="relative">
                <div className="absolute -inset-3 rotate-2 rounded-3xl bg-gradient-to-br from-cyan-400/30 to-orange-400/30" />
                <img
                  src={serverRacksImg}
                  alt="Rows of server racks with network cabling installed in a company server room"
                  className="relative w-full rounded-2xl object-cover shadow-2xl"
                  loading="lazy"
                />
                <div className="absolute -bottom-5 -left-3 flex items-center gap-3 rounded-xl border border-slate-100 bg-white px-5 py-3 shadow-xl md:-left-8">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100"><ShieldCheck className="text-green-600" size={22} /></span>
                  <div>
                    <div className="text-sm font-bold">Installed &amp; tested</div>
                    <div className="text-xs text-slate-500">by CloudNet engineers</div>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* BENTO BENEFITS */}
      <section className="bg-white py-24">
        <div className="container mx-auto px-4">
          <div className="mb-14 max-w-2xl">
            <Eyebrow>Why it matters</Eyebrow>
            <h2 className="text-3xl font-bold text-slate-900 md:text-5xl">
              Control, privacy and <span className="text-orange-600">lower long-term cost</span>
            </h2>
          </div>
          <div className="grid auto-rows-[minmax(170px,auto)] gap-4 md:grid-cols-2 lg:grid-cols-4">
            {BENEFITS.map(({ icon: Icon, title: t, desc, span = '', big }, i) => (
              <ScrollReveal
                key={t}
                delay={(i % 4) * 0.06}
                className={`group relative overflow-hidden rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${span} ${
                  big
                    ? 'bg-gradient-to-br from-slate-900 to-slate-800 text-white'
                    : 'border border-slate-200 bg-slate-50 hover:border-orange-300'
                }`}
              >
                {big && <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-cyan-400/20 blur-2xl" />}
                <div className={`relative mb-4 flex items-center justify-center rounded-xl ${big ? 'h-16 w-16 bg-orange-500' : 'h-12 w-12 bg-orange-100 text-orange-600'}`}>
                  <Icon size={big ? 32 : 24} />
                </div>
                <h3 className={`relative mb-2 font-bold ${big ? 'text-2xl md:text-3xl' : 'text-lg'}`}>{t}</h3>
                <p className={`relative leading-relaxed ${big ? 'text-lg text-slate-300' : 'text-sm text-slate-600'}`}>{desc}</p>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* CONNECTION */}
      <section className="bg-slate-950 py-24 text-white">
        <div className="container mx-auto px-4">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <Eyebrow dark>How it connects</Eyebrow>
            <h2 className="text-3xl font-bold md:text-5xl">
              Reach your files <span className="text-cyan-300">from anywhere</span>
            </h2>
            <p className="mt-4 text-lg text-slate-400">A simple picture of how your laptop or phone talks to the server in your office.</p>
          </div>
          <ScrollReveal><ConnectionDiagram /></ScrollReveal>
        </div>
      </section>

      {/* STEP EXPLORER */}
      <section id="how-it-works" className="scroll-mt-20 py-24">
        <div className="container mx-auto px-4">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <Eyebrow>Step-by-step plan</Eyebrow>
            <h2 className="mb-4 text-3xl font-bold text-slate-900 md:text-5xl">
              From <span className="text-orange-600">zero</span> to your own server
            </h2>
            <p className="text-lg text-slate-600">
              Click any step to see exactly what happens, from the first call to the day your team starts working.
            </p>
          </div>
          <StepExplorer />
        </div>
      </section>

      {/* MAPPING EXPLAINED */}
      <section className="bg-white py-24">
        <div className="container mx-auto px-4">
          <div className="mx-auto grid max-w-5xl items-center gap-10 lg:grid-cols-2">
            <ScrollReveal direction="right">
              <Eyebrow>Jargon buster</Eyebrow>
              <h2 className="mb-4 text-3xl font-bold text-slate-900 md:text-4xl">
                What does <span className="text-orange-600">“network mapping”</span> mean?
              </h2>
              <p className="leading-relaxed text-slate-600">
                It means giving every office computer a shortcut to the server. After we map it, a new drive (for
                example <strong>Z: Company Files</strong>) appears in File Explorer. Staff save and open files there
                just like on their own computer, and everything is stored safely on the server.
              </p>
            </ScrollReveal>
            <ScrollReveal direction="left">
              <div className="overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl">
                <div className="flex items-center gap-2 border-b border-white/10 bg-slate-800 px-4 py-2.5">
                  <span className="h-3 w-3 rounded-full bg-red-400" /><span className="h-3 w-3 rounded-full bg-yellow-400" /><span className="h-3 w-3 rounded-full bg-green-400" />
                  <span className="ml-3 font-mono text-xs text-slate-400">File Explorer › This PC</span>
                </div>
                <div className="space-y-1 p-5 font-mono text-sm text-slate-200">
                  <div className="flex items-center gap-2 py-1"><HardDrive size={16} className="text-slate-400" /> Local Disk (C:)</div>
                  <div className="flex flex-wrap items-center gap-2 rounded-lg bg-orange-500/10 py-1.5 pl-2 text-orange-300"><FolderSync size={16} /> Company Files (Z:) <span className="rounded border border-cyan-400/40 bg-cyan-400/10 px-2 text-[10px] text-cyan-200">on CloudNet Server</span></div>
                  <div className="flex flex-wrap items-center gap-2 rounded-lg bg-orange-500/10 py-1.5 pl-2 text-orange-300"><FolderSync size={16} /> Accounts (Y:) <span className="rounded border border-cyan-400/40 bg-cyan-400/10 px-2 text-[10px] text-cyan-200">managers only</span></div>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* COMPARISON */}
      <section className="py-24">
        <div className="container mx-auto max-w-5xl px-4">
          <div className="mb-12 text-center">
            <Eyebrow>Side by side</Eyebrow>
            <h2 className="text-3xl font-bold text-slate-900 md:text-4xl">
              Private server vs <span className="text-orange-600">monthly cloud storage</span>
            </h2>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            <ScrollReveal className="rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 p-7 text-white shadow-xl ring-2 ring-orange-500/60">
              <div className="mb-5 flex items-center gap-2 font-bold text-orange-300"><Server size={20} /> CloudNet Private Server</div>
              <ul className="space-y-4">
                {COMPARE.map((r) => (
                  <li key={r.label}>
                    <div className="text-xs uppercase tracking-wider text-slate-400">{r.label}</div>
                    <div className="flex items-center gap-2 font-medium"><CheckCircle2 size={16} className="flex-shrink-0 text-green-400" /> {r.ours}</div>
                  </li>
                ))}
              </ul>
            </ScrollReveal>
            <ScrollReveal delay={0.1} className="rounded-2xl border border-slate-200 bg-white p-7 shadow">
              <div className="mb-5 flex items-center gap-2 font-bold text-slate-500"><Globe2 size={20} /> Public Cloud Plan</div>
              <ul className="space-y-4">
                {COMPARE.map((r) => (
                  <li key={r.label}>
                    <div className="text-xs uppercase tracking-wider text-slate-400">{r.label}</div>
                    <div className="flex items-center gap-2 text-slate-600"><XCircle size={16} className="flex-shrink-0 text-slate-300" /> {r.other}</div>
                  </li>
                ))}
              </ul>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* WHO */}
      <section className="bg-white py-24">
        <div className="container mx-auto px-4">
          <div className="mb-12 text-center">
            <Eyebrow>Who it’s for</Eyebrow>
            <h2 className="text-3xl font-bold text-slate-900 md:text-4xl">Perfect for <span className="text-orange-600">your business</span></h2>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {WHO.map(({ icon: Icon, title: t, desc }, i) => (
              <ScrollReveal key={t} delay={i * 0.08} className="rounded-2xl border border-slate-200 bg-slate-50 p-6 transition hover:-translate-y-1 hover:border-cyan-400 hover:shadow-lg">
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-slate-900 text-cyan-300"><Icon size={26} /></div>
                <h3 className="mb-2 text-lg font-bold">{t}</h3>
                <p className="text-sm text-slate-600">{desc}</p>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-24">
        <div className="container mx-auto max-w-3xl px-4">
          <div className="mb-10 text-center">
            <Eyebrow>FAQ</Eyebrow>
            <h2 className="text-3xl font-bold text-slate-900 md:text-4xl">Questions, <span className="text-orange-600">answered</span></h2>
          </div>
          <div className="space-y-3">
            {FAQ.map(({ q, a }) => (
              <details key={q} className="group rounded-xl border border-slate-200 bg-white transition-all open:border-orange-400 open:shadow-md">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 font-semibold">
                  {q}
                  <ArrowDown size={18} className="flex-shrink-0 text-orange-500 transition-transform group-open:rotate-180" />
                </summary>
                <p className="px-5 pb-5 leading-relaxed text-slate-600">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative overflow-hidden bg-slate-950 py-24 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_50%,rgba(34,211,238,0.25),transparent_40%),radial-gradient(circle_at_85%_50%,rgba(249,115,22,0.3),transparent_40%)]" />
        <div className="container relative mx-auto px-4">
          <div className="flex flex-col items-center justify-center gap-10 text-center md:flex-row md:text-left">
            <div className="hidden w-40 flex-shrink-0 sm:block"><CloudyMascot /></div>
            <div className="max-w-2xl">
              <h2 className="mb-4 text-3xl font-bold md:text-5xl">Ready to own your own server?</h2>
              <p className="mb-8 text-lg text-slate-300">
                Tell us about your office and we’ll recommend the right server, give you a clear quote and handle
                everything from delivery to training.
              </p>
              <div className="flex flex-col justify-center gap-4 sm:flex-row md:justify-start">
                <Link to="/contact" className="inline-flex items-center justify-center gap-2 rounded-lg bg-orange-500 px-10 py-4 font-semibold shadow-xl shadow-orange-500/30 transition hover:scale-105 hover:bg-orange-600">
                  Request a Free Quote <ArrowRight size={20} />
                </Link>
                <Link to="/contact" className="inline-flex items-center justify-center gap-2 rounded-lg border border-cyan-300/40 px-10 py-4 font-semibold text-cyan-100 transition hover:bg-cyan-300/10">
                  <Phone size={18} /> Talk to an Engineer
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <ShareSection productName="Private Server Service" />
    </div>
  )
}

export default PrivateServer
