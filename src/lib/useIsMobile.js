import { useSyncExternalStore } from 'react'

// True on phones and small tablets. The heavy decorative effects (big blurs, parallax, rotating
// gradients, looping background video) are switched off there so scrolling stays smooth.
const QUERY = '(max-width: 767px)'

const subscribe = (cb) => {
  const mq = window.matchMedia(QUERY)
  mq.addEventListener('change', cb)
  return () => mq.removeEventListener('change', cb)
}

const useIsMobile = () =>
  useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => false)

export default useIsMobile
