import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Gift } from 'lucide-react'
import ScrollReveal from '../animations/ScrollReveal'
import { FloatingImage, Wiggle } from '../animations/Motion'
import { MACHINES, PRINTERS, BUNDLES, formatTHB, priceLabel } from '../../data/hardware'

const cheapestBundle = Math.min(...BUNDLES.map((b) => b.price))

const PRICES = [
  { label: MACHINES.x1.name, price: priceLabel(MACHINES.x1), to: '/products/pos-machine?model=x1' },
  { label: MACHINES.a10.name, price: priceLabel(MACHINES.a10), to: '/products/pos-machine?model=a10' },
  { label: PRINTERS['cashier-printer'].name, price: priceLabel(PRINTERS['cashier-printer']), to: '/products/printer?model=cashier-printer' },
  { label: 'POS bundle packages', price: `From ${formatTHB(cheapestBundle)}`, to: '/products/pos-machine#bundles' }
]

const HardwareOffer = () => (
  <section className="relative overflow-hidden bg-gradient-to-br from-orange-600 via-orange-500 to-amber-500 py-24">
    <div aria-hidden="true" className="absolute inset-0 opacity-[0.12]" style={{ backgroundImage: 'radial-gradient(#fff 1.5px, transparent 1.5px)', backgroundSize: '26px 26px' }} />
    <motion.div aria-hidden="true" className="absolute -left-20 top-10 hidden md:block h-72 w-72 rounded-full bg-white/20 blur-3xl" animate={{ x: [0, 40, 0] }} transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }} />

    <div className="container relative mx-auto px-4">
      <div className="grid items-center gap-12 lg:grid-cols-2">
        <div className="text-white">
          <ScrollReveal direction="left">
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-sm font-bold text-orange-700 shadow-lg">
              <Wiggle><Gift size={18} /></Wiggle>
              1 month free NightPulse with every POS machine
            </span>
            <h2 className="[text-wrap:balance] mt-6 text-3xl font-extrabold leading-tight md:text-5xl">
              POS machines and bundles, ready to sell from day one
            </h2>
            <p className="mt-4 max-w-xl text-lg text-white/90">
              Terminals, printers, cash drawers and kitchen screens, set up with NightPulse. Clear prices in Thai Baht, with a PDF spec sheet for each one.
            </p>
          </ScrollReveal>

          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            {PRICES.map((item, i) => (
              <motion.div key={item.label} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.4 }} transition={{ delay: i * 0.1, duration: 0.5 }} whileHover={{ scale: 1.04 }}>
                <Link to={item.to} className="block rounded-xl border border-white/30 bg-white/20 md:bg-white/15 px-5 py-4 md:backdrop-blur transition hover:bg-white/25">
                  <span className="block text-sm font-medium text-white/85">{item.label}</span>
                  <span className="text-2xl font-extrabold">{item.price}</span>
                </Link>
              </motion.div>
            ))}
          </div>

          <Link to="/products/pos-machine" className="group mt-9 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-7 py-3.5 font-semibold text-white shadow-xl transition hover:scale-105 hover:bg-slate-800">
            See all prices and bundles
            <ArrowRight size={20} className="transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        <ScrollReveal direction="right" className="relative mx-auto w-full max-w-lg">
          <div className="relative rounded-[2rem] bg-white p-8 shadow-2xl">
            <div className="absolute -right-4 -top-4 z-10 flex h-24 w-24 rotate-12 flex-col items-center justify-center rounded-full bg-red-600 text-center text-white shadow-lg">
              <span className="text-sm font-extrabold leading-none">FREE</span>
              <span className="text-[10px] font-bold leading-tight">1 MONTH<br />NightPulse</span>
            </div>
            <FloatingImage src="/img/a10/a10-terminal.jpg" alt="A10 POS terminal" className="mx-auto h-auto w-full max-w-sm" />
            <div className="mt-6 flex items-center justify-center gap-3">
              {['/img/printer/receipt-printer-front.jpg', '/img/cash-drawer/cash-drawer.jpg', '/img/kds/kds-screen.jpg', '/img/x1/x1-front.jpg'].map((src, i) => (
                <motion.img key={src} src={src} alt="" loading="lazy" className="h-14 w-14 rounded-lg border border-gray-200 bg-white object-contain p-1"
                  animate={{ y: [0, -5, 0] }} transition={{ duration: 3, delay: i * 0.4, repeat: Infinity, ease: 'easeInOut' }} />
              ))}
            </div>
          </div>
        </ScrollReveal>
      </div>
    </div>
  </section>
)

export default HardwareOffer
