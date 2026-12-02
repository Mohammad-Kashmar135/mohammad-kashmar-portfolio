// Generated into sw.js by npm run build:cache.
const VERSION = '__CACHE_VERSION__';
const FILES = __CACHE_FILES__;
const BASE = new URL(self.registration.scope);
const PREFIX = 'mk-portfolio-' + encodeURIComponent(BASE.pathname) + '-';
const CACHE = PREFIX + VERSION;
const allowed = new Map(FILES.map(file => [new URL(file.path, BASE).pathname, file]));

async function verifiedResponse(file) {
  const url = new URL(file.path, BASE);
  const response = await fetch(url, {
    cache: 'no-cache',
    credentials: 'omit',
    redirect: 'error',
    priority: 'low',
  });
  if (!response.ok || response.type === 'opaque') throw new Error('Asset unavailable');
  const digest = await crypto.subtle.digest('SHA-256', await response.clone().arrayBuffer());
  const hash = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
  if (hash !== file.hash) throw new Error('Asset version mismatch');
  return response;
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    try {
      const cache = await caches.open(CACHE);
      for (let index = 0; index < FILES.length; index += 4) {
        await Promise.all(FILES.slice(index, index + 4).map(async file => {
          const response = await verifiedResponse(file);
          await cache.put(new URL(file.path, BASE).href, response);
        }));
      }
    } catch (error) {
      await caches.delete(CACHE);
      throw error;
    }
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(PREFIX) && key !== CACHE)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  if (event.data?.type === 'ACTIVATE_UPDATE' &&
      event.source?.url?.startsWith(BASE.href)) {
    event.waitUntil(self.skipWaiting());
  }
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || request.headers.has('authorization')) return;
  const url = new URL(request.url);
  if (url.origin !== BASE.origin) return;
  const home = url.pathname === BASE.pathname || url.pathname === BASE.pathname + 'index.html';
  const file = home ? allowed.get(BASE.pathname + 'index.html') : allowed.get(url.pathname);
  if (!file) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const key = new URL(file.path, BASE).href;
    const hit = await cache.match(key);
    if (hit) return hit;
    try {
      const response = await verifiedResponse(file);
      await cache.put(key, response.clone());
      return response;
    } catch {
      return new Response('This page is unavailable offline. Please reconnect and retry.', {
        status: 503,
        headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
      });
    }
  })());
});
