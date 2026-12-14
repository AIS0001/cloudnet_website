import { useRef } from 'react'
import { Helmet } from 'react-helmet-async'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { Code2, Globe, Smartphone, Database, Cloud, Shield, Cpu, Palette, ArrowRight, CheckCircle2, Layers, Server, Rocket, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import ScrollReveal from '../components/animations/ScrollReveal'
import CloudNetworkBackground from '../components/cloudnet/CloudNetworkBackground'
import { Astronaut, CosmicBackdrop, ScrollRocket } from '../components/home/Cosmos'
import useIsMobile from '../lib/useIsMobile'

// Each service gets its own planet: colours, an optional ring and a small moon.
const services = [
  {
    icon: Code2,
    title: 'Custom Software Development',
    description: 'Build tailored software solutions that perfectly align with your business processes and objectives.',
    features: ['Enterprise Application Development', 'Legacy System Modernization', 'API Development & Integration', 'Microservices Architecture'],
    planet: 'from-amber-300 via-orange-500 to-rose-700', glow: 'rgba(249,115,22,0.45)', ring: true, tag: 'Build'
  },
  {
    icon: Globe,
    title: 'Web Development',
    description: 'Create stunning, responsive websites that engage users and drive conversions.',
    features: ['React, Vue, Angular Development', 'E-commerce Solutions', 'Progressive Web Apps (PWA)', 'CMS Development'],
    planet: 'from-sky-300 via-blue-600 to-indigo-900', glow: 'rgba(56,189,248,0.45)', ring: false, tag: 'Web'
  },
  {
    icon: Smartphone,
    title: 'Mobile App Development',
    description: 'Develop native and cross-platform mobile applications for iOS and Android.',
    features: ['Native iOS & Android Apps', 'React Native Development', 'Flutter Applications', 'App Store Optimization'],
    planet: 'from-fuchsia-400 via-purple-600 to-indigo-900', glow: 'rgba(217,70,239,0.45)', ring: true, tag: 'Mobile'
  },
  {
    icon: Cloud,
    title: 'Cloud Solutions',
    description: 'Leverage cloud technology for scalability, flexibility, and cost-efficiency.',
    features: ['AWS, Azure, Google Cloud', 'Cloud Migration Services', 'DevOps & CI/CD', 'Serverless Architecture'],
    planet: 'from-cyan-200 via-teal-500 to-emerald-800', glow: 'rgba(45,212,191,0.4)', ring: false, tag: 'Cloud'
  },
  {
    icon: Database,
    title: 'Data & Analytics',
    description: 'Transform your data into actionable insights with advanced analytics solutions.',
    features: ['Business Intelligence', 'Data Warehousing', 'Machine Learning Integration', 'Real-time Analytics'],
    planet: 'from-yellow-200 via-amber-500 to-orange-800', glow: 'rgba(251,191,36,0.4)', ring: true, tag: 'Data'
  },
  {
    icon: Shield,
    title: 'Cybersecurity',
    description: 'Protect your digital assets with comprehensive security solutions.',
    features: ['Security Audits', 'Penetration Testing', 'Compliance Management', 'Security Monitoring'],
    planet: 'from-emerald-300 via-green-600 to-slate-900', glow: 'rgba(52,211,153,0.4)', ring: false, tag: 'Secure'
  },
  {
    icon: Cpu,
    title: 'AI & Machine Learning',
    description: 'Implement intelligent solutions that automate processes and enhance decision-making.',
    features: ['Natural Language Processing', 'Computer Vision', 'Predictive Analytics', 'AI-powered Automation'],
    planet: 'from-violet-300 via-indigo-500 to-slate-900', glow: 'rgba(129,140,248,0.45)', ring: true, tag: 'AI'
  },
  {
    icon: Palette,
    title: 'UI/UX Design',
    description: 'Craft beautiful, intuitive user interfaces that delight your customers.',
    features: ['User Research & Testing', 'Wireframing & Prototyping', 'Design Systems', 'Brand Identity Design'],
    planet: 'from-rose-300 via-pink-500 to-purple-800', glow: 'rgba(244,114,182,0.4)', ring: false, tag: 'Design'
  }
]

const process = [
  { step: '01', title: 'Discovery', description: 'We start by understanding your business needs, goals, and challenges through detailed consultation.' },
  { step: '02', title: 'Planning', description: 'Define project scope, create roadmap, and establish timelines with clear milestones.' },
  { step: '03', title: 'Design', description: 'Create wireframes, prototypes, and visual designs that align with your brand and user needs.' },
  { step: '04', title: 'Development', description: 'Build robust, scalable solutions using agile methodology and best coding practices.' },
  { step: '05', title: 'Testing', description: 'Rigorous quality assurance to ensure bug-free, performant, and secure software.' },
  { step: '06', title: 'Deployment', description: 'Smooth launch with comprehensive support and training for your team.' }
]

const benefits = [
  { value: '10+', title: 'Proven Expertise', description: 'Years of experience delivering enterprise-grade solutions' },
  { value: 'Agile', title: 'Flexible Method', description: 'An approach that adapts to your changing requirements' },
  { value: '100%', title: 'Quality Assurance', description: 'Rigorous testing and code reviews ensure the highest standards' },
  { value: '24/7', title: 'Support', description: 'Dedicated team available round-the-clock' }
]

const technologies = [
  { category: 'Frontend', items: ['React', 'Vue.js', 'Angular', 'TypeScript'] },
  { category: 'Backend', items: ['Node.js', 'Python', 'Java', '.NET'] },
  { category: 'Mobile', items: ['React Native', 'Flutter', 'Swift', 'Kotlin'] },
  { category: 'Cloud', items: ['AWS', 'Azure', 'Google Cloud', 'Docker'] }
]

/** A glowing planet with the service icon on it, an optional ring and a moon in orbit. */
const PlanetVisual = ({ service, size = 'lg', float = true }) => {
  const reducedMotion = useReducedMotion()
  const isMobile = useIsMobile()
  const reduce = reducedMotion || isMobile
  const Icon = service.icon
  const big = size === 'lg'
  return (
    <div className={`relative mx-auto aspect-square w-full ${big ? 'max-w-[380px]' : 'max-w-[150px]'}`}>
      <div aria-hidden="true" className="absolute inset-[8%] rounded-full blur-2xl md:blur-3xl" style={{ background: service.glow }} />
      {/* orbit with a small moon */}
      <motion.div aria-hidden="true" className="absolute inset-0 rounded-full border border-dashed border-white/15"
        animate={reduce ? undefined : { rotate: 360 }} transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}>
        <span className="absolute left-1/2 top-0 h-[7%] w-[7%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-slate-200 shadow-[0_0_14px_rgba(255,255,255,0.7)]" />
      </motion.div>
      <motion.div className="absolute inset-[16%]" animate={reduce || !float ? undefined : { y: [0, -10, 0] }} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}>
        {service.ring && <span className="absolute left-1/2 top-1/2 h-[30%] w-[160%] -translate-x-1/2 -translate-y-1/2 -rotate-[18deg] rounded-[50%] border-[3px] border-amber-200/40" />}
        <span className={`absolute inset-0 rounded-full bg-gradient-to-br ${service.planet} shadow-[inset_-22px_-18px_44px_rgba(0,0,0,0.6)]`} />
        <span className="absolute left-[16%] top-[14%] h-[20%] w-[28%] rounded-full bg-white/25 blur-md" />
        {service.ring && <span className="absolute left-1/2 top-1/2 h-[30%] w-[160%] -translate-x-1/2 -translate-y-1/2 -rotate-[18deg] rounded-[50%] border-[3px] border-amber-100/50 [clip-path:inset(50%_0_0_0)]" />}
        <span className="absolute inset-0 flex items-center justify-center text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)]">
          <Icon size={big ? 64 : 36} strokeWidth={1.6} />
        </span>
      </motion.div>
    </div>
  )
}

