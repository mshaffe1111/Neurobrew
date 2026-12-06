/* ============================================================================
 * BeanTelligence v8.1 — Offline-First Non-Intrusive Service Worker (sw.js)
 * Cache Version: bt-pwa-v8.1.7
 * Brew-Safe Guarantee: Never forces mid-session takeover or reload during brews
 * ============================================================================ */
'use strict';

const CACHE_NAME = 'bt-pwa-v8.1.7';
const CRITICAL_PRECACHE_URLS = [
  './styles.css',
  './bt-core.js',
  './bt-platform.js',
  './bt-ui.js',
  './index.html',
  './manifest.webmanifest'
];
const PRECACHE_URLS = [
  './styles.css',
  './bt-core.js',
  './bt-platform.js',
  './bt-ui.js',
  './index.html',
  './manifest.webmanifest',
  './icons/icon-64.png',
  './icons/favicon-beanjamin.png',
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/gouache/stage.webp',
  './icons/gouache/bagGold.webp',
  './icons/gouache/bagCoral.webp',
  './icons/gouache/bagTeal.webp',
  './icons/gouache/spotHome.webp',
  './icons/gouache/spotCafe.webp',
  './icons/gouache/beanCut.webp',
  './icons/gouache/brwXbloom.webp',
  './icons/gouache/brwV60.webp',
  './icons/gouache/brwAero.webp',
  './icons/gouache/brwEspresso.webp',
  './icons/gouache/drkCortado.webp',
  './icons/gouache/drkIcedLatte.webp',
  './icons/gouache/drkFlash.webp',
  './icons/gouache/drkShaken.webp',
  './audio/beanjamin/manifest.json',
  './audio/beanjamin/bar_welcome.mp3',
  './audio/beanjamin/bar_welcome_concise.mp3',
  './audio/beanjamin/quick_fix_sour.mp3',
  './audio/beanjamin/quick_fix_bitter.mp3',
  './audio/beanjamin/bloom.mp3',
  './audio/beanjamin/bloom_concise.mp3',
  './audio/beanjamin/pour.mp3',
  './audio/beanjamin/pour_concise.mp3',
  './audio/beanjamin/second_pour.mp3',
  './audio/beanjamin/final_pour.mp3',
  './audio/beanjamin/swirl.mp3',
  './audio/beanjamin/drawdown.mp3',
  './audio/beanjamin/finish.mp3',
  './audio/beanjamin/golden_sip.mp3',
  './audio/beanjamin/preview.mp3',
  './audio/beanjamin/timer_target_reached.mp3',
  './audio/beanjamin/xbloom_cockpit.mp3',
  './audio/beanjamin/xbloom_connected.mp3',
  './audio/beanjamin/xbloom_beamed.mp3',
  './audio/beanjamin/xbloom_brew_start.mp3',
  './audio/beanjamin/xbloom_stopped.mp3',
  './audio/beanjamin/xbloom_done.mp3',
  './audio/beanjamin/xbloom_tare.mp3',
  './audio/beanjamin/fix_sour.mp3',
  './audio/beanjamin/fix_bitter.mp3',
  './audio/beanjamin/fix_uneven.mp3',
  './audio/beanjamin/fix_weak.mp3',
  './audio/beanjamin/fix_strong.mp3',
  './audio/beanjamin/fix_dry.mp3',
  './audio/beanjamin/fix_muddy.mp3',
  './audio/beanjamin/beans.mp3',
  './audio/beanjamin/gear.mp3',
  './audio/beanjamin/recipe.mp3',
  './audio/beanjamin/timer.mp3',
  './audio/beanjamin/review.mp3',
  './audio/beanjamin/adjust.mp3',
  './audio/beanjamin/verdict_love.mp3',
  './audio/beanjamin/verdict_meh.mp3',
  './audio/beanjamin/verdict_nope.mp3'
];

/* Per-client active brew timer tracking (safe across multiple tabs) */
const activeBrewClients = new Map();

async function isAnyClientBrewing(){
  try {
    const live = await self.clients.matchAll({ type:'window', includeUncontrolled:true });
    const liveIds = new Set(live.map(function(c){ return c.id; }));
    activeBrewClients.forEach(function(_, cid){
      if (cid !== 'default' && !liveIds.has(cid)) activeBrewClients.delete(cid);
    });
  } catch(e){}
  let busy = false;
  activeBrewClients.forEach(function(v){ if (v) busy = true; });
  return busy;
}

async function notifyControlledClients(payload){
  try {
    const list = await self.clients.matchAll({ type:'window', includeUncontrolled:false });
    for (let i = 0; i < list.length; i++){
      try { list[i].postMessage(payload); } catch(e){}
    }
  } catch(e){}
}

