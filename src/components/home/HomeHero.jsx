import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { ArrowRight, Gift, Mic, TrendingUp, ChevronDown } from 'lucide-react'
import CloudNetworkBackground from '../cloudnet/CloudNetworkBackground'
import { PRODUCTS } from '../../data/homeProducts'
import useIsMobile from '../../lib/useIsMobile'
import { CosmicBackdrop } from './Cosmos'
import npScreen from '../../assets/img/nightpulse-app/screen-3.webp'
import clarioScreen from '../../assets/img/clario/screen-4.webp'
import navigoScreen from '../../assets/img/navigo-app/screen-dashboard.webp'

const WORDS = ['restaurant', 'nightclub', 'retail shop', 'travel agency', 'business']

const Phone = ({ src, alt, className = '', style }) => (
  <motion.div style={style} className={`absolute rounded-[2rem] border-[6px] border-slate-700 bg-slate-800 shadow-2xl shadow-black/50 overflow-hidden ${className}`}>
    <div className="relative bg-black">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-16 h-3.5 bg-slate-700 rounded-b-xl z-10" />
      <img src={src} alt={alt} className="w-full h-auto block" />
    </div>
  </motion.div>
)

const Chip = ({ className = '', delay = 0, children }) => (
  <motion.div
    className={`absolute z-20 flex items-center gap-2 rounded-xl border border-white/15 bg-slate-900/90 md:bg-slate-900/80 md:backdrop-blur px-3 py-2 text-xs font-semibold text-white shadow-xl ${className}`}
    initial={{ opacity: 0, scale: 0.8 }}
    animate={{ opacity: 1, scale: 1, y: [0, -8, 0] }}
    transition={{ opacity: { delay: 1 + delay, duration: 0.5 }, scale: { delay: 1 + delay, duration: 0.5 }, y: { delay, duration: 4, repeat: Infinity, ease: 'easeInOut' } }}
  >
    {children}
  </motion.div>
)

