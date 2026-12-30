import { useMemo, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Apple, Check, Copy, Download, Globe, Monitor, Package, Search, SearchX, ShieldCheck, Smartphone, Terminal } from 'lucide-react'
import CloudNetworkBackground from '../components/cloudnet/CloudNetworkBackground'
import { PLATFORMS, downloadUrl, formatSize, platformLabel, useDownloads } from '../lib/downloadsApi'

const ICONS = { windows: Monitor, macos: Apple, linux: Terminal, android: Smartphone, ios: Smartphone, any: Globe }
const WHATSAPP = '66948712350'

function Card({ item }) {
  const Icon = ICONS[item.platform] || Package
  const [copied, setCopied] = useState(false)
  const copy = () => {
    navigator.clipboard?.writeText(item.sha256).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500) }).catch(() => {})
  }
  return (
    <motion.div layout initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="flex h-full flex-col rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition hover:border-orange-300 hover:shadow-xl hover:shadow-orange-500/10">
      <div className="flex items-start gap-4">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-primary"><Icon size={24} /></span>
        <div className="min-w-0">
          <span className="text-xs font-bold uppercase tracking-wide text-primary">{item.category}</span>
          <h3 className="text-lg font-bold leading-snug text-gray-900">{item.title}</h3>
        </div>
      </div>
      {item.description && <p className="mt-3 text-gray-600">{item.description}</p>}
      <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold text-gray-700">
        <span className="rounded-full bg-gray-100 px-3 py-1">{platformLabel(item.platform)}</span>
        {item.version && <span className="rounded-full bg-gray-100 px-3 py-1">Version {item.version}</span>}
        {item.fileSize ? <span className="rounded-full bg-gray-100 px-3 py-1">{formatSize(item.fileSize)}</span> : null}
      </div>
      <div className="mt-auto pt-5">
        <a href={downloadUrl(item.id)} rel="noopener" className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 px-5 py-3 font-semibold text-white shadow-md shadow-orange-500/25 transition hover:scale-[1.02]">
          <Download size={18} /> Download{item.external ? ' (opens another site)' : ''}
        </a>
        {item.sha256 && (
          <button type="button" onClick={copy} className="mt-3 inline-flex items-center gap-1.5 text-xs text-gray-500 hover:text-primary" title="SHA-256 checksum: use it to confirm the file was not altered">
            {copied ? <Check size={14} /> : <ShieldCheck size={14} />} {copied ? 'Checksum copied' : 'Copy SHA-256 checksum'} <Copy size={12} className="opacity-60" />
          </button>
        )}
      </div>
    </motion.div>
  )
}