/** Hero artwork: every service as a small planet orbiting the CloudNet core. */
const ServiceSystem = () => {
  const reducedMotion = useReducedMotion()
  const isMobile = useIsMobile()
  const reduce = reducedMotion || isMobile
  const rings = [
    { size: '46%', dur: 34, items: [0, 1, 2] },
    { size: '78%', dur: 52, items: [3, 4, 5, 6, 7], reverse: true }
  ]
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[520px]">
      <div aria-hidden="true" className="absolute inset-[20%] rounded-full bg-gradient-to-tr from-orange-500/40 to-fuchsia-500/30 blur-3xl" />
      {rings.map((ring, r) => (
        <motion.div key={r} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 aspect-square rounded-full border border-dashed border-white/15"
          style={{ width: ring.size }} animate={reduce ? undefined : { rotate: ring.reverse ? -360 : 360 }} transition={{ duration: ring.dur, repeat: Infinity, ease: 'linear' }}>
          {ring.items.map((idx, i) => {
            const s = services[idx]
            const Icon = s.icon
            const angle = (i / ring.items.length) * Math.PI * 2 - Math.PI / 2
            return (
              <span key={s.title} title={s.title} className="absolute h-0 w-0" style={{ left: `${50 + Math.cos(angle) * 50}%`, top: `${50 + Math.sin(angle) * 50}%` }}>
                <motion.span className={`absolute -left-6 -top-6 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br ${s.planet} text-white shadow-lg ring-2 ring-white/20`}
                  animate={reduce ? undefined : { rotate: ring.reverse ? 360 : -360 }} transition={{ duration: ring.dur, repeat: Infinity, ease: 'linear' }}>
                  <Icon size={22} />
                </motion.span>
              </span>
            )
          })}
        </motion.div>
      ))}
      {/* the core */}
      <div className="absolute left-1/2 top-1/2 flex h-[26%] w-[26%] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-gradient-to-br from-orange-400 to-orange-700 text-white shadow-[0_0_60px_rgba(249,115,22,0.6)]">
        <motion.span animate={reduce ? undefined : { scale: [1, 1.12, 1] }} transition={{ duration: 3, repeat: Infinity }}>
          <Layers size={44} />
        </motion.span>
      </div>
    </div>
  )
}

