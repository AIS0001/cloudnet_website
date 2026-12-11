import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

// Scrolls to the #section in the URL once the page has mounted.
// The delay lets the page transition and ScrollToTop finish first.
export default function useHashScroll() {
  const { hash } = useLocation()

  useEffect(() => {
    if (!hash) return undefined
    const timer = setTimeout(() => {
      document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' })
    }, 450)
    return () => clearTimeout(timer)
  }, [hash])
}
