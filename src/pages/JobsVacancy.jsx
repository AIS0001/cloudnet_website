import { forwardRef, useMemo, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowRight, Banknote, Briefcase, CalendarDays, Clock, FileText, Flame, GraduationCap, Laptop, Mail, MapPin,
  MessageCircle, Rocket, Search, SearchX, Sparkles, UserCheck, Users
} from 'lucide-react'
import ScrollReveal from '../components/animations/ScrollReveal'
import AnimatedCounter from '../components/animations/AnimatedCounter'
import CloudNetworkBackground from '../components/cloudnet/CloudNetworkBackground'
import { EnableMotion, RevealCard } from '../components/animations/Motion'
import { APPLY_EMAIL, WHATSAPP, closesOn, isNew, postedAgo, useJobs } from '../lib/jobsApi'

const PERKS = [
  { icon: Rocket, title: 'Build real products', text: 'POS, ERP, AI and CCTV software that real businesses use every day.' },
  { icon: GraduationCap, title: 'Keep learning', text: 'Work across software, hardware and AI in a focused team.' },
  { icon: Laptop, title: 'Modern technology', text: 'Cloud, mobile apps and AI assistants, built to last.' },
  { icon: Users, title: 'Friendly team', text: 'Based in Pattaya, working with customers across Thailand.' }
]

const PROCESS = [
  { icon: FileText, title: 'Apply', text: 'Send your CV by email or WhatsApp. It takes two minutes.' },
  { icon: UserCheck, title: 'We review', text: 'We read every application and contact the people we shortlist.' },
  { icon: MessageCircle, title: 'Interview', text: 'Meet the team, talk about the role and ask us anything.' },
  { icon: Sparkles, title: 'Join us', text: 'If it is a match, we make an offer and plan your first day.' }
]

