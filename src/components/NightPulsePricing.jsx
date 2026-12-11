import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { BarChart3, Building2, CheckCircle2, Crown, Download, Gift } from 'lucide-react'
import { NIGHTPULSE_PLANS } from '../data/nightpulsePlans'
import { formatTHB } from '../data/hardware'
import { downloadPlanPdf } from '../utils/specSheetPdf'
import ScrollReveal from './animations/ScrollReveal'
import { EnableMotion, RevealCard, Wiggle } from './animations/Motion'

const PLAN_ICONS = { basic: BarChart3, premium: Crown, enterprise: Building2 }

const NightPulsePricing = ({ onGetStarted }) => (
  <EnableMotion>
  <section id="pricing" className="py-20 bg-gradient-to-br from-orange-50 via-white to-orange-50 scroll-mt-20">
    <div className="container mx-auto px-4">
      <ScrollReveal className="text-center mb-12 max-w-2xl mx-auto">
        <h2 className="text-3xl md:text-5xl font-bold mb-4">
          Subscription <span className="text-primary">Plans</span>
        </h2>
        <p className="text-gray-600 text-lg">Choose the plan that's right for your business. All plans are billed annually.</p>
      </ScrollReveal>

      <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
        {NIGHTPULSE_PLANS.map((plan, index) => {
          const Icon = PLAN_ICONS[plan.id]
          return (
            <RevealCard key={plan.id} index={index} className="flex">
            <article
              className={`group relative flex flex-col w-full bg-white rounded-2xl border-2 p-7 transition-[border-color,box-shadow] duration-300 hover:border-primary hover:shadow-[0_24px_50px_-20px_rgba(234,88,12,0.45)] ${plan.popular ? 'border-primary shadow-2xl' : 'border-gray-200 shadow-lg'}`}
            >
              {/* Breathing glow around the highlighted plan */}
              {plan.popular && (
                <motion.span
                  aria-hidden="true"
                  className="absolute -inset-1 rounded-2xl border-4 border-primary/40 pointer-events-none"
                  animate={{ opacity: [0.2, 1, 0.2] }}
                  transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
                />
              )}
              {plan.popular && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-white text-xs font-bold uppercase tracking-wide px-4 py-1 rounded-full whitespace-nowrap">
                  Most Popular
                </span>
              )}
              <div className="text-center border-b border-gray-200 pb-5 mb-5">
                <span className="w-16 h-16 mx-auto mb-3 rounded-full bg-orange-100 text-primary flex items-center justify-center transition-transform duration-500 group-hover:rotate-[360deg] group-hover:scale-110">
                  <Icon size={30} />
                </span>
                <h3 className="text-2xl font-bold text-gray-900">{plan.title}</h3>
                <p className="text-sm text-gray-500 mb-3">{plan.subtitle}</p>
                <p className="text-4xl font-extrabold text-gray-900">
                  {formatTHB(plan.price)}
                  <span className="text-lg font-semibold text-gray-500"> /month</span>
                </p>
                <p className="text-sm font-semibold text-gray-600">Billed Annually</p>
              </div>

              <ul className="space-y-2.5 mb-6">
                {plan.features.map((feature, idx) => (
                  <motion.li
                    key={feature}
                    className="flex items-start gap-2 text-sm text-gray-700"
                    initial={{ opacity: 0, x: -16 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.35, delay: 0.3 + idx * 0.06 }}
                  >
                    <CheckCircle2 size={16} className="text-primary mt-0.5 flex-shrink-0" />
                    <span>{feature}</span>
                  </motion.li>
                ))}
              </ul>

              {plan.addOns && (
                <div className="bg-gray-50 rounded-lg p-3 mb-6">
                  <p className="text-xs font-bold uppercase text-gray-500 mb-1">Add-ons</p>
                  {plan.addOns.map((addOn) => (
                    <p key={addOn} className="text-sm text-gray-700">{addOn}</p>
                  ))}
                </div>
              )}

              <div className="mt-auto space-y-3">
                <button
                  type="button"
                  onClick={onGetStarted}
                  className="w-full bg-primary hover:bg-primary-600 text-white font-semibold py-3 rounded-lg transition-colors"
                >
                  Get Started
                </button>
                <button
                  type="button"
                  onClick={() => downloadPlanPdf(plan)}
                  className="w-full inline-flex items-center justify-center gap-2 border-2 border-gray-200 hover:border-primary text-gray-800 font-semibold py-2.5 rounded-lg transition-colors"
                >
                  <Download size={16} />
                  Download PDF
                </button>
              </div>
            </article>
            </RevealCard>
          )
        })}
      </div>

      <ScrollReveal className="mt-10 max-w-6xl mx-auto rounded-2xl bg-slate-900 px-6 py-6 flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
        <div className="flex flex-col md:flex-row items-center gap-4">
          <Wiggle><Gift className="text-primary" size={36} /></Wiggle>
          <div>
            <p className="text-white font-bold text-xl">Get 1 Month of NightPulse Free</p>
            <p className="text-slate-300 text-sm">Included when you buy any POS machine or bundle package from us.</p>
          </div>
        </div>
        <Link to="/products/pos-machine#bundles" className="bg-primary hover:bg-primary-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors whitespace-nowrap">
          View POS Bundles
        </Link>
      </ScrollReveal>
    </div>
  </section>
  </EnableMotion>
)

export default NightPulsePricing
