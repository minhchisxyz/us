'use client'

import { useEffect, useState } from 'react'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>
}

declare global {
  interface Window {
    __deferredPwaPrompt?: BeforeInstallPromptEvent | null
  }
  interface Navigator {
    standalone?: boolean
  }
}

const DISMISSED_KEY = 'pwa-install-dismissed'

function isStandaloneMode() {
  if (typeof window === 'undefined') return false
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
  )
}

function isIosDevice() {
  if (typeof navigator === 'undefined') return false
  return (
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  )
}

export default function PwaInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null)
  const [showIosGuide, setShowIosGuide] = useState(false)
  const [dismissed, setDismissed] = useState(true)

  useEffect(() => {
    if (isStandaloneMode()) return

    try {
      if (localStorage.getItem(DISMISSED_KEY) === '1') return
    } catch {
      // Ignore storage access errors in private mode
    }

    const frame = requestAnimationFrame(() => {
      setDismissed(false)

      if (window.__deferredPwaPrompt) {
        setDeferredPrompt(window.__deferredPwaPrompt)
      } else if (isIosDevice()) {
        setShowIosGuide(true)
      }
    })

    const onBeforeInstallPrompt = (event: Event) => {
      event.preventDefault()
      const installEvent = event as BeforeInstallPromptEvent
      window.__deferredPwaPrompt = installEvent
      setDeferredPrompt(installEvent)
      setShowIosGuide(false)
    }

    const onAppInstalled = () => {
      window.__deferredPwaPrompt = null
      setDeferredPrompt(null)
      setShowIosGuide(false)
    }

    window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt)
    window.addEventListener('appinstalled', onAppInstalled)

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt)
      window.removeEventListener('appinstalled', onAppInstalled)
    }
  }, [])

  const handleDismiss = () => {
    setDismissed(true)
    setDeferredPrompt(null)
    setShowIosGuide(false)
    try {
      localStorage.setItem(DISMISSED_KEY, '1')
    } catch {
      // Ignore storage errors
    }
  }

  const handleInstall = async () => {
    if (!deferredPrompt) return
    await deferredPrompt.prompt()
    const { outcome } = await deferredPrompt.userChoice
    window.__deferredPwaPrompt = null
    setDeferredPrompt(null)
    if (outcome === 'accepted') {
      setDismissed(true)
    }
  }

  if (dismissed || (!deferredPrompt && !showIosGuide)) {
    return null
  }

  return (
    <div className="fixed top-[max(1rem,env(safe-area-inset-top))] inset-x-4 sm:inset-x-auto sm:right-4 z-50 flex justify-center sm:justify-end pointer-events-none">
      <div className="pointer-events-auto flex items-center gap-3 bg-white/30 backdrop-blur-md text-black rounded-2xl px-4 py-2.5 text-sm font-semibold shadow-[4px_4px_8px_#666666,-4px_-4px_6px_#ffffff]">
        {deferredPrompt ? (
          <>
            <span>Install Been Together</span>
            <button
              type="button"
              onClick={handleInstall}
              className="rounded-xl bg-black/85 text-white px-3 py-1 text-xs font-semibold hover:bg-black transition-colors cursor-pointer"
            >
              Install
            </button>
          </>
        ) : (
          <span className="text-xs sm:text-sm">
            Install app: tap <strong>Share</strong> →{' '}
            <strong>Add to Home Screen</strong>
          </span>
        )}
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Dismiss install prompt"
          className="ml-1 rounded-full w-6 h-6 flex items-center justify-center text-black/70 hover:text-black hover:bg-black/10 transition-colors cursor-pointer"
        >
          ×
        </button>
      </div>
    </div>
  )
}
