import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, CheckCircle2 } from 'lucide-react'
import ScrollReveal from '../animations/ScrollReveal'
import { SHOWCASE } from '../../data/homeProducts'

const SECONDS = 6

// Four flagship products with real app screens. Rotates by itself and pauses on hover,
// so a visitor who stays sees every product without clicking.
const SoftwareShowcase = () => {
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const product = SHOWCASE[active]
  const next = () => setActive((i) => (i + 1) % SHOWCASE.length)

  return (
    <section id="software" className="relative scroll-mt-20 overflow-hidden bg-gradient-to-b from-slate-50 to-white py-24">
      <div aria-hidden="true" className="absolute -top-24 right-0 hidden md:block h-72 w-72 rounded-full bg-orange-200/40 blur-3xl" />
      <div className="container relative mx-auto px-4">
        <ScrollReveal className="mx-auto mb-14 max-w-3xl text-center">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Our software</span>
          <h2 className="[text-wrap:balance] mt-3 text-3xl font-bold text-gray-900 md:text-5xl">
            See what <span className="text-primary">CloudNet</span> can do for you
          </h2>
          <p className="mt-4 text-lg text-gray-600">Real apps, used by real businesses every day. Tap any product to see it.</p>
        </ScrollReveal>

        <div className="grid items-stretch gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
          {/* Product list */}
          <div className="flex flex-col gap-3">
            {SHOWCASE.map((p, i) => {
              const on = i === active
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setActive(i)}
                  aria-pressed={on}
                  className={`relative overflow-hidden rounded-2xl border p-5 text-left transition-all duration-300 ${on ? 'border-orange-300 bg-white shadow-xl shadow-orange-500/10' : 'border-gray-200 bg-white/60 hover:border-orange-200 hover:bg-white'}`}
                >
                  <div className="flex items-center gap-4">
                    <span className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${p.gradient} text-white shadow-md transition-transform duration-300 ${on ? 'scale-110' : ''}`}>
                      <p.icon size={24} />
                    </span>
                    <span>
                      <span className="flex items-center gap-2 text-lg font-bold text-gray-900">
                        {p.name}
                        {p.badge && <span className="rounded-full bg-orange-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-orange-700">{p.badge}</span>}
                      </span>
                      <span className="block text-sm text-gray-600">{p.tagline}</span>
                    </span>
                  </div>
                  {on && (
                    <span className="absolute bottom-0 left-0 h-1 w-full origin-left bg-gradient-to-r from-orange-500 to-amber-400 motion-reduce:animate-none"
                      style={{ animation: `progress ${SECONDS}s linear forwards`, animationPlayState: paused ? 'paused' : 'running' }}
                      onAnimationEnd={next} />
                  )}
                </button>
              )
            })}
          </div>

          {/* Detail panel */}
          <div className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${product.gradient} p-6 text-white shadow-2xl transition-colors duration-500 sm:p-10`}>
            <div aria-hidden="true" className="absolute -right-20 -top-20 hidden md:block h-72 w-72 rounded-full bg-white/10 blur-2xl" />
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={product.id}
                className="relative grid items-center gap-8 sm:grid-cols-[1fr_auto]"
                initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              >
                <div>
                  <h3 className="text-2xl font-bold sm:text-3xl">{product.name}</h3>
                  <p className="mt-3 text-white/90 leading-relaxed">{product.description}</p>
                  <ul className="mt-6 space-y-2.5">
                    {product.points.map((pt, i) => (
                      <motion.li key={pt} className="flex items-center gap-2.5 font-medium"
                        initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 + i * 0.08 }}>
                        <CheckCircle2 size={20} className="flex-shrink-0 text-white" />
                        {pt}
                      </motion.li>
                    ))}
                  </ul>
                  <Link to={product.to} className="group mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 font-semibold text-slate-900 shadow-lg transition hover:scale-105">
                    Explore {product.name}
                    <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>

                <motion.div className="mx-auto w-44 sm:w-52" animate={{ y: [0, -10, 0] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}>
                  <div className="overflow-hidden rounded-[2rem] border-[6px] border-slate-900 bg-slate-900 shadow-2xl shadow-black/40">
                    <img src={product.screens[0]} alt={`${product.name} app screen`} className="block h-auto w-full" loading="lazy" />
                  </div>
                </motion.div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  )
}

export default SoftwareShowcase