async function synthesizeRangeResponse(cachedRes, rangeHeader){
  const m = /^bytes=(\d*)-(\d*)$/i.exec(String(rangeHeader || '').trim());
  if (!m) return cachedRes;
  let fallbackRes = cachedRes;
  try {
    fallbackRes = cachedRes.clone();
  } catch(e){}
  try {
    const buf = await cachedRes.arrayBuffer();
    const total = buf.byteLength;
    if (total <= 0){
      return new Response(null, {
        status: 416,
        headers: { 'Content-Range': 'bytes */0', 'Accept-Ranges': 'bytes' }
      });
    }
    if (!m[1] && !m[2]){
      return new Response(null, {
        status: 416,
        headers: { 'Content-Range': 'bytes */' + total, 'Accept-Ranges': 'bytes' }
      });
    }
    let start = 0;
    let end = total - 1;
    if (!m[1] && m[2]){
      const suffix = parseInt(m[2], 10);
      if (!(suffix > 0)){
        return new Response(null, {
          status: 416,
          headers: { 'Content-Range': 'bytes */' + total, 'Accept-Ranges': 'bytes' }
        });
      }
      start = Math.max(0, total - suffix);
    } else if (m[1]){
      start = parseInt(m[1], 10);
      if (m[2]) end = Math.min(total - 1, parseInt(m[2], 10));
    }
    if (isNaN(start) || isNaN(end) || start < 0 || start >= total || start > end){
      return new Response(null, {
        status: 416,
        headers: { 'Content-Range': 'bytes */' + total, 'Accept-Ranges': 'bytes' }
      });
    }
    const slice = buf.slice(start, end + 1);
    const headers = new Headers(cachedRes.headers);
    headers.set('Accept-Ranges', 'bytes');
    headers.set('Content-Range', 'bytes ' + start + '-' + end + '/' + total);
    headers.set('Content-Length', String(slice.byteLength));
    return new Response(slice, { status: 206, statusText: 'Partial Content', headers: headers });
  } catch(e){
    return fallbackRes;
  }
}

self.addEventListener('install', function(event){
  event.waitUntil((async function(){
    const cache = await caches.open(CACHE_NAME);
    const criticalSet = new Set(CRITICAL_PRECACHE_URLS);
    for (let i = 0; i < PRECACHE_URLS.length; i++){
      const url = PRECACHE_URLS[i];
      try {
        const req = new Request(url, { cache:'reload' });
        const res = await fetch(req);
        if (res && res.status === 200){
          await cache.put(url, res.clone());
        } else if (criticalSet.has(url)){
          throw new Error('Critical precache failed (' + (res ? res.status : 'no-response') + '): ' + url);
        }
      } catch(e){
        if (criticalSet.has(url)) throw e;
      }
    }
    /* Deliberately wait rather than forcing skipWaiting while any window is open */
  })());
});

self.addEventListener('activate', function(event){
  event.waitUntil((async function(){
    try {
      const keys = await caches.keys();
      for (let i = 0; i < keys.length; i++){
        const k = keys[i];
        if (k !== CACHE_NAME && (/^bt-pwa-|^beantelligence-/i.test(k))){
          await caches.delete(k);
        }
      }
    } catch(e){}
    /* Never force-takeover active brew sessions; notify idle windows gently */
    await notifyControlledClients({ type:'BT_SW_ACTIVATED', version:CACHE_NAME });
  })());
});

self.addEventListener('message', function(event){
  const data = (event && event.data) || {};
  const cid = (event && event.source && event.source.id) ? String(event.source.id) : 'default';
  if (data.type === 'BT_BREW_STATUS'){
    if (data.brewActive) activeBrewClients.set(cid, true);
    else activeBrewClients.delete(cid);
    return;
  }
  if (data.type === 'BT_SKIP_WAITING'){
    if (data.brewActive === true) return;
    event.waitUntil((async function(){
      if (await isAnyClientBrewing()) return;
      self.skipWaiting();
    })());
  }
});

self.addEventListener('fetch', function(event){
  const req = event.request;
  if (!req || req.method !== 'GET') return;

  let url;
  try {
    url = new URL(req.url);
  } catch(e){
    return;
  }

  /* Never intercept cross-origin API calls (e.g. local bridge or DiFluid Cloud) */
  if (url.origin !== self.location.origin) return;

  /* Always bypass SW cache for version.json or explicit no-store update checks */
  if (/\/version\.json$/i.test(url.pathname) || req.cache === 'no-store') {
    return;
  }

  const rangeHeader = req.headers.get('range');
  const isNavigation = req.mode === 'navigate' ||
    (req.headers.get('accept') || '').indexOf('text/html') >= 0;

  event.respondWith((async function(){
    const cache = await caches.open(CACHE_NAME);
    const cacheKey = isNavigation ? './index.html' : url.pathname;
    const cached = await cache.match(req, { ignoreSearch:isNavigation }) ||
      (rangeHeader ? await cache.match(cacheKey) : null) ||
      (isNavigation ? await cache.match('./index.html') : null);

    if (rangeHeader && cached && cached.status === 200){
      return synthesizeRangeResponse(cached, rangeHeader);
    }

    const networkRefresh = fetch(req).then(async function(netRes){
      if (netRes && netRes.status === 200 && netRes.type === 'basic' && !rangeHeader){
        const prevEtag = cached ? cached.headers.get('etag') : null;
        const nextEtag = netRes.headers.get('etag');
        const prevLm = cached ? cached.headers.get('last-modified') : null;
        const nextLm = netRes.headers.get('last-modified');
        await cache.put(isNavigation ? './index.html' : req, netRes.clone());
        const changed = (prevEtag && nextEtag && prevEtag !== nextEtag) ||
          (!prevEtag && prevLm && nextLm && prevLm !== nextLm);
        if (isNavigation && cached && changed && !(await isAnyClientBrewing())){
          await notifyControlledClients({ type:'BT_SW_UPDATE_READY', version:CACHE_NAME });
        }
      }
      return netRes;
    }).catch(function(){
      return null;
    });

    if (cached){
      event.waitUntil(networkRefresh);
      return cached;
    }

    const fresh = await networkRefresh;
    if (fresh) return fresh;

    if (isNavigation){
      const fallbackShell = await cache.match('./index.html') || await cache.match('./');
      if (fallbackShell) return fallbackShell;
    }
    return new Response('Offline - BeanTelligence app shell not cached yet.', {
      status: 503,
      headers: { 'Content-Type':'text/plain; charset=utf-8' }
    });
  })());
});
