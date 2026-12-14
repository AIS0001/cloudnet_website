import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, CheckCircle2 } from 'lucide-react'
import ScrollReveal from '../animations/ScrollReveal'
import { INDUSTRIES, PRODUCTS } from '../../data/homeProducts'
import { CosmicBackdrop } from './Cosmos'

// "What kind of business do you run?" Picking one shows only the software that suits it.
const SolutionFinder = () => {
  const [industry, setIndustry] = useState('all')
  const shown = PRODUCTS.filter((p) => industry === 'all' || p.for.includes(industry))

  return (
    <section className="relative overflow-hidden bg-slate-950 py-24">
      <CosmicBackdrop planets="finder" />
      <div aria-hidden="true" className="absolute left-1/2 top-0 hidden md:block h-80 w-[40rem] -translate-x-1/2 rounded-full bg-orange-500/15 blur-[120px]" />
      <div className="container relative mx-auto px-4">
        <ScrollReveal className="mx-auto mb-10 max-w-3xl text-center">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Find your solution</span>
          <h2 className="[text-wrap:balance] mt-3 text-3xl font-bold text-white md:text-5xl">
            What kind of business <span className="text-primary">do you run?</span>
          </h2>
          <p className="mt-4 text-lg text-slate-400">Pick yours and we will show the software that fits.</p>
        </ScrollReveal>

        <div className="mb-12 flex flex-wrap justify-center gap-2.5" role="tablist" aria-label="Business type">
          {INDUSTRIES.map((i) => {
            const on = industry === i.id
            return (
              <button
                key={i.id}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => setIndustry(i.id)}
                className={`relative rounded-full border px-5 py-2.5 text-sm font-semibold transition-colors ${on ? 'border-transparent text-white' : 'border-white/15 bg-white/5 text-slate-300 hover:bg-white/10'}`}
              >
                {on && <motion.span layoutId="industry-pill" className="absolute inset-0 rounded-full bg-gradient-to-r from-orange-500 to-orange-600 shadow-lg shadow-orange-500/30" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
                <span className="relative">{i.label}</span>
              </button>
            )
          })}
        </div>

        <motion.div layout className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {shown.map((p) => (
              <motion.div
                key={p.id}
                layout
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                whileHover={{ y: -8 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="group"
              >
                <Link to={p.to} className="relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-slate-900/90 md:bg-slate-900/80 md:backdrop-blur transition-colors duration-300 hover:border-orange-400/50">
                  <div className={`relative flex h-28 items-center justify-between overflow-hidden bg-gradient-to-br ${p.gradient} px-6`}>
                    <div aria-hidden="true" className="absolute -right-6 -top-10 hidden md:block h-32 w-32 rounded-full bg-white/15 blur-xl transition-transform duration-500 group-hover:scale-150" />
                    <p.icon size={44} className="relative text-white drop-shadow transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-6" />
                    {p.badge && <span className="relative rounded-full bg-white/90 px-3 py-1 text-xs font-bold uppercase tracking-wide text-slate-900">{p.badge}</span>}
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="text-xl font-bold text-white">{p.name}</h3>
                    <p className="mt-1 text-sm font-medium text-orange-300">{p.tagline}</p>
                    <ul className="mt-4 space-y-2 text-sm text-slate-300">
                      {p.points.slice(0, 3).map((pt) => (
                        <li key={pt} className="flex items-center gap-2"><CheckCircle2 size={16} className="flex-shrink-0 text-orange-400" />{pt}</li>
                      ))}
                    </ul>
                    <span className="mt-6 inline-flex items-center gap-2 pt-1 text-sm font-semibold text-white">
                      Learn more
                      <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-2" />
                    </span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  )
}

export default SolutionFinder
