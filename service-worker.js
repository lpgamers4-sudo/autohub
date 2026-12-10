const CACHE_NAME = "autohub-shell-v5-6-notifications";
const APP_FILES = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./autohub-icon.svg",
  "./autohub-icon-192.png",
  "./autohub-icon-512.png"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_FILES))
      .catch(error => console.warn("AutoHub kešatmiņu neizdevās pilnībā izveidot:", error))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys
        .filter(key => key.startsWith("autohub-shell-") && key !== CACHE_NAME)
        .map(key => caches.delete(key))
    );
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith((async () => {
    const cached = await caches.match(event.request);
    if (cached) return cached;

    const response = await fetch(event.request);
    if (response && response.ok) {
      const copy = response.clone();
      caches.open(CACHE_NAME)
        .then(cache => cache.put(event.request, copy))
        .catch(() => undefined);
    }
    return response;
  })());
});

// Šis notikums darbojas, kad Web Push serveris nosūta ziņojumu.
self.addEventListener("push", event => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch (_) {
    data = { body: event.data ? event.data.text() : "AutoHub atgādinājums" };
  }

  const options = {
    body: data.body || "Atver AutoHub, lai apskatītu atgādinājumu.",
    icon: "./autohub-icon-192.png",
    badge: "./autohub-icon-192.png",
    tag: data.tag || `autohub-push-${Date.now()}`,
    renotify: true,
    silent: false,
    timestamp: Date.now(),
    data: { url: data.url || "./" }
  };

  if (data.vibration !== false) {
    options.vibrate = [240, 110, 240, 110, 380];
  }

  event.waitUntil(
    self.registration.showNotification(data.title || "AutoHub atgādinājums", options)
  );
});

self.addEventListener("notificationclick", event => {
  event.notification.close();
  const target = new URL(
    (event.notification.data && event.notification.data.url) || "./",
    self.registration.scope
  ).href;

  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({
      type: "window",
      includeUncontrolled: true
    });

    const appWindow = windows.find(client =>
      client.url.startsWith(self.registration.scope)
    );

    if (appWindow) {
      if (appWindow.navigate && appWindow.url !== target) {
        try { await appWindow.navigate(target); } catch (_) {}
      }
      return appWindow.focus();
    }

    return self.clients.openWindow ? self.clients.openWindow(target) : undefined;
  })());
});
