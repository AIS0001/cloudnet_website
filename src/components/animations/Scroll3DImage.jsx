import { useRef } from 'react'
import { motion, useScroll, useTransform, useSpring, useMotionValue, useReducedMotion } from 'framer-motion'

/**
 * Scroll3DImage
 * Image card that rotates/scales in 3D as it travels through the viewport,
 * with a parallax image inside, a glow, and a mouse-tilt on hover.
 * `side` sets which way it swings in ('left' | 'right').
 */
const Scroll3DImage = ({ src, alt, side = 'right', className = '' }) => {
  const ref = useRef(null)
  const reduced = useReducedMotion()
  const dir = side === 'left' ? -1 : 1

  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const smooth = useSpring(scrollYProgress, { stiffness: 90, damping: 24, mass: 0.4 })

  const rotateY = useTransform(smooth, [0, 0.5, 1], [35 * dir, 0, -35 * dir])
  const rotateX = useTransform(smooth, [0, 0.5, 1], [18, 0, -18])
  const scale = useTransform(smooth, [0, 0.5, 1], [0.8, 1, 0.85])
  const opacity = useTransform(smooth, [0, 0.25, 0.75, 1], [0.2, 1, 1, 0.3])
  const imgY = useTransform(smooth, [0, 1], ['-12%', '12%'])
  const glowY = useTransform(smooth, [0, 1], [40, -40])

  // mouse tilt
  const mx = useSpring(useMotionValue(0), { stiffness: 150, damping: 15 })
  const my = useSpring(useMotionValue(0), { stiffness: 150, damping: 15 })
  const tiltX = useTransform(my, [-0.5, 0.5], [8, -8])
  const tiltY = useTransform(mx, [-0.5, 0.5], [-8, 8])

  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    mx.set((e.clientX - r.left) / r.width - 0.5)
    my.set((e.clientY - r.top) / r.height - 0.5)
  }
  const onLeave = () => { mx.set(0); my.set(0) }

  if (reduced) {
    return <img src={src} alt={alt} loading="lazy" className={`rounded-xl shadow-lg w-full h-96 object-cover ${className}`} />
  }

  return (
    <div ref={ref} className={`relative ${className}`} style={{ perspective: 1200 }}>
      <motion.div
        aria-hidden
        style={{ y: glowY }}
        className="absolute -inset-4 rounded-3xl bg-gradient-to-br from-primary/40 to-orange-300/20 blur-2xl"
      />
      <motion.div style={{ rotateY, rotateX, scale, opacity, transformStyle: 'preserve-3d' }} className="relative">
        <motion.div
          onMouseMove={onMove}
          onMouseLeave={onLeave}
          style={{ rotateX: tiltX, rotateY: tiltY, transformStyle: 'preserve-3d' }}
          className="relative h-96 overflow-hidden rounded-2xl shadow-2xl ring-1 ring-white/40"
        >
          <motion.img
            src={src}
            alt={alt}
            loading="lazy"
            style={{ y: imgY, scale: 1.3 }}
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-tr from-black/25 via-transparent to-white/10 pointer-events-none" />
        </motion.div>
      </motion.div>
    </div>
  )
}

export default Scroll3DImage
