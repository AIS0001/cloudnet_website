// Scroll-driven space graphics for the home page: a rocket that rides down the page,
// star fields and planets that drift at different speeds, shooting stars and an astronaut.
// Everything here is decoration (aria-hidden, no pointer events) and is switched off for
// visitors who ask their system for reduced motion.
import { useMemo, useRef } from 'react'
import { motion, useReducedMotion, useScroll, useSpring, useTransform, useVelocity } from 'framer-motion'
import useIsMobile from '../../lib/useIsMobile'

// Small seeded random generator, so the stars stay in the same place on every render.
const random = (seed) => () => {
  seed = (seed * 16807) % 2147483647
  return (seed - 1) / 2147483646
}

const starShadows = (count, seed, width = 2400, height = 1700) => {
  const rand = random(seed)
  return Array.from({ length: count }, () => {
    const warm = rand() > 0.88
    const color = warm ? `rgba(253,186,116,${0.5 + rand() * 0.5})` : `rgba(255,255,255,${0.35 + rand() * 0.65})`
    return `${Math.round(rand() * width)}px ${Math.round(rand() * height)}px 0 ${color}`
  }).join(',')
}

/** The rocket: flies down the left edge as you scroll, nose down going down, nose up going back. */
export const ScrollRocket = () => {
  const isMobile = useIsMobile()
  if (isMobile) return null
  return <RocketFlight />
}

const RocketFlight = () => {
  const reduce = useReducedMotion()
  const { scrollY, scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 80, damping: 22, mass: 0.6 })
  const speed = useSpring(useVelocity(scrollY), { stiffness: 300, damping: 45 })

  const y = useTransform(progress, [0, 1], ['14vh', '80vh'])
  const sway = useTransform(progress, (v) => Math.sin(v * Math.PI * 10) * 6)
  const tilt = useTransform(speed, [-1800, 0, 1800], [12, 165, 188])
  const flame = useTransform(speed, (v) => 0.45 + Math.min(Math.abs(v) / 1500, 1) * 1.1)
  const fill = useTransform(progress, [0, 1], [0, 1])

  if (reduce) return null

  return (
    <div aria-hidden="true" className="pointer-events-none fixed left-1.5 top-0 z-40 hidden h-screen w-14 md:block lg:left-4">
      {/* The path it flies along, filling up as the page is read */}
      <div className="absolute left-1/2 top-[14vh] h-[66vh] w-px -translate-x-1/2 rounded bg-orange-500/20">
        <motion.div className="h-full w-full origin-top bg-gradient-to-b from-orange-400 to-orange-600" style={{ scaleY: fill }} />
      </div>
      <motion.div className="absolute left-1/2 top-0 -ml-6 w-12" style={{ y }} initial={{ opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 1.2, duration: 0.6 }}>
        <motion.div style={{ x: sway, rotate: tilt }} className="drop-shadow-[0_0_14px_rgba(249,115,22,0.55)]">
          <svg viewBox="0 0 64 120" className="block h-auto w-full overflow-visible">
            <defs>
              <linearGradient id="rocket-body" x1="0" x2="1">
                <stop offset="0" stopColor="#cbd5e1" />
                <stop offset="0.5" stopColor="#ffffff" />
                <stop offset="1" stopColor="#94a3b8" />
              </linearGradient>
              <linearGradient id="rocket-flame" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#fde68a" />
                <stop offset="0.5" stopColor="#fb923c" />
                <stop offset="1" stopColor="#ef4444" stopOpacity="0" />
              </linearGradient>
            </defs>
            <motion.path d="M24 88 Q32 132 40 88 Z" fill="url(#rocket-flame)" style={{ scaleY: flame, transformBox: 'fill-box', transformOrigin: 'top' }}
              animate={{ opacity: [0.8, 1, 0.8] }} transition={{ duration: 0.25, repeat: Infinity }} />
            <path d="M20 62 L5 92 L20 86 Z" fill="#f97316" />
            <path d="M44 62 L59 92 L44 86 Z" fill="#f97316" />
            <path d="M32 4 C47 22 49 54 45 88 H19 C15 54 17 22 32 4 Z" fill="url(#rocket-body)" />
            <path d="M32 4 C38 11 41 17 42 24 H22 C23 17 26 11 32 4 Z" fill="#f97316" />
            <circle cx="32" cy="44" r="8" fill="#0ea5e9" stroke="#1e293b" strokeWidth="2.5" />
            <circle cx="29.5" cy="41.5" r="2.2" fill="#fff" opacity="0.7" />
            <rect x="26" y="88" width="12" height="5" rx="1.5" fill="#475569" />
          </svg>
        </motion.div>
      </motion.div>
    </div>
  )
}