const Chip = ({ icon: Icon, children, tone = 'plain' }) => (
  <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${tone === 'accent' ? 'bg-orange-100 text-orange-700' : 'bg-gray-100 text-gray-700'}`}>
    {Icon && <Icon size={13} />}
    {children}
  </span>
)

const JobCard = forwardRef(({ job }, ref) => (
  <motion.div ref={ref} layout initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }} whileHover={{ y: -6 }} className="group h-full">
    <Link to={`/jobs-vacancy/${job.slug}`} className="relative flex h-full flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition-shadow duration-300 hover:border-orange-300 hover:shadow-xl hover:shadow-orange-500/10">
      <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-gradient-to-r from-orange-500 to-amber-400 transition-transform duration-500 group-hover:scale-x-100" />
      <div className="flex flex-wrap items-center gap-2">
        {job.department && <span className="text-xs font-bold uppercase tracking-wide text-primary">{job.department}</span>}
        {job.featured && <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-0.5 text-[11px] font-bold text-red-600"><Flame size={12} />Urgent</span>}
        {!job.featured && isNew(job.postedAt) && <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">New</span>}
      </div>
      <h3 className="mt-2 text-xl font-bold text-gray-900 transition-colors group-hover:text-primary">{job.title}</h3>
      <p className="mt-2 line-clamp-3 text-gray-600">{job.summary}</p>

      <div className="mt-4 flex flex-wrap gap-2">
        <Chip icon={MapPin}>{job.location}</Chip>
        <Chip icon={Briefcase}>{job.jobType}</Chip>
        {job.workMode && <Chip icon={Laptop}>{job.workMode}</Chip>}
        {job.experience && <Chip icon={Clock}>{job.experience}</Chip>}
      </div>
      {job.salary && <p className="mt-3 flex items-center gap-2 text-sm font-semibold text-gray-800"><Banknote size={16} className="text-primary" />{job.salary}</p>}

      <div className="mt-auto flex items-center justify-between pt-6 text-sm">
        <span className="text-gray-500">{job.closingDate ? `Apply by ${closesOn(job.closingDate)}` : postedAgo(job.postedAt)}</span>
        <span className="inline-flex items-center gap-1.5 font-semibold text-primary">View details <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1.5" /></span>
      </div>
    </Link>
  </motion.div>
))
JobCard.displayName = 'JobCard'

const Skeleton = () => (
  <div className="grid gap-6 lg:grid-cols-2" aria-busy="true" aria-label="Loading vacancies">
    {[0, 1, 2, 3].map((i) => (
      <div key={i} className="animate-pulse rounded-2xl border border-gray-200 bg-white p-6">
        <div className="h-3 w-24 rounded bg-gray-200" />
        <div className="mt-4 h-6 w-2/3 rounded bg-gray-200" />
        <div className="mt-4 h-3 w-full rounded bg-gray-100" />
        <div className="mt-2 h-3 w-5/6 rounded bg-gray-100" />
        <div className="mt-6 flex gap-2"><div className="h-6 w-24 rounded-full bg-gray-100" /><div className="h-6 w-20 rounded-full bg-gray-100" /></div>
      </div>
    ))}
  </div>
)

const JobsVacancy = () => {
  const { data: jobs, error, loading, reload } = useJobs()
  const [query, setQuery] = useState('')
  const [department, setDepartment] = useState('All')

  const list = jobs || []
  const departments = useMemo(() => ['All', ...new Set(list.map((j) => j.department).filter(Boolean))], [list])
  const locations = useMemo(() => new Set(list.map((j) => j.location)).size, [list])
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase()
    return list.filter((j) => (department === 'All' || j.department === department)
      && (!q || [j.title, j.department, j.location, j.summary, j.jobType].join(' ').toLowerCase().includes(q)))
  }, [list, query, department])

  const cvMail = `mailto:${APPLY_EMAIL}?subject=${encodeURIComponent('Job application: CV')}`

  return (
    <EnableMotion>
      <div>
        <Helmet>
          <title>Jobs / Vacancy - CloudNet Softwares</title>
          <meta name="description" content="Explore current vacancies at CloudNet Softwares. Read the role, the requirements and apply by email or WhatsApp." />
          <meta name="keywords" content="jobs, vacancy, careers, sales marketing jobs, android developer, ios developer, cloudnet careers, jobs in Pattaya" />
          <link rel="canonical" href="https://www.cloudnetsoftwares.com/jobs-vacancy" />
          <meta property="og:title" content="Jobs / Vacancy - CloudNet Softwares" />
          <meta property="og:description" content="Join CloudNet Softwares. See current openings, read the details and apply." />
          <meta property="og:url" content="https://www.cloudnetsoftwares.com/jobs-vacancy" />
        </Helmet>

        {/* Hero */}
        <section className="relative overflow-hidden bg-slate-950 pb-20 pt-36">
          <motion.div aria-hidden="true" className="absolute -left-24 top-0 h-96 w-96 rounded-full bg-orange-500/25 blur-[120px]" animate={{ x: [0, 60, 0], y: [0, 30, 0] }} transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }} />
          <motion.div aria-hidden="true" className="absolute -right-24 bottom-0 h-96 w-96 rounded-full bg-indigo-600/30 blur-[120px]" animate={{ x: [0, -60, 0], y: [0, -30, 0] }} transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }} />
          <CloudNetworkBackground density="low" />
          <div className="container relative mx-auto px-4 text-center">
            <motion.span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-sm font-semibold text-white backdrop-blur" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
              <span className="relative flex h-2.5 w-2.5"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" /><span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" /></span>
              {list.length > 0 ? `We are hiring: ${list.length} open position${list.length === 1 ? '' : 's'}` : 'Careers at CloudNet'}
            </motion.span>
            <motion.h1 className="mx-auto mt-6 max-w-4xl text-4xl font-extrabold leading-tight text-white [text-wrap:balance] md:text-6xl" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.6 }}>
              Build your career with <span className="bg-gradient-to-r from-orange-400 to-amber-300 bg-clip-text text-transparent">CloudNet</span>
            </motion.h1>
            <motion.p className="mx-auto mt-5 max-w-2xl text-lg text-slate-300 md:text-xl" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25, duration: 0.6 }}>
              Help businesses run better with software that people actually use. Join a team that ships real products.
            </motion.p>
            <motion.div className="mt-8 flex flex-wrap justify-center gap-4" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.6 }}>
              <a href="#openings" className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 px-7 py-3.5 font-semibold text-white shadow-lg shadow-orange-500/30 transition hover:scale-105">
                See open positions <ArrowRight size={20} className="transition-transform group-hover:translate-x-1" />
              </a>
              <a href={cvMail} className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/5 px-7 py-3.5 font-semibold text-white backdrop-blur transition hover:bg-white/15">
                <Mail size={18} /> Send your CV
              </a>
            </motion.div>

            {list.length > 0 && (
              <div className="mx-auto mt-14 grid max-w-2xl grid-cols-3 gap-4 text-white">
                {[[list.length, 'Open positions'], [Math.max(1, departments.length - 1), 'Teams'], [locations, locations === 1 ? 'Location' : 'Locations']].map(([n, label]) => (
                  <div key={label} className="rounded-2xl border border-white/10 bg-white/5 px-3 py-4 backdrop-blur">
                    <AnimatedCounter value={String(n)} className="block text-3xl font-extrabold text-orange-400 md:text-4xl" />
                    <span className="text-xs text-slate-300 md:text-sm">{label}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Why join */}
        <section className="bg-white py-16">
          <div className="container mx-auto px-4">
            <ScrollReveal className="mx-auto mb-10 max-w-2xl text-center">
              <h2 className="text-3xl font-bold text-gray-900 [text-wrap:balance] md:text-4xl">Why work at <span className="text-primary">CloudNet</span></h2>
            </ScrollReveal>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {PERKS.map((perk, i) => (
                <RevealCard key={perk.title} index={i} columns={4}>
                  <div className="h-full rounded-2xl border border-gray-100 bg-gradient-to-br from-orange-50 to-white p-6">
                    <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-white shadow-md shadow-orange-500/30"><perk.icon size={24} /></span>
                    <h3 className="mt-4 text-lg font-bold text-gray-900">{perk.title}</h3>
                    <p className="mt-1 text-gray-600">{perk.text}</p>
                  </div>
                </RevealCard>
              ))}
            </div>
          </div>
        </section>

        {/* Openings */}
        <section id="openings" className="scroll-mt-20 bg-gray-50 py-20">
          <div className="container mx-auto px-4">
            <ScrollReveal className="mb-8 text-center">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Open positions</span>
              <h2 className="mt-2 text-3xl font-bold text-gray-900 [text-wrap:balance] md:text-5xl">Find your next <span className="text-primary">role</span></h2>
            </ScrollReveal>

            {list.length > 1 && (
              <div className="mx-auto mb-10 flex max-w-4xl flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <label className="relative block md:w-80">
                  <span className="sr-only">Search vacancies</span>
                  <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by title or place" className="w-full rounded-full border border-gray-300 bg-white py-3 pl-11 pr-4 shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-orange-200" />
                </label>
                {departments.length > 2 && (
                  <div className="flex flex-wrap gap-2" role="tablist" aria-label="Team">
                    {departments.map((d) => (
                      <button key={d} type="button" role="tab" aria-selected={department === d} onClick={() => setDepartment(d)}
                        className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${department === d ? 'border-primary bg-primary text-white shadow-md shadow-orange-500/30' : 'border-gray-300 bg-white text-gray-700 hover:border-primary hover:text-primary'}`}>
                        {d}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {loading && !jobs && <Skeleton />}

            {error && !jobs && (
              <div className="mx-auto max-w-lg rounded-2xl border border-gray-200 bg-white p-8 text-center">
                <p className="text-lg font-semibold text-gray-900">We could not load the vacancies.</p>
                <p className="mt-1 text-gray-600">Please try again, or send your CV and we will keep it for upcoming roles.</p>
                <div className="mt-5 flex flex-wrap justify-center gap-3">
                  <button type="button" onClick={reload} className="btn-primary">Try again</button>
                  <a href={cvMail} className="btn-outline">Send your CV</a>
                </div>
              </div>
            )}

            {jobs && shown.length > 0 && (
              <motion.div layout className="grid gap-6 lg:grid-cols-2">
                <AnimatePresence mode="popLayout">{shown.map((job) => <JobCard key={job.slug} job={job} />)}</AnimatePresence>
              </motion.div>
            )}

            {jobs && shown.length === 0 && (
              <div className="mx-auto max-w-lg rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center">
                <SearchX size={40} className="mx-auto text-gray-400" />
                <p className="mt-3 text-lg font-semibold text-gray-900">{list.length === 0 ? 'No open positions right now' : 'No vacancies match your search'}</p>
                <p className="mt-1 text-gray-600">{list.length === 0 ? 'New roles are posted here first. Send us your CV and we will contact you when one fits.' : 'Try a different word, or show all teams.'}</p>
                {list.length > 0
                  ? <button type="button" onClick={() => { setQuery(''); setDepartment('All') }} className="btn-outline mt-5">Show all vacancies</button>
                  : <a href={cvMail} className="btn-primary mt-5 inline-flex items-center gap-2"><Mail size={18} /> Send your CV</a>}
              </div>
            )}
          </div>
        </section>

        {/* How we hire */}
        <section className="bg-white py-20">
          <div className="container mx-auto px-4">
            <ScrollReveal className="mx-auto mb-12 max-w-2xl text-center">
              <h2 className="text-3xl font-bold text-gray-900 [text-wrap:balance] md:text-4xl">How <span className="text-primary">hiring</span> works</h2>
            </ScrollReveal>
            <div className="relative mx-auto grid max-w-5xl gap-8 md:grid-cols-4">
              <div aria-hidden="true" className="absolute left-[12%] right-[12%] top-7 hidden border-t-2 border-dashed border-orange-200 md:block" />
              {PROCESS.map((step, i) => (
                <ScrollReveal key={step.title} delay={i * 0.12} className="relative text-center">
                  <span className="relative mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-orange-600 text-white shadow-lg shadow-orange-500/30"><step.icon size={24} /></span>
                  <p className="mt-4 text-xs font-bold uppercase tracking-wide text-primary">Step {i + 1}</p>
                  <h3 className="text-lg font-bold text-gray-900">{step.title}</h3>
                  <p className="mt-1 text-gray-600">{step.text}</p>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        {/* General application */}
        <section className="relative overflow-hidden bg-slate-950 py-20">
          <motion.div aria-hidden="true" className="absolute left-1/4 top-0 h-80 w-80 rounded-full bg-orange-500/25 blur-[110px]" animate={{ x: [0, 60, 0] }} transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }} />
          <ScrollReveal className="container relative mx-auto px-4 text-center">
            <h2 className="mx-auto max-w-2xl text-3xl font-extrabold text-white [text-wrap:balance] md:text-5xl">Do not see your role? <span className="text-primary">Tell us about you.</span></h2>
            <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-300">We are always happy to meet talented people. Send your CV and what you would like to do.</p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <a href={cvMail} className="btn-primary inline-flex items-center gap-2"><Mail size={18} /> Email your CV</a>
              <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-8 py-3 font-semibold text-white transition hover:scale-105 hover:bg-green-700"><MessageCircle size={18} /> WhatsApp us</a>
            </div>
            <p className="mt-4 inline-flex items-center gap-2 text-sm text-slate-400"><CalendarDays size={14} />{APPLY_EMAIL}</p>
          </ScrollReveal>
        </section>
      </div>
    </EnableMotion>
  )
}

export default JobsVacancy
