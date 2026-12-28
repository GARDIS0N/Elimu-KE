'use client'

import { useEffect, useState } from 'react'
import { WifiOff } from 'lucide-react'

/** Registers the service worker for offline use (production only). */
export function ServiceWorkerRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production') return
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return
    const register = () => {
      navigator.serviceWorker.register('/sw.js').catch(() => {
        /* service worker registration is best-effort */
      })
    }
    if (document.readyState === 'complete') register()
    else window.addEventListener('load', register, { once: true })
  }, [])
  return null
}

/** Shows a slim banner when the browser goes offline. */
export function OfflineBanner() {
  const [offline, setOffline] = useState(false)

  useEffect(() => {
    const update = () => setOffline(!navigator.onLine)
    update()
    window.addEventListener('online', update)
    window.addEventListener('offline', update)
    return () => {
      window.removeEventListener('online', update)
      window.removeEventListener('offline', update)
    }
  }, [])

  if (!offline) return null
  return (
    <div
      role="status"
      className="no-print sticky top-0 z-[70] flex items-center justify-center gap-2 bg-charcoal-900 px-3 py-2 text-xs font-semibold text-golden-200"
    >
      <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
      You are offline. Lessons you opened earlier remain available; progress is saved on this device.
    </div>
  )
}
