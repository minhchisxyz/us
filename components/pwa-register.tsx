'use client'

import { useEffect } from 'react'

export default function PwaRegister() {
  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
      return
    }

    let cancelled = false

    const register = async () => {
      try {
        await navigator.serviceWorker.register('/sw.js', {
          scope: '/',
          updateViaCache: 'none',
        })

        const registration = await navigator.serviceWorker.ready
        if (cancelled) return

        const worker =
          registration.active || registration.waiting || registration.installing
        if (!worker) return

        const resourceUrls = performance
          .getEntriesByType('resource')
          .map((entry) => entry.name)
        const activeBg = window.matchMedia('(min-width: 1024px)').matches
          ? '/desktop_background.jpg'
          : '/mobile_background.jpg'

        worker.postMessage({
          type: 'CACHE_URLS',
          urls: [...new Set([...resourceUrls, activeBg])],
        })
      } catch {
        // Ignore registration errors in unsupported/restricted environments
      }
    }

    register()

    return () => {
      cancelled = true
    }
  }, [])

  return null
}