const Planet = ({ className = '', size = 160, colors = 'from-orange-400 via-orange-600 to-rose-700', ring = false, speed = 0.5, progress }) => {
  const y = useTransform(progress, [0, 1], [-90 * speed, 90 * speed])
  const spin = useTransform(progress, [0, 1], [-20, 20])
  return (
    <motion.div className={`absolute ${className}`} style={{ y, rotate: spin, width: size, height: size }}>
      <motion.div className="relative h-full w-full" animate={{ y: [0, -10, 0] }} transition={{ duration: 7 + speed * 4, repeat: Infinity, ease: 'easeInOut' }}>
        {ring && <span className="absolute left-1/2 top-1/2 h-[34%] w-[170%] -translate-x-1/2 -translate-y-1/2 -rotate-[18deg] rounded-[50%] border-[3px] border-amber-200/40" style={{ boxShadow: '0 0 18px rgba(253,230,138,0.25)' }} />}
        <span className={`absolute inset-0 rounded-full bg-gradient-to-br ${colors} shadow-[inset_-18px_-14px_36px_rgba(0,0,0,0.55),0_0_60px_rgba(249,115,22,0.25)]`} />
        <span className="absolute left-[18%] top-[16%] h-[18%] w-[26%] rounded-full bg-white/25 blur-md" />
        {ring && <span className="absolute left-1/2 top-1/2 h-[34%] w-[170%] -translate-x-1/2 -translate-y-1/2 -rotate-[18deg] rounded-[50%] border-[3px] border-amber-100/50 [clip-path:inset(50%_0_0_0)]" />}
      </motion.div>
    </motion.div>
  )
}

/** Shooting stars that streak across now and then. */
export const ShootingStars = ({ className = '' }) => {
  const reduce = useReducedMotion()
  const isMobile = useIsMobile()
  if (reduce || isMobile) return null
  const streaks = [
    { top: '12%', left: '8%', delay: 1.5, gap: 7 },
    { top: '30%', left: '52%', delay: 4, gap: 9 },
    { top: '6%', left: '70%', delay: 6.5, gap: 8 }
  ]
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      {streaks.map((s, i) => (
        <motion.span key={i} className="absolute h-px w-28 bg-gradient-to-r from-transparent via-white/80 to-white" style={{ top: s.top, left: s.left, rotate: 25 }}
          initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 0], x: [0, 320], y: [0, 150] }}
          transition={{ duration: 1.1, delay: s.delay, repeat: Infinity, repeatDelay: s.gap, ease: 'easeOut' }} />
      ))}
    </div>
  )
}

/** Star layers and planets that drift at different speeds while their section scrolls past. */
export const CosmicBackdrop = ({ planets = 'finder' }) => {
  const isMobile = useIsMobile()
  if (isMobile) return <StaticStars />
  return <ParallaxBackdrop planets={planets} />
}

/** Phones get one still star layer: no parallax, twinkle or planets, so scrolling stays smooth. */
const StaticStars = () => {
  const shadow = useMemo(() => starShadows(70, 11, 800, 1200), [])
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <span className="absolute left-0 top-0 block h-px w-px rounded-full opacity-80" style={{ boxShadow: shadow }} />
    </div>
  )
}

const ParallaxBackdrop = ({ planets }) => {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const far = useTransform(scrollYProgress, [0, 1], [-40, 40])
  const mid = useTransform(scrollYProgress, [0, 1], [-110, 110])
  const near = useTransform(scrollYProgress, [0, 1], [-220, 220])
  const layers = useMemo(() => [
    { shadow: starShadows(160, 11), size: 1, y: far, twinkle: 5 },
    { shadow: starShadows(70, 23), size: 2, y: mid, twinkle: 3.5 },
    { shadow: starShadows(22, 37), size: 3, y: near, twinkle: 2.5 }
  ], [far, mid, near])

  return (
    <div ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {layers.map((l, i) => (
        <motion.div key={i} className="absolute -top-[25%] left-0 h-[150%] w-full" style={{ y: reduce ? 0 : l.y }}>
          <motion.span className="absolute left-0 top-0 block rounded-full" style={{ width: l.size, height: l.size, boxShadow: l.shadow }}
            animate={reduce ? undefined : { opacity: [0.55, 1, 0.55] }} transition={{ duration: l.twinkle, repeat: Infinity, ease: 'easeInOut' }} />
        </motion.div>
      ))}
      {planets === 'finder' && (
        <>
          <Planet progress={scrollYProgress} className="-right-10 top-[8%] hidden sm:block" size={190} ring speed={0.8} colors="from-amber-300 via-orange-500 to-rose-700" />
          <Planet progress={scrollYProgress} className="left-[4%] bottom-[6%] hidden md:block" size={74} speed={1.4} colors="from-sky-300 via-blue-600 to-indigo-900" />
        </>
      )}
      {planets === 'hero' && (
        <>
          <Planet progress={scrollYProgress} className="left-[44%] top-[12%] hidden md:block" size={64} speed={1.2} colors="from-sky-300 via-blue-600 to-indigo-900" />
          <Planet progress={scrollYProgress} className="-left-20 bottom-[14%] hidden sm:block" size={170} ring speed={0.7} colors="from-fuchsia-400 via-purple-600 to-indigo-900" />
        </>
      )}
      {planets === 'cta' && (
        <>
          <Planet progress={scrollYProgress} className="-left-16 bottom-[-10%]" size={260} speed={0.6} colors="from-fuchsia-400 via-purple-600 to-indigo-900" />
          <Planet progress={scrollYProgress} className="right-[10%] top-[10%] hidden md:block" size={56} speed={1.5} colors="from-amber-200 via-orange-400 to-orange-700" />
        </>
      )}
      <ShootingStars />
    </div>
  )
}

