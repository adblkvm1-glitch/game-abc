/* Service Worker cho PWA Thế Giới 29 Chữ Cái (iPad / iPhone / Android / Desktop) */
const CACHE_VERSION = "20261202-140708";
const CORE_CACHE = "game-abc-core-" + CACHE_VERSION;
const MEDIA_CACHE = "game-abc-media-v1";
const MAX_MEDIA_ENTRIES = 260;

const CORE_ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./css/fonts.css?v=" + CACHE_VERSION,
  "./css/style.css?v=" + CACHE_VERSION,
  "./css/bakery.css?v=" + CACHE_VERSION,
  "./js/data.js?v=" + CACHE_VERSION,
  "./js/duy_audio_manifest.js?v=" + CACHE_VERSION,
  "./js/audio.js?v=" + CACHE_VERSION,
  "./js/speech.js?v=" + CACHE_VERSION,
  "./js/spider_pro.js?v=" + CACHE_VERSION,
  "./js/draco_rig.js?v=" + CACHE_VERSION,
  "./js/monster_rig.js?v=" + CACHE_VERSION,
  "./js/boss_dialogues.js?v=" + CACHE_VERSION,
  "./js/hero_renderer.js?v=" + CACHE_VERSION,
  "./js/runner_engine.js?v=" + CACHE_VERSION,
  "./js/bakery_data.js?v=" + CACHE_VERSION,
  "./js/bakery_sfx.js?v=" + CACHE_VERSION,
  "./js/tho_kem_rig.js?v=" + CACHE_VERSION,
  "./js/bakery_engine.js?v=" + CACHE_VERSION,
  "./js/pwa.js?v=" + CACHE_VERSION,
  "./js/app.js?v=" + CACHE_VERSION,
  "./public/audio/voice_manifest.json",
  "./assets/app_icon.svg",
  "./assets/icons/icon-192.png",
  "./assets/icons/icon-512.png",
  "./assets/icons/apple-touch-icon-180.png",
  "./assets/icons/icon-maskable-512.png",
  "./assets/fonts/andika-400-vietnamese.woff2",
  "./assets/fonts/andika-400-latin-ext.woff2",
  "./assets/fonts/andika-400-latin.woff2",
  "./assets/fonts/andika-700-vietnamese.woff2",
  "./assets/fonts/andika-700-latin-ext.woff2",
  "./assets/fonts/andika-700-latin.woff2",
  "./assets/fonts/baloo2-600-vietnamese.woff2",
  "./assets/fonts/baloo2-600-latin-ext.woff2",
  "./assets/fonts/baloo2-600-latin.woff2",
  "./assets/fonts/baloo2-700-vietnamese.woff2",
  "./assets/fonts/baloo2-700-latin-ext.woff2",
  "./assets/fonts/baloo2-700-latin.woff2",
  "./assets/fonts/baloo2-800-vietnamese.woff2",
  "./assets/fonts/baloo2-800-latin-ext.woff2",
  "./assets/fonts/baloo2-800-latin.woff2"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CORE_CACHE)
      .then((cache) =>
        Promise.allSettled(
          CORE_ASSETS.map((assetUrl) =>
            cache.add(new Request(assetUrl, { cache: "reload" }))
          )
        )
      )
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith("game-abc-core-") && k !== CORE_CACHE)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  const data = event && event.data;
  if (!data || typeof data !== "object") return;
  if (data.type === "SKIP_WAITING") {
    self.skipWaiting();
  } else if (data.type === "CLEAR_MEDIA_CACHE") {
    event.waitUntil(caches.delete(MEDIA_CACHE));
  }
});

function getScopeRelativePath(urlObj) {
  const scopePath = new URL(self.registration.scope).pathname;
  if (urlObj.pathname.startsWith(scopePath)) {
    return urlObj.pathname.slice(scopePath.length);
  }
  return urlObj.pathname.replace(/^\/+/, "");
}

function isCoreAssetPath(relPath) {
  return (
    relPath === "manifest.json" ||
    relPath === "public/audio/voice_manifest.json" ||
    relPath === "assets/app_icon.svg" ||
    relPath.startsWith("css/") ||
    relPath.startsWith("js/") ||
    relPath.startsWith("assets/fonts/") ||
    relPath.startsWith("assets/icons/")
  );
}

