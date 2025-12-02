// Service Worker برای PWA
const CACHE_NAME = 'timesheet-app-v1'
const BASE_PATH = '/timeSheetApp/'

// نصب Service Worker
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      // فقط فایل‌های اصلی را cache می‌کنیم
      return cache.addAll([
        `${BASE_PATH}index.html`
      ])
    })
  )
  self.skipWaiting()
})

// فعال‌سازی Service Worker
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName)
          }
        })
      )
    })
  )
  return self.clients.claim()
})

// درخواست‌های شبکه
self.addEventListener('fetch', (event) => {
  const requestUrl = new URL(event.request.url)
  
  // فقط درخواست‌های مربوط به base path را cache می‌کنیم
  if (requestUrl.pathname.startsWith(BASE_PATH)) {
    event.respondWith(
      caches.match(event.request)
        .then((response) => {
          // بازگرداندن از cache یا fetch از شبکه
          if (response) {
            return response
          }
          return fetch(event.request).then((response) => {
            // cache کردن پاسخ‌های موفق
            if (response.status === 200) {
              const responseToCache = response.clone()
              caches.open(CACHE_NAME).then((cache) => {
                cache.put(event.request, responseToCache)
              })
            }
            return response
          })
        })
    )
  }
})
