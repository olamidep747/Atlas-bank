const CACHE_NAME = "atlas-shell-v1";

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key.startsWith("atlas-") && key !== CACHE_NAME).map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

// Do not cache authenticated pages, account data, API responses or financial records.
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
});
