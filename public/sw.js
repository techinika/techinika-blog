const CACHE_VERSION = "v1";
const SHELL_CACHE = `techinika-shell-${CACHE_VERSION}`;
const STATIC_CACHE = `techinika-static-${CACHE_VERSION}`;
const PAGES_CACHE = `techinika-pages-${CACHE_VERSION}`;
const TICKET_API_CACHE = `techinika-ticket-api-${CACHE_VERSION}`;

const PRECACHE_URLS = [
  "/offline",
  "/events/my-tickets",
  "/manifest.json",
  "/icons/techinika-1.png",
  "/icons/techinika-2.png",
  "/icons/pwa-maskable-512x512.png",
  "/apple-touch-icon.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) =>
        Promise.allSettled(
          PRECACHE_URLS.map((url) =>
            cache.add(new Request(url, { cache: "reload" })),
          ),
        ),
      )
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  const allowedCaches = new Set([
    SHELL_CACHE,
    STATIC_CACHE,
    PAGES_CACHE,
    TICKET_API_CACHE,
  ]);

  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => !allowedCaches.has(key))
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("message", (event) => {
  const data = event.data;
  if (!data || typeof data !== "object") return;

  if (data.type === "SKIP_WAITING") {
    self.skipWaiting();
    return;
  }

  if (data.type === "CACHE_URLS" && Array.isArray(data.urls)) {
    const validUrls = data.urls.filter(
      (u) => typeof u === "string" && u.startsWith("/"),
    );

    event.waitUntil(
      Promise.allSettled(
        validUrls.map(async (url) => {
          const parsed = new URL(url, self.location.origin);
          const isApi = parsed.pathname.startsWith("/api/events/registration/");
          const cacheName = isApi ? TICKET_API_CACHE : PAGES_CACHE;
          const cache = await caches.open(cacheName);
          const res = await fetch(url, { credentials: "same-origin" });
          if (res.ok) {
            await cache.put(url, res.clone());
            if (!isApi && parsed.pathname.startsWith("/events/registration/")) {
              await cache.put(parsed.pathname, res.clone());
            }
          }
        }),
      ),
    );
  }
});

function isStaticAsset(url) {
  return (
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/icons/") ||
    /\.(?:png|jpg|jpeg|svg|webp|avif|ico|woff|woff2|ttf|css|js)$/i.test(
      url.pathname,
    )
  );
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Never cache payment webhooks, initiation, or verification mutations
  if (
    url.pathname.startsWith("/api/") &&
    !url.pathname.startsWith("/api/events/registration/")
  ) {
    return;
  }

  // Ticket pass API GET responses: NetworkFirst with cached offline fallback
  if (url.pathname.startsWith("/api/events/registration/")) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(TICKET_API_CACHE);
        try {
          const networkResponse = await fetch(request);
          if (networkResponse.ok) {
            cache.put(request, networkResponse.clone());
          }
          return networkResponse;
        } catch {
          const cached = await cache.match(request);
          if (cached) return cached;
          return new Response(
            JSON.stringify({
              error: "Offline",
              offline: true,
            }),
            {
              status: 503,
              headers: { "Content-Type": "application/json" },
            },
          );
        }
      })(),
    );
    return;
  }

  // Immutable Next.js build chunks & icons/assets: CacheFirst with background refresh
  if (isStaticAsset(url)) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(STATIC_CACHE);
        const cached = await cache.match(request);
        if (cached) {
          event.waitUntil(
            fetch(request)
              .then((res) => {
                if (res && res.ok) {
                  return cache.put(request, res.clone());
                }
              })
              .catch(() => {}),
          );
          return cached;
        }

        try {
          const networkResponse = await fetch(request);
          if (networkResponse.ok) {
            cache.put(request, networkResponse.clone());
          }
          return networkResponse;
        } catch {
          return new Response("", { status: 504 });
        }
      })(),
    );
    return;
  }

  // App Router RSC prefetch/navigation requests (? _rsc=...)
  if (
    request.headers.get("RSC") === "1" ||
    url.searchParams.has("_rsc")
  ) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(PAGES_CACHE);
        try {
          const networkResponse = await fetch(request);
          if (networkResponse.ok) {
            cache.put(request, networkResponse.clone());
          }
          return networkResponse;
        } catch {
          const cached = await cache.match(request);
          if (cached) return cached;
          return new Response("", { status: 504 });
        }
      })(),
    );
    return;
  }

  // Full HTML document navigations: NetworkFirst with smart ticket & offline fallbacks
  if (request.mode === "navigate") {
    event.respondWith(
      (async () => {
        const pagesCache = await caches.open(PAGES_CACHE);
        try {
          const networkResponse = await fetch(request);
          if (networkResponse.ok) {
            pagesCache.put(request, networkResponse.clone());
            if (url.pathname.startsWith("/events/registration/")) {
              pagesCache.put(url.pathname, networkResponse.clone());
            }
          }
          return networkResponse;
        } catch {
          const exactCached = await pagesCache.match(request);
          if (exactCached) return exactCached;

          if (url.pathname.startsWith("/events/registration/")) {
            const pathCached = await pagesCache.match(url.pathname);
            if (pathCached) return pathCached;

            const keys = await pagesCache.keys();
            const anyRegPage = keys.find((k) =>
              new URL(k.url).pathname.startsWith("/events/registration/"),
            );
            if (anyRegPage) {
              const fallbackReg = await pagesCache.match(anyRegPage);
              if (fallbackReg) return fallbackReg;
            }
          }

          const shellCache = await caches.open(SHELL_CACHE);
          if (url.pathname === "/events/my-tickets") {
            const walletCached =
              (await pagesCache.match("/events/my-tickets")) ||
              (await shellCache.match("/events/my-tickets"));
            if (walletCached) return walletCached;
          }

          const offlinePage = await shellCache.match("/offline");
          if (offlinePage) return offlinePage;

          return new Response("Offline", {
            status: 503,
            headers: { "Content-Type": "text/plain" },
          });
        }
      })(),
    );
  }
});
