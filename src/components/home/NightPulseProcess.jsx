// "How NightPulse works": a tall section with a sticky phone. Scrolling plays the whole day-to-day
// process in four steps: sign in, take the order, make the bill, print the bill.
// The order and table screens are real app screenshots; sign-in, bill and print are drawn in the same style.
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { ArrowRight, Check, ChevronLeft, History, LogIn, Music2, Printer, Receipt, ShoppingBag } from 'lucide-react'
import ScrollReveal from '../animations/ScrollReveal'
import posScreen from '../../assets/img/nightpulse-app/screen-3.webp'
import tableScreen from '../../assets/img/nightpulse-app/screen-4.webp'

const STEPS = [
  { icon: LogIn, title: 'Sign in', text: 'Every cashier and manager signs in with their own account, so each person only sees what they are allowed to.' },
  { icon: ShoppingBag, title: 'Take the order', text: 'Tap the items your guest wants, pick the table, and the cart updates as you go. The kitchen gets it straight away.' },
  { icon: Receipt, title: 'Make the bill', text: 'Check the items, add a discount if you need one, tax is worked out for you, and the change is calculated from the cash received.' },
  { icon: Printer, title: 'Print the bill', text: 'One tap prints the receipt on your thermal printer. The sale is saved in your bill history and reports.' }
]

const CLAMP = { clamp: true }

/** 0 to 1 while the page scrolls through step `i`. */
const useStep = (progress, i) => useTransform(progress, [i / STEPS.length, (i + 1) / STEPS.length], [0, 1], CLAMP)

/** Text that types itself out between two points of a step. */
const useTyped = (p, text, from, to) => {
  const count = useTransform(p, [from, to], [0, text.length], CLAMP)
  return useTransform(count, (v) => text.slice(0, Math.round(v)))
}

/** Fades a screen in and out around its own step. */
const useScreenOpacity = (progress, i) => {
  const n = STEPS.length
  // Scroll-linked input values must stay inside 0 to 1, so the first and last screens clamp at the ends.
  const input = [Math.max(0, i / n - 0.025), i / n + 0.01, (i + 1) / n - 0.01, Math.min(1, (i + 1) / n + 0.025)]
  return useTransform(progress, input, [i === 0 ? 1 : 0, 1, 1, i === n - 1 ? 1 : 0])
}

const Ripple = ({ p, at, left, top }) => {
  const scale = useTransform(p, [at, at + 0.07], [0.3, 2.2], CLAMP)
  const opacity = useTransform(p, [at, at + 0.01, at + 0.07], [0, 0.9, 0], CLAMP)
  return <motion.span className="absolute z-10 h-9 w-9 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-orange-400 bg-orange-400/40" style={{ left, top, scale, opacity }} />
}

const PhoneFrame = ({ children }) => (
  <div className="relative h-[600px] w-[270px] rounded-[2.4rem] border-[7px] border-slate-600 bg-black shadow-2xl shadow-orange-500/20">
    <div className="absolute left-1/2 top-0 z-30 h-4 w-20 -translate-x-1/2 rounded-b-xl bg-slate-600" />
    <div className="relative h-full w-full overflow-hidden rounded-[1.9rem] bg-[#0f1012]">{children}</div>
  </div>
)

