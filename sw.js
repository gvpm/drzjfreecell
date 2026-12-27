// Guarda o jogo no aparelho para funcionar sem internet.
// As cartas são salvas pelo app.js, que sabe quais baralhos este aparelho usa.
// Ao publicar mudanças em styles.css ou app.js, suba o ?v= no index.html.
const CACHE_PREFIX = "drzj-freecell-";
const CACHE_NAME = "drzj-freecell-offline-v1";
const PAGE_URL = new URL("index.html", self.registration.scope).href;
const EXTRA_FILES = ["manifest.webmanifest", "assets/freecell-difficulty.json"];
const NETWORK_TIMEOUT = 3000;

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const response = await fetch(PAGE_URL, { cache: "no-cache" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    await savePage(response);
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(EXTRA_FILES);
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    // O endereço é compartilhado com outros projetos: só mexe nos caches deste jogo.
    await Promise.all(keys
      .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
      .map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || !url.href.startsWith(self.registration.scope)) return;

  const isPage = url.origin + url.pathname === PAGE_URL
    || url.origin + url.pathname === self.registration.scope;
  if (isPage) {
    event.respondWith(networkFirst(event, PAGE_URL, savePage));
  } else if (url.searchParams.has("v")) {
    event.respondWith(cacheFirst(event));
  } else {
    event.respondWith(networkFirst(event, request, async (response) => {
      const cache = await caches.open(CACHE_NAME);
      await cache.put(request, response);
    }));
  }
});

// A página só é trocada depois que os arquivos que ela usa já estão salvos,
// para nunca misturar versões se a internet cair no meio de uma atualização.
async function savePage(response) {
  const cache = await caches.open(CACHE_NAME);
  const html = await response.clone().text();
  const files = [...html.matchAll(/(?:href|src)="([^":]+\?v=[^"]+)"/g)]
    .map((match) => new URL(match[1], PAGE_URL).href);
  await Promise.all(files.map(async (file) => {
    if (!(await cache.match(file))) await cache.add(file);
  }));
  await cache.put(PAGE_URL, response);

  const wanted = new Set(files);
  const oldFiles = (await cache.keys()).filter(({ url }) =>
    /\.(?:js|css)\?v=/.test(url) && !wanted.has(url));
  await Promise.all(oldFiles.map((request) => cache.delete(request)));
}

async function cacheFirst(event) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(event.request);
  if (cached) return cached;
  const response = await fetch(event.request);
  if (response.ok) event.waitUntil(cache.put(event.request, response.clone()).catch(() => {}));
  return response;
}

async function networkFirst(event, key, save) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(key);
  const network = fetch(event.request, { cache: "no-cache" }).then((response) => {
    if (response.ok) event.waitUntil(save(response.clone()).catch(() => {}));
    return response;
  });
  if (!cached) return network;

  const timeout = new Promise((resolve) => setTimeout(resolve, NETWORK_TIMEOUT));
  event.waitUntil(network.catch(() => {}));
  const response = await Promise.race([network.catch(() => null), timeout]);
  return response?.ok ? response : cached;
}
