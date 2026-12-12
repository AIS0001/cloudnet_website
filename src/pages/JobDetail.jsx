import { useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowLeft, ArrowRight, Banknote, Briefcase, CalendarDays, Check, Clock, Copy, Flame, Gift, Laptop, ListChecks, Mail, MapPin,
  MessageCircle, Share2, SearchX, Users
} from 'lucide-react'
import ScrollReveal from '../components/animations/ScrollReveal'
import { EnableMotion } from '../components/animations/Motion'
import { applyMail, applyWhatsApp, closesOn, isNew, postedAgo, useJob, useJobs } from '../lib/jobsApi'

const SITE = 'https://www.cloudnetsoftwares.com'
const EMPLOYMENT = { 'Full-time': 'FULL_TIME', 'Part-time': 'PART_TIME', Contract: 'CONTRACTOR', Internship: 'INTERN', Freelance: 'CONTRACTOR' }

/** Lets Google show the vacancy in job search. */
const jobSchema = (job) => ({
  '@context': 'https://schema.org',
  '@type': 'JobPosting',
  title: job.title,
  description: [job.summary, job.description, job.responsibilities.length ? `Responsibilities: ${job.responsibilities.join('; ')}` : '', job.requirements.length ? `Requirements: ${job.requirements.join('; ')}` : ''].filter(Boolean).map((p) => `<p>${p.replace(/</g, '&lt;')}</p>`).join(''),
  datePosted: String(job.postedAt).slice(0, 10),
  ...(job.closingDate && { validThrough: job.closingDate }),
  employmentType: EMPLOYMENT[job.jobType] || 'OTHER',
  directApply: false,
  hiringOrganization: { '@type': 'Organization', name: 'CloudNet Softwares', sameAs: SITE, logo: `${SITE}/logo.png` },
  jobLocation: { '@type': 'Place', address: { '@type': 'PostalAddress', addressLocality: job.location, addressCountry: 'TH' } },
  ...(job.workMode === 'Remote' && { jobLocationType: 'TELECOMMUTE' })
})

const Section = ({ icon: Icon, title, children }) => (
  <ScrollReveal className="rounded-2xl border border-gray-200 bg-white p-6 md:p-8">
    <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-gray-900">
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-100 text-primary"><Icon size={19} /></span>
      {title}
    </h2>
    {children}
  </ScrollReveal>
)

const Points = ({ items }) => (
  <ul className="space-y-3">
    {items.map((item) => (
      <li key={item} className="flex items-start gap-3 text-gray-700">
        <Check size={18} className="mt-1 flex-shrink-0 text-primary" />
        <span>{item}</span>
      </li>
    ))}
  </ul>
)

const Fact = ({ icon: Icon, label, value }) => value ? (
  <div className="flex items-start gap-3">
    <span className="mt-0.5 flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-orange-50 text-primary"><Icon size={17} /></span>
    <div><p className="text-xs font-semibold uppercase tracking-wide text-gray-500">{label}</p><p className="font-semibold text-gray-900">{value}</p></div>
  </div>
) : null

