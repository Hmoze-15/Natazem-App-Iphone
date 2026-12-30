// عامل الخدمة: التطبيق يعمل من الذاكرة المحلية أولًا (Offline-First)
const VERSION = 'b3bbc9e068-flat'
const FILES = ["./","./app-2d21b349.css","./app-facdf3da.js","./OFL-Amiri.txt","./OFL-IBM-Plex.txt","./amiri-quran.woff","./plex-400.woff","./plex-500.woff","./plex-600.woff","./plex-700.woff","./badge-96.png","./blue-192.png","./blue-512.png","./blue-maskable.png","./brown-192.png","./brown-512.png","./brown-maskable.png","./green-192.png","./green-512.png","./green-apple.png","./green-maskable.png","./orange-192.png","./orange-512.png","./orange-maskable.png","./pink-192.png","./pink-512.png","./pink-maskable.png","./red-192.png","./red-512.png","./red-maskable.png","./slate-192.png","./slate-512.png","./slate-maskable.png","./index.html","./manifest.json"]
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