/** A friendly astronaut that floats and turns as the page scrolls past. */
export const Astronaut = ({ className = '' }) => {
  const isMobile = useIsMobile()
  if (isMobile) return null
  return <FloatingAstronaut className={className} />
}

const FloatingAstronaut = ({ className }) => {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [90, -90])
  const rotate = useTransform(scrollYProgress, [0, 1], [-24, 24])
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [0.7, 1, 0.8])

  return (
    <div ref={ref} aria-hidden="true" className={`pointer-events-none ${className}`}>
      <motion.div style={reduce ? undefined : { y, rotate, scale }}>
        <motion.div animate={reduce ? undefined : { y: [0, -14, 0], rotate: [-3, 3, -3] }} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}>
          <svg viewBox="-30 0 220 220" className="block h-auto w-full overflow-visible drop-shadow-[0_10px_30px_rgba(99,102,241,0.45)]">
            {/* tether */}
            <path d="M44 120 C-10 130 -4 190 -40 214" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="3" strokeDasharray="2 6" strokeLinecap="round" />
            {/* backpack */}
            <rect x="36" y="64" width="88" height="74" rx="16" fill="#94a3b8" />
            <rect x="44" y="72" width="14" height="12" rx="3" fill="#f97316" />
            {/* legs and boots */}
            <rect x="56" y="128" width="22" height="50" rx="11" fill="#f1f5f9" />
            <rect x="84" y="128" width="22" height="50" rx="11" fill="#e2e8f0" />
            <rect x="53" y="170" width="28" height="18" rx="9" fill="#f97316" />
            <rect x="81" y="170" width="28" height="18" rx="9" fill="#ea580c" />
            {/* body */}
            <rect x="48" y="70" width="64" height="72" rx="26" fill="#f8fafc" />
            <rect x="66" y="92" width="28" height="18" rx="4" fill="#334155" />
            <circle cx="74" cy="101" r="2.6" fill="#22c55e" />
            <circle cx="82" cy="101" r="2.6" fill="#f97316" />
            <circle cx="90" cy="101" r="2.6" fill="#38bdf8" />
            {/* arm hanging */}
            <rect x="30" y="82" width="22" height="48" rx="11" fill="#e2e8f0" />
            <circle cx="41" cy="134" r="10" fill="#f97316" />
            {/* arm waving */}
            <motion.g style={{ transformBox: 'fill-box', transformOrigin: '20% 85%' }} animate={reduce ? undefined : { rotate: [0, -22, 6, -22, 0] }} transition={{ duration: 2.6, repeat: Infinity, repeatDelay: 1.2 }}>
              <rect x="106" y="40" width="22" height="52" rx="11" fill="#f8fafc" transform="rotate(-24 117 92)" />
              <circle cx="132" cy="38" r="10" fill="#f97316" />
            </motion.g>
            {/* helmet */}
            <circle cx="80" cy="46" r="38" fill="#f8fafc" stroke="#e2e8f0" strokeWidth="3" />
            <ellipse cx="80" cy="49" rx="28" ry="23" fill="#0f172a" />
            <ellipse cx="69" cy="41" rx="10" ry="5" fill="#38bdf8" opacity="0.55" />
            <circle cx="94" cy="58" r="2.4" fill="#f97316" opacity="0.8" />
          </svg>
        </motion.div>
      </motion.div>
    </div>
  )
}
