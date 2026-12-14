import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Check, Star } from 'lucide-react'
import ScrollReveal from '../animations/ScrollReveal'
import AnimatedCounter from '../animations/AnimatedCounter'
import { RevealCard } from '../animations/Motion'
import { NIGHTPULSE_PLANS } from '../../data/nightpulsePlans'
import { formatTHB } from '../../data/hardware'

const PlansTeaser = () => (
  <section className="relative overflow-hidden bg-white py-24">
    <div aria-hidden="true" className="absolute -bottom-32 -left-24 hidden md:block h-80 w-80 rounded-full bg-orange-100 blur-3xl" />
    <div className="container relative mx-auto px-4">
      <ScrollReveal className="mx-auto mb-14 max-w-3xl text-center">
        <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary">NightPulse plans</span>
        <h2 className="[text-wrap:balance] mt-3 text-3xl font-bold text-gray-900 md:text-5xl">
          Simple monthly pricing, <span className="text-primary">from {formatTHB(NIGHTPULSE_PLANS[0].price)}</span>
        </h2>
        <p className="mt-4 text-lg text-gray-600">Per month, billed annually. Your first month is free when you buy a POS machine or bundle.</p>
      </ScrollReveal>

      <div className="mx-auto grid max-w-5xl items-stretch gap-6 md:grid-cols-3">
        {NIGHTPULSE_PLANS.map((plan, i) => (
          <RevealCard key={plan.id} index={i} className={plan.popular ? 'md:-my-4' : ''}>
            <div className={`relative flex h-full flex-col rounded-3xl p-8 ${plan.popular ? 'bg-gradient-to-br from-slate-900 to-slate-800 text-white shadow-2xl shadow-orange-500/20 ring-2 ring-orange-500' : 'border border-gray-200 bg-white shadow-lg'}`}>
              {plan.popular && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <motion.span className="inline-flex items-center gap-1 rounded-full bg-orange-500 px-4 py-1 text-xs font-bold text-white shadow"
                    animate={{ scale: [1, 1.08, 1] }} transition={{ duration: 2, repeat: Infinity }}>
                    <Star size={12} fill="currentColor" /> Most popular
                  </motion.span>
                </span>
              )}
              <h3 className="text-xl font-bold">{plan.title}</h3>
              <p className={`text-sm ${plan.popular ? 'text-slate-300' : 'text-gray-500'}`}>{plan.subtitle}</p>
              <p className="mt-5 flex items-baseline gap-1">
                <span className="text-xl font-bold">฿</span>
                <AnimatedCounter value={String(plan.price)} className="text-5xl font-extrabold" />
                <span className={`text-sm ${plan.popular ? 'text-slate-300' : 'text-gray-500'}`}>/ month</span>
              </p>
              <ul className="mt-6 flex-1 space-y-2.5 text-sm">
                {plan.features.slice(0, 5).map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <Check size={18} className="mt-0.5 flex-shrink-0 text-orange-500" />
                    <span className={plan.popular ? 'text-slate-200' : 'text-gray-700'}>{f}</span>
                  </li>
                ))}
              </ul>
              <Link to="/products/nightpulse#pricing" className={`mt-8 inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 font-semibold transition hover:scale-105 ${plan.popular ? 'bg-orange-500 text-white hover:bg-orange-600' : 'bg-slate-900 text-white hover:bg-slate-800'}`}>
                View plan <ArrowRight size={18} />
              </Link>
            </div>
          </RevealCard>
        ))}
      </div>
    </div>
  </section>
)

export default PlansTeaser
