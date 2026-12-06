/* ==========================================================================
   BeanTelligence v6.2 — 04-bag-capture-vault-sheet.js
   Step 1 (`1. Coffee` — Inline Coffee Capture Studio), Above-the-Fold 390x844
   Open Bags Carousel (`Brew →` + `Fresh Bag`), Hero AI-Only Bag Lookup &
   Per-Field Checkbox Review (`SCAN_PROMPT_V6`), 12 Quick Archetypes,
   Quick Card <-> Beanjamin 1-Card Guided Mode, `BTMyCoffeesVault`, and
   `Facts in Four Parts` (`screenCoffee` Deep-Dive Sheet).
   Zero Unicode Emojis · 16px Min Input Font Floor · Real `→` Arrows
   ========================================================================== */

var BTBrewCellarShared = (function () {
  var ROAST_STOPS = [
    { key: 'ultra-light', label: 'Very Light', agtron: 92, color: 'var(--roast-1, #C88A4B)', hex: '#C88A4B', cue: 'Floral tea & bright citrus · High density' },
    { key: 'light',       label: 'Light',      agtron: 80, color: 'var(--roast-2, #AD6D34)', hex: '#AD6D34', cue: 'Crisp stone fruit & honey · High clarity' },
    { key: 'medium-light',label: 'Med-Light',  agtron: 69, color: 'var(--roast-3, #8B5022)', hex: '#8B5022', cue: 'Ripe berry & milk cocoa · Versatile omni' },
    { key: 'medium',      label: 'Medium',     agtron: 58, color: 'var(--roast-4, #693917)', hex: '#693917', cue: 'Caramel, roasted almond & balanced body' },
    { key: 'medium-dark', label: 'Med-Dark',   agtron: 47, color: 'var(--roast-5, #47250F)', hex: '#47250F', cue: 'Rich bittersweet cocoa & warm spice' },
    { key: 'dark',        label: 'Dark',       agtron: 36, color: 'var(--roast-6, #2B1609)', hex: '#2B1609', cue: 'Bold espresso crema & smoky sweetness' }
  ];

  var CANON_METHODS_23 = [
    { key: 'v60',            label: 'Hario V60',         cat: 'percolation', d50: 550, ratio: 16.5, rw: 2.10 },
    { key: 'origami',        label: 'Origami Dripper',   cat: 'percolation', d50: 530, ratio: 16.0, rw: 2.08 },
    { key: 'kalita',         label: 'Kalita Wave',       cat: 'percolation', d50: 640, ratio: 16.5, rw: 2.15 },
    { key: 'orea',           label: 'Orea V3 / V4',      cat: 'percolation', d50: 580, ratio: 16.5, rw: 2.05 },
    { key: 'pulsar',         label: 'NextLevel Pulsar',  cat: 'hybrid',      d50: 620, ratio: 17.5, rw: 2.10 },
    { key: 'chemex',         label: 'Chemex',            cat: 'percolation', d50: 760, ratio: 16.5, rw: 2.25 },
    { key: 'nel',            label: 'Cloth Nel Drip',    cat: 'percolation', d50: 680, ratio: 13.5, rw: 2.20 },
    { key: 'drip',           label: 'Batch Brewer',      cat: 'percolation', d50: 700, ratio: 17.0, rw: 2.15 },
    { key: 'aiden',          label: 'Fellow Aiden',      cat: 'precision',   d50: 540, ratio: 16.5, rw: 2.10 },
    { key: 'xbloom',         label: 'xBloom Studio',     cat: 'precision',   d50: 600, ratio: 16.0, rw: 2.10 },
    { key: 'switch',         label: 'Hario Switch',      cat: 'hybrid',      d50: 640, ratio: 15.5, rw: 2.20 },
    { key: 'clever',         label: 'Clever Dripper',    cat: 'immersion',   d50: 660, ratio: 15.5, rw: 2.20 },
    { key: 'aeropress',      label: 'AeroPress',         cat: 'immersion',   d50: 500, ratio: 15.5, rw: 1.65 },
    { key: 'siphon',         label: 'Vacuum Siphon',     cat: 'immersion',   d50: 580, ratio: 15.5, rw: 2.00 },
    { key: 'press',          label: 'French Press',      cat: 'immersion',   d50: 850, ratio: 15.0, rw: 2.40 },
    { key: 'turkish',        label: 'Turkish Cezve',     cat: 'decoction',   d50: 90,  ratio: 9.5,  rw: 1.35 },
    { key: 'phin',           label: 'Vietnamese Phin',   cat: 'percolation', d50: 560, ratio: 5.0,  rw: 1.80 },
    { key: 'cold',           label: 'Cold Brew Steep',   cat: 'immersion',   d50: 980, ratio: 11.0, rw: 2.30 },
    { key: 'cold_drip',      label: 'Kyoto Cold Drip',   cat: 'percolation', d50: 680, ratio: 10.0, rw: 2.05 },
    { key: 'espresso',       label: 'Espresso',          cat: 'espresso',    d50: 235, ratio: 2.0,  rw: 1.00 },
    { key: 'lever_espresso', label: 'Manual Lever',      cat: 'espresso',    d50: 230, ratio: 2.2,  rw: 1.00 },
    { key: 'moka',           label: 'Stovetop Moka',     cat: 'espresso',    d50: 380, ratio: 7.5,  rw: 1.35 },
    { key: 'philips5500',    label: 'Philips 5500',      cat: 'superauto',   d50: 320, ratio: 3.8,  rw: 1.15 }
  ];

  var FALLBACK_FILTERS_16 = [
    { id: 'cone-bleached',       label: 'Bleached Paper Cone',   methods: ['v60', 'origami', 'switch', 'aiden'], rw: 2.10, umMult: 1.00, oilPass: 0.02 },
    { id: 'cone-fast-abaca',     label: 'Cafec Abaca / T-90',    methods: ['v60', 'origami', 'switch'],          rw: 2.05, umMult: 0.94, oilPass: 0.03 },
    { id: 'cone-sibarist',       label: 'Sibarist FAST',         methods: ['v60', 'origami', 'switch', 'orea'],  rw: 1.95, umMult: 0.86, oilPass: 0.05 },
    { id: 'cone-unbleached',     label: 'Unbleached Brown Cone', methods: ['v60', 'origami', 'switch', 'drip', 'clever'], rw: 2.15, umMult: 1.03, oilPass: 0.02 },
    { id: 'wave-bleached',       label: 'Kalita 20-Flute Wave',  methods: ['kalita', 'origami', 'orea', 'xbloom', 'aiden'], rw: 2.15, umMult: 1.00, oilPass: 0.02 },
    { id: 'orea-flat-negotiated',label: 'Negotiated Zero-Bypass',methods: ['orea'],                               rw: 2.05, umMult: 1.05, oilPass: 0.03 },
    { id: 'pulsar-tricolate-disc',label:'Pulsar / Tricolate Disc',methods:['pulsar', 'cold_drip'],               rw: 2.10, umMult: 1.00, oilPass: 0.02 },
    { id: 'chemex-bonded',       label: 'Chemex Bonded Thick',   methods: ['chemex'],                            rw: 2.25, umMult: 1.00, oilPass: 0.01 },
    { id: 'trapezoid-wedge',     label: '#2 / #4 Wedge Filter',  methods: ['clever', 'drip'],                    rw: 2.20, umMult: 1.00, oilPass: 0.02 },
    { id: 'cloth-nel-flannel',   label: 'Cotton Flannel (Nel)',  methods: ['nel', 'siphon'],                     rw: 2.20, umMult: 1.00, oilPass: 0.38 },
    { id: 'ap-paper-single',     label: 'Micro-Paper Disc (1x)', methods: ['aeropress', 'moka', 'espresso', 'lever_espresso'], rw: 1.65, umMult: 1.00, oilPass: 0.04 },
    { id: 'ap-paper-double',     label: 'Dual Paper Sandwich',   methods: ['aeropress', 'espresso', 'lever_espresso'], rw: 1.70, umMult: 0.98, oilPass: 0.015 },
    { id: 'metal-mesh-fine',     label: 'Etched SS Metal Mesh',  methods: ['aeropress', 'v60', 'kalita', 'siphon', 'cold'], rw: 1.90, umMult: 1.08, oilPass: 0.85 },
    { id: 'press-spiral-mesh',   label: 'Plunger Woven Mesh',    methods: ['press'],                             rw: 2.40, umMult: 1.00, oilPass: 0.95 },
    { id: 'espresso-precision-basket', label: 'Precision SS Basket', methods: ['espresso', 'lever_espresso', 'moka', 'phin', 'philips5500'], rw: 1.00, umMult: 1.00, oilPass: 0.45 },
    { id: 'unfiltered-sediment', label: 'Unfiltered Settlement', methods: ['turkish'],                           rw: 1.35, umMult: 1.00, oilPass: 0.95 }
  ];

  var FALLBACK_GRINDERS = [
    { key: 'comandante_c40',   label: 'Comandante C40 MK4',      cat: 'hand',     stepUm: 30, zero: 0, max: 45, unit: 'clicks' },
    { key: 'comandante_red',   label: 'Comandante C40 Red Clix', cat: 'hand',     stepUm: 15, zero: 0, max: 90, unit: 'clicks' },
    { key: '1zpresso_zp6',     label: '1Zpresso ZP6 Special',    cat: 'hand',     stepUm: 22, zero: 0, max: 90, unit: 'clicks' },
    { key: '1zpresso_kultra',  label: '1Zpresso K-Ultra',        cat: 'hand',     stepUm: 20, zero: 0, max: 100,unit: 'clicks' },
    { key: '1zpresso_jultra',  label: '1Zpresso J-Ultra',        cat: 'hand',     stepUm: 8,  zero: 0, max: 180,unit: 'clicks' },
    { key: 'kingrinder_k6',    label: 'KINGrinder K6',           cat: 'hand',     stepUm: 16, zero: 0, max: 240,unit: 'clicks' },
    { key: 'fellow_ode_gen2',  label: 'Fellow Ode Gen 2',        cat: 'flat',     stepUm: 25, zero: 1, max: 11, unit: 'dial' },
    { key: 'fellow_opus',      label: 'Fellow Opus',             cat: 'electric', stepUm: 28, zero: 1, max: 11, unit: 'dial' },
    { key: 'baratza_encore',   label: 'Baratza Encore',          cat: 'electric', stepUm: 26, zero: 1, max: 40, unit: 'steps' },
    { key: 'baratza_esp',      label: 'Baratza Encore ESP',      cat: 'electric', stepUm: 20, zero: 1, max: 40, unit: 'steps' },
    { key: 'niche_zero',       label: 'Niche Zero (63mm Conical)',cat:'electric', stepUm: 18, zero: 0, max: 50, unit: 'dial' },
    { key: 'df64_gen2',        label: 'DF64 Gen 2 (64mm Flat)',  cat: 'flat',     stepUm: 12, zero: 0, max: 90, unit: 'dial' },
    { key: 'df83v',            label: 'DF83V Variable RPM',      cat: 'flat',     stepUm: 11, zero: 0, max: 90, unit: 'dial' },
    { key: 'timemore_078',     label: 'Timemore Sculptor 078',   cat: 'flat',     stepUm: 32, zero: 1, max: 18, unit: 'dial' },
    { key: 'timemore_078s',    label: 'Timemore Sculptor 078S',  cat: 'flat',     stepUm: 18, zero: 0, max: 18, unit: 'dial' },
    { key: 'lagom_p64',        label: 'Option-O Lagom P64',      cat: 'flat',     stepUm: 14, zero: 0, max: 10, unit: 'dial' },
    { key: 'weber_eg1',        label: 'Weber Workshops EG-1',    cat: 'flat',     stepUm: 10, zero: 0, max: 100,unit: 'steps' },
    { key: 'mazzer_philos',    label: 'Mazzer Philos (I200D)',   cat: 'flat',     stepUm: 6,  zero: 0, max: 140,unit: 'clicks' },
    { key: 'zerno_z1',         label: 'Zerno Z1 (64mm Blind)',   cat: 'flat',     stepUm: 10, zero: 0, max: 120,unit: 'um-dial' },
    { key: 'mahlkonig_ek43',   label: 'Mahlkonig EK43',          cat: 'flat',     stepUm: 45, zero: 1, max: 16, unit: 'dial' },
    { key: 'xbloom_studio',    label: 'xBloom Studio 48mm',      cat: 'integrated',stepUm:12, zero: 1, max: 80, unit: 'step' },
    { key: 'philips_ceramic',  label: 'Philips 5500 Ceramic 1-12',cat:'integrated',stepUm:22, zero: 1, max: 12, unit: 'notch' }
  ];

  function shDom(tag, props) {
    var kids = Array.prototype.slice.call(arguments, 2);
    if (typeof h === 'function') {
      return h.apply(null, [tag, props].concat(kids));
    }
    var el = document.createElement(tag);
    if (props) {
      Object.keys(props).forEach(function (k) {
        var v = props[k];
        if (v == null || v === false) return;
        if (k === 'class' || k === 'className') el.className = String(v);
        else if (k === 'text') el.textContent = String(v);
        else if (k === 'html' || k === 'innerHTML') el.innerHTML = String(v);
        else if (k === 'value') el.value = String(v);
        else if (k === 'style' && typeof v === 'string') el.setAttribute('style', v);
        else if (k.indexOf('on') === 0 && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
        else if (v === true && (k === 'checked' || k === 'disabled' || k === 'hidden' || k === 'readOnly' || k === 'selected')) el[k] = true;
        else el.setAttribute(k, v === true ? '' : String(v));
      });
    }
    function appendKid(c) {
      if (c == null || c === false || c === true) return;
      if (Array.isArray(c)) { c.forEach(appendKid); return; }
      if (c.nodeType) el.appendChild(c);
      else el.appendChild(document.createTextNode(String(c)));
    }
    kids.forEach(appendKid);
    return el;
  }

  function safeEsc(s) {
    if (typeof escHtml === 'function') return escHtml(s);
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function stripEmojis(s) {
    var rx = new RegExp('[\\u2600-\\u27BF]|[\\uD83C-\\uDBFF][\\uDC00-\\uDFFF]|\\uFE0F', 'g');
    return String(s == null ? '' : s).replace(rx, '').replace(/\s{2,}/g, ' ').trim();
  }

  function haptic(kind) {
    try {
      var bh = (typeof window !== 'undefined' && window.BTHaptics) ? window.BTHaptics : null;
      if (bh && typeof bh[kind] === 'function') bh[kind]();
      else if (bh && typeof bh.tick === 'function') bh.tick();
    } catch (_) {}
  }

  function iconEl(name, opts) {
    try {
      var bti = (typeof BTIcons !== 'undefined' && BTIcons) ? BTIcons : (typeof window !== 'undefined' ? window.BTIcons : null);
      if (name && typeof name === 'object' && name.nodeType) return name;
      if (typeof name === 'string' && name.trim().indexOf('<svg') === 0) {
        var sp = document.createElement('span');
        sp.innerHTML = name;
        return sp.firstElementChild || sp;
      }
      if (bti && typeof bti.el === 'function') return bti.el(name || 'brew', opts);
      if (bti && typeof bti.svg === 'function') {
        var w = document.createElement('span');
        w.innerHTML = bti.svg(name || 'brew', opts);
        return w.firstElementChild || w;
      }
    } catch (_) {}
    var fb = document.createElement('span');
    fb.className = 'bt-ico';
    fb.setAttribute('aria-hidden', 'true');
    return fb;
  }

  function brewerIconEl(methodKey, opts) {
    try {
      var bti = (typeof BTIcons !== 'undefined' && BTIcons) ? BTIcons : (typeof window !== 'undefined' ? window.BTIcons : null);
      if (bti && typeof bti.forBrewer === 'function') {
        var r = bti.forBrewer(methodKey, opts);
        if (r && typeof r === 'object' && r.nodeType) return r;
        if (typeof r === 'string') return iconEl(r, opts);
      }
    } catch (_) {}
    var mk = String(methodKey || 'v60').toLowerCase();
    var map = { lever_espresso: 'lever', cold_drip: 'cold' };
    return iconEl(map[mk] || mk, opts);
  }

  function getShell() {
    return (typeof window !== 'undefined' && window.BTShell) ? window.BTShell : null;
  }

  function getApp() {
    var sh = getShell();
    if (typeof app !== 'undefined' && app) return app;
    if (sh && sh.app) return sh.app;
    if (typeof window !== 'undefined') {
      window._btFallbackApp = window._btFallbackApp || { coffee: {}, brew: {}, machine: {}, prefs: { gear: {}, toolModes: {} }, gear: {} };
      return window._btFallbackApp;
    }
    return { coffee: {}, brew: {}, prefs: { gear: {}, toolModes: {} } };
  }

  function getState() {
    var sh = getShell();
    if (typeof state !== 'undefined' && state) return state;
    if (sh && sh.state) return sh.state;
    if (typeof window !== 'undefined') {
      window._btFallbackState = window._btFallbackState || { quick: {}, words: {}, cva: {} };
      return window._btFallbackState;
    }
    return { quick: {}, words: {}, cva: {} };
  }

  function saveDraftSafe() {
    try {
      var sh = getShell();
      if (typeof scheduleDraft === 'function') scheduleDraft();
      else if (sh && typeof sh.scheduleDraft === 'function') sh.scheduleDraft();
    } catch (_) {}
  }

  function notifyChromeSafe() {
    try {
      var sh = getShell();
      if (sh && typeof sh.paintChrome === 'function') sh.paintChrome();
      if (sh && typeof sh.paintStudioAside === 'function') sh.paintStudioAside();
    } catch (_) {}
  }

  function rerenderSafe() {
    try {
      var sh = getShell();
      if (typeof render === 'function') render();
      else if (sh && typeof sh.render === 'function') sh.render();
    } catch (_) {}
  }

  function toastSafe(msg, opts) {
    try {
      var sh = getShell();
      var clean = stripEmojis(msg);
      if (typeof toast === 'function') toast(clean, opts);
      else if (sh && typeof sh.toast === 'function') sh.toast(clean, opts);
    } catch (_) {}
  }

  function navGo(routeOrTab) {
    try {
      var sh = getShell();
      if (sh && typeof sh.go === 'function') return sh.go(routeOrTab);
      if (typeof go === 'function') return go(routeOrTab);
    } catch (_) {}
  }

  var _localSheetRenderers = {};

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

  function adaptMountRenderer(buildFn) {
    return function (a, b, c) {
      var host = null;
      var payload = {};
      if (a && a.nodeType === 1) {
        host = a;
        payload = (b && typeof b === 'object' && !b.nodeType) ? b : {};
      } else if (b && b.nodeType === 1) {
        host = b;
        payload = (a && typeof a === 'object') ? a : {};
      } else if (a && typeof a === 'object' && ((a.host && a.host.nodeType === 1) || (a.container && a.container.nodeType === 1) || (a.body && a.body.nodeType === 1))) {
        host = a.host || a.container || a.body;
        payload = a.payload || a.data || a;
      } else if (a && typeof a === 'object') {
        payload = a;
      }
      var secondEl = (b && b.nodeType === 1 && host === a) ? b : null;
      var built = buildFn(payload, host, secondEl, c);
      if (host && built && built !== host && built.nodeType === 1 && built.parentNode !== host) {
        host.textContent = '';
        host.appendChild(built);
      }
      return built;
    };
  }

  function registerSheetSafe(key, buildFn, meta) {
    var wrapped = adaptMountRenderer(buildFn);
    _localSheetRenderers[key] = wrapped;
    var sh = getShell();
    if (sh && typeof sh.registerSheet === 'function') sh.registerSheet(key, wrapped, meta);
  }

  function registerTabSafe(key, buildFn) {
    var wrapped = adaptMountRenderer(buildFn);
    var sh = getShell();
    if (sh && typeof sh.registerTab === 'function') sh.registerTab(key, wrapped);
  }

  function registerRouteSafe(key, fn) {
    var sh = getShell();
    if (sh && typeof sh.registerRoute === 'function') sh.registerRoute(key, fn);
  }

  function getMethods23() {
    var core = (typeof window !== 'undefined' && window.BTCoreV6) ? window.BTCoreV6 : null;
    var src = core && core.METHODS_23 ? core.METHODS_23 : null;
    if (Array.isArray(src) && src.length >= 20) {
      return src.map(function (m) {
        return {
          key: m.key || m.id,
          label: m.label || m.name || m.key,
          cat: m.category || m.cat || 'percolation',
          d50: m.d50AnchorUm || m.d50 || 550,
          ratio: m.defaultRatio || m.ratio || 16.0,
          rw: m.rWaterBed || m.rw || 2.10,
          raw: m
        };
      });
    }
    if (src && typeof src === 'object') {
      return CANON_METHODS_23.map(function (cm) {
        var m = src[cm.key] || {};
        return {
          key: cm.key,
          label: m.label || m.name || cm.label,
          cat: m.category || m.cat || cm.cat,
          d50: m.d50AnchorUm || m.d50 || cm.d50,
          ratio: m.defaultRatio || m.ratio || cm.ratio,
          rw: m.rWaterBed || m.rw || cm.rw,
          raw: m
        };
      });
    }
    return CANON_METHODS_23.slice();
  }

  function getFilters16() {
    var core = (typeof window !== 'undefined' && window.BTCoreV6) ? window.BTCoreV6 : null;
    var src = core && core.FILTERS_16 ? core.FILTERS_16 : (typeof FILTERS_V6 !== 'undefined' ? FILTERS_V6 : null);
    if (Array.isArray(src) && src.length) {
      return src.map(function (f) {
        return {
          id: f.id || f.key,
          label: f.label || f.name || f.id,
          methods: Array.isArray(f.methods || f.compatibleMethods || f.fits) ? (f.methods || f.compatibleMethods || f.fits) : [],
          rw: f.rWaterBed != null ? f.rWaterBed : (f.rw != null ? f.rw : 2.10),
          umMult: f.umMult != null ? f.umMult : 1.0,
          oilPass: f.oilPassFrac != null ? f.oilPassFrac : (f.oilPass != null ? f.oilPass : 0.02),
          raw: f
        };
      });
    }
    return FALLBACK_FILTERS_16.slice();
  }

  function getGrinders48() {
    var core = (typeof window !== 'undefined' && window.BTCoreV6) ? window.BTCoreV6 : null;
    var src = (core && core.GRINDERS_48) || (typeof GRINDERS !== 'undefined' ? GRINDERS : null);
    if (Array.isArray(src) && src.length) {
      return src.map(function (g) {
        return {
          key: g.key || g.id || g.v,
          label: g.label || g.name || g.key,
          cat: g.burr || g.type || g.cat || 'flat',
          stepUm: g.stepUm || g.umPerStep || 20,
          zero: g.min != null ? g.min : 0,
          max: g.max != null ? g.max : 60,
          unit: g.unit || 'clicks',
          raw: g
        };
      });
    }
    if (src && typeof src === 'object') {
      return Object.keys(src).map(function (k) {
        var g = src[k] || {};
        return {
          key: k,
          label: g.label || g.name || k,
          cat: g.burr || g.type || g.cat || 'flat',
          stepUm: g.stepUm || g.umPerStep || 20,
          zero: g.min != null ? g.min : 0,
          max: g.max != null ? g.max : 60,
          unit: g.unit || 'clicks',
          raw: g
        };
      });
    }
    return FALLBACK_GRINDERS.slice();
  }

  function roastColorFor(roastOrAgtron) {
    var s = String(roastOrAgtron || '').toLowerCase().trim();
    for (var i = 0; i < ROAST_STOPS.length; i++) {
      if (ROAST_STOPS[i].key === s || ROAST_STOPS[i].label.toLowerCase() === s) return ROAST_STOPS[i].color;
    }
    var n = parseFloat(roastOrAgtron);
    if (isFinite(n)) {
      if (n >= 86) return ROAST_STOPS[0].color;
      if (n >= 74) return ROAST_STOPS[1].color;
      if (n >= 63) return ROAST_STOPS[2].color;
      if (n >= 52) return ROAST_STOPS[3].color;
      if (n >= 42) return ROAST_STOPS[4].color;
      return ROAST_STOPS[5].color;
    }
    if (s.indexOf('ultra') >= 0 || s.indexOf('very') >= 0 || s.indexOf('nordic') >= 0) return ROAST_STOPS[0].color;
    if (s.indexOf('med') >= 0 && s.indexOf('light') >= 0) return ROAST_STOPS[2].color;
    if (s.indexOf('light') >= 0) return ROAST_STOPS[1].color;
    if (s.indexOf('med') >= 0 && s.indexOf('dark') >= 0) return ROAST_STOPS[4].color;
    if (s.indexOf('dark') >= 0 || s.indexOf('french') >= 0) return ROAST_STOPS[5].color;
    return ROAST_STOPS[3].color;
  }

  function isoDaysAgo(daysBack) {
    var d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() - Math.max(0, Math.round(+daysBack || 0)));
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function daysSinceIso(isoStr) {
    if (!isoStr || !/^\d{4}-\d{2}-\d{2}/.test(String(isoStr))) return null;
    var d = new Date(String(isoStr).slice(0, 10) + 'T12:00:00');
    if (isNaN(d.getTime())) return null;
    var now = new Date();
    now.setHours(12, 0, 0, 0);
    return Math.max(0, Math.round((now.getTime() - d.getTime()) / 86400000));
  }

  function boilingPointAtM(elevM) {
    var core = (typeof window !== 'undefined' && window.BTCoreV6) ? window.BTCoreV6 : null;
    if (core && core.thermo && typeof core.thermo.boilingPointC === 'function') {
      var b = core.thermo.boilingPointC(+elevM || 0);
      if (isFinite(b)) return Math.round(b * 10) / 10;
    }
    var z = Math.max(0, Math.min(4500, +elevM || 0));
    return Math.round((100.0 - 0.00335 * z) * 10) / 10;
  }

  function getHistoryObjs() {
    try {
      var st = (typeof window !== 'undefined' && window.BTStorage) ? window.BTStorage : null;
      if (st && typeof st.getHistory === 'function') {
        var hObj = st.getHistory();
        if (Array.isArray(hObj)) return hObj;
        if (hObj && Array.isArray(hObj.objs)) return hObj.objs;
      }
      if (typeof history !== 'undefined' && history && Array.isArray(history.objs)) return history.objs;
    } catch (_) {}
    return [];
  }

  function getPriceList() {
    try {
      var st = (typeof window !== 'undefined' && window.BTStorage) ? window.BTStorage : null;
      if (st && typeof st.getPrices === 'function') {
        var p = st.getPrices();
        if (Array.isArray(p)) return p;
        if (p && Array.isArray(p.list)) return p.list;
      }
      if (typeof localStorage !== 'undefined') {
        var raw = localStorage.getItem('brew-and-cup-prices-v1');
        if (raw) {
          var parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) return parsed;
          if (parsed && Array.isArray(parsed.list)) return parsed.list;
        }
      }
    } catch (_) {}
    return [];
  }

  function savePriceList(nextList) {
    try {
      var st = (typeof window !== 'undefined' && window.BTStorage) ? window.BTStorage : null;
      if (st && typeof st.savePrices === 'function') {
        st.savePrices(nextList);
        return;
      }
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('brew-and-cup-prices-v1', JSON.stringify(nextList));
      }
    } catch (_) {}
  }

  var VAULT_COFFEES_KEY = 'brew-and-cup-coffees-v1';

  var COFFEE_ALL_FIELDS = [
    'id', 'coffee_id', 'name', 'roaster', 'roaster_location', 'origin', 'region',
    'farm', 'farm_or_station', 'producer', 'harvest_year', 'varietal', 'species',
    'blend', 'isBlend', 'blendComponents', 'blendId', 'roaster_roast_label', 'cup_profile',
    'process', 'process_sub', 'process_details', 'decaf', 'decaf_process',
    'roast', 'roast_date', 'is_frozen', 'frozen_date', 'freeze_days_offset',
    'elevation_m', 'elevText', 'density', 'bag_notes', 'notes', 'flavors',
    'personal_note', 'bag_weight_g', 'remaining_g', 'price', 'currency',
    'agtron', 'bean_agtron', 'ground_agtron', 'agtron_scale', 'roast_delta',
    'psd_d10_um', 'psd_d50_um', 'psd_d90_um', 'psd_span', 'roasterGuide',
    'recommended_rest_days'
  ];

  function normCoffeeIdentity(roaster, name) {
    var r = String(roaster || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    var n = String(name || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    return r + '|' + n;
  }

  function isMeaningfulBeanVal(v) {
    if (v == null) return false;
    if (typeof v === 'number') return isFinite(v);
    if (typeof v === 'object') return Array.isArray(v) ? v.length > 0 : Object.keys(v).length > 0;
    var s = String(v).trim();
    return !!s && s.toLowerCase() !== 'unknown';
  }

  function getCoffeesVaultListSafe() {
    try {
      var st = (typeof window !== 'undefined' && window.BTStorage) ? window.BTStorage : null;
      if (st && typeof st.getCoffeesVaultList === 'function') {
        var list = st.getCoffeesVaultList();
        if (Array.isArray(list)) return list;
      }
      if (typeof localStorage !== 'undefined') {
        var raw = localStorage.getItem(VAULT_COFFEES_KEY);
        if (raw) {
          var parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) return parsed;
        }
      }
    } catch (_) {}
    return [];
  }

  function findMatchingVaultRecord(rec, vaultList) {
    if (!rec) return null;
    var list = Array.isArray(vaultList) ? vaultList : getCoffeesVaultListSafe();
    if (!list.length) return null;
    var targetId = String(rec.coffee_id || rec.id || '').trim().toLowerCase();
    var targetNr = normCoffeeIdentity(rec.roaster, rec.name || rec.coffee_name || rec.coffee);
    var hasNr = targetNr && targetNr !== '|';
    var best = null;
    for (var i = 0; i < list.length; i++) {
      var vr = list[i];
      if (!vr || typeof vr !== 'object') continue;
      var vId = String(vr.coffee_id || vr.id || '').trim().toLowerCase();
      var vNr = normCoffeeIdentity(vr.roaster, vr.name || vr.coffee_name);
      var idHit = !!(targetId && vId && targetId === vId);
      var nrHit = !!(hasNr && vNr === targetNr);
      if (idHit || nrHit) {
        if (!best || (+vr.updatedAt || 0) >= (+best.updatedAt || 0)) {
          best = vr;
        }
      }
    }
    return best;
  }

  function buildLastBrewSnapshot(brew) {
    if (!brew || typeof brew !== 'object') return null;
    var snap = {};
    [
      'method', 'style', 'filter', 'filterId', 'dose', 'water', 'ratio',
      'tempC', 'tempF', 'grindUm', 'grind_um', 'grind_setting',
      'grinderKey', 'grinderName', 'agitation', 'technique',
      'waterType', 'pourNotes', 'machineProfile'
    ].forEach(function (k) {
      if (brew[k] != null && brew[k] !== '') snap[k] = brew[k];
    });
    if (snap.grindUm != null && snap.grind_um == null) snap.grind_um = snap.grindUm;
    if (snap.grind_um != null && snap.grindUm == null) snap.grindUm = snap.grind_um;
    return Object.keys(snap).length ? snap : null;
  }

  /* Save all entered Step 1 / AI Scan coffee fields into BTStorage lossless bean vault (with localStorage fallback). */
  function upsertStep1CoffeeToVault(c, brew) {
    if (!c || typeof c !== 'object') return null;
    var rawNotes = String(c.bag_notes || c.notes || c.flavors || '').trim();
    if (rawNotes) {
      c.bag_notes = rawNotes;
      c.notes = rawNotes;
    }
    var payload = {};
    COFFEE_ALL_FIELDS.forEach(function (k) {
      if (c[k] != null && c[k] !== '') payload[k] = c[k];
    });
    payload.id = c.id || c.coffee_id || ('cf_' + Date.now());
    payload.coffee_id = payload.id;
    payload.name = String(c.name || '').trim();
    payload.roaster = String(c.roaster || '').trim();
    if (rawNotes) {
      payload.bag_notes = rawNotes;
      payload.notes = rawNotes;
    }
    if (c.farm_or_station && !payload.farm) payload.farm = c.farm_or_station;
    if (c.farm && !payload.farm_or_station) payload.farm_or_station = c.farm;

    try {
      var st = (typeof window !== 'undefined' && window.BTStorage) ? window.BTStorage : null;
      if (st && typeof st.upsertCoffeeVaultRecord === 'function') {
        return st.upsertCoffeeVaultRecord(payload, brew);
      }
      if (typeof localStorage !== 'undefined') {
        var list = getCoffeesVaultListSafe().slice();
        var targetId = String(payload.coffee_id || '').trim().toLowerCase();
        var targetNr = normCoffeeIdentity(payload.roaster, payload.name);
        var matchIdx = -1;
        for (var i = 0; i < list.length; i++) {
          var ex = list[i];
          if (!ex) continue;
          var eId = String(ex.coffee_id || ex.id || '').trim().toLowerCase();
          var eNr = normCoffeeIdentity(ex.roaster, ex.name);
          if ((targetId && eId === targetId) || (targetNr !== '|' && eNr === targetNr)) {
            matchIdx = i;
            break;
          }
        }
        var merged = matchIdx >= 0 ? Object.assign({}, list[matchIdx]) : {};
        COFFEE_ALL_FIELDS.forEach(function (k) {
          if (isMeaningfulBeanVal(payload[k])) merged[k] = payload[k];
        });
        if (payload.name) merged.name = payload.name;
        if (payload.roaster) merged.roaster = payload.roaster;
        merged.id = merged.id || payload.id;
        merged.coffee_id = merged.coffee_id || merged.id;
        if (merged.bag_notes) merged.notes = merged.bag_notes;
        var bSnap = buildLastBrewSnapshot(brew);
        if (bSnap) {
          merged.lastMethod = bSnap.method || merged.lastMethod || '';
          merged.lastBrew = Object.assign({}, merged.lastBrew || {}, bSnap);
        }
        merged.updatedAt = Date.now();
        if (matchIdx >= 0) list[matchIdx] = merged;
        else list.unshift(merged);
        localStorage.setItem(VAULT_COFFEES_KEY, JSON.stringify(list));
        return merged;
      }
    } catch (_) {}
    return null;
  }

  function buildUnifiedCoffeesSafe() {
    var hObjs = getHistoryObjs();
    var pList = getPriceList();
    var st = (typeof window !== 'undefined' && window.BTStorage) ? window.BTStorage : null;
    if (st && typeof st.buildUnifiedCoffeesIndex === 'function') {
      try {
        var idx = st.buildUnifiedCoffeesIndex(hObjs, pList);
        if (Array.isArray(idx)) return idx;
      } catch (_) {}
    }
    var map = Object.create(null);
    var byNameRoaster = Object.create(null);
    var order = [];
    function nrKey(name, roaster) {
      var n = String(name || 'unnamed').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
      var r = String(roaster || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
      return 'nr:' + n + '|' + r;
    }
    function normKey(name, roaster, id) {
      if (id && String(id).trim()) return 'id:' + String(id).trim().toLowerCase();
      return nrKey(name, roaster);
    }
    function mergeBeanFields(target, src, preferSrc) {
      if (!target || !src) return;
      COFFEE_ALL_FIELDS.forEach(function (f) {
        if (f === 'id' || f === 'coffee_id' || f === 'name' || f === 'roaster') return;
        if (!isMeaningfulBeanVal(src[f])) return;
        if (preferSrc || !isMeaningfulBeanVal(target[f])) {
          target[f] = src[f];
        }
      });
      var notesVal = target.bag_notes || target.notes || target.flavors || '';
      if (notesVal) {
        target.bag_notes = notesVal;
        target.notes = notesVal;
      }
    }

    pList.forEach(function (bag, idxBag) {
      if (!bag || !bag.coffee) return;
      var k = normKey(bag.coffee, bag.roaster, bag.coffee_id);
      var nr = nrKey(bag.coffee, bag.roaster);
      var existing = map[k] || byNameRoaster[nr];
      if (!existing) {
        existing = {
          key: k,
          coffee_id: bag.coffee_id || ('cf_' + order.length),
          name: bag.coffee,
          roaster: bag.roaster || '',
          origin: bag.origin || '',
          region: bag.region || '',
          varietal: bag.varietal || '',
          elevation_m: bag.elevation_m || '',
          process: bag.process || '',
          roast: bag.rlevel || bag.roast || 'medium',
          roast_date: bag.roast || bag.rdate || '',
          is_frozen: bag.is_frozen || '',
          frozen_date: bag.frozen_date || '',
          bag_notes: bag.bag_notes || bag.notes || '',
          notes: bag.bag_notes || bag.notes || '',
          price: bag.price || '',
          bag_weight_g: bag.size || '',
          remaining_g: bag.rem_g != null ? bag.rem_g : '',
          currency: bag.currency || '',
          decaf: '',
          openBag: !bag.finished ? Object.assign({ _idx: idxBag }, bag) : null,
          lockedBrew: null,
          bestBrew: null,
          latestBrew: null,
          bestStars: 0,
          nCups: 0,
          n_cups: 0,
          methods: []
        };
        map[k] = existing;
        byNameRoaster[nr] = existing;
        order.push(existing);
      } else {
        mergeBeanFields(existing, {
          origin: bag.origin,
          region: bag.region,
          varietal: bag.varietal,
          elevation_m: bag.elevation_m,
          process: bag.process,
          roast: bag.rlevel || bag.roast,
          roast_date: bag.roast || bag.rdate,
          is_frozen: bag.is_frozen,
          frozen_date: bag.frozen_date,
          bag_notes: bag.bag_notes || bag.notes,
          price: bag.price,
          bag_weight_g: bag.size,
          remaining_g: bag.rem_g,
          currency: bag.currency
        }, false);
        if (!bag.finished && !existing.openBag) {
          existing.openBag = Object.assign({ _idx: idxBag }, bag);
        }
      }
    });

    hObjs.forEach(function (row) {
      if (!row || !(row.coffee_name || row.roaster)) return;
      var k = normKey(row.coffee_name, row.roaster, row.coffee_id);
      var nr = nrKey(row.coffee_name, row.roaster);
      var rec = map[k] || byNameRoaster[nr];
      if (!rec) {
        rec = {
          key: k,
          coffee_id: row.coffee_id || ('cf_' + order.length),
          name: row.coffee_name || 'Unnamed Coffee',
          roaster: row.roaster || '',
          origin: row.origin || '',
          process: row.process || '',
          roast: row.roast_level || 'medium',
          roast_date: row.roast_date || '',
          elevation_m: row.elevation_m || '',
          varietal: row.varietal || '',
          species: row.species || '',
          decaf: row.decaf || '',
          decaf_process: row.decaf_process || '',
          bag_notes: row.bag_notes || row.notes || '',
          notes: row.bag_notes || row.notes || '',
          is_frozen: row.is_frozen || '',
          frozen_date: row.frozen_date || '',
          openBag: null,
          lockedBrew: null,
          bestBrew: null,
          latestBrew: null,
          bestStars: 0,
          nCups: 0,
          n_cups: 0,
          methods: []
        };
        map[k] = rec;
        byNameRoaster[nr] = rec;
        order.push(rec);
      } else {
        map[k] = rec;
        byNameRoaster[nr] = rec;
        if (row.coffee_id && String(rec.coffee_id || '').indexOf('cf_') === 0) rec.coffee_id = row.coffee_id;
      }
      mergeBeanFields(rec, {
        origin: row.origin,
        process: row.process,
        roast_date: row.roast_date,
        elevation_m: row.elevation_m,
        varietal: row.varietal,
        species: row.species,
        decaf: row.decaf,
        decaf_process: row.decaf_process,
        bag_notes: row.bag_notes || row.notes,
        is_frozen: row.is_frozen,
        frozen_date: row.frozen_date
      }, false);
      if (row.roast_level && (!rec.roast || rec.roast === 'medium' || rec.roast === 'unknown')) rec.roast = row.roast_level;
      if (row.recipe_adaptation_json) {
        try {
          var ad = JSON.parse(row.recipe_adaptation_json);
          if (ad && typeof ad === 'object') {
            if (ad.agtron != null && rec.agtron == null) rec.agtron = ad.agtron;
            if (ad.bean_agtron != null) rec.bean_agtron = ad.bean_agtron;
            if (ad.ground_agtron != null) rec.ground_agtron = ad.ground_agtron;
            if (ad.agtron_scale != null) rec.agtron_scale = ad.agtron_scale;
            if (ad.roast_delta != null) rec.roast_delta = ad.roast_delta;
            if (ad.psd_d10_um != null) rec.psd_d10_um = ad.psd_d10_um;
            if (ad.psd_d50_um != null) rec.psd_d50_um = ad.psd_d50_um;
            if (ad.psd_d90_um != null) rec.psd_d90_um = ad.psd_d90_um;
            if (ad.psd_span != null) rec.psd_span = ad.psd_span;
            if (ad.roaster_guide != null) rec.roasterGuide = ad.roaster_guide;
            if (ad.roasterGuide != null) rec.roasterGuide = ad.roasterGuide;
            if (ad.machine_profile != null && !rec.machineProfile) rec.machineProfile = ad.machine_profile;
            if (ad.coffee_extra && typeof ad.coffee_extra === 'object') {
              mergeBeanFields(rec, ad.coffee_extra, false);
            }
          }
        } catch (_) {}
      }
      rec.nCups = (rec.nCups || 0) + 1;
      rec.n_cups = rec.nCups;
      var mk = (typeof resolveMethod === 'function' ? resolveMethod(row.brew_method) : '') || String(row.brew_method || '').toLowerCase();
      if (mk && rec.methods.indexOf(mk) < 0) rec.methods.push(mk);
      var stars = parseFloat(row.my_rating_stars) || (parseFloat(row.total_score) > 0 ? Math.min(5, Math.max(1, (parseFloat(row.total_score) - 65) / 7)) : 0);
      if (row.dial_locked === 'yes' || row.dial_locked === '1') rec.lockedBrew = row;
      if (!rec.bestBrew || stars >= rec.bestStars) {
        rec.bestStars = stars;
        rec.bestBrew = row;
      }
      if (!rec.latestBrew || String(row.cupping_date || row.saved_at || '') >= String(rec.latestBrew.cupping_date || rec.latestBrew.saved_at || '')) {
        rec.latestBrew = row;
      }
    });

    /* Pass 3: Fold lossless Bean Vault ('brew-and-cup-coffees-v1') */
    var vaultList = getCoffeesVaultListSafe();
    vaultList.forEach(function (vr) {
      if (!vr || !(vr.name || vr.coffee_name || vr.roaster)) return;
      var vName = vr.name || vr.coffee_name || 'Unnamed Coffee';
      var vId = vr.coffee_id || vr.id || '';
      var k = normKey(vName, vr.roaster, vId);
      var nr = nrKey(vName, vr.roaster);
      var rec = map[k] || byNameRoaster[nr];
      if (!rec) {
        rec = {
          key: k,
          coffee_id: vId || ('cf_' + order.length),
          name: vName,
          roaster: vr.roaster || '',
          origin: vr.origin || '',
          process: vr.process || '',
          roast: vr.roast || 'medium',
          roast_date: vr.roast_date || '',
          decaf: vr.decaf || '',
          openBag: null,
          lockedBrew: null,
          bestBrew: null,
          latestBrew: null,
          bestStars: 0,
          nCups: 0,
          n_cups: 0,
          methods: []
        };
        map[k] = rec;
        byNameRoaster[nr] = rec;
        order.push(rec);
      } else {
        map[k] = rec;
        byNameRoaster[nr] = rec;
        if (vId && (!rec.coffee_id || String(rec.coffee_id).indexOf('cf_') === 0)) rec.coffee_id = vId;
      }
      var preferVault = !rec.updatedAt || (+vr.updatedAt || 0) >= (+rec.updatedAt || 0);
      mergeBeanFields(rec, vr, preferVault);
      if (vr.lastBrew && typeof vr.lastBrew === 'object') {
        rec.lastBrew = Object.assign({}, rec.lastBrew || {}, vr.lastBrew);
      }
      if (vr.lastMethod && !rec.lastMethod) rec.lastMethod = vr.lastMethod;
      if (vr.updatedAt) rec.updatedAt = Math.max(+rec.updatedAt || 0, +vr.updatedAt || 0);
      if (rec.lastMethod && rec.methods.indexOf(rec.lastMethod) < 0) rec.methods.push(rec.lastMethod);
    });

    return order;
  }

  function openPrecisionPad(cfg) {
    cfg = cfg || {};
    var padCfg = Object.assign({}, cfg, {
      onCommit: function (num, unitKey) {
        if (typeof cfg.onCommit === 'function') cfg.onCommit(num, unitKey);
        else if (typeof cfg.onChange === 'function') cfg.onChange(num, unitKey);
      }
    });
    var tac = (typeof window !== 'undefined' && window.BTTactile) ? window.BTTactile : null;
    if (tac && tac.BTPrecisionKeypad) {
      if (typeof tac.BTPrecisionKeypad.open === 'function') return tac.BTPrecisionKeypad.open(padCfg);
      if (typeof tac.BTPrecisionKeypad === 'function') return tac.BTPrecisionKeypad(padCfg);
    }
    if (typeof BTPrecisionKeypad !== 'undefined' && BTPrecisionKeypad) {
      if (typeof BTPrecisionKeypad.open === 'function') return BTPrecisionKeypad.open(padCfg);
      if (typeof BTPrecisionKeypad === 'function') return BTPrecisionKeypad(padCfg);
    }
    var prev = document.getElementById('bt-inline-precision-pad');
    if (prev && prev.parentNode) prev.parentNode.removeChild(prev);
    var prevFocus = document.activeElement;
    var curStr = String(cfg.value != null ? cfg.value : '');
    var freshTap = true;
    var disp = shDom('div', { class: 'bt-num', style: 'font-size:2rem;font-weight:800;text-align:center;padding:8px 0' }, curStr + (cfg.unit ? ' ' + cfg.unit : ''));
    function syncDisp() { disp.textContent = (curStr || '0') + (cfg.unit ? ' ' + cfg.unit : ''); }
    function pressKey(k) {
      haptic('tick');
      if (k === 'bk') { curStr = curStr.slice(0, -1); freshTap = false; }
      else if (k === '.') {
        if (freshTap) { curStr = '0.'; freshTap = false; }
        else if (curStr.indexOf('.') < 0) curStr += '.';
      } else {
        if (freshTap) { curStr = k; freshTap = false; }
        else if (curStr.length < 7) curStr += k;
      }
      syncDisp();
    }
    var keys = ['7', '8', '9', '4', '5', '6', '1', '2', '3', '.', '0', 'bk'];
    var padGrid = shDom('div', { style: 'display:grid;grid-template-columns:repeat(3,1fr);gap:8px' });
    keys.forEach(function (k) {
      padGrid.appendChild(shDom('button', {
        type: 'button',
        class: 'bt-chip-v6 bt-num',
        style: 'min-height:52px;font-size:1.15rem;font-weight:700',
        text: k === 'bk' ? 'Del' : k,
        onclick: function () { pressKey(k); }
      }));
    });
    var step = cfg.step || 1;
    function closeInlinePad() {
      window.removeEventListener('keydown', onInlineKey, true);
      if (modal.parentNode) modal.parentNode.removeChild(modal);
      if (prevFocus && prevFocus.isConnected && typeof prevFocus.focus === 'function') {
        try { prevFocus.focus({ preventScroll: true }); } catch (_) {}
      }
    }
    function commitInlinePad() {
      var num = parseFloat(curStr);
      if (isFinite(num)) {
        if (cfg.min != null) num = Math.max(cfg.min, num);
        if (cfg.max != null) num = Math.min(cfg.max, num);
        if (typeof cfg.onCommit === 'function') cfg.onCommit(num);
        else if (typeof cfg.onChange === 'function') cfg.onChange(num);
      }
      closeInlinePad();
    }
    var applyInlineBtn = shDom('button', { type: 'button', class: 'bt-cta-btn', text: 'Apply →', onclick: commitInlinePad });
    var cardBox = shDom('div', { class: 'bt-card-v6', style: 'width:min(420px,100%);display:flex;flex-direction:column;gap:10px', onclick: function (e) { e.stopPropagation(); } },
      shDom('div', { class: 'bt-card-hd', style: 'margin:0' },
        shDom('b', { text: cfg.label || 'Set Value' }),
        shDom('div', { style: 'display:flex;gap:6px' },
          shDom('button', { type: 'button', class: 'bt-chip-v6', text: '-' + step, onclick: function () {
            var v = (parseFloat(curStr) || 0) - step;
            if (cfg.min != null) v = Math.max(cfg.min, v);
            curStr = String(Math.round(v * 100) / 100);
            freshTap = false; syncDisp();
          } }),
          shDom('button', { type: 'button', class: 'bt-chip-v6', text: '+' + step, onclick: function () {
            var v = (parseFloat(curStr) || 0) + step;
            if (cfg.max != null) v = Math.min(cfg.max, v);
            curStr = String(Math.round(v * 100) / 100);
            freshTap = false; syncDisp();
          } })
        )
      ),
      disp,
      padGrid,
      shDom('div', { style: 'display:grid;grid-template-columns:1fr 1.4fr;gap:8px' },
        shDom('button', { type: 'button', class: 'bt-cta-btn bt-cta-ghost', text: 'Cancel', onclick: closeInlinePad }),
        applyInlineBtn
      )
    );
    var modal = shDom('div', {
      id: 'bt-inline-precision-pad',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-label': cfg.label || 'Precision Value',
      style: 'position:fixed;inset:0;z-index:9500;background:var(--backdrop-scrim,rgba(0,0,0,0.5));display:flex;align-items:flex-end;justify-content:center;padding:12px',
      onclick: closeInlinePad
    }, cardBox);
    function onInlineKey(e) {
      if (e.key === 'Escape') { e.preventDefault(); closeInlinePad(); }
      else if (e.key === 'Enter') { e.preventDefault(); commitInlinePad(); }
      else if (e.key === 'Tab') {
        var fEls = cardBox.querySelectorAll('button:not([disabled])');
        if (fEls.length) {
          var first = fEls[0], last = fEls[fEls.length - 1];
          if (e.shiftKey && (document.activeElement === first || !cardBox.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
          else if (!e.shiftKey && (document.activeElement === last || !cardBox.contains(document.activeElement))) { e.preventDefault(); first.focus(); }
        }
      }
    }
    window.addEventListener('keydown', onInlineKey, true);
    document.body.appendChild(modal);
    try { applyInlineBtn.focus({ preventScroll: true }); } catch (_) {}
  }

  function makeVernierOrDrum(cfg) {
    var tac = (typeof window !== 'undefined' && window.BTTactile) ? window.BTTactile : null;
    if (tac && typeof tac.BTDrumWheel === 'function') {
      try {
        var d = tac.BTDrumWheel(cfg);
        if (d && d.nodeType === 1) return d;
      } catch (_) {}
    }
    var val = cfg.value != null ? +cfg.value : (cfg.min || 0);
    var step = cfg.step || 1;
    var btn = shDom('button', {
      type: 'button',
      class: 'bt-num-readout-btn',
      text: val + (cfg.unit ? ' ' + cfg.unit : ''),
      onclick: function () {
        openPrecisionPad({
          label: cfg.label || 'Value',
          value: val,
          min: cfg.min,
          max: cfg.max,
          step: step,
          unit: cfg.unit || '',
          onCommit: function (nv) {
            val = nv;
            btn.textContent = val + (cfg.unit ? ' ' + cfg.unit : '');
            if (typeof cfg.onChange === 'function') cfg.onChange(nv);
            if (typeof cfg.onCommit === 'function') cfg.onCommit(nv);
          }
        });
      }
    });
    return shDom('div', { style: 'display:inline-flex;align-items:center;gap:6px' },
      shDom('button', { type: 'button', class: 'bt-chip-v6', text: '-', 'aria-label': 'Decrease ' + (cfg.label || ''), onclick: function () {
        val = Math.max(cfg.min != null ? cfg.min : -Infinity, Math.round((val - step) * 100) / 100);
        btn.textContent = val + (cfg.unit ? ' ' + cfg.unit : '');
        haptic('tick');
        if (typeof cfg.onChange === 'function') cfg.onChange(val);
      } }),
      btn,
      shDom('button', { type: 'button', class: 'bt-chip-v6', text: '+', 'aria-label': 'Increase ' + (cfg.label || ''), onclick: function () {
        val = Math.min(cfg.max != null ? cfg.max : Infinity, Math.round((val + step) * 100) / 100);
        btn.textContent = val + (cfg.unit ? ' ' + cfg.unit : '');
        haptic('tick');
        if (typeof cfg.onChange === 'function') cfg.onChange(val);
      } })
    );
  }

  function epistemicBadgeEl(tier) {
    var t = String(tier || 'verified_physics').toLowerCase();
    var cls = 'bt-ep-verified';
    var txt = '[Verified Science]';
    if (t.indexOf('research') >= 0 || t.indexOf('biophysics') >= 0 || t.indexOf('empirical') >= 0) {
      cls = 'bt-ep-research'; txt = '[Active Research]';
    } else if (t.indexOf('craft') >= 0 || t.indexOf('convention') >= 0) {
      cls = 'bt-ep-craft'; txt = '[Craft Best Practice]';
    } else if (t.indexOf('myth') >= 0) {
      cls = 'bt-ep-myth'; txt = '[Myth Debunked]';
    }
    return shDom('span', { class: 'bt-ep-badge ' + cls, text: txt });
  }

  function wrapScienceLens(surfaceNode, xrayNode, meta) {
    var sh = getShell();
    if (typeof BTScienceLens !== 'undefined' && BTScienceLens && typeof BTScienceLens.wrap === 'function') {
      try {
        var w = BTScienceLens.wrap(surfaceNode, xrayNode, meta);
        if (w && w.nodeType === 1) return w;
      } catch (_) {}
    }
    if (sh && sh.BTScienceLens && typeof sh.BTScienceLens.wrap === 'function') {
      try {
        var w2 = sh.BTScienceLens.wrap(surfaceNode, xrayNode, meta);
        if (w2 && w2.nodeType === 1) return w2;
      } catch (_) {}
    }
    var xrBox = shDom('div', { class: 'bt-lens-xray bt-lens-hybrid-show' }, xrayNode);
    return shDom('div', { class: 'bt-lens-wrap', 'data-hold-peek': '1' }, surfaceNode, xrBox);
  }

  function explainerPill(cfg) {
    cfg = cfg || {};
    var open = false;
    var cardSlot = shDom('div', { style: 'width:100%' });
    var btn = shDom('button', {
      type: 'button',
      class: 'bt-how-pill',
      'aria-expanded': 'false',
      'aria-label': 'How this works: ' + (cfg.title || 'Visual Guide'),
      onclick: function (e) {
        if (e && e.stopPropagation) e.stopPropagation();
        open = !open;
        btn.setAttribute('aria-expanded', String(open));
        haptic('tick');
        cardSlot.textContent = '';
        if (open) {
          cardSlot.appendChild(shDom('div', { class: 'bt-how-card' },
            cfg.title ? shDom('b', { style: 'color:var(--science)', text: cfg.title }) : null,
            shDom('div', null, shDom('b', { text: 'What it does: ' }), shDom('span', { text: cfg.what || '' })),
            shDom('div', null, shDom('b', { text: 'How to use in 1 touch: ' }), shDom('span', { text: cfg.how || '' })),
            shDom('div', null, shDom('b', { text: 'Pro sensor tip: ' }), shDom('span', { text: cfg.tip || '' }))
          ));
        }
      }
    }, iconEl('info-circle', { size: 15 }), shDom('span', { text: '? How This Works' }));
    return { trigger: btn, drawer: cardSlot };
  }

  var VESSELS_5 = [
    { key: 'preheated_ceramic',  label: 'Preheated Ceramic Mug', t0C: 74.0, kBase: 0.00142, tip: '' },
    { key: 'room_ceramic',       label: 'Room-Temp Ceramic Mug', t0C: 67.5, kBase: 0.00175, tip: '' },
    { key: 'glass_server',       label: 'Glass Server',          t0C: 72.0, kBase: 0.00205, tip: '' },
    { key: 'espresso_demitasse', label: 'Espresso Demitasse',    t0C: 66.0, kBase: 0.00285, tip: '' },
    { key: 'travel_mug',         label: 'Insulated Travel Mug',  t0C: 76.0, kBase: 0.00042, tip: 'Take lid off! Sealed lid traps >149 \u00B0F heat & masks sweetness for 20+ min.' }
  ];

  function computeGoldenSipState(opts) {
    opts = opts || {};
    var rawKey = opts.vesselKey || opts.vessel || 'preheated_ceramic';
    if (rawKey === 'demitasse') rawKey = 'espresso_demitasse';
    if (rawKey === 'ceramic') rawKey = 'room_ceramic';
    var vObj = VESSELS_5.find(function (v) { return v.key === rawKey; }) || VESSELS_5[0];
    var bevG = Math.max(15, Math.min(1200, +opts.bevMassG || (vObj.key === 'espresso_demitasse' ? 40 : 225)));
    var tRoom = isFinite(+opts.roomTempC) ? +opts.roomTempC : 21.5;
    var elapsedS = Math.max(0, +opts.elapsedS || 0);
    var lidOff = !!opts.lidOff;

    var core = (typeof window !== 'undefined' && window.BTCoreV6) ? window.BTCoreV6 : null;
    if (core && core.thermo && typeof core.thermo.computeGoldenSipCooling === 'function') {
      try {
        var gs = core.thermo.computeGoldenSipCooling({
          vessel: vObj.key,
          bevMassG: bevG,
          elapsedS: elapsedS,
          roomTempC: tRoom,
          lidOff: lidOff
        });
        if (gs && isFinite(gs.tempC)) {
          var coreZone = gs.inGoldenSipWindow ? 'golden' : (gs.tempC > 62.5 ? 'hot' : 'clarity');
          return Object.assign({}, gs, {
            vessel: vObj,
            secsToGolden: gs.secondsToGoldenSip != null ? gs.secondsToGoldenSip : 0,
            countdownMmSs: gs.countdownMmSs || (String(Math.floor((gs.secondsToGoldenSip || 0) / 60)).padStart(2, '0') + ':' + String(Math.round((gs.secondsToGoldenSip || 0) % 60)).padStart(2, '0')),
            zone: coreZone,
            zoneLabel: gs.stageLabel || '',
            lidTip: gs.lidOffTip || vObj.tip
          });
        }
      } catch (_) {}
    }

    var massScale = Math.pow((vObj.key === 'espresso_demitasse' ? 40 : 225) / bevG, 0.38);
    var kEff = (vObj.key === 'travel_mug' && lidOff ? 0.00115 : vObj.kBase) * massScale;
    var t0 = vObj.t0C;
    var tempC = tRoom + (t0 - tRoom) * Math.exp(-kEff * elapsedS);
    tempC = Math.round(tempC * 10) / 10;
    var tempF = Math.round(tempC * 9 / 5 + 32);

    var secsTo62 = 0;
    if (tempC > 62.0 && kEff > 0) {
      secsTo62 = Math.max(0, Math.ceil(Math.log((tempC - tRoom) / (62.0 - tRoom)) / kEff));
    }
    var mmSs = String(Math.floor(secsTo62 / 60)).padStart(2, '0') + ':' + String(secsTo62 % 60).padStart(2, '0');

    var isSciLens = false;
    try {
      var shGs = getShell();
      if (shGs && shGs.BTScienceLens && typeof shGs.BTScienceLens.level === 'function') {
        isSciLens = shGs.BTScienceLens.level() === 'scientist';
      } else {
        var appGs = getApp();
        isSciLens = !!(appGs && appGs.prefs && (appGs.prefs.experienceLens === 'scientist' || appGs.prefs.level === 'expert'));
      }
    } catch (_) {}

    var zone = tempC > 65.0 ? 'hot' : (tempC >= 55.0 && tempC <= 62.5) ? 'golden' : (tempC > 62.5 ? 'hot' : 'clarity');
    var zoneLabel = tempC > 65.0
      ? (isSciLens
        ? 'Aroma Only — Too Hot (>149 \u00B0F suppresses TRPM5 sweet receptors · Sweet Sip in ' + mmSs + ')'
        : 'Aroma Only — Too Hot (>149 \u00B0F masks natural sweetness · Sweet Sip in ' + mmSs + ')')
      : tempC > 62.5
      ? 'First Warm Sips (144\u2013149 \u00B0F · Sweet Sip Window in ' + mmSs + ')'
      : tempC >= 55.0
      ? (isSciLens
        ? 'SWEET SIP WINDOW (131\u2013144 \u00B0F · TRPM5 Sweetness Unlocked!)'
        : 'SWEET SIP WINDOW (131\u2013144 \u00B0F · Natural Sweetness Unlocked!)')
      : 'Clarity & Fruit Brightness Peak (108\u2013129 \u00B0F · Clean Finish Stage)';

    return {
      vessel: vObj,
      bevMassG: bevG,
      elapsedS: Math.round(elapsedS),
      tempC: tempC,
      tempF: tempF,
      secsToGolden: secsTo62,
      secondsToGoldenSip: secsTo62,
      countdownMmSs: mmSs,
      inGoldenSipWindow: (tempC >= 55.0 && tempC <= 62.5),
      zone: zone,
      stage: zone === 'golden' ? 'golden_sip' : (zone === 'hot' ? 'too_hot' : 'clarity_acidity'),
      zoneLabel: zoneLabel,
      stageDetail: zone === 'golden'
        ? (isSciLens
          ? 'TRPM5 sweet taste receptors are wide open — perceived caramel & fruit sweetness peaks right now!'
          : 'Your sweet taste buds are wide open — natural caramel & fruit sweetness peaks right now!')
        : (tempC > 62.5
          ? (isSciLens
            ? 'Smell volatile florals first; TRPM5 sweet taste channels unlock below 144 \u00B0F.'
            : 'Enjoy the aroma first; your sweet taste buds open up below 144 \u00B0F.')
          : 'Heat masking has faded — sparkling origin fruit brightness and clean finish shine clearest here.'),
      lidTip: vObj.tip
    };
  }

  function _svgPolar(cx, cy, r, deg) {
    var rad = (deg * Math.PI) / 180;
    return [(cx + r * Math.cos(rad)).toFixed(2), (cy + r * Math.sin(rad)).toFixed(2)];
  }
  function _svgArcPath(cx, cy, r, d0, d1) {
    var span = d1 - d0;
    if (Math.abs(span) < 0.2) return '';
    if (Math.abs(span) >= 359.8) d1 = d0 + 359.6;
    var p0 = _svgPolar(cx, cy, r, d0);
    var p1 = _svgPolar(cx, cy, r, d1);
    var large = Math.abs(d1 - d0) > 180 ? 1 : 0;
    var sweep = d1 >= d0 ? 1 : 0;
    return 'M ' + p0[0] + ' ' + p0[1] + ' A ' + r + ' ' + r + ' 0 ' + large + ' ' + sweep + ' ' + p1[0] + ' ' + p1[1];
  }

  function mountGoldenSipClock(cfg) {
    cfg = cfg || {};
    var tac = (typeof window !== 'undefined' && window.BTTactile) ? window.BTTactile : null;
    var extFn = (tac && typeof tac.BTGoldenSipClock === 'function')
      ? tac.BTGoldenSipClock
      : (typeof BTGoldenSipClock === 'function' ? BTGoldenSipClock : null);
    if (extFn) {
      try {
        var initGsCfg = Object.assign({}, cfg.initialState || {}, cfg);
        var extNode = extFn(initGsCfg);
        if (extNode && extNode.nodeType === 1) {
          return {
            el: extNode,
            update: function (nextGs) {
              if (typeof extNode.update === 'function') extNode.update(nextGs);
            }
          };
        }
      } catch (_) {}
    }

    var CX = 120, CY = 122, R_BEZEL = 104, R_ARC = 90;
    var START_DEG = -225, SPAN_DEG = 270;
    function tempToDeg(tc) {
      var u = Math.max(0, Math.min(1, (82.0 - tc) / 46.0));
      return START_DEG + u * SPAN_DEG;
    }
    function degToTemp(deg) {
      var norm = deg;
      if (norm > 135) norm -= 360;
      var u = Math.max(0, Math.min(1, (norm - START_DEG) / SPAN_DEG));
      return Math.round((82.0 - u * 46.0) * 10) / 10;
    }

    var ticksMarkup = '';
    for (var i = 0; i <= 60; i++) {
      var d = START_DEG + (i / 60) * SPAN_DEG;
      var isMaj = (i % 5 === 0);
      var pIn = _svgPolar(CX, CY, isMaj ? (R_BEZEL - 9) : (R_BEZEL - 5), d);
      var pOut = _svgPolar(CX, CY, R_BEZEL, d);
      ticksMarkup += '<line x1="' + pIn[0] + '" y1="' + pIn[1] + '" x2="' + pOut[0] + '" y2="' + pOut[1] +
        '" stroke="' + (isMaj ? 'var(--accent, #B85A28)' : 'var(--ink-muted, #8C7A6B)') +
        '" stroke-width="' + (isMaj ? '2.1' : '1.0') + '" stroke-linecap="round" opacity="' + (isMaj ? '0.92' : '0.48') + '"/>';
    }

    var arcBase = _svgArcPath(CX, CY, R_ARC, START_DEG, START_DEG + SPAN_DEG);
    var arcHot = _svgArcPath(CX, CY, R_ARC, tempToDeg(82), tempToDeg(65));
    var arcWarm = _svgArcPath(CX, CY, R_ARC, tempToDeg(65), tempToDeg(62));
    var arcGolden = _svgArcPath(CX, CY, R_ARC, tempToDeg(62), tempToDeg(55));
    var arcClarity = _svgArcPath(CX, CY, R_ARC, tempToDeg(54.5), tempToDeg(42));
    var lblGoldenPt = _svgPolar(CX, CY, R_ARC - 17, tempToDeg(58.5));

    var svgWrap = shDom('div', { style: 'position:relative;display:flex;align-items:center;justify-content:center' });
    svgWrap.innerHTML = '<svg class="bt-horology-svg" viewBox="0 0 240 236" role="slider" aria-label="Cup Cooling Timer \u00B7 Sweetest at 140 \u00B0F">' +
      '<circle cx="' + CX + '" cy="' + CY + '" r="112" fill="var(--well, #F3ECE2)" stroke="var(--line, #D8C8B6)" stroke-width="1.5"/>' +
      ticksMarkup +
      '<path d="' + arcBase + '" fill="none" stroke="var(--line, #D8C8B6)" stroke-width="10" stroke-linecap="round" opacity="0.35"/>' +
      '<path d="' + arcHot + '" fill="none" stroke="#D95A38" stroke-width="9" stroke-linecap="round"/>' +
      '<path d="' + arcWarm + '" fill="none" stroke="#E59838" stroke-width="9" stroke-linecap="round"/>' +
      '<path d="' + arcGolden + '" fill="none" stroke="#2BA86E" stroke-width="13" stroke-linecap="round"/>' +
      '<path d="' + arcClarity + '" fill="none" stroke="#3FA9C4" stroke-width="9" stroke-linecap="round"/>' +
      '<text x="' + lblGoldenPt[0] + '" y="' + lblGoldenPt[1] + '" text-anchor="middle" font-size="7.5" font-weight="800" fill="#2BA86E">131-144F</text>' +
      '<text x="48" y="196" text-anchor="middle" font-size="8" font-weight="700" fill="#D95A38">180F HOT</text>' +
      '<text x="192" y="196" text-anchor="middle" font-size="8" font-weight="700" fill="#3FA9C4">100F COOL</text>' +
      '<g class="bt-gs-needle" transform="rotate(-180 ' + CX + ' ' + CY + ')">' +
        '<line x1="' + CX + '" y1="' + CY + '" x2="' + (CX + R_ARC + 4) + '" y2="' + CY + '" stroke="var(--ink, #1A1412)" stroke-width="2.6" stroke-linecap="round"/>' +
        '<circle cx="' + (CX + R_ARC) + '" cy="' + CY + '" r="5.5" fill="var(--gold, #D98B26)" stroke="#FFFDF9" stroke-width="1.8"/>' +
        '<circle cx="' + CX + '" cy="' + CY + '" r="5" fill="var(--accent, #B85A28)" stroke="#FFFDF9" stroke-width="1.6"/>' +
      '</g>' +
      '<rect x="70" y="162" width="100" height="38" rx="9" fill="var(--surface, #FFFDF9)" stroke="var(--line, #D8C8B6)" stroke-width="1.2"/>' +
      '<text class="bt-gs-svg-mmss" x="120" y="179" text-anchor="middle" font-size="14" font-weight="800" fill="var(--ink, #1A1412)">00:00</text>' +
      '<text class="bt-gs-svg-temp" x="120" y="194" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--ink-secondary, #5C493B)">140 \u00B0F</text>' +
      '</svg>';

    var svgEl = svgWrap.firstElementChild;
    var needleG = svgEl.querySelector('.bt-gs-needle');
    var mmssSvgTxt = svgEl.querySelector('.bt-gs-svg-mmss');
    var tempSvgTxt = svgEl.querySelector('.bt-gs-svg-temp');
    var stageBadge = shDom('span', { class: 'bt-ep-badge bt-ep-verified', text: 'SWEET SIP WINDOW (140 \u00B0F)' });
    var regTemp = shDom('span', { class: 'bt-num', style: 'font-size:1.05rem;font-weight:700', text: '140 \u00B0F' });
    var regStageDetail = shDom('p', { class: 'bt-subcopy', style: 'font-size:0.8rem', text: '' });

    var scrubbing = false;
    var lastLiveState = null;
    function applyVisualState(gs, isScrubPreview) {
      if (!gs) return;
      if (!isScrubPreview) lastLiveState = gs;
      var tc = isFinite(+gs.tempC) ? +gs.tempC : 62.0;
      var tf = gs.tempF != null ? gs.tempF : Math.round(tc * 9 / 5 + 32);
      var deg = tempToDeg(tc);
      if (needleG) needleG.setAttribute('transform', 'rotate(' + deg.toFixed(1) + ' ' + CX + ' ' + CY + ')');
      if (mmssSvgTxt) mmssSvgTxt.textContent = isScrubPreview ? 'PREVIEW' : (gs.secsToGolden > 0 ? (gs.countdownMmSs || '01:00') : 'READY');
      if (tempSvgTxt) tempSvgTxt.textContent = tf + ' \u00B0F';
      regTemp.textContent = tf + ' \u00B0F';
      stageBadge.textContent = isScrubPreview ? ('Preview @ ' + tf + ' \u00B0F') : (tc > 62.5 ? 'Cooling Toward 140 \u00B0F' : tc >= 55 ? 'SWEET SIP READY (131\u2013144 \u00B0F)' : 'Clarity Peak');
      regStageDetail.textContent = gs.zoneLabel || '';
    }
    svgEl.addEventListener('pointerdown', function (ev) {
      scrubbing = true;
      try { svgEl.setPointerCapture(ev.pointerId); } catch (_) {}
      var rect = svgEl.getBoundingClientRect();
      if (!rect.width) return;
      var ang = Math.atan2(((ev.clientY - rect.top) / rect.height) * 236 - CY, ((ev.clientX - rect.left) / rect.width) * 240 - CX) * 180 / Math.PI;
      var pTemp = degToTemp(ang);
      var pTempF = Math.round(pTemp * 9 / 5 + 32);
      applyVisualState({ tempC: pTemp, tempF: pTempF, secsToGolden: 0, zoneLabel: 'Previewing ' + pTempF + ' \u00B0F' }, true);
    });
    svgEl.addEventListener('pointerup', function () { scrubbing = false; if (lastLiveState) applyVisualState(lastLiveState, false); });
    svgEl.addEventListener('pointercancel', function () { scrubbing = false; if (lastLiveState) applyVisualState(lastLiveState, false); });

    var layout = shDom('div', { class: 'bt-horology-layout' },
      svgWrap,
      shDom('div', { class: 'bt-chrono-registers' }, stageBadge, regTemp, regStageDetail,
        shDom('span', { class: 'bt-subcopy', style: 'font-size:0.75rem;opacity:0.8', text: 'Drag around the copper bezel anytime to preview flavor stages from 180 \u00B0F \u2192 100 \u00B0F.' })
      )
    );
    if (cfg.initialState) applyVisualState(cfg.initialState, false);
    return { el: layout, update: function (nextGs) { if (!scrubbing) applyVisualState(nextGs, false); } };
  }

  function cleanChronoPhaseLabel(raw) {
    return String(raw || 'Brew Phase')
      .replace(/degassing bloom/i, 'Wet Grounds (Bloom)')
      .replace(/sweet(?:ness)?\s*pulse\s*\d*/i, 'Main Pour')
      .replace(/(?:final\s*)?balance\s*pulse/i, 'Final Pour');
  }

  function mountChronoCockpit(cfg) {
    cfg = cfg || {};
    var tac = (typeof window !== 'undefined' && window.BTTactile) ? window.BTTactile : null;
    var extFn = (tac && typeof tac.BTChronoDial === 'function')
      ? tac.BTChronoDial
      : (typeof BTChronoDial === 'function' ? BTChronoDial : null);
    var totalSecs = Math.max(15, +cfg.totalSecs || +cfg.totalTargetS || 165);
    var targetWaterG = Math.max(15, +cfg.targetWaterG || 250);
    var rawSteps = Array.isArray(cfg.steps) ? cfg.steps : [];
    var isEsp = !!cfg.isEspresso;
    var cleanPhases = rawSteps.map(function (s, idx) {
      var s0 = s && s.t != null ? +s.t : (idx / Math.max(1, rawSteps.length)) * totalSecs;
      var sNext = (idx + 1 < rawSteps.length && rawSteps[idx + 1] && rawSteps[idx + 1].t != null) ? +rawSteps[idx + 1].t : totalSecs;
      return { label: cleanChronoPhaseLabel(s && (s.label || s.title)), startS: Math.max(0, s0), endS: Math.max(s0 + 1, sNext), waterG: s && s.targetG != null ? +s.targetG : null };
    });

    var dialNode = null;
    var dialUpdater = null;
    if (extFn) {
      try {
        var initM = cfg.initialMetrics || {};
        dialNode = extFn({
          skin: 'cockpit', mode: 'brew', isEspresso: isEsp,
          elapsedS: +initM.elapsedS || 0, totalTargetS: totalSecs, targetWaterG: targetWaterG,
          phases: cleanPhases,
          waves: { thetaA: +initM.thetaA || 0, thetaS: +initM.thetaS || 0, thetaB: +initM.thetaB || 0 }
        });
        if (dialNode && dialNode.nodeType === 1 && typeof dialNode.update === 'function') {
          dialUpdater = function (m) {
            dialNode.update({
              elapsedS: +m.elapsedS || 0, totalTargetS: totalSecs,
              liveWeightG: m.scaleActive ? (+m.weightG || 0) : null,
              ghostWeightG: m.ghostWeightG != null ? +m.ghostWeightG : null,
              targetWaterG: targetWaterG, flowGs: +m.flowGs || 0, pressureBar: +m.pressureBar || 0,
              phaseLabel: m.phaseLabel ? cleanChronoPhaseLabel(m.phaseLabel) : '',
              waves: { thetaA: +m.thetaA || 0, thetaS: +m.thetaS || 0, thetaB: +m.thetaB || 0 }
            });
          };
        }
      } catch (_) { dialNode = null; }
    }
    if (!dialNode) {
      dialNode = shDom('div', { class: 'bt-num', text: '00:00.0' });
    }
    return {
      el: shDom('div', { class: 'bt-chrono-cockpit-stage' }, dialNode),
      update: function (m) { if (dialUpdater) dialUpdater(m || {}); }
    };
  }

  function sayStudio(txt, opts) {
    opts = opts || {};
    var clean = String(txt == null ? '' : txt).trim();
    if (!clean) return;
    if (typeof document !== 'undefined') {
      var vt = document.getElementById('studio-voice-txt');
      if (vt) vt.textContent = '\u201C' + clean.replace(/^[\u201C"]|[\u201D"]$/g, '') + '\u201D';
    }
    if (opts.click) haptic('tick');
    if (opts.speak === true) {
      var btA = (typeof window !== 'undefined' && window.BTAudio) ? window.BTAudio : null;
      if (btA) {
        try {
          if (opts.clipId && typeof btA.speakCue === 'function') btA.speakCue(opts.clipId, Object.assign({ text: clean }, opts));
          else if (typeof btA.speak === 'function') btA.speak(clean, opts);
        } catch (_) {}
      }
    }
  }

  function hasBottomDock() {
    if (typeof document === 'undefined') return false;
    var dock = document.getElementById('bottom-dock');
    if (!dock || dock.hidden) return false;
    var cs = (typeof window !== 'undefined' && window.getComputedStyle) ? window.getComputedStyle(dock) : null;
    if (cs && (cs.display === 'none' || cs.visibility === 'hidden')) return false;
    return dock.getClientRects().length > 0;
  }

  function svgEl(tag, attrs, kids) {
    var el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v == null || v === false) return;
        if (k === 'text') el.textContent = String(v);
        else el.setAttribute(k, String(v));
      });
    }
    if (Array.isArray(kids)) {
      kids.forEach(function (kid) {
        if (kid && kid.nodeType) el.appendChild(kid);
      });
    }
    return el;
  }

  var _scrubRegistry = [];
  var _scrubDocBound = false;
  var _activeDocScrub = null;
  var _didDocScrubSuppressClick = false;
  var _lastDirectScrubTs = 0;

  function ensureDocScrubEdgeListeners() {
    if (_scrubDocBound || typeof document === 'undefined') return;
    _scrubDocBound = true;
    function findEdgeScrubEntry(ev) {
      if (!ev || !ev.target || typeof ev.target.closest !== 'function') return null;
      if (ev.target.closest('button, a, input, textarea, select, [role="button"], [data-bt-scrub]')) return null;
      var best = null;
      var bestDist = Infinity;
      var keep = [];
      for (var i = 0; i < _scrubRegistry.length; i++) {
        var entry = _scrubRegistry[i];
        if (!entry || !entry.el) continue;
        if (entry.el.isConnected) {
          entry.wasConnected = true;
          keep.push(entry);
        } else if (!entry.wasConnected) {
          keep.push(entry);
          continue;
        } else {
          continue;
        }
        if (entry.el.closest && entry.el.closest('[hidden]')) continue;
        try {
          var cs = getComputedStyle(entry.el);
          if (cs && (cs.display === 'none' || cs.visibility === 'hidden')) continue;
        } catch (_) {}
        var r = entry.el.getBoundingClientRect();
        if (!r || r.width <= 0 || r.height <= 0) continue;
        var cardSel = '.kraft-stitched, .bt-card-sculpted, .bt-tc-well, .bt-studio-card';
        var tgtCard = ev.target.closest ? ev.target.closest(cardSel) : null;
        var entryCard = entry.el.closest ? entry.el.closest(cardSel) : null;
        var sameCard = !!(tgtCard && entryCard && tgtCard === entryCard);
        if (!ev.target.contains(entry.el) && !sameCard) continue;
        if (ev.clientX < r.left - 3 || ev.clientX > r.right + 3 || ev.clientY < r.top - 3 || ev.clientY > r.bottom + 3) continue;
        var dx = ev.clientX < r.left ? (r.left - ev.clientX) : (ev.clientX > r.right ? (ev.clientX - r.right) : 0);
        var dy = ev.clientY < r.top ? (r.top - ev.clientY) : (ev.clientY > r.bottom ? (ev.clientY - r.bottom) : 0);
        var dist = dx + dy;
        if (dist < bestDist) {
          bestDist = dist;
          best = entry;
        }
      }
      _scrubRegistry = keep;
      return best;
    }
    document.addEventListener('pointerdown', function (ev) {
      if (_activeDocScrub) return;
      if (ev.button != null && ev.button !== 0 && ev.pointerType === 'mouse') return;
      var hit = findEdgeScrubEntry(ev);
      if (!hit) return;
      var pid = ev.pointerId != null ? ev.pointerId : 'mouse';
      _activeDocScrub = { entry: hit, pid: pid };
      _didDocScrubSuppressClick = true;
      var pt = hit.calcNorm(ev);
      hit.onMove(pt.nx, pt.ny, ev, true);
    });
    document.addEventListener('pointermove', function (ev) {
      if (!_activeDocScrub) return;
      if (ev.pointerId != null && _activeDocScrub.pid !== 'mouse' && ev.pointerId !== _activeDocScrub.pid) return;
      var pt = _activeDocScrub.entry.calcNorm(ev);
      _activeDocScrub.entry.onMove(pt.nx, pt.ny, ev, false);
    });
    function finishDocScrub(ev) {
      if (!_activeDocScrub) return;
      if (ev && ev.pointerId != null && _activeDocScrub.pid !== 'mouse' && ev.pointerId !== _activeDocScrub.pid) return;
      var cur = _activeDocScrub;
      _activeDocScrub = null;
      var pt = ev ? cur.entry.calcNorm(ev) : null;
      if (typeof cur.entry.onEnd === 'function') {
        cur.entry.onEnd(pt ? pt.nx : 0, pt ? pt.ny : 0, ev);
      }
    }
    document.addEventListener('pointerup', finishDocScrub);
    document.addEventListener('pointercancel', finishDocScrub);
    document.addEventListener('click', function (ev) {
      if (_didDocScrubSuppressClick) { _didDocScrubSuppressClick = false; return; }
      if (Date.now() - _lastDirectScrubTs < 50) return;
      var hit = findEdgeScrubEntry(ev);
      if (!hit) return;
      var pt = hit.calcNorm(ev);
      hit.onMove(pt.nx, pt.ny, ev, true);
      if (typeof hit.onEnd === 'function') hit.onEnd(pt.nx, pt.ny, ev);
    });
  }

  function bindPointerScrub(svgElNode, onMove, onEnd) {
    if (!svgElNode || typeof onMove !== 'function') return svgElNode;
    try { svgElNode.style.touchAction = 'none'; } catch (_) {}
    try { svgElNode.setAttribute('data-bt-scrub', '1'); } catch (_) {}
    ensureDocScrubEdgeListeners();
    var activePid = null;
    var didPointerScrub = false;
    function calcNorm(ev) {
      var r = svgElNode.getBoundingClientRect();
      var w = Math.max(1, r.width);
      var h = Math.max(1, r.height);
      var nx = Math.max(0, Math.min(1, (ev.clientX - r.left) / w));
      var ny = Math.max(0, Math.min(1, (ev.clientY - r.top) / h));
      return { nx: nx, ny: ny, rect: r };
    }
    _scrubRegistry.push({ el: svgElNode, onMove: onMove, onEnd: onEnd, calcNorm: calcNorm, wasConnected: !!svgElNode.isConnected });
    svgElNode.addEventListener('pointerdown', function (ev) {
      if (ev.button != null && ev.button !== 0 && ev.pointerType === 'mouse') return;
      activePid = ev.pointerId != null ? ev.pointerId : 'mouse';
      didPointerScrub = true;
      _lastDirectScrubTs = Date.now();
      try { if (svgElNode.setPointerCapture && ev.pointerId != null) svgElNode.setPointerCapture(ev.pointerId); } catch (_) {}
      var pt = calcNorm(ev);
      onMove(pt.nx, pt.ny, ev, true);
    });
    svgElNode.addEventListener('pointermove', function (ev) {
      if (activePid == null) return;
      if (ev.pointerId != null && activePid !== 'mouse' && ev.pointerId !== activePid) return;
      var pt = calcNorm(ev);
      onMove(pt.nx, pt.ny, ev, false);
    });
    function finishPtr(ev) {
      if (activePid == null) return;
      if (ev && ev.pointerId != null && activePid !== 'mouse' && ev.pointerId !== activePid) return;
      _lastDirectScrubTs = Date.now();
      var pt = ev ? calcNorm(ev) : null;
      try { if (ev && svgElNode.releasePointerCapture && ev.pointerId != null) svgElNode.releasePointerCapture(ev.pointerId); } catch (_) {}
      activePid = null;
      if (typeof onEnd === 'function') onEnd(pt ? pt.nx : 0, pt ? pt.ny : 0, ev);
    }
    svgElNode.addEventListener('pointerup', finishPtr);
    svgElNode.addEventListener('pointercancel', finishPtr);
    svgElNode.addEventListener('click', function (ev) {
      if (didPointerScrub) { didPointerScrub = false; return; }
      var pt = calcNorm(ev);
      onMove(pt.nx, pt.ny, ev, true);
      if (typeof onEnd === 'function') onEnd(pt.nx, pt.ny, ev);
    });
    return svgElNode;
  }

  return {
    ROAST_STOPS: ROAST_STOPS,
    CANON_METHODS_23: CANON_METHODS_23,
    VESSELS_5: VESSELS_5,
    h: shDom,
    esc: safeEsc,
    stripEmojis: stripEmojis,
    haptic: haptic,
    sayStudio: sayStudio,
    hasBottomDock: hasBottomDock,
    svgEl: svgEl,
    bindPointerScrub: bindPointerScrub,
    iconEl: iconEl,
    brewerIconEl: brewerIconEl,
    getShell: getShell,
    getApp: getApp,
    getState: getState,
    saveDraftSafe: saveDraftSafe,
    notifyChromeSafe: notifyChromeSafe,
    rerenderSafe: rerenderSafe,
    toastSafe: toastSafe,
    navGo: navGo,
    openSheetSafe: openSheetSafe,
    closeSheetSafe: closeSheetSafe,
    registerSheetSafe: registerSheetSafe,
    registerTabSafe: registerTabSafe,
    registerRouteSafe: registerRouteSafe,
    getMethods23: getMethods23,
    getFilters16: getFilters16,
    getGrinders48: getGrinders48,
    roastColorFor: roastColorFor,
    isoDaysAgo: isoDaysAgo,
    daysSinceIso: daysSinceIso,
    boilingPointAtM: boilingPointAtM,
    getHistoryObjs: getHistoryObjs,
    getPriceList: getPriceList,
    savePriceList: savePriceList,
    normCoffeeIdentity: normCoffeeIdentity,
    isMeaningfulBeanVal: isMeaningfulBeanVal,
    getCoffeesVaultListSafe: getCoffeesVaultListSafe,
    findMatchingVaultRecord: findMatchingVaultRecord,
    upsertStep1CoffeeToVault: upsertStep1CoffeeToVault,
    buildUnifiedCoffeesSafe: buildUnifiedCoffeesSafe,
    openPrecisionPad: openPrecisionPad,
    makeVernierOrDrum: makeVernierOrDrum,
    epistemicBadgeEl: epistemicBadgeEl,
    wrapScienceLens: wrapScienceLens,
    explainerPill: explainerPill,
    computeGoldenSipState: computeGoldenSipState,
    mountGoldenSipClock: mountGoldenSipClock,
    mountChronoCockpit: mountChronoCockpit,
    mountLivingPrismCockpit: mountChronoCockpit,
    mountChronoDial: mountChronoCockpit
  };
})();

if (typeof window !== 'undefined') {
  window.BTBrewCellarShared = BTBrewCellarShared;
}

/* ==========================================================================
   PART 2: COFFEE ENTRY ENGINE, `SCAN_PROMPT_V6`, FUZZY `didYouMean`,
   12 QUICK ARCHETYPES, STEP 1 STUDIO, `BTMyCoffeesVault` & `Facts in 4 Parts`
   ========================================================================== */
(function () {
  var S = BTBrewCellarShared;

  function cleanCoffeeMetaStr(v) {
    if (v == null) return '';
    var s = String(v).trim();
    if (!s) return '';
    var low = s.toLowerCase();
    if (low === '--' || low === '\u2014' || low === '-' || low === 'undefined' || low === 'null' || low === 'nan' || low === 'unknown' || low === 'n/a') {
      return '';
    }
    return s;
  }

  function computeCoffeeCupsLeftMeta(rec, fallbackDoseG) {
    if (!rec || typeof rec !== 'object') return null;
    var bag = rec.openBag;
    var rawRem = null;
    var isTrackedRemaining = true;
    if (bag && bag.rem_g != null && bag.rem_g !== '' && isFinite(+bag.rem_g)) {
      rawRem = +bag.rem_g;
    } else if (rec.remaining_g != null && rec.remaining_g !== '' && isFinite(+rec.remaining_g)) {
      rawRem = +rec.remaining_g;
    } else if (bag && bag.grams != null && +bag.grams > 0 && isFinite(+bag.grams)) {
      rawRem = +bag.grams;
    } else if (rec.bag_weight_g != null && +rec.bag_weight_g > 0 && isFinite(+rec.bag_weight_g)) {
      rawRem = +rec.bag_weight_g;
      isTrackedRemaining = false;
    } else if (bag && bag.size != null && +bag.size > 0 && (!bag.unit || bag.unit === 'g') && isFinite(+bag.size)) {
      rawRem = +bag.size;
      isTrackedRemaining = false;
    }
    if (rawRem == null || !isFinite(rawRem) || rawRem < 0) return null;
    var remG = Math.max(0, Math.round(rawRem * 10) / 10);
    var doseRef = Math.max(1, +(fallbackDoseG || (rec.lastBrew && rec.lastBrew.brew_dose_g) || 15));
    var isEmpty = isTrackedRemaining && remG <= 0.4;
    var cupsLeft = isEmpty ? 0 : Math.floor(remG / doseRef);
    var isLow = isTrackedRemaining && !isEmpty && remG < doseRef * 2;
    var remDisp = Math.round(remG);
    var cupsTxt = isTrackedRemaining
      ? ('~' + cupsLeft + (cupsLeft === 1 ? ' cup left' : ' cups left'))
      : ('~' + cupsLeft + (cupsLeft === 1 ? ' cup' : ' cups'));
    return {
      remG: remG,
      doseRef: doseRef,
      cupsLeft: cupsLeft,
      isEmpty: isEmpty,
      isLow: isLow,
      shortLabel: isEmpty ? 'Empty' : (remDisp + 'g \u00B7 ' + cupsTxt),
      longLabel: isEmpty ? '0 g left \u00B7 Empty' : (remDisp + ' g \u00B7 ' + cupsTxt)
    };
  }

  /* -------------------- 1. 12 Quick Specialty Archetypes -------------------- */
  var QUICK_ARCHETYPES_12 = [
    {
      id: 'eth-washed',
      title: 'Bright Ethiopian Washed',
      sub: 'Yirgacheffe · Light · Washed · 2,000m',
      roastColor: '#AD6D34',
      data: { name: 'Ethiopian Washed Landrace', origin: 'Yirgacheffe, Ethiopia', region: 'Yirgacheffe', roast: 'light', process: 'washed', elevation_m: 2000, elevText: '2000 masl', density: 'high', varietal: '74110, Ethiopian Heirloom', species: 'arabica', decaf: '', decaf_process: '', bean_agtron: 78, ground_agtron: 86, bag_notes: 'Jasmine, Bergamot, White Peach, Lemon Tea' }
    },
    {
      id: 'fruity-nat',
      title: 'Fruity Natural',
      sub: 'Guji · Light · Natural · 2,100m',
      roastColor: '#AD6D34',
      data: { name: 'Ethiopian Sun-Dried Natural', origin: 'Guji, Ethiopia', region: 'Guji', roast: 'light', process: 'natural', elevation_m: 2100, elevText: '2100 masl', density: 'high', varietal: 'Ethiopian Heirloom', species: 'arabica', decaf: '', decaf_process: '', bean_agtron: 75, ground_agtron: 83, bag_notes: 'Blueberry, Strawberry, Milk Chocolate' }
    },
    {
      id: 'col-pb',
      title: 'Sweet Colombia Pink Bourbon',
      sub: 'Huila · Light · Washed · 1,850m',
      roastColor: '#AD6D34',
      data: { name: 'Huila Pink Bourbon', origin: 'Huila, Colombia', region: 'Huila', roast: 'light', process: 'washed', elevation_m: 1850, elevText: '1850 masl', density: 'high', varietal: 'Pink Bourbon', species: 'arabica', decaf: '', decaf_process: '', bean_agtron: 76, ground_agtron: 84, bag_notes: 'Sweet Orange, Honeysuckle, White Peach, Cane Sugar' }
    },
    {
      id: 'floral-gesha',
      title: 'Floral Gesha',
      sub: 'Boquete · Very Light · Washed · 1,750m',
      roastColor: '#C88A4B',
      data: { name: 'Panama Boquete Gesha', origin: 'Boquete, Panama', region: 'Boquete', roast: 'ultra-light', process: 'washed', elevation_m: 1750, elevText: '1750 masl', density: 'high', varietal: 'Gesha', species: 'arabica', decaf: '', decaf_process: '', bean_agtron: 88, ground_agtron: 95, bag_notes: 'Jasmine, Bergamot, White Peach, Honey' }
    },
    {
      id: 'classic-med',
      title: 'Balanced Classic Medium',
      sub: 'Guatemala · Medium · Washed · 1,650m',
      roastColor: '#693917',
      data: { name: 'Antigua Classic Balanced', origin: 'Antigua, Guatemala', region: 'Antigua', roast: 'medium', process: 'washed', elevation_m: 1650, elevText: '1650 masl', density: 'high', varietal: 'Bourbon, Caturra', species: 'arabica', decaf: '', decaf_process: '', bean_agtron: 57, ground_agtron: 63, bag_notes: 'Caramel, Milk Chocolate, Roasted Almond, Sweet Orange' }
    },
    {
      id: 'choc-esp',
      title: 'Rich Chocolate Espresso',
      sub: 'Brazil Cerrado · Med-Dark · Natural',
      roastColor: '#47250F',
      data: { name: 'Cerrado Espresso Reserve', origin: 'Cerrado, Brazil', region: 'Cerrado', roast: 'medium-dark', process: 'natural', elevation_m: 1150, elevText: '1150 masl', density: 'low', varietal: 'Yellow Bourbon, Catuai', species: 'arabica', decaf: '', decaf_process: '', bean_agtron: 46, ground_agtron: 51, bag_notes: 'Dark Cocoa, Roasted Almond, Brown Sugar, Caramel' }
    },
    {
      id: 'honey-proc',
      title: 'Honey Process',
      sub: 'Costa Rica Tarrazu · Med-Light · Red Honey',
      roastColor: '#8B5022',
      data: { name: 'Tarrazu Red Honey', origin: 'Tarrazu, Costa Rica', region: 'Tarrazu', roast: 'medium-light', process: 'red-honey', process_sub: 'red-honey', elevation_m: 1700, elevText: '1700 masl', density: 'high', varietal: 'Caturra, Catuai', species: 'arabica', decaf: '', decaf_process: '', bean_agtron: 68, ground_agtron: 75, bag_notes: 'Honey, White Peach, Sweet Orange, Roasted Almond' }
    },
    {
      id: 'funky-anaer',
      title: 'Funky Anaerobic',
      sub: 'Colombia Cauca · Light · Anaerobic · 1,850m',
      roastColor: '#AD6D34',
      data: { name: 'Cauca Anaerobic Ferment', origin: 'Cauca, Colombia', region: 'Cauca', roast: 'light', process: 'anaerobic', elevation_m: 1850, elevText: '1850 masl', density: 'high', varietal: 'Castillo, Caturra', species: 'arabica', decaf: '', decaf_process: '', bean_agtron: 74, ground_agtron: 82, bag_notes: 'Tropical Fruit, Strawberry, Spiced Wine' }
    },
    {
      id: 'swiss-decaf',
      title: 'Clean Swiss Water Decaf',
      sub: 'Colombia · Medium · Swiss Water Decaf',
      roastColor: '#693917',
      data: { name: 'Huila Swiss Water Decaf', origin: 'Huila, Colombia', region: 'Huila', roast: 'medium', process: 'washed', elevation_m: 1700, elevText: '1700 masl', density: 'high', varietal: 'Caturra, Castillo', species: 'arabica', decaf: 'yes', decaf_process: 'swiss', bean_agtron: 56, ground_agtron: 62, bag_notes: 'Milk Chocolate, Caramel, Sweet Orange' }
    },
    {
      id: 'half-caf',
      title: 'Half-Caf',
      sub: '50/50 Colombia & Ethiopia · Med-Light',
      roastColor: '#8B5022',
      data: { name: '50/50 Half-Caf Blend', origin: 'Colombia, Ethiopia', blend: 'blend', roast: 'medium-light', process: 'washed', elevation_m: 1800, elevText: '1800 masl', density: 'high', varietal: 'Caturra, Ethiopian Heirloom', species: 'arabica', decaf: 'half-caf', decaf_process: 'half-caf', bean_agtron: 66, ground_agtron: 73, bag_notes: 'Caramel, Sweet Orange, Milk Chocolate, Honey' }
    },
    {
      id: 'dark-trad',
      title: 'Dark Traditional',
      sub: 'Sumatra Gayo · Dark · Wet-Hulled',
      roastColor: '#2B1609',
      data: { name: 'Sumatra Gayo Dark Roast', origin: 'Aceh Gayo, Indonesia', region: 'Sumatra Gayo', roast: 'dark', process: 'wet-hulled', elevation_m: 1350, elevText: '1350 masl', density: 'mid', varietal: 'Typica, Catimor', species: 'arabica', decaf: '', decaf_process: '', bean_agtron: 36, ground_agtron: 40, bag_notes: 'Dark Cocoa, Sweet Spice, Brown Sugar' }
    },
    {
      id: 'supermarket-rescue',
      title: 'Supermarket Rescue',
      sub: 'Store Shelf Bag · Med-Dark · No Roast Date',
      roastColor: '#47250F',
      data: { name: 'Supermarket Everyday Bag', origin: 'Latin America Blend', blend: 'blend', roast: 'medium-dark', process: 'washed', elevation_m: 1200, elevText: '1200 masl', density: 'mid', varietal: 'Bourbon, Caturra', species: 'arabica', decaf: '', decaf_process: '', roast_date: '', dateUnsure: 'yes', bean_agtron: 48, ground_agtron: 53, bag_notes: 'Roasted Almond, Dark Cocoa, Caramel' }
    }
  ];

  var POPULAR_ORIGINS_12 = [
    'Ethiopia', 'Colombia', 'Kenya', 'Panama', 'Costa Rica', 'Guatemala',
    'Brazil', 'Rwanda', 'Honduras', 'Peru', 'Indonesia', 'Yemen'
  ];

  var FALLBACK_ORIGINS_52 = [
    'Colombia', 'Ethiopia', 'Kenya', 'Brazil', 'Guatemala', 'Costa Rica', 'Panama', 'Indonesia',
    'Rwanda', 'Burundi', 'Honduras', 'El Salvador', 'Nicaragua', 'Peru', 'Mexico', 'Yemen',
    'Ecuador', 'Bolivia', 'Papua New Guinea', 'India', 'Vietnam', 'China', 'Uganda', 'Tanzania',
    'DR Congo', 'Malawi', 'Zambia', 'Cameroon', 'Ivory Coast', 'Madagascar', 'Hawaii', 'Jamaica',
    'Puerto Rico', 'Dominican Republic', 'Cuba', 'Haiti', 'Venezuela', 'Thailand', 'Myanmar', 'Laos',
    'Philippines', 'Timor-Leste', 'Taiwan', 'Nepal', 'Australia', 'Galapagos', 'La Reunion', 'St Helena',
    'Zimbabwe', 'Angola', 'Togo', 'Sri Lanka'
  ];

  var SUBREGIONS_BY_COUNTRY = {
    'Ethiopia': ['Yirgacheffe', 'Guji', 'Sidama', 'Gedeb', 'Worka', 'Limu', 'Harrar'],
    'Colombia': ['Huila', 'Cauca', 'Narino', 'Tolima', 'Antioquia', 'Quindio'],
    'Kenya': ['Nyeri', 'Kirinyaga', 'Kiambu', 'Muranga', 'Embu'],
    'Panama': ['Boquete', 'Volcan', 'Renacimiento'],
    'Costa Rica': ['Tarrazu', 'West Valley', 'Central Valley', 'Tres Rios', 'Brunca'],
    'Guatemala': ['Antigua', 'Huehuetenango', 'Acatenango', 'Atitlan', 'Coban'],
    'Brazil': ['Cerrado', 'Sul de Minas', 'Mogiana', 'Mantiqueira'],
    'Rwanda': ['Nyamasheke', 'Huye', 'Gakenke', 'Karongi'],
    'Burundi': ['Kayanza', 'Ngozi', 'Muyinga'],
    'Honduras': ['Santa Barbara', 'Copan', 'Marcala', 'Ocotepeque'],
    'El Salvador': ['Santa Ana', 'Apaneca', 'Chalatenango'],
    'Peru': ['Cajamarca', 'Cusco', 'Amazonas', 'Puno'],
    'Indonesia': ['Sumatra Gayo', 'Java', 'Sulawesi Toraja', 'Bali Kintamani', 'Flores'],
    'Yemen': ['Haraz', 'Bani Matar', 'Hayma'],
    'Mexico': ['Chiapas', 'Oaxaca', 'Veracruz'],
    'China': ['Yunnan Pu\'er', 'Baoshan', 'Mengsian'],
    'Hawaii': ['Kona', 'Ka\'u', 'Maui']
  };

  var POPULAR_VARIETALS_12 = [
    'Ethiopian Heirloom', 'Pink Bourbon', 'Gesha', 'Bourbon', 'Caturra', 'SL28',
    'SL34', 'Castillo', 'Catuai', 'Pacamara', 'Sidra', 'Chiroso'
  ];

  var FALLBACK_VARIETALS_72 = [
    'Ethiopian Heirloom', 'Gesha', 'Pink Bourbon', 'Bourbon', 'Red Bourbon', 'Yellow Bourbon', 'Orange Bourbon',
    'Typica', 'Typica Mejorado', 'Caturra', 'Catuai', 'Red Catuai', 'Yellow Catuai', 'SL28', 'SL34', 'SL14',
    'Castillo', 'Colombia', 'Cenicafe 1', 'Pacamara', 'Maragogipe', 'Maracaturra', 'Sidra', 'Chiroso', 'Wush Wush',
    'Sudan Rume', 'Yemenia', '74110', '74112', '74158', '74114', 'Kurume', 'Dega', 'Wolisho', 'Villa Sarchi',
    'Mundo Novo', 'Pacas', 'Pache', 'Tabi', 'Parainema', 'Centroamericano (H1)', 'Starmaya', 'Milenio', 'Casiopea',
    'Marsellesa', 'Obata', 'Catucai', 'Icatu', 'Anacafe 14', 'Tekisic', 'Java', 'Mokka', 'Laurina', 'Aramosa',
    'Blue Mountain', 'Kona Typica', 'Mibirizi', 'Jackson', 'Arusha', 'Kent', 'S795', 'SL9', 'Ruiru 11', 'Batian',
    'K7', 'Catimor', 'Sarchimor', 'IHCAFE 90', 'Lempira', 'Komasti', 'Ateng', 'Fine Robusta', 'Eugenioides'
  ];

  var WCR_FLAVOR_CHIPS = [
    'Jasmine', 'Bergamot', 'White Peach', 'Blueberry', 'Strawberry', 'Blackcurrant',
    'Sweet Orange', 'Tropical Fruit', 'Honey', 'Caramel', 'Brown Sugar',
    'Milk Chocolate', 'Dark Cocoa', 'Roasted Almond', 'Sweet Spice'
  ];

  var ROASTER_WORD_ALIASES = [
    { lbl: 'Nordic / Cinnamon → Very Light', roast: 'ultra-light' },
    { lbl: 'Filter / City- → Light', roast: 'light' },
    { lbl: 'Omni / City → Med-Light', roast: 'medium-light' },
    { lbl: 'City+ / Balanced → Medium', roast: 'medium' },
    { lbl: 'Full City / Espresso → Med-Dark', roast: 'medium-dark' },
    { lbl: 'Vienna / French → Dark', roast: 'dark' }
  ];

  /* -------------------- 2. `SCAN_PROMPT_V6` & `parseScanReplyV6` -------------------- */
  var SCAN_PROMPT_V6_BODY =
    'You are extracting verifiable specialty coffee specifications for BeanTelligence v8.\n' +
    'Step 1 (Official Web Lookup): Search the official roaster product page (and published importer/farm spec sheet if linked) ONLY for this exact coffee from this exact roaster. Never guess.\n' +
    'Step 2 (Strict Unknown Sentinel): If any field cannot be verified from official sources, set it to "Unknown" (or null) and add its key name to "unclear".\n' +
    'CRITICAL RULE ON ROAST DATE: Fill "roast_date" ("YYYY-MM-DD") STRICTLY if printed on your physical bag. NEVER invent or infer "roast_date" from the web (set to "Unknown" or null).\n' +
    'Reply with ONLY one valid JSON object matching this exact schema (use "Unknown" or null when unavailable):\n' +
    '{\n' +
    '  "coffee_name": string|null,\n' +
    '  "roaster": string|null,\n' +
    '  "roaster_location": string|null,\n' +
    '  "is_blend": boolean|null,\n' +
    '  "blend_components": [{"origin_country": string, "varietal": string|null, "process": string|null, "pct": number|null}]|null,\n' +
    '  "species": "arabica"|"robusta"|"liberica"|"excelsa"|"eugenioides"|"stenophylla"|"blend"|null,\n' +
    '  "varietals": string[],\n' +
    '  "origin_country": string|null,\n' +
    '  "origin_region": string|null,\n' +
    '  "farm_or_station": string|null,\n' +
    '  "producer": string|null,\n' +
    '  "elevation_masl": number|null,\n' +
    '  "harvest_year": string|null,\n' +
    '  "estimated_density": "very-high"|"high"|"medium"|"low"|null,\n' +
    '  "process_category": "washed"|"natural"|"white-honey"|"yellow-honey"|"red-honey"|"black-honey"|"wet-hulled"|"anaerobic"|"carbonic-maceration"|"thermal-shock"|"yeast-koji"|"co-ferment"|"blend"|"unknown"|null,\n' +
    '  "process_details": string|null,\n' +
    '  "decaf": boolean|"half-caf"|null,\n' +
    '  "decaf_process": "ea"|"swiss"|"mountain"|"co2"|"mc"|"unknown"|null,\n' +
    '  "roast_level": "ultra-light"|"light"|"medium-light"|"medium"|"medium-dark"|"dark"|null,\n' +
    '  "roaster_roast_label": string|null,\n' +
    '  "agtron_gourmet": number|null,\n' +
    '  "recommended_rest_days": number|null,\n' +
    '  "roast_date": "YYYY-MM-DD"|null,\n' +
    '  "tasting_notes": string[],\n' +
    '  "cup_profile": {"acidity": string|null, "sweetness": string|null, "body": string|null}|null,\n' +
    '  "roaster_brew_guide": {"method": string|null, "dose_g": number|null, "water_g": number|null, "ratio": number|null, "temp_c": number|null, "temp_f": number|null, "time_sec": number|null, "grind_note": string|null, "notes": string|null}|null,\n' +
    '  "bag_weight_g": number|null,\n' +
    '  "price": number|null,\n' +
    '  "currency": string|null,\n' +
    '  "from_bag_photo": string[],\n' +
    '  "from_official_web": string[],\n' +
    '  "source_urls": string[],\n' +
    '  "unclear": string[]\n' +
    '}';

  function buildScanPromptV6Safe(query) {
    var q = String(query || '').trim();
    if (typeof window !== 'undefined' && typeof window.buildScanPromptV6 === 'function' && window.buildScanPromptV6 !== buildScanPromptV6Safe) {
      try {
        var ext = window.buildScanPromptV6(q);
        if (typeof ext === 'string' && ext.length > 120) {
          if (q && ext.indexOf(q) < 0) return 'Target Coffee to Research: ' + q + '\n\n' + ext;
          return ext;
        }
      } catch (_) {}
    }
    var head = q
      ? ('Target Coffee to Research: ' + q + '\n\n')
      : 'Target Coffee to Research: [Attach bag photo(s) or type Roaster + Coffee Name above]\n\n';
    return head + SCAN_PROMPT_V6_BODY;
  }

  function isPromptEchoText(raw) {
    var t = String(raw || '').trim();
    if (!t) return false;
    return /You are extracting verifiable specialty coffee|You are filling in the specialty coffee profile|Strict Unknown Sentinel|CRITICAL RULE ON ROAST DATE|Reply with ONLY one valid JSON object/i.test(t) &&
      /string\|null/.test(t);
  }

  function extractBalancedJson(rawText) {
    var t = String(rawText || '').trim();
    if (!t) return null;
    t = t.replace(/```(?:json)?/gi, '').replace(/[\u201C\u201D]/g, '"').replace(/[\u2018\u2019]/g, "'");
    var candidates = [];
    for (var i = 0; i < t.length; i++) {
      if (t[i] !== '{') continue;
      var depth = 0, inStr = false, esc = false;
      for (var j = i; j < t.length; j++) {
        var ch = t[j];
        if (inStr) {
          if (esc) esc = false;
          else if (ch === '\\') esc = true;
          else if (ch === '"') inStr = false;
        } else {
          if (ch === '"') inStr = true;
          else if (ch === '{') depth++;
          else if (ch === '}') {
            depth--;
            if (depth === 0) {
              candidates.push(t.slice(i, j + 1));
              break;
            }
          }
        }
      }
    }
    var keysWant = ['coffee_name', 'roaster', 'origin_country', 'origin', 'varietals', 'varietal', 'process_category', 'process', 'roast_level', 'tasting_notes'];
    var fallback = null;
    for (var k = 0; k < candidates.length; k++) {
      var cleaned = candidates[k].replace(/,\s*([}\]])/g, '$1');
      try {
        var o = JSON.parse(cleaned);
        if (o && typeof o === 'object' && !Array.isArray(o)) {
          var matchWanted = keysWant.some(function (wk) { return Object.prototype.hasOwnProperty.call(o, wk); });
          if (matchWanted) return o;
          if (!fallback) fallback = o;
        }
      } catch (_) {}
    }
    return fallback;
  }

  function parseScanReplyV6Safe(rawText) {
    var txt = String(rawText || '').trim();
    if (!txt) return null;
    if (isPromptEchoText(txt)) return { _isPromptEcho: true };
    /* Guard bare URLs so user gets clear guidance instead of regex noise */
    if (/^https?:\/\/\S+$/i.test(txt)) return null;

    /* 1. Handle BT6: / #bt6= / BT-code: / bt1: shared recipe/coffee codes */
    if (/^(?:BT-code:|bt1:|BT6:|#?bt6=)/i.test(txt)) {
      try {
        var bs = (typeof window !== 'undefined' && window.BTBrewStudio) ? window.BTBrewStudio : null;
        var decodeFn = bs && (bs.decodeSharedBrew || bs.decodeAnySharedBrew);
        if (typeof decodeFn === 'function') {
          var dec6 = decodeFn(txt);
          var c6 = dec6 && (dec6.coffee || dec6.bean);
          if (c6 && typeof c6 === 'object') {
            return Object.assign({ _sourceKind: 'share_code' }, c6);
          }
        }
        var inn = (typeof window !== 'undefined' && window.BTInnovate) ? window.BTInnovate : null;
        if (inn && typeof inn.decodeAndLocalizePassport === 'function') {
          var loc = inn.decodeAndLocalizePassport(txt, S.getApp().prefs);
          if (loc && loc.bean) return Object.assign({ _sourceKind: 'share_code' }, loc.bean);
        }
        if (typeof decodeShareCode === 'function') {
          var dec = decodeShareCode(txt);
          if (dec && (dec.coffee || dec.name || dec.coffee_name)) return Object.assign({ _sourceKind: 'share_code' }, dec.coffee || dec);
        }
        if (typeof shareRead === 'function') {
          var sr = shareRead(txt);
          if (sr && sr.coffee) return Object.assign({ _sourceKind: 'share_code' }, sr.coffee);
        }
      } catch (_) {}
    }

    /* 2. Prefer core/05 parseScanReplyV6 if present */
    if (typeof window !== 'undefined' && typeof window.parseScanReplyV6 === 'function' && window.parseScanReplyV6 !== parseScanReplyV6Safe) {
      try {
        var resV6 = window.parseScanReplyV6(txt);
        if (resV6 && typeof resV6 === 'object') {
          var outV6 = Object.assign({ _sourceKind: 'ai_json' }, resV6);
          if (resV6.fields && typeof resV6.fields === 'object') {
            if (resV6.fields.elevation_m && outV6.elevation_masl == null && outV6.elevation_m == null) {
              outV6.elevation_m = resV6.fields.elevation_m;
            }
            if (resV6.fields.bag_weight_g && outV6.bag_weight_g == null) {
              outV6.bag_weight_g = resV6.fields.bag_weight_g;
            }
          }
          if (resV6._rejectedWebRoastDate) outV6._rejectedWebRoastDate = resV6._rejectedWebRoastDate;
          return outV6;
        }
      } catch (_) {}
    }

    /* 3. Balanced-brace JSON object extractor */
    var jsonObj = extractBalancedJson(txt);
    if (!jsonObj && typeof parseScanReplyV2 === 'function') {
      try { jsonObj = parseScanReplyV2(txt); } catch (_) {}
    }
    if (jsonObj && typeof jsonObj === 'object') {
      return Object.assign({ _sourceKind: 'ai_json' }, jsonObj);
    }
    /* Guard truncated/malformed JSON so user gets a clear JSON error instead of broken prose guesses */
    var strippedFence = txt.replace(/^```(?:json)?\s*/i, '').trim();
    if (strippedFence.charAt(0) === '{') return null;

    /* 4. Multi-line prose / bag label OCR fallback */
    if (typeof parseCoffeeTextV3 === 'function') {
      try {
        var p3 = parseCoffeeTextV3(txt);
        if (p3 && p3.ok && p3.fields && Object.keys(p3.fields).length) {
          return Object.assign({ _sourceKind: 'parsed_text' }, p3.fields);
        }
      } catch (_) {}
    }
    return null;
  }

  function normRoastKey(raw, agtronNum) {
    var s = String(raw || '').toLowerCase().trim();
    if (s) {
      if (/ultra|very\s*light|nordic|cinnamon/.test(s)) return 'ultra-light';
      if (/med.*light|omni|^city$/.test(s)) return 'medium-light';
      if (/med.*dark|full\s*city/.test(s)) return 'medium-dark';
      if (/\blight\b|filter/.test(s)) return 'light';
      if (/\bdark\b|french|vienna|italian/.test(s)) return 'dark';
      if (/\bmedium\b|city\+/.test(s)) return 'medium';
    }
    var ag = parseFloat(agtronNum);
    if (isFinite(ag) && ag > 0) {
      if (ag >= 86) return 'ultra-light';
      if (ag >= 74) return 'light';
      if (ag >= 63) return 'medium-light';
      if (ag >= 52) return 'medium';
      if (ag >= 42) return 'medium-dark';
      return 'dark';
    }
    return '';
  }

  function normProcessKey(raw) {
    var s = String(raw || '').toLowerCase().trim();
    if (!s || s === 'unknown' || s === 'null') return '';
    if (/thermal[-\s]?shock/.test(s)) return 'thermal-shock';
    if (/co[-\s]?ferm|infused/.test(s)) return 'co-ferment';
    if (/yeast|koji|inoculat/.test(s)) return 'yeast-koji';
    if (/carbonic/.test(s)) return 'carbonic';
    if (/anaerob/.test(s)) return 'anaerobic';
    if (/white[-\s]?honey/.test(s)) return 'white-honey';
    if (/yellow[-\s]?honey/.test(s)) return 'yellow-honey';
    if (/red[-\s]?honey/.test(s)) return 'red-honey';
    if (/black[-\s]?honey/.test(s)) return 'black-honey';
    if (/honey|pulped[-\s]?natural|semi[-\s]?washed/.test(s)) return 'honey';
    if (/wet[-\s]?hull|giling/.test(s)) return 'wet-hulled';
    if (/natural|dry/.test(s)) return 'natural';
    if (/wash|wet/.test(s)) return 'washed';
    return '';
  }

  function normIsoDate(raw) {
    if (!raw) return '';
    var cand = '';
    if (typeof isoDate === 'function') {
      try {
        var d0 = isoDate(raw);
        if (d0) cand = String(d0).trim().slice(0, 10);
      } catch (_) {}
    }
    if (!cand) {
      var m = String(raw).trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
      if (m) cand = m[1] + '-' + m[2] + '-' + m[3];
    }
    var pm = cand.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!pm) return '';
    var yr = parseInt(pm[1], 10), mo = parseInt(pm[2], 10), dy = parseInt(pm[3], 10);
    if (yr < 2000 || mo < 1 || mo > 12 || dy < 1 || dy > 31) return '';
    var dt = new Date(Date.UTC(yr, mo - 1, dy));
    if (dt.getUTCFullYear() !== yr || (dt.getUTCMonth() + 1) !== mo || dt.getUTCDate() !== dy) return '';
    /* Reject future dates (> 1 day ahead of UTC now for timezone slack) */
    if (dt.getTime() > Date.now() + 86400000) return '';
    return cand;
  }

  function currencySymbol(code) {
    var c = String(code || 'USD').toUpperCase().trim();
    if (c === 'EUR' || c === '€') return '€';
    if (c === 'GBP' || c === '£') return '£';
    if (c === 'CAD' || c === 'AUD') return c + '$';
    if (c === 'JPY' || c === '¥') return '¥';
    return '$';
  }

  /* Sync bag price & weight into canonical `PRICES_KEY` ledger without duplicates */
  function syncBagPriceToLedger(c) {
    if (!c || !(c.name && String(c.name).trim())) return false;
    var hasPrice = isFinite(+c.price) && +c.price > 0;
    var hasWeight = isFinite(+c.bag_weight_g) && +c.bag_weight_g > 0;
    if (!hasPrice && !hasWeight) return false;

    var list = S.getPriceList().slice();
    var nameLow = String(c.name).trim().toLowerCase();
    var roastLow = String(c.roaster || '').trim().toLowerCase();
    var sizeG = hasWeight ? Math.round(+c.bag_weight_g) : 250;
    var sym = currencySymbol(c.currency);

    var existIdx = -1;
    for (var i = 0; i < list.length; i++) {
      var b = list[i];
      if (!b || b.finished) continue;
      if (String(b.coffee || '').trim().toLowerCase() === nameLow &&
          (!roastLow || !b.roaster || String(b.roaster).trim().toLowerCase() === roastLow)) {
        existIdx = i;
        break;
      }
    }

    var prevBag = existIdx >= 0 ? (list[existIdx] || {}) : {};
    var cleanNotes = String(c.bag_notes || c.notes || prevBag.bag_notes || prevBag.notes || '').trim();
    var cleanElev = (isFinite(+c.elevation_m) && +c.elevation_m > 0) ? Math.round(+c.elevation_m) : (prevBag.elevation_m || '');
    var record = {
      kind: 'bag',
      coffee_id: c.id || prevBag.coffee_id || '',
      coffee: String(c.name).trim(),
      roaster: String(c.roaster || prevBag.roaster || '').trim(),
      origin: (c.origin && String(c.origin).toLowerCase() !== 'unknown') ? c.origin : (prevBag.origin || ''),
      region: c.region || prevBag.region || '',
      process: (c.process && String(c.process).toLowerCase() !== 'unknown') ? c.process : (prevBag.process || ''),
      varietal: c.varietal || prevBag.varietal || '',
      elevation_m: cleanElev,
      bag_notes: cleanNotes,
      notes: cleanNotes,
      sym: sym,
      currency: String(c.currency || prevBag.currency || 'USD').toUpperCase(),
      price: hasPrice ? Math.round(+c.price * 100) / 100 : (existIdx >= 0 && +prevBag.price > 0 ? +prevBag.price : 20),
      size: sizeG,
      rem_g: existIdx >= 0 && prevBag.rem_g != null ? +prevBag.rem_g : sizeG,
      unit: 'g',
      date: existIdx >= 0 && prevBag.date ? prevBag.date : S.isoDaysAgo(0),
      roast: c.roast_date || (existIdx >= 0 ? (prevBag.roast || '') : ''),
      rdate: c.roast_date || (existIdx >= 0 ? (prevBag.rdate || prevBag.roast || '') : ''),
      rlevel: (c.roast && c.roast !== 'unknown') ? c.roast : (prevBag.rlevel || 'light')
    };

    if (existIdx >= 0) list[existIdx] = Object.assign({}, list[existIdx], record);
    else list.unshift(record);
    S.savePriceList(list);
    return true;
  }

  function isAiUnknownToken(val) {
    if (val == null) return true;
    if (Array.isArray(val)) return val.length === 0 || val.every(isAiUnknownToken);
    var s = String(val).trim();
    if (!s) return true;
    return /^(unknown|not\s*found|not\s*listed|not\s*specified|n\/a|na|none|null|unlisted|unspecified|unclear|--|-)$/i.test(s);
  }

  /* Build Per-Field Checkbox Review Model from Parsed `SCAN_PROMPT_V6` / v2 / Text */
  function mapScanToReviewItemsV6(d, curCoffee) {
    d = (d && typeof d === 'object') ? d : {};
    curCoffee = curCoffee || {};
    var srcKind = d._sourceKind || 'ai_json';
    var photoArr = Array.isArray(d.from_bag_photo) ? d.from_bag_photo.map(function (x) { return String(x || '').toLowerCase().trim(); }) : [];
    var webArr = Array.isArray(d.from_official_web) ? d.from_official_web : (Array.isArray(d.from_web) ? d.from_web : []);
    webArr = webArr.map(function (x) { return String(x || '').toLowerCase().trim(); });

    function provFor(rawKeys) {
      if (srcKind === 'share_code') return 'code';
      if (srcKind === 'parsed_text') return 'text';
      var ks = Array.isArray(rawKeys) ? rawKeys : [rawKeys];
      for (var i = 0; i < ks.length; i++) {
        if (photoArr.indexOf(ks[i]) >= 0) return 'photo';
      }
      for (var j = 0; j < ks.length; j++) {
        if (webArr.indexOf(ks[j]) >= 0) return 'web';
      }
      return 'ai';
    }

    var rows = [];
    function pushField(id, label, displayVal, patchObj, rawKeys, extra) {
      if (displayVal == null || String(displayVal).trim() === '') return;
      extra = extra || {};
      var curVal = extra.curVal != null ? String(extra.curVal).trim() : '';
      var dispStr = S.stripEmojis(String(displayVal).trim());
      var replaces = (curVal && curVal.toLowerCase() !== dispStr.toLowerCase()) ? curVal : '';
      rows.push({
        id: id,
        label: label,
        display: dispStr,
        patch: patchObj,
        provenance: extra.provenance || provFor(rawKeys),
        checked: extra.checked !== false,
        replaces: replaces,
        warn: extra.warn || ''
      });
    }

    var rawNameVal = d.coffee_name !== undefined ? d.coffee_name : d.name;
    var cName = isAiUnknownToken(rawNameVal) ? '' : String(rawNameVal).trim();
    if (cName) {
      pushField('name', 'Coffee Name', cName, { name: cName, nameUnsure: '' }, ['coffee_name', 'name'], { curVal: curCoffee.name });
    } else if (d.coffee_name !== undefined || d.name !== undefined) {
      pushField('name', 'Coffee Name', 'Unknown (Marked Unlabeled)', { name: '', nameUnsure: 'yes' }, ['coffee_name', 'name']);
    }

    var rawRoasterVal = d.roaster !== undefined ? d.roaster : d.brand;
    var cRoaster = isAiUnknownToken(rawRoasterVal) ? '' : String(rawRoasterVal).trim();
    var rLoc = !isAiUnknownToken(d.roaster_location) ? String(d.roaster_location).trim() : '';
    if (cRoaster) {
      pushField('roaster', 'Roaster', cRoaster + (rLoc ? ' (' + rLoc + ')' : ''), {
        roaster: cRoaster,
        roaster_location: rLoc || curCoffee.roaster_location || '',
        roasterUnsure: '',
        nameUnsure: ''
      }, ['roaster'], { curVal: curCoffee.roaster });
    } else if (d.roaster !== undefined || d.brand !== undefined) {
      pushField('roaster', 'Roaster', 'Unknown (Left blank cleanly)', { roaster: '', roasterUnsure: 'yes' }, ['roaster']);
    }

    var origCountry = !isAiUnknownToken(d.origin_country) ? String(d.origin_country).trim() : '';
    var origRegion = !isAiUnknownToken(d.origin_region || d.region) ? String(d.origin_region || d.region).trim() : '';
    var rawDirectOrig = !isAiUnknownToken(d.origin) ? String(d.origin).trim() : '';
    var fullOrigin = rawDirectOrig
      || [origRegion, (origCountry && origRegion.toLowerCase().indexOf(origCountry.toLowerCase()) < 0) ? origCountry : ''].filter(Boolean).join(', ');
    if (fullOrigin) {
      pushField('origin', 'Origin & Region', fullOrigin, {
        origin: fullOrigin,
        region: origRegion || curCoffee.region || '',
        originUnsure: '',
        origin_unknown: ''
      }, ['origin_country', 'origin_region', 'origin'], { curVal: curCoffee.origin });
    } else if (d.origin !== undefined || d.origin_country !== undefined || d.origin_region !== undefined) {
      pushField('origin', 'Origin & Region', 'Unknown (Marked Not on Bag)', {
        origin: '',
        region: '',
        originUnsure: 'yes',
        origin_unknown: 'yes'
      }, ['origin_country', 'origin_region', 'origin']);
    }

    if (d.is_blend != null || (Array.isArray(d.blend_components) && d.blend_components.length)) {
      var isBl = !!d.is_blend || (Array.isArray(d.blend_components) && d.blend_components.length > 1);
      var compTxt = Array.isArray(d.blend_components) && d.blend_components.length
        ? d.blend_components.map(function (bc) {
            return [bc.origin_country, bc.varietal, bc.process, bc.pct ? bc.pct + '%' : ''].filter(function (tok) { return tok && !isAiUnknownToken(tok); }).join(' ');
          }).filter(Boolean).join(' + ')
        : (isBl ? 'Multi-Component Blend' : 'Single Origin Lot');
      pushField('blend', 'Lot Type', compTxt || (isBl ? 'Multi-Component Blend' : 'Single Origin Lot'), {
        blend: isBl ? 'blend' : 'single',
        blend_components: Array.isArray(d.blend_components) ? d.blend_components : null
      }, ['is_blend', 'blend_components']);
    }

    var farmProd = [!isAiUnknownToken(d.farm_or_station) ? d.farm_or_station : '', !isAiUnknownToken(d.producer) ? d.producer : '', (!isAiUnknownToken(d.harvest_year) ? ('Harvest ' + d.harvest_year) : '')].filter(Boolean).join(' · ');
    if (farmProd) {
      pushField('producer', 'Farm / Station & Producer', farmProd, {
        farm_or_station: !isAiUnknownToken(d.farm_or_station) ? String(d.farm_or_station).trim() : '',
        producer: !isAiUnknownToken(d.producer) ? String(d.producer).trim() : '',
        harvest_year: !isAiUnknownToken(d.harvest_year) ? String(d.harvest_year).trim() : ''
      }, ['farm_or_station', 'producer', 'harvest_year'], { curVal: curCoffee.producer });
    }

    var varList = Array.isArray(d.varietals) ? d.varietals.filter(function (v) { return !isAiUnknownToken(v); }).join(', ')
      : (Array.isArray(d.varietal) ? d.varietal.filter(function (v) { return !isAiUnknownToken(v); }).join(', ') : (!isAiUnknownToken(d.varietal || d.variety) ? String(d.varietal || d.variety).trim() : ''));
    if (varList) {
      pushField('varietal', 'Varietals', varList, { varietal: String(varList).trim(), varietalUnsure: '' }, ['varietals', 'varietal'], { curVal: curCoffee.varietal });
    } else if (d.varietals !== undefined || d.varietal !== undefined || d.variety !== undefined) {
      pushField('varietal', 'Varietals', 'Unknown (Marked Not on Bag)', { varietal: '', varietalUnsure: 'yes' }, ['varietals', 'varietal']);
    }

    if (d.species && String(d.species).toLowerCase() !== 'null') {
      var spLow = String(d.species).toLowerCase();
      var spVal = /robusta|canephora/.test(spLow) ? 'robusta'
        : /liberica/.test(spLow) ? 'liberica'
        : /excelsa|dewevrei/.test(spLow) ? 'excelsa'
        : /eugenioides/.test(spLow) ? 'eugenioides'
        : /stenophylla/.test(spLow) ? 'stenophylla'
        : /blend/.test(spLow) ? 'blend_ar' : 'arabica';
      if (spVal !== 'arabica' || curCoffee.species !== 'arabica') {
        pushField('species', 'Species', spVal.toUpperCase(), { species: spVal }, ['species'], { curVal: curCoffee.species });
      }
    }

    var elevNum = NaN;
    if (typeof d.elevation_masl === 'number' && isFinite(d.elevation_masl)) {
      elevNum = Math.round(d.elevation_masl);
    } else if (typeof d.elevation_m === 'number' && isFinite(d.elevation_m)) {
      elevNum = Math.round(d.elevation_m);
    } else {
      var rawElevStr = String(d.elevation_masl || d.elevation_m || d.elevation || d.altitude || '').trim();
      if (rawElevStr) {
        var elevMatches = rawElevStr.match(/\d{1,3}(?:,\d{3})+|\d+(?:\.\d+)?/g);
        if (elevMatches && elevMatches.length) {
          var elevNums = elevMatches.map(function (tok) { return parseFloat(tok.replace(/,/g, '')); }).filter(function (n) { return isFinite(n) && n > 0; });
          if (elevNums.length) {
            var elevVal = elevNums.length >= 2 ? ((elevNums[0] + elevNums[1]) / 2) : elevNums[0];
            if (/\b(?:ft|feet|foot)\b|'/i.test(rawElevStr)) {
              elevVal = elevVal * 0.3048;
            }
            elevNum = Math.round(elevVal);
          }
        }
      }
    }
    var densRaw = d.estimated_density && String(d.estimated_density).toLowerCase() !== 'null' ? String(d.estimated_density).toLowerCase() : '';
    if ((isFinite(elevNum) && elevNum >= 100 && elevNum <= 3500) || (densRaw && !isAiUnknownToken(densRaw))) {
      var densCalc = densRaw === 'very-high' ? 'very-high' : densRaw === 'high' ? 'high' : densRaw === 'low' ? 'low' : densRaw === 'medium' ? 'mid'
        : (isFinite(elevNum) ? (elevNum >= 1950 ? 'very-high' : elevNum >= 1600 ? 'high' : elevNum >= 1200 ? 'mid' : 'low') : '');
      var elevDisp = (isFinite(elevNum) ? (elevNum + ' masl (' + Math.round(elevNum * 3.28084) + ' ft)') : '') + (densCalc ? ' · ' + densCalc.toUpperCase() + ' density' : '');
      pushField('elevation', 'Elevation & Density', elevDisp.replace(/^\s*·\s*/, ''), {
        elevation_m: isFinite(elevNum) ? elevNum : (curCoffee.elevation_m || ''),
        elevText: isFinite(elevNum) ? (elevNum + ' masl') : (curCoffee.elevText || ''),
        density: densCalc || curCoffee.density || '',
        elevUnsure: '',
        elev_unknown: ''
      }, ['elevation_masl', 'estimated_density', 'elevation'], { curVal: curCoffee.elevation_m ? (curCoffee.elevation_m + ' masl') : '' });
    } else if (d.elevation_masl !== undefined || d.elevation_m !== undefined || d.elevation !== undefined || d.estimated_density !== undefined) {
      pushField('elevation', 'Elevation & Density', 'Unknown (Marked Not on Bag)', {
        elevation_m: '',
        elevText: '',
        density: 'unknown',
        elevUnsure: 'yes',
        elev_unknown: 'yes'
      }, ['elevation_masl', 'estimated_density', 'elevation']);
    }

    var procTokens = [d.process_category, d.process, d.process_details].filter(function (v) { return !isAiUnknownToken(v); });
    var procRaw = procTokens.join(' — ');
    var procNorm = normProcessKey(d.process_category || d.process || d.process_details);
    if (procNorm || (!isAiUnknownToken(d.process_details) && d.process_details)) {
      var pPatch = { processUnsure: '', process_unknown: '' };
      if (procNorm) {
        pPatch.process = procNorm;
        if (procNorm.indexOf('-honey') > 0) pPatch.process_sub = procNorm;
      }
      if (!isAiUnknownToken(d.process_details)) pPatch.process_details = String(d.process_details).trim();
      pushField('process', 'Process & Fermentation', procRaw || procNorm, pPatch, ['process_category', 'process', 'process_details'], { curVal: curCoffee.process });
    } else if (d.process_category !== undefined || d.process !== undefined) {
      pushField('process', 'Process & Fermentation', 'Unknown (Marked Not on Bag)', {
        process: 'unknown',
        process_sub: '',
        process_details: '',
        processUnsure: 'yes',
        process_unknown: 'yes'
      }, ['process_category', 'process', 'process_details']);
    }

    var rawDpClean = String(d.decaf_process == null ? '' : d.decaf_process).trim().toLowerCase();
    var hasValidDecafProc = !!(rawDpClean && !/^(null|none|unknown|n\/a|na|false|no|regular|caffeinated|-|--)$/.test(rawDpClean));
    var isExplicitDecaf = (d.decaf === true || d.decaf === 'yes' || d.decaf === 'half-caf' || (d.decaf !== false && hasValidDecafProc));
    if (isExplicitDecaf) {
      var dpStr = String(hasValidDecafProc ? rawDpClean : (d.decaf === 'half-caf' ? 'half-caf' : '')).toLowerCase();
      var dpVal = /half/.test(dpStr) || d.decaf === 'half-caf' ? 'half-caf'
        : /ea|sugar|ethyl/.test(dpStr) ? 'ea'
        : /swiss|swp/.test(dpStr) ? 'swiss'
        : /mountain|mwp/.test(dpStr) ? 'mountain'
        : /co2/.test(dpStr) ? 'co2'
        : /mc|methylene/.test(dpStr) ? 'mc' : 'ea';
      var decVal = dpVal === 'half-caf' ? 'half-caf' : 'yes';
      pushField('decaf', 'Caffeine / Decaf', (decVal === 'half-caf' ? 'Half-Caf (50%)' : 'Decaf') + ' · ' + dpVal.toUpperCase(), {
        decaf: decVal,
        decaf_process: dpVal
      }, ['decaf', 'decaf_process'], { curVal: curCoffee.decaf });
    }

    var agNum = parseFloat(d.agtron_gourmet != null ? d.agtron_gourmet : d.agtron);
    var rLabelClean = !isAiUnknownToken(d.roaster_roast_label) ? String(d.roaster_roast_label).trim() : '';
    var rKey = normRoastKey(!isAiUnknownToken(d.roast_level) ? d.roast_level : rLabelClean, agNum);
    if (rKey || isFinite(agNum)) {
      var rStop = S.ROAST_STOPS.find(function (x) { return x.key === rKey; });
      var rDisp = (rStop ? rStop.label : rKey) +
        (rLabelClean ? ' ("' + rLabelClean + '")' : '') +
        (isFinite(agNum) ? ' · Agtron ' + agNum : '');
      var rPatch = { roastUnsure: '', roast_unknown: '' };
      if (rKey) rPatch.roast = rKey;
      if (rLabelClean) rPatch.roaster_roast_label = rLabelClean;
      if (isFinite(agNum) && agNum >= 20 && agNum <= 115) {
        rPatch.ground_agtron = agNum;
        rPatch.bean_agtron = Math.round((agNum - 7.0) * 10) / 10;
      }
      pushField('roast', 'Roast Level', rDisp, rPatch, ['roast_level', 'roaster_roast_label', 'agtron_gourmet'], { curVal: curCoffee.roast });
    } else if (d.roast_level !== undefined || d.roaster_roast_label !== undefined) {
      pushField('roast', 'Roast Level', 'Unknown (Marked Not on Bag)', {
        roast: 'unknown',
        roastUnsure: 'yes',
        roast_unknown: 'yes'
      }, ['roast_level', 'roaster_roast_label']);
    }

    if (d.recommended_rest_days != null) {
      var restNum = NaN;
      if (typeof d.recommended_rest_days === 'number' && isFinite(d.recommended_rest_days)) {
        restNum = Math.round(d.recommended_rest_days);
      } else if (typeof d.recommended_rest_days === 'object') {
        var filtRest = d.recommended_rest_days.filter != null ? d.recommended_rest_days.filter : d.recommended_rest_days.espresso;
        var objNums = String(filtRest == null ? '' : filtRest).match(/\d+(?:\.\d+)?/g);
        if (objNums && objNums.length >= 2) restNum = Math.round((+objNums[0] + +objNums[1]) / 2);
        else if (objNums && objNums.length === 1) restNum = Math.round(+objNums[0]);
      } else {
        var rNums = String(d.recommended_rest_days).match(/\d+(?:\.\d+)?/g);
        if (rNums && rNums.length >= 2) restNum = Math.round((+rNums[0] + +rNums[1]) / 2);
        else if (rNums && rNums.length === 1) restNum = Math.round(+rNums[0]);
      }
      var restDisp = typeof d.recommended_rest_days === 'object'
        ? JSON.stringify(d.recommended_rest_days).replace(/[{"}]/g, '')
        : (d.recommended_rest_days + ' days post-roast');
      if (isFinite(restNum) && restNum >= 0 && restNum <= 90) {
        pushField('rest_days', 'Roaster Recommended Rest', restDisp, {
          recommended_rest_days: restNum
        }, ['recommended_rest_days']);
      }
    }

    var rDateRaw = d.roast_date || d._rejectedWebRoastDate;
    var rDateIso = isAiUnknownToken(rDateRaw) ? '' : normIsoDate(rDateRaw);
    if (rDateIso) {
      var dateFromWebOnly = !!d._rejectedWebRoastDate || (webArr.indexOf('roast_date') >= 0);
      var dateProvenance = dateFromWebOnly ? 'web' : (srcKind === 'parsed_text' ? 'text' : (srcKind === 'share_code' ? 'code' : 'ai'));
      var datePreChecked = srcKind === 'parsed_text' || srcKind === 'share_code' || !dateFromWebOnly;
      pushField('roast_date', 'Roast Date', rDateIso, {
        roast_date: rDateIso,
        dateUnsure: '',
        date_unknown: ''
      }, ['roast_date'], {
        provenance: dateProvenance,
        checked: datePreChecked,
        curVal: curCoffee.roast_date,
        warn: !datePreChecked ? 'Verify roast_date against your physical bag stamp before applying.' : ''
      });
    } else if (d.roast_date !== undefined) {
      pushField('roast_date', 'Roast Date', 'Unknown (Safe 35s bloom baseline)', {
        roast_date: '',
        dateUnsure: 'yes',
        date_unknown: 'yes'
      }, ['roast_date']);
    }

    var notesListClean = Array.isArray(d.tasting_notes)
      ? d.tasting_notes.filter(function (v) { return !isAiUnknownToken(v); }).map(function (v) { return String(v).trim(); }).filter(Boolean)
      : (!isAiUnknownToken(d.tasting_notes || d.bag_notes) ? [String(d.tasting_notes || d.bag_notes).trim()] : []);
    var notesArr = notesListClean.join(', ');
    if (notesArr) {
      pushField('bag_notes', 'Tasting Notes', notesArr, {
        bag_notes: notesArr,
        notesUnsure: '',
        notes_unknown: '',
        cup_profile: d.cup_profile || null
      }, ['tasting_notes', 'cup_profile'], { curVal: curCoffee.bag_notes });
    } else if (d.tasting_notes !== undefined || d.bag_notes !== undefined) {
      pushField('bag_notes', 'Tasting Notes', 'Unknown (Marked Not Listed)', {
        bag_notes: '',
        notes: '',
        notesUnsure: 'yes',
        notes_unknown: 'yes'
      }, ['tasting_notes']);
    }

    if (d.roaster_brew_guide && typeof d.roaster_brew_guide === 'object') {
      var rg = d.roaster_brew_guide;
      var hasRg = rg.dose_g || rg.water_g || rg.ratio || rg.temp_c || rg.temp_f || rg.time_sec || rg.notes;
      if (hasRg) {
        var rgParts = [
          rg.method || 'Filter',
          rg.dose_g ? (rg.dose_g + 'g dose') : '',
          rg.water_g ? (rg.water_g + 'g water') : '',
          rg.ratio ? ('1:' + rg.ratio) : '',
          rg.temp_f ? (rg.temp_f + ' \u00B0F') : (rg.temp_c ? (Math.round(rg.temp_c * 9 / 5 + 32) + ' \u00B0F') : ''),
          rg.time_sec ? (Math.floor(rg.time_sec / 60) + ':' + String(Math.round(rg.time_sec % 60)).padStart(2, '0')) : ''
        ].filter(Boolean).join(' · ');
        pushField('roaster_guide', 'Roaster Brew Guide (Step 3 1-Tap Pill)', rgParts || rg.notes, {
          roasterGuide: rg,
          roaster_brew_guide: rg
        }, ['roaster_brew_guide']);
      }
    }

    var parsedWeightG = 0;
    if (isFinite(+d.bag_weight_g) && +d.bag_weight_g > 0) {
      parsedWeightG = Math.round(+d.bag_weight_g);
    } else {
      var rawWeightStr = String(d.bag_weight || d.weight || d.bag_weight_g || d.net_weight || d.size || '').trim();
      if (rawWeightStr) {
        var wm = /([\d.,]+)\s*(oz|ounce|ounces|lb|lbs|pound|pounds|kg|kilo|g|grams?)?/i.exec(rawWeightStr);
        if (wm) {
          var wVal = parseFloat(String(wm[1]).replace(/,/g, ''));
          var wUnit = String(wm[2] || '').toLowerCase();
          if (isFinite(wVal) && wVal > 0) {
            if (/^oz|ounce/.test(wUnit)) parsedWeightG = Math.round(wVal * 28.3495);
            else if (/^lb|pound/.test(wUnit)) parsedWeightG = Math.round(wVal * 453.592);
            else if (/^kg|kilo/.test(wUnit)) parsedWeightG = Math.round(wVal * 1000);
            else if (/^g|gram/.test(wUnit) || wVal >= 30) parsedWeightG = Math.round(wVal);
          }
        }
      }
    }
    var hasBagEcon = (isFinite(+d.price) && +d.price > 0) || parsedWeightG > 0;
    if (hasBagEcon) {
      var curCode = String(d.currency || 'USD').toUpperCase();
      var econDisp = [
        isFinite(+d.price) && +d.price > 0 ? (currencySymbol(curCode) + (+d.price).toFixed(2) + ' ' + curCode) : '',
        parsedWeightG > 0 ? (parsedWeightG + ' g bag') : ''
      ].filter(Boolean).join(' / ');
      pushField('bag_econ', 'Bag Price & Weight (Auto-Syncs Cellar Ledger)', econDisp, {
        price: isFinite(+d.price) && +d.price > 0 ? +d.price : '',
        bag_weight_g: parsedWeightG > 0 ? parsedWeightG : '',
        currency: curCode,
        _syncPriceLedger: true
      }, ['price', 'bag_weight_g', 'bag_weight', 'weight', 'currency']);
    }

    var urls = Array.isArray(d.source_urls) ? d.source_urls : (Array.isArray(d.sources) ? d.sources : []);
    urls = urls.filter(function (u) { return typeof u === 'string' && /^https?:\/\//i.test(u.trim()); }).slice(0, 5);
    var unclear = Array.isArray(d.unclear) ? d.unclear.map(function (u) { return String(u || '').trim(); }).filter(Boolean) : [];

    return {
      items: rows,
      unclear: unclear,
      sourceUrls: urls,
      fromBagPhoto: photoArr,
      fromOfficialWeb: webArr,
      sourceKind: srcKind
    };
  }

  /* -------------------- 3. Bounded Levenshtein & `didYouMean` Helpers -------------------- */
  function levDist(a, b) {
    a = String(a || '').toLowerCase().trim();
    b = String(b || '').toLowerCase().trim();
    if (a === b) return 0;
    if (!a.length) return b.length;
    if (!b.length) return a.length;
    var v0 = new Array(b.length + 1);
    var v1 = new Array(b.length + 1);
    for (var i = 0; i <= b.length; i++) v0[i] = i;
    for (var r = 0; r < a.length; r++) {
      v1[0] = r + 1;
      for (var c = 0; c < b.length; c++) {
        var cost = a[r] === b[c] ? 0 : 1;
        v1[c + 1] = Math.min(v1[c] + 1, v0[c + 1] + 1, v0[c] + cost);
      }
      var tmp = v0; v0 = v1; v1 = tmp;
    }
    return v0[b.length];
  }

  function getAllOriginNames52() {
    if (typeof ORIGINS !== 'undefined' && Array.isArray(ORIGINS) && ORIGINS.length >= 20) {
      var names = ORIGINS.filter(function (o) { return o && o.name && o.key !== 'africa'; }).map(function (o) { return o.name; });
      if (typeof COFFEE_COUNTRIES !== 'undefined' && Array.isArray(COFFEE_COUNTRIES)) {
        COFFEE_COUNTRIES.forEach(function (cc) {
          if (cc && cc.name && !cc.general && names.indexOf(cc.name) < 0) names.push(cc.name);
        });
      }
      return names;
    }
    return FALLBACK_ORIGINS_52.slice();
  }

  function getAllVarietalNames72() {
    if (typeof VARIETALS !== 'undefined' && Array.isArray(VARIETALS) && VARIETALS.length >= 40) {
      return VARIETALS.map(function (v) { return v.label || v.name; }).filter(Boolean);
    }
    return FALLBACK_VARIETALS_72.slice();
  }

  function suggestOriginCorrection(typedOrigin, coffeeName) {
    var raw = String(typedOrigin || '').trim();
    var out = { suggestions: [], mismatch: null };
    if (raw && typeof originMismatch === 'function' && coffeeName) {
      try {
        var countryOnly = raw.split(',').pop().trim();
        var mm = originMismatch(countryOnly, coffeeName);
        if (mm && mm.country) out.mismatch = mm;
      } catch (_) {}
    }
    if (!raw || raw.length < 3) return out;
    var all52 = getAllOriginNames52();
    var low = raw.toLowerCase();
    var exact = all52.some(function (n) { return low === n.toLowerCase() || low.indexOf(n.toLowerCase()) >= 0; });
    if (exact) return out;

    if (typeof originSuggest === 'function') {
      try {
        var os = originSuggest(raw);
        if (Array.isArray(os) && os.length) { out.suggestions = os.slice(0, 3); return out; }
      } catch (_) {}
    }
    var scored = [];
    all52.forEach(function (n) {
      var d = levDist(low, n.toLowerCase());
      if (d > 0 && d <= Math.max(2, Math.floor(n.length * 0.34))) scored.push({ n: n, d: d });
    });
    scored.sort(function (a, b) { return a.d - b.d; });
    out.suggestions = scored.slice(0, 3).map(function (x) { return x.n; });
    return out;
  }

  function suggestVarietalCorrection(typedVar) {
    var raw = String(typedVar || '').trim();
    if (!raw || raw.length < 3) return [];
    var parts = raw.split(/[,;/]+/).map(function (s) { return s.trim(); }).filter(Boolean);
    var lastTok = parts[parts.length - 1] || '';
    if (lastTok.length < 3) return [];
    var low = lastTok.toLowerCase();
    if (low === 'geisha') return ['Gesha'];
    var all72 = getAllVarietalNames72();
    var exact = all72.some(function (v) { return v.toLowerCase() === low; });
    if (exact) return [];
    var scored = [];
    all72.forEach(function (v) {
      var d = levDist(low, v.toLowerCase());
      if (d > 0 && d <= Math.max(2, Math.floor(v.length * 0.30))) scored.push({ v: v, d: d });
    });
    scored.sort(function (a, b) { return a.d - b.d; });
    return scored.slice(0, 3).map(function (x) { return x.v; });
  }

  function getActiveLensLevel() {
    try {
      var sh = S.getShell();
      if (sh && sh.BTScienceLens) {
        if (typeof sh.BTScienceLens.level === 'function') return sh.BTScienceLens.level();
        if (typeof sh.BTScienceLens.mode === 'function') {
          var m = sh.BTScienceLens.mode();
          if (m === 'xray' || m === 'scientist' || m === 'expert') return 'scientist';
          if (m === 'surface' || m === 'starter' || m === 'new') return 'starter';
        }
      }
      var a = S.getApp();
      var lv = a && a.prefs && (a.prefs.experienceLens || a.prefs.level);
      if (lv === 'scientist' || lv === 'expert') return 'scientist';
      if (lv === 'starter' || lv === 'new') return 'starter';
    } catch (_) {}
    return 'comfy';
  }

  var _MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var _MONTHS_FULL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var _WEEKDAYS_7 = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

  function parseIsoParts(iso) {
    var m = String(iso || '').trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!m) return null;
    var y = parseInt(m[1], 10), mo = parseInt(m[2], 10), d = parseInt(m[3], 10);
    if (!isFinite(y) || mo < 1 || mo > 12 || d < 1 || d > 31) return null;
    return { y: y, m: mo - 1, d: d, iso: m[1] + '-' + m[2] + '-' + m[3] };
  }

  function makeIsoFromParts(y, mIdx, d) {
    return String(y) + '-' + String(mIdx + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0');
  }

  function formatHumanIsoDate(iso) {
    var p = parseIsoParts(iso);
    if (!p) return '';
    return _MONTHS_SHORT[p.m] + ' ' + p.d + ', ' + p.y;
  }

  function daysBetweenIso(earlierIso, laterIso) {
    var a = parseIsoParts(earlierIso);
    var b = parseIsoParts(laterIso);
    if (!a || !b) return null;
    var t0 = Date.UTC(a.y, a.m, a.d);
    var t1 = Date.UTC(b.y, b.m, b.d);
    return Math.round((t1 - t0) / 86400000);
  }

  function closeOrBackFromCoffeeModal() {
    S.haptic('tick');
    try {
      if (typeof BTSheet !== 'undefined' && BTSheet && typeof BTSheet.isOpen === 'function' && BTSheet.isOpen()) {
        S.closeSheetSafe();
        return;
      }
      var sh = S.getShell();
      if (sh && sh.BTSheet && typeof sh.BTSheet.isOpen === 'function' && sh.BTSheet.isOpen()) {
        S.closeSheetSafe();
        return;
      }
      if (sh && typeof sh.canGoBack === 'function' && sh.canGoBack() && typeof sh.goBack === 'function') {
        sh.goBack();
        return;
      }
    } catch (_) {}
    S.closeSheetSafe();
    S.navGo('coffee');
    S.rerenderSafe();
  }

  function checkIdentityDidYouMean(c, unifiedRecs) {
    var nameStr = String((c && c.name) || '').trim();
    var roastStr = String((c && c.roaster) || '').trim();
    if (!nameStr && !roastStr) return null;
    var known = (unifiedRecs || []).map(function (r) { return { coffee: r.name, roaster: r.roaster, n: r.nCups || 1 }; });
    if (typeof didYouMean === 'function' && known.length) {
      try {
        var dym = didYouMean({ coffee: nameStr, roaster: roastStr }, known);
        if (dym) return dym;
      } catch (_) {}
    }
    if (roastStr.length >= 4 && typeof ROASTER_DIRECTORY !== 'undefined' && Array.isArray(ROASTER_DIRECTORY)) {
      var lowR = roastStr.toLowerCase();
      var exactR = ROASTER_DIRECTORY.some(function (rd) { return rd && String(rd.name || '').toLowerCase() === lowR; });
      if (!exactR) {
        for (var i = 0; i < ROASTER_DIRECTORY.length; i++) {
          var cand = ROASTER_DIRECTORY[i] && ROASTER_DIRECTORY[i].name;
          if (!cand) continue;
          var shortC = cand.replace(/\s+Coffee(?:\s+Roasters|\s+Lab)?$/i, '').trim();
          if (levDist(lowR, cand.toLowerCase()) <= 2 || (shortC.length >= 4 && levDist(lowR, shortC.toLowerCase()) <= 1 && lowR !== shortC.toLowerCase())) {
            return { kind: 'fixRoaster', roaster: cand, fixRoaster: true };
          }
        }
      }
    }
    return null;
  }

  /* -------------------- 4. Bean Rest Window & `-18 °C` Cryo-Freeze Status -------------------- */
  function computeSmrkeFreshnessStatus(c) {
    c = c || {};
    var isSci = getActiveLensLevel() === 'scientist';
    var roast = c.roast || 'light';
    var windows = {
      'ultra-light': { ready: 7, peakEnd: 32, bloomEarly: 50, bloomPeak: 38 },
      'light':       { ready: 5, peakEnd: 26, bloomEarly: 45, bloomPeak: 35 },
      'medium-light':{ ready: 4, peakEnd: 22, bloomEarly: 42, bloomPeak: 32 },
      'medium':      { ready: 3, peakEnd: 18, bloomEarly: 38, bloomPeak: 30 },
      'medium-dark': { ready: 2, peakEnd: 14, bloomEarly: 34, bloomPeak: 28 },
      'dark':        { ready: 1, peakEnd: 10, bloomEarly: 28, bloomPeak: 25 }
    };
    var w = Object.assign({}, windows[roast] || windows.light);
    if (isFinite(+c.recommended_rest_days) && +c.recommended_rest_days > 0) {
      w.ready = Math.round(+c.recommended_rest_days);
      w.peakEnd = Math.max(w.ready + 14, w.peakEnd);
    }

    if (c.dateUnsure === 'yes' || (!c.roast_date && c.is_frozen !== 'yes')) {
      return {
        label: 'Date not on bag · Safe 35s bloom',
        shortState: 'Safe 35s bloom',
        detail: 'Uses a balanced middle rest baseline — zero penalty when your bag omits a roast date.',
        tone: 'is-gold',
        effectiveDays: 10,
        window: w
      };
    }

    var rawDays = S.daysSinceIso(c.roast_date);
    if (rawDays == null) rawDays = 7;

    /* 0 \u00B0F Cryo-Vault slowdown (Ea = 40.1 kJ/mol -> 12.3x slower aging) */
    var effDays = rawDays;
    if (c.is_frozen === 'yes' || c.is_frozen === true) {
      var freezeDaysAgo = S.daysSinceIso(c.frozen_date);
      if (freezeDaysAgo != null && freezeDaysAgo <= rawDays) {
        var preFreeze = Math.max(0, rawDays - freezeDaysAgo);
        effDays = Math.round((preFreeze + freezeDaysAgo / 12.3) * 10) / 10;
      } else {
        effDays = Math.round(Math.min(rawDays, 7) * 10) / 10;
      }
      return {
        label: 'Frozen at 0 \u00B0F · Day ' + Math.round(effDays) + ' Peak Locked',
        shortState: 'Frozen Peak Locked',
        detail: isSci
          ? 'Arrhenius cryo-storage (Ea = 40.1 kJ/mol) slows volatile loss & CO2 aging 12.3x (grind straight from frozen!).'
          : 'Freezing at 0 \u00B0F locks peak flavor & slows bean aging ~12x (you can grind straight from frozen!).',
        tone: 'is-sci',
        effectiveDays: effDays,
        window: w
      };
    }

    if (effDays < w.ready) {
      var waitMore = Math.max(1, Math.ceil(w.ready - effDays));
      return {
        label: 'Day ' + effDays + ' · Rest ' + waitMore + ' more day' + (waitMore === 1 ? '' : 's'),
        shortState: 'Resting · ' + waitMore + 'd to Peak',
        detail: isSci
          ? 'High Smrke Weibull CO2 outgassing — if brewing today, extend bloom to ' + w.bloomEarly + 's with gentle swirl.'
          : 'Freshly roasted beans hold lots of CO2 gas — if brewing today, give a longer ' + w.bloomEarly + 's bloom pour so water soaks in evenly.',
        tone: 'is-warn',
        effectiveDays: effDays,
        window: w
      };
    }
    if (effDays <= w.peakEnd) {
      return {
        label: 'Day ' + effDays + ' · Peak Window',
        shortState: 'Peak Window',
        detail: 'Ideal aroma & sweetness window through Day ' + w.peakEnd + ' (' + w.bloomPeak + 's bloom).',
        tone: 'is-good',
        effectiveDays: effDays,
        window: w
      };
    }
    return {
      label: 'Day ' + effDays + ' · Past Peak Window',
      shortState: 'Gentle Fade',
      detail: 'Lower CO2 gas — Step 3 grinds slightly finer & uses a crisp 25s bloom to boost sweetness.',
      tone: 'is-warn',
      effectiveDays: effDays,
      window: w
    };
  }

  function roastMeterToGourmet(val, scale) {
    var n = parseFloat(val);
    if (!isFinite(n) || n <= 0) return null;
    var sc = String(scale || 'gourmet').toLowerCase();
    if (sc === 'lightells') sc = 'cm100';
    if (typeof window !== 'undefined' && window.BTCoreV6 && window.BTCoreV6.AGTRON && typeof window.BTCoreV6.AGTRON.toGourmet === 'function') {
      try {
        var gCore = window.BTCoreV6.AGTRON.toGourmet(n, sc);
        if (isFinite(gCore) && gCore > 0) return Math.round(gCore * 10) / 10;
      } catch (_) {}
    }
    if (sc === 'commercial') return Math.round(((n / 0.7429) - 1.528) * 10) / 10;
    if (sc === 'tonino') return Math.round((63.0 + (n - 105.0) / 1.48) * 10) / 10;
    return Math.round(n * 10) / 10;
  }

  /* -------------------- 5. Saved Coffee & Fresh Bag Selection Engine -------------------- */
  function formatProvenanceBadge(anchorRow, opts) {
    opts = opts || {};
    if (!anchorRow) return opts.preview ? 'Saved bean profile' : 'Loaded saved bean profile';
    var mk = (typeof resolveMethod === 'function' ? resolveMethod(anchorRow.brew_method) : '') || cleanCoffeeMetaStr(anchorRow.brew_method) || 'v60';
    var mObj = S.getMethods23().find(function (x) { return x.key === mk; });
    var mName = (mObj && mObj.label) || cleanCoffeeMetaStr(anchorRow.brew_method) || 'Hario V60';
    var stars = parseFloat(anchorRow.my_rating_stars);
    var total = parseFloat(anchorRow.total_score);
    var locked = anchorRow.dial_locked === 'yes' || anchorRow.dial_locked === '1';
    if (opts.preview) {
      var parts = [];
      if (locked) parts.push('Gold Locked');
      if (isFinite(stars) && stars > 0) parts.push((Math.round(stars * 10) / 10).toFixed(1) + '/5');
      else if (isFinite(total) && total > 0) parts.push(Math.round(total) + ' pt');
      parts.push(mName);
      return parts.join(' \u00B7 ');
    }
    var scoreTxt = (isFinite(stars) && stars > 0) ? ((Math.round(stars * 10) / 10) + '/5 ') : ((isFinite(total) && total > 0) ? ((Math.round(total * 10) / 10) + ' pt ') : '');
    return 'Loaded your ' + (locked ? 'locked ' : '') + scoreTxt + mName + ' recipe';
  }

  function applySavedCoffeeSelection(rec, extraOpts) {
    if (!rec) return;
    extraOpts = extraOpts || {};
    var a = S.getApp();
    var st = S.getState();
    if (extraOpts.targetBagIndex != null && isFinite(+extraOpts.targetBagIndex) && +extraOpts.targetBagIndex >= 1) {
      var targetIdx = Math.round(+extraOpts.targetBagIndex);
      var compUpdated = setBlendCoffeeBFromRec(rec, targetIdx);
      S.haptic('snap');
      S.saveDraftSafe();
      S.closeSheetSafe();
      if (extraOpts.stayOnCoffee) {
        S.rerenderSafe();
      } else if (extraOpts.targetRoute) {
        S.navGo(extraOpts.targetRoute);
        S.rerenderSafe();
      } else {
        S.rerenderSafe();
      }
      S.toastSafe('Bag ' + (targetIdx + 1) + ': ' + ((compUpdated && compUpdated.name) || rec.name || 'Saved Bag') + ' updated in your coffee mix.');
      return;
    }

    var priorCoffee = a.coffee ? Object.assign({}, a.coffee) : null;
    var priorBlendComps = (priorCoffee && Array.isArray(priorCoffee.blendComponents))
      ? priorCoffee.blendComponents.map(function (bc) { return Object.assign({}, bc); })
      : null;
    var priorBlendStash = (priorCoffee && Array.isArray(priorCoffee._blendStash))
      ? priorCoffee._blendStash.map(function (bc) { return Object.assign({}, bc); })
      : null;
    var priorBlendOn = !!(priorCoffee && priorCoffee.isBlend === true && priorBlendComps && priorBlendComps.length);

    var storage = (typeof window !== 'undefined' && window.BTStorage) ? window.BTStorage : null;
    var selRes = null;
    if (storage && typeof storage.selectSavedCoffee === 'function') {
      try { selRes = storage.selectSavedCoffee(rec, { seedRecipe: true, silent: true }); } catch (_) {}
    }

    var vaultList = S.getCoffeesVaultListSafe();
    var vaultRec = S.findMatchingVaultRecord(rec, vaultList) || {};
    var anchor = (selRes && selRes.anchorRow) || rec.lockedBrew || rec.bestBrew || rec.latestBrew || null;
    var openBag = rec.openBag || null;
    var anchorAd = {};
    if (anchor && anchor.recipe_adaptation_json) {
      try {
        var parsedAd = typeof anchor.recipe_adaptation_json === 'string'
          ? JSON.parse(anchor.recipe_adaptation_json)
          : anchor.recipe_adaptation_json;
        if (parsedAd && typeof parsedAd === 'object') anchorAd = parsedAd;
      } catch (_) {}
    }
    var anchorExtra = (anchorAd.coffee_extra && typeof anchorAd.coffee_extra === 'object') ? anchorAd.coffee_extra : {};

    /* Prefer vaultRec when its edit timestamp is >= rec.updatedAt, otherwise rec -> vaultRec -> anchor -> openBag */
    var preferVault = !!(vaultRec && ((+vaultRec.updatedAt || 0) >= (+rec.updatedAt || 0)));
    var orderedSources = preferVault
      ? [vaultRec, rec, anchor, anchorExtra, anchorAd, openBag]
      : [rec, vaultRec, anchor, anchorExtra, anchorAd, openBag];

    function pickTextField(keys) {
      var kList = Array.isArray(keys) ? keys : [keys];
      for (var si = 0; si < orderedSources.length; si++) {
        var src = orderedSources[si];
        if (!src || typeof src !== 'object') continue;
        for (var ki = 0; ki < kList.length; ki++) {
          var v = src[kList[ki]];
          if (v == null) continue;
          var s = String(v).trim();
          if (s && s.toLowerCase() !== 'unknown') return s;
        }
      }
      return '';
    }
    function pickValField(keys) {
      var kList = Array.isArray(keys) ? keys : [keys];
      for (var si = 0; si < orderedSources.length; si++) {
        var src = orderedSources[si];
        if (!src || typeof src !== 'object') continue;
        for (var ki = 0; ki < kList.length; ki++) {
          var v = src[kList[ki]];
          if (S.isMeaningfulBeanVal(v)) return v;
        }
      }
      return '';
    }
    function pickPosNum(keys) {
      var kList = Array.isArray(keys) ? keys : [keys];
      for (var si = 0; si < orderedSources.length; si++) {
        var src = orderedSources[si];
        if (!src || typeof src !== 'object') continue;
        for (var ki = 0; ki < kList.length; ki++) {
          var n = parseFloat(src[kList[ki]]);
          if (isFinite(n) && n > 0) return n;
        }
      }
      return '';
    }

    var nextC = {};
    nextC.id = pickTextField(['coffee_id', 'id']) || ('cf_' + Date.now());
    nextC.name = pickTextField(['name', 'coffee_name', 'coffee']) || 'Saved Specialty Coffee';
    nextC.roaster = pickTextField('roaster');
    nextC.roaster_location = pickTextField('roaster_location');
    nextC.nameUnsure = '';
    nextC.roasterUnsure = nextC.roaster ? '' : 'yes';

    var rawOrigin = pickTextField('origin');
    if (rawOrigin) {
      nextC.origin = rawOrigin;
      nextC.originUnsure = '';
      nextC.origin_unknown = '';
    } else {
      nextC.origin = '';
      nextC.originUnsure = 'yes';
      nextC.origin_unknown = 'yes';
    }
    nextC.region = pickTextField('region');
    nextC.farm_or_station = pickTextField(['farm_or_station', 'farm']);
    nextC.farm = pickTextField(['farm', 'farm_or_station']) || nextC.farm_or_station;
    nextC.producer = pickTextField('producer');
    nextC.harvest_year = pickTextField('harvest_year');
    nextC.blend = pickTextField('blend');

    var rawProc = pickTextField('process');
    var normP = normProcessKey(rawProc) || rawProc.toLowerCase();
    if (normP && normP !== 'unknown') {
      nextC.process = normP;
      nextC.processUnsure = '';
      nextC.process_unknown = '';
    } else {
      nextC.process = 'unknown';
      nextC.processUnsure = 'yes';
      nextC.process_unknown = 'yes';
    }
    nextC.process_sub = pickTextField('process_sub');
    nextC.process_details = pickTextField('process_details');

    var agGround = pickPosNum('ground_agtron');
    var agBean = pickPosNum('bean_agtron');
    var agAny = pickPosNum('agtron');
    if (agAny !== '') nextC.agtron = agAny;
    if (agBean !== '') nextC.bean_agtron = agBean;
    if (agGround !== '') nextC.ground_agtron = agGround;
    var agScale = pickTextField('agtron_scale');
    nextC.agtron_scale = agScale || 'gourmet';
    var rDelta = pickValField('roast_delta');
    if (rDelta !== '') nextC.roast_delta = rDelta;

    var rawRoast = pickTextField(['roast', 'roast_level', 'rlevel']);
    var normR = normRoastKey(rawRoast, agGround || agAny) || rawRoast.toLowerCase();
    if (normR && normR !== 'unknown') {
      nextC.roast = normR;
      nextC.roastUnsure = '';
      nextC.roast_unknown = '';
    } else {
      nextC.roast = 'unknown';
      nextC.roastUnsure = 'yes';
      nextC.roast_unknown = 'yes';
    }

    nextC.roast_date = extraOpts.roastDateOverride != null
      ? extraOpts.roastDateOverride
      : pickTextField(['roast_date', 'roast', 'rdate']);
    /* Do not confuse roast level string like 'light' from openBag.roast with an ISO date */
    if (nextC.roast_date && !/^\d{4}-\d{2}-\d{2}/.test(nextC.roast_date)) {
      var isoTry = normIsoDate(nextC.roast_date);
      nextC.roast_date = isoTry || '';
    }
    if (!nextC.roast_date && extraOpts.roastDateOverride == null) {
      var bagRDate = (openBag && (openBag.rdate || (/^\d{4}-\d{2}-\d{2}/.test(String(openBag.roast || '')) ? openBag.roast : ''))) || '';
      var ancRDate = (anchor && anchor.roast_date) || '';
      nextC.roast_date = normIsoDate(rec.roast_date || vaultRec.roast_date || bagRDate || ancRDate) || '';
    }
    nextC.is_frozen = extraOpts.isFrozen != null ? (extraOpts.isFrozen ? 'yes' : '') : pickTextField('is_frozen');
    nextC.frozen_date = extraOpts.frozenDateOverride != null
      ? extraOpts.frozenDateOverride
      : (extraOpts.isFrozen ? S.isoDaysAgo(0) : pickTextField('frozen_date'));
    var fzOffset = pickValField('freeze_days_offset');
    if (fzOffset !== '') nextC.freeze_days_offset = fzOffset;
    nextC.dateUnsure = (nextC.roast_date || nextC.is_frozen === 'yes') ? '' : 'yes';
    nextC.date_unknown = nextC.dateUnsure;

    var rawElev = pickPosNum('elevation_m');
    var rawDensity = pickTextField('density');
    if (rawElev !== '' && rawElev > 0) {
      nextC.elevation_m = Math.round(rawElev);
      nextC.elevText = nextC.elevation_m + ' masl';
      nextC.density = nextC.elevation_m >= 1950 ? 'very-high' : nextC.elevation_m >= 1600 ? 'high' : nextC.elevation_m >= 1200 ? 'mid' : 'low';
      nextC.elevUnsure = '';
      nextC.elev_unknown = '';
    } else if (['low', 'mid', 'high', 'very-high'].indexOf(rawDensity) >= 0) {
      nextC.elevation_m = '';
      nextC.elevText = pickTextField('elevText');
      nextC.density = rawDensity;
      nextC.elevUnsure = '';
      nextC.elev_unknown = '';
    } else {
      nextC.elevation_m = '';
      nextC.elevText = '';
      nextC.density = 'unknown';
      nextC.elevUnsure = 'yes';
      nextC.elev_unknown = 'yes';
    }

    nextC.varietal = pickTextField('varietal');
    nextC.varietalUnsure = '';
    nextC.species = pickTextField('species') || 'arabica';
    nextC.decaf = pickTextField('decaf');
    nextC.decaf_process = pickTextField('decaf_process');

    var rawBagNotes = pickTextField(['bag_notes', 'notes', 'flavors', 'tasting_notes']);
    nextC.bag_notes = rawBagNotes;
    nextC.notes = rawBagNotes;
    nextC.notesUnsure = rawBagNotes ? '' : 'yes';
    nextC.notes_unknown = nextC.notesUnsure;

    nextC.personal_note = pickTextField('personal_note');
    var bagWeightUnitToG = function (sz, un) {
      var n = parseFloat(sz);
      if (!isFinite(n) || n <= 0) return '';
      if (typeof costGrams === 'function') {
        try { var cg = costGrams(n, un || 'g'); if (isFinite(cg) && cg > 0) return cg; } catch (_) {}
      }
      var u = String(un || 'g').toLowerCase().trim();
      if (u === 'oz') return n * 28.349523125;
      if (u === 'lb' || u === 'lbs') return n * 453.59237;
      if (u === 'kg') return n * 1000;
      return n;
    };
    var bwDirect = pickPosNum('bag_weight_g');
    if (bwDirect !== '') {
      nextC.bag_weight_g = Math.round(bwDirect);
    } else if (rec.openBag && +rec.openBag.total_g > 0) {
      nextC.bag_weight_g = Math.round(+rec.openBag.total_g);
    } else if (rec.openBag && +rec.openBag.size > 0) {
      var convOpenG = bagWeightUnitToG(rec.openBag.size, rec.openBag.unit);
      if (convOpenG) nextC.bag_weight_g = Math.round(convOpenG);
    } else {
      var rawSz = pickPosNum('size');
      if (rawSz !== '') {
        var convSzG = bagWeightUnitToG(rawSz, pickTextField('unit') || 'g');
        if (convSzG) nextC.bag_weight_g = Math.round(convSzG);
      }
    }
    var remG = pickValField(['remaining_g', 'rem_g']);
    if (remG !== '' && isFinite(+remG)) nextC.remaining_g = +remG;
    var pr = pickPosNum('price');
    if (pr !== '') nextC.price = pr;
    nextC.currency = pickTextField('currency') || 'USD';

    var psd10 = pickPosNum('psd_d10_um'); if (psd10 !== '') nextC.psd_d10_um = psd10;
    var psd50 = pickPosNum('psd_d50_um'); if (psd50 !== '') nextC.psd_d50_um = psd50;
    var psd90 = pickPosNum('psd_d90_um'); if (psd90 !== '') nextC.psd_d90_um = psd90;
    var psdSpan = pickPosNum('psd_span'); if (psdSpan !== '') nextC.psd_span = psdSpan;

    var rgVal = pickValField(['roasterGuide', 'roaster_guide', 'roaster_brew_guide']);
    if (rgVal && typeof rgVal === 'object') nextC.roasterGuide = rgVal;
    var restVal = pickValField('recommended_rest_days');
    if (restVal !== '') nextC.recommended_rest_days = restVal;

    nextC._v64Touched = 'yes';
    nextC.answered = 'yes';
    nextC._loadedCoffeeSig = S.normCoffeeIdentity(nextC.roaster, nextC.name);
    /* v8.0: Prioritize restoring saved multi-bag blends untouched before preserving prior Step 1 + Mix Bag 2+ slots */
    var recCompsRaw = (Array.isArray(rec.blendComponents) && rec.blendComponents.length >= 2)
      ? rec.blendComponents
      : ((vaultRec && Array.isArray(vaultRec.blendComponents) && vaultRec.blendComponents.length >= 2)
        ? vaultRec.blendComponents
        : ((a.coffee && a.coffee.isBlend === true && Array.isArray(a.coffee.blendComponents) && a.coffee.blendComponents.length >= 2)
          ? a.coffee.blendComponents
          : null));
    var recIsBlend = !!(recCompsRaw && recCompsRaw.length >= 2 && (rec.isBlend || (vaultRec && vaultRec.isBlend) || (a.coffee && a.coffee.isBlend === true)));
    if (recIsBlend) {
      var restoredComps = recCompsRaw.map(function (bc) { return Object.assign({}, bc); });
      nextC.isBlend = true;
      nextC.blendComponents = restoredComps;
      nextC.blend = 'blend';
      nextC._blendSummaryOn = isBlendSummaryState(nextC) || /Blend$/i.test(String(nextC.name || ''));
      if (rec.blendId || (vaultRec && vaultRec.blendId)) nextC.blendId = String(rec.blendId || vaultRec.blendId);
      if (typeof ceUi !== 'undefined' && ceUi) ceUi.activeBagIdx = 0;
    } else if ((extraOpts.keepBlend || extraOpts.stayOnCoffee) && priorBlendOn && priorBlendComps &&
        (extraOpts.targetBagIndex == null || Number(extraOpts.targetBagIndex) === 0)) {
      nextC.isBlend = true;
      nextC.blendComponents = priorBlendComps.map(function (bc) { return Object.assign({}, bc); });
      nextC._blendSummaryOn = false;
      nextC.blendComponents[0] = blendComponentFromCoffee(nextC, nextC.blendComponents[0]);
      normalizeBlendWeights(nextC.blendComponents, a);
    } else if (priorBlendStash && (extraOpts.keepBlend || extraOpts.stayOnCoffee)) {
      nextC._blendStash = priorBlendStash.map(function (bc) { return Object.assign({}, bc); });
    } else {
      nextC.isBlend = false;
      nextC.blendComponents = [];
      delete nextC.blendId;
    }
    if (recIsBlend) {
      nextC._loadedBlendSummarySig = S.normCoffeeIdentity(nextC.roaster, nextC.name);
      nextC._loadedBlendCompsSig = computeBlendComponentsSig(nextC);
    }
    a.coffee = nextC;
    if (recIsBlend && (extraOpts.stayOnCoffee || extraOpts.targetRoute === 'coffee')) {
      beginBlendEdit(a.coffee);
      a.coffee._loadedCoffeeSig = S.normCoffeeIdentity(a.coffee.roaster, a.coffee.name);
    }
    var c = a.coffee;

    /* Clear transient UI search & disclosure state so previous coffee inputs never hide newly loaded fields */
    if (typeof ceUi !== 'undefined' && ceUi) {
      ceUi.originSearch = '';
      ceUi.varietalSearch = '';
      ceUi.customNoteDraft = '';
      ceUi.moreDetailsOverride = null;
      ceUi.moreDetailsCoffeeId = String(c.id || '');
      ceUi.validationPromptOpen = false;
      ceUi.pulseFieldKey = '';
      ceUi.showDatePicker = false;
      ceUi.justLockedNotes = Object.create(null);
    }
    if (typeof document !== 'undefined') {
      var noteInps = document.querySelectorAll('input[data-bt-bag-note-input="1"]');
      for (var ni = 0; ni < noteInps.length; ni++) noteInps[ni].value = '';
    }

    a.brew = a.brew || {};
    var lastBrew = (vaultRec && vaultRec.lastBrew && typeof vaultRec.lastBrew === 'object')
      ? vaultRec.lastBrew
      : ((rec.lastBrew && typeof rec.lastBrew === 'object') ? rec.lastBrew : ((selRes && selRes.lastBrew) || null));
    var isGoldenLocked = !!(anchor && (anchor.dial_locked === 'yes' || anchor.dial_locked === '1')) || !!(rec.dial_locked === 'yes' && !anchor);
    var pendingNext = (!isGoldenLocked && (
      (selRes && (selRes.nextRecipe || selRes.adaptedRecipe)) ||
      (vaultRec && vaultRec.pendingNextRecipe) ||
      rec.pendingNextRecipe ||
      (anchorAd && anchorAd.next_recipe)
    )) || null;
    var existingDa = a.brew && a.brew.dialAdaptation;
    if (existingDa && existingDa.adapted === false && existingDa.locked !== true) {
      delete a.brew.dialAdaptation;
      existingDa = null;
    }
    var daFromSel = (selRes && selRes.dialAdaptation) || existingDa || null;
    var isRealDialAdapt = !!(daFromSel && (daFromSel.adapted === true || daFromSel.locked === true));
    var selDidAdapt = isRealDialAdapt || !!(selRes && (selRes.nextRecipe || selRes.adaptedRecipe || selRes.adaptedFromClosedLoop));

    /* Always restore non-recipe hardware/setup metadata cleanly */
    if (anchor) {
      if (storage && typeof storage.useCoffeeFromRow === 'function' && !selRes) {
        try { storage.useCoffeeFromRow(anchor, true, true); } catch (_) {}
      }
      var mk = (selRes && selRes.methodKey) || (typeof resolveMethod === 'function' ? resolveMethod(anchor.brew_method) : '') || String(anchor.brew_method || 'v60').toLowerCase();
      if (mk) a.brew.method = mk;
      if (anchor.grinder) a.brew.grinderKey = anchor.grinder;
      if (anchor.grinder_name) a.brew.grinderName = anchor.grinder_name;
      if (anchor.filter_type || anchor.filter) a.brew.filter = anchor.filter_type || anchor.filter;
      if (anchor.filter_id || anchorAd.filter_id) a.brew.filterId = anchor.filter_id || anchorAd.filter_id;
      if (anchor.brew_style) a.brew.style = anchor.brew_style;
      if (anchor.agitation) a.brew.agitation = anchor.agitation;
      if (anchor.technique) a.brew.technique = anchor.technique;
      if (anchor.water_type) a.brew.waterType = anchor.water_type;
      if (anchor.pour_notes) a.brew.pourNotes = anchor.pour_notes;
      if (anchorAd.machine_profile) a.brew.machineProfile = anchorAd.machine_profile;
    }
    if (lastBrew) {
      var lbMk = lastBrew.method ? ((typeof resolveMethod === 'function' ? resolveMethod(lastBrew.method) : '') || String(lastBrew.method).toLowerCase()) : '';
      if (lbMk && (!anchor || !a.brew.method)) a.brew.method = lbMk;
      [
        'style', 'filter', 'filterId', 'grinderKey', 'grinderName',
        'agitation', 'technique', 'waterType', 'pourNotes', 'machineProfile'
      ].forEach(function (bk) {
        if ((!anchor || !a.brew[bk]) && lastBrew[bk] != null && lastBrew[bk] !== '') {
          a.brew[bk] = lastBrew[bk];
        }
      });
    }

    function applyRecipeNumericParams(src) {
      if (!src || typeof src !== 'object') return;
      var mRaw = src.methodKey || src.method || src.brew_method;
      if (mRaw) {
        var mNorm = (typeof resolveMethod === 'function' ? resolveMethod(mRaw) : '') || String(mRaw).toLowerCase();
        if (mNorm) a.brew.method = mNorm;
      }
      var dVal = +(src.dose != null ? src.dose : (src.doseG != null ? src.doseG : src.brew_dose_g));
      var wVal = +(src.water != null ? src.water : (src.waterG != null ? src.waterG : src.brew_water_g));
      var rVal = +(src.ratio != null ? src.ratio : src.brew_ratio);
      var tcVal = +(src.tempC != null ? src.tempC : src.brew_temp_c);
      var tfVal = +(src.tempF != null ? src.tempF : src.brew_temp_f);
      var gUmVal = +(src.grindUm != null ? src.grindUm : (src.grind_um != null ? src.grind_um : (src.d50Um != null ? src.d50Um : src.brew_grind_target_um)));
      var gsObj = (src.grinderSetting && typeof src.grinderSetting === 'object') ? src.grinderSetting : null;
      var gSet = src.grind_setting != null ? src.grind_setting
        : (src.grindSetting != null && typeof src.grindSetting !== 'object' ? src.grindSetting
          : (gsObj ? (gsObj.shortDisplay || gsObj.label || gsObj.setting || '')
            : (src.brew_grind_setting != null ? src.brew_grind_setting : src.clicks)));
      if (isFinite(dVal) && dVal > 0) a.brew.dose = dVal;
      if (isFinite(wVal) && wVal > 0) a.brew.water = wVal;
      if (isFinite(rVal) && rVal > 0) a.brew.ratio = rVal;
      if (isFinite(tcVal) && tcVal > 0) {
        a.brew.tempC = tcVal;
        a.brew.tempF = (isFinite(tfVal) && tfVal > 0) ? tfVal : Math.round((tcVal * 9 / 5 + 32) * 10) / 10;
      } else if (isFinite(tfVal) && tfVal > 0) {
        a.brew.tempF = tfVal;
        a.brew.tempC = Math.round(((tfVal - 32) * 5 / 9) * 2) / 2;
      }
      if (isFinite(gUmVal) && gUmVal > 0) {
        a.brew.grindUm = gUmVal;
        a.brew.grind_um = gUmVal;
      }
      if (gSet != null && gSet !== '') a.brew.grind_setting = String(gSet);
      if (src.style) a.brew.style = src.style;
      if (src.filterId) a.brew.filterId = src.filterId;
    }

    a.recipeLocked = isGoldenLocked;
    if (isGoldenLocked) {
      applyRecipeNumericParams(anchor);
      a.dialNote = null;
      if (a.brew) delete a.brew.dialAdaptation;
    } else if (selDidAdapt) {
      /* BTStorage.selectSavedCoffee already computed/loaded the adapted next recipe onto a.brew */
      var adaptedNote = (a.brew && a.brew.dialAdaptation) || (selRes && selRes.dialAdaptation) || null;
      if (adaptedNote && adaptedNote.adapted !== false) a.dialNote = adaptedNote;
      if (!a.brew.grind_um && a.brew.grindUm) a.brew.grind_um = a.brew.grindUm;
    } else if (pendingNext && typeof pendingNext === 'object') {
      applyRecipeNumericParams(pendingNext);
      var dialAd = (vaultRec && vaultRec.dialAdaptation) || rec.dialAdaptation || (anchorAd && anchorAd.dial_adaptation) || null;
      if (dialAd && dialAd.adapted !== false) {
        a.dialNote = dialAd;
        a.brew.dialAdaptation = dialAd;
      }
    } else {
      var coreV6 = (typeof window !== 'undefined' && window.BTCoreV6) ? window.BTCoreV6 : null;
      var closedLoopRes = null;
      if (coreV6 && typeof coreV6.computeClosedLoopNextRecipe === 'function') {
        try {
          closedLoopRes = coreV6.computeClosedLoopNextRecipe(c, a.brew.method || 'v60', S.getHistoryObjs(), {
            grinderKey: a.brew.grinderKey || (a.gear && a.gear.grinderKey) || '',
            filterId: a.brew.filterId || ''
          });
        } catch (_) { closedLoopRes = null; }
      }
      var clAdapted = !!(closedLoopRes && typeof closedLoopRes === 'object' &&
        (closedLoopRes.adapted === true || (closedLoopRes.dialAdaptation && closedLoopRes.dialAdaptation.adapted === true)));
      if (clAdapted && (closedLoopRes.grindUm > 0 || closedLoopRes.d50Um > 0 || closedLoopRes.dose > 0 || closedLoopRes.doseG > 0)) {
        applyRecipeNumericParams(closedLoopRes);
        var clNote = closedLoopRes.dialAdaptation || closedLoopRes;
        a.dialNote = clNote;
        a.brew.dialAdaptation = clNote;
      } else {
        if (anchor) {
          applyRecipeNumericParams(anchor);
        } else if (lastBrew) {
          applyRecipeNumericParams(lastBrew);
        } else if (a.brew) {
          /* Reset stale overrides from previously loaded coffee so engine synthesizes clean recipe */
          delete a.brew.dose;
          delete a.brew.water;
          delete a.brew.ratio;
          delete a.brew.tempC;
          delete a.brew.tempF;
          delete a.brew.grindUm;
          delete a.brew.grind_um;
          delete a.brew.grindStep;
          delete a.brew.grindClicks;
          delete a.brew.grind_setting;
          delete a.brew.customPours;
          delete a.brew.customizedNote;
          delete a.brew.dialAdaptation;
          delete a.brew._savedDialedMethod;
          delete a.brew._manualDialMethod;
          delete a.brew._manualDialVariant;
          delete a.brew.aidenCustom;
          delete a.brew.xbloomProfile;
          a.dialNote = null;
          try {
            if (typeof window !== 'undefined' && window.BTBrewStudio && typeof window.BTBrewStudio.synthesizeForApp === 'function') {
              window.BTBrewStudio.synthesizeForApp(a, a.brew.method || 'xbloom', { force: true });
            }
          } catch (_) {}
        }
        if (lastBrew && !a.brew.grind_um && a.brew.grindUm) a.brew.grind_um = a.brew.grindUm;
        if (a.brew && a.brew.dialAdaptation && a.brew.dialAdaptation.adapted === false) {
          delete a.brew.dialAdaptation;
        }
      }
    }

    var prov = (selRes && selRes.provenanceLabel)
      ? S.stripEmojis(selRes.provenanceLabel)
      : (anchor ? formatProvenanceBadge(anchor) : (lastBrew ? 'Loaded saved coffee & last recipe' : 'Loaded saved coffee'));
    if (extraOpts.freshNote) prov += ' · ' + extraOpts.freshNote;
    st.vaultProvenance = prov;
    c.provenanceLabel = prov;

    a.freshCoffeeMode = false;
    a.cupBrew = null;
    if (a.brew) {
      delete a.brew._preDeducted;
      a.brew.actualSecs = null;
      a.brew.actualFromTimer = false;
      a.brew.measuredBeverageG = null;
      a.brew.yieldOut = null;
    }
    try {
      if (typeof window !== 'undefined' && window.BTBrewStudio && typeof window.BTBrewStudio.resetTimerSession === 'function') {
        window.BTBrewStudio.resetTimerSession();
      }
      if (typeof window !== 'undefined' && window.BTTasteStep && typeof window.BTTasteStep.resetSession === 'function') {
        window.BTTasteStep.resetSession();
      }
    } catch (_) {}

    S.haptic('snap');
    S.saveDraftSafe();
    S.closeSheetSafe();
    if (extraOpts.stayOnCoffee) {
      S.rerenderSafe();
    } else {
      S.navGo(extraOpts.targetRoute || 'method');
      S.rerenderSafe();
    }
    S.toastSafe(prov);
  }

  function resolveRecordBagGrams(rec) {
    if (!rec) return 250;
    if (+rec.bag_weight_g > 0) return Math.round(+rec.bag_weight_g);
    if (rec.openBag && +rec.openBag.total_g > 0) return Math.round(+rec.openBag.total_g);
    if (rec.openBag && +rec.openBag.size > 0) {
      var u = String(rec.openBag.unit || 'g').toLowerCase().trim();
      var s = +rec.openBag.size;
      if (u === 'oz') return Math.round(s * 28.349523125);
      if (u === 'lb' || u === 'lbs') return Math.round(s * 453.59237);
      if (u === 'kg') return Math.round(s * 1000);
      return Math.round(s);
    }
    return 250;
  }

  function applyFreshBagRollover(rec, daysBackOrIso, resetGrams, freezeOn, stayOnCoffee, frozenIsoOverride) {
    var isUnsure = daysBackOrIso === 'unsure' || daysBackOrIso === '';
    var iso = isUnsure
      ? ''
      : (typeof daysBackOrIso === 'string' && /^\d{4}-\d{2}-\d{2}/.test(daysBackOrIso.trim())
        ? daysBackOrIso.trim().slice(0, 10)
        : S.isoDaysAgo(daysBackOrIso));
    var actualBagG = (resetGrams > 0) ? Math.round(+resetGrams) : resolveRecordBagGrams(rec);
    var curCode = String((rec && (rec.currency || (rec.openBag && rec.openBag.currency))) || 'USD').toUpperCase();
    var curSym = (rec && rec.openBag && rec.openBag.sym) || currencySymbol(curCode);
    var storage = (typeof window !== 'undefined' && window.BTStorage) ? window.BTStorage : null;
    if (storage && typeof storage.applyFreshBagRoastDate === 'function' && iso) {
      try {
        storage.applyFreshBagRoastDate(rec, iso, {
          bagGrams: actualBagG,
          resetBag: true,
          isFrozen: !!freezeOn
        });
      } catch (_) {}
    } else {
      var list = S.getPriceList().slice();
      var targetName = String((rec && rec.name) || '').trim().toLowerCase();
      var targetRoast = String((rec && rec.roaster) || '').trim().toLowerCase();
      /* Mark any prior open bag of the same coffee finished so rollover never duplicates open bags */
      for (var bi = 0; bi < list.length; bi++) {
        var bItem = list[bi];
        if (!bItem || bItem.finished) continue;
        if (String(bItem.coffee || '').trim().toLowerCase() === targetName &&
            (!targetRoast || !bItem.roaster || String(bItem.roaster).trim().toLowerCase() === targetRoast)) {
          list[bi] = Object.assign({}, bItem, { finished: S.isoDaysAgo(0), rem_g: 0 });
        }
      }
      list.unshift({
        kind: 'bag',
        coffee_id: rec.coffee_id || '',
        coffee: rec.name || 'Fresh Bag',
        roaster: rec.roaster || '',
        origin: rec.origin || '',
        process: rec.process || '',
        sym: curSym,
        currency: curCode,
        price: (rec.openBag && +rec.openBag.price) || (+rec.price > 0 ? +rec.price : 20),
        size: actualBagG,
        rem_g: actualBagG,
        unit: 'g',
        date: S.isoDaysAgo(0),
        roast: iso,
        rdate: iso,
        rlevel: rec.roast || 'light',
        is_frozen: freezeOn ? 'yes' : '',
        frozen_date: freezeOn ? (frozenIsoOverride || S.isoDaysAgo(0)) : ''
      });
      S.savePriceList(list);
    }
    var dBack = iso ? S.daysSinceIso(iso) : null;
    var dateSummary = !iso ? 'Date not on bag' : (dBack === 0 ? 'Roasted Today' : (formatHumanIsoDate(iso) + ' · ' + dBack + 'd ago'));
    var freshLbl = 'Fresh Bag (' + dateSummary + ' · Locked recipe kept)';
    S.haptic('celebrate');
    applySavedCoffeeSelection(rec, {
      roastDateOverride: iso,
      isFrozen: !!freezeOn,
      frozenDateOverride: freezeOn ? (frozenIsoOverride || S.isoDaysAgo(0)) : '',
      freshNote: freshLbl,
      stayOnCoffee: !!stayOnCoffee
    });
  }

  /* -------------------- 6. Clipboard Copy Helper & `ai-paste` Review Sheet -------------------- */
  function copyTextRobust(txt, onDone) {
    var doneCalled = false;
    function finish(ok) {
      if (doneCalled) return;
      doneCalled = true;
      if (typeof onDone === 'function') onDone(ok);
    }
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(txt).then(function () {
          finish(true);
        }).catch(function () {
          finish(execCopyFallback(txt));
        });
        return;
      }
    } catch (_) {}
    finish(execCopyFallback(txt));
  }

  function execCopyFallback(txt) {
    try {
      var ta = document.createElement('textarea');
      ta.value = txt;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-9999px';
      ta.style.left = '-9999px';
      ta.style.fontSize = '16px';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      var ok = false;
      try { ok = !!document.execCommand('copy'); } catch (_) {}
      if (ta.parentNode) ta.parentNode.removeChild(ta);
      return ok;
    } catch (_) {
      return false;
    }
  }

  var pasteUi = {
    rawText: '',
    prefillQuery: '',
    reviewModel: null,
    promptEchoNotice: false,
    clipErrorNotice: '',
    targetBagIndex: null
  };

  function buildAiPasteSheet(payload) {
    payload = payload || {};
    var a = S.getApp();
    a.coffee = a.coffee || {};
    pasteUi.clipErrorNotice = '';
    pasteUi.targetBagIndex = (payload.targetBagIndex != null && isFinite(+payload.targetBagIndex)) ? Math.max(0, Math.round(+payload.targetBagIndex)) : null;
    if (payload.prefillQuery != null) pasteUi.prefillQuery = String(payload.prefillQuery);
    if (payload.initialClipText != null) {
      var clipStr = String(payload.initialClipText).trim();
      if (isPromptEchoText(clipStr)) {
        pasteUi.promptEchoNotice = true;
        pasteUi.rawText = '';
        pasteUi.reviewModel = null;
      } else if (clipStr) {
        pasteUi.promptEchoNotice = false;
        pasteUi.rawText = clipStr;
        var parsedInit = parseScanReplyV6Safe(clipStr);
        pasteUi.reviewModel = (parsedInit && !parsedInit._isPromptEcho) ? mapScanToReviewItemsV6(parsedInit, a.coffee) : { items: [], unclear: [], sourceUrls: [], unparsed: true };
      }
    }

    var root = S.h('div', { class: 'bt-ce-sheet', id: 'bt-ai-paste-sheet' });
    var reviewHost = S.h('div', { style: 'display:flex;flex-direction:column;gap:10px' });

    function runParseOnRaw(txt, forceRepaint) {
      var nextStr = String(txt || '');
      if (!forceRepaint && nextStr === pasteUi.rawText && pasteUi.reviewModel && reviewHost.childNodes.length) {
        return;
      }
      pasteUi.rawText = nextStr;
      pasteUi.clipErrorNotice = '';
      var trimmed = nextStr.trim();
      if (!trimmed) {
        pasteUi.promptEchoNotice = false;
        pasteUi.reviewModel = null;
        paintReviewOnly();
        return;
      }
      var parsed = parseScanReplyV6Safe(trimmed);
      if (parsed && parsed._isPromptEcho) {
        pasteUi.promptEchoNotice = true;
        pasteUi.reviewModel = null;
      } else if (parsed) {
        pasteUi.promptEchoNotice = false;
        pasteUi.reviewModel = mapScanToReviewItemsV6(parsed, a.coffee);
      } else {
        pasteUi.promptEchoNotice = false;
        pasteUi.reviewModel = { items: [], unclear: [], sourceUrls: [], unparsed: true };
      }
      paintReviewOnly();
    }

    var taEl = S.h('textarea', {
      class: 'bt-ce-paste-ta',
      id: 'bt-ai-json-textarea',
      rows: '4',
      placeholder: 'Paste JSON reply from your AI assistant (use "Unknown" or null when a field cannot be verified)...',
      'aria-label': 'Paste JSON reply from AI Web Lookup',
      value: pasteUi.rawText,
      oninput: function (e) { runParseOnRaw(e.target.value); }
    });

    function provBadgeEl(prov) {
      if (prov === 'web') return S.h('span', { class: 'bt-ce-badge is-sci', text: 'Official Roaster Web' });
      if (prov === 'code') return S.h('span', { class: 'bt-ce-badge is-gold', text: 'Shared Code' });
      if (prov === 'text') return S.h('span', { class: 'bt-ce-badge', text: 'Parsed Label' });
      return S.h('span', { class: 'bt-ce-badge is-sci', text: 'AI Verified' });
    }

    function applyCheckedFields() {
      var rm = pasteUi.reviewModel;
      if (!rm || rm.unparsed || !Array.isArray(rm.items) || !rm.items.length) {
        pasteUi.reviewModel = { items: [], unclear: [], sourceUrls: [], unparsed: true };
        paintReviewOnly();
        S.toastSafe('Invalid JSON — paste a valid JSON coffee object before applying.');
        try { taEl.focus(); } catch (_) {}
        return;
      }
      var checkedItems = rm.items.filter(function (it) { return !!it.checked; });
      if (!checkedItems.length) {
        S.toastSafe('Check at least one field to apply.');
        return;
      }

      /* Target Bag 2+ inside Multi-Bag Mix without disturbing Bag 1 */
      if (pasteUi.targetBagIndex != null && pasteUi.targetBagIndex >= 1) {
        a.coffee = a.coffee || {};
        a.coffee.isBlend = true;
        var mixComps = ensureBlendComponents(a.coffee, a);
        while (mixComps.length <= pasteUi.targetBagIndex) {
          mixComps.push(blendComponentFromCoffee({}, {}));
        }
        var targetComp = Object.assign({}, mixComps[pasteUi.targetBagIndex]);
        checkedItems.forEach(function (it) {
          if (!it.patch) return;
          Object.keys(it.patch).forEach(function (pk) {
            if (pk === '_syncPriceLedger') return;
            targetComp[pk] = it.patch[pk];
          });
        });
        mixComps[pasteUi.targetBagIndex] = blendComponentFromCoffee(targetComp, targetComp);
        normalizeBlendWeights(mixComps, a);
        a.coffee.blendComponents = mixComps;
        pasteUi.rawText = '';
        pasteUi.reviewModel = null;
        ceUi.aiLookupOpen = false;
        S.haptic('celebrate');
        S.saveDraftSafe();
        if (payload && payload.inlineMode && typeof payload.onCloseInline === 'function') {
          payload.onCloseInline();
        } else {
          S.closeSheetSafe();
          S.rerenderSafe();
        }
        S.notifyChromeSafe();
        S.toastSafe('Applied AI Web Lookup to Bag ' + (pasteUi.targetBagIndex + 1) + ' without changing Bag 1.');
        return;
      }

      var wasBlendOn = a.coffee && a.coffee.isBlend === true && Array.isArray(a.coffee.blendComponents) && a.coffee.blendComponents.length >= 2;
      var savedMixComps = wasBlendOn ? a.coffee.blendComponents.map(function (bc) { return Object.assign({}, bc); }) : null;

      var prevSig = S.normCoffeeIdentity(a.coffee.roaster, a.coffee.name);
      var patchedName = '';
      var patchedRoaster = '';
      checkedItems.forEach(function (it) {
        if (!it.patch) return;
        if (it.patch.name) patchedName = it.patch.name;
        if (it.patch.roaster) patchedRoaster = it.patch.roaster;
      });
      var incomingSig = S.normCoffeeIdentity(patchedRoaster || a.coffee.roaster, patchedName || a.coffee.name);
      var isDifferentCoffee = !!(patchedName && prevSig !== '|' && prevSig !== incomingSig);
      if ((isDifferentCoffee || a.freshCoffeeMode) && !wasBlendOn) {
        var freshBase = (typeof newCoffee === 'function') ? newCoffee() : {
          id: 'cf_' + Date.now(), name: '', roaster: '', roaster_location: '', origin: '', region: '',
          farm: '', farm_or_station: '', producer: '', harvest_year: '', varietal: '', species: 'arabica',
          blend: '', roast: '', agtron: '', bean_agtron: '', ground_agtron: '', agtron_scale: 'gourmet', roast_delta: '',
          psd_d10_um: '', psd_d50_um: '', psd_d90_um: '', psd_span: '', process: '', process_sub: '', process_details: '',
          decaf: '', decaf_process: '', density: '', elevText: '', elevation_m: '', roast_date: '', is_frozen: '',
          frozen_date: '', freeze_days_offset: '', recommended_rest_days: '', bag_notes: '', notes: '', personal_note: '',
          roasterGuide: null, bag_weight_g: '', bagWeightG: '', remaining_g: '', price: '', bagPrice: '', currency: 'USD',
          isBlend: false, blendComponents: []
        };
        a.coffee = freshBase;
        if (a.brew) {
          delete a.brew.dialAdaptation;
          delete a.brew.aidenCustom;
          delete a.brew.xbloomProfile;
        }
      }
      var shouldSyncPrice = false;
      checkedItems.forEach(function (it) {
        if (!it.patch) return;
        Object.keys(it.patch).forEach(function (pk) {
          if (pk === '_syncPriceLedger') {
            if (it.patch[pk]) shouldSyncPrice = true;
          } else {
            a.coffee[pk] = it.patch[pk];
          }
        });
      });

      if (wasBlendOn && savedMixComps) {
        a.coffee.isBlend = true;
        a.coffee._blendSummaryOn = false;
        savedMixComps[0] = blendComponentFromCoffee(a.coffee, savedMixComps[0]);
        a.coffee.blendComponents = savedMixComps;
      }

      if (!String(a.coffee.bag_notes || '').trim() && String(a.coffee.notes || '').trim()) {
        a.coffee.bag_notes = String(a.coffee.notes).trim();
      }
      a.coffee.notes = a.coffee.bag_notes || '';
      if (String(a.coffee.bag_notes || '').trim()) {
        a.coffee.notesUnsure = '';
        a.coffee.notes_unknown = '';
      }
      if (String(a.coffee.origin || '').trim() && String(a.coffee.origin).toLowerCase() !== 'unknown') {
        a.coffee.originUnsure = '';
        a.coffee.origin_unknown = '';
      }
      if (a.coffee.roast && a.coffee.roast !== 'unknown') {
        a.coffee.roastUnsure = '';
        a.coffee.roast_unknown = '';
      }
      if (a.coffee.process && a.coffee.process !== 'unknown') {
        a.coffee.processUnsure = '';
        a.coffee.process_unknown = '';
      }
      if (a.coffee.roast_date || a.coffee.is_frozen === 'yes') {
        a.coffee.dateUnsure = '';
        a.coffee.date_unknown = '';
      }
      if ((isFinite(+a.coffee.elevation_m) && +a.coffee.elevation_m > 0) || ['low', 'mid', 'high', 'very-high'].indexOf(a.coffee.density) >= 0) {
        a.coffee.elevUnsure = '';
        a.coffee.elev_unknown = '';
      }
      if (String(a.coffee.varietal || '').trim()) {
        a.coffee.varietalUnsure = '';
      }

      a.coffee.scanned = 'yes';
      a.coffee.scannedFrom = rm.sourceKind || 'scan_v6';
      a.coffee.from_bag_photo = rm.fromBagPhoto || [];
      a.coffee.from_official_web = rm.fromOfficialWeb || [];
      a.coffee.source_urls = rm.sourceUrls || [];
      a.coffee.unclear = rm.unclear || [];
      var nextScanSig = S.normCoffeeIdentity(a.coffee.roaster, a.coffee.name);
      var keepExistingId = !a.freshCoffeeMode && String(a.coffee.id || '').trim() && prevSig !== '|' && prevSig === nextScanSig;
      if (!keepExistingId) {
        a.coffee.id = 'cf_' + Date.now();
        a.attempt = 0;
        a.recipeLocked = false;
        a.dialNote = null;
      }
      a.coffee._loadedCoffeeSig = nextScanSig;
      a.coffee._v64Touched = 'yes';
      a.coffee.answered = getMissingRequiredFields(a.coffee).length === 0 ? 'yes' : '';
      ceUi.validationPromptOpen = false;
      ceUi.pulseFieldKey = '';
      ceUi.originSearch = '';
      ceUi.varietalSearch = '';
      ceUi.customNoteDraft = '';
      ceUi.moreDetailsOverride = null;
      ceUi.moreDetailsCoffeeId = String(a.coffee.id || '');
      a.cupBrew = null;
      a.freshCoffeeMode = false;
      if (a.brew) {
        delete a.brew._preDeducted;
        a.brew.actualSecs = null;
        a.brew.actualFromTimer = false;
        a.brew.yieldOut = null;
        a.brew.measuredBeverageG = null;
        if (!a.recipeLocked) {
          delete a.brew.dose;
          delete a.brew.water;
          delete a.brew.ratio;
          delete a.brew.tempC;
          delete a.brew.tempF;
          delete a.brew.grindUm;
          delete a.brew.grind_um;
          delete a.brew.grindStep;
          delete a.brew.grindClicks;
          delete a.brew.grind_setting;
          delete a.brew.customPours;
          delete a.brew.customizedNote;
          delete a.brew.dialAdaptation;
          delete a.brew._savedDialedMethod;
          delete a.brew._manualDialMethod;
          delete a.brew._manualDialVariant;
          delete a.brew.aidenCustom;
          delete a.brew.xbloomProfile;
        }
      }
      try {
        if (typeof window !== 'undefined' && window.BTBrewStudio) {
          if (typeof window.BTBrewStudio.resetTimerSession === 'function') {
            window.BTBrewStudio.resetTimerSession();
          }
          if (!a.recipeLocked && typeof window.BTBrewStudio.synthesizeForApp === 'function') {
            window.BTBrewStudio.synthesizeForApp(a, (a.brew && a.brew.method) || 'xbloom', { force: true });
          }
        }
        if (typeof window !== 'undefined' && window.BTTasteStep && typeof window.BTTasteStep.resetSession === 'function') {
          window.BTTasteStep.resetSession();
        }
      } catch (_) {}

      if (shouldSyncPrice) {
        syncBagPriceToLedger(a.coffee);
      }
      S.upsertStep1CoffeeToVault(a.coffee, a.brew);

      var needsRoastDatePrompt = !a.coffee.roast_date && a.coffee.is_frozen !== 'yes';
      ceUi.highlightRoastDateAfterAi = needsRoastDatePrompt;
      pasteUi.rawText = '';
      pasteUi.reviewModel = null;
      ceUi.aiLookupOpen = false;
      S.haptic('celebrate');
      S.saveDraftSafe();
      if (payload && payload.inlineMode && typeof payload.onCloseInline === 'function') {
        payload.onCloseInline();
      } else {
        S.closeSheetSafe();
        S.rerenderSafe();
      }
      S.notifyChromeSafe();

      if (needsRoastDatePrompt && typeof setTimeout === 'function') {
        setTimeout(function () {
          try {
            var rdEl = document.getElementById('bt-step1-roast-date-card');
            if (rdEl && typeof rdEl.scrollIntoView === 'function') {
              rdEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
          } catch (_) {}
        }, 90);
      }

      var extras = [];
      if (needsRoastDatePrompt) extras.push('Tap Roast Date below to finish');
      if (a.coffee.roasterGuide) extras.push('Roaster Guide ready');
      if (shouldSyncPrice) extras.push('Bag synced to Cellar');
      S.toastSafe('Applied ' + checkedItems.length + ' fields to ' + (a.coffee.name || 'your coffee') + (extras.length ? ' \u00B7 ' + extras.join(' \u00B7 ') : ''));
    }

    function paintReviewOnly() {
      reviewHost.textContent = '';

      if (pasteUi.clipErrorNotice) {
        reviewHost.appendChild(S.h('div', { class: 'bt-ce-unclear-box', role: 'alert' },
          S.h('b', { text: 'Clipboard Not Ready' }),
          S.h('span', { text: pasteUi.clipErrorNotice })
        ));
      }

      if (pasteUi.promptEchoNotice) {
        reviewHost.appendChild(S.h('div', { class: 'bt-ce-unclear-box', role: 'status' },
          S.h('b', { text: 'Lookup Prompt Ready on Your Clipboard!' }),
          S.h('span', { text: 'Paste that prompt into ChatGPT, Claude, or Gemini (asking it to return "Unknown" for missing specs), copy the JSON reply it gives you, and paste that JSON reply above.' })
        ));
        return;
      }

      var rm = pasteUi.reviewModel;
      if (!rm) {
        reviewHost.appendChild(S.h('div', { class: 'bt-ce-subwell' },
          S.h('div', { class: 'bt-ce-eyebrow', text: '2-Step AI Web Lookup (Never Guesses)' }),
          S.h('span', { style: 'font-size:12.5px;color:var(--ink-secondary);line-height:1.4', text: '1) Tap Copy Prompt and paste it into ChatGPT, Claude, or Gemini (unverified specs are marked "Unknown"). 2) Paste the returned JSON reply above.' })
        ));
        return;
      }

      if (rm.unparsed || !rm.items.length) {
        var rawTrim = String(pasteUi.rawText || '').trim();
        var isUrlOnly = /^https?:\/\/\S+$/i.test(rawTrim);
        var looksLikeJson = rawTrim.indexOf('{') >= 0 || /"(roaster|coffee_name|origin|process)"/i.test(rawTrim);
        var errTitle = isUrlOnly
          ? 'Paste the JSON reply instead of a bare URL'
          : (looksLikeJson ? 'Invalid JSON — incomplete or malformed reply detected' : 'Invalid JSON — no structured coffee fields detected');
        var errBody = isUrlOnly
          ? 'Browsers cannot fetch external roaster websites directly. Tap "Copy Prompt" above, paste that link + prompt into ChatGPT/Claude/Gemini, then paste the JSON reply back here.'
          : (looksLikeJson
            ? 'Please check that your pasted JSON starts with "{" and ends with "}", with valid quotes and commas.'
            : 'Paste a valid JSON block from ChatGPT, Claude, or Gemini (fields not found should be set to "Unknown" or null).');
        reviewHost.appendChild(S.h('div', { class: 'bt-ce-unclear-box', role: 'alert', id: 'bt-ai-scan-error-box' },
          S.h('b', { text: errTitle }),
          S.h('span', { text: errBody }),
          S.h('button', {
            type: 'button',
            class: 'bt-ce-chip is-compact',
            style: 'align-self:flex-start;min-height:40px;margin-top:4px',
            text: 'Clear Box & Try Again',
            onclick: function () {
              pasteUi.rawText = '';
              pasteUi.reviewModel = null;
              pasteUi.clipErrorNotice = '';
              taEl.value = '';
              paintReviewOnly();
              try { taEl.focus(); } catch (_) {}
            }
          })
        ));
        reviewHost.appendChild(S.h('button', {
          type: 'button',
          class: 'bt-ce-cta-primary',
          onclick: applyCheckedFields
        },
          S.h('span', { text: 'Apply to Coffee' }),
          S.iconEl('check-seal', { size: 19 })
        ));
        return;
      }

      /* Top summary & Select All / Uncheck All controls */
      var checkedCount = rm.items.filter(function (x) { return x.checked; }).length;
      reviewHost.appendChild(S.h('div', { class: 'bt-ce-card-hd' },
        S.h('div', { style: 'display:flex;align-items:center;gap:6px;flex-wrap:wrap' },
          S.iconEl('check-seal', { size: 16 }),
          S.h('b', { style: 'font-size:13.5px', text: 'Review Extracted Fields (' + checkedCount + ' of ' + rm.items.length + ' selected)' })
        ),
        S.h('div', { style: 'display:flex;gap:6px' },
          S.h('button', {
            type: 'button',
            class: 'bt-ce-link-btn',
            text: checkedCount === rm.items.length ? 'Uncheck All' : 'Check All',
            onclick: function () {
              var nextVal = checkedCount !== rm.items.length;
              rm.items.forEach(function (it) { it.checked = nextVal; });
              paintReviewOnly();
            }
          })
        )
      ));

      /* Unclear[] Warning Banner */
      if (rm.unclear && rm.unclear.length) {
        reviewHost.appendChild(S.h('div', { class: 'bt-ce-unclear-box' },
          S.h('div', { style: 'display:flex;align-items:center;gap:6px;font-weight:800' },
            S.iconEl('alert-triangle', { size: 15 }),
            S.h('span', { text: 'Not Listed on Bag or Official Web (Left Unfilled — Never Guessed):' })
          ),
          S.h('span', { text: rm.unclear.join(', ') })
        ));
      }

      /* Per-Field Checkbox List */
      var listEl = S.h('div', { class: 'bt-ce-review-list', role: 'group', 'aria-label': 'Extracted coffee fields' });
      rm.items.forEach(function (it) {
        var cb = S.h('input', {
          type: 'checkbox',
          checked: !!it.checked,
          'aria-label': 'Include ' + it.label,
          onchange: function (e) {
            it.checked = !!e.target.checked;
            paintReviewOnly();
          }
        });
        var row = S.h('label', { class: 'bt-ce-review-row' + (it.checked ? ' is-checked' : '') },
          cb,
          S.h('div', { class: 'bt-ce-review-main' },
            S.h('div', { class: 'bt-ce-review-lbl' },
              S.h('span', { text: it.label }),
              provBadgeEl(it.provenance)
            ),
            S.h('div', { class: 'bt-ce-review-val', text: it.display }),
            it.replaces ? S.h('div', { class: 'bt-ce-review-diff', text: 'Replaces current: ' + it.replaces }) : null,
            it.warn ? S.h('div', { class: 'bt-ce-review-diff', text: it.warn }) : null
          )
        );
        listEl.appendChild(row);
      });
      reviewHost.appendChild(listEl);

      /* Official Source URLs if returned */
      if (rm.sourceUrls && rm.sourceUrls.length) {
        reviewHost.appendChild(S.h('div', { class: 'bt-ce-subwell' },
          S.h('div', { class: 'bt-ce-eyebrow', text: 'Verified Official Sources' }),
          S.h('div', { style: 'display:flex;flex-direction:column;gap:4px;font-size:12px' },
            rm.sourceUrls.map(function (u) {
              return S.h('a', {
                href: u,
                target: '_blank',
                rel: 'noopener noreferrer',
                style: 'color:var(--science);word-break:break-all;font-weight:600',
                text: u
              });
            })
          )
        ));
      }

      /* Primary Apply CTA */
      reviewHost.appendChild(S.h('button', {
        type: 'button',
        class: 'bt-ce-cta-primary',
        onclick: applyCheckedFields
      },
        S.h('span', null,
          S.h('span', { text: 'Apply to Coffee →' }),
          S.h('span', { class: 'bt-ce-cta-sub', text: checkedCount + ' verified field' + (checkedCount === 1 ? '' : 's') + ' selected' })
        ),
        S.iconEl('check-seal', { size: 19 })
      ));
    }

    root.appendChild(S.h('div', { class: 'bt-ce-sheet-topbar' },
      S.h('button', {
        type: 'button',
        class: 'bt-ce-back-btn',
        onclick: function () {
          if (payload && payload.inlineMode && typeof payload.onCloseInline === 'function') {
            payload.onCloseInline();
          } else {
            closeOrBackFromCoffeeModal();
          }
        }
      }, S.iconEl('chevron-left', { size: 15 }), S.h('span', { text: (payload && payload.inlineMode) ? 'Close' : 'Back' })),
      S.h('div', { style: 'display:flex;gap:6px;flex-wrap:wrap' },
        S.h('button', {
          type: 'button',
          class: 'bt-ce-chip is-compact',
          onclick: function () {
            var q = pasteUi.prefillQuery || [a.coffee.roaster, a.coffee.name].filter(Boolean).join(' — ');
            copyTextRobust(buildScanPromptV6Safe(q), function (ok) {
              S.toastSafe(ok ? 'AI Lookup Prompt copied! Paste into ChatGPT, Claude, or Gemini.' : 'Could not access clipboard automatically.');
            });
          }
        }, S.iconEl('copy', { size: 14 }), S.h('span', { text: 'Copy Prompt' })),
        S.h('button', {
          type: 'button',
          class: 'bt-ce-chip is-compact is-active',
          onclick: function () {
            if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.readText === 'function') {
              navigator.clipboard.readText().then(function (clip) {
                if (clip && String(clip).trim()) {
                  pasteUi.clipErrorNotice = '';
                  if (isPromptEchoText(clip)) {
                    pasteUi.promptEchoNotice = true;
                    paintReviewOnly();
                  } else {
                    taEl.value = clip;
                    runParseOnRaw(clip);
                  }
                } else {
                  pasteUi.clipErrorNotice = 'Your clipboard is empty. Copy the AI JSON reply or bag text first, then tap Read Clipboard or paste directly into the box above.';
                  paintReviewOnly();
                  taEl.focus();
                  S.toastSafe('Clipboard is empty — copy your AI reply or bag text first.');
                }
              }).catch(function () {
                pasteUi.clipErrorNotice = 'Clipboard permission was blocked by the browser. Tap inside the text box above and press Ctrl+V (or long-press -> Paste).';
                paintReviewOnly();
                taEl.focus();
                S.toastSafe('Tap inside the box and choose Paste.');
              });
            } else {
              pasteUi.clipErrorNotice = 'Tap inside the text box above and paste your AI JSON reply or bag text directly.';
              paintReviewOnly();
              taEl.focus();
            }
          }
        }, S.iconEl('paste-card', { size: 15 }), S.h('span', { text: 'Read Clipboard' }))
      )
    ));

    root.appendChild(S.h('div', null,
      S.h('div', { class: 'bt-ce-kicker', text: pasteUi.targetBagIndex != null && pasteUi.targetBagIndex >= 1 ? ('AI Web Lookup · Bag ' + (pasteUi.targetBagIndex + 1)) : '2-Step AI Web Lookup' }),
      S.h('p', { class: 'bt-ce-sub', text: '1) Copy the lookup prompt into ChatGPT, Claude, or Gemini (missing specs return "Unknown"). 2) Paste the JSON reply below.' })
    ));

    root.appendChild(taEl);
    root.appendChild(reviewHost);
    paintReviewOnly();

    if (payload.autoTryClipboard && !pasteUi.rawText && typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.readText === 'function') {
      try {
        navigator.clipboard.readText().then(function (clip) {
          if (!taEl.isConnected || pasteUi.rawText || taEl.value) return;
          var clipTrim = String(clip || '').trim();
          if (!clipTrim) return;
          if (isPromptEchoText(clipTrim)) {
            pasteUi.promptEchoNotice = true;
            paintReviewOnly();
          } else {
            taEl.value = clipTrim;
            runParseOnRaw(clipTrim);
          }
        }).catch(function () {});
      } catch (_) {}
    }

    setTimeout(function () {
      if (!pasteUi.reviewModel && taEl && typeof taEl.focus === 'function') {
        try { taEl.focus({ preventScroll: true }); } catch (_) {}
      }
    }, 60);

    return root;
  }

  function openPasteModal(prefillQuery, opts) {
    opts = opts || {};
    if (prefillQuery != null) pasteUi.prefillQuery = String(prefillQuery);
    S.openSheetSafe('ai-paste', {
      prefillQuery: prefillQuery,
      autoTryClipboard: !opts.noAutoClipboard,
      targetBagIndex: opts.targetBagIndex != null ? opts.targetBagIndex : null
    }, { title: 'AI Web Lookup', detent: 'full' });
  }

  /* -------------------- 7. Step 1 (`1. Coffee`) Inline Capture Studio -------------------- */
  var ceUi = {
    mode: 'quick',
    activeBagIdx: 0, /* active tab index when Multi-Bag Mix is enabled */
    aiLookupOpen: false,
    freshPromptOpen: false,
    savedSearch: '',
    aiQuery: '',
    showPromptDisclosure: false,
    showPresets: false,
    moreDetailsOverride: null, /* null = auto-open iff populated | true | false */
    moreDetailsCoffeeId: '',
    flavorCat: 'popular',
    flavorSearch: '',
    freshRolloverKey: '',
    freshRolloverIso: '',
    freshRolloverFreeze: false,
    freshDaysBack: 2,
    selectedArchetype: '',
    showRoastAliases: false,
    showRoastMeter: false,
    showExactElev: false,
    showDatePicker: false,
    datePickerTarget: 'roast', /* 'roast' | 'frozen' */
    calViewYear: 0,
    calViewMonth: -1,
    originSearch: '',
    varietalSearch: '',
    customNoteDraft: '',
    justLockedNotes: Object.create(null),
    validationPromptOpen: false,
    pulseFieldKey: ''
  };

  var REQUIRED_FIELDS_7 = [
    { key: 'name',      num: 1, shortLabel: 'Coffee & Roaster', label: '1. Coffee & Roaster', cardId: 'bt-step1-card-1', anchorId: 'bt-field-name',      guidedIdx: 0 },
    { key: 'roast',     num: 2, shortLabel: 'Roast Level',      label: '2. Roast Level',      cardId: 'bt-step1-card-1', anchorId: 'bt-field-roast',     guidedIdx: 1 },
    { key: 'process',   num: 3, shortLabel: 'Process',          label: '3. Process',          cardId: 'bt-step1-card-2', anchorId: 'bt-field-process',   guidedIdx: 2 },
    { key: 'origin',    num: 4, shortLabel: 'Origin',           label: '4. Origin',           cardId: 'bt-step1-card-2', anchorId: 'bt-field-origin',    guidedIdx: 3 },
    { key: 'date',      num: 5, shortLabel: 'Roast Date',       label: '5. Roast Date',       cardId: 'bt-step1-card-3', anchorId: 'bt-field-date',      guidedIdx: 4 },
    { key: 'elevation', num: 6, shortLabel: 'Elevation',        label: '6. Elevation',        cardId: 'bt-step1-card-2', anchorId: 'bt-field-elevation', guidedIdx: 3 },
    { key: 'notes',     num: 7, shortLabel: 'Bag Flavors',      label: '7. Bag Flavors',      cardId: 'bt-step1-card-4', anchorId: 'bt-field-notes',     guidedIdx: 4 }
  ];

  var COFFEE_FIELD_HELP_DB = {
    name: {
      key: 'name',
      pill: 'Name',
      title: 'Coffee & Roaster Name',
      subtitle: 'Identifies your bag & links repeat Gold Recipes in your Vault.',
      icon: 'fresh-bag',
      dontKnowLabel: 'Don\'t Know / Unlabeled',
      what: 'Look at the front label: the Roaster is the company that roasted the beans (e.g. Onyx, Sey, La Cabra, Local Cafe), and the Coffee Name is the lot, farm, washing station, or blend title (e.g. Worka Chelbesa, Tropical Weather).',
      bullets: [
        ['Single-Origin Bags', 'Usually named after the farm, producer, or washing station.'],
        ['Blend / Espresso Bags', 'Usually carry a house title (e.g. Monarch, Hair Bender, Breakfast Blend).'],
        ['Unlabeled / Gift Jar?', 'Tap "Don\'t Know / Unlabeled" to log cleanly as Unlabeled Coffee.']
      ],
      brew: 'Links every brew of this bag together in your Living Bean Vault. Once you lock a winning Gold Recipe on Step 5, picking this coffee name again automatically restores your exact dialed-in grind, water temp, and ratio.',
      prefs: 'Groups cups by roaster and lot in your Preferences hub so you can see which roasters you rate highest. Tapping "Don\'t Know / Unlabeled" keeps mystery bags from creating fake roaster entries.'
    },
    roast: {
      key: 'roast',
      pill: 'Roast',
      title: 'Roast Level (Very Light → Dark)',
      subtitle: 'Controls bean porosity, solubility & target water temperature.',
      icon: 'flame-wave',
      dontKnowLabel: 'Don\'t Know',
      what: 'Describes how long and hot the green coffee seeds were roasted. Check the bag for words like Light, Filter, Nordic, Medium-Light, Omni, City+, Medium, Espresso, or Dark — or compare bean color from cinnamon tan to deep dark chocolate.',
      bullets: [
        ['Very Light / Light', 'Dense cell walls, zero oil on surface · Sparkling fruit, citrus & florals.'],
        ['Med-Light / Medium', 'Balanced caramelization · Ripe berry, stone fruit, milk chocolate & round body.'],
        ['Med-Dark / Dark', 'Porous, brittle structure · Bittersweet cocoa, roasted nuts & smoky richness.']
      ],
      brew: 'Major recipe driver! Dense Light roasts need hotter water (201\u2013208 \u00B0F) and longer ratios (1:16.5\u20131:17) to unlock sweetness. Porous Dark roasts extract fast and burn easily, so Step 3 lowers water temp (183\u2013192 \u00B0F) and tightens ratio (1:14.5\u20131:15.5) for syrupy cocoa without bitterness.',
      prefs: 'Roast Level is the #1 driver in Preferences & "Will I Love This Bag?". If your bag omits roast level, tapping "Don\'t Know" brews safely at a balanced middle temp while marking roast as Unknown so it NEVER pollutes your Light vs Dark preference score!'
    },
    process: {
      key: 'process',
      pill: 'Process',
      title: 'Post-Harvest Process',
      subtitle: 'How the coffee cherry fruit was removed before drying.',
      icon: 'cherry-washed',
      dontKnowLabel: 'Don\'t Know',
      what: 'Every coffee bean starts as a seed inside a sweet red cherry. "Process" tells you how much fruit stayed on the seed while it dried in the sun:',
      bullets: [
        ['Washed (Wet)', 'All fruit pulp washed off cleanly before drying → crisp, tea-clean clarity.'],
        ['Natural (Dry)', 'Dried inside the whole ripe berry → jammy blueberry, strawberry & plush body.'],
        ['Honey', 'Skin removed, sticky fruit mucilage left on (White → Red → Black Honey) → sweet stone fruit.'],
        ['Wet-Hulled', 'Traditional Sumatra style (Giling Basah) → deep cocoa, warm spice & heavy body.'],
        ['Anaerobic / Co-Ferment', 'Fermented in sealed oxygen-free tanks → vivid tropical fruit & winey aromatics.']
      ],
      brew: 'Natural, Honey, and Anaerobic processes create micro-porous cell walls that dissolve faster than Washed beans. Step 3 lowers water temperature by 2\u20134.5 \u00B0F and softens pour agitation so fruit sweetness stays silky instead of harsh or boozy.',
      prefs: 'Many coffee lovers strongly prefer either crisp Washed lots or fruity Natural/Anaerobic lots. Tapping "Don\'t Know" uses neutral physics today and protects your Process preference ranking from guesswork!'
    },
    origin: {
      key: 'origin',
      pill: 'Origin',
      title: 'Origin Country & Region',
      subtitle: 'Terroir, soil minerals, genetics & regional flavor signature.',
      icon: 'origin-globe',
      dontKnowLabel: 'Don\'t Know / Blend',
      what: 'Look for a country (Ethiopia, Colombia, Kenya, Guatemala, Brazil...) and region (Yirgacheffe, Huila, Nyeri, Antigua, Boquete) — or "Blend" when roasters combine multiple countries for balance.',
      bullets: [
        ['East Africa (Ethiopia, Kenya, Rwanda)', 'Floral jasmine, peach, bergamot & vibrant berry brightness.'],
        ['Andes & Central America (Colombia, Guatemala, Costa Rica, Panama)', 'Sweet orange, cane sugar, stone fruit, honey & cocoa balance.'],
        ['Brazil & Indonesia', 'Creamy hazelnut, milk/dark chocolate, low sharpness & full body.']
      ],
      brew: 'Certain origins (especially dense high-grown Ethiopian landraces) shatter into more microscopic fines inside your grinder. Step 3 applies a subtle coarser grind guard so your paper filter drains cleanly without stalling!',
      prefs: 'Powers your Origin Map and regional match % inside "Will I Love This Bag?". Brewing a mystery blend or unlisted country? Tap "Don\'t Know / Blend" so no guessed country skews your Taste DNA.'
    },
    elevation: {
      key: 'elevation',
      pill: 'Elevation',
      title: 'Growing Elevation / Altitude',
      subtitle: 'Mountain night coolness shapes bean hardness & sugar density.',
      icon: 'refract-prism',
      dontKnowLabel: 'Don\'t Know',
      what: 'Printed on specialty bags in meters ("masl" = meters above sea level, e.g. 1,850 masl) or feet (e.g. 6,000 ft). Cooler mountain nights slow down cherry ripening, packing more complex sugars and organic acids into a harder, denser seed:',
      bullets: [
        ['Low (<1,200 m / <3,900 ft)', 'Softer, more open bean structure · Smooth chocolate, nut & low acidity.'],
        ['Medium (1,200–1,600 m / 3,900–5,250 ft)', 'Classic sweet caramel, almond & gentle fruit balance.'],
        ['High (1,600–1,950 m / 5,250–6,400 ft)', 'Hard, dense highland beans · Juicy citrus, stone fruit & high sweetness.'],
        ['Ultra-High (2,000 m+ / 6,550+ ft)', 'Ultra-dense mountain lots · Sparkling florals & layered fruit complexity.']
      ],
      brew: 'Higher-elevation dense beans resist water penetration, so Step 3 nudges water temp +1 to +2 \u00B0F higher for full sweetness; lower-elevation softer beans brew sweeter a touch cooler.',
      prefs: 'Tracks your favorite Altitude Band (Low Smooth vs Mid Balanced vs High-Altitude Bright) in Preferences & "Will I Love This Bag?". Tap "Don\'t Know" when unlisted on the bag!'
    },
    varietal: {
      key: 'varietal',
      pill: 'Varietal',
      title: 'Plant Varietal / Cultivar (Optional)',
      subtitle: 'Botanical coffee tree genetics — just like wine grape varieties.',
      icon: 'spark-star',
      dontKnowLabel: 'Don\'t Know / Not on Bag',
      what: 'Just like Honeycrisp vs Granny Smith apples or Pinot Noir vs Cabernet grapes, Arabica coffee has distinct plant varieties printed on specialty bags (optional — many bags omit this):',
      bullets: [
        ['Gesha / Pink Bourbon / Sidra', 'Prized aromatic varieties famed for jasmine, bergamot & tropical peach.'],
        ['SL28 / SL34 / Ethiopian Heirloom', 'Vibrant blackcurrant, citrus & floral tea complexity.'],
        ['Bourbon / Typica / Caturra / Catuai / Castillo', 'Classic sweet caramel, red apple & chocolate backbone.'],
        ['Pacamara / Maragogipe', 'Giant "elephant" beans with lush texture and stone-fruit aromatics.']
      ],
      brew: 'Delicate florals like Gesha shine at slightly longer filter ratios (1:16.8–1:17.2), while tiny dense landraces vs giant Pacamara beans fracture differently in your grinder.',
      prefs: 'Optional bonus insight — helps surface favorite cultivars in your Vault & Taste Profile without penalizing bags that don\'t list varietals.'
    },
    date: {
      key: 'date',
      pill: 'Roast Date',
      title: 'Printed Roast Date & 0 \u00B0F Cryo-Freeze',
      subtitle: 'Tracks CO2 rest gas so Step 3 sets the exact right bloom time.',
      icon: 'calendar-date',
      dontKnowLabel: 'Don\'t Know / Not on Bag',
      what: 'Check the back, bottom gusset, or bag clip for "Roasted On" (ignore "Best By" dates, which are 6–12 months later!). Freshly roasted coffee traps CO2 gas inside its pores that gradually escapes over 1–4 weeks.',
      bullets: [
        ['Resting (Days 0–4 post-roast)', 'High trapped CO2 gas pushes water away if brewed too fast.'],
        ['Peak Window (Days 5–26)', 'Sweet spot where excess gas has settled and aromatics shine brightest.'],
        ['Frozen at 0 \u00B0F', 'Sealing rested beans in the freezer slows aging ~12x — grind straight from frozen!']
      ],
      brew: 'Directly sets your Step 3 Bloom Time & Grind! Very fresh beans (Days 0–4) get an extended 42–50s bloom pour so CO2 bubbles escape cleanly; older beans get a crisp 25s bloom and slightly finer grind to boost body.',
      prefs: 'Helps reveal your ideal post-roast rest day for light vs medium roasts. Grocery or gift bag with no "Roasted On" stamp? Tap "Don\'t Know / Not on Bag" for a safe 35s bloom baseline!'
    },
    notes: {
      key: 'notes',
      pill: 'Bag Flavors',
      title: 'Printed Bag Flavor Notes',
      subtitle: 'Roaster tasting cues — kept blind on Step 5, matched in Preferences!',
      icon: 'palate',
      dontKnowLabel: 'Don\'t Know / None Listed',
      what: 'The 2–4 flavor words printed on the front of the bag (e.g. "Jasmine, White Peach, Honey" or "Dark Cocoa, Roasted Almond"). Specialty coffee has zero added flavoring — these describe natural aroma compounds inside the roasted bean!',
      bullets: [
        ['Floral & Bright Notes', 'Jasmine, Bergamot, Lemon Tea, White Peach, Berry → high clarity & sparkle.'],
        ['Sweet & Nutty Notes', 'Caramel, Honey, Brown Sugar, Milk Chocolate, Almond → round comfort.'],
        ['Deep Roast Notes', 'Dark Cocoa, Molasses, Baker\'s Spice → plush body & low acidity.']
      ],
      brew: 'Kept hidden under a tap-to-reveal blind foil during Step 5 Tasting so you judge your cup with zero bias first — then revealed to compare what you tasted vs what the bag promised!',
      prefs: 'Directly trains your Flavor Note DNA in Preferences and powers flavor matching in "Will I Love This Bag?"! If your bag lists no tasting notes, tap "Don\'t Know / None Listed" so your flavor profile stays 100% clean.'
    }
  };

  function makeInlineCheckSvg(sizePx) {
    var sz = sizePx || 13;
    var sp = S.h('span', { class: 'bt-ce-inline-chk', 'aria-hidden': 'true' });
    sp.innerHTML = '<svg viewBox="0 0 16 16" width="' + sz + '" height="' + sz + '" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2.8 8.4L6.3 11.9L13.2 4.5"/></svg>';
    return sp;
  }

  function makeFieldHelpBtn(fieldKey, compactLabel) {
    var meta = COFFEE_FIELD_HELP_DB[fieldKey] || COFFEE_FIELD_HELP_DB.name;
    return S.h('button', {
      type: 'button',
      class: 'bt-ce-help-btn',
      'data-field-help': fieldKey,
      'aria-label': 'What does ' + meta.title + ' mean?',
      title: 'What this field means & how it affects your brew and preferences',
      onclick: function (ev) {
        if (ev && ev.stopPropagation) ev.stopPropagation();
        S.haptic('tick');
        openCoffeeFieldHelp(fieldKey);
      }
    },
      S.h('span', { class: 'bt-ce-help-q', text: '?' }),
      S.h('span', { text: compactLabel || 'What\'s this?' })
    );
  }

  function getFieldStatus(c, key) {
    c = c || {};
    if (key === 'name') {
      if (c.nameUnsure === 'yes') return { state: 'unsure', valueText: 'Don\'t Know' };
      var rStr = String(c.roaster || '').trim();
      var nStr = String(c.name || '').trim();
      if (rStr || nStr) {
        return { state: 'answered', valueText: [rStr, nStr].filter(Boolean).join(' · ') };
      }
      return { state: 'needed', valueText: 'Needed' };
    }
    if (key === 'roast') {
      if (c.roastUnsure === 'yes' || c.roast_unknown === 'yes' || c.roast === 'unknown') {
        return { state: 'unsure', valueText: 'Don\'t Know' };
      }
      var rStop = S.ROAST_STOPS.find(function (x) { return x.key === c.roast; });
      if (rStop) {
        return { state: 'answered', valueText: rStop.label, colorHex: rStop.hex };
      }
      return { state: 'needed', valueText: 'Needed' };
    }
    if (key === 'process') {
      if (c.processUnsure === 'yes' || c.process_unknown === 'yes' || c.process === 'unknown') {
        return { state: 'unsure', valueText: 'Don\'t Know' };
      }
      if (c.process && String(c.process).trim() && c.process !== 'unknown') {
        return { state: 'answered', valueText: formatProcessDisplay(c.process) };
      }
      return { state: 'needed', valueText: 'Needed' };
    }
    if (key === 'origin') {
      if (c.originUnsure === 'yes' || c.origin_unknown === 'yes' || String(c.origin || '').trim().toLowerCase() === 'unknown') {
        return { state: 'unsure', valueText: c.blend === 'blend' ? 'Don\'t Know / Blend' : 'Don\'t Know' };
      }
      if (String(c.origin || '').trim()) {
        return { state: 'answered', valueText: String(c.origin).trim() };
      }
      return { state: 'needed', valueText: 'Needed' };
    }
    if (key === 'date') {
      if (c.dateUnsure === 'yes' || c.date_unknown === 'yes') {
        return { state: 'unsure', valueText: 'Don\'t Know' };
      }
      if (c.is_frozen === 'yes' || parseIsoParts(c.roast_date)) {
        var dAgo = parseIsoParts(c.roast_date) ? S.daysSinceIso(c.roast_date) : null;
        var dtTxt = c.is_frozen === 'yes'
          ? ('Frozen 0 \u00B0F' + (parseIsoParts(c.roast_date) ? ' · ' + formatHumanIsoDate(c.roast_date) : ''))
          : (formatHumanIsoDate(c.roast_date) + (dAgo != null ? ' (' + (dAgo === 0 ? 'Today' : dAgo + 'd') + ')' : ''));
        return { state: 'answered', valueText: dtTxt };
      }
      return { state: 'needed', valueText: 'Needed' };
    }
    if (key === 'elevation') {
      if (c.elevUnsure === 'yes' || c.elev_unknown === 'yes' || c.density === 'unknown') {
        return { state: 'unsure', valueText: 'Don\'t Know' };
      }
      var hasM = isFinite(+c.elevation_m) && +c.elevation_m > 0;
      var hasBand = ['low', 'mid', 'high', 'very-high'].indexOf(c.density) >= 0;
      if (hasM || hasBand) {
        var em = hasM ? Math.round(+c.elevation_m) : null;
        var bName = c.density === 'very-high' ? 'Ultra-High' : c.density === 'high' ? 'High' : c.density === 'mid' ? 'Medium' : c.density === 'low' ? 'Low' : '';
        return { state: 'answered', valueText: em ? (em.toLocaleString('en-US') + ' m' + (bName ? ' · ' + bName : '')) : bName };
      }
      return { state: 'needed', valueText: 'Needed' };
    }
    if (key === 'notes') {
      var nList = parseBagNotesList(c.bag_notes || c.notes);
      if (nList.length > 0) {
        var nTxt = nList.slice(0, 3).join(', ') + (nList.length > 3 ? ' +' + (nList.length - 3) : '');
        return { state: 'answered', valueText: nTxt };
      }
      if (c.notesUnsure === 'yes' || c.notes_unknown === 'yes') {
        return { state: 'unsure', valueText: 'Don\'t Know' };
      }
      return { state: 'needed', valueText: 'Needed' };
    }
    if (key === 'varietal') {
      if (c.varietalUnsure === 'yes') {
        return { state: 'unsure', valueText: 'Don\'t Know' };
      }
      if (String(c.varietal || '').trim()) {
        return { state: 'answered', valueText: String(c.varietal).trim() };
      }
      return { state: 'optional', valueText: 'Optional · Add' };
    }
    return { state: 'needed', valueText: 'Needed' };
  }

  function isFieldAnswered(c, key) {
    var st = getFieldStatus(c, key);
    return st.state === 'answered' || st.state === 'unsure';
  }

  function getMissingRequiredFields(c) {
    return REQUIRED_FIELDS_7.filter(function (f) { return !isFieldAnswered(c, f.key); });
  }

  function setFieldDontKnow(c, key, turnOn) {
    if (!c) return;
    c._v64Touched = 'yes';
    var on = turnOn !== false;
    if (key === 'name') {
      c.nameUnsure = on ? 'yes' : '';
      c.roasterUnsure = on ? 'yes' : '';
      if (on) {
        c.name = 'Unlabeled Coffee';
        c.roaster = '';
      } else if (c.name === 'Unlabeled Coffee') {
        c.name = '';
      }
    } else if (key === 'roast') {
      c.roastUnsure = on ? 'yes' : '';
      c.roast_unknown = on ? 'yes' : '';
      if (on) {
        c.roast = 'unknown';
        c.ground_agtron = '';
        c.bean_agtron = '';
      } else if (c.roast === 'unknown') {
        c.roast = '';
      }
    } else if (key === 'process') {
      c.processUnsure = on ? 'yes' : '';
      c.process_unknown = on ? 'yes' : '';
      if (on) {
        c.process = 'unknown';
        c.process_sub = '';
      } else if (c.process === 'unknown') {
        c.process = '';
      }
    } else if (key === 'origin') {
      c.originUnsure = on ? 'yes' : '';
      c.origin_unknown = on ? 'yes' : '';
      if (on) {
        c.origin = '';
        ceUi.originSearch = '';
      }
    } else if (key === 'date') {
      c.dateUnsure = on ? 'yes' : '';
      c.date_unknown = on ? 'yes' : '';
      if (on) {
        c.roast_date = '';
        c.is_frozen = '';
        c.frozen_date = '';
        ceUi.datePickerTarget = 'roast';
      }
    } else if (key === 'elevation') {
      c.elevUnsure = on ? 'yes' : '';
      c.elev_unknown = on ? 'yes' : '';
      if (on) {
        c.elevation_m = '';
        c.elevText = '';
        c.density = 'unknown';
      } else if (c.density === 'unknown') {
        c.density = '';
      }
    } else if (key === 'notes') {
      c.notesUnsure = on ? 'yes' : '';
      c.notes_unknown = on ? 'yes' : '';
      if (on) {
        c.bag_notes = '';
        ceUi.customNoteDraft = '';
      }
    } else if (key === 'varietal') {
      c.varietalUnsure = on ? 'yes' : '';
      if (on) {
        c.varietal = '';
        ceUi.varietalSearch = '';
      }
    }
  }

  function fillRemainingAsDontKnow(c) {
    if (!c) return 0;
    /* Mirror notes <-> bag_notes and clear bogus unsure flags for any populated field */
    var rawNotes = String(c.bag_notes || c.notes || c.flavors || '').trim();
    if (rawNotes) {
      c.bag_notes = rawNotes;
      c.notes = rawNotes;
      c.notesUnsure = '';
      c.notes_unknown = '';
    }
    if (String(c.origin || '').trim() && String(c.origin).trim().toLowerCase() !== 'unknown') {
      c.originUnsure = '';
      c.origin_unknown = '';
    }
    if (c.roast && c.roast !== 'unknown') {
      c.roastUnsure = '';
      c.roast_unknown = '';
    }
    if (c.process && c.process !== 'unknown') {
      c.processUnsure = '';
      c.process_unknown = '';
    }
    if (c.roast_date || c.is_frozen === 'yes') {
      c.dateUnsure = '';
      c.date_unknown = '';
    }
    if ((isFinite(+c.elevation_m) && +c.elevation_m > 0) || ['low', 'mid', 'high', 'very-high'].indexOf(c.density) >= 0) {
      c.elevUnsure = '';
      c.elev_unknown = '';
    }
    if (String(c.varietal || '').trim()) {
      c.varietalUnsure = '';
    }

    var missing = getMissingRequiredFields(c);
    var filledCount = 0;
    missing.forEach(function (f) {
      if (f.key === 'name' && (String(c.name || '').trim() || String(c.roaster || '').trim())) return;
      if (f.key === 'roast' && c.roast && c.roast !== 'unknown') return;
      if (f.key === 'process' && c.process && c.process !== 'unknown') return;
      if (f.key === 'origin' && String(c.origin || '').trim() && String(c.origin).trim().toLowerCase() !== 'unknown') return;
      if (f.key === 'date' && (c.roast_date || c.is_frozen === 'yes')) return;
      if (f.key === 'elevation' && ((isFinite(+c.elevation_m) && +c.elevation_m > 0) || ['low', 'mid', 'high', 'very-high'].indexOf(c.density) >= 0)) return;
      if (f.key === 'notes' && (String(c.bag_notes || '').trim() || String(c.notes || '').trim())) return;
      setFieldDontKnow(c, f.key, true);
      filledCount++;
    });
    ceUi.validationPromptOpen = false;
    ceUi.pulseFieldKey = '';
    return filledCount;
  }

  function buildCoffeeFieldHelpSheet(payload) {
    payload = payload || {};
    var a = S.getApp();
    a.coffee = a.coffee || {};
    var c = a.coffee;
    var activeKey = String(payload.field || 'roast').toLowerCase();
    if (!COFFEE_FIELD_HELP_DB[activeKey]) activeKey = 'roast';

    var root = S.h('div', { class: 'bt-ce-help-sheet', id: 'bt-coffee-field-help-sheet' });
    var FIELD_ORDER_8 = ['name', 'roast', 'process', 'origin', 'elevation', 'date', 'notes', 'varietal'];

    function paint() {
      root.textContent = '';
      var meta = COFFEE_FIELD_HELP_DB[activeKey] || COFFEE_FIELD_HELP_DB.roast;
      var curSt = getFieldStatus(c, activeKey);

      root.appendChild(S.h('div', { class: 'bt-ce-sheet-topbar' },
        S.h('button', {
          type: 'button',
          class: 'bt-ce-back-btn',
          onclick: closeOrBackFromCoffeeModal
        }, S.iconEl('chevron-left', { size: 15 }), S.h('span', { text: 'Back to Coffee' })),
        S.epistemicBadgeEl('verified_physics')
      ));

      /* 8-Field Quick Switcher Pills */
      root.appendChild(S.h('div', { class: 'bt-ce-chips-scroll', role: 'tablist', 'aria-label': 'Coffee Field Guides' },
        FIELD_ORDER_8.map(function (fk) {
          var fm = COFFEE_FIELD_HELP_DB[fk];
          var on = fk === activeKey;
          return S.h('button', {
            type: 'button',
            role: 'tab',
            class: 'bt-ce-chip is-compact' + (on ? ' is-active' : ''),
            'aria-selected': String(on),
            'aria-pressed': String(on),
            text: fm.pill,
            onclick: function () {
              activeKey = fk;
              S.haptic('tick');
              try {
                if (typeof BTSheet !== 'undefined' && BTSheet && typeof BTSheet.setTitle === 'function') {
                  BTSheet.setTitle(fm.title);
                }
              } catch (_) {}
              paint();
            }
          });
        })
      ));

      /* Compact Subtitle & Live Field Status Strip */
      root.appendChild(S.h('div', { class: 'bt-ce-help-hero' },
        S.h('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap' },
          S.h('div', { style: 'display:inline-flex;align-items:center;gap:7px;flex:1;min-width:180px' },
            S.iconEl(meta.icon, { size: 18 }),
            S.h('span', { style: 'font-size:12.5px;font-weight:600;color:var(--ink-secondary);line-height:1.35', text: meta.subtitle })
          ),
          S.h('span', {
            class: 'bt-ce-field-state is-' + curSt.state,
            text: curSt.state === 'answered' ? ('Current: ' + curSt.valueText) : (curSt.state === 'unsure' ? 'Marked Don\'t Know' : (curSt.state === 'optional' ? 'Optional' : 'Needed'))
          })
        )
      ));

      /* 1. Where to Find It & What It Means */
      var ulEl = null;
      if (Array.isArray(meta.bullets) && meta.bullets.length) {
        ulEl = S.h('ul', { class: 'bt-ce-help-bullets' },
          meta.bullets.map(function (b) {
            return S.h('li', null, S.h('b', { text: b[0] + ': ' }), S.h('span', { text: b[1] }));
          })
        );
      }
      root.appendChild(S.h('section', { class: 'bt-ce-help-sec' },
        S.h('span', { class: 'bt-ce-help-sec-kicker', text: '1. Where to Find It & What It Means' }),
        S.h('p', { class: 'bt-ce-help-sec-body', text: meta.what }),
        ulEl
      ));

      /* 2. How It Changes Your Brew Recipe */
      root.appendChild(S.h('section', { class: 'bt-ce-help-sec is-brew' },
        S.h('span', { class: 'bt-ce-help-sec-kicker', text: '2. How It Changes Your Step 3 Brew Recipe' }),
        S.h('p', { class: 'bt-ce-help-sec-body', text: meta.brew })
      ));

      /* 3. How It Sharpens Preferences & "Will I Love This Bag?" */
      root.appendChild(S.h('section', { class: 'bt-ce-help-sec is-prefs' },
        S.h('span', { class: 'bt-ce-help-sec-kicker', text: '3. Preferences & "Will I Love This Bag?" (Why "Don\'t Know" Matters)' }),
        S.h('p', { class: 'bt-ce-help-sec-body', text: meta.prefs })
      ));

      /* Bottom Quick Actions */
      var isCurUnsure = curSt.state === 'unsure';
      root.appendChild(S.h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;padding-top:2px' },
        S.h('button', {
          type: 'button',
          class: 'bt-ce-dontknow-pill' + (isCurUnsure ? ' is-active' : ''),
          style: 'min-height:44px;width:100%',
          'aria-pressed': String(isCurUnsure),
          onclick: function () {
            setFieldDontKnow(c, activeKey, !isCurUnsure);
            S.haptic('snap');
            S.saveDraftSafe();
            S.notifyChromeSafe();
            S.closeSheetSafe();
            S.rerenderSafe();
          }
        },
          isCurUnsure ? makeInlineCheckSvg(13) : null,
          S.h('span', { text: isCurUnsure ? 'Marked as Don\'t Know (Tap to Undo)' : ('Set "' + meta.pill + '" to Don\'t Know') })
        ),
        S.h('button', {
          type: 'button',
          class: 'bt-ce-cta-primary',
          style: 'min-height:44px;padding:8px 14px;justify-content:center',
          onclick: closeOrBackFromCoffeeModal
        }, S.h('span', { text: 'Got It' }))
      ));
    }

    paint();
    return root;
  }

  function openCoffeeFieldHelp(fieldKey) {
    var k = String(fieldKey || 'roast').toLowerCase();
    var meta = COFFEE_FIELD_HELP_DB[k] || COFFEE_FIELD_HELP_DB.roast;
    S.openSheetSafe('coffee-field-help', { field: k }, { title: meta.title, detent: 'half' });
  }

  /* ---------- Shared Bag Flavor Notes Parser, Locker & Tray Widget ---------- */
  function parseBagNotesList(rawStr) {
    var seen = Object.create(null);
    var out = [];
    String(rawStr || '')
      .split(/[,;]+/)
      .forEach(function (part) {
        var clean = S.stripEmojis(String(part || '').trim()).replace(/\s{2,}/g, ' ');
        if (!clean) return;
        var low = clean.toLowerCase();
        if (seen[low]) return;
        seen[low] = true;
        out.push(clean);
      });
    return out;
  }

  function formatFlavorNoteToken(tok) {
    var clean = S.stripEmojis(String(tok || '').trim()).replace(/\s{2,}/g, ' ');
    if (!clean) return '';
    var low = clean.toLowerCase();
    for (var i = 0; i < WCR_FLAVOR_CHIPS.length; i++) {
      if (WCR_FLAVOR_CHIPS[i].toLowerCase() === low) return WCR_FLAVOR_CHIPS[i];
    }
    if (clean === low) {
      return clean.replace(/\b([a-z])/g, function (_, ch) { return ch.toUpperCase(); });
    }
    return clean;
  }

  function lockNotesIntoCoffee(c, rawInputStr) {
    if (!c) return { added: [], all: [] };
    var cur = parseBagNotesList(c.bag_notes);
    var seen = Object.create(null);
    cur.forEach(function (n) { seen[n.toLowerCase()] = true; });
    var added = [];
    String(rawInputStr || '')
      .split(/[,;/•|]+/)
      .forEach(function (piece) {
        var formatted = formatFlavorNoteToken(piece);
        if (!formatted) return;
        var low = formatted.toLowerCase();
        if (!seen[low]) {
          seen[low] = true;
          cur.push(formatted);
          added.push(formatted);
          ceUi.justLockedNotes[low] = Date.now();
        } else {
          ceUi.justLockedNotes[low] = Date.now();
        }
      });
    c.bag_notes = cur.join(', ');
    c.notes = c.bag_notes;
    if (cur.length > 0) {
      c.notesUnsure = '';
      c.notes_unknown = '';
      c._v64Touched = 'yes';
    }
    return { added: added, all: cur };
  }

  function flushPendingStep1Drafts(c) {
    if (!c) return false;
    var domVal = '';
    if (typeof document !== 'undefined') {
      var activeInp = document.querySelector('input[data-bt-bag-note-input="1"]');
      if (activeInp && activeInp.value) domVal = String(activeInp.value).trim();
    }
    var pending = domVal || String(ceUi.customNoteDraft || '').trim();
    if (!pending) return false;
    lockNotesIntoCoffee(c, pending);
    ceUi.customNoteDraft = '';
    if (typeof document !== 'undefined') {
      var inps = document.querySelectorAll('input[data-bt-bag-note-input="1"]');
      for (var i = 0; i < inps.length; i++) inps[i].value = '';
    }
    S.saveDraftSafe();
    return true;
  }

  var FLAVOR_NOTE_TABS = [
    {
      key: 'popular',
      label: 'Popular',
      notes: ['Jasmine', 'Bergamot', 'White Peach', 'Blueberry', 'Strawberry', 'Sweet Orange', 'Honey', 'Caramel', 'Milk Chocolate', 'Dark Cocoa', 'Roasted Almond']
    },
    {
      key: 'floral',
      label: 'Floral & Tea',
      notes: ['Jasmine', 'Bergamot', 'Honeysuckle', 'Orange Blossom', 'Rose', 'Lavender', 'Earl Grey', 'Lemon Tea', 'Hibiscus']
    },
    {
      key: 'fruit',
      label: 'Fruit',
      notes: ['White Peach', 'Blueberry', 'Strawberry', 'Blackcurrant', 'Raspberry', 'Mango', 'Passionfruit', 'Sweet Orange', 'Grapefruit', 'Red Apple', 'Cherry', 'Tropical Fruit']
    },
    {
      key: 'sweet',
      label: 'Sweet & Cocoa',
      notes: ['Honey', 'Caramel', 'Brown Sugar', 'Cane Sugar', 'Maple Syrup', 'Vanilla', 'Milk Chocolate', 'Dark Cocoa', 'Molasses']
    },
    {
      key: 'nutty',
      label: 'Nut & Spice',
      notes: ['Roasted Almond', 'Hazelnut', 'Pecan', 'Sweet Spice', 'Cinnamon', 'Cardamom', 'Clove', 'Toasted Oat']
    }
  ];

  function getAllFlavorNotesCatalog() {
    var seen = Object.create(null);
    var out = [];
    WCR_FLAVOR_CHIPS.forEach(function (n) {
      var low = n.toLowerCase();
      if (!seen[low]) { seen[low] = true; out.push(n); }
    });
    FLAVOR_NOTE_TABS.forEach(function (tab) {
      tab.notes.forEach(function (n) {
        var low = n.toLowerCase();
        if (!seen[low]) { seen[low] = true; out.push(n); }
      });
    });
    return out;
  }

  function buildBagFlavorNotesWidget(c, opts) {
    opts = opts || {};
    var onSync = typeof opts.onSync === 'function' ? opts.onSync : function () { S.saveDraftSafe(); };
    var maxQuickChips = opts.maxQuickChips || 12;

    var wrap = S.h('div', { class: 'bt-ce-notes-widget' });
    var trayHost = S.h('div');
    var tabsHost = S.h('div', { class: 'bt-ce-flavor-tabs', role: 'tablist', 'aria-label': 'Flavor Note Categories' });
    var quickChipsHost = S.h('div', { class: 'bt-ce-chips', role: 'group', 'aria-label': 'Bag Tasting Note Suggestions' });
    var allCatalog = getAllFlavorNotesCatalog();

    function makeCheckSvgSpan() {
      var sp = S.h('span', { class: 'bt-ce-locked-check', 'aria-hidden': 'true' });
      sp.innerHTML = '<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8.5L6.4 11.8L13 4.6"/></svg>';
      return sp;
    }

    function removeLockedNote(noteName) {
      var low = String(noteName || '').toLowerCase();
      var next = parseBagNotesList(c.bag_notes).filter(function (x) { return x.toLowerCase() !== low; });
      c.bag_notes = next.join(', ');
      c.notes = c.bag_notes;
      delete ceUi.justLockedNotes[low];
      S.haptic('tick');
      paintTrayAndChips();
      onSync();
    }

    function paintTrayAndChips() {
      var curList = parseBagNotesList(c.bag_notes);
      var nowTs = Date.now();
      trayHost.textContent = '';

      if (curList.length) {
        var trayEl = S.h('div', {
          class: 'bt-ce-locked-tray',
          'data-bt-locked-flavors-tray': '1'
        },
          S.h('div', { class: 'bt-ce-locked-hd' },
            S.h('span', { class: 'bt-ce-locked-title' },
              S.iconEl('check-seal', { size: 13 }),
              S.h('span', { text: curList.length + ' Selected' })
            ),
            curList.length >= 2 ? S.h('button', {
              type: 'button',
              class: 'bt-ce-link-btn',
              text: 'Clear all',
              onclick: function () {
                c.bag_notes = '';
                c.notes = '';
                ceUi.justLockedNotes = Object.create(null);
                S.haptic('tick');
                paintTrayAndChips();
                onSync();
              }
            }) : null
          )
        );
        var listEl = S.h('div', { class: 'bt-ce-locked-list', role: 'list', 'aria-label': 'Selected bag tasting notes' });
        curList.forEach(function (noteTxt) {
          var low = noteTxt.toLowerCase();
          var isRecent = !!(ceUi.justLockedNotes[low] && (nowTs - ceUi.justLockedNotes[low]) < 1500);
          var rmBtn = S.h('button', {
            type: 'button',
            class: 'bt-ce-locked-rm',
            'data-remove-note': noteTxt,
            'aria-label': 'Remove ' + noteTxt,
            text: '\u00D7',
            onclick: function (ev) {
              if (ev && ev.stopPropagation) ev.stopPropagation();
              removeLockedNote(noteTxt);
            }
          });
          listEl.appendChild(S.h('span', {
            class: 'bt-ce-locked-pill' + (isRecent ? ' is-just-locked' : ''),
            'data-locked-note': noteTxt,
            role: 'listitem',
            title: 'Remove ' + noteTxt,
            onclick: function () { removeLockedNote(noteTxt); }
          },
            makeCheckSvgSpan(),
            S.h('span', { class: 'bt-ce-locked-txt', text: noteTxt }),
            rmBtn
          ));
        });
        trayEl.appendChild(listEl);
        trayHost.appendChild(trayEl);
      }

      var searchQ = String(ceUi.customNoteDraft || '').trim().toLowerCase();
      tabsHost.textContent = '';
      tabsHost.hidden = !!searchQ;
      if (!searchQ) {
        FLAVOR_NOTE_TABS.forEach(function (tab) {
          var activeTab = (ceUi.flavorCat || 'popular') === tab.key;
          tabsHost.appendChild(S.h('button', {
            type: 'button',
            role: 'tab',
            class: 'bt-ce-flavor-tab' + (activeTab ? ' is-active' : ''),
            'aria-selected': String(activeTab),
            text: tab.label,
            onclick: function () {
              ceUi.flavorCat = tab.key;
              S.haptic('tick');
              paintTrayAndChips();
            }
          }));
        });
      }

      quickChipsHost.textContent = '';
      var chipPool = [];
      if (searchQ) {
        chipPool = allCatalog.filter(function (fn) {
          return fn.toLowerCase().indexOf(searchQ) >= 0;
        }).slice(0, 12);
      } else {
        var catObj = FLAVOR_NOTE_TABS.find(function (t) { return t.key === (ceUi.flavorCat || 'popular'); }) || FLAVOR_NOTE_TABS[0];
        chipPool = catObj.notes.slice(0, maxQuickChips);
      }

      chipPool.forEach(function (fn) {
        var isPicked = curList.some(function (x) { return x.toLowerCase() === fn.toLowerCase(); });
        quickChipsHost.appendChild(S.h('button', {
          type: 'button',
          class: 'bt-ce-chip is-compact' + (isPicked ? ' is-active' : ''),
          'aria-pressed': String(isPicked),
          text: fn,
          onclick: function () {
            if (isPicked) {
              removeLockedNote(fn);
            } else {
              lockNotesIntoCoffee(c, fn);
              ceUi.customNoteDraft = '';
              if (customNoteInp) customNoteInp.value = '';
              S.haptic('tick');
              paintTrayAndChips();
              onSync();
            }
          }
        }));
      });

      if (searchQ && !chipPool.some(function (fn) { return fn.toLowerCase() === searchQ; })) {
        var formattedPreview = formatFlavorNoteToken(ceUi.customNoteDraft);
        if (formattedPreview) {
          quickChipsHost.appendChild(S.h('button', {
            type: 'button',
            class: 'bt-ce-chip is-compact is-active',
            text: '+ Add "' + formattedPreview + '"',
            onclick: function () {
              commitDraftFromInput(true);
            }
          }));
        }
      }
    }

    var customNoteInp = S.h('input', {
      type: 'text',
      'data-bt-bag-note-input': '1',
      value: ceUi.customNoteDraft || '',
      placeholder: 'Search or add tasting notes',
      'aria-label': 'Search or add bag tasting notes',
      oninput: function (e) {
        ceUi.customNoteDraft = e.target.value;
        paintTrayAndChips();
      },
      onkeydown: function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          commitDraftFromInput(true);
        }
      }
    });

    function commitDraftFromInput(keepFocus) {
      var raw = (customNoteInp && customNoteInp.value != null ? String(customNoteInp.value) : String(ceUi.customNoteDraft || '')).trim();
      if (!raw) return false;
      lockNotesIntoCoffee(c, raw);
      ceUi.customNoteDraft = '';
      if (customNoteInp) customNoteInp.value = '';
      S.haptic('snap');
      paintTrayAndChips();
      onSync();
      if (keepFocus && customNoteInp && typeof customNoteInp.focus === 'function') {
        try { customNoteInp.focus({ preventScroll: true }); } catch (_) {}
      }
      return true;
    }

    var lockBtn = S.h('button', {
      type: 'button',
      class: 'bt-ce-lock-btn',
      'data-bt-lock-note-btn': '1',
      onclick: function () {
        if (!commitDraftFromInput(true) && customNoteInp) {
          try { customNoteInp.focus({ preventScroll: true }); } catch (_) {}
        }
      }
    }, S.h('span', { text: '+ Add' }));

    paintTrayAndChips();
    wrap.appendChild(trayHost);
    wrap.appendChild(S.h('div', { class: 'bt-ce-note-entry' },
      S.h('div', { class: 'bt-ce-spotlight', style: 'flex:1;min-width:0' },
        S.iconEl('search-filter', { size: 15 }),
        customNoteInp
      ),
      lockBtn
    ));
    wrap.appendChild(tabsHost);
    wrap.appendChild(quickChipsHost);
    return wrap;
  }

  /* ---------- Sleek Interactive Month Calendar Roast Date & Cryo Picker ---------- */
  function buildRoastCalendarControl(cfg) {
    cfg = cfg || {};
    var c = cfg.coffee || {};
    var ui = cfg.uiState || ceUi;
    var onSync = typeof cfg.onSync === 'function' ? cfg.onSync : function () { S.saveDraftSafe(); };
    var showDetailLine = cfg.showDetailLine !== false;
    var showHeaderBadge = cfg.showHeaderBadge !== false;
    var headerTitle = cfg.headerTitle || 'Printed Roast Date & 0 \u00B0F Cryo-Freeze';
    var kickerOverride = cfg.kickerText || '';

    if (cfg.defaultOpen && !ui._calInitOpened) {
      ui.showDatePicker = true;
      ui._calInitOpened = true;
    }

    var todayIso = S.isoDaysAgo(0);
    var todayParts = parseIsoParts(todayIso) || { y: new Date().getFullYear(), m: new Date().getMonth(), d: new Date().getDate() };

    function ensureMonthInitialized(focusIso) {
      var ref = parseIsoParts(focusIso || c.roast_date || todayIso) || todayParts;
      if (!ui.calViewYear || ui.calViewMonth == null || ui.calViewMonth < 0) {
        ui.calViewYear = ref.y;
        ui.calViewMonth = ref.m;
      }
    }
    ensureMonthInitialized(c.roast_date || todayIso);

    var wrap = S.h('div', { class: 'bt-ce-date-wrap' });
    var hdSlot = S.h('div');
    var barSlot = S.h('div', { class: 'bt-ce-date-bar' });
    var popoverSlot = S.h('div');
    var detailSlot = S.h('div');

    function stepMonth(delta) {
      var m = ui.calViewMonth + delta;
      var y = ui.calViewYear;
      while (m < 0) { m += 12; y -= 1; }
      while (m > 11) { m -= 12; y += 1; }
      if (y > todayParts.y || (y === todayParts.y && m > todayParts.m)) {
        y = todayParts.y;
        m = todayParts.m;
      }
      ui.calViewYear = y;
      ui.calViewMonth = m;
      S.haptic('tick');
      paintCalendarOnly();
    }

    function selectDateIso(isoVal, targetMode) {
      var mode = targetMode || ui.datePickerTarget || 'roast';
      c._v64Touched = 'yes';
      if (mode === 'frozen') {
        c.frozen_date = isoVal;
        c.is_frozen = 'yes';
        c.dateUnsure = '';
        c.date_unknown = '';
        if (!c.roast_date || c.roast_date > isoVal) {
          c.roast_date = isoVal;
        }
      } else {
        c.roast_date = isoVal;
        c.dateUnsure = '';
        c.date_unknown = '';
        if (c.is_frozen === 'yes' && c.frozen_date && c.frozen_date < isoVal) {
          c.frozen_date = todayIso;
        }
      }
      var p = parseIsoParts(isoVal);
      if (p) {
        ui.calViewYear = p.y;
        ui.calViewMonth = p.m;
      }
      S.haptic('tick');
      paintAllInPlace();
      onSync(isoVal);
    }

    function markDateUnsure(toggleMode) {
      var nextUnsure = toggleMode ? !c.dateUnsure : true;
      c._v64Touched = 'yes';
      c.dateUnsure = nextUnsure ? 'yes' : '';
      c.date_unknown = c.dateUnsure;
      if (c.dateUnsure) {
        c.roast_date = '';
        c.is_frozen = '';
        c.frozen_date = '';
        ui.datePickerTarget = 'roast';
      }
      S.haptic('tick');
      paintAllInPlace();
      onSync('');
    }

    function paintHeaderAndTrigger() {
      var freshObj = computeSmrkeFreshnessStatus(c);
      hdSlot.textContent = '';
      if (showHeaderBadge) {
        hdSlot.appendChild(S.h('div', { class: 'bt-ce-card-hd' },
          S.h('span', { class: 'bt-ce-eyebrow', text: headerTitle }),
          S.h('span', { class: 'bt-ce-badge ' + freshObj.tone, text: freshObj.label })
        ));
      }

      barSlot.textContent = '';
      var hasRoastDate = !c.dateUnsure && !!parseIsoParts(c.roast_date);
      var dAgo = hasRoastDate ? S.daysSinceIso(c.roast_date) : null;

      if (cfg.showQuickChips) {
        var QUICK_ROAST_DAYS = [
          { d: 0,  lbl: 'Today' },
          { d: 3,  lbl: '3d ago' },
          { d: 7,  lbl: '1 wk' },
          { d: 14, lbl: '2 wks' },
          { d: 30, lbl: '1 mo' }
        ];
        var matchedQuick = hasRoastDate && c.is_frozen !== 'yes' && QUICK_ROAST_DAYS.some(function (q) { return q.d === dAgo; });
        var chipsRow = S.h('div', { class: 'bt-ce-date-quick-row', role: 'group', 'aria-label': 'Roast Date Quick Chips' });
        QUICK_ROAST_DAYS.forEach(function (q) {
          var qIso = S.isoDaysAgo(q.d);
          var isOn = !c.dateUnsure && c.is_frozen !== 'yes' && c.roast_date === qIso;
          chipsRow.appendChild(S.h('button', {
            type: 'button',
            class: 'bt-ce-chip bt-ce-date-chip' + (isOn ? ' is-active' : ''),
            'aria-pressed': String(isOn),
            text: q.lbl,
            onclick: function () {
              c.is_frozen = '';
              c.frozen_date = '';
              selectDateIso(qIso, 'roast');
            }
          }));
        });

        var calBtnLabel = c.is_frozen === 'yes'
          ? ('Frozen ' + (formatHumanIsoDate(c.roast_date) || ''))
          : (hasRoastDate && !matchedQuick ? formatHumanIsoDate(c.roast_date) : (c.dateUnsure ? 'Not on bag' : 'Pick Date'));
        var calTriggerBtn = S.h('button', {
          type: 'button',
          class: 'bt-ce-chip bt-ce-date-chip bt-ce-date-pick-btn' + (ui.showDatePicker || (hasRoastDate && !matchedQuick) || c.is_frozen === 'yes' || c.dateUnsure ? ' is-active' : ''),
          'data-roast-date-trigger': '1',
          'data-bt-roast-picker-trigger': '1',
          'aria-expanded': String(!!ui.showDatePicker),
          'aria-label': 'Pick custom roast date',
          onclick: function () {
            if (ui.showDatePicker && (ui.datePickerTarget || 'roast') === 'roast') {
              ui.showDatePicker = false;
            } else {
              ui.showDatePicker = true;
              ui.datePickerTarget = 'roast';
              var p = parseIsoParts(c.roast_date || todayIso) || todayParts;
              ui.calViewYear = p.y;
              ui.calViewMonth = p.m;
            }
            S.haptic('tick');
            paintAllInPlace();
          }
        }, S.iconEl('calendar-date', { size: 15 }), S.h('span', { text: calBtnLabel }));
        chipsRow.appendChild(calTriggerBtn);
        barSlot.appendChild(chipsRow);

        detailSlot.textContent = '';
        if (showDetailLine && (hasRoastDate || c.is_frozen === 'yes' || c.dateUnsure)) {
          var metaTxt = c.dateUnsure
            ? 'Unstamped bag · Uses safe 35s bloom'
            : (c.is_frozen === 'yes'
              ? ('Frozen 0 \u00B0F' + (c.roast_date ? ' · Roasted ' + formatHumanIsoDate(c.roast_date) : ''))
              : (formatHumanIsoDate(c.roast_date) + ' · ' + freshObj.shortState));
          detailSlot.appendChild(S.h('span', { class: 'bt-ce-date-hint', text: metaTxt }));
        }
        return;
      }

      var mainTxt = c.dateUnsure
        ? 'Not Printed on Bag'
        : (hasRoastDate ? formatHumanIsoDate(c.roast_date) : 'Pick Printed Roast Date');
      var subTxt = c.dateUnsure
        ? 'Safe 35s bloom baseline · Tap to pick a date'
        : (hasRoastDate
          ? ((dAgo === 0 ? 'Roasted Today' : (dAgo === 1 ? '1d ago' : dAgo + 'd ago')) + ' · ' + (freshObj.shortState || 'Peak Window'))
          : 'Tap to open month calendar');

      var triggerBtn = S.h('button', {
        type: 'button',
        class: 'bt-ce-date-trigger',
        'data-roast-date-trigger': '1',
        'data-bt-roast-picker-trigger': '1',
        'aria-expanded': String(!!ui.showDatePicker),
        'aria-label': 'Printed Roast Date: ' + mainTxt + ' (' + subTxt + ')',
        onclick: function () {
          if (ui.showDatePicker && (ui.datePickerTarget || 'roast') === 'roast') {
            ui.showDatePicker = false;
          } else {
            ui.showDatePicker = true;
            ui.datePickerTarget = 'roast';
            var p = parseIsoParts(c.roast_date || todayIso) || todayParts;
            ui.calViewYear = p.y;
            ui.calViewMonth = p.m;
          }
          S.haptic('tick');
          paintAllInPlace();
        }
      },
        S.h('span', { class: 'bt-ce-date-ico' }, S.iconEl('calendar-date', { size: 17 })),
        S.h('span', { class: 'bt-ce-date-copy' },
          S.h('span', { class: 'bt-ce-date-kicker', text: kickerOverride || 'Printed Roast Date' }),
          S.h('span', { class: 'bt-ce-date-main', text: mainTxt }),
          S.h('span', { class: 'bt-ce-date-sub', text: subTxt })
        ),
        S.h('span', { class: 'bt-ce-date-chev' }, S.iconEl('chevron-down', { size: 16 }))
      );
      barSlot.appendChild(triggerBtn);

      var pillsWrap = S.h('div', { class: 'bt-ce-date-pills' },
        S.h('button', {
          type: 'button',
          class: 'bt-ce-dontknow-pill' + (c.dateUnsure ? ' is-active' : ''),
          'data-dont-know': 'date',
          'aria-pressed': String(!!c.dateUnsure),
          onclick: function () { markDateUnsure(true); }
        }, c.dateUnsure ? makeInlineCheckSvg(12) : null, S.h('span', { text: 'Don\'t Know / Not on Bag' })),
        S.h('button', {
          type: 'button',
          class: 'bt-ce-chip is-compact' + (c.is_frozen === 'yes' ? ' is-active' : ''),
          'aria-pressed': String(c.is_frozen === 'yes'),
          onclick: function () {
            c._v64Touched = 'yes';
            c.is_frozen = c.is_frozen === 'yes' ? '' : 'yes';
            if (c.is_frozen === 'yes') {
              c.dateUnsure = '';
              c.date_unknown = '';
              if (!c.roast_date) c.roast_date = S.isoDaysAgo(7);
              if (!c.frozen_date) c.frozen_date = todayIso;
            } else {
              c.frozen_date = '';
              if (ui.datePickerTarget === 'frozen') ui.datePickerTarget = 'roast';
            }
            S.haptic('tick');
            paintAllInPlace();
            onSync(c.roast_date || '');
          }
        }, S.iconEl('cryo-snowflake', { size: 14 }), S.h('span', { text: 'Frozen at 0 \u00B0F' }))
      );

      if (c.is_frozen === 'yes') {
        var fzHuman = formatHumanIsoDate(c.frozen_date || todayIso) || 'Today';
        var isFzOpen = !!ui.showDatePicker && ui.datePickerTarget === 'frozen';
        pillsWrap.appendChild(S.h('button', {
          type: 'button',
          class: 'bt-ce-chip is-compact' + (isFzOpen ? ' is-active' : ''),
          'data-bt-frozen-picker-trigger': '1',
          'aria-expanded': String(isFzOpen),
          onclick: function () {
            if (ui.showDatePicker && ui.datePickerTarget === 'frozen') {
              ui.showDatePicker = false;
            } else {
              ui.showDatePicker = true;
              ui.datePickerTarget = 'frozen';
              var pf = parseIsoParts(c.frozen_date || todayIso) || todayParts;
              ui.calViewYear = pf.y;
              ui.calViewMonth = pf.m;
            }
            S.haptic('tick');
            paintAllInPlace();
          }
        }, S.iconEl('calendar-date', { size: 13 }), S.h('span', { text: 'Frozen On: ' + fzHuman }), S.iconEl('chevron-down', { size: 13 })));
      }
      barSlot.appendChild(pillsWrap);

      detailSlot.textContent = '';
      if (showDetailLine) {
        detailSlot.appendChild(S.h('span', {
          style: 'font-size:12px;color:var(--ink-secondary);line-height:1.35',
          text: freshObj.detail
        }));
      }
    }

    function paintCalendarOnly() {
      popoverSlot.textContent = '';
      if (!ui.showDatePicker) return;

      var freshObj = computeSmrkeFreshnessStatus(c);
      var w = freshObj.window || { ready: 5, peakEnd: 26 };
      var target = (c.is_frozen === 'yes' && ui.datePickerTarget === 'frozen') ? 'frozen' : 'roast';
      var activeIso = target === 'frozen' ? (c.frozen_date || todayIso) : (c.dateUnsure ? '' : (c.roast_date || ''));

      var vy = ui.calViewYear || todayParts.y;
      var vm = (ui.calViewMonth != null && ui.calViewMonth >= 0) ? ui.calViewMonth : todayParts.m;
      var firstDow = new Date(vy, vm, 1).getDay();
      var daysInMo = new Date(vy, vm + 1, 0).getDate();
      var atCurrentMonth = (vy === todayParts.y && vm === todayParts.m);

      var calEl = S.h('div', {
        class: 'bt-ce-cal-popover',
        'data-bt-roast-calendar': '1',
        role: 'region',
        'aria-label': target === 'frozen' ? 'Select Frozen On Date' : 'Select Printed Roast Date'
      });

      if (c.is_frozen === 'yes') {
        calEl.appendChild(S.h('div', { class: 'bt-ce-cal-mode-tabs', role: 'tablist', 'aria-label': 'Calendar target date' },
          S.h('button', {
            type: 'button',
            'aria-pressed': String(target === 'roast'),
            text: '1. Printed Roast Date' + (c.roast_date ? ' (' + formatHumanIsoDate(c.roast_date) + ')' : ''),
            onclick: function () {
              ui.datePickerTarget = 'roast';
              var pr = parseIsoParts(c.roast_date || todayIso) || todayParts;
              ui.calViewYear = pr.y; ui.calViewMonth = pr.m;
              S.haptic('tick');
              paintAllInPlace();
            }
          }),
          S.h('button', {
            type: 'button',
            'aria-pressed': String(target === 'frozen'),
            text: '2. Frozen On (' + (formatHumanIsoDate(c.frozen_date || todayIso) || 'Today') + ')',
            onclick: function () {
              ui.datePickerTarget = 'frozen';
              var pf = parseIsoParts(c.frozen_date || todayIso) || todayParts;
              ui.calViewYear = pf.y; ui.calViewMonth = pf.m;
              S.haptic('tick');
              paintAllInPlace();
            }
          })
        ));
      }

      calEl.appendChild(S.h('div', { class: 'bt-ce-cal-hd' },
        S.h('button', {
          type: 'button',
          class: 'bt-ce-cal-nav',
          'data-cal-nav': 'prev',
          'aria-label': 'Previous month',
          onclick: function () { stepMonth(-1); }
        }, S.iconEl('chevron-left', { size: 16 })),
        S.h('div', { class: 'bt-ce-cal-title-wrap' },
          S.h('div', { class: 'bt-ce-cal-title', text: _MONTHS_FULL[vm] + ' ' + vy }),
          S.h('div', {
            class: 'bt-ce-cal-subtitle',
            text: target === 'frozen'
              ? 'Tap the day this bag entered your 0 \u00B0F freezer'
              : 'Tap printed roast date · Future dates disabled'
          })
        ),
        S.h('div', { style: 'display:flex;align-items:center;gap:4px' },
          S.h('button', {
            type: 'button',
            class: 'bt-ce-cal-nav',
            'data-cal-nav': 'next',
            'aria-label': 'Next month',
            disabled: atCurrentMonth,
            onclick: function () { if (!atCurrentMonth) stepMonth(1); }
          }, S.iconEl('chevron-right', { size: 16 })),
          !cfg.hideDoneBtn ? S.h('button', {
            type: 'button',
            class: 'bt-ce-link-btn',
            text: 'Done',
            onclick: function () {
              ui.showDatePicker = false;
              S.haptic('tick');
              paintAllInPlace();
            }
          }) : null
        )
      ));

      calEl.appendChild(S.h('div', { class: 'bt-ce-cal-legend' },
        S.h('span', { class: 'bt-ce-cal-leg-item' },
          S.h('span', { class: 'bt-ce-cal-leg-swatch is-peak' }),
          S.h('span', {
            text: target === 'frozen'
              ? ('Ideal Freeze Window (Day ' + w.ready + '–' + w.peakEnd + ' post-roast)')
              : ('Peak Window Now (' + w.ready + '–' + w.peakEnd + 'd ago)')
          })
        ),
        target === 'roast' ? S.h('span', { class: 'bt-ce-cal-leg-item' },
          S.h('span', { class: 'bt-ce-cal-leg-swatch is-resting' }),
          S.h('span', { text: 'Resting (0–' + Math.max(0, w.ready - 1) + 'd ago)' })
        ) : null
      ));

      calEl.appendChild(S.h('div', { class: 'bt-ce-cal-weekdays', 'aria-hidden': 'true' },
        _WEEKDAYS_7.map(function (wd) { return S.h('span', { text: wd }); })
      ));

      var gridEl = S.h('div', { class: 'bt-ce-cal-grid', role: 'grid', 'aria-label': _MONTHS_FULL[vm] + ' ' + vy });
      for (var blank = 0; blank < firstDow; blank++) {
        gridEl.appendChild(S.h('span', { class: 'bt-ce-cal-empty', 'aria-hidden': 'true' }));
      }

      for (var dayNum = 1; dayNum <= daysInMo; dayNum++) {
        (function (d) {
          var cellIso = makeIsoFromParts(vy, vm, d);
          var isFuture = cellIso > todayIso;
          var beforeRoast = (target === 'frozen' && c.roast_date && cellIso < c.roast_date);
          var isDisabled = isFuture || beforeRoast;
          var isSelected = !isDisabled && activeIso === cellIso;
          var isToday = cellIso === todayIso;
          var isPeak = false;
          var isResting = false;

          if (!isDisabled) {
            if (target === 'roast') {
              var dAgoCell = daysBetweenIso(cellIso, todayIso);
              if (dAgoCell != null) {
                if (dAgoCell >= w.ready && dAgoCell <= w.peakEnd) isPeak = true;
                else if (dAgoCell >= 0 && dAgoCell < w.ready) isResting = true;
              }
            } else if (c.roast_date) {
              var dPostRoast = daysBetweenIso(c.roast_date, cellIso);
              if (dPostRoast != null && dPostRoast >= w.ready && dPostRoast <= w.peakEnd) isPeak = true;
            }
          }

          var cls = 'bt-ce-cal-day' +
            (isPeak ? ' is-peak' : '') +
            (isResting ? ' is-resting' : '') +
            (isToday ? ' is-today' : '') +
            (isSelected ? ' is-selected' : '');

          var ariaNote = isPeak ? ' (Peak Window)' : (isResting ? ' (Resting)' : '');
          gridEl.appendChild(S.h('button', {
            type: 'button',
            class: cls,
            'data-cal-day': String(d),
            'data-iso': cellIso,
            disabled: isDisabled,
            'aria-pressed': String(isSelected),
            'aria-label': formatHumanIsoDate(cellIso) + ariaNote,
            text: String(d),
            onclick: function () {
              if (!isDisabled) selectDateIso(cellIso, target);
            }
          }));
        })(dayNum);
      }
      calEl.appendChild(gridEl);

      var nativeDateInp = S.h('input', {
        type: 'date',
        class: 'bt-ce-cal-native',
        max: todayIso,
        min: (target === 'frozen' && c.roast_date) ? c.roast_date : '',
        value: activeIso,
        'aria-label': target === 'frozen' ? 'Type or pick frozen date' : 'Type or pick printed roast date',
        onchange: function (e) {
          var v = String(e.target.value || '').trim();
          if (v && v <= todayIso) selectDateIso(v, target);
        }
      });

      calEl.appendChild(S.h('div', { class: 'bt-ce-cal-foot' },
        S.h('div', { class: 'bt-ce-cal-shortcuts' },
          S.h('button', {
            type: 'button',
            class: 'bt-ce-chip is-compact' + (activeIso === todayIso ? ' is-active' : ''),
            'data-cal-shortcut': 'today',
            text: 'Today',
            onclick: function () { selectDateIso(todayIso, target); }
          }),
          S.h('button', {
            type: 'button',
            class: 'bt-ce-chip is-compact' + (activeIso === S.isoDaysAgo(1) ? ' is-active' : ''),
            'data-cal-shortcut': 'yesterday',
            text: 'Yesterday',
            onclick: function () { selectDateIso(S.isoDaysAgo(1), target); }
          }),
          target === 'roast' ? S.h('button', {
            type: 'button',
            class: 'bt-ce-chip is-compact' + (c.dateUnsure ? ' is-active' : ''),
            'data-cal-shortcut': 'unsure',
            text: 'Not Printed on Bag',
            onclick: function () { markDateUnsure(false); }
          }) : null,
          cfg.showQuickChips ? S.h('button', {
            type: 'button',
            class: 'bt-ce-chip is-compact' + (c.is_frozen === 'yes' ? ' is-active' : ''),
            'aria-pressed': String(c.is_frozen === 'yes'),
            onclick: function () {
              c._v64Touched = 'yes';
              c.is_frozen = c.is_frozen === 'yes' ? '' : 'yes';
              if (c.is_frozen === 'yes') {
                c.dateUnsure = '';
                c.date_unknown = '';
                if (!c.roast_date) c.roast_date = S.isoDaysAgo(7);
                if (!c.frozen_date) c.frozen_date = todayIso;
              } else {
                c.frozen_date = '';
                if (ui.datePickerTarget === 'frozen') ui.datePickerTarget = 'roast';
              }
              S.haptic('tick');
              paintAllInPlace();
              onSync(c.roast_date || '');
            }
          }, S.iconEl('cryo-snowflake', { size: 13 }), S.h('span', { text: 'Frozen 0 \u00B0F' })) : null
        ),
        S.h('label', { class: 'bt-ce-cal-native-wrap' },
          S.h('span', { text: 'Type year:' }),
          nativeDateInp
        )
      ));

      popoverSlot.appendChild(calEl);
    }

    function paintAllInPlace() {
      paintHeaderAndTrigger();
      paintCalendarOnly();
    }

    paintAllInPlace();
    wrap.appendChild(hdSlot);
    wrap.appendChild(barSlot);
    wrap.appendChild(popoverSlot);
    wrap.appendChild(detailSlot);
    return wrap;
  }

  function getAgtronToolMode() {
    try {
      if (typeof btToolMode === 'function') {
        var m = btToolMode('agtron');
        if (m) return m;
      }
      var a = S.getApp();
      var tm = a && a.prefs && a.prefs.toolModes;
      if (tm && (tm.agtron || tm.omni)) return tm.agtron || tm.omni;
    } catch (_) {}
    return 'optional';
  }

  function formatProcessDisplay(proc) {
    if (!proc || proc === 'unknown') return '';
    var map = {
      washed: 'Washed',
      natural: 'Natural',
      honey: 'Honey',
      'wet-hulled': 'Wet-Hulled',
      anaerobic: 'Anaerobic / Co-Ferment'
    };
    var k = String(proc).toLowerCase();
    if (map[k]) return map[k];
    return String(proc).replace(/-/g, ' ').replace(/\b\w/g, function (ch) { return ch.toUpperCase(); });
  }

  function formatActiveCoffeeSublabel(c) {
    c = c || {};
    var parts = [];
    if (c.nameUnsure === 'yes') parts.push('Unlabeled Bag');
    else {
      if (c.roaster && String(c.roaster).trim()) parts.push(String(c.roaster).trim());
      if (c.name && String(c.name).trim()) parts.push(String(c.name).trim());
    }
    if (!parts.length && c.origin && String(c.origin).trim()) parts.push(String(c.origin).trim());
    var rObj = S.ROAST_STOPS.find(function (x) { return x.key === c.roast; });
    if (rObj) parts.push(rObj.label);
    if (c.process && c.process !== 'unknown') parts.push(formatProcessDisplay(c.process));
    if (c.roast_date && !c.dateUnsure) {
      var dA = S.daysSinceIso(c.roast_date);
      if (dA != null) parts.push(dA === 0 ? 'Today' : (dA + 'd ago'));
    }
    if (!parts.length) return 'No coffee loaded yet \u00B7 Skipped fields use balanced defaults';
    if (c.isBlend === true && Array.isArray(c.blendComponents) && c.blendComponents.length >= 2) {
      var bSum = getBlendSummaryInfo(c);
      var extraCount = (bSum.parts ? bSum.parts.length : 2) - 1;
      parts.push('+ ' + (extraCount > 1 ? (extraCount + ' mix bags') : (bSum.nameB || 'Bag 2')) + ' (' + (bSum.parts ? bSum.parts.map(function (p) { return p.pct + '%'; }).join('/') : (bSum.pctA + '/' + bSum.pctB)) + ')');
    }
    return parts.join(' \u00B7 ');
  }

  function resolveActivePalateBiasText(aObj) {
    try {
      var sh = S.getShell();
      var p = (aObj && aObj.prefs) || (S.getApp() && S.getApp().prefs) || {};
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

  function buildTopCoffeeGuideCard(c, handlers) {
    c = c || {};
    handlers = handlers || {};
    var onJump = typeof handlers.onJump === 'function' ? handlers.onJump : function () {};
    var onFillRemaining = typeof handlers.onFillRemaining === 'function' ? handlers.onFillRemaining : null;
    var onFillAndContinue = typeof handlers.onFillAndContinue === 'function' ? handlers.onFillAndContinue : null;

    var missing = getMissingRequiredFields(c);
    var answeredCount = 7 - missing.length;
    var isAllReady = missing.length === 0;
    var pct = Math.round((answeredCount / 7) * 100);

    var TILES_8 = [
      { key: 'name',      lbl: '1. Coffee & Roaster' },
      { key: 'roast',     lbl: '2. Roast Level' },
      { key: 'process',   lbl: '3. Process' },
      { key: 'origin',    lbl: '4. Origin' },
      { key: 'date',      lbl: '5. Roast Date' },
      { key: 'elevation', lbl: '6. Elevation' },
      { key: 'notes',     lbl: '7. Bag Flavors' },
      { key: 'varietal',  lbl: '8. Varietal' }
    ];

    var gridEl = S.h('div', { class: 'bt-ce-guide-grid', role: 'group', 'aria-label': 'Your Coffee Guide live summary' });
    TILES_8.forEach(function (t) {
      var st = getFieldStatus(c, t.key);
      var valChildren = [];
      if (st.state === 'answered') {
        valChildren.push(makeInlineCheckSvg(12));
        if (st.colorHex) {
          valChildren.push(S.h('span', { class: 'bt-ce-roast-dot', style: 'background:' + st.colorHex }));
        }
        valChildren.push(S.h('span', { class: 'bt-ce-guide-tile-val-txt', text: st.valueText }));
      } else if (st.state === 'unsure') {
        valChildren.push(makeInlineCheckSvg(12));
        valChildren.push(S.h('span', { class: 'bt-ce-guide-tile-val-txt', text: st.valueText }));
      } else if (st.state === 'optional') {
        valChildren.push(S.h('span', { class: 'bt-ce-guide-tile-val-txt', text: st.valueText }));
      } else {
        valChildren.push(S.h('span', { class: 'bt-ce-guide-tile-val-txt', text: 'Needed →' }));
      }

      gridEl.appendChild(S.h('button', {
        type: 'button',
        class: 'bt-ce-guide-tile is-' + st.state,
        'data-guide-jump': t.key,
        'aria-label': t.lbl + ': ' + st.valueText + ' (tap to jump to input)',
        onclick: function () {
          S.haptic('tick');
          onJump(t.key);
        }
      },
        S.h('span', { class: 'bt-ce-guide-tile-lbl', text: t.lbl }),
        S.h('span', { class: 'bt-ce-guide-tile-val' }, valChildren)
      ));
    });

    var footEl = S.h('div', { class: 'bt-ce-guide-foot' },
      S.h('span', {
        class: 'bt-ce-guide-hint',
        text: isAllReady
          ? 'All 7 brew & preference fields answered — tap any tile to edit.'
          : 'Tap any tile to jump straight to that field, or set unknown items in 1 tap:'
      }),
      !isAllReady && onFillRemaining ? S.h('button', {
        type: 'button',
        id: 'bt-step1-fill-remaining-btn',
        class: 'bt-ce-fill-dontknow-btn',
        onclick: function () {
          S.haptic('snap');
          onFillRemaining();
        }
      }, S.h('span', { text: 'Set Remaining (' + missing.length + ') to "Don\'t Know"' })) : S.h('button', {
        type: 'button',
        class: 'bt-ce-link-btn',
        text: 'Bag X-Ray →',
        onclick: function () { flushPendingStep1Drafts(c); openCoffeeFactsSheet(); }
      })
    );

    var bannerInline = null;
    if (!isAllReady && ceUi.validationPromptOpen) {
      var missingNames = missing.map(function (m) { return m.shortLabel; }).join(', ');
      bannerInline = S.h('div', { class: 'bt-ce-req-banner', id: 'bt-step1-req-banner', role: 'alert' },
        S.h('div', { class: 'bt-ce-req-banner-title' },
          S.iconEl('alert-triangle', { size: 17 }),
          S.h('span', { text: 'Please pick a value or tap "Don\'t Know" for: ' + missingNames + ' — or tap below to continue now:' })
        ),
        onFillAndContinue ? S.h('button', {
          type: 'button',
          id: 'bt-step1-fill-unknown-continue-btn',
          class: 'bt-ce-req-escape-btn',
          onclick: function () {
            S.haptic('snap');
            onFillAndContinue();
          }
        }, S.h('span', { text: 'Fill Remaining as Don\'t Know & Continue →' })) : null
      );
    }

    var countChildren = [];
    if (isAllReady) countChildren.push(makeInlineCheckSvg(12));
    countChildren.push(S.h('span', { text: answeredCount + ' of 7 Answered' }));

    return S.h('section', {
      class: 'bt-ce-top-guide',
      id: 'bt-step1-top-guide',
      'aria-label': 'Your Coffee Passport Guide'
    },
      S.h('div', { class: 'bt-ce-guide-hd' },
        S.h('div', { class: 'bt-ce-guide-hd-row' },
          S.h('div', { class: 'bt-ce-guide-title-wrap' },
            S.h('span', { class: 'bt-ce-guide-kicker', text: 'Your Coffee Passport · Live Summary' }),
            S.h('h2', { class: 'bt-ce-guide-title', text: (c.name && c.nameUnsure !== 'yes') ? ([c.roaster, c.name].filter(Boolean).join(' · ')) : 'Your Coffee Guide' })
          ),
          S.h('span', { class: 'bt-ce-guide-count' + (isAllReady ? ' is-ready' : '') }, countChildren)
        ),
        S.h('div', { class: 'bt-ce-guide-prog', 'aria-hidden': 'true' },
          S.h('i', { class: 'bt-ce-guide-prog-fill', style: 'width:' + pct + '%' })
        )
      ),
      S.h('div', { class: 'bt-ce-guide-body' },
        gridEl,
        footEl,
        bannerInline
      )
    );
  }

  /* ---------- Module-Scoped DiFluid Omni Live BLE Auto-Sync (Agtron Roast & PSD D50) ---------- */
  var _omniBleEventBound = false;
  var _omniBleSubSource = null;
  var _omniBleSubUnsub = null;
  var _activeStep1Hook = null;
  var _lastOmniToastAt = 0;
  var _lastOmniToastSig = '';
  var _prevOmniSubState = { connected: false, sim: false, agSig: '', psdSig: '' };

  function getOmniBleStateSafe() {
    try {
      var ble = (typeof window !== 'undefined' && window.BTBle) ? window.BTBle : null;
      if (ble && typeof ble.getState === 'function') return ble.getState() || {};
    } catch (e) {}
    return {};
  }

  function mapOmniAgtronToCanonicalRoast(agVal) {
    var n = parseFloat(agVal);
    if (!isFinite(n) || n <= 0) return { roastKey: 'medium', label: 'Medium' };
    var codecs = (typeof window !== 'undefined' && window.BTBleCodecs) ? window.BTBleCodecs : null;
    var mappedKey = '';
    if (codecs && typeof codecs.agtronToRoastSwatch === 'function') {
      try {
        var sw = codecs.agtronToRoastSwatch(n);
        if (sw) {
          var cand = sw.roastKey || sw.roast || '';
          if (cand === 'light-medium') cand = 'medium-light';
          if (S.ROAST_STOPS.some(function (r) { return r.key === cand; })) {
            mappedKey = cand;
          }
        }
      } catch (e) {}
    }
    if (!mappedKey) {
      if (n >= 86) mappedKey = 'ultra-light';
      else if (n >= 78) mappedKey = 'light';
      else if (n >= 68) mappedKey = 'medium-light';
      else if (n >= 55) mappedKey = 'medium';
      else if (n >= 44) mappedKey = 'medium-dark';
      else mappedKey = 'dark';
    }
    var rObj = S.ROAST_STOPS.find(function (r) { return r.key === mappedKey; });
    return {
      roastKey: mappedKey,
      label: (rObj && rObj.label) || mappedKey
    };
  }

  function applyLiveOmniReading(detail, opts) {
    if (!detail || typeof detail !== 'object') return false;
    opts = opts || {};
    var pktType = String(detail.packetType || '').toLowerCase();
    if (pktType === 'battery' || pktType === 'histogram' || pktType === 'ack') return false;

    var hasBean = detail.beanAgtron != null && isFinite(+detail.beanAgtron) && +detail.beanAgtron > 0;
    var hasGround = detail.groundAgtron != null && isFinite(+detail.groundAgtron) && +detail.groundAgtron > 0;
    var hasAny = detail.agtron != null && isFinite(+detail.agtron) && +detail.agtron > 0;
    var hasAgtron = (pktType !== 'psd') && (hasBean || hasGround || hasAny);
    var hasPsd = (pktType !== 'agtron') && detail.d50Um != null && isFinite(+detail.d50Um) && +detail.d50Um > 80;

    if (!hasAgtron && !hasPsd) return false;

    var a = S.getApp();
    a.coffee = a.coffee || {};
    a.prefs = a.prefs || {};
    a.brew = a.brew || {};
    var c = a.coffee;
    var nowMs = Date.now();
    var agRounded = 0;
    var roastLabel = '';
    var d50Rounded = 0;

    if (hasAgtron) {
      var agVal = hasBean ? +detail.beanAgtron : (hasGround ? +detail.groundAgtron : +detail.agtron);
      agRounded = Math.round(agVal);
      c.agtron = agRounded;
      c.agtron_scale = 'omni';
      if (hasBean) c.bean_agtron = Math.round(+detail.beanAgtron * 10) / 10;
      if (hasGround) c.ground_agtron = Math.round(+detail.groundAgtron * 10) / 10;
      else if (hasAny && !hasBean) c.ground_agtron = Math.round(+detail.agtron * 10) / 10;

      var mapped = mapOmniAgtronToCanonicalRoast(agVal);
      c.roast = mapped.roastKey;
      roastLabel = mapped.label;
      c.roastUnsure = '';
      c.roast_unknown = '';
      c._v64Touched = 'yes';
      ceUi.showRoastMeter = true;
    }

    if (hasPsd) {
      d50Rounded = Math.round(+detail.d50Um);
      a.prefs.omniLastD50Um = d50Rounded;
      a.brew.measuredD50Um = d50Rounded;
    }

    S.saveDraftSafe();
    S.notifyChromeSafe();

    if (typeof _activeStep1Hook === 'function') {
      try { _activeStep1Hook(); } catch (e) {}
    }

    var toastSig = (hasAgtron ? ('ag:' + agRounded + ':' + c.roast) : '') + '|' + (hasPsd ? ('d50:' + d50Rounded) : '');
    var isDup = (nowMs - _lastOmniToastAt < 260) && (toastSig === _lastOmniToastSig);
    if (!isDup && !opts.silent) {
      _lastOmniToastAt = nowMs;
      _lastOmniToastSig = toastSig;
      S.haptic('snap');
      if (hasAgtron) {
        S.toastSafe('DiFluid Omni Auto-Synced: Agtron ' + agRounded + ' (' + roastLabel + ')' + (hasPsd ? (' \u00B7 D50 ' + d50Rounded + ' \u00B5m') : ''));
      } else if (hasPsd) {
        S.toastSafe('DiFluid Omni Grind Auto-Synced: D50 ' + d50Rounded + ' \u00B5m');
      }
    }
    return true;
  }

  function ensureStep1OmniListeners() {
    if (typeof window === 'undefined') return;
    if (!_omniBleEventBound && typeof window.addEventListener === 'function') {
      _omniBleEventBound = true;
      window.addEventListener('bt-ble-omni', function (ev) {
        var d = (ev && ev.detail) || {};
        applyLiveOmniReading(d, { fromEvent: true });
      });
    }
    var ble = window.BTBle;
    if (ble && typeof ble.subscribe === 'function' && _omniBleSubSource !== ble) {
      if (_omniBleSubUnsub) {
        try { _omniBleSubUnsub(); } catch (e) {}
        _omniBleSubUnsub = null;
      }
      _omniBleSubSource = ble;
      try {
        _omniBleSubUnsub = ble.subscribe(function (bst) {
          if (!bst) return;
          var conn = !!(bst.omniConnected || (bst.slots && bst.slots.omni && bst.slots.omni.connected));
          var sim = !!bst.simulatorActive;
          var om = bst.lastOmni || null;
          var agNow = om && (om.beanAgtron > 0 ? Math.round(om.beanAgtron) : (om.groundAgtron > 0 ? Math.round(om.groundAgtron) : (om.agtron > 0 ? Math.round(om.agtron) : 0)));
          var d50Now = (om && om.d50Um > 80) ? Math.round(+om.d50Um) : 0;
          var agSig = agNow > 0 ? (String(om.id || '') + ':' + agNow) : '';
          var psdSig = d50Now > 80 ? (String(om.id || '') + ':' + d50Now) : '';

          var connChanged = (conn !== _prevOmniSubState.connected) || (sim !== _prevOmniSubState.sim);
          var newAg = !!(agSig && agSig !== _prevOmniSubState.agSig && (conn || sim));
          var newPsd = !!(psdSig && psdSig !== _prevOmniSubState.psdSig && (conn || sim));
          _prevOmniSubState = { connected: conn, sim: sim, agSig: agSig, psdSig: psdSig };

          if ((newAg || newPsd) && om) {
            var subDetail = {};
            if (newAg) {
              if (om.beanAgtron != null) subDetail.beanAgtron = om.beanAgtron;
              if (om.groundAgtron != null) subDetail.groundAgtron = om.groundAgtron;
              if (om.agtron != null) subDetail.agtron = om.agtron;
            }
            if (newPsd) {
              subDetail.d50Um = om.d50Um;
            }
            applyLiveOmniReading(subDetail, { fromSubscribe: true });
            return;
          }
          if (connChanged && typeof _activeStep1Hook === 'function') {
            if (conn) ceUi.showRoastMeter = true;
            try { _activeStep1Hook(); } catch (e) {}
          }
        });
      } catch (e) {}
    }
  }
  ensureStep1OmniListeners();

  function buildStep1OmniControls(repaintFn, coffeeObj) {
    ensureStep1OmniListeners();
    var bst = getOmniBleStateSafe();
    var omniConnected = !!(bst.omniConnected || (bst.slots && bst.slots.omni && bst.slots.omni.connected));
    var omniActive = !!(omniConnected || bst.simulatorActive);
    var curC = coffeeObj || (S.getApp() && S.getApp().coffee) || {};
    var omniAg = curC.ground_agtron || curC.bean_agtron || curC.agtron || '';
    var omniScanned = !!(omniAg && curC.agtron_scale === 'omni');
    var showOmniBadge = omniActive || omniScanned;
    return S.h('span', { class: 'bt-ce-omni-row' },
      showOmniBadge ? S.h('span', {
        class: 'bt-ce-badge is-good',
        id: 'bt-step1-omni-badge',
        text: omniActive ? 'Omni Connected' : ('Omni Agtron ' + omniAg)
      }) : null,
      S.h('button', {
        type: 'button',
        id: 'bt-step1-omni-btn',
        class: 'bt-ce-omni-btn' + (omniActive ? ' is-active' : ''),
        onclick: function () {
          var ble = (typeof window !== 'undefined' && window.BTBle) ? window.BTBle : null;
          var cur = (ble && typeof ble.getState === 'function') ? (ble.getState() || {}) : {};
          var isConnNow = !!(cur.omniConnected || (cur.slots && cur.slots.omni && cur.slots.omni.connected) || cur.simulatorActive);
          if (isConnNow && ble) {
            S.haptic('tick');
            if (typeof ble.triggerOmniScan === 'function') {
              Promise.resolve(ble.triggerOmniScan('roast')).catch(function () {});
            } else if (typeof ble.requestOmniAgtron === 'function') {
              Promise.resolve(ble.requestOmniAgtron()).catch(function () {});
            } else if (typeof ble.triggerOmniRead === 'function') {
              Promise.resolve(ble.triggerOmniRead('filter_light')).catch(function () {});
            }
            return;
          }
          if (ble && typeof ble.connectOmni === 'function') {
            Promise.resolve(ble.connectOmni()).then(function () {
              ceUi.showRoastMeter = true;
              if (typeof repaintFn === 'function') repaintFn();
            }).catch(function () {});
          } else {
            S.openSheetSafe('ble-devices', null, { detent: 'full', title: 'Bluetooth Scales, R2, Omni & Smart Gear' });
          }
        }
      }, S.iconEl('ble-wave', { size: 14 }), S.h('span', { text: omniActive ? 'Scan Omni' : 'Pair Omni' }))
    );
  }

  /* -------------------- v8.0 Multi-Bag Mix Mode (2–3+ Coffees) -------------------- */
  var BLEND_ROAST_ORDER = ['ultra-light', 'light', 'medium-light', 'medium', 'medium-dark', 'dark'];
  var BLEND_PROCESS_OPTS = [
    ['', 'Process (optional)'], ['washed', 'Washed'], ['natural', 'Natural'], ['honey', 'Honey'],
    ['anaerobic', 'Anaerobic'], ['wet-hulled', 'Wet-Hulled'], ['experimental', 'Experimental']
  ];

  function blendCleanStr(v) {
    var s = String(v == null ? '' : v).trim();
    return /^(unknown|undefined|null|--|nan)$/i.test(s) ? '' : s;
  }

  function blendDoseTotal(a) {
    var d = +((a && a.brew && a.brew.dose) || 15);
    return (isFinite(d) && d > 0) ? d : 15;
  }

  function blendComponentFromCoffee(src, prev) {
    src = src || {};
    prev = prev || {};
    var agRaw = src.agtron != null && src.agtron !== '' && src.coffeeId != null ? src.agtron : (src.ground_agtron || src.bean_agtron || src.agtron || '');
    var agNum = parseFloat(agRaw);
    var decRaw = src.decaf;
    var decOut = (decRaw === 'half-caf' || src.decaf_process === 'half-caf') ? 'half-caf' : ((decRaw === 'yes' || decRaw === true) ? 'yes' : '');
    return {
      coffeeId: String(src.coffeeId || src.coffee_id || src.id || prev.coffeeId || ''),
      name: blendCleanStr(src.name || src.coffee_name),
      roaster: blendCleanStr(src.roaster),
      roast: blendCleanStr(src.roast || src.rlevel || src.roast_level),
      agtron: (isFinite(agNum) && agNum > 0) ? agNum : '',
      bean_agtron: (isFinite(parseFloat(src.bean_agtron)) && parseFloat(src.bean_agtron) > 0) ? parseFloat(src.bean_agtron) : '',
      ground_agtron: (isFinite(parseFloat(src.ground_agtron)) && parseFloat(src.ground_agtron) > 0) ? parseFloat(src.ground_agtron) : '',
      process: blendCleanStr(src.process),
      origin: blendCleanStr(src.origin),
      elevation_m: (isFinite(+src.elevation_m) && +src.elevation_m > 0) ? Math.round(+src.elevation_m) : '',
      density: blendCleanStr(src.density),
      varietal: blendCleanStr(src.varietal),
      decaf: decOut,
      species: blendCleanStr(src.species) || 'arabica',
      weightG: (isFinite(+prev.weightG) && +prev.weightG > 0) ? +prev.weightG : '',
      ratioPct: (isFinite(+prev.ratioPct) && +prev.ratioPct > 0) ? +prev.ratioPct : ''
    };
  }

  function blendIsEmptyComp(comp) {
    return !comp || !(comp.name || comp.roaster || comp.roast || comp.process || comp.coffeeId);
  }

  /* Shared N-bag split allocation helper keeping ratioPct sum === 100 and weightG sum === _r1(dose) */
  function applyBlendSplitToComps(comps, changedIdx, rawVal, a) {
    comps = Array.isArray(comps) ? comps : [];
    var n = comps.length;
    if (n < 2) return comps;
    var idx = Math.max(0, Math.min(n - 1, Math.round(+changedIdx || 0)));
    var maxAllowed = 100 - (n - 1);
    var nextVal = Math.max(1, Math.min(maxAllowed, Math.round(+rawVal || Math.floor(100 / n))));
    var rem = 100 - nextVal;
    if (n === 2) {
      comps[idx].ratioPct = nextVal;
      comps[1 - idx].ratioPct = rem;
    } else {
      var otherIndices = [];
      var otherSum = 0;
      for (var oi = 0; oi < n; oi++) {
        if (oi === idx) continue;
        otherIndices.push(oi);
        otherSum += (+comps[oi].ratioPct > 0 ? +comps[oi].ratioPct : 1);
      }
      comps[idx].ratioPct = nextVal;
      var distributed = 0;
      for (var k = 0; k < otherIndices.length; k++) {
        var targetI = otherIndices[k];
        if (k === otherIndices.length - 1) {
          comps[targetI].ratioPct = Math.max(1, rem - distributed);
        } else {
          var share = Math.max(1, Math.round((rem * (+comps[targetI].ratioPct > 0 ? +comps[targetI].ratioPct : 1)) / Math.max(1, otherSum)));
          var maxSafe = rem - distributed - (otherIndices.length - 1 - k);
          share = Math.min(share, maxSafe);
          comps[targetI].ratioPct = share;
          distributed += share;
        }
      }
    }
    var dose = Math.round(blendDoseTotal(a) * 10) / 10;
    var minEach = dose >= n * 0.1 ? 0.1 : 0;
    var sumW = 0;
    for (var wIdx = 0; wIdx < n; wIdx++) {
      if (wIdx === n - 1) {
        comps[wIdx].weightG = Math.max(minEach, Math.round((dose - sumW) * 10) / 10);
      } else {
        var maxSafeW = Math.max(minEach, Math.round((dose - sumW - (n - 1 - wIdx) * minEach) * 10) / 10);
        var wVal = Math.max(minEach, Math.round(dose * (comps[wIdx].ratioPct / 100) * 10) / 10);
        wVal = Math.min(wVal, maxSafeW);
        comps[wIdx].weightG = wVal;
        sumW = Math.round((sumW + wVal) * 10) / 10;
      }
    }
    return comps;
  }

  /* N-bag blend normalization supporting 2–3+ coffees summing to exact 100% and brew dose */
  function normalizeBlendWeights(comps, a) {
    comps = Array.isArray(comps) ? comps : [];
    var n = comps.length;
    if (n < 2) return comps;
    var dose = Math.round(blendDoseTotal(a) * 10) / 10;
    var hasPcts = comps.every(function (x) { return +x.ratioPct > 0; });
    var hasWeights = comps.every(function (x) { return +x.weightG > 0; });
    var pcts = [];
    if (hasPcts) {
      var totP = comps.reduce(function (s, x) { return s + (+x.ratioPct || 0); }, 0);
      var accP = 0;
      for (var j = 0; j < n; j++) {
        if (j === n - 1) {
          pcts.push(Math.max(1, 100 - accP));
        } else {
          var rawP = Math.max(1, Math.round(((+comps[j].ratioPct || 0) / Math.max(1, totP)) * 100));
          var maxSafeP = 100 - accP - (n - 1 - j);
          var p2 = Math.min(rawP, maxSafeP);
          accP += p2;
          pcts.push(p2);
        }
      }
    } else if (hasWeights) {
      var totW = comps.reduce(function (s, x) { return s + (+x.weightG || 0); }, 0);
      var accPW = 0;
      for (var i = 0; i < n; i++) {
        if (i === n - 1) {
          pcts.push(Math.max(1, 100 - accPW));
        } else {
          var rawPW = Math.max(1, Math.round(((+comps[i].weightG || 0) / Math.max(0.1, totW)) * 100));
          var maxSafePW = 100 - accPW - (n - 1 - i);
          var p = Math.min(rawPW, maxSafePW);
          accPW += p;
          pcts.push(p);
        }
      }
    } else {
      var baseP = Math.floor(100 / n);
      var remP = 100 - baseP * n;
      for (var k = 0; k < n; k++) {
        pcts.push(baseP + (k === 0 ? remP : 0));
      }
    }
    var minEach = dose >= n * 0.1 ? 0.1 : 0;
    var sumW = 0;
    for (var idx = 0; idx < n; idx++) {
      comps[idx].ratioPct = pcts[idx];
      if (idx === n - 1) {
        comps[idx].weightG = Math.max(minEach, Math.round((dose - sumW) * 10) / 10);
      } else {
        var maxSafeW = Math.max(minEach, Math.round((dose - sumW - (n - 1 - idx) * minEach) * 10) / 10);
        var w = Math.max(minEach, Math.round(dose * (pcts[idx] / 100) * 10) / 10);
        w = Math.min(w, maxSafeW);
        comps[idx].weightG = w;
        sumW = Math.round((sumW + w) * 10) / 10;
      }
    }
    return comps;
  }

  /* True when the coffee fields hold the combined blend identity (finalized here, or hydrated by Journal Re-brew) */
  function isBlendSummaryState(c) {
    if (!c) return false;
    if (c._blendSummaryOn) return true;
    if (c._blendSummaryOn === false) return false;
    var comps = Array.isArray(c.blendComponents) ? c.blendComponents : [];
    if (!comps[0] || !comps[0].name) return false;
    return String(c.id || '').indexOf('blend_') === 0 || c.blend === 'blend' || / \+ .+ Blend$/.test(String(c.name || ''));
  }

  /* Coffee A as it currently stands (live fields while editing, or the stored component after finalize) */
  function getBlendA(c) {
    var comps = Array.isArray(c.blendComponents) ? c.blendComponents : [];
    if (isBlendSummaryState(c) && comps[0]) return comps[0];
    return blendComponentFromCoffee(c, comps[0]);
  }

  function ensureBlendComponents(c, a) {
    var comps = Array.isArray(c.blendComponents) ? c.blendComponents : null;
    var A = getBlendA(c);
    var out;
    if (comps && comps.length >= 2 && comps.every(function (x) { return x && typeof x === 'object'; })) {
      comps[0] = Object.assign({}, A);
      out = comps;
    } else {
      out = [Object.assign({}, A)];
      if (comps) {
        for (var i = 1; i < comps.length; i++) {
          if (comps[i] && typeof comps[i] === 'object') {
            out.push(Object.assign({}, comps[i]));
          }
        }
      }
      if (out.length < 2) {
        out.push(blendComponentFromCoffee({}, {}));
      }
      c.blendComponents = out;
    }
    var sumPct = out.reduce(function (s, x) { return s + (+x.ratioPct || 0); }, 0);
    var hasValidPcts = out.every(function (x) { return +x.ratioPct > 0; }) && Math.abs(sumPct - 100) <= 0.5;
    var dose = blendDoseTotal(a);
    var sumW = out.reduce(function (s, x) { return s + (+x.weightG || 0); }, 0);
    var hasValidWeights = out.every(function (x) { return +x.weightG > 0; }) && Math.abs(sumW - dose) <= 0.06;
    if (hasValidPcts && hasValidWeights) {
      return out;
    }
    if (hasValidPcts) {
      out.forEach(function (x) { x.weightG = 0; });
    }
    normalizeBlendWeights(out, a);
    return out;
  }

  function getBlendSummaryInfo(c) {
    var comps = Array.isArray(c && c.blendComponents) ? c.blendComponents : [];
    var A = (c && !isBlendSummaryState(c)) ? blendComponentFromCoffee(c, comps[0]) : (comps[0] || {});
    var B = comps[1] || {};
    var parts = comps.map(function (comp, idx) {
      var src = idx === 0 ? A : (comp || {});
      return {
        index: idx,
        name: src.name || ('Bag ' + String.fromCharCode(65 + idx)),
        pct: +src.ratioPct || Math.round(100 / Math.max(2, comps.length)),
        grams: +src.weightG > 0 ? +src.weightG : 0
      };
    });
    var wA = +A.weightG > 0 ? +A.weightG : 0;
    var wB = +B.weightG > 0 ? +B.weightG : 0;
    var pctA = parts[0] ? parts[0].pct : ((wA + wB) > 0 ? Math.round((wA / (wA + wB)) * 100) : (+A.ratioPct || 50));
    var pctB = parts[1] ? parts[1].pct : (100 - pctA);
    return {
      nameA: A.name || 'Bag A',
      nameB: B.name || 'Bag B',
      gramsA: wA, gramsB: wB,
      pctA: pctA, pctB: pctB,
      parts: parts
    };
  }

  /* Write the combined display identity across N >= 2 blend bags */
  function applyBlendSummaryToCoffee(c, comps) {
    comps = Array.isArray(comps) ? comps : [];
    if (comps.length < 2) return;
    var totW = comps.reduce(function (s, x) { return s + (+x.weightG || +x.ratioPct || 0); }, 0);
    var fracs = comps.map(function (x) {
      var val = +x.weightG || +x.ratioPct || 0;
      return totW > 0 ? (val / totW) : (1 / comps.length);
    });
    var rSum = 0, rWeight = 0;
    var procCounts = Object.create(null);
    var decFrac = 0;
    var agSum = 0, agW = 0;
    var elSum = 0, elW = 0;
    var origList = [];
    var nameParts = [];

    comps.forEach(function (comp, idx) {
      var f = fracs[idx];
      var rIdx = BLEND_ROAST_ORDER.indexOf(comp.roast);
      if (rIdx >= 0) { rSum += f * rIdx; rWeight += f; }
      if (comp.process) procCounts[comp.process] = (procCounts[comp.process] || 0) + f;
      var dVal = comp.decaf === 'yes' ? 1 : (comp.decaf === 'half-caf' ? 0.5 : 0);
      decFrac += f * dVal;
      var ag = parseFloat(comp.ground_agtron || comp.agtron);
      if (isFinite(ag) && ag > 0) { agSum += f * ag; agW += f; }
      var el = +comp.elevation_m;
      if (isFinite(el) && el > 0) { elSum += f * el; elW += f; }
      if (comp.origin && origList.indexOf(comp.origin) < 0) origList.push(comp.origin);
      nameParts.push(comp.name || ('Bag ' + String.fromCharCode(65 + idx)));
    });

    var roastKey = rWeight > 0 ? BLEND_ROAST_ORDER[Math.max(0, Math.min(BLEND_ROAST_ORDER.length - 1, Math.round(rSum / rWeight)))] : '';
    var procKey = '';
    var bestProcW = 0;
    Object.keys(procCounts).forEach(function (pk) {
      if (procCounts[pk] > bestProcW) { bestProcW = procCounts[pk]; procKey = pk; }
    });

    c.name = nameParts.join(' + ') + ' Blend';
    if (roastKey) { c.roast = roastKey; c.roastUnsure = ''; c.roast_unknown = ''; }
    if (procKey) { c.process = procKey; c.processUnsure = ''; c.process_unknown = ''; }
    c.decaf = decFrac >= 0.95 ? 'yes' : (decFrac >= 0.15 ? 'half-caf' : '');
    if (c.decaf === 'half-caf') c.decaf_process = 'half-caf';
    else if (!c.decaf) c.decaf_process = '';
    if (agW > 0.5) {
      var wAg = Math.round((agSum / agW) * 10) / 10;
      c.agtron = String(wAg);
      c.ground_agtron = String(wAg);
      c.bean_agtron = '';
    } else {
      c.agtron = '';
      c.ground_agtron = '';
      c.bean_agtron = '';
    }
    if (elW > 0) {
      var wEl = Math.round(elSum / elW);
      c.elevation_m = wEl;
      c.elevText = wEl + ' masl';
      c.density = wEl >= 1950 ? 'very-high' : wEl >= 1600 ? 'high' : wEl >= 1200 ? 'mid' : 'low';
    }
    if (origList.length) c.origin = origList.join(' + ');
    c.blend = 'blend';
    c._blendSummaryOn = true;
  }

  function computeBlendComponentsSig(c) {
    if (!c || c.isBlend !== true || !Array.isArray(c.blendComponents) || c.blendComponents.length < 2) return '';
    var A = (!isBlendSummaryState(c)) ? blendComponentFromCoffee(c, c.blendComponents[0]) : (c.blendComponents[0] || {});
    return c.blendComponents.map(function (comp, idx) {
      var src = idx === 0 ? A : (comp || {});
      var pct = Math.round(+src.ratioPct || (100 / c.blendComponents.length));
      return S.normCoffeeIdentity(src.roaster || '', src.name || '') + '@' + pct;
    }).join('||');
  }

  /* Restore Coffee A's own identity into the coffee fields so Step 1 inputs edit Coffee A */
  function beginBlendEdit(c) {
    if (!c || c.isBlend !== true || !isBlendSummaryState(c)) return c;
    var prevSummarySig = S.normCoffeeIdentity(c.roaster, c.name);
    if (!c._loadedBlendSummarySig) c._loadedBlendSummarySig = prevSummarySig;
    if (!c._loadedBlendCompsSig) c._loadedBlendCompsSig = computeBlendComponentsSig(c);
    var A = (Array.isArray(c.blendComponents) && c.blendComponents[0]) || null;
    if (A) {
      c.name = A.name || '';
      c.roaster = A.roaster || c.roaster || '';
      c.roast = A.roast || '';
      c.process = A.process || '';
      c.decaf = A.decaf === 'half-caf' ? 'half-caf' : (A.decaf === 'yes' ? 'yes' : '');
      c.origin = A.origin || '';
      c.elevation_m = A.elevation_m || '';
      c.elevText = A.elevation_m ? (A.elevation_m + ' masl') : '';
      c.density = A.density || '';
      c.agtron = A.agtron || '';
      c.bean_agtron = A.bean_agtron || '';
      c.ground_agtron = A.ground_agtron || '';
      c.blend = '';
      if (A.coffeeId) {
        c.id = A.coffeeId;
        c.coffee_id = A.coffeeId;
      }
    }
    c._blendSummaryOn = false;
    if (!c._loadedCoffeeSig || c._loadedCoffeeSig === prevSummarySig) {
      c._loadedCoffeeSig = S.normCoffeeIdentity(c.roaster, c.name);
    }
    return c;
  }

  function finalizeBlend(coffeeArg) {
    var a = S.getApp();
    var c = coffeeArg || (a && a.coffee);
    if (!c || c.isBlend !== true) return null;
    var comps = ensureBlendComponents(c, a);
    comps.forEach(function (comp, idx) {
      if (idx > 0 && blendIsEmptyComp(comp)) {
        comp.name = comp.name || ('Bag ' + String.fromCharCode(65 + idx));
        if (!comp.roast) comp.roast = comps[0].roast || '';
        if (!comp.process) comp.process = comps[0].process || '';
      }
    });
    applyBlendSummaryToCoffee(c, comps);
    var slugPart = function (comp) {
      return String((comp && (comp.coffeeId || ((comp.roaster || '') + '-' + (comp.name || '')))) || 'x')
        .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 32) || 'x';
    };
    c.blendId = 'blend_' + comps.map(slugPart).join('__');
    c.id = c.blendId;
    c.coffee_id = c.blendId;
    return comps;
  }

  function setBlendMode(on, opts) {
    opts = opts || {};
    var a = S.getApp();
    a.coffee = a.coffee || {};
    var c = a.coffee;
    if (on) {
      if (c.isBlend === true) { ensureBlendComponents(c, a); return c.blendComponents; }
      var stash = Array.isArray(c._blendStash) ? c._blendStash : null;
      c.isBlend = true;
      c._blendSummaryOn = false;
      c.blendComponents = stash ? stash.map(function (bc) { return Object.assign({}, bc); }) : [];
      if (c.blendComponents.length) c.blendComponents[0] = blendComponentFromCoffee(c, c.blendComponents[0]);
      delete c._blendStash;
      ensureBlendComponents(c, a);
    } else {
      if (c.isBlend !== true) return null;
      beginBlendEdit(c);
      c._blendStash = (Array.isArray(c.blendComponents) ? c.blendComponents : []).map(function (bc) { return Object.assign({}, bc); });
      c.isBlend = false;
      c.blendComponents = [];
      c._blendSummaryOn = false;
      if (c.blend === 'blend') c.blend = '';
    }
    if (!opts.silent) {
      S.haptic('tick');
      S.saveDraftSafe();
      S.notifyChromeSafe();
    }
    return c.blendComponents;
  }

  function setBlendCoffeeBFromRec(rec, targetIdx) {
    var a = S.getApp();
    var c = a.coffee || {};
    if (c.isBlend !== true) setBlendMode(true, { silent: true });
    var comps = ensureBlendComponents(c, a);
    var idx = (targetIdx != null && isFinite(+targetIdx) && +targetIdx >= 1) ? Math.round(+targetIdx) : 1;
    while (comps.length <= idx) comps.push(blendComponentFromCoffee({}, {}));
    var vaultRec = S.findMatchingVaultRecord(rec) || {};
    var merged = Object.assign({}, vaultRec, rec || {});
    ['roast', 'process', 'origin', 'varietal', 'decaf', 'species', 'elevation_m'].forEach(function (k) {
      if (!blendCleanStr(merged[k]) && blendCleanStr(vaultRec[k])) merged[k] = vaultRec[k];
    });
    merged.coffee_id = (rec && (rec.coffee_id || rec.id)) || vaultRec.coffee_id || vaultRec.id || '';
    comps[idx] = blendComponentFromCoffee(merged, comps[idx]);
    normalizeBlendWeights(comps, a);
    c.blendComponents = comps;
    S.saveDraftSafe();
    S.notifyChromeSafe();
    return comps[idx];
  }

  function openPickBagB(targetIdx) {
    var a = S.getApp();
    if (a && a.coffee) {
      flushPendingStep1Drafts(a.coffee);
      if (a.coffee.isBlend !== true) setBlendMode(true, { silent: true });
      S.saveDraftSafe();
    }
    S.openSheetSafe('my-coffees', { pickFor: 'blendB', targetBagIndex: targetIdx != null ? targetIdx : 1 }, { title: 'Pick Bag from Cellar', detent: 'full' });
  }

  function buildBlendCoffeeBCard(c, a, repaintAll, syncLiveSummariesOnly, liveCardSyncFns, unifiedRecs) {
    var comps = ensureBlendComponents(c, a);
    if (ceUi.activeBagIdx >= comps.length || ceUi.activeBagIdx < 0) ceUi.activeBagIdx = 1;
    var activeIdx = ceUi.activeBagIdx;
    var summaryPill = S.h('span', { class: 'bt-blend-summary-pill', id: 'bt-step1-blend-summary-pill' });
    var splitPreview = S.h('div', { class: 'bt-ce-zone-cue', id: 'bt-step1-blend-split-preview' });
    var pctInputs = [];
    var pctReadouts = [];
    var tabBtns = [];
    var splitLbls = [];
    var presetBtns = [];

    function applyBagSplitPct(changedIdx, rawVal) {
      var curComps = ensureBlendComponents(c, a);
      applyBlendSplitToComps(curComps, changedIdx, rawVal, a);
      c.blendComponents = curComps;
      if (typeof syncLiveSummariesOnly === 'function') syncLiveSummariesOnly();
      else { syncSummary(); S.saveDraftSafe(); S.notifyChromeSafe(); }
    }

    function syncSummary() {
      var info = getBlendSummaryInfo(c);
      var parts = info.parts || [];
      summaryPill.textContent = parts.map(function (p, i) {
        return 'Bag ' + (i + 1) + ': ' + p.pct + '%';
      }).join(' \u00B7 ');
      splitPreview.textContent = 'Mix Total: ' + parts.map(function (p, i) {
        return p.pct + '% (' + (Math.round(p.grams * 10) / 10) + 'g)';
      }).join(' + ') + ' = 100%';
      pctInputs.forEach(function (inp, i) {
        if (!parts[i]) return;
        if (inp !== document.activeElement && String(inp.value) !== String(parts[i].pct)) {
          inp.value = String(parts[i].pct);
        }
      });
      pctReadouts.forEach(function (el, i) {
        if (parts[i]) {
          el.textContent = parts[i].pct + '% \u00B7 ' + (Math.round(parts[i].grams * 10) / 10) + ' g';
        }
      });
      var compsLive = Array.isArray(c.blendComponents) ? c.blendComponents : [];
      var src0 = (c && !isBlendSummaryState(c)) ? c : (compsLive[0] || {});
      tabBtns.forEach(function (btn, i) {
        var rawNm = i === 0 ? blendCleanStr(src0.name) : blendCleanStr(compsLive[i] && compsLive[i].name);
        btn.textContent = 'Bag ' + (i + 1) + (rawNm ? (' \u00B7 ' + rawNm.slice(0, 16)) : '');
      });
      splitLbls.forEach(function (el, i) {
        var rawNm = i === 0 ? (blendCleanStr(src0.name) || 'Bag 1') : (blendCleanStr(compsLive[i] && compsLive[i].name) || ('Bag ' + (i + 1)));
        el.textContent = 'Bag ' + (i + 1) + ': ' + rawNm;
      });
      if (presetBtns.length && parts[0]) {
        presetBtns.forEach(function (btn) {
          var targetPct = parseInt(btn.getAttribute('data-pct-a'), 10);
          var isOn = parts[0].pct === targetPct;
          btn.classList.toggle('is-active', isOn);
          btn.setAttribute('aria-pressed', String(isOn));
        });
      }
    }

    if (Array.isArray(liveCardSyncFns)) {
      liveCardSyncFns.push(syncSummary);
    }

    /* Bag Tabs: Bag 1 | Bag 2 | Bag 3... | + Add Bag */
    var bagTabBar = S.h('div', { class: 'bt-ce-chips', id: 'bt-step1-mix-tabs', role: 'tablist', 'aria-label': 'Mix Coffee Bags' },
      comps.map(function (comp, idx) {
        var lblName = idx === 0 ? (blendCleanStr(c.name) || comp.name || 'Bag 1') : (comp.name || ('Bag ' + (idx + 1)));
        var shortTitle = 'Bag ' + (idx + 1) + (lblName && lblName !== ('Bag ' + (idx + 1)) ? (' \u00B7 ' + lblName.slice(0, 16)) : '');
        var tabBtn = S.h('button', {
          type: 'button',
          role: 'tab',
          class: 'bt-ce-chip is-compact' + (activeIdx === idx ? ' is-active' : ''),
          'data-bag-tab': String(idx),
          'aria-selected': String(activeIdx === idx),
          'aria-pressed': String(activeIdx === idx),
          text: shortTitle,
          onclick: function () {
            flushPendingStep1Drafts(c);
            ceUi.activeBagIdx = idx;
            S.haptic('tick');
            repaintAll();
          }
        });
        tabBtns.push(tabBtn);
        return tabBtn;
      }),
      S.h('button', {
        type: 'button',
        id: 'bt-step1-mix-add-bag-btn',
        class: 'bt-ce-chip is-compact bt-tactile-btn--jade',
        text: '+ Add Bag',
        onclick: function () {
          flushPendingStep1Drafts(c);
          var cur = ensureBlendComponents(c, a);
          cur.push(blendComponentFromCoffee({}, {}));
          /* Rebalance proportionally cleanly to sum 100% */
          var equalP = Math.floor(100 / cur.length);
          var remP = 100 - equalP * cur.length;
          cur.forEach(function (x, k) {
            x.ratioPct = equalP + (k === 0 ? remP : 0);
            x.weightG = '';
          });
          normalizeBlendWeights(cur, a);
          c.blendComponents = cur;
          ceUi.activeBagIdx = cur.length - 1;
          S.haptic('snap');
          S.saveDraftSafe();
          S.notifyChromeSafe();
          repaintAll();
        }
      })
    );

    /* Percentage & Grams Split Matrix for all N bags */
    var splitMatrix = S.h('div', { class: 'bt-mix-split-matrix', id: 'bt-step1-mix-split-matrix' },
      comps.map(function (comp, idx) {
        var pVal = +comp.ratioPct || Math.round(100 / comps.length);
        var gVal = +comp.weightG || Math.round(blendDoseTotal(a) * (pVal / 100) * 10) / 10;
        var bagTitle = idx === 0 ? (blendCleanStr(c.name) || 'Bag 1') : (comp.name || ('Bag ' + (idx + 1)));
        var pctInp = S.h('input', {
          type: 'number',
          min: '1',
          max: '99',
          step: '1',
          value: String(pVal),
          class: 'bt-ce-num-input bt-blend-pct-input',
          'data-bag-pct-idx': String(idx),
          'aria-label': 'Bag ' + (idx + 1) + ' percentage',
          oninput: function (e) {
            var v = parseInt(e.target.value, 10);
            if (!isFinite(v) || v <= 0) return;
            applyBagSplitPct(idx, v);
          },
          onchange: function (e) {
            var v = parseInt(e.target.value, 10);
            var curCompsNow = (c && Array.isArray(c.blendComponents)) ? c.blendComponents : [];
            var fallbackPct = +(curCompsNow[idx] && curCompsNow[idx].ratioPct) || pVal;
            var targetV = (isFinite(v) && v > 0) ? v : fallbackPct;
            applyBagSplitPct(idx, targetV);
            var livePct = +(c.blendComponents && c.blendComponents[idx] && c.blendComponents[idx].ratioPct) || targetV;
            if (String(e.target.value) !== String(livePct)) {
              e.target.value = String(livePct);
            }
          }
        });
        var readEl = S.h('span', { class: 'mono bt-mix-pct-readout', text: pVal + '% \u00B7 ' + gVal + ' g' });
        var splitLblEl = S.h('span', { class: 'bt-mix-split-lbl', text: 'Bag ' + (idx + 1) + ': ' + bagTitle });
        pctInputs.push(pctInp);
        pctReadouts.push(readEl);
        splitLbls.push(splitLblEl);
        return S.h('div', { class: 'bt-mix-split-row' },
          splitLblEl,
          S.h('div', { class: 'bt-mix-split-ctrls' },
            pctInp,
            S.h('span', { class: 'bt-mix-pct-sym', text: '%' }),
            readEl
          )
        );
      })
    );

    var splitPresetRow = comps.length === 2
      ? S.h('div', { class: 'bt-ce-chips', role: 'group', 'aria-label': 'Quick blend split presets' },
          [[50, '50 / 50'], [60, '60 / 40'], [70, '70 / 30'], [80, '80 / 20']].map(function (sp) {
            var on = (+comps[0].ratioPct === sp[0]);
            var pBtn = S.h('button', {
              type: 'button',
              class: 'bt-ce-chip is-compact' + (on ? ' is-active' : ''),
              'data-pct-a': String(sp[0]),
              'aria-pressed': String(on),
              text: sp[1],
              onclick: function () { S.haptic('tick'); applyBagSplitPct(0, sp[0]); repaintAll(); }
            });
            presetBtns.push(pBtn);
            return pBtn;
          })
        )
      : S.h('div', { class: 'bt-ce-chips' },
          S.h('button', {
            type: 'button',
            class: 'bt-ce-chip is-compact',
            text: 'Equal Split (' + Math.round(100 / comps.length) + '% each)',
            onclick: function () {
              var cur = ensureBlendComponents(c, a);
              var eq = Math.floor(100 / cur.length);
              var rm = 100 - eq * cur.length;
              cur.forEach(function (x, k) { x.ratioPct = eq + (k === 0 ? rm : 0); x.weightG = ''; });
              normalizeBlendWeights(cur, a);
              S.haptic('tick');
              syncSummary();
              syncLiveSummariesOnly();
              repaintAll();
            }
          })
        );

    /* Active Bag Editor when Bag 2+ is selected */
    var bagEditorEl = null;
    if (activeIdx >= 1) {
      var B = comps[activeIdx];
      function touchBagN() {
        c.blendComponents[0] = blendComponentFromCoffee(c, c.blendComponents[0]);
        c.blendComponents[activeIdx] = B;
        syncSummary();
        if (typeof syncLiveSummariesOnly === 'function') syncLiveSummariesOnly();
        else { S.saveDraftSafe(); S.notifyChromeSafe(); }
      }

      var recsArr = Array.isArray(unifiedRecs) ? unifiedRecs : S.buildUnifiedCoffeesSafe();
      var tacBlend = (typeof window !== 'undefined' && window.BTTactile) ? window.BTTactile : null;
      var bagNSavedSel = recsArr.length ? (
        tacBlend && typeof tacBlend.renderDrawerPicker === 'function'
          ? tacBlend.renderDrawerPicker({
              id: 'bt-step1-mix-bag-saved-picker',
              title: 'Pick Bag ' + (activeIdx + 1) + ' from Saved Coffees',
              placeholder: 'Load saved bag into Bag ' + (activeIdx + 1) + '...',
              searchable: recsArr.length >= 6,
              value: '',
              options: recsArr.map(function (r, rIdx) {
                return { value: String(rIdx), label: [r.roaster, r.name].filter(Boolean).join(' \u2014 ') || 'Saved Coffee', sub: [r.origin, r.process].filter(Boolean).join(' \u00B7 ') };
              }),
              onChange: function (val) {
                var v = parseInt(val, 10);
                if (!isFinite(v) || !recsArr[v]) return;
                setBlendCoffeeBFromRec(recsArr[v], activeIdx);
                repaintAll();
              }
            })
          : null
      ) : null;

      var nameInp = S.h('input', {
        type: 'text',
        class: 'dotted-ink-input',
        id: activeIdx === 1 ? 'bt-step1-coffee-b-name' : ('bt-step1-mix-bag-name-' + activeIdx),
        value: B.name || '',
        placeholder: 'Bag ' + (activeIdx + 1) + ' coffee name',
        'aria-label': 'Bag ' + (activeIdx + 1) + ' name',
        style: 'font-size:16px;min-height:44px;width:100%;box-sizing:border-box',
        oninput: function (e) { B.name = String(e.target.value || '').slice(0, 120); touchBagN(); }
      });

      var roastSel = (tacBlend && typeof tacBlend.renderStampSelector === 'function')
        ? tacBlend.renderStampSelector({
            id: activeIdx === 1 ? 'bt-step1-coffee-b-roast' : ('bt-step1-mix-bag-roast-' + activeIdx),
            ariaLabel: 'Bag ' + (activeIdx + 1) + ' roast level',
            value: B.roast || '',
            allowEmpty: true,
            emptyLabel: 'Any Roast',
            columns: 3,
            options: S.ROAST_STOPS.map(function (rs) { return { value: rs.key, label: rs.label }; }),
            onChange: function (val) { B.roast = val; touchBagN(); }
          })
        : S.h('div', { id: activeIdx === 1 ? 'bt-step1-coffee-b-roast' : ('bt-step1-mix-bag-roast-' + activeIdx), class: 'bt-m2-stamp-grid-3' },
            S.ROAST_STOPS.map(function (rs) {
              return S.h('button', {
                type: 'button',
                class: 'ink-stamp',
                'aria-pressed': String(B.roast === rs.key),
                text: rs.label,
                onclick: function () { B.roast = rs.key; touchBagN(); repaintAll(); }
              });
            })
          );

      var procSel = (tacBlend && typeof tacBlend.renderStampSelector === 'function')
        ? tacBlend.renderStampSelector({
            id: activeIdx === 1 ? 'bt-step1-coffee-b-process' : ('bt-step1-mix-bag-process-' + activeIdx),
            ariaLabel: 'Bag ' + (activeIdx + 1) + ' process',
            value: B.process || '',
            columns: 3,
            options: BLEND_PROCESS_OPTS.map(function (po) { return { value: po[0], label: po[0] ? po[1] : 'Any Process' }; }),
            onChange: function (val) { B.process = val; touchBagN(); }
          })
        : S.h('div', { id: activeIdx === 1 ? 'bt-step1-coffee-b-process' : ('bt-step1-mix-bag-process-' + activeIdx), class: 'bt-m2-stamp-grid-3' },
            BLEND_PROCESS_OPTS.map(function (po) {
              return S.h('button', {
                type: 'button',
                class: 'ink-stamp',
                'aria-pressed': String((B.process || '') === po[0]),
                text: po[0] ? po[1] : 'Any',
                onclick: function () { B.process = po[0]; touchBagN(); repaintAll(); }
              });
            })
          );

      var decafBtn = S.h('button', {
        type: 'button',
        id: activeIdx === 1 ? 'bt-step1-coffee-b-decaf' : ('bt-step1-mix-bag-decaf-' + activeIdx),
        class: 'bt-ce-chip is-compact' + (B.decaf === 'yes' ? ' is-active' : ''),
        'aria-pressed': String(B.decaf === 'yes'),
        style: 'min-height:44px',
        text: B.decaf === 'yes' ? 'Decaf: Yes' : 'Decaf: No',
        onclick: function () {
          B.decaf = B.decaf === 'yes' ? '' : 'yes';
          decafBtn.setAttribute('aria-pressed', String(B.decaf === 'yes'));
          decafBtn.className = 'bt-ce-chip is-compact' + (B.decaf === 'yes' ? ' is-active' : '');
          decafBtn.textContent = B.decaf === 'yes' ? 'Decaf: Yes' : 'Decaf: No';
          S.haptic('tick');
          touchBagN();
        }
      });

      bagEditorEl = S.h('div', { class: 'bt-mix-active-bag-editor' },
        S.h('div', { class: 'bt-blend-b-actions' },
          S.h('button', {
            type: 'button',
            id: 'bt-step1-mix-bag-ai-btn',
            class: 'bt-ce-source-btn is-primary',
            onclick: function () {
              flushPendingStep1Drafts(c);
              ceUi.aiLookupOpen = true;
              S.haptic('tick');
              repaintAll();
            }
          }, S.iconEl('spark-star', { size: 15 }), S.h('span', { text: 'AI Web Lookup for Bag ' + (activeIdx + 1) })),
          S.h('button', {
            type: 'button',
            id: 'bt-step1-pick-bag-b-btn',
            class: 'bt-ce-source-btn bt-blend-pick-btn',
            onclick: function () { openPickBagB(activeIdx); }
          }, S.iconEl('cellar', { size: 15 }), S.h('span', { text: 'Vault' })),
          comps.length >= 3 ? S.h('button', {
            type: 'button',
            class: 'bt-ce-link-btn',
            text: 'Remove Bag ' + (activeIdx + 1),
            onclick: function () {
              comps.splice(activeIdx, 1);
              ceUi.activeBagIdx = Math.max(0, activeIdx - 1);
              normalizeBlendWeights(comps, a);
              S.haptic('tick');
              S.saveDraftSafe();
              repaintAll();
            }
          }) : null
        ),
        bagNSavedSel,
        S.h('div', { class: 'bt-blend-b-grid' }, nameInp, roastSel, procSel, decafBtn)
      );
    } else {
      bagEditorEl = S.h('p', {
        class: 'bt-ce-sub',
        style: 'margin:2px 0 0',
        text: 'Editing Bag 1 in the cards below. Tap Bag 2 above to configure your second coffee.'
      });
    }

    syncSummary();
    var shMix = (S && typeof S.getShell === 'function' && S.getShell()) || (typeof window !== 'undefined' && (window.BTShell || window.BTTactile)) || null;
    return S.h('section', { id: 'bt-step1-coffee-b-card', class: 'bt-ce-card bt-card-sculpted bt-mix-workbench', 'aria-label': 'Multi-Bag Coffee Mix' },
      S.h('div', { class: 'bt-blend-b-head' },
        S.h('div', { style: 'display:flex;align-items:center;gap:6px;flex-wrap:wrap' },
          (typeof window !== 'undefined' && window.BTIcons && window.BTIcons.el) ? window.BTIcons.el('blend-mix', { size: 22 }) : S.iconEl('blend-mix', { size: 20 }),
          S.h('h2', { class: 'bt-ce-zone-title', text: 'Coffee Mix Lab (' + comps.length + ' Bags)' }),
          (shMix && typeof shMix.buildFieldHelpButton === 'function') ? shMix.buildFieldHelpButton('blend', { label: 'Mix Guide' }) : null
        ),
        summaryPill
      ),
      bagTabBar,
      splitMatrix,
      splitPreview,
      splitPresetRow,
      bagEditorEl
    );
  }

  function renderStep1(containerEl, opts) {
    ensureStep1OmniListeners();
    opts = opts || {};
    var inSheet = !!opts.inSheet;
    var a = S.getApp();
    a.coffee = a.coffee || {};
    var c = a.coffee;
    beginBlendEdit(c);

    if (ceUi.moreDetailsCoffeeId !== String(c.id || '')) {
      ceUi.moreDetailsCoffeeId = String(c.id || '');
      ceUi.moreDetailsOverride = null;
    }

    /* Guard: On a fresh untouched coffee (!c.answered && !c.scanned && !c._v64Touched),
       ensure zero silent fake defaults ('washed' / 'medium-light' / dateUnsure) pretend to be answered */
    if (!c.answered && !c.scanned && !c._v64Touched && a.freshCoffeeMode &&
        !String(c.name || '').trim() && !String(c.roaster || '').trim() &&
        !String(c.origin || '').trim() && !String(c.bag_notes || '').trim() &&
        !c.roast_date && !c.elevation_m) {
      c.roast = '';
      c.process = '';
      c.dateUnsure = '';
      c.roastUnsure = '';
      c.processUnsure = '';
      c.originUnsure = '';
      c.elevUnsure = '';
      c.notesUnsure = '';
      c.nameUnsure = '';
    }

    var initialCoffeeSig = c._loadedCoffeeSig || S.normCoffeeIdentity(c.roaster, c.name);

    function resetToFreshBlankCoffee() {
      ceUi.customNoteDraft = '';
      ceUi.originSearch = '';
      ceUi.varietalSearch = '';
      ceUi.savedSearch = '';
      ceUi.aiQuery = '';
      ceUi.freshRolloverKey = '';
      ceUi.selectedArchetype = '';
      ceUi.validationPromptOpen = false;
      ceUi.pulseFieldKey = '';
      ceUi.moreDetailsOverride = null;
      ceUi.showPresets = false;
      ceUi.showDatePicker = false;
      ceUi.flavorCat = 'popular';
      var freshC = {
        id: 'cf_' + Date.now(),
        name: '',
        roaster: '',
        roaster_location: '',
        nameUnsure: '',
        roasterUnsure: '',
        origin: '',
        region: '',
        farm: '',
        producer: '',
        farm_or_station: '',
        harvest_year: '',
        blend: '',
        originUnsure: '',
        origin_unknown: '',
        process: '',
        process_sub: '',
        process_details: '',
        processUnsure: '',
        process_unknown: '',
        roast: '',
        roastUnsure: '',
        roast_unknown: '',
        roast_date: '',
        dateUnsure: '',
        date_unknown: '',
        elevation_m: '',
        elevText: '',
        density: '',
        elevUnsure: '',
        elev_unknown: '',
        varietal: '',
        varietalUnsure: '',
        species: 'arabica',
        decaf: '',
        decaf_process: '',
        bag_notes: '',
        notes: '',
        personal_note: '',
        notesUnsure: '',
        notes_unknown: '',
        bag_weight_g: '',
        remaining_g: '',
        price: '',
        currency: 'USD',
        agtron: '',
        bean_agtron: '',
        ground_agtron: '',
        agtron_scale: 'gourmet',
        roast_delta: '',
        psd_d10_um: '',
        psd_d50_um: '',
        psd_d90_um: '',
        psd_span: '',
        roasterGuide: null,
        recommended_rest_days: '',
        is_frozen: '',
        frozen_date: '',
        freeze_days_offset: '',
        answered: ''
      };
      a.coffee = freshC;
      c = a.coffee;
      ceUi.moreDetailsCoffeeId = String(c.id || '');
      initialCoffeeSig = '|';
      a.attempt = 0;
      a.recipeLocked = false;
      a.lockedMethod = '';
      a.dialNote = null;
      a.cupBrew = null;
      a.freshCoffeeMode = true;
      if (a.brew) {
        delete a.brew._preDeducted;
        a.brew.actualSecs = null;
        a.brew.actualFromTimer = false;
        a.brew.yieldOut = null;
        a.brew.measuredBeverageG = null;
        delete a.brew.dose;
        delete a.brew.water;
        delete a.brew.ratio;
        delete a.brew.tempC;
        delete a.brew.tempF;
        delete a.brew.grindUm;
        delete a.brew.grind_um;
        delete a.brew.grindClicks;
        delete a.brew.grind_setting;
        delete a.brew.baseSynthTempC;
        delete a.brew.baseSynthUm;
        delete a.brew.customizedNote;
        delete a.brew.dialAdaptation;
        delete a.brew._savedDialedMethod;
        delete a.brew._manualDialMethod;
        delete a.brew._manualDialVariant;
        delete a.brew.pullCarafeAtSec;
        delete a.brew.aidenCustom;
        delete a.brew.xbloomProfile;
      }
      try {
        if (typeof window !== 'undefined' && window.BTBrewStudio) {
          if (typeof window.BTBrewStudio.resetTimerSession === 'function') {
            window.BTBrewStudio.resetTimerSession();
          }
          if (typeof window.BTBrewStudio.synthesizeForApp === 'function') {
            window.BTBrewStudio.synthesizeForApp(a, (a.brew && a.brew.method) || 'v60', { force: true });
          }
        }
        if (typeof window !== 'undefined' && window.BTTasteStep && typeof window.BTTasteStep.resetSession === 'function') {
          window.BTTasteStep.resetSession();
        }
      } catch (_) {}
      S.haptic('snap');
      S.saveDraftSafe();
      S.notifyChromeSafe();
      repaintAll();
      S.toastSafe('Cleared coffee fields — ready for a new bag.');
    }

    var root = S.h('div', { class: 'bt-ce-root', id: inSheet ? 'bt-step1-sheet-studio' : 'bt-step1-coffee-studio' });
    if (containerEl && containerEl.nodeType === 1) {
      containerEl.textContent = '';
      containerEl.appendChild(root);
    }

    var ctaSubEl = S.h('span', { class: 'bt-ce-cta-sub', text: formatActiveCoffeeSublabel(c) });
    var liveCardSyncFns = [];

    function syncLiveSummariesOnly() {
      if (c && c.isBlend === true && Array.isArray(c.blendComponents) && c.blendComponents.length >= 2 && !c._blendSummaryOn) {
        c.blendComponents[0] = blendComponentFromCoffee(c, c.blendComponents[0]);
      }
      liveCardSyncFns.forEach(function (fn) {
        try { fn(); } catch (_) {}
      });
      ctaSubEl.textContent = formatActiveCoffeeSublabel(c);
      S.saveDraftSafe();
      S.notifyChromeSafe();
    }

    function advanceToBrewer() {
      flushPendingStep1Drafts(c);
      fillRemainingAsDontKnow(c);

      ceUi.validationPromptOpen = false;
      ceUi.pulseFieldKey = '';
      c.answered = 'yes';
      c._v64Touched = 'yes';
      if (c.nameUnsure === 'yes' && !String(c.name || '').trim()) {
        c.name = 'Unlabeled Coffee';
      } else if (!String(c.name || '').trim() && String(c.roaster || '').trim()) {
        var rLbl0 = (S.ROAST_STOPS.find(function (r) { return r.key === c.roast; }) || {}).label || '';
        c.name = [String(c.roaster).trim(), c.origin ? c.origin.split(',')[0].trim() : 'Coffee', rLbl0].filter(Boolean).join(' · ');
      }
      if (c.roastUnsure === 'yes' || c.roast === 'unknown') {
        c.roast = 'unknown';
        c.roastUnsure = 'yes';
        c.roast_unknown = 'yes';
      }
      if (c.processUnsure === 'yes' || c.process === 'unknown') {
        c.process = 'unknown';
        c.processUnsure = 'yes';
        c.process_unknown = 'yes';
      }
      if (c.originUnsure === 'yes') {
        c.origin_unknown = 'yes';
      }
      if (c.elevUnsure === 'yes') {
        c.elev_unknown = 'yes';
      }
      if (c.notesUnsure === 'yes' && !String(c.bag_notes || c.notes || '').trim()) {
        c.notes_unknown = 'yes';
      } else if (String(c.bag_notes || c.notes || '').trim()) {
        c.bag_notes = String(c.bag_notes || c.notes || '').trim();
        c.notes = c.bag_notes;
        c.notesUnsure = '';
        c.notes_unknown = '';
      }
      if (c.isBlend === true && Array.isArray(c.blendComponents) && c.blendComponents.length >= 2 && !c._blendSummaryOn) {
        c.blendComponents[0] = blendComponentFromCoffee(c, c.blendComponents[0]);
      }
      var nextCoffeeSig = S.normCoffeeIdentity(c.roaster, c.name);
      var loadedSig = c._loadedCoffeeSig || initialCoffeeSig;
      var nextBlendCompsSig = (c.isBlend === true) ? computeBlendComponentsSig(c) : '';
      var loadedBlendCompsSig = (c.isBlend === true && c._loadedBlendCompsSig) ? c._loadedBlendCompsSig : '';
      var nextBlendTitle = (c.isBlend === true && Array.isArray(c.blendComponents) && c.blendComponents.length >= 2)
        ? (c.blendComponents.map(function (comp, idx) {
            return (comp && comp.name) || ('Bag ' + (idx + 1));
          }).join(' + ') + ' Blend')
        : '';
      var nextBlendSummarySig = nextBlendTitle ? S.normCoffeeIdentity(c.roaster, nextBlendTitle) : '';
      var loadedBlendSummarySig = c._loadedBlendSummarySig || '';
      var sigMatches = (nextCoffeeSig === loadedSig || nextCoffeeSig === initialCoffeeSig ||
        (nextBlendSummarySig && (nextBlendSummarySig === loadedSig || nextBlendSummarySig === loadedBlendSummarySig)));
      var compsMatch = !(c.isBlend === true && loadedBlendCompsSig) || (nextBlendCompsSig === loadedBlendCompsSig);
      var sameIdentity = !a.freshCoffeeMode && String(c.id || '').trim() && sigMatches && compsMatch;
      if (!sameIdentity) {
        c.id = 'cf_' + Date.now();
        c.pendingNextRecipe = null;
        a.attempt = 0;
        a.recipeLocked = false;
        a.dialNote = null;
        if (a.brew) {
          a.brew.dialAdaptation = null;
          a.brew._savedDialedMethod = '';
          a.brew._manualDialMethod = '';
          a.brew._manualDialVariant = '';
        }
      }
      c._loadedCoffeeSig = nextCoffeeSig;
      if (c.isBlend === true) {
        c._loadedBlendSummarySig = nextBlendSummarySig;
        c._loadedBlendCompsSig = nextBlendCompsSig;
      } else {
        delete c._loadedBlendSummarySig;
        delete c._loadedBlendCompsSig;
      }
      initialCoffeeSig = nextCoffeeSig;
      a.freshCoffeeMode = false;
      a.cupBrew = null;
      if (a.brew) {
        delete a.brew._preDeducted;
        a.brew.actualSecs = null;
        a.brew.actualFromTimer = false;
        a.brew.yieldOut = null;
        a.brew.measuredBeverageG = null;
      }
      var keepAdaptedClosedLoop = sameIdentity && !a.recipeLocked && !!(
        (a.brew && a.brew.dialAdaptation && a.brew.dialAdaptation.adapted && !a.brew.dialAdaptation.locked) ||
        (c && c.pendingNextRecipe && !c.pendingNextRecipe.locked)
      );
      /* v7.4 blend: Coffee A snapshot goes to the Vault; the coffee itself carries the combined blend identity */
      var vaultSrcCoffee = c;
      if (c.isBlend === true) {
        vaultSrcCoffee = Object.assign({}, c);
        delete vaultSrcCoffee.isBlend;
        delete vaultSrcCoffee.blendComponents;
        finalizeBlend(c);
      }
      try {
        if (typeof window !== 'undefined' && window.BTBrewStudio) {
          if (typeof window.BTBrewStudio.resetTimerSession === 'function') window.BTBrewStudio.resetTimerSession();
          if (!a.recipeLocked && typeof window.BTBrewStudio.synthesizeForApp === 'function') {
            window.BTBrewStudio.synthesizeForApp(
              a,
              (a.brew && a.brew.method) || 'v60',
              keepAdaptedClosedLoop ? { preserveExisting: true, preserveBatch: true } : { force: true }
            );
          }
        }
        if (typeof window !== 'undefined' && window.BTTasteStep && typeof window.BTTasteStep.resetSession === 'function') {
          window.BTTasteStep.resetSession();
        }
      } catch (_) {}
      /* Save all entered Step 1 fields to lossless Bean Vault (even if price & bag_weight_g are blank) */
      if ((String(vaultSrcCoffee.name || '').trim() && vaultSrcCoffee.name !== 'Unlabeled Coffee') ||
          String(vaultSrcCoffee.roaster || '').trim() ||
          String(vaultSrcCoffee.origin || '').trim() ||
          String(vaultSrcCoffee.bag_notes || '').trim() ||
          String(vaultSrcCoffee.varietal || '').trim() ||
          (isFinite(+vaultSrcCoffee.elevation_m) && +vaultSrcCoffee.elevation_m > 0)) {
        S.upsertStep1CoffeeToVault(vaultSrcCoffee, a.brew);
      }
      if ((isFinite(+vaultSrcCoffee.price) && +vaultSrcCoffee.price > 0) || (isFinite(+vaultSrcCoffee.bag_weight_g) && +vaultSrcCoffee.bag_weight_g > 0)) {
        syncBagPriceToLedger(vaultSrcCoffee);
      }
      S.haptic('snap');
      S.saveDraftSafe();
      if (inSheet) S.closeSheetSafe();
      S.navGo('method');
      S.rerenderSafe();
    }

    function applyArchetypePreset(ar) {
      ceUi.selectedArchetype = ar.id;
      ceUi.customNoteDraft = '';
      ceUi.originSearch = '';
      ceUi.varietalSearch = '';
      ceUi.validationPromptOpen = false;
      ceUi.pulseFieldKey = '';
      ceUi.moreDetailsOverride = null;
      var freshArc = (typeof newCoffee === 'function') ? newCoffee() : {
        id: 'cf_' + Date.now(), name: '', roaster: '', roaster_location: '', origin: '', region: '',
        farm: '', farm_or_station: '', producer: '', harvest_year: '', varietal: '', species: 'arabica',
        blend: '', roast: '', agtron: '', bean_agtron: '', ground_agtron: '', agtron_scale: 'gourmet', roast_delta: '',
        psd_d10_um: '', psd_d50_um: '', psd_d90_um: '', psd_span: '', process: '', process_sub: '', process_details: '',
        decaf: '', decaf_process: '', density: '', elevText: '', elevation_m: '', roast_date: '', is_frozen: '',
        frozen_date: '', freeze_days_offset: '', recommended_rest_days: '', bag_notes: '', notes: '', personal_note: '',
        roasterGuide: null, bag_weight_g: '', bagWeightG: '', remaining_g: '', price: '', bagPrice: '', currency: 'USD',
        isBlend: false, blendComponents: []
      };
      freshArc.id = 'cf_' + Date.now();
      a.coffee = freshArc;
      c = a.coffee;
      ceUi.moreDetailsCoffeeId = c.id;
      c.roaster = ar.data.roaster || '';
      c.roasterGuide = null;
      c.nameUnsure = '';
      c.roasterUnsure = '';
      c.roastUnsure = '';
      c.roast_unknown = '';
      c.processUnsure = '';
      c.process_unknown = '';
      c.originUnsure = '';
      c.origin_unknown = '';
      c.elevUnsure = '';
      c.elev_unknown = '';
      c.notesUnsure = '';
      c.notes_unknown = '';
      c.dateUnsure = '';
      c.date_unknown = '';
      c.varietalUnsure = '';
      Object.keys(ar.data).forEach(function (k) { c[k] = ar.data[k]; });
      c.notes = c.bag_notes || c.notes || '';
      c._loadedCoffeeSig = S.normCoffeeIdentity(c.roaster, c.name);
      initialCoffeeSig = c._loadedCoffeeSig;
      if (ar.data.dateUnsure === 'yes') {
        c.dateUnsure = 'yes';
        c.date_unknown = 'yes';
        c.roast_date = '';
      } else if (!c.roast_date) {
        c.roast_date = S.isoDaysAgo(6);
      }
      c._v64Touched = 'yes';
      c.answered = 'yes';
      a.attempt = 0;
      a.recipeLocked = false;
      a.dialNote = null;
      a.cupBrew = null;
      a.freshCoffeeMode = false;
      if (a.brew) {
        delete a.brew._preDeducted;
        a.brew.actualSecs = null;
        a.brew.actualFromTimer = false;
        a.brew.measuredBeverageG = null;
        a.brew.yieldOut = null;
        delete a.brew.dialAdaptation;
        delete a.brew.aidenCustom;
        delete a.brew.xbloomProfile;
      }
      try {
        if (typeof window !== 'undefined' && window.BTBrewStudio && typeof window.BTBrewStudio.resetTimerSession === 'function') {
          window.BTBrewStudio.resetTimerSession();
        }
        if (typeof window !== 'undefined' && window.BTTasteStep && typeof window.BTTasteStep.resetSession === 'function') {
          window.BTTasteStep.resetSession();
        }
      } catch (_) {}
      S.haptic('snap');
      S.saveDraftSafe();
      S.notifyChromeSafe();
      repaintAll();
    }

    function repaintAll() {
      a = S.getApp();
      a.coffee = a.coffee || {};
      c = a.coffee;
      root.textContent = '';
      root.className = 'bt-ce-root bt-m2-beans-shell';
      liveCardSyncFns = [];
      var unifiedRecs = S.buildUnifiedCoffeesSafe();
      var openAndRecent = unifiedRecs.filter(function (r) { return !!r.openBag; })
        .concat(unifiedRecs.filter(function (r) { return !r.openBag; }))
        .slice(0, 6);
      var tac = (typeof window !== 'undefined' && window.BTTactile) ? window.BTTactile : null;
      var gouache = (typeof window !== 'undefined' && window.BTGouache) ? window.BTGouache : null;
      var isBlendOn = c.isBlend === true;
      var agMode = getAgtronToolMode();
      var omniStNow = getOmniBleStateSafe();
      var omniConnectedNow = !!(omniStNow.omniConnected || (omniStNow.slots && omniStNow.slots.omni && omniStNow.slots.omni.connected) || omniStNow.simulatorActive);

      /* Deduplicate legacy .bt-trail-bar when M1 #bottom-dock is active */
      if (!inSheet && !S.hasBottomDock() && typeof document !== 'undefined' && !document.querySelector('.bt-trail-bar')) {
        var sh = S.getShell();
        if (sh && typeof sh.buildBrewTrailBar === 'function') {
          try {
            var tb = sh.buildBrewTrailBar('coffee');
            if (tb && tb.nodeType === 1) root.appendChild(tb);
          } catch (_) {}
        }
      }

      /* 11-bean Roast Spectrum Arch stops mapped bi-directionally to canonical S.ROAST_STOPS */
      var ARCH_STOPS_11 = [
        { name: 'Cinnamon',     key: 'ultra-light', ag: 95, tempF: 208, step: 38, fill: '#D9A75C' },
        { name: 'Nordic',       key: 'ultra-light', ag: 89, tempF: 206, step: 40, fill: '#CE9248' },
        { name: 'Ultra-Light',  key: 'ultra-light', ag: 85, tempF: 205, step: 41, fill: '#C27E3B' },
        { name: 'Light',        key: 'light',       ag: 82, tempF: 203, step: 42, fill: '#B56B31' },
        { name: 'Light-Med',    key: 'medium-light',ag: 74, tempF: 201, step: 44, fill: '#A25A28' },
        { name: 'Medium-Light', key: 'medium-light',ag: 68, tempF: 199, step: 46, fill: '#8E4B21' },
        { name: 'Medium',       key: 'medium',      ag: 60, tempF: 197, step: 48, fill: '#793D1B' },
        { name: 'Med-Dark',     key: 'medium-dark', ag: 52, tempF: 193, step: 51, fill: '#643016' },
        { name: 'Full City',    key: 'medium-dark', ag: 45, tempF: 190, step: 53, fill: '#502511' },
        { name: 'Dark',         key: 'dark',        ag: 38, tempF: 186, step: 56, fill: '#3E1C0D' },
        { name: 'Espresso',     key: 'dark',        ag: 32, tempF: 183, step: 58, fill: '#2B1208' }
      ];

      function resolveArchIdx() {
        var curAg = +(c.ground_agtron || c.bean_agtron || c.agtron || 0);
        if (curAg > 0 && isFinite(curAg)) {
          var bestI = 3, bestD = 999;
          ARCH_STOPS_11.forEach(function (st, i) {
            var d = Math.abs(st.ag - curAg);
            if (d < bestD) { bestD = d; bestI = i; }
          });
          return bestI;
        }
        var rk = String(c.roast || '').toLowerCase();
        if (rk === 'ultra-light') return 2;
        if (rk === 'light') return 3;
        if (rk === 'medium-light') return 5;
        if (rk === 'medium') return 6;
        if (rk === 'medium-dark') return 7;
        if (rk === 'dark') return 9;
        return 3;
      }

      var curArchIdx = resolveArchIdx();
      function fmtBeanTemp(cVal) {
        var cNum = isFinite(+cVal) ? +cVal : 94;
        return Math.round(cNum * 9 / 5 + 32) + '\u00B0F';
      }
      function fmtCryoTemp() {
        return '0\u00B0F';
      }
      function resynthesizeForBeanChange(optsArg) {
        var o = optsArg || {};
        var shellApp = (typeof window !== 'undefined' && window.BTShell && window.BTShell.app) ? window.BTShell.app : null;
        var isLocked = !!((a && a.recipeLocked) || (shellApp && shellApp.recipeLocked));
        if (isLocked || !a || !a.brew) return;
        delete a.brew.customPours;
        delete a.brew.xbloomProfile;
        delete a.brew.aidenCustom;
        delete a.brew._roastArchTempF;
        if (!o.keepManualDial) {
          delete a.brew._manualDialMethod;
          delete a.brew._manualDialVariant;
          a.brew.grindStep = 0;
          a.brew.grindClicks = 0;
          delete a.brew.grindUm;
          delete a.brew.grind_um;
          delete a.brew.tempC;
          delete a.brew.tempF;
          delete a.brew.customizedNote;
        }
        if (typeof window !== 'undefined' && window.BTBrewStudio && typeof window.BTBrewStudio.synthesizeForApp === 'function') {
          try {
            window.BTBrewStudio.synthesizeForApp(a, (a.brew && a.brew.method) || 'xbloom', { force: true, preserveBatch: !o.resetBatch, ignoreHistory: true });
          } catch (_) {}
        }
      }

      /* ==================== ZONE 1: CLEAR COFFEE ACTIONS & YOUR SAVED BAGS ==================== */
      function makeShelfSlotImg(gKey, alt) {
        if (gouache && typeof gouache.el === 'function') {
          return gouache.el(gKey, { alt: alt, width: 46, height: 56, eager: true, style: 'width:46px;height:56px;object-fit:contain;' });
        }
        return S.iconEl('fresh-bag', { size: 42 });
      }

      function applyShelfPreset(key) {
        flushPendingStep1Drafts(c);
        ceUi._shelfBagKey = key;
        if (key === 'blend') {
          ceUi.aiLookupOpen = false;
          var hasBag1Content = !!(String(c.name || '').trim() || String(c.roaster || '').trim());
          ceUi.activeBagIdx = isBlendOn ? 0 : (hasBag1Content ? 1 : 0);
          setBlendMode(!isBlendOn);
          S.sayStudio('Blend mode open! Slide the split to balance your bags.', { speak: true, clipId: 'blend' });
          repaintAll();
          return;
        }
        if (key === 'scan') {
          ceUi.aiLookupOpen = !ceUi.aiLookupOpen;
          S.haptic('tick');
          S.sayStudio('Copy the AI prompt or paste your coffee specs and I will fill every field for you.', { speak: true, clipId: 'beans_scan' });
          repaintAll();
          return;
        }
        if (isBlendOn) setBlendMode(false, { silent: true });
        ceUi.aiLookupOpen = false;
        ceUi.highlightRoastDateAfterAi = false;
        var presetMap = {
          onyx: { roaster: 'Onyx Coffee Lab', name: 'Tropical Weather', roast: 'light', agtron: 82, process: 'washed', origin: 'Ethiopia', varietal: 'Heirloom', elevation_m: 2050, elevText: '2050 masl', density: 'very-high', bag_notes: 'White Peach, Jasmine, Bergamot', roast_date: S.isoDaysAgo(11), is_frozen: '', bag_weight_g: 284, price: '23', msg: 'Loaded Onyx Tropical Weather! Peak Day 11 white-peach clarity.' },
          dak:  { roaster: 'Dak Roasters', name: 'Milky Cake', roast: 'medium-light', agtron: 74, process: 'anaerobic', origin: 'Colombia', varietal: 'Pink Bourbon', elevation_m: 1850, elevText: '1850 masl', density: 'high', bag_notes: 'Cardamom, Vanilla, Raw Honey', roast_date: S.isoDaysAgo(16), is_frozen: '', bag_weight_g: 250, price: '24', msg: 'Dak Milky Cake loaded! Anaerobic cardamom and vanilla profile.' },
          sey:  { roaster: 'Sey Coffee', name: 'Worka Sakaro (Frozen)', roast: 'ultra-light', agtron: 89, process: 'washed', origin: 'Ethiopia', varietal: 'Heirloom', elevation_m: 2150, elevText: '2150 masl', density: 'very-high', bag_notes: 'Jasmine, Bergamot, White Peach', roast_date: S.isoDaysAgo(10), is_frozen: 'yes', frozen_date: S.isoDaysAgo(3), bag_weight_g: 250, price: '25', msg: 'Loaded frozen Sey Worka Sakaro! Grinding frozen reduces bitter fines.' }
        };
        var p = presetMap[key];
        if (p) {
          var prevCid = String(c.id || '').trim();
          var sameBagAsBefore = (String(c.name || '').trim() === p.name && String(c.roaster || '').trim() === p.roaster);
          var targetSig = S.normCoffeeIdentity ? S.normCoffeeIdentity(p.roaster, p.name) : (p.roaster + '|' + p.name).toLowerCase();
          var matchedVaultRec = (unifiedRecs || []).find(function (r) {
            if (!r) return false;
            var rSig = S.normCoffeeIdentity ? S.normCoffeeIdentity(r.roaster, r.name) : ((r.roaster || '') + '|' + (r.name || '')).toLowerCase();
            return rSig === targetSig;
          });
          var matchedId = matchedVaultRec ? String(matchedVaultRec.coffee_id || matchedVaultRec.id || '').trim() : '';
          if (matchedId && (matchedId !== prevCid || sameBagAsBefore)) {
            c.id = matchedId;
          } else if (!sameBagAsBefore || !prevCid) {
            c.id = 'cf_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
          }
          c.coffee_id = c.id;
          if (matchedVaultRec && matchedVaultRec.openBag) c.openBag = Object.assign({}, matchedVaultRec.openBag);
          else delete c.openBag;
          c._v64Touched = 'yes';
          c.answered = 'yes';
          c.roaster = p.roaster; c.name = p.name; c.roast = p.roast; c.agtron = p.agtron; c.ground_agtron = p.agtron;
          c.process = p.process; c.origin = p.origin; c.varietal = p.varietal;
          c.elevation_m = p.elevation_m; c.elevText = p.elevText; c.density = p.density;
          c.bag_notes = p.bag_notes; c.notes = p.bag_notes;
          c.roast_date = p.roast_date; c.is_frozen = p.is_frozen; c.frozen_date = p.frozen_date || '';
          c.bag_weight_g = p.bag_weight_g; c.bagWeightG = p.bag_weight_g;
          c.remaining_g = (matchedVaultRec && matchedVaultRec.remaining_g != null && matchedVaultRec.remaining_g !== '' && isFinite(+matchedVaultRec.remaining_g)) ? +matchedVaultRec.remaining_g : p.bag_weight_g;
          c.price = p.price; c.pendingNextRecipe = null; c.roasterGuide = null;
          c._loadedCoffeeSig = targetSig; initialCoffeeSig = targetSig; ceUi.moreDetailsCoffeeId = String(c.id || '');
          c.roastUnsure = ''; c.processUnsure = ''; c.originUnsure = ''; c.elevUnsure = ''; c.notesUnsure = ''; c.dateUnsure = '';
          a.attempt = 0; a.recipeLocked = false; a.lockedMethod = ''; a.dialNote = null; a.cupBrew = null; a.freshCoffeeMode = false;
          if (a.brew) {
            delete a.brew._preDeducted;
            a.brew.actualSecs = null; a.brew.actualFromTimer = false; a.brew.measuredBeverageG = null; a.brew.yieldOut = null;
            a.brew.dialAdaptation = null; a.brew._savedDialedMethod = '';
          }
          resynthesizeForBeanChange({ resetBatch: true });
          try {
            if (typeof window !== 'undefined' && window.BTBrewStudio && typeof window.BTBrewStudio.resetTimerSession === 'function') window.BTBrewStudio.resetTimerSession();
            if (typeof window !== 'undefined' && window.BTTasteStep && typeof window.BTTasteStep.resetSession === 'function') window.BTTasteStep.resetSession();
          } catch (_) {}
          S.haptic('snap');
          S.saveDraftSafe();
          S.notifyChromeSafe();
          S.sayStudio(p.msg, { speak: true, clipId: 'beans' });
          repaintAll();
        }
      }

      var curMatchedIdx = unifiedRecs.findIndex(function (r) {
        return !!(c.name && r.name && c.name === r.name && (c.roaster || '') === (r.roaster || ''));
      });

      var topActionCard = S.h('section', { class: 'kraft-tag', id: 'bt-step1-top-actions', style: 'padding:12px;display:flex;flex-direction:column;gap:9px' },
        S.h('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap' },
          S.h('div', null,
            S.h('div', { class: 'font-roaster', style: 'font-size:17px;font-weight:700;color:var(--kraft-ink,#2B1B10)', text: 'Step 1: Pick or Add Your Coffee' }),
            S.h('div', { style: 'font-size:12px;color:var(--kraft-ink-sec,#5A4230)', text: 'Type below, use AI Bag Prompt, or pick a saved bag. Everything updates your recipe live.' })
          )
        ),
        S.h('div', { style: 'display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px' },
          S.h('button', {
            type: 'button',
            id: 'bt-step1-scan-bag-btn',
            'data-sbag': 'scan',
            class: 'ink-stamp',
            style: 'min-height:42px;padding:8px 10px;font-size:13px;border-radius:11px;display:flex;align-items:center;justify-content:center;gap:6px',
            'aria-expanded': String(!!ceUi.aiLookupOpen),
            onclick: function () { applyShelfPreset('scan'); }
          }, S.h('span', { text: ceUi.aiLookupOpen ? 'Close AI Prompt' : 'AI Bag Prompt / Paste' })),
          S.h('button', {
            type: 'button',
            id: 'bt-step1-new-blank-btn',
            class: 'brass-pill',
            style: 'min-height:42px;padding:8px 10px;font-size:13px;border-radius:11px',
            onclick: function () { ceUi.highlightRoastDateAfterAi = false; resetToFreshBlankCoffee(); }
          }, S.h('span', { text: '+ New Blank Coffee' })),
          S.h('button', {
            type: 'button',
            id: 'bt-step1-pick-bag-btn',
            class: 'ink-stamp',
            style: 'min-height:38px;padding:6px 10px;font-size:12.5px;border-radius:10px',
            onclick: function () {
              flushPendingStep1Drafts(c);
              if (c.isBlend === true) S.openSheetSafe('my-coffees', { pickFor: 'blendA' }, { title: 'Pick Bag 1 from Cellar', detent: 'full' });
              else openMyCoffeesSheet();
            }
          }, S.h('span', { text: (isBlendOn ? 'Cellar Bag 1' : 'My Cellar') + ' (' + unifiedRecs.length + ')' })),
          S.h('button', {
            type: 'button',
            id: 'bt-step1-mix-toggle-btn',
            'data-sbag': 'blend',
            class: 'ink-stamp',
            style: 'min-height:38px;padding:6px 10px;font-size:12.5px;border-radius:10px',
            'aria-pressed': String(isBlendOn),
            onclick: function () { applyShelfPreset('blend'); }
          }, S.h('span', { text: isBlendOn ? 'Blend Mode: ON' : 'Blend 2+ Bags' }))
        ),
        S.h('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap' },
          S.h('button', {
            type: 'button',
            id: 'bt-step1-facts-btn',
            class: 'ink-stamp',
            style: 'border-radius:999px;padding:4px 10px;font-size:11.5px;min-height:32px',
            onclick: function () { openCoffeeFactsSheet(); }
          }, S.h('span', { text: 'Bag X-Ray' })),
          S.h('button', {
            type: 'button',
            id: 'bt-step1-samples-toggle',
            class: 'ink-stamp',
            style: 'border-radius:999px;padding:4px 10px;font-size:11.5px;min-height:32px',
            'aria-expanded': String(!!ceUi.showSampleBags),
            onclick: function () { ceUi.showSampleBags = !ceUi.showSampleBags; repaintAll(); }
          }, S.h('span', { text: ceUi.showSampleBags ? 'Hide Sample Bags' : 'Try Sample Bags' })),
          agMode !== 'off' ? buildStep1OmniControls(repaintAll, c) : null
        )
      );
      root.appendChild(topActionCard);

      /* Quick Sample Bags Shelf (collapsed by default so Roaster, Coffee Name & Roast Date fit above the fold) */
      if (ceUi.showSampleBags) {
        root.appendChild(S.h('div', { class: 'kraft-tag', style: 'padding:10px 12px' },
          S.h('div', { style: 'font-size:12px;font-weight:700;color:var(--kraft-ink-sec,#5A4230);margin-bottom:6px', text: 'Quick Demo Bags' }),
          S.h('div', { style: 'display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px' },
            S.h('button', { type: 'button', class: 'shelf-bag', 'data-sbag': 'onyx', 'aria-selected': String(/onyx/i.test(c.roaster || '')), onclick: function () { applyShelfPreset('onyx'); } }, makeShelfSlotImg('bagCoral', 'Onyx Tropical Weather'), S.h('span', { text: 'Onyx Light' })),
            S.h('button', { type: 'button', class: 'shelf-bag', 'data-sbag': 'dak', 'aria-selected': String(/dak/i.test(c.roaster || '')), onclick: function () { applyShelfPreset('dak'); } }, makeShelfSlotImg('bagGold', 'Dak Milky Cake'), S.h('span', { text: 'Dak Anaer.' })),
            S.h('button', { type: 'button', class: 'shelf-bag', 'data-sbag': 'sey', 'aria-selected': String(/sey/i.test(c.roaster || '')), onclick: function () { applyShelfPreset('sey'); } }, makeShelfSlotImg('bagTeal', 'Sey Frozen Tube'), S.h('span', { text: 'Sey Frozen' }))
          )
        ));
      }

      /* Saved Bag Quick Chips & Searchable Picker */
      if (openAndRecent.length) {
        var quickRow = S.h('div', { class: 'bt-ce-quick-bags-row bt-m2-quick-bags-kraft', role: 'group', 'aria-label': 'Your Saved Coffees' });
        openAndRecent.forEach(function (rec) {
          var isSelected = !!(c.name && rec.name && c.name === rec.name && (c.roaster || '') === (rec.roaster || ''));
          var rCol = S.roastColorFor(rec.roast || rec.ground_agtron);
          var bag = rec.openBag;
          var ageDays = S.daysSinceIso(rec.roast_date || (bag && (bag.roast || bag.rdate)));
          var suffix = ageDays != null ? (' \u00B7 ' + ageDays + 'd') : '';
          quickRow.appendChild(S.h('button', {
            type: 'button',
            class: 'bt-ce-quick-bag-pill' + (isSelected ? ' is-active' : ''),
            'aria-pressed': String(isSelected),
            onclick: function () {
              flushPendingStep1Drafts(c);
              ceUi.highlightRoastDateAfterAi = false;
              if (c.isBlend === true && Number(ceUi.activeBagIdx || 0) >= 1 && !rec.isBlend) {
                applySavedCoffeeSelection(rec, { targetBagIndex: Number(ceUi.activeBagIdx), stayOnCoffee: true });
              } else {
                applySavedCoffeeSelection(rec, { stayOnCoffee: true });
              }
            }
          },
            S.h('span', { class: 'bt-ce-roast-dot', style: 'background:' + rCol }),
            S.h('span', { class: 'bt-ce-quick-bag-lbl', text: (rec.name || 'Saved Bag') + suffix })
          ));
        });
        root.appendChild(quickRow);
      }

      if (unifiedRecs.length > 4) {
        var savedPicker = (tac && typeof tac.renderDrawerPicker === 'function')
          ? tac.renderDrawerPicker({
              id: 'bt-step1-saved-picker',
              title: 'All Saved Coffees (' + unifiedRecs.length + ')',
              ariaLabel: 'Pick a Saved Coffee',
              placeholder: 'Search all ' + unifiedRecs.length + ' saved coffees...',
              searchable: true,
              value: curMatchedIdx >= 0 ? String(curMatchedIdx) : '',
              options: unifiedRecs.map(function (r, idx) {
                var prov = formatProvenanceBadge(r.lockedBrew || r.bestBrew || r.latestBrew, { preview: true });
                return {
                  value: String(idx),
                  label: [r.roaster, r.name].filter(Boolean).join(' \u2014 ') || 'Saved Coffee',
                  sub: [r.origin, r.process, prov].filter(Boolean).join(' \u00B7 ')
                };
              }),
              onChange: function (val) {
                var idx = parseInt(val, 10);
                if (!isFinite(idx) || !unifiedRecs[idx]) return;
                flushPendingStep1Drafts(c);
                ceUi.savedSearch = '';
                ceUi.highlightRoastDateAfterAi = false;
                if (c.isBlend === true && ceUi.activeBagIdx >= 1 && !unifiedRecs[idx].isBlend) {
                  setBlendCoffeeBFromRec(unifiedRecs[idx], ceUi.activeBagIdx);
                  repaintAll();
                } else {
                  applySavedCoffeeSelection(unifiedRecs[idx], { stayOnCoffee: true });
                }
              }
            })
          : null;
        if (savedPicker) root.appendChild(savedPicker);
      }

      /* Conditional Blend Drawer (#blend-drawer) */
      if (isBlendOn) {
        function getBlendBarState() {
          var curComps = ensureBlendComponents(c, a);
          var pctA = Math.max(1, Math.min(99, Math.round(+(curComps[0] && curComps[0].ratioPct) || 70)));
          var pctB = curComps.length === 2
            ? (100 - pctA)
            : Math.max(1, Math.min(99, Math.round(+(curComps[1] && curComps[1].ratioPct) || Math.floor((100 - pctA) / Math.max(1, curComps.length - 1)))));
          var srcA = !isBlendSummaryState(c) ? c : (curComps[0] || c);
          var rStrA = blendCleanStr(srcA && srcA.roaster);
          var nStrA = blendCleanStr(srcA && srcA.name) || 'Bag A';
          var bagAName = (rStrA ? rStrA.split(/\s+/)[0] + ' ' : '') + nStrA;
          var bagBName = blendCleanStr(curComps[1] && curComps[1].name) || 'Bag B';
          return { comps: curComps, pctA: pctA, pctB: pctB, bagAName: bagAName, bagBName: bagBName };
        }
        var initBar = getBlendBarState();
        var blendTxtA = S.h('span', { id: 'blend-txt-a', style: 'color:#14573B', text: initBar.bagAName + ' \u00B7 ' + initBar.pctA + '%' });
        var blendTxtB = S.h('span', { id: 'blend-txt-b', style: 'color:#8E2812', text: initBar.bagBName + ' \u00B7 ' + initBar.pctB + '%' });
        var blendFillRect = S.svgEl('rect', { id: 'blend-fill-rect', x: '8', y: '8', width: String(Math.round((initBar.pctA / 100) * 304)), height: '10', rx: '5', fill: '#C85A3B' });
        var blendKnob = S.svgEl('circle', { id: 'blend-knob', cx: String(8 + Math.round((initBar.pctA / 100) * 304)), cy: '13', r: '9.5', fill: '#F2D28B', stroke: '#4D3118', 'stroke-width': '2.2' });
        function syncBlendBarUi() {
          var st = getBlendBarState();
          var w = Math.round((st.pctA / 100) * 304);
          blendFillRect.setAttribute('width', String(w));
          blendKnob.setAttribute('cx', String(8 + w));
          blendTxtA.textContent = st.bagAName + ' \u00B7 ' + st.pctA + '%';
          blendTxtB.textContent = st.bagBName + ' \u00B7 ' + st.pctB + '%';
        }
        liveCardSyncFns.push(syncBlendBarUi);
        var blendBarSvg = S.svgEl('svg', { id: 'blend-bar-svg', class: 'bt-m2-scrub-svg', viewBox: '0 0 320 26', width: '100%' }, [
          S.svgEl('rect', { x: '8', y: '8', width: '304', height: '10', rx: '5', fill: '#D59B42', stroke: '#4D3118', 'stroke-width': '1.5' }),
          blendFillRect,
          blendKnob
        ]);
        S.bindPointerScrub(blendBarSvg, function (nx) {
          var liveComps = (Array.isArray(c.blendComponents) && c.blendComponents.length >= 2) ? c.blendComponents : ensureBlendComponents(c, a);
          var nextPct = Math.max(10, Math.min(90, Math.round(nx * 20) * 5));
          applyBlendSplitToComps(liveComps, 0, nextPct, a);
          c.blendComponents = liveComps;
          liveCardSyncFns.forEach(function (fn) { try { fn(); } catch (_) {} });
        }, function (nx) {
          var liveComps = (Array.isArray(c.blendComponents) && c.blendComponents.length >= 2) ? c.blendComponents : ensureBlendComponents(c, a);
          var nextPct = Math.max(10, Math.min(90, Math.round(nx * 20) * 5));
          applyBlendSplitToComps(liveComps, 0, nextPct, a);
          c.blendComponents = liveComps;
          resynthesizeForBeanChange();
          S.haptic('tick');
          syncLiveSummariesOnly();
        });
        root.appendChild(S.h('div', { id: 'blend-drawer', class: 'bt-m2-drawer-wrap' },
          S.h('div', { class: 'kraft-tag bt-m2-drawer-card' },
            S.h('div', { class: 'tnum', style: 'display:flex;justify-content:space-between;font-size:12.5px;font-weight:700' }, blendTxtA, blendTxtB),
            blendBarSvg
          ),
          buildBlendCoffeeBCard(c, a, repaintAll, syncLiveSummariesOnly, liveCardSyncFns, unifiedRecs)
        ));
      }

      /* Conditional AI Bag Prompt / Paste Drawer (#scan-drawer) */
      if (ceUi.aiLookupOpen) {
        var blendCompsForAi = Array.isArray(c.blendComponents) ? c.blendComponents : [];
        var activeAiTargetBag = (isBlendOn && ceUi.activeBagIdx >= 1 && blendCompsForAi[ceUi.activeBagIdx]) ? blendCompsForAi[ceUi.activeBagIdx] : c;
        root.appendChild(S.h('div', { id: 'scan-drawer', class: 'bt-m2-drawer-wrap' },
          S.h('div', { class: 'kraft-tag bt-m2-drawer-card' },
            buildAiPasteSheet({
              inlineMode: true,
              prefillQuery: [activeAiTargetBag.roaster, activeAiTargetBag.name].filter(Boolean).join(' \u2014 '),
              targetBagIndex: (isBlendOn && ceUi.activeBagIdx >= 1) ? ceUi.activeBagIdx : null,
              onCloseInline: function () {
                ceUi.aiLookupOpen = false;
                repaintAll();
              }
            })
          )
        ));
      }

      /* ==================== ZONE 2: COFFEE NAME, ROASTER & ROAST DATE (ALWAYS VISIBLE!) ==================== */
      var roasterInp = S.h('input', {
        type: 'text',
        class: 'dotted-ink-input',
        id: 'tag-roaster',
        value: c.roaster || '',
        placeholder: 'e.g. Onyx, Sey',
        'aria-label': 'Roaster',
        style: 'font-size:15px;min-height:40px',
        oninput: function (e) {
          c._v64Touched = 'yes';
          c.roaster = e.target.value;
          if (String(c.roaster || '').trim()) c.roasterUnsure = '';
          syncLiveSummariesOnly();
        }
      });
      var coffeeInp = S.h('input', {
        type: 'text',
        class: 'dotted-ink-input',
        id: 'tag-coffee',
        value: c.nameUnsure === 'yes' ? '' : (c.name || ''),
        placeholder: 'e.g. Ethiopia Worka',
        'aria-label': 'Coffee Name',
        style: 'font-size:15px;min-height:40px',
        oninput: function (e) {
          c._v64Touched = 'yes';
          c.name = e.target.value;
          if (String(c.name || '').trim()) c.nameUnsure = '';
          syncLiveSummariesOnly();
        }
      });

      var rawDaysNow = S.daysSinceIso(c.roast_date);
      var hasRoastDate = !!(c.roast_date && rawDaysNow != null && isFinite(rawDaysNow));
      var curDays = hasRoastDate ? Math.max(0, Math.min(90, Math.round(rawDaysNow))) : null;
      var dateStatusTxt = c.is_frozen === 'yes'
        ? ('Frozen (' + fmtCryoTemp() + ')' + (hasRoastDate ? (' \u00B7 Roasted ' + curDays + 'd ago') : ''))
        : hasRoastDate
          ? (formatHumanIsoDate(c.roast_date) + ' \u00B7 ' + (curDays === 0 ? 'Day 0 · Roasted Today' : ('Day ' + curDays + ' off roast')) + (curDays < 6 ? ' \u00B7 Fresh CO2' : curDays <= 24 ? ' \u00B7 Peak' : ' \u00B7 Rested'))
          : (c.dateUnsure === 'yes' ? 'Marked "Don\'t Know" (balanced baseline)' : 'Not set yet \u2014 tap a chip or Pick Date below');

      var roastDateDirectInp = S.h('input', {
        type: 'date',
        id: 'bt-step1-roast-date-input',
        class: 'dotted-ink-input tnum',
        'aria-label': 'Roast Date',
        max: S.isoDaysAgo(0),
        value: (c.dateUnsure === 'yes' ? '' : (c.roast_date || '')),
        style: 'font-size:14px;min-height:38px;max-width:170px',
        onchange: function (e) {
          var v = String(e.target.value || '').trim();
          c.roast_date = v;
          c.dateUnsure = v ? '' : c.dateUnsure;
          c.date_unknown = v ? '' : c.date_unknown;
          c._v64Touched = 'yes';
          ceUi.highlightRoastDateAfterAi = false;
          resynthesizeForBeanChange();
          S.haptic('tick');
          S.saveDraftSafe();
          syncLiveSummariesOnly();
          repaintAll();
        }
      });

      var degasDayVal = Math.max(1, Math.min(42, Math.round(curDays != null ? Math.max(1, curDays) : 11)));
      var degasSvg = S.svgEl('svg', { id: 'kraft-degas-svg', class: 'bt-m2-scrub-svg', viewBox: '0 0 310 92', width: '100%', style: 'margin-top:8px;display:block' });
      var degasLblNode = S.h('span', { id: 'degas-lbl', class: 'tnum', style: 'font-size:12px;font-weight:700;color:' + (hasRoastDate || c.is_frozen === 'yes' ? 'var(--jade)' : '#94301B'), text: dateStatusTxt });

      function paintDegasSvg(dayVal) {
        var d = Math.max(1, Math.min(42, Math.round(dayVal)));
        var xOf = function (day) { return 16 + (day / 42) * 278; };
        var path = 'M 16 74 ';
        for (var i = 1; i <= 42; i += 2) {
          var y = 74 - Math.exp(-Math.pow((i - 13) / 10.5, 2)) * 54;
          path += 'L ' + xOf(i).toFixed(1) + ' ' + y.toFixed(1) + ' ';
        }
        var cx = xOf(d);
        var cy = 74 - Math.exp(-Math.pow((d - 13) / 10.5, 2)) * 54;
        degasSvg.textContent = '';
        degasSvg.appendChild(S.svgEl('rect', { width: '310', height: '92', rx: '10', fill: 'rgba(255,252,244,0.68)' }));
        degasSvg.appendChild(S.svgEl('rect', { x: xOf(7).toFixed(1), y: '10', width: (xOf(24) - xOf(7)).toFixed(1), height: '64', rx: '6', fill: 'rgba(31,110,80,0.14)' }));
        degasSvg.appendChild(S.svgEl('line', { x1: '16', y1: '74', x2: '294', y2: '74', stroke: 'rgba(78,50,26,0.35)', 'stroke-width': '1.5' }));
        degasSvg.appendChild(S.svgEl('path', { d: path, fill: 'none', stroke: '#1F6E50', 'stroke-width': '3' }));
        degasSvg.appendChild(S.svgEl('line', { x1: cx.toFixed(1), y1: '12', x2: cx.toFixed(1), y2: '74', stroke: '#C84B31', 'stroke-width': '1.8', 'stroke-dasharray': '3 2' }));
        degasSvg.appendChild(S.svgEl('circle', { cx: cx.toFixed(1), cy: cy.toFixed(1), r: '6.5', fill: '#F2D28B', stroke: '#3A1D0D', 'stroke-width': '2' }));
        degasSvg.appendChild(S.svgEl('text', { x: '18', y: '87', fill: '#6E523B', 'font-size': '10.5', 'font-weight': '700', text: 'Day 1' }));
        degasSvg.appendChild(S.svgEl('text', { x: '155', y: '87', 'text-anchor': 'middle', fill: '#1F6E50', 'font-size': '10.5', 'font-weight': '700', text: 'Peak (d8-24)' }));
        degasSvg.appendChild(S.svgEl('text', { x: '292', y: '87', 'text-anchor': 'end', fill: '#6E523B', 'font-size': '10.5', 'font-weight': '700', text: 'Day 42' }));
      }
      paintDegasSvg(degasDayVal);
      S.bindPointerScrub(degasSvg, function (nx) {
        var day = Math.max(1, Math.min(42, Math.round(nx * 42)));
        c.roast_date = S.isoDaysAgo(day);
        c.dateUnsure = '';
        c.date_unknown = '';
        c._v64Touched = 'yes';
        roastDateDirectInp.value = c.roast_date;
        degasLblNode.textContent = (c.is_frozen === 'yes' ? 'Frozen 0\u00B0F \u00B7 ' : '') + 'Day ' + day + ' \u00B7 ' + (day < 6 ? (c.is_frozen === 'yes' ? 'Cryo-Locked (35s bloom)' : 'Fresh CO2 (45s bloom)') : day <= 24 ? 'Peak Floral Window' : 'Rested (grind finer)');
        paintDegasSvg(day);
      }, function () {
        resynthesizeForBeanChange();
        S.haptic('tick');
        syncLiveSummariesOnly();
        S.saveDraftSafe();
      });

      function applyQuickRoastDate(daysAgo) {
        c.roast_date = S.isoDaysAgo(daysAgo);
        c.dateUnsure = '';
        c.date_unknown = '';
        c._v64Touched = 'yes';
        ceUi.highlightRoastDateAfterAi = false;
        ceUi.showDatePicker = false;
        resynthesizeForBeanChange();
        S.haptic('tick');
        S.saveDraftSafe();
        syncLiveSummariesOnly();
        repaintAll();
      }

      var calHost = S.h('div', { hidden: !ceUi.showDatePicker, style: 'margin-top:8px' });
      if (ceUi.showDatePicker) {
        calHost.appendChild(buildRoastCalendarControl({
          coffee: c,
          uiState: ceUi,
          showHeaderBadge: false,
          showQuickChips: false,
          onSync: function () {
            ceUi.highlightRoastDateAfterAi = false;
            resynthesizeForBeanChange();
            syncLiveSummariesOnly();
            repaintAll();
          }
        }));
      }

      var activeKtab = ceUi.activeKraftTab || 'fresh';
      var ktabButtons = [];
      root.appendChild(S.h('div', { class: 'bt-m2-kraft-tabs', role: 'tablist', 'aria-label': 'Bag Details Sections', style: 'display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px' },
        [
          { key: 'fresh', label: 'Roast & Bag', targetId: 'bt-step1-roast-date-card' },
          { key: 'notes', label: 'Process & Notes', targetId: 'bt-step1-notes-card' },
          { key: 'origin', label: 'Origin & Peak', targetId: 'bt-step1-origin-card' }
        ].map(function (kt) {
          var btn = S.h('button', {
            type: 'button',
            role: 'tab',
            class: 'diecut-tab',
            'data-ktab': kt.key,
            'aria-selected': String(activeKtab === kt.key),
            text: kt.label,
            onclick: function () {
              ceUi.activeKraftTab = kt.key;
              ktabButtons.forEach(function (b) {
                b.setAttribute('aria-selected', String(b.getAttribute('data-ktab') === kt.key));
              });
            }
          });
          ktabButtons.push(btn);
          return btn;
        })
      ));

      root.appendChild(S.h('section', { class: 'kraft-tag', id: 'bt-step1-identity-card', style: 'padding:12px;display:flex;flex-direction:column;gap:10px' },
        S.h('div', { class: 'bt-m2-id-grid', style: 'margin-bottom:0' },
          S.h('div', null,
            S.h('div', { class: 'bt-m2-id-lbl', text: 'Roaster' }),
            roasterInp
          ),
          S.h('div', null,
            S.h('div', { class: 'bt-m2-id-lbl', text: 'Coffee Name' }),
            coffeeInp
          )
        ),
        S.h('div', {
          id: 'bt-step1-roast-date-card',
          style: 'padding:10px;border-radius:12px;background:' + (ceUi.highlightRoastDateAfterAi ? 'rgba(200,75,49,0.12)' : 'rgba(255,252,244,0.65)') + ';border:' + (ceUi.highlightRoastDateAfterAi ? '2px solid #C84B31' : '1.5px solid rgba(90,58,28,0.22)')
        },
          ceUi.highlightRoastDateAfterAi ? S.h('div', {
            style: 'font-size:12.5px;font-weight:800;color:#A6341B;margin-bottom:6px',
            text: 'AI filled your bag specs! Now tap your printed Roast Date below (or Don\'t Know):'
          }) : null,
          S.h('div', { style: 'display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:6px' },
            S.h('span', { class: 'font-roaster', style: 'font-size:15.5px;font-weight:700;color:#2B1B10', text: 'Roast Date & Freshness' }),
            degasLblNode
          ),
          S.h('div', { style: 'display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px' },
            S.h('label', { for: 'bt-step1-roast-date-input', style: 'font-size:12px;font-weight:700;color:#5A4230', text: 'Roast Date:' }),
            roastDateDirectInp
          ),
          S.h('div', { style: 'display:flex;flex-wrap:wrap;gap:6px' },
            [
              [0, 'Today'],
              [3, '3d ago'],
              [7, '7d ago'],
              [14, '14d ago'],
              [21, '21d ago']
            ].map(function (qd) {
              var on = hasRoastDate && Math.abs(curDays - qd[0]) <= (qd[0] === 0 ? 0 : 1);
              return S.h('button', {
                type: 'button',
                class: 'ink-stamp',
                style: 'min-height:36px;padding:5px 10px;font-size:12px',
                'aria-selected': String(on),
                text: qd[1],
                onclick: function () { applyQuickRoastDate(qd[0]); }
              });
            }),
            S.h('button', {
              type: 'button',
              id: 'bt-step1-pick-date-btn',
              class: 'brass-pill',
              style: 'min-height:36px;padding:5px 11px;font-size:12px;border-radius:10px',
              text: ceUi.showDatePicker ? 'Hide Calendar' : 'Pick Exact Date',
              onclick: function () {
                ceUi.showDatePicker = !ceUi.showDatePicker;
                repaintAll();
              }
            }),
            S.h('button', {
              type: 'button',
              class: 'ink-stamp',
              'aria-pressed': String(c.is_frozen === 'yes'),
              style: 'min-height:36px;padding:5px 10px;font-size:12px',
              text: c.is_frozen === 'yes' ? ('Frozen (' + fmtCryoTemp() + '): ON') : ('Frozen (' + fmtCryoTemp() + ')'),
              onclick: function () {
                c.is_frozen = c.is_frozen === 'yes' ? '' : 'yes';
                if (c.is_frozen === 'yes' && !c.frozen_date) c.frozen_date = S.isoDaysAgo(0);
                c._v64Touched = 'yes';
                ceUi.highlightRoastDateAfterAi = false;
                resynthesizeForBeanChange();
                S.saveDraftSafe();
                S.haptic('tick');
                repaintAll();
              }
            }),
            S.h('button', {
              type: 'button',
              class: 'ink-stamp',
              'aria-selected': String(c.dateUnsure === 'yes' && !hasRoastDate),
              style: 'min-height:36px;padding:5px 10px;font-size:12px',
              text: 'Don\'t Know',
              onclick: function () {
                c.roast_date = '';
                c.dateUnsure = 'yes';
                c.date_unknown = 'yes';
                c._v64Touched = 'yes';
                ceUi.highlightRoastDateAfterAi = false;
                ceUi.showDatePicker = false;
                resynthesizeForBeanChange();
                S.saveDraftSafe();
                S.haptic('tick');
                repaintAll();
              }
            })
          ),
          calHost,
          degasSvg
        )
      ));

      /* ==================== ZONE 3: ROAST LEVEL (SPECTRUM ARCH + REAL ENGINE SYNC) ==================== */
      var curArchStop = ARCH_STOPS_11[curArchIdx];
      var liveBrewTempC = (a && a.brew && +a.brew.tempC > 0) ? +a.brew.tempC : ((curArchStop.tempF - 32) * 5 / 9);
      var roastReadoutEl = S.h('span', { class: 'tnum', id: 'roast-arch-readout', style: 'font-size:12.5px;font-weight:700;color:var(--terracotta)', text: curArchStop.name + ' \u00B7 ' + fmtBeanTemp(liveBrewTempC) + ' Water' });
      var labAgtronLine = S.h('div', {
        class: 'lens-lab tnum',
        id: 'lab-agtron-line',
        style: 'text-align:center;font-size:12px;color:var(--jade);font-weight:700;margin-top:2px',
        text: 'Agtron Gourmet: ' + (c.ground_agtron || c.bean_agtron || c.agtron || curArchStop.ag) + ' \u00B7 Grind: ' + ((a && a.brew && a.brew.grind_setting) || 'Auto')
      });

      var archBeansLayer = S.svgEl('g', { id: 'arch-beans-layer' });
      var archNeedle = S.svgEl('g', { id: 'arch-needle', transform: 'rotate(-36 170 100)' }, [
        S.svgEl('polygon', { points: '170,73 165,85 175,85', fill: '#C84B31', stroke: '#3A1D0D', 'stroke-width': '1.4' })
      ]);
      var archKnobTxt = S.svgEl('text', { id: 'arch-knob-txt', x: '170', y: '104', 'text-anchor': 'middle', fill: '#2B1B10', 'font-size': '12.5', 'font-weight': '700', class: 'tnum', text: curArchStop.ag + ' Ag' });
      var roastArchSvg = S.svgEl('svg', { id: 'roast-arch-svg', class: 'bt-m2-scrub-svg', viewBox: '0 0 340 128', width: '100%' }, [
        S.svgEl('defs', {}, [
          S.svgEl('radialGradient', { id: 'm2BrassKnobGrad', cx: '38%', cy: '32%', r: '68%' }, [
            S.svgEl('stop', { offset: '0%', 'stop-color': '#FFF2C6' }),
            S.svgEl('stop', { offset: '52%', 'stop-color': '#D7AA50' }),
            S.svgEl('stop', { offset: '100%', 'stop-color': '#8C601E' })
          ])
        ]),
        archBeansLayer,
        S.svgEl('circle', { cx: '170', cy: '100', r: '27', fill: 'url(#m2BrassKnobGrad)', stroke: '#4A2F10', 'stroke-width': '2.5' }),
        S.svgEl('circle', { cx: '170', cy: '100', r: '20', fill: '#F6EFE0', stroke: '#7A5426', 'stroke-width': '1.5' }),
        archNeedle,
        archKnobTxt,
        S.svgEl('text', { x: '26', y: '123', fill: '#6E523B', 'font-size': '11.5', 'font-weight': '700', text: 'Lightest' }),
        S.svgEl('text', { x: '314', y: '123', 'text-anchor': 'end', fill: '#3A1D0D', 'font-size': '11.5', 'font-weight': '700', text: 'Darkest' })
      ]);

      function paintArchSvg(idx) {
        curArchIdx = Math.max(0, Math.min(ARCH_STOPS_11.length - 1, idx));
        var stNow = ARCH_STOPS_11[curArchIdx];
        archBeansLayer.textContent = '';
        var cx = 170, cy = 102, R = 78;
        ARCH_STOPS_11.forEach(function (st, i) {
          var deg = -155 + (i / (ARCH_STOPS_11.length - 1)) * 130;
          var rad = (deg * Math.PI) / 180;
          var bx = cx + R * Math.cos(rad);
          var by = cy + R * Math.sin(rad);
          var active = i === curArchIdx;
          var sc = active ? 1.24 : 1.0;
          var gBean = S.svgEl('g', {
            transform: 'translate(' + bx.toFixed(1) + ',' + by.toFixed(1) + ') rotate(' + (deg + 90) + ') scale(' + sc + ')',
            style: 'cursor:pointer',
            'data-roast-stop': String(i)
          }, [
            active ? S.svgEl('circle', { cx: '0', cy: '0', r: '14', fill: 'rgba(200,75,49,0.22)' }) : null,
            S.svgEl('ellipse', { cx: '0', cy: '0', rx: '8.2', ry: '11.2', fill: st.fill, stroke: active ? '#C84B31' : '#2B1B10', 'stroke-width': active ? '2.4' : '1.6' }),
            S.svgEl('path', { d: 'M 0 -8 Q -2.2 0 0.8 8', fill: 'none', stroke: '#1E0E06', 'stroke-width': '1.5', 'stroke-linecap': 'round' })
          ]);
          gBean.addEventListener('click', function (ev) {
            if (ev && ev.stopPropagation) ev.stopPropagation();
            commitRoastArchIdx(i, false);
          });
          archBeansLayer.appendChild(gBean);
        });
        var needleDeg = -65 + (curArchIdx / (ARCH_STOPS_11.length - 1)) * 130;
        archNeedle.setAttribute('transform', 'rotate(' + needleDeg.toFixed(1) + ' 170 100)');
        archKnobTxt.textContent = stNow.ag + ' Ag';
        var curT = (a && a.brew && +a.brew.tempC > 0) ? +a.brew.tempC : ((stNow.tempF - 32) * 5 / 9);
        roastReadoutEl.textContent = stNow.name + ' \u00B7 ' + fmtBeanTemp(curT) + ' Water';
        labAgtronLine.textContent = 'Agtron Gourmet: ' + (c.ground_agtron || c.bean_agtron || c.agtron || stNow.ag) + ' \u00B7 Grind: ' + ((a && a.brew && a.brew.grind_setting) || 'Auto');
      }

      function commitRoastArchIdx(idx, quiet) {
        var st = ARCH_STOPS_11[Math.max(0, Math.min(ARCH_STOPS_11.length - 1, idx))];
        c._v64Touched = 'yes';
        c.roast = st.key;
        c.agtron = st.ag;
        c.ground_agtron = st.ag;
        c.roastUnsure = '';
        c.roast_unknown = '';
        if (!quiet) {
          /* Always let real BTCoreV6 physics compute grind, temp, ratio & xBloom pours — ZERO fake linear overrides */
          resynthesizeForBeanChange();
        }
        paintArchSvg(idx);
        syncLiveSummariesOnly();
        if (!quiet) {
          S.haptic('tick');
          var liveTDisp = fmtBeanTemp((a && a.brew && a.brew.tempC) || 94);
          var liveGDisp = (a && a.brew && a.brew.grind_setting) || 'auto grind';
          S.sayStudio(st.name + ' roast set! Engine tuned water to ' + liveTDisp + ' and ' + liveGDisp + '.', { speak: true, clipId: 'beans_roast_set' });
          S.saveDraftSafe();
        }
      }

      function archStopFromPointer(nx, ny, ev) {
        if (ev && ev.target && ev.target.closest) {
          var hitG = ev.target.closest('[data-roast-stop]');
          if (hitG) {
            var hi = parseInt(hitG.getAttribute('data-roast-stop'), 10);
            if (isFinite(hi)) return Math.max(0, Math.min(ARCH_STOPS_11.length - 1, hi));
          }
        }
        var px = nx * 340;
        var py = ny * 128;
        var deg = Math.atan2(py - 102, px - 170) * 180 / Math.PI;
        if (deg > 90) deg -= 360;
        var frac = (deg + 155) / 130;
        return Math.max(0, Math.min(ARCH_STOPS_11.length - 1, Math.round(frac * (ARCH_STOPS_11.length - 1))));
      }
      paintArchSvg(curArchIdx);
      S.bindPointerScrub(roastArchSvg, function (nx, ny, ev) {
        paintArchSvg(archStopFromPointer(nx, ny, ev));
      }, function (nx, ny, ev) {
        commitRoastArchIdx(archStopFromPointer(nx, ny, ev), false);
      });

      root.appendChild(S.h('section', { class: 'kraft-tag', style: 'padding:10px 12px 8px' },
        S.h('div', { style: 'display:flex;justify-content:space-between;align-items:baseline;gap:6px' },
          S.h('span', { class: 'font-roaster', style: 'font-size:16px;font-weight:700', text: 'Roast Level' }),
          roastReadoutEl
        ),
        roastArchSvg,
        S.h('div', { style: 'display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:4px;margin-top:4px' },
          [
            [2, 'Ultra'],
            [3, 'Light'],
            [5, 'Med-Lt'],
            [6, 'Med'],
            [7, 'Med-Dk'],
            [9, 'Dark']
          ].map(function (rb) {
            var active = ARCH_STOPS_11[curArchIdx].key === ARCH_STOPS_11[rb[0]].key;
            return S.h('button', {
              type: 'button',
              class: 'ink-stamp',
              style: 'padding:4px 2px;font-size:11px;min-height:32px',
              'aria-selected': String(active),
              text: rb[1],
              onclick: function () { commitRoastArchIdx(rb[0], false); repaintAll(); }
            });
          })
        ),
        labAgtronLine
      ));

      /* ==================== ZONE 4: PROCESS & TASTING NOTES (ALWAYS VISIBLE!) ==================== */
      var curProc = String(c.process || 'washed').toLowerCase();
      var procStampDefs = [
        ['washed', 'Washed', false],
        ['natural', 'Natural', false],
        ['honey', 'Honey', false],
        ['anaerobic', 'Anaerobic', false],
        ['co-ferment', 'Co-Ferment', false],
        ['decaf', 'Decaf EA', true]
      ];
      var procRow = S.h('div', { class: 'bt-m2-stamp-grid-3', role: 'group', 'aria-label': 'Processing method' },
        procStampDefs.map(function (ps) {
          var isOn = ps[2] ? (c.decaf === 'yes') : (curProc === ps[0] || (ps[0] === 'honey' && curProc.indexOf('honey') >= 0));
          return S.h('button', {
            type: 'button',
            class: 'ink-stamp',
            'data-pstamp': ps[1],
            'aria-selected': String(isOn),
            'aria-pressed': String(isOn),
            text: ps[1],
            onclick: function () {
              c._v64Touched = 'yes';
              if (ps[2]) {
                c.decaf = c.decaf === 'yes' ? '' : 'yes';
                c.decaf_process = c.decaf === 'yes' ? 'ea-sugarcane' : '';
              } else {
                c.process = ps[0];
                c.processUnsure = '';
                c.process_unknown = '';
              }
              resynthesizeForBeanChange();
              S.haptic('tick');
              S.saveDraftSafe();
              S.sayStudio(ps[1] + ' process selected! Recipe updated for this bean.', { speak: true, clipId: 'beans_process_set' });
              repaintAll();
            }
          });
        })
      );

      var botNotesList = [
        ['White Peach', '#E05A47'], ['Jasmine', '#2D9B6E'], ['Bergamot', '#D48C1C'],
        ['Wild Berry', '#B8335E'], ['Raw Honey', '#C77D24'], ['Milk Choc', '#6B3E26'], ['Cardamom', '#4C7A34']
      ];
      var curNotesArr = parseBagNotesList(c.bag_notes);
      var noteWidgetHost = S.h('div', { hidden: !ceUi._showAllNoteWidgets, style: 'margin-top:6px' });
      if (ceUi._showAllNoteWidgets) {
        noteWidgetHost.appendChild(buildBagFlavorNotesWidget(c, { onSync: function () { resynthesizeForBeanChange(); syncLiveSummariesOnly(); } }));
      }
      var stickersRow = S.h('div', { class: 'bt-m2-stickers-wrap', id: 'bag-note-chips' },
        botNotesList.map(function (bn) {
          var on = curNotesArr.some(function (x) { return x.toLowerCase() === bn[0].toLowerCase(); });
          return S.h('button', {
            type: 'button',
            class: 'flavor-sticker',
            'aria-pressed': String(on),
            onclick: function () {
              var arr = parseBagNotesList(c.bag_notes);
              var idx = arr.findIndex(function (x) { return x.toLowerCase() === bn[0].toLowerCase(); });
              if (idx >= 0) arr.splice(idx, 1);
              else arr.push(bn[0]);
              c.bag_notes = arr.join(', ');
              c.notes = c.bag_notes;
              c._v64Touched = 'yes';
              this.setAttribute('aria-pressed', String(idx < 0));
              resynthesizeForBeanChange();
              S.haptic('tick');
              syncLiveSummariesOnly();
            }
          }, S.h('span', { style: 'display:inline-block;width:8px;height:8px;border-radius:50%;background:' + bn[1], 'aria-hidden': 'true' }), S.h('span', { text: bn[0] }));
        }),
        S.h('button', {
          type: 'button',
          class: 'ink-stamp',
          style: 'padding:4px 9px;font-size:11.5px;border-radius:999px',
          text: ceUi._showAllNoteWidgets ? 'Hide Search' : '+ Search Notes',
          onclick: function () {
            ceUi._showAllNoteWidgets = !ceUi._showAllNoteWidgets;
            repaintAll();
          }
        })
      );

      root.appendChild(S.h('section', { class: 'kraft-tag', id: 'bt-step1-notes-card', style: 'padding:12px;display:flex;flex-direction:column;gap:8px' },
        S.h('div', { class: 'font-roaster', style: 'font-size:16px;font-weight:700;color:#2B1B10', text: 'Process & Tasting Notes' }),
        procRow,
        S.h('div', { style: 'font-size:12px;font-weight:700;color:var(--ink-sec);margin-top:2px', text: 'Bag tasting notes (optional)' }),
        stickersRow,
        noteWidgetHost
      ));

      /* ==================== ZONE 5: ORIGIN, VARIETAL, ALTITUDE & BAG SIZE/PRICE (ALWAYS ACCESSIBLE!) ==================== */
      var originPills6 = ['Ethiopia', 'Colombia', 'Kenya', 'Panama', 'Guatemala', 'Brazil'];
      var curOrigStr = String(c.origin || '');
      var all52Origins = getAllOriginNames52();
      var originPicker = (tac && typeof tac.renderDrawerPicker === 'function')
        ? tac.renderDrawerPicker({
            id: 'bt-step1-origin-picker',
            title: 'All 52 Coffee Origins',
            ariaLabel: 'Select Coffee Origin Country',
            placeholder: curOrigStr || 'Choose Origin (52 countries)...',
            searchable: true,
            value: curOrigStr,
            options: all52Origins.map(function (o) { return { value: o, label: o }; }),
            onChange: function (val) {
              c._v64Touched = 'yes';
              c.origin = val;
              c.originUnsure = '';
              resynthesizeForBeanChange();
              S.haptic('tick');
              syncLiveSummariesOnly();
              repaintAll();
            }
          })
        : null;

      var varietals4 = ['Heirloom', 'Gesha', 'Pink Bourbon', 'SL28'];
      var curMasl = Math.max(800, Math.min(2400, Math.round(+(c.elevation_m || 1650))));
      var ridgeRatio = (curMasl - 800) / 1600;
      var ridgeX = Math.round(Math.max(0.06, Math.min(0.94, ridgeRatio)) * 310);
      var ridgeY = Math.round(60 - Math.max(0.06, Math.min(0.94, ridgeRatio)) * 44);
      var ridgeReadout = S.h('span', { id: 'ridge-readout', style: 'color:var(--jade)', text: curMasl.toLocaleString() + ' MASL \u00B7 ' + (curMasl >= 1750 ? 'High Density' : curMasl <= 1200 ? 'Low Density' : 'Medium Density') });
      var ridgeLine = S.svgEl('line', { id: 'ridge-line', x1: String(ridgeX), y1: '8', x2: String(ridgeX), y2: '72', stroke: '#C84B31', 'stroke-width': '2', 'stroke-dasharray': '3 2' });
      var ridgePin = S.svgEl('circle', { id: 'ridge-pin', cx: String(ridgeX), cy: String(ridgeY), r: '7', fill: '#F2D28B', stroke: '#3A1D0D', 'stroke-width': '2' });
      var ridgeSvg = S.svgEl('svg', { id: 'ridge-svg', class: 'bt-m2-scrub-svg', viewBox: '0 0 310 72', width: '100%' }, [
        S.svgEl('rect', { width: '310', height: '72', rx: '10', fill: '#DFEAE2' }),
        S.svgEl('polygon', { points: '0,72 0,48 58,44 112,50 178,24 246,12 310,36 310,72', fill: '#5D7D69', stroke: '#2D4235', 'stroke-width': '1.8' }),
        S.svgEl('polygon', { points: '222,23 246,12 267,22 254,26 236,24', fill: '#FAF6EE' }),
        ridgeLine,
        ridgePin,
        S.svgEl('text', { x: '10', y: '66', fill: '#FAF6EE', 'font-size': '11', 'font-weight': '700', text: '800m Lowland' }),
        S.svgEl('text', { x: '300', y: '66', 'text-anchor': 'end', fill: '#FAF6EE', 'font-size': '11', 'font-weight': '700', text: '2,400m High Peak' })
      ]);
      function updateMaslFromRatio(nx) {
        var r = Math.max(0.06, Math.min(0.94, nx));
        var x = Math.round(r * 310);
        var masl = Math.round((800 + r * 1600) / 50) * 50;
        var y = Math.round(60 - r * 44);
        c.elevation_m = masl;
        c.elevText = masl + ' masl';
        c.density = masl >= 1950 ? 'very-high' : masl >= 1600 ? 'high' : masl >= 1200 ? 'mid' : 'low';
        c.elevUnsure = '';
        c._v64Touched = 'yes';
        ridgeLine.setAttribute('x1', String(x));
        ridgeLine.setAttribute('x2', String(x));
        ridgePin.setAttribute('cx', String(x));
        ridgePin.setAttribute('cy', String(y));
        ridgeReadout.textContent = masl.toLocaleString() + ' MASL \u00B7 ' + (masl >= 1750 ? 'High Density' : masl <= 1200 ? 'Low Density' : 'Medium Density');
      }
      S.bindPointerScrub(ridgeSvg, function (nx) { updateMaslFromRatio(nx); }, function (nx) {
        updateMaslFromRatio(nx);
        resynthesizeForBeanChange();
        S.haptic('tick');
        syncLiveSummariesOnly();
      });

      var curBagG = Math.max(50, Math.round(+(c.bag_weight_g || 284)));
      var curBagPrice = Math.max(1, +(c.price || 23));
      var doseForCost = Math.max(5, +((a && a.brew && a.brew.dose) || 15));
      var sealCostEl = S.h('div', {
        id: 'seal-cost',
        style: 'background:var(--jade-wash);border:1.5px solid var(--jade);border-radius:999px;padding:4px 9px;font-size:12px;font-weight:700;color:var(--jade)'
      });
      function syncCostSeal() {
        var brews = Math.max(1, Math.floor(curBagG / doseForCost));
        var per = (curBagPrice / brews).toFixed(2);
        sealCostEl.textContent = currencySymbol(c.currency) + per + '/cup \u00B7 ' + brews + ' brews';
      }
      syncCostSeal();

      var bagWeightInp = S.h('input', {
        type: 'number',
        id: 'bt-step1-bag-weight-inp',
        name: 'bag_weight_g',
        class: 'dotted-ink-input tnum',
        min: '20',
        max: '5000',
        step: '1',
        placeholder: '250',
        'aria-label': 'Bag weight in grams',
        value: c.bag_weight_g || '',
        style: 'width:84px;font-size:14px;min-height:38px',
        oninput: function (e) {
          c._v64Touched = 'yes';
          var rawW = String(e.target.value || '').replace(/[^\d]/g, '');
          c.bag_weight_g = rawW ? parseInt(rawW, 10) : '';
          c.bagWeightG = c.bag_weight_g;
          curBagG = Math.max(50, Math.round(+(c.bag_weight_g || 284)));
          syncCostSeal();
          syncLiveSummariesOnly();
        }
      });
      var bagPriceInp = S.h('input', {
        type: 'number',
        id: 'bt-step1-bag-price-inp',
        name: 'price_usd',
        class: 'dotted-ink-input tnum',
        min: '1',
        max: '500',
        step: '0.5',
        placeholder: '21',
        'aria-label': 'Bag price in dollars',
        value: c.price || '',
        style: 'width:76px;font-size:14px;min-height:38px',
        oninput: function (e) {
          c._v64Touched = 'yes';
          var rawP = String(e.target.value || '').replace(/[^\d.]/g, '');
          c.price = rawP;
          curBagPrice = Math.max(1, +(rawP || 23));
          syncCostSeal();
          syncLiveSummariesOnly();
        }
      });

      root.appendChild(S.h('section', { class: 'kraft-tag', id: 'bt-step1-origin-card', style: 'padding:12px;display:flex;flex-direction:column;gap:8px' },
        S.h('div', { class: 'font-roaster', style: 'font-size:16px;font-weight:700;color:#2B1B10', text: 'Origin, Elevation & Bag Cost' }),
        S.h('div', { class: 'bt-m2-stamp-grid-3' },
          originPills6.map(function (o) {
            var on = curOrigStr.toLowerCase().indexOf(o.toLowerCase()) >= 0;
            return S.h('button', {
              type: 'button',
              class: 'ink-stamp',
              'data-ostamp': o,
              'aria-selected': String(on),
              text: o,
              onclick: function () {
                c._v64Touched = 'yes';
                c.origin = o;
                c.originUnsure = '';
                resynthesizeForBeanChange();
                S.haptic('tick');
                S.sayStudio(o + ' origin set! Recipe adjusted for origin density.', { speak: true, clipId: 'beans_origin_set' });
                repaintAll();
              }
            });
          })
        ),
        originPicker ? S.h('div', null, originPicker) : null,
        S.h('div', { style: 'font-size:12px;font-weight:700;color:var(--ink-sec)', text: 'Varietal' }),
        S.h('div', { class: 'bt-m2-stickers-wrap' },
          varietals4.map(function (v) {
            var on = String(c.varietal || '').toLowerCase().indexOf(v.toLowerCase()) >= 0;
            return S.h('button', {
              type: 'button',
              class: 'flavor-sticker',
              'data-vstamp': v,
              'aria-pressed': String(on),
              text: v,
              onclick: function () {
                c._v64Touched = 'yes';
                c.varietal = v;
                c.varietalUnsure = '';
                resynthesizeForBeanChange();
                S.haptic('tick');
                S.sayStudio(v + ' varietal selected!', { speak: true, clipId: 'beans_varietal_set' });
                repaintAll();
              }
            });
          })
        ),
        S.h('div', { class: 'tnum', style: 'display:flex;justify-content:space-between;font-size:12px;font-weight:700' },
          S.h('span', { text: 'Farm elevation (drag)' }),
          ridgeReadout
        ),
        ridgeSvg,
        S.h('div', { class: 'tnum', style: 'display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:2px' },
          S.h('label', { for: 'bt-step1-bag-weight-inp', style: 'font-size:12px;font-weight:700;color:#5A4230', text: 'Weight (g):' }),
          bagWeightInp,
          S.h('label', { for: 'bt-step1-bag-price-inp', style: 'font-size:12px;font-weight:700;color:#5A4230', text: 'Price ($):' }),
          bagPriceInp
        ),
        S.h('div', { class: 'tnum', style: 'display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;margin-top:2px' },
          S.h('div', { style: 'display:inline-flex;gap:4px;flex-wrap:wrap' },
            [
              [250, 21, '250g \u00B7 $21'],
              [284, 23, '10oz \u00B7 $23'],
              [1000, 62, '1kg \u00B7 $62']
            ].map(function (bp) {
              var on = Math.abs(curBagG - bp[0]) <= 5;
              return S.h('button', {
                type: 'button',
                class: 'ink-stamp',
                'aria-selected': String(on),
                style: 'padding:4px 8px;min-height:36px',
                text: bp[2],
                onclick: function () {
                  curBagG = bp[0]; curBagPrice = bp[1];
                  c.bag_weight_g = bp[0]; c.bagWeightG = bp[0]; c.price = String(bp[1]);
                  bagWeightInp.value = String(bp[0]);
                  bagPriceInp.value = String(bp[1]);
                  c._v64Touched = 'yes';
                  syncCostSeal();
                  syncLiveSummariesOnly();
                  repaintAll();
                }
              });
            })
          ),
          sealCostEl
        )
      ));

      /* ==================== ZONE 6: WALNUT BOTTOM SYNC BAR & CLEAR NEXT-STEP CTAs ==================== */
      var syncTitleEl = S.h('strong', { id: 'bottom-sync-title', style: 'display:block;color:#F6DF9E;font-size:13.5px' });
      var syncSpecEl = S.h('span', { id: 'bottom-sync-spec', style: 'color:#DECBB0;font-size:12px' });
      function updateWalnutSyncText() {
        var lotTxt = (c.name && c.nameUnsure !== 'yes') ? c.name : 'Active Coffee';
        var procTxt = (c.process || 'Washed');
        procTxt = procTxt.charAt(0).toUpperCase() + procTxt.slice(1);
        var liveTempTxt = fmtBeanTemp((a && a.brew && a.brew.tempC) || 94);
        var liveGrindTxt = (a && a.brew && a.brew.grind_setting) || 'Auto Grind';
        var liveMethodTxt = String((a && a.brew && a.brew.method) || 'xbloom').toUpperCase();
        var curDaysSync = S.daysSinceIso(c.roast_date);
        var p0Pause = (a && a.brew && Array.isArray(a.brew.pours) && a.brew.pours[0] && +a.brew.pours[0].pauseS > 0) ? Math.round(+a.brew.pours[0].pauseS) : 0;
        var bloomSecTxt = (curDaysSync != null && curDaysSync < 6 && c.is_frozen !== 'yes') ? '45s Bloom' : ((p0Pause > 0 ? p0Pause : 35) + 's Bloom');
        syncTitleEl.textContent = lotTxt + ' \u00B7 ' + procTxt;
        syncSpecEl.textContent = liveMethodTxt + ' \u00B7 ' + liveTempTxt + ' \u00B7 ' + liveGrindTxt + ' \u00B7 ' + bloomSecTxt;
      }
      updateWalnutSyncText();
      liveCardSyncFns.push(updateWalnutSyncText);

      ctaSubEl.textContent = formatActiveCoffeeSublabel(c);
      root.appendChild(S.h('div', { class: 'walnut-deck bt-m2-walnut-sync', id: 'bt-ce-sticky-cta', style: 'flex-wrap:wrap;gap:8px' },
        S.h('div', { class: 'tnum', style: 'font-size:12.5px;min-width:140px;flex:1' },
          syncTitleEl,
          syncSpecEl
        ),
        S.h('div', { style: 'display:inline-flex;gap:6px;flex-wrap:wrap' },
          S.h('button', {
            type: 'button',
            class: 'copper-paddle bt-ce-cta-primary',
            style: 'min-height:42px;padding:8px 13px;border-radius:11px;font-size:13px',
            text: 'Choose Brewer & Gear \u2192',
            onclick: advanceToBrewer
          }),
          S.h('button', {
            type: 'button',
            class: 'brass-pill',
            style: 'min-height:42px;padding:8px 12px;border-radius:11px;font-size:13px',
            onclick: function () {
              flushPendingStep1Drafts(c);
              c.answered = 'yes';
              c._v64Touched = 'yes';
              resynthesizeForBeanChange();
              if (String(c.name || '').trim() || String(c.roaster || '').trim()) {
                S.upsertStep1CoffeeToVault(c, a.brew);
              }
              S.haptic('snap');
              S.saveDraftSafe();
              if (inSheet) S.closeSheetSafe();
              S.navGo('recipe');
              S.rerenderSafe();
            }
          }, S.h('span', { text: 'See Brew Recipe \u2192' }))
        )
      ));

      /* Honor deep-link to Roast Date from Recipe header ("+ Add Roast Date") */
      if (a && a._focusRoastDateOnBeans) {
        delete a._focusRoastDateOnBeans;
        ceUi.highlightRoastDateAfterAi = true;
        setTimeout(function () {
          try {
            var rdNode = document.getElementById('bt-step1-roast-date-card');
            if (rdNode && typeof rdNode.scrollIntoView === 'function') rdNode.scrollIntoView({ behavior: 'smooth', block: 'center' });
          } catch (_) {}
        }, 60);
      }
    }

    _activeStep1Hook = function () {
      if (root.isConnected) {
        c = S.getApp().coffee || c;
        beginBlendEdit(c);
        initialCoffeeSig = c._loadedCoffeeSig || S.normCoffeeIdentity(c.roaster, c.name);
        repaintAll();
        return true;
      }
      return false;
    };

    repaintAll();
    if (a._openBlendBagBPicker) {
      delete a._openBlendBagBPicker;
      setTimeout(function () { try { openPickBagB(); } catch (_) {} }, 0);
    }
    return root;
  }

  /* -------------------- 8. Clean Step 1 Core Essentials + More Bean Details -------------------- */
  function mountQuickCardsView(root, c, unifiedRecs, repaintAll, syncLiveSummariesOnly, liveCardSyncFns) {
    var agMode = getAgtronToolMode();
    liveCardSyncFns = Array.isArray(liveCardSyncFns) ? liveCardSyncFns : [];

    /* ==================== ESSENTIAL 1: COFFEE & ROASTER ==================== */
    var roasterSugHost = S.h('div', { class: 'bt-ce-sug-row' });
    var nameSugHost = S.h('div', { class: 'bt-ce-sug-row' });
    var dymHost = S.h('div');

    function updateIdentitySuggestions() {
      roasterSugHost.textContent = '';
      nameSugHost.textContent = '';
      dymHost.textContent = '';

      var rTyped = String(c.roaster || '').trim().toLowerCase();
      if (rTyped.length >= 1) {
        var rPool = [];
        unifiedRecs.forEach(function (u) { if (u.roaster && rPool.indexOf(u.roaster) < 0) rPool.push(u.roaster); });
        if (typeof ROASTER_DIRECTORY !== 'undefined' && Array.isArray(ROASTER_DIRECTORY)) {
          ROASTER_DIRECTORY.forEach(function (rd) { if (rd && rd.name && rPool.indexOf(rd.name) < 0) rPool.push(rd.name); });
        }
        rPool.filter(function (rn) {
          return rn.toLowerCase() !== rTyped && rn.toLowerCase().indexOf(rTyped) >= 0;
        }).slice(0, 6).forEach(function (rn) {
          roasterSugHost.appendChild(S.h('button', {
            type: 'button',
            class: 'bt-ce-chip is-compact',
            text: rn,
            onclick: function () {
              c._v64Touched = 'yes';
              c.roaster = rn;
              c.roasterUnsure = '';
              if (c.nameUnsure === 'yes') {
                c.nameUnsure = '';
                if (c.name === 'Unlabeled Coffee') { c.name = ''; nameInp.value = ''; }
              }
              roasterInp.value = rn;
              S.haptic('tick');
              updateIdentitySuggestions();
              syncLiveSummariesOnly();
            }
          }));
        });
      }

      var nTyped = String(c.name || '').trim().toLowerCase();
      if (nTyped.length >= 2 && nTyped !== 'unlabeled coffee') {
        unifiedRecs.filter(function (u) {
          return u.name && u.name.toLowerCase() !== nTyped && u.name.toLowerCase().indexOf(nTyped) >= 0;
        }).slice(0, 5).forEach(function (u) {
          nameSugHost.appendChild(S.h('button', {
            type: 'button',
            class: 'bt-ce-chip is-compact',
            text: u.name + (u.roaster ? ' · ' + u.roaster : ''),
            onclick: function () { applySavedCoffeeSelection(u, { stayOnCoffee: true }); }
          }));
        });
      }

      if (c.nameUnsure !== 'yes') {
        var dym = checkIdentityDidYouMean(c, unifiedRecs);
        if (dym && (dym.roaster || dym.coffee)) {
          var fixText = dym.fixCoffee && dym.coffee ? ('Did you mean "' + dym.coffee + '"' + (dym.roaster ? ' by ' + dym.roaster : '') + '?')
            : ('Did you mean "' + dym.roaster + '"?');
          dymHost.appendChild(S.h('button', {
            type: 'button',
            class: 'bt-ce-chip is-compact is-active',
            text: fixText,
            onclick: function () {
              c._v64Touched = 'yes';
              c.nameUnsure = '';
              if (dym.fixCoffee && dym.coffee) { c.name = dym.coffee; nameInp.value = dym.coffee; }
              if (dym.fixRoaster && dym.roaster) { c.roaster = dym.roaster; c.roasterUnsure = ''; roasterInp.value = dym.roaster; }
              S.haptic('tick');
              updateIdentitySuggestions();
              syncLiveSummariesOnly();
            }
          }));
        }
      }
    }

    var roasterInp = S.h('input', {
      type: 'text',
      value: c.roaster || '',
      placeholder: 'Roaster (e.g. Onyx, Sey, La Cabra)',
      'aria-label': 'Roaster name',
      oninput: function (e) {
        c._v64Touched = 'yes';
        c.roaster = e.target.value;
        if (String(c.roaster || '').trim()) {
          c.roasterUnsure = '';
          if (c.nameUnsure === 'yes') {
            c.nameUnsure = '';
            if (c.name === 'Unlabeled Coffee') { c.name = ''; nameInp.value = ''; }
          }
        }
        updateIdentitySuggestions();
        syncLiveSummariesOnly();
      }
    });

    var nameInp = S.h('input', {
      type: 'text',
      value: c.nameUnsure === 'yes' ? '' : (c.name || ''),
      placeholder: 'Coffee name (e.g. Worka Chelbesa)',
      'aria-label': 'Coffee name',
      oninput: function (e) {
        c._v64Touched = 'yes';
        c.name = e.target.value;
        if (String(c.name || '').trim()) {
          c.nameUnsure = '';
        }
        updateIdentitySuggestions();
        syncLiveSummariesOnly();
      }
    });
    updateIdentitySuggestions();

    var icon3d = function (name, sz) {
      return (typeof window !== 'undefined' && window.BTIcons && typeof window.BTIcons.el === 'function')
        ? window.BTIcons.el(name, { size: sz || 18 })
        : S.iconEl(name, { size: sz || 18 });
    };
    var helpBtn = function (fk, lbl) {
      var shHelp = (S && typeof S.getShell === 'function' && S.getShell()) || (typeof window !== 'undefined' && (window.BTShell || window.BTTactile)) || null;
      return (shHelp && typeof shHelp.buildFieldHelpButton === 'function')
        ? shHelp.buildFieldHelpButton(fk, { label: lbl || 'Where on bag?' })
        : null;
    };
    var unknownPill = function (fk, isOn, lbl) {
      return S.h('button', {
        type: 'button',
        class: 'bt-ce-chip is-compact bt-unknown-pill' + (isOn ? ' is-active' : ''),
        'aria-pressed': String(!!isOn),
        text: lbl || 'Not on bag / Unknown',
        onclick: function () {
          setFieldDontKnow(c, fk, !isOn);
          S.haptic('tick');
          S.saveDraftSafe();
          S.notifyChromeSafe();
          repaintAll();
        }
      });
    };

    var identityCard = S.h('section', { class: 'bt-ce-card bt-ce-zone-card bt-card-sculpted', id: 'bt-field-name', 'aria-label': 'Coffee and Roaster' },
      S.h('div', { class: 'bt-ce-zone-hd' },
        S.h('div', { style: 'display:flex;align-items:center;gap:6px;flex-wrap:wrap' },
          icon3d('roaster-drum', 20),
          S.h('h2', { class: 'bt-ce-zone-title', text: 'Coffee & Roaster' }),
          helpBtn('name', 'Where on bag?')
        ),
        unknownPill('name', c.nameUnsure === 'yes', 'Unlabeled / Unknown')
      ),
      S.h('div', { class: 'bt-ce-id-grid' },
        S.h('div', { class: 'bt-ce-input-col' },
          S.h('div', { class: 'bt-ce-spotlight' }, icon3d('roaster-drum', 16), roasterInp),
          roasterSugHost
        ),
        S.h('div', { class: 'bt-ce-input-col' },
          S.h('div', { class: 'bt-ce-spotlight' }, S.iconEl('fresh-bag', { size: 16 }), nameInp),
          nameSugHost
        )
      ),
      dymHost
    );
    root.appendChild(identityCard);

    /* ==================== ESSENTIAL 2: ROAST LEVEL ==================== */
    var omniStNow = getOmniBleStateSafe();
    var omniConnectedNow = !!(omniStNow.omniConnected || (omniStNow.slots && omniStNow.slots.omni && omniStNow.slots.omni.connected) || omniStNow.simulatorActive);
    var omniAgVal = c.ground_agtron || c.bean_agtron || c.agtron || '';
    var omniScannedNow = !!(omniAgVal && c.agtron_scale === 'omni');
    var PRIMARY_ROAST_STOPS_6 = S.ROAST_STOPS; /* Very Light, Light, Med-Light, Medium, Med-Dark, Dark */
    var activeRoastStop = S.ROAST_STOPS.find(function (r) { return r.key === c.roast; });
    var roastRadioBtns = [];
    var roastCueEl = S.h('div', { class: 'bt-ce-zone-cue', text: activeRoastStop ? activeRoastStop.cue : '' });
    if (!activeRoastStop) roastCueEl.hidden = true;

    function syncRoastRadioUi() {
      var curStop = S.ROAST_STOPS.find(function (r) { return r.key === c.roast; });
      roastRadioBtns.forEach(function (rb) {
        var on = !c.roastUnsure && c.roast === rb.getAttribute('data-roast-key');
        rb.setAttribute('aria-checked', String(on));
        rb.setAttribute('aria-pressed', String(on));
      });
      if (curStop) {
        roastCueEl.hidden = false;
        roastCueEl.textContent = curStop.cue;
      } else {
        roastCueEl.hidden = true;
      }
    }
    liveCardSyncFns.push(syncRoastRadioUi);

    var roastSpriteFor = function (k) {
      if (k === 'ultra-light' || k === 'light') return 'roast-light';
      if (k === 'medium-light' || k === 'medium') return 'roast-medium';
      return 'roast-dark';
    };
    var roastCard = S.h('section', { class: 'bt-ce-card bt-ce-zone-card bt-card-sculpted', id: 'bt-field-roast', 'aria-label': 'Roast Level' },
      S.h('div', { class: 'bt-ce-zone-hd' },
        S.h('div', { style: 'display:flex;align-items:center;gap:6px;flex-wrap:wrap' },
          S.h('h2', { class: 'bt-ce-zone-title', text: 'Roast Level' }),
          helpBtn('roast', 'Roast Guide'),
          unknownPill('roast', c.roastUnsure === 'yes' || c.roast === 'unknown', 'Unknown')
        ),
        agMode !== 'off' ? buildStep1OmniControls(repaintAll, c) : null
      ),
      S.h('div', { class: 'bt-ce-roast-grid', role: 'radiogroup', 'aria-label': 'Roast Level' },
        PRIMARY_ROAST_STOPS_6.map(function (st) {
          var isOn = !c.roastUnsure && c.roast === st.key;
          var btn = S.h('button', {
            type: 'button',
            class: 'bt-ce-roast-swatch',
            role: 'radio',
            'data-roast-key': st.key,
            'aria-checked': String(isOn),
            'aria-pressed': String(isOn),
            onclick: function () {
              c._v64Touched = 'yes';
              c.roast = st.key;
              c.roastUnsure = '';
              c.roast_unknown = '';
              S.haptic('tick');
              S.saveDraftSafe();
              S.notifyChromeSafe();
              repaintAll();
            }
          },
            icon3d(roastSpriteFor(st.key), 18),
            S.h('span', { class: 'bt-ce-roast-disc', style: 'background:' + st.hex }),
            S.h('span', { text: st.label })
          );
          roastRadioBtns.push(btn);
          return btn;
        })
      ),
      roastCueEl,
      (omniConnectedNow || omniScannedNow) ? S.h('div', { class: 'bt-ce-omni-readout' },
        S.iconEl('omni-nir', { size: 14 }),
        S.h('span', {
          text: omniAgVal
            ? ('DiFluid Omni Agtron ' + omniAgVal + (c.bean_agtron && c.ground_agtron ? (' (Whole ' + c.bean_agtron + ' · Ground ' + c.ground_agtron + ')') : ''))
            : 'DiFluid Omni paired — tap Scan Omni to auto-fill roast Agtron.'
        })
      ) : null
    );
    root.appendChild(roastCard);

    /* ==================== ESSENTIAL 3: PROCESS & BAG TASTING NOTES ==================== */
    var curProc = c.process || '';
    var isProcUnsure = c.processUnsure === 'yes' || c.process_unknown === 'yes' || curProc === 'unknown';
    var isHoneyGroup = !isProcUnsure && (curProc === 'honey' || curProc.indexOf('-honey') > 0);
    var isWildGroup = !isProcUnsure && (['anaerobic', 'carbonic', 'thermal-shock', 'yeast-koji', 'co-ferment'].indexOf(curProc) >= 0);

    var procExtraBadge = [];
    if (!isProcUnsure && curProc === 'wet-hulled') procExtraBadge.push('Wet-Hulled');
    if (c.decaf === 'yes') procExtraBadge.push('Decaf');
    else if (c.decaf === 'half-caf') procExtraBadge.push('Half-Caf');

    var processFlavorsCard = S.h('section', { class: 'bt-ce-card bt-ce-zone-card bt-card-sculpted', id: 'bt-field-process', 'aria-label': 'Process and Bag Tasting Notes' },
      S.h('div', { class: 'bt-ce-zone-hd' },
        S.h('div', { style: 'display:flex;align-items:center;gap:6px;flex-wrap:wrap' },
          S.h('h2', { class: 'bt-ce-zone-title', text: 'Process' }),
          helpBtn('process', 'Process Guide'),
          unknownPill('process', isProcUnsure, 'Not on bag / Unknown')
        ),
        procExtraBadge.length ? S.h('span', { class: 'bt-ce-badge is-good', text: procExtraBadge.join(' · ') }) : null
      ),
      S.h('p', { class: 'bt-ce-field-hint', id: 'bt-hint-process', text: 'Washed (clean), Natural (fruity), Honey (sweet), Wet-Hulled, Anaerobic' }),
      S.h('div', { class: 'bt-ce-proc-grid', role: 'group', 'aria-label': 'Processing Method' },
        [
          { k: 'washed',     ico: 'proc-washed',    lbl: 'Washed',                   on: !isProcUnsure && curProc === 'washed' },
          { k: 'natural',    ico: 'proc-natural',   lbl: 'Natural',                  on: !isProcUnsure && curProc === 'natural' },
          { k: 'honey',      ico: 'proc-honey',     lbl: 'Honey',                    on: isHoneyGroup },
          { k: 'wet-hulled', ico: 'proc-washed',    lbl: 'Wet-Hulled',               on: !isProcUnsure && curProc === 'wet-hulled' },
          { k: 'anaerobic',  ico: 'proc-anaerobic', lbl: 'Anaerobic / Experimental', on: isWildGroup }
        ].map(function (p) {
          return S.h('button', {
            type: 'button',
            class: 'bt-ce-chip bt-ce-proc-chip',
            'aria-pressed': String(p.on),
            onclick: function () {
              c._v64Touched = 'yes';
              c.process = p.k;
              c.processUnsure = '';
              c.process_unknown = '';
              if (p.k === 'honey' && !c.process_sub) c.process_sub = 'red-honey';
              S.haptic('tick');
              S.saveDraftSafe();
              S.notifyChromeSafe();
              repaintAll();
            }
          }, icon3d(p.ico, 18), S.h('span', { text: p.lbl }));
        })
      ),
      isHoneyGroup ? S.h('div', { class: 'bt-ce-sub-chips' },
        [
          ['white-honey', 'White Honey'],
          ['yellow-honey', 'Yellow Honey'],
          ['red-honey', 'Red Honey'],
          ['black-honey', 'Black Honey']
        ].map(function (ht) {
          return S.h('button', {
            type: 'button',
            class: 'bt-ce-chip is-compact',
            'aria-pressed': String(curProc === ht[0] || c.process_sub === ht[0]),
            text: ht[1],
            onclick: function () {
              c._v64Touched = 'yes';
              c.process = ht[0];
              c.process_sub = ht[0];
              c.processUnsure = '';
              c.process_unknown = '';
              S.haptic('tick');
              S.saveDraftSafe();
              repaintAll();
            }
          });
        })
      ) : null,
      isWildGroup ? S.h('div', { class: 'bt-ce-sub-chips' },
        [
          ['anaerobic', 'Anaerobic'],
          ['carbonic', 'Carbonic Maceration'],
          ['thermal-shock', 'Thermal Shock'],
          ['yeast-koji', 'Yeast / Koji'],
          ['co-ferment', 'Fruit Co-Ferment']
        ].map(function (wt) {
          return S.h('button', {
            type: 'button',
            class: 'bt-ce-chip is-compact',
            'aria-pressed': String(curProc === wt[0]),
            text: wt[1],
            onclick: function () {
              c._v64Touched = 'yes';
              c.process = wt[0];
              c.processUnsure = '';
              c.process_unknown = '';
              S.haptic('tick');
              S.saveDraftSafe();
              repaintAll();
            }
          });
        })
      ) : null,
      S.h('div', { class: 'bt-ce-zone-divider' }),
      S.h('div', { class: 'bt-ce-zone-hd', id: 'bt-field-notes' },
        S.h('div', { style: 'display:flex;align-items:center;gap:6px;flex-wrap:wrap' },
          S.h('h2', { class: 'bt-ce-zone-title', text: 'Bag Tasting Notes' }),
          helpBtn('bag_notes', 'Flavor Map?')
        ),
        unknownPill('notes', c.notesUnsure === 'yes', 'Not on bag')
      ),
      buildBagFlavorNotesWidget(c, {
        onSync: function () { syncLiveSummariesOnly(); }
      })
    );
    root.appendChild(processFlavorsCard);

    /* ==================== ESSENTIAL 4: ROAST DATE QUICK CHIPS ==================== */
    var freshInfo = computeSmrkeFreshnessStatus(c);
    var hasDateOrFreeze = (!c.dateUnsure && !!parseIsoParts(c.roast_date)) || c.is_frozen === 'yes';

    var roastDateCard = S.h('section', { class: 'bt-ce-card bt-ce-zone-card bt-card-sculpted', id: 'bt-field-date', 'aria-label': 'Roast Date' },
      S.h('div', { class: 'bt-ce-zone-hd' },
        S.h('div', { style: 'display:flex;align-items:center;gap:6px;flex-wrap:wrap' },
          S.h('h2', { class: 'bt-ce-zone-title', text: 'Roast Date' }),
          helpBtn('date', 'Freshness?')
        ),
        hasDateOrFreeze ? S.h('span', { class: 'bt-ce-badge ' + freshInfo.tone, text: freshInfo.label }) : null
      ),
      S.h('p', {
        class: 'bt-ce-field-hint',
        id: 'bt-hint-roast-date',
        text: (isFinite(+c.recommended_rest_days) && +c.recommended_rest_days > 0)
          ? ('Peak degassing sweet spot before brewing \u00B7 Recommended rest: ' + Math.round(+c.recommended_rest_days) + 'd')
          : 'Peak degassing sweet spot before brewing (skip safely if unstamped)'
      }),
      buildRoastCalendarControl({
        coffee: c,
        uiState: ceUi,
        showHeaderBadge: false,
        showQuickChips: true,
        onSync: function () { syncLiveSummariesOnly(); }
      })
    );
    root.appendChild(roastDateCard);

    /* ==================== ZONE 3: COLLAPSIBLE "MORE BEAN DETAILS" ==================== */
    var hasMorePopulated = !!(
      String(c.origin || '').trim() ||
      String(c.region || '').trim() ||
      String(c.producer || '').trim() ||
      String(c.farm_or_station || '').trim() ||
      String(c.farm || '').trim() ||
      String(c.roaster_location || '').trim() ||
      String(c.varietal || '').trim() ||
      (isFinite(+c.elevation_m) && +c.elevation_m > 0) ||
      (isFinite(+c.recommended_rest_days) && +c.recommended_rest_days > 0) ||
      (['low', 'mid', 'high', 'very-high'].indexOf(c.density) >= 0) ||
      String(c.harvest_year || '').trim() ||
      (isFinite(+c.bag_weight_g) && +c.bag_weight_g > 0) ||
      (isFinite(+c.remaining_g) && +c.remaining_g > 0) ||
      (isFinite(+c.price) && +c.price > 0) ||
      String(c.personal_note || '').trim() ||
      c.decaf === 'yes' || c.decaf === 'half-caf' ||
      c.process === 'wet-hulled' ||
      (!omniConnectedNow && c.agtron_scale !== 'omni' && ((isFinite(+c.agtron) && +c.agtron > 0) || (isFinite(+c.bean_agtron) && +c.bean_agtron > 0) || (isFinite(+c.ground_agtron) && +c.ground_agtron > 0)))
    );
    var isMoreOpen = ceUi.moreDetailsOverride !== null ? ceUi.moreDetailsOverride : hasMorePopulated;

    var moreSummaryParts = [];
    if (String(c.origin || '').trim()) moreSummaryParts.push(String(c.origin).trim());
    if (String(c.varietal || '').trim()) moreSummaryParts.push(String(c.varietal).trim());
    if (isFinite(+c.elevation_m) && +c.elevation_m > 0) moreSummaryParts.push(Math.round(+c.elevation_m) + 'm');
    if (isFinite(+c.recommended_rest_days) && +c.recommended_rest_days > 0) moreSummaryParts.push('Rest ' + Math.round(+c.recommended_rest_days) + 'd');
    if (String(c.harvest_year || '').trim()) moreSummaryParts.push(String(c.harvest_year).trim());
    if (isFinite(+c.bag_weight_g) && +c.bag_weight_g > 0) moreSummaryParts.push(Math.round(+c.bag_weight_g) + 'g');
    if (isFinite(+c.price) && +c.price > 0) moreSummaryParts.push(currencySymbol(c.currency) + (+c.price).toFixed(0));
    var moreSubTxt = moreSummaryParts.length
      ? moreSummaryParts.slice(0, 4).join(' · ')
      : 'Optional (safe to skip) · Origin, elevation, Agtron, rest days & price';

    var moreWrap = S.h('section', { class: 'bt-ce-disclosure', id: 'bt-step1-more-details', 'aria-label': 'More Bean Details' });
    var moreToggleBtn = S.h('button', {
      type: 'button',
      class: 'bt-ce-disclosure-btn',
      'aria-expanded': String(!!isMoreOpen),
      onclick: function () {
        ceUi.moreDetailsOverride = !isMoreOpen;
        S.haptic('tick');
        repaintAll();
      }
    },
      S.h('span', { class: 'bt-ce-disclosure-copy' },
        S.h('span', { class: 'bt-ce-disclosure-title', text: 'More Bean Details' }),
        S.h('span', { class: 'bt-ce-disclosure-sub', text: moreSubTxt })
      ),
      S.h('span', { class: 'bt-ce-disclosure-chev' }, S.iconEl('chevron-down', { size: 17 }))
    );
    moreWrap.appendChild(moreToggleBtn);

    if (isMoreOpen) {
      var all52 = getAllOriginNames52();
      var all72 = getAllVarietalNames72();
      var originFeedbackHost = S.h('div', { style: 'display:flex;flex-direction:column;gap:5px' });
      var varietalFeedbackHost = S.h('div', { style: 'display:flex;flex-direction:column;gap:5px' });

      function refreshOriginFeedback() {
        originFeedbackHost.textContent = '';
        var q = String(ceUi.originSearch || c.origin || '').trim();
        if (ceUi.originSearch && ceUi.originSearch.trim().length >= 1) {
          var lowQ = ceUi.originSearch.trim().toLowerCase();
          var matches = all52.filter(function (n) { return n.toLowerCase().indexOf(lowQ) >= 0; }).slice(0, 8);
          if (matches.length) {
            originFeedbackHost.appendChild(S.h('div', { class: 'bt-ce-chips' },
              matches.map(function (mn) {
                return S.h('button', {
                  type: 'button',
                  class: 'bt-ce-chip is-compact',
                  'aria-pressed': String(String(c.origin || '').toLowerCase().indexOf(mn.toLowerCase()) >= 0),
                  text: mn,
                  onclick: function () {
                    c._v64Touched = 'yes';
                    c.origin = mn;
                    c.originUnsure = '';
                    c.origin_unknown = '';
                    ceUi.originSearch = '';
                    S.haptic('tick');
                    S.saveDraftSafe();
                    repaintAll();
                  }
                });
              })
            ));
          }
        }
        var corr = suggestOriginCorrection(q, c.name);
        if (corr.suggestions && corr.suggestions.length) {
          originFeedbackHost.appendChild(S.h('div', { class: 'bt-ce-chips' },
            corr.suggestions.map(function (sug) {
              return S.h('button', {
                type: 'button',
                class: 'bt-ce-chip is-compact is-active',
                text: 'Did you mean ' + sug + '?',
                onclick: function () {
                  c._v64Touched = 'yes';
                  c.origin = sug;
                  c.originUnsure = '';
                  c.origin_unknown = '';
                  ceUi.originSearch = '';
                  S.haptic('tick');
                  S.saveDraftSafe();
                  repaintAll();
                }
              });
            })
          ));
        }
      }

      function applyPickedVarietalSuggestion(vn) {
        var curArr = String(c.varietal || '').split(/[,;]/).map(function (s) { return s.trim(); }).filter(Boolean);
        if (curArr.length) {
          var lastPart = curArr[curArr.length - 1];
          var isExactCanon = all72.some(function (canon) { return canon.toLowerCase() === lastPart.toLowerCase(); });
          if (!isExactCanon && vn.toLowerCase().indexOf(lastPart.toLowerCase()) >= 0) {
            curArr.pop();
          }
        }
        if (!curArr.some(function (x) { return x.toLowerCase() === vn.toLowerCase(); })) {
          curArr.push(vn);
        }
        c._v64Touched = 'yes';
        c.varietal = curArr.join(', ');
        c.varietalUnsure = '';
        ceUi.varietalSearch = '';
        S.haptic('tick');
        S.saveDraftSafe();
        S.notifyChromeSafe();
      }

      function refreshVarietalFeedback() {
        varietalFeedbackHost.textContent = '';
        var qv = String(ceUi.varietalSearch || '').trim();
        var qvParts = qv.split(/[,;]/).map(function (s) { return s.trim(); }).filter(Boolean);
        var lastTok = qvParts.length ? qvParts[qvParts.length - 1] : '';
        if (lastTok.length >= 1) {
          var lowV = lastTok.toLowerCase();
          var vMatches = all72.filter(function (vn) { return vn.toLowerCase().indexOf(lowV) >= 0 && vn.toLowerCase() !== lowV; }).slice(0, 8);
          if (vMatches.length) {
            varietalFeedbackHost.appendChild(S.h('div', { class: 'bt-ce-chips' },
              vMatches.map(function (vn) {
                return S.h('button', {
                  type: 'button',
                  class: 'bt-ce-chip is-compact',
                  text: '+ ' + vn,
                  onclick: function () {
                    applyPickedVarietalSuggestion(vn);
                    repaintAll();
                  }
                });
              })
            ));
          }
        }
        var vSug = suggestVarietalCorrection(qv || c.varietal);
        if (vSug.length) {
          varietalFeedbackHost.appendChild(S.h('div', { class: 'bt-ce-chips' },
            vSug.map(function (vs) {
              return S.h('button', {
                type: 'button',
                class: 'bt-ce-chip is-compact is-active',
                text: 'Did you mean ' + vs + '?',
                onclick: function () {
                  applyPickedVarietalSuggestion(vs);
                  repaintAll();
                }
              });
            })
          ));
        }
      }

      function toggleVarietalTag(vName) {
        var curArr = String(c.varietal || '').split(/[,;]/).map(function (s) { return s.trim(); }).filter(Boolean);
        var idx = -1;
        for (var i = 0; i < curArr.length; i++) {
          if (curArr[i].toLowerCase() === vName.toLowerCase()) { idx = i; break; }
        }
        if (idx >= 0) curArr.splice(idx, 1);
        else curArr.push(vName);
        c._v64Touched = 'yes';
        c.varietal = curArr.join(', ');
        c.varietalUnsure = '';
        S.haptic('tick');
        S.saveDraftSafe();
        S.notifyChromeSafe();
      }

      var matchedCountryForSubs = Object.keys(SUBREGIONS_BY_COUNTRY).find(function (cn) {
        return String(c.origin || '').toLowerCase().indexOf(cn.toLowerCase()) >= 0;
      });
      var subRegions = matchedCountryForSubs ? SUBREGIONS_BY_COUNTRY[matchedCountryForSubs] : [];

      var originInp = S.h('input', {
        type: 'text',
        value: ceUi.originSearch || c.origin || '',
        placeholder: 'Country or region (e.g. Huila, Ethiopia)',
        'aria-label': 'Origin country and region',
        oninput: function (e) {
          c._v64Touched = 'yes';
          ceUi.originSearch = e.target.value;
          c.origin = e.target.value;
          if (String(c.origin || '').trim()) {
            c.originUnsure = '';
            c.origin_unknown = '';
          }
          refreshOriginFeedback();
          syncLiveSummariesOnly();
        }
      });

      var producerInp = S.h('input', {
        type: 'text',
        value: c.producer || '',
        placeholder: 'Producer (optional)',
        'aria-label': 'Coffee producer',
        oninput: function (e) {
          c._v64Touched = 'yes';
          c.producer = e.target.value;
          syncLiveSummariesOnly();
        }
      });

      var varietalInp = S.h('input', {
        type: 'text',
        value: ceUi.varietalSearch || c.varietal || '',
        placeholder: 'Varietal (e.g. Gesha, Pink Bourbon, SL28)',
        'aria-label': 'Coffee varietals',
        oninput: function (e) {
          c._v64Touched = 'yes';
          ceUi.varietalSearch = e.target.value;
          c.varietal = e.target.value;
          if (String(c.varietal || '').trim()) c.varietalUnsure = '';
          refreshVarietalFeedback();
          syncLiveSummariesOnly();
        }
      });

      refreshOriginFeedback();
      refreshVarietalFeedback();

      var ELEV_PRESETS_4 = [
        { k: 'low',       m: 1050, minM: 0,    maxM: 1199, lbl: '<1,200m' },
        { k: 'mid',       m: 1450, minM: 1200, maxM: 1599, lbl: '1,200–1,600m' },
        { k: 'high',      m: 1800, minM: 1600, maxM: 1999, lbl: '1,600–1,950m' },
        { k: 'very-high', m: 2050, minM: 2000, maxM: 9999, lbl: '2,000m+' }
      ];

      var elevMetersInp = S.h('input', {
        type: 'text',
        inputmode: 'numeric',
        class: 'bt-ce-num-input',
        placeholder: '1850',
        'aria-label': 'Elevation in meters above sea level',
        value: c.elevation_m || '',
        oninput: function (e) {
          c._v64Touched = 'yes';
          var rawE = String(e.target.value || '').replace(/[^\d]/g, '');
          var mVal = parseInt(rawE, 10);
          if (isFinite(mVal) && mVal > 0) {
            c.elevation_m = mVal;
            c.elevText = mVal + ' masl';
            c.density = mVal >= 1950 ? 'very-high' : mVal >= 1600 ? 'high' : mVal >= 1200 ? 'mid' : 'low';
            c.elevUnsure = '';
            c.elev_unknown = '';
          } else if (!rawE) {
            c.elevation_m = '';
            c.elevText = '';
            if (!c.elevUnsure) c.density = '';
          }
          syncLiveSummariesOnly();
        }
      });

      var harvestYearInp = S.h('input', {
        type: 'text',
        inputmode: 'numeric',
        class: 'bt-ce-num-input',
        placeholder: '2026',
        'aria-label': 'Harvest year',
        value: c.harvest_year || '',
        oninput: function (e) {
          c._v64Touched = 'yes';
          c.harvest_year = e.target.value;
          syncLiveSummariesOnly();
        }
      });

      var bagWeightInp = S.h('input', {
        type: 'text',
        inputmode: 'numeric',
        class: 'bt-ce-num-input',
        placeholder: '250',
        'aria-label': 'Bag weight in grams',
        value: c.bag_weight_g || '',
        oninput: function (e) {
          c._v64Touched = 'yes';
          var rawW = String(e.target.value || '').replace(/[^\d]/g, '');
          c.bag_weight_g = rawW ? parseInt(rawW, 10) : '';
          syncLiveSummariesOnly();
        }
      });

      var bagPriceInp = S.h('input', {
        type: 'text',
        inputmode: 'decimal',
        class: 'bt-ce-num-input',
        placeholder: '22.00',
        'aria-label': 'Bag price',
        value: c.price || '',
        oninput: function (e) {
          c._v64Touched = 'yes';
          var rawP = String(e.target.value || '').replace(/[^\d.]/g, '');
          c.price = rawP;
          syncLiveSummariesOnly();
        }
      });

      var manualAgtronSection = null;
      if (!omniConnectedNow && agMode !== 'off') {
        var curScale = c.agtron_scale || 'gourmet';
        manualAgtronSection = S.h('div', { class: 'bt-ce-detail-grp', id: 'bt-field-agtron' },
          S.h('div', { class: 'bt-ce-detail-lbl', text: 'Agtron # / Roast Color' }),
          S.h('p', { class: 'bt-ce-field-hint', id: 'bt-hint-agtron', text: 'Roast color score (45 dark .. 85 light)' }),
          S.h('div', { class: 'bt-ce-chips' },
            [
              ['gourmet', 'Agtron Gourmet'],
              ['lightells', 'Lightells NIR'],
              ['omni', 'DiFluid Omni'],
              ['tonino', 'Tonino']
            ].map(function (sc) {
              return S.h('button', {
                type: 'button',
                class: 'bt-ce-chip is-compact',
                'aria-pressed': String(curScale === sc[0]),
                text: sc[1],
                onclick: function () { c.agtron_scale = sc[0]; repaintAll(); }
              });
            })
          ),
          S.h('div', { class: 'bt-ce-inline-nums' },
            S.h('label', { class: 'bt-ce-num-lbl' },
              S.h('span', { text: 'Whole' }),
              S.h('input', {
                type: 'text',
                inputmode: 'decimal',
                class: 'bt-ce-num-input',
                placeholder: '72',
                'aria-label': 'Whole bean Agtron score',
                'aria-describedby': 'bt-hint-agtron',
                value: c.bean_agtron || '',
                oninput: function (e) {
                  c._v64Touched = 'yes';
                  c.bean_agtron = e.target.value;
                  var bEq = roastMeterToGourmet(e.target.value, c.agtron_scale);
                  if (bEq != null && bEq > 0) {
                    if (!c.ground_agtron) c.agtron = Math.round(bEq);
                    if (!c.ground_agtron) {
                      var mappedWhole = normRoastKey('', bEq + 7.0);
                      if (mappedWhole) { c.roast = mappedWhole; c.roastUnsure = ''; c.roast_unknown = ''; }
                    }
                  }
                  syncLiveSummariesOnly();
                }
              })
            ),
            S.h('label', { class: 'bt-ce-num-lbl' },
              S.h('span', { text: 'Ground' }),
              S.h('input', {
                type: 'text',
                inputmode: 'decimal',
                class: 'bt-ce-num-input',
                placeholder: '80',
                'aria-label': 'Ground coffee Agtron score',
                'aria-describedby': 'bt-hint-agtron',
                value: c.ground_agtron || '',
                oninput: function (e) {
                  c._v64Touched = 'yes';
                  c.ground_agtron = e.target.value;
                  var gEq = roastMeterToGourmet(e.target.value, c.agtron_scale);
                  if (gEq != null && gEq > 0) c.agtron = Math.round(gEq);
                  var mappedR = normRoastKey('', gEq);
                  if (mappedR) { c.roast = mappedR; c.roastUnsure = ''; c.roast_unknown = ''; }
                  syncLiveSummariesOnly();
                }
              })
            )
          )
        );
      }

      var historyRows = S.getHistoryObjs();
      var palateGuide = null;
      if (historyRows.length >= 3 && typeof computeSmartBagGuide === 'function') {
        try {
          palateGuide = computeSmartBagGuide(historyRows, c);
        } catch (_) { palateGuide = null; }
      }

      var moreBody = S.h('div', { class: 'bt-ce-disclosure-body' },
        /* Origin Region & Producer */
        S.h('div', { class: 'bt-ce-detail-grp', id: 'bt-field-origin' },
          S.h('div', { class: 'bt-ce-zone-hd' },
            S.h('div', { style: 'display:flex;align-items:center;gap:6px;flex-wrap:wrap' },
              icon3d('origin-globe', 17),
              S.h('span', { class: 'bt-ce-detail-lbl', text: 'Origin Region & Producer' }),
              helpBtn('origin', 'Terroir?'),
              unknownPill('origin', c.originUnsure === 'yes', 'Unknown')
            ),
            S.h('div', { style: 'display:inline-flex;gap:5px' },
              S.h('button', {
                type: 'button',
                class: 'bt-ce-chip is-compact',
                'aria-pressed': String(c.blend !== 'blend'),
                text: 'Single Origin',
                onclick: function () { c._v64Touched = 'yes'; c.blend = 'single'; S.saveDraftSafe(); repaintAll(); }
              }),
              S.h('button', {
                type: 'button',
                class: 'bt-ce-chip is-compact',
                'aria-pressed': String(c.blend === 'blend'),
                text: 'Blend',
                onclick: function () { c._v64Touched = 'yes'; c.blend = 'blend'; S.saveDraftSafe(); repaintAll(); }
              })
            )
          ),
          S.h('div', { class: 'bt-ce-id-grid' },
            S.h('div', { class: 'bt-ce-spotlight' }, icon3d('origin-globe', 16), originInp),
            S.h('div', { class: 'bt-ce-spotlight' }, icon3d('roaster-drum', 15), producerInp)
          ),
          originFeedbackHost,
          S.h('div', { class: 'bt-ce-chips-scroll', role: 'group', 'aria-label': 'Popular Origins' },
            POPULAR_ORIGINS_12.slice(0, 8).map(function (cn) {
              var on = !c.originUnsure && String(c.origin || '').toLowerCase().indexOf(cn.toLowerCase()) >= 0;
              return S.h('button', {
                type: 'button',
                class: 'bt-ce-chip is-compact',
                'aria-pressed': String(on),
                text: cn,
                onclick: function () {
                  c._v64Touched = 'yes';
                  ceUi.originSearch = '';
                  c.originUnsure = '';
                  c.origin_unknown = '';
                  c.origin = (c.blend === 'blend' && c.origin && !on) ? (c.origin + ', ' + cn) : cn;
                  S.haptic('tick');
                  S.saveDraftSafe();
                  S.notifyChromeSafe();
                  repaintAll();
                }
              });
            })
          ),
          subRegions.length ? S.h('div', { class: 'bt-ce-chips-scroll', role: 'group', 'aria-label': 'Sub-regions' },
            subRegions.map(function (sr) {
              var hasSub = String(c.origin || '').toLowerCase().indexOf(sr.toLowerCase()) >= 0;
              return S.h('button', {
                type: 'button',
                class: 'bt-ce-chip is-compact',
                'aria-pressed': String(hasSub),
                text: sr,
                onclick: function () {
                  c._v64Touched = 'yes';
                  c.region = sr;
                  c.originUnsure = '';
                  c.origin_unknown = '';
                  c.origin = sr + ', ' + matchedCountryForSubs;
                  S.haptic('tick');
                  S.saveDraftSafe();
                  repaintAll();
                }
              });
            })
          ) : null
        ),

        /* Varietal */
        S.h('div', { class: 'bt-ce-detail-grp', id: 'bt-field-varietal' },
          S.h('div', { class: 'bt-ce-zone-hd' },
            S.h('div', { style: 'display:flex;align-items:center;gap:6px;flex-wrap:wrap' },
              icon3d('varietal-leaf', 17),
              S.h('span', { class: 'bt-ce-detail-lbl', text: 'Varietal' }),
              helpBtn('varietal', 'Cultivar?')
            ),
            unknownPill('varietal', c.varietalUnsure === 'yes', 'Unknown')
          ),
          S.h('div', { class: 'bt-ce-spotlight' }, icon3d('varietal-leaf', 16), varietalInp),
          varietalFeedbackHost,
          S.h('div', { class: 'bt-ce-chips-scroll', role: 'group', 'aria-label': 'Popular Varietals' },
            POPULAR_VARIETALS_12.slice(0, 8).map(function (vn) {
              var onV = String(c.varietal || '').toLowerCase().indexOf(vn.toLowerCase()) >= 0;
              return S.h('button', {
                type: 'button',
                class: 'bt-ce-chip is-compact',
                'aria-pressed': String(onV),
                text: vn,
                onclick: function () {
                  ceUi.varietalSearch = '';
                  toggleVarietalTag(vn);
                  repaintAll();
                }
              });
            })
          )
        ),

        /* Elevation (masl) */
        S.h('div', { class: 'bt-ce-detail-grp', id: 'bt-field-elevation' },
          S.h('div', { class: 'bt-ce-zone-hd' },
            S.h('div', { style: 'display:flex;align-items:center;gap:6px;flex-wrap:wrap' },
              icon3d('elev-high', 17),
              S.h('span', { class: 'bt-ce-detail-lbl', text: 'Elevation (masl)' }),
              helpBtn('elevation', 'Altitude?')
            ),
            unknownPill('elevation', c.elevUnsure === 'yes' || c.density === 'unknown', 'Unknown')
          ),
          S.h('p', { class: 'bt-ce-field-hint', id: 'bt-hint-elevation', text: 'Higher = denser beans & brighter berry/floral acidity' }),
          S.h('div', { class: 'bt-ce-chips', role: 'group', 'aria-label': 'Growing Elevation Presets' },
            ELEV_PRESETS_4.map(function (elOpt) {
              var curM = isFinite(+c.elevation_m) && +c.elevation_m > 0 ? +c.elevation_m : -1;
              var isElOn = !c.elevUnsure && (c.density === elOpt.k || (curM >= elOpt.minM && curM <= elOpt.maxM));
              var elevIco = elOpt.k === 'low' ? 'elev-low' : (elOpt.k === 'mid' ? 'elev-mid' : 'elev-high');
              return S.h('button', {
                type: 'button',
                class: 'bt-ce-chip is-compact',
                'aria-pressed': String(isElOn),
                onclick: function () {
                  c._v64Touched = 'yes';
                  c.density = elOpt.k;
                  c.elevation_m = elOpt.m;
                  c.elevText = elOpt.m + ' masl';
                  c.elevUnsure = '';
                  c.elev_unknown = '';
                  S.haptic('tick');
                  S.saveDraftSafe();
                  S.notifyChromeSafe();
                  repaintAll();
                }
              }, icon3d(elevIco, 15), S.h('span', { text: elOpt.lbl }));
            }),
            S.h('label', { class: 'bt-ce-num-lbl' },
              elevMetersInp,
              S.h('span', { text: 'masl' })
            )
          )
        ),

        /* Recommended Rest (days) */
        S.h('div', { class: 'bt-ce-detail-grp', id: 'bt-field-rest' },
          S.h('div', { class: 'bt-ce-detail-lbl', text: 'Recommended Rest' }),
          S.h('p', { class: 'bt-ce-field-hint', id: 'bt-hint-rest', text: 'Peak degassing sweet spot before brewing' }),
          S.h('div', { class: 'bt-ce-chips', role: 'group', 'aria-label': 'Recommended Rest Days' },
            [3, 7, 14, 21].map(function (rd) {
              var isRdOn = isFinite(+c.recommended_rest_days) && Math.round(+c.recommended_rest_days) === rd;
              return S.h('button', {
                type: 'button',
                class: 'bt-ce-chip is-compact',
                'aria-pressed': String(isRdOn),
                text: rd + 'd',
                onclick: function () {
                  c._v64Touched = 'yes';
                  c.recommended_rest_days = isRdOn ? '' : rd;
                  S.haptic('tick');
                  S.saveDraftSafe();
                  S.notifyChromeSafe();
                  repaintAll();
                }
              });
            }),
            S.h('label', { class: 'bt-ce-num-lbl' },
              S.h('input', {
                type: 'text',
                inputmode: 'numeric',
                id: 'bt-step1-rest-days-input',
                class: 'bt-ce-num-input',
                placeholder: '7',
                'aria-label': 'Recommended rest days after roast',
                'aria-describedby': 'bt-hint-rest',
                value: c.recommended_rest_days || '',
                oninput: function (e) {
                  c._v64Touched = 'yes';
                  var rawRd = String(e.target.value || '').replace(/[^\d]/g, '');
                  var rdVal = parseInt(rawRd, 10);
                  c.recommended_rest_days = (isFinite(rdVal) && rdVal > 0 && rdVal <= 90) ? rdVal : '';
                  syncLiveSummariesOnly();
                }
              }),
              S.h('span', { text: 'days' })
            )
          )
        ),

        /* Harvest Year & Caffeine / Wet-Hulled */
        S.h('div', { class: 'bt-ce-detail-grp' },
          S.h('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap' },
            S.h('div', { class: 'bt-ce-detail-lbl', text: 'Harvest Year, Caffeine & Traditional Wet-Hulled' }),
            helpBtn('decaf', 'Decaf?')
          ),
          S.h('div', { class: 'bt-ce-inline-nums' },
            S.h('label', { class: 'bt-ce-num-lbl' },
              S.h('span', { text: 'Harvest' }),
              harvestYearInp
            ),
            [
              { k: '',         lbl: 'Regular',  on: !c.decaf },
              { k: 'half-caf', lbl: 'Half-Caf', on: c.decaf === 'half-caf' || c.decaf_process === 'half-caf' },
              { k: 'yes',      lbl: 'Decaf',    on: c.decaf === 'yes' && c.decaf_process !== 'half-caf' }
            ].map(function (dc) {
              return S.h('button', {
                type: 'button',
                class: 'bt-ce-chip is-compact',
                'aria-pressed': String(dc.on),
                onclick: function () {
                  c._v64Touched = 'yes';
                  if (!dc.k) { c.decaf = ''; c.decaf_process = ''; }
                  else if (dc.k === 'half-caf') { c.decaf = 'half-caf'; c.decaf_process = 'half-caf'; }
                  else { c.decaf = 'yes'; if (!c.decaf_process || c.decaf_process === 'half-caf') c.decaf_process = 'ea'; }
                  S.haptic('tick');
                  S.saveDraftSafe();
                  repaintAll();
                }
              }, dc.k ? icon3d('decaf-leaf', 18) : null, S.h('span', { text: dc.lbl }));
            }),
            S.h('button', {
              type: 'button',
              class: 'bt-ce-chip is-compact',
              'aria-pressed': String(!isProcUnsure && curProc === 'wet-hulled'),
              text: 'Wet-Hulled',
              onclick: function () {
                c._v64Touched = 'yes';
                c.process = (curProc === 'wet-hulled') ? '' : 'wet-hulled';
                c.processUnsure = '';
                c.process_unknown = '';
                S.haptic('tick');
                S.saveDraftSafe();
                repaintAll();
              }
            })
          ),
          (c.decaf === 'yes' && c.decaf_process !== 'half-caf') ? S.h('div', { class: 'bt-ce-sub-chips' },
            [
              ['ea', 'EA Sugarcane'],
              ['swiss', 'Swiss Water'],
              ['mountain', 'Mountain Water'],
              ['co2', 'CO2']
            ].map(function (dm) {
              return S.h('button', {
                type: 'button',
                class: 'bt-ce-chip is-compact',
                'aria-pressed': String((c.decaf_process || 'ea') === dm[0]),
                text: dm[1],
                onclick: function () { c.decaf_process = dm[0]; S.haptic('tick'); S.saveDraftSafe(); repaintAll(); }
              });
            })
          ) : null
        ),

        /* Bag Weight & Price */
        S.h('div', { class: 'bt-ce-detail-grp' },
          S.h('div', { class: 'bt-ce-detail-lbl', text: 'Bag Weight & Price' }),
          S.h('div', { class: 'bt-ce-inline-nums' },
            S.h('label', { class: 'bt-ce-num-lbl' },
              bagWeightInp,
              S.h('span', { text: 'g' })
            ),
            [200, 250, 340, 1000].map(function (wg) {
              return S.h('button', {
                type: 'button',
                class: 'bt-ce-chip is-compact',
                'aria-pressed': String(+c.bag_weight_g === wg),
                text: wg === 1000 ? '1kg' : (wg + 'g'),
                onclick: function () {
                  c._v64Touched = 'yes';
                  c.bag_weight_g = wg;
                  bagWeightInp.value = String(wg);
                  S.haptic('tick');
                  S.saveDraftSafe();
                  repaintAll();
                }
              });
            }),
            S.h('label', { class: 'bt-ce-num-lbl' },
              S.h('span', { text: currencySymbol(c.currency) }),
              bagPriceInp
            ),
            ['USD', 'EUR', 'GBP', 'CAD'].map(function (curCode) {
              return S.h('button', {
                type: 'button',
                class: 'bt-ce-chip is-compact',
                'aria-pressed': String((c.currency || 'USD').toUpperCase() === curCode),
                text: curCode,
                onclick: function () {
                  c.currency = curCode;
                  S.haptic('tick');
                  S.saveDraftSafe();
                  repaintAll();
                }
              });
            })
          )
        ),

        manualAgtronSection,

        palateGuide ? S.h('div', { class: 'bt-ce-palate-card' },
          S.h('div', { style: 'min-width:0;flex:1' },
            S.h('div', { style: 'display:flex;align-items:center;gap:6px;flex-wrap:wrap' },
              S.iconEl('palate', { size: 15 }),
              S.h('b', { style: 'font-size:13px', text: S.stripEmojis(palateGuide.badge || 'Palate Fit') }),
              S.h('span', { class: 'bt-ce-badge is-good', text: Math.round(palateGuide.matchPct || 50) + '% Match' })
            ),
            S.h('div', { style: 'font-size:12px;color:var(--ink-secondary);margin-top:2px', text: S.stripEmojis(palateGuide.summary || 'Matched against your tasting history.') })
          )
        ) : null,

        S.h('button', {
          type: 'button',
          class: 'bt-ce-facts-btn',
          onclick: function () { flushPendingStep1Drafts(c); openCoffeeFactsSheet(); }
        },
          S.h('div', { style: 'display:flex;align-items:center;gap:10px;min-width:0' },
            S.iconEl('xray-loupe', { size: 18 }),
            S.h('b', { style: 'font-size:13px;color:var(--ink)', text: 'Facts in Four Parts · Bag X-Ray →' })
          ),
          S.iconEl('chevron-right', { size: 17 })
        )
      );

      moreWrap.appendChild(moreBody);
    }

    root.appendChild(moreWrap);
  }

  /* -------------------- 10. `My Coffees` Vault Sheet (`BTMyCoffeesVault`) -------------------- */
  var vaultUi = {
    facet: 'all',
    sort: 'recent',
    originFilter: '',
    query: '',
    freshOpenKey: '',
    freshIso: '',
    freshFreeze: false,
    freshDaysBack: 2,
    visibleLimit: 60
  };

  function isVaultRecLocked(r) {
    return !!(r && (r.isGoldenLocked || r.lockedBrew || String(r.dial_locked || '').toLowerCase() === 'yes'));
  }

  function isVaultRecFrozen(r) {
    return !!(r && (r.is_frozen === 'yes' || r.is_frozen === true || (r.openBag && r.openBag.is_frozen === 'yes')));
  }

  function isVaultRecDialed(r) {
    return !!(r && (isVaultRecLocked(r) || r.isDialedIn || (r.bestStars && r.bestStars >= 4.25)));
  }

  function vaultRecTimestamp(r) {
    if (!r) return 0;
    var lb = r.last_brewed_at ? Date.parse(r.last_brewed_at) : 0;
    return Math.max(+r.updatedAt || 0, isFinite(lb) ? lb : 0);
  }

  function buildMyCoffeesVault(payload) {
    var pickFor = (payload && (payload.pickFor === 'blendB' || payload.pickFor === 'blendA')) ? payload.pickFor : '';
    var targetBagIdx = (payload && payload.targetBagIndex != null && isFinite(+payload.targetBagIndex))
      ? Math.max(0, Math.round(+payload.targetBagIndex))
      : (pickFor === 'blendB' ? 1 : 0);
    var targetBagNum = targetBagIdx + 1;
    var root = S.h('div', { class: 'bt-ce-sheet', id: 'bt-my-coffees-vault', 'data-pick-for': pickFor || null });

    function finishBlendPick(rec) {
      var appNow = S.getApp();
      if (pickFor === 'blendA') {
        applySavedCoffeeSelection(rec, { targetRoute: 'coffee', keepBlend: true });
        return;
      }
      var aNow = appNow && appNow.coffee ? getBlendA(appNow.coffee) : null;
      var recId = String(rec.coffee_id || rec.id || '').trim().toLowerCase();
      var sameAsA = !!(aNow && ((recId && String(aNow.coffeeId || '').trim().toLowerCase() === recId) ||
        (!recId && S.normCoffeeIdentity(rec.roaster, rec.name) === S.normCoffeeIdentity(aNow.roaster, aNow.name))));
      if (sameAsA) {
        S.toastSafe('That bag is already Bag 1 \u2014 pick a different bag for Bag ' + targetBagNum + '.');
        return;
      }
      var compB = setBlendCoffeeBFromRec(rec, targetBagIdx);
      S.haptic('snap');
      S.closeSheetSafe();
      var repainted = false;
      try { repainted = typeof _activeStep1Hook === 'function' && _activeStep1Hook() === true; } catch (_) {}
      if (!repainted && !(appNow && appNow.activeTab === 'brew' && appNow.brewStep === 'coffee')) {
        S.navGo('coffee');
      }
      S.rerenderSafe();
      S.toastSafe('Bag ' + targetBagNum + ': ' + ((compB && compB.name) || 'Saved Bag') + ' added to your coffee mix.');
    }

    function repaint() {
      root.textContent = '';
      var allRecs = S.buildUnifiedCoffeesSafe();
      var appNow = S.getApp();
      var activeDoseG = Math.max(1, +((appNow && appNow.brew && appNow.brew.dose) || 15));

      root.appendChild(S.h('div', { class: 'bt-ce-sheet-topbar' },
        S.h('button', {
          type: 'button',
          class: 'bt-ce-back-btn',
          onclick: closeOrBackFromCoffeeModal
        }, S.iconEl('chevron-left', { size: 15 }), S.h('span', { text: 'Back' })),
        S.h('button', {
          type: 'button',
          class: 'bt-ce-chip is-compact is-active',
          onclick: function () { openPasteModal(''); }
        }, S.iconEl('spark-star', { size: 14 }), S.h('span', { text: '+ Magic AI Paste' }))
      ));

      root.appendChild(S.h('div', null,
        S.h('div', { class: 'bt-ce-kicker', text: pickFor === 'blendB' ? ('Pick Bag ' + targetBagNum) : (pickFor === 'blendA' ? 'Pick Bag 1' : 'Living Bean Vault') }),
        S.h('p', {
          class: 'bt-ce-sub',
          text: pickFor
            ? ('Tap a bag to use it as ' + (pickFor === 'blendB' ? ('Bag ' + targetBagNum) : 'Bag 1') + ' in your coffee mix \u2014 fine-tune grams under your Step 1 or Step 3 recipe.')
            : (allRecs.length
              ? (allRecs.length + ' saved ' + (allRecs.length === 1 ? 'coffee' : 'coffees') + ' \u00B7 1 tap restores bean & winning recipe.')
              : '0 saved coffees yet \u2014 capture a bag on Step 1 or import your CSV backup.')
        })
      ));

      var clearBtn = S.h('button', {
        type: 'button',
        class: 'bt-ce-spotlight-clear',
        id: 'bt-vault-search-clear-btn',
        'aria-label': 'Clear coffee search',
        hidden: !vaultUi.query,
        text: '\u00D7',
        onclick: function () {
          vaultUi.query = '';
          vaultUi.visibleLimit = 60;
          searchInp.value = '';
          clearBtn.hidden = true;
          S.haptic('tick');
          paintRowsOnly();
          try { searchInp.focus(); } catch (_) {}
        }
      });
      var searchInp = S.h('input', {
        type: 'search',
        id: 'bt-vault-search-input',
        placeholder: 'Search coffee, roaster, origin, varietal, or notes...',
        value: vaultUi.query,
        'aria-label': 'Search saved coffees',
        oninput: function (e) {
          vaultUi.query = e.target.value;
          vaultUi.visibleLimit = 60;
          clearBtn.hidden = !vaultUi.query;
          paintRowsOnly();
        }
      });
      root.appendChild(S.h('div', { class: 'bt-ce-spotlight' }, S.iconEl('search-filter', { size: 16 }), searchInp, clearBtn));

      var facets = [
        { k: 'all',        lbl: 'All (' + allRecs.length + ')' },
        { k: 'open',       lbl: 'Open Bags' },
        { k: 'locked',     lbl: 'Golden Locked' },
        { k: 'needs_dial', lbl: 'Needs Dialing' },
        { k: 'frozen',     lbl: 'Frozen' },
        { k: 'dialed',     lbl: 'Dialed In' },
        { k: 'light',      lbl: 'Light' },
        { k: 'medium',     lbl: 'Medium' },
        { k: 'dark',       lbl: 'Dark' },
        { k: 'decaf',      lbl: 'Decaf' }
      ];
      root.appendChild(S.h('div', { class: 'bt-ce-chips-scroll', role: 'tablist', 'aria-label': 'Filter Vault' },
        facets.map(function (f) {
          return S.h('button', {
            type: 'button',
            class: 'bt-ce-chip is-compact',
            'data-vault-facet': f.k,
            'aria-pressed': String(vaultUi.facet === f.k),
            text: f.lbl,
            onclick: function () { vaultUi.facet = f.k; vaultUi.visibleLimit = 60; S.haptic('tick'); repaint(); }
          });
        })
      ));

      var sortModes = [
        { k: 'recent',  lbl: 'Recent' },
        { k: 'rating',  lbl: 'Rating' },
        { k: 'brews',   lbl: 'Most Brews' },
        { k: 'low_bag', lbl: 'Low Bag' },
        { k: 'name',    lbl: 'Name A\u2013Z' }
      ];
      root.appendChild(S.h('div', {
        class: 'bt-ce-chips-scroll',
        id: 'bt-vault-sort-bar',
        role: 'group',
        'aria-label': 'Sort Vault'
      },
        S.h('span', { class: 'bt-ce-eyebrow', style: 'align-self:center;margin-right:2px;white-space:nowrap', text: 'Sort:' }),
        sortModes.map(function (sm) {
          return S.h('button', {
            type: 'button',
            class: 'bt-ce-chip is-compact' + (vaultUi.sort === sm.k ? ' is-active' : ''),
            'data-vault-sort': sm.k,
            'aria-pressed': String(vaultUi.sort === sm.k),
            text: sm.lbl,
            onclick: function () { vaultUi.sort = sm.k; vaultUi.visibleLimit = 60; S.haptic('tick'); repaint(); }
          });
        })
      ));

      var countEl = S.h('div', {
        id: 'bt-vault-count-status',
        class: 'bt-ce-sub num-tab',
        style: 'font-size:12px;margin:2px 0 0',
        role: 'status',
        'aria-live': 'polite'
      });
      root.appendChild(countEl);

      var listHost = S.h('div', { style: 'display:flex;flex-direction:column;gap:8px' });
      root.appendChild(listHost);

      function paintRowsOnly() {
        listHost.textContent = '';
        var qLow = String(vaultUi.query || '').trim().toLowerCase();
        var filtered = allRecs.filter(function (r) {
          if (qLow) {
            var hay = [r.name, r.roaster, r.origin, r.region, r.producer, r.process, r.varietal, r.bag_notes, r.notes, r.flavors].join(' ').toLowerCase();
            if (hay.indexOf(qLow) < 0) return false;
          }
          var rl = String(r.roast || '').toLowerCase();
          if (vaultUi.facet === 'open') return !!r.openBag;
          if (vaultUi.facet === 'locked') return isVaultRecLocked(r);
          if (vaultUi.facet === 'needs_dial') return !isVaultRecDialed(r);
          if (vaultUi.facet === 'frozen') return isVaultRecFrozen(r);
          if (vaultUi.facet === 'dialed') return isVaultRecDialed(r);
          if (vaultUi.facet === 'light') return rl.indexOf('light') >= 0;
          if (vaultUi.facet === 'medium') return rl === 'medium' || rl.indexOf('med') === 0;
          if (vaultUi.facet === 'dark') return rl.indexOf('dark') >= 0;
          if (vaultUi.facet === 'decaf') return !!r.decaf;
          return true;
        });

        filtered.sort(function (aRec, bRec) {
          if (vaultUi.sort === 'rating') {
            var dr = (+bRec.bestStars || 0) - (+aRec.bestStars || 0);
            if (Math.abs(dr) > 1e-6) return dr;
            return (+bRec.n_cups || 0) - (+aRec.n_cups || 0);
          }
          if (vaultUi.sort === 'brews') {
            var dc = (+bRec.n_cups || 0) - (+aRec.n_cups || 0);
            if (dc !== 0) return dc;
            return (+bRec.bestStars || 0) - (+aRec.bestStars || 0);
          }
          if (vaultUi.sort === 'low_bag') {
            var ma = computeCoffeeCupsLeftMeta(aRec, activeDoseG);
            var mb = computeCoffeeCupsLeftMeta(bRec, activeDoseG);
            if (ma && !mb) return -1;
            if (!ma && mb) return 1;
            if (ma && mb && ma.remG !== mb.remG) return ma.remG - mb.remG;
            return String(aRec.name || '').localeCompare(String(bRec.name || ''));
          }
          if (vaultUi.sort === 'name') {
            return String(aRec.name || '').localeCompare(String(bRec.name || ''));
          }
          var dt = vaultRecTimestamp(bRec) - vaultRecTimestamp(aRec);
          if (dt !== 0) return dt;
          return (+bRec.bestStars || 0) - (+aRec.bestStars || 0);
        });

        var shown = filtered.slice(0, vaultUi.visibleLimit);
        countEl.textContent = filtered.length
          ? ('Showing ' + shown.length + ' of ' + filtered.length + (filtered.length !== allRecs.length ? (' (' + allRecs.length + ' total)') : ''))
          : ('Showing 0 of ' + allRecs.length);

        if (!filtered.length) {
          listHost.appendChild(S.h('div', { class: 'bt-ce-subwell', style: 'text-align:center;padding:20px' },
            S.h('p', { class: 'bt-ce-sub', text: allRecs.length ? 'No saved coffees matched that search.' : 'Your Coffee Vault is ready \u2014 capture a bag on Step 1 or import your CSV backup.' })
          ));
          return;
        }

        shown.forEach(function (rec, idx) {
          var rKey = 'vrow_' + (rec.key || rec.coffee_id || idx);
          var anchor = rec.lockedBrew || rec.bestBrew || rec.latestBrew;
          var rCol = S.roastColorFor(rec.roast || rec.ground_agtron);
          var cupsMeta = computeCoffeeCupsLeftMeta(rec, activeDoseG);

          var freshInlineNode = null;
          if (vaultUi.freshOpenKey === rKey) {
            var vFreshDraft = {
              roast: rec.roast || 'light',
              roast_date: vaultUi.freshIso || S.isoDaysAgo(5),
              dateUnsure: '',
              is_frozen: vaultUi.freshFreeze ? 'yes' : '',
              frozen_date: vaultUi.freshFreeze ? S.isoDaysAgo(0) : ''
            };
            var vCalState = {
              showDatePicker: true,
              datePickerTarget: 'roast',
              calViewYear: 0,
              calViewMonth: -1
            };
            var vApplyBtn = S.h('button', {
              type: 'button',
              class: 'bt-ce-bag-brew',
              style: 'min-height:42px;padding:0 14px;width:100%',
              text: 'Use ' + (formatHumanIsoDate(vFreshDraft.roast_date) || 'Selected Date') + ' & Brew \u2192',
              onclick: function () {
                var chosen = vFreshDraft.dateUnsure ? 'unsure' : (vFreshDraft.roast_date || S.isoDaysAgo(0));
                var isFz = vFreshDraft.is_frozen === 'yes';
                var fzDt = vFreshDraft.frozen_date || S.isoDaysAgo(0);
                vaultUi.freshOpenKey = '';
                applyFreshBagRollover(rec, chosen, resolveRecordBagGrams(rec), isFz, false, fzDt);
              }
            });
            freshInlineNode = S.h('div', { class: 'bt-ce-fresh-inline' },
              S.h('div', { class: 'bt-ce-card-hd' },
                S.h('span', { class: 'bt-ce-eyebrow', text: 'New Bag Printed Roast Date (Keeps Locked Recipe)' }),
                S.h('button', { type: 'button', class: 'bt-ce-link-btn', text: 'Cancel', onclick: function () { vaultUi.freshOpenKey = ''; paintRowsOnly(); } })
              ),
              buildRoastCalendarControl({
                coffee: vFreshDraft,
                uiState: vCalState,
                defaultOpen: true,
                hideDoneBtn: true,
                showHeaderBadge: false,
                kickerText: 'New Bag Printed Roast Date',
                onSync: function () {
                  vaultUi.freshIso = vFreshDraft.roast_date || '';
                  vaultUi.freshFreeze = vFreshDraft.is_frozen === 'yes';
                  vApplyBtn.textContent = vFreshDraft.dateUnsure
                    ? 'Use Unstamped Bag & Brew \u2192'
                    : ('Use ' + (formatHumanIsoDate(vFreshDraft.roast_date) || 'Selected Date') + (vFreshDraft.is_frozen === 'yes' ? ' (0 \u00B0F)' : '') + ' & Brew \u2192');
                }
              }),
              vApplyBtn
            );
          }

          var cleanName = cleanCoffeeMetaStr(rec.name) || 'Unnamed Coffee';
          var cleanRoaster = cleanCoffeeMetaStr(rec.roaster) || 'Saved Coffee';
          var cleanOrig = cleanCoffeeMetaStr(rec.origin);
          var cleanReg = cleanCoffeeMetaStr(rec.region);
          var cleanProc = cleanCoffeeMetaStr(rec.process);
          var cleanVar = cleanCoffeeMetaStr(rec.varietal);
          var rowNotesStr = cleanCoffeeMetaStr(rec.bag_notes || rec.notes || rec.flavors || (anchor && anchor.bag_notes));
          var rowNotesList = parseBagNotesList(rowNotesStr).filter(function (fl) { return !!cleanCoffeeMetaStr(fl); });
          var rowRoastStop = S.ROAST_STOPS.find(function (rs) { return rs.key === normRoastKey(rec.roast, rec.ground_agtron || rec.agtron); });
          var rowChips = [];
          if (rowRoastStop) {
            rowChips.push(S.h('span', { class: 'bt-ce-badge', style: 'display:inline-flex;align-items:center;gap:4px' },
              S.h('span', { class: 'bt-ce-roast-dot', style: 'background:' + rowRoastStop.hex }),
              S.h('span', { text: rowRoastStop.label })
            ));
          }
          if (cleanOrig) {
            var origDisp = (cleanReg && cleanOrig.toLowerCase().indexOf(cleanReg.toLowerCase()) < 0)
              ? (cleanOrig + ' \u00B7 ' + cleanReg)
              : cleanOrig;
            rowChips.push(S.h('span', { class: 'bt-ce-badge', text: origDisp }));
          }
          if (cleanProc) {
            rowChips.push(S.h('span', { class: 'bt-ce-badge', text: formatProcessDisplay(cleanProc) }));
          }
          if (cleanVar) {
            rowChips.push(S.h('span', { class: 'bt-ce-badge', text: cleanVar }));
          }
          if (isFinite(+rec.elevation_m) && +rec.elevation_m > 0) {
            rowChips.push(S.h('span', { class: 'bt-ce-badge', text: Math.round(+rec.elevation_m) + ' masl' }));
          }
          if (isFinite(+rec.recommended_rest_days) && +rec.recommended_rest_days > 0) {
            rowChips.push(S.h('span', { class: 'bt-ce-badge', text: 'Rest ' + Math.round(+rec.recommended_rest_days) + 'd' }));
          }
          if (isVaultRecFrozen(rec)) {
            rowChips.push(S.h('span', { class: 'bt-ce-badge', text: 'Frozen 0 \u00B0F' }));
          }
          if (isVaultRecLocked(rec)) {
            rowChips.push(S.h('span', { class: 'bt-ce-badge is-good', text: 'Golden Locked' }));
          }
          var vaultSubTxt = anchor
            ? formatProvenanceBadge(anchor, { preview: true })
            : (rec.lastBrew ? 'Saved bean \u00B7 Ready to brew' : 'Saved bean profile');

          listHost.appendChild(S.h('div', {
            class: 'bt-vault-row-v62',
            style: '--bag-roast-col:' + rCol
          },
            S.h('div', { style: 'display:flex;align-items:flex-start;justify-content:space-between;gap:10px;flex-wrap:wrap' },
              S.h('div', { style: 'min-width:0;flex:1 1 220px' },
                S.h('div', { class: 'bt-ce-bag-roaster', text: cleanRoaster }),
                S.h('div', { class: 'bt-ce-bag-name', style: 'font-size:15px;overflow-wrap:anywhere;word-break:break-word', text: cleanName }),
                rowChips.length ? S.h('div', { style: 'display:flex;flex-wrap:wrap;gap:4px;margin-top:4px' }, rowChips) : null,
                rowNotesList.length ? S.h('div', { style: 'display:flex;flex-wrap:wrap;gap:4px;margin-top:4px' },
                  rowNotesList.slice(0, 6).map(function (fl) {
                    return S.h('span', { class: 'bt-ce-badge is-good', text: fl });
                  })
                ) : null,
                S.h('div', { style: 'display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:5px' },
                  S.h('span', { style: 'font-size:12px;color:var(--ink-secondary)', text: vaultSubTxt }),
                  cupsMeta ? S.h('span', {
                    class: 'bt-low-bag-pill' + ((cupsMeta.isLow || cupsMeta.isEmpty) ? ' is-warn' : ''),
                    text: cupsMeta.longLabel
                  }) : null
                )
              ),
              pickFor ? S.h('div', { style: 'display:flex;gap:6px;flex-wrap:wrap' },
                S.h('button', {
                  type: 'button',
                  class: 'bt-ce-bag-brew bt-blend-pick-btn',
                  style: 'padding:0 12px;min-height:44px',
                  'data-blend-pick': pickFor,
                  'aria-label': 'Use ' + cleanName + ' as Bag ' + (pickFor === 'blendB' ? targetBagNum : 1),
                  text: 'Use as Bag ' + (pickFor === 'blendB' ? targetBagNum : 1) + ' \u2192',
                  onclick: function () { finishBlendPick(rec); }
                })
              ) : S.h('div', { style: 'display:flex;gap:6px;flex-wrap:wrap' },
                S.h('button', {
                  type: 'button',
                  class: 'bt-ce-bag-fresh',
                  style: 'min-height:44px',
                  'aria-label': 'Edit coffee details for ' + cleanName,
                  text: 'Edit Bean',
                  onclick: function () { applySavedCoffeeSelection(rec, { targetRoute: 'coffee' }); }
                }),
                S.h('button', {
                  type: 'button',
                  class: 'bt-ce-bag-brew',
                  style: 'padding:0 12px;min-height:44px',
                  'aria-label': 'Brew ' + cleanName,
                  text: 'Brew \u2192',
                  onclick: function () { applySavedCoffeeSelection(rec, { targetRoute: 'method' }); }
                }),
                S.h('button', {
                  type: 'button',
                  class: 'bt-ce-bag-fresh',
                  style: 'min-height:44px',
                  'aria-label': 'Log a fresh bag of ' + cleanName,
                  'aria-expanded': String(vaultUi.freshOpenKey === rKey),
                  text: 'Fresh Bag',
                  onclick: function () {
                    if (vaultUi.freshOpenKey === rKey) {
                      vaultUi.freshOpenKey = '';
                    } else {
                      vaultUi.freshOpenKey = rKey;
                      vaultUi.freshIso = S.isoDaysAgo(5);
                      vaultUi.freshFreeze = false;
                    }
                    S.haptic('tick');
                    paintRowsOnly();
                  }
                })
              )
            ),
            freshInlineNode
          ));
        });

        if (filtered.length > shown.length) {
          var remainingCount = filtered.length - shown.length;
          listHost.appendChild(S.h('button', {
            type: 'button',
            id: 'bt-vault-show-more-btn',
            class: 'bt-ce-bag-fresh',
            style: 'width:100%;min-height:42px;justify-content:center;font-weight:700',
            text: 'Show more (' + remainingCount + ' remaining)',
            onclick: function () {
              vaultUi.visibleLimit += 60;
              S.haptic('tick');
              paintRowsOnly();
            }
          }));
        }
      }

      paintRowsOnly();
    }

    repaint();
    return root;
  }

  function openMyCoffeesSheet() {
    var a = S.getApp();
    if (a && a.coffee) flushPendingStep1Drafts(a.coffee);
    S.openSheetSafe('my-coffees', {}, { title: 'My Coffees Vault', detent: 'full' });
  }

  /* -------------------- 11. `Facts in Four Parts` (`screenCoffee` Deep-Dive Sheet) -------------------- */
  function buildCoffeeFactsSheet(payload) {
    var a = S.getApp();
    var c = (payload && payload.coffee) || a.coffee || {};
    var lens = getActiveLensLevel();
    var now = new Date();

    var gObj = null, exObj = null;
    if (typeof guideFor === 'function') {
      try { gObj = guideFor(c, now); } catch (_) {}
    }
    if (typeof expectFor === 'function') {
      try { exObj = expectFor(c, now); } catch (_) {}
    }

    var origEntry = (gObj && gObj.origin) || (typeof ORIGINS !== 'undefined' && Array.isArray(ORIGINS)
      ? ORIGINS.find(function (o) { return c.origin && String(c.origin).toLowerCase().indexOf(o.name.toLowerCase()) >= 0; })
      : null);
    var varEntries = (gObj && Array.isArray(gObj.varieties) && gObj.varieties.length) ? gObj.varieties
      : (typeof varietiesFor === 'function' ? varietiesFor(c.varietal || '') : []);
    var procKey = c.process || 'washed';
    var procGuide = (typeof PROCESS_GUIDE === 'object' && PROCESS_GUIDE && (PROCESS_GUIDE[procKey] || PROCESS_GUIDE[procKey.replace(/^(white|yellow|red|black)-/, '')])) || {
      name: procKey || 'Washed',
      what: 'Post-harvest fruit removal and drying shape fruit brightness, sweetness, and bean porosity.',
      cup: 'Washed yields crisp clarity; Natural & Honey boost berry/stone-fruit sweetness and body.',
      brew: 'More fermented or porous lots extract faster — Step 3 lowers water temp 2\u20135 \u00B0F to prevent harshness.'
    };
    var roastKey = c.roast || 'light';
    var roastGuide = (typeof ROAST_GUIDE === 'object' && ROAST_GUIDE && ROAST_GUIDE[roastKey]) || {
      what: 'Roast development controls bean density, CO2 rest gas, and natural sugar browning.',
      cup: 'Lighter roasts highlight origin florals & fruit; medium-to-dark roasts emphasize caramel & cocoa.',
      brew: 'Lighter dense beans love hotter water (201\u2013208 \u00B0F); darker porous beans brew sweeter cooler (183\u2013194 \u00B0F).'
    };
    var fresh = computeSmrkeFreshnessStatus(c);

    var root = S.h('div', { class: 'bt-ce-sheet', id: 'bt-coffee-facts-sheet' });

    function scrollToPart(secId) {
      var target = root.querySelector('#' + secId);
      if (target && typeof target.scrollIntoView === 'function') {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }

    /* Sticky Top Back + 4-Part Jump Navigation */
    root.appendChild(S.h('nav', { class: 'bt-facts-nav', 'aria-label': 'Facts in Four Parts navigation' },
      S.h('button', {
        type: 'button',
        class: 'bt-ce-back-btn',
        onclick: closeOrBackFromCoffeeModal
      }, S.iconEl('chevron-left', { size: 15 }), S.h('span', { text: 'Back' })),
      [
        ['bt-fpart-1', '1. Origin Terroir'],
        ['bt-fpart-2', '2. Botany & Genetics'],
        ['bt-fpart-3', '3. Post-Harvest'],
        ['bt-fpart-4', '4. Brew Strategy']
      ].map(function (item) {
        return S.h('button', {
          type: 'button',
          class: 'bt-ce-chip is-compact',
          text: item[1],
          onclick: function () { S.haptic('tick'); scrollToPart(item[0]); }
        });
      })
    ));

    /* Bag Hero Header */
    root.appendChild(S.h('div', { class: 'bt-ce-passport' },
      S.h('div', { class: 'bt-ce-bag-roaster', text: c.roaster || 'Coffee Bag Deep-Dive' }),
      S.h('h2', { class: 'bt-ce-title', text: c.name || c.origin || 'Your Coffee, Explained in Four Parts' }),
      S.h('p', { class: 'bt-ce-sub', text: [c.origin, c.varietal, c.process ? c.process.replace(/-/g, ' ') : '', c.elevation_m ? c.elevation_m + ' masl' : ''].filter(Boolean).join(' · ') || 'Plain-English terroir, genetics, processing, and how they shape your Step 3 recipe.' })
    ));

    /* PART 1: Origin Terroir & Seed-to-Cup */
    var cmpHost = S.h('div');
    if (origEntry && typeof ORIGINS !== 'undefined' && Array.isArray(ORIGINS) && typeof compareOrigins === 'function') {
      var altKey = origEntry.key === 'ethiopia' ? 'colombia' : 'ethiopia';
      var cmpBody = S.h('div', { style: 'font-size:12.5px;color:var(--ink-secondary);line-height:1.42;margin-top:6px' });
      var cmpOptions = ORIGINS.filter(function (o) { return o.key !== origEntry.key && o.key !== 'africa'; }).map(function (o) {
        return { value: o.key, label: o.name };
      });
      function paintCmp(selKey) {
        cmpBody.textContent = '';
        try {
          var cmp = compareOrigins(origEntry.key, selKey || altKey);
          if (cmp && Array.isArray(cmp.rows)) {
            cmp.rows.slice(0, 3).forEach(function (r) {
              cmpBody.appendChild(S.h('div', { style: 'margin-bottom:5px' },
                S.h('b', { style: 'color:var(--ink)', text: r[0] + ': ' }),
                S.h('span', { text: cmp.a.name + ' (' + r[1] + ') vs ' + cmp.b.name + ' (' + r[2] + ')' })
              ));
            });
          }
        } catch (_) {}
      }
      var tacFacts = (typeof window !== 'undefined' && window.BTTactile) ? window.BTTactile : null;
      var cmpPicker = (tacFacts && typeof tacFacts.renderDrawerPicker === 'function')
        ? tacFacts.renderDrawerPicker({
            id: 'bt-facts-compare-picker',
            ariaLabel: 'Compare origin with another coffee country',
            title: 'Compare Origin Country',
            inline: true,
            value: altKey,
            options: cmpOptions,
            onChange: function (val) { paintCmp(val); }
          })
        : S.h('div', { class: 'bt-ce-chips' }, cmpOptions.slice(0, 6).map(function (o) {
            return S.h('button', { type: 'button', class: 'ink-stamp', text: o.label, onclick: function () { paintCmp(o.value); } });
          }));
      paintCmp(altKey);
      cmpHost.appendChild(S.h('div', { class: 'bt-ce-subwell' },
        S.h('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap' },
          S.h('span', { class: 'bt-ce-eyebrow', text: 'Compare ' + origEntry.name + ' With:' }),
          cmpPicker
        ),
        cmpBody
      ));
    }

    var part1 = S.h('section', { class: 'bt-ce-card bt-facts-sec', id: 'bt-fpart-1' },
      S.h('div', { class: 'bt-ce-card-hd' },
        S.h('h3', { class: 'bt-ce-card-title' }, S.iconEl('origin-globe', { size: 18 }), S.h('span', { text: 'Part 1 · Origin Terroir & Elevation' })),
        S.epistemicBadgeEl('verified_physics')
      ),
      origEntry ? S.h('div', { style: 'display:flex;flex-direction:column;gap:6px;font-size:13px;line-height:1.45;color:var(--ink-secondary)' },
        S.h('div', null, S.h('b', { style: 'color:var(--ink)', text: origEntry.name + ' Cup Signature: ' }), S.h('span', { text: origEntry.feel || origEntry.short })),
        S.h('div', null, S.h('b', { style: 'color:var(--ink)', text: 'Terroir & Altitude: ' }), S.h('span', { text: origEntry.grown })),
        S.h('div', null, S.h('b', { style: 'color:var(--ink)', text: 'Brewing Tip: ' }), S.h('span', { text: origEntry.tip }))
      ) : S.h('p', { class: 'bt-ce-sub', text: c.blend === 'blend' ? 'Multi-origin blend: balances complementary regional sweetness, body, and seasonal brightness.' : 'Add an origin country on Step 1 to see specific regional elevation, harvest, and flavor tendencies.' }),
      c.elevation_m ? S.h('div', { class: 'bt-ce-subwell' },
        S.h('b', { style: 'font-size:12.5px', text: 'Growing Altitude: ' + c.elevation_m + ' masl (' + Math.round(+c.elevation_m * 3.28084) + ' ft)' }),
        S.h('span', { style: 'font-size:12px;color:var(--ink-secondary)', text: +c.elevation_m >= 1650 ? 'Cool mountain nights slow cherry ripening, building dense high-altitude beans rich in natural sugars and lively fruit.' : 'Warm moderate-elevation ripening builds round nutty-chocolate body and smooth, mellow acidity.' })
      ) : null,
      cmpHost
    );
    root.appendChild(part1);

    /* PART 2: Botany, Cultivar Genetics & Caffeine (aligned with BTCoreV6 brewed mg/g extraction yield) */
    var speciesLow = String(c.species || 'arabica').toLowerCase();
    var isDecaf = c.decaf === 'yes' && c.decaf_process !== 'half-caf';
    var isHalf = c.decaf === 'half-caf' || c.decaf_process === 'half-caf';
    var doseRef = (a.brew && +a.brew.dose > 0) ? +a.brew.dose : 15;
    var mgPerGram = isDecaf ? 0.4 : isHalf ? 4.3 : (speciesLow === 'robusta' ? 16.5 : speciesLow === 'laurina' ? 4.2 : speciesLow === 'eugenioides' ? 1.8 : 8.2);
    var estCupMg = Math.round(doseRef * mgPerGram);
    var fdaPct = Math.min(100, Math.round((estCupMg / 400) * 100));

    var part2 = S.h('section', { class: 'bt-ce-card bt-facts-sec', id: 'bt-fpart-2' },
      S.h('div', { class: 'bt-ce-card-hd' },
        S.h('h3', { class: 'bt-ce-card-title' }, S.iconEl('spark-star', { size: 18 }), S.h('span', { text: 'Part 2 · Botany, Genetics & Caffeine' })),
        S.h('span', { class: 'bt-ce-badge is-sci', text: (c.species || 'Arabica').toUpperCase() })
      ),
      varEntries.length ? S.h('div', { style: 'display:flex;flex-direction:column;gap:7px' },
        varEntries.map(function (ve) {
          return S.h('div', { class: 'bt-ce-subwell' },
            S.h('b', { style: 'font-size:13px;color:var(--ink)', text: ve.name }),
            S.h('span', { style: 'font-size:12.5px;color:var(--ink-secondary);line-height:1.42', text: ve.text })
          );
        })
      ) : S.h('p', { class: 'bt-ce-sub', text: c.varietal ? ('Cultivar: ' + c.varietal + ' — shapes floral/fruit aromatics, bean size, and how cleanly beans grind.') : 'Add varietals (e.g. Gesha, Pink Bourbon, SL28, Heirloom) on Step 1 to see genetic lineage & grinding tips.' }),
      S.h('div', { class: 'bt-ce-subwell' },
        S.h('div', { class: 'bt-ce-card-hd' },
          S.h('b', { style: 'font-size:12.5px', text: 'Estimated Caffeine (~' + doseRef + 'g dose): ~' + estCupMg + ' mg' }),
          S.h('span', { style: 'font-size:12px;color:var(--ink-muted)', text: fdaPct + '% of 400 mg daily adult guideline' })
        ),
        S.h('div', { class: 'bt-facts-exp-track' },
          S.h('i', { class: 'bt-facts-exp-fill', style: 'width:' + fdaPct + '%;background:var(--primary)' })
        )
      )
    );
    root.appendChild(part2);

    /* PART 3: Post-Harvest Chemistry, Roast Porosity & Degassing Clock */
    var pinPct = Math.max(3, Math.min(97, Math.round((fresh.effectiveDays / 40) * 100)));
    var part3 = S.h('section', { class: 'bt-ce-card bt-facts-sec', id: 'bt-fpart-3' },
      S.h('div', { class: 'bt-ce-card-hd' },
        S.h('h3', { class: 'bt-ce-card-title' }, S.iconEl('cherry-washed', { size: 18 }), S.h('span', { text: 'Part 3 · Processing, Roast & Rest Window' })),
        S.h('span', { class: 'bt-ce-badge ' + fresh.tone, text: fresh.label })
      ),
      S.h('div', { style: 'display:flex;flex-direction:column;gap:6px;font-size:12.5px;line-height:1.45;color:var(--ink-secondary)' },
        S.h('div', null, S.h('b', { style: 'color:var(--ink)', text: 'Process (' + (procGuide.name || procKey) + '): ' }), S.h('span', { text: procGuide.what + ' ' + procGuide.cup })),
        S.h('div', null, S.h('b', { style: 'color:var(--ink)', text: 'Roast Style: ' }), S.h('span', { text: roastGuide.what + ' ' + roastGuide.cup })),
        isDecaf && typeof DECAF_GUIDE === 'object' ? S.h('div', null, S.h('b', { style: 'color:var(--ink)', text: 'Decaf Cell Walls: ' }), S.h('span', { text: DECAF_GUIDE.brew })) : null
      ),
      S.h('div', { class: 'bt-ce-subwell' },
        S.h('span', { class: 'bt-ce-eyebrow', text: lens === 'scientist' ? 'Smrke Weibull CO2 Freshness Clock (Days 0 → 40)' : 'Bean Freshness & Rest Timeline (Days 0 → 40)' }),
        S.h('div', { class: 'bt-facts-clock-bar' },
          S.h('i', { style: 'width:16%;background:var(--warn)' }),
          S.h('i', { style: 'width:52%;background:var(--good)' }),
          S.h('i', { style: 'width:32%;background:var(--track)' }),
          S.h('span', { class: 'bt-facts-clock-pin', style: 'left:' + pinPct + '%' })
        ),
        S.h('div', { style: 'display:flex;justify-content:space-between;font-size:12px;color:var(--ink-muted)' },
          S.h('span', { text: 'Rest (0–' + fresh.window.ready + 'd)' }),
          S.h('span', { text: 'Peak Window (' + fresh.window.ready + '–' + fresh.window.peakEnd + 'd)' }),
          S.h('span', { text: 'Gentle Fade' })
        ),
        S.h('span', { style: 'font-size:12px;color:var(--ink-secondary)', text: fresh.detail })
      )
    );
    root.appendChild(part3);

    /* PART 4: Brew Physics Strategy & Cup Expectations */
    var expBars = (exObj && Array.isArray(exObj.bars) && exObj.bars.length) ? exObj.bars : [
      { label: 'Acidity',   level: roastKey.indexOf('light') >= 0 ? 4 : roastKey.indexOf('dark') >= 0 ? 2 : 3, text: roastKey.indexOf('light') >= 0 ? 'Vibrant citrus & orchard sparkle' : 'Smooth, low-sharpness balance' },
      { label: 'Sweetness', level: 4, text: 'Ripe caramel, cane sugar & fruit sweetness around 140 \u00B0F' },
      { label: 'Body',      level: procKey === 'natural' || procKey === 'wet-hulled' || roastKey.indexOf('dark') >= 0 ? 4 : 3, text: procKey === 'washed' ? 'Silky tea-clean clarity' : 'Plush, syrupy mouthfeel' }
    ];

    var simPreview = null;
    try {
      var core = (typeof window !== 'undefined' && window.BTCoreV6) ? window.BTCoreV6 : null;
      if (core && typeof core.synthesizeRecipe === 'function') {
        simPreview = core.synthesizeRecipe({ coffee: c, methodKey: (a.brew && a.brew.method) || 'v60', prefs: a.prefs });
      }
    } catch (_) {}

    var part4 = S.h('section', { class: 'bt-ce-card bt-facts-sec', id: 'bt-fpart-4' },
      S.h('div', { class: 'bt-ce-card-hd' },
        S.h('h3', { class: 'bt-ce-card-title' }, S.iconEl('refract-prism', { size: 18 }), S.h('span', { text: 'Part 4 · Brew Strategy & Cup Expectations' }))
      ),
      S.h('div', { style: 'display:flex;flex-direction:column;gap:6px' },
        expBars.map(function (b) {
          var pct = Math.max(20, Math.min(100, Math.round(((+b.level || 3) / 5) * 100)));
          return S.h('div', { class: 'bt-facts-exp-row' },
            S.h('b', { style: 'font-size:12.5px', text: b.label }),
            S.h('div', { style: 'display:flex;flex-direction:column;gap:3px' },
              S.h('div', { class: 'bt-facts-exp-track' }, S.h('i', { class: 'bt-facts-exp-fill', style: 'width:' + pct + '%' })),
              S.h('span', { style: 'font-size:12px;color:var(--ink-secondary)', text: (lens === 'scientist' && b.rule) ? b.rule : (b.text || b.line || '') })
            ),
            S.h('span', { class: 'bt-ce-bag-rem', text: (b.level || 3) + '/5' })
          );
        })
      ),
      S.h('div', { class: 'bt-ce-subwell' },
        S.h('span', { class: 'bt-ce-eyebrow', text: 'How Your Bag Shapes Step 3 Recipe' }),
        S.h('span', { style: 'font-size:12.5px;color:var(--ink-secondary);line-height:1.42', text: simPreview && simPreview.tempC
          ? (lens === 'scientist'
            ? ('Target Slurry: ' + Math.round(simPreview.tempC * 9 / 5 + 32) + ' \u00B0F · Target D50: ' + Math.round(simPreview.d50Um || 540) + ' µm · Ratio 1:' + (simPreview.ratio || 16.5))
            : ('Water Temp: ' + Math.round(simPreview.tempC * 9 / 5 + 32) + ' \u00B0F · Grind ~' + Math.round(simPreview.d50Um || 540) + ' µm · Brew Ratio 1:' + (simPreview.ratio || 16.5)))
          : (procGuide.brew + ' ' + roastGuide.brew) })
      ),
      S.h('div', { class: 'bt-facts-journey' },
        [
          ['1. Seed', c.varietal || 'Arabica'],
          ['2. Terroir', c.origin ? c.origin.split(',')[0] : 'Highland'],
          ['3. Mill', (c.process || 'washed').replace(/-/g, ' ')],
          ['4. Roast', (S.ROAST_STOPS.find(function (r) { return r.key === roastKey; }) || S.ROAST_STOPS[1]).label],
          ['5. Rest', fresh.label.split('·')[0].trim()],
          ['6. Cup', (a.brew && a.brew.method ? a.brew.method.toUpperCase() : 'Step 2 →')]
        ].map(function (st) {
          return S.h('div', { class: 'bt-ce-passport-cell' },
            S.h('span', { text: st[0] }),
            S.h('b', { text: st[1] })
          );
        })
      ),
      S.h('button', {
        type: 'button',
        class: 'bt-ce-cta-primary',
        onclick: function () {
          if (a.coffee && a.coffee.isBlend === true && !a.coffee._blendSummaryOn) {
            finalizeBlend(a.coffee);
            S.saveDraftSafe();
          }
          S.closeSheetSafe();
          S.navGo('method');
          S.rerenderSafe();
        }
      },
        S.h('span', { text: 'Continue to Choose Brewer →' }),
        S.iconEl('chevron-right', { size: 19 })
      )
    );
    root.appendChild(part4);

    return root;
  }

  function openCoffeeFactsSheet(coffeeOverride) {
    var a = S.getApp();
    if (a && a.coffee) flushPendingStep1Drafts(a.coffee);
    S.openSheetSafe('coffee-facts', coffeeOverride ? { coffee: coffeeOverride } : {}, { title: 'Facts in Four Parts · Bag X-Ray', detent: 'full' });
  }

  /* -------------------- 12. Sheet & Route Registrations + Public Exports -------------------- */
  S.registerSheetSafe('bag-capture', function (payload, host) {
    if (payload && payload.door === 'paste') {
      return buildAiPasteSheet(payload);
    }
    return renderStep1(host, { inSheet: true, payload: payload });
  }, { title: 'Add or Scan Coffee Bag', detent: 'full' });

  /* Alias `'capture-bag'` so existing callers in 02 & 07 open seamlessly */
  S.registerSheetSafe('capture-bag', function (payload, host) {
    if (payload && payload.door === 'paste') {
      return buildAiPasteSheet(payload);
    }
    return renderStep1(host, { inSheet: true, payload: payload });
  }, { title: 'Add or Scan Coffee Bag', detent: 'full' });

  S.registerSheetSafe('my-coffees', function (payload) {
    return buildMyCoffeesVault(payload);
  }, { title: 'My Coffees Vault', detent: 'full' });

  S.registerSheetSafe('ai-paste', function (payload) {
    return buildAiPasteSheet(payload);
  }, { title: 'Paste & Review AI Reply', detent: 'full' });

  S.registerSheetSafe('coffee-facts', function (payload) {
    return buildCoffeeFactsSheet(payload);
  }, { title: 'Facts in Four Parts · Bag X-Ray', detent: 'full' });

  S.registerSheetSafe('coffee-field-help', function (payload) {
    return buildCoffeeFieldHelpSheet(payload);
  }, { title: 'Coffee Field Guide', detent: 'half' });

  S.registerRouteSafe('coffee_facts', function (payload, ctx) {
    if (ctx && ctx.mount) {
      ctx.mount.textContent = '';
      ctx.mount.appendChild(buildCoffeeFactsSheet(payload));
      return;
    }
    openCoffeeFactsSheet();
  });

  S.registerRouteSafe('bean', function () {
    openMyCoffeesSheet();
  });

  var BTCoffeeEntry = {
    renderStep1: renderStep1,
    openPasteModal: openPasteModal,
    openMyCoffeesSheet: openMyCoffeesSheet,
    openCoffeeFactsSheet: openCoffeeFactsSheet,
    openCoffeeFieldHelp: openCoffeeFieldHelp,
    isFieldAnswered: isFieldAnswered,
    getFieldStatus: getFieldStatus,
    getMissingRequiredFields: getMissingRequiredFields,
    setFieldDontKnow: setFieldDontKnow,
    fillRemainingAsDontKnow: fillRemainingAsDontKnow,
    REQUIRED_FIELDS_7: REQUIRED_FIELDS_7,
    COFFEE_FIELD_HELP_DB: COFFEE_FIELD_HELP_DB,
    buildScanPromptV6: buildScanPromptV6Safe,
    parseScanReplyV6: parseScanReplyV6Safe,
    mapScanToReviewItemsV6: mapScanToReviewItemsV6,
    syncBagPriceToLedger: syncBagPriceToLedger,
    applySavedCoffee: applySavedCoffeeSelection,
    computeSmrkeFreshnessStatus: computeSmrkeFreshnessStatus,
    buildRoastCalendarControl: buildRoastCalendarControl,
    buildBagFlavorNotesWidget: buildBagFlavorNotesWidget,
    flushPendingStep1Drafts: flushPendingStep1Drafts,
    setBlendMode: setBlendMode,
    openPickBagB: openPickBagB,
    finalizeBlend: finalizeBlend,
    beginBlendEdit: beginBlendEdit,
    setBlendCoffeeB: setBlendCoffeeBFromRec,
    getBlendSummary: getBlendSummaryInfo,
    QUICK_ARCHETYPES_12: QUICK_ARCHETYPES_12
  };

  var BTMyCoffeesVault = {
    open: openMyCoffeesSheet,
    build: buildMyCoffeesVault,
    getUnifiedCoffees: S.buildUnifiedCoffeesSafe,
    applySavedCoffee: applySavedCoffeeSelection,
    applyFreshBagRollover: applyFreshBagRollover
  };

  if (typeof window !== 'undefined') {
    window.BTCoffeeEntry = BTCoffeeEntry;
    window.BTMyCoffeesVault = BTMyCoffeesVault;
  }
})();