const Downloads = () => {
  const { data, error, loading, reload } = useDownloads()
  const [platform, setPlatform] = useState('all')
  const [category, setCategory] = useState('All')
  const [query, setQuery] = useState('')

  const list = data || []
  const platforms = useMemo(() => PLATFORMS.filter(([k]) => list.some((d) => d.platform === k)), [list])
  const categories = useMemo(() => ['All', ...new Set(list.map((d) => d.category))], [list])
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase()
    return list.filter((d) => (platform === 'all' || d.platform === platform || d.platform === 'any')
      && (category === 'All' || d.category === category)
      && (!q || [d.title, d.description, d.category, d.version].join(' ').toLowerCase().includes(q)))
  }, [list, platform, category, query])

  const pill = (active) => `rounded-full border px-4 py-2 text-sm font-semibold transition ${active ? 'border-primary bg-primary text-white shadow-md shadow-orange-500/30' : 'border-gray-300 bg-white text-gray-700 hover:border-primary hover:text-primary'}`

  return (
    <div>
      <Helmet>
        <title>Downloads: Printer Drivers & Software - CloudNet Softwares</title>
        <meta name="description" content="Download printer drivers and software from CloudNet Softwares for Windows, macOS, Linux and Android." />
        <link rel="canonical" href="https://www.cloudnetsoftwares.com/downloads" />
        <meta property="og:title" content="Downloads - CloudNet Softwares" />
        <meta property="og:description" content="Printer drivers and software for Windows, macOS, Linux and Android." />
        <meta property="og:url" content="https://www.cloudnetsoftwares.com/downloads" />
      </Helmet>

      <section className="relative overflow-hidden bg-slate-950 pb-16 pt-36">
        <CloudNetworkBackground density="low" />
        <div className="container relative mx-auto px-4 text-center">
          <h1 className="mx-auto max-w-3xl text-4xl font-extrabold leading-tight text-white [text-wrap:balance] md:text-6xl">
            <span className="bg-gradient-to-r from-orange-400 to-amber-300 bg-clip-text text-transparent">Downloads</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-300 md:text-xl">Printer drivers and software for Windows, macOS, Linux and Android. Pick your system and download.</p>
        </div>
      </section>

      <section className="bg-gray-50 py-14">
        <div className="container mx-auto px-4">
          {list.length > 0 && (
            <div className="mx-auto mb-10 max-w-5xl space-y-4">
              <label className="relative mx-auto block md:max-w-md">
                <span className="sr-only">Search downloads</span>
                <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search e.g. Epson, POS printer" className="w-full rounded-full border border-gray-300 bg-white py-3 pl-11 pr-4 shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-orange-200" />
              </label>
              {platforms.length > 0 && (
                <div className="flex flex-wrap justify-center gap-2" role="tablist" aria-label="Operating system">
                  <button type="button" role="tab" aria-selected={platform === 'all'} onClick={() => setPlatform('all')} className={pill(platform === 'all')}>All systems</button>
                  {platforms.map(([k, label]) => <button key={k} type="button" role="tab" aria-selected={platform === k} onClick={() => setPlatform(k)} className={pill(platform === k)}>{label}</button>)}
                </div>
              )}
              {categories.length > 2 && (
                <div className="flex flex-wrap justify-center gap-2" role="tablist" aria-label="Type">
                  {categories.map((c) => <button key={c} type="button" role="tab" aria-selected={category === c} onClick={() => setCategory(c)} className={pill(category === c)}>{c}</button>)}
                </div>
              )}
            </div>
          )}

          {loading && !data && <p className="text-center text-gray-500" aria-busy="true">Loading downloads…</p>}

          {error && !data && (
            <div className="mx-auto max-w-lg rounded-2xl border border-gray-200 bg-white p-8 text-center">
              <p className="text-lg font-semibold text-gray-900">We could not load the downloads.</p>
              <button type="button" onClick={reload} className="mt-4 rounded-xl bg-primary px-5 py-2.5 font-semibold text-white">Try again</button>
            </div>
          )}

          {data && shown.length > 0 && <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{shown.map((d) => <Card key={d.id} item={d} />)}</div>}

          {data && shown.length === 0 && (
            <div className="mx-auto max-w-lg rounded-2xl border border-gray-200 bg-white p-8 text-center">
              <SearchX className="mx-auto text-gray-400" size={32} />
              <p className="mt-3 text-lg font-semibold text-gray-900">{list.length ? 'Nothing matches your search.' : 'No downloads are available yet.'}</p>
              <p className="mt-1 text-gray-600">Cannot find your driver or program? Tell us the model and we will send it to you.</p>
            </div>
          )}

          <div className="mx-auto mt-12 max-w-2xl rounded-2xl bg-slate-900 p-6 text-center text-white">
            <h2 className="text-xl font-bold">Need a different driver or help installing?</h2>
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              <a href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent('Hello CloudNet, I need a driver / software download.')}`} className="rounded-xl bg-emerald-500 px-5 py-2.5 font-semibold text-white" target="_blank" rel="noreferrer">WhatsApp us</a>
              <Link to="/contact" className="rounded-xl border border-white/25 px-5 py-2.5 font-semibold text-white hover:bg-white/10">Contact support</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Downloads
