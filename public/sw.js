/* NextPlay SW (minimal) */
self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

/**
 * Minimal fetch passthrough (no caching) to avoid stale UI issues.
 * Installability + future offline support later if you want.
 */
self.addEventListener("fetch", () => {});