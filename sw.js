// عامل الخدمة: التطبيق يعمل من الذاكرة المحلية أولًا (Offline-First)
const VERSION = 'e37e32c1e1'
const FILES = ["./","./assets/app-079654f4.css","./assets/app-26a4ca86.js","./assets/fonts/OFL-Amiri.txt","./assets/fonts/OFL-IBM-Plex.txt","./assets/fonts/amiri-quran.woff","./assets/fonts/plex-400.woff","./assets/fonts/plex-500.woff","./assets/fonts/plex-600.woff","./assets/fonts/plex-700.woff","./icons/badge-96.png","./icons/blue-192.png","./icons/blue-512.png","./icons/blue-maskable.png","./icons/brown-192.png","./icons/brown-512.png","./icons/brown-maskable.png","./icons/green-192.png","./icons/green-512.png","./icons/green-apple.png","./icons/green-maskable.png","./icons/orange-192.png","./icons/orange-512.png","./icons/orange-maskable.png","./icons/pink-192.png","./icons/pink-512.png","./icons/pink-maskable.png","./icons/red-192.png","./icons/red-512.png","./icons/red-maskable.png","./icons/slate-192.png","./icons/slate-512.png","./icons/slate-maskable.png","./index.html","./manifest.json"]
const APP_CACHE = 'netazem-app-' + VERSION

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(APP_CACHE)
    await cache.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))
    await self.skipWaiting()
  })())
})

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith('netazem-app-') && key !== APP_CACHE) await caches.delete(key)
    }
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)

  if (url.origin !== self.location.origin) return
  event.respondWith((async () => {
    const cache = await caches.open(APP_CACHE)
    const hit = await cache.match(request, { ignoreSearch: true, ignoreVary: true })
    if (hit) return hit
    try {
      return await fetch(request)
    } catch (error) {
      if (request.mode === 'navigate') return cache.match('./index.html')
      throw error
    }
  })())
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const url = event.notification.data?.url || './'
  event.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
    if (all.length) {
      await all[0].focus()
      all[0].postMessage({ type: 'open', url })
    } else {
      await self.clients.openWindow(url)
    }
  })())
})
