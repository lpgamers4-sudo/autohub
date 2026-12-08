const CACHE_NAME = "autohub-shell-v5-6";
const APP_FILES = ["./", "./index.html", "./manifest.webmanifest", "./autohub-icon.svg", "./autohub-icon-192.png", "./autohub-icon-512.png"];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_FILES)).catch(() => undefined).then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith("autohub-shell-") && key !== CACHE_NAME).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request).then(response => {
    const copy = response.clone();
    caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy)).catch(() => undefined);
    return response;
  })));
});
self.addEventListener("push", event => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch (_) { data = { body: event.data ? event.data.text() : "AutoHub atgādinājums" }; }
  event.waitUntil(self.registration.showNotification(data.title || "AutoHub atgādinājums", {
    body: data.body || "Atver AutoHub, lai apskatītu atgādinājumu.",
    icon: "./autohub-icon.svg", "./autohub-icon-192.png", "./autohub-icon-512.png",
    badge: "./autohub-icon.svg", "./autohub-icon-192.png", "./autohub-icon-512.png",
    tag: data.tag || "autohub-push",
    renotify: false,
    data: { url: data.url || "./index.html" }
  }));
});
self.addEventListener("notificationclick", event => {
  event.notification.close();
  const target = new URL((event.notification.data && event.notification.data.url) || "./index.html", self.location.origin).href;
  event.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(clients => {
    for (const client of clients) if (client.url.startsWith(self.location.origin) && "focus" in client) return client.focus();
    return self.clients.openWindow ? self.clients.openWindow(target) : undefined;
  }));
});