/* ---------- Step 1: sign in ---------- */
const LoginScreen = ({ progress }) => {
  const p = useStep(progress, 0)
  const opacity = useScreenOpacity(progress, 0)
  const user = useTyped(p, 'cashier01', 0.08, 0.4)
  const pass = useTyped(p, '••••••••', 0.42, 0.7)
  const userBorder = useTransform(p, [0.05, 0.1, 0.4, 0.45], ['rgba(255,255,255,0.14)', '#f97316', '#f97316', 'rgba(255,255,255,0.14)'])
  const passBorder = useTransform(p, [0.4, 0.45, 0.72, 0.76], ['rgba(255,255,255,0.14)', '#f97316', '#f97316', 'rgba(255,255,255,0.14)'])
  const press = useTransform(p, [0.76, 0.82, 0.9], [1, 0.93, 1], CLAMP)
  const welcome = useTransform(p, [0.86, 0.96], [0, 1], CLAMP)
  const welcomeScale = useTransform(p, [0.86, 0.96], [0.85, 1], CLAMP)
  return (
    <motion.div className="absolute inset-0 bg-gradient-to-b from-[#0b0b10] to-[#1a1226] px-6 pt-20" style={{ opacity }}>
      <div className="flex flex-col items-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-fuchsia-500 via-purple-600 to-orange-500 shadow-lg shadow-purple-500/30"><Music2 size={30} className="text-white" /></span>
        <p className="mt-3 text-xl font-extrabold text-white">NightPulse</p>
        <p className="mt-1 text-[11px] text-slate-400">Sign in to start your shift</p>
      </div>
      <div className="mt-8 space-y-3">
        <div>
          <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-slate-400">Username</p>
          <motion.div className="flex h-10 items-center rounded-lg border bg-white/5 px-3 text-[13px] text-white" style={{ borderColor: userBorder }}>
            <motion.span>{user}</motion.span>
          </motion.div>
        </div>
        <div>
          <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-slate-400">Password</p>
          <motion.div className="flex h-10 items-center rounded-lg border bg-white/5 px-3 text-[15px] tracking-widest text-white" style={{ borderColor: passBorder }}>
            <motion.span>{pass}</motion.span>
          </motion.div>
        </div>
        <motion.div className="flex h-11 items-center justify-center rounded-lg bg-gradient-to-r from-orange-500 to-orange-600 text-sm font-bold text-white shadow-lg shadow-orange-500/30" style={{ scale: press }}>
          Sign in
        </motion.div>
      </div>
      <motion.div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#0f1012]/95 md:bg-[#0f1012]/90 md:backdrop-blur-sm" style={{ opacity: welcome }}>
        <motion.span className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500 shadow-lg shadow-emerald-500/40" style={{ scale: welcomeScale }}><Check size={34} className="text-white" /></motion.span>
        <p className="mt-4 text-lg font-bold text-white">Welcome back</p>
        <p className="text-xs text-slate-400">Cashier · Main counter</p>
      </motion.div>
    </motion.div>
  )
}

/* ---------- Step 2: take the order (real screenshots) ---------- */
const ORDER_TAPS = [
  { at: 0.06, left: '82%', top: '31%', label: 'Cold Cappuccino', price: 120 },
  { at: 0.18, left: '50%', top: '50%', label: 'Espresso', price: 110 },
  { at: 0.3, left: '50%', top: '66%', label: 'Khao Pad', price: 70 }
]

const OrderToast = ({ p, tap }) => {
  const opacity = useTransform(p, [tap.at + 0.01, tap.at + 0.04, tap.at + 0.1, tap.at + 0.13], [0, 1, 1, 0], CLAMP)
  const y = useTransform(p, [tap.at + 0.01, tap.at + 0.05], [14, 0], CLAMP)
  return (
    <motion.div className="absolute left-3 right-3 top-16 z-20 flex items-center justify-between rounded-lg bg-slate-900/95 px-3 py-2 text-[11px] font-semibold text-white shadow-lg" style={{ opacity, y }}>
      <span>+ {tap.label}</span><span className="text-orange-400">฿{tap.price}</span>
    </motion.div>
  )
}

