import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Gift } from 'lucide-react'
import ScrollReveal from './animations/ScrollReveal'
import { EnableMotion, RevealCard, Wiggle } from './animations/Motion'
import { MACHINES, PRINTERS, BUNDLES, FREE_MONTH_OFFER, formatTHB, priceLabel } from '../data/hardware'

const HardwarePricing = () => (
  <EnableMotion>
  <section id="hardware-pricing" className="py-20 bg-orange-50">
    <div className="container mx-auto px-4">
      <ScrollReveal className="text-center mb-12">
        <h2 className="section-title">
          Hardware <span className="text-primary">Pricing</span>
        </h2>
        <p className="section-subtitle">POS machines, printers and bundle packages, priced in Thai Baht</p>
        <p className="inline-flex items-center gap-2 rounded-full bg-white border border-primary px-5 py-2 text-sm font-semibold text-gray-800">
          <Wiggle><Gift size={18} className="text-primary" /></Wiggle>
          {FREE_MONTH_OFFER}
        </p>
      </ScrollReveal>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto mb-14">
        {[...Object.values(MACHINES), ...Object.values(PRINTERS)].map((machine, index) => (
          <RevealCard key={machine.id} index={index} columns={4} className="flex">
          <Link
            to={`/products/${PRINTERS[machine.id] ? 'printer' : 'pos-machine'}?model=${machine.id}`}
            className="group flex flex-col w-full bg-white rounded-2xl border-2 border-gray-100 hover:border-primary hover:shadow-xl transition-[border-color,box-shadow] duration-300 p-5"
          >
            <img src={machine.images[0]} alt={machine.name} className="w-full h-44 object-contain mb-4 transition-transform duration-500 group-hover:scale-110" loading="lazy" />
            <h3 className="font-bold text-lg text-gray-900 mb-1">{machine.name}</h3>
            <p className="text-sm text-gray-600 mb-3">{machine.summary}</p>
            <p className="mt-auto text-xl font-extrabold text-primary">{priceLabel(machine)}</p>
            <span className="inline-flex items-center gap-1 text-sm font-semibold text-gray-900 mt-2 group-hover:text-primary">
              Specs and PDF <ArrowRight size={16} className="transition-transform group-hover:translate-x-1.5" />
            </span>
          </Link>
          </RevealCard>
        ))}
      </div>

      <h3 className="text-2xl font-bold text-center mb-6">Bundle Packages</h3>
      <div className="max-w-4xl mx-auto bg-white rounded-2xl border-2 border-gray-100 overflow-hidden">
        {BUNDLES.map((bundle, index) => (
          <motion.div
            key={bundle.id}
            className="border-b border-gray-100 last:border-b-0"
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: index * 0.08 }}
          >
          <Link
            to={`/products/pos-machine#${bundle.id}`}
            className="flex items-center gap-4 px-5 py-4 hover:bg-orange-50 hover:pl-8 transition-all duration-300"
          >
            <span className="w-10 h-10 rounded-full bg-primary text-white font-bold flex items-center justify-center flex-shrink-0">
              {bundle.number}
            </span>
            <span className="flex-1 font-semibold text-gray-900">{bundle.name}</span>
            <span className="font-extrabold text-primary whitespace-nowrap">{formatTHB(bundle.price)}</span>
          </Link>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
  </EnableMotion>
)

export default HardwarePricing
