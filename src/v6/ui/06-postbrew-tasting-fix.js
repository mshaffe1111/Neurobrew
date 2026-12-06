/* ==========================================================================
   BeanTelligence v6.3 — 06-postbrew-tasting-fix.js
   Step 5 (5. Taste & Perfect) — Natural Rate-First Flow & Plain-English Guide:
   0) Top Context Strip (<- Back to Timer + Actual vs. Target Brew Summary +
      Flow Diagnostic Clue fed directly into solvePrescription) + How-To Guide
   1) Card 1: Cup Cooling Timer — Best Flavor at 60 C (140 F) (compact live
      mm:ss countdown + Vessel pills + 60 C Chime + In-Mug Emergency Rescue)
   2) Card 2: 1. Rate & Describe Your Cup (Quick 30s | Guided 90s | Pro Cupping)
      - Fresh unrated initial state (hasUserRated = false until user rates!)
      - BTBeanSweep (0.25-5.00) + 4-Ring Archery Pad + 6 Quick Taste Shortcuts +
        4-Way Plain-English Cheat-Sheet + Optional DiFluid R2 Dual-Pin
      - Plain-English Guided (How Strong 1-5 vs How Was It?) & Pro Cupping
        (How Strong 0-15 + How Much You Liked It 1-9 across all 8 explained traits)
      - Blind-First Rose-Copper Scratch Foil 2.0 w/ metallic shimmer, flake
        particles & Beanjamin 2.0 Blind Palate Match celebration
   3) Card 3: 2. Your Dial-In Verdict & Next-Brew Recipe (#bt-nextbrew-fix)
      - Calm Coach Card before rating (NEVER premature Gold Recipe!)
      - Live #1 Single-Lever Prescription or Beanjamin Celebrating + In-Place
        Gold Recipe Lock toggle (zero unexpected tab teleportation!)
   Zero Emojis · Zero Jargon Leaks · 16px Min Input Font · Clean ES6
   ========================================================================== */

var BTTasteCellarShared = (function () {
  var SVG_NS = 'http://www.w3.org/2000/svg';
  var SVG_TAGS = {
    svg: 1, path: 1, circle: 1, rect: 1, line: 1, polyline: 1, polygon: 1,
    g: 1, defs: 1, linearGradient: 1, radialGradient: 1, stop: 1, text: 1,
    tspan: 1, ellipse: 1, pattern: 1
  };

  var ROAST_STOPS = [
    { key: 'ultra-light', label: 'Ultra-Light', color: 'var(--roast-1, #C88A4B)' },
    { key: 'light',       label: 'Light',       color: 'var(--roast-2, #AD6D34)' },
    { key: 'medium-light',label: 'Med-Light',   color: 'var(--roast-3, #8B5022)' },
    { key: 'medium',      label: 'Medium',      color: 'var(--roast-4, #693917)' },
    { key: 'medium-dark', label: 'Med-Dark',    color: 'var(--roast-5, #47250F)' },
    { key: 'dark',        label: 'Dark',        color: 'var(--roast-6, #2B1609)' }
  ];

  var VESSELS_5 = [
    { key: 'preheated_ceramic', label: 'Preheated Mug',      kMin: 0.048, dropC: 4.0 },
    { key: 'unpreheated_mug',   label: 'Ceramic Mug',        kMin: 0.056, dropC: 9.5 },
    { key: 'glass_carafe',      label: 'Carafe',             kMin: 0.068, dropC: 5.5 },
    { key: 'travel_mug_open',   label: 'Travel Mug Lid Off', kMin: 0.034, dropC: 2.2 },
    { key: 'double_wall',       label: 'Double-Wall',        kMin: 0.022, dropC: 2.5 },
    { key: 'travel_mug',        label: 'Travel Mug Sealed',  kMin: 0.011, dropC: 1.8 }
  ];

  var METHOD_NAMES = {
    v60: 'Hario V60',
    origami: 'Origami Dripper',
    kalita: 'Kalita Wave',
    orea: 'Orea Brewer',
    pulsar: 'NextLevel Pulsar',
    chemex: 'Chemex',
    nel: 'Nel Woodneck',
    drip: 'Auto Drip',
    aiden: 'Fellow Aiden',
    xbloom: 'xBloom Studio',
    switch: 'Hario Switch',
    clever: 'Clever Dripper',
    aeropress: 'AeroPress',
    siphon: 'Vacuum Siphon',
    press: 'French Press',
    turkish: 'Turkish Cezve',
    phin: 'Vietnamese Phin',
    cold: 'Cold Brew',
    cold_drip: 'Kyoto Cold Drip',
    espresso: 'Espresso',
    lever_espresso: 'Lever Espresso',
    moka: 'Moka Pot',
    philips5500: 'Philips 5500',
    pod: 'Pod / Capsule',
    instant: 'Specialty Instant'
  };

  /* 3-Tier Flavor Lexicon Map for Blind Scratch Foil Match % & Note Explorer */
  var WCR_LEXICON_FAMILIES = [
    {
      family: 'Fruity & Berry',
      groups: [
        { sub: 'Stone Fruit', notes: ['White Peach', 'Yellow Peach', 'Apricot', 'Nectarine', 'Plum', 'Cherry'] },
        { sub: 'Berry',       notes: ['Blueberry', 'Blackberry', 'Raspberry', 'Ripe Strawberry', 'Red Currant', 'Cranberry'] },
        { sub: 'Citrus',      notes: ['Bergamot', 'Meyer Lemon', 'Lemon Zest', 'Sweet Orange', 'Blood Orange', 'Mandarin', 'Grapefruit', 'Lime'] },
        { sub: 'Tropical & Pomme', notes: ['Mango', 'Pineapple', 'Passionfruit', 'Papaya', 'Lychee', 'Honeycrisp Apple', 'Green Apple', 'Pear', 'Grape'] }
      ]
    },
    {
      family: 'Floral & Tea',
      groups: [
        { sub: 'White Floral', notes: ['Jasmine', 'Orange Blossom', 'Honeysuckle', 'Elderflower'] },
        { sub: 'Botanical Tea', notes: ['Rosehip', 'Hibiscus', 'Lavender', 'Chamomile', 'Black Tea', 'Earl Grey', 'Oolong'] }
      ]
    },
    {
      family: 'Sweet & Caramel',
      groups: [
        { sub: 'Caramelized', notes: ['Caramel', 'Brown Sugar', 'Panela', 'Molasses', 'Maple Syrup', 'Butterscotch', 'Toffee'] },
        { sub: 'Honey & Vanilla', notes: ['Wildflower Honey', 'Honey', 'Vanilla', 'Marshmallow', 'Sweet Cream', 'Nougat'] }
      ]
    },
    {
      family: 'Cocoa & Nutty',
      groups: [
        { sub: 'Chocolate',   notes: ['Milk Chocolate', 'Dark Chocolate', 'Dark Cocoa', '70% Cacao', 'Cocoa Nib', 'Fudge'] },
        { sub: 'Nut & Grain', notes: ['Roasted Hazelnut', 'Toasted Almond', 'Pecan', 'Walnut', 'Peanut', 'Graham Cracker', 'Malt'] }
      ]
    },
    {
      family: 'Spice & Roast',
      groups: [
        { sub: 'Warm Spice',  notes: ['Cinnamon', 'Cardamom', 'Clove', 'Nutmeg', 'Allspice', 'Anise'] },
        { sub: 'Roast & Wood',notes: ['Cedar', 'Pipe Tobacco', 'Smoky', 'Roasted', 'Earthy'] }
      ]
    }
  ];

  var _noteIndex = null;
  function getNoteIndex() {
    if (_noteIndex) return _noteIndex;
    _noteIndex = Object.create(null);
    WCR_LEXICON_FAMILIES.forEach(function (fam) {
      fam.groups.forEach(function (grp) {
        grp.notes.forEach(function (nt) {
          _noteIndex[nt.toLowerCase()] = { canonical: nt, sub: grp.sub, family: fam.family };
        });
      });
    });
    return _noteIndex;
  }

  function classifyFlavorWord(rawWord) {
    var w = String(rawWord || '').trim();
    if (!w) return null;
    var low = w.toLowerCase();
    var idx = getNoteIndex();
    if (idx[low]) return idx[low];
    var keys = Object.keys(idx);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (low.indexOf(k) >= 0 || k.indexOf(low) >= 0) return idx[k];
    }
    if (/peach|apricot|plum|nectarine|cherry|stone/.test(low)) return { canonical: w, sub: 'Stone Fruit', family: 'Fruity & Berry' };
    if (/berry|currant|straw|rasp|blueb/.test(low)) return { canonical: w, sub: 'Berry', family: 'Fruity & Berry' };
    if (/lemon|lime|orange|citrus|grapefruit|bergamot|yuzu|tangerine/.test(low)) return { canonical: w, sub: 'Citrus', family: 'Fruity & Berry' };
    if (/apple|pear|mango|pineapple|tropical|melon|guava|lychee|grape|fig|raisin/.test(low)) return { canonical: w, sub: 'Tropical & Pomme', family: 'Fruity & Berry' };
    if (/jasmin|floral|blossom|rose|hibiscus|tea|earl|lavender/.test(low)) return { canonical: w, sub: 'White Floral', family: 'Floral & Tea' };
    if (/caramel|sugar|honey|vanilla|maple|toffee|molasses|panela|sweet/.test(low)) return { canonical: w, sub: 'Caramelized', family: 'Sweet & Caramel' };
    if (/choc|cocoa|cacao|mocha|fudge/.test(low)) return { canonical: w, sub: 'Chocolate', family: 'Cocoa & Nutty' };
    if (/nut|almond|hazel|pecan|walnut|graham|malt|biscuit/.test(low)) return { canonical: w, sub: 'Nut & Grain', family: 'Cocoa & Nutty' };
    if (/spice|cinnamon|clove|cardamom|cedar|smok|roast/.test(low)) return { canonical: w, sub: 'Warm Spice', family: 'Spice & Roast' };
    return { canonical: w, sub: 'Personal Note', family: 'Specialty' };
  }

  function domH(tag, props) {
    var kids = Array.prototype.slice.call(arguments, 2);
    if (typeof h === 'function') {
      return h.apply(null, [tag, props].concat(kids));
    }
    var t = String(tag || 'div');
    var isSvg = !!SVG_TAGS[t];
    var el = isSvg ? document.createElementNS(SVG_NS, t) : document.createElement(t);
    if (props && typeof props === 'object') {
      Object.keys(props).forEach(function (k) {
        var v = props[k];
        if (v == null || v === false) return;
        if (k === 'class' || k === 'className') {
          if (isSvg) el.setAttribute('class', String(v));
          else el.className = String(v);
        } else if (k === 'text') {
          el.textContent = String(v);
        } else if (k === 'html' || k === 'innerHTML') {
          el.innerHTML = String(v);
        } else if (k === 'value' && !isSvg) {
          el.value = String(v);
        } else if (k.indexOf('on') === 0 && typeof v === 'function') {
          el.addEventListener(k.slice(2).toLowerCase(), v);
        } else if (v === true) {
          if (!isSvg && (k === 'disabled' || k === 'checked' || k === 'hidden' || k === 'selected' || k === 'readOnly')) {
            el[k] = true;
          } else {
            el.setAttribute(k, '');
          }
        } else {
          el.setAttribute(k, String(v));
        }
      });
    }
    function addKid(c) {
      if (c == null || c === false || c === true) return;
      if (Array.isArray(c)) { c.forEach(addKid); return; }
      if (c.nodeType) el.appendChild(c);
      else el.appendChild(document.createTextNode(String(c)));
    }
    kids.forEach(addKid);
    return el;
  }

  function clamp(v, lo, hi) {
    var n = +v;
    if (!isFinite(n)) return lo;
    return Math.max(lo, Math.min(hi, n));
  }

  function fmtMmSs(sec) {
    var s = Math.max(0, Math.round(+sec || 0));
    var mm = Math.floor(s / 60);
    var ss = s % 60;
    return (mm < 10 ? '0' + mm : String(mm)) + ':' + (ss < 10 ? '0' + ss : String(ss));
  }

  function humanMethodName(rawMethodOrKey) {
    var raw = String(rawMethodOrKey || 'v60').trim();
    var low = raw.toLowerCase();
    if (METHOD_NAMES[low]) return METHOD_NAMES[low];
    var resolved = (typeof resolveMethod === 'function') ? resolveMethod(low) : '';
    if (resolved && METHOD_NAMES[resolved]) return METHOD_NAMES[resolved];
    return raw || 'Hario V60';
  }

  function buildGoldSealSvg(sizePx) {
    var sz = sizePx || 24;
    var wrap = domH('span', { class: 'bt-ico', 'aria-hidden': 'true', style: 'display:inline-flex;align-items:center' });
    wrap.innerHTML = '<svg viewBox="0 0 48 48" width="' + sz + '" height="' + sz + '" focusable="false">' +
      '<circle cx="24" cy="24" r="21" fill="#F2AE4B" stroke="#9A6B16" stroke-width="2.2"/>' +
      '<circle cx="24" cy="24" r="16.5" fill="none" stroke="#FFFDF9" stroke-width="1.3" stroke-dasharray="2.5 2"/>' +
      '<path d="M16.5 24.5 L21.5 29.5 L32 18.5" fill="none" stroke="#1F1712" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>';
    return wrap;
  }

  function getShell() {
    return (typeof window !== 'undefined' && window.BTShell) ? window.BTShell : null;
  }

  function getApp() {
    var sh = getShell();
    if (typeof app !== 'undefined' && app && typeof app === 'object') return app;
    if (sh && sh.app) return sh.app;
    if (typeof window !== 'undefined') {
      window._btFallbackApp = window._btFallbackApp || {
        activeTab: 'brew',
        brewStep: 'taste',
        tabSegments: { brew: 'studio', cellar: 'shelf' },
        coffee: { id: 'cf_1', name: '', roaster: '', roast: 'light', process: 'washed', roast_date: '', bag_notes: '' },
        brew: { method: 'v60', dose: 15, water: 250, ratio: 16.7, tempF: 200, tempC: 93, grindUm: 550, grinderKey: 'comandante_c40' },
        prefs: { tempUnit: 'F', toolModes: { refractometer: 'optional', scale: 'optional' }, gear: {} }
      };
      return window._btFallbackApp;
    }
    return { coffee: {}, brew: {}, prefs: { gear: {} } };
  }

  function getState() {
    var sh = getShell();
    if (typeof state !== 'undefined' && state && typeof state === 'object') return state;
    if (sh && sh.state) return sh.state;
    if (typeof window !== 'undefined') {
      window._btFallbackState = window._btFallbackState || { quick: {}, words: {}, cva: {}, desc: {}, vs: {} };
      return window._btFallbackState;
    }
    return { quick: {}, words: {}, cva: {}, desc: {}, vs: {} };
  }

  function btToolModeSafe(toolKey) {
    try {
      if (typeof btToolMode === 'function') return btToolMode(toolKey);
      var sh = getShell();
      if (sh && typeof sh.btToolMode === 'function') return sh.btToolMode(toolKey);
      var a = getApp();
      var tm = a && a.prefs && a.prefs.toolModes;
      if (tm && tm[toolKey]) return tm[toolKey];
    } catch (_) {}
    return 'optional';
  }

  function experienceLensSafe() {
    try {
      var sl = (typeof BTScienceLens !== 'undefined' && BTScienceLens) ? BTScienceLens : (typeof window !== 'undefined' ? window.BTScienceLens : null);
      if (sl) {
        if (typeof sl.level === 'function') {
          var lv = sl.level();
          if (lv === 'starter' || lv === 'new') return 'starter';
          if (lv === 'scientist' || lv === 'expert' || lv === 'xray') return 'scientist';
          return 'comfy';
        }
        if (typeof sl.mode === 'function') {
          var m = sl.mode();
          if (m === 'xray' || m === 'scientist') return 'scientist';
          if (m === 'surface' && getApp().prefs && getApp().prefs.level === 'new') return 'starter';
        }
      }
      var a = getApp();
      var pLv = a && a.prefs && (a.prefs.level || a.prefs.scienceLens);
      if (pLv === 'new' || pLv === 'starter') return 'starter';
      if (pLv === 'expert' || pLv === 'scientist' || pLv === 'xray') return 'scientist';
    } catch (_) {}
    return 'comfy';
  }

  function iconEl(name, opts) {
    try {
      var bti = (typeof BTIcons !== 'undefined' && BTIcons) ? BTIcons : (typeof window !== 'undefined' ? window.BTIcons : null);
      if (bti && typeof bti.el === 'function') return bti.el(name || 'brew', opts || { size: 18 });
      if (bti && typeof bti.svg === 'function') {
        var w = domH('span', { class: 'bt-ico', 'aria-hidden': 'true' });
        w.innerHTML = bti.svg(name || 'brew', opts || { size: 18 });
        return w.firstElementChild || w;
      }
    } catch (_) {}
    return domH('span', { class: 'bt-ico', 'aria-hidden': 'true' });
  }

  function haptic(kind) {
    try {
      var bh = (typeof window !== 'undefined' && window.BTHaptics) ? window.BTHaptics : null;
      if (bh && typeof bh[kind] === 'function') bh[kind]();
      else if (bh && typeof bh.tick === 'function') bh.tick();
    } catch (_) {}
  }

  function toastSafe(msg, opts) {
    try {
      var sh = getShell();
      if (typeof toast === 'function') toast(msg, opts);
      else if (sh && typeof sh.toast === 'function') sh.toast(msg, opts);
    } catch (_) {}
  }

  function saveDraftSafe() {
    try {
      var sh = getShell();
      if (typeof scheduleDraft === 'function') scheduleDraft();
      else if (sh && typeof sh.scheduleDraft === 'function') sh.scheduleDraft();
    } catch (_) {}
  }

  function rerenderSafe() {
    try {
      var sh = getShell();
      if (typeof render === 'function') render();
      else if (sh && typeof sh.render === 'function') sh.render();
    } catch (_) {}
  }

  /* Navigate without pre-mutating app.activeTab/brewStep so BTShell._navHistoryStack records true origin! */
  function navGo(routeOrTab, payload) {
    try {
      var sh = getShell();
      if (typeof go === 'function') return go(routeOrTab, payload);
      if (sh && typeof sh.go === 'function') return sh.go(routeOrTab, payload);
      var a = getApp();
      var k = String(routeOrTab || 'brew').toLowerCase();
      if (k === 'cellar' || k === 'shops' || k === 'history' || k === 'prices') {
        a.activeTab = 'cellar';
      } else if (k === 'palate' || k === 'prefs' || k === 'preferences') {
        a.activeTab = 'palate';
      } else if (k === 'timer') {
        a.activeTab = 'brew'; a.brewStep = 'timer';
      } else if (k === 'taste' || k === 'tasting' || k === 'perfect') {
        a.activeTab = 'brew'; a.brewStep = 'taste';
      } else if (k === 'brew' || k === 'recipe') {
        a.activeTab = 'brew'; a.brewStep = 'brew';
      } else if (k === 'method') {
        a.activeTab = 'brew'; a.brewStep = 'method';
      } else if (k === 'coffee') {
        a.activeTab = 'brew'; a.brewStep = 'coffee';
      } else if (k === 'door') {
        a.activeTab = 'brew'; a.brewStep = 'door';
      }
      rerenderSafe();
    } catch (_) {}
  }

  function canGoBackSafe() {
    try {
      var sh = getShell();
      if (sh && typeof sh.canGoBack === 'function') return !!sh.canGoBack();
    } catch (_) {}
    return false;
  }

  function goBackSafe(fallbackRoute) {
    try {
      var sh = getShell();
      if (sh && typeof sh.canGoBack === 'function' && sh.canGoBack() && typeof sh.goBack === 'function') {
        return sh.goBack();
      }
      if (typeof goBack === 'function' && sh && typeof sh.canGoBack === 'function' && sh.canGoBack()) {
        return goBack();
      }
    } catch (_) {}
    if (fallbackRoute) return navGo(fallbackRoute);
    return false;
  }

  var _localSheets = {};

  function openSheetSafe(sheetKey, payload, opts) {
    try {
      var sh = getShell();
      if (sh && typeof sh.openSheet === 'function') return sh.openSheet(sheetKey, payload, opts);
      if (typeof BTSheet !== 'undefined' && BTSheet && typeof BTSheet.open === 'function') {
        return BTSheet.open(sheetKey, payload, opts);
      }
    } catch (_) {}
  }

  function closeSheetSafe() {
    try {
      var sh = getShell();
      if (sh && typeof sh.closeSheet === 'function') return sh.closeSheet();
      if (typeof BTSheet !== 'undefined' && BTSheet && typeof BTSheet.close === 'function') return BTSheet.close();
    } catch (_) {}
  }

  function registerSheetSafe(key, renderFn, meta) {
    _localSheets[key] = renderFn;
    var sh = getShell();
    if (sh && typeof sh.registerSheet === 'function') {
      sh.registerSheet(key, function (hostOrPayload, maybePayload) {
        var host = (hostOrPayload && hostOrPayload.nodeType === 1) ? hostOrPayload : ((maybePayload && maybePayload.nodeType === 1) ? maybePayload : null);
        var pl = (hostOrPayload && !hostOrPayload.nodeType) ? hostOrPayload : (maybePayload && !maybePayload.nodeType ? maybePayload : {});
        var built = renderFn(host, pl);
        if (host && built && built !== host && built.nodeType === 1 && built.parentNode !== host) {
          host.textContent = '';
          host.appendChild(built);
        }
        return built;
      }, meta);
    }
  }

  function registerTabSafe(key, renderFn) {
    var sh = getShell();
    if (sh && typeof sh.registerTab === 'function') {
      sh.registerTab(key, function (hostOrPayload, maybePayload) {
        var host = (hostOrPayload && hostOrPayload.nodeType === 1) ? hostOrPayload : ((maybePayload && maybePayload.nodeType === 1) ? maybePayload : null);
        var pl = (hostOrPayload && !hostOrPayload.nodeType) ? hostOrPayload : (maybePayload && !maybePayload.nodeType ? maybePayload : {});
        var built = renderFn(host, pl);
        if (host && built && built !== host && built.nodeType === 1 && built.parentNode !== host) {
          host.textContent = '';
          host.appendChild(built);
        }
        return built;
      });
    }
  }

  function registerRouteSafe(key, fn) {
    var sh = getShell();
    if (sh && typeof sh.registerRoute === 'function') sh.registerRoute(key, fn);
  }

  function isoDaysAgo(daysBack) {
    var d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() - Math.max(0, Math.round(+daysBack || 0)));
    var p = function (n) { return String(n).padStart(2, '0'); };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }

  function daysSinceIso(isoStr) {
    if (!isoStr || !/^\d{4}-\d{2}-\d{2}/.test(String(isoStr).trim())) return null;
    var d = new Date(String(isoStr).trim().slice(0, 10) + 'T12:00:00');
    if (isNaN(d.getTime())) return null;
    var now = new Date();
    now.setHours(12, 0, 0, 0);
    return Math.max(0, Math.round((now.getTime() - d.getTime()) / 86400000));
  }

  function roastColorFor(roastOrAgtron) {
    var s = String(roastOrAgtron || '').toLowerCase().trim();
    for (var i = 0; i < ROAST_STOPS.length; i++) {
      if (ROAST_STOPS[i].key === s || ROAST_STOPS[i].label.toLowerCase() === s) return ROAST_STOPS[i].color;
    }
    if (s.indexOf('ultra') >= 0 || s.indexOf('nordic') >= 0) return ROAST_STOPS[0].color;
    if (s.indexOf('med') >= 0 && s.indexOf('light') >= 0) return ROAST_STOPS[2].color;
    if (s.indexOf('light') >= 0) return ROAST_STOPS[1].color;
    if (s.indexOf('med') >= 0 && s.indexOf('dark') >= 0) return ROAST_STOPS[4].color;
    if (s.indexOf('dark') >= 0 || s.indexOf('french') >= 0) return ROAST_STOPS[5].color;
    return ROAST_STOPS[3].color;
  }

  function getHistoryObjs() {
    try {
      var st = (typeof window !== 'undefined' && window.BTStorage) ? window.BTStorage : null;
      if (st && typeof st.getHistory === 'function') {
        var hObj = st.getHistory();
        if (Array.isArray(hObj)) return hObj;
        if (hObj && Array.isArray(hObj.objs)) return hObj.objs;
      }
    } catch (_) {}
    return [];
  }

  function isIsoDateStr(v) {
    return /^\d{4}-\d{2}(?:-\d{2})?$/.test(String(v || '').trim());
  }

  function normalizePriceBag(raw, idx) {
    if (!raw || typeof raw !== 'object') return null;
    var coffee = String(raw.coffee || raw.name || raw.coffee_name || '').trim();
    if (!coffee) return null;
    var roaster = String(raw.roaster || '').trim();
    var size = parseFloat(raw.size != null ? raw.size : (raw.grams != null ? raw.grams : (raw.bag_weight_g != null ? raw.bag_weight_g : 250)));
    if (!(size > 0 && isFinite(size))) size = 250;
    var unit = String(raw.unit || (raw.kind === 'pods' ? 'pods' : 'g')).trim().toLowerCase();
    if (['g', 'kg', 'oz', 'lb', 'lbs', 'pods'].indexOf(unit) < 0) unit = 'g';
    if (unit === 'lbs') unit = 'lb';
    var price = parseFloat(raw.price != null ? raw.price : 20);
    if (!(price > 0 && isFinite(price))) price = 20;
    var rawSym = String(raw.sym || raw.currency || '$').trim();
    var symMap = { USD: '$', '$': '$', EUR: '\u20AC', '\u20AC': '\u20AC', GBP: '\u00A3', '\u00A3': '\u00A3', CAD: 'CA$', 'CA$': 'CA$', AUD: 'A$', 'A$': 'A$' };
    var codeMap = { '$': 'USD', USD: 'USD', '\u20AC': 'EUR', EUR: 'EUR', '\u00A3': 'GBP', GBP: 'GBP', 'CA$': 'CAD', CAD: 'CAD', 'A$': 'AUD', AUD: 'AUD' };
    var sym = symMap[rawSym] || rawSym.slice(0, 3) || '$';
    var currency = String(codeMap[String(raw.currency || rawSym).trim()] || raw.currency || sym).trim().slice(0, 6) || 'USD';
    var rawRoastField = String(raw.roast || '').trim();
    var roastDate = isIsoDateStr(rawRoastField) ? rawRoastField : (isIsoDateStr(raw.roast_date) ? String(raw.roast_date).trim() : (isIsoDateStr(raw.rdate) ? String(raw.rdate).trim() : ''));
    var rlevelRaw = String(raw.rlevel || raw.roast_level || (!isIsoDateStr(rawRoastField) ? rawRoastField : '') || '').trim().toLowerCase();
    var rlevel = (typeof resolveRoast === 'function' ? resolveRoast(rlevelRaw) : '') || (['ultra-light', 'light', 'medium-light', 'medium', 'medium-dark', 'dark'].indexOf(rlevelRaw) >= 0 ? rlevelRaw : (rlevelRaw ? 'light' : ''));
    var date = isIsoDateStr(raw.date) ? String(raw.date).trim() : isoDaysAgo(0);
    var totalG = unit === 'pods' ? size : (typeof costGrams === 'function' ? costGrams(size, unit) : size * (unit === 'oz' ? 28.3495 : unit === 'lb' ? 453.592 : unit === 'kg' ? 1000 : 1));
    var remG = raw.rem_g != null && isFinite(+raw.rem_g) ? Math.max(0, Math.round(+raw.rem_g * 10) / 10) : Math.round(totalG * 10) / 10;

    var outBag = {
      id: String(raw.id || raw.coffee_id || ('bag_' + (idx != null ? idx : Date.now()))),
      coffee_id: String(raw.coffee_id || raw.id || ''),
      kind: raw.kind === 'pods' || unit === 'pods' ? 'pods' : 'bag',
      coffee: coffee,
      roaster: roaster,
      size: Math.round(size * 100) / 100,
      unit: unit,
      price: Math.round(price * 100) / 100,
      currency: currency,
      sym: sym,
      rlevel: rlevel,
      roast: roastDate,
      date: date,
      dose: raw.dose != null && +raw.dose > 0 ? +raw.dose : 15,
      cups: raw.cups != null && +raw.cups > 0 ? +raw.cups : 1,
      finished: isIsoDateStr(raw.finished) ? String(raw.finished).trim() : (raw.finished === 'yes' || raw.finished === true ? isoDaysAgo(0) : ''),
      city: String(raw.city || '').trim(),
      state: String(raw.state || '').trim(),
      notes: String(raw.notes || '').trim(),
      rem_g: remG,
      is_frozen: (raw.is_frozen === 'yes' || raw.is_frozen === true || raw.isFrozen === true) ? 'yes' : '',
      frozen_date: isIsoDateStr(raw.frozen_date) ? String(raw.frozen_date).trim() : '',
      tubes_json: raw.tubes_json || ''
    };
    var optBagNotes = String(raw.bag_notes || raw.bagNotes || '').trim();
    if (optBagNotes) outBag.bag_notes = optBagNotes;
    if (raw.origin) outBag.origin = String(raw.origin).trim();
    if (raw.region) outBag.region = String(raw.region).trim();
    if (raw.process) outBag.process = String(raw.process).trim();
    if (raw.varietal) outBag.varietal = String(raw.varietal).trim();
    if (raw.elevation_m) outBag.elevation_m = String(raw.elevation_m).trim();
    if (+raw.bag_weight_g > 0) outBag.bag_weight_g = +raw.bag_weight_g;
    return outBag;
  }

  function getNormalizedPrices() {
    try {
      var st = (typeof window !== 'undefined' && window.BTStorage) ? window.BTStorage : null;
      if (st && typeof st.getPrices === 'function') {
        var pr = st.getPrices();
        var rawList = Array.isArray(pr) ? pr : (pr && Array.isArray(pr.list) ? pr.list : []);
        var hadLegacy = false;
        var out = [];
        for (var i = 0; i < rawList.length; i++) {
          var item = rawList[i];
          if (item && (!item.coffee && item.name)) hadLegacy = true;
          var norm = normalizePriceBag(item, i);
          if (norm) out.push(norm);
        }
        if (hadLegacy && typeof st.savePrices === 'function') {
          try { st.savePrices(out); } catch (_) {}
        }
        return out;
      }
    } catch (_) {}
    return [];
  }

  function saveNormalizedPrices(list) {
    var clean = (Array.isArray(list) ? list : []).map(function (b, idx) {
      return normalizePriceBag(b, idx);
    }).filter(Boolean);
    try {
      var st = (typeof window !== 'undefined' && window.BTStorage) ? window.BTStorage : null;
      if (st && typeof st.savePrices === 'function') {
        st.savePrices(clean);
      }
    } catch (_) {}
    return clean;
  }

  function encodeRealQrSvg(payloadText, opts) {
    opts = opts || {};
    var txt = String(payloadText || '').trim() || 'bt1:empty';
    if (typeof encodeQrSvg === 'function') {
      try {
        return encodeQrSvg(txt, {
          size: opts.size || 176,
          margin: opts.margin != null ? opts.margin : 3,
          fg: opts.fg || '#1A1412',
          bg: opts.bg || '#FAF6F0',
          label: opts.label || 'BeanTelligence Scannable Brew Passport QR'
        });
      } catch (_) {}
    }
    if (typeof window !== 'undefined' && typeof window.encodeQrSvg === 'function') {
      try { return window.encodeQrSvg(txt, opts); } catch (_) {}
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 36" width="160" height="48" role="img" aria-label="Passport code"><rect width="120" height="36" rx="6" fill="#FAF6F0"/><text x="60" y="22" text-anchor="middle" font-size="10" fill="#1A1412">Copy BT-code below</text></svg>';
  }

  /* Newton Cooling Physics for Cup Cooling Timer (60 C Sweet Sip) */
  function computeGoldenSipState(cfg) {
    cfg = cfg || {};
    var vKey = cfg.vesselKey || 'preheated_ceramic';
    var vDef = VESSELS_5.find(function (v) { return v.key === vKey; }) || VESSELS_5[0];
    var massG = clamp(+cfg.bevMassG || 220, 25, 900);
    var elapsedMin = Math.max(0, (+cfg.elapsedS || 0) / 60);
    var tRoom = 22.0;
    var tPourFinish = Math.max(66.0, 84.0 - vDef.dropC);
    var kEff = vDef.kMin * Math.pow(220 / massG, 0.38) * (vKey === 'travel_mug' && cfg.lidOff ? 3.1 : 1.0);
    var tempC = tRoom + (tPourFinish - tRoom) * Math.exp(-kEff * elapsedMin);
    tempC = Math.round(clamp(tempC, 24.0, 86.0) * 10) / 10;
    var tempF = Math.round(tempC * 9 / 5 + 32);

    var secsToGolden = 0;
    if (tempC > 61.5 && kEff > 0.001) {
      var minNeeded = Math.log((tempC - tRoom) / (61.5 - tRoom)) / kEff;
      secsToGolden = Math.max(0, Math.round(minNeeded * 60));
    }
    var inGolden = tempC >= 54.5 && tempC <= 62.5;
    var crossed60 = tempC <= 60.5;
    var progressPct = tempC <= 61.5
      ? 100
      : clamp(Math.round(((tPourFinish - tempC) / Math.max(1, tPourFinish - 61.5)) * 100), 6, 99);

    var lidTip = (vKey === 'travel_mug' && !cfg.lidOff && tempC > 63.0)
      ? 'Sealed travel mug traps >149 \u00B0F heat for 20+ min \u2014 switch to Travel Mug Lid Off to cool 3\u00D7 faster!'
      : '';
    return {
      tempC: tempC,
      tempF: tempF,
      secsToGolden: secsToGolden,
      countdownMmSs: fmtMmSs(secsToGolden),
      progressPct: progressPct,
      zone: tempC > 62.5 ? 'hot' : (inGolden ? 'golden' : (tempC >= 42.0 ? 'clarity' : 'cool')),
      inGoldenSipWindow: inGolden,
      crossed60C: crossed60,
      lidTip: lidTip,
      vesselLabel: vDef.label,
      kMin: kEff,
      kPerSec: kEff / 60
    };
  }

  function ringGoldenSipBell() {
    try {
      var ta = (typeof window !== 'undefined' && window.BTTimerAudio) ? window.BTTimerAudio : null;
      if (ta) {
        if (typeof ta.unlock === 'function') ta.unlock();
        if (typeof ta.playGoldenSipBell === 'function') {
          ta.playGoldenSipBell();
          return true;
        }
        if (typeof ta.stepBell === 'function') {
          ta.stepBell();
          return true;
        }
      }
      var AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
      if (AC) {
        var ctx = window.__btFallbackGsCtx || (window.__btFallbackGsCtx = new AC());
        if (ctx.state === 'suspended') ctx.resume();
        var now = ctx.currentTime;
        [1046.5, 1567.98].forEach(function (freq, idx) {
          var osc = ctx.createOscillator();
          var g = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + idx * 0.08);
          g.gain.setValueAtTime(0.0001, now + idx * 0.08);
          g.gain.linearRampToValueAtTime(idx === 0 ? 0.11 : 0.06, now + idx * 0.08 + 0.012);
          g.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.08 + 0.95);
          osc.connect(g);
          g.connect(ctx.destination);
          osc.start(now + idx * 0.08);
          osc.stop(now + idx * 0.08 + 1.0);
        });
        return true;
      }
    } catch (_) {}
    return false;
  }

  function hasBottomDock() {
    if (typeof document === 'undefined') return false;
    var dock = document.getElementById('bottom-dock');
    if (!dock || dock.hidden) return false;
    var cs = (typeof window !== 'undefined' && window.getComputedStyle) ? window.getComputedStyle(dock) : null;
    if (cs && (cs.display === 'none' || cs.visibility === 'hidden')) return false;
    return dock.getClientRects().length > 0;
  }

  return {
    h: domH,
    clamp: clamp,
    fmtMmSs: fmtMmSs,
    hasBottomDock: hasBottomDock,
    humanMethodName: humanMethodName,
    buildGoldSealSvg: buildGoldSealSvg,
    ROAST_STOPS: ROAST_STOPS,
    VESSELS_5: VESSELS_5,
    WCR_LEXICON_FAMILIES: WCR_LEXICON_FAMILIES,
    classifyFlavorWord: classifyFlavorWord,
    getShell: getShell,
    getApp: getApp,
    getState: getState,
    btToolModeSafe: btToolModeSafe,
    experienceLensSafe: experienceLensSafe,
    iconEl: iconEl,
    haptic: haptic,
    toastSafe: toastSafe,
    saveDraftSafe: saveDraftSafe,
    rerenderSafe: rerenderSafe,
    navGo: navGo,
    canGoBackSafe: canGoBackSafe,
    goBackSafe: goBackSafe,
    openSheetSafe: openSheetSafe,
    closeSheetSafe: closeSheetSafe,
    registerSheetSafe: registerSheetSafe,
    registerTabSafe: registerTabSafe,
    registerRouteSafe: registerRouteSafe,
    isoDaysAgo: isoDaysAgo,
    daysSinceIso: daysSinceIso,
    roastColorFor: roastColorFor,
    getHistoryObjs: getHistoryObjs,
    normalizePriceBag: normalizePriceBag,
    getNormalizedPrices: getNormalizedPrices,
    saveNormalizedPrices: saveNormalizedPrices,
    encodeRealQrSvg: encodeRealQrSvg,
    computeGoldenSipState: computeGoldenSipState,
    ringGoldenSipBell: ringGoldenSipBell
  };
})();

if (typeof window !== 'undefined') {
  window.BTTasteCellarShared = BTTasteCellarShared;
  if (!window.BTBrewCellarShared) window.BTBrewCellarShared = BTTasteCellarShared;
}

/* ==========================================================================
   STEP 5 ENGINE & UI: 06-postbrew-tasting-fix.js
   ========================================================================== */
(function () {
  var S = BTTasteCellarShared;
  var clamp = S.clamp;

  var BULLSEYE_RINGS = [
    { ring: 0, rMax: 0.20, sampleR: 0.00, shortLbl: 'Sweet Spot Bullseye',     name: 'Sweet Spot Bullseye',     detail: 'Balanced \u2014 Ready to Lock Gold Recipe!' },
    { ring: 1, rMax: 0.48, sampleR: 0.34, shortLbl: 'Close \u2014 Tiny Tweak', name: 'Close \u2014 Tiny Tweak', detail: 'Gentle 1-click or small temp tweak' },
    { ring: 2, rMax: 0.76, sampleR: 0.62, shortLbl: 'Clearly Off',             name: 'Clearly Off',             detail: 'Solid single-lever adjustment' },
    { ring: 3, rMax: 1.50, sampleR: 0.90, shortLbl: 'Needs Rescue',            name: 'Needs Rescue',            detail: 'Full rescue step' }
  ];

  var GUIDED_DIMS = [
    {
      key: 'acidity',
      colInt: 'acidity_intensity',
      qKey: 'acidity',
      label: 'Acidity (Fruit Brightness)',
      desc: 'Lively fruit snap like peach, berry, or citrus \u2014 not sour stomach acid!',
      anchors: ['1 Soft / Apple', '3 Juicy Peach / Orange', '5 Zesty Lemon'],
      stepLabels: ['Muted', 'Soft', 'Balanced', 'Bright', 'Vivid']
    },
    {
      key: 'sweetness',
      colInt: 'sweetness_intensity',
      qKey: 'sweetness',
      label: 'Sweetness',
      desc: 'Natural honey, caramel, or ripe-fruit smoothness on your tongue.',
      anchors: ['1 Subtle / Dry', '3 Toasted Almond', '5 Rich Caramel / Honey'],
      stepLabels: ['Dry', 'Subtle', 'Round', 'Sweet', 'Caramel']
    },
    {
      key: 'bitterness',
      colInt: 'bitterness_intensity',
      qKey: 'taste',
      label: 'Bitterness',
      desc: 'Dark chocolate, cocoa nib, or roasted edge toward the back of the tongue.',
      anchors: ['1 None / Clean', '3 Smooth Dark Chocolate', '5 Harsh 85% Cacao / Pith'],
      stepLabels: ['None', 'Light', 'Cocoa', 'Dark', 'Harsh']
    },
    {
      key: 'body',
      colInt: 'body_intensity',
      qKey: 'body',
      label: 'Strength / Body',
      desc: 'Weight and texture on your tongue: light tea vs skim milk vs rich cream.',
      anchors: ['1 Light Tea / Skim', '3 Smooth Whole Milk', '5 Velvety Syrup'],
      stepLabels: ['Watery', 'Silky', 'Balanced', 'Creamy', 'Syrupy']
    },
    {
      key: 'finish',
      colInt: 'astringency_intensity',
      qKey: 'aftertaste',
      label: 'Finish (Aftertaste)',
      desc: 'How clean and sweet vs dry or mouth-puckering the flavor lingers after swallowing.',
      anchors: ['1 Crisp & Clean', '3 Lingering Sweet', '5 Dry / Puckering'],
      stepLabels: ['Short', 'Crisp', 'Clean', 'Lingering', 'Dry / Harsh']
    }
  ];

  var CVA_SECTIONS_145 = [
    {
      key: 'fragrance',
      title: 'Fragrance \u2014 Dry grounds',
      label: 'Fragrance (Dry Grounds)',
      desc: 'Smell freshly ground coffee before water.',
      icon: 'cva-fragrance',
      clip: 'cva_fragrance',
      skippable: true
    },
    {
      key: 'aroma',
      title: 'Aroma \u2014 Wet grounds & steam',
      label: 'Aroma (Wet Steam)',
      desc: 'Smell steam from crust and poured cup.',
      icon: 'cva-aroma',
      clip: 'cva_aroma',
      skippable: true
    },
    {
      key: 'flavor',
      title: 'Flavor \u2014 Overall taste picture',
      label: 'Flavor',
      desc: 'What the cup tastes like in the mouth.',
      icon: 'cva-flavor',
      clip: 'cva_flavor',
      skippable: false
    },
    {
      key: 'aftertaste',
      title: 'Aftertaste \u2014 Lingering finish',
      label: 'Aftertaste',
      desc: 'Pleasant honey finish or dry bitterness?',
      icon: 'cva-aftertaste',
      clip: 'cva_aftertaste',
      skippable: false
    },
    {
      key: 'acidity',
      title: 'Acidity \u2014 Brightness vs sour',
      label: 'Acidity',
      desc: 'Crisp citrus sparkle or unpleasant sourness?',
      icon: 'cva-acidity',
      clip: 'cva_acidity',
      skippable: false
    },
    {
      key: 'sweetness',
      title: 'Sweetness \u2014 Natural sugars',
      label: 'Sweetness',
      desc: 'Natural honey/caramel roundness without sugar.',
      icon: 'cva-sweetness',
      clip: 'cva_sweetness',
      skippable: false
    },
    {
      key: 'mouthfeel',
      title: 'Mouthfeel \u2014 Body & texture',
      label: 'Mouthfeel (Body)',
      desc: 'Light tea, silky honey, or heavy velvety cream.',
      icon: 'cva-body',
      clip: 'cva_mouthfeel',
      skippable: false
    },
    {
      key: 'overall',
      title: 'Overall \u2014 Personal enjoyment',
      label: 'Overall',
      desc: 'Your overall impression of harmony (1\u20139).',
      icon: 'cva-overall',
      clip: 'cva_overall',
      skippable: false
    }
  ];
  var CVA_ATTRS = CVA_SECTIONS_145;

  var QUICK_FLAVOR_CHIPS = [
    'White Peach', 'Bergamot', 'Jasmine', 'Blueberry', 'Sweet Orange',
    'Honeycrisp Apple', 'Caramel', 'Wildflower Honey', 'Milk Chocolate',
    'Dark Cocoa', 'Roasted Hazelnut', 'Black Tea'
  ];

  var FIX_WHEEL_145 = [
    { key: 'great',  sym: 'great',  label: 'Just Right!',                 hint: 'Sweet, clean & balanced cup',        icon: 'fix-dialed', clip: 'fix_great',  x: 0.00,  y: 0.00,  defStars: 4.75, featured: true },
    { key: 'sour',   sym: 'sour',   label: 'Sour / Sharp',                hint: 'Bright lemon bite \u2192 extract more', icon: 'fix-sour',   clip: 'fix_sour',   x: -0.45, y: 0.00,  defStars: 3.50 },
    { key: 'bitter', sym: 'bitter', label: 'Bitter / Dry',                hint: 'Harsh cocoa/ash \u2192 pull back',   icon: 'fix-bitter', clip: 'fix_bitter', x: 0.45,  y: 0.00,  defStars: 3.50 },
    { key: 'weak',   sym: 'weak',   label: 'Too Weak / Watery',           hint: 'Tea-thin or hollow \u2192 tighter ratio', icon: 'fix-weak',   clip: 'fix_weak',   x: 0.00,  y: -0.52, defStars: 3.25 },
    { key: 'strong', sym: 'strong', label: 'Too Strong / Heavy',          hint: 'Syrupy/intense \u2192 widen ratio',  icon: 'fix-strong', clip: 'fix_strong', x: 0.00,  y: 0.52,  defStars: 3.50 },
    { key: 'uneven', sym: 'uneven', label: 'Both Sour & Bitter (Uneven)', hint: 'Channeling \u2192 even pour & calm', icon: 'fix-uneven', clip: 'fix_uneven', x: 0.55,  y: -0.45, defStars: 2.75, fullSpan: true }
  ];

  var EXTRA_SYMPTOM_META = {
    dry:   { sym: 'dry',   label: 'Dry / Papery',    hint: 'Tongue-coating dryness from late bitter tannins', icon: 'fix-dry',   clip: 'fix_dry',   x: 0.48, y: 0.12 },
    muddy: { sym: 'muddy', label: 'Muddy / Choked',  hint: 'Sludgy bed stalled late in the drawdown',         icon: 'fix-muddy', clip: 'fix_muddy', x: 0.40, y: 0.35 }
  };

  var QUICK_TASTE_SHORTCUTS = FIX_WHEEL_145;

  function getDifficultySafe() {
    try {
      var sh = S.getShell();
      if (sh && typeof sh.getDifficulty === 'function') return sh.getDifficulty();
      var a = S.getApp();
      var lv = a && a.prefs && (a.prefs.difficulty || a.prefs.level);
      if (lv === 'beginner' || lv === 'new' || lv === 'starter') return 'beginner';
      if (lv === 'expert' || lv === 'scientist' || lv === 'xray') return 'expert';
    } catch (_) {}
    return 'moderate';
  }

  function getCuppingSettingSafe() {
    try {
      var sh = S.getShell();
      if (sh && typeof sh.getCuppingSetting === 'function') return sh.getCuppingSetting();
      var a = S.getApp();
      if (a && a.prefs && a.prefs.cuppingMode === 'fast-only') return 'fast-only';
    } catch (_) {}
    return 'fast-and-cupping';
  }

  function buildOverviewSafe(screenKey, opts) {
    try {
      var sh = S.getShell();
      if (sh && typeof sh.buildScreenOverviewCard === 'function') {
        return sh.buildScreenOverviewCard(screenKey, opts || { compact: true, inlineMascot: true });
      }
    } catch (_) {}
    return null;
  }

  function buildFieldHelpSafe(clipId, opts) {
    try {
      var sh = S.getShell();
      if (sh && typeof sh.buildFieldHelpButton === 'function') {
        return sh.buildFieldHelpButton(clipId, opts || {});
      }
    } catch (_) {}
    return null;
  }

  function beanjaminAnimElSafe(poseKey, opts) {
    try {
      if (typeof window !== 'undefined' && window.BTBeanjaminAnim && typeof window.BTBeanjaminAnim.el === 'function') {
        return window.BTBeanjaminAnim.el(poseKey || 'talk', opts || { size: 72, medallion: true });
      }
    } catch (_) {}
    return S.iconEl('beanjamin', { size: (opts && opts.size) || 64 });
  }

  function enforceSingleBeanjaminSafe(rootEl) {
    try {
      if (typeof window !== 'undefined' && window.BTBeanjaminAnim && typeof window.BTBeanjaminAnim.enforceSinglePerViewport === 'function') {
        window.BTBeanjaminAnim.enforceSinglePerViewport(rootEl);
      }
    } catch (_) {}
  }

  function bagCheck145(bean) {
    bean = bean || {};
    var dateRaw = String(bean.roast_date || '').trim();
    var dateUnk = !dateRaw || bean.dateUnsure === 'yes' || bean.roastDateUnsure === 'yes' || isStep5CoffeeUnknownVal(dateRaw);
    if (dateUnk) {
      return {
        status: 'unknown',
        badge: 'Unknown / Skipped',
        tone: 'is-muted',
        summary: 'Roast date not listed \u2014 freshness gate skipped safely without penalizing extraction.',
        ageDays: null,
        isFrozen: bean.is_frozen === 'yes'
      };
    }
    var days = S.daysSinceIso(dateRaw);
    if (bean.is_frozen === 'yes') {
      return {
        status: 'frozen',
        badge: 'Frozen Vault',
        tone: 'is-good',
        summary: 'Stored frozen \u2014 aromatics and CO2 degassing rate remain locked near peak freshness.',
        ageDays: days,
        isFrozen: true
      };
    }
    if (days != null && days <= 3) {
      return {
        status: 'very_fresh',
        badge: 'Day ' + days + ' (High CO2)',
        tone: 'is-warn',
        summary: 'Very fresh roast (Day ' + days + '): trapped CO2 repels water during bloom \u2014 give a full 45s bloom before jumping grind.',
        ageDays: days,
        isFrozen: false
      };
    }
    if (days != null && days <= 28) {
      return {
        status: 'peak',
        badge: 'Day ' + days + ' (Peak Window)',
        tone: 'is-good',
        summary: 'Peak flavor window (Day ' + days + '): clean bloom degassing and steady drawdown.',
        ageDays: days,
        isFrozen: false
      };
    }
    if (days != null && days <= 45) {
      return {
        status: 'aging',
        badge: 'Day ' + days + ' (Gentle Rest)',
        tone: 'is-gold',
        summary: 'Past peak (Day ' + days + '): tighter ratio or 1 click finer grind restores lost sweetness.',
        ageDays: days,
        isFrozen: false
      };
    }
    return {
      status: 'stale',
      badge: days != null ? ('Day ' + days + ' (Aged Bag)') : 'Older Bag',
      tone: 'is-warn',
      summary: 'Older roast (' + (days != null ? ('Day ' + days) : 'aged') + '): CO2 is depleted so flow runs fast; focus on tighter ratio & fresh water before big grind drops.',
      ageDays: days,
      isFrozen: false
    };
  }

  function applyWaterFirst145(a, sym) {
    var gear = (a && a.prefs && a.prefs.gear) || {};
    var wKey = String((a && a.brew && a.brew.waterKey) || gear.waterKey || (a && a.prefs && a.prefs.water) || '').toLowerCase();
    if (!wKey || wKey === 'filtered' || wKey === 'balanced' || wKey === 'sca') return '';
    if ((wKey.indexOf('hard') >= 0 || wKey.indexOf('tap') >= 0) && (sym === 'sour' || sym === 'weak' || sym === 'dry')) {
      return 'Water check: Tap / hard carbonate water buffers fruit acids flat and leaves chalky bitterness \u2014 switch to clean filtered water before chasing huge grind shifts.';
    }
    if ((wKey.indexOf('distilled') >= 0 || wKey.indexOf('ro') >= 0 || wKey.indexOf('soft') >= 0) && (sym === 'bitter' || sym === 'sour')) {
      return 'Water check: Pure RO / distilled water lacks magnesium/bicarbonate buffers, exaggerating sharp sour or hollow bitter notes.';
    }
    return '';
  }

  var FLAVOR_TAB_SHORT_LABELS = [
    'Fruity',
    'Floral & Tea',
    'Caramel & Sweet',
    'Chocolate & Nut',
    'Spice / Roast'
  ];

  function buildStarSvg(fillMode, sizePx) {
    var sz = sizePx || 22;
    var fillAttr = fillMode === 'full' ? 'currentColor' : 'none';
    var wrap = S.h('span', { class: 'bt-ico', 'aria-hidden': 'true', style: 'display:inline-flex;align-items:center;justify-content:center' });
    wrap.innerHTML = '<svg viewBox="0 0 24 24" width="' + sz + '" height="' + sz + '" focusable="false">' +
      '<path d="M12 2.4l2.9 5.9 6.5.95-4.7 4.58 1.11 6.47L12 17.25l-5.81 3.05 1.11-6.47L2.6 9.25l6.5-.95L12 2.4z" ' +
      'fill="' + fillAttr + '" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round"/></svg>';
    return wrap;
  }

  function likingWord9(v) {
    var n = Math.round(+v || 7);
    if (n >= 9) return 'Extraordinary';
    if (n === 8) return 'Great';
    if (n === 7) return 'Good';
    if (n === 6) return 'Pleasant';
    if (n === 5) return 'Okay';
    if (n === 4) return 'Fair';
    return 'Disliked';
  }

  function starTierWord(stars) {
    var s = +stars || 0;
    if (s >= 4.75) return 'Sweet Bullseye';
    if (s >= 4.5) return 'Exceptional';
    if (s >= 4.0) return 'Very Good';
    if (s >= 3.5) return 'Good';
    if (s >= 3.0) return 'Needs a Tweak';
    return 'Needs Adjustment';
  }

  function ringInfoForXY(dx, dy) {
    var r = Math.hypot(+dx || 0, +dy || 0);
    if (r <= 0.20) return Object.assign({ r: r }, BULLSEYE_RINGS[0]);
    if (r <= 0.48) return Object.assign({ r: r }, BULLSEYE_RINGS[1]);
    if (r <= 0.76) return Object.assign({ r: r }, BULLSEYE_RINGS[2]);
    return Object.assign({ r: r }, BULLSEYE_RINGS[3]);
  }

  function nonlinMag(u) {
    var c = clamp(+u || 0, -1, 1);
    var sg = c < 0 ? -1 : 1;
    var a = Math.abs(c);
    return sg * (0.35 * a + 0.65 * c * c);
  }

  function canonMethodForCupBrewGuard(raw) {
    var s = String(raw || '').toLowerCase().trim();
    if (!s) return '';
    if (typeof resolveMethod === 'function') {
      try {
        var r = resolveMethod(s);
        if (r) return String(r).toLowerCase().trim();
      } catch (_) {}
    }
    return s;
  }

  function getMatchingCupBrew(a) {
    if (!a || !a.cupBrew || typeof a.cupBrew !== 'object') return null;
    var b = a.brew || {};
    var curM = canonMethodForCupBrewGuard(b.method || 'v60');
    var cbM = canonMethodForCupBrewGuard(a.cupBrew.key || a.cupBrew.method || '');
    if (cbM && curM && cbM !== curM) return null;
    var c = a.coffee || {};
    var cbCid = String(a.cupBrew.coffeeId || a.cupBrew.coffee_id || '').trim();
    var curCid = String(c.id || c.coffee_id || '').trim();
    if (cbCid && curCid && cbCid !== curCid) return null;
    var cbCname = String(a.cupBrew.coffeeName || a.cupBrew.coffee_name || '').toLowerCase().trim();
    var curCname = String(c.name || c.coffee_name || '').toLowerCase().trim();
    if (cbCname && curCname && cbCname !== curCname) return null;
    var cbCroast = String(a.cupBrew.coffeeRoaster || '').toLowerCase().trim();
    var curCroast = String(c.roaster || '').toLowerCase().trim();
    if (cbCroast && curCroast && cbCroast !== curCroast) return null;
    return a.cupBrew;
  }

  /* Compute Actual vs. Target Brew Timing & Flow Diagnostic Clue */
  function evaluateBrewFlowTiming(a) {
    a = a || S.getApp();
    var cb = getMatchingCupBrew(a) || {};
    var b = (a && a.brew) || {};
    var methodRaw = cb.method || cb.key || b.method || 'v60';
    var methodKey = canonMethodForCupBrewGuard(cb.key || methodRaw || b.method || 'v60') || 'v60';
    var methodLabel = S.humanMethodName(cb.method || cb.key || methodKey);
    var isEsp = methodKey === 'espresso' || methodKey === 'lever_espresso';
    var doseG = +cb.dose || +b.dose || (isEsp ? 18 : 15);
    var waterG = +cb.water || +b.water || (isEsp ? 36 : 250);
    var tempC = +cb.temp_c || +b.tempC || (+b.tempF > 0 ? Math.round((+b.tempF - 32) * 5 / 9) : 93);

    var targetS = +(cb.time_s || b.totalSecs || b.targetTimeS) > 0 ? Math.round(+(cb.time_s || b.totalSecs || b.targetTimeS)) : 0;
    if (!targetS && typeof window !== 'undefined' && window.BTCoreV6 && typeof window.BTCoreV6.simulateBrew === 'function') {
      try {
        var sim = window.BTCoreV6.simulateBrew({ methodKey: methodKey, doseG: doseG, waterG: waterG, kettleTempC: tempC });
        if (sim && +sim.brewTimeS > 5) targetS = Math.round(+sim.brewTimeS);
      } catch (_) {}
    }
    if (!targetS) targetS = isEsp ? 28 : 145;

    var actualS = +cb.actual_s > 0
      ? Math.round(+cb.actual_s)
      : (b.actualFromTimer && +b.actualSecs > 0 ? Math.round(+b.actualSecs) : 0);

    var timeDeltaS = (actualS > 0 && targetS > 0 && targetS <= 1200) ? (actualS - targetS) : 0;
    var flowClue = '';
    var flowTone = '';

    if (timeDeltaS < -12) {
      flowClue = 'Drained ' + Math.abs(timeDeltaS) + 's faster than expected \u2014 watch for bright/sour under-extraction';
      flowTone = 'fast';
    } else if (timeDeltaS > 15) {
      flowClue = 'Ran ' + timeDeltaS + 's slower than expected \u2014 watch for dry late bitterness';
      flowTone = 'slow';
    }

    var tempDisp = Math.round(tempC * 9 / 5 + 32) + ' \u00B0F';
    var summaryBadge = methodLabel + ' \u00B7 ' + doseG + 'g:' + Math.round(waterG) + 'g \u00B7 ' +
      (actualS > 0 && targetS <= 1200
        ? (S.fmtMmSs(actualS) + ' (Target ' + S.fmtMmSs(targetS) + ')')
        : (targetS <= 1200 ? (S.fmtMmSs(targetS) + ' \u00B7 ' + tempDisp) : tempDisp));

    return {
      methodKey: methodKey,
      methodLabel: methodLabel,
      doseG: doseG,
      waterG: waterG,
      tempC: tempC,
      actualS: actualS,
      targetS: targetS,
      timeDeltaS: timeDeltaS,
      flowClue: flowClue,
      flowTone: flowTone,
      summaryBadge: summaryBadge
    };
  }

  function resolveActiveGrinder(a, curUm, methodKey) {
    var gKey = (a.brew && a.brew.grinderKey) || (a.prefs && a.prefs.gear && a.prefs.gear.grinderKey) || 'comandante-c40';
    var gNorm = String(gKey).toLowerCase().replace(/_/g, '-');
    var isPreground = /preground|store|blade/.test(gNorm);
    var calib = (a.prefs && a.prefs.pocketMicronCalib) || null;
    var core = (typeof window !== 'undefined' && window.BTCoreV6) ? window.BTCoreV6 : null;
    if (core && core.psd && typeof core.psd.mapMicronsToGrinder === 'function' && !isPreground) {
      try {
        var m = core.psd.mapMicronsToGrinder(curUm, gNorm, calib, methodKey);
        if (m && m.stepUm > 0) {
          var isXbG = (gNorm === 'xbloom-studio' || gNorm === 'xbloom-original');
          var isIncompatOrClamped = !!(m.incompatible || (m.clamped && isXbG));
          return {
            grinderKey: gNorm,
            grinderLabel: m.grinder || m.grinderName || (a.brew && a.brew.grinderName) || 'Comandante C40',
            umPerStep: Math.max(4, +m.stepUm),
            curClicks: isIncompatOrClamped ? null : (m.clicks != null ? +m.clicks : Math.round((curUm - 120) / Math.max(4, +m.stepUm))),
            curDisplay: isIncompatOrClamped ? (Math.round(curUm) + ' \u00B5m') : (m.shortDisplay || m.display || m.label || ''),
            unit: isIncompatOrClamped ? '\u00B5m' : (m.unit || 'clicks'),
            grindLocked: false,
            incompatible: !!m.incompatible,
            clamped: m.clamped || ''
          };
        }
      } catch (_) {}
    }
    return {
      grinderKey: gNorm,
      grinderLabel: isPreground ? 'Pre-Ground Coffee' : ((a.brew && a.brew.grinderName) || 'Comandante C40'),
      umPerStep: 28,
      curClicks: Math.max(1, Math.round(curUm / 28)),
      curDisplay: Math.max(1, Math.round(curUm / 28)) + ' clicks',
      unit: 'clicks',
      grindLocked: isPreground,
      incompatible: false,
      clamped: ''
    };
  }

  function mapNextGrinderDisplay(nextUm, gInfo, a, methodKey) {
    var core = (typeof window !== 'undefined' && window.BTCoreV6) ? window.BTCoreV6 : null;
    var calib = (a.prefs && a.prefs.pocketMicronCalib) || null;
    if (core && core.psd && typeof core.psd.mapMicronsToGrinder === 'function' && !gInfo.grindLocked) {
      try {
        var m = core.psd.mapMicronsToGrinder(nextUm, gInfo.grinderKey, calib, methodKey);
        if (m) {
          var isXbMap = (gInfo.grinderKey === 'xbloom-studio' || gInfo.grinderKey === 'xbloom-original');
          if (m.incompatible || (m.clamped && isXbMap)) {
            return {
              clicks: null,
              incompatible: true,
              clamped: m.clamped || '',
              display: Math.round(nextUm) + ' \u00B5m'
            };
          }
          return {
            clicks: m.clicks != null ? +m.clicks : null,
            incompatible: false,
            clamped: '',
            display: m.shortDisplay || m.display || m.label || (Math.round(nextUm) + ' \u00B5m')
          };
        }
      } catch (_) {}
    }
    return { clicks: null, incompatible: true, clamped: '', display: Math.round(nextUm) + ' \u00B5m' };
  }

  function getTrailRowsForActiveCoffee(a, methodKey) {
    var c = (a && a.coffee) || {};
    var cid = String(c.id || '').trim();
    var cName = String(c.name || '').toLowerCase().trim();
    var cRoast = String(c.roaster || '').toLowerCase().trim();
    var mTarget = String(methodKey || 'v60').toLowerCase();
    var all = S.getHistoryObjs();
    var matched = all.filter(function (r) {
      if (!r) return false;
      var rm = (typeof resolveMethod === 'function' ? resolveMethod(r.brew_method) : '') || String(r.brew_method || '').toLowerCase();
      if (rm && rm !== mTarget) return false;
      if (cid && r.coffee_id && r.coffee_id === cid) return true;
      var rn = (typeof unneutralize === 'function' ? unneutralize(r.coffee_name || '') : String(r.coffee_name || '')).toLowerCase().trim();
      var rr = (typeof unneutralize === 'function' ? unneutralize(r.roaster || '') : String(r.roaster || '')).toLowerCase().trim();
      if (!cName || rn !== cName) return false;
      return !cRoast || !rr || rr === cRoast;
    });
    matched.sort(function (x, y) {
      var ax = parseInt(x.brew_attempt, 10) || 0;
      var ay = parseInt(y.brew_attempt, 10) || 0;
      if (ax && ay && ax !== ay) return ax - ay;
      var dx = String(x.saved_at || x.cupping_date || '');
      var dy = String(y.saved_at || y.cupping_date || '');
      return dx.localeCompare(dy);
    });
    return matched;
  }

  function computeTabuMemory(chronRows, curBrew, curStars) {
    var blocked = {
      grindFiner: null,
      grindCoarser: null,
      tempUp: null,
      tempDown: null,
      ratioTighter: null,
      ratioWider: null
    };
    var pts = chronRows.map(function (r, idx) {
      return {
        tryNum: idx + 1,
        um: parseFloat(r.brew_grind_target_um) || 0,
        tempC: parseFloat(r.brew_temp_c) || (parseFloat(r.brew_temp_f) > 0 ? Math.round((parseFloat(r.brew_temp_f) - 32) * 5 / 9 * 10) / 10 : 0),
        ratio: parseFloat(r.brew_ratio) || 0,
        stars: parseFloat(r.my_rating_stars) || (parseFloat(r.total_score) > 0 ? clamp((parseFloat(r.total_score) - 55) / 9, 1, 5) : 0),
        excluded: typeof isRowExcludedFromLearning === 'function' ? isRowExcludedFromLearning(r) : false
      };
    }).filter(function (p) { return !p.excluded && p.stars > 0; });

    if (pts.length >= 1 && curBrew && curStars > 0) {
      pts.push({
        tryNum: pts.length + 1,
        um: +curBrew.grindUm || +curBrew.grind_um || 0,
        tempC: +curBrew.tempC || +curBrew.temp_c || 0,
        ratio: +curBrew.ratio || 0,
        stars: +curStars,
        isCurrentLive: true
      });
    }

    for (var i = 1; i < pts.length; i++) {
      var p0 = pts[i - 1];
      var p1 = pts[i];
      var ratingDrop = p0.stars - p1.stars;
      if (ratingDrop < 0.20) continue;
      var dUm = (p0.um > 0 && p1.um > 0) ? (p1.um - p0.um) : 0;
      var dTemp = (p0.tempC > 0 && p1.tempC > 0) ? (p1.tempC - p0.tempC) : 0;
      var dRat = (p0.ratio > 0 && p1.ratio > 0) ? (p1.ratio - p0.ratio) : 0;

      if (dUm <= -10) {
        blocked.grindFiner = 'Try #' + p1.tryNum + ' ground finer than Try #' + p0.tryNum + ' and your rating dropped (' + p0.stars.toFixed(2) + ' \u2192 ' + p1.stars.toFixed(2) + ')';
      } else if (dUm >= 10) {
        blocked.grindCoarser = 'Try #' + p1.tryNum + ' ground coarser than Try #' + p0.tryNum + ' and your rating dropped (' + p0.stars.toFixed(2) + ' \u2192 ' + p1.stars.toFixed(2) + ')';
      }
      if (Math.abs(dUm) < 10 && dTemp >= 1.2) {
        blocked.tempUp = 'Try #' + p1.tryNum + ' raised water temp and your rating dropped (' + p0.stars.toFixed(2) + ' \u2192 ' + p1.stars.toFixed(2) + ')';
      } else if (Math.abs(dUm) < 10 && dTemp <= -1.2) {
        blocked.tempDown = 'Try #' + p1.tryNum + ' lowered water temp and your rating dropped (' + p0.stars.toFixed(2) + ' \u2192 ' + p1.stars.toFixed(2) + ')';
      }
      if (Math.abs(dUm) < 10 && dRat <= -0.4) {
        blocked.ratioTighter = 'Try #' + p1.tryNum + ' tightened ratio and your rating dropped (' + p0.stars.toFixed(2) + ' \u2192 ' + p1.stars.toFixed(2) + ')';
      } else if (Math.abs(dUm) < 10 && dRat >= 0.4) {
        blocked.ratioWider = 'Try #' + p1.tryNum + ' widened ratio and your rating dropped (' + p0.stars.toFixed(2) + ' \u2192 ' + p1.stars.toFixed(2) + ')';
      }
    }
    return blocked;
  }

  function solveInMugRescueSafe(params) {
    params = params || {};
    var sym = String(params.symptom || 'bitter').toLowerCase();
    var mugG = clamp(+params.mugWeightG || 215, 20, 900);
    var isEsp = mugG <= 65 || !!params.isEspresso;
    var curTds = +params.measTdsPct > 0 ? +params.measTdsPct : (isEsp ? 10.4 : (sym === 'strong' ? 1.56 : 1.48));
    var tgtTds = +params.targetTdsPct > 0 ? +params.targetTdsPct : (isEsp ? 8.8 : 1.34);

    var inn = (typeof window !== 'undefined' && window.BTInnovate) ? window.BTInnovate : null;
    var core = (typeof window !== 'undefined' && window.BTCoreV6) ? window.BTCoreV6 : null;
    var extFn = (inn && typeof inn.solveInMugRescue === 'function') ? inn.solveInMugRescue
      : (core && typeof core.solveInMugRescue === 'function' ? core.solveInMugRescue : null);
    var extRes = null;
    if (extFn) {
      try { extRes = extFn({ symptom: sym, mugWeightG: mugG, tdsPct: curTds, targetTdsPct: tgtTds, isEspresso: isEsp }); } catch (_) {}
    }

    var bypassRatioFrac = sym === 'strong' ? Math.max(0.08, (curTds / tgtTds) - 1) : (sym === 'bitter' ? 0.11 : 0.08);
    var bypassG = Math.max(isEsp ? 6 : 12, Math.round(mugG * clamp(bypassRatioFrac, 0.06, 0.35)));
    var saltMg = Math.max(8, Math.round(mugG * 0.20));
    var salineDrops = Math.max(1, Math.round(saltMg / 10));
    var milkG = isEsp ? 18 : Math.max(15, Math.round(mugG * 0.09));

    var primaryHeadline = '';
    var secondaryHeadline = '';
    var scienceWhy = '';

    if (sym === 'strong') {
      primaryHeadline = 'Add +' + bypassG + ' g of 176 \u00B0F hot water right into your mug (' + mugG + ' \u2192 ' + (mugG + bypassG) + ' g)';
      secondaryHeadline = 'Opens hidden stone-fruit & caramel aromatics immediately without changing extraction.';
      scienceWhy = 'Exact mass-balance dilution lowers beverage concentration toward ' + tgtTds.toFixed(2) + '% TDS while warm 176 \u00B0F water preserves volatile esters.';
    } else if (sym === 'bitter') {
      primaryHeadline = 'Add ' + salineDrops + ' drop' + (salineDrops === 1 ? '' : 's') + ' of 20% saline (~' + saltMg + ' mg salt, 1 tiny knife-tip pinch) OR +' + bypassG + ' g of 176 \u00B0F water';
      secondaryHeadline = 'Blocks bitter taste receptors by ~45% and brings forward natural sweetness without tasting salty.';
      scienceWhy = 'Sub-threshold Na+ ions (0.02% w/v, Breslin & Beauchamp 1997 Nature) allosterically inhibit peripheral TAS2R bitter transduction.';
    } else if (sym === 'dry' || sym === 'astringent') {
      primaryHeadline = 'Stir in +' + milkG + ' g warm 140 \u00B0F milk / barista oat (or +' + bypassG + ' g 176 \u00B0F water + ' + Math.max(1, salineDrops - 1) + ' saline drops)';
      secondaryHeadline = 'Milk proteins immediately bind tongue-drying tannins so the finish turns silky.';
      scienceWhy = 'Casein/oat globulins chelate high-MW chlorogenic polyphenol oligomers before they precipitate salivary PRPs (Siebert 1999).';
    } else if (sym === 'sour') {
      primaryHeadline = 'Let cool to 131 \u00B0F + add ' + Math.max(1, salineDrops - 1) + ' drop' + (salineDrops <= 2 ? '' : 's') + ' 20% saline (~' + Math.round(saltMg * 0.8) + ' mg salt)';
      secondaryHeadline = 'Rounds sharp tangy edges and boosts perceived ripe-fruit sweetness in the cup.';
      scienceWhy = 'TRPM5 sweet channels peak near 131 \u00B0F while trace Na+ rounds sour-bitter edge contrast.';
    } else {
      primaryHeadline = 'Enjoy at 133\u2013136 \u00B0F as a delicate tea-like cup (or top with a 15 g concentrated shot)';
      secondaryHeadline = 'You cannot boil water out of a light cup without cooking aromatics \u2014 let floral & fruit notes shine as it cools!';
      scienceWhy = 'Retronasal floral terpenes (linalool, geraniol) remain clearest at lower TDS when sipped at 131\u2013136 \u00B0F.';
    }

    if (extRes && extRes.headline && !primaryHeadline) primaryHeadline = extRes.headline;

    return {
      ok: true,
      symptom: sym,
      mugWeightG: mugG,
      bypassWaterG: bypassG,
      bypassTempC: 80,
      salineDrops20Pct: salineDrops,
      saltMg: saltMg,
      milkBufferG: milkG,
      primaryHeadline: primaryHeadline,
      secondaryHeadline: secondaryHeadline,
      scienceWhy: scienceWhy
    };
  }

  function evaluateR2ReadinessSafe(sampleTempC) {
    var core = (typeof window !== 'undefined' && window.BTCoreV6) ? window.BTCoreV6 : null;
    if (core && core.mass && typeof core.mass.evaluateR2SampleReadiness === 'function') {
      try {
        var r = core.mass.evaluateR2SampleReadiness(sampleTempC, 23.0);
        if (r && r.badgeText) {
          if (typeof window !== 'undefined' && typeof window.localizeTempText === 'function') {
            r.badgeText = window.localizeTempText(r.badgeText, 'F');
            if (r.why) r.why = window.localizeTempText(r.why, 'F');
          }
          return r;
        }
      } catch (_) {}
    }
    var tc = Math.round((parseFloat(sampleTempC) || 23.5) * 10) / 10;
    var tf = Math.round((tc * 9 / 5 + 32) * 10) / 10;
    if (tc >= 18.0 && tc <= 29.0) {
      return {
        ok: true, tempC: tc, status: 'ideal', ready: true,
        badgeText: 'Sample Temp Ideal (' + tf.toFixed(1) + ' \u00B0F \u00B7 Ready to Read)',
        why: 'Room-temp sample prevents evaporation drift on the prism.'
      };
    }
    if (tc > 29.0) {
      return {
        ok: true, tempC: tc, status: 'too_warm', ready: false,
        badgeText: 'Sample Warm (' + tf.toFixed(1) + ' \u00B0F) \u2014 Stir 15s in Metal Spoon First',
        why: 'Hot drops (>86 \u00B0F) evaporate on the prism and inflate %TDS.'
      };
    }
    return {
      ok: true, tempC: tc, status: 'too_cold', ready: false,
      badgeText: 'Sample Chilled (' + tf.toFixed(1) + ' \u00B0F) \u2014 Let Warm 10s on Prism',
      why: 'Cold drops (<64 \u00B0F) risk room humidity condensation.'
    };
  }

  function evaluateR2VsPalateDiscrepancy(tSt, measEy, isEspMethod) {
    var tds = +tSt.tdsPct || 0;
    if (!(tds > 0 && measEy != null && isFinite(measEy))) return null;
    var a = S.getApp();
    var kh = +(a.brew && a.brew.waterAlk) || +(a.prefs && a.prefs.gear && a.prefs.gear.waterAlk) || 45;
    var effStars = +tSt.stars > 0 ? +tSt.stars : 4.25;
    var rPad = Math.hypot(+tSt.padX || 0, +tSt.padY || 0);
    var inScaEy = measEy >= 18.0 && measEy <= 22.0;
    var userOff = (tSt.hasUserRated !== false && effStars <= 3.75) || (rPad > 0.22);
    var channelingSign = (measEy < 19.3 && tSt.padX > 0.22) || (tSt.guidedLike && tSt.guidedLike.finish === 'too_much' && measEy < 20.5);

    if (!userOff && !channelingSign) {
      return {
        triggered: false,
        aligned: true,
        tdsPct: tds,
        eyPct: measEy,
        sovereigntyBanner: 'Meter & Taste Aligned (' + tds.toFixed(2) + '% TDS \u00B7 ' + measEy.toFixed(1) + '% Extraction (%EY))',
        causes: []
      };
    }

    var lChan = channelingSign || (tSt.padX > 0.22 && tSt.padY < -0.15) ? 2.7 : 0.9;
    var lKh = kh > 70 ? 2.4 : 0.7;
    var lPalate = Math.abs(tSt.padY) > 0.24 ? 2.2 : 1.2;
    var lStyle = (String(a.coffee && a.coffee.roast || '').indexOf('ultra') >= 0 || effStars <= 3.0) ? 1.9 : 0.8;
    var mx = Math.max(lChan, lKh, lPalate, lStyle);
    var sum = Math.exp(lChan - mx) + Math.exp(lKh - mx) + Math.exp(lPalate - mx) + Math.exp(lStyle - mx);

    var causes = [
      {
        id: 'channeling_bypass',
        label: 'Uneven Pour / Channeling',
        prob: Math.round((Math.exp(lChan - mx) / sum) * 100),
        fix: 'Water carved fast paths that pulled bitter dryness while dry pockets stayed weak, averaging ' + measEy.toFixed(1) + '% Extraction (%EY) on the meter. Pour gently in the center.'
      },
      {
        id: 'high_kh_buffer',
        label: 'Hard / Alkaline Water Flattening Acids (High KH)',
        prob: Math.round((Math.exp(lKh - mx) / sum) * 100),
        fix: 'The meter sees dissolved coffee (' + measEy.toFixed(1) + '% Extraction), but hard/alkaline water buffered juicy fruit brightness flat.'
      },
      {
        id: 'palate_sweet_shift',
        label: 'Your Personal Strength Preference',
        prob: Math.round((Math.exp(lPalate - mx) / sum) * 100),
        fix: 'Clean brew \u2014 your personal taste prefers ' + (tSt.padY < 0 ? 'richer body' : 'lighter tea-like clarity') + ' than standard textbook charts. Your taste wins!'
      },
      {
        id: 'ultra_light_style',
        label: 'Bean Roast / Process Style',
        prob: Math.round((Math.exp(lStyle - mx) / sum) * 100),
        fix: 'Well-extracted cup of a roast or ferment style outside your favorites \u2014 mark Not For Me to keep your grinder dial steady.'
      }
    ].sort(function (u, v) { return v.prob - u.prob; });

    return {
      triggered: true,
      aligned: false,
      inScaEy: inScaEy,
      tdsPct: tds,
      eyPct: measEy,
      sovereigntyBanner: 'Your Taste Always Wins \u2014 Why Meter Read ' + measEy.toFixed(1) + '% Extraction (%EY) Yet It Tasted Off:',
      topCause: causes[0],
      causes: causes
    };
  }

  /* Plain-English Taste Profile Shield Evaluator (Scientist lens adds Student-t math) */
  function evaluateOutlierSurprise(tSt, histRows) {
    var lens = S.experienceLensSafe();
    var rows = Array.isArray(histRows) ? histRows : [];
    var ratings = [];
    for (var i = 0; i < rows.length; i++) {
      var stVal = parseFloat(rows[i] && rows[i].my_rating_stars);
      if (isFinite(stVal) && stVal > 0) ratings.push(stVal);
    }
    if (tSt.excludeLearning) {
      return {
        excludeLearning: true,
        studentTWeight: 0.0,
        huberWeight: 0.0,
        driftPct: '0.00%',
        badgeText: lens === 'scientist'
          ? 'Off-Day Shield ON \u2014 0.00% Drift (w = 0.00)'
          : 'Off-Day Shield ON \u2014 Won\'t Change Your Recipe',
        zSurprise: 0,
        surpriseTriggered: false,
        priorMedian: ratings[0] || 4.25
      };
    }
    if (ratings.length < 2 || !(+tSt.stars > 0)) {
      return {
        excludeLearning: false,
        studentTWeight: 1.0,
        huberWeight: 1.0,
        driftPct: 'Normal',
        badgeText: lens === 'scientist'
          ? 'Learning Active (Student-t \u03BD=3 w = 1.00)'
          : 'Learning Active \u2014 Teaching Your Taste Profile',
        zSurprise: 0,
        surpriseTriggered: false,
        priorMedian: ratings[0] || 4.25
      };
    }
    var sorted = ratings.slice().sort(function (x, y) { return x - y; });
    var mid = Math.floor(sorted.length / 2);
    var med = sorted.length % 2 ? sorted[mid] : 0.5 * (sorted[mid - 1] + sorted[mid]);
    var absDevs = sorted.map(function (v) { return Math.abs(v - med); }).sort(function (x, y) { return x - y; });
    var mad = Math.max(0.20, 1.4826 * absDevs[Math.floor(absDevs.length / 2)]);
    var resid = med - (+tSt.stars || 4.0);
    var z = resid / mad;
    var wStudent = Math.round((1.0 / (1.0 + (z * z) / 3.0)) * 1000) / 1000;
    var triggered = med >= 4.0 && z > 2.25;
    if (triggered) wStudent = Math.min(0.08, wStudent);
    return {
      excludeLearning: false,
      studentTWeight: wStudent,
      huberWeight: wStudent,
      driftPct: triggered ? ((wStudent * 100).toFixed(1) + '% softened') : 'Normal',
      badgeText: triggered
        ? (lens === 'scientist'
            ? ('Unusual Score Softened (Student-t \u03BD=3 w = ' + wStudent.toFixed(2) + ')')
            : 'Unusual Score Softened Automatically')
        : (lens === 'scientist'
            ? ('Learning Active (Student-t \u03BD=3 w = ' + wStudent.toFixed(2) + ')')
            : 'Learning Active \u2014 Teaching Your Taste Profile'),
      zSurprise: Math.round(z * 100) / 100,
      surpriseTriggered: triggered,
      priorMedian: Math.round(med * 100) / 100
    };
  }

  /* Blind Palate Flavor Match % Calculator */
  function computeWcrFlavorMatch(userNotes, bagNotesRaw) {
    var roasterList = Array.isArray(bagNotesRaw)
      ? bagNotesRaw
      : String(bagNotesRaw || '').split(/[;,\/|]/).map(function (s) { return s.trim(); }).filter(Boolean);
    var userList = Array.isArray(userNotes) ? userNotes.filter(Boolean) : [];
    if (!roasterList.length) {
      return {
        hasBagNotes: false,
        matchPct: userList.length ? 100 : 0,
        roasterNotes: [],
        hits: [],
        personalDiscoveries: userList.slice(),
        summaryLine: userList.length
          ? ('Saved ' + userList.length + ' blind flavor note' + (userList.length === 1 ? '' : 's') + ' to your Palate Profile!')
          : 'Tap any flavor notes you taste above to build your personal flavor profile!'
      };
    }
    var rClassified = roasterList.map(S.classifyFlavorWord).filter(Boolean);
    var uClassified = userList.map(S.classifyFlavorWord).filter(Boolean);
    if (!uClassified.length) {
      return {
        hasBagNotes: true,
        matchPct: 0,
        roasterNotes: roasterList,
        hits: roasterList.map(function (bn) { return { bagNote: bn, pts: 0, tier: 'miss', matchedUser: '', sub: '' }; }),
        personalDiscoveries: [],
        summaryLine: 'Tap the flavors you taste BEFORE scratching the foil to score your Blind Flavor Match!'
      };
    }

    var totalPts = 0;
    var hits = [];
    rClassified.forEach(function (rc, idx) {
      var bestPts = 0;
      var bestTier = 'miss';
      var matchedUser = '';
      uClassified.forEach(function (uc) {
        if (uc.canonical.toLowerCase() === rc.canonical.toLowerCase() || roasterList[idx].toLowerCase() === uc.canonical.toLowerCase()) {
          if (100 > bestPts) { bestPts = 100; bestTier = 'exact'; matchedUser = uc.canonical; }
        } else if (uc.sub === rc.sub && rc.sub !== 'Personal Note') {
          if (75 > bestPts) { bestPts = 75; bestTier = 'cousin'; matchedUser = uc.canonical; }
        } else if (uc.family === rc.family && rc.family !== 'Specialty') {
          if (45 > bestPts) { bestPts = 45; bestTier = 'family'; matchedUser = uc.canonical; }
        }
      });
      totalPts += bestPts;
      hits.push({
        bagNote: roasterList[idx],
        pts: bestPts,
        tier: bestTier,
        matchedUser: matchedUser,
        sub: rc.sub
      });
    });

    var matchPct = Math.min(100, Math.round(totalPts / Math.max(1, rClassified.length)));
    var discoveries = uClassified.filter(function (uc) {
      return !rClassified.some(function (rc) { return rc.family === uc.family; });
    }).map(function (uc) { return uc.canonical; });

    var matchedCount = hits.filter(function (h) { return h.pts >= 45; }).length;
    var summaryLine = matchPct + '% Flavor Match! (' + matchedCount + ' of ' + roasterList.length + ' bag notes spotted' +
      (discoveries.length ? ' + Bonus Note: ' + discoveries.slice(0, 2).join(', ') : '') + ')';

    return {
      hasBagNotes: true,
      matchPct: matchPct,
      roasterNotes: roasterList,
      hits: hits,
      personalDiscoveries: discoveries,
      summaryLine: summaryLine
    };
  }

  function getMethodGrindBounds(methodKey) {
    var mk = String(methodKey || '').toLowerCase();
    var isEsp = (mk === 'espresso' || mk === 'lever_espresso');
    var isCold = (mk === 'cold' || mk === 'cold_drip');
    var minPhys = mk === 'turkish' ? 55 : (isEsp ? 130 : (mk === 'moka' ? 280 : (isCold ? 680 : 275)));
    var maxPhys = mk === 'turkish' ? 130 : (isEsp ? 420 : (mk === 'moka' ? 500 : 1450));
    var defaultUm = mk === 'turkish' ? 90 : (isEsp ? 230 : (mk === 'moka' ? 360 : (isCold ? 1120 : 580)));
    var fallbackStepUm = mk === 'turkish' ? 10 : (isEsp ? 18 : (mk === 'moka' ? 20 : 32));
    return {
      minPhys: minPhys,
      maxPhys: maxPhys,
      defaultUm: defaultUm,
      fallbackStepUm: fallbackStepUm,
      isEsp: isEsp,
      isCold: isCold
    };
  }

  /* Stateful Single-Lever Prescription Solver (feeds actual_s vs target time_s!) */
  function computeStatefulPrescription(tSt) {
    tSt = tSt || {};
    var a = S.getApp();
    var lens = S.experienceLensSafe();
    var matchedCb = getMatchingCupBrew(a);
    var brew = matchedCb || a.brew || {};
    var flowInfo = evaluateBrewFlowTiming(a);
    var methodKey = canonMethodForCupBrewGuard(brew.key || flowInfo.methodKey || (a.brew && a.brew.method) || 'v60') || 'v60';
    var isEsp = methodKey === 'espresso' || methodKey === 'lever_espresso';
    var doseG = +brew.dose || +(a.brew && a.brew.dose) || (isEsp ? 18 : 15);
    var waterG = +brew.water || +(a.brew && a.brew.water) || (isEsp ? 36 : 250);
    var curRatio = +brew.ratio || +(a.brew && a.brew.ratio) || Math.round((waterG / Math.max(1, doseG)) * 10) / 10;
    var curTempC = +brew.temp_c || +(a.brew && a.brew.tempC) || (+brew.tempF > 0 ? Math.round(((+brew.tempF - 32) * 5 / 9) * 2) / 2 : 95.5);
    var curUm = +brew.grind_um || +(a.brew && a.brew.grindUm) || +(a.brew && a.brew.grind_um) || (isEsp ? 235 : 550);
    var curAgitation = String(brew.agitation || (a.brew && a.brew.agitation) || 'standard').toLowerCase();
    var outG = +tSt.bevOutG > 0 ? +tSt.bevOutG : (+brew.out_g || +brew.yieldOut || Math.max(18, isEsp ? waterG : Math.round(waterG - doseG * 2.05)));

    var actualS = +tSt.actualS > 0 ? +tSt.actualS : flowInfo.actualS;
    var targetS = +tSt.targetS > 0 ? +tSt.targetS : flowInfo.targetS;
    var timeDeltaS = (actualS > 0 && targetS > 0 && targetS <= 1200) ? Math.round(actualS - targetS) : 0;

    var effStars = +tSt.stars > 0 ? +tSt.stars : 4.25;
    var rawDx = clamp(+tSt.padX || 0, -1, 1);
    var rawDy = clamp(+tSt.padY || 0, -1, 1);
    var ringObj = ringInfoForXY(rawDx, rawDy);

    /* Method-aware thermal & ratio physics bounds so Cold Brew / Phin / Moka / Turkish are never clamped */
    var isColdMethod = (methodKey === 'cold' || methodKey === 'cold_drip');
    var minTempC = isColdMethod ? 2.0 : 75.0;
    var maxTempC = isColdMethod ? 25.0 : 99.5;
    var coreRef = (typeof window !== 'undefined' && window.BTCoreV6) ? window.BTCoreV6 : null;
    var mPhysRef = (coreRef && typeof coreRef.methodPhysicsFor === 'function')
      ? (function () { try { return coreRef.methodPhysicsFor(methodKey); } catch (_) { return null; } })()
      : null;
    var rBoundsRef = (mPhysRef && Array.isArray(mPhysRef.ratioBounds) && mPhysRef.ratioBounds.length >= 2) ? mPhysRef.ratioBounds : null;
    var minRatioBound = rBoundsRef ? Math.min(+rBoundsRef[0], curRatio) : (isEsp ? 1.2 : Math.min(4.0, curRatio));
    var maxRatioBound = rBoundsRef ? Math.max(+rBoundsRef[1], curRatio) : (isEsp ? 4.2 : Math.max(20.5, curRatio));

    /* If user rated < 4.25 while leaving the bullseye puck centered at (0, 0),
       derive direction from CVA traits (if in Pro CVA mode), flow timing, or R2 telemetry */
    var dx = rawDx;
    var dy = rawDy;
    var cvaAcidInt = null, cvaBitterInt = null;
    if (tSt.mode === 'cva' && tSt.cvaDesc && tSt.cvaHedonic) {
      var acH = +tSt.cvaHedonic.acidity || 7;
      var afH = +tSt.cvaHedonic.aftertaste || 7;
      var flH = +tSt.cvaHedonic.flavor || 7;
      var swH = +tSt.cvaHedonic.sweetness || 7;
      var mfH = +tSt.cvaHedonic.mouthfeel || 7;
      var acD = +tSt.cvaDesc.acidity || 9;
      var afD = +tSt.cvaDesc.aftertaste || 9;
      var mfD = +tSt.cvaDesc.mouthfeel || 9;
      if (acH <= 5 && acD >= 9) cvaAcidInt = 4;
      if ((afH <= 5 || flH <= 5) && afD >= 9) cvaBitterInt = 4;
      if (ringObj.ring === 0 && effStars < 4.25) {
        if (cvaAcidInt >= 4 && cvaBitterInt >= 4) {
          dx = 0.55; dy = -0.45;
        } else if (acH < afH && acH <= 6) {
          dx = clamp(-0.26 - (6 - acH) * 0.14, -0.82, -0.24);
        } else if (afH <= 6 || (flH <= 5 && acH >= 6)) {
          dx = clamp(0.26 + (6 - Math.min(afH, flH)) * 0.14, 0.24, 0.82);
        } else if (swH <= 5) {
          dx = timeDeltaS > 12 ? 0.34 : -0.34;
        }
        if (mfH <= 5) {
          dy = mfD <= 7 ? -0.44 : (mfD >= 11 ? 0.44 : 0);
        }
        ringObj = ringInfoForXY(dx, dy);
      }
    }
    if (ringObj.ring === 0 && effStars < 4.25) {
      if (timeDeltaS < -12) dx = -0.38;
      else if (timeDeltaS > 15) dx = 0.38;
      else if (+tSt.tdsPct > 0 && doseG > 0 && ((+tSt.tdsPct * outG) / doseG) > 21.8) dx = 0.34;
      else dx = -0.32;
      ringObj = ringInfoForXY(dx, dy);
    }

    var gInfo = resolveActiveGrinder(a, curUm, methodKey);
    var chronRows = getTrailRowsForActiveCoffee(a, methodKey);
    var tryNum = chronRows.length + 1;
    var nextTryNum = tryNum + 1;
    var measEy = (+tSt.tdsPct > 0 && doseG > 0) ? Math.round(((+tSt.tdsPct * outG) / doseG) * 100) / 100 : null;

    var core = coreRef;
    var coreDiag = null;
    var mipRes = null;
    var isExplicitUneven = (tSt.selectedShortcutKey === 'way_off' || tSt.selectedSymptom === 'uneven') || (dx > 0.30 && dy < -0.26) || (cvaAcidInt >= 4 && cvaBitterInt >= 4);
    var obsSymptom = tSt.selectedSymptom || (isExplicitUneven ? 'uneven'
      : (dx < -0.20 ? 'sour'
      : (dx > 0.20 ? (tSt.guidedLike && tSt.guidedLike.finish === 'too_much' ? 'astringent' : 'bitter')
      : (dy < -0.20 ? 'weak'
      : (dy > 0.20 ? 'strong' : 'great')))));
    if (obsSymptom === 'thin') obsSymptom = 'weak';
    if (obsSymptom === 'balanced') obsSymptom = 'great';
    var xbProfile = (a.brew && a.brew.xbloomProfile) || (a.prefs && a.prefs.xbloomProfile) || {};
    var hasExplicitBuiltInOrPg = !!(xbProfile && (xbProfile.xbMode === 'built_in' || xbProfile.xbMode === 'preground' || xbProfile.useExternalGrinder === false));
    var xbModeNow = String((xbProfile && xbProfile.xbMode) || (xbProfile && xbProfile.useExternalGrinder ? 'external' : '') || (a.brew && a.brew.xbMode) || 'built_in').toLowerCase();
    var gearGrinderNow = String(
      (a.brew && (a.brew.grinderKey || a.brew.grinder)) ||
      (a.prefs && a.prefs.gear && (a.prefs.gear.grinderKey || a.prefs.gear.grinder)) ||
      gInfo.grinderKey || ''
    ).toLowerCase().trim().replace(/_/g, '-');
    var isBuiltInXbGrinder = (
      gearGrinderNow === 'xbloom' ||
      gearGrinderNow === 'xbloom-grinder' ||
      gearGrinderNow === 'xbloom-studio' ||
      gearGrinderNow === 'xbloom-original'
    );
    var isPregroundKeyNow = /^preground/.test(gearGrinderNow) || /preground|store|blade/.test(gearGrinderNow);
    var isExternalGrinderActive = (methodKey === 'xbloom') && (
      xbModeNow === 'external' ||
      !!(xbProfile && xbProfile.useExternalGrinder) ||
      (!hasExplicitBuiltInOrPg && !!gearGrinderNow && !isBuiltInXbGrinder && !isPregroundKeyNow && gearGrinderNow !== 'other')
    );
    var isPregroundNow = xbModeNow === 'preground' || isPregroundKeyNow || !!gInfo.grindLocked;
    var effectiveXbMode = methodKey === 'xbloom'
      ? (isExternalGrinderActive ? 'external' : (isPregroundNow ? 'preground' : 'built_in'))
      : '';
    var diffNow = getDifficultySafe();
    var waterCfgNow = {
      key: (a.brew && a.brew.waterKey) || (a.prefs && a.prefs.gear && a.prefs.gear.waterKey) || (a.prefs && a.prefs.water) || 'filtered',
      ppm: (a.prefs && a.prefs.waterPpm) || null
    };
    var resolvedGrinderForCore = (methodKey === 'xbloom' && effectiveXbMode === 'built_in' && !isExternalGrinderActive)
      ? ((xbProfile && xbProfile.model === 'original') || gearGrinderNow === 'xbloom-original' ? 'xbloom-original' : 'xbloom-studio')
      : gInfo.grinderKey;
    var resolvedXbModel = methodKey === 'xbloom'
      ? ((xbProfile && xbProfile.model) || (gearGrinderNow === 'xbloom-original' ? 'original' : 'studio'))
      : undefined;
    var prevRecObj = {
      coffee_id: a.coffee && a.coffee.id,
      coffee_name: a.coffee && a.coffee.name,
      methodKey: methodKey,
      method: methodKey,
      doseG: doseG,
      waterG: waterG,
      ratio: curRatio,
      tempC: curTempC,
      tempF: Math.round(curTempC * 9 / 5 + 32),
      grindUm: curUm,
      d50Um: curUm,
      grindSetting: gInfo.curDisplay || '',
      grindClicks: gInfo.curClicks,
      agitation: curAgitation,
      actualSecs: actualS || null,
      actual_s: actualS || null,
      targetSecs: targetS || null,
      time_s: targetS || null,
      actualTimeS: actualS || undefined,
      targetTimeS: targetS || undefined,
      grinderKey: resolvedGrinderForCore,
      xbloomProfile: (methodKey === 'xbloom' && a.brew && a.brew.xbloomProfile) ? a.brew.xbloomProfile : undefined,
      xbModel: resolvedXbModel,
      xbMode: effectiveXbMode || undefined,
      preGround: methodKey === 'xbloom' ? (isPregroundNow || isExternalGrinderActive) : !!gInfo.grindLocked,
      isIced: !!(brew.isIced || (a.brew && a.brew.isIced) || String(brew.submode || '').toLowerCase().indexOf('iced') >= 0),
      waterConfig: waterCfgNow,
      plainGrind: diffNow === 'beginner',
      calib: a.prefs && a.prefs.pocketMicronCalib,
      bean: a.coffee || {},
      coffee: a.coffee || {}
    };
    var obsObj = {
      stars: effStars,
      rating: effStars,
      dx: dx,
      dy: dy,
      padX: dx,
      padY: dy,
      ring: ringObj.ring,
      symptom: obsSymptom,
      acidityIntensity: cvaAcidInt != null ? cvaAcidInt : undefined,
      bitternessIntensity: cvaBitterInt != null ? cvaBitterInt : undefined,
      actualTimeS: actualS || undefined,
      timeDeltaS: timeDeltaS,
      tdsMeasured: +tSt.tdsPct > 0,
      tds: +tSt.tdsPct > 0 ? +tSt.tdsPct : null,
      tdsPct: +tSt.tdsPct > 0 ? +tSt.tdsPct : null,
      measuredTdsPct: +tSt.tdsPct > 0 ? +tSt.tdsPct : null,
      ey: measEy,
      eyPct: measEy,
      measuredEyPct: measEy,
      bevOutG: outG,
      outG: outG,
      waterKhPpm: waterCfgNow && waterCfgNow.ppm != null ? waterCfgNow.ppm : undefined,
      exclude_learning: !!(tSt.excludeLearning || tSt.notMyStyle),
      excludeLearning: !!(tSt.excludeLearning || tSt.notMyStyle),
      dialLocked: !!tSt.goldLocked
    };
    if (core && typeof core.solveMakeItPerfect === 'function') {
      try {
        mipRes = core.solveMakeItPerfect(prevRecObj, obsObj, chronRows);
      } catch (_) {}
    }
    var coreFn = core && (core.computeDialInPrescription || core.diagnoseAndPrescribe);
    if (mipRes && core && coreFn === core.solveMakeItPerfect) {
      coreDiag = mipRes;
    } else if (typeof coreFn === 'function') {
      try {
        coreDiag = coreFn.call(core, prevRecObj, obsObj, chronRows);
      } catch (_) {}
    }
    if (!coreDiag && mipRes && typeof mipRes === 'object') {
      coreDiag = mipRes;
    }

    var tabu = computeTabuMemory(chronRows, { grindUm: curUm, tempC: curTempC, ratio: curRatio }, effStars);
    var ageDays = S.daysSinceIso(a.coffee && a.coffee.roast_date);
    var ultraFreshNote = (ageDays != null && ageDays <= 3 && a.coffee && a.coffee.is_frozen !== 'yes')
      ? ('Very fresh roast (Day ' + ageDays + ') holds extra CO2 gas \u2014 give the bloom 45 seconds before making big grind jumps.')
      : '';

    var tdsOffTarget = measEy != null && (measEy < 18.2 || measEy > 22.8);
    var inGoldZone = ringInfoForXY(rawDx, rawDy).ring === 0 && (effStars >= 4.25) && !(tdsOffTarget && effStars < 4.75);
    var isBalanced = inGoldZone && !(measEy != null && measEy < 18.8 && rawDx > 0.25) && !(coreDiag && coreDiag.isBalanced === false && (effStars < 4.5 || tdsOffTarget));

    var nextUm = curUm;
    var nextTempC = curTempC;
    var nextRatio = curRatio;
    var nextWaterG = waterG;
    var nextDoseG = doseG;
    var nextAgitation = (a.brew && a.brew.agitation) || 'standard';
    var primaryLever = 'lock';
    var headline = 'Sweet Bullseye Nailed \u2014 Ready to Lock as Your Gold Recipe!';
    var tabuPivotReason = '';
    var thermalSpilloverNote = '';
    var flowNoteInRx = '';

    var usedCoreDiag = false;
    if (!isBalanced && coreDiag && coreDiag.ok && coreDiag.nextRecipe && !coreDiag.isBalanced) {
      var cRx = coreDiag.nextRecipe;
      var cUm = +cRx.grindUm || +cRx.d50Um || curUm;
      var cTemp = +cRx.tempC > 0 ? +cRx.tempC : curTempC;
      var cRat = +cRx.ratio > 0 ? +cRx.ratio : curRatio;
      var cWater = +cRx.waterG > 0 ? +cRx.waterG : Math.round(doseG * cRat);
      var cDose = +cRx.doseG > 0 ? +cRx.doseG : doseG;
      var movedAny = (Math.abs(cUm - curUm) >= 1) || (Math.abs(cTemp - curTempC) >= 0.5) || (Math.abs(cRat - curRatio) >= 0.05) || (cRx.agitation && cRx.agitation !== nextAgitation);
      if (movedAny) {
        usedCoreDiag = true;
        var mBoundsCore = getMethodGrindBounds(methodKey);
        nextUm = clamp(Math.round(cUm), mBoundsCore.minPhys, mBoundsCore.maxPhys);
        nextTempC = clamp(cTemp, minTempC, maxTempC);
        nextRatio = clamp(Math.round(cRat * (isEsp ? 20 : 10)) / (isEsp ? 20 : 10), minRatioBound, maxRatioBound);
        nextDoseG = cDose;
        nextWaterG = Math.round(cWater);
        if (cRx.agitation) nextAgitation = cRx.agitation;
        if (coreDiag.convergenceMode && String(coreDiag.convergenceMode).indexOf('channel') >= 0) primaryLever = 'channeling';
        else if (Math.abs(nextUm - curUm) >= 1) primaryLever = 'grind';
        else if (Math.abs(nextTempC - curTempC) >= 0.5) primaryLever = 'temp_pivot';
        else primaryLever = 'ratio';

        if (coreDiag.tabuPivotApplied) {
          tabuPivotReason = 'Smart Dial Memory (Skipping Past Dip): Pivoted axis instead of repeating a failed move.';
        }
        if (coreDiag.steppedThermalSpilloverC) {
          thermalSpilloverNote = 'Fine-Tune Between Grinder Clicks: paired with ' + Math.round(nextTempC * 9 / 5 + 32) + ' \u00B0F water so extraction lands in the sweet spot.';
        }
        if (coreDiag.primaryActionHuman) {
          var cleanHeadline = String(coreDiag.primaryActionHuman).replace(/^\s*\[[^\]]+\]\s*/, '').replace(/\.$/, '').trim();
          cleanHeadline = cleanHeadline
            .replace(/\+\s*Temp\s*([+-]?\d+(?:\.\d+)?)\s*\u00B0?C\s*\((?:->|\u2192)\s*(\d+(?:\.\d+)?)\s*\u00B0?C\)/gi, function (_, dC, tC) {
              var dF = Math.round(+dC * 9 / 5);
              var tF = Math.round(+tC * 9 / 5 + 32);
              return '+ Water ' + (dF > 0 ? '+' : '') + dF + ' \u00B0F (\u2192 ' + tF + ' \u00B0F)';
            });
          if (typeof window !== 'undefined' && typeof window.localizeTempText === 'function') {
            cleanHeadline = window.localizeTempText(cleanHeadline, 'F');
          }
          if (lens !== 'scientist') {
            cleanHeadline = cleanHeadline.replace(/,\s*[+-]?\d+\s*(?:um|\u00B5m)/gi, '');
          }
          headline = cleanHeadline || String(coreDiag.primaryActionHuman);
        } else if (primaryLever === 'grind') {
          var gCoreNext = mapNextGrinderDisplay(nextUm, gInfo, a, methodKey);
          var nextTempFDisp = Math.round(nextTempC * 9 / 5 + 32);
          if (gInfo.curClicks != null && gCoreNext.clicks != null && !gCoreNext.incompatible) {
            var dCl = Math.max(1, Math.abs(Math.round((nextUm - curUm) / Math.max(1, gInfo.umPerStep))));
            headline = 'Move ' + gInfo.grinderLabel + ' ' + dCl + ' ' + (dCl === 1 ? gInfo.unit.replace(/s$/, '') : gInfo.unit) + ' ' + (nextUm < curUm ? 'finer' : 'coarser') +
              ' (' + gInfo.curClicks + ' \u2192 ' + gCoreNext.clicks + ')' + (nextTempC !== curTempC ? (' \u00B7 Water ' + nextTempFDisp + ' \u00B0F') : '');
          } else {
            headline = 'Grind ' + (nextUm < curUm ? 'finer' : 'coarser') + ' (' + curUm + ' \u2192 ' + nextUm + ' \u00B5m)' +
              (nextTempC !== curTempC ? (' \u00B7 Water ' + nextTempFDisp + ' \u00B0F') : '');
          }
        }
      }
    }

    if (!isBalanced && !usedCoreDiag) {
      var mx = nonlinMag(dx);
      var my = nonlinMag(dy);
      var jx = (Math.abs(mx) * 4.68) / 0.90;
      var jy = (Math.abs(my) * (isEsp ? 1.8 : 0.26)) / (isEsp ? 0.50 : 0.07);
      var channeling = (isExplicitUneven || (measEy != null && measEy < 19.2 && dx > 0.24) || (dx > 0.30 && dy < -0.26)) && !(timeDeltaS > 22);

      if (timeDeltaS < -12 && dx < 0) {
        flowNoteInRx = 'Confirmed by timer: cup drained ' + Math.abs(timeDeltaS) + 's faster than target, leaving fruit acids under-extracted.';
      } else if (timeDeltaS > 15 && dx > 0) {
        flowNoteInRx = 'Confirmed by timer: drawdown ran ' + timeDeltaS + 's slower than target, pulling late dry bitterness.';
      }

      if (channeling) {
        primaryLever = 'channeling';
        var mBoundsCh = getMethodGrindBounds(methodKey);
        var coarseClicks = gInfo.grindLocked ? 0 : 1;
        nextUm = gInfo.grindLocked ? curUm : clamp(curUm + Math.round(gInfo.umPerStep), mBoundsCh.minPhys, mBoundsCh.maxPhys);
        nextAgitation = 'gentle';
        var gChNext = mapNextGrinderDisplay(nextUm, gInfo, a, methodKey);
        headline = gInfo.grindLocked
          ? 'Pour gently in the center (skip heavy swirling) to stop uneven channeling'
          : (gInfo.curClicks != null && gChNext.clicks != null && !gChNext.incompatible
            ? ('Move ' + gInfo.grinderLabel + ' ' + coarseClicks + ' ' + gInfo.unit.replace(/s$/, '') + ' coarser (' + gInfo.curClicks + ' \u2192 ' + gChNext.clicks + ') + calm center pour')
            : ('Grind slightly coarser (' + curUm + ' \u2192 ' + nextUm + ' \u00B5m) + calm center pour'));
      } else if (jx >= jy * 0.95 && Math.abs(dx) >= 0.18) {
        var wantFiner = dx < 0;
        var blockedReason = wantFiner ? tabu.grindFiner : tabu.grindCoarser;

        if (blockedReason) {
          tabuPivotReason = 'Smart Dial Memory (Skipping Past Dip): ' + blockedReason + ' \u2014 adjusting Water Temp & Ratio instead of repeating that grind move!';
          var canPivotTemp = wantFiner ? (!tabu.tempUp && curTempC <= 98.5) : (!tabu.tempDown && curTempC >= 83);
          if (canPivotTemp && !isColdMethod) {
            primaryLever = 'temp_pivot';
            var dT = wantFiner ? Math.min(3.0, Math.round((1.5 + Math.abs(mx) * 2.0) * 2) / 2) : -Math.min(3.0, Math.round((1.5 + Math.abs(mx) * 2.0) * 2) / 2);
            nextTempC = clamp(curTempC + dT, minTempC, maxTempC);
            var dTF = Math.round(dT * 9 / 5);
            headline = (dT > 0 ? 'Raise' : 'Lower') + ' Water Temp ' + (dTF > 0 ? '+' : '') + dTF + ' \u00B0F (' + Math.round(curTempC * 9 / 5 + 32) + ' \u2192 ' + Math.round(nextTempC * 9 / 5 + 32) + ' \u00B0F) \u00B7 Keep ' + gInfo.grinderLabel + ' steady';
          } else {
            primaryLever = 'ratio_pivot';
            var dR = wantFiner ? (isEsp ? 0.25 : 0.8) : (isEsp ? -0.25 : -0.8);
            nextRatio = clamp(Math.round((curRatio + dR) * 10) / 10, minRatioBound, maxRatioBound);
            nextWaterG = Math.round(doseG * nextRatio);
            headline = (dR > 0 ? 'Widen' : 'Tighten') + ' Ratio 1:' + curRatio + ' \u2192 1:' + nextRatio + ' (' + doseG + ' g : ' + nextWaterG + ' g) \u00B7 Keep grind steady';
          }
        } else if (gInfo.grindLocked) {
          primaryLever = 'preground_temp';
          var dTPg = isColdMethod ? 0 : (wantFiner ? 2.5 : -2.5);
          nextTempC = clamp(curTempC + dTPg, minTempC, maxTempC);
          headline = isColdMethod
            ? ('Pre-Ground Cold Fix: ' + (wantFiner ? 'Steep 2h longer' : 'Steep 2h shorter'))
            : ('Pre-Ground Fix: ' + (dTPg > 0 ? 'Raise' : 'Lower') + ' Water ' + Math.round(curTempC * 9 / 5 + 32) + ' \u2192 ' + Math.round(nextTempC * 9 / 5 + 32) + ' \u00B0F + ' + (wantFiner ? '45s bloom stir' : 'calm single pour'));
        } else {
          primaryLever = 'grind';
          var maxSpan = isEsp ? 46 : 150;
          var rawDeltaUm = mx * maxSpan;
          if (timeDeltaS < -18 && wantFiner) rawDeltaUm *= 1.15;
          else if (timeDeltaS > 20 && !wantFiner) rawDeltaUm *= 1.15;
          var rawClicks = Math.round(rawDeltaUm / gInfo.umPerStep);
          /* Never quantize a real extraction error down to 0 clicks unless grinder is locked */
          if (rawClicks === 0 && (Math.abs(dx) >= 0.28 || effStars < 4.25 || tdsOffTarget)) {
            rawClicks = wantFiner ? -1 : 1;
          }

          if (rawClicks === 0 && !isColdMethod) {
            var spillOnlyT = clamp(Math.round((-0.092 * rawDeltaUm) * 2) / 2, -2.5, 2.5);
            if (Math.abs(spillOnlyT) < 1.0) spillOnlyT = wantFiner ? 1.5 : -1.5;
            nextTempC = clamp(curTempC + spillOnlyT, minTempC, maxTempC);
            var spillOnlyF = Math.round(spillOnlyT * 9 / 5);
            thermalSpilloverNote = lens === 'scientist'
              ? ('Fine-Tune Between Grinder Clicks: 1 click (' + gInfo.umPerStep + ' \u00B5m) exceeds ideal ' + Math.abs(Math.round(rawDeltaUm)) + ' \u00B5m micro-tweak \u2014 shifting kettle ' + (spillOnlyF > 0 ? '+' : '') + spillOnlyF + ' \u00B0F instead.')
              : ('Fine-Tune Between Grinder Clicks: 1 click would be too big a jump here, so nudging water temp ' + (spillOnlyF > 0 ? '+' : '') + spillOnlyF + ' \u00B0F instead!');
            headline = 'Keep ' + gInfo.grinderLabel + ' at ' + gInfo.curDisplay + ' & ' + (spillOnlyT > 0 ? 'raise' : 'lower') + ' water ' + Math.round(curTempC * 9 / 5 + 32) + ' \u2192 ' + Math.round(nextTempC * 9 / 5 + 32) + ' \u00B0F';
          } else {
            if (rawClicks === 0) rawClicks = wantFiner ? -1 : 1;
            var mBoundsGr = getMethodGrindBounds(methodKey);
            nextUm = clamp(curUm + rawClicks * gInfo.umPerStep, mBoundsGr.minPhys, mBoundsGr.maxPhys);
            var residualUm = rawDeltaUm - (rawClicks * gInfo.umPerStep);
            if (Math.abs(residualUm) >= 9 && !isColdMethod) {
              var spillT = clamp(Math.round((-0.092 * residualUm) * 2) / 2, -2.0, 2.0);
              if (Math.abs(spillT) >= 0.5) {
                nextTempC = clamp(curTempC + spillT, minTempC, maxTempC);
                var spillF = Math.round(spillT * 9 / 5);
                var nextFSpill = Math.round(nextTempC * 9 / 5 + 32);
                thermalSpilloverNote = lens === 'scientist'
                  ? ('Fine-Tune Between Grinder Clicks: paired with ' + (spillF > 0 ? '+' : '') + spillF + ' \u00B0F (' + nextFSpill + ' \u00B0F) to balance ' + Math.round(Math.abs(residualUm)) + ' \u00B5m step residual.')
                  : ('Fine-Tune Between Grinder Clicks: paired with ' + nextFSpill + ' \u00B0F water so the grind step lands right in the sweet spot.');
              }
            }
            var gNext = mapNextGrinderDisplay(nextUm, gInfo, a, methodKey);
            var nextWaterFStr = nextTempC !== curTempC ? (' \u00B7 Water ' + Math.round(nextTempC * 9 / 5 + 32) + ' \u00B0F') : '';
            if (gInfo.curClicks != null && gNext.clicks != null && !gNext.incompatible) {
              var absCl = Math.abs(rawClicks);
              var unitSing = absCl === 1 ? gInfo.unit.replace(/s$/, '') : gInfo.unit;
              headline = 'Move ' + gInfo.grinderLabel + ' ' + absCl + ' ' + unitSing + ' ' + (rawClicks < 0 ? 'finer' : 'coarser') +
                ' (' + gInfo.curClicks + ' \u2192 ' + gNext.clicks + ')' + nextWaterFStr;
            } else {
              headline = 'Grind ' + (rawClicks < 0 ? 'finer' : 'coarser') + ' (' + curUm + ' \u2192 ' + nextUm + ' \u00B5m)' + nextWaterFStr;
            }
          }
        }
      } else {
        primaryLever = 'ratio';
        var wantTighter = dy < 0;
        var ratBlocked = wantTighter ? tabu.ratioTighter : tabu.ratioWider;
        if (ratBlocked) {
          tabuPivotReason = 'Smart Dial Memory (Skipping Past Dip): ' + ratBlocked + ' \u2014 adjusting Grind instead of repeating that ratio change!';
          var pivClicks = wantTighter ? -1 : 1;
          var mBoundsPiv = getMethodGrindBounds(methodKey);
          nextUm = clamp(curUm + pivClicks * gInfo.umPerStep, mBoundsPiv.minPhys, mBoundsPiv.maxPhys);
          var gPiv = mapNextGrinderDisplay(nextUm, gInfo, a, methodKey);
          headline = (gInfo.curClicks != null && gPiv.clicks != null && !gPiv.incompatible)
            ? ('Move ' + gInfo.grinderLabel + ' 1 ' + gInfo.unit.replace(/s$/, '') + ' ' + (pivClicks < 0 ? 'finer' : 'coarser') + ' (' + gInfo.curClicks + ' \u2192 ' + gPiv.clicks + ')')
            : ('Grind ' + (pivClicks < 0 ? 'finer' : 'coarser') + ' (' + curUm + ' \u2192 ' + nextUm + ' \u00B5m)');
        } else {
          var maxRatSpan = isEsp ? 0.85 : 3.0;
          /* Weak (dy < 0, my < 0) -> negative dRatio (tighter / less water); Strong (dy > 0, my > 0) -> positive dRatio (wider / more water) */
          var dRatio = Math.round((my * maxRatSpan) * (isEsp ? 20 : 10)) / (isEsp ? 20 : 10);
          if (Math.abs(dRatio) < (isEsp ? 0.15 : 0.5)) dRatio = dy < 0 ? (isEsp ? -0.2 : -0.7) : (isEsp ? 0.2 : 0.7);
          nextRatio = clamp(Math.round((curRatio + dRatio) * (isEsp ? 20 : 10)) / (isEsp ? 20 : 10), minRatioBound, maxRatioBound);
          nextWaterG = Math.round(doseG * nextRatio);
          headline = (dRatio < 0 ? 'Use Less Water (Richer)' : 'Add Water (Lighter)') + ': Ratio 1:' + curRatio + ' \u2192 1:' + nextRatio + ' (' + doseG + ' g : ' + nextWaterG + ' g)';
        }
      }
    }

    var dSweetPct = 0, dAcidSharpPct = 0, dBitterPct = 0, dEyPct = 0, dTdsPct = 0;
    if (core && typeof core.simulateBrew === 'function' && !isBalanced) {
      try {
        var simCur = core.simulateBrew({ methodKey: methodKey, grinderKey: gInfo.grinderKey, doseG: doseG, waterG: waterG, d50Um: curUm, kettleTempC: curTempC, agitation: (a.brew && a.brew.agitation) || 'standard' });
        var simNxt = core.simulateBrew({ methodKey: methodKey, grinderKey: gInfo.grinderKey, doseG: nextDoseG, waterG: nextWaterG, d50Um: nextUm, kettleTempC: nextTempC, agitation: nextAgitation });
        if (simCur && simNxt) {
          dEyPct = Math.round((simNxt.eyPct - simCur.eyPct) * 100) / 100;
          dTdsPct = Math.round((simNxt.tdsPct - simCur.tdsPct) * 1000) / 1000;
          if (simCur.waveFracs && simNxt.waveFracs) {
            dSweetPct = Math.round((simNxt.waveFracs.sweet - simCur.waveFracs.sweet) * 100);
            dBitterPct = Math.round((simNxt.waveFracs.bitter - simCur.waveFracs.bitter) * 100);
          }
        }
      } catch (_) {}
    }
    if (!isBalanced && dSweetPct === 0 && dBitterPct === 0) {
      if (dx < -0.18) { dSweetPct = Math.max(8, Math.round(Math.abs(dx) * 26)); dAcidSharpPct = -Math.max(10, Math.round(Math.abs(dx) * 32)); }
      else if (dx > 0.18) { dSweetPct = Math.max(7, Math.round(Math.abs(dx) * 22)); dBitterPct = -Math.max(11, Math.round(Math.abs(dx) * 34)); }
      else if (dy < -0.18) { dSweetPct = Math.max(9, Math.round(Math.abs(dy) * 24)); }
      else { dBitterPct = -Math.max(8, Math.round(Math.abs(dy) * 20)); dSweetPct = 9; }
    } else if (dx < -0.18 && dAcidSharpPct === 0) {
      dAcidSharpPct = -Math.max(10, Math.round(Math.abs(dx) * 30));
      if (dSweetPct < 6) dSweetPct = Math.max(8, Math.round(Math.abs(dx) * 24));
    } else if (dx > 0.18 && dBitterPct >= 0) {
      dBitterPct = -Math.max(10, Math.round(Math.abs(dx) * 30));
      if (dSweetPct < 5) dSweetPct = Math.max(7, Math.round(Math.abs(dx) * 20));
    }

    var cfDeltaParts = [];
    if (dSweetPct > 0) cfDeltaParts.push('+' + dSweetPct + '% caramel sweetness');
    if (dAcidSharpPct < 0) cfDeltaParts.push('\u2212' + Math.abs(dAcidSharpPct) + '% sharp sourness');
    if (dBitterPct < 0) cfDeltaParts.push('\u2212' + Math.abs(dBitterPct) + '% dry bitterness');
    if (!cfDeltaParts.length && !isBalanced) cfDeltaParts.push('smoother body & cleaner finish');

    var curTempFOut = Math.round(curTempC * 9 / 5 + 32);
    var nextTempFOut = Math.round(nextTempC * 9 / 5 + 32);
    var counterfactualLine = isBalanced
      ? ('Try #' + tryNum + ' hit the Sweet Bullseye (' + effStars.toFixed(2) + '/5) \u00B7 Recipe ' + doseG + ' g : ' + waterG + ' g (' + gInfo.curDisplay + ', ' + curTempFOut + ' \u00B0F).')
      : ('Try #' + tryNum + ' \u2192 Try #' + nextTryNum + ' Forecast: Expected ' + cfDeltaParts.join(', ') + (flowNoteInRx ? (' \u00B7 ' + flowNoteInRx) : ''));

    var nextDisp = mapNextGrinderDisplay(nextUm, gInfo, a, methodKey);
    var mipFlowTrace = (mipRes && mipRes.flowchartTrace) ? mipRes.flowchartTrace : null;
    var mipXBloomFix = (mipRes && mipRes.xbloomFix) ? mipRes.xbloomFix : null;
    var mipPhilipsFix = (mipRes && mipRes.philipsFix) ? mipRes.philipsFix : null;
    var minSafeRaw = Math.max(1, Number((mipRes && mipRes.minSafeRaw) || 1) || 1);

    /* M1 Carry-Forward Guard: When xBloom uses an external grinder, prioritize the external
       grinder adjustment over built-in xbloomFix.tempC unless the user specifically selected preground/temp pivot. */
    if (!isBalanced && isExternalGrinderActive && Math.abs(nextUm - curUm) >= 1) {
      if (/temp/i.test(String(primaryLever || '')) && mipRes && mipRes.nextRecipe && mipRes.nextRecipe.grindUm && Math.abs(+mipRes.nextRecipe.grindUm - curUm) >= 1) {
        var mBoundsExt = getMethodGrindBounds(methodKey);
        nextUm = clamp(Math.round(+mipRes.nextRecipe.grindUm), mBoundsExt.minPhys, mBoundsExt.maxPhys);
        nextDisp = mapNextGrinderDisplay(nextUm, gInfo, a, methodKey);
        primaryLever = 'grind';
      }
      var pfObj = mipFlowTrace && mipFlowTrace.primaryFix;
      var pfLever = pfObj && typeof pfObj === 'object' ? String(pfObj.lever || '').toLowerCase() : '';
      var pfSummary = typeof pfObj === 'string' ? pfObj : (pfObj && pfObj.summary ? String(pfObj.summary) : '');
      if (pfSummary && pfLever !== 'none' && pfLever !== 'hold' && pfLever !== 'temp' && !/balanced\s*&\s*sweet|lock\s*this\s*recipe/i.test(pfSummary) && !/temp/i.test(pfSummary)) {
        headline = pfSummary;
      } else if (primaryLever === 'grind') {
        if (gInfo.curClicks != null && nextDisp.clicks != null && !nextDisp.incompatible) {
          var dClExt = Math.max(1, Math.abs(Math.round((nextUm - curUm) / Math.max(1, gInfo.umPerStep))));
          headline = 'Adjust External ' + gInfo.grinderLabel + ' ' + dClExt + ' ' + (dClExt === 1 ? gInfo.unit.replace(/s$/, '') : gInfo.unit) + ' ' + (nextUm < curUm ? 'finer' : 'coarser') + ' (' + gInfo.curClicks + ' \u2192 ' + nextDisp.clicks + ')';
        } else {
          headline = 'Grind ' + (nextUm < curUm ? 'finer' : 'coarser') + ' (' + curUm + ' \u2192 ' + nextUm + ' \u00B5m)';
        }
      }
    }

    var xrayLine = 'D50 ' + curUm + ' \u2192 ' + nextUm + ' \u00B5m \u00B7 Ratio 1:' + curRatio + ' \u2192 1:' + nextRatio +
      ' \u00B7 Temp ' + curTempFOut + ' \u2192 ' + nextTempFOut + ' \u00B0F' +
      (actualS > 0 ? (' \u00B7 Time ' + actualS + 's/' + targetS + 's') : '') +
      (dEyPct ? (' \u00B7 \u0394EY ' + (dEyPct > 0 ? '+' : '') + dEyPct + '%') : '') +
      (dTdsPct ? (' \u00B7 \u0394TDS ' + (dTdsPct > 0 ? '+' : '') + dTdsPct + '%') : '');

    return {
      hasUserRated: tSt.hasUserRated !== false,
      symptom: obsSymptom,
      xbMode: effectiveXbMode,
      isExternalGrinder: isExternalGrinderActive,
      isBalanced: isBalanced,
      inGoldZone: inGoldZone,
      ringInfo: ringObj,
      tryNum: tryNum,
      nextTryNum: nextTryNum,
      chronRows: chronRows,
      grinderInfo: gInfo,
      measEy: measEy,
      bevOutG: outG,
      actualTimeS: actualS,
      targetTimeS: targetS,
      timeDeltaS: timeDeltaS,
      flowDiagnosticClue: flowInfo.flowClue,
      primaryLever: primaryLever,
      headline: headline,
      reason: (mipRes && mipRes.reason) || counterfactualLine,
      counterfactualLine: counterfactualLine,
      xrayLine: xrayLine,
      tabuPivotReason: tabuPivotReason,
      thermalSpilloverNote: thermalSpilloverNote,
      ultraFreshNote: ultraFreshNote,
      minSafeRaw: minSafeRaw,
      flowchartTrace: mipFlowTrace,
      xbloomFix: isExternalGrinderActive ? null : mipXBloomFix,
      philipsFix: mipPhilipsFix,
      hypotheses: (coreDiag && Array.isArray(coreDiag.hypotheses)) ? coreDiag.hypotheses : [],
      curRecipe: {
        methodKey: methodKey,
        doseG: doseG,
        waterG: waterG,
        ratio: curRatio,
        grindUm: curUm,
        grindSetting: gInfo.curDisplay || ((a.brew && a.brew.grind_setting) || (curUm + ' \u00B5m')),
        grindClicks: gInfo.curClicks,
        unit: gInfo.unit || 'clicks',
        grinderLabel: gInfo.grinderLabel || '',
        tempC: curTempC,
        tempF: Math.round(curTempC * 9 / 5 + 32),
        agitation: curAgitation
      },
      nextRecipe: {
        methodKey: methodKey,
        doseG: nextDoseG,
        waterG: nextWaterG,
        ratio: nextRatio,
        grindUm: nextUm,
        grindSetting: nextDisp.display,
        grindClicks: nextDisp.clicks,
        incompatible: !!nextDisp.incompatible,
        clamped: nextDisp.clamped || '',
        tempC: nextTempC,
        tempF: Math.round(nextTempC * 9 / 5 + 32),
        agitation: nextAgitation
      }
    };
  }

  function normalizeStep5Prescription(rxDoctor, tState, a, opts) {
    opts = opts || {};
    if (!rxDoctor || typeof rxDoctor !== 'object') {
      return { rx: rxDoctor, forcedStepDoc: null };
    }
    a = a || S.getApp();
    tState = tState || {};
    var curMethod = canonMethodForCupBrewGuard(
      (a.brew && a.brew.method) ||
      (rxDoctor.nextRecipe && rxDoctor.nextRecipe.methodKey) ||
      (rxDoctor.curRecipe && rxDoctor.curRecipe.methodKey) ||
      'v60'
    ) || 'v60';
    var boundsDoc = getMethodGrindBounds(curMethod);
    var doseNow = +opts.doseNow || +(a.brew && a.brew.dose) || (rxDoctor.curRecipe && +rxDoctor.curRecipe.doseG) || 15;
    var waterNow = +opts.waterNow || +(a.brew && a.brew.water) || (rxDoctor.curRecipe && +rxDoctor.curRecipe.waterG) || 250;
    var forcedStepDoc = null;
    var symDoc = String(tState.selectedSymptom || rxDoctor.symptom || '').toLowerCase();
    var gKeyDoc = String(
      (a.brew && (a.brew.grinderKey || a.brew.grinder)) ||
      (a.prefs && a.prefs.gear && a.prefs.gear.grinderKey) ||
      ''
    ).toLowerCase().replace(/_/g, '-');
    var isXbGrinderDoc = !gKeyDoc || gKeyDoc === 'xbloom-studio' || gKeyDoc === 'xbloom-original';
    var curUmDoc = +(a.brew && (a.brew.grindUm || a.brew.grind_um)) ||
      (rxDoctor.curRecipe && +rxDoctor.curRecipe.grindUm) ||
      (rxDoctor.grinderInfo && +rxDoctor.grinderInfo.curUm) || 0;
    var isExtremeMethodDoc = (
      curMethod === 'turkish' ||
      curMethod === 'espresso' ||
      curMethod === 'lever_espresso' ||
      curMethod === 'cold' ||
      curMethod === 'cold_drip' ||
      curMethod === 'moka' ||
      curMethod === 'press'
    );
    var hasXbStepDoc = !!(
      (a.brew && +a.brew.grindStep >= 10 && +a.brew.grindStep <= 80) ||
      /Step\s+\d+/i.test(String((a.brew && a.brew.grind_setting) || ''))
    );
    var inXbRangeDoc = curUmDoc <= 0 || (curUmDoc >= 245 && curUmDoc <= 980);
    var useXbStepDoctor = isXbGrinderDoc && !isExtremeMethodDoc && hasXbStepDoc && inXbRangeDoc;

    var rawNextUmInit = rxDoctor.nextRecipe ? (+rxDoctor.nextRecipe.grindUm || +rxDoctor.nextRecipe.d50Um || curUmDoc || boundsDoc.defaultUm) : (curUmDoc || boundsDoc.defaultUm);
    var grindMovedDoc = curUmDoc > 0 ? (Math.abs(rawNextUmInit - curUmDoc) >= 1) : false;
    var headlineLeakDoc = /Setting\s+\d+|Finest\s+setting\s+limit|Coarsest\s+setting\s+limit|xBloom\s+Studio|xBloom\s+Original|\d+\.\d+\s+steps|steps?\s+(?:FINER|COARSER)/i.test(String(rxDoctor.headline || ''));
    var settingLeakDoc = !!(rxDoctor.nextRecipe && /Setting\s+\d+|Finest\s+limit|Coarsest\s+limit|^Step\s+\d+$/i.test(String(rxDoctor.nextRecipe.grindSetting || '')));
    var isExplicitGrindDoc = (symDoc === 'sour' || symDoc === 'bitter' || symDoc === 'dry' || symDoc === 'astringent');

    if (symDoc !== 'great') {
      if (useXbStepDoctor) {
        var shouldSnapXb = opts.forceXbThreeStep
          ? (symDoc === 'sour' || symDoc === 'bitter' || symDoc === 'dry' || symDoc === 'astringent' || grindMovedDoc || headlineLeakDoc)
          : (symDoc === 'dry' || symDoc === 'astringent' || grindMovedDoc || headlineLeakDoc);
        if (shouldSnapXb) {
          var mapXbDoc = (typeof window !== 'undefined' && window.BTCoreV6 && window.BTCoreV6.psd && typeof window.BTCoreV6.psd.mapMicronsToGrinder === 'function')
            ? window.BTCoreV6.psd.mapMicronsToGrinder : null;
          var invXbDoc = (typeof window !== 'undefined' && typeof window.micronsForGrinderSetting === 'function')
            ? window.micronsForGrinderSetting : null;
          var curStepMap = mapXbDoc ? mapXbDoc(curUmDoc || 580, 'xbloom-studio', null, curMethod) : null;
          var curStepDoc = (a.brew && +a.brew.grindStep >= 1 && +a.brew.grindStep <= 80)
            ? Math.round(+a.brew.grindStep)
            : ((curStepMap && curStepMap.clicks != null) ? Math.round(curStepMap.clicks) : 43);
          var rawNextMap = mapXbDoc ? mapXbDoc(rawNextUmInit || curUmDoc || 580, 'xbloom-studio', null, curMethod) : null;
          var rawNextStep = (rawNextMap && rawNextMap.clicks != null) ? Math.round(rawNextMap.clicks) : curStepDoc;
          if (opts.forceXbThreeStep && (symDoc === 'sour' || symDoc === 'bitter' || symDoc === 'dry' || symDoc === 'astringent')) {
            forcedStepDoc = symDoc === 'sour'
              ? Math.max(1, curStepDoc - 3)
              : Math.min(80, curStepDoc + 3);
          } else if (symDoc === 'dry' || symDoc === 'astringent') {
            forcedStepDoc = Math.min(80, Math.max(curStepDoc + 1, rawNextStep));
          } else {
            forcedStepDoc = Math.max(1, Math.min(80, rawNextStep));
            if (forcedStepDoc === curStepDoc && Math.abs(rawNextUmInit - (curUmDoc || 580)) >= 5) {
              forcedStepDoc = rawNextUmInit < (curUmDoc || 580)
                ? Math.max(1, curStepDoc - 1)
                : Math.min(80, curStepDoc + 1);
            }
          }
          var nextUmDoc = (invXbDoc && invXbDoc('xbloom-studio', forcedStepDoc)) ? Math.round(invXbDoc('xbloom-studio', forcedStepDoc)) : Math.round(rawNextUmInit || curUmDoc || 580);
          rxDoctor.nextRecipe = rxDoctor.nextRecipe || {
            methodKey: curMethod,
            doseG: doseNow,
            waterG: waterNow,
            ratio: +((a.brew && a.brew.ratio) || 16),
            tempC: +((a.brew && a.brew.tempC) || 95),
            agitation: (a.brew && a.brew.agitation) || 'standard'
          };
          rxDoctor.nextRecipe.grindUm = nextUmDoc;
          rxDoctor.nextRecipe.d50Um = nextUmDoc;
          rxDoctor.nextRecipe.grindClicks = forcedStepDoc;
          rxDoctor.nextRecipe.grindSetting = 'Setting ' + forcedStepDoc;
          rxDoctor.nextRecipe.incompatible = false;
          var dStepDoc = Math.abs(forcedStepDoc - curStepDoc);
          if (symDoc !== 'weak' || grindMovedDoc || headlineLeakDoc) {
            rxDoctor.headline = dStepDoc > 0
              ? ('Grind ' + dStepDoc + ' ' + (dStepDoc === 1 ? 'step' : 'steps') + ' ' + (forcedStepDoc < curStepDoc ? 'finer' : 'coarser') + ' (Setting ' + curStepDoc + ' \u2192 Setting ' + forcedStepDoc + ')')
              : ('Hold grind at Setting ' + forcedStepDoc + ' (' + nextUmDoc + ' \u00B5m)');
          }
        }
      } else {
        var minPhysDoc = boundsDoc.minPhys;
        var maxPhysDoc = boundsDoc.maxPhys;
        var baseUmDoc = clamp(curUmDoc || boundsDoc.defaultUm, minPhysDoc, maxPhysDoc);
        var gLockedDoc = !!(rxDoctor.grinderInfo && rxDoctor.grinderInfo.grindLocked);
        if (!gLockedDoc && (isExplicitGrindDoc || grindMovedDoc || headlineLeakDoc || settingLeakDoc)) {
          rxDoctor.nextRecipe = rxDoctor.nextRecipe || {
            methodKey: curMethod,
            doseG: doseNow,
            waterG: waterNow,
            ratio: +((a.brew && a.brew.ratio) || 16),
            grindUm: baseUmDoc,
            d50Um: baseUmDoc,
            tempC: +((a.brew && a.brew.tempC) || 95),
            agitation: (a.brew && a.brew.agitation) || 'standard'
          };
          var rawNextUm = +rxDoctor.nextRecipe.grindUm || +rxDoctor.nextRecipe.d50Um || baseUmDoc;
          var wantDirDoc = symDoc === 'sour'
            ? -1
            : ((symDoc === 'bitter' || symDoc === 'dry' || symDoc === 'astringent')
              ? 1
              : (rawNextUm < baseUmDoc ? -1 : (rawNextUm > baseUmDoc ? 1 : (/FINER/i.test(String(rxDoctor.headline || '')) ? -1 : (/COARSER/i.test(String(rxDoctor.headline || '')) ? 1 : 0)))));
          var atPhysLimit = (wantDirDoc < 0 && baseUmDoc <= minPhysDoc) || (wantDirDoc > 0 && baseUmDoc >= maxPhysDoc);
          var targetUmDoc = atPhysLimit ? baseUmDoc : clamp(Math.round(rawNextUm), minPhysDoc, maxPhysDoc);
          var movedWrongOrFlat = !atPhysLimit && wantDirDoc !== 0 && ((wantDirDoc < 0)
            ? (baseUmDoc > minPhysDoc && !(targetUmDoc < baseUmDoc))
            : (baseUmDoc < maxPhysDoc && !(targetUmDoc > baseUmDoc)));
          if (movedWrongOrFlat) {
            targetUmDoc = wantDirDoc < 0
              ? Math.max(minPhysDoc, Math.round(baseUmDoc - boundsDoc.fallbackStepUm))
              : Math.min(maxPhysDoc, Math.round(baseUmDoc + boundsDoc.fallbackStepUm));
          }
          rxDoctor.nextRecipe.grindUm = targetUmDoc;
          rxDoctor.nextRecipe.d50Um = targetUmDoc;
          var gInfoDoc = rxDoctor.grinderInfo || resolveActiveGrinder(a, baseUmDoc, curMethod);
          var gNextDoc = mapNextGrinderDisplay(targetUmDoc, gInfoDoc, a, curMethod);
          var isOutOfXbRange = !!(isXbGrinderDoc && (isExtremeMethodDoc || targetUmDoc < 180 || targetUmDoc > 1050));
          if (gNextDoc && !gNextDoc.incompatible && !isOutOfXbRange) {
            rxDoctor.nextRecipe.grindClicks = gNextDoc.clicks;
            rxDoctor.nextRecipe.grindSetting = gNextDoc.display || (targetUmDoc + ' \u00B5m');
            rxDoctor.nextRecipe.incompatible = false;
          } else {
            rxDoctor.nextRecipe.grindClicks = null;
            rxDoctor.nextRecipe.incompatible = true;
            rxDoctor.nextRecipe.grindSetting = targetUmDoc + ' \u00B5m' + (atPhysLimit ? (wantDirDoc < 0 ? ' (Finest limit)' : ' (Coarsest limit)') : '');
          }
          if (atPhysLimit) {
            rxDoctor.headline = 'At ' + (wantDirDoc < 0 ? 'finest' : 'coarsest') + ' physical limit (' + baseUmDoc + ' \u00B5m)';
          } else if (targetUmDoc !== baseUmDoc && (isExplicitGrindDoc || movedWrongOrFlat || isOutOfXbRange || (gNextDoc && gNextDoc.incompatible) || headlineLeakDoc)) {
            if (!isOutOfXbRange && gInfoDoc && gInfoDoc.curClicks != null && gNextDoc && gNextDoc.clicks != null && !gNextDoc.incompatible && gNextDoc.clicks !== gInfoDoc.curClicks) {
              var absClExt = Math.max(1, Math.abs(Math.round(gNextDoc.clicks - gInfoDoc.curClicks)));
              var unitExt = absClExt === 1 ? (gInfoDoc.unit || 'clicks').replace(/s$/, '') : (gInfoDoc.unit || 'clicks');
              rxDoctor.headline = 'Move ' + (gInfoDoc.grinderLabel || 'Grinder') + ' ' + absClExt + ' ' + unitExt + ' ' + (targetUmDoc < baseUmDoc ? 'finer' : 'coarser') + ' (' + gInfoDoc.curClicks + ' \u2192 ' + gNextDoc.clicks + ')';
            } else {
              rxDoctor.headline = 'Grind ' + (targetUmDoc < baseUmDoc ? 'finer' : 'coarser') + ' (' + baseUmDoc + ' \u2192 ' + targetUmDoc + ' \u00B5m)';
            }
          } else if (headlineLeakDoc) {
            if (symDoc === 'weak' && rxDoctor.nextRecipe && +rxDoctor.nextRecipe.ratio > 0) {
              var curRatFallback = +((a.brew && a.brew.ratio) || 16);
              rxDoctor.headline = 'Use Less Water (Richer): Ratio 1:' + curRatFallback + ' \u2192 1:' + rxDoctor.nextRecipe.ratio + ' (' + (+rxDoctor.nextRecipe.doseG || doseNow) + ' g : ' + (+rxDoctor.nextRecipe.waterG || waterNow) + ' g)';
            } else {
              rxDoctor.headline = 'Hold grind at ' + targetUmDoc + ' \u00B5m';
            }
          }
        }
      }
      if (symDoc === 'weak') {
        var curRatDoc = +((a.brew && a.brew.ratio) || 16);
        if (!rxDoctor.nextRecipe) {
          rxDoctor.nextRecipe = {
            methodKey: curMethod,
            doseG: doseNow,
            waterG: waterNow,
            ratio: curRatDoc,
            grindUm: clamp(+(a.brew && a.brew.grindUm) || boundsDoc.defaultUm, boundsDoc.minPhys, boundsDoc.maxPhys),
            tempC: +((a.brew && a.brew.tempC) || 95),
            agitation: (a.brew && a.brew.agitation) || 'standard'
          };
        }
        if (!(+rxDoctor.nextRecipe.ratio < curRatDoc)) {
          rxDoctor.nextRecipe.ratio = Math.max(boundsDoc.isEsp ? 1.2 : 2.0, Math.round((curRatDoc - (boundsDoc.isEsp ? 0.2 : 1.0)) * 10) / 10);
          rxDoctor.nextRecipe.waterG = Math.round((+rxDoctor.nextRecipe.doseG || doseNow) * rxDoctor.nextRecipe.ratio);
        }
      }
      if (rxDoctor.nextRecipe && +rxDoctor.nextRecipe.grindUm > 0) {
        rxDoctor.nextRecipe.grindUm = clamp(Math.round(+rxDoctor.nextRecipe.grindUm), boundsDoc.minPhys, boundsDoc.maxPhys);
        rxDoctor.nextRecipe.d50Um = rxDoctor.nextRecipe.grindUm;
      }
    }
    return { rx: rxDoctor, forcedStepDoc: forcedStepDoc };
  }

  function buildStep5DiffGrid(rx, lens) {
    if (!rx || rx.inGoldZone || !rx.nextRecipe || !rx.curRecipe) return null;
    var cur = rx.curRecipe;
    var nxt = rx.nextRecipe;
    var rows = [];

    function fmtCap(s) {
      var str = String(s || 'standard').replace(/[_-]+/g, ' ').trim();
      return str ? (str.charAt(0).toUpperCase() + str.slice(1)) : 'Standard';
    }

    var grindChanged = Math.abs((+nxt.grindUm || 0) - (+cur.grindUm || 0)) >= 1 ||
      (cur.grindSetting && nxt.grindSetting && cur.grindSetting !== nxt.grindSetting) ||
      (cur.grindClicks != null && nxt.grindClicks != null && cur.grindClicks !== nxt.grindClicks);
    if (grindChanged) {
      var gDeltaTxt = '';
      if (cur.grindClicks != null && nxt.grindClicks != null && cur.grindClicks !== nxt.grindClicks) {
        var dCl = Math.round((nxt.grindClicks - cur.grindClicks) * 10) / 10;
        gDeltaTxt = (dCl > 0 ? '+' : '') + dCl + ' ' + (cur.unit || 'clicks') + (nxt.grindUm < cur.grindUm ? ' · Finer' : ' · Coarser');
      } else {
        gDeltaTxt = nxt.grindUm < cur.grindUm ? 'Finer' : 'Coarser';
      }
      if (lens === 'scientist' && Math.abs(nxt.grindUm - cur.grindUm) >= 1) {
        gDeltaTxt += ' (' + Math.round(cur.grindUm) + '\u2192' + Math.round(nxt.grindUm) + '\u00B5m)';
      }
      rows.push({
        label: 'Grind',
        before: cur.grindSetting || (Math.round(cur.grindUm) + ' \u00B5m'),
        after: nxt.grindSetting || (Math.round(nxt.grindUm) + ' \u00B5m'),
        delta: gDeltaTxt
      });
    }

    if (Math.abs((+nxt.tempC || 0) - (+cur.tempC || 0)) >= 0.4) {
      var dTempF = Math.round((nxt.tempC * 9 / 5 + 32) - (cur.tempC * 9 / 5 + 32));
      rows.push({
        label: 'Water',
        before: Math.round(cur.tempC * 9 / 5 + 32) + '\u00B0F',
        after: Math.round(nxt.tempC * 9 / 5 + 32) + '\u00B0F',
        delta: (dTempF > 0 ? '+' : '') + dTempF + '\u00B0F'
      });
    }

    var ratioChanged = Math.abs((+nxt.ratio || 0) - (+cur.ratio || 0)) >= 0.05;
    if (ratioChanged) {
      var waterNote = Math.abs((+nxt.waterG || 0) - (+cur.waterG || 0)) >= 1
        ? (' \u00B7 ' + Math.round(cur.waterG) + '\u2192' + Math.round(nxt.waterG) + 'g')
        : '';
      rows.push({
        label: 'Ratio',
        before: '1:' + cur.ratio,
        after: '1:' + nxt.ratio,
        delta: (nxt.ratio > cur.ratio ? 'Wider' : 'Richer') + waterNote
      });
    } else if (Math.abs((+nxt.waterG || 0) - (+cur.waterG || 0)) >= 1) {
      rows.push({
        label: 'Water Mass',
        before: Math.round(cur.waterG) + 'g',
        after: Math.round(nxt.waterG) + 'g',
        delta: (nxt.waterG > cur.waterG ? '+' : '') + Math.round(nxt.waterG - cur.waterG) + 'g'
      });
    }

    if (Math.abs((+nxt.doseG || 0) - (+cur.doseG || 0)) >= 0.1) {
      rows.push({
        label: 'Dose',
        before: cur.doseG + 'g',
        after: nxt.doseG + 'g',
        delta: (nxt.doseG > cur.doseG ? '+' : '') + (Math.round((nxt.doseG - cur.doseG) * 10) / 10) + 'g'
      });
    }

    var curAg = String(cur.agitation || 'standard').toLowerCase();
    var nxtAg = String(nxt.agitation || 'standard').toLowerCase();
    if (curAg !== nxtAg) {
      rows.push({
        label: 'Agitation',
        before: fmtCap(curAg),
        after: fmtCap(nxtAg),
        delta: nxtAg === 'gentle' ? 'Calmer Pour' : 'Updated'
      });
    }

    if (!rows.length) {
      rows.push({
        label: 'Target',
        before: cur.grindSetting || (Math.round(cur.grindUm) + ' \u00B5m'),
        after: nxt.grindSetting || (Math.round(nxt.grindUm) + ' \u00B5m'),
        delta: 'Hold & Refine'
      });
    }

    return S.h('div', {
      style: 'width:100%;max-width:100%;box-sizing:border-box;min-width:0;padding:10px 11px;border-radius:14px;background:var(--well,var(--bg-subtle));border:1px solid var(--line);display:flex;flex-direction:column;gap:8px'
    },
      S.h('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap' },
        S.h('span', { style: 'font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;color:var(--ink-secondary)', text: 'Try #' + rx.tryNum + ' \u2192 Try #' + rx.nextTryNum + ' Lever Changes' }),
        S.h('span', { class: 'bt-tc-badge is-gold', style: 'font-size:12px;padding:2px 8px', text: rows.length + (rows.length === 1 ? ' tweak saved' : ' tweaks saved') })
      ),
      S.h('div', {
        class: 'bt-step5-diff-grid',
        id: 'bt-step5-diff-grid',
        style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(138px,1fr));gap:7px;width:100%;max-width:100%;min-width:0'
      }, rows.map(function (r) {
        return S.h('div', {
          style: 'min-width:0;padding:7px 9px;border-radius:10px;background:var(--surface);border:1px solid var(--line-soft,var(--line));display:flex;flex-direction:column;gap:3px;box-sizing:border-box'
        },
          S.h('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:4px;flex-wrap:wrap' },
            S.h('span', { style: 'font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:0.04em;color:var(--ink-muted)', text: r.label }),
            r.delta ? S.h('span', { class: 'mono', style: 'font-size:12px;font-weight:700;color:var(--accent)', text: r.delta }) : null
          ),
          S.h('div', { class: 'mono', style: 'display:flex;align-items:baseline;flex-wrap:wrap;gap:5px;font-size:12px;line-height:1.25;overflow-wrap:anywhere' },
            S.h('span', { style: 'color:var(--ink-muted);text-decoration:line-through', text: r.before }),
            S.h('span', { style: 'color:var(--ink-muted)', text: '\u2192' }),
            S.h('b', { style: 'color:var(--ink);font-weight:800', text: r.after })
          )
        );
      }))
    );
  }

  /* Exact Pro Cupping (SCA-104-2024) Score Formula: 0.65625 * sum8 + 52.75 - 2*u - 4*d */
  function computeScaCvaScore(tSt) {
    var activeVals = [];
    CVA_ATTRS.forEach(function (at) {
      if (at.skippable && tSt.cvaSkipped[at.key]) return;
      activeVals.push(clamp(+tSt.cvaHedonic[at.key] || 7, 1, 9));
    });
    var meanVal = activeVals.length
      ? activeVals.reduce(function (s, v) { return s + v; }, 0) / activeVals.length
      : 7;
    var sum8 = 0;
    CVA_ATTRS.forEach(function (at) {
      if (at.skippable && tSt.cvaSkipped[at.key]) sum8 += meanVal;
      else sum8 += clamp(+tSt.cvaHedonic[at.key] || 7, 1, 9);
    });
    var uPenalty = Math.max(0, Math.min(5, Math.round(+tSt.cvaNonUniform || 0))) * 2;
    var dPenalty = (tSt.defectType ? Math.max(1, Math.min(5, Math.round(+tSt.cvaDefectiveCups || 1))) : 0) * 4;
    var raw = 0.65625 * sum8 + 52.75 - uPenalty - dPenalty;
    return Math.round(clamp(raw, 0, 100) * 4) / 4;
  }

  function qualityTierForScore(score100, stars, hasRated, ringIdx) {
    if (!hasRated) {
      return { text: 'Ready to Score \u00B7 Tap Stars or Diagnosis Below', tone: 'is-soft', heroCls: '' };
    }
    if (score100 >= 87.5 || (stars >= 4.5 && ringIdx === 0)) {
      return { text: 'Dialed Bullseye \u00B7 Specialty Outstanding', tone: 'is-good', heroCls: 'is-outstanding' };
    }
    if (score100 >= 83.0 || stars >= 4.0) {
      return { text: 'Very Good \u00B7 Sweet & Balanced', tone: 'is-good', heroCls: 'is-very-good' };
    }
    if (score100 >= 79.0 || stars >= 3.5) {
      return { text: 'Good Cup \u00B7 Worth a Small Tweak', tone: 'is-gold', heroCls: 'is-very-good' };
    }
    return { text: 'Needs Adjustment', tone: 'is-warn', heroCls: 'is-warn' };
  }

  /* Unified Calibrated Scoring across Quick (30s), Guided (90s), and Pro SCA Cupping */
  function computeUnifiedSensoryScore(tSt) {
    var ringIdx = ringInfoForXY(tSt.padX, tSt.padY).ring;
    if (tSt.mode === 'cva') {
      var cvaSc = computeScaCvaScore(tSt);
      var cvaStars = (tSt.hasUserRated && +tSt.stars > 0)
        ? clamp(+tSt.stars, 0.25, 5.0)
        : clamp(Math.round((1.0 + ((cvaSc - 58.0) / 34.0) * 4.0) * 4) / 4, 1.0, 5.0);
      var uPen = Math.max(0, Math.min(5, Math.round(+tSt.cvaNonUniform || 0))) * 2;
      var dPen = (tSt.defectType ? Math.max(1, Math.min(5, Math.round(+tSt.cvaDefectiveCups || 1))) : 0) * 4;
      var toSub = function (h) { return (5.5 + clamp(+h || 7, 1, 9) * 0.5).toFixed(1); };
      var cvaTier = qualityTierForScore(cvaSc, cvaStars, true, ringIdx);
      return {
        rated: true,
        score100: cvaSc,
        stars: cvaStars,
        tierText: cvaTier.text,
        tierTone: cvaTier.tone,
        heroCls: cvaTier.heroCls,
        breakdown: [
          { label: 'Acidity', val: toSub(tSt.cvaHedonic.acidity) },
          { label: 'Sweetness', val: toSub(tSt.cvaHedonic.sweetness) },
          { label: 'Body', val: toSub(tSt.cvaHedonic.mouthfeel) },
          { label: 'Finish', val: toSub(tSt.cvaHedonic.aftertaste) },
          { label: 'Clean / Uniformity', val: Math.max(0, 10 - uPen) + '/10' },
          { label: '-Defects', val: dPen > 0 ? ('-' + dPen) : '0', isDefect: dPen > 0 }
        ]
      };
    }

    if (!tSt.hasUserRated || !(+tSt.stars > 0)) {
      return {
        rated: false,
        score100: 0,
        stars: 0,
        tierText: 'Ready to Score \u00B7 Tap Stars or Diagnosis Below',
        tierTone: 'is-soft',
        heroCls: '',
        breakdown: [
          { label: 'Acidity', val: '--' },
          { label: 'Sweetness', val: '--' },
          { label: 'Body', val: '--' },
          { label: 'Finish', val: '--' },
          { label: 'Clean / Uniformity', val: '10/10' },
          { label: '-Defects', val: '0', isDefect: false }
        ]
      };
    }

    var effStars = clamp(+tSt.stars, 0.25, 5.0);
    var starBase = 58.0 + ((effStars - 1.0) / 4.0) * 34.0;
    var rDist = Math.hypot(+tSt.padX || 0, +tSt.padY || 0);
    var padAdj = rDist <= 0.20 ? 0.75 : -Math.min(3.5, (rDist - 0.20) * 3.0);

    var gi = tSt.guidedInt || {};
    var gl = tSt.guidedLike || {};
    var traitSub = function (key, idealMid) {
      var intV = clamp(+gi[key] || idealMid, 1, 5);
      var lk = gl[key] || 'just_right';
      var baseT = 7.2 + ((effStars - 3.0) * 0.75);
      if (lk === 'just_right') baseT += 0.35 + (key === 'sweetness' ? (intV - 3) * 0.15 : 0);
      else if (lk === 'too_little') baseT -= 0.75;
      else if (lk === 'too_much') baseT -= 0.90;
      if (key === 'finish' && intV >= 5 && lk === 'too_much') baseT -= 0.4;
      return clamp(baseT, 6.0, 9.8);
    };

    var acSub = traitSub('acidity', 3);
    var swSub = traitSub('sweetness', 4);
    var bdSub = traitSub('body', 3);
    var fnSub = traitSub('finish', 2);

    var guidedDelta = 0;
    if (tSt.mode === 'guided') {
      var rightCnt = ['acidity', 'sweetness', 'bitterness', 'body', 'finish'].filter(function (k) {
        return (gl[k] || 'just_right') === 'just_right';
      }).length;
      guidedDelta = (rightCnt - 3.5) * 0.55 + ((+gi.sweetness || 4) - 3) * 0.35 - Math.max(0, (+gi.bitterness || 2) - 3.5) * 0.6;
    }

    var defPen = (tSt.defectType ? 4 : 0);
    var rawSc = starBase + padAdj + guidedDelta - defPen;
    var finalSc = Math.round(clamp(rawSc, 58.0, 99.0) * 4) / 4;
    var cleanPts = clamp(Math.round(10 - Math.max(0, rDist - 0.35) * 4), 4, 10);
    var tier = qualityTierForScore(finalSc, effStars, true, ringIdx);

    return {
      rated: true,
      score100: finalSc,
      stars: effStars,
      tierText: tier.text,
      tierTone: tier.tone,
      heroCls: tier.heroCls,
      breakdown: [
        { label: 'Acidity', val: acSub.toFixed(1) },
        { label: 'Sweetness', val: swSub.toFixed(1) },
        { label: 'Body', val: bdSub.toFixed(1) },
        { label: 'Finish', val: fnSub.toFixed(1) },
        { label: 'Clean / Uniformity', val: cleanPts + '/10' },
        { label: '-Defects', val: defPen > 0 ? ('-' + defPen) : '0', isDefect: defPen > 0 }
      ]
    };
  }

  function syncGuidedToPad(tSt) {
    var acL = tSt.guidedLike.acidity;
    var btL = tSt.guidedLike.bitterness;
    var fnL = tSt.guidedLike.finish;
    var bdL = tSt.guidedLike.body;
    var nx = 0, ny = 0;
    if (acL === 'too_much') nx -= 0.46;
    if (btL === 'too_much' || fnL === 'too_much') nx += 0.48;
    if (tSt.guidedLike.sweetness === 'too_little' && Math.abs(nx) < 0.15) {
      nx = (+tSt.guidedInt.acidity >= +tSt.guidedInt.bitterness) ? -0.34 : 0.34;
    }
    if (bdL === 'too_little') ny = -0.44;
    else if (bdL === 'too_much') ny = 0.44;
    tSt.padX = clamp(nx, -0.95, 0.95);
    tSt.padY = clamp(ny, -0.95, 0.95);
  }

  function isStep5CoffeeUnknownVal(val) {
    var s = String(val == null ? '' : val).trim().toLowerCase();
    if (!s) return false;
    var compact = s.replace(/[^a-z0-9]/g, '');
    return compact === 'unknown' || compact === 'unsure' || compact === 'notsure' ||
      compact === 'dontknow' || compact === 'idontknow' || compact === 'unlisted' ||
      compact === 'unlabeled' || compact === 'none' || compact === 'nonelisted' ||
      compact === 'notonbag' || compact === 'na';
  }

  function resolveStep5CoffeeBagNotes(a) {
    a = a || S.getApp();
    if (!a || typeof a !== 'object') return '';
    a.coffee = a.coffee || {};
    var co = a.coffee;
    var direct = String(co.bag_notes || co.bagNotes || co.notes || co.flavors || '').trim();
    if (direct && !isStep5CoffeeUnknownVal(direct)) {
      co.bag_notes = direct;
      co.notes = direct;
      co.notesUnsure = '';
      co.bagNotesUnsure = '';
      co.notes_unknown = '';
      return direct;
    }

    var storage = (typeof window !== 'undefined' && window.BTStorage) ? window.BTStorage : null;
    var normPart = function (v) { return String(v || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); };
    var cid = String(co.id || co.coffee_id || '').trim();
    if (cid === 'cf_1' || /^uf_|^bag_/i.test(cid)) cid = '';
    var cName = normPart(co.name || co.coffee_name || '');
    var cRoast = normPart(co.roaster || '');
    var matchesRec = function (rec) {
      if (!rec || typeof rec !== 'object') return false;
      var rid = String(rec.coffee_id || rec.id || '').trim();
      if (cid && rid && rid === cid) return true;
      var rName = normPart(rec.name || rec.coffee_name || rec.coffee || '');
      var rRoast = normPart(rec.roaster || '');
      if (cName && rName === cName) {
        if (!cRoast || !rRoast || cRoast === rRoast) return true;
      }
      return false;
    };

    var vaultRec = null;
    try {
      var vList = (storage && typeof storage.getCoffeesVaultList === 'function') ? storage.getCoffeesVaultList() : null;
      if (!Array.isArray(vList) && typeof localStorage !== 'undefined') {
        var rawV = localStorage.getItem('brew-and-cup-coffees-v1');
        if (rawV) {
          var parsedV = JSON.parse(rawV);
          vList = Array.isArray(parsedV) ? parsedV : (parsedV && Array.isArray(parsedV.list) ? parsedV.list : null);
        }
      }
      if (Array.isArray(vList)) vaultRec = vList.find(matchesRec) || null;
    } catch (_) {}

    var uRec = null;
    try {
      if (storage && typeof storage.buildUnifiedCoffeesIndex === 'function') {
        var uList = storage.buildUnifiedCoffeesIndex();
        if (Array.isArray(uList)) uRec = uList.find(matchesRec) || null;
      }
    } catch (_) {}

    var mergeFields = [
      'origin', 'region', 'farm', 'farm_or_station', 'producer', 'harvest_year',
      'varietal', 'species', 'blend', 'process', 'process_sub', 'process_details',
      'decaf', 'decaf_process', 'roast', 'roast_date', 'is_frozen', 'frozen_date',
      'elevation_m', 'elevText', 'density', 'personal_note', 'agtron',
      'bean_agtron', 'ground_agtron', 'agtron_scale', 'roast_delta',
      'psd_d10_um', 'psd_d50_um', 'psd_d90_um', 'psd_span'
    ];
    [vaultRec, uRec].forEach(function (src) {
      if (!src) return;
      mergeFields.forEach(function (fk) {
        if ((!co[fk] || isStep5CoffeeUnknownVal(co[fk])) && src[fk] && !isStep5CoffeeUnknownVal(src[fk])) {
          co[fk] = src[fk];
        }
      });
    });

    var foundNotes = '';
    [vaultRec, uRec].some(function (src) {
      if (!src) return false;
      var cand = String(src.bag_notes || src.bagNotes || src.notes || src.flavors || '').trim();
      if (cand && !isStep5CoffeeUnknownVal(cand)) {
        foundNotes = cand;
        return true;
      }
      return false;
    });
    if (foundNotes) {
      co.bag_notes = foundNotes;
      co.notes = foundNotes;
      co.notesUnsure = '';
      co.bagNotesUnsure = '';
      co.notes_unknown = '';
      return foundNotes;
    }
    return '';
  }

  /* v8.0: N-Coffee Blend save context — finalized components, per-bag grams for deduction & display */
  function buildStep5BlendContext(a, co) {
    if (!co || co.isBlend !== true) return null;
    try {
      if (typeof window !== 'undefined' && window.BTCoffeeEntry && typeof window.BTCoffeeEntry.finalizeBlend === 'function') {
        window.BTCoffeeEntry.finalizeBlend(co);
      }
    } catch (_) {}
    var rawComps = Array.isArray(co.blendComponents) ? co.blendComponents.filter(function (x) { return x && typeof x === 'object'; }) : [];
    if (rawComps.length < 2) return null;
    var matchedCbBlend = getMatchingCupBrew(a);
    var dose = +((matchedCbBlend && matchedCbBlend.dose) || (a.brew && a.brew.dose) || 15);
    if (!(dose > 0 && isFinite(dose))) dose = 15;
    var comps = rawComps.map(function (c) { return Object.assign({}, c); });
    var sumW = comps.reduce(function (s, c) { return s + (+c.weightG > 0 ? +c.weightG : 0); }, 0);
    var sumP = comps.reduce(function (s, c) { return s + (+c.ratioPct > 0 ? +c.ratioPct : 0); }, 0);
    var runningG = 0;
    var runningPct = 0;
    comps.forEach(function (c, idx) {
      var frac = sumW > 0
        ? (+c.weightG > 0 ? +c.weightG / sumW : 1 / comps.length)
        : (sumP > 0 ? (+c.ratioPct > 0 ? +c.ratioPct / sumP : 1 / comps.length) : (1 / comps.length));
      if (idx === comps.length - 1) {
        c.weightG = Math.max(0.1, Math.round((dose - runningG) * 10) / 10);
        c.ratioPct = Math.max(1, 100 - runningPct);
      } else {
        c.weightG = Math.max(0.1, Math.round(dose * frac * 10) / 10);
        c.ratioPct = Math.max(1, Math.round(frac * 100));
        runningG += c.weightG;
        runningPct += c.ratioPct;
      }
    });
    var toCoffee = function (comp) {
      return { id: comp.coffeeId || '', coffee_id: comp.coffeeId || '', name: comp.name || '', coffee_name: comp.name || '', roaster: comp.roaster || '' };
    };
    var fmtG = function (g) { return String(Math.round(g * 10) / 10).replace(/\.0$/, '') + 'g'; };
    var A = comps[0];
    var B = comps[1];
    return {
      components: comps,
      coffees: comps.map(toCoffee),
      blendId: co.blendId || '',
      displayName: String(co.name || '').trim() || (comps.map(function (c) { return c.name || 'Coffee'; }).join(' + ') + ' Blend'),
      coffeeA: toCoffee(A),
      coffeeB: toCoffee(B),
      gramsA: A.weightG,
      gramsB: B.weightG,
      splitLabel: comps.map(function (c, idx) {
        var tag = String.fromCharCode(65 + idx);
        return fmtG(c.weightG) + ' ' + tag;
      }).join(' + ') + ' (' + comps.map(function (c) { return c.ratioPct; }).join('/') + ')'
    };
  }

  /* Persist Lossless 129-Column History Row + Deduct Bag Grams + Apply Next-Cup Fix / Gold Lock */
  function saveStep5TastingAndApply(tSt, rx, opts) {
    opts = opts || {};
    var a = S.getApp();
    var st = S.getState();
    if (rx && typeof rx === 'object') {
      rx = normalizeStep5Prescription(rx, tSt, a, { forceXbThreeStep: false }).rx;
    }
    var storage = (typeof window !== 'undefined' && window.BTStorage) ? window.BTStorage : null;
    var effStars = +tSt.stars > 0 ? +tSt.stars : 4.25;
    var lockGold = !!(opts.lockGold != null ? opts.lockGold : tSt.goldLocked);
    if (tSt.excludeLearning || tSt.notMyStyle) lockGold = false;

    st.stars = effStars;
    st.pad_xy = [Math.round(tSt.padX * 100) / 100, Math.round(tSt.padY * 100) / 100];
    st.general_notes = tSt.notes || '';
    st.exclude_learning = !!(tSt.excludeLearning || tSt.notMyStyle);
    st.outlier_reason = tSt.excludeLearning ? 'off_palate' : (tSt.notMyStyle ? 'not_my_style' : '');
    st.dial_locked = lockGold ? 'yes' : '';

    var sym = lockGold ? 'great'
      : (tSt.selectedSymptom ? String(tSt.selectedSymptom)
      : (rx.primaryLever === 'channeling' ? 'uneven'
      : (tSt.padX < -0.20 ? 'sour'
      : (tSt.padX > 0.20 ? (tSt.guidedLike.finish === 'too_much' ? 'astringent' : 'bitter')
      : (tSt.padY < -0.20 ? 'weak'
      : (tSt.padY > 0.20 ? 'strong' : 'great'))))));

    st.fix_symptom = sym;
    st.quick = st.quick || {};
    st.quick.sym = sym;
    st.quick.make = tSt.makeAgain || (effStars >= 3.75 ? 'yes' : 'maybe');
    st.quick.liked = tSt.userNotes.slice();
    st.quick.notLiked = tSt.dislikedNotes.slice();
    st.quick.areas = {
      acidity: tSt.guidedLike.acidity === 'just_right' ? 'good' : (tSt.guidedLike.acidity ? 'notgood' : 'good'),
      sweetness: tSt.guidedLike.sweetness === 'just_right' ? 'good' : (tSt.guidedLike.sweetness ? 'okay' : 'good'),
      taste: tSt.guidedLike.bitterness === 'too_much' ? 'notgood' : 'good',
      body: tSt.guidedLike.body === 'just_right' ? 'good' : 'okay',
      aftertaste: tSt.guidedLike.finish === 'too_much' ? 'notgood' : 'good'
    };

    st.desc = {
      acidity: clamp(+tSt.guidedInt.acidity || 3, 1, 5),
      sweetness: clamp(+tSt.guidedInt.sweetness || 4, 1, 5),
      bitterness: clamp(+tSt.guidedInt.bitterness || 2, 1, 5),
      body: clamp(+tSt.guidedInt.body || 3, 1, 5),
      astringency: clamp(+tSt.guidedInt.finish || 2, 1, 5),
      clarity: tSt.guidedInt.body <= 2 ? 5 : 4
    };
    st.words = st.words || {};
    st.words.flavor = tSt.userNotes.slice();

    if (tSt.mode === 'cva' || tSt.step5Mode === 'cupping') {
      var cvaTot = computeScaCvaScore(tSt);
      var cvaHotSnap = Object.assign({}, tSt.cvaHot || {}, tSt.firstSnapshot || {});
      var cvaFinalMap = Object.assign({}, tSt.cvaHedonic || {});
      if (tSt.cvaCool && typeof tSt.cvaCool === 'object') {
        Object.keys(tSt.cvaCool).forEach(function (ck) {
          if (tSt.cvaCool[ck] != null) cvaFinalMap[ck] = tSt.cvaCool[ck];
        });
      }
      st.cva = {
        cur: 12,
        score: cvaFinalMap,
        fin: tSt.cvaRetasted ? Object.assign({}, cvaFinalMap) : {},
        first: cvaHotSnap,
        skip: Object.assign({}, tSt.cvaSkipped),
        desc: Object.assign({}, tSt.cvaDesc),
        intensity: Object.assign({}, tSt.cvaDesc),
        cata: tSt.userNotes.slice(),
        cool: { done: !!tSt.cvaRetasted, skipped: !tSt.cvaRetasted },
        nonUniform: +tSt.cvaNonUniform || 0,
        defective: tSt.defectType ? (+tSt.cvaDefectiveCups || 1) : 0,
        defect: !!tSt.defectType,
        dtype: tSt.defectType || '',
        sym: sym,
        total: cvaTot
      };
    } else {
      st.cva = { cur: 0 };
    }

    var restoredStep5BagNotes = resolveStep5CoffeeBagNotes(a);
    var matchInfo = computeWcrFlavorMatch(tSt.userNotes, restoredStep5BagNotes || (a.coffee && a.coffee.bag_notes));
    st.scratchReveal = {
      revealed: !!tSt.foilRevealed,
      matchPct: matchInfo.matchPct,
      userNotes: tSt.userNotes.slice()
    };

    var shRef = S.getShell();
    var mintFreshRowId = function () {
      if (shRef && typeof shRef.newId === 'function') return shRef.newId();
      if (typeof newId === 'function') return newId();
      return 'cup_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
    };
    var existingHist = (storage && typeof storage.getHistory === 'function') ? storage.getHistory() : null;
    if (!st.id || (existingHist && existingHist.ex && existingHist.ex.ids && existingHist.ex.ids.has(st.id))) {
      st.id = mintFreshRowId();
    }

    var co = (a && a.coffee) || {};
    /* v7.4 2-Coffee Blend: finalize combined identity + split the actual dose across Coffee A / Coffee B */
    var blendCtx = buildStep5BlendContext(a, co);
    var isCoffeeUnknownVal = isStep5CoffeeUnknownVal;
    var actualBagNotes = String(co.bag_notes || co.bagNotes || co.notes || restoredStep5BagNotes || '').trim();
    var hasActualBagNotes = !!(actualBagNotes && !isCoffeeUnknownVal(actualBagNotes));
    if (hasActualBagNotes) {
      co.bag_notes = actualBagNotes;
      co.notes = actualBagNotes;
      co.notesUnsure = '';
      co.bagNotesUnsure = '';
      co.notes_unknown = '';
    }
    var hasActualRoast = !!(co.roast && !isCoffeeUnknownVal(co.roast));
    var hasActualProc = !!(co.process && !isCoffeeUnknownVal(co.process));
    var hasActualOrig = !!(co.origin && !isCoffeeUnknownVal(co.origin));
    var hasActualElev = !!((+co.elevation_m >= 100 && +co.elevation_m <= 3600) || (co.density && !isCoffeeUnknownVal(co.density)));
    var hasActualDate = !!(co.roast_date && !isCoffeeUnknownVal(co.roast_date));

    var roastIsUnk = !hasActualRoast && !!(co.roastUnsure === 'yes' || co.roastUnsure === true || co.roast_unknown === 'yes' || co.roast_unknown === true || isCoffeeUnknownVal(co.roast));
    var procIsUnk = !hasActualProc && !!(co.processUnsure === 'yes' || co.processUnsure === true || co.process_unknown === 'yes' || co.process_unknown === true || isCoffeeUnknownVal(co.process));
    var origIsUnk = !hasActualOrig && !!(co.originUnsure === 'yes' || co.originUnsure === true || co.origin_unknown === 'yes' || co.origin_unknown === true || isCoffeeUnknownVal(co.origin));
    var elevIsUnk = !hasActualElev && !!(co.elevUnsure === 'yes' || co.elevUnsure === true || co.elevationUnsure === 'yes' || co.elev_unknown === 'yes' || co.elev_unknown === true || isCoffeeUnknownVal(co.elevation_m) || isCoffeeUnknownVal(co.elevText));
    var dateIsUnk = !hasActualDate && !!(co.dateUnsure === 'yes' || co.dateUnsure === true || co.roastDateUnsure === 'yes' || isCoffeeUnknownVal(co.roast_date));
    var notesIsUnk = !hasActualBagNotes && !!(co.notesUnsure === 'yes' || co.notesUnsure === true || co.bagNotesUnsure === 'yes' || isCoffeeUnknownVal(actualBagNotes));

    var srcBrew = getMatchingCupBrew(a) || a.brew || {};
    var tryMethod = String(srcBrew.key || (a.brew && a.brew.method) || srcBrew.method || (rx && rx.nextRecipe && rx.nextRecipe.methodKey) || 'v60');
    var tryDose = +srcBrew.dose || +(a.brew && a.brew.dose) || 15;
    var tryRatio = +srcBrew.ratio || +(a.brew && a.brew.ratio) || 16.5;
    var tryWater = +srcBrew.water || +(a.brew && a.brew.water) || Math.round(tryDose * tryRatio);
    var tryTempC = +srcBrew.temp_c || +(a.brew && a.brew.tempC) || (+srcBrew.tempF > 0 ? Math.round(((+srcBrew.tempF - 32) * 5 / 9) * 2) / 2 : 93);
    var tryTempF = +srcBrew.temp_f || +(a.brew && a.brew.tempF) || Math.round(tryTempC * 9 / 5 + 32);
    var tryGrindUm = +srcBrew.grind_um || +srcBrew.grindUm || +(a.brew && (a.brew.grindUm || a.brew.grind_um)) || 550;
    var tryGrindSetting = String(srcBrew.grind_setting || (a.brew && a.brew.grind_setting) || (rx && rx.grinderInfo && rx.grinderInfo.curDisplay) || '');
    var tryAgitation = String(srcBrew.agitation || (a.brew && a.brew.agitation) || 'standard');

    var overrides = {
      id: st.id,
      coffee: co,
      brew_method: tryMethod,
      brew_dose_g: String(tryDose),
      brew_water_g: String(tryWater),
      brew_ratio: String(tryRatio),
      brew_temp_c: String(tryTempC),
      brew_temp_f: String(tryTempF),
      brew_grind_target_um: String(tryGrindUm),
      brew_grind_setting: tryGrindSetting,
      brew_agitation: tryAgitation,
      cupBrew: Object.assign({}, srcBrew, {
        key: tryMethod,
        method: srcBrew.method || tryMethod,
        brew_method: tryMethod,
        dose: tryDose,
        water: tryWater,
        ratio: tryRatio,
        temp_c: tryTempC,
        temp_f: tryTempF,
        grind_um: tryGrindUm,
        grind_setting: tryGrindSetting,
        agitation: tryAgitation
      })
    };
    if (+tSt.tdsPct > 0) overrides.brew_tds_pct = +tSt.tdsPct;
    if (+rx.bevOutG > 0) overrides.brew_out_g = +rx.bevOutG;
    if (+rx.actualTimeS > 0) overrides.brew_actual_time_s = String(rx.actualTimeS);
    if (+rx.targetTimeS > 0) overrides.brew_time_s = String(rx.targetTimeS);
    if (tSt.inMugLogged) {
      overrides.pour_notes = ((a.brew && a.brew.pourNotes) ? a.brew.pourNotes + ' \u00B7 ' : '') + 'In-Mug Rescue: ' + tSt.inMugLogged;
    }

    var built = null;
    if (storage && typeof storage.buildRow === 'function') {
      try { built = storage.buildRow(overrides); } catch (_) {}
    }
    if (!built) {
      var base129 = (typeof emptyRowObj === 'function') ? emptyRowObj() : {};
      if (typeof COLUMNS !== 'undefined' && Array.isArray(COLUMNS)) {
        COLUMNS.forEach(function (colKey) {
          if (base129[colKey] === undefined) base129[colKey] = '';
        });
      }
      var parsedElevFallback = (!elevIsUnk && +co.elevation_m >= 100 && +co.elevation_m <= 3600) ? String(Math.round(+co.elevation_m)) : '';
      built = Object.assign(base129, {
        schema_version: '6.0',
        id: st.id || mintFreshRowId(),
        coffee_id: co.id || 'cf_1',
        saved_at: new Date().toISOString(),
        cupping_date: S.isoDaysAgo(0),
        mode: tSt.mode === 'cva' ? 'single_cup' : 'quick',
        roaster: co.roaster || '',
        coffee_name: co.name || 'Specialty Coffee',
        origin: origIsUnk ? 'unknown' : (co.origin || ''),
        process: procIsUnk ? 'unknown' : (co.process || ''),
        roast_level: roastIsUnk ? 'unknown' : (co.roast || ''),
        elevation_m: parsedElevFallback,
        elevation_class: elevIsUnk ? 'unknown' : (co.density || ''),
        roast_date: dateIsUnk ? '' : (co.roast_date || ''),
        bag_notes: hasActualBagNotes ? actualBagNotes : (notesIsUnk ? '' : ''),
        brew_method: tryMethod,
        brew_attempt: String(rx.tryNum),
        brew_dose_g: String(tryDose),
        brew_water_g: String(tryWater),
        brew_ratio: String(tryRatio),
        brew_temp_c: String(tryTempC),
        brew_temp_f: String(tryTempF),
        brew_grind_target_um: String(tryGrindUm),
        brew_grind_setting: tryGrindSetting,
        brew_agitation: tryAgitation,
        brew_time_s: rx.targetTimeS > 0 ? String(rx.targetTimeS) : '',
        brew_actual_time_s: rx.actualTimeS > 0 ? String(rx.actualTimeS) : '',
        brew_out_g: String(rx.bevOutG || ''),
        brew_tds_pct: +tSt.tdsPct > 0 ? String(tSt.tdsPct) : '',
        brew_ey_pct: rx.measEy != null ? String(rx.measEy) : '',
        my_rating_stars: String(effStars),
        dial_locked: lockGold ? 'yes' : '',
        make_again: st.quick.make,
        fix_symptom: sym,
        acidity_intensity: String(tSt.guidedInt.acidity || 3),
        sweetness_intensity: String(tSt.guidedInt.sweetness || 4),
        bitterness_intensity: String(tSt.guidedInt.bitterness || 2),
        body_intensity: String(tSt.guidedInt.body || 3),
        astringency_intensity: String(tSt.guidedInt.finish || 2),
        cva_intensity_json: tSt.excludeLearning ? JSON.stringify({ v6: { exclude_learning: true, outlier_reason: 'off_palate' } }) : '',
        flavors_liked: tSt.userNotes.join('; '),
        flavors_not_liked: tSt.dislikedNotes.join('; '),
        general_notes: tSt.notes || '',
        total_score: tSt.mode === 'cva' ? computeScaCvaScore(tSt).toFixed(2) : (computeUnifiedSensoryScore(tSt).rated ? computeUnifiedSensoryScore(tSt).score100.toFixed(1) : ''),
        score_kind: tSt.mode === 'cva' ? 'cva_affective' : 'quick'
      });
    } else {
      built.schema_version = '6.0';
      built.my_rating_stars = String(effStars);
      built.brew_attempt = String(rx.tryNum);
      if (!built.brew_method) built.brew_method = tryMethod;
      built.brew_dose_g = String(tryDose);
      built.brew_water_g = String(tryWater);
      built.brew_ratio = String(tryRatio);
      built.brew_temp_c = String(tryTempC);
      built.brew_temp_f = String(tryTempF);
      built.brew_grind_target_um = String(tryGrindUm);
      if (tryGrindSetting) built.brew_grind_setting = tryGrindSetting;
      if (tryAgitation) built.brew_agitation = tryAgitation;
      if (roastIsUnk) built.roast_level = 'unknown';
      if (procIsUnk) built.process = 'unknown';
      if (origIsUnk) built.origin = 'unknown';
      if (elevIsUnk) {
        built.elevation_m = '';
        built.elevation_class = 'unknown';
      } else if (+co.elevation_m >= 100 && +co.elevation_m <= 3600 && !built.elevation_m) {
        built.elevation_m = String(Math.round(+co.elevation_m));
      }
      if (dateIsUnk) {
        built.roast_date = '';
        built.days_since_roast = '';
      }
      if (hasActualBagNotes) {
        built.bag_notes = actualBagNotes;
      } else if (notesIsUnk) {
        built.bag_notes = '';
      }
      if (rx.actualTimeS > 0) {
        built.brew_actual_time_s = String(rx.actualTimeS);
        built.actual_time_s = String(rx.actualTimeS);
      }
      if (rx.targetTimeS > 0 && !built.brew_time_s) built.brew_time_s = String(rx.targetTimeS);
      if (+tSt.tdsPct > 0) built.brew_tds_pct = String(tSt.tdsPct);
      if (+tSt.tdsPct > 0 && rx.measEy != null) built.brew_ey_pct = String(rx.measEy);
      built.tdsMeasured = (+tSt.tdsPct > 0);
      built.fix_symptom = sym;
      if (tSt.mode === 'cva' || tSt.step5Mode === 'cupping') {
        built.total_score = computeScaCvaScore(tSt).toFixed(2);
        built.score_kind = 'cva_affective';
      } else {
        var uniSave = computeUnifiedSensoryScore(tSt);
        if (uniSave.rated) {
          built.total_score = uniSave.score100.toFixed(1);
          if (!built.score_kind) built.score_kind = 'quick';
        }
      }
    }

    if (built) {
      built.fix_symptom = sym;
      if (rx.actualTimeS > 0 && !built.actual_time_s) built.actual_time_s = String(rx.actualTimeS);
      built.tdsMeasured = (+tSt.tdsPct > 0);
      if (tSt.mode === 'cva' || tSt.step5Mode === 'cupping') {
        var cvaKeys8 = ['fragrance', 'aroma', 'flavor', 'aftertaste', 'acidity', 'sweetness', 'mouthfeel', 'overall'];
        cvaKeys8.forEach(function (ck) {
          var vFin = (tSt.cvaCool && tSt.cvaCool[ck] != null) ? tSt.cvaCool[ck]
            : ((tSt.cvaHot && tSt.cvaHot[ck] != null) ? tSt.cvaHot[ck] : tSt.cvaHedonic[ck]);
          if (vFin != null) built['cva_' + ck] = String(vFin);
          var vFirst = (tSt.firstSnapshot && tSt.firstSnapshot[ck] != null) ? tSt.firstSnapshot[ck]
            : (tSt.cvaHot && tSt.cvaHot[ck] != null ? tSt.cvaHot[ck] : null);
          if (vFirst != null) built['first_' + ck] = String(vFirst);
        });
        if (tSt.cvaRetasted) built.cva_retasted = 'yes';
      }
      built.dial_locked = lockGold ? 'yes' : '';
      built.dial_symptom = sym;
      built.dial_change = (!lockGold && rx && rx.headline) ? String(rx.headline) : '';
      try {
        var adapObj = {};
        if (built.recipe_adaptation_json) {
          var parsedAd = JSON.parse(built.recipe_adaptation_json);
          if (parsedAd && typeof parsedAd === 'object' && !Array.isArray(parsedAd)) adapObj = parsedAd;
        }
        adapObj.dial_symptom = sym;
        adapObj.dial_change = (!tSt.excludeLearning && !tSt.notMyStyle) ? built.dial_change : '';
        adapObj.tdsMeasured = (+tSt.tdsPct > 0);
        adapObj.v6 = Object.assign({}, (adapObj.v6 && typeof adapObj.v6 === 'object') ? adapObj.v6 : {}, { tdsMeasured: (+tSt.tdsPct > 0) });
        if (!tSt.excludeLearning && !tSt.notMyStyle && rx && rx.nextRecipe) {
          var prevGInfo = rx.grinderInfo || {};
          adapObj.next_recipe = {
            methodKey: rx.nextRecipe.methodKey,
            doseG: rx.nextRecipe.doseG,
            waterG: rx.nextRecipe.waterG,
            ratio: rx.nextRecipe.ratio,
            grindUm: rx.nextRecipe.grindUm,
            d50Um: rx.nextRecipe.grindUm,
            grindSetting: rx.nextRecipe.grindSetting || '',
            tempC: rx.nextRecipe.tempC,
            tempF: rx.nextRecipe.tempF,
            agitation: rx.nextRecipe.agitation || 'standard',
            fromTry: rx.tryNum,
            stars: effStars,
            diagStars: effStars,
            tdsPct: +tSt.tdsPct > 0 ? +tSt.tdsPct : null,
            diagTds: +tSt.tdsPct > 0 ? +tSt.tdsPct : null,
            prevUm: tryGrindUm,
            prevClicks: prevGInfo.curClicks != null ? prevGInfo.curClicks : null,
            prevTempC: tryTempC,
            prevRatio: tryRatio,
            symptom: sym,
            headline: rx.headline || '',
            locked: !!lockGold
          };
          co.pendingNextRecipe = adapObj.next_recipe;
          if (a.coffee && a.coffee !== co) a.coffee.pendingNextRecipe = adapObj.next_recipe;
        } else if (tSt.excludeLearning || tSt.notMyStyle) {
          /* Honor Off-Day Taste Shield / Not My Style: never persist a shifted next_recipe to row or Vault */
          delete adapObj.next_recipe;
          co.pendingNextRecipe = null;
          if (a.coffee && a.coffee !== co) a.coffee.pendingNextRecipe = null;
        }
        built.recipe_adaptation_json = JSON.stringify(adapObj);
      } catch (_) {}
      if (blendCtx) {
        try {
          var adapBlend = {};
          if (built.recipe_adaptation_json) {
            var parsedBlendAd = JSON.parse(built.recipe_adaptation_json);
            if (parsedBlendAd && typeof parsedBlendAd === 'object' && !Array.isArray(parsedBlendAd)) adapBlend = parsedBlendAd;
          }
          var ceBlend = (adapBlend.coffee_extra && typeof adapBlend.coffee_extra === 'object') ? adapBlend.coffee_extra : {};
          ceBlend.isBlend = true;
          ceBlend.blendComponents = blendCtx.components.map(function (bc) { return Object.assign({}, bc); });
          ceBlend.blendId = blendCtx.blendId;
          adapBlend.coffee_extra = ceBlend;
          built.recipe_adaptation_json = JSON.stringify(adapBlend);
        } catch (_) {}
        if (blendCtx.blendId) built.coffee_id = blendCtx.blendId;
        if (blendCtx.displayName) built.coffee_name = blendCtx.displayName;
      }
      try {
        var adapCtx = built.recipe_adaptation_json ? JSON.parse(built.recipe_adaptation_json) : {};
        if (adapCtx && typeof adapCtx === 'object' && !Array.isArray(adapCtx)) {
          var gearNow = (a.prefs && a.prefs.gear) || {};
          var brewNow = a.brew || {};
          if (gearNow.brewerMaterial && !adapCtx.brewerMaterial) adapCtx.brewerMaterial = String(gearNow.brewerMaterial);
          if (gearNow.preheat && !adapCtx.preheat) adapCtx.preheat = String(gearNow.preheat);
          var tpNow = srcBrew.tempProfile || brewNow.tempProfile || null;
          if (tpNow && typeof tpNow === 'object' && isFinite(+tpNow.startTempC) && isFinite(+tpNow.tailTempC) && !adapCtx.tempProfile) {
            adapCtx.tempProfile = { type: String(tpNow.type || 'step-down'), startTempC: +tpNow.startTempC, tailTempC: +tpNow.tailTempC };
          }
          if (a.prefs && a.prefs.palateTargets && typeof a.prefs.palateTargets === 'object' && !adapCtx.palateTargets) {
            adapCtx.palateTargets = Object.assign({}, a.prefs.palateTargets);
          }
          var tagsNow = srcBrew.appliedRecipeTags || brewNow.appliedRecipeTags;
          if (Array.isArray(tagsNow) && tagsNow.length && !adapCtx.appliedRecipeTags) {
            adapCtx.appliedRecipeTags = tagsNow.filter(function (t) { return typeof t === 'string'; }).slice(0, 8);
          }
          built.recipe_adaptation_json = JSON.stringify(adapCtx);
        }
      } catch (_) {}
    }

    if (storage && typeof storage.keepInBrowser === 'function') {
      try { storage.keepInBrowser(built); } catch (_) {}
    } else if (storage && typeof storage.appendHistoryRow === 'function') {
      try { storage.appendHistoryRow(built); } catch (_) {}
    }

    function normBagSigPart(s) {
      return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    }

    function resolveActiveBagWeightAfterBrew(stObj, coffeeObj, doseG, deductRes) {
      var doseRef = Math.max(1, +doseG || 15);
      if (deductRes && typeof deductRes === 'object') {
        if (deductRes.empty === true) {
          return { tracked: true, empty: true, remainingG: 0, cupsLeft: 0 };
        }
        if (deductRes.remaining_g != null && isFinite(+deductRes.remaining_g)) {
          var remFromRes = Math.max(0, Math.round(+deductRes.remaining_g * 10) / 10);
          var isEmpRes = remFromRes <= 0.4;
          return {
            tracked: true,
            empty: isEmpRes,
            remainingG: remFromRes,
            cupsLeft: isEmpRes ? 0 : Math.floor(remFromRes / doseRef)
          };
        }
      }
      var cid = String((coffeeObj && (coffeeObj.coffee_id || coffeeObj.id)) || '').trim().toLowerCase();
      var cname = normBagSigPart(coffeeObj && (coffeeObj.name || coffeeObj.coffee_name));
      var croast = normBagSigPart(coffeeObj && coffeeObj.roaster);
      var remFound = null;

      if (stObj && typeof stObj.getPricesList === 'function') {
        try {
          var plist = stObj.getPricesList() || [];
          for (var pi = 0; pi < plist.length; pi++) {
            var pe = plist[pi];
            if (!pe || pe.finished || pe.kind === 'pods') continue;
            var pIdHit = !!(cid && pe.coffee_id && String(pe.coffee_id).trim().toLowerCase() === cid);
            var pNmHit = !!(cname && normBagSigPart(pe.coffee) === cname && (!croast || !normBagSigPart(pe.roaster) || normBagSigPart(pe.roaster) === croast));
            if (pIdHit || pNmHit) {
              if (pe.rem_g != null && isFinite(+pe.rem_g)) { remFound = +pe.rem_g; break; }
            }
          }
        } catch (_) {}
      }
      if (remFound == null && stObj && typeof stObj.getCoffeesVaultList === 'function') {
        try {
          var vlist = stObj.getCoffeesVaultList() || [];
          for (var vi = 0; vi < vlist.length; vi++) {
            var ve = vlist[vi];
            if (!ve) continue;
            var vIdHit = !!(cid && (String(ve.coffee_id || ve.id || '').trim().toLowerCase() === cid));
            var vNmHit = !!(cname && normBagSigPart(ve.name || ve.coffee_name) === cname && (!croast || !normBagSigPart(ve.roaster) || normBagSigPart(ve.roaster) === croast));
            if ((vIdHit || vNmHit) && ve.remaining_g != null && ve.remaining_g !== '' && isFinite(+ve.remaining_g)) {
              remFound = +ve.remaining_g;
              break;
            }
          }
        } catch (_) {}
      }
      if (remFound == null && coffeeObj && coffeeObj.remaining_g != null && coffeeObj.remaining_g !== '' && isFinite(+coffeeObj.remaining_g)) {
        remFound = +coffeeObj.remaining_g;
      }
      if (remFound == null || !isFinite(remFound) || remFound < 0) {
        return { tracked: false, empty: false, remainingG: null, cupsLeft: null };
      }
      var remRounded = Math.max(0, Math.round(remFound * 10) / 10);
      var isEmp = remRounded <= 0.4;
      return {
        tracked: true,
        empty: isEmp,
        remainingG: remRounded,
        cupsLeft: isEmp ? 0 : Math.floor(remRounded / doseRef)
      };
    }

    var matchedCbSave = getMatchingCupBrew(a);
    var alreadyDeductedOnTimer = !!(matchedCbSave && (matchedCbSave._bagDeducted || matchedCbSave._blendDeducted));
    var usedDose = +((matchedCbSave && matchedCbSave.dose) || (a.brew && a.brew.dose) || 15);
    var deductResult = null;
    var blendBagStatus = null;
    if (blendCtx) {
      var compCoffeeA = blendCtx.coffeeA, compCoffeeB = blendCtx.coffeeB;
      var gA = blendCtx.gramsA, gB = blendCtx.gramsB;
      var blendCompsAll = Array.isArray(blendCtx.components) ? blendCtx.components : [];
      var blendCoffeesAll = Array.isArray(blendCtx.coffees) ? blendCtx.coffees : [compCoffeeA, compCoffeeB];
      var blendRes = null;
      var extraResults = [];
      if (!alreadyDeductedOnTimer && storage && usedDose > 0) {
        if (blendCompsAll.length <= 2 && typeof storage.deductBlendGrams === 'function') {
          try { blendRes = storage.deductBlendGrams(compCoffeeA, gA, compCoffeeB, gB, { silent: true }); } catch (_) {}
        } else if (typeof storage.deductBagGrams === 'function') {
          blendCompsAll.forEach(function (compItem, cIdx) {
            var cObj = blendCoffeesAll[cIdx] || { id: compItem.coffeeId || '', coffee_id: compItem.coffeeId || '', name: compItem.name || '', roaster: compItem.roaster || '' };
            var gPart = +compItem.weightG > 0 ? +compItem.weightG : (usedDose / Math.max(1, blendCompsAll.length));
            var rPart = null;
            try { rPart = storage.deductBagGrams(cObj, gPart, { silent: true }); } catch (_) {}
            extraResults.push(rPart);
          });
          blendRes = { ok: extraResults.some(Boolean), resA: extraResults[0] || null, resB: extraResults[1] || null };
        }
      }
      var remResA = null, remResB = null;
      if (blendRes && typeof blendRes === 'object') {
        remResA = blendRes.resA || (blendRes.remA != null ? (typeof blendRes.remA === 'object' ? blendRes.remA : { remaining_g: blendRes.remA }) : null);
        remResB = blendRes.resB || (blendRes.remB != null ? (typeof blendRes.remB === 'object' ? blendRes.remB : { remaining_g: blendRes.remB }) : null);
      }
      blendBagStatus = {
        a: resolveActiveBagWeightAfterBrew(storage, compCoffeeA, gA, remResA),
        b: resolveActiveBagWeightAfterBrew(storage, compCoffeeB, gB, remResB)
      };
    } else if (!alreadyDeductedOnTimer && storage && typeof storage.deductBagGrams === 'function' && usedDose > 0) {
      try { deductResult = storage.deductBagGrams(a.coffee, usedDose, { silent: true }); } catch (_) {}
    }
    var bagStatus = blendCtx
      ? { tracked: false, empty: false, remainingG: null, cupsLeft: null }
      : resolveActiveBagWeightAfterBrew(storage, a.coffee, usedDose, deductResult);

    var prevUmBeforeSave = +((matchedCbSave && (matchedCbSave.grind_um || matchedCbSave.grindUm)) || (a.brew && (a.brew.grindUm || a.brew.grind_um)) || (built && built.brew_grind_target_um) || 0);
    if (!tSt.excludeLearning && !tSt.notMyStyle) {
      if (lockGold) {
        a.recipeLocked = true;
        if (a.brew) {
          a.brew._savedDialedMethod = a.brew.method || '';
          a.brew.dialAdaptation = { adapted: false, locked: true, fromTry: rx.tryNum, stars: effStars };
        }
        if (storage && typeof storage.commitDialLock === 'function') {
          try {
            var hAll = S.getHistoryObjs();
            var lastObj = hAll[hAll.length - 1] || built;
            storage.commitDialLock(lastObj, true);
          } catch (_) {}
        }
      } else if (rx.nextRecipe && a.brew) {
        var saveMethodKey = canonMethodForCupBrewGuard(rx.nextRecipe.methodKey || a.brew.method || 'v60') || 'v60';
        var saveBounds = getMethodGrindBounds(saveMethodKey);
        var clampedSaveUm = clamp(Math.round(+rx.nextRecipe.grindUm || +a.brew.grindUm || saveBounds.defaultUm), saveBounds.minPhys, saveBounds.maxPhys);
        rx.nextRecipe.grindUm = clampedSaveUm;
        rx.nextRecipe.d50Um = clampedSaveUm;
        a.recipeLocked = false;
        if (rx.nextRecipe.methodKey) a.brew.method = rx.nextRecipe.methodKey;
        a.brew.dose = rx.nextRecipe.doseG;
        a.brew.water = rx.nextRecipe.waterG;
        a.brew.ratio = rx.nextRecipe.ratio;
        a.brew.grindUm = clampedSaveUm;
        a.brew.grind_um = clampedSaveUm;
        if (rx.nextRecipe.incompatible || rx.nextRecipe.clamped) {
          a.brew.grindStep = 0;
          a.brew.grindClicks = 0;
          a.brew.grind_setting = rx.nextRecipe.grindSetting || (clampedSaveUm + ' \u00B5m');
        } else if (rx.nextRecipe.grindSetting) {
          a.brew.grind_setting = rx.nextRecipe.grindSetting;
        }
        a.brew.tempC = rx.nextRecipe.tempC;
        a.brew.tempF = rx.nextRecipe.tempF;
        a.brew.agitation = rx.nextRecipe.agitation;
        if (a.brew.xbloomProfile) {
          a.brew.xbloomProfile.ratio = rx.nextRecipe.ratio;
          if (Array.isArray(a.brew.xbloomProfile.pours) && a.brew.xbloomProfile.pours.length && rx.nextRecipe.waterG > 0) {
            var xbSumP = a.brew.xbloomProfile.pours.reduce(function (s, pr) { return s + Math.max(10, Math.round(+pr.volumeMl || 0)); }, 0) || 1;
            var xbAccP = 0;
            a.brew.xbloomProfile.pours.forEach(function (pr, pIdx) {
              if (pIdx === a.brew.xbloomProfile.pours.length - 1) {
                pr.volumeMl = Math.max(15, Math.round(rx.nextRecipe.waterG - xbAccP));
              } else {
                pr.volumeMl = Math.max(15, Math.round((Math.max(10, Math.round(+pr.volumeMl || 30)) / xbSumP) * rx.nextRecipe.waterG));
                xbAccP += pr.volumeMl;
              }
            });
          }
        }
        a.brew._savedDialedMethod = a.brew.method || '';
        var prevGInfoSave = rx.grinderInfo || {};
        var nextGInfoSave = mapNextGrinderDisplay(rx.nextRecipe.grindUm, prevGInfoSave, a, rx.nextRecipe.methodKey);
        a.brew.dialAdaptation = {
          adapted: true,
          locked: false,
          fromTry: rx.tryNum,
          nextTry: rx.nextTryNum,
          fromRowId: built && built.id ? String(built.id) : '',
          stars: effStars,
          tdsPct: +tSt.tdsPct > 0 ? +tSt.tdsPct : null,
          symptom: sym,
          prevUm: prevUmBeforeSave,
          nextUm: rx.nextRecipe.grindUm,
          prevClicks: prevGInfoSave.curClicks != null ? prevGInfoSave.curClicks : null,
          nextClicks: nextGInfoSave ? nextGInfoSave.clicks : null,
          prevClickDisplay: prevGInfoSave.curDisplay || '',
          nextClickDisplay: (nextGInfoSave && nextGInfoSave.display) || rx.nextRecipe.grindSetting || '',
          prevTempC: tryTempC,
          nextTempC: rx.nextRecipe.tempC,
          prevRatio: tryRatio,
          nextRatio: rx.nextRecipe.ratio,
          headline: rx.headline || '',
          summaryBanner: rx.headline || ''
        };
        a.attempt = rx.tryNum;
        a.dialNote = {
          symptom: sym,
          change: [rx.headline],
          fromId: built.id || ''
        };
      }
    }

    if (storage && typeof storage.upsertCoffeeVaultRecord === 'function' && !blendCtx) {
      try { storage.upsertCoffeeVaultRecord(co, built, (tSt.excludeLearning || tSt.notMyStyle) ? { allowClear: true } : undefined); } catch (_) {}
    }

    a.cupBrew = null;
    if (a.brew) {
      delete a.brew._preDeducted;
      a.brew.actualSecs = null;
      a.brew.actualFromTimer = false;
      a.brew.yieldOut = null;
      a.brew.measuredBeverageG = null;
    }
    a.adjust = { grind: 0, ratio: 0, agit: '', tempC: 0 };
    st.id = mintFreshRowId();
    st.measuredTds = 0;
    st.measuredEy = 0;
    st.stars = 0;
    st.pad_xy = [0, 0];
    st.general_notes = '';
    st.dial_locked = '';
    st.brewFinishedAtMs = 0;
    st.quick = { make: '', sym: '', areas: {}, liked: [], notLiked: [] };
    if (st.words && typeof st.words === 'object') st.words.flavor = [];
    a.taste = {};
    if (typeof _activeStep5Cleanup === 'function') {
      try { _activeStep5Cleanup(); } catch (_) {}
      _activeStep5Cleanup = null;
    }
    _activeRepaintHook = null;
    _step5Session = null;
    _lastLiveR2 = null;
    try {
      if (typeof window !== 'undefined' && window.BTBrewStudio && typeof window.BTBrewStudio.resetTimerSession === 'function') {
        window.BTBrewStudio.resetTimerSession();
      }
    } catch (_) {}

    var bagBurnSummary = '';
    if (blendBagStatus) {
      var fmtBlendRem = function (lbl, stObj) {
        if (!stObj || !stObj.tracked) return '';
        return lbl + ': ' + (stObj.empty ? '0g (empty)' : (Math.round(stObj.remainingG) + 'g'));
      };
      bagBurnSummary = [fmtBlendRem('Coffee A', blendBagStatus.a), fmtBlendRem('Coffee B', blendBagStatus.b)].filter(Boolean).join(' \u00B7 ');
    } else if (bagStatus && bagStatus.tracked) {
      bagBurnSummary = bagStatus.empty
        ? 'Bag empty (0 g left)'
        : ('Bag: ' + Math.round(bagStatus.remainingG) + 'g \u00B7 ~' + bagStatus.cupsLeft + (bagStatus.cupsLeft === 1 ? ' cup left' : ' cups left'));
    }
    var savedCoffeeName = String((blendCtx && blendCtx.displayName) || (a.coffee && a.coffee.name) || '').trim();
    if (!savedCoffeeName || /^(undefined|null|--|—|unknown)$/i.test(savedCoffeeName)) {
      savedCoffeeName = String((a.coffee && a.coffee.roaster) || '').trim() || 'Your Cup';
    }
    var savedBannerTitle = (tSt.excludeLearning || tSt.notMyStyle)
      ? ((blendCtx ? 'Saved Blend Tasting for ' : 'Saved Tasting for ') + savedCoffeeName + ' (Off-Day Shield)')
      : (lockGold
        ? ((blendCtx ? 'Saved Blend Tasting \u00B7 Gold Recipe for ' : 'Saved Gold Recipe for ') + savedCoffeeName)
        : ((blendCtx ? 'Saved Blend Tasting \u00B7 Next-Brew Fix for ' : 'Saved Next-Brew Fix for ') + savedCoffeeName));
    var baseRxHeadline = (tSt.excludeLearning || tSt.notMyStyle)
      ? 'Off-Day Shield active \u2014 recipe kept unchanged'
      : (lockGold ? ('Locked Gold Recipe for ' + savedCoffeeName + '!') : (rx.headline));
    var savedHistAfter = S.getHistoryObjs();
    var savedRowIdx = Math.max(0, savedHistAfter.length - 1);

    a.justSavedTasting = {
      coffeeName: savedCoffeeName,
      roaster: (a.coffee && a.coffee.roaster) || '',
      stars: effStars,
      savedBannerTitle: savedBannerTitle,
      rxHeadline: bagBurnSummary ? (baseRxHeadline + ' \u00B7 ' + bagBurnSummary) : baseRxHeadline,
      goldLocked: lockGold,
      tryNum: rx.tryNum,
      nextTryNum: rx.nextTryNum,
      rowId: built && built.id ? String(built.id) : '',
      rowIdx: savedRowIdx,
      shielded: !!(tSt.excludeLearning || tSt.notMyStyle),
      bag_tracked: !!(bagStatus && bagStatus.tracked),
      bag_empty: !!(bagStatus && bagStatus.empty),
      remaining_g: bagStatus && bagStatus.tracked ? bagStatus.remainingG : null,
      cups_left: bagStatus && bagStatus.tracked ? bagStatus.cupsLeft : null,
      bagSummary: bagBurnSummary,
      isBlend: !!blendCtx,
      blendSplit: blendCtx ? blendCtx.splitLabel : '',
      blendRemA: (blendBagStatus && blendBagStatus.a && blendBagStatus.a.tracked) ? blendBagStatus.a.remainingG : null,
      blendRemB: (blendBagStatus && blendBagStatus.b && blendBagStatus.b.tracked) ? blendBagStatus.b.remainingG : null,
      at: Date.now()
    };

    a.lastSavedTastingForAdjust = {
      rowId: built && built.id ? String(built.id) : '',
      rowIdx: savedRowIdx,
      row: built,
      coffeeName: savedCoffeeName,
      symptom: sym,
      stars: effStars,
      actualTimeS: rx.actualTimeS,
      targetTimeS: rx.targetTimeS,
      tdsPct: +tSt.tdsPct > 0 ? +tSt.tdsPct : 0,
      measEy: rx.measEy,
      shielded: !!(tSt.excludeLearning || tSt.notMyStyle),
      goldLocked: lockGold,
      rx: rx,
      at: Date.now()
    };

    S.saveDraftSafe();
    S.haptic('celebrate');
    S.closeSheetSafe();

    var rawDest = String(opts.destination || 'adjust').toLowerCase();
    var dest = rawDest === 'home' ? 'door'
      : (rawDest === 'prefs' || rawDest === 'preferences') ? 'palate'
      : rawDest === 'recipe' ? 'brew'
      : rawDest;
    var toastBagSuffix = bagBurnSummary ? (' \u00B7 ' + bagBurnSummary) : '';

    if (dest === 'adjust' || dest === 'fix' || dest === 'perfect' || dest === 'dial') {
      a.activeTab = 'brew';
      a.brewStep = 'adjust';
      a.focusFix = true;
      S.saveDraftSafe();
      S.navGo('adjust');
      S.toastSafe('Saved tasting for ' + savedCoffeeName + toastBagSuffix);
    } else if (dest === 'journal' || dest === 'ratings') {
      a.brewStep = 'door';
      if (a.tabSegments) a.tabSegments.cellar = 'journal';
      S.saveDraftSafe();
      S.navGo('history');
      S.toastSafe(savedBannerTitle + ' \u2014 comparing in Ratings!' + toastBagSuffix);
    } else if (dest === 'cellar') {
      a.brewStep = 'door';
      if (a.tabSegments) a.tabSegments.cellar = 'shelf';
      S.saveDraftSafe();
      S.navGo('cellar');
      S.toastSafe(savedBannerTitle + ' \u2014 saved to Cellar!' + toastBagSuffix);
    } else if (dest === 'brew') {
      a.activeTab = 'brew';
      a.brewStep = 'recipe';
      S.saveDraftSafe();
      S.navGo('recipe');
      S.toastSafe((tSt.excludeLearning
        ? ('Saved Tasting for ' + savedCoffeeName + ' (Off-Day Shield active)!')
        : lockGold
        ? ('Saved Gold Recipe for ' + savedCoffeeName + '!')
        : ('Saved Next-Brew Fix for ' + savedCoffeeName + ' (Try #' + rx.nextTryNum + ' loaded)!')) + toastBagSuffix);
    } else if (dest === 'door') {
      a.brewStep = 'door';
      S.saveDraftSafe();
      S.navGo('door');
      S.toastSafe((tSt.excludeLearning
        ? ('Saved Tasting for ' + savedCoffeeName + ' (Off-Day Shield) \u2014 back on Home!')
        : lockGold
        ? ('Saved Gold Recipe for ' + savedCoffeeName + '!')
        : ('Saved Next-Brew Fix for ' + savedCoffeeName + ' (Try #' + rx.nextTryNum + ' ready)!')) + toastBagSuffix);
    } else {
      a.brewStep = 'door';
      if (a.tabSegments) a.tabSegments.palate = 'dna';
      S.saveDraftSafe();
      S.navGo('palate');
      S.toastSafe((tSt.excludeLearning
        ? ('Saved Tasting for ' + savedCoffeeName + ' (Off-Day Shield) \u2014 Preferences protected!')
        : lockGold
        ? ('Saved Gold Recipe for ' + savedCoffeeName + ' & updated Palate DNA!')
        : ('Saved Next-Brew Fix for ' + savedCoffeeName + ' & updated Palate DNA!')) + toastBagSuffix);
    }
    return built;
  }

  function syncUserNotesToDraft(tSt) {
    var a = S.getApp();
    var st = S.getState();
    var notes = (tSt && Array.isArray(tSt.userNotes)) ? tSt.userNotes.slice() : [];
    if (a) {
      a.taste = (a.taste && typeof a.taste === 'object') ? a.taste : {};
      a.taste.userNotes = notes.slice();
      a.taste.notes = notes.slice();
    }
    if (st) {
      st.quick = (st.quick && typeof st.quick === 'object') ? st.quick : { make: '', sym: '', areas: {}, liked: [], notLiked: [] };
      st.quick.liked = notes.slice();
      st.words = (st.words && typeof st.words === 'object') ? st.words : { fragrance_aroma: [], flavor: [], aftertaste: [], acidity: [], body: [] };
      st.words.flavor = notes.slice();
    }
    S.saveDraftSafe();
  }

  /* Tactile Visible Flavor Picker (Quick Chips + 5-Category WCR Lexicon + Custom Note) */
  function buildFlavorPickerCard(tSt, onUpdate) {
    var a = S.getApp();
    var bagNotesStr = resolveStep5CoffeeBagNotes(a);
    var match = computeWcrFlavorMatch(tSt.userNotes, bagNotesStr);

    var flavorPickerHost = S.h('div', { id: 'bt-step5-flavor-picker', class: 'bt-flavor-picker-host' });

    function toggleNoteInPlace(nt) {
      var ix = tSt.userNotes.indexOf(nt);
      if (ix >= 0) tSt.userNotes.splice(ix, 1);
      else tSt.userNotes.push(nt);
      S.haptic('tick');
      syncUserNotesToDraft(tSt);
      paintFlavorPicker();
    }

    function paintFlavorPicker() {
      flavorPickerHost.textContent = '';

      if (tSt.userNotes.length > 0) {
        flavorPickerHost.appendChild(S.h('div', { class: 'bt-tc-selected-tray', id: 'bt-step5-selected-flavors', 'aria-label': 'Selected flavor notes' },
          S.h('span', { style: 'font-size:0.75rem;font-weight:800;color:var(--ink-secondary);margin-right:2px', text: 'Tasted (' + tSt.userNotes.length + '):' }),
          tSt.userNotes.map(function (nt) {
            return S.h('button', {
              type: 'button',
              class: 'bt-tc-selected-chip',
              'aria-label': 'Remove ' + nt,
              onclick: function () { toggleNoteInPlace(nt); }
            }, S.h('span', { text: nt }), S.h('span', { style: 'font-weight:900;opacity:0.85', text: '\u00D7' }));
          })
        ));
      }

      /* Quick Common Tasting Chips (Always visible at a glance!) */
      flavorPickerHost.appendChild(S.h('div', { class: 'bt-tc-flavor-grid bt-step5-quick-flavors', role: 'group', 'aria-label': 'Quick flavor notes' },
        QUICK_FLAVOR_CHIPS.map(function (nt) {
          var active = tSt.userNotes.indexOf(nt) >= 0;
          return S.h('button', {
            type: 'button',
            class: 'bt-tc-pill is-compact' + (active ? ' is-active' : ' is-soft'),
            'aria-pressed': String(active),
            text: nt,
            onclick: function () { toggleNoteInPlace(nt); }
          });
        })
      ));

      if (match.hasBagNotes) {
        flavorPickerHost.appendChild(S.h('div', { class: 'bt-tc-pill-wrap', style: 'margin-top:2px' },
          S.h('span', { class: 'bt-tc-kicker', style: 'align-self:center;margin-right:4px', text: 'Bag Notes:' }),
          match.hits.map(function (ht) {
            var cls = ht.tier === 'exact' ? 'is-good' : (ht.tier === 'cousin' ? 'is-gold' : 'is-soft');
            return S.h('button', {
              type: 'button',
              class: 'bt-tc-pill is-compact ' + cls,
              text: ht.bagNote,
              onclick: function () { toggleNoteInPlace(ht.bagNote); }
            });
          })
        ));
      }

      var activeIdx = clamp(tSt.wcrActiveFam || 0, 0, S.WCR_LEXICON_FAMILIES.length - 1);
      flavorPickerHost.appendChild(S.h('details', { class: 'bt-step5-lexicon-fold' },
        S.h('summary', { class: 'bt-step5-lexicon-sum', text: 'Browse All Flavor Families (Fruity, Floral, Caramel, Cocoa, Spice)' }),
        S.h('div', { style: 'display:flex;flex-direction:column;gap:8px;padding-top:8px' },
          S.h('div', { class: 'bt-tc-flavor-tabs', role: 'tablist', 'aria-label': 'Flavor categories' },
            S.WCR_LEXICON_FAMILIES.map(function (fam, fIdx) {
              var tabLbl = FLAVOR_TAB_SHORT_LABELS[fIdx] || fam.family;
              var on = activeIdx === fIdx;
              return S.h('button', {
                type: 'button',
                role: 'tab',
                class: 'bt-tc-pill is-compact' + (on ? ' is-copper' : ' is-soft'),
                'aria-selected': String(on),
                'aria-pressed': String(on),
                text: tabLbl,
                onclick: function () {
                  tSt.wcrActiveFam = fIdx;
                  S.haptic('tick');
                  paintFlavorPicker();
                }
              });
            })
          ),
          (S.WCR_LEXICON_FAMILIES[activeIdx] || S.WCR_LEXICON_FAMILIES[0]).groups.map(function (grp) {
            return S.h('div', { style: 'display:flex;flex-direction:column;gap:4px' },
              S.h('span', { style: 'font-size:0.75rem;font-weight:700;color:var(--ink-muted)', text: grp.sub }),
              S.h('div', { class: 'bt-tc-flavor-grid', role: 'group', 'aria-label': grp.sub + ' flavors' },
                grp.notes.map(function (nt) {
                  var active = tSt.userNotes.indexOf(nt) >= 0;
                  return S.h('button', {
                    type: 'button',
                    class: 'bt-tc-pill is-compact' + (active ? ' is-active' : ' is-soft'),
                    'aria-pressed': String(active),
                    text: nt,
                    onclick: function () { toggleNoteInPlace(nt); }
                  });
                })
              )
            );
          })
        )
      ));
    }
    paintFlavorPicker();

    var customIn = S.h('input', {
      type: 'text',
      placeholder: 'Add flavor note (e.g. Apricot, Brown Sugar)...',
      'aria-label': 'Custom flavor note',
      onkeydown: function (ev) {
        if (ev.key === 'Enter' && customIn.value.trim()) {
          ev.preventDefault();
          customIn.value.split(/[,;]+/).map(function (s) { return s.trim(); }).filter(Boolean).forEach(function (v) {
            if (tSt.userNotes.indexOf(v) < 0) tSt.userNotes.push(v);
          });
          customIn.value = '';
          S.haptic('snap');
          syncUserNotesToDraft(tSt);
          paintFlavorPicker();
        }
      }
    });

    var addNoteRow = S.h('div', { style: 'display:flex;gap:6px;align-items:center' },
      S.h('div', { class: 'bt-tc-spotlight', style: 'flex:1' }, customIn),
      S.h('button', {
        type: 'button',
        class: 'bt-tc-pill is-soft',
        text: '+ Add Note',
        onclick: function () {
          var raw = customIn.value.trim();
          if (!raw) return;
          raw.split(/[,;]+/).map(function (s) { return s.trim(); }).filter(Boolean).forEach(function (v) {
            if (tSt.userNotes.indexOf(v) < 0) tSt.userNotes.push(v);
          });
          customIn.value = '';
          S.haptic('snap');
          syncUserNotesToDraft(tSt);
          paintFlavorPicker();
        }
      })
    );

    var well = S.h('div', { class: 'bt-tc-well kraft-tag bt-step5-flavors-well', style: 'padding:12px 13px;gap:9px' },
      S.h('div', { class: 'bt-tc-row-between' },
        S.h('b', { style: 'font-size:0.9rem;color:var(--ink)', text: 'Flavor Notes Tasted' }),
        tSt.userNotes.length > 0 ? S.h('span', { class: 'bt-tc-badge is-good', text: tSt.userNotes.length + ' selected' }) : null
      ),
      flavorPickerHost,
      addNoteRow
    );
    well._syncPickerFn = paintFlavorPicker;
    return well;
  }

  /* Main Step 5 Session, Module-Scoped DiFluid R2 Live Auto-Sync & Repaint Hook */
  var _step5Session = null;
  var _activeRepaintHook = null;
  var _activeStep5Cleanup = null;
  var _r2BleBound = false;
  var _r2BleSubscribed = false;
  var _lastLiveR2 = null;
  var _lastR2ToastAt = 0;
  var _lastR2ToastTds = -1;
  var _prevBleR2State = { connected: false, scaleConnected: false, tempC: null, batteryPct: null };

  function getBleStateSafe() {
    try {
      var ble = (typeof window !== 'undefined' && window.BTBle) ? window.BTBle : null;
      if (ble && typeof ble.getState === 'function') return ble.getState() || {};
    } catch (_) {}
    return {};
  }

  function readBleScaleMugInfo(bst) {
    bst = bst || getBleStateSafe();
    var scSlot = (bst.slots && bst.slots.scale) || bst.scale || {};
    var connected = !!(bst.scaleConnected || scSlot.connected);
    var rawW = typeof bst.weightG === 'number'
      ? bst.weightG
      : (typeof scSlot.weightG === 'number' ? scSlot.weightG : 0);
    var weightG = (rawW != null && isFinite(rawW)) ? +rawW : 0;
    return {
      connected: connected,
      weightG: weightG,
      roundedG: Math.round(weightG)
    };
  }

  function syncStep5ScaleWeightBtnDom(btnEl, bst) {
    if (!btnEl) return;
    var info = readBleScaleMugInfo(bst);
    var labelSpan = btnEl.querySelector ? btnEl.querySelector('[data-scale-mug-txt="1"]') : null;
    var labelTxt = !info.connected
      ? 'Pair Scale'
      : (info.weightG > 8 ? ('Use Scale (' + info.roundedG + ' g)') : ('Scale Ready (' + Math.max(0, info.roundedG) + ' g)'));
    btnEl.className = 'bt-tc-pill is-compact ' + (info.connected && info.weightG > 8 ? 'is-copper' : 'is-soft');
    if (labelSpan) labelSpan.textContent = labelTxt;
    else btnEl.textContent = labelTxt;
  }

  function applyLiveR2Reading(detail, opts) {
    if (!detail) return false;
    var rawTds = +detail.tds;
    if (!isFinite(rawTds) || rawTds <= 0 || rawTds > 35) return false;
    var tdsVal = Math.round(rawTds * 100) / 100;
    var hasTemp = detail.tempC != null && isFinite(+detail.tempC) && +detail.tempC > 0;
    var tempVal = hasTemp ? Math.round(+detail.tempC * 10) / 10 : null;
    var nowMs = Date.now();

    _lastLiveR2 = {
      tds: tdsVal,
      tempC: tempVal,
      brix: detail.brix != null && isFinite(+detail.brix) ? +detail.brix : Math.round((tdsVal / 0.85) * 100) / 100,
      refractiveIndex: detail.refractiveIndex != null && isFinite(+detail.refractiveIndex) ? +detail.refractiveIndex : null,
      isAverage: !!detail.isAverage,
      readCount: detail.readCount || 1,
      at: nowMs
    };

    var a = S.getApp();
    var st = S.getState();
    a.taste = (a.taste && typeof a.taste === 'object') ? a.taste : {};
    a.taste.tds_pct = tdsVal;
    if (tempVal != null) a.taste.r2_temp_c = tempVal;
    st.measuredTds = tdsVal;

    var s = _step5Session || ensureStep5Session();
    if (opts && opts.fromSubscribe && s._userEditedTds && !((opts.r2AtMs || 0) > (s._lastAppliedBleR2AtMs || 0))) {
      return false;
    }
    s.tdsPct = tdsVal;
    s._userEditedTds = false;
    s._lastAppliedBleR2AtMs = (opts && opts.r2AtMs) || nowMs;
    if (tempVal != null) s.r2TempC = tempVal;
    s.r2Collapsed = false;
    s.r2Expanded = true;
    s._userHidR2 = false;
    s._liveR2Received = true;

    var mountedRepainted = false;
    if (typeof _activeRepaintHook === 'function') {
      mountedRepainted = !!_activeRepaintHook();
    }

    var isDuplicateTick = (nowMs - _lastR2ToastAt < 220) && Math.abs(tdsVal - _lastR2ToastTds) < 0.005;
    if (!isDuplicateTick && !(opts && opts.silent)) {
      _lastR2ToastAt = nowMs;
      _lastR2ToastTds = tdsVal;
      if (mountedRepainted || (a && a.activeTab === 'brew' && a.brewStep === 'taste')) {
        S.haptic('snap');
        S.toastSafe('DiFluid R2 Auto-Synced: ' + tdsVal.toFixed(2) + '% TDS');
      }
    }
    return true;
  }

  function ensureR2BleListeners() {
    if (typeof window === 'undefined') return;
    if (!_r2BleBound && typeof window.addEventListener === 'function') {
      _r2BleBound = true;
      window.addEventListener('bt-ble-refractometer', function (ev) {
        var d = (ev && ev.detail) || {};
        applyLiveR2Reading(d, { fromEvent: true });
      });
    }
    var ble = window.BTBle;
    if (!_r2BleSubscribed && ble && typeof ble.subscribe === 'function') {
      _r2BleSubscribed = true;
      try {
        ble.subscribe(function (bst) {
          if (!bst) return;
          var conn = !!bst.refractometerConnected;
          var scaleInfoSub = readBleScaleMugInfo(bst);
          var scaleConnNow = scaleInfoSub.connected;
          var tempNow = (bst.lastTempC != null && isFinite(+bst.lastTempC)) ? Math.round(+bst.lastTempC * 10) / 10 : null;
          var batNow = (bst.refractometerBatteryPct != null && isFinite(+bst.refractometerBatteryPct)) ? Math.round(+bst.refractometerBatteryPct) : null;
          var r2AtMsSub = +bst.lastR2AtMs || 0;
          var r2FreshSub = r2AtMsSub > 0 && (Date.now() - r2AtMsSub) < 180000;
          var liveTds = (bst.lastTds != null && +bst.lastTds > 0 && r2FreshSub && (conn || !bst.simulatorActive)) ? Math.round(+bst.lastTds * 100) / 100 : 0;

          if (typeof document !== 'undefined') {
            var mugBtnLive = document.getElementById('bt-step5-use-scale-weight-btn');
            if (mugBtnLive) syncStep5ScaleWeightBtnDom(mugBtnLive, bst);
          }

          var r2ReadingChanged = r2AtMsSub > ((_step5Session && _step5Session._lastAppliedBleR2AtMs) || 0);
          var userLockedManualTds = !!(_step5Session && _step5Session._userEditedTds && !r2ReadingChanged);
          if (liveTds > 0 && !userLockedManualTds && (r2ReadingChanged || !_step5Session || Math.abs(liveTds - (+_step5Session.tdsPct || 0)) >= 0.005)) {
            _prevBleR2State = { connected: conn, scaleConnected: scaleConnNow, tempC: tempNow, batteryPct: batNow };
            applyLiveR2Reading({
              tds: liveTds,
              tempC: tempNow,
              brix: bst.lastBrix,
              refractiveIndex: bst.lastRefractiveIndex,
              readCount: bst.lastR2ReadCount
            }, { fromSubscribe: true, r2AtMs: r2AtMsSub });
            return;
          }

          var metaChanged = (conn !== _prevBleR2State.connected) ||
            (scaleConnNow !== _prevBleR2State.scaleConnected) ||
            (conn && tempNow !== _prevBleR2State.tempC) ||
            (conn && batNow !== _prevBleR2State.batteryPct);
          _prevBleR2State = { connected: conn, scaleConnected: scaleConnNow, tempC: tempNow, batteryPct: batNow };

          if (_step5Session) {
            if ((conn || scaleConnNow) && !_step5Session._userHidR2) {
              _step5Session.r2Expanded = true;
              _step5Session.r2Collapsed = false;
            }
            if (conn && tempNow != null) {
              _step5Session.r2TempC = tempNow;
            }
          }
          if (metaChanged && typeof _activeRepaintHook === 'function') {
            _activeRepaintHook();
          }
        });
      } catch (_) {}
    }
  }

  ensureR2BleListeners();

  function ensureStep5Session(opts) {
    ensureR2BleListeners();
    var a = S.getApp();
    var st = S.getState();
    resolveStep5CoffeeBagNotes(a);
    var bleNow = getBleStateSafe();
    if (!st.brewFinishedAtMs) st.brewFinishedAtMs = Date.now();
    var coffeeId = (a.coffee && (a.coffee.id || a.coffee.name)) || 'default';
    var matchedCbSess = getMatchingCupBrew(a);
    var activeMethodSess = canonMethodForCupBrewGuard((a.brew && a.brew.method) || 'v60') || 'v60';
    var attemptTag = (matchedCbSess && matchedCbSess.attempt) || a.attempt || 0;
    var sessionSig = coffeeId + '::' + activeMethodSess + '::' + attemptTag + '::' + (st.brewFinishedAtMs || 0);

    var measBevG = (a.brew && +a.brew.measuredBeverageG > 10)
      ? Math.round(+a.brew.measuredBeverageG)
      : (matchedCbSess && +matchedCbSess.measuredBeverageG > 10 ? Math.round(+matchedCbSess.measuredBeverageG) : 0);
    var scaleConnectedInit = readBleScaleMugInfo(bleNow).connected;

    if (!_step5Session || _step5Session.sessionSig !== sessionSig) {
      var curBrew = matchedCbSess || a.brew || {};
      var isEsp = String(curBrew.method || curBrew.key || '').toLowerCase().indexOf('espresso') >= 0;
      var doseG = +curBrew.dose || 15;
      var waterG = +curBrew.water || (isEsp ? 36 : 250);
      var preRated = !!(opts && opts.preRated === true);
      var r2AtMsInit = +bleNow.lastR2AtMs || 0;
      var r2FreshInit = r2AtMsInit > 0 && (Date.now() - r2AtMsInit) < 180000;
      var bleHasRecentTds = (+bleNow.lastTds > 0) && r2FreshInit && (!!bleNow.refractometerConnected || !bleNow.simulatorActive);
      var initTds = +st.measuredTds > 0
        ? Math.round(+st.measuredTds * 100) / 100
        : (bleHasRecentTds ? Math.round(+bleNow.lastTds * 100) / 100 : (_lastLiveR2 && +_lastLiveR2.tds > 0 ? _lastLiveR2.tds : 0));
      var initR2Temp = (bleNow.lastTempC != null && isFinite(+bleNow.lastTempC) && (bleHasRecentTds || bleNow.refractometerConnected))
        ? Math.round(+bleNow.lastTempC * 10) / 10
        : (_lastLiveR2 && _lastLiveR2.tempC != null ? _lastLiveR2.tempC : 23.6);
      var defaultBevOutG = measBevG > 10
        ? measBevG
        : Math.max(18, Math.round(+curBrew.out_g || +curBrew.yieldOut || (isEsp ? waterG : waterG - doseG * 2.05)));

      if (initTds > 0) {
        a.taste = (a.taste && typeof a.taste === 'object') ? a.taste : {};
        a.taste.tds_pct = initTds;
      }

      var allowCuppingInit = getCuppingSettingSafe() !== 'fast-only';
      var initStep5Mode = (allowCuppingInit && opts && (opts.initialMode === 'cva' || opts.initialMode === 'cupping')) ? 'cupping' : 'fast';
      var savedUserNotes = (a.taste && Array.isArray(a.taste.userNotes))
        ? a.taste.userNotes.slice()
        : ((a.taste && Array.isArray(a.taste.notes))
          ? a.taste.notes.slice()
          : ((st.quick && Array.isArray(st.quick.liked) && st.quick.liked.length)
            ? st.quick.liked.slice()
            : ((st.words && Array.isArray(st.words.flavor) && st.words.flavor.length)
              ? st.words.flavor.slice()
              : [])));

      _step5Session = {
        coffeeRef: coffeeId,
        sessionSig: sessionSig,
        hasUserRated: preRated,
        _manualStarSet: preRated,
        goldLocked: false,
        guideCollapsed: true,
        coolingCardCollapsed: true,
        notesDrawerOpen: false,
        notesDrawerUserClosed: false,
        mapDrawerOpen: false,
        mapDrawerUserClosed: false,
        selectedShortcutKey: '',
        selectedSymptom: '',
        step5Mode: initStep5Mode,
        mode: initStep5Mode === 'cupping' ? 'cva' : 'quick', /* 'quick' | 'cva' */
        cvaPhase: 1, /* 1 = Pass 1 Hot, 2 = Pass 2 Cool Retaste */
        cvaHot: {},
        cvaCool: {},
        firstSnapshot: {},
        validationError: '',
        actualS: (+curBrew.actual_s > 0 ? Math.round(+curBrew.actual_s) : ((a.brew && a.brew.actualFromTimer && +a.brew.actualSecs > 0) ? Math.round(+a.brew.actualSecs) : 0)),
        stars: preRated ? (+st.stars > 0 ? +st.stars : 4.25) : 0,
        makeAgain: '',
        padX: 0,
        padY: 0,
        vessel: 'preheated_ceramic',
        lidOff: false,
        bell60On: true,
        bell60Fired: false,
        gsCollapsed: true,
        rescueOpen: false,
        rescueSymptom: 'bitter',
        rescueMugG: Math.max(25, defaultBevOutG),
        inMugLogged: '',
        bevOutG: defaultBevOutG,
        _userEditedBevOut: false,
        _lastSyncedMeasuredBevG: measBevG || 0,
        r2Expanded: S.btToolModeSafe('refractometer') === 'always' || !!bleNow.refractometerConnected || scaleConnectedInit || initTds > 0,
        r2Collapsed: false,
        _userHidR2: false,
        _liveR2Received: initTds > 0,
        r2InputUnit: 'tds',
        tdsPct: initTds,
        _userEditedTds: false,
        _lastAppliedBleR2AtMs: bleHasRecentTds ? r2AtMsInit : 0,
        r2TempC: initR2Temp,
        excludeLearning: false,
        notMyStyle: false,
        foilRevealed: false,
        userNotes: savedUserNotes,
        dislikedNotes: [],
        wcrActiveFam: 0,
        guidedInt: { acidity: 3, sweetness: 4, bitterness: 2, body: 3, finish: 2 },
        guidedLike: { acidity: 'just_right', sweetness: 'just_right', bitterness: 'just_right', body: 'just_right', finish: 'just_right' },
        coolEvolution: 'sweeter',
        cvaSkipped: { fragrance: false, aroma: false },
        cvaDesc: { fragrance: 9, aroma: 9, flavor: 10, aftertaste: 9, acidity: 9, sweetness: 10, mouthfeel: 9 },
        cvaHedonic: { fragrance: 7, aroma: 7, flavor: 8, aftertaste: 7, acidity: 8, sweetness: 8, mouthfeel: 7, overall: 8 },
        cvaRetasted: false,
        cvaNonUniform: 0,
        cvaDefectiveCups: 0,
        defectType: '',
        notes: st.general_notes || ''
      };
    } else {
      if ((bleNow.refractometerConnected || scaleConnectedInit) && !_step5Session._userHidR2) {
        _step5Session.r2Expanded = true;
        _step5Session.r2Collapsed = false;
      }
      if (measBevG > 10 && !_step5Session._userEditedBevOut && _step5Session._lastSyncedMeasuredBevG !== measBevG) {
        _step5Session.bevOutG = measBevG;
        _step5Session.rescueMugG = Math.max(25, measBevG);
        _step5Session._lastSyncedMeasuredBevG = measBevG;
      }
      var r2AtMsOpen = +bleNow.lastR2AtMs || 0;
      var r2FreshOpen = r2AtMsOpen > 0 && (Date.now() - r2AtMsOpen) < 180000;
      var recentBleTdsOpen = (+bleNow.lastTds > 0 && r2FreshOpen && (!!bleNow.refractometerConnected || !bleNow.simulatorActive))
        ? Math.round(+bleNow.lastTds * 100) / 100
        : 0;
      if (!_step5Session._userEditedTds && !(+_step5Session.tdsPct > 0) && recentBleTdsOpen > 0) {
        _step5Session.tdsPct = recentBleTdsOpen;
        _step5Session._lastAppliedBleR2AtMs = r2AtMsOpen;
        if (bleNow.lastTempC != null && isFinite(+bleNow.lastTempC)) {
          _step5Session.r2TempC = Math.round(+bleNow.lastTempC * 10) / 10;
        }
        if (!_step5Session._userHidR2) {
          _step5Session.r2Expanded = true;
          _step5Session.r2Collapsed = false;
        }
        a.taste = (a.taste && typeof a.taste === 'object') ? a.taste : {};
        a.taste.tds_pct = _step5Session.tdsPct;
      }
    }
    if (getCuppingSettingSafe() === 'fast-only') {
      _step5Session.step5Mode = 'fast';
      _step5Session.mode = 'quick';
    } else if (opts && opts.initialMode) {
      if (opts.initialMode === 'cva' || opts.initialMode === 'cupping') {
        _step5Session.step5Mode = 'cupping';
        _step5Session.mode = 'cva';
      } else if (opts.initialMode === 'fast' || opts.initialMode === 'quick') {
        _step5Session.step5Mode = 'fast';
        _step5Session.mode = 'quick';
      }
    }
    return _step5Session;
  }

  function markRatedWithFallbackStars(tSt, fallbackStars) {
    tSt.hasUserRated = true;
    if (!(+tSt.stars > 0)) {
      tSt.stars = clamp(+fallbackStars || 4.0, 0.25, 5.0);
    }
    if (!tSt.makeAgain) {
      tSt.makeAgain = tSt.stars >= 4.0 ? 'yes' : (tSt.stars >= 3.0 ? 'maybe' : 'no');
    }
  }

  function renderStep5(containerEl, opts) {
    opts = opts || {};
    if (typeof _activeStep5Cleanup === 'function') {
      try { _activeStep5Cleanup(); } catch (_) {}
      _activeStep5Cleanup = null;
    }
    var tSt = ensureStep5Session(opts);
    var a = S.getApp();
    var st = S.getState();
    var root = S.h('div', { class: 'bt-tc-stage bt-m2-taste-shell', id: 'bt-step5-taste-root' });
    var gsTimerId = 0;
    var activeNativeClock = null;

    function disposeCoolingTimers() {
      if (gsTimerId) { clearInterval(gsTimerId); gsTimerId = 0; }
      if (activeNativeClock) {
        if (typeof activeNativeClock.dispose === 'function') {
          try { activeNativeClock.dispose(); } catch (_) {}
        }
        activeNativeClock = null;
      }
    }

    function cleanupStep5Resources() {
      disposeCoolingTimers();
      if (_activeRepaintHook === repaintHookFn) _activeRepaintHook = null;
      if (_activeStep5Cleanup === cleanupStep5Resources) _activeStep5Cleanup = null;
    }
    _activeStep5Cleanup = cleanupStep5Resources;

    /* Programmatic custom event hook ('bt:taste-rate') for tests & external controllers */
    if (!root._rateListenerAttached) {
      root._rateListenerAttached = true;
      root.addEventListener('bt:taste-rate', function (ev) {
        var d = (ev && ev.detail) || {};
        if (d.stars != null) tSt.stars = clamp(+d.stars, 0.25, 5.0);
        if (d.padX != null) tSt.padX = clamp(+d.padX, -1, 1);
        if (d.padY != null) tSt.padY = clamp(+d.padY, -1, 1);
        markRatedWithFallbackStars(tSt, d.stars || 4.25);
        paintAll();
      });
    }

    var ble = (typeof window !== 'undefined' && window.BTBle) ? window.BTBle : null;
    ensureR2BleListeners();

    var fixBannerMount = S.h('section', { id: 'bt-nextbrew-fix', class: 'bt-tc-hero-fix' });
    var ctaMount = S.h('div', { id: 'bt-step5-sticky-cta', style: 'display:contents' });
    var rateCardRef = null;
    var sweepWidgetRef = null;
    var padWidgetRef = null;

    function resolveStep5CoffeeLabel() {
      var nm = String((a.coffee && a.coffee.name) || '').trim();
      var ro = String((a.coffee && a.coffee.roaster) || '').trim();
      if (/^(undefined|null|--|—|unknown)$/i.test(nm)) nm = '';
      if (/^(undefined|null|--|—|unknown)$/i.test(ro)) ro = '';
      var shortName = nm || ro || 'Current Brew';
      var fullTitle = (ro && nm) ? (ro + ' \u2014 ' + nm) : shortName;
      return { name: shortName, roaster: ro, full: fullTitle };
    }

    function resolveLatestLoggedCupForStep5() {
      var hist = S.getHistoryObjs();
      if (!Array.isArray(hist) || !hist.length) return null;
      var dayOf = function (r) {
        if (!r || typeof r !== 'object') return '';
        var cd = String(r.cupping_date || '').trim();
        if (/^\d{4}-\d{2}-\d{2}/.test(cd)) return cd.slice(0, 10);
        var sv = String(r.saved_at || r.updated_at || r.created_at || '').trim();
        if (/^\d{4}-\d{2}-\d{2}/.test(sv)) return sv.slice(0, 10);
        return '';
      };
      var tsOf = function (r) {
        if (!r || typeof r !== 'object') return 0;
        var sv = r.saved_at || r.updated_at || r.created_at || '';
        var t = sv ? Date.parse(String(sv)) : NaN;
        return isFinite(t) ? t : 0;
      };
      var bestIdx = -1;
      for (var i = 0; i < hist.length; i++) {
        var row = hist[i];
        if (!row || typeof row !== 'object') continue;
        if (bestIdx < 0) {
          bestIdx = i;
        } else {
          var prev = hist[bestIdx];
          var dCur = dayOf(row);
          var dPrev = dayOf(prev);
          if (dCur !== dPrev) {
            if (dCur > dPrev) bestIdx = i;
          } else {
            var tCur = tsOf(row);
            var tPrev = tsOf(prev);
            if (tCur !== tPrev) {
              if (tCur > tPrev) bestIdx = i;
            } else if (i >= bestIdx) {
              bestIdx = i;
            }
          }
        }
      }
      if (bestIdx < 0) return null;
      var r = hist[bestIdx];
      var rawNm = typeof unneutralize === 'function' ? unneutralize(r.coffee_name || r.coffee || '') : String(r.coffee_name || r.coffee || '');
      var cleanNm = String(rawNm || '').trim();
      if (/^(undefined|null|--|—|unknown)$/i.test(cleanNm)) cleanNm = '';
      var rawRo = typeof unneutralize === 'function' ? unneutralize(r.roaster || '') : String(r.roaster || '');
      var cleanRo = String(rawRo || '').trim();
      if (/^(undefined|null|--|—|unknown)$/i.test(cleanRo)) cleanRo = '';
      var stNum = parseFloat(r.my_rating_stars);
      return {
        row: r,
        rowIdx: bestIdx,
        coffeeName: cleanNm || cleanRo || 'Logged Cup',
        stars: isFinite(stNum) && stNum > 0 ? stNum : null
      };
    }

    function resolveStep5PalateBiasText() {
      try {
        var sh = S.getShell();
        var p = (a && a.prefs) || {};
        if (sh && typeof sh.formatPalateBiasSummary === 'function') {
          var s = sh.formatPalateBiasSummary(p);
          if (s) return s;
        }
        var src = p.palateTargets || p.palateBias || p.palateSeed || null;
        if (src && typeof src === 'object') {
          if (src.summary) return String(src.summary);
          if (src.label) return String(src.label);
        }
      } catch (_) {}
      return '';
    }

    var validationBannerHost = S.h('div', { id: 'bt-step5-validation-host' });

    function paintValidationOnly() {
      validationBannerHost.textContent = '';
      if (tSt.validationError) {
        validationBannerHost.appendChild(S.h('div', {
          id: 'bt-step5-validation-error',
          class: 'bt-tc-error',
          role: 'alert'
        },
          S.iconEl('alert-triangle', { size: 16 }),
          S.h('span', { text: tSt.validationError })
        ));
      }
    }

    function syncCvaSelectionsIntoHedonic() {
      var merged = Object.assign({}, tSt.cvaHedonic || {});
      if (tSt.cvaHot) {
        Object.keys(tSt.cvaHot).forEach(function (k) {
          if (tSt.cvaHot[k] != null) merged[k] = tSt.cvaHot[k];
        });
      }
      if (tSt.cvaCool) {
        Object.keys(tSt.cvaCool).forEach(function (k) {
          if (tSt.cvaCool[k] != null) merged[k] = tSt.cvaCool[k];
        });
      }
      tSt.cvaHedonic = merged;
    }

    function paintFixAndCtaOnly() {
      var rx = normalizeStep5Prescription(computeStatefulPrescription(tSt), tSt, a, { forceXbThreeStep: false }).rx;
      var cInfo = resolveStep5CoffeeLabel();
      var cName = cInfo.name;
      paintValidationOnly();

      fixBannerMount.textContent = '';
      fixBannerMount.className = 'bt-tc-hero-fix is-step5-review-footer';

      var previewLine = tSt.hasUserRated
        ? ('Ready for Step 6 Adjust: ' + (tSt.selectedSymptom ? (tSt.selectedSymptom.toUpperCase() + ' \u00B7 ') : '') + rx.headline)
        : ('Score your cup above, then tap Save & Go to Adjust for your Try #' + rx.nextTryNum + ' flowchart.');

      fixBannerMount.appendChild(S.h('div', { class: 'bt-step5-preview-strip' },
        S.iconEl('spark-star', { size: 16 }),
        S.h('span', { text: previewLine })
      ));
      fixBannerMount.appendChild(validationBannerHost);

      ctaMount.textContent = '';
      ctaMount.appendChild(S.h('div', { class: 'bt-step5-primary-save-row' },
        S.h('button', {
          type: 'button',
          id: 'bt-step5-save-adjust-btn',
          class: 'bt-tc-primary-btn',
          'aria-label': 'Save tasting review for ' + cName + ' and go to Step 6 Adjust',
          onclick: function () {
            if (tSt.step5Mode === 'cupping') {
              var scoredHot = Object.keys(tSt.cvaHot || {}).length;
              var scoredCool = Object.keys(tSt.cvaCool || {}).length;
              if (scoredHot === 0 && scoredCool === 0) {
                tSt.validationError = 'Please score at least one Cupping attribute (1\u20139) before saving & continuing.';
                paintValidationOnly();
                var errNode = document.getElementById('bt-step5-validation-error');
                if (errNode && errNode.scrollIntoView) {
                  try { errNode.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (_) {}
                }
                S.haptic('tick');
                return;
              }
              syncCvaSelectionsIntoHedonic();
              tSt.hasUserRated = true;
            } else {
              if (!tSt.hasUserRated && !tSt.selectedSymptom) {
                tSt.validationError = 'Tap a star rating or how the cup tasted before saving & continuing.';
                paintValidationOnly();
                var errNodeFast = document.getElementById('bt-step5-validation-error');
                if (errNodeFast && errNodeFast.scrollIntoView) {
                  try { errNodeFast.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (_) {}
                }
                S.haptic('tick');
                return;
              }
            }
            tSt.validationError = '';
            var rxNow = normalizeStep5Prescription(computeStatefulPrescription(tSt), tSt, a, { forceXbThreeStep: false }).rx;
            saveStep5TastingAndApply(tSt, rxNow, {
              lockGold: false,
              destination: 'adjust'
            });
          }
        },
          S.h('span', { style: 'text-align:left;min-width:0' },
            S.h('span', { style: 'display:block;font-weight:800', text: 'Save & Go to Adjust \u2192' }),
            S.h('span', { class: 'bt-tc-primary-sub', text: 'Log ' + cName + ' & open 4-node diagnostic flowchart' })
          ),
          S.iconEl('check-seal', { size: 18 })
        )
      ));
      fixBannerMount.appendChild(ctaMount);
      enforceSingleBeanjaminSafe(root);
    }

    function paintAll() {
      disposeCoolingTimers();
      root.textContent = '';
      var tac = (typeof window !== 'undefined' && window.BTTactile) ? window.BTTactile : null;
      var lens = S.experienceLensSafe();
      var flowInfo = evaluateBrewFlowTiming(a);

      var hasDock = !!(S.hasBottomDock && S.hasBottomDock());

      /* =====================================================================
         SECTION 0: Top Context Strip (<- Back to Timer + Active Coffee Name +
         Live Brew Summary + Flow Diagnostic Clue) + Saved Completion Banner
         ===================================================================== */
      var cHeadInfo = resolveStep5CoffeeLabel();
      var contextStripEl = S.h('div', { class: 'bt-tc-top-strip', id: 'bt-step5-context-strip' },
        S.h('button', {
          type: 'button',
          class: 'bt-tc-back-pill',
          style: 'min-height:44px;padding:6px 12px;font-size:0.78rem',
          'aria-label': 'Back to Brew Timer',
          onclick: function () {
            cleanupStep5Resources();
            S.closeSheetSafe();
            S.navGo('timer');
          }
        }, S.h('span', { text: '\u2190 Timer' })),
        S.h('div', { class: 'bt-tc-brew-summary', style: 'min-height:44px;padding:6px 10px;font-size:0.75rem' },
          S.h('span', { style: 'min-width:0;flex:1 1 160px;display:flex;flex-direction:column;gap:2px' },
            S.h('span', { class: 'bt-step5-coffee-tag', style: 'font-weight:700;color:var(--ink);white-space:normal;overflow:visible;text-overflow:clip;overflow-wrap:anywhere', text: cHeadInfo.name }),
            S.h('span', { class: 'mono', style: 'font-weight:600;color:var(--ink-secondary);white-space:normal;overflow:visible;text-overflow:clip;overflow-wrap:anywhere;line-height:1.3', text: flowInfo.summaryBadge })
          ),
          S.h('button', {
            type: 'button',
            id: 'bt-step5-tips-toggle-btn',
            class: 'bt-tc-pill is-compact is-soft',
            style: 'min-height:44px;padding:4px 10px;font-size:0.75rem;flex:none',
            'aria-expanded': String(!tSt.guideCollapsed),
            text: tSt.guideCollapsed ? 'Tasting Tips' : 'Hide Tips',
            onclick: function () { tSt.guideCollapsed = !tSt.guideCollapsed; paintAll(); }
          })
        )
      );

      /* AAA Dark-Espresso Step 5 Hero Stage w/ Overview Card & Reactive Beanjamin */
      var methodKeyHead = (a.brew && a.brew.method) || 'v60';
      var activeTrailHead = getTrailRowsForActiveCoffee(a, methodKeyHead);
      var currentTryHead = activeTrailHead.length + 1;
      function resolveStep5BjMood() {
        var sSym = tSt.selectedSymptom;
        if (sSym === 'great' || (tSt.hasUserRated && +tSt.stars >= 4.25)) return 'celebrate';
        if (sSym === 'sour' || sSym === 'bitter' || sSym === 'uneven' || sSym === 'dry' || sSym === 'muddy' || (tSt.hasUserRated && +tSt.stars <= 2.75)) return 'wince';
        return 'talk';
      }
      var reactionStripEl = null;
      var heroStage = null;
      function syncStep5ReactionStrip() {
        if (!reactionStripEl || !reactionStripEl.isConnected) return;
        var nextMood = resolveStep5BjMood();
        reactionStripEl.textContent = '';
        reactionStripEl.hidden = false;
        reactionStripEl.style.display = 'flex';
        var mascotNode = beanjaminAnimElSafe(nextMood, { size: 52, medallion: false, label: 'Beanjamin cup mood: ' + nextMood });
        if (mascotNode) {
          mascotNode.hidden = false;
          if (mascotNode.style) mascotNode.style.display = '';
        }
        reactionStripEl.appendChild(mascotNode);
        reactionStripEl.appendChild(S.h('span', {
          class: 'bt-tc-badge ' + (nextMood === 'celebrate' ? 'is-good' : (nextMood === 'wince' ? 'is-warn' : 'is-gold')),
          text: nextMood === 'celebrate' ? 'Sweet Spot Vibes!' : (nextMood === 'wince' ? 'Ouch \u2014 Let\'s Fix This in Step 6!' : ('Reviewing Try #' + currentTryHead + ' \u00B7 ' + cHeadInfo.name))
        }));
      }
      if (!hasDock) {
        heroStage = S.h('section', { class: 'bt-hero-stage bt-step5-hero', id: 'bt-step5-hero-stage' });
        var ovReview = buildOverviewSafe('review', { compact: true, inlineMascot: false });
        if (ovReview) {
          heroStage.appendChild(ovReview);
        } else {
          heroStage.appendChild(S.h('div', { class: 'bt-hero-stage-row' },
            S.h('div', { style: 'min-width:0;flex:1' },
              S.h('div', { class: 'bt-tc-kicker', text: 'Step 5 \u00B7 Cup Review \u00B7 Try #' + currentTryHead }),
              S.h('h2', { class: 'bt-tc-fix-headline', text: 'How Was ' + cHeadInfo.name + '?' }),
              S.h('p', { class: 'bt-tc-sub', text: 'Score your cup in 10 seconds or run full 8-attribute Cool-Retaste cupping.' })
            )
          ));
        }
        reactionStripEl = S.h('div', { class: 'bt-step5-reaction-strip', id: 'bt-step5-reaction-strip' });
        heroStage.appendChild(reactionStripEl);
      }

      var flowClueEl = flowInfo.flowClue ? S.h('div', {
        class: 'bt-tc-flow-clue' + (flowInfo.flowTone === 'slow' ? ' is-slow' : ''),
        id: 'bt-step5-flow-clue'
      },
        S.iconEl('spark-star', { size: 16 }),
        S.h('span', { text: 'Flow Clue: ' + flowInfo.flowClue })
      ) : null;

      var howtoEl = !tSt.guideCollapsed ? S.h('section', { class: 'bt-tc-guide-strip', id: 'bt-step5-howto' },
        S.h('div', { class: 'bt-tc-row-between' },
          S.h('span', { class: 'bt-tc-kicker', text: 'How to Taste Your Cup (30-Second Cheat-Sheet)' }),
          S.h('span', { style: 'font-size:0.75rem;color:var(--ink-muted)', text: 'Sip \u2192 Rate \u2192 Dial In' })
        ),
        S.h('div', { class: 'bt-tc-guide-grid' },
          S.h('div', { class: 'bt-tc-guide-step' },
            S.h('b', { text: '1. Let It Cool Near 140 \u00B0F' }),
            S.h('span', { text: 'Piping-hot coffee (>158 \u00B0F) numbs sweetness and tastes extra bitter. Sip again warm for real fruit & caramel.' })
          ),
          S.h('div', { class: 'bt-tc-guide-step' },
            S.h('b', { text: '2. Rate Beans & Tap the Bullseye' }),
            S.h('span', { text: 'Tap 1\u20135 beans for enjoyment, then tap Sour, Bitter, Weak, Strong, or Sweet Center so we know what to adjust.' })
          ),
          S.h('div', { class: 'bt-tc-guide-step' },
            S.h('b', { text: '3. Taste Blind & Get Your #1 Fix' }),
            S.h('span', { text: 'Pick flavor notes before scratching the copper foil, then check Card 2 below for your exact next-brew recipe!' })
          )
        )
      ) : null;

      if (!hasDock) {
        root.appendChild(contextStripEl);
        if (heroStage) {
          root.appendChild(heroStage);
          syncStep5ReactionStrip();
        }
        if (flowClueEl) root.appendChild(flowClueEl);
        if (howtoEl) root.appendChild(howtoEl);
      }

      /* =====================================================================
         CARD 1: Optional Cup Cooling Timer — Best Flavor at 60 C (140 F)
         + Collapsible In-Mug Emergency Rescue ("Too Strong or Bitter Right Now?")
         ===================================================================== */
      var gsCard = S.h('section', {
        class: 'bt-tc-card kraft-tag' + (tSt.coolingCardCollapsed ? ' is-slim' : ''),
        id: 'bt-step5-cooling-card',
        style: tSt.coolingCardCollapsed ? 'padding:9px 13px;gap:6px' : ''
      });
      var elInitS = st.brewFinishedAtMs ? Math.max(0, (Date.now() - st.brewFinishedAtMs) / 1000) : 0;
      var gsInit = S.computeGoldenSipState({
        vesselKey: tSt.vessel,
        bevMassG: tSt.bevOutG,
        elapsedS: elInitS,
        lidOff: tSt.lidOff
      });

      var sweetTargetLbl = '140 \u00B0F';
      function fmtCoolTemp(gs) {
        return Math.round(gs.tempF) + ' \u00B0F';
      }
      function formatCoolingLine(gs) {
        if (gs.secsToGolden > 0) {
          return 'Ready for Sweet Sip in ' + gs.countdownMmSs + ' \u00B7 Est. ~' + fmtCoolTemp(gs) + ' now';
        }
        if (gs.inGoldenSipWindow) {
          return 'Sweet Sip Ready Now! (00:00) \u00B7 Est. ~' + fmtCoolTemp(gs) + ' \u2014 Peak Flavor';
        }
        return 'Warm Clarity Window (00:00) \u00B7 Est. ~' + fmtCoolTemp(gs) + ' \u2014 Bright Notes Open';
      }

      var liveCountdownTxt = S.h('div', { class: 'bt-tc-cool-clock-txt', text: formatCoolingLine(gsInit) });
      var liveProgressFill = S.h('i', { style: 'width:' + gsInit.progressPct + '%' });
      var liveLidTipEl = S.h('div', { class: 'bt-tc-sub', style: 'font-size:0.77rem;color:var(--warn);margin:0', hidden: !gsInit.lidTip, text: (typeof window.localizeTempText === 'function') ? window.localizeTempText(gsInit.lidTip, 'F') : gsInit.lidTip });
      var liveCoolBar = S.h('div', { class: 'bt-tc-cool-livebar' + (gsInit.inGoldenSipWindow ? ' is-ready' : '') },
        S.h('div', { class: 'bt-tc-row-between' },
          liveCountdownTxt,
          S.h('button', {
            type: 'button',
            class: 'bt-tc-pill is-compact is-soft',
            style: 'min-height:32px;padding:4px 10px;font-size:0.75rem',
            text: 'Restart Clock',
            onclick: function () {
              st.brewFinishedAtMs = Date.now();
              tSt.bell60Fired = false;
              paintAll();
            }
          })
        ),
        S.h('div', { class: 'bt-tc-cool-progress' }, liveProgressFill),
        liveLidTipEl
      );

      var slimCoolingLabel = S.h('span', {
        class: 'mono bt-tc-cooling-label',
        style: 'font-size:0.78rem;font-weight:700;color:var(--ink-secondary);min-width:0;flex:1 1 165px;white-space:normal;line-height:1.3',
        text: 'Cup Cooling: ~' + fmtCoolTemp(gsInit) + ' \u00B7 ' + (gsInit.secsToGolden > 0 ? (gsInit.countdownMmSs + ' to ' + sweetTargetLbl) : (sweetTargetLbl + ' Sweet Sip Ready'))
      });

      if (tSt.coolingCardCollapsed) {
        gsCard.appendChild(S.h('div', { class: 'bt-tc-row-between', style: 'flex-wrap:wrap;gap:8px;align-items:center' },
          slimCoolingLabel,
          S.h('div', { style: 'display:flex;align-items:center;gap:6px;flex-shrink:0' },
            S.h('button', {
              type: 'button',
              class: 'bt-tc-pill is-compact' + (tSt.bell60On ? ' is-copper' : ' is-soft'),
              style: 'min-height:34px;padding:4px 9px;font-size:0.75rem',
              'aria-pressed': String(tSt.bell60On),
              onclick: function () {
                tSt.bell60On = !tSt.bell60On;
                if (tSt.bell60On) S.ringGoldenSipBell();
                paintAll();
              }
            }, S.iconEl('bell', { size: 18 }), S.h('span', { text: tSt.bell60On ? sweetTargetLbl : 'Muted' })),
            S.h('button', {
              type: 'button',
              id: 'bt-step5-cooling-expand-btn',
              class: 'bt-tc-pill is-compact is-soft',
              style: 'min-height:34px;padding:4px 10px;font-size:0.75rem',
              text: 'Timer / Rescue +',
              onclick: function () { tSt.coolingCardCollapsed = false; paintAll(); }
            })
          )
        ));
      } else {
        gsCard.appendChild(S.h('div', { class: 'bt-tc-row-between' },
          S.h('div', null,
            S.h('div', { class: 'bt-tc-kicker', text: 'Optional Cup Cooling Countdown' }),
            S.h('b', { style: 'font-size:0.98rem', text: 'Cup Cooling Timer \u2014 Best Flavor at ' + sweetTargetLbl })
          ),
          S.h('div', { class: 'bt-tc-pill-wrap' },
            S.h('button', {
              type: 'button',
              class: 'bt-tc-pill is-compact' + (tSt.bell60On ? ' is-copper' : ' is-soft'),
              'aria-pressed': String(tSt.bell60On),
              onclick: function () {
                tSt.bell60On = !tSt.bell60On;
                if (tSt.bell60On) S.ringGoldenSipBell();
                paintAll();
              }
            }, S.iconEl('bell', { size: 18 }), S.h('span', { text: tSt.bell60On ? (sweetTargetLbl + ' Chime: ON') : (sweetTargetLbl + ' Chime: OFF') })),
            S.h('button', {
              type: 'button',
              class: 'bt-tc-pill is-compact is-soft',
              text: tSt.gsCollapsed ? 'Expand Dial' : 'Hide Dial',
              onclick: function () { tSt.gsCollapsed = !tSt.gsCollapsed; paintAll(); }
            }),
            S.h('button', {
              type: 'button',
              class: 'bt-tc-pill is-compact is-soft',
              text: 'Minimize',
              onclick: function () { tSt.coolingCardCollapsed = true; paintAll(); }
            })
          )
        ));

        gsCard.appendChild(S.h('p', {
          class: 'bt-tc-trait-desc',
          text: 'Hot coffee (>158 \u00B0F) numbs sweetness and tastes extra bitter. Sip again around 140 \u00B0F when natural fruit & caramel open up.'
        }));
        gsCard.appendChild(liveCoolBar);

        /* Vessel Selector Pills (always visible in 1 clean scroll strip) */
        var vesselScroll = S.h('div', { class: 'bt-tc-pill-scroll', role: 'radiogroup', 'aria-label': 'Cup vessel' });
        S.VESSELS_5.forEach(function (v) {
          vesselScroll.appendChild(S.h('button', {
            type: 'button',
            class: 'bt-tc-pill is-compact' + (tSt.vessel === v.key ? ' is-active' : ' is-soft'),
            'aria-pressed': String(tSt.vessel === v.key),
            text: v.label,
            onclick: function () { tSt.vessel = v.key; S.haptic('tick'); paintAll(); }
          }));
        });
        gsCard.appendChild(vesselScroll);
      }

      var nativeClock = null;
      if (!tSt.coolingCardCollapsed && !tSt.gsCollapsed) {
        nativeClock = (tac && typeof tac.BTGoldenSipClock === 'function')
          ? tac.BTGoldenSipClock({
              tempC: gsInit.tempC,
              secsToGolden: gsInit.secsToGolden,
              lidTip: gsInit.lidTip,
              kMin: gsInit.kMin,
              onReset: function () {
                st.brewFinishedAtMs = Date.now();
                tSt.bell60Fired = false;
              }
            })
          : null;
        if (nativeClock) {
          activeNativeClock = nativeClock;
          gsCard.appendChild(nativeClock);
        }
      }

      /* Live 1-second cooling countdown ticker (updates both compact readout AND expanded dial!) */
      gsTimerId = setInterval(function () {
        if (!gsCard.isConnected) {
          if (!root.isConnected) cleanupStep5Resources();
          else disposeCoolingTimers();
          return;
        }
        var elNow = st.brewFinishedAtMs ? Math.max(0, (Date.now() - st.brewFinishedAtMs) / 1000) : 0;
        var curGs = S.computeGoldenSipState({ vesselKey: tSt.vessel, bevMassG: tSt.bevOutG, elapsedS: elNow, lidOff: tSt.lidOff });
        slimCoolingLabel.textContent = 'Cup Cooling: ~' + fmtCoolTemp(curGs) + ' \u00B7 ' + (curGs.secsToGolden > 0 ? (curGs.countdownMmSs + ' to ' + sweetTargetLbl) : (sweetTargetLbl + ' Sweet Sip Ready'));
        liveCountdownTxt.textContent = formatCoolingLine(curGs);
        liveProgressFill.style.width = curGs.progressPct + '%';
        liveCoolBar.classList.toggle('is-ready', !!curGs.inGoldenSipWindow);
        if (curGs.lidTip) { liveLidTipEl.hidden = false; liveLidTipEl.textContent = curGs.lidTip; }
        else { liveLidTipEl.hidden = true; }
        if (nativeClock && typeof nativeClock.update === 'function') nativeClock.update(curGs);
        if (curGs.crossed60C && tSt.bell60On && !tSt.bell60Fired) {
          tSt.bell60Fired = true;
          S.ringGoldenSipBell();
        }
      }, 1000);

      /* Handy In-Mug Emergency Rescue Pill right inside Card 1 */
      var rescueHost = S.h('div', { style: 'display:flex;flex-direction:column;gap:8px' });
      function paintInMugRescueOnly() {
        rescueHost.textContent = '';
        var rescueSol = solveInMugRescueSafe({
          symptom: tSt.rescueSymptom,
          mugWeightG: tSt.rescueMugG,
          measTdsPct: tSt.tdsPct,
          isEspresso: flowInfo.methodKey.indexOf('espresso') >= 0
        });

        rescueHost.appendChild(S.h('button', {
          type: 'button',
          class: 'bt-tc-rescue-trigger',
          'aria-expanded': String(!!tSt.rescueOpen),
          onclick: function () {
            tSt.rescueOpen = !tSt.rescueOpen;
            if (tSt.rescueOpen) {
              if (tSt.padX > 0.2) tSt.rescueSymptom = 'bitter';
              else if (tSt.padX < -0.2) tSt.rescueSymptom = 'sour';
              else if (tSt.padY > 0.2) tSt.rescueSymptom = 'strong';
              else if (tSt.padY < -0.2) tSt.rescueSymptom = 'weak';
            }
            S.haptic('tick');
            paintInMugRescueOnly();
          }
        },
          S.h('span', { text: 'Heavy or Bitter Rescue? Fix This Mug \u2192' }),
          S.h('span', { class: 'mono', style: 'font-size:0.78rem', text: tSt.rescueOpen ? 'Hide \u2212' : 'Open +' })
        ));

        if (tSt.rescueOpen) {
          var mugFillPct = clamp(Math.round((tSt.rescueMugG / 320) * 80), 22, 82);
          var topUpPct = clamp(Math.round((rescueSol.bypassWaterG / 320) * 80), 8, 28);
          var mugSvgWrap = S.h('div');
          mugSvgWrap.innerHTML = '<svg class="bt-tc-mug-svg" viewBox="0 0 310 96" role="img" aria-label="In-mug emergency rescue level gauge">' +
            '<rect x="12" y="10" width="84" height="76" rx="12" fill="var(--well)" stroke="var(--ink)" stroke-width="2"/>' +
            '<path d="M96 26 C112 26 112 66 96 66" fill="none" stroke="var(--ink)" stroke-width="2.4" stroke-linecap="round"/>' +
            '<rect x="15" y="' + (83 - mugFillPct) + '" width="78" height="' + mugFillPct + '" rx="8" fill="#6F391B"/>' +
            (tSt.rescueSymptom === 'strong' || tSt.rescueSymptom === 'bitter'
              ? '<rect x="15" y="' + Math.max(13, 83 - mugFillPct - topUpPct) + '" width="78" height="' + topUpPct + '" rx="5" fill="rgba(43,131,184,0.42)"/>'
              : '') +
            '<text x="118" y="34" font-size="13" font-weight="800" fill="var(--ink)">In Mug: ' + tSt.rescueMugG + ' g</text>' +
            '<text x="118" y="54" font-size="12" font-weight="700" fill="var(--good)">+' + rescueSol.bypassWaterG + ' g @ 176 \u00B0F OR ' + rescueSol.salineDrops20Pct + ' saline drops</text>' +
            '<text x="118" y="74" font-size="12" fill="var(--ink-muted)">(~' + rescueSol.saltMg + ' mg tiny pinch of salt)</text>' +
            '</svg>';

          rescueHost.appendChild(S.h('div', { class: 'bt-tc-rescue-drawer' },
            S.h('div', { class: 'bt-tc-pill-scroll', role: 'radiogroup', 'aria-label': 'Current mug issue' },
              [
                ['bitter', 'Bitter / Harsh'],
                ['strong', 'Too Strong / Heavy'],
                ['sour',   'Sour / Sharp'],
                ['dry',    'Dry / Puckering'],
                ['weak',   'Weak / Thin']
              ].map(function (it) {
                return S.h('button', {
                  type: 'button',
                  class: 'bt-tc-pill is-compact' + (tSt.rescueSymptom === it[0] ? ' is-active' : ''),
                  'aria-pressed': String(tSt.rescueSymptom === it[0]),
                  text: it[1],
                  onclick: function () { tSt.rescueSymptom = it[0]; S.haptic('tick'); paintInMugRescueOnly(); }
                });
              })
            ),
            S.h('div', { class: 'bt-tc-row-between' },
              S.h('div', { class: 'bt-tc-pill-scroll' },
                [36, 150, 220, 280].map(function (wg) {
                  return S.h('button', {
                    type: 'button',
                    class: 'bt-tc-pill is-compact is-soft' + (tSt.rescueMugG === wg ? ' is-active' : ''),
                    text: wg + ' g',
                    onclick: function () { tSt.rescueMugG = wg; paintInMugRescueOnly(); }
                  });
                })
              ),
              S.h('div', { class: 'bt-tc-spotlight', style: 'width:118px;min-height:40px' },
                S.h('input', {
                  type: 'number',
                  inputmode: 'decimal',
                  min: '20',
                  max: '900',
                  value: String(tSt.rescueMugG),
                  'aria-label': 'Coffee in mug grams',
                  onchange: function (e) { tSt.rescueMugG = clamp(+e.target.value || 215, 20, 900); paintInMugRescueOnly(); }
                }),
                S.h('span', { class: 'mono', style: 'font-size:0.78rem;color:var(--ink-muted)', text: 'g' })
              )
            ),
            mugSvgWrap,
            S.h('div', { class: 'bt-tc-rescue-rx' },
              S.h('b', { style: 'display:block;margin-bottom:3px', text: rescueSol.primaryHeadline }),
              S.h('div', { text: rescueSol.secondaryHeadline }),
              lens === 'scientist' ? S.h('div', { style: 'margin-top:4px;font-size:0.76rem;color:var(--science)', text: rescueSol.scienceWhy }) : null
            ),
            S.h('div', { class: 'bt-tc-row-between' },
              S.h('span', { class: 'bt-tc-sub', style: 'font-size:0.76rem', text: tSt.inMugLogged ? ('Logged: ' + tSt.inMugLogged) : '20% saline = 5 g table salt dissolved in 20 g warm water.' }),
              S.h('button', {
                type: 'button',
                class: 'bt-tc-pill is-compact is-copper',
                text: tSt.inMugLogged ? 'Rescue Logged' : 'Log Rescue on This Cup',
                onclick: function () {
                  tSt.inMugLogged = rescueSol.primaryHeadline;
                  S.haptic('snap');
                  S.toastSafe('Recorded In-Mug Rescue on today\'s cup!');
                  paintInMugRescueOnly();
                }
              })
            )
          ));
        }
      }
      if (!tSt.coolingCardCollapsed) {
        paintInMugRescueOnly();
        gsCard.appendChild(rescueHost);
        if (!hasDock) root.appendChild(gsCard);
      }

      /* =====================================================================
         CARD 1: Effortless 2-Question Quick Review (#bt-step5-rate-card)
         1) How did it taste? (Instant 1-tap diagnosis RIGHT AT THE TOP)
         2) How much did you enjoy it? (1–5 stars + ±0.25 + Not my style)
         Guided & Pro SCA Cupping modes expand cleanly when explicitly selected.
         ===================================================================== */
      var rateCard = S.h('section', { class: 'bt-tc-card kraft-tag bt-step5-quick-card', id: 'bt-step5-rate-card' });
      rateCardRef = rateCard;
      var allowCuppingMode = getCuppingSettingSafe() !== 'fast-only';
      if (!allowCuppingMode) {
        tSt.step5Mode = 'fast';
        tSt.mode = 'quick';
      }
      var isFastMode = tSt.step5Mode !== 'cupping';

      function buildModeBarEl() {
        if (!allowCuppingMode) return null;
        return S.h('div', { class: 'bt-tc-mode-bar-row', id: 'bt-step5-mode-bar' },
          S.h('div', { class: 'bt-tc-seg-bar bt-tc-mode-seg', role: 'tablist', 'aria-label': 'Review Mode' },
            [
              ['fast',    'Fast'],
              ['cupping', 'Cupping']
            ].map(function (m) {
              var on = tSt.step5Mode === m[0];
              return S.h('button', {
                type: 'button',
                id: 'bt-step5-mode-' + m[0],
                role: 'tab',
                class: 'bt-tc-seg-btn' + (on ? ' is-active' : ''),
                'aria-selected': String(on),
                text: m[1],
                onclick: function () {
                  tSt.step5Mode = m[0];
                  tSt.mode = m[0] === 'cupping' ? 'cva' : 'quick';
                  tSt.m2TasteTab = m[0] === 'cupping' ? 'cva' : 'sca';
                  tSt.validationError = '';
                  S.haptic('tick');
                  paintAll();
                }
              });
            })
          )
        );
      }

      var modeBarNode = buildModeBarEl();
      if (modeBarNode) rateCard.appendChild(modeBarNode);

      rateCard.appendChild(S.h('div', { class: 'bt-tc-row-between' },
        S.h('div', null,
          S.h('h2', { class: 'bt-tc-fix-headline', text: isFastMode ? '1. Taste & Enjoyment' : 'Cupping Sheet (1\u20139 Scale)' })
        ),
        S.h('span', {
          class: 'bt-tc-badge ' + (tSt.hasUserRated ? 'is-good' : 'is-gold'),
          id: 'bt-step5-rated-status-badge',
          text: tSt.hasUserRated ? (tSt.stars.toFixed(1) + '/5 \u00B7 ' + starTierWord(tSt.stars)) : (isFastMode ? 'Fast 10s Review' : 'SCA CVA 1\u20139')
        })
      ));

      var ratedStatusBadge = rateCard.querySelector('#bt-step5-rated-status-badge');
      var starDescPill = S.h('span', {
        class: 'bt-tc-star-desc-pill' + (tSt.hasUserRated ? ' is-rated' : ''),
        id: 'bt-step5-star-desc',
        style: 'font-size:13px;font-weight:800',
        text: tSt.hasUserRated
          ? (tSt.stars.toFixed(1) + ' / 5 \u00B7 ' + starTierWord(tSt.stars))
          : 'Tap stars to rate (1\u20135)'
      });

      function makeStarBtnSvg(mode, idx) {
        var fillCol = mode === 'full' ? '#D98B26' : (mode === 'half' ? 'url(#btHalfStarGrad' + idx + ')' : 'none');
        var strokeCol = (mode === 'full' || mode === 'half') ? '#B8731E' : '#A08B75';
        var gid = 'btHalfStarGrad' + idx;
        return '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" focusable="false" style="display:block">'
          + (mode === 'half' ? ('<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="1" y2="0"><stop offset="50%" stop-color="#D98B26"/><stop offset="50%" stop-color="transparent"/></linearGradient></defs>') : '')
          + '<path d="M12 2.4l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.2l-5.8 3.1 1.1-6.5L2.6 9.2l6.5-.9L12 2.4z" fill="' + fillCol + '" stroke="' + strokeCol + '" stroke-width="1.9" stroke-linejoin="round"/>'
          + '</svg>';
      }

      var starButtons = [];
      function syncStarBarDom() {
        var curS = tSt.hasUserRated ? (+tSt.stars || 0) : 0;
        starButtons.forEach(function (sb, idx) {
          var starNum = idx + 1;
          var isFull = curS >= starNum - 0.12;
          var isHalf = !isFull && curS >= starNum - 0.65;
          sb.className = 'bt-tc-star-btn' + (isFull ? ' is-filled' : (isHalf ? ' is-half' : ''));
          sb.setAttribute('aria-pressed', String(curS >= starNum - 0.65));
          sb.style.color = isFull ? '#D98B26' : (isHalf ? '#E5A94C' : '#B8A896');
          sb.style.background = isFull ? 'rgba(217,139,38,0.16)' : (isHalf ? 'rgba(217,139,38,0.08)' : 'rgba(255,252,245,0.85)');
          sb.style.borderColor = (isFull || isHalf) ? '#B8731E' : 'rgba(90,58,28,0.28)';
          sb.style.opacity = '1';
          sb.innerHTML = makeStarBtnSvg(isFull ? 'full' : (isHalf ? 'half' : 'empty'), idx);
        });
      }

      function applyStarRatingInPlace(nextStars, isManual) {
        tSt.stars = clamp(Math.round(+nextStars * 2) / 2, 0.5, 5.0);
        tSt.hasUserRated = true;
        tSt.validationError = '';
        if (isManual) tSt._manualStarSet = true;
        if (!tSt.notMyStyle) tSt.makeAgain = tSt.stars >= 4.0 ? 'yes' : (tSt.stars >= 3.0 ? 'maybe' : 'no');
        syncRatingVisuals();
        syncStep5ReactionStrip();
        paintShortcutHighlights();
        paintFixAndCtaOnly();
      }

      function syncRatingVisuals() {
        if (ratedStatusBadge) {
          ratedStatusBadge.className = 'bt-tc-badge ' + (tSt.hasUserRated ? 'is-good' : 'is-gold');
          ratedStatusBadge.textContent = tSt.hasUserRated ? (tSt.stars.toFixed(1) + '/5 \u00B7 ' + starTierWord(tSt.stars)) : 'Tap Stars to Rate';
        }
        starDescPill.className = 'bt-tc-star-desc-pill' + (tSt.hasUserRated ? ' is-rated' : '');
        starDescPill.textContent = tSt.hasUserRated
          ? (tSt.stars.toFixed(1) + ' / 5 \u00B7 ' + starTierWord(tSt.stars))
          : 'Tap stars to rate (1\u20135)';
        syncStarBarDom();
      }

      var starsGroup = S.h('div', { id: 'bean-rating-row', class: 'bt-tc-stars-group bt-m2-bean-rating-row', role: 'radiogroup', 'aria-label': 'Cup Star Rating 0.5 to 5.0', style: 'display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px;width:100%' });
      [1, 2, 3, 4, 5].forEach(function (starNum) {
        var btn = S.h('button', {
          type: 'button',
          class: 'bt-tc-star-btn',
          'data-star-val': String(starNum),
          'aria-label': 'Rate ' + starNum + ' stars (tap again for half star)',
          style: 'min-height:44px;font-size:24px;line-height:1;border-radius:11px;border:1.5px solid rgba(90,58,28,0.28);cursor:pointer;display:flex;align-items:center;justify-content:center',
          onclick: function () {
            var cur = tSt.hasUserRated ? (+tSt.stars || 0) : 0;
            var next = Math.abs(cur - starNum) < 0.05 ? Math.max(0.5, starNum - 0.5) : starNum;
            S.haptic(next >= 4.5 ? 'celebrate' : 'snap');
            applyStarRatingInPlace(next, true);
          }
        });
        starButtons.push(btn);
        starsGroup.appendChild(btn);
      });
      syncStarBarDom();

      sweepWidgetRef = {
        setValue: function () { syncStarBarDom(); }
      };

      var notMyStyleBtn = S.h('button', {
        type: 'button',
        id: 'bt-step5-not-my-style-btn',
        class: 'bt-tc-pill is-compact' + (tSt.notMyStyle ? ' is-copper is-active' : ' is-soft'),
        'aria-pressed': String(!!tSt.notMyStyle),
        text: tSt.notMyStyle ? 'Not My Style (On)' : 'Not My Style',
        onclick: function () {
          tSt.notMyStyle = !tSt.notMyStyle;
          tSt.makeAgain = tSt.notMyStyle ? 'no' : (tSt.stars >= 4.0 ? 'yes' : 'maybe');
          this.className = 'bt-tc-pill is-compact' + (tSt.notMyStyle ? ' is-copper is-active' : ' is-soft');
          this.setAttribute('aria-pressed', String(!!tSt.notMyStyle));
          this.textContent = tSt.notMyStyle ? 'Not My Style (On)' : 'Not My Style';
          S.haptic('tick');
          if (!tSt.hasUserRated) applyStarRatingInPlace(2.5, false);
          else paintFixAndCtaOnly();
        }
      });

      var fineTuneGroup = S.h('div', { class: 'bt-tc-finetune-group bt-m2-taste-finetune-row', style: 'display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;margin-top:4px' },
        S.h('div', { style: 'display:inline-flex;gap:6px;align-items:center' },
          S.h('button', {
            type: 'button',
            class: 'bt-tc-finetune-btn',
            id: 'bt-step5-star-minus-btn',
            'aria-label': 'Decrease rating by 0.5 stars',
            style: 'min-height:36px;padding:4px 11px;font-weight:800',
            text: '\u2212 0.5 Stars',
            onclick: function () {
              var base = tSt.hasUserRated && +tSt.stars > 0 ? +tSt.stars : 4.0;
              S.haptic('tick');
              applyStarRatingInPlace(Math.max(0.5, base - 0.5), true);
            }
          }),
          S.h('button', {
            type: 'button',
            class: 'bt-tc-finetune-btn',
            id: 'bt-step5-star-plus-btn',
            'aria-label': 'Increase rating by 0.5 stars',
            style: 'min-height:36px;padding:4px 11px;font-weight:800',
            text: '+ 0.5 Stars',
            onclick: function () {
              var base = tSt.hasUserRated && +tSt.stars > 0 ? +tSt.stars : 4.0;
              S.haptic('tick');
              applyStarRatingInPlace(Math.min(5.0, base + 0.5), true);
            }
          })
        ),
        notMyStyleBtn
      );

      var starBarEl = S.h('div', { class: 'bt-tc-star-bar-wrap bt-step5-star-compact', id: 'bt-step5-star-bar', style: 'display:flex;flex-direction:column;gap:7px;padding:10px;border-radius:12px;background:rgba(255,252,244,0.75);border:1.5px solid rgba(90,58,28,0.2);margin-bottom:8px' },
        S.h('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap' },
          S.h('span', { class: 'font-roaster', style: 'font-size:15.5px;font-weight:700;color:#2B1B10', text: '1. Grade This Cup' }),
          starDescPill
        ),
        starsGroup,
        fineTuneGroup
      );

      var curMethod = flowInfo.methodKey;
      var isEspNow = curMethod.indexOf('espresso') >= 0;
      var doseNow = flowInfo.doseG;
      var waterNow = flowInfo.waterG;
      var measEyNow = (+tSt.tdsPct > 0 && doseNow > 0) ? Math.round(((+tSt.tdsPct * tSt.bevOutG) / doseNow) * 100) / 100 : null;
      var r2Mode = S.btToolModeSafe('refractometer');
      var bleLive = getBleStateSafe();
      var scaleInfoNow = readBleScaleMugInfo(bleLive);
      var r2Connected = !!bleLive.refractometerConnected;
      var r2CanTrigger = !!(r2Connected || bleLive.simulatorActive);
      var r2EffectiveOn = r2Mode !== 'off' || r2Connected || scaleInfoNow.connected || !!tSt._liveR2Received || +tSt.tdsPct > 0;

      var shortcutButtons = [];
      function activeShortcutKey() {
        if (tSt.selectedSymptom) return tSt.selectedSymptom;
        if (!tSt.hasUserRated) return '';
        if (tSt.selectedShortcutKey) return tSt.selectedShortcutKey;
        var r = Math.hypot(tSt.padX, tSt.padY);
        if ((tSt.padX > 0.30 && tSt.padY < -0.26) || r > 0.76) return 'uneven';
        if (r <= 0.20) return 'great';
        if (Math.abs(tSt.padX) >= Math.abs(tSt.padY)) return tSt.padX < 0 ? 'sour' : 'bitter';
        return tSt.padY < 0 ? 'weak' : 'strong';
      }

      function paintShortcutHighlights() {
        var ak = activeShortcutKey();
        shortcutButtons.forEach(function (item) {
          var isOn = item.key === ak;
          var extra = (item.featured ? ' is-featured-sweet' : '') + (item.fullSpan ? ' is-full-span' : '');
          item.btn.className = 'bt-tc-diag-card' + extra + (isOn ? (' is-active' + (item.key === 'great' ? ' is-sweet' : '')) : '');
          item.btn.setAttribute('aria-pressed', String(isOn));
        });
      }

      var shortcutRow = S.h('div', {
        class: 'bt-tc-diag-grid bt-step5-diag-v75',
        id: 'bt-step5-diag-grid',
        role: 'group',
        'aria-label': 'How did it taste quick diagnosis cards',
        'aria-describedby': 'bt-step5-diag-hint'
      });
      FIX_WHEEL_145.forEach(function (sc) {
        var extraCls = (sc.featured ? ' is-featured-sweet' : '') + (sc.fullSpan ? ' is-full-span' : '');
        var btn = S.h('button', {
          type: 'button',
          id: 'bt-step5-fix-card-' + sc.sym,
          class: 'bt-tc-diag-card' + extraCls,
          'data-symptom': sc.sym,
          'aria-label': sc.label + ': ' + sc.hint,
          onclick: function () {
            tSt.selectedShortcutKey = sc.key;
            tSt.selectedSymptom = sc.sym;
            tSt.padX = sc.x;
            tSt.padY = sc.y;
            tSt.validationError = '';
            if (!tSt._manualStarSet || !tSt.hasUserRated || !(+tSt.stars > 0)) {
              tSt.stars = sc.defStars;
            }
            tSt.hasUserRated = true;
            if (!tSt.notMyStyle) tSt.makeAgain = tSt.stars >= 4.0 ? 'yes' : (tSt.stars >= 3.0 ? 'maybe' : 'no');
            S.haptic(sc.sym === 'great' ? 'celebrate' : 'snap');
            syncRatingVisuals();
            syncStep5ReactionStrip();
            paintShortcutHighlights();
            paintFixAndCtaOnly();
          }
        },
          S.h('div', { class: 'bt-tc-diag-card-top' },
            S.iconEl(sc.icon, { size: 28 })
          ),
          S.h('b', { text: sc.label }),
          S.h('span', { text: sc.hint })
        );
        shortcutButtons.push({ key: sc.key, btn: btn, featured: !!sc.featured, fullSpan: !!sc.fullSpan });
        shortcutRow.appendChild(btn);
      });
      paintShortcutHighlights();

      if (isFastMode) {
        rateCard.appendChild(S.h('div', { class: 'bt-step5-triage-block' },
          S.h('div', { class: 'bt-tc-row-between' },
            S.h('span', { style: 'display:inline-flex;align-items:center;gap:6px' },
              S.h('b', { style: 'font-size:0.88rem;color:var(--ink)', text: 'How Did It Taste?' }),
              buildFieldHelpSafe('review', { label: 'How did it taste guide' })
            ),
            (r2EffectiveOn && +tSt.tdsPct > 0) ? S.h('span', { class: 'bt-tc-badge is-sci', id: 'bt-step5-dual-pin-badge', text: tSt.tdsPct.toFixed(2) + '% TDS' }) : null
          ),
          S.h('p', {
            id: 'bt-step5-diag-hint',
            class: 'bt-tc-sub',
            style: 'margin:0;font-size:0.77rem;color:var(--ink-secondary);line-height:1.35',
            text: 'Tap what stood out most \u2014 Step 6 will pinpoint the exact dial-in fix.'
          }),
          shortcutRow
        ));
      }

      var padWidget = S.h('div', { class: 'bt-tc-sub', text: 'Use the Quick Taste Shortcuts above to capture your cup feedback.' });
      padWidgetRef = padWidget;

      var r2ReconcilerHost = S.h('div', { id: 'bt-step5-r2-reconciler' });
      function paintR2ReconcilerOnly() {
        r2ReconcilerHost.textContent = '';
        if (!r2EffectiveOn || !(+tSt.tdsPct > 0)) return;
        var mEy = (+tSt.tdsPct > 0 && doseNow > 0) ? Math.round(((+tSt.tdsPct * tSt.bevOutG) / doseNow) * 100) / 100 : null;
        var rec = evaluateR2VsPalateDiscrepancy(tSt, mEy, isEspNow);
        if (!rec) return;
        var box = S.h('div', { class: 'bt-tc-well', style: 'border:1px solid var(--science-border,var(--line))' },
          S.h('b', { style: 'font-size:0.84rem;color:var(--science)', text: rec.sovereigntyBanner })
        );
        if (rec.triggered && rec.causes.length) {
          box.appendChild(S.h('div', { class: 'bt-tc-sub', style: 'font-size:0.8rem', text: rec.topCause.label + ' (' + rec.topCause.prob + '%): ' + rec.topCause.fix }));
          rec.causes.forEach(function (c) {
            box.appendChild(S.h('div', { class: 'bt-tc-hyp-row' },
              S.h('span', { style: 'font-weight:600', text: c.label }),
              S.h('div', { class: 'bt-tc-hyp-bar' }, S.h('i', { style: 'width:' + c.prob + '%' })),
              S.h('span', { class: 'mono', style: 'text-align:right;font-weight:700', text: c.prob + '%' })
            ));
          });
        }
        r2ReconcilerHost.appendChild(box);
      }

      var r2Host = null;
      if (r2EffectiveOn) {
        var showOpenR2 = r2Mode === 'always' || (!tSt._userHidR2 && (tSt.r2Expanded || r2Connected || scaleInfoNow.connected || (+tSt.tdsPct > 0 && !tSt.r2Collapsed)));
        if (!showOpenR2) {
          var collapsedR2Label = +tSt.tdsPct > 0
            ? ('Refractometer: ' + (+tSt.tdsPct).toFixed(2) + '% TDS (Expand)')
            : (r2Connected ? 'DiFluid R2 Connected \u00B7 Auto-Sync Active (Expand)' : '+ Optional: Enter Refractometer %TDS (DiFluid R2)');
          r2Host = S.h('button', {
            type: 'button',
            class: 'bt-tc-pill is-soft',
            id: 'bt-step5-r2-expand-btn',
            style: 'align-self:flex-start',
            onclick: function () { tSt.r2Collapsed = false; tSt.r2Expanded = true; tSt._userHidR2 = false; paintAll(); }
          }, S.iconEl('refract-prism', { size: 16 }), S.h('span', { text: collapsedR2Label }));
        } else {
          var r2Ready = evaluateR2ReadinessSafe(tSt.r2TempC);
          var waterInWarn = (!isEspNow && tSt.bevOutG >= waterNow * 0.92)
            ? ('Heads-up: Beverage weight (' + tSt.bevOutG + ' g) looks like poured water (' + waterNow + ' g) rather than liquid in your mug (~' + Math.round(waterNow - doseNow * 2.05) + ' g)!')
            : '';
          var liveR2MetaParts = ['DiFluid R2 Connected \u00B7 Auto-Sync Active'];
          if (bleLive.lastTempC != null && isFinite(+bleLive.lastTempC) && +bleLive.lastTempC > 0) {
            liveR2MetaParts.push((+bleLive.lastTempC * 9 / 5 + 32).toFixed(1) + ' \u00B0F');
          } else if (tSt.r2TempC != null && isFinite(+tSt.r2TempC) && +tSt.r2TempC > 0) {
            liveR2MetaParts.push((+tSt.r2TempC * 9 / 5 + 32).toFixed(1) + ' \u00B0F');
          }
          if (bleLive.refractometerBatteryPct != null && isFinite(+bleLive.refractometerBatteryPct) && +bleLive.refractometerBatteryPct >= 0) {
            liveR2MetaParts.push(Math.round(+bleLive.refractometerBatteryPct) + '%');
          }

          var scaleMugBtnLabel = !scaleInfoNow.connected
            ? 'Pair Scale'
            : (scaleInfoNow.weightG > 8
              ? ('Use Scale (' + scaleInfoNow.roundedG + ' g)')
              : ('Scale Ready (' + Math.max(0, scaleInfoNow.roundedG) + ' g)'));
          var scaleMugBtn = S.h('button', {
            type: 'button',
            id: 'bt-step5-use-scale-weight-btn',
            class: 'bt-tc-pill is-compact ' + (scaleInfoNow.connected && scaleInfoNow.weightG > 8 ? 'is-copper' : 'is-soft'),
            style: 'align-self:flex-start;margin-top:2px',
            onclick: function () {
              var liveSc = readBleScaleMugInfo();
              if (liveSc.connected) {
                if (liveSc.weightG > 8) {
                  tSt.bevOutG = clamp(liveSc.roundedG, 10, 2000);
                  tSt.rescueMugG = Math.max(25, tSt.bevOutG);
                  tSt._userEditedBevOut = true;
                  if (a.brew) a.brew.measuredBeverageG = tSt.bevOutG;
                  S.haptic('snap');
                  S.toastSafe('Synced mug weight from BLE scale: ' + tSt.bevOutG + ' g');
                  paintAll();
                } else {
                  S.haptic('tick');
                  S.toastSafe('Place your brewed mug (>8 g) on the connected BLE scale, then tap Use Scale.');
                }
                return;
              }
              if (ble && typeof ble.connectScale === 'function') {
                Promise.resolve(ble.connectScale()).then(function () {
                  var afterSc = readBleScaleMugInfo();
                  if (afterSc.connected && afterSc.weightG > 8) {
                    tSt.bevOutG = clamp(afterSc.roundedG, 10, 2000);
                    tSt.rescueMugG = Math.max(25, tSt.bevOutG);
                    tSt._userEditedBevOut = true;
                    if (a.brew) a.brew.measuredBeverageG = tSt.bevOutG;
                  }
                  paintAll();
                }).catch(function () {});
              } else if (typeof window !== 'undefined' && window.BTSheet && typeof window.BTSheet.open === 'function') {
                window.BTSheet.open('ble-devices', null, { detent: 'full', title: 'Bluetooth Scales, R2, Omni & Smart Gear' });
              }
            }
          }, S.iconEl('ble-wave', { size: 18 }), S.h('span', { 'data-scale-mug-txt': '1', text: scaleMugBtnLabel }));

          var useFR2 = true;
          var r2DispTempVal = Math.round((tSt.r2TempC * 9 / 5 + 32) * 10) / 10;

          r2Host = S.h('div', { class: 'bt-tc-r2-card', id: 'bt-step5-r2-card' },
            S.h('div', { class: 'bt-tc-row-between' },
              S.h('div', { class: 'bt-tc-pill-wrap', style: 'gap:6px' },
                r2Connected ? S.h('span', {
                  class: 'bt-tc-badge is-good',
                  id: 'bt-step5-r2-live-badge',
                  text: liveR2MetaParts.join(' \u00B7 ')
                }) : null,
                S.h('span', { class: 'bt-tc-badge is-sci', text: r2Ready.badgeText })
              ),
              r2Mode !== 'always' ? S.h('button', {
                type: 'button',
                class: 'bt-tc-pill is-compact is-soft',
                id: 'bt-step5-r2-hide-btn',
                text: 'Hide Meter',
                onclick: function () { tSt.r2Expanded = false; tSt.r2Collapsed = true; tSt._userHidR2 = true; paintAll(); }
              }) : null
            ),
            S.h('p', {
              class: 'bt-tc-trait-desc',
              text: r2Connected
                ? 'Press the button on your DiFluid R2 (or tap Read R2 Now) \u2014 %TDS, %EY, and your Bullseye sensor pin update automatically with zero typing.'
                : 'Optional lab refractometer: plots sensor strength (%TDS) alongside your tongue on the bullseye. Your personal taste always wins 100%.'
            }),
            S.h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(132px,1fr));gap:8px' },
              S.h('label', { style: 'display:flex;flex-direction:column;gap:4px;font-size:0.76rem;font-weight:700' },
                S.h('span', { text: tSt.r2InputUnit === 'brix' ? 'Measured \u00B0Brix (\u00D70.85 \u2192 TDS)' : 'Measured Strength (%TDS)' }),
                S.h('div', { class: 'bt-tc-spotlight', style: 'min-height:44px' },
                  S.h('input', {
                    type: 'number',
                    id: 'bt-step5-tds-input',
                    inputmode: 'decimal',
                    step: '0.01',
                    min: '0',
                    max: tSt.r2InputUnit === 'brix' ? '28' : '24',
                    placeholder: tSt.r2InputUnit === 'brix' ? (isEspNow ? '11.06' : '1.62') : (isEspNow ? '9.40' : '1.38'),
                    value: +tSt.tdsPct > 0 ? String(tSt.r2InputUnit === 'brix' ? Math.round((tSt.tdsPct / 0.85) * 100) / 100 : tSt.tdsPct) : '',
                    onchange: function (e) {
                      var v = parseFloat(e.target.value);
                      tSt._userEditedTds = true;
                      var bleCur = getBleStateSafe();
                      tSt._lastAppliedBleR2AtMs = +(bleCur && bleCur.lastR2AtMs) || 0;
                      if (isFinite(v) && v > 0) {
                        tSt.tdsPct = Math.round((tSt.r2InputUnit === 'brix' ? v * 0.85 : v) * 100) / 100;
                      } else {
                        tSt.tdsPct = 0;
                      }
                      a.taste = (a.taste && typeof a.taste === 'object') ? a.taste : {};
                      a.taste.tds_pct = tSt.tdsPct;
                      st.measuredTds = tSt.tdsPct;
                      paintAll();
                    }
                  })
                )
              ),
              S.h('div', { style: 'display:flex;flex-direction:column;gap:4px;font-size:0.76rem;font-weight:700' },
                S.h('label', { for: 'bt-step5-bev-out-input', text: 'Liquid in Mug (g)' }),
                S.h('div', { class: 'bt-tc-spotlight', style: 'min-height:44px' },
                  S.h('input', {
                    type: 'number',
                    id: 'bt-step5-bev-out-input',
                    inputmode: 'decimal',
                    step: '1',
                    min: '10',
                    max: '2000',
                    value: String(tSt.bevOutG),
                    onchange: function (e) {
                      tSt._userEditedBevOut = true;
                      tSt.bevOutG = clamp(+e.target.value || 215, 10, 2000);
                      tSt.rescueMugG = Math.max(25, tSt.bevOutG);
                      if (a.brew) a.brew.measuredBeverageG = tSt.bevOutG;
                      paintAll();
                    }
                  })
                ),
                scaleMugBtn
              ),
              S.h('label', { style: 'display:flex;flex-direction:column;gap:4px;font-size:0.76rem;font-weight:700' },
                S.h('span', { text: 'Drop Temp (\u00B0F)' }),
                S.h('div', { class: 'bt-tc-spotlight', style: 'min-height:44px' },
                  S.h('input', {
                    type: 'number',
                    id: 'bt-step5-r2-temp-input',
                    inputmode: 'decimal',
                    step: '0.5',
                    min: '50',
                    max: '167',
                    value: String(r2DispTempVal),
                    onchange: function (e) {
                      var rawT = parseFloat(e.target.value);
                      var cVal = isFinite(rawT) ? (useFR2 ? (rawT - 32) * 5 / 9 : rawT) : 23.5;
                      tSt.r2TempC = Math.round(clamp(cVal, 10, 75) * 10) / 10;
                      paintAll();
                    }
                  })
                )
              )
            ),
            waterInWarn ? S.h('div', { class: 'bt-tc-tabu-banner' },
              S.h('span', { text: waterInWarn }),
              S.h('button', {
                type: 'button',
                class: 'bt-tc-pill is-compact is-soft',
                text: 'Use ~' + Math.round(waterNow - doseNow * 2.05) + ' g',
                onclick: function () {
                  tSt._userEditedBevOut = true;
                  tSt.bevOutG = Math.max(18, Math.round(waterNow - doseNow * 2.05));
                  tSt.rescueMugG = Math.max(25, tSt.bevOutG);
                  if (a.brew) a.brew.measuredBeverageG = tSt.bevOutG;
                  paintAll();
                }
              })
            ) : null,
            S.h('div', { class: 'bt-tc-row-between' },
              S.h('div', { class: 'bt-tc-pill-wrap' },
                S.h('button', {
                  type: 'button',
                  class: 'bt-tc-pill is-compact is-soft',
                  text: tSt.r2InputUnit === 'tds' ? 'Switch to \u00B0Brix' : 'Switch to %TDS',
                  onclick: function () { tSt.r2InputUnit = tSt.r2InputUnit === 'tds' ? 'brix' : 'tds'; paintAll(); }
                }),
                r2CanTrigger ? S.h('button', {
                  type: 'button',
                  id: 'bt-step5-r2-read-btn',
                  class: 'bt-tc-pill is-compact is-copper',
                  onclick: function () {
                    if (ble && typeof ble.triggerRefractometerRead === 'function') {
                      Promise.resolve(ble.triggerRefractometerRead()).catch(function () {});
                    }
                  }
                }, S.iconEl('ble-wave', { size: 18 }), S.h('span', { text: 'Read R2 Now' })) : null,
                r2CanTrigger ? S.h('button', {
                  type: 'button',
                  id: 'bt-step5-r2-avg3-btn',
                  class: 'bt-tc-pill is-compact is-soft',
                  onclick: function () {
                    if (ble && typeof ble.triggerRefractometerRead === 'function') {
                      Promise.resolve(ble.triggerRefractometerRead({ averageCount: 3 })).catch(function () {});
                    }
                  }
                }, S.h('span', { text: 'Avg x3' })) : null,
                !r2CanTrigger ? S.h('button', {
                  type: 'button',
                  id: 'bt-step5-r2-pair-btn',
                  class: 'bt-tc-pill is-compact is-soft',
                  onclick: function () {
                    if (ble && typeof ble.connectRefractometer === 'function') {
                      Promise.resolve(ble.connectRefractometer()).then(function (res) {
                        if (res && (res.refractometerConnected || res.ok) && typeof ble.triggerRefractometerRead === 'function') {
                          return ble.triggerRefractometerRead();
                        }
                      }).catch(function () {});
                    } else {
                      S.toastSafe('Pair DiFluid R2 in Lab & Tools \u2192 Bluetooth Gear');
                    }
                  }
                }, S.iconEl('ble-wave', { size: 18 }), S.h('span', { text: 'Pair DiFluid R2' })) : null
              ),
              measEyNow != null ? S.h('b', {
                class: 'mono',
                id: 'bt-step5-ey-readout',
                style: 'font-size:0.88rem;color:var(--science)',
                text: tSt.tdsPct.toFixed(2) + '% TDS \u00B7 ' + measEyNow.toFixed(1) + '% Extraction (%EY)'
              }) : null
            ),
            r2ReconcilerHost
          );
          paintR2ReconcilerOnly();
        }
      }

      /* Visible Flavor Picker & Notes + Off-Day Shield + Actual Brew Log Fold */
      var outlierBadgeHost = S.h('div');
      var histSame = getTrailRowsForActiveCoffee(a, curMethod);
      function paintOutlierBadgeOnly() {
        outlierBadgeHost.textContent = '';
        var outInfo = evaluateOutlierSurprise(tSt, histSame);
        outlierBadgeHost.appendChild(S.h('div', {
          class: 'bt-tc-badge ' + (tSt.excludeLearning ? 'is-warn' : (outInfo.surpriseTriggered ? 'is-gold' : 'is-sci')),
          text: outInfo.badgeText
        }));
      }
      paintOutlierBadgeOnly();

      function buildActualBrewLogFold() {
        var curEyTxt = measEyNow != null ? (tSt.tdsPct.toFixed(2) + '% TDS \u00B7 ' + measEyNow.toFixed(1) + '% EY') : (tSt.actualS > 0 ? (S.fmtMmSs(tSt.actualS) + ' logged') : 'Optional');
        var actInput = S.h('input', {
          type: 'number',
          id: 'bt-step5-actual-time-input',
          inputmode: 'numeric',
          min: '5',
          max: '1800',
          step: '1',
          placeholder: flowInfo.targetS ? String(flowInfo.targetS) : '150',
          value: +tSt.actualS > 0 ? String(Math.round(+tSt.actualS)) : '',
          'aria-label': 'Actual brew time in seconds',
          onchange: function (e) {
            var v = parseInt(e.target.value, 10);
            tSt.actualS = (isFinite(v) && v > 0) ? clamp(v, 5, 1800) : 0;
            a.cupBrew = a.cupBrew || {};
            if (!a.cupBrew.key) a.cupBrew.key = curMethod;
            a.cupBrew.actual_s = tSt.actualS || 0;
            if (a.brew) {
              a.brew.actualSecs = tSt.actualS || null;
              a.brew.actualFromTimer = !!(tSt.actualS > 0);
            }
            paintFixAndCtaOnly();
          }
        });
        var tdsQuickInput = S.h('input', {
          type: 'number',
          id: 'bt-step5-tds-quick-input',
          inputmode: 'decimal',
          min: '0',
          max: '25',
          step: '0.01',
          placeholder: isEspNow ? '9.40' : '1.38',
          value: +tSt.tdsPct > 0 ? String(tSt.tdsPct) : '',
          'aria-label': 'Measured TDS percent',
          onchange: function (e) {
            var v = parseFloat(e.target.value);
            tSt._userEditedTds = true;
            tSt.tdsPct = (isFinite(v) && v > 0) ? clamp(Math.round(v * 100) / 100, 0.1, 25) : 0;
            a.taste = (a.taste && typeof a.taste === 'object') ? a.taste : {};
            a.taste.tds_pct = tSt.tdsPct;
            st.measuredTds = tSt.tdsPct;
            paintAll();
          }
        });

        var autoOpenLog = !!(+tSt.tdsPct > 0 || r2Connected || r2Mode === 'always');
        return S.h('details', {
          class: 'bt-step5-drawer kraft-tag bt-step5-actual-log-drawer',
          id: 'bt-step5-actual-log-drawer',
          open: autoOpenLog ? 'open' : null
        },
          S.h('summary', { class: 'bt-step5-drawer-summary' },
            S.h('span', { class: 'bt-step5-drawer-title' },
              S.h('b', { text: 'Actual Brew Log (Time & %TDS)' }),
              S.h('span', { text: 'Log actual drawdown time or refractometer %TDS / %EY' })
            ),
            S.h('span', { class: 'bt-tc-badge ' + (+tSt.tdsPct > 0 ? 'is-sci' : 'is-gold'), text: curEyTxt })
          ),
          S.h('div', { class: 'bt-step5-drawer-body' },
            S.h('div', { class: 'bt-tc-row-between', style: 'gap:8px;align-items:center' },
              S.h('span', { class: 'bt-tc-sub', style: 'margin:0;font-size:0.78rem', text: 'Optional measurements update diagnostic flow accuracy.' }),
              buildFieldHelpSafe('actual_brew_log', { label: 'Actual brew log help' })
            ),
            S.h('div', { class: 'bt-actual-log-grid' },
              S.h('label', { class: 'bt-actual-log-field' },
                S.h('span', { text: 'Actual Drawdown Time (sec)' }),
                S.h('div', { class: 'bt-tc-spotlight', style: 'min-height:44px' }, actInput)
              ),
              !r2Host ? S.h('label', { class: 'bt-actual-log-field' },
                S.h('span', { text: 'Measured Strength (%TDS)' }),
                S.h('div', { class: 'bt-tc-spotlight', style: 'min-height:44px' }, tdsQuickInput)
              ) : null
            ),
            r2Host ? r2Host : (measEyNow != null ? S.h('div', { class: 'mono', id: 'bt-step5-ey-readout', style: 'font-size:0.86rem;font-weight:700;color:var(--science)', text: tSt.tdsPct.toFixed(2) + '% TDS \u00B7 ' + measEyNow.toFixed(1) + '% Extraction (%EY)' }) : null)
          )
        );
      }

      /* BUILD 145 CVA_SECTIONS 1-9 COOL-RETASTE CUPPING SHEET + STATION 5 3-TAB KRAFT HANG-TAG */
      var hasHotScores = Object.keys(tSt.cvaHot || {}).length > 0;
      var hasCoolScores = Object.keys(tSt.cvaCool || {}).length > 0;
      var anyCvaScored = hasHotScores || hasCoolScores;
      var activePassMap = tSt.cvaPhase === 2 ? (tSt.cvaCool || (tSt.cvaCool = {})) : (tSt.cvaHot || (tSt.cvaHot = {}));
      if (anyCvaScored) syncCvaSelectionsIntoHedonic();
      var cvaScoreVal = anyCvaScored ? computeScaCvaScore(tSt) : null;
      var cvaScoreEl = S.h('span', {
        class: 'bt-tc-badge mono ' + (cvaScoreVal != null ? 'is-good' : 'is-gold'),
        id: 'bt-step5-cva-score-badge',
        text: cvaScoreVal != null ? ('Cupping Score: ' + cvaScoreVal.toFixed(2) + ' / 100') : 'Tap 1\u20139 to Score'
      });
      var cvaRowSyncFns = {};

      function refreshCvaScoreBadge() {
        syncCvaSelectionsIntoHedonic();
        var anyNow = Object.keys(tSt.cvaHot || {}).length > 0 || Object.keys(tSt.cvaCool || {}).length > 0;
        if (!anyNow) {
          cvaScoreEl.textContent = 'Tap 1\u20139 to Score';
          if (typeof renderCvaSpiderLive === 'function') renderCvaSpiderLive();
          return;
        }
        var scNow = computeScaCvaScore(tSt);
        tSt.stars = clamp(Math.round((1.0 + ((scNow - 58.0) / 34.0) * 4.0) * 2) / 2, 1.0, 5.0);
        tSt.hasUserRated = true;
        tSt.validationError = '';
        cvaScoreEl.className = 'bt-tc-badge mono is-good';
        cvaScoreEl.textContent = 'Cupping Score: ' + scNow.toFixed(2) + ' / 100';
        syncRatingVisuals();
        paintFixAndCtaOnly();
        if (typeof renderCvaSpiderLive === 'function') renderCvaSpiderLive();
      }

      var passToggleRow = S.h('div', { class: 'bt-tc-seg-bar bt-cva-pass-seg', role: 'tablist', 'aria-label': 'Cupping temperature pass' },
        S.h('button', {
          type: 'button',
          id: 'bt-step5-cva-pass1-btn',
          role: 'tab',
          class: 'bt-tc-seg-btn' + (tSt.cvaPhase !== 2 ? ' is-active' : ''),
          'aria-selected': String(tSt.cvaPhase !== 2),
          text: 'Pass 1: Hot / Warm',
          onclick: function () {
            tSt.cvaPhase = 1;
            S.haptic('tick');
            paintAll();
          }
        }),
        S.h('button', {
          type: 'button',
          id: 'bt-step5-cva-pass2-btn',
          role: 'tab',
          class: 'bt-tc-seg-btn' + (tSt.cvaPhase === 2 ? ' is-active' : ''),
          'aria-selected': String(tSt.cvaPhase === 2),
          text: 'Pass 2: Cool Retaste',
          onclick: function () {
            if (tSt.cvaHot) {
              Object.keys(tSt.cvaHot).forEach(function (hk) {
                if (tSt.cvaHot[hk] != null && tSt.firstSnapshot[hk] == null) {
                  tSt.firstSnapshot[hk] = tSt.cvaHot[hk];
                }
              });
            }
            tSt.cvaPhase = 2;
            S.haptic('tick');
            paintAll();
          }
        })
      );

      var cvaList = S.h('div', { class: 'bt-tc-guided-list bt-cva-sections-list', id: 'bt-step5-cupping-sheet' });
      CVA_SECTIONS_145.forEach(function (attr) {
        var isSkip = !!(attr.skippable && tSt.cvaSkipped[attr.key]);
        var hotVal = tSt.firstSnapshot[attr.key] != null ? tSt.firstSnapshot[attr.key] : (tSt.cvaHot ? tSt.cvaHot[attr.key] : null);
        var curVal = activePassMap[attr.key] != null ? activePassMap[attr.key] : null;
        var scoreBtns = [];
        var rowStatusEl = S.h('span', {
          class: 'mono bt-cva-val-pill',
          text: curVal != null ? (curVal + ' / 9 (' + likingWord9(curVal) + ')') : 'Unscored'
        });

        function syncRowValUi(v9) {
          scoreBtns.forEach(function (sb, sIdx) {
            var onNow = (sIdx + 1) === v9;
            sb.className = 'bt-cva-num-btn' + (onNow ? ' is-active' : '');
            sb.setAttribute('aria-pressed', String(onNow));
          });
          rowStatusEl.textContent = v9 != null ? (v9 + ' / 9 (' + likingWord9(v9) + ')') : 'Unscored';
        }
        cvaRowSyncFns[attr.key] = syncRowValUi;

        var scaleRow = !isSkip ? S.h('div', { class: 'bt-cva-scale-9-wrap' },
          S.h('div', {
            class: 'bt-cva-scale-9',
            role: 'radiogroup',
            'aria-label': attr.label + ' 1 to 9'
          },
            [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (v9) {
              var isOn = curVal === v9;
              var b = S.h('button', {
                type: 'button',
                class: 'bt-cva-num-btn' + (isOn ? ' is-active' : ''),
                'data-score': String(v9),
                'data-attr': attr.key,
                'aria-label': attr.label + ' ' + v9,
                'aria-pressed': String(isOn),
                text: String(v9),
                onclick: function () {
                  activePassMap[attr.key] = v9;
                  if (tSt.cvaPhase === 1) {
                    tSt.cvaHot[attr.key] = v9;
                    tSt.firstSnapshot[attr.key] = v9;
                  } else {
                    tSt.cvaCool[attr.key] = v9;
                    tSt.cvaRetasted = true;
                  }
                  syncRowValUi(v9);
                  S.haptic('tick');
                  refreshCvaScoreBadge();
                }
              });
              scoreBtns.push(b);
              return b;
            })
          ),
          S.h('div', { class: 'bt-cva-anchors', 'aria-hidden': 'true' },
            S.h('span', { text: '1 Poor' }),
            S.h('span', { text: '5 Average' }),
            S.h('span', { text: '9 Amazing' })
          )
        ) : null;

        cvaList.appendChild(S.h('div', { class: 'bt-tc-cva-row bt-cva-row', 'data-cva-attr': attr.key },
          S.h('div', { class: 'bt-tc-row-between', style: 'gap:8px' },
            S.h('div', { style: 'display:inline-flex;align-items:center;gap:8px;min-width:0' },
              S.iconEl(attr.icon, { size: 22 }),
              S.h('b', { style: 'font-size:0.92rem', text: attr.title }),
              buildFieldHelpSafe(attr.clip, { label: attr.label + ' help' })
            ),
            S.h('div', { style: 'display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap' },
              (tSt.cvaPhase === 2 && hotVal != null) ? S.h('span', { class: 'bt-cva-was-badge', text: '(Was ' + hotVal + ')' }) : null,
              (tSt.cvaPhase === 2 && hotVal != null && !isSkip) ? S.h('button', {
                type: 'button',
                class: 'bt-tc-pill is-compact is-soft bt-cva-same-btn',
                text: 'Same (' + hotVal + ')',
                onclick: function () {
                  tSt.cvaCool[attr.key] = hotVal;
                  tSt.cvaRetasted = true;
                  S.haptic('tick');
                  paintAll();
                }
              }) : null,
              attr.skippable ? S.h('button', {
                type: 'button',
                class: 'bt-tc-pill is-compact is-soft',
                'aria-pressed': String(isSkip),
                text: isSkip ? 'Skipped' : 'Skip',
                onclick: function () {
                  tSt.cvaSkipped[attr.key] = !isSkip;
                  paintAll();
                }
              }) : null,
              rowStatusEl
            )
          ),
          S.h('p', { class: 'bt-tc-trait-desc', text: attr.desc }),
          scaleRow
        ));
      });

      var defectBtns = [];
      var defectOpts = [
        ['', 'Clean Cup'],
        ['potato', 'Potato (-4)'],
        ['moldy', 'Moldy (-4)'],
        ['phenolic', 'Phenolic (-4)'],
        ['ferment', 'Harsh Ferment (-4)']
      ];
      var symptomListCupping = [
        ['great',  'Just Right!'],
        ['sour',   'Sour / Sharp'],
        ['bitter', 'Bitter / Dry'],
        ['uneven', 'Uneven'],
        ['weak',   'Too Weak / Watery'],
        ['strong', 'Too Strong / Heavy'],
        ['dry',    'Dry / Papery'],
        ['muddy',  'Muddy / Choked']
      ];

      var cvaSheetWell = S.h('div', { class: 'bt-tc-well kraft-tag bt-cva-sheet-well', style: 'padding:12px 13px;gap:12px;margin-top:8px' },
        S.h('div', { class: 'bt-tc-row-between' },
          S.h('div', null,
            S.h('div', { class: 'bt-tc-kicker', text: 'SCA Affective Cupping \u00B7 Pass 1 Hot & Pass 2 Cool Retaste' }),
            S.h('b', { style: 'font-size:0.96rem', text: tSt.cvaPhase === 2 ? 'Pass 2: Cool Retaste (~10 min later)' : 'Pass 1: Hot / Warm Evaluation (1\u20139)' })
          ),
          cvaScoreEl
        ),
        passToggleRow,
        cvaList,
        S.h('div', { class: 'bt-tc-cva-row bt-cva-row' },
          S.h('b', { style: 'font-size:0.82rem', text: 'Primary Cup Impression (Feeds Step 6 Flowchart)' }),
          S.h('div', { class: 'bt-tc-pill-wrap', role: 'radiogroup', 'aria-label': 'Cupping symptom impression' },
            symptomListCupping.map(function (sp) {
              var onS = tSt.selectedSymptom === sp[0];
              return S.h('button', {
                type: 'button',
                class: 'bt-tc-pill is-compact' + (onS ? ' is-copper is-active' : ' is-soft'),
                'aria-pressed': String(onS),
                text: sp[1],
                onclick: function () {
                  tSt.selectedSymptom = sp[0];
                  var matchWheel = FIX_WHEEL_145.find(function (w) { return w.sym === sp[0]; }) || EXTRA_SYMPTOM_META[sp[0]];
                  if (matchWheel) {
                    tSt.padX = matchWheel.x;
                    tSt.padY = matchWheel.y;
                  }
                  S.haptic('tick');
                  paintAll();
                }
              });
            })
          )
        ),
        S.h('div', { class: 'bt-tc-cva-row bt-cva-row' },
          S.h('b', { style: 'font-size:0.82rem', text: 'Defects / Off-Flavors (-4 pts/cup)' }),
          S.h('div', { class: 'bt-tc-pill-scroll' },
            defectOpts.map(function (df, dIdx) {
              var db = S.h('button', {
                type: 'button',
                class: 'bt-tc-pill is-compact' + (tSt.defectType === df[0] ? ' is-copper' : ' is-soft'),
                text: df[1],
                onclick: function () {
                  tSt.defectType = df[0];
                  tSt.cvaDefectiveCups = df[0] ? 1 : 0;
                  defectBtns.forEach(function (b, bIdx) {
                    b.className = 'bt-tc-pill is-compact' + (bIdx === dIdx ? ' is-copper' : ' is-soft');
                  });
                  S.haptic('tick');
                  refreshCvaScoreBadge();
                }
              });
              defectBtns.push(db);
              return db;
            })
          )
        )
      );

      /* Station 5 Interactive 3-Tab Kraft Hang-Tag */
      var S5 = (typeof window !== 'undefined' && window.BTBrewCellarShared) ? window.BTBrewCellarShared : {};
      tSt.m2TasteTab = tSt.m2TasteTab || (isFastMode ? 'sca' : 'cva');
      var flavorPickerCardEl = buildFlavorPickerCard(tSt, paintAll);

      var VERDICT_STAMPS = [
        { key: 'sour',   sym: 'sour',   label: 'Sour',   tds: 1.24, ey: 17.2, x: -0.78, y: 0.05 },
        { key: 'hollow', sym: 'weak',   label: 'Thin',   tds: 1.18, ey: 18.8, x: -0.25, y: -0.75 },
        { key: 'sweet',  sym: 'great',  label: 'Sweet!', tds: 1.38, ey: 20.4, x: 0.0,   y: 0.0 },
        { key: 'bitter', sym: 'bitter', label: 'Bitter', tds: 1.48, ey: 22.8, x: 0.78,  y: 0.05 },
        { key: 'dry',    sym: 'dry',    label: 'Dry',    tds: 1.44, ey: 23.4, x: 0.65,  y: 0.45 }
      ];
      var WHEEL_WEDGES = [
        { fam: 'Fruit',  label: 'Peach',      col: '#E87A5D' },
        { fam: 'Fruit',  label: 'Apricot',    col: '#EC9065' },
        { fam: 'Fruit',  label: 'Mango',      col: '#F0A85C' },
        { fam: 'Floral', label: 'Jasmine',    col: '#5BA37B' },
        { fam: 'Floral', label: 'Bergamot',   col: '#74B488' },
        { fam: 'Floral', label: 'Rose Tea',   col: '#8CC299' },
        { fam: 'Citrus', label: 'Lemon',      col: '#E8C252' },
        { fam: 'Citrus', label: 'Yuzu',       col: '#DFB142' },
        { fam: 'Citrus', label: 'Mandarin',   col: '#E69B45' },
        { fam: 'Sweet',  label: 'Honey',      col: '#D68F3A' },
        { fam: 'Sweet',  label: 'Caramel',    col: '#C47B32' },
        { fam: 'Sweet',  label: 'Panela',     col: '#B36A2D' },
        { fam: 'Cocoa',  label: 'Milk Choc',  col: '#8D5538' },
        { fam: 'Cocoa',  label: 'Cacao Nib',  col: '#75432B' },
        { fam: 'Spice',  label: 'Cardamom',   col: '#6E8553' },
        { fam: 'Spice',  label: 'Vanilla',    col: '#A57B5B' },
        { fam: 'Berry',  label: 'Raspberry',  col: '#C8526B' },
        { fam: 'Berry',  label: 'Blackberry', col: '#9E4668' }
      ];

      function inferScaPlotPoint() {
        if (+tSt.tdsPct > 0 && doseNow > 0) {
          var tdsV = +tSt.tdsPct;
          var eyV = clamp(Math.round(((tdsV * (tSt.bevOutG || 215)) / doseNow) * 10) / 10, 14.0, 26.0);
          return { tds: Math.round(tdsV * 100) / 100, ey: eyV };
        }
        var sym = tSt.selectedSymptom || activeShortcutKey() || 'great';
        var hitV = VERDICT_STAMPS.find(function (v) { return v.sym === sym; });
        if (hitV) return { tds: hitV.tds, ey: hitV.ey };
        return {
          tds: +(1.38 - (tSt.padY || 0) * 0.16).toFixed(2),
          ey: +(20.2 + (tSt.padX || 0) * 2.8).toFixed(1)
        };
      }
      var curScaPt = inferScaPlotPoint();
      var gaugeVerdictLbl = S.h('span', { id: 'gauge-verdict-lbl' });
      var sweetGaugeSvg = S5.svgEl ? S5.svgEl('svg', { id: 'sweet-gauge-svg', viewBox: '0 0 300 98', width: '300', height: '98', style: 'display:block;width:100%;height:auto' }) : null;
      if (sweetGaugeSvg) {
        sweetGaugeSvg.innerHTML = '<path d="M 86 82 A 64 64 0 0 1 118 26.6" fill="none" stroke="#E0A94E" stroke-width="18"/>'
          + '<path d="M 119.5 25.8 A 64 64 0 0 1 180.5 25.8" fill="none" stroke="#3F8259" stroke-width="18"/>'
          + '<path d="M 182 26.6 A 64 64 0 0 1 214 82" fill="none" stroke="#CD5C45" stroke-width="18"/>'
          + '<path d="M 95 82 A 55 55 0 0 1 205 82" fill="#F5EFE2"/>'
          + '<g id="gauge-needle" transform="rotate(4 150 82)">'
          + '<line x1="150" y1="82" x2="150" y2="22" stroke="#2B1B10" stroke-width="3.5" stroke-linecap="round"/></g>'
          + '<circle cx="150" cy="82" r="7.5" fill="#D4A853" stroke="#2B1B10" stroke-width="2.2"/>'
          + '<text x="42" y="88" text-anchor="middle" fill="#243025" font-size="10.5" font-weight="700">Sour / Under</text>'
          + '<text x="150" y="70" text-anchor="middle" fill="#1F6E50" font-size="10.5" font-weight="700">GOLD CUP</text>'
          + '<text x="258" y="88" text-anchor="middle" fill="#243025" font-size="10.5" font-weight="700">Bitter / Over</text>';
      }
      var scaTrailLbl = S.h('span', { style: 'color:var(--jade,#1F6E50)', id: 'sca-trail-lbl', text: 'Tap to plot R2 TDS' });
      var scaControlSvg = S5.svgEl ? S5.svgEl('svg', { id: 'sca-control-svg', viewBox: '0 0 310 128', width: '310', height: '128', style: 'display:block;width:100%;height:auto;cursor:crosshair;touch-action:none;margin-bottom:8px', role: 'img', 'aria-label': 'SCA Extraction Yield and TDS Control Chart' }) : null;
      function computeDoctorBtnPrescription(tState) {
        var rxDoctor = computeStatefulPrescription(tState);
        return normalizeStep5Prescription(rxDoctor, tState, a, {
          forceXbThreeStep: true,
          doseNow: doseNow,
          waterNow: waterNow
        });
      }

      var doctorFixBtn = S.h('button', {
        type: 'button',
        id: 'doctor-fix-btn',
        class: 'copper-paddle',
        style: 'width:100%;padding:10px 12px;font-size:0.86rem;min-height:44px',
        onclick: function () {
          if (!tSt.hasUserRated && !tSt.selectedSymptom) {
            tSt.stars = 4.5;
            tSt.selectedSymptom = 'great';
            tSt.hasUserRated = true;
          }
          var docRes = computeDoctorBtnPrescription(tSt);
          var rxDoctor = docRes.rx;
          var forcedStepDoc = docRes.forcedStepDoc;
          var lockGoldDoc = (tSt.selectedSymptom === 'great' && tSt.stars >= 4.25);
          if (lockGoldDoc) {
            a.recipeLocked = true;
            if (a.brew) {
              a.brew._savedDialedMethod = a.brew.method || '';
              a.brew.dialAdaptation = { adapted: false, locked: true, fromTry: rxDoctor.tryNum, stars: tSt.stars };
            }
          } else if (rxDoctor.nextRecipe && a.brew) {
            var nxtDoc = rxDoctor.nextRecipe;
            var docMethodAfter = canonMethodForCupBrewGuard(nxtDoc.methodKey || a.brew.method || curMethod || 'v60') || 'v60';
            var docBoundsAfter = getMethodGrindBounds(docMethodAfter);
            a.recipeLocked = false;
            if (nxtDoc.methodKey) a.brew.method = nxtDoc.methodKey;
            if (+nxtDoc.doseG > 0) a.brew.dose = +nxtDoc.doseG;
            if (+nxtDoc.waterG > 0) a.brew.water = +nxtDoc.waterG;
            if (+nxtDoc.ratio > 0) a.brew.ratio = +nxtDoc.ratio;
            if (+nxtDoc.grindUm > 0) {
              var clampedDocUm = clamp(Math.round(+nxtDoc.grindUm), docBoundsAfter.minPhys, docBoundsAfter.maxPhys);
              nxtDoc.grindUm = clampedDocUm;
              nxtDoc.d50Um = clampedDocUm;
              a.brew.grindUm = clampedDocUm;
              a.brew.grind_um = clampedDocUm;
            }
            if (forcedStepDoc != null) {
              a.brew.grindStep = forcedStepDoc;
              a.brew.grindClicks = forcedStepDoc;
              a.brew.grind_setting = 'Step ' + forcedStepDoc;
            } else {
              var mAfterDoc = String(a.brew.method || curMethod || '').toLowerCase();
              var isExtremeAfterDoc = (
                mAfterDoc === 'turkish' ||
                mAfterDoc === 'espresso' ||
                mAfterDoc === 'lever_espresso' ||
                mAfterDoc === 'cold' ||
                mAfterDoc === 'cold_drip' ||
                mAfterDoc === 'moka' ||
                mAfterDoc === 'press'
              );
              var gkAfterDoc = String(a.brew.grinderKey || a.brew.grinder || '').toLowerCase().replace(/_/g, '-');
              var isXbAfterDoc = !gkAfterDoc || gkAfterDoc === 'xbloom-studio' || gkAfterDoc === 'xbloom-original';
              var allowDocStep = !isExtremeAfterDoc && isXbAfterDoc && !nxtDoc.incompatible && !nxtDoc.clamped && nxtDoc.grindClicks != null && +nxtDoc.grindClicks >= 10 && +nxtDoc.grindClicks <= 80;
              a.brew.grindStep = allowDocStep ? +nxtDoc.grindClicks : 0;
              a.brew.grindClicks = (!nxtDoc.incompatible && !nxtDoc.clamped && nxtDoc.grindClicks != null && +nxtDoc.grindClicks > 0) ? +nxtDoc.grindClicks : 0;
              a.brew.grind_setting = (!nxtDoc.incompatible && !nxtDoc.clamped && nxtDoc.grindSetting && !/^Setting\s+(?:1|80)$/i.test(String(nxtDoc.grindSetting).trim()))
                ? nxtDoc.grindSetting
                : (Math.round(+nxtDoc.grindUm || +a.brew.grindUm || 580) + ' \u00B5m');
            }
            if (+nxtDoc.tempC > 0) a.brew.tempC = +nxtDoc.tempC;
            if (+nxtDoc.tempF > 0) a.brew.tempF = +nxtDoc.tempF;
            if (nxtDoc.agitation) a.brew.agitation = nxtDoc.agitation;
            if (a.brew.xbloomProfile) {
              if (+nxtDoc.ratio > 0) a.brew.xbloomProfile.ratio = +nxtDoc.ratio;
              if (forcedStepDoc != null) a.brew.xbloomProfile.grindStep = forcedStepDoc;
              else if (!nxtDoc.incompatible && !nxtDoc.clamped && nxtDoc.grindClicks != null && a.brew.grindStep > 0) a.brew.xbloomProfile.grindStep = a.brew.grindStep;
              if (Array.isArray(a.brew.xbloomProfile.pours) && a.brew.xbloomProfile.pours.length && +nxtDoc.waterG > 0) {
                var xbSumDoc = a.brew.xbloomProfile.pours.reduce(function (s, pr) { return s + Math.max(10, Math.round(+pr.volumeMl || 0)); }, 0) || 1;
                var xbAccDoc = 0;
                a.brew.xbloomProfile.pours.forEach(function (pr, pIdx) {
                  if (pIdx === a.brew.xbloomProfile.pours.length - 1) {
                    pr.volumeMl = Math.max(15, Math.round(nxtDoc.waterG - xbAccDoc));
                  } else {
                    pr.volumeMl = Math.max(15, Math.round((Math.max(10, Math.round(+pr.volumeMl || 30)) / xbSumDoc) * nxtDoc.waterG));
                    xbAccDoc += pr.volumeMl;
                  }
                });
              }
            }
            a.brew._savedDialedMethod = a.brew.method || '';
            a.brew.dialAdaptation = {
              adapted: true,
              locked: false,
              fromTry: rxDoctor.tryNum,
              nextTry: rxDoctor.nextTryNum,
              symptom: tSt.selectedSymptom || rxDoctor.symptom || 'great',
              nextUm: +nxtDoc.grindUm || +a.brew.grindUm || 580,
              nextClicks: forcedStepDoc != null ? forcedStepDoc : (nxtDoc.grindClicks != null ? nxtDoc.grindClicks : null),
              nextClickDisplay: forcedStepDoc != null ? ('Step ' + forcedStepDoc) : (nxtDoc.grindSetting || ''),
              nextTempC: +nxtDoc.tempC || +a.brew.tempC || 95,
              nextRatio: +nxtDoc.ratio || +a.brew.ratio || 16,
              headline: rxDoctor.headline || ''
            };
          }
          if (a.coffee && rxDoctor.nextRecipe) {
            a.coffee.pendingNextRecipe = Object.assign({}, rxDoctor.nextRecipe, {
              d50Um: rxDoctor.nextRecipe.grindUm,
              grindStep: forcedStepDoc != null ? forcedStepDoc : rxDoctor.nextRecipe.grindClicks,
              symptom: tSt.selectedSymptom || rxDoctor.symptom || 'great',
              headline: rxDoctor.headline || '',
              locked: !!lockGoldDoc
            });
          }
          a.dialNote = {
            symptom: tSt.selectedSymptom || rxDoctor.symptom || 'great',
            change: [rxDoctor.headline || 'Doctor Fix Applied'],
            fromId: st.id || ''
          };
          S.saveDraftSafe();
          S.haptic('snap');
          paintFixAndCtaOnly();
          var nextBtnDocRes = computeDoctorBtnPrescription(tSt);
          var nextBtnDoc = nextBtnDocRes.rx;
          doctorFixBtn.textContent = lockGoldDoc
            ? 'Gold Standard Locked! \u2192'
            : (tSt.selectedSymptom === 'great' ? 'Apply Gold Standard Recipe \u2192' : ('Apply Doctor Fix: ' + nextBtnDoc.headline + ' \u2192'));
          S.toastSafe(lockGoldDoc
            ? ('Locked Gold Standard recipe for ' + resolveStep5CoffeeLabel().name + '.')
            : ('Applied Doctor fix: ' + (rxDoctor.headline || 'Next-cup recipe updated') + '.'));
        }
      });

      function renderGaugeAndScaMap(eyVal, tdsVal) {
        var eyN = clamp(+eyVal || 20.4, 14.5, 25.5);
        var tdsN = clamp(+tdsVal || 1.38, 1.0, 1.65);
        var deg = clamp((eyN - 20.2) * 16, -68, 68);
        if (sweetGaugeSvg) {
          var ndl = sweetGaugeSvg.querySelector('#gauge-needle');
          if (ndl) ndl.setAttribute('transform', 'rotate(' + deg.toFixed(1) + ' 150 82)');
        }
        var zoneTxt = eyN < 18.2 ? 'Under-Extracted' : (eyN > 22.0 ? 'Over-Extracted' : 'Sweet Spot!');
        gaugeVerdictLbl.textContent = eyN.toFixed(1) + '% EY \u00B7 ' + tdsN.toFixed(2) + '% TDS \u00B7 ' + zoneTxt;

        if (scaControlSvg) {
          var xOf = function (ey) { return 28 + ((clamp(ey, 15, 25) - 15) / 10) * 264; };
          var yOf = function (tds) { return 114 - ((clamp(tds, 1.05, 1.65) - 1.05) / 0.60) * 98; };
          var trailPts = [];
          var activeName = String((a.coffee && a.coffee.name) || '').trim().toLowerCase();
          var allHist = S.getHistoryObjs() || [];
          var matchedHist = allHist.filter(function (row) {
            return row && (!activeName || String(row.coffee || row.name || '').trim().toLowerCase() === activeName);
          }).slice(-2);
          matchedHist.forEach(function (row) {
            var hTds = +row.tds_pct || +row.measured_tds || (row.symptom === 'sour' ? 1.24 : (row.symptom === 'bitter' ? 1.48 : 1.33));
            var hEy = +row.ey_pct || +row.measured_ey || (row.symptom === 'sour' ? 17.6 : (row.symptom === 'bitter' ? 22.4 : 19.6));
            trailPts.push({ ey: clamp(hEy, 15.2, 24.8), tds: clamp(hTds, 1.08, 1.60) });
          });
          trailPts.push({ ey: eyN, tds: tdsN });
          var polyStr = trailPts.map(function (pt) { return xOf(pt.ey).toFixed(1) + ',' + yOf(pt.tds).toFixed(1); }).join(' ');
          var dotsHtml = trailPts.map(function (pt, idx) {
            var isLast = idx === trailPts.length - 1;
            var fillC = isLast ? '#F2D28B' : (idx === 0 ? '#DFC9A6' : '#E8B968');
            var strkC = isLast ? '#C84B31' : '#5A4230';
            return '<circle cx="' + xOf(pt.ey).toFixed(1) + '" cy="' + yOf(pt.tds).toFixed(1) + '" r="' + (isLast ? '7.5' : '5') + '" fill="' + fillC + '" stroke="' + strkC + '" stroke-width="' + (isLast ? '2.4' : '1.5') + '"/>';
          }).join('');
          scaTrailLbl.textContent = trailPts.length > 1 ? ('Trail (' + trailPts.length + ' brews)') : 'Live Cup Point';
          scaControlSvg.innerHTML = '<rect width="310" height="128" rx="12" fill="#F8F2E4" stroke="rgba(78,50,26,0.3)" stroke-width="1.5"/>'
            + '<rect x="' + xOf(18).toFixed(1) + '" y="' + yOf(1.45).toFixed(1) + '" width="' + (xOf(22) - xOf(18)).toFixed(1) + '" height="' + (yOf(1.25) - yOf(1.45)).toFixed(1) + '" rx="6" fill="rgba(31,110,80,0.18)" stroke="#1F6E50" stroke-width="1.8" stroke-dasharray="4 2"/>'
            + '<text x="' + xOf(20).toFixed(1) + '" y="' + (yOf(1.45) - 5).toFixed(1) + '" text-anchor="middle" fill="#1F6E50" font-size="9.5" font-weight="700">SCA IDEAL ZONE</text>'
            + (trailPts.length > 1 ? '<polyline points="' + polyStr + '" fill="none" stroke="#C84B31" stroke-width="2.2" stroke-dasharray="3 2"/>' : '')
            + dotsHtml
            + '<text x="32" y="122" fill="#6E523B" font-size="9.5" font-weight="700">16% Sour</text>'
            + '<text x="162" y="122" text-anchor="middle" fill="#1F6E50" font-size="9.5" font-weight="700">Extraction %EY</text>'
            + '<text x="296" y="122" text-anchor="end" fill="#6E523B" font-size="9.5" font-weight="700">24% Bitter</text>'
            + '<text x="10" y="24" fill="#6E523B" font-size="9" font-weight="700">1.55%</text>'
            + '<text x="10" y="108" fill="#6E523B" font-size="9" font-weight="700">1.10%</text>';
        }
        var rxDocNow = computeDoctorBtnPrescription(tSt).rx;
        doctorFixBtn.textContent = (tSt.selectedSymptom === 'great' ? 'Apply Gold Standard Recipe \u2192' : ('Apply Doctor Fix: ' + rxDocNow.headline + ' \u2192'));
      }

      if (scaControlSvg && S5.bindPointerScrub) {
        S5.bindPointerScrub(scaControlSvg, function (nx, ny) {
          var eyScrub = +(15.0 + clamp(nx, 0.05, 0.95) * 10.0).toFixed(1);
          var tdsScrub = +(1.65 - clamp(ny, 0.08, 0.90) * 0.60).toFixed(2);
          tSt.tdsPct = tdsScrub;
          tSt.padX = clamp((eyScrub - 20.2) / 3.0, -1, 1);
          tSt.padY = clamp((1.38 - tdsScrub) / 0.18, -1, 1);
          tSt.selectedSymptom = eyScrub < 18.2 ? 'sour' : (eyScrub > 22.0 ? 'bitter' : (tdsScrub < 1.22 ? 'weak' : 'great'));
          tSt.hasUserRated = true;
          renderGaugeAndScaMap(eyScrub, tdsScrub);
        }, function () {
          paintShortcutHighlights();
          paintFixAndCtaOnly();
          if (S5.sayStudio) S5.sayStudio('SCA target plotted at ' + tSt.tdsPct.toFixed(2) + '% TDS.', { speak: false });
        });
      }

      var verdictButtonsMap = [];
      var verdictRow5 = S.h('div', { class: 'bt-m2-verdict-5grid', role: 'group', 'aria-label': 'Cup Balance Verdict Stamps' },
        VERDICT_STAMPS.map(function (vs) {
          var isSelV = tSt.selectedSymptom === vs.sym || (!tSt.selectedSymptom && vs.key === 'sweet');
          var vb = S.h('button', {
            type: 'button',
            class: 'ink-stamp',
            'data-verdict': vs.key,
            'aria-selected': String(isSelV),
            style: 'padding:6px 2px;font-size:11.5px',
            text: vs.label,
            onclick: function () {
              tSt.selectedSymptom = vs.sym;
              tSt.selectedShortcutKey = vs.sym;
              tSt.padX = vs.x;
              tSt.padY = vs.y;
              if (!tSt._manualStarSet || !tSt.hasUserRated) tSt.stars = vs.sym === 'great' ? 4.5 : (vs.sym === 'weak' ? 3.5 : 3.0);
              tSt.hasUserRated = true;
              verdictButtonsMap.forEach(function (obj) {
                obj.btn.setAttribute('aria-selected', String(obj.key === vs.key));
              });
              S.haptic(vs.sym === 'great' ? 'celebrate' : 'snap');
              renderGaugeAndScaMap(vs.ey, +tSt.tdsPct > 0 ? +tSt.tdsPct : vs.tds);
              syncRatingVisuals();
              syncStep5ReactionStrip();
              paintShortcutHighlights();
              paintFixAndCtaOnly();
              var fixClipMap = { sour: 'fix_sour', bitter: 'fix_bitter', uneven: 'fix_uneven', weak: 'fix_weak', strong: 'fix_strong', dry: 'fix_dry', muddy: 'fix_muddy', great: 'fix_great' };
              if (S5.sayStudio) S5.sayStudio(vs.label + ' balance selected. ' + doctorFixBtn.textContent, { speak: true, clipId: fixClipMap[vs.sym] || 'taste_balanced' });
            }
          });
          verdictButtonsMap.push({ key: vs.key, btn: vb });
          return vb;
        })
      );
      renderGaugeAndScaMap(curScaPt.ey, curScaPt.tds);

      /* Tab 2: 18-Wedge Botanical Sunburst Flavor Wheel (#sunburst-wheel-svg) */
      var wheelSvgEl = S5.svgEl ? S5.svgEl('svg', { id: 'sunburst-wheel-svg', viewBox: '0 0 290 268', width: '290', height: '268', style: 'display:block;width:100%;height:auto;cursor:pointer', role: 'img', 'aria-label': '18-Wedge Botanical Sunburst Flavor Wheel' }) : null;
      var wheelPillsEl = S.h('div', { id: 'wheel-selected-pills', style: 'display:flex;flex-wrap:wrap;gap:5px' });
      function renderSunburstWheelLive() {
        if (!wheelSvgEl) return;
        var cx = 145, cy = 134, rIn = 26, rMid = 64, rOut = 114;
        var n = WHEEL_WEDGES.length;
        function buildWedgeD(i, rOuter) {
          var a0 = (i * (360 / n) - 90) * Math.PI / 180;
          var a1 = ((i + 1) * (360 / n) - 90) * Math.PI / 180;
          var x0 = cx + rMid * Math.cos(a0), y0 = cy + rMid * Math.sin(a0);
          var x1 = cx + rOuter * Math.cos(a0), y1 = cy + rOuter * Math.sin(a0);
          var x2 = cx + rOuter * Math.cos(a1), y2 = cy + rOuter * Math.sin(a1);
          var x3 = cx + rMid * Math.cos(a1), y3 = cy + rMid * Math.sin(a1);
          return 'M ' + x0.toFixed(1) + ' ' + y0.toFixed(1) + ' L ' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' A ' + rOuter + ' ' + rOuter + ' 0 0 1 ' + x2.toFixed(1) + ' ' + y2.toFixed(1) + ' L ' + x3.toFixed(1) + ' ' + y3.toFixed(1) + ' A ' + rMid + ' ' + rMid + ' 0 0 0 ' + x0.toFixed(1) + ' ' + y0.toFixed(1) + ' Z';
        }
        var existingWedges = wheelSvgEl.querySelectorAll('g[data-wheel-note]');
        if (existingWedges.length !== n) {
          var html = '';
          WHEEL_WEDGES.forEach(function (w, i) {
            var a0 = (i * (360 / n) - 90) * Math.PI / 180;
            var a1 = ((i + 1) * (360 / n) - 90) * Math.PI / 180;
            var am = (a0 + a1) / 2;
            var sel = tSt.userNotes.indexOf(w.label) >= 0;
            var rOuter = sel ? rOut + 6 : rOut;
            var lx = cx + (rMid + 26) * Math.cos(am), ly = cy + (rMid + 26) * Math.sin(am);
            var deg = (am * 180 / Math.PI);
            if (deg > 90 || deg < -90) deg += 180;
            html += '<g data-wheel-note="' + w.label + '" style="cursor:pointer">'
              + '<path data-note="' + w.label + '" d="' + buildWedgeD(i, rOuter) + '" fill="' + w.col + '" stroke="' + (sel ? '#2B1B10' : '#FAF4E6') + '" stroke-width="' + (sel ? '2.2' : '1.2') + '"/>'
              + '<text x="' + lx.toFixed(1) + '" y="' + ly.toFixed(1) + '" text-anchor="middle" dominant-baseline="middle" transform="rotate(' + deg.toFixed(1) + ' ' + lx.toFixed(1) + ' ' + ly.toFixed(1) + ')" fill="#FFFDF8" font-size="8.6" font-weight="700">' + w.label + '</text>'
              + '</g>';
          });
          var fams = [
            ['Fruit', '#D96548', 0, 3], ['Floral', '#4C8E69', 3, 6], ['Citrus', '#D4A638', 6, 9],
            ['Sweet', '#B8722C', 9, 12], ['Spice/Cocoa', '#7A4930', 12, 16], ['Berry', '#AD4463', 16, 18]
          ];
          fams.forEach(function (f) {
            var a0 = (f[2] * (360 / n) - 90) * Math.PI / 180;
            var a1 = (f[3] * (360 / n) - 90) * Math.PI / 180;
            var x0 = cx + rIn * Math.cos(a0), y0 = cy + rIn * Math.sin(a0);
            var x1 = cx + rMid * Math.cos(a0), y1 = cy + rMid * Math.sin(a0);
            var x2 = cx + rMid * Math.cos(a1), y2 = cy + rMid * Math.sin(a1);
            var x3 = cx + rIn * Math.cos(a1), y3 = cy + rIn * Math.sin(a1);
            html += '<path d="M ' + x0.toFixed(1) + ' ' + y0.toFixed(1) + ' L ' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' A ' + rMid + ' ' + rMid + ' 0 0 1 ' + x2.toFixed(1) + ' ' + y2.toFixed(1) + ' L ' + x3.toFixed(1) + ' ' + y3.toFixed(1) + ' A ' + rIn + ' ' + rIn + ' 0 0 0 ' + x0.toFixed(1) + ' ' + y0.toFixed(1) + ' Z" fill="' + f[1] + '" stroke="#FAF4E6" stroke-width="1.4"/>';
          });
          html += '<circle cx="' + cx + '" cy="' + cy + '" r="' + rIn + '" fill="#FAF4E6" stroke="#4A2F10" stroke-width="2"/>'
            + '<text id="wheel-center-count" x="' + cx + '" y="' + (cy + 4) + '" text-anchor="middle" fill="#2B1B10" font-size="10.5" font-weight="700">' + tSt.userNotes.length + ' Notes</text>';
          wheelSvgEl.innerHTML = html;
        } else {
          WHEEL_WEDGES.forEach(function (w, i) {
            var gNode = existingWedges[i];
            var pNode = gNode ? gNode.querySelector('path') : null;
            if (!pNode) return;
            var sel = tSt.userNotes.indexOf(w.label) >= 0;
            var rOuter = sel ? rOut + 6 : rOut;
            pNode.setAttribute('d', buildWedgeD(i, rOuter));
            pNode.setAttribute('stroke', sel ? '#2B1B10' : '#FAF4E6');
            pNode.setAttribute('stroke-width', sel ? '2.2' : '1.2');
          });
          var cntEl = wheelSvgEl.querySelector('#wheel-center-count');
          if (cntEl) cntEl.textContent = tSt.userNotes.length + ' Notes';
        }

        wheelPillsEl.textContent = '';
        if (tSt.userNotes.length) {
          tSt.userNotes.forEach(function (lbl) {
            wheelPillsEl.appendChild(S.h('button', {
              type: 'button',
              class: 'flavor-sticker',
              'aria-pressed': 'true',
              text: lbl + ' x',
              onclick: function () { toggleWheelNoteLive(lbl); }
            }));
          });
        }
      }
      function toggleWheelNoteLive(lbl) {
        var ix = tSt.userNotes.indexOf(lbl);
        if (ix >= 0) tSt.userNotes.splice(ix, 1);
        else tSt.userNotes.push(lbl);
        S.haptic('tick');
        syncUserNotesToDraft(tSt);
        renderSunburstWheelLive();
        if (flavorPickerCardEl && typeof flavorPickerCardEl._syncPickerFn === 'function') flavorPickerCardEl._syncPickerFn();
        if (S5.sayStudio) S5.sayStudio((ix >= 0 ? 'Removed ' : 'Pinned ') + lbl + ' aroma note.', { speak: false });
      }
      if (wheelSvgEl) {
        wheelSvgEl.addEventListener('click', function (ev) {
          var g = ev.target && ev.target.closest ? ev.target.closest('[data-wheel-note]') : null;
          if (!g) return;
          toggleWheelNoteLive(g.getAttribute('data-wheel-note'));
        });
      }
      renderSunburstWheelLive();

      /* Tab 3: 8-Axis SCA CVA Spider Web (#cva-spider-svg) synced to 1-9 Hedonic Scores */
      var cvaSpiderBadge = S.h('span', { class: 'brass-pill', style: 'border-radius:999px;padding:3px 10px;font-size:12px', id: 'cva-score-badge', text: 'SCA 84.0 pts' });
      var cvaSpiderSvgEl = S5.svgEl ? S5.svgEl('svg', { id: 'cva-spider-svg', viewBox: '0 0 300 242', width: '300', height: '242', style: 'display:block;width:100%;height:auto;cursor:pointer;touch-action:none;background:rgba(255,252,244,0.62);border-radius:14px;border:1.5px solid rgba(78,50,26,0.24);margin-bottom:8px', role: 'img', 'aria-label': '8-Axis SCA CVA Sensory Web' }) : null;

      function getCvaAxisV9(attrKey) {
        var mapNow = tSt.cvaPhase === 2 ? (tSt.cvaCool || {}) : (tSt.cvaHot || {});
        if (mapNow[attrKey] != null) return clamp(+mapNow[attrKey], 1, 9);
        if (tSt.cvaHedonic && tSt.cvaHedonic[attrKey] != null) return clamp(+tSt.cvaHedonic[attrKey], 1, 9);
        return 7;
      }
      function setCvaAxisV9(attrKey, v9) {
        var clean9 = clamp(Math.round(v9), 1, 9);
        activePassMap[attrKey] = clean9;
        if (tSt.cvaPhase === 1) {
          tSt.cvaHot[attrKey] = clean9;
          tSt.firstSnapshot[attrKey] = clean9;
        } else {
          tSt.cvaCool[attrKey] = clean9;
          tSt.cvaRetasted = true;
        }
        if (cvaRowSyncFns[attrKey]) cvaRowSyncFns[attrKey](clean9);
      }
      function renderCvaSpiderLive() {
        if (!cvaSpiderSvgEl) return;
        var cx = 150, cy = 126, R = 86;
        var rings = '', spokes = '', pts = [], dots = '';
        [0.35, 0.68, 1.0].forEach(function (k) {
          var rp = [];
          for (var i = 0; i < 8; i++) {
            var a = (i * 45 - 90) * Math.PI / 180;
            rp.push((cx + R * k * Math.cos(a)).toFixed(1) + ',' + (cy + R * k * Math.sin(a)).toFixed(1));
          }
          rings += '<polygon points="' + rp.join(' ') + '" fill="none" stroke="rgba(90,62,38,0.22)" stroke-width="1.2"/>';
        });
        CVA_SECTIONS_145.forEach(function (attr, i) {
          var a = (i * 45 - 90) * Math.PI / 180;
          var x2 = cx + R * Math.cos(a), y2 = cy + R * Math.sin(a);
          var lx = cx + (R + 22) * Math.cos(a), ly = cy + (R + 16) * Math.sin(a);
          var shortLbl = attr.key.charAt(0).toUpperCase() + attr.key.slice(1);
          spokes += '<line x1="' + cx + '" y1="' + cy + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" stroke="rgba(90,62,38,0.25)" stroke-width="1.2"/>'
            + '<text x="' + lx.toFixed(1) + '" y="' + (ly + 3).toFixed(1) + '" text-anchor="middle" fill="#2B1B10" font-size="10" font-weight="700">' + shortLbl + '</text>';
          var v9 = getCvaAxisV9(attr.key);
          var val610 = 6.0 + ((v9 - 1) / 8) * 4.0;
          var norm = (val610 - 6.0) / 4.0;
          var px = cx + R * norm * Math.cos(a), py = cy + R * norm * Math.sin(a);
          pts.push(px.toFixed(1) + ',' + py.toFixed(1));
          dots += '<circle cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="5" fill="#F2D28B" stroke="#C84B31" stroke-width="2"/>';
        });
        cvaSpiderSvgEl.innerHTML = rings + spokes
          + '<polygon points="' + pts.join(' ') + '" fill="rgba(31,110,80,0.24)" stroke="#1F6E50" stroke-width="2.4"/>'
          + dots;
        var hasScoredCva = Object.keys(tSt.cvaHot || {}).length > 0 || Object.keys(tSt.cvaCool || {}).length > 0;
        var scLive = hasScoredCva ? computeScaCvaScore(tSt) : 84.0;
        cvaSpiderBadge.textContent = 'SCA ' + Number(scLive).toFixed(1) + ' pts';
      }
      if (cvaSpiderSvgEl && S5.bindPointerScrub) {
        S5.bindPointerScrub(cvaSpiderSvgEl, function (nx, ny) {
          var dx = nx * 300 - 150;
          var dy = ny * 242 - 126;
          var deg = (Math.atan2(dy, dx) * 180 / Math.PI + 90 + 360) % 360;
          var idx = Math.round(deg / 45) % 8;
          var dist = clamp(Math.hypot(dx, dy) / 86, 0.0, 1.0);
          var v9 = clamp(Math.round(1 + dist * 8), 1, 9);
          var targetAttr = CVA_SECTIONS_145[idx];
          if (targetAttr) {
            setCvaAxisV9(targetAttr.key, v9);
            renderCvaSpiderLive();
          }
        }, function () {
          S.haptic('tick');
          refreshCvaScoreBadge();
        });
      }
      renderCvaSpiderLive();

      var tasteTabBtns = [];
      var paneScaEl = S.h('div', { id: 'ttab-pane-sca', hidden: tSt.m2TasteTab !== 'sca' },
        starBarEl,
        S.h('div', { class: 'font-roaster', style: 'font-size:15px;font-weight:700;color:#2B1B10;margin:4px 0 5px', text: '2. How Did It Taste?' }),
        verdictRow5,
        S.h('div', { style: 'margin:10px 0 12px' }, doctorFixBtn),
        S.h('div', { class: 'sage-plaque bt-m2-sage-gauge' },
          S.h('div', { style: 'display:flex;justify-content:space-between;font-size:11.5px;font-weight:700;color:#243025;flex-wrap:wrap;gap:6px', class: 'mono' },
            S.h('span', { text: 'Extraction Balance' }),
            gaugeVerdictLbl
          ),
          sweetGaugeSvg
        ),
        S.h('div', { style: 'display:flex;justify-content:space-between;font-size:11.5px;font-weight:700;margin-bottom:4px;flex-wrap:wrap;gap:6px', class: 'mono' },
          S.h('span', { text: 'SCA Control Map (Tap or scrub to plot R2 TDS)' }),
          scaTrailLbl
        ),
        scaControlSvg
      );
      var paneWheelEl = S.h('div', { id: 'ttab-pane-wheel', hidden: tSt.m2TasteTab !== 'wheel' },
        S.h('div', { class: 'sage-plaque bt-m2-wheel-frame' },
          S.h('div', { class: 'font-roaster', style: 'text-align:center;font-size:18px;font-weight:700;color:#26190F;margin-bottom:6px', text: 'Botanical Flavor Wheel' }),
          S.h('div', { style: 'background:#F6F0E3;border-radius:14px;padding:6px;border:1.5px solid rgba(62,44,24,0.22)' }, wheelSvgEl)
        ),
        S.h('div', { style: 'font-size:12px;font-weight:700;color:var(--ink-secondary);margin-bottom:5px', text: 'Pinned Cup Aromas (Tap wedges above):' }),
        wheelPillsEl
      );
      var paneCvaEl = S.h('div', { id: 'ttab-pane-cva', hidden: tSt.m2TasteTab !== 'cva' },
        S.h('div', { style: 'display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;gap:8px;flex-wrap:wrap' },
          S.h('strong', { class: 'font-roaster', style: 'font-size:17px', text: '8-Axis SCA CVA Sensory Web' }),
          cvaSpiderBadge
        ),
        S.h('div', { style: 'font-size:12px;color:var(--ink-secondary);margin-bottom:5px', text: 'Tap or drag along any spoke on the linen web to sculpt cup balance:' }),
        cvaSpiderSvgEl,
        S.h('div', { class: 'bt-m2-cva-boost-4' },
          [
            ['flavor', '+Flavor'],
            ['acidity', '+Acidity'],
            ['sweetness', '+Sweet'],
            ['mouthfeel', '+Body']
          ].map(function (bf) {
            return S.h('button', {
              type: 'button',
              class: 'ink-stamp',
              style: 'padding:6px 4px;font-size:11.5px;min-height:36px',
              text: bf[1],
              onclick: function () {
                var cur9 = getCvaAxisV9(bf[0]);
                setCvaAxisV9(bf[0], cur9 >= 9 ? 6 : cur9 + 1);
                S.haptic('tick');
                refreshCvaScoreBadge();
              }
            });
          })
        ),
        cvaSheetWell
      );

      function switchM2TasteTab(tabKey) {
        tSt.m2TasteTab = tabKey;
        paneScaEl.hidden = tabKey !== 'sca';
        paneWheelEl.hidden = tabKey !== 'wheel';
        paneCvaEl.hidden = tabKey !== 'cva';
        tasteTabBtns.forEach(function (tb) {
          tb.btn.setAttribute('aria-selected', String(tb.key === tabKey));
        });
        if (tabKey === 'wheel') renderSunburstWheelLive();
        if (tabKey === 'cva') renderCvaSpiderLive();
        S.haptic('tick');
      }

      var hangTagWrap = S.h('section', { class: 'bt-m2-taste-shell', id: 'bt-step5-hangtag' },
        S.h('div', { class: 'bt-m2-diecut-tabs', role: 'tablist', 'aria-label': 'Taste & Sensory Tools' },
          [
            ['sca',   'Doctor & SCA'],
            ['wheel', 'Flavor Wheel'],
            ['cva',   'CVA Spider']
          ].map(function (td) {
            var tb = S.h('button', {
              type: 'button',
              class: 'diecut-tab',
              'data-ttab': td[0],
              role: 'tab',
              'aria-selected': String(tSt.m2TasteTab === td[0]),
              text: td[1],
              onclick: function () { switchM2TasteTab(td[0]); }
            });
            tasteTabBtns.push({ key: td[0], btn: tb });
            return tb;
          })
        ),
        S.h('div', { class: 'kraft-tag', style: 'border-top-left-radius:10px;border-top-right-radius:10px;padding:10px 11px' },
          S.h('div', { class: 'kraft-stitched', style: 'padding:9px 10px' },
            paneScaEl,
            paneWheelEl,
            paneCvaEl
          )
        )
      );

      /* Mount Hang-Tag + (if docked, context/clue/howto/gsCard below) + Rate Card + Flavors/Notes + Actual Brew Log + Save CTA */
      root.appendChild(hangTagWrap);
      if (hasDock) {
        root.appendChild(contextStripEl);
        if (flowClueEl) root.appendChild(flowClueEl);
        if (howtoEl) root.appendChild(howtoEl);
        if (!tSt.coolingCardCollapsed) root.appendChild(gsCard);
      }
      root.appendChild(rateCard);
      root.appendChild(flavorPickerCardEl);
      root.appendChild(S.h('section', { class: 'bt-tc-card kraft-tag', style: 'padding:12px 13px;gap:9px' },
        S.h('textarea', {
          class: 'bt-tc-textarea',
          id: 'bt-step5-notes-textarea',
          rows: '2',
          placeholder: 'Optional cup notes (aroma, cooling changes, pairing)...',
          'aria-label': 'Tasting notes',
          value: tSt.notes,
          oninput: function (e) { tSt.notes = e.target.value; }
        }),
        S.h('div', { class: 'bt-tc-row-between', style: 'padding-top:2px' },
          S.h('span', { class: 'bt-tc-kicker', text: 'Off-Day Taste Shield' }),
          outlierBadgeHost
        ),
        S.h('button', {
          type: 'button',
          id: 'bt-step5-shield-btn',
          class: 'bt-tc-shield-btn',
          'aria-pressed': String(!!tSt.excludeLearning),
          onclick: function () {
            tSt.excludeLearning = !tSt.excludeLearning;
            S.haptic('snap');
            paintAll();
          }
        },
          S.h('span', { style: 'display:inline-flex;align-items:center;gap:8px' },
            S.iconEl('vault-shield', { size: 17 }),
            S.h('span', { text: 'Off Palate Today (Keep recipe unchanged)' })
          ),
          S.h('b', { class: 'mono', text: tSt.excludeLearning ? 'SHIELD ON' : 'Normal' })
        )
      ));
      root.appendChild(buildActualBrewLogFold());
      root.appendChild(fixBannerMount);

      if (tSt.coolingCardCollapsed) {
        root.appendChild(gsCard);
      }

      paintFixAndCtaOnly();

      if (opts.focusFix || a.focusFix) {
        a.focusFix = false;
        setTimeout(function () {
          var fixEl = document.getElementById('bt-nextbrew-fix');
          if (fixEl && typeof fixEl.scrollIntoView === 'function') {
            try { fixEl.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (_) {}
          }
        }, 40);
      }
    }

    var repaintHookFn = function () {
      if (root.isConnected) {
        paintAll();
        return true;
      }
      cleanupStep5Resources();
      return false;
    };
    _activeRepaintHook = repaintHookFn;

    paintAll();

    if (containerEl && containerEl.nodeType === 1) {
      containerEl.textContent = '';
      containerEl.appendChild(root);
    }
    return root;
  }

  /* ==========================================================================
     STEP 6 RENDERER: Dedicated Adjust Screen (4-Node Diagnostic Flowchart +
     Before/After Diff + Apply Fix / Gold Lock + Bounded Manual Override)
     ========================================================================== */
  function renderStep6(containerEl, opts) {
    opts = opts || {};
    var a = S.getApp();
    var lens = S.experienceLensSafe();
    var diff = getDifficultySafe();
    var root = S.h('div', { class: 'bt-tc-stage bt-step6-stage', id: 'bt-step6-adjust-root' });

    function resolveCoffeeTitle() {
      var nm = String((a.coffee && a.coffee.name) || '').trim();
      var ro = String((a.coffee && a.coffee.roaster) || '').trim();
      if (/^(undefined|null|--|—|unknown)$/i.test(nm)) nm = '';
      if (/^(undefined|null|--|—|unknown)$/i.test(ro)) ro = '';
      return nm || ro || 'Current Brew';
    }

    function rescaleCustomPourArray(poursArr, targetHotG, targetTempC) {
      if (!Array.isArray(poursArr) || !poursArr.length) return;
      var safeHot = Math.max(poursArr.length, Math.round(+targetHotG || 250));
      var minPerPour = safeHot >= poursArr.length * 10 ? 10 : 1;
      var oldSum = poursArr.reduce(function (s, p) {
        return s + Math.max(1, Math.round(+(p && p.volumeMl) || 0));
      }, 0) || 1;
      var acc = 0;
      for (var pi = 0; pi < poursArr.length; pi++) {
        var pr = poursArr[pi];
        if (!pr || typeof pr !== 'object') continue;
        if (pi === poursArr.length - 1) {
          pr.volumeMl = Math.max(minPerPour, safeHot - acc);
        } else {
          var rawScaled = Math.max(minPerPour, Math.round((Math.max(1, Math.round(+pr.volumeMl || 30)) / oldSum) * safeHot));
          var maxAllowed = Math.max(minPerPour, safeHot - acc - (poursArr.length - 1 - pi) * minPerPour);
          pr.volumeMl = Math.min(rawScaled, maxAllowed);
          acc += pr.volumeMl;
        }
      }
      var safeC = (+targetTempC > 0 && isFinite(+targetTempC))
        ? Math.max(4, Math.min(100, Math.round(+targetTempC * 2) / 2))
        : null;
      if (safeC != null) {
        var oldT0 = (poursArr[0] && +poursArr[0].temp > 0 && isFinite(+poursArr[0].temp)) ? +poursArr[0].temp : safeC;
        var tDelta = safeC - oldT0;
        for (var ti = 0; ti < poursArr.length; ti++) {
          var tp = poursArr[ti];
          if (!tp || typeof tp !== 'object') continue;
          if (ti === 0) {
            tp.temp = safeC;
          } else if (+tp.temp > 0 && isFinite(+tp.temp)) {
            tp.temp = Math.max(4, Math.min(100, Math.round((+tp.temp + tDelta) * 2) / 2));
          } else {
            tp.temp = safeC;
          }
        }
      }
    }

    function applyNextRecipeToBrew(nextRx, tryNumDone, nextTryNum) {
      if (!nextRx || !a.brew) return;
      a.recipeLocked = false;
      var mKeyNext = String(nextRx.methodKey || a.brew.method || 'v60').toLowerCase();
      if (nextRx.methodKey) a.brew.method = nextRx.methodKey;
      a.brew.dose = nextRx.doseG;
      a.brew.water = nextRx.waterG;
      a.brew.ratio = nextRx.ratio;
      a.brew.grindUm = nextRx.grindUm;
      a.brew.grind_um = nextRx.grindUm;
      if (nextRx.grindSetting) a.brew.grind_setting = nextRx.grindSetting;
      if (nextRx.grindClicks != null) a.brew.grindClicks = nextRx.grindClicks;
      var nextTempC = (+nextRx.tempC > 0 && isFinite(+nextRx.tempC))
        ? Math.round(+nextRx.tempC * 2) / 2
        : Math.round((((+nextRx.tempF || 200) - 32) * 5 / 9) * 2) / 2;
      var nextTempF = (+nextRx.tempF > 0 && isFinite(+nextRx.tempF))
        ? Math.round(+nextRx.tempF)
        : Math.round(nextTempC * 9 / 5 + 32);
      a.brew.tempC = nextTempC;
      a.brew.tempF = nextTempF;
      a.brew.agitation = nextRx.agitation || a.brew.agitation;
      a.attempt = tryNumDone;

      var isIcedNext = /iced|flash/i.test(String(a.brew.style || ''));
      var targetHotG = Math.max(10, Math.round(+nextRx.waterG || +a.brew.water || 250));
      if (isIcedNext) {
        var coreRef = (typeof window !== 'undefined' && window.BTCoreV6) ? window.BTCoreV6 : null;
        var synHot = null;
        if (coreRef && typeof coreRef.synthesizeRecipe === 'function') {
          try {
            synHot = coreRef.synthesizeRecipe({
              bean: a.coffee,
              coffee: a.coffee,
              method: mKeyNext,
              methodKey: mKeyNext,
              style: a.brew.style,
              doseG: +nextRx.doseG || 15,
              waterG: targetHotG,
              ratio: +nextRx.ratio || 16,
              tempC: nextTempC,
              d50Um: +nextRx.grindUm || 550,
              preserveRecipeParams: true,
              skipHistoryAdapt: true
            });
          } catch (_) {}
        }
        targetHotG = (synHot && +synHot.hotWaterG > 0)
          ? Math.round(+synHot.hotWaterG)
          : Math.max(10, Math.round(targetHotG * 0.65));
      }

      if (Array.isArray(a.brew.customPours) && a.brew.customPours.length) {
        rescaleCustomPourArray(a.brew.customPours, targetHotG, nextTempC);
        a.brew._customPoursBagKey = String((a.coffee && (a.coffee.id || a.coffee.name)) || '');
        a.brew._customPoursMethod = mKeyNext;
      }

      if (a.brew.xbloomProfile && typeof a.brew.xbloomProfile === 'object') {
        var xbP = a.brew.xbloomProfile;
        xbP.doseG = +nextRx.doseG || +a.brew.dose || 15;
        xbP.ratio = +nextRx.ratio || +a.brew.ratio || 16;
        xbP.waterG = targetHotG;
        xbP.hotWaterG = targetHotG;
        xbP.pourWaterMl = targetHotG;
        xbP.sumVolumeMl = targetHotG;
        xbP.totalWaterG = Math.max(targetHotG, Math.round(+nextRx.waterG || targetHotG));
        var activeGkNow = String((a.prefs && a.prefs.gear && (a.prefs.gear.grinderKey || a.prefs.gear.grinder)) || a.brew.grinderKey || a.brew.grinder || '').toLowerCase();
        if (xbP.grinderOn !== false && !xbP.preGround && !xbP.useExternalGrinder && (activeGkNow === 'xbloom-studio' || activeGkNow === 'xbloom-original') && nextRx.grindClicks != null) {
          xbP.grindStep = nextRx.grindClicks;
        }
        if (Array.isArray(xbP.pours) && xbP.pours.length) {
          if (xbP.customPours) {
            rescaleCustomPourArray(xbP.pours, targetHotG, nextTempC);
          } else {
            xbP.pours = null;
          }
        }
      }

      a.brew.dialAdaptation = Object.assign({}, a.brew.dialAdaptation || {}, {
        adapted: true,
        locked: false,
        fromTry: tryNumDone,
        nextTry: nextTryNum,
        nextUm: nextRx.grindUm,
        nextTempC: nextTempC,
        nextRatio: nextRx.ratio,
        nextClickDisplay: nextRx.grindSetting || ''
      });
    }

    function paintStep6() {
      root.textContent = '';
      var lastSaved = (a && a.lastSavedTastingForAdjust && (Date.now() - (+a.lastSavedTastingForAdjust.at || 0)) < 3600000)
        ? a.lastSavedTastingForAdjust
        : null;
      var step6FallbackSt = _step5Session || { hasUserRated: true };
      var rx = (lastSaved && lastSaved.rx)
        ? lastSaved.rx
        : normalizeStep5Prescription(computeStatefulPrescription(step6FallbackSt), step6FallbackSt, a, { forceXbThreeStep: false }).rx;
      var sym = String((lastSaved && lastSaved.symptom) || rx.symptom || (_step5Session && _step5Session.selectedSymptom) || 'great').toLowerCase();
      if (sym === 'thin') sym = 'weak';
      if (sym === 'balanced') sym = 'great';
      var isSweet = (sym === 'great' || rx.inGoldZone);
      var cName = resolveCoffeeTitle();
      var useF = true;
      var freshInfo = bagCheck145(a.coffee || {});
      var waterFirstNote = applyWaterFirst145(a, sym);
      var storage = (typeof window !== 'undefined' && window.BTStorage) ? window.BTStorage : null;
      var savedRowForLock = (lastSaved && lastSaved.row) || (function () {
        var hist = S.getHistoryObjs();
        return hist.length ? hist[hist.length - 1] : null;
      })();

      /* Top Back Bar */
      root.appendChild(S.h('div', { class: 'bt-tc-top-strip', id: 'bt-step6-context-strip' },
        S.h('button', {
          type: 'button',
          class: 'bt-tc-back-pill',
          id: 'bt-step6-back-review-btn',
          style: 'min-height:44px;padding:6px 12px;font-size:0.78rem',
          onclick: function () {
            a.activeTab = 'brew';
            a.brewStep = 'review';
            S.navGo('review');
          }
        }, S.h('span', { text: '\u2190 Back to Review' })),
        S.h('div', { class: 'bt-tc-brew-summary', style: 'min-height:44px;padding:5px 10px;font-size:0.75rem' },
          S.h('span', { style: 'font-weight:700;color:var(--ink)', text: cName }),
          S.h('span', { class: 'bt-tc-badge ' + (isSweet ? 'is-good' : 'is-copper') + ' mono', text: 'Try #' + rx.tryNum + (isSweet ? ' \u00B7 Dialed' : (' \u2192 Try #' + rx.nextTryNum)) })
        )
      ));

      /* AAA Dark-Espresso Step 6 Hero Stage */
      var hasDock = !!(S.hasBottomDock && S.hasBottomDock());
      if (!hasDock) {
        var hero6 = S.h('section', { class: 'bt-hero-stage bt-step6-hero', id: 'bt-step6-hero-stage' });
        var ovAdjust = buildOverviewSafe('adjust', { compact: true, inlineMascot: true });
        if (ovAdjust) {
          hero6.appendChild(ovAdjust);
        } else {
          hero6.appendChild(S.h('div', { class: 'bt-hero-stage-row' },
            beanjaminAnimElSafe(isSweet ? 'celebrate' : 'detective', { size: 72, medallion: true, label: 'Beanjamin Dial-In Detective' }),
            S.h('div', { style: 'min-width:0;flex:1' },
              S.h('div', { class: 'bt-tc-kicker', text: 'Step 6 \u00B7 Diagnostic Dial-In' }),
              S.h('h2', { class: 'bt-tc-fix-headline', text: isSweet ? ('Golden Recipe Ready for ' + cName + '!') : (rx.headline || ('Adjust Try #' + rx.nextTryNum)) }),
              S.h('p', { class: 'bt-tc-sub', text: rx.reason || rx.counterfactualLine || '' })
            )
          ));
        }
        root.appendChild(hero6);
      }

      /* 4-Node Animated Flowchart (#bt-step6-flowchart) */
      var flowTrace = rx.flowchartTrace || {};
      var actS = (lastSaved && lastSaved.actualTimeS) || rx.actualTimeS || 0;
      var tgtS = (lastSaved && lastSaved.targetTimeS) || rx.targetTimeS || 0;
      var flowDetail = flowTrace.flowNote || (actS > 0 && tgtS > 0
        ? ('Actual ' + S.fmtMmSs(actS) + ' vs Target ' + S.fmtMmSs(tgtS) + (rx.flowDiagnosticClue ? (' \u00B7 ' + rx.flowDiagnosticClue) : ' \u2014 Steady drawdown'))
        : ('Time not logged \u2014 inferred flow directly from your cup taste & method physics.'));
      var tasteLabelMap = {
        great: 'Just Right (Sweet Bullseye)',
        sour: 'Sour / Under-Extracted',
        bitter: 'Bitter / Over-Extracted',
        uneven: 'Uneven / Channeling (Both Sour & Bitter)',
        weak: 'Too Weak / Watery',
        strong: 'Too Strong / Heavy',
        dry: 'Dry / Astringent Finish',
        muddy: 'Muddy / Choked Bed',
        astringent: 'Astringent / Late Dryness'
      };
      var tasteNodeCopy = (tasteLabelMap[sym] || ('Diagnosed: ' + sym)) + (waterFirstNote ? (' \u2022 ' + waterFirstNote) : '');

      var extGrindNote = rx.isExternalGrinder
        ? ('External Grinder Priority: adjusting ' + ((rx.grinderInfo && rx.grinderInfo.grinderLabel) || 'external grinder') + ' directly before machine water temp.')
        : '';

      var tasteHelpKey = (['sour', 'bitter', 'uneven', 'weak', 'strong', 'dry', 'muddy', 'great'].indexOf(sym) >= 0) ? ('fix_' + sym) : 'water';

      function makeFlowArrowSvg(dir, fromCol, toCol, gradId) {
        var ns = 'http://www.w3.org/2000/svg';
        var svg = document.createElementNS(ns, 'svg');
        svg.setAttribute('aria-hidden', 'true');
        svg.setAttribute('focusable', 'false');
        var defs = document.createElementNS(ns, 'defs');
        var grad = document.createElementNS(ns, 'linearGradient');
        grad.setAttribute('id', gradId);
        if (dir === 'h') {
          grad.setAttribute('x1', '0%'); grad.setAttribute('y1', '0%'); grad.setAttribute('x2', '100%'); grad.setAttribute('y2', '0%');
        } else if (dir === 'z') {
          grad.setAttribute('x1', '75%'); grad.setAttribute('y1', '0%'); grad.setAttribute('x2', '25%'); grad.setAttribute('y2', '100%');
        } else {
          grad.setAttribute('x1', '0%'); grad.setAttribute('y1', '0%'); grad.setAttribute('x2', '0%'); grad.setAttribute('y2', '100%');
        }
        var s1 = document.createElementNS(ns, 'stop'); s1.setAttribute('offset', '0%'); s1.setAttribute('stop-color', fromCol);
        var s2 = document.createElementNS(ns, 'stop'); s2.setAttribute('offset', '100%'); s2.setAttribute('stop-color', toCol);
        grad.appendChild(s1); grad.appendChild(s2); defs.appendChild(grad); svg.appendChild(defs);

        var linePath = document.createElementNS(ns, 'path');
        linePath.setAttribute('fill', 'none');
        linePath.setAttribute('stroke', 'url(#' + gradId + ')');
        linePath.setAttribute('stroke-width', '2.6');
        linePath.setAttribute('stroke-linecap', 'round');

        var headPath = document.createElementNS(ns, 'path');
        headPath.setAttribute('fill', 'none');
        headPath.setAttribute('stroke', toCol);
        headPath.setAttribute('stroke-width', '2.6');
        headPath.setAttribute('stroke-linecap', 'round');
        headPath.setAttribute('stroke-linejoin', 'round');

        if (dir === 'h') {
          svg.setAttribute('class', 'bt-flow-svg bt-flow-svg--h');
          svg.setAttribute('viewBox', '0 0 28 24');
          svg.setAttribute('width', '28');
          svg.setAttribute('height', '24');
          linePath.setAttribute('d', 'M2 12 L22 12');
          headPath.setAttribute('d', 'M17 7 L23 12 L17 17');
        } else if (dir === 'z') {
          svg.setAttribute('class', 'bt-flow-svg bt-flow-svg--z');
          svg.setAttribute('viewBox', '0 0 400 28');
          svg.setAttribute('preserveAspectRatio', 'none');
          svg.setAttribute('width', '400');
          svg.setAttribute('height', '28');
          linePath.setAttribute('d', 'M300 2 C300 14, 100 14, 100 25');
          linePath.setAttribute('vector-effect', 'non-scaling-stroke');
          headPath.setAttribute('d', 'M95 19 L100 26 L105 19');
          headPath.setAttribute('vector-effect', 'non-scaling-stroke');
        } else {
          svg.setAttribute('class', 'bt-flow-svg bt-flow-svg--v');
          svg.setAttribute('viewBox', '0 0 28 24');
          svg.setAttribute('width', '28');
          svg.setAttribute('height', '24');
          linePath.setAttribute('d', 'M14 2 L14 19');
          headPath.setAttribute('d', 'M9 14 L14 21 L19 14');
        }
        svg.appendChild(linePath);
        svg.appendChild(headPath);
        return svg;
      }

      var flowGrid = S.h('section', { class: 'bt-tc-card kraft-tag bt-flowchart-card', id: 'bt-step6-flowchart' },
        S.h('div', { class: 'bt-tc-row-between' },
          S.h('span', { class: 'bt-tc-kicker', text: '4-Step Root-Cause Flowchart' }),
          S.h('span', { class: 'bt-tc-badge is-gold', text: 'Single-Lever Science' })
        ),
        S.h('div', { class: 'bt-flowchart-4node' },
          /* Node 1: Freshness (Jade) */
          S.h('div', { class: 'bt-flow-node is-freshness', 'data-node': 'freshness' },
            S.h('div', { class: 'bt-flow-node-head' },
              S.h('div', { class: 'bt-flow-node-title-wrap' },
                S.h('span', { class: 'bt-flow-ring', 'aria-hidden': 'true' }),
                S.h('b', { text: '1. Freshness' }),
                S.h('span', { class: 'bt-tc-badge ' + freshInfo.tone, text: freshInfo.badge })
              ),
              buildFieldHelpSafe('flowchart_freshness', { label: '?', ariaLabel: 'Freshness check help' })
            ),
            S.h('p', { class: 'bt-flow-node-body', text: flowTrace.freshnessNote || freshInfo.summary })
          ),
          /* Connector 1 -> 2 */
          S.h('div', { class: 'bt-flow-conn is-12', 'aria-hidden': 'true' },
            makeFlowArrowSvg('v', '#2DB88A', '#F2B844', 'btFlowGrad12v'),
            makeFlowArrowSvg('h', '#2DB88A', '#F2B844', 'btFlowGrad12h')
          ),
          /* Node 2: Flow (Citrus) */
          S.h('div', { class: 'bt-flow-node is-flow', 'data-node': 'flow' },
            S.h('div', { class: 'bt-flow-node-head' },
              S.h('div', { class: 'bt-flow-node-title-wrap' },
                S.h('span', { class: 'bt-flow-ring', 'aria-hidden': 'true' }),
                S.h('b', { text: '2. Flow & Drawdown' }),
                actS > 0 ? S.h('span', { class: 'bt-tc-badge is-sci mono', text: S.fmtMmSs(actS) }) : S.h('span', { class: 'bt-tc-badge is-soft', text: 'Estimated' })
              ),
              buildFieldHelpSafe('flowchart_flow', { label: '?', ariaLabel: 'Flow timing help' })
            ),
            S.h('p', { class: 'bt-flow-node-body', text: flowDetail })
          ),
          /* Connector 2 -> 3 (Mobile vertical & Desktop Z-bridge) */
          S.h('div', { class: 'bt-flow-conn is-23-mobile', 'aria-hidden': 'true' },
            makeFlowArrowSvg('v', '#F2B844', '#E14B7B', 'btFlowGrad23v')
          ),
          S.h('div', { class: 'bt-flow-conn is-23-desktop', 'aria-hidden': 'true' },
            makeFlowArrowSvg('z', '#F2B844', '#E14B7B', 'btFlowGrad23z')
          ),
          /* Node 3: Taste (Berry) */
          S.h('div', { class: 'bt-flow-node is-taste', 'data-node': 'taste' },
            S.h('div', { class: 'bt-flow-node-head' },
              S.h('div', { class: 'bt-flow-node-title-wrap' },
                S.h('span', { class: 'bt-flow-ring', 'aria-hidden': 'true' }),
                S.h('b', { text: '3. Taste & Water' }),
                S.h('span', { class: 'bt-tc-badge ' + (isSweet ? 'is-good' : 'is-copper'), text: sym.toUpperCase() })
              ),
              buildFieldHelpSafe(tasteHelpKey, { label: '?', ariaLabel: 'Taste and water diagnosis help' })
            ),
            S.h('p', { class: 'bt-flow-node-body', text: tasteNodeCopy })
          ),
          /* Connector 3 -> 4 */
          S.h('div', { class: 'bt-flow-conn is-34', 'aria-hidden': 'true' },
            makeFlowArrowSvg('v', '#E14B7B', '#E87931', 'btFlowGrad34v'),
            makeFlowArrowSvg('h', '#E14B7B', '#E87931', 'btFlowGrad34h')
          ),
          /* Node 4: Primary Fix (Molten Copper) */
          S.h('div', { class: 'bt-flow-node is-primary-fix', 'data-node': 'primary-fix' },
            S.h('div', { class: 'bt-flow-node-head' },
              S.h('div', { class: 'bt-flow-node-title-wrap' },
                S.h('span', { class: 'bt-flow-ring', 'aria-hidden': 'true' }),
                S.h('b', { text: '4. Primary Fix' }),
                S.h('span', { class: 'bt-tc-badge is-copper', text: isSweet ? 'HOLD STEADY' : (rx.primaryLever || 'DIAL').toUpperCase() })
              ),
              buildFieldHelpSafe('adjust', { label: '?', ariaLabel: 'Single-lever primary fix help' })
            ),
            S.h('p', { class: 'bt-flow-node-body', style: 'font-weight:700;color:var(--ink)', text: isSweet ? 'Keep every parameter steady \u2014 this cup hit the sweet spot!' : rx.headline }),
            extGrindNote ? S.h('div', { class: 'bt-tc-badge is-sci', style: 'margin-top:4px', text: extGrindNote }) : null,
            (rx.philipsFix && rx.curRecipe && rx.curRecipe.methodKey === 'philips5500') ? S.h('div', { class: 'bt-tc-tabu-banner', style: 'margin-top:6px' },
              S.h('span', { text: 'Philips 5500 Dial: ' + (rx.philipsFix.summary || JSON.stringify(rx.philipsFix)) })
            ) : null,
            (rx.xbloomFix && !rx.isExternalGrinder && rx.curRecipe && rx.curRecipe.methodKey === 'xbloom') ? S.h('div', { class: 'bt-tc-tabu-banner', style: 'margin-top:6px' },
              S.h('span', { text: 'xBloom Micro-Adjust: ' + ((typeof window.localizeTempText === 'function') ? window.localizeTempText(rx.xbloomFix.summary || ('Temp ' + Math.round(((rx.xbloomFix.tempC || rx.nextRecipe.tempC || 93) * 9 / 5 + 32)) + ' \u00B0F'), 'F') : (rx.xbloomFix.summary || ('Temp ' + Math.round(((rx.xbloomFix.tempC || rx.nextRecipe.tempC || 93) * 9 / 5 + 32)) + ' \u00B0F'))) })
            ) : null
          )
        )
      );
      root.appendChild(flowGrid);

      /* Before -> After Diff Card (.bt-step5-diff-grid) */
      var verdictCard = S.h('section', { class: 'bt-tc-hero-fix kraft-tag' + (isSweet ? ' is-sweet' : ''), id: 'bt-step6-verdict-card' });
      if (!isSweet && rx.nextRecipe) {
        var diffEl = buildStep5DiffGrid(rx, lens);
        if (diffEl) verdictCard.appendChild(diffEl);
      } else {
        verdictCard.appendChild(S.h('div', { class: 'bt-step5-gold-summary', id: 'bt-step6-gold-summary' },
          S.h('b', { style: 'color:var(--good)', text: 'Winning Recipe Snapshot \u00B7 ' + cName }),
          S.h('div', {
            class: 'mono',
            style: 'font-size:0.86rem;font-weight:700',
            text: (rx.curRecipe.doseG + 'g : ' + Math.round(rx.curRecipe.waterG) + 'g (1:' + rx.curRecipe.ratio + ') \u00B7 ' + (rx.curRecipe.tempF + '\u00B0F') + ' \u00B7 ' + (rx.curRecipe.grindSetting || (rx.curRecipe.grindUm + ' \u00B5m')))
          })
        ));
      }

      /* Action Buttons */
      var isAlreadyLocked = !!(a.recipeLocked || (lastSaved && lastSaved.goldLocked));
      var lockBtn = S.h('button', {
        type: 'button',
        id: 'bt-step6-lock-gold-btn',
        class: isSweet ? 'bt-tc-primary-btn' : ('bt-tc-gold-lock-btn' + (isAlreadyLocked ? ' is-locked' : '')),
        'aria-pressed': String(isAlreadyLocked),
        onclick: function () {
          a.recipeLocked = true;
          if (lastSaved) lastSaved.goldLocked = true;
          if (storage && typeof storage.commitDialLock === 'function') {
            try {
              var hLive = (typeof storage.getHistory === 'function' && storage.getHistory()) || null;
              var hObjsLive = (hLive && Array.isArray(hLive.objs)) ? hLive.objs : S.getHistoryObjs();
              var lockTargetIdx = -1;
              var targetRowId = (lastSaved && lastSaved.rowId) || (savedRowForLock && savedRowForLock.id) || '';
              if (targetRowId && Array.isArray(hObjsLive)) {
                for (var hi = hObjsLive.length - 1; hi >= 0; hi--) {
                  if (hObjsLive[hi] && String(hObjsLive[hi].id || '') === String(targetRowId)) {
                    lockTargetIdx = hi;
                    break;
                  }
                }
              }
              if (lockTargetIdx < 0 && Array.isArray(hObjsLive) && hObjsLive.length > 0) {
                lockTargetIdx = hObjsLive.length - 1;
              }
              if (lockTargetIdx >= 0) storage.commitDialLock(lockTargetIdx, true);
              else if (savedRowForLock) storage.commitDialLock(savedRowForLock, true);
            } catch (_) {}
          }
          S.saveDraftSafe();
          S.haptic('celebrate');
          S.toastSafe('Golden Recipe locked for ' + cName + '!');
          paintStep6();
        }
      },
        S.buildGoldSealSvg(18),
        S.h('span', { text: isAlreadyLocked ? 'Golden Recipe Locked!' : 'Lock as Golden Recipe' })
      );

      var applyFixTitleSpan = S.h('span', { style: 'display:block;font-weight:800', text: isSweet ? 'Brew Another Cup \u2192' : ('Apply Fix \u00B7 Load Try #' + rx.nextTryNum + ' \u2192') });
      var applyBtn = S.h('button', {
        type: 'button',
        id: 'bt-step6-apply-fix-btn',
        class: 'bt-tc-primary-btn',
        onclick: function () {
          applyNextRecipeToBrew(rx.nextRecipe || rx.curRecipe, rx.tryNum, rx.nextTryNum);
          S.saveDraftSafe();
          S.haptic('celebrate');
          S.toastSafe('Loaded Try #' + rx.nextTryNum + ' fix for ' + cName + '!');
          S.navGo('recipe');
        }
      },
        S.h('span', { style: 'text-align:left;min-width:0' },
          applyFixTitleSpan,
          S.h('span', { class: 'bt-tc-primary-sub', text: isSweet ? 'Keeps current recipe ready on Step 3' : 'Updates Step 3 Recipe & clears lock' })
        ),
        S.iconEl('check-seal', { size: 18 })
      );

      verdictCard.appendChild(S.h('div', { class: 'bt-step6-cta-stack' },
        isSweet ? lockBtn : applyBtn,
        isSweet ? applyBtn : lockBtn
      ));

      verdictCard.appendChild(S.h('div', { class: 'bt-step5-ghost-links' },
        S.h('button', {
          type: 'button',
          class: 'bt-step5-ghost-link',
          onclick: function () { a.brewStep = 'door'; S.navGo('cellar'); }
        }, S.h('span', { text: 'View Cellar \u2192' })),
        S.h('button', {
          type: 'button',
          class: 'bt-step5-ghost-link',
          onclick: function () { a.brewStep = 'door'; S.navGo('palate'); }
        }, S.h('span', { text: 'Palate DNA \u2192' })),
        S.h('button', {
          type: 'button',
          class: 'bt-step5-ghost-link',
          onclick: function () { a.brewStep = 'coffee'; S.navGo('coffee'); }
        }, S.h('span', { text: 'New Coffee \u2192' }))
      ));
      root.appendChild(verdictCard);

      /* Difficulty-Gated Bounded Manual Override (Hidden completely on Beginner!) */
      if (diff !== 'beginner') {
        var baseRx = Object.assign({}, rx.nextRecipe || rx.curRecipe || {});
        var minGrindSafe = Math.max(1, Number(rx.minSafeRaw || 1) || 1);
        var curGrindRaw = clamp(Math.round(Number(
          (baseRx.grindClicks != null) ? baseRx.grindClicks
          : (rx.curRecipe && rx.curRecipe.grindClicks != null ? rx.curRecipe.grindClicks
          : Math.round((+baseRx.grindUm || 550) / ((rx.grinderInfo && rx.grinderInfo.umPerStep) || 25)))
        ) || minGrindSafe), minGrindSafe, 200);
        var curTempDisp = useF ? clamp(Math.round(+baseRx.tempF || 200), 100, 212) : clamp(Math.round(+baseRx.tempC || 93), 4, 100);
        var curDoseG = clamp(+baseRx.doseG || 15, 1, 150);
        var curWaterG = clamp(Math.round(+baseRx.waterG || 250), 10, 3000);

        var ovGrindIn = S.h('input', { type: 'number', id: 'bt-step6-ov-grind', min: String(minGrindSafe), max: '200', step: '1', value: String(curGrindRaw), 'aria-label': 'Override grind setting' });
        var ovTempIn = S.h('input', { type: 'number', id: 'bt-step6-ov-temp', min: useF ? '100' : '4', max: useF ? '212' : '100', step: '1', value: String(curTempDisp), 'aria-label': 'Override temperature' });
        var ovDoseIn = S.h('input', { type: 'number', id: 'bt-step6-ov-dose', min: '1', max: '150', step: '0.5', value: String(curDoseG), 'aria-label': 'Override dose grams' });
        var ovWaterIn = S.h('input', { type: 'number', id: 'bt-step6-ov-water', min: '10', max: '3000', step: '1', value: String(curWaterG), 'aria-label': 'Override water grams' });

        root.appendChild(S.h('details', {
          class: 'bt-step5-drawer kraft-tag bt-step6-override-drawer',
          id: 'bt-step6-manual-override',
          ontoggle: function (e) {
            if (isSweet) return;
            var isOpenOv = !!(e && e.target && e.target.open);
            applyFixTitleSpan.textContent = isOpenOv
              ? ('Use Auto-Fix \u00B7 Load Try #' + rx.nextTryNum + ' \u2192')
              : ('Apply Fix \u00B7 Load Try #' + rx.nextTryNum + ' \u2192');
          }
        },
          S.h('summary', { class: 'bt-step5-drawer-summary' },
            S.h('span', { class: 'bt-step5-drawer-title' },
              S.h('b', { text: 'Manual Override (Bounded Safety Limits)' }),
              S.h('span', { text: 'Clamp-safe custom recipe override for ' + cName })
            ),
            S.h('span', { class: 'bt-tc-badge is-gold', text: diff === 'expert' ? 'Expert' : 'Moderate' })
          ),
          S.h('div', { class: 'bt-step5-drawer-body' },
            S.h('div', { class: 'bt-tc-row-between', style: 'gap:8px;align-items:center' },
              S.h('span', { class: 'bt-tc-sub', style: 'margin:0;font-size:0.78rem', text: 'Values clamp within safe brew physics bounds.' }),
              buildFieldHelpSafe('manual_override', { label: 'Manual override help' })
            ),
            S.h('div', { class: 'bt-override-grid' },
              S.h('label', { class: 'bt-actual-log-field' },
                S.h('span', { text: 'Grind Setting (min ' + minGrindSafe + ')' }),
                S.h('div', { class: 'bt-tc-spotlight', style: 'min-height:44px' }, ovGrindIn)
              ),
              S.h('label', { class: 'bt-actual-log-field' },
                S.h('span', { text: 'Water Temp (100\u2013212 \u00B0F)' }),
                S.h('div', { class: 'bt-tc-spotlight', style: 'min-height:44px' }, ovTempIn)
              ),
              S.h('label', { class: 'bt-actual-log-field' },
                S.h('span', { text: 'Coffee Dose (1\u2013150 g)' }),
                S.h('div', { class: 'bt-tc-spotlight', style: 'min-height:44px' }, ovDoseIn)
              ),
              S.h('label', { class: 'bt-actual-log-field' },
                S.h('span', { text: 'Total Water (10\u20133000 g)' }),
                S.h('div', { class: 'bt-tc-spotlight', style: 'min-height:44px' }, ovWaterIn)
              )
            ),
            S.h('button', {
              type: 'button',
              id: 'bt-step6-apply-override-btn',
              class: 'bt-tc-pill is-copper',
              text: 'Apply Custom Recipe \u2192',
              onclick: function () {
                var rawGrind = parseFloat(ovGrindIn.value);
                var rawTemp = parseFloat(ovTempIn.value);
                var rawDose = parseFloat(ovDoseIn.value);
                var rawWater = parseFloat(ovWaterIn.value);
                var cGrind = clamp(Math.round(isFinite(rawGrind) ? rawGrind : curGrindRaw), minGrindSafe, 200);
                var cTemp = useF
                  ? clamp(Math.round(isFinite(rawTemp) ? rawTemp : curTempDisp), 100, 212)
                  : clamp(Math.round(isFinite(rawTemp) ? rawTemp : curTempDisp), 4, 100);
                var cDose = Math.round(clamp(isFinite(rawDose) ? rawDose : curDoseG, 1, 150) * 10) / 10;
                var cWater = clamp(Math.round(isFinite(rawWater) ? rawWater : curWaterG), 10, 3000);
                ovGrindIn.value = String(cGrind);
                ovTempIn.value = String(cTemp);
                ovDoseIn.value = String(cDose);
                ovWaterIn.value = String(cWater);
                var cTempC = useF ? Math.round(((cTemp - 32) * 5 / 9) * 2) / 2 : cTemp;
                var cTempF = useF ? cTemp : Math.round(cTemp * 9 / 5 + 32);
                var gInfoNow = rx.grinderInfo || { umPerStep: 25 };
                var baseGrindUm = clamp(Math.round(+baseRx.grindUm || 550), 80, 2400);
                var nextUmOv = baseGrindUm;
                if (cGrind !== curGrindRaw) {
                  nextUmOv = clamp(Math.round(baseGrindUm + (cGrind - curGrindRaw) * (gInfoNow.umPerStep || 25)), 80, 2400);
                }
                applyNextRecipeToBrew({
                  methodKey: baseRx.methodKey || (a.brew && a.brew.method) || 'v60',
                  doseG: cDose,
                  waterG: cWater,
                  ratio: Math.round((cWater / Math.max(1, cDose)) * 10) / 10,
                  grindUm: nextUmOv,
                  grindClicks: cGrind,
                  grindSetting: cGrind + ' ' + (gInfoNow.unit || 'clicks'),
                  tempC: cTempC,
                  tempF: cTempF,
                  agitation: baseRx.agitation || 'standard'
                }, rx.tryNum, rx.nextTryNum);
                a.brew.dialAdaptation = Object.assign({}, a.brew.dialAdaptation || {}, {
                  adapted: true,
                  locked: false,
                  manualOverride: true,
                  fromTry: rx.tryNum,
                  nextTry: rx.nextTryNum,
                  nextDoseG: cDose,
                  nextWaterG: cWater,
                  nextRatio: Math.round((cWater / Math.max(1, cDose)) * 10) / 10,
                  nextUm: nextUmOv,
                  nextTempC: cTempC,
                  nextClicks: cGrind,
                  nextClickDisplay: cGrind + ' ' + (gInfoNow.unit || 'clicks')
                });
                S.saveDraftSafe();
                S.haptic('snap');
                S.toastSafe('Applied bounded custom override for Try #' + rx.nextTryNum + '!');
                S.navGo('recipe');
              }
            })
          )
        ));
      }

      enforceSingleBeanjaminSafe(root);
    }

    paintStep6();
    if (containerEl && containerEl.nodeType === 1) {
      containerEl.textContent = '';
      containerEl.appendChild(root);
    }
    return root;
  }

  /* Public API on window.BTTasteStep & backward-compatible BTTastingStudioV6 */
  var BTTasteStep = {
    renderStep5: renderStep5,
    renderStep6: renderStep6,
    getSession: function () { return ensureStep5Session(); },
    resetSession: function () {
      if (typeof _activeStep5Cleanup === 'function') {
        try { _activeStep5Cleanup(); } catch (_) {}
      }
      _activeStep5Cleanup = null;
      _activeRepaintHook = null;
      _step5Session = null;
      _lastLiveR2 = null;
      try {
        var a = S.getApp();
        var st = S.getState();
        if (st) {
          st.measuredTds = 0;
          st.measuredEy = 0;
          st.stars = 0;
          st.pad_xy = [0, 0];
          st.general_notes = '';
          st.dial_locked = '';
          st.brewFinishedAtMs = 0;
          st.quick = { make: '', sym: '', areas: {}, liked: [], notLiked: [] };
          if (st.words && typeof st.words === 'object') st.words.flavor = [];
        }
        if (a) a.taste = {};
      } catch (_) {}
    },
    setUserRating: function (stars, padXY) {
      var s = ensureStep5Session();
      s.stars = clamp(+stars || 4.25, 0.25, 5.0);
      if (Array.isArray(padXY) && padXY.length >= 2) {
        s.padX = clamp(+padXY[0] || 0, -1, 1);
        s.padY = clamp(+padXY[1] || 0, -1, 1);
      }
      s.hasUserRated = true;
      if (!s.makeAgain) s.makeAgain = s.stars >= 4.0 ? 'yes' : 'maybe';
      if (typeof _activeRepaintHook === 'function') _activeRepaintHook();
      return computeStatefulPrescription(s);
    },
    setPadXY: function (x, y, starsOpt) {
      var s = ensureStep5Session();
      s.padX = clamp(+x || 0, -1, 1);
      s.padY = clamp(+y || 0, -1, 1);
      if (starsOpt != null && isFinite(+starsOpt) && +starsOpt > 0) {
        s.stars = clamp(+starsOpt, 0.25, 5.0);
      } else if (!(+s.stars > 0)) {
        var rIdx = ringInfoForXY(s.padX, s.padY).ring;
        s.stars = rIdx === 0 ? 4.50 : (rIdx === 1 ? 3.75 : (rIdx === 2 ? 3.25 : 2.50));
      }
      s.hasUserRated = true;
      if (typeof _activeRepaintHook === 'function') _activeRepaintHook();
      return computeStatefulPrescription(s);
    },
    evaluateFlowTiming: evaluateBrewFlowTiming,
    solvePrescription: computeStatefulPrescription,
    solveInMugRescue: solveInMugRescueSafe,
    computeFlavorMatch: computeWcrFlavorMatch,
    computeScaCvaScore: computeScaCvaScore,
    computeUnifiedScore: computeUnifiedSensoryScore,
    evaluateR2Readiness: evaluateR2ReadinessSafe,
    evaluateR2VsPalateDiscrepancy: evaluateR2VsPalateDiscrepancy,
    evaluateOutlierSurprise: evaluateOutlierSurprise
  };

  if (typeof window !== 'undefined') {
    window.BTTasteStep = BTTasteStep;
    window.BTTastingStudioV6 = {
      evaluateMakeItPerfect: computeStatefulPrescription,
      evaluateR2Readiness: evaluateR2ReadinessSafe,
      evaluateR2VsPalateDiscrepancy: evaluateR2VsPalateDiscrepancy,
      evaluateOutlierSurprise: evaluateOutlierSurprise,
      ringInfoForXY: ringInfoForXY,
      nonlinMag: nonlinMag
    };
  }

  /* Register Sheets: 'post-brew-taste', 'tasting-flow' */
  S.registerSheetSafe('post-brew-taste', function (host, payload) {
    return renderStep5(host, Object.assign({ inSheet: true }, payload || {}));
  }, { title: 'Step 5 \u00B7 Cup Review', detent: 'full' });

  S.registerSheetSafe('tasting-flow', function (host, payload) {
    var modeMap = payload && payload.initialTier === 'pro' ? 'cupping' : 'fast';
    return renderStep5(host, Object.assign({ initialMode: modeMap, inSheet: true }, payload || {}));
  }, { title: 'Step 5 \u00B7 Cup Review', detent: 'full' });

  /* Register Step 5 ('review' + legacy 'taste' aliases) & Step 6 ('adjust' + legacy 'perfect' aliases) */
  ['review', 'taste', 'tasting', 'cup', 'cupping', 'flavor'].forEach(function (rk) {
    S.registerRouteSafe(rk, function () {
      var a = S.getApp();
      a.activeTab = 'brew';
      a.brewStep = 'review';
      a.focusFix = false;
      if (rk === 'cupping') {
        ensureStep5Session({ initialMode: 'cupping' });
      }
      S.rerenderSafe();
    });
  });

  ['adjust', 'perfect', 'dial', 'fix'].forEach(function (rk) {
    S.registerRouteSafe(rk, function () {
      var a = S.getApp();
      a.activeTab = 'brew';
      a.brewStep = 'adjust';
      a.focusFix = true;
      S.rerenderSafe();
    });
  });
})();
