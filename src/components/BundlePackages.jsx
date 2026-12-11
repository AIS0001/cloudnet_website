import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle, ChevronDown, Download, Gift, Phone } from 'lucide-react'
import { BUNDLES, BUNDLE_ITEMS, FREE_MONTH_OFFER, formatTHB } from '../data/hardware'
import { downloadBundlePdf } from '../utils/specSheetPdf'
import { orderViaChat } from '../lib/orderChat'
import { NIGHTPULSE_PLANS } from '../data/nightpulsePlans'
import ScrollReveal from './animations/ScrollReveal'
import { EnableMotion, FloatingImage, RevealCard, Wiggle } from './animations/Motion'

// One free month is worth at least the monthly price of the Basic plan.
const FREE_MONTH_VALUE = NIGHTPULSE_PLANS[0].price

const BundleCard = ({ bundle, index }) => {
  const [showSpecs, setShowSpecs] = useState(false)

  // Opens Clario with this package attached; without the chat the link goes to the contact page.
  const handleOrder = (event) => {
    const opened = orderViaChat({
      title: `Package ${bundle.number}: ${bundle.name}`,
      price: formatTHB(bundle.price),
      items: bundle.items.map((key) => `1 x ${BUNDLE_ITEMS[key].name}`),
      image: BUNDLE_ITEMS[bundle.items[0]].image,
      offer: '1 month free NightPulse POS subscription'
    })
    if (opened) event.preventDefault()
  }

  return (
    <article id={bundle.id} className="group scroll-mt-24 flex flex-col bg-white rounded-2xl border-2 border-gray-200 hover:border-orange-400 hover:shadow-[0_24px_50px_-20px_rgba(234,88,12,0.45)] transition-[border-color,box-shadow] duration-300 overflow-hidden">
      <div className="relative flex items-center gap-4 bg-slate-900 px-5 py-4 overflow-hidden">
        {/* Light sweep across the header on hover */}
        <span aria-hidden="true" className="absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-white/10 transition-transform duration-700 group-hover:translate-x-[500%]" />
        <span className="w-11 h-11 rounded-full bg-orange-600 text-white font-extrabold flex items-center justify-center flex-shrink-0">
          {bundle.number}
        </span>
        <h3 className="text-white font-bold leading-snug">{bundle.name}</h3>
      </div>

      {/* Offer banner */}
      <div className="relative flex items-center justify-center gap-2 overflow-hidden bg-gradient-to-r from-orange-600 via-orange-500 to-amber-500 px-3 py-2.5 text-white">
        <motion.span
          aria-hidden="true"
          className="absolute inset-y-0 w-16 -skew-x-12 bg-white/25 blur-sm"
          initial={{ left: '-30%' }}
          animate={{ left: '130%' }}
          transition={{ duration: 1.4, repeat: Infinity, repeatDelay: 2, delay: index * 0.2 }}
        />
        <Wiggle><Gift size={18} /></Wiggle>
        <p className="text-sm font-bold">
          {bundle.items.length > 1 ? 'Bundle Offer' : 'Special Offer'}: Get {formatTHB(FREE_MONTH_VALUE)} value FREE
        </p>
      </div>

      <div className="flex flex-col flex-1 p-5">
        {/* POS terminal shown large, add-ons in a row underneath */}
        <div className="relative">
          <motion.div
            className="absolute top-0 right-0 z-10 flex h-[4.5rem] w-[4.5rem] flex-col items-center justify-center rounded-full border-2 border-dashed border-white bg-red-600 text-white leading-none shadow-lg ring-4 ring-red-600"
            initial={{ scale: 0, rotate: -180 }}
            whileInView={{ scale: 1, rotate: 12 }}
            viewport={{ once: true }}
            transition={{ type: 'spring', stiffness: 200, damping: 14, delay: 0.4 }}
          >
            <span className="text-base font-extrabold">FREE</span>
            <span className="mt-1 text-[10px] font-bold">1 MONTH</span>
            <span className="mt-0.5 text-[9px]">NightPulse</span>
          </motion.div>
        <div className="transition-transform duration-500 group-hover:scale-105">
          <FloatingImage
            src={BUNDLE_ITEMS[bundle.items[0]].image}
            alt={BUNDLE_ITEMS[bundle.items[0]].name}
            className="w-full h-60 object-contain"
            delay={index * 0.3}
          />
        </div>
        </div>
        <div className="flex items-center justify-center gap-2 mt-3 mb-4 h-24">
          {bundle.items.slice(1).map((key, idx) => {
            const item = BUNDLE_ITEMS[key]
            return (
              <motion.div
                key={key}
                className="flex flex-1 min-w-0 max-w-[7rem] items-center gap-2"
                initial={{ opacity: 0, scale: 0.4 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ type: 'spring', stiffness: 260, damping: 16, delay: 0.35 + idx * 0.15 }}
              >
                <span className="text-orange-600 font-bold text-xl">+</span>
                <div className={`flex-1 min-w-0 h-20 rounded-lg border border-gray-200 bg-white flex items-center justify-center overflow-hidden`}>
                  <img src={item.image} alt={item.name} className="w-full h-full object-contain" loading="lazy" />
                </div>
              </motion.div>
            )
          })}
          {bundle.items.length === 1 && <span className="text-sm text-gray-500">Terminal only</span>}
        </div>

        <p className="text-3xl font-extrabold text-orange-600 text-center mb-4">{formatTHB(bundle.price)}</p>

        <ul className="space-y-2 mb-4">
          {bundle.items.map((key) => (
            <li key={key} className="flex items-start gap-2 text-sm text-gray-700">
              <CheckCircle size={16} className="text-orange-600 mt-0.5 flex-shrink-0" />
              <span>1 x {BUNDLE_ITEMS[key].name}</span>
            </li>
          ))}
          <li className="flex items-start gap-2 text-sm font-semibold text-orange-800">
            <Gift size={16} className="text-orange-600 mt-0.5 flex-shrink-0" />
            <span>1 month free NightPulse POS subscription</span>
          </li>
        </ul>

        <div className="mt-auto">
          <button
            type="button"
            onClick={() => setShowSpecs((open) => !open)}
            aria-expanded={showSpecs}
            className="w-full flex items-center justify-between border-t border-gray-200 py-3 text-sm font-semibold text-gray-900 hover:text-orange-600"
          >
            Specification details
            <ChevronDown size={18} className={`transition-transform ${showSpecs ? 'rotate-180' : ''}`} />
          </button>

          <AnimatePresence initial={false}>
          {showSpecs && (
            <motion.div
              className="overflow-hidden"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
            <div className="space-y-4 pb-4">
              {bundle.items.map((key) => (
                <div key={key}>
                  <h4 className="text-sm font-bold text-orange-600 mb-1">{BUNDLE_ITEMS[key].name}</h4>
                  <dl>
                    {Object.entries(BUNDLE_ITEMS[key].specs).map(([label, value]) => (
                      <div key={label} className="flex justify-between gap-3 border-b border-gray-100 py-1 text-xs">
                        <dt className="text-gray-500">{label}</dt>
                        <dd className="text-gray-900 font-medium text-right max-w-[65%]">{value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ))}
            </div>
            </motion.div>
          )}
          </AnimatePresence>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => downloadBundlePdf(bundle)}
              className="inline-flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold py-2.5 rounded-lg transition-colors"
            >
              <Download size={16} />
              PDF
            </button>
            <Link to="/contact" onClick={handleOrder} className="inline-flex items-center justify-center gap-2 bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold py-2.5 rounded-lg transition-colors">
              <Phone size={16} />
              Order
            </Link>
          </div>
        </div>
      </div>
    </article>
  )
}

const BundlePackages = () => (
  <EnableMotion>
  <section id="bundles" className="py-16 bg-gray-50 scroll-mt-20">
    <div className="container mx-auto px-4">
      <ScrollReveal className="text-center mb-10 max-w-3xl mx-auto">
        <h2 className="text-4xl md:text-5xl font-bold mb-4">
          POS <span className="text-orange-600">Bundle Packages</span>
        </h2>
        <p className="text-lg text-gray-600 mb-4">
          Complete hardware sets for your counter and kitchen. Pick a package, check its specifications and download it as a PDF.
        </p>
        <p className="inline-flex items-center gap-2 rounded-full bg-orange-100 px-5 py-2 text-sm font-semibold text-orange-800">
          <Wiggle><Gift size={18} /></Wiggle>
          {FREE_MONTH_OFFER}
        </p>
      </ScrollReveal>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto items-start">
        {BUNDLES.map((bundle, index) => (
          <RevealCard key={bundle.id} index={index}>
            <BundleCard bundle={bundle} index={index} />
          </RevealCard>
        ))}
      </div>
    </div>
  </section>
  </EnableMotion>
)

export default BundlePackages
