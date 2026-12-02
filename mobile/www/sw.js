/* ============================================================================
 * BeanTelligence v8.0 — Offline-First Non-Intrusive Service Worker (sw.js)
 * Cache Version: bt-pwa-v8.0.1
 * Brew-Safe Guarantee: Never forces mid-session takeover or reload during brews
 * ============================================================================ */
'use strict';

const CACHE_NAME = 'bt-pwa-v8.0.1';
const CRITICAL_PRECACHE_URLS = [
  './index.html',
  './manifest.webmanifest'
];
const PRECACHE_URLS = [
  './index.html',
  './manifest.webmanifest',
  './styles.css',
  './bt-core.js',
  './bt-platform.js',
  './bt-ui.js',
  './icons/icon-64.png',
  './icons/favicon-beanjamin.png',
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/v8/beanjamin-greet.png',
  './icons/v8/beanjamin-pour.png',
  './icons/v8/beanjamin-detective.png',
  './icons/v8/beanjamin-celebrate.png',
  './icons/v8/beanjamin-wince.png',
  './icons/v8/beanjamin-talk.png',
  './icons/v8/icon-brew-mug.png',
  './icons/v8/icon-beans.png',
  './icons/v8/icon-shop.png',
  './icons/v8/icon-tools-scale.png',
  './icons/v8/icon-menu.png',
  './icons/v8/icon-v60.png',
  './icons/v8/icon-xbloom.png',
  './icons/v8/icon-espresso.png',
  './icons/v8/icon-french-press.png',
  './icons/v8/icon-voice-mic.png',
  './icons/v8/icon-ai-magnifier.png',
  './icons/v8/icon-flowchart.png',
  './icons/v8/icon-aeropress.png',
  './icons/v8/icon-moka.png',
  './icons/v8/icon-iced.png',
  './icons/v8/icon-grinder.png',
  './icons/v8/icon-pod.png',
  './icons/v8/icon-cupping.png',
  './icons/v8/icon-batch-aiden.png',
  './icons/v8/icon-temp-water.png',
  './icons/v8/icon-origami.png',
  './icons/v8/icon-kalita.png',
  './icons/v8/icon-orea.png',
  './icons/v8/icon-pulsar.png',
  './icons/v8/icon-chemex.png',
  './icons/v8/icon-nel.png',
  './icons/v8/icon-drip.png',
  './icons/v8/icon-switch.png',
  './icons/v8/icon-clever.png',
  './icons/v8/icon-siphon.png',
  './icons/v8/icon-turkish.png',
  './icons/v8/icon-phin.png',
  './icons/v8/icon-cold-drip.png',
  './icons/v8/icon-lever-espresso.png',
  './icons/v8/icon-philips5500.png',
  './icons/v8/icon-instant.png',
  './icons/v8/icon-calc-ratio.png',
  './icons/v8/icon-calc-yield.png',
  './icons/v8/icon-calc-cost.png',
  './icons/v8/icon-calc-freshness.png',
  './icons/v8/icon-calc-caffeine.png',
  './icons/v8/icon-mug-rescue.png',
  './icons/v8/icon-brew-chart.png',
  './icons/v8/icon-difficulty.png',
  './icons/v8/icon-palate-heart.png',
  './icons/v8/icon-buying-guide.png',
  './icons/v8/icon-flavor-wheel.png',
  './icons/v8/icon-hardware-ble.png',
  './icons/v8/icon-learn-guides.png',
  './icons/v8/icon-glossary-myths.png',
  './icons/v8/icon-backup-vault.png',
  './icons/v8/icon-fresh-start.png',
  './icons/v8/icon-roaster-drum.png',
  './icons/v8/icon-roast-light.png',
  './icons/v8/icon-roast-medium.png',
  './icons/v8/icon-roast-dark.png',
  './icons/v8/icon-proc-washed.png',
  './icons/v8/icon-proc-natural.png',
  './icons/v8/icon-proc-honey.png',
  './icons/v8/icon-proc-anaerobic.png',
  './icons/v8/icon-elev-low.png',
  './icons/v8/icon-elev-mid.png',
  './icons/v8/icon-elev-high.png',
  './icons/v8/icon-blend-mix.png',
  './icons/v8/icon-origin-globe.png',
  './icons/v8/icon-varietal-leaf.png',
  './icons/v8/icon-decaf-leaf.png',
  './icons/v8/icon-bag-help.png',
  './icons/v8/icon-cva-fragrance.png',
  './icons/v8/icon-cva-aroma.png',
  './icons/v8/icon-cva-flavor.png',
  './icons/v8/icon-cva-aftertaste.png',
  './icons/v8/icon-cva-acidity.png',
  './icons/v8/icon-cva-sweetness.png',
  './icons/v8/icon-cva-body.png',
  './icons/v8/icon-cva-cool-retaste.png',
  './icons/v8/icon-fix-sour.png',
  './icons/v8/icon-fix-bitter.png',
  './icons/v8/icon-fix-uneven.png',
  './icons/v8/icon-fix-weak.png',
  './icons/v8/icon-fix-strong.png',
  './icons/v8/icon-fix-dry.png',
  './icons/v8/icon-fix-muddy.png',
  './icons/v8/icon-fix-dialed.png',
  './icons/v8/icon-drink-latte.png',
  './icons/v8/icon-drink-iced-latte.png',
  './icons/v8/icon-drink-cappuccino.png',
  './icons/v8/icon-drink-cortado.png',
  './icons/v8/icon-drink-flatwhite.png',
  './icons/v8/icon-drink-americano.png',
  './icons/v8/icon-drink-mocha.png',
  './icons/v8/icon-drink-macchiato.png',
  './icons/v8/icon-drink-pourover.png',
  './icons/v8/icon-drink-nitro.png',
  './icons/v8/icon-drink-affogato.png',
  './icons/v8/icon-drink-signature.png',
  './icons/v8/icon-drink-matcha.png',
  './icons/v8/icon-drink-chai.png',
  './icons/v8/icon-drink-hotchoc.png',
  './icons/v8/icon-drink-tea.png',
  './icons/v8/icon-learn-grown.png',
  './icons/v8/icon-learn-picked.png',
  './icons/v8/icon-learn-roasted.png',
  './icons/v8/icon-learn-rested.png',
  './icons/v8/icon-learn-water-chem.png',
  './icons/v8/icon-learn-refract.png',
  './icons/v8/icon-learn-myth.png',
  './icons/v8/icon-learn-saline.png',
  './icons/v8/icon-time-morning.png',
  './icons/v8/icon-time-afternoon.png',
  './icons/v8/icon-time-night.png',
  './icons/v8/icon-bean-star.png',
  './icons/v8/icon-verdict-love.png',
  './icons/v8/icon-verdict-meh.png',
  './icons/v8/icon-verdict-nope.png',
  './icons/v8/icon-clone-home.png',
  './audio/beanjamin/manifest.json'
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

self.addEventListener('install', function(event){
  event.waitUntil((async function(){
    const cache = await caches.open(CACHE_NAME);
    const criticalSet = new Set(CRITICAL_PRECACHE_URLS);
    for (let i = 0; i < PRECACHE_URLS.length; i++){
      const url = PRECACHE_URLS[i];
      try {
        const req = new Request(url, { cache:'reload' });
        const res = await fetch(req);
        if (res && res.ok){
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

  const isNavigation = req.mode === 'navigate' ||
    (req.headers.get('accept') || '').indexOf('text/html') >= 0;

  event.respondWith((async function(){
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(req, { ignoreSearch:isNavigation }) ||
      (isNavigation ? await cache.match('./index.html') : null);

    const networkRefresh = fetch(req).then(async function(netRes){
      if (netRes && netRes.ok && netRes.type === 'basic'){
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
