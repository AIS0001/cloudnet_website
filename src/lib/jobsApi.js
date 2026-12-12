// Job vacancies come from the admin panel (web_backend). Without a backend address the built-in
// starter vacancies are shown, so the page still works on a developer machine.
import { useCallback, useEffect, useState } from 'react'
import { webEnabled, webFetch } from './webApi'
import { FALLBACK_JOBS } from '../data/fallbackJobs'

export const APPLY_EMAIL = 'info@cloudnetsoftwares.com'
export const WHATSAPP = '66948712350'

let listCache = null // kept for the visit, so going back to the list is instant

export async function fetchJobs() {
  if (!webEnabled) return FALLBACK_JOBS
  const { jobs } = await webFetch('/jobs')
  listCache = jobs
  return jobs
}

export async function fetchJob(slug) {
  if (!webEnabled) {
    const job = FALLBACK_JOBS.find((j) => j.slug === slug)
    if (!job) throw Object.assign(new Error('This position is no longer open.'), { status: 404 })
    return job
  }
  const { job } = await webFetch(`/jobs/${encodeURIComponent(slug)}`)
  return job
}

/** { data, error, loading, reload } for a loader. Shows cached data straight away while it refreshes. */
export function useLoaded(load, key, initial = null) {
  const [state, setState] = useState({ data: initial, error: null, loading: !initial })
  const reload = useCallback(() => {
    setState((s) => ({ ...s, error: null, loading: !s.data }))
    load().then(
      (data) => setState({ data, error: null, loading: false }),
      (error) => setState({ data: null, error, loading: false })
    )
  }, [load])
  useEffect(() => { reload() }, [reload, key])
  return { ...state, reload }
}

export const useJobs = () => useLoaded(fetchJobs, 'jobs', listCache)
export const useJob = (slug) => useLoaded(useCallback(() => fetchJob(slug), [slug]), slug)

const DAY = 86400000
export function postedAgo(iso) {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / DAY)
  if (Number.isNaN(days)) return ''
  if (days <= 0) return 'Posted today'
  if (days === 1) return 'Posted yesterday'
  if (days < 30) return `Posted ${days} days ago`
  const months = Math.floor(days / 30)
  return `Posted ${months} month${months === 1 ? '' : 's'} ago`
}

export const isNew = (iso) => Date.now() - new Date(iso).getTime() < 7 * DAY

export function closesOn(date) {
  if (!date) return ''
  return new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
}

export const applyMail = (job) => {
  const subject = `Application: ${job.title}`
  const body = `Hello CloudNet team,\n\nI would like to apply for the ${job.title} position (${job.location}).\n\nMy name:\nMy phone:\n\nI have attached my CV.\n`
  return `mailto:${job.applyEmail || APPLY_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}

export const applyWhatsApp = (job) =>
  `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(`Hello CloudNet, I would like to apply for the ${job.title} position (${job.location}).`)}`
