// Downloads (printer drivers, software) come from the admin panel (web_backend). Without a backend address there is nothing to list.
import { useCallback } from 'react'
import { webBase, webEnabled, webFetch } from './webApi'
import { useLoaded } from './jobsApi'

export async function fetchDownloads() {
  if (!webEnabled) return []
  const { downloads } = await webFetch('/downloads')
  return downloads
}

/** The address that starts the download. The file is served by the backend, never from the website's own folder. */
export const downloadUrl = (id) => `${webBase}/api/public/downloads/${id}/file`

export const useDownloads = () => useLoaded(useCallback(fetchDownloads, []), 'downloads')

export const PLATFORMS = [
  ['windows', 'Windows'], ['macos', 'macOS'], ['linux', 'Linux'], ['android', 'Android'], ['ios', 'iOS'],
]
export const platformLabel = (p) => (PLATFORMS.find(([k]) => k === p)?.[1] ?? 'All systems')

export function formatSize(n) {
  if (!n) return ''
  const units = ['B', 'KB', 'MB', 'GB']
  let i = 0
  let v = Number(n)
  while (v >= 1024 && i < units.length - 1) { v /= 1024; i += 1 }
  return `${v.toFixed(v >= 100 || i === 0 ? 0 : 1)} ${units[i]}`
}
