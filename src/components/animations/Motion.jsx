import { AnimatePresence, MotionConfig, motion } from 'framer-motion'

// App.jsx uses <AnimatePresence initial={false}>, which also switches off the
// animations inside a page when it is opened directly. A nested AnimatePresence
// turns them back on. reducedMotion="user" honours the visitor's system setting.
export const EnableMotion = ({ children }) => (
  <MotionConfig reducedMotion="user">
    <AnimatePresence>
      <div key="motion">{children}</div>
    </AnimatePresence>
  </MotionConfig>
)

// Fades a card up as it scrolls into view, then lifts it on hover.
export const RevealCard = ({ index = 0, columns = 3, className = '', children }) => (
  <motion.div
    className={className}
    initial={{ opacity: 0, y: 48, scale: 0.96 }}
    whileInView={{ opacity: 1, y: 0, scale: 1 }}
    whileHover={{ y: -10, transition: { type: 'spring', stiffness: 300, damping: 20 } }}
    viewport={{ once: true, amount: 0.15 }}
    transition={{ duration: 0.55, delay: (index % columns) * 0.14, ease: [0.22, 1, 0.36, 1] }}
  >
    {children}
  </motion.div>
)

// Product photo that floats gently above a soft shadow.
export const FloatingImage = ({ src, alt, className = '', delay = 0 }) => (
  <div className="relative">
    <motion.img
      src={src}
      alt={alt}
      className={`relative ${className}`}
      loading="lazy"
      animate={{ y: [0, -10, 0] }}
      transition={{ duration: 4, delay, repeat: Infinity, ease: 'easeInOut' }}
    />
    <motion.span
      aria-hidden="true"
      className="absolute bottom-0 left-1/4 right-1/4 h-2 rounded-full bg-black/20 blur-md"
      animate={{ scaleX: [1, 0.75, 1], opacity: [0.8, 0.45, 0.8] }}
      transition={{ duration: 4, delay, repeat: Infinity, ease: 'easeInOut' }}
    />
  </div>
)

// Wiggles its icon every few seconds to draw the eye to an offer.
export const Wiggle = ({ children }) => (
  <motion.span
    className="inline-flex flex-shrink-0"
    animate={{ rotate: [0, -16, 14, -10, 8, 0], scale: [1, 1.15, 1.15, 1.1, 1.05, 1] }}
    transition={{ duration: 1, repeat: Infinity, repeatDelay: 2.5 }}
  >
    {children}
  </motion.span>
)
