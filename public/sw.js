/* Elimu KE service worker — production-only, registered from src/components/pwa.tsx.
 *
 * Strategy:
 *  - App shell + icons: precached on install.
 *  - Page navigations: network first, then the cached copy, then /offline.
 *  - Static assets (/_next/static, icons, images): cache first, refreshed in the background.
 *  - API calls and non-GET requests are never cached.
 */

const VERSION = 'elimu-ke-v1'
const SHELL_CACHE = `${VERSION}-shell`
const PAGES_CACHE = `${VERSION}-pages`
const ASSETS_CACHE = `${VERSION}-assets`
const OFFLINE_URL = '/offline'

const SHELL_ASSETS = [
  OFFLINE_URL,
  '/manifest.webmanifest',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/images/questions/apples.svg',
  '/images/questions/plant-cell.svg',
  '/images/questions/digestive-system.svg',
]

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(SHELL_CACHE)
      await Promise.allSettled(
        SHELL_ASSETS.map(async (url) => {
          try {
            const response = await fetch(url, { cache: 'reload' })
            if (response.ok) await cache.put(url, response)
          } catch {
            /* a missing asset must not block service worker installation */
          }
        }),
      )
      await self.skipWaiting()
    })(),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys()
      await Promise.all(
        keys
          .filter((key) => key.startsWith('elimu-ke-') && !key.startsWith(VERSION))
          .map((key) => caches.delete(key)),
      )
      await self.clients.claim()
    })(),
  )
})

function isCacheableAsset(url) {
  return (
    url.pathname.startsWith('/_next/static/') ||
    url.pathname.startsWith('/icons/') ||
    url.pathname.startsWith('/images/') ||
    url.pathname === '/manifest.webmanifest' ||
    /\.(?:css|js|woff2?|png|jpg|jpeg|svg|webp|ico)$/.test(url.pathname)
  )
}

self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET') return

  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return
  if (url.pathname.startsWith('/api/')) return

  // App Router navigation requests (HTML pages)
  if (request.mode === 'navigate') {
    event.respondWith(
      (async () => {
        try {
          const response = await fetch(request)
          if (response && response.ok) {
            const cache = await caches.open(PAGES_CACHE)
            cache.put(request, response.clone()).catch(() => {})
          }
          return response
        } catch {
          const cached = await caches.match(request, { ignoreSearch: false })
          if (cached) return cached
          const offline = (await caches.match(OFFLINE_URL)) || (await caches.match('/offline'))
          if (offline) return offline
          return new Response(
            '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Offline — Elimu KE</title><body style="font-family:system-ui;padding:2rem;background:#fffdf2;color:#171717"><h1>You are offline</h1><p>Reconnect to load this page. Pages you opened earlier are available from the cache.</p></body></html>',
            { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } },
          )
        }
      })(),
    )
    return
  }

  if (isCacheableAsset(url)) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(ASSETS_CACHE)
        const cached = await cache.match(request)
        const network = fetch(request)
          .then((response) => {
            if (response && response.ok) cache.put(request, response.clone()).catch(() => {})
            return response
          })
          .catch(() => undefined)
        if (cached) return cached
        const fresh = await network
        if (fresh) return fresh
        return new Response('', { status: 504, statusText: 'Offline' })
      })(),
    )
    return
  }

  // Everything else same-origin: network first, fall back to any cached copy.
  event.respondWith(
    (async () => {
      try {
        return await fetch(request)
      } catch {
        const cached = await caches.match(request)
        if (cached) return cached
        return new Response('', { status: 504, statusText: 'Offline' })
      }
    })(),
  )
})