/** Dark section wrapper with a drifting star field. */
const Space = ({ children, className = '', planets = 'none', id }) => (
  <section id={id} className={`relative overflow-hidden bg-slate-950 ${className}`}>
    <CosmicBackdrop planets={planets} />
    <div className="relative">{children}</div>
  </section>
)

const SectionTitle = ({ kicker, children, text }) => (
  <ScrollReveal className="mx-auto mb-14 max-w-3xl text-center">
    <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-orange-400">
      <Sparkles size={14} /> {kicker}
    </span>
    <h2 className="mt-3 text-3xl font-extrabold text-white md:text-5xl">{children}</h2>
    {text && <p className="mt-4 text-lg text-slate-400">{text}</p>}
  </ScrollReveal>
)

const Gradient = ({ children }) => (
  <span className="bg-gradient-to-r from-orange-400 via-amber-300 to-orange-500 bg-clip-text text-transparent">{children}</span>
)

/** Vertical mission line whose glowing trail fills as the section scrolls. */
const MissionTimeline = () => {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 70%', 'end 60%'] })
  const fill = useTransform(scrollYProgress, [0, 1], [0, 1])
  return (
    <div ref={ref} className="relative mx-auto max-w-4xl">
      <div aria-hidden="true" className="absolute left-5 top-2 bottom-2 w-px bg-white/10 md:left-1/2">
        <motion.div className="h-full w-full origin-top bg-gradient-to-b from-orange-400 via-fuchsia-500 to-indigo-500" style={{ scaleY: fill }} />
      </div>
      <div className="space-y-10">
        {process.map((item, i) => (
          <ScrollReveal key={item.step} direction={i % 2 ? 'left' : 'right'} className={`relative pl-14 md:w-1/2 md:pl-0 ${i % 2 ? 'md:ml-auto md:pl-12' : 'md:pr-12 md:text-right'}`}>
            <span className={`absolute left-0 top-0 flex h-10 w-10 items-center justify-center rounded-full border border-orange-400/60 bg-slate-950 text-sm font-bold text-orange-300 shadow-[0_0_20px_rgba(249,115,22,0.45)] md:top-1 ${i % 2 ? 'md:-left-5' : 'md:left-auto md:-right-5'}`}>
              {item.step}
            </span>
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur transition hover:border-orange-400/40 hover:bg-white/[0.07]">
              <h3 className="text-xl font-bold text-white">{item.title}</h3>
              <p className="mt-2 text-slate-400 leading-relaxed">{item.description}</p>
            </div>
          </ScrollReveal>
        ))}
      </div>
    </div>
  )
}

