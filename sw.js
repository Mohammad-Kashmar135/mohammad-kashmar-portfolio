// Generated into sw.js by npm run build:cache.
const VERSION = '59d7a8cecea3b765';
const FILES = [{"path":"index.html","hash":"54ad5fa5f03a5931dddbe0969a54199a2a729ef094f2006091f25759b6e04388"},{"path":"publications.html","hash":"9d725c660e7cd7847e306982b887721390c1d0b2747d3b0f68b8958abe6789f1"},{"path":"publications.css","hash":"46093c5c2e4d270b7ddb96f007cf0479072dd07466b3171dde6bb9515443af11"},{"path":"publications.js","hash":"9bd98da7751f62d42160132ec942297e2e92dcb588ffd67b298fa205b469d737"},{"path":"portfolio-fonts.css","hash":"fb438cc68b09a064070d5c7a3f154d2857e995364395ae8f32ea4985fbb0135d"},{"path":"portfolio-utilities.css","hash":"7678ece747f51f7032abceaccf4a9c7dc7eb608acc8f591d6b9ea27b56e46a4d"},{"path":"glass-rail.css","hash":"7b195b94b69c6ffe9cd123ef5b6ddf21645ca113f1f296ee0f7c4ae6a34b3dd6"},{"path":"profile-avatar.jpg","hash":"d2828f0fd9c626de72b6e466402257583a2792f08c597ff94c8a76f829e65904"},{"path":"load-energy.js","hash":"13fe921df74ac442c21e155292404defdbcf891baf7606983110cb1d8898f06a"},{"path":"motion-control.js","hash":"1832cfc68549508dd4881b57226706af945872b4d84a275b44449a28f1136eb9"},{"path":"cache-client.js","hash":"b58e07a53588fdfa8887db0e4b4016a1270f73610afd83689dee502329c2eefb"},{"path":"portfolio-requests.js","hash":"36d68611aaa40b6dd8e34a5c5ffb50eba008e497e68c1a2d8de6676665fce575"},{"path":"assets/energy-field.bundle.mjs","hash":"59215d93aab0d460224c8e93af31ee3e2fb5f34ea6ca2d377c6ee8fdfb1d8af3"},{"path":"assets/fonts/cairo-3270f0cb47.woff2","hash":"82c13cbd1352d76e97c3d335caa912ae68fecdc3949a43cf8d149eb892384c1b"},{"path":"assets/fonts/cairo-6c9f4bab97.woff2","hash":"748022f50c427456ad66031e855349be3448ee1f05a5f1eb59574ebe0c686749"},{"path":"assets/fonts/cairo-e8fc56ad5a.woff2","hash":"da6ada83c3a87c2f0211325dc0a123702e1d4a940958b3e943ac4f37b31d5371"},{"path":"assets/fonts/jetbrainsmono-6b5e37b52d.woff2","hash":"62213be8a78b42f1e29d1452d91e2f8b3e745572a9dd98d3941e39fa00b37d76"},{"path":"assets/fonts/jetbrainsmono-99e400330f.woff2","hash":"0a557721b1f8b36d3f3f84442689a71ca4a744300abcb46a1953f51bfc663b66"},{"path":"assets/fonts/jetbrainsmono-b19c208065.woff2","hash":"db5ff4db83e580426280e9337a58dc57d3a83784a1b03ad80914651594441d52"},{"path":"assets/fonts/jetbrainsmono-c4064400db.woff2","hash":"c89b9cc0bc6262bd4f8d8494b6961601f3aefa829d08c2e3635f4d501d3a47c2"},{"path":"assets/fonts/jetbrainsmono-cc27b30471.woff2","hash":"83c005d49d8a6a50474c73a5a36ac0468076e9c4a29da7bdb14995d80560a5be"},{"path":"assets/fonts/jetbrainsmono-eb83d8d40a.woff2","hash":"e17cfd15fb96909d64095015f958207063a0c07191da3512df7d560a781aebdf"},{"path":"assets/fonts/plusjakartasans-22bd9b3939.woff2","hash":"c46a510ab43925a55ecfe6c2d5fad0ce1902cd48ab276621d41f7afa42e4daee"},{"path":"assets/fonts/plusjakartasans-94d65887a8.woff2","hash":"38e3b8fd8045048eb311d90170a4429ed2c8f405852dc3d91b5af8452758703f"},{"path":"assets/fonts/plusjakartasans-d8c30647ab.woff2","hash":"153fc85b70298beeb1d61a5f723331649e7f23bb77302a66e61cb3e2fbdb5e79"},{"path":"assets/fonts/plusjakartasans-effc671124.woff2","hash":"b275d1258601dda240fc6a1d4a6cad56e691d898f5cdf1b0e4fd6ca0022d8e40"},{"path":"assets/fonts/spacegrotesk-5d47749e95.woff2","hash":"8895e3d49825128bfa5238e4c96e9b432d7a3dadbe5c17c6081267398305dc71"},{"path":"assets/fonts/spacegrotesk-98a0d4ac28.woff2","hash":"0640890476fc1198ab4de571fb658de443c4d85b66466ec09534a8737ab1ce9d"},{"path":"assets/fonts/spacegrotesk-cc7d24aa94.woff2","hash":"952dddb45d2f96f71cbf3b7f510b24379afc3c89ea02fcf89d377b45d62c0166"}];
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