const RotatingWord = () => {
  const [index, setIndex] = useState(0)
  useEffect(() => {
    const timer = setInterval(() => setIndex((i) => (i + 1) % WORDS.length), 2400)
    return () => clearInterval(timer)
  }, [])
  return (
    <span className="relative inline-block align-bottom h-[1.15em] overflow-hidden">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={WORDS[index]}
          className="inline-block bg-gradient-to-r from-orange-400 via-amber-300 to-orange-500 bg-clip-text text-transparent"
          initial={{ y: '100%', opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: '-100%', opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          {WORDS[index]}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

const MARQUEE = PRODUCTS.filter((p) => p.id !== 'pos-hardware').concat(PRODUCTS.filter((p) => p.id === 'pos-hardware'))

const HomeHero = () => {
  const isMobile = useIsMobile()
  // The phones follow the pointer a little, so the hero feels alive.
  const px = useMotionValue(0)
  const py = useMotionValue(0)
  const sx = useSpring(px, { stiffness: 60, damping: 18 })
  const sy = useSpring(py, { stiffness: 60, damping: 18 })
  const frontX = useTransform(sx, (v) => v * 18)
  const frontY = useTransform(sy, (v) => v * 14)
  const backX = useTransform(sx, (v) => v * -26)
  const backY = useTransform(sy, (v) => v * -18)

  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    px.set((e.clientX - r.left) / r.width - 0.5)
    py.set((e.clientY - r.top) / r.height - 0.5)
  }

  return (
    <section onMouseMove={onMove} className="relative min-h-[100svh] overflow-hidden bg-slate-950 pt-28 pb-24 flex flex-col justify-center">
      {/* Moving colour glows, a faint grid and the connected-network background (desktop only: big blurs are slow on phones) */}
      <motion.div aria-hidden="true" className="absolute -top-40 -left-32 hidden md:block h-[34rem] w-[34rem] rounded-full bg-orange-500/25 blur-[120px]"
        animate={{ x: [0, 60, 0], y: [0, 40, 0] }} transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }} />
      <motion.div aria-hidden="true" className="absolute top-1/3 -right-40 hidden md:block h-[36rem] w-[36rem] rounded-full bg-indigo-600/30 blur-[130px]"
        animate={{ x: [0, -70, 0], y: [0, 50, 0] }} transition={{ duration: 17, repeat: Infinity, ease: 'easeInOut' }} />
      <motion.div aria-hidden="true" className="absolute bottom-0 left-1/3 hidden md:block h-80 w-80 rounded-full bg-fuchsia-600/20 blur-[110px]"
        animate={{ x: [0, 50, 0], y: [0, -40, 0] }} transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }} />
      <div aria-hidden="true" className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)', backgroundSize: '56px 56px' }} />
      {isMobile ? (
        <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(circle_at_20%_10%,rgba(249,115,22,0.22),transparent_45%),radial-gradient(circle_at_85%_55%,rgba(99,102,241,0.25),transparent_50%)]" />
      ) : (
        <CloudNetworkBackground density="low" />
      )}
      <CosmicBackdrop planets="hero" />
      {/* Slow rotating aurora behind the phones */}
      <motion.div aria-hidden="true" className="absolute right-[-10%] top-1/2 hidden md:block h-[46rem] w-[46rem] -translate-y-1/2 rounded-full opacity-40 blur-3xl"
        style={{ background: 'conic-gradient(from 0deg, rgba(249,115,22,0.55), rgba(99,102,241,0.5), rgba(217,70,239,0.45), rgba(14,165,233,0.4), rgba(249,115,22,0.55))' }}
        animate={{ rotate: 360 }} transition={{ duration: 40, repeat: Infinity, ease: 'linear' }} />
      {/* Perspective grid floor */}
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 hidden md:block h-[45%] overflow-hidden [perspective:420px]">
        <div className="absolute inset-x-[-50%] bottom-0 h-[200%] origin-bottom opacity-30 [transform:rotateX(62deg)]"
          style={{ backgroundImage: 'linear-gradient(rgba(249,115,22,0.55) 1px, transparent 1px), linear-gradient(90deg, rgba(129,140,248,0.5) 1px, transparent 1px)', backgroundSize: '64px 64px', maskImage: 'linear-gradient(to top, black, transparent 70%)', WebkitMaskImage: 'linear-gradient(to top, black, transparent 70%)' }} />
      </div>
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-slate-950/40 via-transparent to-slate-950" />

      <div className="container mx-auto px-4 relative">
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-6 items-center">
          {/* Words */}
          <div>
            <motion.span
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs md:text-sm font-semibold text-white md:backdrop-blur"
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
            >
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
              </span>
              Cloud software built in Pattaya, Thailand
            </motion.span>

            <motion.h1
              className="mt-6 text-4xl sm:text-5xl xl:text-6xl font-extrabold leading-[1.1] text-white"
              initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }}
            >
              Smart software to run your <RotatingWord />
            </motion.h1>

            <motion.p
              className="mt-6 max-w-xl text-lg md:text-xl text-slate-300 leading-relaxed"
              initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.25 }}
            >
              POS, ERP, AI assistant, CCTV counting and POS hardware from one company, all connected, all in Thai Baht.
            </motion.p>

            <motion.div className="mt-8 flex flex-wrap gap-4" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.4 }}>
              <a href="#software" className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 px-7 py-3.5 font-semibold text-white shadow-lg shadow-orange-500/30 transition hover:scale-105 hover:shadow-orange-500/50">
                Explore Our Software
                <ArrowRight size={20} className="transition-transform group-hover:translate-x-1" />
              </a>
              <Link to="/products/pos-machine" className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/5 px-7 py-3.5 font-semibold text-white backdrop-blur transition hover:bg-white/15">
                See POS Prices
              </Link>
            </motion.div>

            <motion.div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-300" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}>
              {['Cloud based, work from any device', '24/7 support', '1 month free with every POS machine'].map((t) => (
                <span key={t} className="inline-flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-orange-400" />{t}</span>
              ))}
            </motion.div>
          </div>

          {/* App screens */}
          <div className="relative mx-auto h-[420px] w-full max-w-[520px] sm:h-[520px] lg:h-[580px]">
            <div aria-hidden="true" className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
              <motion.div className="h-72 w-72 sm:h-96 sm:w-96 rounded-full bg-gradient-to-tr from-orange-500/40 to-fuchsia-500/30 blur-2xl md:blur-3xl"
                animate={isMobile ? undefined : { scale: [1, 1.15, 1] }} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }} />
            </div>

            {/* Orbit rings with travelling dots */}
            {[{ size: '118%', dur: 28, dir: 1, color: 'bg-orange-400' }, { size: '150%', dur: 44, dir: -1, color: 'bg-indigo-400' }].map((o, i) => (
              <motion.div key={i} aria-hidden="true" className="absolute left-1/2 top-1/2 aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-white/15"
                style={{ width: o.size }} animate={isMobile ? undefined : { rotate: 360 * o.dir }} transition={{ duration: o.dur, repeat: Infinity, ease: 'linear' }}>
                <span className={`absolute -top-1.5 left-1/2 h-3 w-3 rounded-full ${o.color} shadow-[0_0_16px_currentColor]`} />
                <span className="absolute -bottom-1 left-[22%] h-2 w-2 rounded-full bg-white/70" />
              </motion.div>
            ))}

            <Phone src={clarioScreen} alt="Clario AI voice assistant" style={{ x: backX, y: backY }}
              className="-left-[3%] top-16 w-[33%] -rotate-6 opacity-95" />
            <Phone src={navigoScreen} alt="Navigo travel dashboard" style={{ x: backX, y: backY }}
              className="-right-[3%] top-24 w-[33%] rotate-6 opacity-95" />
            <div className="absolute left-1/2 top-0 z-10 w-[40%] -translate-x-1/2">
             <motion.div style={{ x: frontX, y: frontY }}>
              <motion.div animate={{ y: [0, -12, 0] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}>
                <div className="relative rounded-[2.2rem] border-[7px] border-slate-600 bg-slate-800 shadow-2xl shadow-orange-500/20 overflow-hidden">
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-20 h-4 bg-slate-600 rounded-b-xl z-10" />
                  <img src={npScreen} alt="NightPulse POS screen" className="w-full h-auto block" />
                </div>
              </motion.div>
             </motion.div>
            </div>

            <Chip className="left-[-2%] bottom-[22%]" delay={0.2}>
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-orange-500"><Mic size={15} /></span>
              Ask Clario AI
            </Chip>
            <Chip className="right-[-2%] top-[10%]" delay={0.8}>
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500"><TrendingUp size={15} /></span>
              Live sales report
            </Chip>
            <Chip className="right-[2%] bottom-[10%]" delay={1.4}>
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-fuchsia-500"><Gift size={15} /></span>
              1 month free
            </Chip>
          </div>
        </div>
      </div>

      {/* Scrolling product ticker */}
      <div className="absolute bottom-0 left-0 right-0 border-t border-white/10 bg-slate-950/90 md:bg-slate-950/70 md:backdrop-blur py-4 overflow-hidden">
        <motion.div className="flex w-max gap-10 pr-10" animate={{ x: ['0%', '-50%'] }} transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}>
          {[...MARQUEE, ...MARQUEE].map((p, i) => (
            <Link key={`${p.id}-${i}`} to={p.to} className="flex flex-shrink-0 items-center gap-2 text-sm font-semibold text-slate-300 transition hover:text-orange-400">
              <p.icon size={18} className="text-orange-400" />
              {p.name}
            </Link>
          ))}
        </motion.div>
      </div>

      <a href="#software" aria-label="Scroll to software" className="absolute bottom-16 left-1/2 hidden -translate-x-1/2 text-white/60 md:block">
        <motion.span className="block" animate={{ y: [0, 8, 0] }} transition={{ duration: 1.6, repeat: Infinity }}>
          <ChevronDown size={28} />
        </motion.span>
      </a>
    </section>
  )
}

export default HomeHero