const JobDetail = () => {
  const { slug } = useParams()
  const { data: job, error, loading, reload } = useJob(slug)
  const { data: all } = useJobs()
  const [copied, setCopied] = useState(false)

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      window.prompt('Copy this link', window.location.href)
    }
  }

  if (loading && !job) {
    return (
      <div className="bg-slate-950 pb-24 pt-40">
        <div className="container mx-auto animate-pulse px-4"><div className="h-8 w-2/3 rounded bg-white/10" /><div className="mt-4 h-4 w-1/2 rounded bg-white/5" /></div>
      </div>
    )
  }

  if (error || !job) {
    const gone = error?.status === 404
    return (
      <div className="bg-gray-50 pb-24 pt-40">
        <Helmet><title>{gone ? 'Position closed' : 'Job'} - CloudNet Softwares</title><meta name="robots" content="noindex" /></Helmet>
        <div className="container mx-auto max-w-lg px-4 text-center">
          <SearchX size={48} className="mx-auto text-gray-400" />
          <h1 className="mt-4 text-3xl font-bold text-gray-900">{gone ? 'This position is no longer open' : 'We could not load this job'}</h1>
          <p className="mt-2 text-gray-600">{gone ? 'It may have been filled or closed. Have a look at our other openings.' : 'Please try again in a moment.'}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {!gone && <button type="button" onClick={reload} className="btn-outline">Try again</button>}
            <Link to="/jobs-vacancy" className="btn-primary inline-flex items-center gap-2"><ArrowLeft size={18} /> All vacancies</Link>
          </div>
        </div>
      </div>
    )
  }

  const others = (all || []).filter((j) => j.slug !== job.slug).slice(0, 3)
  const url = `${SITE}/jobs-vacancy/${job.slug}`

  return (
    <EnableMotion>
      <div>
        <Helmet>
          <title>{`${job.title} - Jobs at CloudNet Softwares`}</title>
          <meta name="description" content={job.summary} />
          <link rel="canonical" href={url} />
          <meta property="og:title" content={`${job.title} - Jobs at CloudNet Softwares`} />
          <meta property="og:description" content={job.summary} />
          <meta property="og:url" content={url} />
          <script type="application/ld+json">{JSON.stringify(jobSchema(job))}</script>
        </Helmet>

        {/* Header */}
        <section className="relative overflow-hidden bg-slate-950 pb-16 pt-32">
          <motion.div aria-hidden="true" className="absolute -right-20 top-0 h-80 w-80 rounded-full bg-orange-500/25 blur-[110px]" animate={{ x: [0, -50, 0], y: [0, 30, 0] }} transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }} />
          <div className="container relative mx-auto px-4">
            <Link to="/jobs-vacancy" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-300 transition hover:text-orange-400"><ArrowLeft size={16} /> All vacancies</Link>
            <motion.div className="mt-5" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
              <div className="flex flex-wrap items-center gap-2">
                {job.department && <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-wide text-orange-300">{job.department}</span>}
                {job.featured && <span className="inline-flex items-center gap-1 rounded-full bg-red-500/20 px-3 py-1 text-xs font-bold text-red-300"><Flame size={13} />Urgent hiring</span>}
                {isNew(job.postedAt) && <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300">New</span>}
              </div>
              <h1 className="mt-4 max-w-3xl text-3xl font-extrabold text-white [text-wrap:balance] md:text-5xl">{job.title}</h1>
              <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-slate-300">
                <span className="inline-flex items-center gap-2"><MapPin size={17} className="text-orange-400" />{job.location}</span>
                <span className="inline-flex items-center gap-2"><Briefcase size={17} className="text-orange-400" />{job.jobType}</span>
                {job.workMode && <span className="inline-flex items-center gap-2"><Laptop size={17} className="text-orange-400" />{job.workMode}</span>}
                {job.salary && <span className="inline-flex items-center gap-2"><Banknote size={17} className="text-orange-400" />{job.salary}</span>}
              </div>
            </motion.div>
          </div>
        </section>

        {/* Body */}
        <section className="bg-gray-50 py-12">
          <div className="container mx-auto grid items-start gap-8 px-4 lg:grid-cols-[minmax(0,1fr)_360px]">
            <div className="space-y-6">
              <Section icon={Users} title="About the role">
                <p className="text-lg leading-relaxed text-gray-700">{job.summary}</p>
                {job.description && job.description.split(/\n{2,}/).map((para) => <p key={para} className="mt-4 whitespace-pre-line leading-relaxed text-gray-700">{para}</p>)}
              </Section>
              {job.responsibilities.length > 0 && <Section icon={ListChecks} title="What you will do"><Points items={job.responsibilities} /></Section>}
              {job.requirements.length > 0 && <Section icon={Check} title="What we are looking for"><Points items={job.requirements} /></Section>}
              {job.benefits.length > 0 && <Section icon={Gift} title="What we offer"><Points items={job.benefits} /></Section>}
            </div>

            {/* Apply card */}
            <aside className="lg:sticky lg:top-28">
              <ScrollReveal direction="right" className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl shadow-slate-900/5">
                <div className="bg-gradient-to-r from-orange-600 to-orange-500 px-6 py-4 text-white">
                  <p className="text-lg font-bold">Interested in this role?</p>
                  <p className="text-sm text-orange-100">{job.closingDate ? `Apply by ${closesOn(job.closingDate)}` : 'Send your CV today'}</p>
                </div>
                <div className="space-y-3 p-6">
                  <a href={applyMail(job)} className="group flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3.5 font-semibold text-white shadow-lg shadow-orange-500/30 transition hover:scale-[1.02] hover:bg-primary-600">
                    <Mail size={18} /> Apply by email <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
                  </a>
                  <a href={applyWhatsApp(job)} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 rounded-xl bg-green-600 px-5 py-3.5 font-semibold text-white transition hover:scale-[1.02] hover:bg-green-700">
                    <MessageCircle size={18} /> Apply on WhatsApp
                  </a>
                  <p className="text-center text-xs text-gray-500">Attach your CV to the email or message.</p>
                </div>
                <div className="space-y-4 border-t border-gray-100 p-6">
                  <Fact icon={MapPin} label="Location" value={job.location} />
                  <Fact icon={Briefcase} label="Job type" value={job.jobType} />
                  <Fact icon={Laptop} label="Work style" value={job.workMode} />
                  <Fact icon={Clock} label="Experience" value={job.experience} />
                  <Fact icon={Banknote} label="Salary" value={job.salary} />
                  <Fact icon={Users} label="Openings" value={job.openings > 1 ? `${job.openings} positions` : '1 position'} />
                  <Fact icon={CalendarDays} label="Posted" value={postedAgo(job.postedAt).replace('Posted ', '')} />
                </div>
                <div className="flex gap-2 border-t border-gray-100 p-4">
                  <button type="button" onClick={copyLink} className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-gray-300 py-2.5 text-sm font-semibold text-gray-700 transition hover:border-primary hover:text-primary">
                    {copied ? <><Check size={16} /> Link copied</> : <><Copy size={16} /> Copy link</>}
                  </button>
                  <a href={`https://wa.me/?text=${encodeURIComponent(`${job.title} at CloudNet Softwares: ${url}`)}`} target="_blank" rel="noopener noreferrer" className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-gray-300 py-2.5 text-sm font-semibold text-gray-700 transition hover:border-primary hover:text-primary">
                    <Share2 size={16} /> Share
                  </a>
                </div>
              </ScrollReveal>
            </aside>
          </div>
        </section>

        {/* More openings */}
        {others.length > 0 && (
          <section className="bg-white py-16">
            <div className="container mx-auto px-4">
              <ScrollReveal className="mb-8 flex flex-wrap items-end justify-between gap-3">
                <h2 className="text-2xl font-bold text-gray-900 md:text-3xl">Other <span className="text-primary">openings</span></h2>
                <Link to="/jobs-vacancy" className="inline-flex items-center gap-2 font-semibold text-primary hover:gap-3 transition-all">All vacancies <ArrowRight size={18} /></Link>
              </ScrollReveal>
              <div className="grid gap-5 md:grid-cols-3">
                {others.map((o, i) => (
                  <ScrollReveal key={o.slug} delay={i * 0.1}>
                    <Link to={`/jobs-vacancy/${o.slug}`} className="group block h-full rounded-2xl border border-gray-200 p-5 transition hover:border-orange-300 hover:shadow-lg">
                      {o.department && <p className="text-xs font-bold uppercase tracking-wide text-primary">{o.department}</p>}
                      <h3 className="mt-1 font-bold text-gray-900 transition-colors group-hover:text-primary">{o.title}</h3>
                      <p className="mt-1 flex items-center gap-1.5 text-sm text-gray-600"><MapPin size={14} />{o.location}</p>
                    </Link>
                  </ScrollReveal>
                ))}
              </div>
            </div>
          </section>
        )}
      </div>
    </EnableMotion>
  )
}

export default JobDetail
