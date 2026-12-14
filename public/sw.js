const CACHE_NAME = 'been-together-v2'
const PRECACHE_URLS = [
  '/',
  '/manifest.webmanifest',
  '/apple-touch-icon.png',
  '/icon-192x192.png',
  '/icon-512x512.png',
]

function isCacheableStaticPath(pathname) {
  if (pathname.startsWith('/_vercel/')) return false
  if (pathname === '/sw.js') return false
  return (
    pathname.startsWith('/_next/static/') ||
    pathname.startsWith('/assets/') ||
    pathname === '/manifest.webmanifest' ||
    /\.(?:png|jpe?g|webp|svg|ico|css|js|woff2?)$/i.test(pathname)
  )
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('message', (event) => {
  const data = event.data
  if (!data || data.type !== 'CACHE_URLS' || !Array.isArray(data.urls)) return

  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await Promise.all(
        data.urls.map(async (rawUrl) => {
          try {
            const url = new URL(rawUrl, self.location.origin)
            if (url.origin !== self.location.origin) return
            if (!isCacheableStaticPath(url.pathname)) return
            const existing = await cache.match(url.href)
            if (!existing) {
              await cache.add(url.href)
            }
          } catch {
            // Ignore individual warm-cache failures
          }
        }),
      )
    }),
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return

  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return
  if (url.pathname.startsWith('/_vercel/') || url.pathname === '/sw.js') return

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone()
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy))
          }
          return response
        })
        .catch(async () => {
          const cached = await caches.match(request)
          return cached || (await caches.match('/')) || Response.error()
        }),
    )
    return
  }

  if (isCacheableStaticPath(url.pathname)) {
    event.respondWith(
      caches.open(CACHE_NAME).then(async (cache) => {
        const cached = await cache.match(request)
        const networkPromise = fetch(request)
          .then((response) => {
            if (response.ok) {
              cache.put(request, response.clone())
            }
            return response
          })
          .catch(() => cached)

        return cached || networkPromise
      }),
    )
  }
})
