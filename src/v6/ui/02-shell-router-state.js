/* ==========================================================================
   BeanTelligence v6.2 — 02-shell-router-state.js
   DOM & SVG Hyperscript, Dual Independent Drafts + 3h Stale Reset,
   Experience Lens (Starter / Comfy / Scientist), Workflow & Tools Sheet,
   BTTimerAudio (Web Audio + SpeechSynthesis), 5-Step Brew Trail & Studio Aside
   ========================================================================== */

const SVG_NS = 'http://www.w3.org/2000/svg';
const SVG_TAGS = new Set([
  'svg', 'path', 'circle', 'rect', 'line', 'polyline', 'polygon', 'g',
  'defs', 'linearGradient', 'radialGradient', 'stop', 'text', 'tspan',
  'ellipse', 'symbol', 'use', 'mask', 'pattern', 'foreignObject'
]);

function escHtml(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function(c) {
    return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
  });
}

function $(id) {
  return typeof document !== 'undefined' ? document.getElementById(id) : null;
}

const kept = function() {
  const out = [];
  for (let i = 0; i < arguments.length; i++) {
    const v = arguments[i];
    if (v != null && v !== false) out.push(v);
  }
  return out;
};

function _appendKids(parent, item) {
  if (item == null || item === false || item === true) return;
  if (Array.isArray(item)) {
    for (let i = 0; i < item.length; i++) _appendKids(parent, item[i]);
    return;
  }
  if (typeof item === 'object') {
    if (item.nodeType) {
      parent.appendChild(item);
    }
    return;
  }
  if (typeof item === 'number') {
    if (!isFinite(item)) return;
    parent.appendChild(document.createTextNode(String(item)));
    return;
  }
  parent.appendChild(document.createTextNode(String(item)));
}

function h(tag, props) {
  const t = String(tag || 'div');
  const isSvg = SVG_TAGS.has(t);
  const el = isSvg ? document.createElementNS(SVG_NS, t) : document.createElement(t);

  if (props && typeof props === 'object') {
    for (const k in props) {
      if (!Object.prototype.hasOwnProperty.call(props, k)) continue;
      const v = props[k];
      if (v === false || v == null) continue;
      if (k === 'class' || k === 'className') {
        if (isSvg) el.setAttribute('class', String(v));
        else el.className = String(v);
      } else if (k === 'text') {
        el.textContent = (typeof v === 'number' && !isFinite(v)) ? '' : String(v);
      } else if (k === 'html' || k === 'innerHTML') {
        el.innerHTML = String(v);
      } else if (k === 'value' && !isSvg) {
        el.value = String(v);
      } else if (k === 'style' && typeof v === 'object') {
        for (const sk in v) {
          if (!Object.prototype.hasOwnProperty.call(v, sk)) continue;
          if (v[sk] != null) el.style.setProperty(sk.replace(/[A-Z]/g, function(m) { return '-' + m.toLowerCase(); }), String(v[sk]));
        }
      } else if (k === 'dataset' && typeof v === 'object') {
        for (const dk in v) {
          if (!Object.prototype.hasOwnProperty.call(v, dk)) continue;
          if (v[dk] != null && v[dk] !== false) el.dataset[dk] = String(v[dk]);
        }
      } else if (k.slice(0, 2) === 'on' && typeof v === 'function') {
        el.addEventListener(k.slice(2).toLowerCase(), v);
      } else if (v === true) {
        if (!isSvg && (k === 'disabled' || k === 'checked' || k === 'hidden' || k === 'selected' || k === 'readOnly')) {
          el[k] = true;
        } else {
          el.setAttribute(k, '');
        }
      } else {
        if (typeof v === 'number' && !isFinite(v)) continue;
        el.setAttribute(k, String(v));
      }
    }
  }

  for (let i = 2; i < arguments.length; i++) {
    _appendKids(el, arguments[i]);
  }
  return el;
}

function today() {
  const d = new Date();
  const p = function(n) { return String(n).padStart(2, '0'); };
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
}

function newId() {
  try {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  } catch (e) {}
  return 'c-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
}

const fmt2 = function(n) {
  const v = +n;
  return isFinite(v) ? (Math.round(v * 100) / 100).toFixed(2) : '0.00';
};

const fmtScore = function(v, kind) {
  const n = +v;
  if (!isFinite(n)) return '0.0';
  return (kind === 'sca_5cup' || kind === 'cva_affective' || kind == null) ? fmt2(n) : (Math.round(n * 10) / 10).toFixed(1);
};

const qualityLabel = function(v) {
  return v >= 9 ? 'Outstanding' : v >= 8 ? 'Excellent' : v >= 7 ? 'Very good' : 'Good';
};

/* ==================== DUAL INDEPENDENT DRAFTS & 3-HOUR STALE RESET ==================== */
const _SHELL_DRAFT_KEY = 'brew-and-cup-draft-v1';
const _SHELL_SHOP_DRAFT_KEY = 'brew-and-cup-shopdraft-v1';
const _SHELL_PREFS_MIRROR_KEY = 'brew-and-cup-prefs-mirror-v1';
const DRAFT_STALE_MS = 3 * 3600 * 1000;

const VALID_BREW_STEPS = ['beans', 'gear', 'recipe', 'timer', 'review', 'adjust'];
const TRAIL_STEPS = [
  { key: 'beans',  num: '1', label: 'Beans' },
  { key: 'gear',   num: '2', label: 'Gear' },
  { key: 'recipe', num: '3', label: 'Recipe' },
  { key: 'timer',  num: '4', label: 'Timer' },
  { key: 'review', num: '5', label: 'Review' },
  { key: 'adjust', num: '6', label: 'Adjust' }
];

function normalizeBrewStep(step) {
  const s = String(step || '').trim().toLowerCase();
  if (s === 'door' || s === 'start' || s === 'coffee' || s === 'beans') return 'beans';
  if (s === 'method' || s === 'brewer' || s === 'gear') return 'gear';
  if (s === 'brew' || s === 'recipe' || s === 'ready' || s === 'change') return 'recipe';
  if (s === 'timer') return 'timer';
  if (s === 'taste' || s === 'tasting' || s === 'cup' || s === 'cupping' || s === 'flavor' || s === 'review') return 'review';
  if (s === 'perfect' || s === 'dial' || s === 'fix' || s === 'adjust') return 'adjust';
  return VALID_BREW_STEPS.indexOf(s) >= 0 ? s : 'beans';
}

function _blankShopDraft() {
  return {
    on: false,
    step: 'shop',
    mode: 'pick',
    pickKey: '',
    name: '',
    shop: '',
    country: 'United States',
    region: '',
    city: '',
    from: '',
    kind: '',
    drink: '',
    menu: '',
    temp: '',
    size: '',
    amount: '',
    unit: 'oz',
    price: '',
    sym: '$',
    face: '',
    beans: 0,
    rating: 0,
    again: '',
    worth: '',
    notes: '',
    date: '',
    saved: '',
    at: 0,
    milk: '',
    shots: 0,
    flavor: '',
    how: '',
    strength: '',
    sweet: ''
  };
}

function _defaultToolModes() {
  if (typeof setupToolModesDefaults === 'function') return setupToolModesDefaults();
  return { scale: 'optional', refractometer: 'optional', agtron: 'optional', psd: 'optional', water: 'always', brewersFilter: 'all' };
}

function _defaultGear() {
  if (typeof setupDefaults === 'function') {
    try {
      const sg = setupDefaults().gear;
      if (sg && typeof sg === 'object') {
        if (sg.brewerMaterial == null) sg.brewerMaterial = 'plastic';
        if (sg.preheat == null) sg.preheat = 'boiling_rinse';
        return sg;
      }
    } catch (e) {}
  }
  return {
    grinderKey: '', grinderName: '', grinderType: '', waterType: '', waterAlk: '', waterGH: '',
    filter: '', altitudeFt: '', waterProfileKey: '', kettle: '', scale: '', ownedBrewers: ['v60', 'aeropress', 'switch', 'espresso'],
    brewerMaterial: 'plastic', preheat: 'boiling_rinse',
    ble: { preferredBrand: 'auto', autoStart: true, autoTare: true, captureYield: true, difluidEnabled: true, omniD10Um: null, omniD50Um: null, omniD90Um: null, omniSpan: null, omniDial: '', rememberedDevices: [] }
  };
}

function _defaultCva() {
  if (typeof cvaFresh === 'function') {
    try { return cvaFresh(); } catch (e) {}
  }
  return {
    score: { fragrance: null, aroma: null, flavor: null, aftertaste: null, acidity: null, sweetness: null, mouthfeel: null, overall: null },
    intensity: { fr: 0, ar: 0, fl: 0, af: 0, ac: 0, sw: 0, mf: 0 },
    cata: [], nonUniform: 0, defective: 0, defectKind: '', sym: '', retasted: false
  };
}

function _defaultCaffeine() {
  if (typeof caffeineClean === 'function') {
    try { return caffeineClean(null); } catch (e) {}
  }
  return { wake: '07:00', bed: '23:00', sensitivity: 'typical', weightKg: 70, drinks: [] };
}

function syncCoffeeAliases(c) {
  if (!c || typeof c !== 'object') return c;
  if (c.bag_notes == null || c.bag_notes === '') {
    const fallbackNotes = c.notes || c.bagNotes || (Array.isArray(c.flavors) ? c.flavors.join(', ') : c.flavors) || '';
    if (fallbackNotes && c.bag_notes == null) c.bag_notes = String(fallbackNotes);
  }
  c.notes = c.bag_notes != null ? String(c.bag_notes) : '';
  if (c.id && !c.coffee_id) c.coffee_id = c.id;
  else if (c.coffee_id && !c.id) c.id = c.coffee_id;
  if (c.farm_or_station && !c.farm) c.farm = c.farm_or_station;
  else if (c.farm && !c.farm_or_station) c.farm_or_station = c.farm;
  if (c.bag_weight_g !== '' && c.bag_weight_g != null) c.bagWeightG = c.bag_weight_g;
  else if (c.bagWeightG !== '' && c.bagWeightG != null) c.bag_weight_g = c.bagWeightG;
  if (c.price !== '' && c.price != null) c.bagPrice = c.price;
  else if (c.bagPrice !== '' && c.bagPrice != null) c.price = c.bagPrice;
  if (c.bag_notes && !/^(unknown|unsure|not sure|don't know|dont know)$/i.test(String(c.bag_notes).trim())) {
    c.notesUnsure = '';
  }
  return c;
}

function newCoffee() {
  return {
    id: newId(), coffee_id: '', name: '', roaster: '', roaster_location: '',
    origin: '', region: '', farm: '', farm_or_station: '', producer: '', harvest_year: '',
    varietal: '', species: 'arabica', blend: '',
    roast: '', agtron: '', bean_agtron: '', ground_agtron: '', agtron_scale: 'gourmet', roast_delta: '',
    psd_d10_um: '', psd_d50_um: '', psd_d90_um: '', psd_span: '',
    process: '', process_sub: '', process_details: '', decaf: '', decaf_process: '',
    density: '', elevText: '', elevation_m: '',
    roast_date: '', is_frozen: '', frozen_date: '', freeze_days_offset: '', recommended_rest_days: '',
    bag_notes: '', notes: '', personal_note: '',
    scanned: '', scannedFrom: '', nameUnsure: '', roastUnsure: '', processUnsure: '', originUnsure: '',
    dateUnsure: '', roasterUnsure: '', elevUnsure: '', notesUnsure: '',
    roast_unknown: '', process_unknown: '', origin_unknown: '', elev_unknown: '',
    answered: '', varietalUnsure: '', provenanceLabel: '',
    roasterGuide: null,
    bag_weight_g: '', bagWeightG: '', remaining_g: '',
    price: '', bagPrice: '', currency: 'USD',
    isBlend: false, blendComponents: []
  };
}

/* ==================== v7.4 BLEND + GEAR THERMAL + RECIPE CONTEXT HELPERS ==================== */
const GEAR_BREWER_MATERIALS = [['plastic', 'Plastic'], ['ceramic', 'Ceramic'], ['glass', 'Glass'], ['metal', 'Metal']];
const GEAR_PREHEAT_HABITS = [['boiling_rinse', 'Boiling Rinse'], ['warm_rinse', 'Warm Rinse'], ['none', 'Cold / Dry']];

function _cleanBrewerMaterialKey(v) {
  const s = String(v == null ? '' : v).trim().toLowerCase();
  return GEAR_BREWER_MATERIALS.some(function(m) { return m[0] === s; }) ? s : 'plastic';
}

function _cleanPreheatKey(v) {
  const s = String(v == null ? '' : v).trim().toLowerCase();
  if (s === 'boiling' || s === 'boiling_rinse') return 'boiling_rinse';
  if (s === 'warm' || s === 'warm_rinse') return 'warm_rinse';
  if (s === 'none' || s === 'cold' || s === 'dry' || s === 'cold_dry' || s === 'unpreheated') return 'none';
  return 'boiling_rinse';
}

function _cleanPalateTargets(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const out = {};
  const allowed = {
    brightness: ['bright', 'balanced', 'smooth'],
    strength: ['light', 'medium', 'balanced', 'strong'],
    texture: ['clarity', 'balanced', 'body']
  };
  Object.keys(raw).slice(0, 12).forEach(function(k) {
    const v = raw[k];
    if (allowed[k]) {
      if (allowed[k].indexOf(v) >= 0) out[k] = v;
    } else if ((typeof v === 'string' && v.length <= 40) || (typeof v === 'number' && isFinite(v)) || typeof v === 'boolean') {
      out[String(k).slice(0, 24)] = v;
    }
  });
  return Object.keys(out).length ? out : null;
}

/* Ensure gear thermal habit keys exist on any prefs object (survives setupClean/cleanFullPrefs whitelists) */
function _ensureGearThermal(prefs, srcGear) {
  if (!prefs || typeof prefs !== 'object') return prefs;
  if (!prefs.gear || typeof prefs.gear !== 'object') prefs.gear = _defaultGear();
  const sg = (srcGear && typeof srcGear === 'object') ? srcGear : prefs.gear;
  prefs.gear.brewerMaterial = _cleanBrewerMaterialKey(sg.brewerMaterial != null ? sg.brewerMaterial : prefs.gear.brewerMaterial);
  prefs.gear.preheat = _cleanPreheatKey(sg.preheat != null ? sg.preheat : prefs.gear.preheat);
  return prefs;
}

function getGearThermal() {
  const g = (app && app.prefs && app.prefs.gear) || {};
  return { brewerMaterial: _cleanBrewerMaterialKey(g.brewerMaterial), preheat: _cleanPreheatKey(g.preheat) };
}

function _getCrossBagHistory() {
  try {
    if (typeof window !== 'undefined' && window.BTStorage && typeof window.BTStorage.getHistory === 'function') {
      const hObj = window.BTStorage.getHistory();
      if (Array.isArray(hObj)) return hObj;
      if (hObj && Array.isArray(hObj.objs)) return hObj.objs;
    }
  } catch (e) {}
  return [];
}

/* Single source for Step 3 synthesizeRecipe() context: palateTargets, cross-bag history, brewer thermal habit */
function getRecipeContext() {
  const th = getGearThermal();
  return {
    palateTargets: (app && app.prefs && app.prefs.palateTargets) ? Object.assign({}, app.prefs.palateTargets) : null,
    crossBagHistory: _getCrossBagHistory(),
    brewerMaterial: th.brewerMaterial,
    preheat: th.preheat,
    isBlend: !!(app && app.coffee && app.coffee.isBlend === true),
    blendComponents: (app && app.coffee && Array.isArray(app.coffee.blendComponents)) ? app.coffee.blendComponents.slice() : []
  };
}

/* Normalize persisted blend state (exactly 2 components, numeric weights) — drops broken blends to single */
function _normalizeBlendCoffee(c) {
  if (!c || typeof c !== 'object') return c;
  if (c.isBlend !== true) {
    c.isBlend = false;
    if (!Array.isArray(c.blendComponents)) c.blendComponents = [];
    return c;
  }
  const comps = Array.isArray(c.blendComponents) ? c.blendComponents.filter(function(x) { return x && typeof x === 'object'; }) : [];
  if (comps.length < 2) {
    if (comps.length === 1 && !c._blendSummaryOn) {
      c.blendComponents = comps;
      return c; /* Step 1 editing in progress (Coffee B not chosen yet) */
    }
    c.isBlend = false;
    c.blendComponents = [];
    return c;
  }
  comps.forEach(function(bc) {
    bc.weightG = (isFinite(+bc.weightG) && +bc.weightG > 0) ? Math.round(+bc.weightG * 10) / 10 : '';
    bc.ratioPct = (isFinite(+bc.ratioPct) && +bc.ratioPct > 0) ? Math.round(+bc.ratioPct) : '';
    bc.name = String(bc.name == null ? '' : bc.name).slice(0, 160);
  });
  c.blendComponents = comps;
  return c;
}

/* Leaving Step 1 with a 2-coffee blend: write combined blend identity (04 owns the logic) */
function _finalizeBlendIfLeavingCoffee(targetStep) {
  try {
    if (!app || !app.coffee || app.coffee.isBlend !== true) return;
    if (targetStep === 'coffee') return;
    if (typeof window !== 'undefined' && window.BTCoffeeEntry && typeof window.BTCoffeeEntry.finalizeBlend === 'function') {
      window.BTCoffeeEntry.finalizeBlend(app.coffee);
    }
  } catch (e) {}
}

function newApp() {
  const a = {
    screen: 'bar',
    activeTab: 'bar',
    brewStep: 'beans',
    focusFix: false,
    recipeLocked: false,
    staleResetNotice: false,
    justSavedTasting: null,
    tabSegments: { bar: 'counter', brew: 'studio', coffees: 'shelf', shop: 'cafes', tools: 'ey', menu: 'home', cellar: 'shelf', lab: 'ey', palate: 'dna', academy: 'curriculum' },
    routeSub: '',
    resume: '',
    cupFor: '',
    tastingMode: 'quick',
    timerSave: null,
    coffee: newCoffee(),
    shopDraft: _blankShopDraft(),
    brew: {
      method: 'xbloom', style: '', subMode: '', water: 0, dose: 0, yieldOut: 0, bypass: 0,
      grind_setting: '', grindStep: 0, grindUm: 0, grind_um: 0, tempF: 0, tempC: 0, tempComp: false, preheated: true, brewerMaterial: 'plastic',
      altitudeFt: null, ratio: 0, agitation: 'standard', technique: 'standard',
      pulseTaste: 'balanced', pulseStrength: '', ice: 0.4, paragonSphere: false,
      waterType: '', filter: '', filterType: '', coldStyle: '', coldWhere: '',
      grinderType: '', grinderKey: 'xbloom-studio', grindEdited: false, grindMethod: '', grinderName: 'xBloom Studio (48mm)',
      xbloomRpm: 80, waterAlk: '', waterGH: '', pourNotes: '', actualSecs: 0, actualFromTimer: false,
      machine: { drink: 'cappuccino', milk: 'whole', strength: 3, coffeeBar: 3, milkBar: 3, extraShot: false, preGround: false, cups: 1, profile: 'guest', temp: 'high', iceG: 150, ceramicStep: 5, sasShotsLeft: 0 },
      machineProfile: null
    },
    prefs: {
      waterUnit: 'g', coffeeUnit: 'g', tempUnit: 'F', elevUnit: 'm', theme: 'light', lamp: 'sunlit',
      scienceLens: 'hybrid', experienceLens: 'comfy', immersionBasis: 'liang',
      cupMode: '', coachTips: true, palateSeed: null, palateTargets: null, palateBias: null, toolModes: _defaultToolModes(),
      waterProfileKey: '', kettle: '', scale: '', ownedBrewers: ['v60', 'aeropress', 'switch', 'espresso'],
      seenCupHelp: false, seenTermHint: false, cupView: '', taste: 'cuppingfirst',
      timerAudioMode: 'voice', sound: 'voice', soundOff: false, uiClicks: true, voiceName: '', mascotMotion: 'on',
      coach: 'guide', level: 'comfortable',
      calib: {}, yieldCal: {}, caffeine: _defaultCaffeine(), roasterSites: {},
      brewerMaterials: {}, cryoTubes: [], pocketMicronCalib: null, philipsProfiles: {},
      gear: _defaultGear()
    },
    adjust: { grind: 0, ratio: 0, agit: '', tempC: 0 },
    gearOk: false,
    attempt: 0,
    dialMethod: '',
    dialNote: null,
    cupBrew: null,
    proto: { bowl: 150 },
    lastTotal: null,
    lastSymptom: '',
    lastReasons: []
  };
  if (typeof window !== 'undefined') window.__btPrefs = a.prefs;
  return a;
}

function newCup() {
  return {
    id: newId(),
    way: 'quick',
    mode: '',
    cupping_date: today(),
    otherNo: false,
    blindNotes: true,
    foilRevealed: false,
    goldenBellOn: false,
    excludeFromBayes: false,
    cooling: '',
    vesselType: 'ceramic',
    pad_xy: [0, 0],
    measuredTds: null,
    measuredEy: null,
    cva: _defaultCva(),
    desc: { fragrance: 0, aroma: 0, flavor: 0, aftertaste: 0, acidity: 3, sweetness: 4, body: 3, bitterness: 2, astringency: 1, clarity: 4 },
    vials: [],
    words: { fragrance_aroma: [], flavor: [], aftertaste: [], acidity: [], body: [] },
    kit: [],
    general_notes: '',
    stars: 0,
    quick: { make: '', sym: '', areas: {}, liked: [], notLiked: [] },
    vs: { acidity: '', body: '', sweetness: '' }
  };
}

let app = newApp();
let state = newCup();
const refreshers = [];
let draftAt = Date.now();
let _draftTimer = null;

/* In-App Navigation History Stack (max 30 entries) + Pre-Mutation Committed Snapshot */
const _NAV_HISTORY_MAX = 30;
const _navHistoryStack = [];
let _lastCommittedNav = null;
let _suppressHistoryPush = false;

function normalizeTheme(t) {
  return (t === 'light' || t === 'dark' || t === 'system') ? t : 'light';
}

function normalizeLamp(l) {
  return l === 'evening' ? 'evening' : 'sunlit';
}

function resolvedTheme(t) {
  const m = normalizeTheme(t);
  if (m === 'system') {
    try {
      return (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
    } catch (e) {
      return 'light';
    }
  }
  return m;
}

let _themeMediaBound = false;
function _bindSystemThemeWatcher() {
  if (_themeMediaBound || typeof window === 'undefined' || !window.matchMedia) return;
  _themeMediaBound = true;
  try {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = function() {
      if (app && app.prefs && normalizeTheme(app.prefs.theme) === 'system') {
        applyTheme('system');
        if (typeof paintChrome === 'function') paintChrome();
        if (typeof paintStudioAside === 'function') paintStudioAside();
      }
    };
    if (typeof mq.addEventListener === 'function') mq.addEventListener('change', onChange);
    else if (typeof mq.addListener === 'function') mq.addListener(onChange);
  } catch (e) {}
}

function applyTheme(t) {
  _bindSystemThemeWatcher();
  const pref = normalizeTheme(t);
  const actual = resolvedTheme(pref);
  const lampVal = actual === 'dark' ? 'evening' : 'sunlit';
  if (app && app.prefs) {
    app.prefs.lamp = lampVal;
  }
  if (typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.setAttribute('data-theme', actual);
    document.documentElement.setAttribute('data-lamp', lampVal);
  }
  const ml = $('metaThemeLight');
  const md = $('metaThemeDark');
  if (ml && md) {
    if (pref === 'light') {
      ml.removeAttribute('media'); ml.setAttribute('content', '#FAF6F0');
      md.setAttribute('media', 'not all'); md.setAttribute('content', '#FAF6F0');
    } else if (pref === 'dark') {
      md.removeAttribute('media'); md.setAttribute('content', '#16110E');
      ml.setAttribute('media', 'not all'); ml.setAttribute('content', '#16110E');
    } else {
      ml.setAttribute('media', '(prefers-color-scheme: light)'); ml.setAttribute('content', '#FAF6F0');
      md.setAttribute('media', '(prefers-color-scheme: dark)'); md.setAttribute('content', '#16110E');
    }
  }
  try {
    if (typeof window !== 'undefined' && window.BTPlatform && window.BTPlatform.theme && typeof window.BTPlatform.theme.sync === 'function') {
      window.BTPlatform.theme.sync(actual);
    }
  } catch (e) {}
}

function toggleLamp() {
  const curActual = resolvedTheme(app && app.prefs && app.prefs.theme);
  const nextTheme = curActual === 'dark' ? 'light' : 'dark';
  const nextLamp = nextTheme === 'dark' ? 'evening' : 'sunlit';
  if (app && app.prefs) {
    app.prefs.theme = nextTheme;
    app.prefs.lamp = nextLamp;
  }
  applyTheme(nextTheme);
  writePrefsMirror();
  scheduleDraft();
  if (typeof BTAudio !== 'undefined' && BTAudio && typeof BTAudio.playUiClick === 'function') {
    BTAudio.playUiClick();
  }
  if (typeof paintChrome === 'function') paintChrome();
  return nextLamp;
}

/* ==================== EXPERIENCE LENS NORMALIZATION (ROUND-TRIP SAFE) ==================== */
function normalizeExperienceLevel(m) {
  if (m === true) return 'scientist';
  const s = typeof m === 'string' ? m.trim().toLowerCase() : m;
  if (s === 'scientist' || s === 'xray' || s === 'lab' || s === 'expert' || s === 'on') return 'scientist';
  if (s === 'starter' || s === 'surface' || s === 'new' || s === 'simple') return 'starter';
  if (s === 'comfy' || s === 'hybrid' || s === 'comfortable' || s === 'barista') return 'comfy';
  return 'comfy';
}

function normalizeScienceLens(m) {
  const lvl = normalizeExperienceLevel(m);
  if (lvl === 'scientist') return 'xray';
  if (lvl === 'starter') return 'surface';
  return 'hybrid';
}

function normalizeTimerAudioMode(m) {
  const s = String(m == null ? '' : m).trim().toLowerCase();
  if (s === 'silent' || s === 'off' || s === 'mute' || s === 'muted') return 'silent';
  if (s === 'chimes' || s === 'chime' || s === 'beep' || s === 'pips') return 'chimes';
  if (s === 'concise' || s === 'short' || s === '6am' || s === '6-am' || s === 'brief') return 'concise';
  return 'voice';
}

function hydratePrefsInto(dst, sp) {
  if (!sp || typeof sp !== 'object') return;
  if (typeof sp.waterUnit === 'string' && sp.waterUnit.length <= 10) dst.waterUnit = sp.waterUnit;
  if (typeof sp.coffeeUnit === 'string' && sp.coffeeUnit.length <= 10) dst.coffeeUnit = sp.coffeeUnit;
  if (sp.tempUnit === 'C' || sp.tempUnit === 'F') dst.tempUnit = 'F';
  if (sp.elevUnit === 'm' || sp.elevUnit === 'ft') dst.elevUnit = sp.elevUnit;
  if (sp.theme) dst.theme = normalizeTheme(sp.theme);
  if (sp.lamp === 'sunlit' || sp.lamp === 'evening') {
    dst.lamp = sp.lamp;
    if (!sp.theme) dst.theme = sp.lamp === 'evening' ? 'dark' : 'light';
  } else {
    dst.lamp = resolvedTheme(dst.theme) === 'dark' ? 'evening' : 'sunlit';
  }

  /* Round-trip safe Experience Lens hydration across scienceLens, experienceLens & level */
  let resolvedLvl = '';
  if (sp.experienceLens === 'starter' || sp.experienceLens === 'comfy' || sp.experienceLens === 'scientist') {
    resolvedLvl = sp.experienceLens;
  } else if (typeof sp.scienceLens === 'string' && sp.scienceLens.trim() !== '') {
    resolvedLvl = normalizeExperienceLevel(sp.scienceLens);
  } else if (sp.scienceLens === true) {
    resolvedLvl = 'scientist';
  } else if (sp.level === 'new') {
    resolvedLvl = 'starter';
  } else if (sp.level === 'expert') {
    resolvedLvl = 'scientist';
  } else if (sp.level === 'comfortable') {
    resolvedLvl = 'comfy';
  }
  if (resolvedLvl) {
    dst.experienceLens = resolvedLvl;
    dst.scienceLens = normalizeScienceLens(resolvedLvl);
    dst.level = resolvedLvl === 'scientist' ? 'expert' : (resolvedLvl === 'starter' ? 'new' : 'comfortable');
  }

  if (sp.immersionBasis === 'liang' || sp.immersionBasis === 'gagne') dst.immersionBasis = sp.immersionBasis;
  if (['', 'quick', 'guided', 'cva'].indexOf(sp.cupMode) >= 0) dst.cupMode = sp.cupMode;
  if (typeof sp.coachTips === 'boolean') dst.coachTips = sp.coachTips;
  if (sp.palateSeed && typeof sp.palateSeed === 'object' && !Array.isArray(sp.palateSeed)) dst.palateSeed = sp.palateSeed;
  if (sp.palateTargets && typeof sp.palateTargets === 'object' && !Array.isArray(sp.palateTargets)) dst.palateTargets = Object.assign({}, sp.palateTargets);
  if (sp.palateBias && typeof sp.palateBias === 'object' && !Array.isArray(sp.palateBias)) dst.palateBias = Object.assign({}, sp.palateBias);
  if (typeof sp.waterProfileKey === 'string') dst.waterProfileKey = sp.waterProfileKey.slice(0, 40);
  if (typeof sp.kettle === 'string') dst.kettle = sp.kettle.slice(0, 80);
  if (typeof sp.scale === 'string') dst.scale = sp.scale.slice(0, 80);
  if (Array.isArray(sp.ownedBrewers)) dst.ownedBrewers = sp.ownedBrewers.filter(function(x) { return typeof x === 'string'; }).slice(0, 24);
  if (typeof sp.seenCupHelp === 'boolean') dst.seenCupHelp = sp.seenCupHelp;
  if (typeof sp.seenTermHint === 'boolean') dst.seenTermHint = sp.seenTermHint;
  if (sp.cupView === 'compact' || sp.cupView === 'full') dst.cupView = sp.cupView;
  if (sp.taste === 'quickonly' || sp.taste === 'cuppingfirst') dst.taste = sp.taste;
  if (sp.mascotMotion === 'on' || sp.mascotMotion === 'off') dst.mascotMotion = sp.mascotMotion;
  if (typeof sp.voiceName === 'string') dst.voiceName = sp.voiceName.slice(0, 120);
  if (typeof sp.uiClicks === 'boolean') dst.uiClicks = sp.uiClicks;

  /* Round-trip safe Timer Audio Mode hydration */
  if (typeof sp.timerAudioMode === 'string' && sp.timerAudioMode.trim()) {
    dst.timerAudioMode = normalizeTimerAudioMode(sp.timerAudioMode);
  } else if (sp.soundOff === true || sp.sound === 'off') {
    dst.timerAudioMode = 'silent';
  } else if (sp.sound === 'chime' || sp.sound === 'chimes') {
    dst.timerAudioMode = 'chimes';
  } else if (sp.sound === 'concise') {
    dst.timerAudioMode = 'concise';
  } else if (sp.sound === 'voice') {
    dst.timerAudioMode = 'voice';
  }
  dst.sound = dst.timerAudioMode === 'silent' ? 'off' : (dst.timerAudioMode === 'chimes' ? 'chime' : (dst.timerAudioMode === 'concise' ? 'concise' : 'voice'));
  dst.soundOff = dst.timerAudioMode === 'silent';

  if (['guide', 'steps'].indexOf(sp.coach) >= 0) dst.coach = sp.coach;
  if (sp.calib && typeof sp.calib === 'object') dst.calib = typeof calibClean === 'function' ? calibClean(sp.calib) : sp.calib;
  if (sp.yieldCal && typeof sp.yieldCal === 'object') dst.yieldCal = typeof yieldClean === 'function' ? yieldClean(sp.yieldCal) : sp.yieldCal;
  if (sp.caffeine && typeof sp.caffeine === 'object') dst.caffeine = typeof caffeineClean === 'function' ? caffeineClean(sp.caffeine) : Object.assign(_defaultCaffeine(), sp.caffeine);
  if (sp.toolModes && typeof sp.toolModes === 'object') {
    dst.toolModes = typeof cleanToolModes === 'function' ? cleanToolModes(sp.toolModes) : Object.assign(_defaultToolModes(), sp.toolModes);
  }
  if (sp.gear && typeof sp.gear === 'object') {
    if (typeof setupClean === 'function') {
      try {
        const cleaned = setupClean({ gear: sp.gear }, typeof setupCtx === 'function' ? setupCtx() : {});
        if (cleaned && cleaned.gear) dst.gear = cleaned.gear;
      } catch (e) {
        dst.gear = Object.assign(_defaultGear(), sp.gear);
      }
    } else {
      dst.gear = Object.assign(_defaultGear(), sp.gear);
    }
  }
  _ensureGearThermal(dst, (sp.gear && typeof sp.gear === 'object') ? sp.gear : null);
  if (sp.palateTargets && typeof sp.palateTargets === 'object' && !Array.isArray(sp.palateTargets)) {
    const cpt = _cleanPalateTargets(sp.palateTargets);
    if (cpt) dst.palateTargets = cpt;
  }
  if (sp.roasterSites && typeof sp.roasterSites === 'object' && !Array.isArray(sp.roasterSites)) dst.roasterSites = Object.assign({}, sp.roasterSites);
  if (sp.brewerMaterials && typeof sp.brewerMaterials === 'object') dst.brewerMaterials = Object.assign({}, sp.brewerMaterials);
  if (Array.isArray(sp.cryoTubes)) dst.cryoTubes = sp.cryoTubes.slice(0, 64);
  if (sp.pocketMicronCalib && typeof sp.pocketMicronCalib === 'object') dst.pocketMicronCalib = sp.pocketMicronCalib;
  if (sp.philipsProfiles && typeof sp.philipsProfiles === 'object') dst.philipsProfiles = Object.assign({}, sp.philipsProfiles);
}

/* ==================== ISOLATED CAFE SHOP DRAFT HELPERS ==================== */
function _shellLoadShopDraft() {
  let sd = _blankShopDraft();
  try {
    if (typeof window !== 'undefined' && window.BTStorage && typeof window.BTStorage.loadShopDraft === 'function') {
      const vaultSd = window.BTStorage.loadShopDraft();
      if (vaultSd && typeof vaultSd === 'object' && vaultSd.on) {
        sd = Object.assign(sd, vaultSd, { on: true });
      }
    } else if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(_SHELL_SHOP_DRAFT_KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      if (parsed && typeof parsed === 'object' && parsed.on !== false) {
        sd = Object.assign(sd, parsed, { on: true });
      }
    }
  } catch (e) {}
  if (sd.shop && !sd.name) sd.name = sd.shop;
  if (sd.name && !sd.shop) sd.shop = sd.name;
  if (sd.drink && !sd.kind) sd.kind = sd.drink;
  if (sd.kind && !sd.drink) sd.drink = sd.kind;
  if (app) app.shopDraft = sd;
  return sd;
}

function saveShopDraft(nextDraft) {
  const base = (app && app.shopDraft && typeof app.shopDraft === 'object') ? app.shopDraft : _blankShopDraft();
  const merged = Object.assign(_blankShopDraft(), base, (nextDraft && typeof nextDraft === 'object') ? nextDraft : {});
  if (merged.shop && !merged.name) merged.name = merged.shop;
  if (merged.name && !merged.shop) merged.shop = merged.name;
  if (merged.drink && !merged.kind) merged.kind = merged.drink;
  if (merged.kind && !merged.drink) merged.drink = merged.kind;
  merged.on = (nextDraft && nextDraft.on === false) ? false : true;
  merged.at = Date.now();

  if (app) app.shopDraft = merged;
  try {
    if (typeof window !== 'undefined' && window.BTStorage && typeof window.BTStorage.saveShopDraft === 'function') {
      window.BTStorage.saveShopDraft(merged);
    } else if (typeof localStorage !== 'undefined') {
      if (merged.on) localStorage.setItem(_SHELL_SHOP_DRAFT_KEY, JSON.stringify(merged));
      else localStorage.removeItem(_SHELL_SHOP_DRAFT_KEY);
    }
  } catch (e) {}
  paintStudioAside();
  return merged;
}

function resetShopDraft() {
  const blank = _blankShopDraft();
  blank.on = false;
  if (app) app.shopDraft = blank;
  try {
    if (typeof window !== 'undefined' && window.BTStorage && typeof window.BTStorage.saveShopDraft === 'function') {
      window.BTStorage.saveShopDraft(blank);
    }
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(_SHELL_SHOP_DRAFT_KEY);
    }
  } catch (e) {}
  paintStudioAside();
  return blank;
}

/* ==================== HOME BREW DRAFT + 3-HOUR STALE RESET ==================== */
function loadDraft() {
  let restored = false;
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(_SHELL_DRAFT_KEY) : null;
    const d = raw ? JSON.parse(raw) : null;
    if (d && d.app && typeof d.app === 'object') {
      const a = newApp();
      const src = d.app;
      if (src.coffee && typeof src.coffee === 'object') {
        Object.keys(src.coffee).forEach(function(k) {
          const val = src.coffee[k];
          if (val == null) return;
          if (k === 'roasterGuide' && typeof val === 'object') {
            try { a.coffee.roasterGuide = JSON.parse(JSON.stringify(val)); } catch (e) { a.coffee.roasterGuide = Object.assign({}, val); }
          } else if (Array.isArray(val)) {
            a.coffee[k] = val.slice();
          } else if (typeof val === 'object') {
            try { a.coffee[k] = JSON.parse(JSON.stringify(val)); } catch (e) { a.coffee[k] = Object.assign({}, val); }
          } else if (typeof val === 'number') {
            if (isFinite(val)) a.coffee[k] = val;
          } else if (typeof val === 'boolean') {
            a.coffee[k] = val;
          } else if (typeof val === 'string') {
            a.coffee[k] = val.slice(0, 2000);
          }
        });
        if (!a.coffee.bag_notes && (a.coffee.notes || a.coffee.bagNotes || (Array.isArray(a.coffee.flavors) && a.coffee.flavors.length))) {
          a.coffee.bag_notes = Array.isArray(a.coffee.flavors) ? a.coffee.flavors.join(', ') : String(a.coffee.notes || a.coffee.bagNotes || '');
        }
        syncCoffeeAliases(a.coffee);
        _normalizeBlendCoffee(a.coffee);
      }
      if (src.brew && typeof src.brew === 'object') {
        Object.assign(a.brew, src.brew);
        if (src.brew.machine && typeof src.brew.machine === 'object') {
          a.brew.machine = Object.assign(newApp().brew.machine, src.brew.machine);
        }
        a.brew.water = +src.brew.water > 0 ? +src.brew.water : a.brew.water;
        a.brew.dose = +src.brew.dose > 0 ? +src.brew.dose : a.brew.dose;
        if (+a.brew.grind_um > 0 && !(+a.brew.grindUm > 0)) a.brew.grindUm = +a.brew.grind_um;
        if (+a.brew.grindUm > 0 && !(+a.brew.grind_um > 0)) a.brew.grind_um = +a.brew.grindUm;
        if (!(+a.brew.tempC > 0) && +a.brew.tempF > 0) a.brew.tempC = Math.round(((+a.brew.tempF - 32) * 5 / 9) * 2) / 2;
        if (!a.brew.method) a.brew.method = 'v60';
      }
      if (src.prefs) hydratePrefsInto(a.prefs, src.prefs);
      if (src.adjust && typeof src.adjust === 'object') {
        a.adjust = {
          grind: +src.adjust.grind || 0,
          ratio: +src.adjust.ratio || 0,
          agit: ['gentle', 'active'].indexOf(src.adjust.agit) >= 0 ? src.adjust.agit : '',
          tempC: +src.adjust.tempC || 0
        };
      }
      a.attempt = +src.attempt || 0;
      a.freshCoffeeMode = src.freshCoffeeMode === true;
      a.gearOk = src.gearOk === true;
      a.recipeLocked = src.recipeLocked === true;
      a.lockedMethod = typeof src.lockedMethod === 'string' ? src.lockedMethod : '';
      a.provenanceLabel = typeof src.provenanceLabel === 'string' ? src.provenanceLabel : '';
      a.focusFix = src.focusFix === true;
      a.dialMethod = typeof src.dialMethod === 'string' ? src.dialMethod : '';
      a.dialNote = (src.dialNote && typeof src.dialNote === 'object') ? src.dialNote : null;
      a.cupBrew = (src.cupBrew && typeof src.cupBrew === 'object') ? src.cupBrew : null;
      if (src.taste && typeof src.taste === 'object') {
        try { a.taste = JSON.parse(JSON.stringify(src.taste)); } catch (e) { a.taste = Object.assign({}, src.taste); }
      }
      if (src.proto && +src.proto.bowl > 0) a.proto = { bowl: +src.proto.bowl };
      if (typeof src.cupFor === 'string') a.cupFor = src.cupFor.slice(0, 80);
      if (typeof src.tastingMode === 'string') a.tastingMode = src.tastingMode;
      if (src.timerSave && typeof src.timerSave === 'object' && (src.timerSave.running || (+src.timerSave.elapsedS > 0 && !src.timerSave.stopped))) {
        a.timerSave = Object.assign({}, src.timerSave);
      }
      if (src.tabSegments && typeof src.tabSegments === 'object') {
        Object.assign(a.tabSegments, src.tabSegments);
      }
      if (a.timerSave && a.timerSave.running) {
        if (typeof src.activeTab === 'string' && TAB_DEFS[src.activeTab]) a.activeTab = src.activeTab;
        if (typeof src.screen === 'string' && src.screen) a.screen = src.screen;
        if (typeof src.brewStep === 'string' && src.brewStep) {
          a.brewStep = normalizeBrewStep(src.brewStep);
        } else if (a.activeTab === 'brew' && a.screen) {
          a.brewStep = normalizeBrewStep(a.screen);
        }
      } else {
        a.activeTab = 'bar';
        a.screen = 'bar';
        if (typeof src.brewStep === 'string' && src.brewStep) {
          a.brewStep = normalizeBrewStep(src.brewStep);
        }
      }
      if (typeof src.lastTotal === 'number' && isFinite(src.lastTotal)) a.lastTotal = src.lastTotal;
      if (typeof src.lastSymptom === 'string') a.lastSymptom = src.lastSymptom;
      if (Array.isArray(src.lastReasons)) a.lastReasons = src.lastReasons.slice(0, 6);

      const savedAt = (isFinite(+d.at) && +d.at > 0) ? +d.at : Date.now();
      draftAt = savedAt;

      /* 3-Hour Stale Draft Auto-Reset: reset brewStep while opening on Station 0 Bar */
      if ((Date.now() - savedAt) > DRAFT_STALE_MS) {
        if (normalizeBrewStep(a.brewStep) !== 'beans' || (a.activeTab === 'brew' && normalizeBrewStep(a.screen) !== 'beans')) {
          a.brewStep = 'beans';
          a.screen = 'bar';
          a.activeTab = 'bar';
          a.focusFix = false;
          a.timerSave = null;
          a.staleResetNotice = true;
        }
      }

      app = a;
      restored = true;

      const cupSrc = (d.cup && typeof d.cup === 'object') ? d.cup : ((d.state && typeof d.state === 'object') ? d.state : null);
      if (cupSrc) {
        const c = newCup();
        ['id', 'cupping_date', 'general_notes', 'mode', 'cooling', 'vesselType'].forEach(function(k) {
          if (typeof cupSrc[k] === 'string') c[k] = cupSrc[k];
        });
        if (typeof cupSrc.blindNotes === 'boolean') c.blindNotes = cupSrc.blindNotes;
        if (typeof cupSrc.foilRevealed === 'boolean') c.foilRevealed = cupSrc.foilRevealed;
        if (typeof cupSrc.goldenBellOn === 'boolean') c.goldenBellOn = cupSrc.goldenBellOn;
        if (typeof cupSrc.excludeFromBayes === 'boolean') c.excludeFromBayes = cupSrc.excludeFromBayes;
        c.way = cupSrc.way === 'cup' ? 'cup' : cupSrc.way === 'guided' ? 'guided' : 'quick';
        c.stars = isFinite(+cupSrc.stars) ? Math.max(0, Math.min(5, Math.round(+cupSrc.stars * 4) / 4)) : 0;
        if (Array.isArray(cupSrc.pad_xy) && cupSrc.pad_xy.length === 2 && isFinite(+cupSrc.pad_xy[0]) && isFinite(+cupSrc.pad_xy[1])) {
          c.pad_xy = [Math.max(-1, Math.min(1, +cupSrc.pad_xy[0])), Math.max(-1, Math.min(1, +cupSrc.pad_xy[1]))];
        }
        if (isFinite(+cupSrc.measuredTds) && +cupSrc.measuredTds > 0) c.measuredTds = +cupSrc.measuredTds;
        if (isFinite(+cupSrc.measuredEy) && +cupSrc.measuredEy > 0) c.measuredEy = +cupSrc.measuredEy;
        if (cupSrc.desc && typeof cupSrc.desc === 'object') {
          Object.keys(c.desc).forEach(function(k) {
            const v = +cupSrc.desc[k];
            if (isFinite(v) && v >= 0 && v <= 15) c.desc[k] = v;
          });
        }
        if (cupSrc.vs && typeof cupSrc.vs === 'object') Object.assign(c.vs, cupSrc.vs);
        if (cupSrc.quick && typeof cupSrc.quick === 'object') {
          c.quick.make = typeof cupSrc.quick.make === 'string' ? cupSrc.quick.make : '';
          c.quick.sym = typeof cupSrc.quick.sym === 'string' ? cupSrc.quick.sym : '';
          if (cupSrc.quick.areas && typeof cupSrc.quick.areas === 'object') Object.assign(c.quick.areas, cupSrc.quick.areas);
          if (Array.isArray(cupSrc.quick.liked)) c.quick.liked = cupSrc.quick.liked.filter(function(x) { return typeof x === 'string'; });
          if (Array.isArray(cupSrc.quick.notLiked)) c.quick.notLiked = cupSrc.quick.notLiked.filter(function(x) { return typeof x === 'string'; });
        }
        if (Array.isArray(cupSrc.vials)) c.vials = cupSrc.vials.filter(function(x) { return typeof x === 'string'; });
        if (cupSrc.words && typeof cupSrc.words === 'object') {
          ['fragrance_aroma', 'flavor', 'aftertaste', 'acidity', 'body'].forEach(function(k) {
            if (Array.isArray(cupSrc.words[k])) c.words[k] = cupSrc.words[k].filter(function(x) { return typeof x === 'string'; }).slice(0, 30);
          });
        }
        if (Array.isArray(cupSrc.kit)) c.kit = cupSrc.kit.filter(function(n) { return Number.isInteger(n) && n >= 1 && n <= 36; });
        if (cupSrc.cva && typeof cupSrc.cva === 'object') {
          c.cva = typeof cvaClean === 'function' ? cvaClean(cupSrc.cva) : Object.assign(_defaultCva(), cupSrc.cva);
        }
        state = c;
      }
    }
  } catch (e) {}

  /* Always overlay PREFS_MIRROR_KEY if present so explicit lens/audio prefs survive across fresh drafts */
  try {
    const mRaw = typeof localStorage !== 'undefined' ? localStorage.getItem(_SHELL_PREFS_MIRROR_KEY) : null;
    if (mRaw) {
      const parsedMirror = JSON.parse(mRaw);
      if (!restored) {
        hydratePrefsInto(app.prefs, parsedMirror);
      } else if (parsedMirror && typeof parsedMirror === 'object') {
        if (parsedMirror.experienceLens || parsedMirror.scienceLens || parsedMirror.level || parsedMirror.taste || parsedMirror.timerAudioMode || parsedMirror.mascotMotion || parsedMirror.theme || parsedMirror.voiceName) {
          hydratePrefsInto(app.prefs, {
            experienceLens: parsedMirror.experienceLens,
            scienceLens: parsedMirror.scienceLens,
            level: parsedMirror.level,
            taste: parsedMirror.taste,
            theme: parsedMirror.theme,
            timerAudioMode: parsedMirror.timerAudioMode,
            sound: parsedMirror.sound,
            soundOff: parsedMirror.soundOff,
            mascotMotion: parsedMirror.mascotMotion,
            voiceName: parsedMirror.voiceName
          });
        }
        /* v7.4: overlay mirrored palate targets when the draft lacks them */
        if (!app.prefs.palateTargets && parsedMirror.palateTargets) {
          const mpt = _cleanPalateTargets(parsedMirror.palateTargets);
          if (mpt) app.prefs.palateTargets = mpt;
        }
      }
    }
  } catch (e) {}

  /* Hydrate Cafe Shop Draft 100% independently */
  _shellLoadShopDraft();
  _ensureGearThermal(app.prefs);
  if (app.coffee) _normalizeBlendCoffee(app.coffee);
  _navHistoryStack.length = 0;
  _lastCommittedNav = null;

  if (typeof window !== 'undefined') {
    window.__btPrefs = app.prefs;
    window.__btApp = app;
    window.__btState = state;
  }
  applyTheme(app.prefs.theme);
  BTScienceLens.applyDom(app.prefs.scienceLens);
  _applyDifficultyDom();
  _applyMascotMotionDom();
  _syncToolModeDom();
}

function writePrefsMirror() {
  if (!app || !app.prefs) return;
  try {
    let payload = Object.assign({}, app.prefs);
    if (typeof window !== 'undefined' && window.BTStorage && typeof window.BTStorage.cleanFullPrefs === 'function') {
      payload = Object.assign(
        {},
        window.BTStorage.cleanFullPrefs(app.prefs),
        {
          scienceLens: normalizeScienceLens(app.prefs.experienceLens || app.prefs.scienceLens),
          experienceLens: normalizeExperienceLevel(app.prefs.experienceLens || app.prefs.scienceLens),
          level: app.prefs.level,
          taste: app.prefs.taste || 'cuppingfirst',
          theme: normalizeTheme(app.prefs.theme),
          lamp: normalizeLamp(app.prefs.lamp),
          timerAudioMode: normalizeTimerAudioMode(app.prefs.timerAudioMode),
          sound: app.prefs.sound,
          soundOff: !!app.prefs.soundOff,
          mascotMotion: app.prefs.mascotMotion === 'off' ? 'off' : 'on',
          voiceName: typeof app.prefs.voiceName === 'string' ? app.prefs.voiceName : ''
        }
      );
    }
    /* v7.4: keep gear thermal habit + palate targets even if storage sanitizer whitelists them away */
    const th = getGearThermal();
    payload.gear = Object.assign({}, payload.gear || app.prefs.gear || {}, { brewerMaterial: th.brewerMaterial, preheat: th.preheat });
    if (app.prefs.palateTargets && typeof app.prefs.palateTargets === 'object') payload.palateTargets = Object.assign({}, app.prefs.palateTargets);
    localStorage.setItem(_SHELL_PREFS_MIRROR_KEY, JSON.stringify(payload));
  } catch (e) {}
}

let _draftDirty = false;

function writeDraftStores() {
  try {
    if (app && app.coffee) syncCoffeeAliases(app.coffee);
    /* Exclude shopDraft & ephemeral justSavedTasting from Home Draft JSON so drafts stay isolated */
    const homeAppCopy = Object.assign({}, app);
    delete homeAppCopy.shopDraft;
    delete homeAppCopy.justSavedTasting;
    localStorage.setItem(_SHELL_DRAFT_KEY, JSON.stringify({ app: homeAppCopy, cup: state, state: state, at: draftAt }));
  } catch (e) {}
  writePrefsMirror();
  _draftDirty = false;
  if (typeof window !== 'undefined') {
    window.__btPrefs = app.prefs;
    window.__btApp = app;
    window.__btState = state;
  }
}

function scheduleDraft() {
  if (app && app.coffee) syncCoffeeAliases(app.coffee);
  _draftDirty = true;
  draftAt = Date.now();
  clearTimeout(_draftTimer);
  _draftTimer = setTimeout(function() {
    _draftTimer = null;
    writeDraftStores();
  }, 200);
}

function flushDraft() {
  if (!_draftDirty && !_draftTimer) return;
  clearTimeout(_draftTimer);
  _draftTimer = null;
  writeDraftStores();
}

function refreshAll() {
  for (let i = 0; i < refreshers.length; i++) {
    try { refreshers[i](); } catch (e) {}
  }
  paintChrome();
  paintStudioAside();
}

function changed() {
  if (app && app.coffee) syncCoffeeAliases(app.coffee);
  refreshAll();
  scheduleDraft();
}

function resetAll(opts) {
  opts = opts || {};
  const prefs = app.prefs;
  const preservedShop = app.shopDraft;
  _navHistoryStack.length = 0;
  _lastCommittedNav = null;
  try {
    if (typeof window !== 'undefined' && window.BTBrewStudio && typeof window.BTBrewStudio.resetTimerSession === 'function') {
      window.BTBrewStudio.resetTimerSession();
    }
    if (typeof window !== 'undefined' && window.BTTasteStep && typeof window.BTTasteStep.resetSession === 'function') {
      window.BTTasteStep.resetSession();
    }
  } catch (e) {}
  app = newApp();
  app.prefs = prefs;
  app.freshCoffeeMode = opts.freshCoffeeMode !== false;
  if (opts.targetBrewStep) {
    app.brewStep = opts.targetBrewStep;
    app.screen = opts.targetBrewStep;
  }
  app.shopDraft = preservedShop || _blankShopDraft();
  state = newCup();
  applyTheme(app.prefs.theme);
  BTScienceLens.applyDom(app.prefs.scienceLens);
  _syncToolModeDom();
  render();
}

function freshAll(opts) {
  draftAt = Date.now();
  resetAll(opts);
  flushDraft();
}

/* ==================== BEHAVIORAL DIFFICULTY, CUPPING & MASCOT MOTION (v8.0) ==================== */
function _normalizeDifficulty(val) {
  const s = String(val || '').trim().toLowerCase();
  if (s === 'beginner' || s === 'starter' || s === 'new' || s === 'surface') return 'beginner';
  if (s === 'expert' || s === 'scientist' || s === 'xray' || s === 'lab') return 'expert';
  return 'moderate';
}

function getDifficulty() {
  const p = (app && app.prefs) || {};
  return _normalizeDifficulty(p.level || p.experienceLens || p.scienceLens || 'moderate');
}

function difficultyLabel(val) {
  const d = val ? _normalizeDifficulty(val) : getDifficulty();
  if (d === 'beginner') return 'Beginner';
  if (d === 'expert') return 'Expert';
  return 'Moderate';
}

function _applyDifficultyDom() {
  const d = getDifficulty();
  if (typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.setAttribute('data-difficulty', d);
  }
}

function setDifficulty(val, opts) {
  opts = opts || {};
  const d = _normalizeDifficulty(val);
  const expLens = d === 'beginner' ? 'starter' : (d === 'expert' ? 'scientist' : 'comfy');
  if (app && app.prefs) {
    app.prefs.level = d === 'beginner' ? 'new' : (d === 'expert' ? 'expert' : 'comfortable');
    app.prefs.experienceLens = expLens;
    app.prefs.scienceLens = d === 'beginner' ? 'surface' : (d === 'expert' ? 'xray' : 'hybrid');
  }
  _applyDifficultyDom();
  return BTScienceLens.setMode(expLens, opts);
}

function getCuppingSetting() {
  const p = (app && app.prefs) || {};
  return (p.taste === 'quickonly' || p.cupMode === 'quick') ? 'fast-only' : 'fast-and-cupping';
}

function setCuppingSetting(mode, opts) {
  opts = opts || {};
  const s = String(mode || '').trim().toLowerCase();
  const isFastOnly = s === 'fast-only' || s === 'fastonly' || s === 'quickonly' || s === 'quick';
  if (app && app.prefs) {
    app.prefs.taste = isFastOnly ? 'quickonly' : 'cuppingfirst';
    app.prefs.cupMode = isFastOnly ? 'quick' : '';
  }
  writePrefsMirror();
  scheduleDraft();
  if (!opts.noRender) render();
  return getCuppingSetting();
}

function getMascotMotion() {
  const p = (app && app.prefs) || {};
  return p.mascotMotion === 'off' ? 'off' : 'on';
}

function _applyMascotMotionDom() {
  const on = getMascotMotion() !== 'off';
  if (typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.setAttribute('data-mascot-motion', on ? 'on' : 'off');
  }
  try {
    if (typeof window !== 'undefined' && window.BTBeanjaminAnim && typeof window.BTBeanjaminAnim.setMotionEnabled === 'function') {
      window.BTBeanjaminAnim.setMotionEnabled(on);
    }
  } catch (e) {}
}

function setMascotMotion(val, opts) {
  opts = opts || {};
  const off = val === false || String(val || '').trim().toLowerCase() === 'off' || String(val || '').trim().toLowerCase() === 'paused';
  if (app && app.prefs) {
    app.prefs.mascotMotion = off ? 'off' : 'on';
  }
  _applyMascotMotionDom();
  writePrefsMirror();
  scheduleDraft();
  if (!opts.noRender) render();
  return getMascotMotion();
}

/* ==================== WORKFLOW SENSOR & TOOL MODES ==================== */
function btEnsureToolModes() {
  if (!app || !app.prefs) return _defaultToolModes();
  app.prefs.toolModes = typeof cleanToolModes === 'function'
    ? cleanToolModes(app.prefs.toolModes)
    : Object.assign(_defaultToolModes(), app.prefs.toolModes || {});
  return app.prefs.toolModes;
}

function _syncToolModeDom() {
  if (typeof document === 'undefined' || !document.documentElement) return;
  const tm = btEnsureToolModes();
  document.documentElement.setAttribute('data-brewers-filter', tm.brewersFilter === 'owned' ? 'owned' : 'all');
  ['scale', 'refractometer', 'agtron', 'psd', 'water'].forEach(function(k) {
    document.documentElement.setAttribute('data-tool-' + k, tm[k] || 'optional');
  });
}

function btToolMode(key) {
  const tm = btEnsureToolModes();
  const k = String(key || '').trim();
  if (k === 'brewersFilter') return tm.brewersFilter === 'owned' ? 'owned' : 'all';
  if (k in tm) return tm[k];
  return 'optional';
}

function btSetToolMode(key, mode) {
  const tm = btEnsureToolModes();
  const k = String(key || '').trim();
  if (k === 'brewersFilter') {
    tm.brewersFilter = mode === 'owned' ? 'owned' : 'all';
  } else if (['scale', 'refractometer', 'agtron', 'psd', 'water'].indexOf(k) >= 0) {
    if (mode === 'always' || mode === 'optional' || mode === 'off') tm[k] = mode;
    if (k === 'refractometer' && app.prefs.gear && app.prefs.gear.ble) {
      app.prefs.gear.ble.difluidEnabled = tm.refractometer !== 'off';
    }
  }
  _syncToolModeDom();
  writePrefsMirror();
  scheduleDraft();
  paintChrome();
  paintStudioAside();
  return btToolMode(k);
}

/* ==================== EXPERIENCE LENS (STARTER | COMFY | SCIENTIST) & LOUPE ==================== */
const BTScienceLens = (function() {
  const listeners = new Set();
  let loupeOpen = false;

  const TIER_META = {
    verified_physics:      { label: 'Verified Science',    cls: 'bt-ep-verified', icon: 'epistemic-verified' },
    calibrated_biophysics: { label: 'Active Research',     cls: 'bt-ep-research', icon: 'epistemic-research' },
    nuanced_research:      { label: 'Active Research',     cls: 'bt-ep-research', icon: 'epistemic-research' },
    active_research:       { label: 'Active Research',     cls: 'bt-ep-research', icon: 'epistemic-research' },
    craft_convention:      { label: 'Craft Best Practice', cls: 'bt-ep-craft',    icon: 'epistemic-craft' },
    myth_debunked:         { label: 'Myth Debunked',       cls: 'bt-ep-myth',     icon: 'epistemic-myth' }
  };

  function level() {
    if (!app || !app.prefs) return 'comfy';
    return normalizeExperienceLevel(app.prefs.experienceLens || app.prefs.scienceLens || app.prefs.level || 'comfy');
  }

  function mode() {
    return normalizeScienceLens(level());
  }

  function label() {
    const lv = level();
    return lv === 'scientist' ? 'Bean Scientist' : (lv === 'starter' ? 'Just Starting' : 'Comfy Brewer');
  }

  function applyDom(m) {
    const lv = normalizeExperienceLevel(m != null ? m : level());
    const sci = normalizeScienceLens(lv);
    const mlens = lv === 'scientist' ? 'lab' : (lv === 'starter' ? 'simple' : 'barista');
    if (typeof document !== 'undefined' && document.documentElement) {
      document.documentElement.setAttribute('data-science-lens', sci);
      document.documentElement.setAttribute('data-lens', mlens);
      if (document.body && document.body.classList) {
        document.body.classList.toggle('lens-lab', mlens === 'lab');
      }
      const btns = document.querySelectorAll('[data-mlens]');
      for (let i = 0; i < btns.length; i++) {
        btns[i].setAttribute('aria-pressed', String(btns[i].getAttribute('data-mlens') === mlens));
      }
    }
  }

  function setMode(m, opts) {
    opts = opts || {};
    const lv = normalizeExperienceLevel(m);
    const sci = normalizeScienceLens(lv);
    if (app && app.prefs) {
      app.prefs.experienceLens = lv;
      app.prefs.scienceLens = sci;
      app.prefs.level = lv === 'scientist' ? 'expert' : (lv === 'starter' ? 'new' : 'comfortable');
    }
    applyDom(lv);
    try {
      if (!opts.silent && typeof window !== 'undefined' && window.BTHaptics && typeof window.BTHaptics.tick === 'function') {
        window.BTHaptics.tick();
      }
    } catch (e) {}
    writePrefsMirror();
    scheduleDraft();
    listeners.forEach(function(fn) {
      try { fn(sci, lv); } catch (e) {}
    });
    if (opts.silent || opts.noRender) {
      paintChrome();
      paintStudioAside();
    } else {
      render();
    }
    return sci;
  }

  function setLevel(m, opts) {
    setMode(m, opts);
    return level();
  }

  function cycle() {
    const lv = level();
    return setMode(lv === 'starter' ? 'comfy' : (lv === 'comfy' ? 'scientist' : 'starter'));
  }

  function toggle() {
    return setMode(level() === 'scientist' ? 'comfy' : 'scientist');
  }

  function subscribe(fn) {
    if (typeof fn !== 'function') return function() {};
    listeners.add(fn);
    return function() { listeners.delete(fn); };
  }

  function epistemicBadge(tierKey, citations) {
    const info = TIER_META[tierKey] || TIER_META.craft_convention;
    const citeStr = Array.isArray(citations) && citations.length ? citations.join('; ') : (typeof citations === 'string' ? citations : '');
    return h('span', { class: 'bt-ep-badge ' + info.cls, title: citeStr || info.label },
      BTIcons.el(info.icon, { size: 13 }),
      h('span', { text: info.label })
    );
  }

  function showLoupe(rect, xrayContent, meta) {
    const host = $('xray-loupe');
    if (!host) return;
    meta = meta || {};
    host.textContent = '';

    const head = h('div', { class: 'bt-loupe-head' },
      h('span', null, BTIcons.el('xray-loupe', { size: 14 }), ' ', meta.title || 'Bean Scientist Peek'),
      meta.epistemicTier ? epistemicBadge(meta.epistemicTier, meta.citations) : null
    );
    const body = h('div', { class: 'bt-loupe-body' });
    const resolved = typeof xrayContent === 'function' ? xrayContent() : xrayContent;
    if (resolved && resolved.nodeType) body.appendChild(resolved.cloneNode(true));
    else body.textContent = String(resolved == null ? '' : resolved);

    host.appendChild(head);
    host.appendChild(body);
    if (meta.citations) {
      const citeTxt = Array.isArray(meta.citations) ? meta.citations.join(' · ') : String(meta.citations);
      if (citeTxt) host.appendChild(h('div', { class: 'bt-loupe-cite', text: citeTxt }));
    }

    host.hidden = false;
    const vw = window.innerWidth || 390;
    const vh = window.innerHeight || 844;
    const w = Math.min(340, vw - 24);
    const cx = rect ? (rect.left + rect.width / 2) : (vw / 2);
    const left = Math.max(12, Math.min(vw - w - 12, cx - w / 2));
    const preferredTop = rect ? (rect.top - 12) : (vh * 0.35);
    host.style.width = w + 'px';
    host.style.left = left + 'px';

    const measuredH = host.offsetHeight || 110;
    const top = preferredTop - measuredH > 12 ? (preferredTop - measuredH) : Math.min(vh - measuredH - 16, (rect ? rect.bottom + 12 : 80));
    host.style.top = Math.max(12, top) + 'px';
    host.classList.add('is-open');
    loupeOpen = true;
    try {
      if (window.BTHaptics && window.BTHaptics.tick) window.BTHaptics.tick();
    } catch (e) {}
  }

  function hideLoupe() {
    if (!loupeOpen) return;
    loupeOpen = false;
    const host = $('xray-loupe');
    if (!host) return;
    host.classList.remove('is-open');
    host.hidden = true;
  }

  function bindHoldPeek(el, xrayContentOrFn, meta) {
    if (!el || !el.addEventListener) return el;
    el.setAttribute('data-hold-peek', '1');
    let holdTimer = null;
    let startX = 0;
    let startY = 0;
    let pinchStartDist = 0;

    function clearHold() {
      if (holdTimer) {
        clearTimeout(holdTimer);
        holdTimer = null;
      }
    }

    el.addEventListener('pointerdown', function(e) {
      if (e.button && e.button !== 0) return;
      startX = e.clientX;
      startY = e.clientY;
      clearHold();
      holdTimer = setTimeout(function() {
        holdTimer = null;
        showLoupe(el.getBoundingClientRect(), xrayContentOrFn, meta);
      }, 350);
    });

    el.addEventListener('pointermove', function(e) {
      if (!holdTimer) return;
      if (Math.hypot(e.clientX - startX, e.clientY - startY) > 8) {
        clearHold();
      }
    });

    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function(ev) {
      el.addEventListener(ev, function() {
        clearHold();
        hideLoupe();
      });
    });

    el.addEventListener('touchstart', function(e) {
      if (e.touches && e.touches.length === 2) {
        clearHold();
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        pinchStartDist = Math.hypot(dx, dy);
      }
    }, { passive: true });

    el.addEventListener('touchmove', function(e) {
      if (pinchStartDist > 0 && e.touches && e.touches.length === 2) {
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        const dist = Math.hypot(dx, dy);
        if (dist - pinchStartDist > 28) {
          pinchStartDist = 0;
          showLoupe(el.getBoundingClientRect(), xrayContentOrFn, meta);
        }
      }
    }, { passive: true });

    el.addEventListener('touchend', function() {
      pinchStartDist = 0;
      hideLoupe();
    }, { passive: true });

    return el;
  }

  function wrap(surfaceEl, xrayEl, meta) {
    meta = meta || {};
    const surfNode = (surfaceEl && surfaceEl.nodeType) ? surfaceEl : h('span', { text: String(surfaceEl == null ? '' : surfaceEl) });
    const xrayInner = (xrayEl && xrayEl.nodeType) ? xrayEl : h('span', { class: 'mono', text: String(xrayEl == null ? '' : xrayEl) });
    const xrayBox = h('div', { class: 'bt-lens-xray' + (meta.showInHybrid ? ' bt-lens-hybrid-show' : '') },
      meta.epistemicTier ? h('div', { style: 'margin-bottom:4px' }, epistemicBadge(meta.epistemicTier, meta.citations)) : null,
      xrayInner
    );
    const box = h('div', { class: 'bt-lens-wrap' + (meta.cls ? ' ' + meta.cls : '') },
      h('div', { class: 'bt-lens-surface' }, surfNode),
      xrayBox
    );
    bindHoldPeek(box, function() { return xrayInner; }, meta);
    return box;
  }

  function atom(pairObj, opts) {
    pairObj = pairObj || {};
    opts = opts || {};
    return wrap(pairObj.human || '', pairObj.scientist || '', {
      epistemicTier: pairObj.epistemicTier,
      citations: pairObj.citations,
      title: opts.title,
      showInHybrid: opts.showInHybrid !== false
    });
  }

  return { level, setLevel, label, mode, setMode, cycle, toggle, applyDom, subscribe, epistemicBadge, wrap, atom, bindHoldPeek, showLoupe, hideLoupe };
})();

/* ==================== CENTRALIZED BEANJAMIN VOICE & HELP CATALOG (BTBeanjaminCatalog) ==================== */
const BTBeanjaminCatalog = {
  /* Screen Overviews */
  menu: {
    title: 'The Roastery Desk',
    pose: 'greet',
    look: 'Your central command bar for difficulty depth, cupping level, Beanjamin voice, theme, gear, and updates.',
    say: 'Difficulty, Cupping, Sound & Voice, Theme, My Gear, Learn & Backup.',
    why: 'Controls how much coffee chemistry telemetry appears on your brew screens without cluttering your kettle.',
    script: 'Welcome to the Roastery Desk! Pick Beginner for plain English, Moderate for playful tuning, or Expert for full %TDS, %EY, and micron telemetry — zero gatekeeping.',
    beginnerScript: 'Welcome to the Menu! Think of this as your coffee kitchen closet — pick your comfort level, choose whether I speak out loud, and tap Fresh Coffee whenever you crack a new bag.',
    expertScript: 'Roastery Desk controls: toggle Beginner, Moderate, or Expert telemetry, switch CVA Cool Retaste cupping, configure Beanjamin Neural TTS, or check build freshness.',
    chips: ['Beginner', 'Moderate', 'Expert']
  },
  beans: {
    title: 'Step 1 · Your Coffee Bag',
    pose: 'greet',
    look: 'Check the front label, roaster stamp, side flavor box, and bottom roast date.',
    say: 'Roaster, Origin, Process (Washed/Natural/Honey), Roast Level, Roast Date.',
    why: 'Bean density, roast development, and degassing age determine 70% of your grind size, bloom duration, and water temperature.',
    script: 'Step 1 is Bag Intel! Tell me what is printed on the bag — or tap Unknown on anything missing — and I will translate roaster jargon into an exact grind and bloom plan.',
    beginnerScript: 'Step 1! Just tell me what you see on the bag. Do not worry if half the details are missing — tap Unknown anytime and I will still nail your recipe.',
    expertScript: 'Step 1 initializes bean density, solubility slope, and CO2 degassing decay from origin elevation, process, roast Agtron proxy, and days off-roast.',
    chips: ['Unknown']
  },
  gear: {
    title: 'Step 2 · Brewer & Grinder',
    pose: 'pour',
    look: 'Pick the dripper or machine in front of you, filter type, grinder clicks, and water profile.',
    say: 'Brewer, Filter Paper, Grinder Model, Water Hardness.',
    why: 'Every burr set cuts different particle spreads and every brewer drains at its own geometry speed.',
    script: 'Step 2 matches your actual hardware! Choose your brewer and grinder so every click number or micron target fits your physical burrs instead of generic guesses.',
    beginnerScript: 'Step 2 is Hardware! Pick the brewer sitting on your counter and your grinder — I will tell you the exact click setting to dial.',
    expertScript: 'Step 2 locks burr geometry, particle size distribution slope, thermal mass compensation, and filter permeability into the extraction solver.',
    chips: ['V60', 'AeroPress', 'Switch', 'Espresso']
  },
  recipe: {
    title: 'Step 3 · Your Dialed Recipe',
    pose: 'detective',
    look: 'Dose, brew water, target time, grind setting, water temp, and pulse pour schedule.',
    say: 'Ratio (1:16), Water Temp, Grind Size, Pour Schedule.',
    why: 'One cohesive physics model connects grind resistance, slurry heat, and pour agitation so every gram of coffee extracts evenly.',
    script: 'Step 3 is the Blueprint! Here is your exact dose, water weight, temperature, and step-by-step pour plan — tap any tile to tune strength or cup size live.',
    beginnerScript: 'Step 3 is your Recipe Card! Follow the four clear steps below — or tap a cup size chip at the top to scale for one mug or a whole carafe.',
    expertScript: 'Step 3 displays predicted %TDS, %EY, flow rate, thermal decay curve, and step-by-step pulse turbulence targets.',
    chips: ['1:16 Balanced', '1:15 Rich', '1:17 Bright']
  },
  timer: {
    title: 'Step 4 · Guided Brew Timer',
    pose: 'pour',
    look: 'Follow the central countdown ring, flow rate bar, and live pour cues.',
    say: 'Bloom, Main Pour, Final Pour, Drawdown.',
    why: 'Timing pours to CO2 degassing and keeping slurry temperature stable stops sour channeling and dry bitterness.',
    script: 'Kettle ready! Hit Start and pour along with my live voice cues and warm marimba chimes. Keep the stream steady and calm.',
    beginnerScript: 'Step 4 is Brew Time! Tap Start, follow the big target weights on screen, and let me call out each pour so you never lose track.',
    expertScript: 'Step 4 tracks real-time mass target, flow-rate g/s discipline, 3-wave acid/sugar/bitter extraction windows, and drawdown timing.',
    chips: ['Start', '6-AM Concise', 'Warm Chimes']
  },
  review: {
    title: 'Step 5 · Tasting Review',
    pose: 'celebrate',
    look: 'Rate overall enjoyment or score acidity, sweetness, body, and finish as the cup cools.',
    say: '5-Bean Quick Rating or 8-Attribute CVA Cupping.',
    why: 'Comparing hot vs. cool tasting notes feeds your personal palate model so tomorrow morning starts even closer to delicious.',
    script: 'Sip at 140 degrees Fahrenheit — the Golden Sip window! Log a quick bean rating or open full CVA cupping; one tap teaches me what flavors you crave.',
    beginnerScript: 'Step 5 is Taste Test! Give it 1 to 5 beans and tap how it tasted — no fancy coffee vocabulary needed.',
    expertScript: 'Step 5 logs %TDS/%EY telemetry alongside Fast 5-Bean or dual-pass CVA Hot + Cool Retaste attributes into Empirical Bayes palate weights.',
    chips: ['Sweet & Balanced', 'Too Sour', 'Too Bitter']
  },
  adjust: {
    title: 'Step 6 · Fix Next Cup',
    pose: 'detective',
    look: 'Follow the flowchart from Freshness and Water to the single taste symptom you noticed.',
    say: 'One Lever at a Time — Grind, Temp, Ratio, or Bypass.',
    why: 'Changing three variables at once hides which tweak fixed the cup; moving one lever isolates the real physics.',
    script: 'Something taste off? Tell me the single symptom — sour, bitter, weak, or muddy — and I will prescribe one laser-focused lever fix for your next brew.',
    beginnerScript: 'Step 6 fixes tomorrow cup! Pick whether it tasted sharp, bitter, watery, or awesome, and I will adjust just one number for next time.',
    expertScript: 'Step 6 executes single-lever root-cause isolation across roast degassing, water alkalinity, drawdown channeling, and extraction yield.',
    chips: ['Too Sour', 'Too Bitter', 'Weak', 'Dialed In']
  },
  coffees: {
    title: 'My Coffees Cellar',
    pose: 'greet',
    look: 'Browse saved bags, freezer cryo tubes, past brews, and your best recipes.',
    say: 'Freshness Window, Peak Flavor Days, Bag History.',
    why: 'Peak rested flavor varies from 5 days for espresso dark roasts to 21 days for ultra-light washed beans.',
    script: 'Welcome to your Coffee Cellar! Re-brew any favorite bag with one click, track resting days off roast, or launch a fresh brew.',
    beginnerScript: 'Your Coffee Cellar keeps every bag and winning recipe safe so you never forget a favorite roast.',
    expertScript: 'Cellar Vault tracks cross-bag degassing age, cryo tube storage, historical %EY peaks, and saved brewer calibrations.',
    chips: ['Brew This Bag', 'Fresh Bag']
  },
  shop: {
    title: 'Coffee Shop Logger',
    pose: 'greet',
    look: 'Type the drink menu name, cafe, size, price, and whether you would order it again.',
    say: 'Menu Name, Drink Style, Verdict, Clone at Home.',
    why: 'Tracking awesome (or terrible) cafe drinks sharpens your home palate and lets you clone favorites with your own beans.',
    script: 'Ordering out? Snap the cafe drink name and honest verdict here — and if it blew your mind, tap Clone at Home to recreate it in your kitchen!',
    beginnerScript: 'Log your coffee shop drinks here so you remember which cafe orders you loved and which ones to skip next time.',
    expertScript: 'Cafe Telemetry captures 26-column drink size, milk matrix, espresso dose proxies, value verdict, and home Clone-at-Home recipe synthesis.',
    chips: ['Order Again', 'Clone at Home']
  },
  tools: {
    title: 'Coffee Tools & Calculators',
    pose: 'detective',
    look: 'Use clean calculators for Ratio, Extraction Yield, Cost per Cup, Freshness, Caffeine, and Mug Rescue.',
    say: 'Ratio, Yield %EY, Cost, Freshness, Caffeine Cutoff, Water Chemistry.',
    why: 'Quick, single-purpose math tools rescue strong cups, plan caffeine sleep cutoffs, and compare bags without spreadsheets.',
    script: 'Welcome to the Science Bench! Rescue an overly strong mug with bypass water, map your sleep-safe caffeine cutoff, or inspect the glowing Brew Chart.',
    beginnerScript: 'Handy mini-calculators for everyday coffee life — split water ratios, save an overly strong cup, or check when caffeine wears off before bedtime.',
    expertScript: 'Precision calculator bench: Ratio/Dose scaling, %EY mass-conservation solver, Cost/cup, Degassing calendar, Caffeine half-life, and SCA Brewing Control Chart.',
    chips: ['Ratio', 'Yield', 'Caffeine', 'Brew Chart']
  },
  palate: {
    title: 'What Coffee Do I Like?',
    pose: 'celebrate',
    look: 'See the roast levels, origins, and flavor families that consistently earn your highest scores.',
    say: 'Roast Sweet Spot, Process Favorite, Top Flavor Notes.',
    why: 'Pattern-matching your own tastings beats guessing by pretty bag artwork in the grocery aisle.',
    script: 'Here is your personal taste fingerprint! Every cup you log teaches me which roasts, processes, and tasting notes make your mornings happiest.',
    beginnerScript: 'See what coffees you actually enjoy most so buying your next $20 bag is a sure thing.',
    expertScript: 'Empirical Bayes preference posterior across roast Agtron bands, processing fermentation, and CVA flavor descriptors.',
    chips: ['Buying Guide', 'Flavor Wheel']
  },
  hardware: {
    title: 'Hardware & Smart Gear',
    pose: 'pour',
    look: 'Pair Bluetooth scales, DiFluid R2 refractometers, Omni roast scanners, or smart brewers.',
    say: 'WebBLE Scales, DiFluid R2, Omni NIR, Fellow Aiden, xBloom.',
    why: 'Live gram telemetry and %TDS readings turn subjective tasting into repeatable lab-grade recipes.',
    script: 'Smart Gear Hub! Connect Bluetooth scales or refractometers here, or run Demo Scale simulation anytime to test live flow curves.',
    beginnerScript: 'Got a smart coffee scale or smart brewer? Pair it here in one tap — or brew completely gear-free anytime.',
    expertScript: '15-protocol / 5-slot WebBLE GATT telemetry bridge with DiFluid R2 thermal readiness and Omni Agtron integration.',
    chips: ['Pair Scale', 'Demo Scale']
  },
  learn: {
    title: 'Learn & Coffee Myths',
    pose: 'talk',
    look: 'Explore seed-to-cup steps, water chemistry basics, and Solid-vs-Folklore myth busting.',
    say: 'Solid Science vs. Barista Folklore.',
    why: 'Knowing which coffee rules are real physics versus internet superstition saves money and frustration every morning.',
    script: 'Class is in session — Good Eats style! Discover why boiling water does not scorch coffee, why sourness means fast flow, and how water minerals rewrite flavor.',
    beginnerScript: 'Fun, bite-sized coffee facts without boring textbooks — separate real science from coffee myths in 30 seconds.',
    expertScript: 'Interactive coffee physics curriculum covering extraction kinetics, water buffer chemistry, saline micro-dosing, and myth-busting.',
    chips: ['Solid vs Folklore', 'Aha! Science']
  },
  backup: {
    title: 'Backup & Restore Vault',
    pose: 'greet',
    look: 'Export portable JSON backups or 129-column spreadsheets, or restore saved history.',
    say: 'Full Backup, 129-Column CSV, Non-Destructive Restore.',
    why: 'Your years of tasting notes stay 100% yours and portable — while private API keys never leave this device.',
    script: 'Your Coffee Vault! Download every bag, brew, and shop rating in one portable file anytime — private local API keys stay strictly on this device.',
    beginnerScript: 'Save a safe backup copy of all your coffees and brews in one click, or restore them on a new phone.',
    expertScript: '18-key Continuity Vault exporter with 129-column strict schema lockstep and credential exclusion.',
    chips: ['Export Backup', 'Export CSV']
  },

  /* Curated Build-145 COFFEE_Q Field Explanations */
  roaster: {
    title: 'Roaster Name',
    pose: 'talk',
    look: 'Usually the biggest logo on the front top or bottom edge of the bag.',
    say: 'Look for phrases like "Roasted by..." or a local cafe emblem.',
    why: 'Knowing the roaster predicts roast style (Nordic ultra-light vs. traditional medium) even before tasting.',
    script: 'Check the bold logo at the top of the bag for the Roaster name. Knowing who roasted it gives huge clues about solubility and how hot to pour!',
    beginnerScript: 'That is just the coffee company logo on the front of the bag! Type it in or tap Unknown.',
    expertScript: 'Roaster identity sets baseline development ratio priors across Nordic light, modern medium, and traditional dark curves.',
    chips: ['Unknown']
  },
  coffee_name: {
    title: 'Coffee / Lot Name',
    pose: 'talk',
    look: 'Check the center label or sticker — often a farm, washing station, or blend title.',
    say: 'May read "Finca El Paraíso", "Worka Sakaro", or a house blend name like "Hair Bender".',
    why: 'Lets your Cellar remember this exact lot next season and match blend vs. single-origin curves.',
    script: 'Pop in the specific coffee or farm name from the middle sticker so your Cellar recognizes it when it returns next harvest.',
    beginnerScript: 'Type whatever fun name is in the middle of the bag — like a farm name or blend title.',
    expertScript: 'Lot identifier anchors cross-session bag memory and seasonal harvest tracking in BTMyCoffeesVault.',
    chips: ['House Blend', 'Unknown']
  },
  roast: {
    title: 'Roast Level',
    pose: 'talk',
    look: 'Look on the front badge, side dots/meter, or back description.',
    say: 'Words like "Light / Nordic / Cinnamon", "Medium / City / Filter", or "Dark / French / Espresso".',
    why: 'Light roasts are dense and need hotter water + finer grinds; dark roasts dissolve super fast and need gentler heat to stay sweet.',
    script: 'Roast level is our heat throttle! Light roasts stay tight and need hotter water around 203 degrees Fahrenheit; darker roasts dissolve effortlessly at 190 to 194 degrees.',
    beginnerScript: 'Light roasts taste tea-like and fruity; Medium tastes balanced and caramelly; Dark tastes bold and chocolatey. Look for dots or roast words on the bag!',
    expertScript: 'Roast development sets bean porosity and brittleness: Light (~70-90 Agtron Whole) needs higher thermal energy; Dark (<50 Agtron) risks fast bitter phenolics.',
    chips: ['Light', 'Medium-Light', 'Medium', 'Dark', 'Unknown']
  },
  process: {
    title: 'Processing Method',
    pose: 'talk',
    look: 'Check the spec box on the front or side card under Origin/Variety.',
    say: 'Look for "Washed" (Wet), "Natural" (Dry), "Honey / Pulped Natural", or "Anaerobic / Co-ferment".',
    why: 'Natural & anaerobic coffees dissolve way faster and carry wild berry body; washed coffees are crisp and can take finer grinds without getting muddy.',
    script: 'Process tells us how the fruit was removed from the seed! Washed tastes sparkling clean; Natural is jammy berry; Honey splits the middle; Anaerobic is extra soluble so brew slightly cooler.',
    beginnerScript: 'Washed = crisp and clean. Natural = fruity and juicy. Honey = sweet and smooth. Check the little info box on your bag!',
    expertScript: 'Fermentation process alters cell-wall porosity and sugar load: Anaerobic/Natural lots extract faster and channel sooner if pushed past 199°F.',
    chips: ['Washed', 'Natural', 'Honey', 'Anaerobic', 'Unknown']
  },
  elevation: {
    title: 'Growing Elevation (MASL)',
    pose: 'talk',
    look: 'Small print next to Origin/Varietal, usually in meters above sea level (m or masl) or feet.',
    say: 'Look for numbers like "1,850 masl", "1,600-2,000m", or "5,500 ft".',
    why: 'Higher altitude slows cherry ripening, packing denser sugars and bright acids inside the bean — demanding finer grinds or hotter water.',
    script: 'Mountain coffee grows slower and packs denser flavor! Anything above 1,700 meters is high-density mountain fruit that loves warm water and patient extraction.',
    beginnerScript: 'Higher mountain beans pack more natural sweetness and brightness. Look for a number ending in "m" or "masl" on the bag label!',
    expertScript: 'Elevation (>1,700 masl) correlates with bean density (~0.70+ g/cm3), raising optimal thermal/grind energy before astringency onset.',
    chips: ['1200m', '1650m', '1950m', 'Unknown']
  },
  roast_date: {
    title: 'Roast Date (Freshness)',
    pose: 'talk',
    look: 'Check the bottom seam, back stamp, or sticker for "Roasted On" — NOT "Best By"!',
    say: 'Look for "Roasted 11/18", "Roast Date", or "Rst". Note: "Best By" is usually 12 months later.',
    why: 'Freshly roasted coffee traps CO2 gas for 5 to 21 days that pushes brew water away unless you extend the bloom.',
    script: 'Always hunt for "Roasted On", never "Best By"! Beans within 7 days are bubbling with CO2 gas and need a generous bloom swirl; 2-to-4 weeks is peak sweet spot.',
    beginnerScript: 'Check the bottom or back of the bag for a "Roasted On" stamp! Fresh beans need a slightly longer initial soak so bubbles escape.',
    expertScript: 'Days post-roast drives CO2 degassing kinetics: 0-5d needs extended 45-60s warm bloom agitation; >35d benefits from tightening grind ~30 um.',
    chips: ['Today', '7 days ago', '14 days ago', 'Unknown']
  },
  decaf: {
    title: 'Decaf & Method',
    pose: 'talk',
    look: 'Marked clearly on front badge or process line — look for "Swiss Water", "Sugarcane EA", or "CO2".',
    say: 'Look for "Decaf", "EA Sugarcane", "Mountain Water", or "Half-Caf".',
    why: 'Decaf processing softens bean fibers, so decaf grinds faster, stalls paper filters sooner, and likes a touch coarser grind and 194°F water.',
    script: 'Decaf beans have been soaked before roasting, making them porous and brittle! Grind slightly coarser and keep water around 194 degrees Fahrenheit so they pour sweet and clean.',
    beginnerScript: 'Decaf beans brew faster than regular beans and get bitter quicker — just dial water temp down a notch and enjoy great sleep!',
    expertScript: 'Decaffeination swells and weakens bean cellular matrix, increasing fines generation (~+18% <100 um) and accelerating soluble wash-out.',
    chips: ['Regular', 'Sugarcane EA Decaf', 'Swiss Water Decaf']
  },
  origin: {
    title: 'Country & Region',
    pose: 'talk',
    look: 'Check the top or side card for country names (Ethiopia, Colombia, Kenya, Guatemala, Brazil).',
    say: 'Single Origin lists one country/region; Blend mixes multiple origins.',
    why: 'East African heirlooms shine bright and floral; Central/South American lots sing chocolate, caramel, and nutty.',
    script: 'Origin is your flavor compass! Ethiopia and Kenya burst with florals and berries, while Colombia, Guatemala, and Brazil bring silky chocolate, nuts, and stone fruit.',
    beginnerScript: 'Where the coffee cherries grew! Check the front badge for country names like Ethiopia, Colombia, or Brazil.',
    expertScript: 'Terroir and botanical cultivar heritage steer malic/citric vs. chocolate/nutty volatile profiles and slurry buffering.',
    chips: ['Ethiopia', 'Colombia', 'Guatemala', 'Brazil', 'Blend', 'Unknown']
  },
  varietal: {
    title: 'Coffee Varietal (Cultivar)',
    pose: 'talk',
    look: 'Listed near Origin/Process in the info grid.',
    say: 'Look for names like "Bourbon", "Caturra", "Gesha", "SL28", "Pacamara", or "Heirloom".',
    why: 'Varietals are like grape varieties in wine — Gesha explodes with jasmine tea while Bourbon brings classic sweet pastry.',
    script: 'Coffee is fruit, and varietals are like grape varieties! SL28 brings blackcurrant zing, Pink Bourbon brings citrus candy, and Gesha brings delicate bergamot florals.',
    beginnerScript: 'Just like apple or grape types! Look for words like Bourbon, Caturra, Gesha, or Heirloom — or tap Unknown anytime.',
    expertScript: 'Botanical cultivar alters organic acid composition and seed geometry (e.g., longberry Gesha vs. round Bourbon).',
    chips: ['Bourbon', 'Caturra', 'Gesha', 'Heirloom', 'Unknown']
  },
  brewer: {
    title: 'Brewer Choice',
    pose: 'pour',
    look: 'Select the physical dripper, immersion brewer, espresso machine, or smart brewer on your counter.',
    say: 'Percolation (V60, Kalita, Chemex) vs. Immersion (French Press, AeroPress, Switch).',
    why: 'Percolation flows gravity-first for clarity; immersion steeps evenly for forgiving silky body.',
    script: 'Conical V60s celebrate sparkling clarity; flat-bottom Kalitas bring cozy sweetness; AeroPress and Switch forgive almost anything!',
    beginnerScript: 'Pick whichever brewer you are holding right now — I will tailor every drop of water and second of timing to match it.',
    expertScript: 'Brewer selection governs percolation bypass geometry, column hydrostatic head, filter resistance, and thermal mass.',
    chips: ['V60', 'Kalita', 'AeroPress', 'Espresso', 'Switch']
  },
  grinder: {
    title: 'Grinder Calibration',
    pose: 'detective',
    look: 'Check the dial ring, click chart, or hopper numbers on your hand or electric grinder.',
    say: 'Numbered dial (0-10, 0-40) or Stepped Clicks from True Zero.',
    why: 'True burrs differ wildly in micron-per-click step size — a "20" on Comandante is totally different from a "20" on Encore.',
    script: 'Every grinder speaks its own click language! Pick your grinder model so my micron target translates straight into exact dial clicks.',
    beginnerScript: 'Tell me your grinder so I can translate coffee science straight into the exact number or click to turn your dial to!',
    expertScript: 'Maps solver target D50 (um) onto calibrated burr travel curve per click/mark with zero/offset handling.',
    chips: ['Comandante C40', 'Baratza Encore', '1Zpresso', 'Generic Fine/Med']
  },
  grind: {
    title: 'Grind Size',
    pose: 'detective',
    look: 'Think kitchen texture: powdered sugar (espresso), table salt (V60), kosher salt (Chemex/Press).',
    say: 'Finer = slower water & stronger extraction; Coarser = faster flow & brighter cup.',
    why: 'Grind size is your #1 flavor steering wheel: tiny micron shifts dramatically alter contact time and bitterness.',
    script: 'Grind size is your flavor brake pedal! Too sour or fast? Click finer to slow water down. Too bitter or choked? Click coarser to let it breathe.',
    beginnerScript: 'Finer slows the drip down for richer flavor; coarser speeds it up so nothing tastes bitter. Aim for table salt for pour-over!',
    expertScript: 'Target D50 governs Darcy bed permeability k and extraction surface area S; +/-45 um typically shifts EY ~1.0-1.4%.',
    chips: ['2 clicks finer', 'On target', '2 clicks coarser']
  },
  water: {
    title: 'Water Chemistry & Weight',
    pose: 'pour',
    look: 'Coffee is 98.5% water — tap hardness and carbonate buffer directly shape fruit vs. chalkiness.',
    say: 'Soft Filtered, Third Wave Water, Tap Hard, or RO Remineralized.',
    why: 'High alkalinity neutralizes tasty fruit acidity into dull flatness, while soft magnesium lifts sweetness and juiciness.',
    script: 'Ninety-eight percent of your cup is water! Filtered soft water with gentle minerals lets delicate florals sparkle instead of getting smothered by chalky tap buffer.',
    beginnerScript: 'Good filtered water beats straight hard tap water every time — if your coffee tastes dull or flat, water is the #1 sneaky culprit!',
    expertScript: 'Total Hardness (GH, ideally Mg-rich 40-70 ppm) boosts aromatic extraction while Alkalinity (KH, 25-40 ppm CaCO3) buffers pleasant acidity.',
    chips: ['Filtered Soft', 'Third Wave', 'Tap Water']
  },
  ratio: {
    title: 'Brew Ratio (Coffee : Water)',
    pose: 'detective',
    look: '1:16 means 16 grams of water for every 1 gram of dry coffee (e.g., 15g -> 240g).',
    say: '1:15 Rich & Syrupy · 1:16.5 Classic Sweet · 1:17.5 Tea-like Clarity.',
    why: 'Ratio primarily sets beverage concentration (%TDS / strength), while grind and temp control flavor balance (%EY).',
    script: 'Remember the golden distinction: Ratio drives Strength (how bold it feels), while Grind drives Extraction Balance (sour vs. bitter)!',
    beginnerScript: '1:16 is the universal sweet spot (15g coffee to 240g water). Slide toward 1:15 if you like bold cups or 1:17 if you like lighter cups!',
    expertScript: 'Brew ratio M_water / M_dose establishes %TDS trajectory for a fixed %EY via mass-balance conservation.',
    chips: ['1:15 Rich', '1:16 Balanced', '1:17 Bright']
  },
  temp: {
    title: 'Water Temperature',
    pose: 'pour',
    look: 'Kettle setpoint before pouring — 200 to 205°F for light roasts, 187 to 194°F for dark.',
    say: 'Boiling does NOT burn roasted coffee (beans were roasted past 392°F!) — cooler water simply extracts gentler.',
    why: 'Higher heat unlocks stubborn sugars in dense light roasts; cooler water prevents over-extracting dark roasts.',
    script: 'Myth alert! Hot water out of a kettle CANNOT burn beans that already survived a 392-degree roaster drum. Use 203 degrees for light roasts and 190 for dark!',
    beginnerScript: 'Light roasts love hot water near boiling; dark roasts taste smoother and chocolatey when you let the kettle cool a bit!',
    expertScript: 'Slurry temperature accelerates molecular diffusion rate exponentially; high thermal energy targets dense high-altitude light lots without over-extracting darks.',
    chips: ['190°F Dark', '200°F Medium', '205°F Light']
  },
  rating: {
    title: '5-Bean Quick Rating',
    pose: 'celebrate',
    look: 'Pick 0.5 to 5.0 beans honestly — even 1-star disaster cups help calibrate your taste!',
    say: '5 Stars = Golden Cup · 3 Stars = Good · 1 Star = Wincing Beanjamin Rescue.',
    why: 'Beanjamin learns what works AND what flops so future recommendations dodge bitter or sour mistakes automatically.',
    script: 'Be brutally honest! Give 5 beans when it sings and 1 bean if it tasted like campfire water — I learn fastest from both ends.',
    beginnerScript: 'Tap 1 to 5 beans for how happy that sip made you — half-stars work too!',
    expertScript: 'Scalar preference score calibrates Bayesian reward weights alongside taste direction adjustments.',
    chips: ['5 Stars', '4 Stars', '3 Stars', '1 Star']
  },
  cva: {
    title: 'CVA 8-Attribute Cupping + Cool Retaste',
    pose: 'detective',
    look: 'Score Fragrance, Aroma, Flavor, Aftertaste, Acidity, Sweetness, Mouthfeel, and Overall from 1 to 9 — then re-check as the cup cools!',
    say: 'Pass 1 Hot (~149°F) -> Pass 2 Cool Retaste (~113°F).',
    why: 'Flavors hide behind high heat; as coffee cools toward body temperature, true sweetness shines or defects show up cleanly.',
    script: 'Real coffee pros always re-taste cool! Heat masks both sparkling berry sweetness and sneaky astringency — score hot first, then revisit at 113 degrees Fahrenheit.',
    beginnerScript: 'Coffee tastes totally different when it cools down! Taste once warm and once lukewarm — you will be amazed how much sweeter it gets.',
    expertScript: '8-attribute SCA CVA affective & descriptive protocol capturing Pass 1 thermal peak vs. Pass 2 Cool Retaste deltas across indices 2-7.',
    chips: ['Fast Only', 'Fast & Cupping']
  },
  agitation: {
    title: 'Pour Height & Swirl Agitation',
    pose: 'pour',
    look: 'Keep kettle spout low (~3-4 cm) and pour gently in tight spirals; avoid blasting high filter walls.',
    say: 'Gentle Swirl · Low Laminar Stream · Calm Drawdown.',
    why: 'Violent turbulent pours push fine silt straight into the paper filter pores, choking drawdown into muddy bitterness.',
    script: 'Keep that gooseneck low and calm like pouring maple syrup! Gentle swirling settles grounds flat without driving fines into the filter paper.',
    beginnerScript: 'Hold your kettle close to the coffee bed and pour slowly in circles — gentle pouring avoids clogged, bitter brews.',
    expertScript: 'Laminar low-height pouring minimizes fines migration and wall-bypass while controlled Rao swirl levels bed hydrostatic resistance.',
    chips: ['Gentle', 'Standard', 'Active']
  },
  voice_mode: {
    title: '4 Beanjamin Voice & Chime Modes',
    pose: 'talk',
    look: 'Pick Beanjamin Witty, 6-AM Concise, Warm Chimes Only, or Silent — plus optional Tactile Clicks and private local Gemini key.',
    say: 'Witty · 6-AM Concise · Warm Chimes · Silent.',
    why: 'Full personality when you want a kitchen show host, crisp 3-word prompts before caffeine kicks in, or zero chatter when guests sleep.',
    script: 'Pick the voice vibe that matches your morning! Full Good Eats wit, pre-coffee 6-AM shorthand, pure rosewood marimba chimes, or total silence.',
    beginnerScript: 'Choose whether I chat cheerfully while you pour, keep it super brief at 6 AM, or only play gentle bells.',
    expertScript: 'Configures BTBeanjaminVoice priority chain: static WAV manifest -> local-only gemini-3.8-flash-lite-tts + IDB cache -> Web Speech fallback.',
    chips: ['Witty', '6-AM Concise', 'Warm Chimes', 'Silent']
  },

  /* Timer Cues */
  bloom: { title: 'Bloom Cue', pose: 'pour', style: 'upbeat, playful, enthusiastic coffee sidekick', script: 'Time to bloom! Give the grounds a gentle swirl and let that carbon dioxide escape.' },
  pour: { title: 'Main Pour Cue', pose: 'pour', style: 'upbeat, playful, enthusiastic coffee sidekick', script: 'Steady concentric spirals now. Keep the kettle low and let sweetness win.' },
  second_pour: { title: 'Second Pour Cue', pose: 'pour', style: 'upbeat, playful, enthusiastic coffee sidekick', script: 'Second pour coming up. Smooth and steady — avoid blasting the filter walls.' },
  final_pour: { title: 'Final Pour Cue', pose: 'pour', style: 'upbeat, playful, enthusiastic coffee sidekick', script: 'Final pour! Top off to your target weight and let gravity finish the extraction.' },
  swirl: { title: 'Swirl Cue', pose: 'pour', style: 'upbeat, playful, enthusiastic coffee sidekick', script: 'Quick gentle swirl to level that coffee bed flat as a pancake.' },
  drawdown: { title: 'Drawdown Cue', pose: 'pour', style: 'upbeat, playful, enthusiastic coffee sidekick', script: 'Hands off the kettle — let that drawdown finish clean and bright.' },
  finish: { title: 'Finish Cue', pose: 'celebrate', style: 'ecstatic, cheering, triumphant celebration', script: 'Time! Grab your favorite mug and take a celebratory sip.' },
  golden_sip: { title: 'Golden Sip Cue', pose: 'celebrate', style: 'ecstatic, cheering, triumphant celebration', script: 'One hundred forty degrees Fahrenheit — welcome to your Golden Sip tasting window.' },
  preview: { title: 'Voice Preview', pose: 'talk', style: 'upbeat, playful, enthusiastic coffee sidekick', script: 'Hey, I am Beanjamin! Your Alton-Brown-meets-barista kettle coach is warmed up and ready to pour.' },

  /* Verdict Quips */
  verdict_love: { title: '5-Star Verdict', pose: 'celebrate', style: 'ecstatic, cheering, triumphant celebration', script: 'Boom! Dialed right into the sweet spot — saving this winning formula to your Cellar!' },
  verdict_meh: { title: '3-Star Verdict', pose: 'detective', style: 'curious, encouraging detective having an aha moment', script: 'Decent morning driver, yet we can squeeze way more sparkle out of this bag with one tiny lever tweak.' },
  verdict_nope: { title: '1-Star Wince Verdict', pose: 'wince', style: 'comedically disgusted, dramatic gagging wince, playful horror', script: 'Oof — even my ceramic mug winced at that sip! Tap Fix Next Cup and I will rescue tomorrow morning.' },

  /* Step 1–6 Build 145 & V8 Micro-Help Clips (Alton-Brown / Good Eats Edition) */
  name: {
    title: 'Coffee Name (On the Front Label)',
    pose: 'greet',
    look: 'Big banner title in the middle of the front label (for example: "Worka Sakaro" or "Hair Bender").',
    say: 'A coffee name helps BeanTelligence remember this exact bag and track what worked when you buy it again.',
    why: 'Same roaster + different coffee name = totally different roast curves, solubility, and ideal ratio.',
    script: 'Give your bag its spotlight name — not just the roaster, the specific coffee or blend title in the middle of the bag.',
    beginnerScript: 'Type the big coffee name printed on the front of the bag, or tap Not Sure if the label wore off.',
    expertScript: 'Lot and blend identifiers anchor BeanTelligence history rows across repeated purchases and roast-date aging.',
    chips: ['Front Label', 'Lot Name', 'Single Origin vs Blend']
  },
  blend: {
    title: 'Multi-Bag Coffee Mix (Blend Lab)',
    pose: 'talk',
    look: 'Use "+ Mix Coffee" to combine 2, 3, or more bags from your bar with custom % or gram weights.',
    say: 'Mixing a bright Ethiopian light roast with a chocolatey Colombian medium roast? I blend every bean property proportionally!',
    why: 'Weighted averaging across roast level, density, process, and roast age lets our engine predict the combined extraction curve.',
    script: 'Blending bags at the grinder is pure kitchen chemistry — weigh out each component and I will blend their physics automatically!',
    beginnerScript: 'Pick two or three coffees you want to combine and drag the percentage split until they add up to 100%.',
    expertScript: 'Component-weighted density, roast index, and degas factors synthesize a composite target temperature, grind, and ratio.',
    chips: ['50/50 Split', '3-Bag House Blend', 'Density Balance']
  },
  bag_notes: {
    title: 'Roaster Tasting Notes',
    pose: 'talk',
    look: 'Short flavor callouts printed on the front or back: "Blueberry, Jasmine, Dark Chocolate, Caramel".',
    say: 'Those are not added flavors — they are the sensory target the roaster tasted on the cupping table.',
    why: 'Seeing the roaster notes right next to your Review tab reveals whether your brew hit the bullseye or masked fruit behind bitterness.',
    script: 'Roaster tasting notes are your treasure map — log them here so Step 5 shows whether you unlocked blueberry or buried it in roast.',
    beginnerScript: 'Copy the 2 or 3 flavor words from the bag label, like "honey, peach, milk chocolate".',
    expertScript: 'Bag notes store expectation anchors alongside CVA affective descriptors for flavor-hit correlation.',
    chips: ['Fruit & Floral', 'Chocolate & Nutty', 'Flavor Target']
  },
  filter: {
    title: 'Filter Paper & Flow Resistance',
    pose: 'talk',
    look: 'Bleached white paper, unbleached brown paper, thick Chemex bonded paper, cloth, or bare stainless steel mesh.',
    say: 'Your filter decides what stays in the cup: paper traps cafestol oils for sparkle; metal lets body and velvety oils right through.',
    why: 'Thick or slow-draining paper increases hydraulic resistance, meaning you grind slightly coarser to avoid stalling.',
    script: 'Never underestimate a two-cent piece of paper! Chemex bonded filters clarify oils like a laboratory funnel while metal mesh gives full syrupy body.',
    beginnerScript: 'Match the paper or metal filter in your drawer — white bleached paper usually tastes cleaner than brown.',
    expertScript: 'Filter Darcy permeability shifts drawdown velocity, turbidity, and colloidal lipid retention in the finished cup.',
    chips: ['Bleached Paper', 'Metal Mesh', 'Chemex Bonded']
  },
  style: {
    title: 'Brew Style & Cup Goal',
    pose: 'talk',
    look: 'Choose Standard Balanced, Bright / Crisp, Sweet / Rich, Strong / Concentrated, or Iced / Japanese Flash Brew.',
    say: 'Same beans, wildly different drinks: Flash Iced puts ice in the carafe and brews double-strength hot coffee straight onto it!',
    why: 'Style shifts target strength (%TDS), water ratio, and agitation schedule without forcing you to do coffee math.',
    script: 'Pick the mood of the mug! Flash Iced chills aromatics instantly over ice, while Sweet & Rich tightens the ratio and warmth.',
    beginnerScript: 'Stick with Balanced for an everyday winner, or tap Iced Flash when you want refreshing iced coffee.',
    expertScript: 'Style presets modulate target extraction ratio, bypass/ice partition, and thermal agitation envelopes.',
    chips: ['Balanced', 'Bright & Juicy', 'Sweet & Rich', 'Iced Flash']
  },
  dose: {
    title: 'Coffee Dose (Dry Grams)',
    pose: 'pour',
    look: 'Weight of whole beans or ground coffee in grams before water hits the bed (for example: 15g for 1 mug, 30g for 2).',
    say: 'A $15 digital kitchen scale measuring to 0.1g is the single biggest upgrade in coffee — spoons lie because bean density varies!',
    why: 'Dose sets bed depth; deeper beds slow water down and require a slightly coarser grind to keep contact time in the sweet spot.',
    script: 'Measure by weight, never by scoop! Dark roasts are puffed up like popcorn, so one scoop weighs way less than a dense light roast.',
    beginnerScript: '15g makes one generous mug (~250mL), and 30g makes two mugs (~500mL).',
    expertScript: 'Dry mass governs bed thickness, thermal mass, and proportional grind coarseness scaling at high batch volumes.',
    chips: ['0.1g Scale', '15g Single', '30g Carafe']
  },
  time: {
    title: 'Total Brew Contact Time',
    pose: 'pour',
    look: 'Target elapsed clock from first water touching grounds until the main drawdown finishes.',
    say: 'Time is a symptom, not a rule! If your brew tasted great at 2:40, trust your tongue over a rigid stopwatch target.',
    why: 'Fast times (<2:00) often under-extract sour acids; sluggish times (>4:00) risk channeling or dry astringency.',
    script: 'Watch the clock like a chef watches browning butter — time tells us how fast water actually moved through your grind bed.',
    beginnerScript: 'Pour-overs usually land around 2:30 to 3:30. Follow the orb prompts and hit Done when dripping slows.',
    expertScript: 'Observed drawdown delta vs predicted target feeds directly into Step 6 Flow vs Grind diagnostics.',
    chips: ['Bloom Window', 'Drawdown', 'Symptom vs Rule']
  },
  xbloom_cockpit: {
    title: 'xBloom Studio & Original 1:1 Cockpit',
    pose: 'talk',
    look: 'Full machine parity: Studio (1–80 grind) or Original (1–30), built-in vs External grinder, RPM (60–120), Dripper type, and exact pour table.',
    say: 'Switching from an external grinder? Tell the cockpit so xBloom skips its burr chamber and Step 6 tunes the right grinder!',
    why: 'Pour pattern (Center vs Spiral vs Circular), pause seconds, and agitation shakes shape bed turbulence inside Omni Dripper 2 and xPod.',
    script: 'Welcome to mission control for your xBloom! Dial RPM, dripper geometry, and every pour pulse, then beam it straight over Bluetooth.',
    beginnerScript: 'Pick Studio or Original, tap Beam to xBloom, or brew manually by following the live pour rows.',
    expertScript: 'Synchronizes 1:1 BLE frame parameters (grinder RPM, dripper thermal retention, multi-pour pattern/agitation/pause) with Core physics.',
    chips: ['Studio 1-80', 'Original 1-30', 'Beam BLE']
  },
  aiden_profile: {
    title: 'Fellow Aiden Precision Profile',
    pose: 'talk',
    look: 'Single-serve vs Batch basket mode, bloom ratio, bloom duration, and numbered thermal pulses.',
    say: 'Aiden holds temperature to the degree across every pulse — ramping down slightly on later pours keeps delicate florals sweet.',
    why: 'Basket geometry changes between single-cone and flat-bottom batch baskets, shifting grind coarseness and pulse timing.',
    script: 'Fellow Aiden turns pour-over geometry into push-button repeatability — let us lock your bloom and pulse temperatures right from the physics engine.',
    beginnerScript: 'Check whether you loaded the green single-serve basket or blue batch basket, then copy these pulse numbers into Aiden.',
    expertScript: 'Basket cross-section and pulse thermal decay profiles align Aiden showerhead flow with target extraction yield.',
    chips: ['Single Basket', 'Batch Basket', 'Pulse Temps']
  },
  philips_console: {
    title: 'Philips 5500 Superautomatic Console',
    pose: 'talk',
    look: 'Bean dial (1–12), Aroma Strength (1–5 beans), Temperature (Low / Medium / High), Volume (mL), and Extra Shot.',
    say: 'Superautomatics use small internal brewers — never crank the bean dial overnight! Turn it only while the grinder is actively spinning.',
    why: 'Aroma Strength adjusts internal dose (roughly 7g to 11g per puck) while Temperature and Volume govern crema and bitterness.',
    script: 'Superautomatic rule #1: only turn the hopper grind dial one click at a time while the burrs are running! Here are your exact 5500 front-panel buttons.',
    beginnerScript: 'Match the 5 bean icons, water temperature bar, and mL volume right on your Philips 5500 touchscreen.',
    expertScript: 'Calibrates superautomatic puck mass (aroma level 1–5), thermoblock setting, and extraction volume while avoiding burr stall.',
    chips: ['Turn While Grinding', 'Aroma 1-5', 'Volume mL']
  },
  flow_rate: {
    title: 'Pour Flow Rate & Agitation',
    pose: 'pour',
    look: 'Gentle 3–5 g/s pour speed keeps the coffee bed level without blasting fines into the paper pores.',
    say: 'Think of pouring like watering delicate seedlings, not pressure-washing a driveway!',
    why: 'Excessive pour velocity drives micro-fines downward into the filter tip, choking drawdown and creating bitter pockets.',
    script: 'Slow, steady spirals at 4 to 5 grams per second keep the slurry peaceful and extraction silky-sweet.',
    beginnerScript: 'Pour gently in slow circles from the center outward — no splashing onto bare paper walls.',
    expertScript: 'Controls slurry kinetic energy and fines migration to protect filter permeability.',
    chips: ['4-5 g/s', 'Center-Out Spiral', 'Avoid Fines Clog']
  },
  cva_fragrance: {
    title: 'CVA Fragrance (Dry Grounds)',
    pose: 'talk',
    look: 'Sniff the freshly ground dry coffee right before pouring bloom water (1 Poor, 5 Average, 9 Amazing).',
    say: 'Dry grinding ruptures cell walls and releases high-note florals and toasted sugars before water washes them away.',
    why: 'Flat cardboard or papery dry fragrance is your earliest clue that beans are past peak freshness.',
    script: 'Stick your nose right over the dry grounds before a single drop of water hits — that dry perfume is Fragrance!',
    beginnerScript: 'Rate how pleasant and aromatic the dry grounds smell from 1 (dull) to 9 (incredible).',
    expertScript: 'SCA CVA dry-aroma affective scale (1–9) isolating volatile ester intensity prior to thermal hydrolysis.',
    chips: ['Dry Grounds', '1-9 Scale', 'Freshness Clue']
  },
  cva_aroma: {
    title: 'CVA Aroma (Wet Crust & Steam)',
    pose: 'pour',
    look: 'Smell the steam rising from the wet crust during bloom and right after pouring into your mug (1–9).',
    say: 'Hot water unlocks deeper cocoa, spice, and caramel aromatics that cold dry grounds keep locked inside.',
    why: 'Comparing Fragrance vs Aroma reveals whether extraction temperature matched the roast.',
    script: 'Hover above the steaming mug right after pouring — wet Aroma tells you if heat woke up the sweetness.',
    beginnerScript: 'Rate how rich and inviting the hot brewed coffee smells from 1 to 9.',
    expertScript: 'Evaluates steam-volatilized Maillard and caramelization aromatics during infusion and drawdown.',
    chips: ['Wet Crust', 'Steam Bloom', '1-9 Scale']
  },
  cva_flavor: {
    title: 'CVA Flavor (The Main Taste Picture)',
    pose: 'talk',
    look: 'Take a slurp and judge the whole flavor picture when aroma and tongue taste combine (1–9).',
    say: 'Ninety percent of "flavor" is retronasal smell — exhale gently through your nose right after swallowing!',
    why: 'Flavor is where extraction balance lives: muddled flavor means grind or temperature needs a nudge.',
    script: 'Slurp a spoonful so it sprays across your palate — Flavor is the orchestra of sweet, bright, and roasted notes together!',
    beginnerScript: 'Rate overall taste deliciousness from 1 (bad) to 9 (best cup you have had).',
    expertScript: 'Primary retronasal + gustatory affective synthesis across fruit, floral, caramel, and roast registers.',
    chips: ['Retronasal Slurp', 'Clarity', '1-9 Scale']
  },
  cva_aftertaste: {
    title: 'CVA Aftertaste (Lingering Finish)',
    pose: 'talk',
    look: 'Notice what stays on your tongue 10 to 20 seconds after swallowing: honey sweetness or dry charcoal?',
    say: 'A great coffee leaves a clean honeyed echo; over-extraction leaves an ashy sandpaper coating at the back of your tongue.',
    why: 'Dry, lingering bitterness is the textbook fingerprint of astringent over-extraction or channeling.',
    script: 'Count to ten after your sip! Sweet cocoa lingering cleanly scores high; dry chalkboard mouth says pull the grind coarser.',
    beginnerScript: 'Score 1 if it leaves a harsh, dry taste; score 7 to 9 if the finish feels sweet and clean.',
    expertScript: 'Separates desirable length/sweetness from polyphenol astringency and dry-distillate bitterness.',
    chips: ['Clean Finish', 'No Astringency', '10s Check']
  },
  cva_acidity: {
    title: 'CVA Acidity (Juicy Brightness vs Sourness)',
    pose: 'talk',
    look: 'Score pleasant citrus/berry sparkle (high) vs dull chalkiness or battery-acid vinegar pucker (low, 1–9).',
    say: 'Good acidity feels like biting into a crisp green apple or blood orange; under-extracted sourness feels like lemon juice on an empty stomach.',
    why: 'Acidity clarity peaks as coffee cools down slightly toward 135°F.',
    script: 'Do not confuse crisp sparkle with sour! Great acidity waters your mouth like ripe tangerine, not raw vinegar.',
    beginnerScript: 'High scores mean lively, pleasant brightness — not harsh sourness and not flat boring water.',
    expertScript: 'Quality assessment of citric/malic sparkle vs under-extracted low-pH sharp sourness.',
    chips: ['Crisp Sparkle', 'Not Vinegar', '1-9 Scale']
  },
  cva_sweetness: {
    title: 'CVA Sweetness (Natural Sugars)',
    pose: 'celebrate',
    look: 'Does the cup taste naturally sweet like brown sugar or stone fruit without adding cream or sugar? (1–9)',
    say: 'Sweetness is the golden sweet-spot of extraction: acids come out first, sugars in the middle, bitter tannins last!',
    why: 'When both sourness and bitterness fade back, natural sucrose and caramelization flavors step onto center stage.',
    script: 'Sweetness is our North Star! When grind and water temp land dead-center, black coffee tastes like melted caramel and peach.',
    beginnerScript: 'Score how naturally sweet and smooth the black coffee tastes on its own.',
    expertScript: 'Peak mid-extraction solubility balance between fast organic acids and late bitter alkaloids.',
    chips: ['Golden Sweet Spot', 'Caramel / Fruit', '1-9 Scale']
  },
  cva_mouthfeel: {
    title: 'CVA Mouthfeel (Body & Texture)',
    pose: 'talk',
    look: 'Think weight and texture on your tongue: watery tea, silky honey, or heavy velvety cream (1–9).',
    say: 'Mouthfeel is all about texture, not flavor — paper gives tea-like silkiness, immersion and espresso give plush velvet.',
    why: 'Thin watery body paired with hollow flavor signals too weak a ratio or channeling; gritty chalky mud signals over-fine grind.',
    script: 'Close your eyes and feel the weight on your tongue: silk ribbon, melted chocolate, or thin dishwater?',
    beginnerScript: 'Rate how pleasant the weight and smoothness feel in your mouth from 1 (thin/chalky) to 9 (silky/rich).',
    expertScript: 'Evaluates viscosity, dissolved solids density, and suspended lipid silkiness.',
    chips: ['Weight & Texture', 'Silk vs Velvet', '1-9 Scale']
  },
  cva_overall: {
    title: 'CVA Overall Impression (Personal Verdict)',
    pose: 'celebrate',
    look: 'Step back from the microscope: would you pay $7 for this exact mug at a great cafe? (1–9)',
    say: 'Your Overall score lets harmony outweigh technical nitpicks — sometimes a quirky cup is wildly memorable!',
    why: 'Overall anchors long-term Bean Cellar rankings and tells Beanjamin when to propose a Golden Dial Lock.',
    script: 'Forget the magnifying glass for one second — how happy did this cup make you? Give it your honest 1 to 9!',
    beginnerScript: 'Your gut instinct score for the whole mug from 1 to 9.',
    expertScript: 'Holistic hedonic impression weighted alongside objective defect tags and extraction symptoms.',
    chips: ['Harmony', 'Cafe Worthy', '1-9 Scale']
  },
  cva_cool_retaste: {
    title: 'Pass 2: Cool Retaste (3–5 Minutes Later)',
    pose: 'detective',
    look: 'Wait until the cup drops to warm sipping temperature (~125–135°F) and rescore each slider.',
    say: 'Heat is a magician that hides flaws! When coffee cools, sweetness shines on well-brewed cups — and sourness or bitterness unmasks immediately on flawed ones.',
    why: 'SCA CVA cupping always scores across hot, warm, and cool temperatures so hidden defects never fool your next dial-in.',
    script: 'Secret pro trick: let your mug cool for three minutes! Heat hides mistakes — cooling proves whether the brew actually nailed extraction.',
    beginnerScript: 'Wait a few minutes for the mug to cool down, then re-score what changed (or tap "Same" if nothing shifted).',
    expertScript: 'Thermal-decay re-evaluation isolates true sucrose sweetness from heat-masked astringency and volatile loss.',
    chips: ['Wait 3–5 Min', 'Unmasks Flaws', 'Pro Cupping']
  },
  actual_brew_log: {
    title: 'Actual Brew Time & Refractometer Log',
    pose: 'detective',
    look: 'Optional: record how long your brew actually took (M:SS or seconds) and measured %TDS if you own a refractometer.',
    say: 'Comparing Actual Time against Target Time lets our Step 6 Flowchart spot choking, channeling, or too-coarse drain!',
    why: 'Even without a refractometer, a single stopwatch time tells us whether water raced through or stalled.',
    script: 'Got the real drawdown time? Drop it here so Detective Beanjamin can compare what actually happened against the plan.',
    beginnerScript: 'Totally optional — if the timer recorded your real brew time, leave it as-is or tweak it here.',
    expertScript: 'Feeds observed flow delta and optional VST/Atago %TDS into Step 6 EY calculation and Priority 2 flow branching.',
    chips: ['Actual Seconds', 'Optional %TDS', 'Flow Comparison']
  },
  fix_sour: {
    title: 'Symptom: Sour / Sharp / Thin',
    pose: 'detective',
    look: 'Pinches the sides of your tongue like unripe citrus or lemon juice; finishes fast and watery.',
    say: 'Sour means under-extracted — water did not have enough time, fineness, or heat to dissolve the sweet sugars behind the bright acids!',
    why: 'Step 6 responds by grinding finer, boosting water temperature, or slowing down rapid pour drain.',
    script: 'Sourness means the coffee stopped extracting halfway through the recipe — we need finer particles or hotter water to unlock the sugar!',
    beginnerScript: 'Pick this if the cup tastes sharp, vinegary, or tangy in an unpleasant way.',
    expertScript: 'Under-extraction signature: increases surface area (finer grind) or thermal energy to pull middle sucrose compounds.',
    chips: ['Under-Extracted', 'Grind Finer', 'Hotter Water']
  },
  fix_bitter: {
    title: 'Symptom: Bitter / Dry / Ashy',
    pose: 'wince',
    look: 'Harsh dark-chocolate scorch, burnt toast, or chalky dryness clinging to the back of your tongue.',
    say: 'Bitter means over-extracted — water kept pulling harsh late-stage tannins after all the sweet stuff was already gone!',
    why: 'Step 6 eases extraction by grinding coarser, dropping water temperature, or shortening contact time.',
    script: 'Chalkboard dryness at the back of your tongue? You extracted past the candy store into the campfire — let us coarsen the grind or cool the kettle!',
    beginnerScript: 'Pick this if it tastes burnt, harsh, or leaves your mouth feeling dry.',
    expertScript: 'Over-extraction / high-temp tannin pull: lowers temp or widens grind particle size to halt late astringency.',
    chips: ['Over-Extracted', 'Grind Coarser', 'Cooler Water']
  },
  fix_uneven: {
    title: 'Symptom: Both Sour & Bitter (Channeling)',
    pose: 'detective',
    look: 'Weirdly sour AND harshly dry in the very same sip — a classic sign of channeling.',
    say: 'Water cheated! It punched a fast tunnel through one spot (over-extracting that lane) while starving the rest of the grounds.',
    why: 'Blindly grinding finer makes channeling worse — Step 6 prioritizes pouring technique, bed distribution, and stepping slightly coarser.',
    script: 'Sour and bitter at the same time is a crime scene called channeling! Water carved a canyon right through the puck or bed.',
    beginnerScript: 'Pick this if the mug tastes confused — both sharp/sour and harsh/dry together.',
    expertScript: 'Bimodal extraction via preferential flow paths: prioritizes bed distribution/gentle pour kinetics over finer grind.',
    chips: ['Channeling', 'Fix Pour / Puck', 'Bimodal Cup']
  },
  fix_weak: {
    title: 'Symptom: Too Weak / Watery',
    pose: 'talk',
    look: 'Flavor is pleasant (not sour, not bitter), just thin like flavored brown water.',
    say: 'Good news: your extraction balance is close, you simply have too much water for the grams of coffee!',
    why: 'Tightening the water-to-coffee ratio boosts strength (%TDS) without wrecking sweetness.',
    script: 'The tune is right, the volume knob is just too low! Tightening your coffee-to-water ratio adds instant richness.',
    beginnerScript: 'Pick this when the flavor tastes okay, just watered down.',
    expertScript: 'Low %TDS at balanced EY: tightens beverage ratio (fewer grams water per gram dose) rather than chasing extreme grind.',
    chips: ['Low Strength', 'Tighter Ratio', 'More Body']
  },
  fix_strong: {
    title: 'Symptom: Too Strong / Heavy',
    pose: 'talk',
    look: 'Flavors are balanced, just overwhelmingly thick, syrupy, or punch-you-in-the-face intense.',
    say: 'This is a ratio tweak, not a roast problem! Giving the grounds slightly more brew water opens up clarity immediately.',
    why: 'Adding water (or tiny bypass) drops %TDS into a silky drinking range while keeping sweetness intact.',
    script: 'Too much espresso punch in your mug? A touch more water opens the curtains so subtle berry and caramel notes can breathe.',
    beginnerScript: 'Pick this when it tastes balanced but way too concentrated.',
    expertScript: 'High %TDS density: widens brew ratio or recommends clean hot-water bypass to restore separation.',
    chips: ['High Strength', 'Wider Ratio', 'Open Flavors']
  },
  fix_dry: {
    title: 'Symptom: Dry / Papery / Hollow',
    pose: 'wince',
    look: 'Leaves lips and tongue puckered like strong over-steeped black tea, or flat cardboard emptiness.',
    say: 'Check two suspects: stale beans past peak OR un-rinsed brown paper / late over-extraction!',
    why: 'Our Step 6 Freshness node isolates whether aging beans or late astringency caused the dryness.',
    script: 'Sandpaper tongue or wet cardboard? Let us check roast age first — stale beans and late drips both leave a dry curtain.',
    beginnerScript: 'Pick this if the cup feels papery, flat, or leaves your mouth dry.',
    expertScript: 'Astringency & volatile oxidation triage across roast age, filter rinse, and tail-end contact time.',
    chips: ['Check Freshness', 'Rinse Filter', 'Cut Tail Draw']
  },
  fix_muddy: {
    title: 'Symptom: Muddy / Sludgy / Choked',
    pose: 'detective',
    look: 'Gritty silt at the bottom of the cup, cloudy texture, or the dripper stalled way past target time.',
    say: 'Too many microscopic fines clogged your filter — coarsen up 2–4 clicks and pour gently so fines stay suspended!',
    why: 'Aggressive swirling or too-fine grinding jams paper pores and chokes drawdown.',
    script: 'Muddy silt means fines clogged the filter floor like wet sand! Coarsen the grind and take it easy on the agitation.',
    beginnerScript: 'Pick this if the cup feels gritty, heavy/cloudy, or took forever to finish dripping.',
    expertScript: 'Fines migration and cake blinding: coarsens grind 15–25% and reduces late-stage swirl shear.',
    chips: ['Fines Clog', 'Coarsen Grind', 'Gentle Pour']
  },
  fix_great: {
    title: 'Dialed In! (Lock Golden Recipe)',
    pose: 'celebrate',
    look: 'Sweet, clean, balanced, and repeatable — zero major adjustments needed!',
    say: 'Touch nothing except the Lock Golden Recipe button! Tomorrow morning starts right here.',
    why: 'Locking saves your exact temperature, grind, and ratio to this bag so you never lose a winning dial.',
    script: 'Bullseye! That is a Golden Recipe — lock it into your Vault right now so every cup from this bag hits just as hard.',
    beginnerScript: 'Tap Lock as Golden Recipe so BeanTelligence remembers this winning setup forever!',
    expertScript: 'Persists verified brew recipe parameters onto coffee row Golden Dial snapshot for instant recall.',
    chips: ['Lock Golden', 'Save Dial', 'Zero Changes']
  },
  flowchart_freshness: {
    title: 'Flowchart Step 1: Bean Freshness Gate',
    pose: 'detective',
    look: 'Checks days since roast: <5 days needs extra bloom degas; 7–28 days is Peak; >45 days needs a tighter ratio and warmer water.',
    say: 'Wait before blaming your grinder! Ultra-fresh beans burp CO2 shields that repel water, while 2-month beans lose aromatics.',
    why: 'Diagnosing roast age first prevents endlessly chasing grind clicks when the bean bag itself is still degassing.',
    script: 'Detective rule #1: always inspect the roast date first! Brand-new beans trap CO2 bubbles that taste falsely sour unless you give them a generous bloom.',
    beginnerScript: 'BeanTelligence checks your roast date automatically — or skips gracefully if the bag had no date.',
    expertScript: 'Priority 1 gate adjusts bloom duration and ratio tolerance for CO2 degas resistance (<5d) vs volatile staling (>45d).',
    chips: ['CO2 Degas', 'Peak 7-28d', 'Skip If Unknown']
  },
  flowchart_flow: {
    title: 'Flowchart Step 2: Water Flow & Timing Gate',
    pose: 'detective',
    look: 'Compares your actual drawdown time against predicted target before altering grind or kettle temperature.',
    say: 'If water finished 45 seconds late, the filter choked or bed channeled — blind thermal changes will not fix hydraulic resistance!',
    why: 'Flow rate proves whether particle distribution or water temperature caused your taste symptom.',
    script: 'Water speed never lies! Fast drain points to coarse grind or channeling; slow drain points straight to fines clogging the bed.',
    beginnerScript: 'Looks at whether your brew dripped too fast, too slow, or right on schedule.',
    expertScript: 'Priority 2 hydraulic branch isolates drawdown velocity delta before taste-driven grind/temp/ratio modifications.',
    chips: ['Fast vs Slow', 'Bed Resistance', 'Hydraulic Check']
  },
  manual_override: {
    title: 'Manual Next-Cup Recipe Override',
    pose: 'talk',
    look: 'Power-user sliders/inputs to tweak Next Temperature, Grind, Dose, or Water directly with hardware safety guardrails.',
    say: 'Want to nudge just 2 degrees warmer or 1 click finer than my recommendation? Override right here — I keep every value inside safe hardware limits.',
    why: 'Safety clamping prevents accidental 0-click burr lockup or out-of-range kettle numbers.',
    script: 'You are the head barista! Override any parameter here and I will protect your grinder minimum setting and kettle limits automatically.',
    beginnerScript: 'Switch to Moderate or Expert in Settings if you want manual recipe override controls.',
    expertScript: 'Bounded manual override clamped to [100–212°F], >= grinder minSafeRaw, [1–150g] dose, and [10–3000g] water.',
    chips: ['Safe Clamping', 'Exact Clicks', 'Barista Control']
  },
  yield: {
    title: 'Cup Yield & Flash-Iced Solver',
    pose: 'pour',
    look: 'Solve how much liquid lands in your mug after grounds absorb ~2.1x their weight, or split water into hot pour + ice cubes.',
    say: 'Japanese Flash-Iced brews concentrated hot coffee directly over weighed ice so delicate fruit aromatics lock into the glass.',
    why: 'Wet coffee grounds hold onto roughly double their dry weight in water — subtracting retention prevents half-empty mugs.',
    script: 'Want an exact mug volume or sparkling Flash-Iced carafe? I subtract what the grounds drink so every gram in your cup is accounted for!',
    beginnerScript: 'Pick how full you want your glass — I calculate the hot pour and ice cube weights automatically.',
    expertScript: '3-Regime Flash-Iced enthalpy balance and wet-bed retention mass conservation (r_w = 2.1 g/g).',
    chips: ['Flash-Iced', 'Carafe Yield', 'Retention Math']
  },
  cost: {
    title: 'Cost & 2-Bag Value Compare',
    pose: 'detective',
    look: 'Compare two bags across grams, ounces, or pounds — factoring both $/cup and whether bulk beans go stale before you finish them.',
    say: 'A cheap 2-pound bulk bag is only a bargain if you drink or freeze it before aroma fades past Day 26!',
    why: 'Normalizing 200g, 250g, 12oz, and 2lb bags to $/100g and $/cup spots true specialty value instantly.',
    script: 'Let us put two bags in the ring! Comparing 250g against 2lb side-by-side shows your real cost per cup and whether the freezer saves the day.',
    beginnerScript: 'Type price, bag size, and pick g, oz, or lb — I tell you which bag actually saves you money.',
    expertScript: 'Normalizes mass units (g/oz/lb) with dial-in purge waste and 26-day peak freshness ceiling.',
    chips: ['g / oz / lb', 'Peak Cup Cost', 'Gear ROI']
  },
  bagcmp: {
    title: '2-Bag Head-to-Head Compare',
    pose: 'detective',
    look: 'Enter price, weight, and unit (g / oz / lb) for Bag A and Bag B to see the true cost winner.',
    say: 'Twelve-ounce bags are 340g, two-pound bags are 907g — unit conversion makes price per cup crystal clear.',
    why: 'Roasters use different bag sizes so shelf stickers deceive at a glance; normalizing by gram exposes real savings.',
    script: 'Bag A versus Bag B! Pick grams, ounces, or pounds and watch the real per-cup winner jump right off the ledger.',
    beginnerScript: 'Compare any two coffee bags even when one is in grams and the other is in pounds.',
    expertScript: 'Cross-unit $/100g and $/cup comparator with pace-capped peak freshness accounting.',
    chips: ['Bag A vs B', 'Unit Convert', 'True Savings']
  },
  freshness: {
    title: 'Bean Freshness & Freezer Calendar',
    pose: 'greet',
    look: 'Track days off-roast, peak flavor windows, remaining grams across your open bags, and 0 \u00B0F freezer slowdown.',
    say: 'Air-tight freezing at 0 \u00B0F slows coffee staling roughly 12x — freeze extra doses right at peak flavor!',
    why: 'Too fresh means trapped CO2 disrupts extraction; too old means flat cardboard. Peak windows keep every cup vibrant.',
    script: 'Timing is everything! See which open bag is hitting its sweet-spot peak window today and how long a 0 \u00B0F cryo freeze buys you.',
    beginnerScript: 'Shows when your bags taste best and how many grams are left in your pantry.',
    expertScript: 'Arrhenius 0 \u00B0F 12.3x staling kinetics paired with live BTStorage bag inventory and peak-window trajectories.',
    chips: ['Peak Window', 'Freeze 0 \u00B0F', 'Bag Inventory']
  },
  caffeine: {
    title: 'Daily Caffeine & Bedtime Cutoff',
    pose: 'talk',
    look: 'Plot morning, afternoon, and night caffeine curves against your safe Deep-Sleep bedtime cutoff.',
    say: 'Caffeine has roughly a 5-hour half-life — an innocent 4 PM espresso can leave half its kick awake at 9 PM!',
    why: 'Tracking active mg alongside plain-English Alertness protects deep N3 restorative sleep without giving up morning joy.',
    script: 'Love coffee AND deep sleep? Drop your cups on the timeline to spot your exact Last Safe Sip before bedtime!',
    beginnerScript: 'See when your afternoon coffee wears off so you fall asleep fast and wake up refreshed.',
    expertScript: 'Borbely two-process alertness curve with Bateman 24h caffeine pharmacokinetics and SWS sleep threshold.',
    chips: ['Bedtime Cutoff', 'Half-Life', 'Alertness']
  },
  cupping: {
    title: 'Multi-Bowl Side-by-Side Cupping',
    pose: 'detective',
    look: 'Compare 1 to 5 coffees side-by-side cleanly: start blank, tap 1–9 trait scores per bowl, and track the 4m/8m/12m clock.',
    say: 'Tasting two coffees side by side teaches your tongue ten times faster than drinking one mug alone!',
    why: 'Direct bowl-to-bowl contrast immediately reveals differences in acidity sparkle, sweetness, and clean finish.',
    script: 'Welcome to the cupping table! Every bowl starts completely blank — score Bowl 1, Bowl 2, and Bowl 3 side-by-side at your own pace.',
    beginnerScript: 'Line up two or three coffees, tap 1 to 9 on any flavor box, and see which bowl wins!',
    expertScript: 'Independent 1–5 bowl SCA/CVA 104-2024 comparative scoring cockpit with blind shuffle and defect deductions.',
    chips: ['Blank Start', '1-9 Traits', 'Blind Shuffle']
  },
  rescue: {
    title: 'In-Mug Rescue & Milk Guide',
    pose: 'wince',
    look: 'Save a flawed cup already sitting in your mug using bypass hot water, a tiny saline drop, cooling, or warm milk.',
    say: 'A single tiny drop of 20% saline solution quiets harsh bitterness without making coffee taste salty!',
    why: 'Sodium ions block bitter taste receptors on the tongue while hot bypass water rescues overly concentrated brews.',
    script: 'Do not dump that mug down the sink yet! Tell me how it tastes and I will hand you a 10-second kitchen rescue.',
    beginnerScript: 'Too strong, bitter, or sour right now? Tap the taste and save your cup in seconds.',
    expertScript: 'Post-brew thermal, dilution, Na+ receptor gating, and whey denaturation (55-65 C vs 68 C+) rescue solver.',
    chips: ['Saline Drop', 'Bypass Water', 'Milk Sweet Spot']
  },
  brewchart: {
    title: 'Brew Chart (Strength x Extraction)',
    pose: 'detective',
    look: 'Extraction % runs left-to-right (Sour -> Bitter); Strength %TDS runs bottom-to-top (Tea-Like -> Syrupy).',
    say: 'Think of the green Sweet Spot box as flavor paradise — balanced sweetness without sour pinch or dry bite!',
    why: 'Separating Strength from Extraction shows whether you need a grind change (left/right) or a ratio change (up/down).',
    script: 'Here is the classic Brewing Control Chart, zero squinting required! Every dot is a brew you logged — tap anywhere to aim your next cup.',
    beginnerScript: 'Right and left control sour vs bitter; up and down control weak vs strong. Aim for the green Sweet Spot!',
    expertScript: '2D %EY x %TDS control surface with KDE personal sweet-spot contours and mass-conservation iso-ratio curves.',
    chips: ['Sweet Spot', 'Extraction %', 'Strength TDS']
  },
  agtron_bean: {
    title: 'Whole Bean Agtron (Exterior)',
    pose: 'detective',
    look: 'Infrared roast lightness score of whole roasted beans (25 = very dark French, 65 = medium, 95+ = Nordic light).',
    say: 'Comparing Whole Bean against Ground reveals whether the outside scorched faster than the center!',
    why: 'Higher Agtron numbers mean lighter, denser roasts that reward hotter brew water and slightly finer grinding.',
    script: 'Slide Whole Bean Agtron to match the outside shell color — paired with Ground Agtron it reveals roast evenness!',
    beginnerScript: 'Lower numbers are darker roasts; higher numbers are lighter roasts.',
    expertScript: 'NIR whole-bean reflectance on SCA Gourmet scale mapped against Commercial, Tonino, and Colorette.',
    chips: ['Exterior Shell', '25-105 Scale', 'Roast Evenness']
  },
  agtron_ground: {
    title: 'Ground Core Agtron (Interior)',
    pose: 'detective',
    look: 'Roast color after grinding exposes the bean interior — normally 3 to 10 points lighter than the whole bean shell.',
    say: 'A huge +15 gap between Bean and Ground means fast exterior roasting; drop kettle heat 1-2 C to keep bitterness out.',
    why: 'Brew water touches ground interiors directly, so Ground Agtron is our sharpest predictor of solubility and kettle temp.',
    script: 'Ground Agtron peeks inside the roasted seed! Keep the Bean-to-Ground delta gentle for sweet, even extraction.',
    beginnerScript: 'Measures the inside color of your ground coffee so we can pick the sweetest water temperature.',
    expertScript: 'Core reflectance delta (Ground - Bean) quantifies conductive/convective roast gradient and thermal setpoint.',
    chips: ['Interior Core', 'Bean-Ground Delta', 'Kettle Temp']
  },
  buy: {
    title: 'Buying Guide (Will I Love This Bag?)',
    pose: 'celebrate',
    look: 'Check a coffee bag in the aisle — tap Origin, Roast, Process, Elevation, and Bag Notes (or Don\'t Know anytime).',
    say: 'Before spending $22 on a mystery bag, match its label traits against what you actually loved at home!',
    why: 'Combines your personal rating history with honest confidence weighting so you dodge dud bags and find hidden gems.',
    script: 'Standing in front of a wall of coffee bags? Tap what is printed on the label and I will give you an honest match verdict!',
    beginnerScript: 'Check whether a new bag fits your favorite flavors before you buy it.',
    expertScript: 'Confidence-weighted shelf-bag compatibility scorer grounded in Empirical Bayes personal palate posteriors.',
    chips: ['Match Verdict', 'Roast & Process', 'Confidence %']
  },
  flavorwheel: {
    title: 'Readable Flavor Wheel & 36 Vials',
    pose: 'greet',
    look: 'Browse 8 clean flavor families and 85+ descriptors — tap any family to zoom in without squinting.',
    say: 'You never need to taste 85 words at once! Start with broad family (Fruit, Floral, Sweet, Cocoa), then zoom closer.',
    why: 'Training aroma recognition connects what you smell in the morning to words on roaster labels.',
    script: 'No microscope needed! Tap any flavor family to zoom into crisp readable notes and explore the 36-vial sensory kit.',
    beginnerScript: 'Pick a broad flavor family like Fruit or Chocolate first, then tap specific tastes you notice.',
    expertScript: 'Hierarchical 8-family sensory wheel with zoomable family focus, constellation view, and Le Nez 36-vial tracker.',
    chips: ['8 Families', 'Zoom In', '36 Vials']
  },
  wheels: {
    title: 'Build 145: 5 Sensory & Fix Wheels',
    pose: 'detective',
    look: 'Switch across Smell, Taste, Finish, Mouthfeel, and Fix wheels to name what is in your mug.',
    say: 'Mouthfeel is texture (silky vs chalky), Finish is what lingers after swallowing, and Fix turns any flaw into a next-cup move!',
    why: 'Giving a cup accurate plain-English names makes diagnosing sour, astringent, or hollow brews effortless.',
    script: 'Five classic wheels, zero gatekeeping! Spin through Smell, Taste, Finish, Mouthfeel, and What Do I Change to name every sip.',
    beginnerScript: 'Tap a wheel to find plain-English words for what you smell, taste, and feel in your cup.',
    expertScript: '5-wheel sensory & diagnostic taxonomy (AROMA, FLAVOR, AFTER, MOUTH, FIX) aligned with SCA-103 and Step 6 dial-in.',
    chips: ['Smell', 'Taste', 'Mouthfeel', 'Fix']
  },
  folklore: {
    title: 'Solid Science or Coffee Folklore?',
    pose: 'talk',
    look: 'Test popular barista claims against peer-reviewed brewing physics and sensory trials.',
    say: 'Spoiler: boiling kettle water cannot burn beans that already survived 210 C in a roaster drum!',
    why: 'Separating verified physics from internet superstition keeps your morning routine calm, cheap, and delicious.',
    script: 'Grab your lab coat! Tap any famous coffee claim to see whether peer-reviewed evidence stamps it Solid Science or Folklore.',
    beginnerScript: 'Fun myth-busting cards showing which coffee rules are real and which ones you can ignore!',
    expertScript: 'Evidence-graded coffee claims citing primary thermodynamics, sensory trials, and pharmacokinetic studies.',
    chips: ['Solid Science', 'Myth Debunked', 'Citations']
  },
  academy: {
    title: 'BeanTelligence Academy & Vault',
    pose: 'celebrate',
    look: '5-bowl SCA/CVA cupping table, peer-reviewed coffee myth-busters, and full backup vault.',
    say: 'Five-bowl cupping table, myth-busters, and backup vault.',
    why: 'Blind multi-bowl scoring, science-checked myths, and portable encrypted backups keep your palate sharp and history safe.',
    script: 'SCA cupping table, coffee myth-busters and backup vault!',
    beginnerScript: 'Explore coffee science guides, myth-busters, and safe backups in one place!',
    expertScript: 'Hosts SCA/CVA multi-bowl sensory sheets, evidence-graded folklore diagnostics, and lossless 129-column vault export/import.',
    chips: ['5-Bowl Cupping', 'Myth-Busters', 'Vault']
  }
};

/* ==================== REAL WEB AUDIO + SPEECHSYNTHESIS + GEMINI PIXAR MASCOT VOICE (BTBeanjaminVoice / BTAudio / BTTimerAudio) ==================== */
const _BT_GEMINI_LOCAL_LS_KEY = 'brew-and-cup-gemini-local-v1';
const _BT_VOICE_ID_LOCAL_LS_KEY = 'brew-and-cup-beanjamin-voice-id-v1';
const _BT_VOICE_IDB_NAME = 'bt-beanjamin-voice-cache-v1';
const _BT_VOICE_IDB_STORE = 'clips';

const _BT_VOICE_STYLES = {
  celebrate: 'ecstatic, cheering, joyful celebration',
  wince:     'comedically disgusted, dramatic wince and playful groan',
  concise:   'gentle, cozy, calm early-morning warmth',
  detective: 'curious, upbeat detective having a cheerful aha moment',
  sidekick:  'cheerful, lively, and friendly'
};

function _resolveCatalogVoiceStyle(clipId, isConcise) {
  if (isConcise) return _BT_VOICE_STYLES.concise;
  const k = String(clipId || '').trim().toLowerCase();
  const entry = BTBeanjaminCatalog[k];
  if (entry && entry.style) return entry.style;
  if (k === 'celebrate' || k === 'finish' || k === 'golden_sip' || k === 'verdict_love' || k === 'review' || k === 'palate') return _BT_VOICE_STYLES.celebrate;
  if (k === 'wince' || k === 'verdict_nope') return _BT_VOICE_STYLES.wince;
  if (k === 'adjust' || k === 'recipe' || k === 'tools' || k === 'grinder' || k === 'grind' || k === 'ratio' || k === 'verdict_meh') return _BT_VOICE_STYLES.detective;
  return _BT_VOICE_STYLES.sidekick;
}

const BTAudio = (function() {
  let audioCtx = null;
  let unlocked = false;
  let lastSpokenText = '';
  let speakingNow = false;
  let bjManifestCache = null;
  let bjManifestTried = false;
  let bjManifestPromise = null;
  let resolvedBeanjaminVoiceId = '';
  let voiceIdPromise = null;
  let currentExternalAudio = null;
  const staticBytesCache = Object.create(null);
  const lastPoolPick = Object.create(null);
  const listeners = new Set();
  const speakingListeners = new Set();

  const WITTY_CUES = {
    bloom:       BTBeanjaminCatalog.bloom.script,
    pour:        BTBeanjaminCatalog.pour.script,
    second_pour: BTBeanjaminCatalog.second_pour.script,
    final_pour:  BTBeanjaminCatalog.final_pour.script,
    swirl:       BTBeanjaminCatalog.swirl.script,
    drawdown:    BTBeanjaminCatalog.drawdown.script,
    finish:      BTBeanjaminCatalog.finish.script,
    golden_sip:  BTBeanjaminCatalog.golden_sip.script,
    preview:     BTBeanjaminCatalog.preview.script
  };

  const CONCISE_CUES = {
    bloom:       'Bloom. Gentle swirl.',
    pour:        'Pour steady.',
    second_pour: 'Second pour.',
    final_pour:  'Final pour to target.',
    swirl:       'Gentle swirl.',
    drawdown:    'Drawdown.',
    finish:      'Brew complete.',
    golden_sip:  '140 Fahrenheit. Golden sip.',
    preview:     'Six AM mode: concise brew cues active.'
  };

  function getGeminiApiKey() {
    try {
      if (typeof localStorage !== 'undefined') {
        return String(localStorage.getItem(_BT_GEMINI_LOCAL_LS_KEY) || '').trim();
      }
    } catch (e) {}
    return '';
  }

  function setGeminiApiKey(key) {
    const clean = String(key == null ? '' : key).trim().slice(0, 256);
    try {
      if (typeof localStorage !== 'undefined') {
        if (clean) localStorage.setItem(_BT_GEMINI_LOCAL_LS_KEY, clean);
        else localStorage.removeItem(_BT_GEMINI_LOCAL_LS_KEY);
      }
    } catch (e) {}
    return !!clean;
  }

  function uiClicksEnabled() {
    if (!app || !app.prefs) return true;
    return app.prefs.uiClicks !== false;
  }

  function setUiClicks(on) {
    if (app && app.prefs) {
      app.prefs.uiClicks = !!on;
      writePrefsMirror();
      scheduleDraft();
    }
    return uiClicksEnabled();
  }

  /* Block jarring robotic OS SpeechSynthesis by default so BeanTelligence speaks in real Beanjamin studio voice */
  function allowDeviceFallback() {
    if (!app || !app.prefs) return false;
    return app.prefs.allowDeviceVoiceFallback === true;
  }

  function setAllowDeviceFallback(on) {
    if (app && app.prefs) {
      app.prefs.allowDeviceVoiceFallback = !!on;
      writePrefsMirror();
      scheduleDraft();
    }
    return allowDeviceFallback();
  }

  function _setSpeaking(on) {
    speakingNow = !!on;
    if (typeof document !== 'undefined' && document.body) {
      document.body.classList.toggle('speaking', speakingNow);
    }
    speakingListeners.forEach(function(fn) {
      try { fn(speakingNow); } catch (e) {}
    });
  }

  function subscribeSpeaking(fn) {
    if (typeof fn !== 'function') return function() {};
    speakingListeners.add(fn);
    return function() { speakingListeners.delete(fn); };
  }

  function mode() {
    if (!app || !app.prefs) return 'voice';
    return normalizeTimerAudioMode(app.prefs.timerAudioMode || app.prefs.sound || 'voice');
  }

  let speechPrimed = false;

  function setMode(m) {
    const clean = normalizeTimerAudioMode(m);
    if (app && app.prefs) {
      app.prefs.timerAudioMode = clean;
      app.prefs.sound = clean === 'silent' ? 'off' : (clean === 'chimes' ? 'chime' : (clean === 'concise' ? 'concise' : 'voice'));
      app.prefs.soundOff = clean === 'silent';
    }
    if (clean !== 'voice' && clean !== 'concise') {
      stopSpeech();
    }
    if (clean !== 'silent') {
      unlock();
    }
    writePrefsMirror();
    scheduleDraft();
    listeners.forEach(function(fn) {
      try { fn(clean); } catch (e) {}
    });
    return clean;
  }

  function cycleMode() {
    const cur = mode();
    const next = cur === 'voice' ? 'concise' : (cur === 'concise' ? 'chimes' : (cur === 'chimes' ? 'silent' : 'voice'));
    return setMode(next);
  }

  function listVoices() {
    try {
      if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.speechSynthesis.getVoices === 'function') {
        const all = window.speechSynthesis.getVoices() || [];
        return Array.isArray(all) ? all.slice() : [];
      }
    } catch (e) {}
    return [];
  }

  function getVoice() {
    return (app && app.prefs && typeof app.prefs.voiceName === 'string') ? app.prefs.voiceName : '';
  }

  function setVoice(name) {
    if (app && app.prefs) {
      app.prefs.voiceName = String(name || '').slice(0, 120);
      writePrefsMirror();
      scheduleDraft();
    }
    return getVoice();
  }

  function subscribe(fn) {
    if (typeof fn !== 'function') return function() {};
    listeners.add(fn);
    return function() { listeners.delete(fn); };
  }

  function unlock() {
    let ok = false;
    try {
      if (typeof window !== 'undefined') {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) {
          if (!audioCtx) {
            audioCtx = new AC();
          }
          if (audioCtx.state === 'suspended' && typeof audioCtx.resume === 'function') {
            audioCtx.resume().catch(function() {});
          }
          if (!unlocked && audioCtx && typeof audioCtx.createBuffer === 'function') {
            const silentBuf = audioCtx.createBuffer(1, 1, 22050);
            const src = audioCtx.createBufferSource();
            src.buffer = silentBuf;
            src.connect(audioCtx.destination);
            if (typeof src.start === 'function') src.start(0);
            unlocked = true;
          }
          ok = true;
        }
        if (!speechPrimed && window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function' && !window.speechSynthesis.speaking) {
          speechPrimed = true;
          const prime = new window.SpeechSynthesisUtterance('');
          prime.volume = 0;
          window.speechSynthesis.speak(prime);
        }
      }
    } catch (e) {}
    return ok;
  }

  function _playTone(freqHz, durationSec, peakGain, delaySec, oscType) {
    try {
      if (!unlock() || !audioCtx) return false;
      const now = audioCtx.currentTime + Math.max(0, +delaySec || 0);
      const dur = Math.max(0.05, +durationSec || 0.25);
      const gainVal = Math.max(0.01, Math.min(0.5, +peakGain || 0.20));
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = oscType || 'sine';
      osc.frequency.setValueAtTime(freqHz, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(gainVal, now + Math.min(0.016, dur * 0.2));
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.03);
      return true;
    } catch (e) {
      return false;
    }
  }

  function playUiClick(opts) {
    if (mode() === 'silent' && !(opts && opts.force)) return false;
    if (!uiClicksEnabled() && !(opts && opts.force)) return false;
    const ok = _playTone(1580, 0.032, 0.065, 0, 'triangle');
    _playTone(2340, 0.022, 0.03, 0.004, 'sine');
    return ok;
  }

  function playCountdownPip(secLeft, opts) {
    if (mode() === 'silent' && !(opts && opts.force)) return false;
    const s = Math.round(+secLeft || 1);
    const freq = s <= 1 ? 740 : 587;
    return _playTone(freq, s <= 1 ? 0.13 : 0.11, 0.18, 0, 'sine');
  }

  function playPrePourWarning(opts) {
    if (mode() === 'silent' && !(opts && opts.force)) return false;
    /* -3s Pre-pour warning (G4 -> B4) */
    const ok = _playTone(392.00, 0.13, 0.18, 0, 'sine');
    _playTone(493.88, 0.16, 0.20, 0.12, 'triangle');
    return ok;
  }

  function playStepChime(opts) {
    if (mode() === 'silent' && !(opts && opts.force)) return false;
    /* Warm rosewood marimba + bronze kettle bell harmonic pour chime (C5+E5+G5 chord) */
    const ok1 = _playTone(523.25, 0.36, 0.17, 0, 'sine');
    _playTone(659.25, 0.34, 0.13, 0.02, 'triangle');
    _playTone(783.99, 0.32, 0.11, 0.04, 'sine');
    return ok1;
  }

  function playMidPourTick(opts) {
    if (mode() === 'silent' && !(opts && opts.force)) return false;
    /* 50% mid-pour gentle pulse */
    return _playTone(880.00, 0.085, 0.13, 0, 'sine');
  }

  function playProgressChime(pct, opts) {
    if (mode() === 'silent' && !(opts && opts.force)) return false;
    const p = Math.round(+pct || 0);
    const f = p >= 75 ? 783.99 : (p >= 50 ? 659.25 : 587.33);
    const ok = _playTone(f, 0.14, 0.14, 0, 'sine');
    _playTone(f * 1.25, 0.12, 0.08, 0.05, 'triangle');
    return ok;
  }

  function playTargetWeightPip(opts) {
    if (mode() === 'silent' && !(opts && opts.force)) return false;
    const ok = _playTone(1046.50, 0.11, 0.17, 0, 'sine');
    _playTone(1318.51, 0.12, 0.14, 0.11, 'sine');
    return ok;
  }

  function playFinishChord(opts) {
    if (mode() === 'silent' && !(opts && opts.force)) return false;
    /* Golden celebration chord (C5-E5-G5-C6) */
    const notes = [523.25, 659.25, 783.99, 1046.50];
    let ok = false;
    for (let i = 0; i < notes.length; i++) {
      if (_playTone(notes[i], 0.52, 0.18, i * 0.10, 'sine')) ok = true;
    }
    return ok;
  }

  function playGoldenSipBell(opts) {
    if (mode() === 'silent' && !(opts && opts.force)) return false;
    const ok = _playTone(1046.5, 0.64, 0.18, 0, 'sine');
    _playTone(1568, 0.52, 0.09, 0.03, 'sine');
    _playTone(2093, 0.40, 0.04, 0.06, 'triangle');
    return ok;
  }

  function stopSpeech() {
    _setSpeaking(false);
    try {
      if (currentExternalAudio) {
        currentExternalAudio.pause();
        currentExternalAudio = null;
      }
    } catch (e) {}
    try {
      const cap = (typeof window !== 'undefined') ? window.Capacitor : null;
      const nativePlugin = cap && cap.Plugins && cap.Plugins.XBloomNative;
      if (nativePlugin && typeof nativePlugin.stopSpeech === 'function') {
        Promise.resolve(nativePlugin.stopSpeech()).catch(function() {});
      }
    } catch (e) {}
    try {
      if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.speechSynthesis.cancel === 'function') {
        window.speechSynthesis.cancel();
      }
    } catch (e) {}
  }

  function _speakWebSpeech(clean, opts) {
    opts = opts || {};
    try {
      if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function') {
        window.speechSynthesis.cancel();
        const utt = new window.SpeechSynthesisUtterance(clean);
        utt.lang = opts.lang || 'en-US';
        const isConciseMode = (opts.concise != null) ? !!opts.concise : (mode() === 'concise');
        utt.rate = typeof opts.rate === 'number' ? opts.rate : (isConciseMode ? 0.98 : 1.06);
        utt.pitch = typeof opts.pitch === 'number' ? opts.pitch : (isConciseMode ? 1.08 : 1.18);
        utt.volume = typeof opts.volume === 'number' ? opts.volume : 1.0;
        const voices = listVoices();
        const preferred = getVoice();
        const picked = (preferred ? voices.find(function(v) { return v.name === preferred || v.voiceURI === preferred; }) : null) ||
          voices.find(function(v) { return /^en[-_]US/i.test(v.lang); }) ||
          voices.find(function(v) { return /^en/i.test(v.lang); });
        if (picked) utt.voice = picked;
        _setSpeaking(true);
        utt.onstart = function() { _setSpeaking(true); };
        utt.onend = function() { _setSpeaking(false); };
        utt.onerror = function() { _setSpeaking(false); };
        window.speechSynthesis.speak(utt);
        return true;
      }
    } catch (e) {
      _setSpeaking(false);
    }
    return false;
  }

  function _resolveCueText(textOrKey, opts) {
    const rawKey = String(textOrKey == null ? '' : textOrKey).trim();
    const normKey = rawKey.toLowerCase();
    const useConcise = (opts && opts.concise != null) ? !!opts.concise : (mode() === 'concise');
    const pool = useConcise ? CONCISE_CUES : WITTY_CUES;
    let resolved = (Object.prototype.hasOwnProperty.call(pool, normKey) ? pool[normKey] : '') ||
      (Object.prototype.hasOwnProperty.call(WITTY_CUES, normKey) ? WITTY_CUES[normKey] : '');
    if (!resolved && normKey && typeof BTBeanjaminCatalog === 'object' && BTBeanjaminCatalog && Object.prototype.hasOwnProperty.call(BTBeanjaminCatalog, normKey)) {
      const entry = BTBeanjaminCatalog[normKey];
      if (entry && typeof entry === 'object') {
        if (useConcise && !(opts && opts.forceVoice && opts.concise == null)) {
          resolved = entry.say || entry.script || [entry.title, entry.why].filter(Boolean).join('. ');
        } else {
          const diff = getDifficulty();
          resolved = (diff === 'beginner' && entry.beginnerScript)
            ? entry.beginnerScript
            : ((diff === 'expert' && entry.expertScript)
              ? entry.expertScript
              : (entry.script || entry.say || [entry.title, entry.why].filter(Boolean).join('. ')));
        }
      }
    }
    return String(resolved || rawKey).replace(/\s+/g, ' ').trim();
  }

  const CLIP_ALIAS_MAP = {
    beans_blend: 'blend',
    beans_scan: 'beans',
    beans_stamped: 'beans',
    beans_onyx: 'beans',
    beans_dak: 'beans',
    beans_sey: 'beans',
    beans_roast: 'roast',
    beans_roast_set: 'roast',
    beans_process: 'process',
    beans_process_set: 'process',
    beans_origin: 'origin',
    beans_origin_set: 'origin',
    beans_varietal: 'varietal',
    beans_varietal_set: 'varietal',
    beans_roaster: 'roaster',
    beans_roast_date: 'roast_date',
    beans_elevation: 'elevation',
    beans_decaf: 'decaf',
    beans_bag_notes: 'bag_notes',
    beans_name: 'name',
    brew_hot_mode: 'style',
    brew_sculpt_pour: 'pour',
    brew_recipe_updated: 'recipe',
    brew_saved_golden: 'verdict_love',
    xbloom_paused: 'xbloom_stopped',
    xbloom_resumed: 'xbloom_brew_start',
    r2_connected: 'hardware',
    scale_connected: 'hardware',
    fix_great: 'verdict_love',
    taste_balanced: 'verdict_love',
    academy_split_g2: 'second_pour',
    academy_split_g3: 'final_pour',
    academy_split_done: 'finish',
    timer_start: 'bloom',
    timer_step_next: 'pour',
    update_ready: 'preview',
    cva_acidity: 'cva',
    cva_sweetness: 'cva',
    cva_overall: 'cva',
    actual_brew_log: 'time',
    flowchart_freshness: 'roast_date',
    manual_override: 'adjust',
    yield: 'ratio',
    cost: 'shop',
    bagcmp: 'shop',
    freshness: 'roast_date',
    cupping: 'cva',
    brewchart: 'adjust',
    agtron_bean: 'roast',
    agtron_ground: 'roast',
    buy: 'shop',
    flavorwheel: 'bag_notes',
    wheels: 'bag_notes',
    folklore: 'academy',
    step: 'pour',
    golden: 'golden_sip'
  };

  function _normalizeClipAlias(key) {
    const k = String(key || '').trim().toLowerCase();
    if (!k) return '';
    if (Object.prototype.hasOwnProperty.call(CLIP_ALIAS_MAP, k)) return CLIP_ALIAS_MAP[k];
    if (k.indexOf('beans_') === 0 && k.length > 6 && k !== 'beans_scan' && k !== 'beans_stamped' && k.indexOf('_set') < 0) {
      return k.slice(6);
    }
    return k;
  }

  function _inferBeanjaminClipId(text, rawKey) {
    const s = String(text || rawKey || '').toLowerCase();
    if (!s) return '';
    /* xBloom & Hardware events */
    if (/xbloom/.test(s)) {
      if (/connect|pair|linked/.test(s)) return 'xbloom_connected';
      if (/beam|arm|push/.test(s)) return 'xbloom_beamed';
      if (/pause/.test(s)) return 'xbloom_paused';
      if (/resum/.test(s)) return 'xbloom_resumed';
      if (/stop|cancel/.test(s)) return 'xbloom_stopped';
      if (/tare|zero/.test(s)) return 'xbloom_tare';
      if (/complete|done|finish/.test(s)) return 'xbloom_done';
      if (/start|grind|brew/.test(s)) return 'xbloom_brew_start';
      return 'xbloom_cockpit';
    }
    if (/difluid|refractometer|\br2\b/.test(s)) return 'r2_connected';
    /* Academy 3-cup split */
    if (/glass\s*two|glass\s*#?2|caramel\s+sugars\s+wave/.test(s)) return 'academy_split_g2';
    if (/glass\s*three|glass\s*#?3|late\s+bitters\s+wave/.test(s)) return 'academy_split_g3';
    if (/three\s*cup\s*split|three-cup\s*split|blend\s+them/.test(s)) return 'academy_split_done';
    /* Timer & pour progression */
    if (/target\s+time\s+reached|stop\s+brew/.test(s)) return 'timer_target_reached';
    if (/golden\s+sip|sixty\s+degrees|140\s*(?:degrees|fahrenheit)/.test(s)) return 'golden_sip';
    if (/bloom/.test(s)) return 'bloom';
    if (/swirl|level\s+the\s+bed/.test(s)) return 'swirl';
    if (/drawdown|drain/.test(s)) return 'drawdown';
    if (/final\s+pour|last\s+pour/.test(s)) return 'final_pour';
    if (/second\s+pour|pour\s*(?:2|two)/.test(s)) return 'second_pour';
    if (/brew\s+complete|celebratory\s+sip/.test(s)) return 'finish';
    if (/sculpting\s+pour|pulse\s+sculpt/.test(s)) return 'brew_sculpt_pour';
    if (/pour|grams|steady\s+pace|next\s+step/.test(s)) return 'pour';
    /* Brew styles & Studio actions */
    if (/flash[\s-]*iced|iced\s+mode|crystal\s+ice/.test(s)) return 'brew_iced_mode';
    if (/hot\s+carafe|hot\s+pour/.test(s)) return 'brew_hot_mode';
    if (/golden\s+recipe|lock\s+golden/.test(s)) return 'brew_saved_golden';
    /* Beans & bag tags */
    if (/stamped\s+parsed|hang-tag|label\s+stamped/.test(s)) return 'beans_stamped';
    if (/scan|paste.*label/.test(s)) return 'beans_scan';
    if (/blend\s+beam|dual-hopper/.test(s)) return 'blend';
    if (/process\s+stamped/.test(s)) return 'beans_process_set';
    if (/origin\s+stamped/.test(s)) return 'beans_origin_set';
    if (/varietal\s+selected/.test(s)) return 'beans_varietal_set';
    if (/agtron|roast\s*\(/.test(s)) return 'beans_roast_set';
    /* Taste Doctor & Verdicts */
    if (/channel|both\s+sour\s+and\s+bitter|uneven/.test(s)) return 'fix_uneven';
    if (/sour|sharp|acidic|under-extract/.test(s)) return 'fix_sour';
    if (/bitter|ashy|burnt|over-extract/.test(s)) return 'fix_bitter';
    if (/weak|watery|thin/.test(s)) return 'fix_weak';
    if (/strong|heavy|intense/.test(s)) return 'fix_strong';
    if (/dry|papery|astringen|hollow/.test(s)) return 'fix_dry';
    if (/muddy|sludgy|choked|silt/.test(s)) return 'fix_muddy';
    if (/balanced|sweet\s+spot|great|dialed\s+in/.test(s)) return 'taste_balanced';
    /* Fallback cues */
    if (/update\s+is\s+ready|update\s+available/.test(s)) return 'update_ready';
    if (/recipe/.test(s)) return 'brew_recipe_updated';
    if (/grinder|clicks|micron/.test(s)) return 'grind';
    if (/temp|kettle|boiling/.test(s)) return 'temp';
    if (/ratio/.test(s)) return 'ratio';
    if (/water|mineral/.test(s)) return 'water';
    if (/cupping|bowl/.test(s)) return 'cupping';
    if (/caffeine|sleep/.test(s)) return 'caffeine';
    if (/fresh|freezer|degas/.test(s)) return 'freshness';
    return '';
  }

  function _buildStaticCandidates(clipKey, normKey, isConcise, diff, textForInfer) {
    const out = [];
    function pushRaw(k) {
      if (!k) return;
      if (isConcise) {
        if (out.indexOf(k + '_concise') < 0) out.push(k + '_concise');
      }
      if (diff && diff !== 'moderate' && !isConcise) {
        if (out.indexOf(k + '_' + diff) < 0) out.push(k + '_' + diff);
      }
      /* Always fall back to standard studio Beanjamin clip so Concise / Beginner / Expert never drop to robotic OS TTS */
      if (out.indexOf(k) < 0) out.push(k);
    }
    pushRaw(clipKey);
    const aliasClip = _normalizeClipAlias(clipKey);
    if (aliasClip && aliasClip !== clipKey) pushRaw(aliasClip);
    if (normKey && normKey !== clipKey) {
      pushRaw(normKey);
      const aliasNorm = _normalizeClipAlias(normKey);
      if (aliasNorm && aliasNorm !== normKey) pushRaw(aliasNorm);
    }
    const inferred = _inferBeanjaminClipId(textForInfer, normKey);
    if (inferred) pushRaw(inferred);
    return out;
  }

  function _speakWebSpeechOrChime(clean, opts) {
    opts = opts || {};
    const allowOsRobot = (opts.allowDeviceFallback === true) || allowDeviceFallback();
    if (allowOsRobot && _speakWebSpeech(clean, opts)) return true;
    if (opts.chimeFallback !== false) {
      playStepChime({ force: !!opts.force });
    }
    return false;
  }

  function _speakNativeOrWeb(clean, opts) {
    opts = opts || {};
    try {
      const cap = (typeof window !== 'undefined') ? window.Capacitor : null;
      const nativePlugin = cap && cap.Plugins && cap.Plugins.XBloomNative;
      if (nativePlugin && typeof nativePlugin.speakCue === 'function') {
        _setSpeaking(true);
        return Promise.resolve(nativePlugin.speakCue({
          text: clean,
          queueMode: opts.queueMode || 'flush',
          rate: typeof opts.rate === 'number' ? opts.rate : 1.0,
          pitch: typeof opts.pitch === 'number' ? opts.pitch : 1.0
        })).then(function(res) {
          _setSpeaking(false);
          if (res && res.ok && !res.unavailable) return true;
          return _speakWebSpeechOrChime(clean, Object.assign({}, opts, { allowDeviceFallback: true }));
        }).catch(function() {
          _setSpeaking(false);
          return _speakWebSpeechOrChime(clean, Object.assign({}, opts, { allowDeviceFallback: true }));
        });
      }
    } catch (e) {
      _setSpeaking(false);
    }
    return Promise.resolve(_speakWebSpeechOrChime(clean, Object.assign({}, opts, { allowDeviceFallback: true })));
  }

  function speak(textOrKey, opts) {
    opts = opts || {};
    const curMode = mode();
    if (curMode === 'silent' && !opts.force) return Promise.resolve(false);
    const rawKey = String(textOrKey == null ? '' : textOrKey).trim();
    const normKey = rawKey.toLowerCase();
    const clipKey = String((opts && opts.clipId) || normKey).trim().toLowerCase();
    const clean = _resolveCueText(textOrKey, opts);
    if (!clean) return Promise.resolve(false);
    lastSpokenText = clean;

    if (curMode === 'chimes' && !opts.forceVoice) {
      if (opts.chimeFallback !== false) playStepChime({ force: !!opts.force });
      return Promise.resolve(false);
    }

    if (opts.timerPacer) {
      stopSpeech();
      return _speakNativeOrWeb(clean, opts);
    }
    const isConcise = (opts.concise != null) ? !!opts.concise : (curMode === 'concise');
    const diff = getDifficulty();
    const staticCandidates = _buildStaticCandidates(clipKey, normKey, isConcise, diff, clean);

    return _tryStaticCandidates(staticCandidates).then(function(playedStatic) {
      if (playedStatic) return true;
      const idbKey = opts.idbKey || (clipKey ? (clipKey + (isConcise ? ':concise' : ':' + diff)) : '');
      return _tryGeminiNeuralTts(clean, Object.assign({ clipId: clipKey, concise: isConcise, idbKey: idbKey }, opts)).then(function(geminiPlayed) {
        if (geminiPlayed) return true;
        return _speakWebSpeechOrChime(clean, opts);
      });
    }).catch(function() {
      return _speakWebSpeechOrChime(clean, opts);
    });
  }

  function _playBlobBytes(bytes, mimeType) {
    try {
      const blob = new Blob([bytes], { type: mimeType || 'audio/wav' });
      const url = URL.createObjectURL(blob);
      stopSpeech();
      const aud = new Audio(url);
      currentExternalAudio = aud;
      _setSpeaking(true);
      aud.onended = function() {
        _setSpeaking(false);
        if (currentExternalAudio === aud) currentExternalAudio = null;
        try { URL.revokeObjectURL(url); } catch (e) {}
      };
      aud.onerror = function() {
        _setSpeaking(false);
        if (currentExternalAudio === aud) currentExternalAudio = null;
        try { URL.revokeObjectURL(url); } catch (e) {}
      };
      return aud.play().then(function() { return true; }).catch(function() {
        _setSpeaking(false);
        return false;
      });
    } catch (e) {
      _setSpeaking(false);
      return Promise.resolve(false);
    }
  }

  function _openVoiceIdb() {
    try {
      if (typeof indexedDB === 'undefined' || !indexedDB.open) return Promise.resolve(null);
      return new Promise(function(resolve) {
        try {
          const req = indexedDB.open(_BT_VOICE_IDB_NAME, 1);
          req.onupgradeneeded = function() {
            const db = req.result;
            if (db && !db.objectStoreNames.contains(_BT_VOICE_IDB_STORE)) {
              db.createObjectStore(_BT_VOICE_IDB_STORE);
            }
          };
          req.onsuccess = function() { resolve(req.result || null); };
          req.onerror = function() { resolve(null); };
        } catch (e) { resolve(null); }
      });
    } catch (e) {
      return Promise.resolve(null);
    }
  }

  function _readVoiceIdb(cacheKey) {
    return _openVoiceIdb().then(function(db) {
      if (!db) return null;
      return new Promise(function(resolve) {
        try {
          const tx = db.transaction(_BT_VOICE_IDB_STORE, 'readonly');
          const req = tx.objectStore(_BT_VOICE_IDB_STORE).get(cacheKey);
          req.onsuccess = function() { resolve(req.result || null); };
          req.onerror = function() { resolve(null); };
        } catch (e) { resolve(null); }
      });
    });
  }

  function _writeVoiceIdb(cacheKey, bytes) {
    return _openVoiceIdb().then(function(db) {
      if (!db) return false;
      return new Promise(function(resolve) {
        try {
          const tx = db.transaction(_BT_VOICE_IDB_STORE, 'readwrite');
          tx.objectStore(_BT_VOICE_IDB_STORE).put(bytes, cacheKey);
          tx.oncomplete = function() { resolve(true); };
          tx.onerror = function() { resolve(false); };
        } catch (e) { resolve(false); }
      });
    });
  }

  function ensureBeanjaminVoiceId(apiKey) {
    if (resolvedBeanjaminVoiceId) return Promise.resolve(resolvedBeanjaminVoiceId);
    return _loadBeanjaminManifest().then(function(man) {
      if (man && man.voiceId) {
        resolvedBeanjaminVoiceId = String(man.voiceId);
        return resolvedBeanjaminVoiceId;
      }
      try {
        if (typeof localStorage !== 'undefined') {
          const storedId = String(localStorage.getItem(_BT_VOICE_ID_LOCAL_LS_KEY) || '').trim();
          if (storedId) {
            resolvedBeanjaminVoiceId = storedId;
            return storedId;
          }
        }
      } catch (e) {}
      if (!apiKey || typeof fetch !== 'function' || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
        return 'Puck';
      }
      if (voiceIdPromise) return voiceIdPromise;
      voiceIdPromise = fetch('https://generativelanguage.googleapis.com/v1beta/voices?type=prompted&language_code=en-US', {
        method: 'GET',
        headers: { 'x-goog-api-key': apiKey }
      }).then(function(r) {
        return (r && r.ok) ? r.json() : null;
      }).then(function(listDoc) {
        const voicesArr = Array.isArray(listDoc && listDoc.voices) ? listDoc.voices : [];
        const existing = voicesArr.find(function(v) { return v && v.display_name === 'Beanjamin Mascot' && v.id; });
        if (existing && existing.id) return existing.id;
        return fetch('https://generativelanguage.googleapis.com/v1beta/voices', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey
          },
          body: JSON.stringify({
            store: true,
            voice: {
              model: 'gemini-3.8-flash-lite-tts',
              type: 'prompted',
              display_name: 'Beanjamin Mascot',
              gender: 'male',
              language_code: 'en-US',
              prompted: {
                input: 'An upbeat, animated male specialty barista in his early 30s with a bright, agile, expressive high-tenor character voice, crisp diction, and joyful comedic warmth.'
              }
            }
          })
        }).then(function(cr) {
          return (cr && cr.ok) ? cr.json() : null;
        }).then(function(createdVoice) {
          const vid = createdVoice && (createdVoice.id || (createdVoice.voice && createdVoice.voice.id));
          return vid ? String(vid) : 'Puck';
        });
      }).catch(function() { return 'Puck'; }).then(function(vid) {
        const cleanVid = vid || 'Puck';
        if (cleanVid !== 'Puck') {
          resolvedBeanjaminVoiceId = cleanVid;
          try {
            if (typeof localStorage !== 'undefined') {
              localStorage.setItem(_BT_VOICE_ID_LOCAL_LS_KEY, cleanVid);
            }
          } catch (e) {}
        }
        voiceIdPromise = null;
        return cleanVid;
      });
      return voiceIdPromise;
    });
  }

  function _tryGeminiNeuralTts(clean, opts) {
    const apiKey = getGeminiApiKey();
    const cacheKey = opts && opts.idbKey ? String(opts.idbKey) : '';
    const checkCached = cacheKey ? _readVoiceIdb(cacheKey) : Promise.resolve(null);
    return checkCached.then(function(cachedBytes) {
      if (cachedBytes && cachedBytes.byteLength > 0) {
        return _playBlobBytes(cachedBytes, 'audio/wav');
      }
      if (!apiKey || typeof fetch !== 'function' || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
        return false;
      }
      const isConcise = (opts && opts.concise != null) ? !!opts.concise : (mode() === 'concise');
      const styleStr = (opts && opts.style) || _resolveCatalogVoiceStyle(opts && opts.clipId, isConcise);
      return ensureBeanjaminVoiceId(apiKey).then(function(voiceId) {
        return fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey
          },
          body: JSON.stringify({
            model: 'gemini-3.8-flash-lite-tts',
            input: [{
              type: 'user_input',
              content: [{
                type: 'text',
                text: clean,
                annotations: [{ type: 'speech_metadata', style: styleStr }]
              }]
            }],
            response_format: { type: 'audio' },
            generation_config: { speech_config: [{ voice: voiceId || 'Puck' }] }
          })
        });
      }).then(function(res) {
        if (!res || !res.ok) return false;
        return res.json().then(function(doc) {
          const steps = Array.isArray(doc && doc.steps) ? doc.steps : [];
          let b64 = '';
          const modelAudios = steps
            .filter(function(s) { return s && s.type === 'model_output'; })
            .reduce(function(acc, s) { return acc.concat(Array.isArray(s.content) ? s.content : []); }, [])
            .filter(function(c) { return c && c.type === 'audio' && c.data; });
          if (modelAudios.length) b64 = modelAudios[modelAudios.length - 1].data;
          else if (doc && doc.output_audio && doc.output_audio.data) b64 = doc.output_audio.data;
          if (!b64) return false;
          const bin = atob(b64);
          const bytes = new Uint8Array(bin.length);
          for (let k = 0; k < bin.length; k++) bytes[k] = bin.charCodeAt(k);
          if (cacheKey) _writeVoiceIdb(cacheKey, bytes);
          return _playBlobBytes(bytes, 'audio/wav');
        });
      }).catch(function() { return false; });
    }).catch(function() { return false; });
  }

  function _loadBeanjaminManifest() {
    if (typeof fetch !== 'function' || typeof location === 'undefined' || location.protocol === 'file:') {
      return Promise.resolve(null);
    }
    if (bjManifestTried) return Promise.resolve(bjManifestCache);
    if (bjManifestPromise) return bjManifestPromise;
    bjManifestPromise = fetch('./audio/beanjamin/manifest.json').then(function(r) {
      return (r && r.ok) ? r.json() : null;
    }).catch(function() { return null; }).then(function(doc) {
      bjManifestTried = true;
      bjManifestCache = (doc && typeof doc === 'object') ? Object.assign({ clips: {} }, doc) : { clips: {} };
      return bjManifestCache;
    });
    return bjManifestPromise;
  }

  function _mimeForClipUrl(url, hdrMime) {
    const u = String(url || '').toLowerCase();
    if (/\.mp3(?:\?|$)/.test(u)) return 'audio/mpeg';
    if (/\.ogg(?:\?|$)/.test(u)) return 'audio/ogg';
    if (/\.m4a(?:\?|$)/.test(u)) return 'audio/mp4';
    if (/\.wav(?:\?|$)/.test(u)) return 'audio/wav';
    return hdrMime || 'audio/mpeg';
  }

  function _pickAntiRepeatKey(doc, normKey) {
    const pools = doc && doc.pools;
    const list = pools && Array.isArray(pools[normKey]) ? pools[normKey] : null;
    if (!list || list.length <= 1) return normKey;
    const valid = list.filter(function(id) { return !!(doc.clips && doc.clips[id]); });
    if (valid.length <= 1) return valid[0] || normKey;
    const prev = lastPoolPick[normKey] || '';
    const fresh = valid.filter(function(id) { return id !== prev; });
    const chosen = fresh[Math.floor(Math.random() * fresh.length)] || valid[0];
    lastPoolPick[normKey] = chosen;
    return chosen;
  }

  function _tryStaticBeanjaminClip(clipId) {
    const normKey = String(clipId || '').trim().toLowerCase();
    if (!normKey) return Promise.resolve(false);
    return _loadBeanjaminManifest().then(function(doc) {
      /* Critical Zero-404 Console Guard: never fetch clip URL unless registered in manifest.clips */
      if (!doc || !doc.clips) return false;
      const chosenKey = _pickAntiRepeatKey(doc, normKey);
      const clipUrl = doc.clips[chosenKey] || doc.clips[normKey];
      if (!clipUrl) return false;
      const cached = staticBytesCache[chosenKey];
      if (cached && cached.bytes && cached.bytes.byteLength > 0) {
        return _playBlobBytes(cached.bytes, cached.mime);
      }
      return fetch(clipUrl).then(function(res) {
        if (!res || !res.ok) return false;
        const mime = _mimeForClipUrl(clipUrl, res.headers && res.headers.get ? res.headers.get('content-type') : '');
        return res.arrayBuffer().then(function(buf) {
          const bytes = new Uint8Array(buf);
          staticBytesCache[chosenKey] = { bytes: bytes, mime: mime };
          return _playBlobBytes(bytes, mime);
        });
      }).catch(function() { return false; });
    }).catch(function() { return false; });
  }

  function _tryStaticCandidates(keys) {
    const list = (Array.isArray(keys) ? keys : []).filter(Boolean);
    if (!list.length) return Promise.resolve(false);
    let idx = 0;
    function next() {
      if (idx >= list.length) return Promise.resolve(false);
      const k = list[idx++];
      return _tryStaticBeanjaminClip(k).then(function(ok) {
        return ok ? true : next();
      });
    }
    return next();
  }

  function speakCue(cueOrText, opts) {
    opts = opts || {};
    const curMode = mode();
    if (curMode === 'silent' && !opts.force) return Promise.resolve(false);
    const rawKey = String(cueOrText == null ? 'preview' : cueOrText).trim();
    const normKey = rawKey.toLowerCase();
    const clipKey = String((opts && opts.clipId) || normKey).trim().toLowerCase();
    const isConcise = (opts.concise != null) ? !!opts.concise : (curMode === 'concise');
    const clean = _resolveCueText(rawKey, opts);
    if (!clean) return Promise.resolve(false);
    if (opts.timerPacer) {
      stopSpeech();
      if (!opts.skipChime) playStepChime(opts);
      return _speakNativeOrWeb(clean, opts);
    }
    if (!opts.skipChime) playStepChime(opts);
    if (curMode === 'chimes' && !opts.forceVoice) {
      return Promise.resolve(true);
    }
    lastSpokenText = clean;
    const diff = getDifficulty();
    const candidates = _buildStaticCandidates(clipKey, normKey, isConcise, diff, (opts && opts.text) || clean);
    /* Priority Chain: (a) Static Beanjamin studio MP3 (manifest-gated + pool rotation) -> (b) Local Gemini Key + IDB cache -> (c) Chime (or Web Speech only if user opted in) */
    return _tryStaticCandidates(candidates).then(function(playedStatic) {
      if (playedStatic) return true;
      const idbKey = opts.idbKey || (clipKey ? (clipKey + (isConcise ? ':concise' : (diff !== 'moderate' ? ':' + diff : ''))) : '');
      return _tryGeminiNeuralTts(clean, Object.assign({ clipId: clipKey, concise: isConcise, idbKey: idbKey }, opts)).then(function(geminiPlayed) {
        if (geminiPlayed) return true;
        return _speakWebSpeechOrChime(clean, Object.assign({ chimeFallback: false }, opts));
      });
    }).catch(function() {
      return _speakWebSpeechOrChime(clean, Object.assign({ chimeFallback: true }, opts));
    });
  }

  function playExplanation(clipId, opts) {
    opts = opts || {};
    unlock();
    const curMode = mode();
    const key = String(clipId || 'menu').trim().toLowerCase();
    const entry = BTBeanjaminCatalog[key] || null;
    const diff = getDifficulty();
    const isConcise = (opts.concise != null) ? !!opts.concise : (curMode === 'concise');
    let scriptText = entry
      ? (diff === 'expert' && entry.expertScript ? entry.expertScript : (diff === 'beginner' && entry.beginnerScript ? entry.beginnerScript : (entry.script || [entry.title, entry.say, entry.why].filter(Boolean).join('. '))))
      : String(clipId || '');
    if (isConcise && CONCISE_CUES[key]) {
      scriptText = CONCISE_CUES[key];
    } else if (isConcise && entry && entry.say) {
      scriptText = String(entry.say);
    }
    lastSpokenText = scriptText;
    if (curMode === 'silent' && !opts.force) return Promise.resolve(false);
    if (curMode === 'chimes' && !opts.forceVoice) {
      if (opts.chimeFallback !== false) playStepChime({ force: !!opts.force });
      return Promise.resolve(false);
    }
    const candidates = _buildStaticCandidates(key, key, isConcise, diff, scriptText);
    return _tryStaticCandidates(candidates).then(function(playedStatic) {
      if (playedStatic) return true;
      return _tryGeminiNeuralTts(scriptText, Object.assign({
        clipId: key,
        concise: isConcise,
        style: _resolveCatalogVoiceStyle(key, isConcise),
        idbKey: key + (isConcise ? ':concise' : ':' + diff)
      }, opts)).then(function(geminiPlayed) {
        if (geminiPlayed) return true;
        return _speakWebSpeechOrChime(scriptText, Object.assign({ chimeFallback: false }, opts));
      });
    }).catch(function() {
      return _speakWebSpeechOrChime(scriptText, Object.assign({ chimeFallback: false }, opts));
    });
  }

  function hearBeanjamin(cueOrText, opts) {
    unlock();
    const norm = String(cueOrText || 'preview').trim().toLowerCase();
    if (BTBeanjaminCatalog[norm] && !WITTY_CUES[norm]) {
      return playExplanation(norm, Object.assign({ force: true, forceVoice: true }, opts || {}));
    }
    return speakCue(cueOrText || 'preview', Object.assign({ force: true, forceVoice: true }, opts || {}));
  }

  function testSound(opts) {
    unlock();
    const cur = mode();
    playStepChime({ force: true });
    if (cur === 'voice' || cur === 'concise') {
      hearBeanjamin('preview', Object.assign({ skipChime: true }, opts || {}));
      toast(cur === 'concise'
        ? 'Audio ready: Beanjamin Concise 6-AM + Warm Marimba Chimes.'
        : 'Audio ready: Beanjamin Witty Barista Voice + Marimba Chimes.');
    } else if (cur === 'chimes') {
      toast('Audio ready: Warm Chimes Only + 3-2-1 pips.');
    } else {
      toast('Played test chime (Mode is currently Silent).');
    }
    return true;
  }

  function modeLabel(m) {
    const k = normalizeTimerAudioMode(m || mode());
    if (k === 'chimes') return 'Warm Chimes';
    if (k === 'silent') return 'Muted';
    if (k === 'concise') return '6-AM Concise';
    return 'Beanjamin Witty';
  }

  function buildAudioBar(opts) {
    opts = opts || {};
    const bar = h('div', { class: 'bt-audio-bar' });
    const modes = [
      { key: 'voice',   label: 'Beanjamin Witty',        short: 'Witty',   icon: 'volume-up' },
      { key: 'concise', label: 'Beanjamin Concise 6-AM', short: '6-AM',    icon: 'caffeine-clock' },
      { key: 'chimes',  label: 'Warm Chimes Only',       short: 'Chimes',  icon: 'bell' },
      { key: 'silent',  label: 'Silent',                 short: 'Muted',   icon: 'volume-mute' }
    ];
    const seg = h('div', { class: 'bt-audio-seg', role: 'group', 'aria-label': 'Kitchen Timer Audio Mode' });

    function syncBtns() {
      const cur = mode();
      const btns = seg.querySelectorAll('button[data-audio-mode]');
      for (let i = 0; i < btns.length; i++) {
        const on = btns[i].getAttribute('data-audio-mode') === cur;
        btns[i].setAttribute('aria-pressed', String(on));
        btns[i].classList.toggle('is-active', on);
      }
    }

    modes.forEach(function(m) {
      seg.appendChild(h('button', {
        type: 'button',
        'data-audio-mode': m.key,
        'aria-pressed': String(mode() === m.key),
        onclick: function() {
          unlock();
          setMode(m.key);
          syncBtns();
          if (typeof opts.onChange === 'function') opts.onChange(m.key);
        }
      }, BTIcons.el(m.icon, { size: 14 }), h('span', { text: opts.compact ? m.short : m.label })));
    });

    const testBtn = h('button', {
      type: 'button',
      class: 'bt-audio-test-btn',
      onclick: function() {
        testSound();
        syncBtns();
      }
    }, BTIcons.el('volume-up', { size: 18 }), h('span', { text: 'Hear Beanjamin' }));

    bar.append(seg, testBtn);
    return bar;
  }

  function buildMenuSettingsPanel() {
    const wrap = h('div', { class: 'bt-audio-panel' });
    const modes = [
      { key: 'voice',   title: 'Beanjamin Witty (Witty Barista Voice)', desc: 'Alton-Brown-style spoken coffee science coach + warm marimba chimes', icon: 'volume-up' },
      { key: 'concise', title: 'Beanjamin Concise 6-AM',                 desc: 'Short, pre-caffeine step cues only — zero banter before sunrise', icon: 'caffeine-clock' },
      { key: 'chimes',  title: 'Warm Chimes Only (Clean Chimes)',        desc: 'Harmonic marimba bells & 3-2-1 countdown pips, zero speech', icon: 'bell' },
      { key: 'silent',  title: 'Silent',                                 desc: 'Visual timer only — zero sound or speech', icon: 'volume-mute' }
    ];

    const choiceRows = modes.map(function(m) {
      const btn = h('button', {
        type: 'button',
        class: 'bt-audio-choice',
        'data-audio-mode': m.key,
        'aria-pressed': String(mode() === m.key),
        onclick: function() {
          setMode(m.key);
          for (let i = 0; i < choiceRows.length; i++) {
            const b = choiceRows[i].querySelector('button');
            if (b) b.setAttribute('aria-pressed', String(b.getAttribute('data-audio-mode') === m.key));
          }
          render();
        }
      },
        h('span', { style: 'display:inline-flex;align-items:center;gap:10px' },
          BTIcons.medallion(m.icon, { size: 18, variant: 'sm' }),
          h('strong', { text: m.title })
        )
      );
      return h('div', { class: 'bt-audio-choice-row' },
        btn,
        h('span', { class: 'bt-audio-choice-desc', text: m.desc })
      );
    });

    const clickToggle = h('button', {
      type: 'button',
      class: 'bt-audio-choice',
      'aria-pressed': String(uiClicksEnabled()),
      onclick: function() {
        const next = !uiClicksEnabled();
        setUiClicks(next);
        clickToggle.setAttribute('aria-pressed', String(next));
        if (next) playUiClick({ force: true });
        render();
      }
    },
      h('span', { style: 'display:inline-flex;align-items:center;gap:10px' },
        BTIcons.medallion('sliders', { size: 18, variant: 'sm' }),
        h('strong', { text: 'Tactile UI Clicks: ' + (uiClicksEnabled() ? 'On' : 'Off') })
      )
    );

    const beanjaminOnlyToggle = h('button', {
      type: 'button',
      class: 'bt-audio-choice',
      'aria-pressed': String(!allowDeviceFallback()),
      onclick: function() {
        const nextAllowOs = !allowDeviceFallback();
        setAllowDeviceFallback(nextAllowOs);
        beanjaminOnlyToggle.setAttribute('aria-pressed', String(!nextAllowOs));
        toast(nextAllowOs
          ? 'Device TTS fallback enabled for unscripted lines.'
          : 'Beanjamin Voice Only active — robotic device voice blocked.');
        render();
      }
    },
      h('span', { style: 'display:inline-flex;align-items:center;gap:10px' },
        BTIcons.medallion('volume-up', { size: 18, variant: 'sm' }),
        h('strong', { text: 'Beanjamin Voice Only (Block Robot TTS): ' + (allowDeviceFallback() ? 'Off' : 'On') })
      )
    );

    const voices = listVoices();
    const curVoice = getVoice();
    const voiceOpts = [
      { value: '', label: voices.length ? 'Auto (Default English Voice)' : 'System Default / Chime Fallback' }
    ].concat(voices.slice(0, 30).map(function(v) {
      return { value: v.name, label: v.name + (v.lang ? ' (' + v.lang + ')' : ''), sub: v.lang || '' };
    }));
    const voiceSel = (typeof window !== 'undefined' && window.BTTactile && typeof window.BTTactile.renderDrawerPicker === 'function')
      ? window.BTTactile.renderDrawerPicker({
          id: 'bt-voice-drawer-picker',
          inline: true,
          searchable: voices.length > 8,
          ariaLabel: 'Barista Voice Selection',
          title: 'Barista Voice Selection',
          value: curVoice,
          options: voiceOpts,
          onChange: function(val) { setVoice(val); }
        })
      : h('div', { class: 'bt-badge', text: 'Voice: ' + (curVoice || 'Auto') });

    const previewBtn = h('button', {
      type: 'button',
      class: 'bt-primary-cta bt-hero-cta bt-tactile-btn bt-tactile-btn--copper',
      onclick: function() { testSound(); }
    },
      h('span', { class: 'bt-hero-cta-copy' },
        h('span', { text: 'Preview Sound & Voice' }),
        h('span', { class: 'bt-hero-cta-sub', text: 'Hear Beanjamin + warm marimba pour chime' })
      ),
      BTIcons.el('volume-up', { size: 18 })
    );

    const voiceHelpBtn = typeof buildFieldHelpButton === 'function'
      ? buildFieldHelpButton('voice_mode', {
          label: 'Ask Beanjamin \u00B7 Why 4 Voice Modes?',
          onPick: function(choice) {
            const mapChoice = { 'Witty': 'voice', '6-AM Concise': 'concise', 'Warm Chimes': 'chimes', 'Silent': 'silent' };
            if (mapChoice[choice]) { setMode(mapChoice[choice]); render(); }
          }
        })
      : null;

    /* Private Local-Only Gemini API Key Card (NEVER exported or stored in app.prefs) */
    const hasKey = !!getGeminiApiKey();
    const keyInput = h('input', {
      type: 'password',
      class: 'bt-gemini-key-input',
      autocomplete: 'off',
      spellcheck: 'false',
      placeholder: hasKey ? 'Saved locally on this device (paste to replace)' : 'AQ... or AIza... (optional, local-only)',
      'aria-label': 'Private Gemini API Key'
    });
    const keyBadge = h('span', {
      class: 'bt-glow-pill ' + (hasKey ? 'bt-glow-pill--jade' : 'bt-glow-pill--citrus'),
      text: hasKey ? 'Gemini Voice Active (Local-Only)' : 'Offline Mode Ready'
    });
    const keyCard = h('div', { class: 'bt-gemini-key-card' },
      h('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap' },
        h('strong', { style: 'font-size:13px;color:var(--ink)', text: 'Gemini Neural Voice & Live Q&A (Optional)' }),
        keyBadge
      ),
      h('span', { style: 'font-size:12px;color:var(--ink-muted);line-height:1.4', text: 'Stored ONLY in private device storage (' + _BT_GEMINI_LOCAL_LS_KEY + '). Never exported in CSVs, JSON backups, or setup shares.' }),
      h('div', { class: 'bt-gemini-key-row' },
        keyInput,
        h('button', {
          type: 'button',
          class: 'bt-tactile-btn bt-tactile-btn--copper',
          style: 'min-height:44px;padding:0 14px',
          text: 'Save Key',
          onclick: function() {
            const val = String(keyInput.value || '').trim();
            if (!val) { toast('Paste your Gemini API key first.'); return; }
            setGeminiApiKey(val);
            keyInput.value = '';
            keyInput.placeholder = 'Saved locally on this device (paste to replace)';
            keyBadge.className = 'bt-glow-pill bt-glow-pill--jade';
            keyBadge.textContent = 'Gemini Voice Active (Local-Only)';
            toast('Gemini API key saved locally only — excluded from all exports.');
          }
        }),
        h('button', {
          type: 'button',
          class: 'bt-tactile-btn',
          style: 'min-height:44px;padding:0 12px',
          text: 'Clear',
          onclick: function() {
            setGeminiApiKey('');
            keyInput.value = '';
            keyInput.placeholder = 'AQ... or AIza... (optional, local-only)';
            keyBadge.className = 'bt-glow-pill bt-glow-pill--citrus';
            keyBadge.textContent = 'Offline Mode Ready';
            toast('Local Gemini API key removed.');
          }
        })
      )
    );

    wrap.append(
      voiceHelpBtn,
      choiceRows[0], choiceRows[1], choiceRows[2], choiceRows[3],
      beanjaminOnlyToggle,
      clickToggle,
      h('div', { style: 'display:flex;flex-direction:column;gap:6px' },
        h('label', { style: 'font-size:13px;font-weight:700;color:var(--ink-secondary)', text: 'Optional Device Fallback Voice (only if Robot TTS enabled)' }),
        voiceSel
      ),
      previewBtn,
      keyCard
    );
    return wrap;
  }

  /* ==================== ALTON BROWN "AHA!" VISUAL CARDS + ASK BEANJAMIN HOST ==================== */
  const AHA_CARDS = [
    {
      id: 'sour-vs-bitter',
      accent: 'copper',
      pill: 'Extraction Physics',
      title: 'Why Sour Means Too Fast (Not Too Strong)',
      rule: 'Acids dissolve in 0-35s; sugars 35-85s; bitter phenolics last.',
      beginner: 'If your cup tastes sour or sharp, water zoomed past the grounds too quickly. Grind a click or two finer so hot water hugs the coffee longer.',
      moderate: 'Sourness is under-extraction: fast drawdown pulls bright acids before sweetness catches up. Tighten your grind or raise water temp 2 C.',
      expert: 'At <18% EY, organic acids dominate buffering while caramelization sugars stay locked inside cellulose walls. Drop D50 ~45 um or push slurry thermal peak +2 C.'
    },
    {
      id: 'bypass-eraser',
      accent: 'berry',
      pill: 'Strength vs Extraction',
      title: 'Bypass Water: Your Flavor Eraser',
      rule: 'Separates %EY (flavor balance) from %TDS (concentration).',
      beginner: 'Cup too punchy or syrupy, yet tastes awesome? Add a splash of clean hot water straight into the mug instead of changing your grind.',
      moderate: 'Bypass lowers strength (%TDS) without over-extracting bitter astringency through the spent coffee bed.',
      expert: 'Hold percolation mass constant near 20-21% EY, then dilute post-drawdown to hit 1.32-1.38% TDS with zero dry phenolic tail.'
    },
    {
      id: 'bloom-co2',
      accent: 'citrus',
      pill: 'Gas & Degassing',
      title: 'Bloom: The CO2 Raincoat Problem',
      rule: '2x-3x dose bloom wettings clear trapped gas pockets.',
      beginner: 'Fresh beans puff up with CO2 bubbles that physically block water from touching the coffee. Wet them briefly and wait 40 seconds first!',
      moderate: 'A 2.5x weight bloom bursts hydrophobic gas channels so your main pours extract evenly instead of tunneling around dry clumps.',
      expert: 'Outgassing resistance scales inversely with days post-roast; ultra-light dense beans under 7 days benefit from 45-60s warm saturation and gentle WDT swirl.'
    },
    {
      id: 'water-buffer',
      accent: 'jade',
      pill: 'Water Chemistry',
      title: 'Magnesium & Buffer: Hidden Flavor EQ',
      rule: 'Mg2+ grabs fruit esters; KH (bicarbonate) mutes zingy acidity.',
      beginner: 'Tap water full of chalky minerals can turn juicy berry beans into flat cardboard. Filtered soft water wakes up fruit sweetness overnight.',
      moderate: 'Aim for moderate hardness (40-70 ppm GH) for body and gentle alkalinity (25-45 ppm KH) so bright fruit notes sparkle without biting.',
      expert: 'Bicarbonate >65 ppm as CaCO3 neutralizes malic/citric brightness; swap toward Mg-rich low-KH profiles (~55 GH / ~30 KH) to lift florals and crispness.'
    }
  ];

  function buildAhaCardsGrid(opts) {
    opts = opts || {};
    const diff = getDifficulty();
    const grid = h('div', { class: 'bt-aha-strip' });
    AHA_CARDS.forEach(function(c) {
      const bodyTxt = diff === 'expert' ? c.expert : (diff === 'beginner' ? c.beginner : c.moderate);
      grid.appendChild(h('article', { class: 'bt-aha-card' },
        h('div', { class: 'bt-aha-card-head' },
          h('span', { class: 'bt-glow-pill bt-glow-pill--' + c.accent, text: c.pill }),
          h('button', {
            type: 'button',
            class: 'bt-chip',
            style: 'min-height:36px;padding:0 10px',
            'aria-label': 'Hear Beanjamin explain ' + c.title,
            onclick: function() {
              const ahaClipMap = { 'sour-vs-bitter': 'fix_sour', 'bloom-co2': 'bloom', 'water-buffer': 'water' };
              hearBeanjamin(c.title + '. ' + bodyTxt, ahaClipMap[c.id] ? { clipId: ahaClipMap[c.id] } : undefined);
            }
          }, BTIcons.el('volume-up', { size: 18 }), h('span', { text: 'Hear' }))
        ),
        h('h3', { class: 'bt-aha-card-title', text: c.title }),
        h('div', { class: 'bt-aha-card-visual' },
          BTIcons.medallion(c.accent === 'citrus' ? 'thermometer' : (c.accent === 'berry' ? 'water-drop' : (c.accent === 'jade' ? 'xray-loupe' : 'flowchart')), { size: 18, variant: 'xs' }),
          h('span', { class: 'bt-aha-card-rule', text: c.rule })
        ),
        h('p', { class: 'bt-aha-card-body', text: bodyTxt })
      ));
    });
    return grid;
  }

  function _offlineAskAnswer(question) {
    const q = String(question || '').toLowerCase();
    const bag = (app && app.coffee && (app.coffee.name || app.coffee.coffeeName || app.coffee.roaster)) ? (app.coffee.name || app.coffee.coffeeName || app.coffee.roaster) : 'your current coffee';
    const method = (app && app.brew && app.brew.method) ? app.brew.method.toUpperCase() : 'V60';
    const dose = (app && app.brew && app.brew.dose) ? app.brew.dose : 15;
    const water = (app && app.brew && app.brew.water) ? app.brew.water : 250;
    const tempF = (app && app.brew && +app.brew.tempF > 0)
      ? Math.round(+app.brew.tempF)
      : ((app && app.brew && +app.brew.tempC > 0) ? Math.round(+app.brew.tempC * 9 / 5 + 32) : 200);
    const diff = getDifficulty();

    if (/sour|acid|lemon|tart|thin|fast|weak/.test(q)) {
      return (diff === 'expert'
        ? 'Diagnosis for ' + bag + ' (' + method + ' ' + dose + 'g:' + water + 'g @ ' + tempF + '°F): Sourness signals under-extraction (<18.5% EY). Tighten grind by ~40-60 um or add 4°F slurry heat and one gentle center pulse.'
        : 'Aha! Sourness means water zoomed through ' + bag + ' too fast and left the sugars behind. Keep your ' + dose + 'g:' + water + 'g recipe, grind 2 clicks finer on ' + method + ', or bump water temp +4°F!');
    }
    if (/bitter|dry|ash|burnt|choke|slow|harmless/.test(q)) {
      return (diff === 'expert'
        ? 'Astringent tail on ' + bag + ': You pulled late woody phenolics (>22% EY) or bypassed too little. Open grind ~50 um, cut final agitation, or swap 15% water into a clean bypass.'
        : 'Too bitter or dry? We over-cooked the finish line! Try grinding 2 clicks coarser on ' + method + ', cooling kettle water by 4°F, or adding a quick 20g splash of clean bypass water.');
    }
    if (/bloom|gas|bubble|co2|fresh/.test(q)) {
      return 'Think of fresh coffee CO2 like invisible bubble wrap repelling water. Pour ' + Math.round(dose * 2.5) + 'g (2.5x your ' + dose + 'g dose) first, give a gentle swirl, and wait 40 seconds so the main pour extracts evenly!';
    }
    if (/water|mineral|magnesium|tap|filter/.test(q)) {
      return 'Water is 98.5% of your cup! Hard alkaline tap water mutes fruit into flat chalk; aim for clean filtered water with moderate magnesium and gentle buffer so ' + bag + ' tastes sparkling and sweet.';
    }
    if (/dial|bag|current|today|recommend|recipe/.test(q)) {
      const notes = (app && app.coffee && (app.coffee.bag_notes || app.coffee.notes)) ? (' Notes on bag: ' + (app.coffee.bag_notes || app.coffee.notes) + '.') : '';
      return 'Right now you are dialed on ' + method + ' at ' + dose + 'g coffee to ' + water + 'g water (' + tempF + '°F) for ' + bag + '.' + notes + ' Start with a ' + Math.round(dose * 2.5) + 'g bloom, aim for a clean level bed, and log your taste on Step 5 so my palate model learns what you love!';
    }
    return 'Great question! On ' + method + ' (' + dose + 'g:' + water + 'g @ ' + tempF + '°F for ' + bag + '), remember the Golden Rule: grind size controls speed & bitterness, temperature steers extraction yield, and bypass adjusts strength without hurting balance. Ask about sourness, bitterness, bloom, water, or dialing in your bag!';
  }

  function askBeanjamin(question) {
    const cleanQ = String(question || '').trim();
    const apiKey = getGeminiApiKey();
    const offline = _offlineAskAnswer(cleanQ);
    if (!apiKey || !cleanQ || typeof fetch !== 'function' || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
      return Promise.resolve({ text: offline, source: 'offline' });
    }
    const bagCtx = (app && app.coffee) ? JSON.stringify({
      name: app.coffee.name || app.coffee.coffeeName || '',
      roaster: app.coffee.roaster || '',
      roast: app.coffee.roast || '',
      process: app.coffee.process || '',
      notes: app.coffee.bag_notes || app.coffee.notes || ''
    }) : '{}';
    const brewCtx = (app && app.brew) ? JSON.stringify({
      method: app.brew.method,
      dose: app.brew.dose,
      water: app.brew.water,
      tempC: app.brew.tempC
    }) : '{}';
    const sysInstr = 'You are Beanjamin, the Alton-Brown-meets-barista host of BeanTelligence. Answer concisely (2-4 crisp sentences), witty, scientifically accurate, tailored to difficulty=' + getDifficulty() + ', live bag=' + bagCtx + ', live brew=' + brewCtx + '.';
    function _callInteractionsQa(modelId) {
      return fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey
        },
        body: JSON.stringify({
          model: modelId,
          system_instruction: sysInstr,
          input: [{ type: 'user_input', content: [{ type: 'text', text: cleanQ }] }],
          store: false
        })
      }).then(function(res) {
        if (!res || !res.ok) return null;
        return res.json().then(function(doc) {
          const steps = Array.isArray(doc && doc.steps) ? doc.steps : [];
          const texts = steps
            .filter(function(s) { return !s.type || s.type === 'model_output'; })
            .reduce(function(acc, s) { return acc.concat(Array.isArray(s.content) ? s.content : []); }, [])
            .filter(function(c) { return c && c.type === 'text' && c.text; })
            .map(function(c) { return c.text; });
          const joined = texts.length ? texts[texts.length - 1] : (doc && doc.output_text ? doc.output_text : '');
          return (joined && String(joined).trim()) ? String(joined).trim() : null;
        });
      }).catch(function() { return null; });
    }
    return _callInteractionsQa('gemini-4-hydrogen').then(function(txt) {
      if (txt) return { text: txt, source: 'gemini' };
      return _callInteractionsQa('gemini-3.5-flash-lite').then(function(fbTxt) {
        return fbTxt ? { text: fbTxt, source: 'gemini' } : { text: offline, source: 'offline' };
      });
    }).catch(function() {
      return { text: offline, source: 'offline' };
    });
  }

  return {
    WITTY_CUES: WITTY_CUES,
    CONCISE_CUES: CONCISE_CUES,
    AHA_CARDS: AHA_CARDS,
    unlock: unlock,
    mode: mode,
    modeLabel: modeLabel,
    setMode: setMode,
    cycleMode: cycleMode,
    uiClicksEnabled: uiClicksEnabled,
    setUiClicks: setUiClicks,
    allowDeviceFallback: allowDeviceFallback,
    setAllowDeviceFallback: setAllowDeviceFallback,
    playUiClick: playUiClick,
    getGeminiApiKey: getGeminiApiKey,
    setGeminiApiKey: setGeminiApiKey,
    ensureBeanjaminVoiceId: ensureBeanjaminVoiceId,
    listVoices: listVoices,
    getVoice: getVoice,
    setVoice: setVoice,
    subscribe: subscribe,
    subscribeSpeaking: subscribeSpeaking,
    isSpeaking: function() { return speakingNow; },
    playCountdownPip: playCountdownPip,
    pip321: playCountdownPip,
    playPrePourWarning: playPrePourWarning,
    playStepChime: playStepChime,
    playStepChord: playStepChime,
    playMarimbaPourChime: playStepChime,
    stepBell: playStepChime,
    playMidPourTick: playMidPourTick,
    playProgressChime: playProgressChime,
    playTargetWeightPip: playTargetWeightPip,
    playTargetDoubleChime: playTargetWeightPip,
    playFinishChord: playFinishChord,
    playGoldenCelebrationChord: playFinishChord,
    finishChord: playFinishChord,
    playGoldenSipBell: playGoldenSipBell,
    goldenSipBell: playGoldenSipBell,
    speak: speak,
    speakCue: speakCue,
    playExplanation: playExplanation,
    hearBeanjamin: hearBeanjamin,
    askBeanjamin: askBeanjamin,
    buildAhaCardsGrid: buildAhaCardsGrid,
    CATALOG: BTBeanjaminCatalog,
    playCue: speakCue,
    preview: function(cueOrText, opts) { return hearBeanjamin(cueOrText || 'preview', opts); },
    stop: stopSpeech,
    stopSpeech: stopSpeech,
    cancel: stopSpeech,
    testSound: testSound,
    testAudio: testSound,
    loadManifest: _loadBeanjaminManifest,
    getManifest: function() { return bjManifestCache; },
    buildAudioBar: buildAudioBar,
    buildMenuSettingsPanel: buildMenuSettingsPanel,
    lastSpoken: function() { return lastSpokenText; }
  };
})();
const BTTimerAudio = BTAudio;
const BTBeanjaminVoice = BTAudio;

/* ==================== TOAST & UNDO PILL HOST ==================== */
function toast(message, opts) {
  opts = opts || {};
  const host = $('toast-host');
  if (!host) return null;
  const dur = typeof opts.duration === 'number' ? opts.duration : (typeof opts.durationMs === 'number' ? opts.durationMs : (opts.onAction ? 10000 : 4000));
  const msgStr = String(message == null ? '' : message);
  const dedupeKey = String(opts.key || msgStr).trim().toLowerCase();

  /* Deduplicate matching active toasts so rapid taps (e.g. +10s) update cleanly instead of stacking */
  if (dedupeKey) {
    for (let i = host.children.length - 1; i >= 0; i--) {
      const existing = host.children[i];
      if (existing && existing.getAttribute && existing.getAttribute('data-toast-key') === dedupeKey) {
        if (typeof existing._btDismiss === 'function') existing._btDismiss();
        else if (existing.parentNode) existing.parentNode.removeChild(existing);
      }
    }
  }

  const pill = h('div', { class: 'bt-toast', 'data-toast-key': dedupeKey || false },
    h('span', { class: 'bt-toast-msg', text: msgStr })
  );

  let timer = null;
  function dismiss() {
    clearTimeout(timer);
    if (pill.parentNode) pill.parentNode.removeChild(pill);
  }
  pill._btDismiss = dismiss;

  if (opts.actionLabel && typeof opts.onAction === 'function') {
    const actBtn = h('button', {
      type: 'button',
      class: 'bt-toast-act',
      text: opts.actionLabel,
      onclick: function() {
        dismiss();
        opts.onAction();
      }
    });
    pill.appendChild(actBtn);
  }

  while (host.children.length >= 1) {
    const oldest = host.firstElementChild;
    if (oldest && typeof oldest._btDismiss === 'function') oldest._btDismiss();
    else host.removeChild(oldest);
  }
  host.appendChild(pill);
  if (dur > 0) timer = setTimeout(dismiss, dur);
  return { dismiss: dismiss, el: pill };
}

/* ==================== 3-DETENT SPRING BOTTOM SHEET (BTSheet) ==================== */
const _sheetRegistry = new Map();
const _sheetTitles = {
  'workflow-tools':      'My Gear & Setup',
  'bench-gear':          'My Gear & Setup',
  'my-coffees':          'My Coffees Vault',
  'bag-capture':         'Add or Scan Coffee Bag',
  'capture-bag':         'Add or Scan Coffee Bag',
  'ai-paste':            'Magic AI Reply Paste',
  'coffee-facts':        'Coffee Facts in Four Parts',
  'post-brew-taste':     'Post-Brew Sensory Studio',
  'tasting-flow':        'Post-Brew Sensory Studio',
  'brew-twin':           'Brew Twin Translator',
  'live-cockpit':        'Live Brew Cockpit',
  'ble-devices':         'Bluetooth Instruments',
  'data-vault':          'Data Vault & Backup',
  'onboarding-tour':     'Welcome to BeanTelligence',
  'about-charter':       'Science & Epistemic Charter',
  'share-qr-passport':   'Share QR Recipe Passport',
  'passport-qr':         'Share QR Recipe Passport',
  'recipe-science-why':  'Why These Numbers?',
  'screen-detail':       'Tasting Passport',
  'screen-tasting-edit': 'Edit Tasting'
};

function formatPalateBiasSummary(prefsObj) {
  const p = (prefsObj && typeof prefsObj === 'object') ? prefsObj : ((app && app.prefs) || {});
  const src = (p.palateTargets && typeof p.palateTargets === 'object') ? p.palateTargets
    : ((p.palateBias && typeof p.palateBias === 'object') ? p.palateBias
    : ((p.palateSeed && typeof p.palateSeed === 'object') ? p.palateSeed : null));
  if (!src) return '';
  if (typeof src.summary === 'string' && src.summary.trim()) return src.summary.trim();
  if (typeof src.label === 'string' && src.label.trim()) return src.label.trim();
  const mapVal = function(v, dict) {
    const k = String(v == null ? '' : v).trim().toLowerCase();
    return dict[k] || '';
  };
  const parts = [];
  const bright = mapVal(src.brightness || src.acidity || src.brightSmooth, {
    bright: 'Bright', juicy: 'Bright & Juicy', crisp: 'Crisp Acidity',
    balanced: 'Balanced', smooth: 'Smooth', low: 'Smooth & Low-Acid', mellow: 'Smooth'
  });
  if (bright) parts.push(bright);
  const strength = mapVal(src.strength || src.tds || src.cupStrength, {
    light: 'Light Strength', tea: 'Tea-Like', delicate: 'Delicate',
    balanced: 'Medium Strength', medium: 'Medium Strength',
    rich: 'Rich Strength', strong: 'Bold Strength', bold: 'Bold Strength'
  });
  if (strength) parts.push(strength);
  const texture = mapVal(src.texture || src.body || src.clarityBody, {
    clarity: 'High Clarity', clean: 'High Clarity', tea: 'Tea-Like Clarity',
    silky: 'Silky Body', balanced: 'Balanced Body',
    body: 'Full Body', full: 'Full Body', syrupy: 'Velvety Body', creamy: 'Creamy Body'
  });
  if (texture) parts.push(texture);
  if (!parts.length && src.roast) {
    const rClean = _cleanDisplayName(src.roast);
    if (rClean) parts.push(rClean.replace(/-/g, ' ') + ' roast');
  }
  return parts.join(' \u00B7 ');
}

function _cleanDisplayName(v) {
  if (v == null) return '';
  let s = String(v).trim();
  if (typeof unneutralize === 'function') {
    try { s = String(unneutralize(s) || '').trim(); } catch (e) {}
  }
  if (!s) return '';
  const low = s.toLowerCase();
  if (low === '--' || low === '—' || low === '-' || low === 'undefined' || low === 'null' || low === 'nan' || low === 'unknown' || low === 'n/a') {
    return '';
  }
  return s;
}

function _humanMethodShort(rawMethod) {
  const clean = _cleanDisplayName(rawMethod);
  if (!clean) return '';
  const low = clean.toLowerCase();
  const map = {
    v60: 'Hario V60', origami: 'Origami', kalita: 'Kalita Wave', orea: 'Orea',
    pulsar: 'Pulsar', chemex: 'Chemex', nel: 'Nel Drip', drip: 'Auto Drip',
    aiden: 'Fellow Aiden', xbloom: 'xBloom', switch: 'Hario Switch', clever: 'Clever',
    aeropress: 'AeroPress', siphon: 'Siphon', press: 'French Press', turkish: 'Turkish',
    phin: 'Phin', cold: 'Cold Brew', cold_drip: 'Cold Drip', espresso: 'Espresso',
    lever_espresso: 'Lever Espresso', moka: 'Moka Pot', philips5500: 'Philips 5500',
    cupping: 'Cupping Table', sca_5cup: 'Cupping Table', cva_affective: 'Cupping Table', '5bowl': 'Cupping Table'
  };
  return map[low] || clean;
}

function _rowChronCmp(rowA, idxA, rowB, idxB) {
  const dayOf = function(r) {
    if (!r || typeof r !== 'object') return '';
    const cd = String(r.cupping_date || '').trim();
    if (/^\d{4}-\d{2}-\d{2}/.test(cd)) return cd.slice(0, 10);
    const sv = String(r.saved_at || r.updated_at || r.created_at || '').trim();
    if (/^\d{4}-\d{2}-\d{2}/.test(sv)) return sv.slice(0, 10);
    return '';
  };
  const dA = dayOf(rowA);
  const dB = dayOf(rowB);
  if (dA !== dB) return dA > dB ? 1 : -1;
  const tsOf = function(r) {
    if (!r || typeof r !== 'object') return 0;
    const sv = r.saved_at || r.updated_at || r.created_at || '';
    const t = sv ? Date.parse(String(sv)) : NaN;
    return isFinite(t) ? t : 0;
  };
  const tA = tsOf(rowA);
  const tB = tsOf(rowB);
  if (tA !== tB) return tA > tB ? 1 : -1;
  return (idxA || 0) - (idxB || 0);
}

function _resolveLatestTastingRow() {
  try {
    const st = (typeof window !== 'undefined' && window.BTStorage) ? window.BTStorage : null;
    if (!st || typeof st.getHistory !== 'function') return null;
    const raw = st.getHistory();
    const list = Array.isArray(raw) ? raw : (raw && Array.isArray(raw.objs) ? raw.objs : []);
    if (!list.length) return null;
    let bestIdx = -1;
    for (let i = 0; i < list.length; i++) {
      const row = list[i];
      if (!row || typeof row !== 'object') continue;
      if (bestIdx < 0 || _rowChronCmp(row, i, list[bestIdx], bestIdx) >= 0) {
        bestIdx = i;
      }
    }
    if (bestIdx < 0) return null;
    const row = list[bestIdx];
    const coffeeName = _cleanDisplayName(row.coffee_name || row.coffee || row.name);
    const roaster = _cleanDisplayName(row.roaster);
    const stars = parseFloat(row.my_rating_stars);
    const score = parseFloat(row.total_score);
    const method = _humanMethodShort(row.brew_method);
    const date = _cleanDisplayName(row.cupping_date || (row.saved_at ? String(row.saved_at).slice(0, 10) : ''));
    return {
      row: row,
      rowIdx: bestIdx,
      coffeeName: coffeeName || roaster || 'Logged Cup',
      roaster: roaster,
      stars: isFinite(stars) && stars > 0 ? stars : null,
      score: isFinite(score) && score > 0 ? score : null,
      method: method,
      date: date
    };
  } catch (e) {}
  return null;
}

function _resolveSheetTitleWithCoffee(key, baseTitle, payload) {
  const k = String(key || '').toLowerCase();
  const raw = String(baseTitle || '').trim();
  const pl = (payload && typeof payload === 'object') ? payload : {};

  if (k === 'screen-detail' || k === 'screen-tasting-edit') {
    const hasExplicitTarget = !!(payload && typeof payload === 'object' && (pl.row || pl.rowIdx != null || pl.coffeeName || pl.name));
    const suffix = k === 'screen-tasting-edit' ? 'Edit Tasting' : 'Tasting Passport';
    if (!hasExplicitTarget) {
      return raw || suffix;
    }
    const row = (pl.row && typeof pl.row === 'object') ? pl.row : null;
    let cName = _cleanDisplayName((row && (row.coffee_name || row.coffee || row.name)) || pl.coffeeName || pl.name);
    if (!cName && pl.rowIdx != null) {
      try {
        const st = (typeof window !== 'undefined' && window.BTStorage) ? window.BTStorage : null;
        const hRaw = st && typeof st.getHistory === 'function' ? st.getHistory() : null;
        const hArr = Array.isArray(hRaw) ? hRaw : (hRaw && Array.isArray(hRaw.objs) ? hRaw.objs : []);
        const hit = hArr[+pl.rowIdx];
        if (hit) cName = _cleanDisplayName(hit.coffee_name || hit.coffee || hit.name);
      } catch (e) {}
    }
    if (cName && raw.toLowerCase().indexOf(cName.toLowerCase()) < 0) {
      return cName + ' \u00B7 ' + suffix;
    }
    return raw || suffix;
  }

  if (k === 'coffee-facts') {
    const cName = _cleanDisplayName(pl.name || (pl.coffee && pl.coffee.name) || (app && app.coffee && app.coffee.name));
    if (cName && raw.toLowerCase().indexOf(cName.toLowerCase()) < 0) {
      return cName + ' \u00B7 Coffee Facts';
    }
  }

  if (k === 'post-brew-taste' || k === 'tasting-flow') {
    const cName = _cleanDisplayName(pl.coffeeName || (app && app.coffee && app.coffee.name));
    if (cName && raw.toLowerCase().indexOf(cName.toLowerCase()) < 0) {
      return cName + ' \u00B7 Taste & Dial In';
    }
  }

  return raw || 'Studio';
}

const _FOCUSABLE_SEL = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function _getFocusableEls(containerEl) {
  if (!containerEl || !containerEl.querySelectorAll) return [];
  const raw = containerEl.querySelectorAll(_FOCUSABLE_SEL);
  const out = [];
  for (let i = 0; i < raw.length; i++) {
    const el = raw[i];
    if (!el || el.hidden || el.closest('[hidden]')) continue;
    if (el.getAttribute('aria-hidden') === 'true') continue;
    try {
      const cs = typeof getComputedStyle === 'function' ? getComputedStyle(el) : null;
      if (cs && (cs.display === 'none' || cs.visibility === 'hidden')) continue;
    } catch (e) {}
    out.push(el);
  }
  return out;
}

function trapFocus(containerEl, onEscape) {
  if (!containerEl || typeof document === 'undefined') {
    return { release: function() {} };
  }
  if (!containerEl.hasAttribute('tabindex')) {
    containerEl.setAttribute('tabindex', '-1');
  }
  function onKeyDown(e) {
    if (!containerEl || containerEl.hidden || !containerEl.isConnected) return;
    if (e.key === 'Escape' && typeof onEscape === 'function') {
      e.preventDefault();
      e.stopPropagation();
      onEscape(e);
      return;
    }
    if (e.key !== 'Tab') return;
    const focusables = _getFocusableEls(containerEl);
    if (!focusables.length) {
      e.preventDefault();
      try { containerEl.focus({ preventScroll: true }); } catch (err) {}
      return;
    }
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = document.activeElement;
    if (e.shiftKey) {
      if (active === first || active === containerEl || !containerEl.contains(active)) {
        e.preventDefault();
        try { last.focus({ preventScroll: true }); } catch (err) {}
      }
    } else {
      if (active === last || !containerEl.contains(active)) {
        e.preventDefault();
        try { first.focus({ preventScroll: true }); } catch (err) {}
      }
    }
  }
  document.addEventListener('keydown', onKeyDown, true);
  return {
    release: function() {
      document.removeEventListener('keydown', onKeyDown, true);
    }
  };
}

const BTSheet = (function() {
  let activeSheetKey = '';
  let lastFocusEl = null;
  let activeOnClose = null;
  let activeFocusTrap = null;

  function _setBackgroundInert(flag) {
    const shell = $('app-shell');
    if (!shell) return;
    try { shell.inert = !!flag; } catch (e) {}
    if (flag) shell.setAttribute('aria-hidden', 'true');
    else shell.removeAttribute('aria-hidden');
  }

  function _releaseTrap() {
    if (activeFocusTrap && typeof activeFocusTrap.release === 'function') {
      try { activeFocusTrap.release(); } catch (e) {}
    }
    activeFocusTrap = null;
  }

  function isOpen() {
    const s = $('sheet');
    return !!(s && s.classList.contains('is-open') && !s.hidden);
  }

  function currentKey() {
    return activeSheetKey;
  }

  function setDetent(detent) {
    const s = $('sheet');
    if (!s) return;
    const d = (detent === 'peek' || detent === 'half' || detent === 'full' || detent === 'cockpit') ? detent : 'half';
    s.setAttribute('data-detent', d);
  }

  function setTitle(title) {
    const t = $('sheet-title');
    if (t && title != null) t.textContent = String(title);
  }

  function register(sheetKey, renderFn, meta) {
    const k = String(sheetKey || '').trim().toLowerCase();
    if (k && typeof renderFn === 'function') {
      _sheetRegistry.set(k, Object.assign({ render: renderFn }, meta || {}));
    }
    return BTSheet;
  }

  function open(keyOrCfg, payload, opts) {
    const sheetEl = $('sheet');
    const backdropEl = $('sheet-backdrop');
    const bodyEl = $('sheet-body');
    if (!sheetEl || !bodyEl) return;

    opts = opts || {};
    let key = '';
    let title = '';
    let detent = opts.detent || 'half';
    let renderFn = null;
    let contentVal = null;
    let onClose = opts.onClose || null;

    if (typeof keyOrCfg === 'string') {
      key = keyOrCfg.trim().toLowerCase();
      const reg = _sheetRegistry.get(key) || (key === 'capture-bag' ? _sheetRegistry.get('bag-capture') : null) || (key === 'tasting-flow' ? _sheetRegistry.get('post-brew-taste') : null);
      title = _resolveSheetTitleWithCoffee(key, opts.title || (reg && reg.title) || _sheetTitles[key] || 'Studio', payload);
      detent = opts.detent || (reg && reg.detent) || (key === 'live-cockpit' || key === 'tasting-flow' || key === 'post-brew-taste' ? 'cockpit' : 'half');
      renderFn = reg ? reg.render : null;
    } else if (keyOrCfg && typeof keyOrCfg === 'object') {
      key = String(keyOrCfg.id || keyOrCfg.key || 'custom');
      if (payload === undefined) payload = keyOrCfg.payload;
      title = _resolveSheetTitleWithCoffee(key, keyOrCfg.title || _sheetTitles[key] || 'Studio', payload);
      detent = keyOrCfg.detent || opts.detent || 'half';
      renderFn = keyOrCfg.render || null;
      contentVal = keyOrCfg.content !== undefined ? keyOrCfg.content : null;
      onClose = keyOrCfg.onClose || onClose;
    }

    if (!isOpen() && typeof document !== 'undefined') {
      lastFocusEl = document.activeElement;
    }
    _releaseTrap();

    activeSheetKey = key;
    activeOnClose = onClose;
    sheetEl.setAttribute('data-sheet', key);
    setDetent(detent);
    setTitle(title);
    bodyEl.textContent = '';

    const api = {
      key: key,
      payload: payload,
      opts: opts,
      close: close,
      setDetent: setDetent,
      setTitle: setTitle,
      body: bodyEl
    };

    if (typeof renderFn === 'function') {
      const res = renderFn(bodyEl, payload, api);
      if (res && res.nodeType && !bodyEl.contains(res)) {
        bodyEl.appendChild(res);
      }
    } else if (contentVal !== null && contentVal !== undefined) {
      if (typeof contentVal === 'function') {
        const res = contentVal(bodyEl, payload, api);
        if (res && res.nodeType && !bodyEl.contains(res)) {
          bodyEl.appendChild(res);
        } else if (typeof res === 'string' && !bodyEl.childNodes.length) {
          bodyEl.appendChild(h('div', { class: 'bt-card' }, h('p', { text: res })));
        }
      } else if (contentVal.nodeType) {
        bodyEl.appendChild(contentVal);
      } else if (Array.isArray(contentVal)) {
        contentVal.forEach(function(item) {
          if (!item) return;
          if (item.nodeType) bodyEl.appendChild(item);
          else bodyEl.appendChild(h('p', { text: String(item) }));
        });
      } else {
        bodyEl.appendChild(h('div', { class: 'bt-card' },
          h('p', { text: String(contentVal) })
        ));
      }
    } else {
      bodyEl.appendChild(h('div', { class: 'bt-card' },
        h('p', { text: title + ' is ready.' })
      ));
    }

    if (backdropEl) {
      backdropEl.hidden = false;
      backdropEl.classList.add('is-open');
    }
    sheetEl.hidden = false;
    sheetEl.classList.add('is-open');
    _setBackgroundInert(true);
    paintChrome();

    /* Move focus synchronously into the dialog & engage Tab/Escape focus trap */
    const focusables = _getFocusableEls(sheetEl);
    const focusTarget = focusables.length ? focusables[0] : sheetEl;
    if (focusTarget && typeof focusTarget.focus === 'function') {
      try { focusTarget.focus({ preventScroll: true }); } catch (e) {}
    }
    activeFocusTrap = trapFocus(sheetEl, close);

    try {
      if (window.BTHaptics && window.BTHaptics.snap) window.BTHaptics.snap();
    } catch (e) {}
  }

  function close() {
    const sheetEl = $('sheet');
    const backdropEl = $('sheet-backdrop');
    if (!sheetEl || sheetEl.hidden) return;

    _releaseTrap();
    sheetEl.classList.remove('is-open');
    sheetEl.hidden = true;
    sheetEl.removeAttribute('data-sheet');
    if (backdropEl) {
      backdropEl.classList.remove('is-open');
      backdropEl.hidden = true;
    }
    _setBackgroundInert(false);
    const bodyEl = $('sheet-body');
    if (bodyEl) bodyEl.textContent = '';

    const cb = activeOnClose;
    activeSheetKey = '';
    activeOnClose = null;
    paintChrome();
    if (typeof cb === 'function') {
      try { cb(); } catch (e) {}
    }
    const restoreEl = (lastFocusEl && lastFocusEl.isConnected && typeof lastFocusEl.focus === 'function') ? lastFocusEl : $('mount');
    lastFocusEl = null;
    if (restoreEl && typeof restoreEl.focus === 'function') {
      try { restoreEl.focus({ preventScroll: true }); } catch (e) {}
    }
  }

  function bindGestures() {
    const closeBtn = $('sheet-close-btn');
    if (closeBtn) {
      closeBtn.textContent = '';
      closeBtn.appendChild(BTIcons.el('close-x', { size: 20 }));
      closeBtn.setAttribute('aria-label', 'Close panel');
      closeBtn.title = 'Close panel';
      closeBtn.onclick = close;
    }
    const backdropEl = $('sheet-backdrop');
    if (backdropEl) {
      backdropEl.onclick = close;
    }
    const grab = $('sheet-grab-zone');
    const sheetEl = $('sheet');
    if (grab && sheetEl) {
      let startY = 0;
      let dragging = false;
      grab.addEventListener('pointerdown', function(e) {
        dragging = true;
        startY = e.clientY;
        try { grab.setPointerCapture(e.pointerId); } catch (err) {}
      });
      grab.addEventListener('pointermove', function(e) {
        if (!dragging) return;
        const dy = Math.max(-60, e.clientY - startY);
        if (dy > 0) sheetEl.style.transform = 'translateY(' + dy + 'px)';
      });
      function finishDrag(e) {
        if (!dragging) return;
        dragging = false;
        sheetEl.style.transform = '';
        const dy = e.clientY - startY;
        const cur = sheetEl.getAttribute('data-detent') || 'half';
        if (dy > 110) {
          close();
        } else if (dy < -55) {
          setDetent(cur === 'peek' ? 'half' : 'full');
        } else if (dy > 50 && cur === 'full') {
          setDetent('half');
        }
      }
      grab.addEventListener('pointerup', finishDrag);
      grab.addEventListener('pointercancel', finishDrag);
    }
  }

  return { register, open, close, isOpen, currentKey, setDetent, setTitle, bindGestures };
})();

/* ==================== MY GEAR & SETUP SHEET ('workflow-tools' & 'bench-gear') ==================== */
const _SENSOR_TOOL_ROWS = [
  { key: 'scale',         label: 'Smart Scale',                sub: 'Bluetooth live weight, g/s pour speed & auto-start',               icon: 'scale-deck' },
  { key: 'refractometer', label: 'Refractometer (DiFluid R2)', sub: 'Measures strength (%TDS) & extraction (%EY) alongside your taste', icon: 'refract-prism' },
  { key: 'agtron',        label: 'Roast Meter (Agtron)',       sub: 'Whole-bean & ground roast color + Roast Delta',                    icon: 'omni-nir' },
  { key: 'psd',           label: 'Particle Analyzer (PSD)',    sub: 'Fine / median / boulder micron grind spread',                      icon: 'grinder-burr' },
  { key: 'water',         label: 'Water Chemistry',            sub: 'Tap, filtered & bottled water + hardness (GH) & acid buffer (KH)', icon: 'droplet' }
];

const _POPULAR_OWNED_BREWERS = [
  ['v60', 'Hario V60'],
  ['origami', 'Origami'],
  ['kalita', 'Kalita Wave'],
  ['orea', 'Orea'],
  ['chemex', 'Chemex'],
  ['switch', 'Hario Switch'],
  ['clever', 'Clever'],
  ['aeropress', 'AeroPress'],
  ['press', 'French Press'],
  ['espresso', 'Espresso'],
  ['lever_espresso', 'Lever'],
  ['moka', 'Moka Pot'],
  ['aiden', 'Fellow Aiden'],
  ['xbloom', 'xBloom'],
  ['philips5500', 'Philips 5500'],
  ['drip', 'Auto Drip'],
  ['cold', 'Cold Brew']
];

const _QUICK_WATER_KEYS = [
  ['sca-ideal',    'SCA Balanced'],
  ['lotus-bright', 'Lotus Bright'],
  ['tww-classic',  'TWW Classic'],
  ['soft-tap',     'Soft Tap'],
  ['medium-tap',   'Medium Tap'],
  ['ro-distilled', 'RO / Distilled']
];

function _resolveActiveGrinderShort() {
  const gKey = (app && app.prefs && app.prefs.gear && app.prefs.gear.grinderKey) || (app && app.brew && app.brew.grinderKey) || '';
  const gName = (app && app.prefs && app.prefs.gear && app.prefs.gear.grinderName) || (app && app.brew && app.brew.grinderName) || '';
  const grinders = (typeof window !== 'undefined' && window.BTCoreV6 && Array.isArray(window.BTCoreV6.GRINDERS_48))
    ? window.BTCoreV6.GRINDERS_48
    : (typeof GRINDERS !== 'undefined' && Array.isArray(GRINDERS) ? GRINDERS : []);
  if (gKey && grinders.length) {
    const found = grinders.find(function(x) { return x.key === gKey; });
    if (found) return found.short || found.name || gName || gKey;
  }
  return gName || '';
}

function _renderWorkflowToolsSheet(bodyEl, payload, api) {
  bodyEl.textContent = '';

  function rebuild() {
    _renderWorkflowToolsSheet(bodyEl, payload, api);
  }

  function openBleBench() {
    if (_sheetRegistry.has('ble-devices')) {
      BTSheet.open('ble-devices', null, { detent: 'full', title: 'Bluetooth Scales, R2, Omni & Smart Gear' });
    } else {
      api.close();
      go('devices');
    }
  }

  /* 0. Quick-Jump Studio & Hardware Actions */
  const quickActionsCard = h('div', { class: 'bt-card', style: 'margin-bottom:12px;display:flex;flex-wrap:wrap;gap:8px' },
    h('button', {
      type: 'button',
      class: 'bt-btn bt-btn-primary',
      style: 'flex:1 1 200px',
      onclick: function() {
        api.close();
        go('method');
      }
    }, BTIcons.el('brew', { size: 16 }), h('span', { text: 'Jump to Step 2 Brewer Studio' })),
    h('button', {
      type: 'button',
      class: 'bt-btn',
      style: 'flex:1 1 200px',
      onclick: openBleBench
    }, BTIcons.el('ble-wave', { size: 16 }), h('span', { text: 'Open Bluetooth Hardware Bench' }))
  );

  /* 1. Experience Lens Quick Selector */
  const curLens = BTScienceLens.level();
  const lensCard = h('div', { class: 'bt-card', style: 'margin-bottom:12px;display:flex;flex-direction:column;gap:8px' },
    h('div', { style: 'font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:var(--ink-muted)' }, 'Experience Lens'),
    h('div', { class: 'bt-seg-bar', role: 'group', 'aria-label': 'Experience Lens' },
      [
        ['starter',   'Just Starting'],
        ['comfy',     'Comfy Brewer'],
        ['scientist', 'Bean Scientist']
      ].map(function(item) {
        return h('button', {
          type: 'button',
          'aria-pressed': String(curLens === item[0]),
          text: item[1],
          onclick: function() {
            BTScienceLens.setMode(item[0]);
            rebuild();
          }
        });
      })
    )
  );

  /* 2. Grinder & Burrs + Units */
  const grinders = (typeof window !== 'undefined' && window.BTCoreV6 && Array.isArray(window.BTCoreV6.GRINDERS_48))
    ? window.BTCoreV6.GRINDERS_48
    : (typeof GRINDERS !== 'undefined' && Array.isArray(GRINDERS) ? GRINDERS : []);
  const curGrinderKey = (app.prefs.gear && app.prefs.gear.grinderKey) || app.brew.grinderKey || '';

  const grinderCard = h('div', { class: 'bt-card', style: 'margin-bottom:12px;display:flex;flex-direction:column;gap:10px' },
    h('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:8px' },
      h('span', { style: 'display:inline-flex;align-items:center;gap:6px;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:var(--ink-muted)' },
        BTIcons.el('grinder-burr', { size: 14 }),
        h('span', { text: 'Grinder & Burrs' })
      ),
      _resolveActiveGrinderShort() ? h('span', { class: 'bt-badge', text: _resolveActiveGrinderShort() }) : null
    ),
    grinders.length ? (function() {
      const grinderOpts = [{ value: '', label: 'Select primary grinder (calibrated models)...' }].concat(
        grinders.map(function(g) {
          return {
            value: g.key,
            label: g.name || g.short || g.key,
            sub: g.burr ? (g.burr + (g.unit ? ' (' + g.unit + ')' : '')) : '',
            group: g.category || g.type || ''
          };
        })
      );
      const onPickGrinder = function(gk) {
        const found = grinders.find(function(x) { return x.key === gk; });
        app.brew.grinderKey = gk;
        app.brew.grinderName = found ? (found.name || found.short || gk) : '';
        if (app.prefs.gear) {
          app.prefs.gear.grinderKey = gk;
          app.prefs.gear.grinderName = app.brew.grinderName;
        }
        try {
          if (typeof window !== 'undefined' && window.BTBrewStudio && typeof window.BTBrewStudio.synthesizeForApp === 'function') {
            window.BTBrewStudio.synthesizeForApp(app, (app.brew && app.brew.method) || 'v60', { keepFilter: true, preserveBatch: true });
          }
        } catch (_) {}
        changed();
        render();
        paintChrome();
        paintStudioAside();
        rebuild();
      };
      return (typeof window !== 'undefined' && window.BTTactile && typeof window.BTTactile.renderDrawerPicker === 'function')
        ? window.BTTactile.renderDrawerPicker({
            id: 'bt-sheet-grinder-picker',
            inline: true,
            searchable: true,
            ariaLabel: 'Primary coffee grinder and burrs',
            title: 'Select Primary Grinder',
            value: curGrinderKey,
            options: grinderOpts,
            onChange: onPickGrinder
          })
        : null;
    })() : null,
    h('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap' },
      h('div', { style: 'display:flex;align-items:center;gap:8px;flex-wrap:wrap' },
        h('span', { class: 'bt-badge', text: 'Temp \u00B0F' }),
        h('div', { class: 'bt-seg-bar', style: 'min-width:128px', role: 'group', 'aria-label': 'Coffee weight unit' },
          ['g', 'oz'].map(function(u) {
            const curUnit = (app.prefs && app.prefs.coffeeUnit) || 'g';
            return h('button', {
              type: 'button',
              'aria-pressed': String(curUnit === u),
              'aria-label': u === 'oz' ? 'Ounces oz' : 'Grams g',
              text: u,
              onclick: function() {
                app.prefs.coffeeUnit = u;
                app.prefs.waterUnit = (u === 'oz') ? 'floz' : 'g';
                changed();
                render();
                paintStudioAside();
                rebuild();
              }
            });
          })
        )
      ),
      h('button', {
        type: 'button',
        class: 'bt-chip',
        style: 'min-height:var(--tap-min,44px);font-size:12px',
        onclick: function() {
          api.close();
          go('method');
        }
      }, BTIcons.el('brew', { size: 14 }), h('span', { text: 'Step 2 Brewer Studio →' }))
    )
  );

  /* 3. My Brewers & Kettle */
  const bf = btToolMode('brewersFilter');
  const ownedSet = new Set(Array.isArray(app.prefs.ownedBrewers) ? app.prefs.ownedBrewers : []);
  const brewersCard = h('div', { class: 'bt-card', style: 'margin-bottom:12px;display:flex;flex-direction:column;gap:10px' },
    h('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:8px' },
      h('span', { style: 'font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:var(--ink-muted)' }, 'My Brewers & Kettle'),
      h('span', { class: 'bt-badge', text: ownedSet.size + ' Owned' })
    ),
    h('div', { class: 'bt-seg-bar', role: 'group', 'aria-label': 'Brewer list filter' },
      [
        ['all',   'Show All 23 Brewers'],
        ['owned', 'Only Owned Brewers']
      ].map(function(opt) {
        return h('button', {
          type: 'button',
          'aria-pressed': String(bf === opt[0]),
          text: opt[1],
          onclick: function() {
            btSetToolMode('brewersFilter', opt[0]);
            render();
            rebuild();
          }
        });
      })
    ),
    h('div', { class: 'bt-pill-row', role: 'group', 'aria-label': 'Toggle owned brewers' },
      _POPULAR_OWNED_BREWERS.map(function(br) {
        const isOwned = ownedSet.has(br[0]);
        return h('button', {
          type: 'button',
          class: 'bt-chip',
          style: 'min-height:var(--tap-min,44px);padding:6px 12px;font-size:12px',
          'aria-pressed': String(isOwned),
          onclick: function() {
            if (ownedSet.has(br[0])) ownedSet.delete(br[0]);
            else ownedSet.add(br[0]);
            const arr = Array.from(ownedSet);
            app.prefs.ownedBrewers = arr;
            if (app.prefs.gear) app.prefs.gear.ownedBrewers = arr.slice();
            changed();
            render();
            paintChrome();
            rebuild();
          }
        }, BTIcons.forBrewer(br[0], { size: 15 }), h('span', { text: br[1] }));
      })
    ),
    h('div', { style: 'display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding-top:4px;border-top:1px solid var(--line-hairline)' },
      BTIcons.el('kettle-gooseneck', { size: 16 }),
      h('input', {
        type: 'text',
        class: 'bt-input',
        style: 'flex:1 1 180px',
        placeholder: 'Kettle (e.g. Fellow Stagg EKG+, Brewista)...',
        'aria-label': 'Primary brewing kettle',
        value: (app.prefs.gear && app.prefs.gear.kettle) || app.prefs.kettle || '',
        onchange: function(e) {
          const val = String(e.target.value || '').trim().slice(0, 80);
          app.prefs.kettle = val;
          if (app.prefs.gear) app.prefs.gear.kettle = val;
          changed();
        }
      })
    ),
    (function buildGearThermalGroup() {
      const th = getGearThermal();
      const saveThermal = function(field, val) {
        _ensureGearThermal(app.prefs);
        app.prefs.gear[field] = field === 'brewerMaterial' ? _cleanBrewerMaterialKey(val) : _cleanPreheatKey(val);
        if (app.brew) {
          app.brew.brewerMaterial = app.prefs.gear.brewerMaterial;
          app.brew.preheated = app.prefs.gear.preheat !== 'none';
          app.brew.preheat = app.prefs.gear.preheat;
        }
        try {
          if (typeof window !== 'undefined' && window.BTStorage && typeof window.BTStorage.savePrefs === 'function') {
            window.BTStorage.savePrefs(app.prefs);
          }
          if (typeof window !== 'undefined' && window.BTBrewStudio && typeof window.BTBrewStudio.synthesizeForApp === 'function') {
            const locked = !!(app.recipeLocked || (app.coffee && app.coffee.dial_locked === 'yes'));
            if (!locked) window.BTBrewStudio.synthesizeForApp(app, (app.brew && app.brew.method) || 'v60', { force: true, preserveBatch: true, keepFilter: true });
          }
        } catch (e) {}
        changed();
        render();
        rebuild();
      };
      const pillRow = function(label, opts, cur, field, groupId) {
        return h('div', { class: 'bt-gear-thermal-row', style: 'display:flex;flex-direction:column;gap:5px' },
          h('span', { style: 'font-size:11px;font-weight:700;color:var(--ink-secondary)', text: label }),
          h('div', { class: 'bt-gear-pill-row bt-pill-row', id: groupId, role: 'group', 'aria-label': label },
            opts.map(function(o) {
              const on = cur === o[0];
              return h('button', {
                type: 'button',
                class: 'bt-chip bt-gear-thermal-pill' + (on ? ' is-active' : ''),
                style: 'min-height:44px;padding:4px 12px;font-size:12px',
                'data-gear-value': o[0],
                'aria-pressed': String(on),
                text: o[1],
                onclick: function() { if (!on) saveThermal(field, o[0]); }
              });
            })
          )
        );
      };
      return h('div', {
        class: 'bt-gear-thermal-group',
        id: 'bt-gear-thermal-group',
        style: 'display:flex;flex-direction:column;gap:8px;padding-top:6px;border-top:1px solid var(--line-hairline)'
      },
        pillRow('Brewer Material', GEAR_BREWER_MATERIALS, th.brewerMaterial, 'brewerMaterial', 'bt-gear-brewer-material'),
        pillRow('Preheat Habit', GEAR_PREHEAT_HABITS, th.preheat, 'preheat', 'bt-gear-preheat-habit'),
        h('p', {
          style: 'margin:0;font-size:11.5px;color:var(--ink-secondary);line-height:1.35',
          text: (th.preheat === 'none' && th.brewerMaterial !== 'plastic')
            ? 'Cold ' + th.brewerMaterial + ' brewers soak up heat \u2014 Step 3 warms your kettle a few degrees to compensate.'
            : 'Step 3 uses this to compensate for heat your brewer absorbs from the slurry.'
        })
      );
    })()
  );

  /* 4. Brew Water Profile */
  const _rawWater = (typeof window !== 'undefined' && window.BTCoreV6)
    ? (window.BTCoreV6.WATER_PRESETS_UNIFIED || window.BTCoreV6.WATER_PRESETS)
    : null;
  const waterPresets = Array.isArray(_rawWater) ? _rawWater : [];
  const curWaterKey = (app.prefs.gear && app.prefs.gear.waterProfileKey) || app.prefs.waterProfileKey || '';
  const setWaterProfile = function(wk) {
    app.prefs.waterProfileKey = wk;
    if (app.prefs.gear) app.prefs.gear.waterProfileKey = wk;
    const wp = waterPresets.find(function(w) { return w.key === wk || w.id === wk; });
    if (wp) {
      app.prefs.waterType = wp.waterType || app.prefs.waterType;
      if (app.prefs.gear) {
        app.prefs.gear.waterType = wp.waterType || app.prefs.gear.waterType;
        app.prefs.gear.waterGH = String(wp.gh);
        app.prefs.gear.waterAlk = String(wp.kh);
      }
    }
    if (app.brew) {
      app.brew.waterProfileKey = wk;
      app.brew.waterProfile = wk;
      if (wp) {
        app.brew.waterType = wp.waterType || app.brew.waterType;
        app.brew.waterGH = wp.gh;
        app.brew.waterAlk = wp.kh;
      }
    }
    try {
      if (typeof window !== 'undefined' && window.BTBrewStudio && typeof window.BTBrewStudio.synthesizeForApp === 'function') {
        const locked = !!(app.recipeLocked || (app.coffee && app.coffee.dial_locked === 'yes'));
        if (!locked) window.BTBrewStudio.synthesizeForApp(app, (app.brew && app.brew.method) || 'v60', { force: true, preserveBatch: true, keepFilter: true });
      }
    } catch (e) {}
    changed();
    render();
    paintStudioAside();
    rebuild();
  };

  const waterCard = h('div', { class: 'bt-card', style: 'margin-bottom:12px;display:flex;flex-direction:column;gap:10px' },
    h('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:8px' },
      h('span', { style: 'display:inline-flex;align-items:center;gap:6px;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:var(--ink-muted)' },
        BTIcons.el('droplet', { size: 14 }),
        h('span', { text: 'Brew Water Profile' })
      ),
      h('button', {
        type: 'button',
        class: 'bt-chip',
        style: 'min-height:var(--tap-min,44px);padding:6px 11px;font-size:12px',
        onclick: function() {
          api.close();
          go('water');
        }
      }, h('span', { text: 'Water Lab →' }))
    ),
    h('div', { class: 'bt-pill-row', role: 'group', 'aria-label': 'Quick brew water presets' },
      _QUICK_WATER_KEYS.map(function(wq) {
        return h('button', {
          type: 'button',
          class: 'bt-chip',
          style: 'min-height:var(--tap-min,44px);padding:6px 12px;font-size:12px',
          'aria-pressed': String(curWaterKey === wq[0]),
          text: wq[1],
          onclick: function() { setWaterProfile(wq[0]); }
        });
      })
    ),
    waterPresets.length ? (function() {
      const waterOpts = [{ value: '', label: 'Select water profile (' + waterPresets.length + ' presets)...' }].concat(
        waterPresets.map(function(wp) {
          return {
            value: wp.key,
            label: wp.label,
            badge: wp.gh + ' GH / ' + wp.kh + ' KH',
            sub: wp.waterType || ''
          };
        })
      );
      return (typeof window !== 'undefined' && window.BTTactile && typeof window.BTTactile.renderDrawerPicker === 'function')
        ? window.BTTactile.renderDrawerPicker({
            id: 'bt-sheet-water-picker',
            inline: true,
            searchable: waterPresets.length > 8,
            ariaLabel: 'All brew water profiles',
            title: 'Brew Water Profiles',
            value: curWaterKey,
            options: waterOpts,
            onChange: function(wk) { setWaterProfile(wk); }
          })
        : null;
    })() : null
  );

  /* 5. Smart Bluetooth Sensors & Hardware Bench */
  const sensorsCard = h('div', { class: 'bt-card', style: 'display:flex;flex-direction:column;gap:10px' },
    h('div', null,
      h('div', { style: 'font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:var(--ink-muted)' }, 'Smart Bluetooth Sensors'),
      h('p', { style: 'font-size:12px;color:var(--ink-secondary);margin-top:2px', text: 'Set Off to hide hardware clutter completely, Optional for 1-tap pills, or Always Use for inline telemetry.' })
    ),
    _SENSOR_TOOL_ROWS.map(function(row) {
      const curMode = btToolMode(row.key);
      return h('div', { style: 'display:flex;flex-direction:column;gap:6px;padding-top:8px;border-top:1px solid var(--line-hairline)' },
        h('div', { style: 'display:flex;align-items:center;gap:8px' },
          BTIcons.el(row.icon, { size: 17 }),
          h('div', { style: 'min-width:0;flex:1' },
            h('div', { style: 'font-weight:700;font-size:13.5px', text: row.label }),
            h('div', { style: 'font-size:11.5px;color:var(--ink-secondary)', text: row.sub })
          )
        ),
        h('div', { class: 'bt-seg-bar', role: 'group', 'aria-label': row.label + ' visibility mode' },
          [
            ['always',   'Always Use'],
            ['optional', 'Optional'],
            ['off',      'Off']
          ].map(function(m) {
            return h('button', {
              type: 'button',
              'aria-pressed': String(curMode === m[0]),
              text: m[1],
              onclick: function() {
                btSetToolMode(row.key, m[0]);
                render();
                rebuild();
              }
            });
          })
        )
      );
    }),
    h('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;padding-top:8px;border-top:1px solid var(--line-hairline)' },
      h('button', {
        type: 'button',
        class: 'bt-btn bt-btn-primary',
        style: 'flex:1 1 200px',
        onclick: openBleBench
      }, BTIcons.el('ble-wave', { size: 16 }), h('span', { text: 'Open Bluetooth Hardware Bench' })),
      (typeof window !== 'undefined' && window.BTBle && typeof window.BTBle.toggleDemoAutoPilot === 'function') ? h('button', {
        type: 'button',
        class: 'bt-btn',
        'aria-pressed': String(!!(window.BTBle.isDemoAutoPilotActive && window.BTBle.isDemoAutoPilotActive())),
        onclick: function() {
          const res = window.BTBle.toggleDemoAutoPilot();
          toast(res && res.active ? 'Bluetooth Scale Demo started (Ready \u2192 Pouring \u2192 Draining \u2192 Cup Done \u2192 Sample Ready).' : 'Bluetooth Scale Demo stopped.');
          paintChrome();
          paintStudioAside();
          rebuild();
        }
      }, BTIcons.el('play', { size: 15 }), h('span', { text: (window.BTBle.isDemoAutoPilotActive && window.BTBle.isDemoAutoPilotActive()) ? 'Stop BLE Demo' : 'Demo Auto-Pilot' })) : null
    )
  );

  bodyEl.append(quickActionsCard, lensCard, grinderCard, brewersCard, waterCard, sensorsCard);
}

BTSheet.register('workflow-tools', _renderWorkflowToolsSheet, { title: 'My Gear & Setup', detent: 'full' });
BTSheet.register('bench-gear', _renderWorkflowToolsSheet, { title: 'My Gear & Setup', detent: 'full' });

/* ==================== 6-STATION DOCK, TAB REGISTRY, STATION 0 BAR & 55+ ROUTES ==================== */
const TAB_ORDER = ['bar', 'brew', 'coffees', 'shop', 'tools', 'menu'];
const TAB_DEFS = {
  bar:     { key: 'bar',     label: 'Bar',     ariaLabel: 'Bar',        railLabel: 'Bar',        icon: 'brew',       title: 'Morning Counter' },
  brew:    { key: 'brew',    label: 'Brew',    ariaLabel: 'Brew',       railLabel: 'Brew',       icon: 'brew',       title: 'Brew Studio' },
  coffees: { key: 'coffees', label: 'Coffees', ariaLabel: 'My Coffees', railLabel: 'My Coffees', icon: 'beans',      title: 'My Coffees' },
  shop:    { key: 'shop',    label: 'Shop',    ariaLabel: 'Shop',       railLabel: 'Shop',       icon: 'storefront', title: 'Coffee Shop' },
  tools:   { key: 'tools',   label: 'Tools',   ariaLabel: 'Tools',      railLabel: 'Tools',      icon: 'tools',      title: 'Tools & Calculators' },
  menu:    { key: 'menu',    label: 'Menu',    ariaLabel: 'Menu',       railLabel: 'Menu',       icon: 'menu',       title: 'Menu & Settings' }
};
const _MENU_SUBVIEWS = new Set(['palate', 'academy', 'hardware']);

const DOCK_STATIONS_6 = [
  {
    id: 'bar',
    label: 'Home',
    svg: '<svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h10v5a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V7z"/><path d="M14 8h1.5a2 2 0 0 1 0 4H14"/><path d="M7 3.5v1.5M10.5 3.5v1.5"/></svg>',
    match: function() { return app && app.activeTab === 'bar'; },
    go: function() { go('bar'); }
  },
  {
    id: 'beans',
    label: 'Coffee',
    svg: '<svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><ellipse cx="10" cy="10" rx="5.5" ry="7.2" transform="rotate(-18 10 10)"/><path d="M8.5 4.2c-1.2 3.8 1.8 7.5.6 11.4"/></svg>',
    match: function() { return app && app.activeTab === 'brew' && normalizeBrewStep(app.brewStep) === 'beans'; },
    go: function() { go('beans'); }
  },
  {
    id: 'gear',
    label: 'Brewer',
    svg: '<svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="6.8"/><circle cx="10" cy="10" r="2.2"/><path d="M10 3.2v2M10 14.8v2M3.2 10h2M14.8 10h2"/></svg>',
    match: function() { return app && app.activeTab === 'brew' && normalizeBrewStep(app.brewStep) === 'gear'; },
    go: function() { go('gear'); }
  },
  {
    id: 'recipe',
    label: 'Recipe',
    svg: '<svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 4h7l-1.2 4 2.4 7a2 2 0 0 1-1.9 2.6H7.2a2 2 0 0 1-1.9-2.6l2.4-7L6.5 4z"/><path d="M6.2 13h7.6"/></svg>',
    match: function() { return app && app.activeTab === 'brew' && normalizeBrewStep(app.brewStep) === 'recipe'; },
    go: function() { go('recipe'); }
  },
  {
    id: 'timer',
    label: 'Timer',
    svg: '<svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="11" r="6.5"/><path d="M8 2.5h4M10 8v3.3l2.2 1.4"/></svg>',
    match: function() { return app && app.activeTab === 'brew' && normalizeBrewStep(app.brewStep) === 'timer'; },
    go: function() { BTAudio.unlock(); go('timer'); }
  },
  {
    id: 'taste',
    label: 'Taste',
    svg: '<svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 16.5V8"/><path d="M10 11C6.5 11 5 8 5 5c3 0 5 2 5 6z"/><path d="M10 9c3.2 0 4.8-2.6 4.8-5.2-2.8 0-4.8 1.8-4.8 5.2z"/></svg>',
    match: function() {
      if (!app || app.activeTab !== 'brew') return false;
      const st = normalizeBrewStep(app.brewStep);
      return st === 'review' || st === 'adjust';
    },
    go: function() { go('review'); }
  }
];

const _STUDIO_STATION_META = {
  beans:    ['Step 1 \u00B7 My Coffee Bag',     'Pick a saved coffee, scan with AI, or set your roast date & specs below.', 'beans'],
  gear:     ['Step 2 \u00B7 Brewer & Grinder','Choose your brewer, grinder, filter paper, and brew water.', 'gear'],
  recipe:   ['Step 3 \u00B7 Brew Recipe',     'Your tailored brew numbers, xBloom controls & pour schedule are right here.', 'recipe'],
  timer:    ['Step 4 \u00B7 Brew Timer',      'Follow live pour cues and target weights step by step.', 'timer'],
  review:   ['Step 5 \u00B7 Taste & Fix Cup', 'Tell me how it tasted and I will adjust your next brew automatically.', 'review'],
  adjust:   ['Step 5 \u00B7 Fix Next Cup',    'Dial grind, ratio, or temp one notch closer to your sweet spot.', 'adjust'],
  shop:     ['Out at a Caf\u00E9',            'Order in 5 seconds, log a caf\u00E9 cup, or clone it for home.', 'shop'],
  coffees:  ['Coffee Cellar',                 'Compare bags, track freshness & browse your 0\u00B0F frozen tubes.', 'coffees'],
  tools:    ['Lab & Calculators',             'Extraction yield, water chemistry, Agtron roast & caffeine curves.', 'tools'],
  palate:   ['Palate & Preferences',          'Explore your flavor wheel, origin preferences & bag matcher.', 'palate'],
  academy:  ['Academy & Backup Vault',        'SCA cupping table, coffee myth-busters & backup vault.', 'academy'],
  hardware: ['Bluetooth Smart Gear',          'Pair scales, DiFluid R2, Omni & xBloom Studio.', 'hardware'],
  menu:     ['Menu & Settings',               'Voice settings, lighting, units, tools & app updates.', 'menu']
};

const PARENT = {
  adjust:     'review',
  review:     'timer',
  taste:      'timer',
  tasting:    'timer',
  perfect:    'review',
  cup:        'timer',
  dial:       'review',
  fix:        'review',
  timer:      'recipe',
  recipe:     'gear',
  brew:       'gear',
  ready:      'gear',
  change:     'recipe',
  gear:       'beans',
  method:     'beans',
  coffee:     'beans',
  start:      'beans',
  loadshared: 'beans',
  sperfect:   'staste',
  staste:     'sdrink',
  sdrink:     'shop',
  shop:       'beans',
  detail:     'history',
  tastedit:   'detail',
  compare:    'history'
};

const _tabRegistry = new Map();
const _routeRegistry = new Map();

/* Complete mapping for Station 0 Bar + Guided 6-Step Flow + all 55 Legacy Route Keys + camelCase screen* aliases */
const ROUTE_MAP = {
  /* Station 0 (Bar) & Guided 6-Step Home Flow (v8.1) + Legacy Aliases */
  bar:          { tab: 'bar',     segment: 'counter', focusFix: false },
  home:         { tab: 'bar',     segment: 'counter', focusFix: false },
  start:        { tab: 'bar',     segment: 'counter', focusFix: false },
  beans:        { tab: 'brew',    segment: 'studio', brewStep: 'beans',  focusFix: false },
  door:         { tab: 'brew',    segment: 'studio', brewStep: 'beans',  focusFix: false },
  coffee:       { tab: 'brew',    segment: 'studio', brewStep: 'beans',  focusFix: false },
  gear:         { tab: 'brew',    segment: 'studio', brewStep: 'gear',   focusFix: false },
  method:       { tab: 'brew',    segment: 'studio', brewStep: 'gear',   focusFix: false },
  brewer:       { tab: 'brew',    segment: 'studio', brewStep: 'gear',   focusFix: false },
  recipe:       { tab: 'brew',    segment: 'studio', brewStep: 'recipe', focusFix: false },
  brew:         { tab: 'brew',    segment: 'studio', brewStep: 'recipe', focusFix: false },
  ready:        { tab: 'brew',    segment: 'studio', brewStep: 'recipe', focusFix: false },
  change:       { tab: 'brew',    segment: 'studio', brewStep: 'recipe', sub: 'units' },
  timer:        { tab: 'brew',    segment: 'studio', brewStep: 'timer',  focusFix: false },
  review:       { tab: 'brew',    segment: 'studio', brewStep: 'review', focusFix: false },
  taste:        { tab: 'brew',    segment: 'studio', brewStep: 'review', focusFix: false },
  tasting:      { tab: 'brew',    segment: 'studio', brewStep: 'review', focusFix: false },
  cup:          { tab: 'brew',    segment: 'studio', brewStep: 'review', focusFix: false },
  cupping:      { tab: 'brew',    segment: 'studio', brewStep: 'review', focusFix: false },
  flavor:       { tab: 'brew',    segment: 'studio', brewStep: 'review', focusFix: false },
  adjust:       { tab: 'brew',    segment: 'studio', brewStep: 'adjust', focusFix: true },
  perfect:      { tab: 'brew',    segment: 'studio', brewStep: 'adjust', focusFix: true },
  dial:         { tab: 'brew',    segment: 'studio', brewStep: 'adjust', focusFix: true },
  fix:          { tab: 'brew',    segment: 'studio', brewStep: 'adjust', focusFix: true },

  /* Facts in Four Parts & Vault Sheets */
  coffee_facts: { tab: 'brew',    segment: 'studio', sheet: 'coffee-facts', detent: 'full' },
  bean:         { tab: 'brew',    segment: 'studio', sheet: 'my-coffees', detent: 'full' },

  /* Promoted Coffee Shop Tab */
  shop:         { tab: 'shop',    segment: 'cafes',  sub: 'shop',     shopStep: 'shop' },
  sdrink:       { tab: 'shop',    segment: 'cafes',  sub: 'sdrink',   shopStep: 'sdrink' },
  staste:       { tab: 'shop',    segment: 'cafes',  sub: 'staste',   shopStep: 'staste' },
  sperfect:     { tab: 'shop',    segment: 'cafes',  sub: 'sperfect', shopStep: 'sperfect' },
  shops:        { tab: 'shop',    segment: 'cafes' },

  /* My Coffees (Shelf, Journal & Prices) */
  loadshared:   { tab: 'brew',    segment: 'studio', brewStep: 'beans', sub: 'loadshared' },
  coffees:      { tab: 'coffees', segment: 'shelf' },
  cellar:       { tab: 'coffees', segment: 'shelf' },
  journal:      { tab: 'coffees', segment: 'journal' },
  history:      { tab: 'coffees', segment: 'journal' },
  perfecting:   { tab: 'coffees', segment: 'shelf',   sub: 'trails' },
  detail:       { tab: 'coffees', segment: 'journal', sub: 'detail' },
  tastedit:     { tab: 'coffees', segment: 'journal', sub: 'edit' },
  compare:      { tab: 'coffees', segment: 'journal', sub: 'compare' },
  prices:       { tab: 'coffees', segment: 'prices' },
  share:        { tab: 'coffees', segment: 'journal', sub: 'share' },

  /* Tools & Calculators */
  chart:        { tab: 'tools',   segment: 'ey' },
  tools:        { tab: 'tools',   segment: 'ey' },
  lab:          { tab: 'tools',   segment: 'ey' },
  calculators:  { tab: 'tools',   segment: 'ey' },
  ey:           { tab: 'tools',   segment: 'ey' },
  vessel:       { tab: 'tools',   segment: 'vessel' },
  yield:        { tab: 'tools',   segment: 'vessel', sub: 'yield' },
  ratio:        { tab: 'tools',   segment: 'vessel', sub: 'ratio' },
  water:        { tab: 'tools',   segment: 'water' },
  iced:         { tab: 'tools',   segment: 'vessel', sub: 'iced' },
  milk:         { tab: 'tools',   segment: 'vessel', sub: 'milk' },
  agtron:       { tab: 'tools',   segment: 'agtron' },
  cost:         { tab: 'tools',   segment: 'agtron', sub: 'cost' },
  bagcmp:       { tab: 'tools',   segment: 'agtron', sub: 'bagcmp' },
  fresh:        { tab: 'tools',   segment: 'agtron', sub: 'freshness' },
  freshness:    { tab: 'tools',   segment: 'agtron', sub: 'freshness' },
  caffeine:     { tab: 'tools',   segment: 'caffeine' },
  cafdrink:     { tab: 'tools',   segment: 'caffeine', sub: 'add' },
  cafresult:    { tab: 'tools',   segment: 'caffeine', sub: 'sleep' },
  cafcup:       { tab: 'tools',   segment: 'caffeine', sub: 'cup' },
  sca:          { tab: 'academy', segment: 'sca' },

  /* Menu Hosted Sub-Views (Palate, Learn, Hardware, Backup) */
  menu:         { tab: 'menu',    segment: 'home' },
  hardware:     { tab: 'hardware', segment: 'bench' },
  devices:      { tab: 'hardware', segment: 'bench', sheet: 'ble-devices', detent: 'full' },
  ble:          { tab: 'hardware', segment: 'bench' },
  wheels:       { tab: 'palate',  segment: 'wheels' },
  wheel:        { tab: 'palate',  segment: 'wheels' },
  flavorwheel:  { tab: 'palate',  segment: 'wheels' },
  tend:         { tab: 'palate',  segment: 'dna' },
  preferences:  { tab: 'palate',  segment: 'dna' },
  prefs:        { tab: 'palate',  segment: 'dna' },
  buy:          { tab: 'palate',  segment: 'scanner' },
  explore:      { tab: 'palate',  segment: 'scanner' },
  tpboard:      { tab: 'palate',  segment: 'dna', sub: 'origins' },
  tpshops:      { tab: 'palate',  segment: 'dna', sub: 'shops' },
  tpbrewers:    { tab: 'palate',  segment: 'dna', sub: 'brewers' },
  tpmix:        { tab: 'palate',  segment: 'dna', sub: 'flavors' },
  tastes:       { tab: 'academy', segment: 'gym' },
  blind:        { tab: 'academy', segment: 'gym', sub: 'blind' },
  learn:        { tab: 'academy', segment: 'curriculum' },
  guide:        { tab: 'academy', segment: 'curriculum', sheet: 'onboarding-tour', detent: 'full' },
  tour:         { tab: 'academy', segment: 'curriculum', sheet: 'onboarding-tour', detent: 'full' },
  folk:         { tab: 'academy', segment: 'folk' },
  about:        { tab: 'academy', segment: 'vault', sheet: 'about-charter', detent: 'half' },
  glossary:     { tab: 'academy', segment: 'glossary' },
  files:        { tab: 'academy', segment: 'vault' },
  every:        { tab: 'academy', segment: 'vault' },
  backup:       { tab: 'academy', segment: 'vault' },
  vault:        { tab: 'academy', segment: 'vault' },
  palate:       { tab: 'palate',  segment: 'dna' },
  academy:      { tab: 'academy', segment: 'curriculum' },

  /* Direct Machine Shortcuts */
  philips5500:  { tab: 'brew',    segment: 'studio', brewStep: 'recipe', brewMethod: 'philips5500' },
  aiden:        { tab: 'brew',    segment: 'studio', brewStep: 'recipe', brewMethod: 'aiden' },
  xbloom:       { tab: 'brew',    segment: 'studio', brewStep: 'recipe', brewMethod: 'xbloom' },
  espresso:     { tab: 'brew',    segment: 'studio', brewStep: 'recipe', brewMethod: 'espresso' }
};

/* Register camelCase & lowercase screen* aliases (screenSca, screenDetail, screenCompare, screenCoffee, etc.) */
const _SCREEN_FN_ALIASES = {
  screenDoor:        'door',
  screenLoadShared:  'loadshared',
  screenShop:        'shop',
  screenShops:       'shops',
  screenHistory:     'history',
  screenPerfecting:  'perfecting',
  screenDetail:      'detail',
  screenTastingEdit: 'tastedit',
  screenCompare:     'compare',
  screenStart:       'coffee',
  screenCoffee:      'coffee_facts',
  screenMethod:      'method',
  screenBrew:        'brew',
  screenGear:        'gear',
  screenRecipe:      'brew',
  screenChange:      'change',
  screenTimer:       'timer',
  screenCup:         'taste',
  screenDial:        'perfect',
  screenTastes:      'tastes',
  screenSca:         'sca',
  screenWheels:      'wheels',
  screenChart:       'chart',
  screenEy:          'ey',
  screenWater:       'water',
  screenIced:        'iced',
  screenRatio:       'ratio',
  screenYield:       'yield',
  screenCaffeine:    'caffeine',
  screenCafCup:      'cafcup',
  screenFresh:       'fresh',
  screenPrices:      'prices',
  screenCost:        'cost',
  screenBagCmp:      'bagcmp',
  screenBuy:         'buy',
  screenTend:        'tend',
  screenTpBoard:     'tpboard',
  screenTpBrewers:   'tpbrewers',
  screenTpMix:       'tpmix',
  screenLearn:       'learn',
  screenFolk:        'folk',
  screenGlossary:    'glossary',
  screenGuide:       'guide',
  screenAbout:       'about',
  screenFiles:       'files'
};

Object.keys(_SCREEN_FN_ALIASES).forEach(function(camel) {
  const target = _SCREEN_FN_ALIASES[camel];
  if (ROUTE_MAP[target]) {
    ROUTE_MAP[camel.toLowerCase()] = ROUTE_MAP[target];
  }
});

const LEGACY_55_KEYS = [
  'door', 'loadshared', 'shop', 'sdrink', 'staste', 'sperfect', 'shops',
  'history', 'perfecting', 'detail', 'tastedit', 'start', 'coffee', 'brew',
  'gear', 'recipe', 'change', 'ready', 'timer', 'cup', 'tastes', 'sca',
  'wheels', 'wheel', 'chart', 'dial', 'learn', 'tend', 'buy', 'tpboard',
  'tpshops', 'tpbrewers', 'tpmix', 'guide', 'tools', 'yield', 'ratio', 'ey',
  'water', 'iced', 'agtron', 'devices', 'cost', 'bagcmp', 'fresh', 'caffeine',
  'cafdrink', 'cafresult', 'cafcup', 'prices', 'folk', 'compare', 'about',
  'glossary', 'files'
];

const SCREENS = {};
LEGACY_55_KEYS.concat(['method', 'taste', 'tasting', 'perfect', 'coffee_facts']).forEach(function(k) {
  SCREENS[k] = function(mountEl) {
    const info = ROUTE_MAP[k] || ROUTE_MAP.door;
    if (info.brewStep) app.brewStep = info.brewStep;
    if (typeof info.focusFix === 'boolean') app.focusFix = info.focusFix;
    _renderTabInto(info.tab, mountEl || $('mount'), k);
  };
});
Object.keys(_SCREEN_FN_ALIASES).forEach(function(camel) {
  const target = _SCREEN_FN_ALIASES[camel];
  SCREENS[camel] = function(mountEl) {
    if (mountEl && mountEl.nodeType) {
      return SCREENS[target](mountEl);
    }
    go(target, mountEl);
  };
});

/* ==================== 5-STEP BREW TRAIL BAR HELPER ==================== */
const _BREW_TRAIL_DEFS = [
  { key: 'coffee', num: '1', label: 'Coffee' },
  { key: 'method', num: '2', label: 'Brewer' },
  { key: 'brew',   num: '3', label: 'Recipe' },
  { key: 'timer',  num: '4', label: 'Timer' },
  { key: 'taste',  num: '5', label: 'Taste' }
];

function _humanNavLabel(snap) {
  if (!snap) return 'Previous View';
  const tab = snap.tab || 'brew';
  const step = normalizeBrewStep(snap.brewStep || 'door');
  const scr = String(snap.screen || '').toLowerCase();
  const seg = String(snap.segment || '').toLowerCase();
  const sub = String(snap.sub || '').toLowerCase();

  if (tab === 'brew') {
    if (step === 'coffee') return 'Coffee Bag';
    if (step === 'method') return 'Brewer & Gear';
    if (step === 'brew') return 'Recipe';
    if (step === 'timer') return 'Brew Timer';
    if (step === 'taste') return 'Taste & Perfect';
    return 'Command Center';
  }
  if (tab === 'cellar') {
    if (scr === 'shop' || scr === 'sdrink' || scr === 'staste' || scr === 'sperfect' || seg === 'cafes') return 'Coffee Shop';
    if (scr === 'detail' || sub === 'detail') return 'Tasting Detail';
    if (scr === 'tastedit' || sub === 'edit') return 'Edit Tasting';
    if (scr === 'compare' || sub === 'compare') return 'Compare Brews';
    if (seg === 'journal' || scr === 'history') return 'Brew Journal';
    if (seg === 'prices' || scr === 'prices') return 'Price Tracker';
    return 'Cellar';
  }
  if (tab === 'lab') {
    if (seg === 'water' || scr === 'water') return 'Water Lab';
    if (seg === 'caffeine' || scr === 'caffeine') return 'Caffeine Curve';
    if (seg === 'agtron' || scr === 'agtron' || scr === 'fresh') return 'Roast & Freshness Lab';
    if (seg === 'vessel' || scr === 'iced' || scr === 'milk' || scr === 'ratio' || scr === 'yield') return 'Vessel & Ratio Lab';
    if (seg === 'devices' || scr === 'devices') return 'Bluetooth Gear';
    return 'Lab & Tools';
  }
  if (tab === 'palate') {
    if (seg === 'wheels' || seg === 'wheel' || scr === 'wheels') return 'Flavor Wheel';
    if (seg === 'scanner' || seg === 'matcher' || scr === 'buy') return 'Will I Love This Bag?';
    return 'Preferences & Palate';
  }
  if (tab === 'academy') {
    if (seg === 'sca' || scr === 'sca') return 'Cupping Table';
    if (seg === 'gym' || scr === 'tastes' || scr === 'blind') return 'Taste Calibrator';
    if (seg === 'glossary' || scr === 'glossary') return 'Coffee Glossary';
    if (seg === 'folk' || scr === 'folk') return 'World Coffee Culture';
    if (seg === 'vault' || scr === 'files') return 'Data Vault';
    return 'Learn & Vault';
  }
  return (TAB_DEFS[tab] && TAB_DEFS[tab].title) || 'Previous View';
}

function _captureNavSnapshot() {
  const tabKey = (app && TAB_DEFS[app.activeTab]) ? app.activeTab : 'brew';
  const snap = {
    tab: tabKey,
    brewStep: normalizeBrewStep((app && app.brewStep) || 'door'),
    screen: (app && app.screen) ? String(app.screen) : (tabKey === 'brew' ? normalizeBrewStep((app && app.brewStep) || 'door') : tabKey),
    segment: (app && app.tabSegments && app.tabSegments[tabKey]) ? String(app.tabSegments[tabKey]) : '',
    sub: (app && app.routeSub) ? String(app.routeSub) : '',
    focusFix: !!(app && app.focusFix),
    shopStep: (app && app.shopDraft && app.shopDraft.on && app.shopDraft.step) ? String(app.shopDraft.step) : ''
  };
  snap.label = _humanNavLabel(snap);
  return snap;
}

function _sameNavLocation(a, b) {
  if (!a || !b) return false;
  if (a.tab !== b.tab) return false;
  if (a.tab === 'brew') {
    return a.brewStep === b.brewStep && (a.sub || '') === (b.sub || '');
  }
  return (a.screen || '') === (b.screen || '') &&
    (a.segment || '') === (b.segment || '') &&
    (a.sub || '') === (b.sub || '') &&
    (a.shopStep || '') === (b.shopStep || '');
}

function _pushNavSnapshot(snap) {
  if (!snap) return;
  const top = _navHistoryStack.length ? _navHistoryStack[_navHistoryStack.length - 1] : null;
  if (top && _sameNavLocation(top, snap)) return;
  _navHistoryStack.push(Object.assign({}, snap));
  while (_navHistoryStack.length > _NAV_HISTORY_MAX) {
    _navHistoryStack.shift();
  }
}

function _commitRenderedNav() {
  const cur = _captureNavSnapshot();
  if (_lastCommittedNav && !_suppressHistoryPush && !_sameNavLocation(_lastCommittedNav, cur)) {
    _pushNavSnapshot(_lastCommittedNav);
  }
  _lastCommittedNav = cur;
}

function _peekValidHistoryEntry() {
  const cur = _captureNavSnapshot();
  for (let i = _navHistoryStack.length - 1; i >= 0; i--) {
    if (!_sameNavLocation(_navHistoryStack[i], cur)) {
      return _navHistoryStack[i];
    }
  }
  return null;
}

function canGoBack() {
  try {
    if (typeof BTPrecisionKeypad !== 'undefined' && BTPrecisionKeypad && typeof BTPrecisionKeypad.isOpen === 'function' && BTPrecisionKeypad.isOpen()) {
      return true;
    }
  } catch (e) {}
  if (BTSheet.isOpen()) return true;
  if (app && app.activeTab === 'bar') return false;
  if (app && app.activeTab === 'brew') {
    const curStep = normalizeBrewStep(app.brewStep || app.screen || 'beans');
    return curStep !== 'beans' || !!_peekValidHistoryEntry();
  }
  if (_peekValidHistoryEntry()) return true;
  if (app && app.screen && PARENT[app.screen]) return true;
  if (app && app.activeTab && app.activeTab !== 'bar') return true;
  return false;
}

function backLabel() {
  if (BTSheet.isOpen()) return 'Previous View';
  const prev = _peekValidHistoryEntry();
  if (prev) return prev.label || _humanNavLabel(prev);
  if (app && app.activeTab === 'brew') {
    const curStep = normalizeBrewStep(app.brewStep || app.screen || 'beans');
    const pStep = PARENT[curStep] || 'beans';
    return _humanNavLabel({ tab: 'brew', brewStep: pStep, screen: pStep, segment: 'studio' });
  }
  if (app && app.screen && PARENT[app.screen]) {
    const pKey = PARENT[app.screen];
    const pInfo = ROUTE_MAP[pKey] || ROUTE_MAP.beans;
    return _humanNavLabel({ tab: pInfo.tab || 'brew', brewStep: pInfo.brewStep || 'beans', screen: pKey, segment: pInfo.segment || '' });
  }
  return 'Brew';
}

function pushNavState(customSnap) {
  const snap = (customSnap && typeof customSnap === 'object')
    ? Object.assign(_captureNavSnapshot(), customSnap)
    : (_lastCommittedNav || _captureNavSnapshot());
  snap.label = snap.label || _humanNavLabel(snap);
  _pushNavSnapshot(snap);
  _lastCommittedNav = _captureNavSnapshot();
  paintChrome();
  return snap;
}

function setTabSegment(tabKey, segmentKey, subKey) {
  const t = _isKnownTab(tabKey) ? _normalizeTabKey(tabKey, segmentKey) : (app.activeTab || 'brew');
  _checkExpireJustSaved(t, app.brewStep || 'beans', String(segmentKey || ''));
  const prev = _lastCommittedNav || _captureNavSnapshot();
  if (!app.tabSegments) app.tabSegments = {};
  app.tabSegments[t] = String(segmentKey || '');
  if (t === 'coffees' || t === 'shop') app.tabSegments.cellar = String(segmentKey || '');
  if (t === 'tools') app.tabSegments.lab = String(segmentKey || '');
  if (subKey !== undefined) app.routeSub = String(subKey || '');
  const next = _captureNavSnapshot();
  if (!_sameNavLocation(prev, next)) {
    _pushNavSnapshot(prev);
    _lastCommittedNav = next;
    navNote(true);
    paintChrome();
    scheduleDraft();
  }
  return next;
}

function buildBackPill(opts) {
  if (typeof opts === 'string') opts = { label: opts };
  opts = opts || {};
  const dest = opts.destLabel || backLabel();
  const visibleText = opts.label || (opts.short ? 'Back' : ('Back to ' + dest));
  const tipText = opts.title || ('Back to ' + dest);
  const shouldHide = opts.hideWhenRoot && !canGoBack() && !opts.fallbackRoute && typeof opts.onClick !== 'function';

  return h('button', {
    type: 'button',
    id: opts.id || false,
    class: 'bt-back-pill' + (opts.cls ? ' ' + opts.cls : ''),
    'data-bt-back-pill': '1',
    hidden: shouldHide ? true : false,
    'aria-label': opts.ariaLabel || tipText,
    title: tipText,
    onclick: function() {
      if (typeof opts.onClick === 'function') {
        opts.onClick();
      } else if (_peekValidHistoryEntry() || BTSheet.isOpen()) {
        goBack();
      } else if (opts.fallbackRoute) {
        go(opts.fallbackRoute, { fromBack: true });
      } else {
        goBack();
      }
    }
  },
    BTIcons.el('arrow-left', { size: 15 }),
    h('span', { text: visibleText })
  );
}

function buildBrewTrailBar(activeStep) {
  const stepKey = normalizeBrewStep(activeStep || app.brewStep || 'beans');
  const activeIdx = Math.max(0, TRAIL_STEPS.findIndex(function(s) { return s.key === stepKey; }));

  const stepBtns = TRAIL_STEPS.map(function(st, idx) {
    const isCurrent = idx === activeIdx;
    const isDone = idx < activeIdx;
    return h('button', {
      type: 'button',
      class: 'bt-trail-step' + (isCurrent ? ' is-active' : (isDone ? ' is-done' : '')),
      'data-brew-step': st.key,
      'aria-current': isCurrent ? 'step' : false,
      onclick: function() {
        if (st.key === 'timer') BTAudio.unlock();
        go(st.key);
      }
    },
      h('span', { class: 'bt-trail-num', text: st.num }),
      h('span', { text: st.label })
    );
  });

  return h('nav', {
    class: 'bt-trail-bar',
    'data-bt-trail': stepKey,
    'aria-label': '6-Step Guided Brew Trail'
  }, stepBtns);
}

function setPrimaryCta() {
  /* Deprecated #cta-shelf removed in v8.0 shell; CTAs render inline inside #mount */
}

/* ==================== RENDER, NAVIGATION & BACK ==================== */
function _isKnownTab(k) {
  const s = String(k || '').trim().toLowerCase();
  return !!(TAB_DEFS[s] || _MENU_SUBVIEWS.has(s) || s === 'cellar' || s === 'lab' || s === 'learn' || s === 'prefs' || s === 'preferences');
}

function _normalizeTabKey(k, segmentHint) {
  const s = String(k || 'brew').trim().toLowerCase();
  if (s === 'cellar') return segmentHint === 'cafes' ? 'shop' : 'coffees';
  if (s === 'lab') return 'tools';
  if (s === 'learn') return 'academy';
  if (s === 'prefs' || s === 'preferences') return 'palate';
  if (TAB_DEFS[s] || _MENU_SUBVIEWS.has(s)) return s;
  return 'brew';
}

function _toLegacy05Step(v8Step) {
  const s = normalizeBrewStep(v8Step);
  if (s === 'beans') return { step: 'coffee', route: 'coffee', focusFix: false };
  if (s === 'gear') return { step: 'method', route: 'method', focusFix: false };
  if (s === 'recipe') return { step: 'brew', route: 'brew', focusFix: false };
  if (s === 'timer') return { step: 'timer', route: 'timer', focusFix: false };
  if (s === 'review') return { step: 'review', route: 'review', focusFix: false };
  if (s === 'adjust') return { step: 'adjust', route: 'adjust', focusFix: true };
  return { step: 'coffee', route: 'coffee', focusFix: false };
}

function _renderFallbackTab(tabKey, mountEl) {
  const meta = TAB_DEFS[tabKey] || TAB_DEFS.brew;
  const seg = (app.tabSegments && app.tabSegments[tabKey]) || 'studio';
  const card = h('section', { class: 'bt-card', 'data-tab-fallback': tabKey },
    h('div', { style: 'display:flex;align-items:center;gap:12px;margin-bottom:8px' },
      BTIcons.el(meta.icon, { size: 24 }),
      h('h1', { text: meta.title })
    ),
    h('p', { style: 'color:var(--ink-secondary)', text: 'Active view: ' + seg + (app.routeSub ? ' (' + app.routeSub + ')' : '') })
  );
  mountEl.appendChild(card);
}

function renderBarTab(mountEl) {
  if (!mountEl) return;
  const gouache = (typeof window !== 'undefined' && window.BTGouache) ? window.BTGouache : {
    stage: './icons/gouache/stage.webp',
    bagCoral: './icons/gouache/bagCoral.webp',
    spotHome: './icons/gouache/spotHome.webp',
    spotCafe: './icons/gouache/spotCafe.webp'
  };
  const coffee = (app && app.coffee) || {};
  const brew = (app && app.brew) || {};
  const roasterTxt = String(coffee.roaster || '').trim() || 'Onyx';
  const nameTxt = String(coffee.name || '').trim() || 'Tropical Weather';
  const doseNum = (+brew.dose > 0 ? +brew.dose : 15);
  const waterNum = (+brew.water > 0 ? +brew.water : Math.round(doseNum * (+brew.ratio > 0 ? +brew.ratio : 16.7)));
  const tempDisp = Math.round(+brew.tempF > 0 ? +brew.tempF : (+brew.tempC > 0 ? (+brew.tempC * 9 / 5 + 32) : 203)) + '\u00B0F';
  const grindDisp = String(brew.grind_setting || '').trim() || (+brew.grindUm > 0 ? (Math.round(+brew.grindUm) + ' \u00B5m') : ('Step ' + (brew.grindStep || 42)));
  const methodDisp = String(brew.method || 'xbloom').toUpperCase();
  const ble = _readBleSummary();
  const statusTxt = ble.active
    ? ('\u25CF Live BLE \u00B7 ' + (ble.label || methodDisp))
    : ('\u25CF On Counter \u00B7 ' + methodDisp + ' Ready');
  const curLamp = resolvedTheme(app && app.prefs && app.prefs.theme) === 'dark' ? 'evening' : 'sunlit';

  const voiceTextEl = h('span', {
    id: 'start-voice-txt',
    class: 'bt-bar-speech-txt',
    text: '"Morning! Brewing your ' + nameTxt + ', or out at a caf\u00E9 today?"'
  });

  const stageImg = h('img', {
    id: 'hero-stage-img',
    src: gouache.stage,
    alt: 'Sunlit cafe bar with BeanTelligence holding a steaming turquoise mug'
  });

  const steamEl = getMascotMotion() === 'off' ? null : h('div', { class: 'bt-bar-steam', 'aria-hidden': 'true' },
    h('span', { class: 'bt-steam-wisp w1' }),
    h('span', { class: 'bt-steam-wisp w2' }),
    h('span', { class: 'bt-steam-wisp w3' })
  );
  const sunbeamEl = getMascotMotion() === 'off' ? null : h('div', { class: 'bt-bar-sunbeam', 'aria-hidden': 'true' });

  const heroBox = h('div', { class: 'bt-bar-hero' },
    stageImg,
    sunbeamEl,
    steamEl,
    h('div', { class: 'bt-bar-lamp-overlay' }),
    h('div', { class: 'bt-bar-hero-topbar' },
      h('div', { class: 'bt-bar-wordmark-pill' },
        h('span', { class: 'font-roaster' },
          'Bean',
          h('span', { style: 'color:#C84B31', text: 'Telligence' })
        )
      ),
      h('div', { class: 'bt-bar-hero-actions' },
        h('button', {
          type: 'button',
          id: 'lamp-btn',
          class: 'brass-pill bt-bar-lamp-btn',
          text: curLamp === 'evening' ? 'Evening Lamp' : 'Sunlit Bar',
          onclick: function() {
            const nextLamp = toggleLamp();
            const btn = $('lamp-btn');
            if (btn) btn.textContent = nextLamp === 'evening' ? 'Evening Lamp' : 'Sunlit Bar';
          }
        }),
        h('button', {
          type: 'button',
          id: 'bar-menu-btn',
          class: 'bt-studio-util-pill',
          'aria-label': 'Open Menu',
          text: 'Menu',
          onclick: function() { switchTab('menu'); }
        })
      )
    ),
    h('div', { class: 'bt-bar-bubble-wrap' },
      h('div', {
        class: 'bt-bar-speech-bubble',
        onclick: function() {
          const clean = String(voiceTextEl.textContent || '').replace(/^["\u201C]|["\u201D]$/g, '');
          BTAudio.hearBeanjamin(clean, { clipId: 'bar_welcome' });
        }
      },
        h('div', { class: 'bt-bar-speech-row' },
          h('span', { style: 'display:inline-flex;align-items:center;gap:3px;flex-shrink:0', 'aria-hidden': 'true' },
            h('span', { class: 'wbar' }), h('span', { class: 'wbar' }), h('span', { class: 'wbar' }), h('span', { class: 'wbar' }), h('span', { class: 'wbar' })
          ),
          voiceTextEl,
          h('button', {
            type: 'button',
            class: 'bt-bar-hear-pill',
            text: 'Hear',
            onclick: function(ev) {
              if (ev && ev.stopPropagation) ev.stopPropagation();
              const clean = String(voiceTextEl.textContent || '').replace(/^["\u201C]|["\u201D]$/g, '');
              BTAudio.hearBeanjamin(clean, { clipId: 'bar_welcome' });
            }
          })
        ),
        h('span', { class: 'bt-bar-speech-tail', 'aria-hidden': 'true' })
      )
    )
  );

  /* Conditional Hero Video: mount ONLY if manifest declares heroVideo + motion is allowed (zero 404s when R2 video is deferred) */
  try {
    const reduced = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduced && getMascotMotion() !== 'off' && typeof BTAudio !== 'undefined' && typeof BTAudio.loadManifest === 'function') {
      BTAudio.loadManifest().then(function(man) {
        if (!man || typeof man.heroVideo !== 'string' || !man.heroVideo.trim()) return;
        if (!document.body.contains(heroBox) || $('hero-stage-video')) return;
        const vid = h('video', {
          id: 'hero-stage-video',
          src: man.heroVideo.trim(),
          poster: gouache.stage,
          autoplay: true,
          loop: true,
          muted: true,
          playsinline: true
        });
        vid.muted = true;
        vid.playsInline = true;
        vid.addEventListener('error', function() {
          vid.hidden = true;
          try { vid.pause(); } catch (e) {}
        });
        heroBox.insertBefore(vid, stageImg.nextSibling);
      }).catch(function() {});
    }
  } catch (e) {}

  const traySpecEl = h('div', { id: 'tray-bag-spec', class: 'tnum', style: 'font-size:12.5px;color:#DECBB0;line-height:1.25', text: Math.round(doseNum) + 'g \u00B7 ' + Math.round(waterNum) + 'mL \u00B7 ' + tempDisp + ' \u00B7 ' + grindDisp });
  function applyQuickRescueGrindDelta(deltaStep) {
    app.brew = app.brew || {};
    const mKey = String(app.brew.method || 'v60').toLowerCase();
    const gKey = String(app.brew.grinderKey || app.brew.grinder || '').toLowerCase().replace(/_/g, '-');
    const isXbGrinder = !gKey || gKey === 'xbloom-studio' || gKey === 'xbloom-original';
    const curUmRaw = +app.brew.grindUm || +app.brew.grind_um || 0;
    const mStep = /(?:Step|Setting)\s+(\d+)/i.exec(String(app.brew.grind_setting || ''));
    const hasStep = (+app.brew.grindStep >= 1 && +app.brew.grindStep <= 80) || Boolean(mStep) || (isXbGrinder && curUmRaw <= 0 && !String(app.brew.grind_setting || '').trim());
    const isExtremeMethod = (mKey === 'turkish' || mKey === 'cold' || mKey === 'cold_drip' || mKey === 'moka');
    const inXbMicronRange = curUmRaw <= 0 || (curUmRaw >= 245 && curUmRaw <= 1050);
    const useXbStepMode = isXbGrinder && !isExtremeMethod && hasStep && inXbMicronRange;

    let nextGrindDisp = '';
    const core = (typeof window !== 'undefined' && window.BTCoreV6) ? window.BTCoreV6 : null;
    if (useXbStepMode) {
      const curStep = mStep
        ? Number(mStep[1])
        : ((+app.brew.grindStep >= 1 && +app.brew.grindStep <= 80) ? Math.round(+app.brew.grindStep) : 42);
      const nextStep = Math.max(1, Math.min(80, curStep + deltaStep));
      const invUm = (typeof window !== 'undefined' && typeof window.micronsForGrinderSetting === 'function')
        ? window.micronsForGrinderSetting(gKey || 'xbloom-studio', nextStep)
        : null;
      app.brew.grindStep = nextStep;
      app.brew.grindClicks = nextStep;
      app.brew.grindUm = (invUm && isFinite(+invUm)) ? Math.round(+invUm) : Math.max(180, Math.min(1050, Math.round((curUmRaw || 580) + deltaStep * 10)));
      app.brew.grind_um = app.brew.grindUm;
      app.brew.grind_setting = 'Setting ' + nextStep;
      if (app.brew.xbloomProfile) {
        app.brew.xbloomProfile.grindStep = nextStep;
        app.brew.xbloomProfile.d50Um = app.brew.grindUm;
      }
      nextGrindDisp = 'Setting ' + nextStep;
    } else {
      const mPhys = (core && typeof core.methodPhysicsFor === 'function')
        ? (function() { try { return core.methodPhysicsFor(mKey); } catch (e) { return null; } })()
        : null;
      const isEsp = mKey === 'espresso' || mKey === 'lever_espresso';
      const defaultUm = (mPhys && +mPhys.d50AnchorUm > 0) ? +mPhys.d50AnchorUm : (isEsp ? 230 : 580);
      const baseUm = curUmRaw > 0 ? curUmRaw : defaultUm;
      const minPhysUm = (mPhys && Array.isArray(mPhys.um) && mPhys.um.length >= 2)
        ? Math.min(+mPhys.um[0], mKey === 'turkish' ? 55 : (isEsp ? 130 : +mPhys.um[0]))
        : (mKey === 'turkish' ? 55 : (isEsp ? 130 : 250));
      const maxPhysUm = (mPhys && Array.isArray(mPhys.um) && mPhys.um.length >= 2)
        ? Math.max(+mPhys.um[1], mKey === 'cold' ? 1450 : (isEsp ? 600 : +mPhys.um[1]))
        : (isEsp ? 600 : 1450);
      const stepUmScale = mKey === 'turkish' ? 6 : (isEsp ? 8 : 10.5);
      const nextUm = Math.max(minPhysUm, Math.min(maxPhysUm, Math.round(baseUm + deltaStep * stepUmScale)));
      app.brew.grindUm = nextUm;
      app.brew.grind_um = nextUm;
      let mapped = null;
      if (core && core.psd && typeof core.psd.mapMicronsToGrinder === 'function') {
        try {
          const calib = (app.prefs && (app.prefs.pocketMicronCalib || app.prefs.calib)) || null;
          mapped = core.psd.mapMicronsToGrinder(nextUm, gKey || 'comandante-c40', calib, mKey);
        } catch (e) {}
      }
      if (mapped && !mapped.incompatible && !mapped.clamped && mapped.clicks != null) {
        app.brew.grindClicks = mapped.clicks;
        app.brew.grindStep = (isXbGrinder && !isEsp && !isExtremeMethod && mapped.clicks >= 10 && mapped.clicks <= 80 && nextUm >= 245 && nextUm <= 1050) ? mapped.clicks : 0;
        app.brew.grind_setting = mapped.shortDisplay || mapped.display || (nextUm + ' \u00B5m');
        nextGrindDisp = app.brew.grind_setting + ' (~' + nextUm + ' \u00B5m)';
      } else {
        app.brew.grindStep = 0;
        app.brew.grindClicks = 0;
        app.brew.grind_setting = nextUm + ' \u00B5m';
        nextGrindDisp = app.brew.grind_setting;
      }
    }
    traySpecEl.textContent = Math.round(doseNum) + 'g \u00B7 ' + Math.round(waterNum) + 'mL \u00B7 ' + tempDisp + ' \u00B7 ' + nextGrindDisp;
    app.adjust = app.adjust || { grind: 0, ratio: 0, agit: '', tempC: 0 };
    app.adjust.grind = (app.adjust.grind || 0) + (deltaStep < 0 ? -1 : 1);
    scheduleDraft();
  }

  const trayBand = h('div', { class: 'bt-bar-tray-band' },
    h('div', { class: 'walnut-deck bt-bar-tray-inner', style: 'flex-wrap:wrap;gap:8px' },
      h('img', { src: gouache.bagCoral, alt: roasterTxt + ' ' + nameTxt + ' pouch', class: 'bt-bar-tray-bag', width: 46, height: 56 }),
      h('div', { style: 'flex:1;min-width:140px;color:#FAF2E4' },
        h('div', { id: 'tray-bag-status', style: 'font-size:12px;font-weight:700;color:#7CE0B3;line-height:1.25', text: statusTxt }),
        h('div', { id: 'tray-bag-title', class: 'font-roaster', style: 'font-size:16.5px;font-weight:700;line-height:1.15', text: roasterTxt + ' \u00B7 ' + nameTxt }),
        traySpecEl
      ),
      h('div', { style: 'display:inline-flex;gap:6px;flex-shrink:0' },
        h('button', {
          type: 'button',
          class: 'brass-pill',
          style: 'padding:9px 11px;min-height:42px;font-size:13px;border-radius:11px',
          onclick: function() { go('beans'); }
        }, 'Coffee'),
        h('button', {
          type: 'button',
          class: 'copper-paddle',
          style: 'padding:9px 13px;min-height:42px;font-size:13.5px;border-radius:11px',
          onclick: function() { go('recipe'); }
        }, 'Brew Recipe \u2192')
      )
    )
  );

  const coasters = h('div', { class: 'bt-bar-coasters' },
    h('button', {
      type: 'button',
      class: 'coaster-plaque',
      onclick: function() { go('beans'); }
    },
      h('img', { id: 'spot-home-img', src: gouache.spotHome, alt: 'Brass gooseneck pouring into ceramic V60', class: 'bt-bar-coaster-img', width: 84, height: 84 }),
      h('div', { class: 'font-roaster', style: 'font-size:17.5px;font-weight:700;color:#2B1B10;line-height:1.12', text: 'Brew at Home' }),
      h('div', { style: 'font-size:12.5px;color:#5A4230;margin-top:3px;line-height:1.28', text: 'Pick bag, roast arch & dial your pour' })
    ),
    h('button', {
      type: 'button',
      class: 'coaster-plaque',
      onclick: function() { go('shop'); }
    },
      h('img', { id: 'spot-cafe-img', src: gouache.spotCafe, alt: 'Striped cafe awning above cortado and iced oat latte', class: 'bt-bar-coaster-img', width: 84, height: 84 }),
      h('div', { class: 'font-roaster', style: 'font-size:17.5px;font-weight:700;color:#2B1B10;line-height:1.12', text: 'Out at a Caf\u00E9' }),
      h('div', { style: 'font-size:12.5px;color:#5A4230;margin-top:3px;line-height:1.28', text: '5-sec menu order & drink cloner' })
    )
  );

  const rescueDrawer = h('div', { id: 'start-rescue-drawer', hidden: true, class: 'kraft-tag', style: 'margin-top:8px;padding:11px 12px' },
    h('div', { style: 'display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px' },
      h('button', {
        type: 'button',
        class: 'ink-stamp',
        style: 'min-height:44px',
        text: 'Too Sour',
        onclick: function() {
          applyQuickRescueGrindDelta(-3);
          const msg = 'Sour means water rushed through! Nudged grind finer for your next brew.';
          voiceTextEl.textContent = '"' + msg + '"';
          BTAudio.speak(msg, { forceVoice: true, concise: false, clipId: 'quick_fix_sour' });
        }
      }),
      h('button', {
        type: 'button',
        class: 'ink-stamp',
        style: 'min-height:44px',
        text: 'Too Bitter',
        onclick: function() {
          applyQuickRescueGrindDelta(3);
          const msg = 'Bitter means water worked too hard! Opened grind coarser for cleaner sweetness.';
          voiceTextEl.textContent = '"' + msg + '"';
          BTAudio.speak(msg, { forceVoice: true, concise: false, clipId: 'quick_fix_bitter' });
        }
      }),
      h('button', {
        type: 'button',
        class: 'ink-stamp',
        'aria-pressed': 'true',
        style: 'min-height:44px',
        text: 'Open SCA Map \u2192',
        onclick: function() { go('review'); }
      })
    )
  );

  const rescueWrap = h('div', { class: 'bt-bar-rescue-wrap' },
    h('button', {
      type: 'button',
      id: 'start-rescue-toggle',
      class: 'kraft-tag',
      'aria-expanded': 'false',
      style: 'width:100%;padding:10px 14px;display:flex;align-items:center;justify-content:space-between;gap:8px;cursor:pointer;text-align:left',
      onclick: function(ev) {
        rescueDrawer.hidden = !rescueDrawer.hidden;
        if (ev && ev.currentTarget) ev.currentTarget.setAttribute('aria-expanded', String(!rescueDrawer.hidden));
      }
    },
      h('div', {},
        h('div', { class: 'font-roaster', style: 'font-size:16px;font-weight:700;color:var(--kraft-ink,#2B1B10)', text: 'Last mug tasted sour or bitter?' }),
        h('div', { style: 'font-size:12.5px;color:var(--kraft-ink-sec,#5A4230)', text: 'Tap Bean\u2019s 1-touch grind & SCA Doctor' })
      ),
      h('span', { class: 'brass-pill', style: 'border-radius:999px;padding:5px 11px;font-size:12.5px;flex-shrink:0', text: 'Fix Cup' })
    ),
    rescueDrawer
  );

  const quickLinks = h('div', { class: 'bt-bar-quick-links' },
    h('button', {
      type: 'button',
      class: 'bt-bar-quick-link-btn',
      onclick: function() { go('coffees'); }
    }, BTIcons.el('cellar', { size: 15, svg: true }), h('span', { text: 'Cellar' })),
    h('button', {
      type: 'button',
      class: 'bt-bar-quick-link-btn',
      onclick: function() { go('tools'); }
    }, BTIcons.el('lab', { size: 15, svg: true }), h('span', { text: 'Tools Lab' })),
    h('button', {
      type: 'button',
      class: 'bt-bar-quick-link-btn',
      onclick: function() { switchTab('menu'); }
    }, BTIcons.el('menu', { size: 15, svg: true }), h('span', { text: 'Menu' }))
  );

  const root = h('section', { id: 'mob-start', class: 'bt-bar-station', 'aria-label': 'Morning Counter' },
    h('div', { class: 'bt-bar-left-col' }, heroBox, trayBand),
    h('div', { class: 'bt-bar-right-col' }, coasters, rescueWrap, quickLinks)
  );
  mountEl.appendChild(root);
}

function _renderTabInto(tabKey, mountEl, routeKey) {
  if (!mountEl) return;
  if (tabKey === 'bar') {
    renderBarTab(mountEl);
    return;
  }
  if (tabKey === 'menu') {
    renderMenuTab(mountEl);
    Beanjamin.enforceSinglePerViewport(mountEl);
    return;
  }

  let fn = _tabRegistry.get(tabKey);
  if (!fn && tabKey === 'coffees') fn = _tabRegistry.get('cellar');
  if (!fn && tabKey === 'shop') fn = _tabRegistry.get('cellar');
  if (!fn && tabKey === 'tools') fn = _tabRegistry.get('lab');

  let legacyCtxStep = app.brewStep || 'beans';
  let legacyCtxRoute = routeKey || app.screen || tabKey;
  let savedV8Step = null;

  if (tabKey === 'brew') {
    const v8Step = normalizeBrewStep(app.brewStep || 'beans');
    const mapped = _toLegacy05Step(v8Step);
    legacyCtxStep = mapped.step;
    legacyCtxRoute = mapped.route;
    if (v8Step === 'adjust') app.focusFix = true;
    /* Bridge pre-M3 05-tab-brew-studio.js without polluting persisted v8 step */
    savedV8Step = v8Step;
    app.brewStep = mapped.step;
  }
  if (tabKey === 'shop') {
    app.tabSegments = app.tabSegments || {};
    app.tabSegments.cellar = 'cafes';
    app.tabSegments.shop = 'cafes';
  }
  if (tabKey === 'coffees') {
    app.tabSegments = app.tabSegments || {};
    const curSeg = app.tabSegments.coffees || app.tabSegments.cellar || 'shelf';
    app.tabSegments.cellar = curSeg === 'cafes' ? 'shelf' : curSeg;
  }
  if (tabKey === 'tools') {
    app.tabSegments = app.tabSegments || {};
    app.tabSegments.lab = app.tabSegments.tools || app.tabSegments.lab || 'ey';
  }

  const ctx = {
    tab: tabKey === 'coffees' || tabKey === 'shop' ? 'cellar' : (tabKey === 'tools' ? 'lab' : tabKey),
    brewStep: legacyCtxStep,
    focusFix: !!app.focusFix,
    segment: (app.tabSegments && (app.tabSegments[tabKey] || app.tabSegments.cellar || app.tabSegments.lab)) || '',
    sub: app.routeSub || '',
    route: legacyCtxRoute,
    detailPane: null,
    studioAside: null,
    isSplit: typeof window !== 'undefined' && window.innerWidth >= 1024,
    shell: BTShell
  };

  try {
    if (typeof fn === 'function') {
      const res = fn(mountEl, ctx);
      if (res && res.nodeType && !mountEl.contains(res)) {
        mountEl.appendChild(res);
      }
    } else {
      _renderFallbackTab(tabKey, mountEl);
    }
  } finally {
    if (savedV8Step) {
      app.brewStep = normalizeBrewStep(app.brewStep || savedV8Step);
    }
  }

  Beanjamin.enforceSinglePerViewport(mountEl);
}

let _renderSeq = 0;
let _dispatchingRoute = '';

function render() {
  _renderSeq++;
  refreshers.length = 0;
  BTScienceLens.hideLoupe();

  const mountEl = $('mount');
  if (!mountEl) return;
  mountEl.textContent = '';

  const segHint = (app.tabSegments && (app.tabSegments[app.activeTab] || app.tabSegments.cellar)) || '';
  const tabKey = _normalizeTabKey(app.activeTab, segHint);
  app.activeTab = tabKey;
  app.brewStep = normalizeBrewStep(app.brewStep || 'beans');

  _commitRenderedNav();

  if (typeof document !== 'undefined' && document.body) {
    document.body.setAttribute('data-screen', app.screen || tabKey);
    document.body.setAttribute('data-tab', tabKey);
    document.body.setAttribute('data-brew-step', app.brewStep);
  }

  _renderTabInto(tabKey, mountEl, app.screen);
  _applyDifficultyDom();
  _applyMascotMotionDom();
  paintChrome();
}

let _navNoteSeq = 0;

function navNote(push) {
  _navNoteSeq++;
  try {
    if (typeof window === 'undefined' || !window.history) return;
    const snap = _captureNavSnapshot();
    const st = {
      btV6: 1,
      navIdx: _navHistoryStack.length,
      screen: snap.screen,
      tab: snap.tab,
      brewStep: snap.brewStep,
      segment: snap.segment,
      sub: snap.sub,
      focusFix: snap.focusFix,
      shopStep: snap.shopStep
    };
    if (push) window.history.pushState(st, '');
    else window.history.replaceState(st, '');
  } catch (e) {}
}

function _checkExpireJustSaved(nextTab, nextStep, nextSeg) {
  if (!app || !app.justSavedTasting) return;
  const jst = app.justSavedTasting;
  const ageMs = Date.now() - (+jst.at || 0);
  if (ageMs >= 30000 || jst.dismissed) {
    app.justSavedTasting = null;
    return;
  }
  if (jst._shownOnPalate && (nextTab !== 'palate' || (nextSeg && nextSeg !== 'dna'))) {
    app.justSavedTasting = null;
    return;
  }
  if (jst._shownOnDoor && (nextTab !== 'brew' || normalizeBrewStep(nextStep || 'door') !== 'door')) {
    app.justSavedTasting = null;
  }
}

function _restoreNavSnapshot(snap, opts) {
  if (!snap) return false;
  opts = opts || {};
  const prevSuppress = _suppressHistoryPush;
  _suppressHistoryPush = true;
  try {
    const segHint = snap.segment || '';
    const t = _isKnownTab(snap.tab) ? _normalizeTabKey(snap.tab, segHint) : 'brew';
    const nextSt = normalizeBrewStep(snap.brewStep || 'beans');
    _checkExpireJustSaved(t, nextSt, segHint);
    app.activeTab = t;
    app.brewStep = nextSt;
    app.screen = snap.screen || (t === 'brew' ? app.brewStep : t);
    if (!app.tabSegments) app.tabSegments = {};
    if (snap.segment) app.tabSegments[t] = snap.segment;
    app.routeSub = snap.sub || '';
    app.focusFix = !!snap.focusFix;
    if (snap.shopStep && app.shopDraft) {
      app.shopDraft.step = snap.shopStep;
    }
    draftAt = Date.now();
    render();
    if (!opts.fromPopState) {
      navNote(false);
    }
    if (typeof window !== 'undefined' && window.scrollTo && !BTSheet.isOpen()) {
      try { window.scrollTo(0, 0); } catch (e) {}
      try {
        const mEl = $('mount');
        if (mEl) mEl.scrollTop = 0;
        if (typeof document !== 'undefined') {
          if (document.documentElement) document.documentElement.scrollTop = 0;
          if (document.body) document.body.scrollTop = 0;
        }
        if (app.activeTab === 'brew' && normalizeBrewStep(app.brewStep || '') === 'timer' && typeof requestAnimationFrame === 'function') {
          requestAnimationFrame(function() {
            try { window.scrollTo(0, 0); } catch (e) {}
            const m2 = $('mount');
            if (m2) m2.scrollTop = 0;
            if (document.documentElement) document.documentElement.scrollTop = 0;
            if (document.body) document.body.scrollTop = 0;
          });
        }
      } catch (e) {}
    }
    scheduleDraft();
  } finally {
    _suppressHistoryPush = prevSuppress;
  }
  return true;
}

function switchTab(tabKey, opts) {
  opts = opts || {};
  const rawK = String(tabKey || 'brew').trim().toLowerCase();
  const target = _normalizeTabKey(rawK, opts.segment);
  if (target !== 'menu') _menuExpandedSection = '';
  _finalizeBlendIfLeavingCoffee(target === 'brew' ? 'beans' : '');
  if (BTSheet.isOpen()) BTSheet.close();

  const prevSuppress = _suppressHistoryPush;
  if (opts.fromBack) _suppressHistoryPush = true;

  try {
    const nextSeg = opts.segment ? String(opts.segment) : ((app.tabSegments && app.tabSegments[target]) || '');
    const curStep = normalizeBrewStep(app.brewStep || 'beans');
    const timerBusy = (typeof window !== 'undefined' && window.BTBrewStudio && typeof window.BTBrewStudio.isTimerRunning === 'function' && window.BTBrewStudio.isTimerRunning());
    const nextStep = target === 'brew' ? (timerBusy ? 'timer' : ((app.activeTab !== 'brew' || curStep !== 'beans') ? 'beans' : curStep)) : curStep;
    _checkExpireJustSaved(target, nextStep, nextSeg);

    if (target === 'brew') {
      app.activeTab = 'brew';
      app.brewStep = nextStep;
      app.screen = nextStep;
      if (nextStep === 'beans') app.focusFix = false;
    } else {
      app.activeTab = target;
      app.screen = target;
      app.routeSub = '';
      app.tabSegments = app.tabSegments || {};
      if (opts.segment) {
        app.tabSegments[target] = String(opts.segment);
      }
      if (target === 'shop') {
        app.tabSegments.cellar = 'cafes';
        app.tabSegments.shop = 'cafes';
      } else if (target === 'coffees') {
        const segC = opts.segment || app.tabSegments.coffees || app.tabSegments.cellar || 'shelf';
        app.tabSegments.coffees = segC === 'cafes' ? 'shelf' : segC;
        app.tabSegments.cellar = app.tabSegments.coffees;
      } else if (target === 'tools') {
        const segT = opts.segment || app.tabSegments.tools || app.tabSegments.lab || 'ey';
        app.tabSegments.tools = segT;
        app.tabSegments.lab = segT;
      }
    }

    draftAt = Date.now();
    render();
    if (app.justSavedTasting && app.activeTab === 'brew' && app.brewStep === 'beans' && !app.justSavedTasting._shownOnPalate) {
      app.justSavedTasting._shownOnDoor = true;
    }
    navNote(!opts.fromBack);
    if (typeof window !== 'undefined' && window.scrollTo) {
      try { window.scrollTo(0, 0); } catch (e) {}
    }
    try {
      const mEl = $('mount');
      if (mEl) mEl.scrollTop = 0;
      if (typeof document !== 'undefined') {
        if (document.documentElement) document.documentElement.scrollTop = 0;
        if (document.body) document.body.scrollTop = 0;
      }
      if (app.activeTab === 'brew' && normalizeBrewStep(app.brewStep || '') === 'timer' && typeof requestAnimationFrame === 'function') {
        requestAnimationFrame(function() {
          try { window.scrollTo(0, 0); } catch (e) {}
          const m2 = $('mount');
          if (m2) m2.scrollTop = 0;
          if (document.documentElement) document.documentElement.scrollTop = 0;
          if (document.body) document.body.scrollTop = 0;
        });
      }
    } catch (e) {}
    if (target !== 'menu') scheduleDraft();
  } finally {
    _suppressHistoryPush = prevSuppress;
  }
}

function go(routeOrTabKey, payload) {
  const raw = String(routeOrTabKey || 'brew').trim();
  const key = raw.toLowerCase();
  const fromBack = !!(payload && typeof payload === 'object' && (payload.fromBack || payload._skipHistoryPush));

  if (_sheetRegistry.has(key) && !ROUTE_MAP[key] && !TAB_DEFS[key]) {
    BTSheet.open(key, payload);
    return;
  }

  {
    const peekInfo = ROUTE_MAP[key] || (_isKnownTab(key) ? { tab: _normalizeTabKey(key) } : ROUTE_MAP.beans);
    const peekStep = (peekInfo && (peekInfo.tab || 'brew') === 'brew') ? normalizeBrewStep(peekInfo.brewStep || key) : '';
    _finalizeBlendIfLeavingCoffee(peekStep);
  }

  const prevSuppress = _suppressHistoryPush;
  if (fromBack) _suppressHistoryPush = true;

  try {
    const info = ROUTE_MAP[key] || (_isKnownTab(key) ? { tab: _normalizeTabKey(key), segment: app.tabSegments[key] || '' } : ROUTE_MAP.beans);
    const targetTab = _normalizeTabKey(info.tab || 'brew', info.segment);
    _checkExpireJustSaved(targetTab, info.brewStep || app.brewStep || 'beans', info.segment || '');

    app.screen = ROUTE_MAP[key] ? key : (_isKnownTab(key) ? key : 'beans');
    app.activeTab = targetTab;
    if (info.segment) {
      app.tabSegments[targetTab] = info.segment;
      if (targetTab === 'coffees' || targetTab === 'shop') app.tabSegments.cellar = info.segment;
      if (targetTab === 'tools') app.tabSegments.lab = info.segment;
    }
    app.routeSub = (payload && typeof payload === 'object' && typeof payload.sub === 'string') ? payload.sub : (info.sub || '');

    if (info.brewStep) {
      app.brewStep = normalizeBrewStep(info.brewStep);
    }
    if (typeof info.focusFix === 'boolean') {
      app.focusFix = info.focusFix;
    } else if (payload && typeof payload === 'object' && typeof payload.focusFix === 'boolean') {
      app.focusFix = payload.focusFix;
    }
    if (info.brewMethod) {
      app.brew.method = info.brewMethod;
    }
    if (info.shopStep) {
      saveShopDraft({ step: info.shopStep, on: true });
    }
    draftAt = Date.now();

    if (!info.sheet && BTSheet.isOpen() && !(payload && payload.keepSheet)) {
      BTSheet.close();
    }

    const customHandler = _routeRegistry.get(key);
    const effPayload = payload !== undefined ? payload : info.payload;

    if (customHandler && _dispatchingRoute !== key) {
      const beforeSeq = _renderSeq;
      const beforeNoteSeq = _navNoteSeq;
      _dispatchingRoute = key;
      try {
        customHandler(effPayload, {
          route: key,
          tab: targetTab,
          brewStep: app.brewStep,
          segment: app.tabSegments[targetTab],
          sub: app.routeSub,
          mount: $('mount'),
          detailPane: null,
          shell: BTShell
        });
      } finally {
        _dispatchingRoute = '';
      }
      if (ROUTE_MAP[key] && app.activeTab === targetTab && !info.sheet) {
        app.screen = key;
        if (typeof document !== 'undefined' && document.body) {
          document.body.setAttribute('data-screen', key);
        }
      }
      if (_renderSeq === beforeSeq) {
        render();
      }
      if (info.sheet && !(BTSheet.isOpen() && BTSheet.currentKey() === info.sheet)) {
        BTSheet.open(info.sheet, effPayload, { detent: info.detent || 'half', title: _sheetTitles[info.sheet] });
      }
      navNote(_navNoteSeq === beforeNoteSeq ? !fromBack : false);
    } else {
      render();
      if (info.sheet && !(BTSheet.isOpen() && BTSheet.currentKey() === info.sheet)) {
        BTSheet.open(info.sheet, effPayload, { detent: info.detent || 'half', title: _sheetTitles[info.sheet] });
      }
      navNote(!fromBack);
    }

    if (app.justSavedTasting && app.activeTab === 'brew' && app.brewStep === 'beans' && !app.justSavedTasting._shownOnPalate) {
      app.justSavedTasting._shownOnDoor = true;
    }
    if (typeof window !== 'undefined' && window.scrollTo && !BTSheet.isOpen()) {
      try { window.scrollTo(0, 0); } catch (e) {}
      try {
        const mEl = $('mount');
        if (mEl) mEl.scrollTop = 0;
        if (typeof document !== 'undefined') {
          if (document.documentElement) document.documentElement.scrollTop = 0;
          if (document.body) document.body.scrollTop = 0;
        }
        if (app.activeTab === 'brew' && normalizeBrewStep(app.brewStep || '') === 'timer' && typeof requestAnimationFrame === 'function') {
          requestAnimationFrame(function() {
            try { window.scrollTo(0, 0); } catch (e) {}
            const m2 = $('mount');
            if (m2) m2.scrollTop = 0;
            if (document.documentElement) document.documentElement.scrollTop = 0;
            if (document.body) document.body.scrollTop = 0;
          });
        }
      } catch (e) {}
    }
    scheduleDraft();
  } finally {
    _suppressHistoryPush = prevSuppress;
  }
}

function goBack(opts) {
  opts = opts || {};
  try {
    if (typeof BTPrecisionKeypad !== 'undefined' && BTPrecisionKeypad && typeof BTPrecisionKeypad.isOpen === 'function' && BTPrecisionKeypad.isOpen()) {
      BTPrecisionKeypad.close();
      return true;
    }
  } catch (e) {}
  if (BTSheet.isOpen()) {
    BTSheet.close();
    return true;
  }

  /* When inside Brew Steps 2..6, always walk cleanly along the 6-step Brew Trail (6->5->4->3->2->1) */
  if (app.activeTab === 'brew') {
    const curStep = normalizeBrewStep(app.brewStep || app.screen || 'beans');
    if (curStep !== 'beans') {
      const parentStep = PARENT[curStep] || 'beans';
      go(parentStep, { fromBack: true });
      return true;
    }
  }

  const cur = _captureNavSnapshot();
  while (_navHistoryStack.length > 0 && _sameNavLocation(_navHistoryStack[_navHistoryStack.length - 1], cur)) {
    _navHistoryStack.pop();
  }
  if (_navHistoryStack.length > 0) {
    const prev = _navHistoryStack.pop();
    return _restoreNavSnapshot(prev, opts);
  }

  const parentRoute = PARENT[app.screen];
  if (parentRoute) {
    go(parentRoute, { fromBack: true });
    return true;
  }
  go('bar', { fromBack: true });
  return true;
}

/* ==================== CHROME, RAIL & RIGHT STUDIO ASIDE PAINTING ==================== */
function _roastColorFor(roast) {
  const r = String(roast || '').toLowerCase();
  if (r.indexOf('ultra') >= 0 || r.indexOf('very') >= 0 || r === '1') return 'var(--roast-1)';
  if (r === 'light' || r === '2') return 'var(--roast-2)';
  if (r.indexOf('med-light') >= 0 || r.indexOf('medium-light') >= 0 || r === 'omni' || r === '3') return 'var(--roast-3)';
  if (r.indexOf('med-dark') >= 0 || r.indexOf('medium-dark') >= 0 || r === '5') return 'var(--roast-5)';
  if (r.indexOf('dark') >= 0 || r === '6') return 'var(--roast-6)';
  return 'var(--roast-4)';
}

function _humanFsmLabel(rawFsm) {
  const f = String(rawFsm || 'IDLE').toUpperCase();
  if (f === 'ARMED') return 'Ready to Pour';
  if (f === 'POURING') return 'Pouring';
  if (f === 'DRAWDOWN') return 'Draining';
  if (f === 'LOCKED_YIELD') return 'Cup Done';
  if (f === 'R2_READY') return 'Sample Ready';
  return 'Standby';
}

function _readBleSummary() {
  try {
    if (typeof window !== 'undefined' && window.BTBle && typeof window.BTBle.getState === 'function') {
      const st = window.BTBle.getState() || {};
      const slots = st.slots || {};
      const fsm = st.fsmState || (st.autoPilot && st.autoPilot.state) || 'IDLE';
      const fsmHuman = _humanFsmLabel(fsm);
      const scaleOn = !!((slots.scale && slots.scale.connected) || st.scaleConnected);
      const pressOn = !!((slots.pressure && slots.pressure.connected) || st.pressureConnected);
      const r2On = !!((slots.refractometer && slots.refractometer.connected) || st.refractometerConnected);
      const omniOn = !!((slots.omni && slots.omni.connected) || st.omniConnected);
      const machOn = !!((slots.machine && slots.machine.connected) || st.xbloomConnected || st.kettleConnected || st.machineConnected);

      const pNum = typeof st.pressureBar === 'number' && isFinite(st.pressureBar)
        ? st.pressureBar
        : (st.pressure && typeof st.pressure.bar === 'number' && isFinite(st.pressure.bar) ? st.pressure.bar : 0);

      if (scaleOn) {
        const sc = st.scale || slots.scale || st;
        const w = typeof st.weightG === 'number' && isFinite(st.weightG)
          ? st.weightG
          : (sc && typeof sc.weightG === 'number' && isFinite(sc.weightG) ? sc.weightG : 0);
        const wTxt = w.toFixed(1) + 'g';
        const fl = typeof st.flowRateGs === 'number' && isFinite(st.flowRateGs) ? st.flowRateGs : 0;
        if (pressOn && pNum > 0.1 && Math.abs(w) < 0.2 && Math.abs(fl) < 0.1) {
          const pIdleTxt = pNum.toFixed(1) + ' bar';
          return {
            active: true,
            sim: !!(st.simulatorActive || (sc && sc.simulator)),
            label: pIdleTxt,
            fsm: fsm,
            fsmHuman: fsmHuman,
            title: 'Live Scale: ' + wTxt + ' \u00B7 ' + pIdleTxt + ' (' + fsmHuman + ')'
          };
        }
        const pressSuffix = (pressOn && pNum > 0.1) ? (' \u00B7 ' + pNum.toFixed(1) + ' bar') : '';
        return {
          active: true,
          sim: !!(st.simulatorActive || (sc && sc.simulator)),
          label: wTxt,
          fsm: fsm,
          fsmHuman: fsmHuman,
          title: 'Live Scale: ' + wTxt + pressSuffix + ' (' + fsmHuman + ')'
        };
      }
      if (pressOn) {
        const pTxt = pNum.toFixed(1) + ' bar';
        return { active: true, sim: !!st.simulatorActive, label: pTxt, fsm: fsm, fsmHuman: fsmHuman, title: 'Espresso Pressure: ' + pTxt };
      }
      if (r2On) {
        const r2Lbl = st.lastTds > 0 ? ((+st.lastTds).toFixed(2) + '% TDS') : 'R2 Ready';
        return { active: true, sim: !!st.simulatorActive, label: r2Lbl, fsm: fsm, fsmHuman: fsmHuman, title: 'DiFluid R2: ' + r2Lbl };
      }
      if (omniOn) {
        const om = st.lastOmni || st.omni || null;
        const agNum = (om && om.beanAgtron > 0)
          ? om.beanAgtron
          : (om && om.groundAgtron > 0 ? om.groundAgtron : (om && om.agtron > 0 ? om.agtron : 0));
        const omLbl = agNum > 0 ? ('Ag ' + Math.round(agNum)) : 'Omni';
        return { active: true, sim: !!st.simulatorActive, label: omLbl, fsm: fsm, fsmHuman: fsmHuman, title: 'DiFluid Omni: ' + omLbl };
      }
      if (machOn) {
        const kettleF = st.kettleTempC > 0 ? Math.round(st.kettleTempC * 9 / 5 + 32) : 0;
        const mLbl = kettleF > 0 ? (kettleF + '\u00B0F') : (st.xbloomConnected ? 'xBloom' : 'Gear');
        const mTitle = st.kettleTempC > 0
          ? ('Stagg Kettle: ' + mLbl)
          : (st.xbloomConnected ? ('xBloom Studio' + (st.xbloomStage && st.xbloomStage !== 'idle' ? ' (' + st.xbloomStage + ')' : '')) : 'Smart Brewer / Kettle Connected');
        return { active: true, sim: !!st.simulatorActive, label: mLbl, fsm: fsm, fsmHuman: fsmHuman, title: mTitle };
      }
      if (st.simulatorActive) {
        const simWTxt = (typeof st.weightG === 'number' && isFinite(st.weightG)) ? (st.weightG.toFixed(1) + 'g') : 'Sim';
        return { active: true, sim: true, label: simWTxt, fsm: fsm, fsmHuman: fsmHuman, title: 'Scale Simulator: ' + simWTxt + ' (' + fsmHuman + ')' };
      }
    }
  } catch (e) {}
  return { active: false, sim: false, label: '', fsm: 'IDLE', fsmHuman: 'Standby', title: 'Bluetooth Scales, R2, Omni & Smart Gear' };
}

function _buildNavItems(isDock) {
  const effectiveActive = _MENU_SUBVIEWS.has(app.activeTab) ? 'menu' : app.activeTab;
  return TAB_ORDER.map(function(k) {
    const def = TAB_DEFS[k];
    const isCurrent = effectiveActive === k;
    return h('button', {
      type: 'button',
      class: isDock ? 'bt-dock-tab' : 'bt-rail-tab',
      'data-tab-btn': k,
      'aria-current': isCurrent ? 'page' : false,
      'aria-label': def.ariaLabel || def.title,
      onclick: function() { switchTab(k); }
    },
    BTIcons.medallion(def.icon, { size: isDock ? 20 : 22, variant: isDock ? 'dock' : 'rail' }),
    h('span', { text: isDock ? def.label : def.railLabel }));
  });
}

function _openDifficultySheet() {
  const cur = getDifficulty();
  const opts = [
    { key: 'beginner', title: 'Beginner', desc: 'Plain-English guidance, hidden advanced numbers, and gentle steps.' },
    { key: 'moderate', title: 'Moderate', desc: 'Everyday specialty controls, Filter & Water options, and Cup Size picker.' },
    { key: 'expert',   title: 'Expert',   desc: 'Full %TDS, %EY, target microns, manual overrides, and lab telemetry.' }
  ];
  const body = h('div', { class: 'bt-audio-panel' },
    opts.map(function(o) {
      return h('button', {
        type: 'button',
        class: 'bt-audio-choice',
        'aria-pressed': String(cur === o.key),
        onclick: function() {
          setDifficulty(o.key);
          BTSheet.close();
        }
      },
        h('span', { style: 'display:flex;flex-direction:column;align-items:flex-start;gap:2px' },
          h('strong', { text: o.title }),
          h('span', { style: 'font-size:12px;color:var(--ink-muted);font-weight:500', text: o.desc })
        )
      );
    })
  );
  BTSheet.open({ title: 'Difficulty Level', detent: 'half', render: function(bodyEl) { bodyEl.appendChild(body); } });
}

function _openCuppingOptionSheet() {
  const cur = getCuppingSetting();
  const opts = [
    { key: 'fast-only',        title: 'Fast only',        desc: 'Quick 5-bean star rating & taste shortcuts only on Step 5.' },
    { key: 'fast-and-cupping', title: 'Fast & Cupping',   desc: 'Includes full 1-9 CVA Hot + Cool Retaste cupping mode on Step 5.' }
  ];
  const body = h('div', { class: 'bt-audio-panel' },
    opts.map(function(o) {
      return h('button', {
        type: 'button',
        class: 'bt-audio-choice',
        'aria-pressed': String(cur === o.key),
        onclick: function() {
          setCuppingSetting(o.key);
          BTSheet.close();
        }
      },
        h('span', { style: 'display:flex;flex-direction:column;align-items:flex-start;gap:2px' },
          h('strong', { text: o.title }),
          h('span', { style: 'font-size:12px;color:var(--ink-muted);font-weight:500', text: o.desc })
        )
      );
    })
  );
  BTSheet.open({ title: 'Cupping Option', detent: 'half', render: function(bodyEl) { bodyEl.appendChild(body); } });
}

function _openMascotMotionSheet() {
  const curOn = getMascotMotion() !== 'off';
  const body = h('div', { class: 'bt-audio-panel' },
    h('button', {
      type: 'button',
      class: 'bt-audio-choice',
      'aria-pressed': String(curOn),
      onclick: function() {
        setMascotMotion('on');
        BTSheet.close();
      }
    },
      h('span', { style: 'display:flex;flex-direction:column;align-items:flex-start;gap:2px' },
        h('strong', { text: 'Active' }),
        h('span', { style: 'font-size:12px;color:var(--ink-muted);font-weight:500', text: 'Beanjamin floats, pours, and cheers gently.' })
      )
    ),
    h('button', {
      type: 'button',
      class: 'bt-audio-choice',
      'aria-pressed': String(!curOn),
      onclick: function() {
        setMascotMotion('off');
        BTSheet.close();
      }
    },
      h('span', { style: 'display:flex;flex-direction:column;align-items:flex-start;gap:2px' },
        h('strong', { text: 'Off (Pause Animations)' }),
        h('span', { style: 'font-size:12px;color:var(--ink-muted);font-weight:500', text: 'Keeps Beanjamin completely still.' })
      )
    )
  );
  BTSheet.open({ title: 'Mascot Motion', detent: 'half', render: function(bodyEl) { bodyEl.appendChild(body); } });
}

/* ==================== REUSABLE PER-SCREEN & PER-FIELD ASK BEANJAMIN HELPERS ==================== */
function _resolveCatalogScript(entry, diff) {
  if (!entry) return '';
  const d = diff || getDifficulty();
  if (d === 'expert' && entry.expertScript) return entry.expertScript;
  if (d === 'beginner' && entry.beginnerScript) return entry.beginnerScript;
  return entry.script || [entry.title, entry.say, entry.why].filter(Boolean).join('. ');
}

function openFieldHelpSheet(fieldKey, opts) {
  opts = opts || {};
  const k = String(fieldKey || 'beans').trim().toLowerCase();
  const entry = BTBeanjaminCatalog[k] || BTBeanjaminCatalog.beans;
  BTSheet.open('field-help', {
    fieldKey: k,
    title: opts.title || entry.title || 'Field Guide',
    chips: opts.chips || entry.chips || ['Unknown'],
    onPick: opts.onPick
  }, { detent: 'half' });
}

function buildFieldHelpButton(fieldKey, opts) {
  opts = opts || {};
  const k = String(fieldKey || 'beans').trim().toLowerCase();
  const entry = BTBeanjaminCatalog[k] || BTBeanjaminCatalog.beans;
  const lbl = opts.label || '';
  return h('button', {
    type: 'button',
    class: 'bt-chip bt-field-help-btn' + (opts.cls ? ' ' + opts.cls : ''),
    style: 'min-height:44px;padding:0 ' + (lbl ? '12px' : '10px') + ';display:inline-flex;align-items:center;gap:6px',
    'data-bj-field-help': k,
    'aria-label': opts.ariaLabel || ('Ask Beanjamin about ' + (entry.title || k)),
    title: opts.title || ('Ask Beanjamin: ' + (entry.title || k)),
    onclick: function(e) {
      if (e && e.stopPropagation) e.stopPropagation();
      openFieldHelpSheet(k, opts);
    }
  },
    BTIcons.el('voice-sound', { size: 19, label: '' }),
    h('span', { text: lbl || '?' })
  );
}

function buildScreenOverviewCard(screenKey, opts) {
  opts = opts || {};
  const k = String(screenKey || (app && (app.brewStep || app.activeTab)) || 'menu').trim().toLowerCase();
  const entry = BTBeanjaminCatalog[k] || BTBeanjaminCatalog.menu;
  const diff = getDifficulty();
  const summary = _resolveCatalogScript(entry, diff);
  const compact = opts.compact === true;
  const showInlineMascot = opts.inlineMascot === true;

  if (compact) {
    return h('div', {
      class: 'bt-witty-callout bt-overview-plaque' + (opts.cls ? ' ' + opts.cls : ''),
      style: 'display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap',
      'data-bj-overview': k
    },
      h('div', { style: 'display:flex;align-items:center;gap:10px;flex:1 1 200px;min-width:0' },
        showInlineMascot
          ? BTBeanjaminAnim.el(entry.pose || 'talk', { size: 44, medallion: true, label: '' })
          : BTIcons.medallion('voice-sound', { size: 20, variant: 'sm' }),
        h('div', { style: 'min-width:0;display:flex;flex-direction:column;gap:2px' },
          h('strong', { class: 'bt-overview-title', style: 'font-size:13px', text: 'Ask Beanjamin \u00B7 ' + entry.title }),
          h('span', { class: 'bt-overview-sub', style: 'font-size:12.5px;line-height:1.35', text: summary })
        )
      ),
      h('div', { style: 'display:inline-flex;gap:6px;flex-wrap:wrap;flex:none' },
        h('button', {
          type: 'button',
          class: 'bt-tactile-btn bt-tactile-btn--copper',
          style: 'min-height:44px;padding:0 12px;font-size:12.5px',
          onclick: function() { BTAudio.playExplanation(k); }
        }, BTIcons.el('volume-up', { size: 18, label: '' }), h('span', { text: 'Hear Overview' })),
        h('button', {
          type: 'button',
          class: 'bt-tactile-btn',
          style: 'min-height:44px;padding:0 12px;font-size:12.5px',
          onclick: function() { BTSheet.open('ask-beanjamin', { screenKey: k }, { detent: 'full' }); }
        }, h('span', { text: 'Ask' }))
      )
    );
  }

  return h('section', { class: 'bt-card-sculpted bt-overview-plaque' + (opts.cls ? ' ' + opts.cls : ''), 'data-bj-overview': k },
    h('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:8px' },
      h('div', { style: 'display:flex;align-items:center;gap:10px' },
        showInlineMascot
          ? BTBeanjaminAnim.el(entry.pose || 'talk', { size: 48, medallion: true, label: '' })
          : BTIcons.medallion('voice-sound', { size: 22, variant: 'sm' }),
        h('div', {},
          h('span', { class: 'bt-glow-pill bt-glow-pill--copper', text: 'Ask Beanjamin \u00B7 Overview' }),
          h('h3', { class: 'bt-overview-title', style: 'margin:4px 0 0;font-family:var(--font-display);font-size:1.05rem', text: entry.title })
        )
      ),
      h('button', {
        type: 'button',
        class: 'bt-tactile-btn bt-tactile-btn--copper',
        style: 'min-height:44px;padding:0 14px',
        onclick: function() { BTAudio.playExplanation(k); }
      }, BTIcons.el('volume-up', { size: 19, label: '' }), h('span', { text: 'Hear Overview' }))
    ),
    h('p', { class: 'bt-overview-sub', style: 'margin:0;font-size:0.9rem;line-height:1.48', text: summary })
  );
}

/* Register reusable Field Help & upgraded Ask Beanjamin drawers */
let _navBuilt = false;

function _syncProportionalScale() {
  if (typeof window === 'undefined' || typeof document === 'undefined' || !document.documentElement) return;
  const vw = window.innerWidth || 390;
  const vh = window.innerHeight || 844;
  let z = 1;
  if (vw <= 420 || (vh <= 520 && vw > vh)) {
    z = 1;
  } else if (vw > 420) {
    z = Math.max(1, Math.min(Math.min(vw / 480, vh / 660), 1.45));
  }
  document.documentElement.style.setProperty('--bt-shell-zoom', z.toFixed(3));
}

function buildStaticChrome() {
  if (_navBuilt) return;

  _syncProportionalScale();
  if (typeof window !== 'undefined' && !window._btZoomBound) {
    window._btZoomBound = true;
    window.addEventListener('resize', _syncProportionalScale, { passive: true });
  }

  /* Studio Top Bar Wiring (#studio-top-bar) */
  const counterBtn = $('top-counter-btn');
  if (counterBtn) counterBtn.onclick = function() { go('bar'); };
  const cafeJumpBtn = $('top-cafe-jump');
  if (cafeJumpBtn) cafeJumpBtn.onclick = function() { go('shop'); };
  const studioBackBtn = $('studio-back-btn');
  if (studioBackBtn) studioBackBtn.onclick = function() { goBack(); };
  const studioLampBtn = $('studio-lamp-btn');
  if (studioLampBtn) studioLampBtn.onclick = function() { toggleLamp(); };
  const studioMenuBtn = $('studio-menu-btn');
  if (studioMenuBtn) studioMenuBtn.onclick = function() { switchTab('menu'); };
  const studioMascotImg = $('studio-mascot-img');
  const studioVoiceBtn = $('studio-voice-btn');
  function _speakStudioVoice() {
    const txtEl = $('studio-voice-txt');
    const clean = txtEl ? String(txtEl.textContent || '').replace(/^["\u201C]|["\u201D]$/g, '') : '';
    const cueKey = (app && app.activeTab === 'brew') ? normalizeBrewStep(app.brewStep || 'beans') : ((app && app.activeTab) || 'menu');
    BTAudio.hearBeanjamin(clean || cueKey, { clipId: cueKey });
  }
  if (studioMascotImg) studioMascotImg.onclick = _speakStudioVoice;
  if (studioVoiceBtn) studioVoiceBtn.onclick = _speakStudioVoice;

  const lensBtns = document.querySelectorAll('[data-mlens]');
  for (let li = 0; li < lensBtns.length; li++) {
    lensBtns[li].onclick = function() {
      const m = this.getAttribute('data-mlens') || 'barista';
      BTScienceLens.setMode(m);
    };
  }

  /* Uncluttered Top Chrome: <- Back, Brand Mark + Title, Difficulty Badge, Menu */
  const topBrand = $('top-brand-btn');
  if (topBrand) {
    if (!$('top-back-btn') && topBrand.parentNode) {
      const topBackBtn = h('button', {
        type: 'button',
        id: 'top-back-btn',
        class: 'bt-top-back-btn',
        hidden: true,
        'aria-label': 'Back',
        title: 'Back',
        onclick: function() { goBack(); }
      },
        BTIcons.el('arrow-left', { size: 14 }),
        h('span', { id: 'top-back-label', text: 'Back' })
      );
      topBrand.parentNode.insertBefore(topBackBtn, topBrand);
    }
    topBrand.textContent = '';
    topBrand.append(
      h('span', { class: 'bt-top-brand-mark', html: BTBrand.logoSvg({ size: 26, optical: 'micro' }) }),
      h('span', { class: 'bt-top-brand-name', html: 'Bean<span>Telligence</span>' })
    );
    topBrand.onclick = function() { go('beans'); };
  }

  const diffBadge = $('top-diff-badge');
  if (diffBadge) {
    if (!$('top-ask-beanjamin-btn') && diffBadge.parentNode) {
      const askBtn = h('button', {
        type: 'button',
        id: 'top-ask-beanjamin-btn',
        class: 'bt-ask-bj-btn',
        'aria-label': 'Ask Beanjamin',
        title: 'Ask Beanjamin — Coffee Science & Brew Help',
        onclick: function() {
          BTSheet.open('ask-beanjamin', {}, { detent: 'full' });
        }
      },
        BTIcons.el('voice-sound', { size: 17, label: '' }),
        h('span', { class: 'bt-ask-bj-lbl', text: 'Ask Beanjamin' })
      );
      diffBadge.parentNode.insertBefore(askBtn, diffBadge);
    }
    diffBadge.onclick = function() { _openDifficultySheet(); };
  }

  /* Delegated subtle tactile UI click for chunky 3D controls */
  if (typeof document !== 'undefined' && !window._btUiClickBound) {
    window._btUiClickBound = true;
    document.addEventListener('click', function(ev) {
      try {
        const tgt = ev && ev.target && ev.target.closest ? ev.target.closest('button, .bt-chip, .bt-dock-tab, .bt-rail-tab') : null;
        if (!tgt || tgt.hasAttribute('data-audio-mode') || tgt.classList.contains('bt-audio-test-btn') || tgt.id === 'bt-timer-start-pause-btn') return;
        BTAudio.playUiClick();
      } catch (e) {}
    }, { passive: true });
  }

  /* Register reusable "field-help" drawer for M2-M5 ? / Ask Beanjamin buttons */
  if (!_sheetRegistry.has('field-help')) {
    BTSheet.register('field-help', function(bodyEl, payload) {
      payload = payload || {};
      const fk = String(payload.fieldKey || 'beans').trim().toLowerCase();
      const entry = BTBeanjaminCatalog[fk] || BTBeanjaminCatalog.beans;
      const diff = getDifficulty();
      const script = _resolveCatalogScript(entry, diff);
      const waveBars = h('span', { class: 'bt-soundwave-bars' + (BTAudio.isSpeaking() ? ' is-speaking' : ''), 'aria-hidden': 'true' },
        h('span', { class: 'bt-soundwave-bar' }),
        h('span', { class: 'bt-soundwave-bar' }),
        h('span', { class: 'bt-soundwave-bar' }),
        h('span', { class: 'bt-soundwave-bar' })
      );
      const unsubSp = BTAudio.subscribeSpeaking(function(on) {
        if (waveBars && waveBars.classList) waveBars.classList.toggle('is-speaking', !!on);
      });
      const chips = Array.isArray(payload.chips) && payload.chips.length ? payload.chips : (entry.chips || ['Unknown']);

      const box = h('div', { class: 'bt-ask-bj-sheet' },
        h('section', { class: 'bt-hero-stage bt-ask-bj-stage' },
          BTBeanjaminAnim.el(entry.pose || 'talk', { size: 68, medallion: true, label: 'Beanjamin coach' }),
          h('div', { style: 'flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:6px' },
            h('div', { style: 'display:flex;align-items:center;gap:8px;flex-wrap:wrap' },
              h('span', { class: 'bt-hero-kicker', text: entry.title || fk }),
              waveBars
            ),
            h('p', { style: 'margin:0;font-size:0.88rem;line-height:1.42;color:#FFF5E8', text: script }),
            h('div', { style: 'display:flex;gap:8px;flex-wrap:wrap' },
              h('button', {
                type: 'button',
                class: 'bt-tactile-btn bt-tactile-btn--copper',
                style: 'min-height:44px;padding:0 14px',
                onclick: function() { BTAudio.playExplanation(fk); }
              }, BTIcons.el('volume-up', { size: 19, label: '' }), h('span', { text: 'Hear Beanjamin' }))
            )
          )
        ),
        entry.look ? h('div', { class: 'bt-card-sculpted' },
          h('strong', { style: 'display:block;font-size:12.5px;color:#80320A;margin-bottom:4px', text: 'WHERE TO LOOK' }),
          h('p', { style: 'margin:0;font-size:0.88rem;color:var(--ink)', text: entry.look })
        ) : null,
        entry.say ? h('div', { class: 'bt-card-sculpted' },
          h('strong', { style: 'display:block;font-size:12.5px;color:#6E3B00;margin-bottom:4px', text: 'ROASTER PHRASES & CLUES' }),
          h('p', { style: 'margin:0;font-size:0.88rem;color:var(--ink)', text: entry.say })
        ) : null,
        entry.why ? h('div', { class: 'bt-card-sculpted' },
          h('strong', { style: 'display:block;font-size:12.5px;color:#0E4A32;margin-bottom:4px', text: 'WHY IT CHANGES THE CUP' }),
          h('p', { style: 'margin:0;font-size:0.88rem;color:var(--ink)', text: entry.why })
        ) : null,
        chips.length ? h('div', { style: 'display:flex;flex-direction:column;gap:6px' },
          h('strong', { style: 'font-size:12px;color:var(--ink-muted)', text: 'QUICK FILL / PICK' }),
          h('div', { class: 'bt-ask-bj-chips' },
            chips.map(function(chVal) {
              return h('button', {
                type: 'button',
                class: 'bt-chip',
                style: 'min-height:44px;padding:0 12px',
                text: String(chVal),
                onclick: function() {
                  if (typeof payload.onPick === 'function') {
                    payload.onPick(chVal);
                    BTSheet.close();
                  } else {
                    toast('Tip noted: ' + chVal);
                  }
                }
              });
            })
          )
        ) : null
      );
      bodyEl.appendChild(box);
      return function() { if (typeof unsubSp === 'function') unsubSp(); };
    }, { title: 'Beanjamin Field Guide', detent: 'half' });
  }

  /* Register global "Ask Beanjamin" drawer */
  if (!_sheetRegistry.has('ask-beanjamin')) {
    BTSheet.register('ask-beanjamin', function(bodyEl, payload) {
      payload = payload || {};
      const activeScreenKey = String(payload.screenKey || (app && (app.activeTab === 'brew' ? app.brewStep : app.activeTab)) || 'menu').toLowerCase();
      const screenEntry = BTBeanjaminCatalog[activeScreenKey] || BTBeanjaminCatalog.menu;
      const waveBars = h('span', { class: 'bt-soundwave-bars' + (BTAudio.isSpeaking() ? ' is-speaking' : ''), 'aria-hidden': 'true' },
        h('span', { class: 'bt-soundwave-bar' }),
        h('span', { class: 'bt-soundwave-bar' }),
        h('span', { class: 'bt-soundwave-bar' }),
        h('span', { class: 'bt-soundwave-bar' })
      );
      const answerBox = h('div', { class: 'bt-ask-bj-answer' },
        h('p', { style: 'margin:0', text: _resolveCatalogScript(screenEntry, getDifficulty()) })
      );
      const qInput = h('input', {
        type: 'search',
        class: 'bt-ask-bj-input',
        placeholder: 'Ask Beanjamin anything...',
        'aria-label': 'Ask Beanjamin a coffee question'
      });

      function submitQuestion(qText) {
        const q = String(qText == null ? qInput.value : qText).trim();
        if (!q) return;
        qInput.value = q;
        answerBox.textContent = 'Beanjamin is tasting the telemetry...';
        BTAudio.askBeanjamin(q).then(function(res) {
          answerBox.textContent = '';
          answerBox.append(
            h('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;flex-wrap:wrap' },
              h('span', { class: 'bt-glow-pill ' + (res.source === 'gemini' ? 'bt-glow-pill--jade' : 'bt-glow-pill--copper'), text: res.source === 'gemini' ? 'Gemini Live Coach' : 'Offline Science Engine' }),
              h('button', {
                type: 'button',
                class: 'bt-chip',
                style: 'min-height:36px;padding:0 10px',
                onclick: function() { BTAudio.hearBeanjamin(res.text); }
              }, BTIcons.el('volume-up', { size: 18 }), h('span', { text: 'Hear Answer' }))
            ),
            h('p', { style: 'margin:0', text: res.text })
          );
        });
      }

      const unsubSp = BTAudio.subscribeSpeaking(function(on) {
        if (waveBars && waveBars.classList) waveBars.classList.toggle('is-speaking', !!on);
      });

      const bagName = (app && app.coffee && (app.coffee.name || app.coffee.roaster)) ? (app.coffee.name || app.coffee.roaster) : 'Unknown Coffee Bag';
      const methodLabel = (app && app.brew && app.brew.method) ? String(app.brew.method).toUpperCase() : 'V60';
      const handoffPrompt = 'Specialty coffee coach help for "' + bagName + '" on ' + methodLabel + ' (' + ((app && app.brew && app.brew.dose) || 15) + 'g:' + ((app && app.brew && app.brew.water) || 250) + 'g @ ' + ((app && app.brew && app.brew.tempC) || 93) + 'C). ' + (qInput.value.trim() || 'Suggest ideal roast level, process, grind microns, and pour tips.');
      const pasteInput = h('textarea', {
        class: 'bt-input',
        rows: 2,
        placeholder: 'Paste answer or tasting notes from any external AI web chat here...',
        'aria-label': 'Paste AI Web Lookup reply'
      });

      const quickFieldKeys = ['roast', 'process', 'roast_date', 'grind', 'temp', 'ratio', 'water', 'cva'];

      const sheetWrap = h('div', { class: 'bt-ask-bj-sheet' },
        h('section', { class: 'bt-hero-stage bt-ask-bj-stage' },
          BTBeanjaminAnim.el('talk', { size: 74, medallion: true, label: 'Beanjamin talking host' }),
          h('div', { style: 'flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:8px' },
            h('div', { style: 'display:flex;align-items:center;gap:8px;flex-wrap:wrap' },
              h('span', { class: 'bt-hero-kicker', text: 'Host · ' + screenEntry.title }),
              waveBars
            ),
            h('strong', { style: 'font-family:var(--font-display);font-size:1.12rem;color:#FFF8EE', text: 'Alton Brown meets your favorite barista.' }),
            h('div', { style: 'display:flex;gap:8px;flex-wrap:wrap' },
              h('button', {
                type: 'button',
                class: 'bt-tactile-btn bt-tactile-btn--copper',
                style: 'min-height:44px;padding:0 14px',
                onclick: function() { BTAudio.playExplanation(activeScreenKey); }
              }, BTIcons.el('volume-up', { size: 19 }), h('span', { text: 'Hear Overview' })),
              h('button', {
                type: 'button',
                class: 'bt-tactile-btn',
                style: 'min-height:44px;padding:0 12px',
                text: 'Voice Settings',
                onclick: function() {
                  BTSheet.close();
                  _menuExpandedSection = 'audio';
                  switchTab('menu');
                }
              })
            )
          )
        ),
        h('div', { class: 'bt-ask-bj-chips' },
          ['Why is my cup sour?', 'How to fix bitter?', 'Bloom physics?', 'Dial in current bag'].map(function(topic) {
            return h('button', {
              type: 'button',
              class: 'bt-chip',
              style: 'min-height:44px;padding:0 12px',
              text: topic,
              onclick: function() { submitQuestion(topic); }
            });
          })
        ),
        h('form', {
          class: 'bt-ask-bj-form',
          onsubmit: function(e) { e.preventDefault(); submitQuestion(); }
        },
          qInput,
          h('button', { type: 'submit', class: 'bt-tactile-btn bt-tactile-btn--copper', style: 'min-height:48px;padding:0 16px', text: 'Ask' })
        ),
        answerBox,
        h('div', { style: 'display:flex;flex-direction:column;gap:6px' },
          h('strong', { style: 'font-size:0.86rem;color:var(--ink)', text: 'Field Quick-Jumps (Where to look & Why)' }),
          h('div', { class: 'bt-ask-bj-chips' },
            quickFieldKeys.map(function(fk) {
              const fe = BTBeanjaminCatalog[fk];
              return h('button', {
                type: 'button',
                class: 'bt-chip',
                style: 'min-height:40px;padding:0 11px;font-size:12px',
                text: (fe && fe.title) ? fe.title.split(' (')[0] : fk,
                onclick: function() {
                  BTAudio.playExplanation(fk);
                  answerBox.textContent = '';
                  answerBox.append(
                    h('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;flex-wrap:wrap' },
                      h('span', { class: 'bt-glow-pill bt-glow-pill--citrus', text: fe.title }),
                      h('button', {
                        type: 'button',
                        class: 'bt-chip',
                        style: 'min-height:36px;padding:0 10px',
                        onclick: function() { BTAudio.playExplanation(fk); }
                      }, BTIcons.el('volume-up', { size: 18 }), h('span', { text: 'Replay' }))
                    ),
                    h('p', { style: 'margin:0 0 6px;font-weight:700;color:var(--ink)', text: 'Look: ' + fe.look }),
                    h('p', { style: 'margin:0', text: _resolveCatalogScript(fe, getDifficulty()) })
                  );
                }
              });
            })
          )
        ),
        h('div', { class: 'bt-card-sculpted', style: 'display:flex;flex-direction:column;gap:8px' },
          h('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap' },
            h('strong', { style: 'font-size:0.88rem;color:var(--ink)', text: 'Copy / Paste AI Web Lookup Handoff' }),
            h('button', {
              type: 'button',
              class: 'bt-chip',
              style: 'min-height:38px;padding:0 12px',
              text: 'Copy Context Prompt',
              onclick: function() {
                try {
                  if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(handoffPrompt);
                  }
                } catch (e) {}
                toast('Copied coffee bag & brew context prompt!');
              }
            })
          ),
          pasteInput,
          h('div', { style: 'display:flex;justify-content:flex-end' },
            h('button', {
              type: 'button',
              class: 'bt-tactile-btn',
              style: 'min-height:40px;padding:0 12px;font-size:12.5px',
              text: 'Summarize Pasted Reply',
              onclick: function() {
                const rawPaste = String(pasteInput.value || '').trim();
                if (!rawPaste) { toast('Paste an AI reply first.'); return; }
                answerBox.textContent = '';
                answerBox.append(
                  h('span', { class: 'bt-glow-pill bt-glow-pill--jade', style: 'margin-bottom:6px', text: 'Imported AI Summary' }),
                  h('p', { style: 'margin:6px 0 0', text: rawPaste.slice(0, 420) })
                );
              }
            })
          )
        ),
        h('div', { style: 'display:flex;flex-direction:column;gap:8px' },
          h('strong', { style: 'font-size:0.92rem;color:var(--ink)', text: 'Coffee Science "Aha!" Cards (' + difficultyLabel() + ' Depth)' }),
          BTAudio.buildAhaCardsGrid()
        )
      );
      bodyEl.appendChild(sheetWrap);
      return function() { if (typeof unsubSp === 'function') unsubSp(); };
    }, { title: 'Ask Beanjamin', detent: 'full' });
  }

  const topMenuBtn = $('top-menu-btn');
  if (topMenuBtn) {
    topMenuBtn.textContent = '';
    topMenuBtn.appendChild(BTIcons.medallion('menu', { size: 19, variant: 'xs' }));
    topMenuBtn.onclick = function() { switchTab('menu'); };
  }

  /* Desktop Left Rail Brand (non-interactive div so #side-nav has strictly 5 nav buttons) */
  const railWm = $('rail-wordmark');
  if (railWm) {
    railWm.textContent = '';
    railWm.append(
      h('span', { class: 'bt-rail-logo-crest', html: BTBrand.logoSvg({ optical: 'standard', theme: 'dark', size: 28 }) }),
      h('div', { style: 'min-width:0' },
        h('div', { class: 'bt-rail-brand-title', html: 'Bean<span>Telligence</span>' }),
        h('div', { class: 'bt-rail-brand-sub', text: 'Roast \u00B7 Brew \u00B7 Dial In' })
      )
    );
  }

  /* Mobile Keyboard Viewport Guard — only hide dock when an actual soft keyboard shrinks visualViewport */
  if (typeof document !== 'undefined') {
    let kbBlurTimer = null;
    let kbInputFocused = false;
    function _syncKbClass() {
      if (!document.documentElement) return;
      const vv = typeof window !== 'undefined' ? window.visualViewport : null;
      const softKbOpen = !!(typeof window !== 'undefined' && window.innerWidth < 1024 && vv && (window.innerHeight - vv.height) > 120);
      if (kbInputFocused && softKbOpen) document.documentElement.classList.add('bt-kb-open');
      else document.documentElement.classList.remove('bt-kb-open');
    }
    document.addEventListener('focusin', function(e) {
      const t = e && e.target;
      if (!t || !t.tagName) return;
      const tag = t.tagName.toUpperCase();
      if (tag === 'TEXTAREA' || tag === 'SELECT' || t.isContentEditable || (tag === 'INPUT' && !/^(checkbox|radio|button|submit|range|file|color)$/i.test(t.type || 'text'))) {
        clearTimeout(kbBlurTimer);
        kbInputFocused = true;
        _syncKbClass();
      }
    });
    document.addEventListener('focusout', function() {
      clearTimeout(kbBlurTimer);
      kbBlurTimer = setTimeout(function() {
        kbInputFocused = false;
        _syncKbClass();
      }, 90);
    });
    if (typeof window !== 'undefined' && window.visualViewport && typeof window.visualViewport.addEventListener === 'function') {
      window.visualViewport.addEventListener('resize', _syncKbClass);
    }
  }

  BTSheet.bindGestures();
  _navBuilt = true;
}

function paintGearPill() {
  const pill = $('top-gear-pill');
  if (!pill) return;
  const grinderShort = _resolveActiveGrinderShort();
  const ownedN = Array.isArray(app && app.prefs && app.prefs.ownedBrewers) ? app.prefs.ownedBrewers.length : 0;
  const configured = !!(grinderShort || ownedN > 0);
  const tip = grinderShort
    ? ('My Gear & Setup · ' + grinderShort + (ownedN ? ' · ' + ownedN + ' brewers' : ''))
    : (ownedN ? ('My Gear & Setup · ' + ownedN + ' brewers') : 'My Gear and Brewers Setup');

  pill.textContent = '';
  pill.setAttribute('data-configured', configured ? 'true' : 'false');
  pill.setAttribute('aria-label', tip);
  pill.title = tip;
  _appendKids(pill, [
    BTIcons.el('grinder-burr', { size: 15 }),
    h('span', { class: 'bt-gear-label bt-gear-label-full', text: 'My Gear' }),
    h('span', { class: 'bt-gear-label bt-gear-label-short', text: 'Gear' }),
    grinderShort ? h('span', { class: 'bt-gear-dot', 'aria-hidden': 'true' }) : null,
    grinderShort ? h('span', { class: 'bt-gear-grinder-badge', text: grinderShort }) : null
  ]);
}

function paintBlePill() {
  const ble = _readBleSummary();
  const pill = $('top-ble-pill');
  if (pill) {
    pill.textContent = '';
    pill.setAttribute('data-active', (ble.active && !ble.sim) ? 'true' : 'false');
    pill.setAttribute('data-sim', ble.sim ? 'true' : 'false');
    pill.setAttribute('aria-label', ble.title);
    pill.title = ble.title;
    _appendKids(pill, [
      h('span', { class: 'bt-status-dot' + (ble.active ? (ble.sim ? ' is-sim' : ' is-live') : '') }),
      BTIcons.el('ble-wave', { size: 15 }),
      ble.label ? h('span', { class: 'mono', text: ble.label }) : null
    ]);
  }
  const railFooter = $('rail-footer');
  if (railFooter) {
    const bleRow = railFooter.querySelector('[data-rail-ble="1"]');
    if (bleRow) {
      const dot = bleRow.querySelector('.bt-status-dot');
      if (dot) dot.className = 'bt-status-dot' + (ble.active ? (ble.sim ? ' is-sim' : ' is-live') : '');
      const txt = bleRow.querySelector('.bt-rail-ble-txt');
      if (txt) txt.textContent = ble.active ? ble.title : 'Bluetooth Gear';
    }
  }
  const aside = $('studio-aside');
  if (aside) {
    const fsmEl = aside.querySelector('[data-aside-fsm="1"]');
    if (fsmEl) fsmEl.textContent = 'Smart Scale: ' + (ble.fsmHuman || _humanFsmLabel(ble.fsm));
  }
}

let _bleShellSubSource = null;
let _bleShellSubUnsub = null;
let _blePillLastPaintMs = 0;
let _blePillThrottleTimer = null;
let _blePrevConnSig = '';

function _scheduleBlePillPaint(st) {
  const now = Date.now();
  let connSig = '';
  if (st && typeof st === 'object') {
    const sl = st.slots || {};
    connSig = [
      (sl.scale && sl.scale.connected) || st.scaleConnected ? 1 : 0,
      (sl.pressure && sl.pressure.connected) || st.pressureConnected ? 1 : 0,
      (sl.refractometer && sl.refractometer.connected) || st.refractometerConnected ? 1 : 0,
      (sl.omni && sl.omni.connected) || st.omniConnected ? 1 : 0,
      (sl.machine && sl.machine.connected) || st.kettleConnected || st.xbloomConnected || st.machineConnected ? 1 : 0,
      st.simulatorActive ? 1 : 0,
      st.lastTds > 0 ? (+st.lastTds).toFixed(2) : '',
      st.lastOmni && (st.lastOmni.beanAgtron || st.lastOmni.groundAgtron || st.lastOmni.agtron) ? Math.round(st.lastOmni.beanAgtron || st.lastOmni.groundAgtron || st.lastOmni.agtron) : ''
    ].join('|');
  }
  const sigChanged = connSig !== _blePrevConnSig;
  _blePrevConnSig = connSig;

  if (sigChanged || (now - _blePillLastPaintMs >= 250)) {
    if (_blePillThrottleTimer) {
      clearTimeout(_blePillThrottleTimer);
      _blePillThrottleTimer = null;
    }
    _blePillLastPaintMs = now;
    paintBlePill();
    return;
  }
  if (!_blePillThrottleTimer) {
    const waitMs = Math.max(40, 250 - (now - _blePillLastPaintMs));
    _blePillThrottleTimer = setTimeout(function() {
      _blePillThrottleTimer = null;
      _blePillLastPaintMs = Date.now();
      paintBlePill();
    }, waitMs);
  }
}

function _bindShellBleSubscription() {
  if (typeof window === 'undefined' || !window.BTBle || typeof window.BTBle.subscribe !== 'function') return;
  if (_bleShellSubSource === window.BTBle) return;
  if (_bleShellSubUnsub) {
    try { _bleShellSubUnsub(); } catch (e) {}
    _bleShellSubUnsub = null;
  }
  _bleShellSubSource = window.BTBle;
  try {
    _bleShellSubUnsub = window.BTBle.subscribe(function(st) {
      _scheduleBlePillPaint(st);
    });
  } catch (e) {}
}
_bindShellBleSubscription();

let _popStateBound = false;
function _bindShellPopState() {
  if (_popStateBound || typeof window === 'undefined' || !window.addEventListener) return;
  _popStateBound = true;
  window.addEventListener('popstate', function(e) {
    try {
      if (typeof BTPrecisionKeypad !== 'undefined' && BTPrecisionKeypad && typeof BTPrecisionKeypad.isOpen === 'function' && BTPrecisionKeypad.isOpen()) {
        BTPrecisionKeypad.close();
        if (e && e.stopImmediatePropagation) e.stopImmediatePropagation();
        return;
      }
    } catch (err) {}
    if (BTSheet.isOpen()) {
      BTSheet.close();
      if (e && e.stopImmediatePropagation) e.stopImmediatePropagation();
      return;
    }
    const st = e && e.state;
    if (st && st.btV6) {
      if (typeof st.navIdx === 'number' && st.navIdx >= 0 && st.navIdx <= _navHistoryStack.length) {
        _navHistoryStack.length = st.navIdx;
      } else if (_navHistoryStack.length > 0 && _sameNavLocation(_navHistoryStack[_navHistoryStack.length - 1], st)) {
        _navHistoryStack.pop();
      }
      _restoreNavSnapshot(st, { fromPopState: true });
      if (e && e.stopImmediatePropagation) e.stopImmediatePropagation();
      return;
    }
    if (_navHistoryStack.length > 0) {
      goBack({ fromPopState: true });
      if (e && e.stopImmediatePropagation) e.stopImmediatePropagation();
    }
  });
}
_bindShellPopState();

function paintChrome() {
  buildStaticChrome();
  _bindShellPopState();
  _bindShellBleSubscription();
  _syncProportionalScale();

  /* 0. Universal Back Button & #studio-top-bar visibility */
  const isBarRoot = !!(app && app.activeTab === 'bar' && !BTSheet.isOpen());
  const showTopBack = !isBarRoot && canGoBack();
  const destLabel = backLabel();
  const topBackBtn = $('top-back-btn');
  if (topBackBtn) {
    topBackBtn.hidden = !showTopBack;
    const tip = 'Back to ' + destLabel;
    topBackBtn.setAttribute('aria-label', tip);
    topBackBtn.title = tip;
    if (topBackBtn.parentNode && topBackBtn.parentNode.classList) {
      topBackBtn.parentNode.classList.toggle('has-back', showTopBack);
    }
  }
  const studioBackBtn = $('studio-back-btn');
  if (studioBackBtn) {
    studioBackBtn.hidden = !showTopBack;
    studioBackBtn.title = 'Back to ' + destLabel;
  }

  const mountNode = $('mount');
  if (mountNode && mountNode.classList) {
    mountNode.classList.toggle('is-bar-active', !!(app && app.activeTab === 'bar'));
  }

  const barLampBtn = $('lamp-btn');
  if (barLampBtn) {
    const isEvBar = resolvedTheme(app && app.prefs && app.prefs.theme) === 'dark';
    barLampBtn.textContent = isEvBar ? 'Evening Lamp' : 'Sunlit Bar';
    barLampBtn.setAttribute('aria-pressed', String(isEvBar));
  }

  const studioBar = $('studio-top-bar');
  if (studioBar) {
    studioBar.hidden = !!(app && app.activeTab === 'bar');
    const isTimerView = !!(app && app.activeTab === 'brew' && normalizeBrewStep(app.brewStep || '') === 'timer') ||
      !!(app && app.timerSave && app.timerSave.running && app.activeTab === 'brew');
    const companionRow = studioBar.querySelector('.bt-studio-companion-row');
    if (companionRow) {
      companionRow.hidden = isTimerView;
      companionRow.style.display = isTimerView ? 'none' : '';
    }
    const studioMascotImg = $('studio-mascot-img');
    if (studioMascotImg) studioMascotImg.hidden = isTimerView;
    const studioVoiceBtn = $('studio-voice-btn');
    if (studioVoiceBtn) studioVoiceBtn.hidden = isTimerView;
    const cafeJump = $('top-cafe-jump');
    if (cafeJump && cafeJump.classList) {
      cafeJump.classList.toggle('is-active', !!(app && app.activeTab === 'shop'));
    }
    const lampBtn = $('studio-lamp-btn');
    if (lampBtn) {
      const isEv = resolvedTheme(app && app.prefs && app.prefs.theme) === 'dark';
      lampBtn.textContent = isEv ? 'Evening' : 'Sunlit';
      lampBtn.setAttribute('aria-pressed', String(isEv));
    }
    const metaKey = (app && app.activeTab === 'brew')
      ? normalizeBrewStep(app.brewStep || 'beans')
      : ((app && app.activeTab) || 'menu');
    const meta = _STUDIO_STATION_META[metaKey] || _STUDIO_STATION_META.menu;
    const stLbl = $('studio-station-lbl');
    const vTxt = $('studio-voice-txt');
    if (stLbl) stLbl.textContent = meta[0];
    if (vTxt) vTxt.textContent = '\u201C' + meta[1] + '\u201D';
  }

  /* 1. Compact Difficulty Badge */
  const diffBadge = $('top-diff-badge');
  if (diffBadge) {
    const dl = difficultyLabel();
    diffBadge.textContent = dl;
    diffBadge.setAttribute('aria-label', 'Difficulty Level: ' + dl + ' (tap to change)');
    diffBadge.title = 'Difficulty: ' + dl;
  }

  /* 2. 6-Station Tactile Bottom Dock (Bar, Beans, Gear, Pour, Timer, Taste) */
  const dock = $('bottom-dock');
  if (dock) {
    const existingDock = dock.querySelectorAll('button.dock-btn');
    if (existingDock.length === DOCK_STATIONS_6.length) {
      for (let i = 0; i < existingDock.length; i++) {
        const st = DOCK_STATIONS_6[i];
        const isOn = !!st.match();
        if (isOn) existingDock[i].setAttribute('aria-current', 'page');
        else existingDock[i].removeAttribute('aria-current');
      }
    } else {
      dock.textContent = '';
      DOCK_STATIONS_6.forEach(function(st) {
        const isOn = !!st.match();
        const btn = h('button', {
          type: 'button',
          class: 'dock-btn bt-dock-tab',
          style: 'min-height:48px',
          'data-dock': st.id,
          'data-tab-btn': st.id === 'bar' ? 'bar' : 'brew',
          'aria-current': isOn ? 'page' : false,
          'aria-label': st.label,
          onclick: function() { st.go(); },
          onkeydown: function(e) {
            if (e && (e.key === 'Enter' || e.keyCode === 13)) {
              e.preventDefault();
              st.go();
            }
          }
        });
        btn.innerHTML = st.svg + '<span>' + escHtml(st.label) + '</span>';
        dock.appendChild(btn);
      });
    }
  }
  const effectiveActive = _MENU_SUBVIEWS.has(app.activeTab) ? 'menu' : app.activeTab;
  const railTabs = $('rail-tabs');
  if (railTabs) {
    const existingRail = railTabs.querySelectorAll('button.bt-rail-tab');
    if (existingRail.length === TAB_ORDER.length) {
      for (let i = 0; i < existingRail.length; i++) {
        const k = existingRail[i].getAttribute('data-tab-btn');
        if (effectiveActive === k) existingRail[i].setAttribute('aria-current', 'page');
        else existingRail[i].removeAttribute('aria-current');
      }
    } else {
      railTabs.textContent = '';
      _appendKids(railTabs, _buildNavItems(false));
    }
  }
}

/* ==================== ORGANIZED MENU DIRECTORY & SMART UPDATE CHECK (F10) ==================== */
let _menuExpandedSection = '';
let _menuQuipIdx = 0;

const _MENU_QUIPS = {
  beginner: [
    'Zero coffee snobbery here. Tell me what bag you grabbed and I will handle the math.',
    'No need to memorize extraction percentages \u2014 I will keep your morning cup delicious.',
    'Tap me anytime. Unlike a barista at 7 AM, I am thrilled to explain things twice.'
  ],
  moderate: [
    'Dialing in by taste beats guessing with a spreadsheet. Usually. Mostly.',
    'Between your palate and my brew physics, stale diner coffee does not stand a chance.',
    'Good beans deserve better than eyeballing scoops. Let us make the next cup sing.'
  ],
  expert: [
    'Refractometer warmed up, microns calibrated, illusions of perfection fully intact.',
    'Yes, I brought the full %TDS, %EY, and micron readouts. Try not to over-agitate.',
    'Fine-tuning extraction to the micron \u2014 because pretty good never won a blind cupping.'
  ]
};

function _getLocalBuildId() {
  try {
    const sentinel = '__BT_BUILD_' + 'ID__';
    const stamped = '__BT_BUILD_ID__';
    if (stamped && stamped !== sentinel) return stamped;
    if (typeof window !== 'undefined' && window[sentinel]) return String(window[sentinel]);
    if (typeof document !== 'undefined') {
      const m = document.querySelector('meta[name="bt-build"]');
      if (m && m.content && m.content !== sentinel) return String(m.content);
    }
  } catch (e) {}
  return 'dev';
}

function renderMenuTab(mountEl) {
  if (!mountEl) return;
  const diffKey = getDifficulty();
  const curDiff = difficultyLabel();
  const curCup = getCuppingSetting() === 'fast-only' ? 'Fast only' : 'Fast & Cupping';
  const curAudio = BTAudio.modeLabel();
  const curMotion = getMascotMotion() === 'off' ? 'Off' : 'On';
  const curTheme = resolvedTheme(app && app.prefs && app.prefs.theme) === 'dark' ? 'dark' : 'light';
  const quipPool = _MENU_QUIPS[diffKey] || _MENU_QUIPS.moderate;
  const bjPose = diffKey === 'expert' ? 'detective' : (diffKey === 'moderate' ? 'celebrate' : 'greet');

  const updateHost = h('div', { class: 'bt-update-status', id: 'bt-menu-update-status', hidden: true });

  async function runUpdateCheck() {
    updateHost.hidden = false;
    updateHost.className = 'bt-update-status';
    updateHost.textContent = 'Checking for updates...';
    const localBuild = _getLocalBuildId();
    const isNativeApp = !!(typeof window !== 'undefined' && window.BTPlatform && typeof window.BTPlatform.isNative === 'function' && window.BTPlatform.isNative());
    const versionUrl = isNativeApp
      ? 'https://mshaffe1111.github.io/Neurobrew/version.json'
      : './version.json';
    try {
      const res = await fetch(versionUrl, { cache: 'no-store' });
      if (!res || !res.ok) throw new Error('HTTP ' + (res ? res.status : 'error'));
      const ver = await res.json();
      if (!ver || !ver.build) throw new Error('Malformed version.json');
      const remoteBuild = String(ver.build);
      const remoteVer = String(ver.version || '8.1.7');
      if (remoteBuild === localBuild || localBuild === 'dev') {
        updateHost.className = 'bt-update-status is-current';
        updateHost.textContent = 'UP TO DATE \u2022 v' + remoteVer + ' (BUILD ' + remoteBuild + ')';
        return;
      }
      if (isNativeApp) {
        const apkUrl = 'https://github.com/mshaffe1111/Neurobrew/releases/download/v' + encodeURIComponent(remoteVer) + '/BeanTelligence-v' + encodeURIComponent(remoteVer) + '.apk';
        try { if (typeof BTAudio !== 'undefined' && BTAudio.speakCue) BTAudio.speakCue('update_ready', { skipChime: true }); } catch (_) {}
        updateHost.className = 'bt-update-status is-current';
        updateHost.textContent = '';
        updateHost.append(
          h('span', { text: 'New APK Available: v' + remoteVer + ' (BUILD ' + remoteBuild + ') \u2014 Installs in-place over your existing app with all beans & brews preserved.' }),
          h('a', {
            href: apkUrl,
            target: '_blank',
            rel: 'noopener noreferrer',
            class: 'bt-primary-cta bt-hero-cta bt-tactile-btn bt-tactile-btn--copper',
            style: 'text-decoration:none;margin-top:6px'
          }, h('span', { text: 'Download & Update to v' + remoteVer }), BTIcons.el('chevron-right', { size: 16 }))
        );
        return;
      }
      /* Web PWA: flush CacheStorage & refresh SW, NEVER touch localStorage or IndexedDB */
      if (typeof caches !== 'undefined' && typeof caches.keys === 'function') {
        const keys = await caches.keys();
        for (let i = 0; i < keys.length; i++) {
          await caches.delete(keys[i]);
        }
      }
      try {
        if (typeof navigator !== 'undefined' && navigator.serviceWorker && typeof navigator.serviceWorker.getRegistrations === 'function') {
          const regs = await navigator.serviceWorker.getRegistrations();
          for (let j = 0; j < regs.length; j++) {
            await regs[j].update();
          }
        }
      } catch (swErr) {}
      updateHost.className = 'bt-update-status is-current';
      updateHost.textContent = '';
      updateHost.append(
        h('span', { text: 'Update Ready: v' + remoteVer + ' (BUILD ' + remoteBuild + ') \u2014 Caches refreshed, saves preserved.' }),
        h('button', {
          type: 'button',
          class: 'bt-primary-cta bt-hero-cta bt-tactile-btn bt-tactile-btn--copper',
          onclick: function() { if (typeof location !== 'undefined') location.reload(); }
        }, h('span', { text: 'Reload App' }), BTIcons.el('rotate-ccw', { size: 16 }))
      );
    } catch (err) {
      updateHost.className = 'bt-update-status is-error';
      updateHost.textContent = 'Unable to check for updates (offline or server error) \u2014 please retry later.';
    }
  }

  function menuRow(iconName, label, rhsText, onClick, subText) {
    return h('button', {
      type: 'button',
      class: 'bt-menu-row',
      onclick: onClick
    },
      h('span', { class: 'bt-menu-row-lhs' },
        BTIcons.medallion(iconName, { size: 22 }),
        h('span', { class: 'bt-menu-row-text' },
          h('span', { class: 'bt-menu-row-title', text: label }),
          subText ? h('span', { class: 'bt-menu-row-sub', text: subText }) : null
        )
      ),
      h('span', { class: 'bt-menu-row-rhs' },
        rhsText ? h('span', { text: rhsText }) : null,
        BTIcons.el('chevron-right', { size: 16 })
      )
    );
  }

  function expandableMenuRow(sectionKey, iconName, label, statusText, buildSubpanelFn, subText) {
    const isOpen = _menuExpandedSection === sectionKey;
    const triggerBtn = h('button', {
      type: 'button',
      class: 'bt-menu-row',
      'aria-expanded': String(isOpen),
      onclick: function() {
        _menuExpandedSection = isOpen ? '' : sectionKey;
        render();
      }
    },
      h('span', { class: 'bt-menu-row-lhs' },
        BTIcons.medallion(iconName, { size: 22 }),
        h('span', { class: 'bt-menu-row-text' },
          h('span', { class: 'bt-menu-row-title', text: label }),
          subText ? h('span', { class: 'bt-menu-row-sub', text: subText }) : null
        )
      ),
      BTIcons.el('chevron-right', { size: 16 })
    );
    return [
      h('div', { class: 'bt-menu-row-wrap' },
        triggerBtn,
        statusText ? h('span', { class: 'bt-menu-row-status', text: statusText }) : null
      ),
      isOpen ? h('div', { class: 'bt-menu-subpanel', 'data-menu-subpanel': sectionKey }, buildSubpanelFn()) : null
    ];
  }

  function buildDifficultyInlinePanel() {
    const cur = getDifficulty();
    const opts = [
      { key: 'beginner', title: 'Beginner', desc: 'Warm coaching, plain English, zero extraction math intimidation.' },
      { key: 'moderate', title: 'Moderate', desc: 'Everyday sweet spot: filter, water, cup size & playful tweaks.' },
      { key: 'expert',   title: 'Expert',   desc: 'Full %TDS, %EY, target microns, manual overrides & lab telemetry.' }
    ];
    return h('div', { class: 'bt-audio-panel' },
      opts.map(function(o) {
        return h('div', { class: 'bt-menu-choice-row' },
          h('button', {
            type: 'button',
            class: 'bt-audio-choice',
            'aria-pressed': String(cur === o.key),
            onclick: function() {
              setDifficulty(o.key);
              _menuExpandedSection = '';
              render();
            }
          }, h('strong', { text: o.title })),
          h('span', { class: 'bt-menu-choice-desc', text: o.desc })
        );
      })
    );
  }

  function buildCuppingInlinePanel() {
    const cur = getCuppingSetting();
    const opts = [
      { key: 'fast-only',        title: 'Fast only',        desc: 'Quick 5-bean star rating & instant taste shortcuts on Step 5.' },
      { key: 'fast-and-cupping', title: 'Fast & Cupping',   desc: 'Unlocks full 1-9 CVA Hot + Cool Retaste scoring on Step 5.' }
    ];
    return h('div', { class: 'bt-audio-panel' },
      opts.map(function(o) {
        return h('div', { class: 'bt-menu-choice-row' },
          h('button', {
            type: 'button',
            class: 'bt-audio-choice',
            'aria-pressed': String(cur === o.key),
            onclick: function() {
              setCuppingSetting(o.key);
              _menuExpandedSection = '';
              render();
            }
          }, h('strong', { text: o.title })),
          h('span', { class: 'bt-menu-choice-desc', text: o.desc })
        );
      })
    );
  }

  function buildMascotMotionInlinePanel() {
    const curOn = getMascotMotion() !== 'off';
    return h('div', { class: 'bt-audio-panel' },
      h('div', { class: 'bt-menu-choice-row' },
        h('button', {
          type: 'button',
          class: 'bt-audio-choice',
          'aria-pressed': String(curOn),
          onclick: function() {
            setMascotMotion('on');
            render();
          }
        }, h('strong', { text: 'Active' })),
        h('span', { class: 'bt-menu-choice-desc', text: 'Beanjamin waves, pours, sleuths & cheers with lively spring.' })
      ),
      h('div', { class: 'bt-menu-choice-row' },
        h('button', {
          type: 'button',
          class: 'bt-audio-choice',
          'aria-pressed': String(!curOn),
          onclick: function() {
            setMascotMotion('off');
            render();
          }
        }, h('strong', { text: 'Off (Paused)' })),
        h('span', { class: 'bt-menu-choice-desc', text: 'Freezes mascot motion for calm, zero-distraction reading.' })
      )
    );
  }

  function buildMyGearInlinePanel() {
    const bodyEl = h('div', { class: 'bt-my-gear-inline' });
    const reg = _sheetRegistry.get('workflow-tools');
    if (reg && typeof reg.render === 'function') {
      const api = {
        key: 'workflow-tools',
        payload: {},
        opts: {},
        close: function() { _menuExpandedSection = ''; render(); },
        setDetent: function() {},
        setTitle: function() {},
        body: bodyEl
      };
      const res = reg.render(bodyEl, {}, api);
      if (res && res.nodeType && !bodyEl.contains(res)) bodyEl.appendChild(res);
    } else {
      bodyEl.appendChild(h('p', { text: 'Brewer, Grinder & Unit Setup' }));
    }
    return bodyEl;
  }

  const quipEl = h('span', { class: 'bt-witty-callout-quip', text: '"' + quipPool[_menuQuipIdx % quipPool.length] + '"' });
  const bjNode = BTBeanjaminAnim.el(bjPose, { size: 88, label: 'Coffee bean coach greeting' });
  const bjStageBtn = h('button', {
    type: 'button',
    class: 'bt-menu-hero-stage-bj',
    'aria-label': 'Tap Beanjamin for a witty barista quip',
    onclick: function() {
      _menuQuipIdx = (_menuQuipIdx + 1) % quipPool.length;
      quipEl.textContent = '"' + quipPool[_menuQuipIdx] + '"';
      if (bjNode && bjNode.classList) {
        bjNode.classList.remove('is-tapped');
        void bjNode.offsetWidth;
        bjNode.classList.add('is-tapped');
        setTimeout(function() { if (bjNode && bjNode.classList) bjNode.classList.remove('is-tapped'); }, 560);
      }
      if (BTAudio.mode() !== 'silent') BTAudio.playCountdownPip();
    }
  },
    bjNode,
    h('span', { class: 'bt-menu-hero-bj-hint', text: 'Tap Beanjamin' })
  );

  const diffSub = diffKey === 'beginner'
    ? 'Beginner mode: warm coaching, zero jargon'
    : (diffKey === 'expert' ? 'Expert mode: full %TDS, %EY & micron telemetry' : 'Moderate mode: balanced flavor & playful controls');

  const stack = h('div', { class: 'bt-menu-stack', id: 'bt-menu-root' },
    h('section', { class: 'bt-menu-hero bt-hero-stage' },
      h('div', { class: 'bt-menu-hero-copy' },
        h('span', { class: 'bt-hero-kicker', text: 'The Roastery Desk' }),
        h('div', { class: 'bt-menu-hero-title-row' },
          h('h1', { text: 'Menu' })
        ),
        h('p', { class: 'bt-menu-hero-sub', text: 'Your beans, your gear, and zero coffee-snob gatekeeping.' }),
        h('div', { class: 'bt-witty-callout' }, quipEl),
        h('div', { class: 'bt-menu-hero-plaques' },
          h('span', { class: 'bt-espresso-plaque', text: 'Level: ' + curDiff }),
          h('span', { class: 'bt-espresso-plaque', text: 'Tasting: ' + curCup }),
          h('span', { class: 'bt-espresso-plaque', text: curAudio }),
          h('button', {
            type: 'button',
            class: 'bt-tactile-btn bt-tactile-btn--copper',
            style: 'min-height:44px;padding:0 14px;font-size:12.5px',
            onclick: function() { BTAudio.playExplanation('menu'); }
          }, BTIcons.el('volume-up', { size: 18, label: '' }), h('span', { text: 'Hear Overview' })),
          h('button', {
            type: 'button',
            class: 'bt-tactile-btn',
            style: 'min-height:44px;padding:0 14px;font-size:12.5px',
            onclick: function() { BTSheet.open('ask-beanjamin', { screenKey: 'menu' }, { detent: 'full' }); }
          }, BTIcons.el('voice-sound', { size: 18, label: '' }), h('span', { text: 'Ask Beanjamin' }))
        )
      ),
      bjStageBtn
    ),

    h('section', { class: 'bt-menu-group bt-menu-group--copper', 'aria-label': 'Start and Settings' },
      h('div', { class: 'bt-menu-group-head' }, BTIcons.medallion('brew', { size: 20, variant: 'sm' }), h('span', { text: 'Start & Settings' })),
      menuRow('fresh-start', 'Fresh Coffee', 'Step 1', function() {
        freshAll({ freshCoffeeMode: true, targetBrewStep: 'beans' });
        go('beans');
      }, 'New bag, clean slate, zero judgment'),
      expandableMenuRow('difficulty', 'difficulty', 'Difficulty Level', curDiff, buildDifficultyInlinePanel, diffSub),
      expandableMenuRow('cupping', 'cupping', 'Cupping Option', curCup, buildCuppingInlinePanel, 'Quick 5-Bean vibe check or full 1-9 pro tasting'),
      expandableMenuRow('audio', 'volume-up', 'Beanjamin Sound & Voice', curAudio, function() { return BTAudio.buildMenuSettingsPanel(); }, 'Witty coach, 6-AM concise cues, marimba chimes & local Gemini voice'),
      expandableMenuRow('motion', 'glossary-myths', 'Mascot Animations', curMotion, buildMascotMotionInlinePanel, 'Keep Beanjamin caffeinated and bouncy'),
      h('div', { class: 'bt-menu-row bt-menu-theme-row' },
        h('span', { class: 'bt-menu-row-lhs' },
          BTIcons.medallion(curTheme === 'dark' ? 'moon-dark' : 'sun-light', { size: 22 }),
          h('span', { class: 'bt-menu-row-text' },
            h('span', { class: 'bt-menu-row-title', text: 'Theme' }),
            h('span', { class: 'bt-menu-row-sub', text: 'Rich espresso studio dark or sunlit crema light' })
          )
        ),
        h('div', { style: 'display:inline-flex;gap:8px;flex-wrap:wrap', role: 'group', 'aria-label': 'Theme Selection' },
          h('button', {
            type: 'button',
            class: 'bt-chip',
            style: 'min-height:44px;padding:0 14px',
            'aria-pressed': String(curTheme === 'light'),
            text: 'Light Cream',
            onclick: function() {
              app.prefs.theme = 'light';
              applyTheme('light');
              writePrefsMirror();
              scheduleDraft();
              render();
            }
          }),
          h('button', {
            type: 'button',
            class: 'bt-chip',
            style: 'min-height:44px;padding:0 14px',
            'aria-pressed': String(curTheme === 'dark'),
            text: 'Dark Espresso',
            onclick: function() {
              app.prefs.theme = 'dark';
              applyTheme('dark');
              writePrefsMirror();
              scheduleDraft();
              render();
            }
          })
        )
      ),
      expandableMenuRow('my-gear', 'grinder-burr', 'My Gear', '', buildMyGearInlinePanel, 'Your grinders, brewers & daily drivers')
    ),

    h('section', { class: 'bt-menu-group bt-menu-group--citrus', 'aria-label': 'Coffee Science Aha Cards' },
      h('div', { class: 'bt-menu-group-head' }, BTIcons.medallion('flowchart', { size: 20, variant: 'sm' }), h('span', { text: 'Alton Brown "Aha!" Science (' + curDiff + ')' })),
      BTAudio.buildAhaCardsGrid()
    ),

    h('section', { class: 'bt-menu-group bt-menu-group--berry', 'aria-label': 'My Taste' },
      h('div', { class: 'bt-menu-group-head' }, BTIcons.medallion('palate-heart', { size: 20, variant: 'sm' }), h('span', { text: 'My Taste' })),
      menuRow('palate-heart', 'What Coffee Do I Like?', '', function() { go('palate'); }, 'Your roast, process & flavor fingerprint'),
      menuRow('buying-guide', 'Buying Guide', '', function() { go('buy'); }, 'Spot a bag you will love before spending $24'),
      menuRow('flavor-wheel', 'Flavor Wheel', '', function() { go('wheels'); }, 'Interactive tasting map, zero sommelier pretense')
    ),

    h('section', { class: 'bt-menu-group bt-menu-group--jade', 'aria-label': 'Hardware' },
      h('div', { class: 'bt-menu-group-head' }, BTIcons.medallion('hardware-ble', { size: 20, variant: 'sm' }), h('span', { text: 'Hardware' })),
      menuRow('hardware-ble', 'Hardware & Smart Gear', 'R2 \u00B7 Omni \u00B7 BLE', function() {
        go('hardware');
      }, 'Bluetooth scales, DiFluid R2, Omni & smart brewers')
    ),

    h('section', { class: 'bt-menu-group bt-menu-group--copper', 'aria-label': 'Learn and Backup' },
      h('div', { class: 'bt-menu-group-head' }, BTIcons.medallion('learn-guides', { size: 20, variant: 'sm' }), h('span', { text: 'Learn & Backup' })),
      menuRow('learn-guides', 'Learn & Glossary', '', function() { go('learn'); }, 'Coffee myths debunked & plain-English terms'),
      menuRow('backup-vault', 'Backup & Restore', '', function() { go('backup'); }, 'Export or restore every bag, brew & cafe note'),
      menuRow('buying-guide', 'Check for Updates', 'BUILD ' + _getLocalBuildId(), runUpdateCheck, 'Verify you are brewing on the freshest build'),
      updateHost
    )
  );

  mountEl.appendChild(stack);
}

function paintStudioAside() {
  /* #studio-aside removed in v8.0 clean mobile-first shell; kept as safe no-op for legacy callers */
}

if (typeof window !== 'undefined' && !window._btPrintShortcutBound) {
  window._btPrintShortcutBound = true;
  window.addEventListener('keydown', function(e) {
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && String(e.key || '').toLowerCase() === 'p') {
      e.preventDefault();
      if (typeof window.print === 'function') window.print();
    }
  });
}

/* ==================== PUBLIC BTShell OBJECT ==================== */
const BTShell = {
  h: h,
  kept: kept,
  escHtml: escHtml,
  $: $,
  today: today,
  newId: newId,
  fmt2: fmt2,
  fmtScore: fmtScore,
  qualityLabel: qualityLabel,
  DRAFT_STALE_MS: DRAFT_STALE_MS,
  PARENT: PARENT,
  get app() { return app; },
  set app(v) { app = v; },
  get state() { return state; },
  set state(v) { state = v; },
  newCoffee: newCoffee,
  syncCoffeeAliases: syncCoffeeAliases,
  newApp: newApp,
  newCup: newCup,
  TRAIL_STEPS: TRAIL_STEPS,
  VALID_BREW_STEPS: VALID_BREW_STEPS,
  normalizeBrewStep: normalizeBrewStep,
  getDifficulty: getDifficulty,
  setDifficulty: setDifficulty,
  difficultyLabel: difficultyLabel,
  getCuppingSetting: getCuppingSetting,
  setCuppingSetting: setCuppingSetting,
  getMascotMotion: getMascotMotion,
  setMascotMotion: setMascotMotion,
  buildBrewTrailBar: buildBrewTrailBar,
  buildBackPill: buildBackPill,
  canGoBack: canGoBack,
  backLabel: backLabel,
  peekBack: _peekValidHistoryEntry,
  pushNavState: pushNavState,
  recordNav: pushNavState,
  setTabSegment: setTabSegment,
  getNavHistory: function() { return _navHistoryStack.slice(); },
  clearNavHistory: function() { _navHistoryStack.length = 0; paintChrome(); },
  setPrimaryCta: setPrimaryCta,
  switchTab: switchTab,
  go: go,
  navGo: go,
  goBack: goBack,
  isBrewActive: function() {
    return !!(app && app.timerSave && app.timerSave.running) ||
      (BTSheet.isOpen() && BTSheet.currentKey() === 'live-cockpit') ||
      (app && app.activeTab === 'brew' && app.brewStep === 'timer');
  },
  render: render,
  refreshAll: refreshAll,
  changed: changed,
  scheduleDraft: scheduleDraft,
  flushDraft: flushDraft,
  loadDraft: loadDraft,
  loadShopDraft: _shellLoadShopDraft,
  saveShopDraft: saveShopDraft,
  resetShopDraft: resetShopDraft,
  resetAll: resetAll,
  freshAll: freshAll,
  toast: toast,
  applyTheme: applyTheme,
  toggleLamp: toggleLamp,
  resolvedTheme: resolvedTheme,
  renderBarTab: renderBarTab,
  syncProportionalScale: _syncProportionalScale,
  paintChrome: paintChrome,
  paintBlePill: paintBlePill,
  paintStudioAside: paintStudioAside,
  getGearThermal: getGearThermal,
  getRecipeContext: getRecipeContext,
  getCrossBagHistory: _getCrossBagHistory,
  normalizeBlendCoffee: _normalizeBlendCoffee,
  GEAR_BREWER_MATERIALS: GEAR_BREWER_MATERIALS,
  GEAR_PREHEAT_HABITS: GEAR_PREHEAT_HABITS,
  formatPalateBiasSummary: formatPalateBiasSummary,
  BTSheet: BTSheet,
  trapFocus: trapFocus,
  BTScienceLens: BTScienceLens,
  BTAudio: BTAudio,
  BTTimerAudio: BTAudio,
  BTBeanjaminVoice: BTAudio,
  BTBeanjaminCatalog: BTBeanjaminCatalog,
  buildScreenOverviewCard: buildScreenOverviewCard,
  buildFieldHelpButton: buildFieldHelpButton,
  openFieldHelpSheet: openFieldHelpSheet,
  btToolMode: btToolMode,
  btSetToolMode: btSetToolMode,
  SCREENS: SCREENS,
  ROUTE_MAP: ROUTE_MAP,
  TAB_DEFS: TAB_DEFS,

  registerTab: function(tabKey, renderFn) {
    const k = String(tabKey || '').trim().toLowerCase();
    if (k && typeof renderFn === 'function') {
      _tabRegistry.set(k, renderFn);
    }
    return BTShell;
  },

  registerSheet: function(sheetKey, renderFn, meta) {
    return BTSheet.register(sheetKey, renderFn, meta);
  },

  openSheet: function(sheetKeyOrCfg, payload, opts) {
    return BTSheet.open(sheetKeyOrCfg, payload, opts);
  },

  closeSheet: function() {
    return BTSheet.close();
  },

  registerRoute: function(routeKey, handlerFn) {
    const rawKey = String(routeKey || '').trim();
    const k = rawKey.toLowerCase();
    if (k && typeof handlerFn === 'function') {
      _routeRegistry.set(k, handlerFn);
      const screenWrapper = function(mountEl) {
        const prev = app.screen;
        app.screen = k;
        handlerFn(undefined, { route: k, tab: app.activeTab, brewStep: app.brewStep, mount: mountEl || $('mount'), shell: BTShell });
        app.screen = prev || k;
      };
      SCREENS[k] = screenWrapper;
      if (rawKey !== k) SCREENS[rawKey] = screenWrapper;
    }
    return BTShell;
  }
};

if (typeof window !== 'undefined') {
  window.BTShell = BTShell;
  window.BTSheet = BTSheet;
  window.BTScienceLens = BTScienceLens;
  window.BTAudio = BTAudio;
  window.BTTimerAudio = BTAudio;
  window.BTBeanjaminVoice = BTAudio;
  window.BTBeanjaminCatalog = BTBeanjaminCatalog;
  window.buildScreenOverviewCard = buildScreenOverviewCard;
  window.buildFieldHelpButton = buildFieldHelpButton;
  window.openFieldHelpSheet = openFieldHelpSheet;
  window.TRAIL_STEPS = TRAIL_STEPS;
  window.VALID_BREW_STEPS = VALID_BREW_STEPS;
  window.btToolMode = btToolMode;
  window.btSetToolMode = btSetToolMode;
  window.PARENT = PARENT;
  window.navGo = go;
  window.goBack = goBack;
  window.toggleLamp = toggleLamp;
  window.loadShopDraft = _shellLoadShopDraft;
  window.saveShopDraft = saveShopDraft;
  window.resetShopDraft = resetShopDraft;
}
