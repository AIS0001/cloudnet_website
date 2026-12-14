import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, MessageCircle } from 'lucide-react'
import ScrollReveal from '../animations/ScrollReveal'
import { Astronaut, CosmicBackdrop } from './Cosmos'

const HomeCta = () => (
  <section className="relative overflow-hidden bg-slate-950 py-24">
    <CosmicBackdrop planets="cta" />
    <Astronaut className="absolute right-[5%] top-1/2 hidden w-44 -translate-y-1/2 xl:block" />
    <motion.div aria-hidden="true" className="absolute left-1/4 top-0 hidden md:block h-96 w-96 rounded-full bg-orange-500/30 blur-[120px]" animate={{ x: [0, 80, 0], y: [0, 30, 0] }} transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }} />
    <motion.div aria-hidden="true" className="absolute bottom-0 right-1/4 hidden md:block h-96 w-96 rounded-full bg-indigo-600/30 blur-[120px]" animate={{ x: [0, -80, 0], y: [0, -30, 0] }} transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }} />
    <ScrollReveal className="container relative mx-auto px-4 text-center">
      <h2 className="[text-wrap:balance] mx-auto max-w-3xl text-4xl font-extrabold text-white md:text-6xl">
        Ready to see it <span className="bg-gradient-to-r from-orange-400 to-amber-300 bg-clip-text text-transparent">working for you?</span>
      </h2>
      <p className="mx-auto mt-6 max-w-2xl text-xl text-slate-300">
        Tell us about your business. We will show you the right software and give you a clear price.
      </p>
      <div className="mt-10 flex flex-col justify-center gap-4 sm:flex-row">
        <Link to="/contact" className="group inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 px-8 py-4 text-lg font-semibold text-white shadow-lg shadow-orange-500/30 transition hover:scale-105">
          Book a Free Demo
          <ArrowRight size={20} className="transition-transform group-hover:translate-x-1" />
        </Link>
        <a href="https://wa.me/66948712350" target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-600 px-8 py-4 text-lg font-semibold text-white transition hover:scale-105 hover:bg-green-700">
          <MessageCircle size={20} />
          Chat on WhatsApp
        </a>
      </div>
    </ScrollReveal>
  </section>
)

export default HomeCta