function isMediaAssetPath(relPath) {
  return (
    relPath.startsWith("assets/") ||
    relPath.startsWith("audio/") ||
    relPath.startsWith("audio_duy/") ||
    relPath.startsWith("audio_bakery/") ||
    relPath.startsWith("public/audio/")
  );
}

async function trimMediaCache(cache) {
  const keys = await cache.keys();
  if (keys.length <= MAX_MEDIA_ENTRIES) return;
  const overflow = keys.length - MAX_MEDIA_ENTRIES;
  for (let i = 0; i < overflow; i += 1) {
    await cache.delete(keys[i]);
  }
}

async function buildRangeResponse(cachedResp, rangeHeader) {
  const buf = await cachedResp.arrayBuffer();
  const total = buf.byteLength;
  const match = /^bytes=(\d*)-(\d*)$/i.exec(String(rangeHeader || "").trim());
  if (!match) {
    return new Response(buf, {
      status: 200,
      headers: cachedResp.headers
    });
  }
  let start = match[1] ? parseInt(match[1], 10) : 0;
  let end = match[2] ? parseInt(match[2], 10) : total - 1;
  if (!match[1] && match[2]) {
    start = Math.max(0, total - end);
    end = total - 1;
  }
  if (Number.isNaN(start) || Number.isNaN(end) || start > end || start >= total) {
    return new Response(null, {
      status: 416,
      headers: { "Content-Range": `bytes */${total}` }
    });
  }
  end = Math.min(end, total - 1);
  const sliced = buf.slice(start, end + 1);
  const headers = new Headers(cachedResp.headers);
  headers.set("Content-Range", `bytes ${start}-${end}/${total}`);
  headers.set("Accept-Ranges", "bytes");
  headers.set("Content-Length", String(sliced.byteLength));
  return new Response(sliced, {
    status: 206,
    statusText: "Partial Content",
    headers
  });
}

async function handleNavigation(request) {
  const cache = await caches.open(CORE_CACHE);
  try {
    const netResp = await fetch(request);
    if (netResp && netResp.status === 200) {
      await cache.put("./index.html", netResp.clone());
    }
    return netResp;
  } catch (_) {
    const fallback =
      (await cache.match("./index.html")) ||
      (await cache.match("./")) ||
      (await caches.match(request, { ignoreSearch: true }));
    if (fallback) return fallback;
    throw new Error("Offline and no cached index.html");
  }
}

async function handleCoreAsset(request) {
  const cache = await caches.open(CORE_CACHE);
  const exact = await cache.match(request);
  if (exact) return exact;
  try {
    const netResp = await fetch(request);
    if (netResp && netResp.status === 200) {
      await cache.put(request, netResp.clone());
    }
    return netResp;
  } catch (err) {
    const loose = await cache.match(request, { ignoreSearch: true });
    if (loose) return loose;
    throw err;
  }
}

async function handleMediaAsset(request) {
  const cache = await caches.open(MEDIA_CACHE);
  const rangeHeader = request.headers.get("range");
  if (rangeHeader) {
    const cachedFull = await cache.match(request.url, { ignoreVary: true });
    if (cachedFull && cachedFull.status === 200) {
      return buildRangeResponse(cachedFull, rangeHeader);
    }
    // Khong bao gio cache.put response 206 Partial Content (tranh loi Safari iOS)
    return fetch(request);
  }

  const cached = await cache.match(request);
  if (cached) return cached;

  const netResp = await fetch(request);
  if (netResp && netResp.status === 200) {
    await cache.put(request, netResp.clone());
    trimMediaCache(cache).catch(() => {});
  }
  return netResp;
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (!request || request.method !== "GET") return;

  const urlObj = new URL(request.url);
  if (urlObj.origin !== self.location.origin) return;

  const relPath = getScopeRelativePath(urlObj);

  // Tuyet doi khong cache hay chan version.json de checkForWebUpdate() luon doc ban moi nhat
  if (relPath === "version.json") return;

  if (
    request.mode === "navigate" ||
    relPath === "" ||
    relPath === "index.html"
  ) {
    event.respondWith(handleNavigation(request));
    return;
  }

  if (isCoreAssetPath(relPath)) {
    event.respondWith(handleCoreAsset(request));
    return;
  }

  if (isMediaAssetPath(relPath)) {
    event.respondWith(handleMediaAsset(request));
  }
});