const Services = () => {
  return (
    <div className="bg-slate-950">
      <Helmet>
        <title>Our Services - CloudNet Softwares | Software Development & Solutions</title>
        <meta name="description" content="Explore CloudNet Softwares' comprehensive services including custom software development, web development, mobile apps, cloud solutions, data analytics, and cybersecurity." />
        <meta name="keywords" content="software development, web development, mobile apps, cloud solutions, data analytics, cybersecurity, IT services" />
        <link rel="canonical" href="https://www.cloudnetsoftwares.com/services" />
        <meta property="og:title" content="Our Services - CloudNet Softwares" />
        <meta property="og:description" content="Professional software development and IT solutions for your business." />
        <meta property="og:url" content="https://www.cloudnetsoftwares.com/services" />
      </Helmet>

      <ScrollRocket />

      {/* Floating shortcut (right side, the rocket flies on the left) */}
      <Link
        to="/services/private-server"
        aria-label="Private Server Setup"
        className="fixed right-0 top-1/2 z-40 flex -translate-y-1/2 items-center gap-2 rounded-l-full border border-r-0 border-primary/60 bg-gray-900 py-3 pl-4 pr-3 text-white shadow-xl transition-colors hover:bg-primary group"
      >
        <span className="relative flex h-9 w-9 items-center justify-center rounded-full bg-primary group-hover:bg-white group-hover:text-primary">
          <Server size={20} />
          <span className="absolute inset-0 animate-ping rounded-full bg-primary/60 group-hover:hidden" />
        </span>
        <span className="hidden text-sm font-semibold leading-tight sm:block">Private Server<br /><span className="text-xs font-normal text-orange-200 group-hover:text-white">Setup for your office</span></span>
      </Link>

      {/* Hero */}
      <section className="relative overflow-hidden pb-24 pt-32 md:pt-36">
        <motion.div aria-hidden="true" className="absolute -left-32 -top-40 hidden md:block h-[34rem] w-[34rem] rounded-full bg-orange-500/25 blur-[120px]"
          animate={{ x: [0, 60, 0], y: [0, 40, 0] }} transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }} />
        <motion.div aria-hidden="true" className="absolute -right-40 top-1/3 hidden md:block h-[36rem] w-[36rem] rounded-full bg-indigo-600/30 blur-[130px]"
          animate={{ x: [0, -70, 0], y: [0, 50, 0] }} transition={{ duration: 17, repeat: Infinity, ease: 'easeInOut' }} />
        <div aria-hidden="true" className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)', backgroundSize: '56px 56px' }} />
        <div className="hidden md:block"><CloudNetworkBackground density="low" /></div>
        <CosmicBackdrop planets="hero" />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-slate-950/30 via-transparent to-slate-950" />

        <div className="container relative mx-auto px-4">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <motion.span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-semibold text-white backdrop-blur md:text-sm"
                initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
                <Rocket size={15} className="text-orange-400" /> 8 services, one launch pad
              </motion.span>
              <motion.h1 className="mt-6 text-4xl font-extrabold leading-[1.1] text-white sm:text-5xl xl:text-6xl"
                initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }}>
                Complete <Gradient>Software Solutions</Gradient> for your business
              </motion.h1>
              <motion.p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-300 md:text-xl"
                initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.25 }}>
                From custom development to cloud migration, we deliver technology solutions tailored to accelerate your business transformation and drive sustainable growth.
              </motion.p>
              <motion.div className="mt-8 flex flex-wrap gap-4" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.4 }}>
                <Link to="/contact" className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 px-7 py-3.5 font-semibold text-white shadow-lg shadow-orange-500/30 transition hover:scale-105 hover:shadow-orange-500/50">
                  Get Started Today <ArrowRight size={20} className="transition-transform group-hover:translate-x-1" />
                </Link>
                <a href="#services" className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/5 px-7 py-3.5 font-semibold text-white backdrop-blur transition hover:bg-white/15">
                  Explore Services
                </a>
              </motion.div>
            </div>
            <motion.div initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, delay: 0.2 }}>
              <ServiceSystem />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Featured: Private Server */}
      <section className="relative bg-slate-950 pb-16">
        <div className="container mx-auto px-4">
          <ScrollReveal>
            <Link to="/services/private-server" className="group relative block overflow-hidden rounded-3xl border border-orange-400/30 bg-gradient-to-br from-slate-900 to-slate-950 p-8 shadow-2xl shadow-orange-500/10 transition hover:border-orange-400/60 md:p-10">
              <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(circle_at_85%_30%,rgba(249,115,22,0.35),transparent_45%)]" />
              <div className="relative flex flex-col gap-6 md:flex-row md:items-center">
                <div className="flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-orange-600 text-white shadow-lg shadow-orange-500/40">
                  <Server size={34} />
                </div>
                <div className="flex-1">
                  <span className="text-sm font-semibold uppercase tracking-wider text-orange-300">New · Featured Service</span>
                  <h2 className="mt-1 mb-2 text-2xl font-bold text-white md:text-3xl">Private Server Setup for Your Office</h2>
                  <p className="text-slate-300">We install your own secure server in your office, so you own your data and can access it from anywhere. See the full step-by-step plan.</p>
                </div>
                <span className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 font-semibold text-white transition-colors group-hover:bg-primary-600">
                  Learn More <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </Link>
          </ScrollReveal>
        </div>
      </section>

      {/* Why choose */}
      <Space className="py-20">
        <div className="container mx-auto px-4">
          <SectionTitle kicker="Why CloudNet">Why Choose <Gradient>CloudNet Services?</Gradient></SectionTitle>
          <div className="mx-auto grid max-w-5xl gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {benefits.map((b, i) => (
              <ScrollReveal key={b.title} delay={i * 0.08} className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 text-center backdrop-blur transition hover:-translate-y-1 hover:border-orange-400/40">
                <div className="bg-gradient-to-br from-orange-300 to-orange-600 bg-clip-text text-4xl font-extrabold text-transparent">{b.value}</div>
                <h3 className="mt-2 text-lg font-bold text-white">{b.title}</h3>
                <p className="mt-2 text-sm text-slate-400">{b.description}</p>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </Space>

      {/* Core services: alternating rows with a planet each */}
      <Space id="services" className="py-24" planets="finder">
        <div className="container mx-auto px-4">
          <SectionTitle kicker="What we do" text="Comprehensive technology solutions for every stage of your digital journey">
            Our <Gradient>Core Services</Gradient>
          </SectionTitle>

          <div className="mb-24 space-y-24">
            {services.slice(0, 4).map((service, index) => {
              const flip = index % 2 === 1
              return (
                <div key={service.title} className="grid items-center gap-10 md:grid-cols-2 md:gap-16">
                  <ScrollReveal direction={flip ? 'left' : 'right'} className={flip ? 'md:order-2' : ''}>
                    <div className="rounded-3xl border border-white/10 bg-white/[0.06] p-8 md:bg-white/[0.04] md:backdrop-blur-md md:p-10">
                      <span className="inline-block rounded-full border border-orange-400/40 bg-orange-500/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-orange-300">{service.tag}</span>
                      <h3 className="mt-4 text-3xl font-bold text-white">{service.title}</h3>
                      <p className="mt-3 mb-6 leading-relaxed text-slate-400">{service.description}</p>
                      <ul className="mb-7 space-y-3">
                        {service.features.map((f) => (
                          <li key={f} className="flex items-center text-slate-200">
                            <CheckCircle2 size={20} className="mr-3 flex-shrink-0 text-orange-400" />
                            <span>{f}</span>
                          </li>
                        ))}
                      </ul>
                      <Link to="/contact" className="group inline-flex items-center gap-2 font-semibold text-orange-400 transition-colors hover:text-orange-300">
                        Learn More <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
                      </Link>
                    </div>
                  </ScrollReveal>
                  <ScrollReveal direction={flip ? 'right' : 'left'} className={flip ? 'md:order-1' : ''}>
                    <PlanetVisual service={service} />
                  </ScrollReveal>
                </div>
              )
            })}
          </div>

          {/* Full portfolio */}
          <div className="border-t border-white/10 pt-20">
            <SectionTitle kicker="The full galaxy">Complete <Gradient>Service Portfolio</Gradient></SectionTitle>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              {services.map((service, index) => (
                <ScrollReveal key={service.title} delay={(index % 4) * 0.08}
                  className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur transition duration-300 hover:-translate-y-1.5 hover:border-orange-400/50">
                  <div aria-hidden="true" className="absolute -right-10 -top-10 h-32 w-32 rounded-full opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100" style={{ background: service.glow }} />
                  <div className="relative">
                    <div className="-mt-1 mb-2 w-24"><PlanetVisual service={service} size="sm" float={false} /></div>
                    <h3 className="mb-2 text-lg font-bold text-white">{service.title}</h3>
                    <p className="mb-4 text-sm text-slate-400">{service.description}</p>
                    <ul className="space-y-2">
                      {service.features.map((f) => (
                        <li key={f} className="flex items-start text-sm text-slate-300">
                          <ArrowRight size={14} className="mr-2 mt-0.5 flex-shrink-0 text-orange-400" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </div>
      </Space>

      {/* Tech stack */}
      <Space className="py-24">
        <div className="container mx-auto px-4">
          <SectionTitle kicker="Our toolkit" text="We work with the latest and most reliable technologies">
            Technology <Gradient>Stack</Gradient>
          </SectionTitle>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {technologies.map((tech, index) => (
              <ScrollReveal key={tech.category} delay={index * 0.08} className="rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.07] to-white/[0.02] p-7 backdrop-blur transition hover:border-orange-400/50">
                <Layers className="mb-4 text-orange-400" size={30} />
                <h3 className="mb-4 text-xl font-bold text-white">{tech.category}</h3>
                <div className="flex flex-wrap gap-2">
                  {tech.items.map((item) => (
                    <span key={item} className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-sm text-slate-200">{item}</span>
                  ))}
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </Space>

      {/* Process */}
      <Space className="py-24" planets="hero">
        <div className="container mx-auto px-4">
          <SectionTitle kicker="Mission timeline" text="A proven methodology that ensures quality, transparency, and success">
            Our Development <Gradient>Process</Gradient>
          </SectionTitle>
          <MissionTimeline />
        </div>
      </Space>

      {/* CTA */}
      <Space className="py-24" planets="cta">
        <div className="container mx-auto px-4">
          <div className="relative mx-auto max-w-5xl overflow-hidden rounded-3xl border border-white/15 bg-gradient-to-br from-orange-500/90 via-orange-600/90 to-fuchsia-700/90 p-10 text-center shadow-2xl shadow-orange-500/20 md:p-16">
            <Astronaut className="absolute -right-4 bottom-0 hidden w-40 md:block lg:w-48" />
            <h2 className="mb-5 text-3xl font-extrabold text-white md:text-5xl">Ready to Transform Your Business?</h2>
            <p className="mx-auto mb-9 max-w-2xl text-lg text-white/90 md:text-xl">
              Let's discuss how our services can help you achieve your goals and accelerate growth.
            </p>
            <Link to="/contact" className="inline-flex items-center gap-2 rounded-xl bg-white px-10 py-4 font-semibold text-orange-600 shadow-xl transition hover:scale-105 hover:bg-orange-50">
              Contact Our Team <ArrowRight size={20} />
            </Link>
          </div>
        </div>
      </Space>
    </div>
  )
}

export default Services
