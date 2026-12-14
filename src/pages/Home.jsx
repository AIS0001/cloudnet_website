import { Helmet } from 'react-helmet-async'
import { Code2, Globe, Smartphone, Database, Cloud, Shield, ArrowRight, Network } from 'lucide-react'
import { Link } from 'react-router-dom'
import ScrollReveal from '../components/animations/ScrollReveal'
import AnimatedCounter from '../components/animations/AnimatedCounter'
import JourneyProgress from '../components/animations/JourneyProgress'
import { EnableMotion, RevealCard } from '../components/animations/Motion'
import CloudNetworkBackground from '../components/cloudnet/CloudNetworkBackground'
import EcosystemNetwork from '../components/cloudnet/EcosystemNetwork'
import AIEngineReveal from '../components/cloudnet/AIEngineReveal'
import HomeHero from '../components/home/HomeHero'
import NightPulseProcess from '../components/home/NightPulseProcess'
import SoftwareShowcase from '../components/home/SoftwareShowcase'
import SolutionFinder from '../components/home/SolutionFinder'
import HardwareOffer from '../components/home/HardwareOffer'
import PlansTeaser from '../components/home/PlansTeaser'
import HomeCta from '../components/home/HomeCta'
import { ScrollRocket } from '../components/home/Cosmos'
import useIsMobile from '../lib/useIsMobile'

const SectionKicker = ({ stage, label }) => (
  <ScrollReveal direction="none" className="text-center mb-4">
    <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-primary">
      <Network size={14} />
      {stage}
    </span>
    {label && <p className="text-slate-500 text-xs mt-1 uppercase tracking-wide">{label}</p>}
  </ScrollReveal>
)

const Home = () => {
  const isMobile = useIsMobile()
  const services = [
    {
      icon: <Code2 size={32} />,
      title: "Custom Software Development",
      description: "Tailored solutions built to meet your specific business needs"
    },
    {
      icon: <Globe size={32} />,
      title: "Web Development",
      description: "Modern, responsive websites that engage and convert"
    },
    {
      icon: <Smartphone size={32} />,
      title: "Mobile Apps",
      description: "Native and cross-platform mobile applications"
    },
    {
      icon: <Cloud size={32} />,
      title: "Cloud Solutions",
      description: "Scalable cloud infrastructure and migration services"
    },
    {
      icon: <Database size={32} />,
      title: "Data Analytics",
      description: "Transform your data into actionable insights"
    },
    {
      icon: <Shield size={32} />,
      title: "Cybersecurity",
      description: "Protect your digital assets with robust security"
    }
  ]

  const stats = [
    { number: "150+", label: "Projects Completed" },
    { number: "50+", label: "Happy Clients" },
    { number: "10+", label: "Years Experience" },
    { number: "30+", label: "Team Members" }
  ]

  return (
    <EnableMotion>
    <div>
      <Helmet>
        <title>CloudNet Softwares - POS & ERP Solutions | Business Software</title>
        <meta name="description" content="CloudNet Softwares offers cloud-based POS systems, ERP solutions, and business management software for restaurants, retail, and enterprises worldwide." />
        <meta name="keywords" content="POS system, ERP software, cloud-based solutions, restaurant management, business software" />
        <link rel="canonical" href="https://www.cloudnetsoftwares.com/" />
        <meta property="og:title" content="CloudNet Softwares - POS & ERP Solutions" />
        <meta property="og:description" content="Professional cloud-based business software solutions including POS and ERP systems." />
        <meta property="og:url" content="https://www.cloudnetsoftwares.com/" />
        <meta property="og:type" content="website" />
      </Helmet>
      {/* Scroll progress through the CloudNet journey */}
      <JourneyProgress />
      <ScrollRocket />

      <HomeHero />
      <NightPulseProcess />
      <SoftwareShowcase />
      <SolutionFinder />

      {/* Numbers */}
      <section className="relative overflow-hidden bg-gradient-to-r from-primary to-orange-500 py-14">
        <div aria-hidden="true" className="absolute inset-0 opacity-[0.12]" style={{ backgroundImage: 'radial-gradient(#fff 1.5px, transparent 1.5px)', backgroundSize: '24px 24px' }} />
        <div className="container relative mx-auto px-4">
          <div className="grid grid-cols-2 gap-8 text-center md:grid-cols-4">
            {stats.map((stat, index) => (
              <ScrollReveal key={index} direction="up" delay={index * 0.08} className="text-white">
                <AnimatedCounter value={stat.number} className="mb-2 block text-4xl font-bold md:text-5xl" />
                <p className="text-lg opacity-90">{stat.label}</p>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* CloudNet Ecosystem Section */}
      <section className="relative py-24 bg-slate-950 overflow-hidden">
        <CloudNetworkBackground density="medium" />
        <div className="container mx-auto px-4 relative">
          <SectionKicker stage="Cloud" />
          <ScrollReveal className="text-center mb-16">
            <h2 className="[text-wrap:balance] text-3xl md:text-5xl font-bold text-white mb-4">
              One Ecosystem. <span className="text-primary">Every Business Need.</span>
            </h2>
            <p className="text-slate-400 text-lg max-w-2xl mx-auto">
              Every CloudNet application is connected - built on one platform, so your business runs as one
              connected system instead of scattered tools.
            </p>
          </ScrollReveal>
          <EcosystemNetwork />
        </div>
      </section>

      <HardwareOffer />

      {/* CloudNet AI Engine Reveal */}
      <section className="relative py-24 bg-slate-950 overflow-hidden">
        {/* The looping background video is skipped on phones: it costs battery and makes scrolling stutter */}
        {!isMobile && (
          <video
            className="absolute inset-0 w-full h-full object-cover opacity-40"
            src="/videos/clario-ai-reveal.mp4"
            autoPlay
            loop
            muted
            playsInline
            preload="none"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950 via-slate-950/70 to-slate-950" />
        <div className="container mx-auto px-4 relative">
          <SectionKicker stage="AI" />
          <AIEngineReveal />
        </div>
      </section>

      <PlansTeaser />

      {/* Custom development */}
      <section className="bg-gray-50 py-20">
        <div className="container mx-auto px-4">
          <ScrollReveal className="mx-auto mb-12 max-w-3xl text-center">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Need something special?</span>
            <h2 className="[text-wrap:balance] mt-3 text-3xl font-bold text-gray-900 md:text-4xl">
              We also build <span className="text-primary">custom software</span>
            </h2>
            <p className="mt-3 text-lg text-gray-600">Websites, mobile apps, cloud and data work, designed around how your business runs.</p>
          </ScrollReveal>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
            {services.map((service, index) => (
              <RevealCard key={service.title} index={index} columns={6}>
                <Link to="/services" className="group flex h-full flex-col items-center rounded-2xl border border-gray-100 bg-white p-5 text-center shadow-md transition-shadow hover:shadow-xl">
                  <span className="mb-3 text-primary transition-transform duration-300 group-hover:scale-125 group-hover:-rotate-6">{service.icon}</span>
                  <span className="text-sm font-semibold text-gray-900">{service.title}</span>
                </Link>
              </RevealCard>
            ))}
          </div>
          <div className="mt-8 text-center">
            <Link to="/services" className="inline-flex items-center gap-2 font-semibold text-primary hover:gap-3 transition-all">
              All services <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      <HomeCta />
    </div>
    </EnableMotion>
  )
}

export default Home