const OrderScreen = ({ progress }) => {
  const p = useStep(progress, 1)
  const opacity = useScreenOpacity(progress, 1)
  const items = useTransform(p, (v) => `${ORDER_TAPS.filter((t) => v > t.at + 0.02).length} items`)
  const total = useTransform(p, (v) => `฿ ${ORDER_TAPS.filter((t) => v > t.at + 0.02).reduce((s, t) => s + t.price, 0).toFixed(2)}`)
  const sheetY = useTransform(p, [0.5, 0.66], ['100%', '0%'], CLAMP)
  const ring = useTransform(p, [0.8, 0.86], [0, 1], CLAMP)
  const picked = useTransform(p, [0.9, 0.96], [0, 1], CLAMP)
  return (
    <motion.div className="absolute inset-0" style={{ opacity }}>
      <img src={posScreen} alt="NightPulse POS: menu items" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute bottom-[1.2%] left-[3.5%] z-10 flex h-[7.6%] w-[28%] flex-col justify-center whitespace-nowrap rounded-md bg-[#26272b] px-2 text-white">
        <motion.span className="text-[8px] text-slate-400">{items}</motion.span>
        <motion.span className="text-[11px] font-bold">{total}</motion.span>
      </div>
      {ORDER_TAPS.map((t) => <Ripple key={t.label} p={p} at={t.at} left={t.left} top={t.top} />)}
      {ORDER_TAPS.map((t) => <OrderToast key={t.label} p={p} tap={t} />)}

      <motion.div className="absolute inset-0 z-20 overflow-hidden" style={{ y: sheetY }}>
        <img src={tableScreen} alt="Select a table" className="h-full w-full object-cover" />
        <motion.span className="absolute rounded-xl border-2 border-orange-500 bg-orange-400/20" style={{ left: '66%', top: '61.5%', width: '30%', height: '11.5%', opacity: ring }} />
        <Ripple p={p} at={0.76} left="81%" top="67%" />
      </motion.div>
      <motion.div className="absolute left-3 right-3 top-16 z-30 rounded-lg bg-emerald-500 px-3 py-2 text-center text-[12px] font-bold text-white shadow-lg" style={{ opacity: picked }}>
        Table VIP 3 selected
      </motion.div>
    </motion.div>
  )
}

/* ---------- Step 3: make the bill ---------- */
const BILL = [
  { name: 'Cold Cappuccino', qty: 1, total: '120.00' },
  { name: 'Espresso', qty: 1, total: '110.00' },
  { name: 'Khao Pad', qty: 1, total: '70.00' }
]

const BillRow = ({ p, row, i }) => {
  const opacity = useTransform(p, [0.04 + i * 0.06, 0.1 + i * 0.06], [0, 1], CLAMP)
  const x = useTransform(p, [0.04 + i * 0.06, 0.1 + i * 0.06], [-14, 0], CLAMP)
  return (
    <motion.div className="grid grid-cols-[1fr_auto_auto] gap-3 py-1.5 text-[11px] text-slate-200" style={{ opacity, x }}>
      <span>{row.name}</span><span className="font-bold text-orange-400">{row.qty}</span><span className="w-14 text-right">฿ {row.total}</span>
    </motion.div>
  )
}

const BillScreen = ({ progress }) => {
  const p = useStep(progress, 2)
  const opacity = useScreenOpacity(progress, 2)
  const received = useTyped(p, '500', 0.45, 0.6)
  const changeOpacity = useTransform(p, [0.6, 0.68], [0, 1], CLAMP)
  const totalGlow = useTransform(p, [0.3, 0.38, 0.46], ['rgba(249,115,22,0)', 'rgba(249,115,22,0.28)', 'rgba(249,115,22,0)'], CLAMP)
  const saveScale = useTransform(p, [0.78, 0.84, 0.9], [1, 0.92, 1], CLAMP)
  const summaryRing = useTransform(p, [0.9, 0.95, 1], [0, 1, 1], CLAMP)
  return (
    <motion.div className="absolute inset-0 bg-[#0f1012] pt-6 text-white" style={{ opacity }}>
      <div className="flex items-center justify-between px-3 pb-2">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5"><ChevronLeft size={16} /></span>
          <div><p className="text-[13px] font-extrabold leading-none">Check Bill</p><p className="mt-1 text-[10px] font-semibold text-orange-400">Table: VIP 3</p></div>
        </div>
        <span className="flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2 py-1.5 text-[9px] text-slate-300"><History size={11} />History</span>
      </div>
      <div className="flex gap-1.5 overflow-hidden border-y border-white/5 px-3 py-2">
        {['Table 1', 'VIP 2', 'VIP 3'].map((t) => (
          <span key={t} className={`rounded-lg border px-2 py-1 text-center text-[9px] font-bold ${t === 'VIP 3' ? 'border-orange-500 bg-orange-500/15 text-orange-300' : 'border-red-500/30 bg-red-500/10 text-red-300'}`}>{t}<br /><span className="text-[7px] font-medium opacity-80">Busy</span></span>
        ))}
      </div>
      <div className="space-y-2 px-3 pt-2.5">
        <div className="rounded-xl border border-white/10 bg-white/[0.04] p-2.5">
          <div className="mb-1 flex justify-between text-[11px] font-bold"><span>Bill Items</span><span className="text-[9px] font-normal text-slate-400">3 Items</span></div>
          <div className="grid grid-cols-[1fr_auto_auto] gap-3 border-b border-white/10 pb-1 text-[8px] uppercase tracking-wide text-slate-500"><span>Item</span><span>Qty</span><span className="w-14 text-right">Total</span></div>
          {BILL.map((row, i) => <BillRow key={row.name} p={p} row={row} i={i} />)}
        </div>
        <motion.div className="rounded-xl border border-white/10 bg-white/[0.04] p-2.5 text-[11px]" style={{ boxShadow: useTransform(totalGlow, (c) => `0 0 0 1px ${c}, 0 0 22px ${c}`) }}>
          <div className="flex justify-between text-slate-400"><span>Subtotal</span><span className="text-white">฿ 300.00</span></div>
          <div className="mt-1 flex justify-between text-slate-400"><span>Tax (7%)</span><span className="text-white">฿ 19.63</span></div>
          <div className="mt-1.5 flex items-center justify-between border-t border-white/10 pt-1.5 text-[13px] font-extrabold text-orange-400"><span>Grand Total</span><span>฿ 300.00</span></div>
        </motion.div>
        <div className="rounded-xl border border-white/10 bg-white/[0.04] p-2.5">
          <p className="mb-1.5 text-[11px] font-bold">Change Calculator</p>
          <div className="flex h-8 items-center rounded-lg border border-white/10 bg-black/40 px-2.5 text-[12px]">
            <span className="text-slate-500">฿&nbsp;</span><motion.span>{received}</motion.span>
          </div>
          <motion.div className="mt-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 py-1.5 text-center" style={{ opacity: changeOpacity }}>
            <p className="text-[8px] text-slate-400">Change</p><p className="text-[15px] font-extrabold text-emerald-400">฿ 200.00</p>
          </motion.div>
        </div>
      </div>
      <div className="absolute inset-x-0 bottom-0 flex gap-2 border-t border-white/10 bg-[#0f1012] px-3 py-2">
        <motion.span className="relative flex flex-1 items-center justify-center gap-1 rounded-lg border border-orange-500/50 bg-orange-500/10 py-2.5 text-[10px] font-bold text-orange-400">
          <Printer size={12} />Bill Summary
          <motion.span className="absolute inset-0 rounded-lg ring-2 ring-orange-400" style={{ opacity: summaryRing }} />
        </motion.span>
        <motion.span className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-emerald-500/50 bg-emerald-500/10 py-2.5 text-[10px] font-bold text-emerald-400" style={{ scale: saveScale }}>
          <Check size={12} />Save Bill
        </motion.span>
      </div>
    </motion.div>
  )
}

/* ---------- Step 4: print the bill ---------- */
const PrintScreen = ({ progress }) => {
  const p = useStep(progress, 3)
  const opacity = useScreenOpacity(progress, 3)
  const bar = useTransform(p, [0.08, 0.85], ['0%', '100%'], CLAMP)
  const label = useTransform(p, (v) => (v < 0.06 ? 'Sending to printer…' : v < 0.88 ? 'Printing receipt…' : 'Printed'))
  const done = useTransform(p, [0.86, 0.94], [0, 1], CLAMP)
  return (
    <motion.div className="absolute inset-0 flex flex-col items-center bg-gradient-to-b from-[#0b0b10] to-[#16121f] px-6 pt-24 text-white" style={{ opacity }}>
      <div className="relative">
        <span className="flex h-20 w-20 items-center justify-center rounded-3xl bg-orange-500/15 text-orange-400"><Printer size={38} /></span>
        <motion.span className="absolute -right-2 -top-2 flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500 shadow-lg" style={{ opacity: done, scale: done }}><Check size={18} /></motion.span>
      </div>
      <motion.p className="mt-5 text-base font-bold">{label}</motion.p>
      <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-white/10"><motion.div className="h-full rounded-full bg-gradient-to-r from-orange-500 to-amber-400" style={{ width: bar }} /></div>
      <div className="mt-8 w-full rounded-xl border border-white/10 bg-white/[0.04] p-3 text-[11px]">
        <div className="flex justify-between"><span className="text-slate-400">Invoice</span><span className="font-bold text-orange-400">#DM281</span></div>
        <div className="mt-1.5 flex justify-between"><span className="text-slate-400">Table</span><span>VIP 3</span></div>
        <div className="mt-1.5 flex justify-between"><span className="text-slate-400">Paid by</span><span>Cash</span></div>
        <div className="mt-2 flex justify-between border-t border-white/10 pt-2 text-sm font-extrabold"><span>Total</span><span className="text-orange-400">฿ 300.00</span></div>
      </div>
      <p className="mt-4 text-center text-[10px] text-slate-500">Saved to bill history</p>
    </motion.div>
  )
}

/* ---------- The printer beside the phone ---------- */
const RECEIPT_ZIGZAG = 'polygon(0 6px, 4% 0, 8% 6px, 12% 0, 16% 6px, 20% 0, 24% 6px, 28% 0, 32% 6px, 36% 0, 40% 6px, 44% 0, 48% 6px, 52% 0, 56% 6px, 60% 0, 64% 6px, 68% 0, 72% 6px, 76% 0, 80% 6px, 84% 0, 88% 6px, 92% 0, 96% 6px, 100% 0, 100% 100%, 0 100%)'

const ReceiptPaper = () => (
  <div className="w-[160px] bg-white px-3 pb-4 pt-5 font-mono text-[9px] leading-snug text-slate-800 shadow-lg" style={{ clipPath: RECEIPT_ZIGZAG }}>
    <p className="text-center text-[11px] font-bold">YOUR VENUE</p>
    <p className="text-center text-slate-500">Invoice #DM281 · VIP 3</p>
    <div className="my-1.5 border-t border-dashed border-slate-400" />
    {BILL.map((r) => <p key={r.name} className="flex justify-between"><span>1 x {r.name}</span><span>{r.total}</span></p>)}
    <div className="my-1.5 border-t border-dashed border-slate-400" />
    <p className="flex justify-between"><span>Subtotal</span><span>300.00</span></p>
    <p className="flex justify-between"><span>Tax 7%</span><span>19.63</span></p>
    <p className="flex justify-between text-[11px] font-bold"><span>TOTAL</span><span>฿300.00</span></p>
    <p className="flex justify-between"><span>Cash</span><span>500.00</span></p>
    <p className="flex justify-between"><span>Change</span><span>200.00</span></p>
    <div className="my-2 h-7 w-full" style={{ backgroundImage: 'repeating-linear-gradient(90deg,#1e293b 0 2px,transparent 2px 4px,#1e293b 4px 5px,transparent 5px 8px)' }} />
    <p className="text-center">Thank you!</p>
  </div>
)

const PrinterScene = ({ progress }) => {
  const p = useStep(progress, 3)
  const appear = useTransform(progress, [0.66, 0.76], [0, 1], CLAMP)
  const lift = useTransform(progress, [0.66, 0.76], [34, 0], CLAMP)
  const paper = useTransform(p, [0.08, 0.85], ['100%', '0%'], CLAMP)
  const shake = useTransform(p, (v) => (v > 0.08 && v < 0.85 ? Math.sin(v * 260) * 0.8 : 0))
  const led = useTransform(p, [0.04, 0.08, 0.86, 0.9], ['#22c55e', '#f97316', '#f97316', '#22c55e'], CLAMP)
  return (
    <motion.div className="absolute bottom-[34px] right-0 w-[220px]" style={{ opacity: appear, y: lift }}>
      <div className="absolute bottom-[92px] left-[30px] h-[300px] w-[160px] overflow-hidden">
        <motion.div className="absolute inset-x-0 top-0" style={{ y: paper }}><ReceiptPaper /></motion.div>
      </div>
      <motion.div className="relative" style={{ x: shake }}>
        <div className="mx-auto h-2 w-[176px] rounded-t-md bg-black shadow-inner" />
        <div className="relative h-[84px] rounded-2xl border border-slate-500 bg-gradient-to-b from-slate-600 to-slate-800 shadow-2xl">
          <motion.span className="absolute right-4 top-4 h-2.5 w-2.5 rounded-full shadow-[0_0_10px_currentColor]" style={{ backgroundColor: led, color: led }} />
          <span className="absolute left-4 top-4 h-2.5 w-8 rounded-full bg-slate-900/70" />
          <span className="absolute bottom-4 left-4 right-4 h-1.5 rounded-full bg-slate-900/60" />
        </div>
      </motion.div>
    </motion.div>
  )
}

/* ---------- The section ---------- */
const NightPulseProcess = () => {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  // A plain function transform keeps every value below on the JavaScript path. The browser's accelerated
  // scroll animations pad the last keyframe wrongly for ranges that stop before 1.
  const progress = useTransform(scrollYProgress, (v) => v)
  const [active, setActive] = useState(0)
  useMotionValueEvent(scrollYProgress, 'change', (v) => setActive(Math.min(STEPS.length - 1, Math.max(0, Math.floor(v * STEPS.length)))))

  const phoneX = useTransform(progress, [0.6, 0.74], [125, 0], CLAMP)
  const rail = useTransform(progress, [0, 1], [0, 1])

  if (reduce) {
    return (
      <section className="bg-slate-950 py-20">
        <div className="container mx-auto grid gap-6 px-4 md:grid-cols-2">
          <h2 className="text-3xl font-bold text-white md:col-span-2 md:text-5xl">How <span className="text-primary">NightPulse</span> works</h2>
          {STEPS.map((s, i) => (
            <div key={s.title} className="rounded-2xl border border-white/10 bg-white/5 p-6 text-white">
              <p className="text-sm font-bold text-orange-400">Step {i + 1}</p>
              <h3 className="mt-1 text-xl font-bold">{s.title}</h3>
              <p className="mt-2 text-slate-300">{s.text}</p>
            </div>
          ))}
        </div>
      </section>
    )
  }

  const current = STEPS[active]
  return (
    <section ref={ref} className="relative h-[480svh] bg-slate-950">
      <div className="sticky top-0 flex h-[100svh] items-center overflow-hidden pt-20">
        <div aria-hidden="true" className="absolute -left-32 top-1/4 hidden md:block h-96 w-96 rounded-full bg-fuchsia-600/20 blur-[120px]" />
        <div aria-hidden="true" className="absolute -right-24 bottom-0 hidden md:block h-96 w-96 rounded-full bg-orange-500/20 blur-[120px]" />

        <div className="container relative mx-auto grid items-center gap-4 px-4 lg:grid-cols-[1fr_auto] lg:gap-16">
          {/* Words */}
          <div className="order-2 lg:order-1">
            <ScrollReveal>
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary">NightPulse POS</span>
              <h2 className="mt-2 text-2xl font-bold text-white [text-wrap:balance] sm:text-3xl lg:text-5xl">
                From sign-in to printed bill, <span className="text-primary">in four steps</span>
              </h2>
            </ScrollReveal>

            {/* Desktop: all four steps with the current one lit */}
            <div className="relative mt-8 hidden lg:block">
              <div className="absolute bottom-3 left-[19px] top-3 w-0.5 rounded bg-white/10"><motion.div className="h-full w-full origin-top rounded bg-gradient-to-b from-orange-400 to-orange-600" style={{ scaleY: rail }} /></div>
              {STEPS.map((s, i) => {
                const on = i === active
                return (
                  <div key={s.title} className={`relative flex gap-5 pb-7 transition-opacity duration-500 last:pb-0 ${on ? 'opacity-100' : 'opacity-40'}`}>
                    <span className={`relative z-10 flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full border-2 transition-all duration-500 ${on ? 'scale-110 border-orange-500 bg-orange-500 text-white shadow-lg shadow-orange-500/40' : i < active ? 'border-orange-500 bg-slate-950 text-orange-400' : 'border-white/20 bg-slate-950 text-slate-400'}`}>
                      {i < active ? <Check size={18} /> : <s.icon size={18} />}
                    </span>
                    <div>
                      <h3 className="text-xl font-bold text-white">{i + 1}. {s.title}</h3>
                      <motion.p className="mt-1 max-w-md overflow-hidden text-slate-300" animate={{ height: on ? 'auto' : 0, opacity: on ? 1 : 0 }} initial={false} transition={{ duration: 0.4 }}>{s.text}</motion.p>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Phones: just the current step */}
            <div className="mt-2 lg:hidden">
              <div className="mb-2 flex gap-1.5">
                {STEPS.map((s, i) => <span key={s.title} className={`h-1.5 flex-1 rounded-full transition-colors duration-500 ${i <= active ? 'bg-orange-500' : 'bg-white/15'}`} />)}
              </div>
              <h3 className="text-lg font-bold text-white">{active + 1}. {current.title}</h3>
              <p className="mt-1 text-sm text-slate-300">{current.text}</p>
            </div>

            <div className="mt-8 hidden flex-wrap gap-4 lg:flex">
              <Link to="/products/nightpulse" className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 px-6 py-3 font-semibold text-white shadow-lg shadow-orange-500/30 transition hover:scale-105">
                Explore NightPulse <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
              </Link>
              <Link to="/products/nightpulse#pricing" className="inline-flex items-center rounded-xl border border-white/25 px-6 py-3 font-semibold text-white transition hover:bg-white/10">See plans</Link>
            </div>
          </div>

          {/* Stage: the phone, and the printer that slides in for the last step */}
          <div className="order-1 mx-auto lg:order-2">
            <div className="relative h-[392px] w-[328px] sm:h-[460px] sm:w-[385px] lg:h-[620px] lg:w-[520px] [@media(max-height:760px)]:lg:h-[540px] [@media(max-height:760px)]:lg:w-[452px]">
              <div className="absolute left-0 top-0 h-[620px] w-[520px] origin-top-left scale-[0.63] sm:scale-[0.74] lg:scale-100 [@media(max-height:760px)]:lg:scale-[0.87]">
                <motion.div className="absolute left-0 top-[10px]" style={{ x: phoneX }}>
                  <PhoneFrame>
                    <LoginScreen progress={progress} />
                    <OrderScreen progress={progress} />
                    <BillScreen progress={progress} />
                    <PrintScreen progress={progress} />
                  </PhoneFrame>
                </motion.div>
                <PrinterScene progress={progress} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default NightPulseProcess
