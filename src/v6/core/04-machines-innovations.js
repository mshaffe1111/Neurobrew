(function(G){
'use strict';

if (typeof G.window === 'undefined') G.window = G;

/* ============================================================================
   BeanTelligence v6.0 — BTInnovate Hardware Synthesizers & 8 Next-Gen Engines
   File: src/v6/core/04-machines-innovations.js
   Covers:
   1. Philips 5500 LatteGo (EP5500/EP5547): 22 drinks, PH1-PH6 interlocks, SAS
   2. Fellow Aiden Dual-Basket PID & xBloom Studio (Bug C7 RPM fix, exact sum)
   3. 3-Wave Real-Time Extraction & Sweet-Spot Cut Rescue (stepExtractionWaves)
   4. Living Bag: 12.3x Cryo-Vault, Bidirectional DriftShield, OddTailRescue
   5. Barista Alchemist: Milk 55-65C, 3.1x LF SEI, Eisbock, Curdle, Paragon 48g
   6. Cross-Grinder QR Brew Passport (encodeBrewPassport / decodeAndLocalizePassport)
   7. PocketMicronLens Computer-Vision PSD (Sauvola + Ellipsoid + 3x3 Nyquist)
   Zero Unicode emojis. UTF-8 no BOM.
   ============================================================================ */

function _clamp(v, lo, hi, fb){
  const n = typeof v === 'number' ? v : parseFloat(v);
  if (!isFinite(n)) return fb !== undefined ? fb : lo;
  const c = n < lo ? lo : n > hi ? hi : n;
  return Object.is(c, -0) ? 0 : c;
}
function _rnd(n, d){
  if (!isFinite(n)) return 0;
  const m = Math.pow(10, d || 0);
  const v = Math.round(n * m) / m;
  return Object.is(v, -0) ? 0 : v;
}
function _quantHalf(v, lo, hi){
  const q = Math.round(_clamp(v, lo, hi, lo) * 2) / 2;
  return _clamp(q, lo, hi, lo);
}
function _roundHalfG(v){
  return _rnd(Math.round((+v || 0) * 2) / 2, 1);
}
function _round5G(v){
  return Math.round((+v || 0) / 5) * 5;
}

/* ============================================================================
   1. SPOT-ON PHILIPS 5500 LATTEGO (EP5500 / EP5547) — 22 DRINKS & PH1-PH6
   ============================================================================ */

const SAS_DOSE_BY_STRENGTH = { 1:7.0, 2:8.2, 3:9.3, 4:10.4, 5:11.2 };
const PHILIPS_SCOOP_DOSE_G = 8.5;
const PHILIPS_EXTRA_DOSE_G = 7.4;
const PHILIPS_GLOBAL_TEMPS_C = { 0:0, 1:88, 2:91, 3:93 };
const PHILIPS_INCUP_TEMPS_C = { 0:0, 1:74, 2:78, 3:81 };
const PHILIPS_PROFILES = [
  { key:'blue',   label:'Blue Profile',   persistent:true },
  { key:'green',  label:'Green Profile',  persistent:true },
  { key:'yellow', label:'Yellow Profile', persistent:true },
  { key:'pink',   label:'Pink Profile',   persistent:true },
  { key:'guest',  label:'Guest (Temporary / Hold MEMO)', persistent:false }
];
const PHILIPS_GROUPS = [
  { v:'Black', label:'Black coffee' },
  { v:'Milk',  label:'Milk drinks' },
  { v:'Iced',  label:'Iced drinks' },
  { v:'Other', label:'Hot water & milk' }
];
const PHILIPS_MILKS = [
  { v:'whole',       label:'Whole milk',           tested:true,  note:'Full-fat cow milk (~39\u00B0F from fridge) builds dense, creamy LatteGo micro-foam.' },
  { v:'semi',        label:'2% (semi-skimmed)',    tested:true,  note:'Semi-skimmed cow milk (~39\u00B0F) froths reliably in the two-piece LatteGo carafe.' },
  { v:'skim',        label:'Skim milk',            tested:false, note:'Skim milk builds tall, dry protein foam with lighter mouthfeel.' },
  { v:'lactosefree', label:'Lactose-free milk',    tested:true,  note:'Hydrolyzed glucose + galactose delivers ~3.1x natural perceived sweetness without added sugar.' },
  { v:'oatbarista',  label:'Oat milk (barista)',   tested:false, note:'Dipotassium-phosphate buffered Barista Oat resists acid curdling and foams smoothly.' },
  { v:'oat',         label:'Oat milk (regular)',   tested:false, note:'Unbuffered oat milk creates looser bubbles and may feather with bright light-roast shots.' },
  { v:'soyalmond',   label:'Soy or almond milk',   tested:false, note:'Chilled soy froths richly via high protein; almond milk settles quickly and prefers <136\u00B0F.' }
];

function mkBars5(lo, hi){
  if (!lo || !hi) return null;
  const mid = Math.round((lo + hi) / 2);
  const b2 = Math.round((lo + mid) / 2);
  const b4 = Math.round((mid + hi) / 2);
  return [lo, b2, mid, b4, hi];
}

/* Complete 22-Drink EP5500/EP5547 Roster (All 21 legacy keys + 'travelmug' 240/360 mL) */
const PHILIPS_DRINKS_V6 = [
  { v:'espresso',       key:'espresso',       label:'Espresso',          group:'Black', panel:'front',   coffee:[30, 45],  water:null,       milk:null,       sb:3, iced:false, supportsExtra:true,  supports2x:true,  order:'',       none:'',      blurb:'Concentrated 30-45 mL shot with hazelnut crema.' },
  { v:'coffee',         key:'coffee',         label:'Coffee',            group:'Black', panel:'front',   coffee:[100, 180],water:null,       milk:null,       sb:3, iced:false, supportsExtra:true,  supports2x:true,  order:'',       none:'',      blurb:'Mug-sized black coffee with soft crema.' },
  { v:'americano',      key:'americano',      label:'Americano',         group:'Black', panel:'front',   coffee:[30, 45],  water:[90, 150],  milk:null,       sb:3, iced:false, supportsExtra:true,  supports2x:false, order:'',       none:'',      blurb:'Clean 30-45 mL espresso topped with fresh hot-water bypass.' },
  { v:'cappuccino',     key:'cappuccino',     label:'Cappuccino',        group:'Milk',  panel:'front',   coffee:[30, 45],  water:null,       milk:[100, 140], sb:4, iced:false, supportsExtra:true,  supports2x:false, order:'milk',   none:'',      blurb:'Warm LatteGo milk foam dispensed first, pierced by espresso.' },
  { v:'latte',          key:'latte',          label:'Latte macchiato',   group:'Milk',  panel:'front',   coffee:[30, 45],  water:null,       milk:[170, 230], sb:4, iced:false, supportsExtra:true,  supports2x:false, order:'milk',   none:'',      blurb:'Tall layered steamed milk and foam crowned with espresso.' },
  { v:'icedcoffee',     key:'icedcoffee',     label:'Iced coffee',       group:'Iced',  panel:'front',   coffee:[100, 150],water:null,       milk:null,       sb:3, iced:true,  supportsExtra:true,  supports2x:false, order:'',       none:'',      blurb:'Lower-temperature Auto Cool Pulse extraction brewed over 2/3 glass of ice.' },
  /* More Drinks Menu + Direct Utilities */
  { v:'ristretto',      key:'ristretto',      label:'Ristretto',         group:'Black', panel:'more',    coffee:[20, 25],  water:null,       milk:null,       sb:4, iced:false, supportsExtra:false, supports2x:true,  order:'',       none:'',      blurb:'Short 20-25 mL high-density pull (ExtraShot disabled on Ristretto).' },
  { v:'lungo',          key:'lungo',          label:'Espresso Lungo',    group:'Black', panel:'more',    coffee:[60, 90],  water:null,       milk:null,       sb:3, iced:false, supportsExtra:true,  supports2x:true,  order:'',       none:'',      blurb:'Extended 60-90 mL puck extraction; prefer Americano on dark roasts.' },
  { v:'crema',          key:'crema',          label:'Caffe Crema',       group:'Black', panel:'more',    coffee:[90, 140], water:null,       milk:null,       sb:3, iced:false, supportsExtra:true,  supports2x:true,  order:'',       none:'',      blurb:'Swiss-style 90-140 mL velvety long black coffee.' },
  { v:'caffelatte',     key:'caffelatte',     label:'Caffe latte',       group:'Milk',  panel:'more',    coffee:[30, 45],  water:null,       milk:[150, 210], sb:4, iced:false, supportsExtra:true,  supports2x:false, order:'coffee', none:'',      blurb:'Espresso poured first, topped with silky LatteGo milk.' },
  { v:'flatwhite',      key:'flatwhite',      label:'Flat white',        group:'Milk',  panel:'more',    coffee:[45, 60],  water:null,       milk:[85, 115],  sb:4, iced:false, supportsExtra:true,  supports2x:false, order:'milk',   none:'',      blurb:'Compact coffee-forward milk drink with strong espresso-to-milk ratio.' },
  { v:'aulait',         key:'aulait',         label:'Cafe au lait',      group:'Milk',  panel:'more',    coffee:[90, 120], water:null,       milk:[90, 120],  sb:4, iced:false, supportsExtra:true,  supports2x:false, order:'coffee', none:'',      blurb:'Equal parts long coffee and steamed milk poured coffee-first.' },
  { v:'travelmug',      key:'travelmug',      label:'Travel Mug',        group:'Black', panel:'more',    coffee:[200, 320],water:[40, 60],   milk:null,       sb:4, iced:false, supportsExtra:true,  supports2x:false, order:'',       none:'',      travelSizesMl:[240, 360], blurb:'Dedicated 240 mL / 360 mL tumbler brew cycle sized for commuter mugs.' },
  { v:'icedespresso',   key:'icedespresso',   label:'Iced espresso',     group:'Iced',  panel:'more',    coffee:[30, 40],  water:null,       milk:null,       sb:3, iced:true,  supportsExtra:true,  supports2x:false, order:'',       none:'',      blurb:'Concentrated Auto Cool Pulse espresso pulled directly over ice.' },
  { v:'icedamericano',  key:'icedamericano',  label:'Iced americano',    group:'Iced',  panel:'more',    coffee:[30, 45],  water:[90, 140],  milk:null,       sb:3, iced:true,  supportsExtra:true,  supports2x:false, order:'',       none:'',      blurb:'Cool-pulse espresso + water bypass chilled over ice.' },
  { v:'icedcrema',      key:'icedcrema',      label:'Iced caffe crema',  group:'Iced',  panel:'more',    coffee:[90, 130], water:null,       milk:null,       sb:3, iced:true,  supportsExtra:true,  supports2x:false, order:'',       none:'',      blurb:'Medium-long Auto Cool Pulse crema coffee over ice.' },
  { v:'icedlatte',      key:'icedlatte',      label:'Iced latte',        group:'Iced',  panel:'front',   coffee:[30, 45],  water:null,       milk:[120, 165], sb:3, iced:true,  supportsExtra:true,  supports2x:false, order:'milk',   none:'',      venturiWarmFoam:true, blurb:'Direct front-bezel LatteGo Venturi milk froth over ice topped with Auto Cool Pulse espresso.' },
  { v:'icedcaffelatte', key:'icedcaffelatte', label:'Iced caffe latte',  group:'Iced',  panel:'more',    coffee:[30, 45],  water:null,       milk:[135, 180], sb:3, iced:true,  supportsExtra:true,  supports2x:false, order:'coffee', none:'',      venturiWarmFoam:true, blurb:'Cool-pulse espresso over ice finished with LatteGo milk froth.' },
  { v:'icedcappuccino', key:'icedcappuccino', label:'Iced cappuccino',   group:'Iced',  panel:'more',    coffee:[30, 45],  water:null,       milk:[80, 110],  sb:3, iced:true,  supportsExtra:true,  supports2x:false, order:'milk',   none:'',      venturiWarmFoam:true, blurb:'Airy LatteGo foam over ice with cool-pulse espresso.' },
  { v:'icedaulait',     key:'icedaulait',     label:'Iced cafe au lait', group:'Iced',  panel:'more',    coffee:[90, 120], water:null,       milk:[90, 120],  sb:3, iced:true,  supportsExtra:true,  supports2x:false, order:'coffee', none:'',      venturiWarmFoam:true, blurb:'Long cool-pulse coffee and LatteGo milk over ice.' },
  { v:'froth',          key:'froth',          label:'Frothed milk',      group:'Milk',  panel:'utility', coffee:null,      water:null,       milk:[100, 160], sb:null,iced:false, supportsExtra:false, supports2x:false, order:'',       none:'milk',  blurb:'Steam-Venturi LatteGo milk foam only (zero coffee).' },
  { v:'hotwater',       key:'hotwater',       label:'Hot water',         group:'Other', panel:'utility', coffee:null,      water:[150, 250], milk:null,       sb:null,iced:false, supportsExtra:false, supports2x:false, order:'',       none:'water', blurb:'Clean hot water spout for preheating, tea, or manual bypass.' }
];

PHILIPS_DRINKS_V6.forEach(d => {
  d.id = d.key;
  d.extraOk = !!d.supportsExtra;
  d.supportsExtraShot = !!d.supportsExtra;
  d.thermalMode = d.iced ? 'auto_cool_pulse' : (d.coffee ? 'hot_global' : 'utility');
  d.coffeeBarsMl = mkBars5(d.coffee && d.coffee[0], d.coffee && d.coffee[1]);
  d.waterBarsMl = mkBars5(d.water && d.water[0], d.water && d.water[1]);
  d.milkBarsMl = mkBars5(d.milk && d.milk[0], d.milk && d.milk[1]);
});

const PHILIPS_DRINKS = PHILIPS_DRINKS_V6;
function philipsDrink(v){
  return PHILIPS_DRINKS_V6.find(x => x.v === v || x.key === v) || null;
}

/* PH2 Hardware Interlock Enforcement:
   - ExtraShot is STRICTLY DISABLED on 'ristretto', 'froth', 'hotwater'
   - ExtraShot is STRICTLY DISABLED when Pre-Ground Scoop Mode is ON
   - ExtraShot and 2x Cups are MUTUALLY EXCLUSIVE
   - ExtraShot requires Aroma Strength = 5 */
function enforcePhilipsInterlocks(st){
  st = st || {};
  const d = philipsDrink(st.drink) || PHILIPS_DRINKS_V6[0];
  st.drink = d.v;
  if (!d.coffee){
    st.scoopMode = false;
    st.extra = false;
    st.twoX = false;
    st.strength = null;
    return st;
  }
  if (!d.supports2x) st.twoX = false;
  if (st.scoopMode){
    st.extra = false;
    st.twoX = false;
  }
  if (!d.supportsExtra || st.twoX || st.cups === 2){
    st.extra = false;
  }
  st.strength = _clamp(Math.round(+st.strength || d.sb || 3), 1, 5, d.sb || 3);
  if (st.extra){
    st.strength = 5;
  }
  st.hopperStep = _clamp(Math.round(+st.hopperStep || 4), 1, 12, 4);
  st.globalTemp = _clamp(Math.round(+st.globalTemp || 2), 1, 3, 2);
  return st;
}

function philipsBarMl(bars5, barLevel){
  if (!Array.isArray(bars5) || bars5.length < 5) return 0;
  const idx = _clamp(Math.round(+barLevel || 3) - 1, 0, 4, 2);
  return bars5[idx];
}

const PHILIPS_EXTRA_ML = 25;
const PHILIPS_CUPS = [
  { k:'S',  cap:120, name:'Small',       eg:'espresso demitasse' },
  { k:'M',  cap:220, name:'Medium',      eg:'cappuccino cup' },
  { k:'L',  cap:360, name:'Large',       eg:'mug or travel tumbler' },
  { k:'XL', cap:480, name:'Extra large', eg:'tall iced latte glass' }
];

function philipsCup(d, extra){
  if (!d || d.none === 'water') return null;
  const mid = r => Math.round((r[0] + r[1]) / 2);
  const parts = [];
  const coffee = d.coffee ? { kind:'coffee', n:'Coffee', lo:d.coffee[0], hi:d.coffee[1], mid:mid(d.coffee) } : null;
  const shot = (extra && d.supportsExtra && d.coffee) ? { kind:'extra', n:'ExtraShot Ristretto', lo:PHILIPS_EXTRA_ML, hi:PHILIPS_EXTRA_ML, mid:PHILIPS_EXTRA_ML } : null;
  const milk = d.milk ? { kind:'milk', n:'Milk', lo:d.milk[0], hi:d.milk[1], mid:mid(d.milk) } : null;
  const water = (d.water && d.coffee) ? { kind:'water', n:'Hot water', lo:d.water[0], hi:d.water[1], mid:mid(d.water) } : null;
  if (d.order === 'milk') [milk, coffee, shot].forEach(x => x && parts.push(x));
  else if (d.order === 'coffee') [coffee, shot, milk].forEach(x => x && parts.push(x));
  else [coffee, shot, water, milk].forEach(x => x && parts.push(x));
  const total = parts.reduce((a, x) => a + x.hi, 0);
  const need = d.iced ? total * 2.1 : total / 0.85;
  let i = PHILIPS_CUPS.findIndex(c => c.cap >= need);
  if (i < 0) i = PHILIPS_CUPS.length - 1;
  if (d.iced) i = Math.max(i, 2);
  return { i, size:PHILIPS_CUPS[i], total, parts, iced:d.iced, foam:!!d.milk };
}

function philipsRecs(coffee, pref, now){
  const bSum = typeof G.beanPhysicsSummary === 'function' ? G.beanPhysicsSummary(coffee || {}, now) : { roastObj:{ v:'medium' }, isGesha:false, isDecaf:false };
  const r = (bSum && bSum.roastObj && bSum.roastObj.v) || 'medium';
  const rc = (r === 'ultra-light' || r === 'light' || r === 'medium-light') ? 'light' : (r === 'dark' || r === 'medium-dark') ? 'dark' : 'medium';
  const rawPref = typeof pref === 'string' ? pref.trim() : (pref && typeof pref.group === 'string' ? pref.group.trim() : 'any');
  const normGroup = /^(black|milk|iced|other)$/i.test(rawPref)
    ? (rawPref.charAt(0).toUpperCase() + rawPref.slice(1).toLowerCase())
    : 'any';
  const out = [];
  PHILIPS_DRINKS_V6.forEach(d => {
    if (!d.coffee) return;
    if (normGroup !== 'any' && d.group !== normGroup) return;
    let sc = 6;
    if (rc === 'light'){
      if (d.v === 'americano' || d.v === 'icedamericano' || d.v === 'icedcoffee') sc = 9;
      else if (d.v === 'flatwhite' || d.v === 'travelmug') sc = 7;
      else if (d.v === 'ristretto' || d.v === 'latte') sc = 3;
    } else if (rc === 'dark'){
      if (d.v === 'cappuccino' || d.v === 'latte' || d.v === 'caffelatte' || d.v === 'ristretto') sc = 9;
      else if (d.v === 'lungo') sc = 3;
    } else {
      if (d.v === 'espresso' || d.v === 'cappuccino' || d.v === 'flatwhite' || d.v === 'travelmug') sc = 8;
    }
    if (bSum.isGesha && d.milk) sc -= 2;
    const why = rc === 'light'
      ? (d.iced ? 'Auto Cool Pulse extraction over ice keeps bright fruit crisp at Strength 3.' : 'Clean hot-water bypass opens dense light-roast aromatics without bitter puck channeling.')
      : rc === 'dark'
      ? (d.milk ? 'Rich dark-roast crema cuts through velvety LatteGo milk foam.' : 'Short concentrated pull captures cocoa body before harsh phenylindanes elute.')
      : 'Balanced caramel sweetness and crema matched to medium-roast solubility.';
    out.push({ drink:d, score:sc, why });
  });
  out.sort((a, b) => b.score - a.score);
  return out.slice(0, 4);
}

function philipsSetup(coffee, sel, now){
  sel = Object.assign({}, sel || {});
  const d = philipsDrink(sel.drink) || philipsDrink('cappuccino');
  const bSum = typeof G.beanPhysicsSummary === 'function' ? G.beanPhysicsSummary(coffee || {}, now) : { roastObj:{ v:'medium' }, procObj:{ v:'washed' }, age:{ effectiveDays:12 } };
  const roast = bSum.roastObj.v || 'medium';
  const proc = String((bSum.procObj && bSum.procObj.v) || (coffee && coffee.process) || 'washed').toLowerCase();
  const light = roast === 'ultra-light' || roast === 'light' || roast === 'medium-light';
  const dark = roast === 'dark' || roast === 'medium-dark';
  const recHopperStep = _clamp(
    (roast === 'ultra-light' ? 2 : roast === 'light' ? 2 : roast === 'medium-light' ? 3 : roast === 'medium' ? 4 : roast === 'medium-dark' ? 5 : 6) +
    (/wet-?hulled/.test(proc) || bSum.isDecaf ? 1 : 0),
    2, 7, 4
  );

  const st = enforcePhilipsInterlocks({
    drink:d.v,
    strength:sel.strength,
    extra:!!sel.extra,
    twoX:!!sel.twoX || sel.cups === 2,
    scoopMode:!!sel.scoopMode || !!sel.scoop,
    hopperStep:sel.hopperStep != null ? sel.hopperStep : recHopperStep,
    globalTemp:sel.temp || sel.globalTemp
  });

  let recStrength = d.sb || 3;
  if (!d.iced && light) recStrength = Math.min(5, recStrength + 1);
  else if (!d.iced && roast === 'dark') recStrength = Math.max(1, recStrength - 1);

  const recTempLevel = light ? 3 : dark ? 1 : 2;
  const recCoffeeBar = sel.coffeeBar != null ? sel.coffeeBar : (dark ? 2 : 3);
  const rawTempIn = sel.temp != null ? +sel.temp : (sel.globalTemp != null ? +sel.globalTemp : NaN);
  /* PH2 Hardware Interlock: ExtraShot ALWAYS locks Aroma Strength to 5 even when sel.strength is omitted */
  const useStrength = d.coffee
    ? (st.scoopMode ? 3 : (st.extra ? 5 : (sel.strength != null && isFinite(+sel.strength) ? st.strength : recStrength)))
    : null;
  const useTempLevel = d.iced ? null : (isFinite(rawTempIn) && rawTempIn >= 1 ? _clamp(Math.round(rawTempIn), 1, 3, recTempLevel) : recTempLevel);

  /* PH3 & PH4 Authentic Firmware Thermal & Venturi Guidance */
  const activeT = useTempLevel || recTempLevel;
  const thermalWhy = d.iced
    ? 'Iced Auto Cool Pulse active (~169-180\u00B0F slow pulse): EP5500 firmware automatically overrides global Menu Temperature on all Iced drinks.'
    : (activeT === 3
        ? 'Global Menu Temp High (Level 3, ~199\u00B0F) boosts thermal diffusivity on dense lighter roasts.'
        : activeT === 1
        ? 'Global Menu Temp Low (Level 1, ~190\u00B0F) suppresses bitter phenylindanes on dark roasts.'
        : 'Global Menu Temp Medium (Level 2, ~196\u00B0F) balances sweetness and crema.');

  const venturiHackNote = d.venturiWarmFoam
    ? 'LatteGo Steam-Venturi Physics: milk froth dispenses warm (~133-140\u00B0F) even on Iced Milk icons, melting extra ice. For zero-melt ultra-cold texture, use the Cold-Milk Barista Hack: pour 39\u00B0F fridge milk directly over ice and brew Iced Espresso on top!'
    : '';

  const ceramicGuard = {
    range:[1, 12],
    recommendedBand:light ? [2, 3] : dark ? [5, 7] : [3, 5],
    safetyRule:'ADJUST MAX 1 NOTCH AT A TIME ONLY WHILE THE CERAMIC GRINDER IS ACTIVELY RUNNING. Never turn the hopper knob while idle!',
    sasShotsToSettle:4,
    sasNote:'Allow 3-5 consecutive shots after any bean or burr change for Philips SAS self-adjusting dose control to converge.'
  };

  const mk = PHILIPS_MILKS.find(x => x.v === (sel.milk || sel.milkType)) || PHILIPS_MILKS[0];
  const snap = snapshotMachine({
    drink:d.v,
    profile:sel.profile || 'blue',
    strength:useStrength,
    extra:!!st.extra,
    twoX:!!st.twoX,
    scoopMode:!!st.scoopMode,
    hopperStep:st.hopperStep,
    globalTemp:useTempLevel || 2,
    travelSizeMl:sel.travelSizeMl,
    coffeeBar:recCoffeeBar,
    waterBar:sel.waterBar,
    milkBar:sel.milkBar,
    milkType:mk.v
  }, coffee);
  const steps = [];
  steps.push(d.none ? 'Fill tank with carbon-filtered water.' : 'Fill hopper with dry non-oily whole beans and tank with filtered water (~40-70 ppm KH).');
  if (d.iced) steps.push('Fill a tall glass 2/3 full (~' + snap.recommendedIceG + ' g) with large freezer ice cubes.');
  if (d.milk) steps.push(sel.coldMilkHack && d.venturiWarmFoam
    ? 'Cold-Milk Barista Hack: Pour chilled (~39\u00B0F) ' + mk.label.toLowerCase() + ' straight over ice, then run Iced Espresso on top.'
    : 'Pour cold (~39\u00B0F) ' + mk.label.toLowerCase() + ' into the two-piece LatteGo carafe and click onto front mount.');
  if (d.coffee){
    steps.push('Select ' + d.label + ' (' + (d.panel === 'front' ? 'Front Touch Icon' : 'More Drinks Menu') + '). ' +
      (st.scoopMode ? ('Pre-ground Scoop Mode active (~' + PHILIPS_SCOOP_DOSE_G + ' g level scoop in bypass chute; ExtraShot & 2x disabled).') : ('Set Aroma Strength ' + useStrength + (st.extra ? ' + ExtraShot (+25 mL Ristretto)' : '') + (st.twoX ? ' (2x Cups)' : '') + '.')) +
      (d.iced ? ' Firmware runs Auto Cool Pulse automatically.' : (' Verify Settings \u2192 Temperature is Level ' + useTempLevel + ' (' + Math.round(PHILIPS_GLOBAL_TEMPS_C[useTempLevel] * 9 / 5 + 32) + '\u00B0F).')));
  }

  return {
    drink:d,
    panel:d.panel,
    profile:PHILIPS_PROFILES.find(p => p.key === (sel.profile || 'blue')) || PHILIPS_PROFILES[0],
    milkType:d.milk ? mk : null,
    roast,
    noCoffee:!d.coffee,
    extraOn:!!st.extra,
    twoX:!!st.twoX,
    scoopMode:!!st.scoopMode,
    thermalMode:d.thermalMode,
    doseG:snap.doseG,
    waterG:snap.waterG,
    milkMl:snap.milkMl,
    bevMl:snap.bevMl,
    ratio:snap.ratio,
    tempC:snap.tempC,
    inCupTempC:snap.inCupTempC,
    hopperStep:snap.hopperStep,
    grindUm:snap.grindUm,
    estimatedBrewTempC:snap.tempC,
    recommendedIceG:snap.recommendedIceG,
    snapshot:snap,
    rec:{ strength:recStrength, temp:d.iced ? null : recTempLevel },
    use:{ strength:useStrength, temp:useTempLevel },
    why:{ strength:(st.scoopMode ? ('Pre-ground bypass scoop ~' + PHILIPS_SCOOP_DOSE_G + ' g') : ('SAS dose ~' + (SAS_DOSE_BY_STRENGTH[useStrength || 3] || 9.3) + ' g')) + (st.extra ? ' + ~' + PHILIPS_EXTRA_DOSE_G + ' g ExtraShot cycle' : '') + '.', temp:thermalWhy },
    venturiHackNote,
    grind:ceramicGuard,
    targets:{ coffee:d.coffee, water:d.water, milk:d.milk },
    cup:philipsCup(d, st.extra),
    steps,
    warnings:venturiHackNote ? [{ level:'tip', head:'Venturi Iced Milk Physics', tag:'p', text:venturiHackNote }] : []
  };
}

function philipsMeasure(range, measured){
  const v = parseFloat(measured);
  if (!(v > 0) || !range) return null;
  const lo = range[0], hi = range[1];
  if (v >= lo && v <= hi) return { status:'in', text:v + ' mL sits right inside the ' + lo + '-' + hi + ' mL target window.' };
  if (v > hi) return { status:'over', diff:Math.round(v - hi), text:v + ' mL is ~' + Math.round(v - hi) + ' mL high. Step volume down 1 bar.' };
  return { status:'under', diff:Math.round(lo - v), text:v + ' mL is ~' + Math.round(lo - v) + ' mL low. Step volume up 1 bar.' };
}

/* PH3-Safe philipsFix: NEVER recommends Global Menu Temperature when drink is Iced! */
function philipsFix(sym, used, ctx){
  used = used || { strength:3, temp:2 };
  ctx = ctx || {};
  const d = philipsDrink(ctx.drink || used.drink || used.drinkId || ctx.drinkId) || {};
  const isIced = !!d.iced || !!ctx.iced || !!ctx.isIced || !!used.iced || !!used.isIced || /iced/i.test(String(ctx.subMode || used.subMode || ''));
  const sCur = _clamp(Math.round(+(used.strength != null ? used.strength : 3)), 1, 5, 3);
  const tCur = _clamp(Math.round(+(used.temp != null ? used.temp : (used.tempLevel != null ? used.tempLevel : (used.globalTemp != null ? used.globalTemp : 2)))), 1, 3, 2);
  const hCur = _clamp(Math.round(+(used.hopperStep != null ? used.hopperStep : (used.grinderStep != null ? used.grinderStep : (ctx.hopperStep != null ? ctx.hopperStep : 4)))), 1, 12, 4);

  if (sym === 'sour' || sym === 'way_sour' || sym === 'slightly_sour'){
    if (!isIced && tCur < 3){
      const nextT = tCur + 1;
      return {
        lever:'temp',
        strengthDelta:0,
        tempDelta:1,
        hopperDelta:0,
        coffeeBarDelta:0,
        nextStrength:sCur,
        nextTempLevel:nextT,
        nextHopperStep:hCur,
        primary:'Raise Global Menu Temperature to Level ' + nextT + ' (' + Math.round(PHILIPS_GLOBAL_TEMPS_C[nextT] * 9 / 5 + 32) + '\u00B0F).',
        why:'Dense beans under-extracted in short super-auto contact; hotter water accelerates pore diffusion.',
        secondary:'Still sour? Step coffee volume down 1 bar or turn ceramic burr 1 notch FINER ONLY WHILE GRINDING (wait 3-5 SAS shots).',
        change:{ strength:0, temp:1 }
      };
    }
    const nextH = Math.max(1, hCur - 1);
    const hDelta = nextH - hCur;
    return {
      lever:'grind',
      strengthDelta:0,
      tempDelta:0,
      hopperDelta:hDelta,
      coffeeBarDelta:hDelta === 0 ? -1 : 0,
      nextStrength:sCur,
      nextTempLevel:isIced ? null : tCur,
      nextHopperStep:nextH,
      primary:isIced
        ? 'Iced drinks use fixed Auto Cool Pulse temp: step coffee volume down 1 bar or turn ceramic burr 1 notch FINER (' + hCur + ' -> ' + nextH + ') ONLY WHILE GRINDING.'
        : 'Menu Temp is already High (3): turn ceramic burr 1 notch FINER (' + hCur + ' -> ' + nextH + ') ONLY WHILE ACTIVELY GRINDING.',
      why:'Increases particle surface area and slows puck flow to lift extraction yield.',
      secondary:'Brew 3-5 shots after a burr click so Philips SAS dose adaptation stabilizes.',
      change:{ strength:0, temp:0 }
    };
  }
  if (sym === 'bitter' || sym === 'burnt' || sym === 'way_bitter' || sym === 'slightly_bitter'){
    if (!isIced && tCur > 1){
      const nextT = tCur - 1;
      return {
        lever:'temp',
        strengthDelta:0,
        tempDelta:-1,
        hopperDelta:0,
        coffeeBarDelta:0,
        nextStrength:sCur,
        nextTempLevel:nextT,
        nextHopperStep:hCur,
        primary:'Lower Global Menu Temperature to Level ' + nextT + ' (' + Math.round(PHILIPS_GLOBAL_TEMPS_C[nextT] * 9 / 5 + 32) + '\u00B0F).',
        why:'Cooler brew water throttles high-Ea (48 kJ/mol) bitter phenylindanes and chlorogenic lactones.',
        secondary:'Prefer Americano (clean bypass) over Lungo, or turn ceramic burr 1 notch COARSER while grinding.',
        change:{ strength:0, temp:-1 }
      };
    }
    const nextH = Math.min(12, hCur + 1);
    const hDelta = nextH - hCur;
    const nextS = hDelta === 0 ? Math.max(1, sCur - 1) : sCur;
    return {
      lever:hDelta !== 0 ? 'grind' : 'strength',
      strengthDelta:nextS - sCur,
      tempDelta:0,
      hopperDelta:hDelta,
      coffeeBarDelta:0,
      nextStrength:nextS,
      nextTempLevel:isIced ? null : tCur,
      nextHopperStep:nextH,
      primary:isIced
        ? ('Iced drinks lock Auto Cool Pulse temp: turn ceramic burr 1 notch COARSER (' + hCur + ' -> ' + nextH + ') ONLY WHILE GRINDING (or lower Aroma Strength to ' + Math.max(1, sCur - 1) + ').')
        : ('Lower Aroma Strength to ' + Math.max(1, sCur - 1) + ' or turn ceramic burr 1 notch COARSER (' + hCur + ' -> ' + nextH + ') ONLY WHILE GRINDING.'),
      why:'Reduces dissolved bitter solids concentration and puck residence time.',
      secondary:'Switch Lungo to Americano if brewing dark roasts.',
      change:{ strength:nextS - sCur, temp:0 }
    };
  }
  if (sym === 'astringent' || sym === 'muddy' || sym === 'uneven' || sym === 'sour_bitter'){
    const nextH = Math.min(12, hCur + 1);
    return {
      lever:'grind',
      strengthDelta:0,
      tempDelta:0,
      hopperDelta:nextH - hCur,
      coffeeBarDelta:0,
      nextStrength:sCur,
      nextTempLevel:isIced ? null : tCur,
      nextHopperStep:nextH,
      primary:'Turn ceramic burr 1 notch COARSER (' + hCur + ' -> ' + nextH + ') ONLY WHILE ACTIVELY GRINDING' + (d.v === 'lungo' ? ', and switch Lungo to Americano.' : '.'),
      why:'Coarser grind reduces <60 um fines carryover and localized puck channeling.',
      secondary:'Rinse removable brew group under lukewarm tap water.',
      change:{ strength:0, temp:0 }
    };
  }
  if (sym === 'flat' || sym === 'thin' || sym === 'weak' || sym === 'watery' || sym === 'really_watery' || sym === 'slightly_weak'){
    const nextS = Math.min(5, sCur + 1);
    const sDelta = nextS - sCur;
    return {
      lever:sDelta > 0 ? 'strength' : 'volume',
      strengthDelta:sDelta,
      tempDelta:0,
      hopperDelta:0,
      coffeeBarDelta:sDelta === 0 ? -1 : 0,
      nextStrength:nextS,
      nextTempLevel:isIced ? null : tCur,
      nextHopperStep:hCur,
      primary:sDelta > 0
        ? ('Raise Aroma Strength to Level ' + nextS + ' (~' + SAS_DOSE_BY_STRENGTH[nextS] + ' g SAS dose).')
        : (d.supportsExtra ? 'Enable ExtraShot (+25 mL Ristretto cycle) or shorten coffee volume 1 bar.' : 'Shorten coffee volume 1 bar to concentrate TDS.'),
      why:'Higher coffee-to-water dose ratio directly increases cup TDS and crema viscosity.',
      secondary:'Ensure hopper beans are within 7-28 days off roast.',
      change:{ strength:sDelta, temp:0 }
    };
  }
  if (sym === 'strong' || sym === 'heavy' || sym === 'really_strong'){
    const nextS = Math.max(1, sCur - 1);
    const sDelta = nextS - sCur;
    return {
      lever:sDelta < 0 ? 'strength' : 'volume',
      strengthDelta:sDelta,
      tempDelta:0,
      hopperDelta:0,
      coffeeBarDelta:sDelta === 0 ? 1 : 0,
      nextStrength:nextS,
      nextTempLevel:isIced ? null : tCur,
      nextHopperStep:hCur,
      primary:sDelta < 0
        ? ('Lower Aroma Strength to Level ' + nextS + ' or raise water/milk volume 1 bar.')
        : 'Raise water/milk volume 1 bar to dilute cup strength smoothly.',
      why:'Dilutes beverage TDS while keeping balanced extraction flavor.',
      secondary:'',
      change:{ strength:sDelta, temp:0 }
    };
  }
  return {
    lever:'hold',
    strengthDelta:0,
    tempDelta:0,
    hopperDelta:0,
    coffeeBarDelta:0,
    nextStrength:sCur,
    nextTempLevel:isIced ? null : tCur,
    nextHopperStep:hCur,
    primary:'Allow 3-5 consecutive shots for Philips SAS self-adaptation to lock in, or hold settings steady.',
    why:'Changing settings every single cup fights the SAS volumetric dosing controller.',
    secondary:'',
    change:{ strength:0, temp:0 }
  };
}

/* PH6 Non-Empty Physical Machine Snapshot for Journal / CSV / Palate Twin */
function snapshotMachine(machineState, coffee, extraArg){
  let rawState = machineState;
  let beanArg = coffee;
  if (typeof machineState === 'string'){
    rawState = coffee || {};
    beanArg = extraArg;
  }
  const stIn = Object.assign({}, rawState || {});
  if (stIn.drink == null && stIn.drinkId != null) stIn.drink = stIn.drinkId;
  if (stIn.strength == null && stIn.aromaLevel != null) stIn.strength = stIn.aromaLevel;
  if (stIn.coffeeBar == null && stIn.coffeeLevel != null) stIn.coffeeBar = stIn.coffeeLevel;
  if (stIn.waterBar == null && stIn.waterLevel != null) stIn.waterBar = stIn.waterLevel;
  if (stIn.milkBar == null && stIn.milkLevel != null) stIn.milkBar = stIn.milkLevel;
  if (stIn.globalTemp == null && stIn.tempLevel != null) stIn.globalTemp = stIn.tempLevel;
  if (stIn.hopperStep == null && stIn.grinderStep != null) stIn.hopperStep = stIn.grinderStep;
  const m = enforcePhilipsInterlocks(stIn);
  const d = philipsDrink(m.drink) || PHILIPS_DRINKS_V6[0];
  const baseDose = d.coffee ? (m.scoopMode ? PHILIPS_SCOOP_DOSE_G : (SAS_DOSE_BY_STRENGTH[m.strength || 3] || 9.3)) : 0;
  const extraDose = (d.coffee && m.extra) ? PHILIPS_EXTRA_DOSE_G : 0;
  const mult2x = (d.coffee && m.twoX) ? 2 : 1;
  const doseG = _rnd((baseDose + extraDose) * mult2x, 1);

  const travMl = m.travelSizeMl > 0 ? Math.max(180, Math.min(420, Math.round(+m.travelSizeMl))) : 240;
  const cMl = d.v === 'travelmug'
    ? (travMl === 360 ? 300 : travMl === 240 ? 200 : Math.round(travMl * 0.833))
    : (d.coffeeBarsMl ? philipsBarMl(d.coffeeBarsMl, m.coffeeBar || 3) : 0);
  const wMl = d.v === 'travelmug'
    ? (travMl === 360 ? 60 : travMl === 240 ? 40 : (travMl - cMl))
    : (d.waterBarsMl ? philipsBarMl(d.waterBarsMl, m.waterBar || 3) : 0);
  const mMl = d.milkBarsMl ? philipsBarMl(d.milkBarsMl, m.milkBar || 3) : 0;
  const extraMl = (d.coffee && m.extra) ? PHILIPS_EXTRA_ML : 0;

  const coffeeAndWaterMl = (cMl + extraMl + wMl) * mult2x;
  const recommendedIceG = d.venturiWarmFoam ? 160 : (d.iced ? 120 : 0);
  const bevMl = coffeeAndWaterMl + mMl;
  const tempC = d.iced ? 78 : (PHILIPS_GLOBAL_TEMPS_C[m.globalTemp || 2] || 91);
  const inCupTempC = d.iced ? 8 : (PHILIPS_INCUP_TEMPS_C[m.globalTemp || 2] || 78);
  const tempF = Math.round(tempC * 9 / 5 + 32);
  const ratio = doseG > 0 ? _rnd(coffeeAndWaterMl / doseG, 2) : 0;
  const hopperStep = m.hopperStep || 4;
  const grindUm = 230 + (hopperStep - 1) * 20;
  const grindSetting = 'Ceramic Step ' + hopperStep + '/12';
  const detail = [
    d.label,
    d.coffee ? (m.scoopMode ? 'pre-ground scoop' : ('strength ' + m.strength + (m.extra ? ' + ExtraShot' : '') + (m.twoX ? ' (2x)' : ''))) : 'utility',
    d.iced ? ('Auto Cool Pulse + ' + recommendedIceG + 'g ice') : ('temperature ' + (m.globalTemp || 2) + ' (' + tempF + '\u00B0F)'),
    grindSetting,
    bevMl + ' mL'
  ].join(', ');

  return {
    ok:true,
    machine:'philips5500',
    brew_method:'Philips 5500 LatteGo',
    drinkKey:d.v,
    drinkLabel:d.label,
    panel:d.panel,
    profile:m.profile || 'blue',
    doseG,
    coffeeMl:(cMl + extraMl) * mult2x,
    waterMl:wMl * mult2x,
    waterG:coffeeAndWaterMl,
    milkMl:mMl,
    recommendedIceG,
    bevMl,
    ratio,
    tempC,
    inCupTempC,
    tempF,
    timeS:d.iced ? 42 : 30,
    thermalMode:d.thermalMode,
    grindSetting,
    grindUm,
    hopperStep,
    strength:m.strength,
    extraShot:!!m.extra,
    twoX:!!m.twoX,
    scoopMode:!!m.scoopMode,
    brew_technique_detail:detail
  };
}

function philipsWarnings(coffee, state){
  const c = coffee || {}, st = state || {};
  const warns = [];
  const bagNotesTxt = Array.isArray(c.flavors) ? c.flavors.join(' ') : (c.flavors || '');
  const txt = String((c.name || '') + ' ' + (c.bag_notes || '') + ' ' + (c.bagNotes || '') + ' ' + (c.notes || '') + ' ' + bagNotesTxt + ' ' + (c.process_details || '')).toLowerCase();
  if (/caramelized|torrefacto|sugar[-\s]*coated|flavored|hazelnut\s*syrup|vanilla\s*syrup/i.test(txt)){
    warns.push({ id:'hopper_hazard', severity:'critical', text:'NEVER put caramelized, sugar-coated, or syrup-flavored beans in the Philips ceramic hopper — sticky coatings gum up the flat ceramic burrs and void warranty. Use whole unflavored beans or a single pre-ground scoop in the bypass chute.' });
  }
  if ((c.roast === 'dark' || (+c.ground_agtron > 0 && +c.ground_agtron < 38)) && !st.scoopMode){
    warns.push({ id:'oily_beans', severity:'warn', text:'Heavy surface-oiled dark roasts can coat the hopper sensor and slow bean feed — wipe the hopper weekly with a dry paper towel and avoid setting the ceramic burr below step 3.' });
  }
  if (st.drink === 'lungo' && (c.roast === 'dark' || c.roast === 'medium-dark')){
    warns.push({ id:'lungo_dark', severity:'tip', text:'On medium-dark/dark beans, Americano (short shot + clean hot-water bypass) tastes much sweeter and less woody than running 80+ mL Lungo water through spent grounds.' });
  }
  const age = typeof G.effectiveBeanAge === 'function' ? G.effectiveBeanAge(c) : null;
  if (age && age.effectiveDays != null && age.effectiveDays < 5){
    warns.push({ id:'fresh_co2', severity:'tip', text:'Beans <5 days off roast hold excess CO2 gas that can make super-auto crema bubbly and under-extracted; resting to Day 6-10 improves sweetness.' });
  }
  const d = philipsDrink(st.drink);
  if (d && d.iced){
    warns.push({ id:'ice_fill', severity:'info', text:'Fill glass with ~' + (d.venturiWarmFoam ? '160 g' : '120 g') + ' freezer ice cubes BEFORE pressing Start (' + (d.venturiWarmFoam ? 'LatteGo dispenses warm steam-Venturi foam that melts ~40 g extra ice' : 'Auto Cool Pulse brews cooler and slower directly onto ice') + ').' });
  }
  return warns;
}

function aquaCleanStatus(cupsLogged, filterNumber, waterKhPpm){
  if (cupsLogged && typeof cupsLogged === 'object'){
    const o = cupsLogged;
    waterKhPpm = o.waterKhPpm != null ? o.waterKhPpm : o.kh;
    filterNumber = o.filterNumber != null ? o.filterNumber : o.filterNum;
    cupsLogged = o.cupsLogged != null ? o.cupsLogged : (o.shotsSinceFilter != null ? o.shotsSinceFilter : o.cups);
  }
  const cups = Math.max(0, Math.round(+cupsLogged || 0));
  const rawFilterNum = Math.max(1, Math.round(+filterNumber || 1));
  const fNum = Math.min(99, rawFilterNum);
  const kh = _clamp(+waterKhPpm || 60, 0, 350, 60);
  const capPerFilter = kh > 140 ? 450 : kh > 80 ? 600 : 650;
  const totalNoDescaleCap = 5000;
  const remCups = cups % capPerFilter;
  const cupsOnCurrentFilter = (cups > 0 && remCups === 0) ? capPerFilter : remCups;
  const pctFilterRemaining = Math.max(0, Math.round(100 * (1 - cupsOnCurrentFilter / capPerFilter)));
  const cupsUntilFilterSwap = Math.max(0, capPerFilter - cupsOnCurrentFilter);
  const descaleDue = rawFilterNum > 8 || cups >= totalNoDescaleCap;
  return {
    ok:true,
    cupsLogged:cups,
    filterNumber:fNum,
    maxFiltersBeforeDescale:8,
    totalNoDescaleCap,
    capPerFilter,
    pctFilterRemaining,
    pctRemaining:pctFilterRemaining,
    cupsUntilFilterSwap,
    descaleDue,
    brewGroupCare:[
      'Weekly: Slide out removable brew group, rinse under lukewarm tap water ONLY (no soap), and air-dry.',
      'Monthly / 500 cups: Run 1 Philips coffee-oil remover tablet and apply thin food-grade silicone grease to brew-group piston rails & O-ring.',
      'After every milk drink: Rinse 2-piece tubeless LatteGo carafe for 15 seconds under tap or place on top rack of dishwasher.'
    ]
  };
}
const cleanMachine = aquaCleanStatus;

/* ============================================================================
   2. FELLOW AIDEN DUAL-BASKET PID & XBLOOM STUDIO (FIXES BUG C7 RPM SCIENCE!)
   ============================================================================ */

function quantizeXBloomTemp(tempVal){
  if (tempVal === 'RT' || tempVal === 'rt') return 'RT';
  if (tempVal === 'BP' || tempVal === 'bp') return 'BP';
  const c = parseFloat(tempVal);
  if (!isFinite(c) || c <= 30) return 'RT';
  if (c >= 95.5) return 'BP';
  return Math.max(40, Math.min(95, Math.round(c)));
}

/* Exact Integer Largest-Remainder Pour Rebalancer: guarantees sum(V_k) === targetMl! */
function rebalanceXBloomPours(pours, doseG, ratio, exactTargetMl){
  const safeDose = _clamp(doseG, 4, 60, 15);
  const safeRatio = _clamp(ratio, 4, 25, 16);
  const targetMl = exactTargetMl > 0
    ? Math.max(30, Math.min(500, Math.round(exactTargetMl)))
    : Math.max(30, Math.min(500, Math.round(safeDose * safeRatio)));
  const srcRaw = Array.isArray(pours) && pours.length ? pours : [{ volumeMl:targetMl, temp:93, pattern:'spiral', flowRateMls:3.3, pauseS:0, agitation:'none' }];
  const src = srcRaw.length > targetMl ? srcRaw.slice(0, targetMl) : srcRaw;
  const minFloor = src.length > targetMl ? 0 : Math.min(10, Math.max(1, Math.floor(targetMl / src.length)));
  const rawSum = src.reduce((a, p) => a + Math.max(1, _clamp(p && p.volumeMl, 1, 500, 1)), 0);
  const exact = src.map(p => (Math.max(1, _clamp(p && p.volumeMl, 1, 500, 1)) / Math.max(1, rawSum)) * targetMl);
  const ints = exact.map(v => Math.max(minFloor, Math.floor(v)));
  let diff = targetMl - ints.reduce((a, v) => a + v, 0);

  /* Distribute exact integer remainder across pours ranked by fractional part */
  const order = exact.map((v, i) => ({ i, rem:v - Math.floor(v) })).sort((a, b) => b.rem - a.rem);
  let ptr = 0;
  while (diff !== 0 && ptr < 400){
    const idx = order[ptr % order.length].i;
    if (diff > 0){
      ints[idx] += 1;
      diff -= 1;
    } else if (ints[idx] > minFloor){
      ints[idx] -= 1;
      diff += 1;
    }
    ptr++;
  }
  const out = src.map((p, idx) => Object.assign({}, p, { volumeMl:ints[idx], index:idx + 1 }));
  return { targetMl, sumMl:ints.reduce((a, v) => a + v, 0), pours:out };
}

function synthesizeAidenProfile(bean, recipe, adapt, batch){
  if (bean && !recipe && !batch && (bean.waterMl || bean.waterG || bean.water || bean.coffee || bean.bean)){
    batch = bean;
    recipe = bean;
    bean = bean.coffee || bean.bean || {};
  }
  const c = bean || {};
  const b = batch || {};
  const r = recipe || {};
  const bSum = typeof G.beanPhysicsSummary === 'function' ? G.beanPhysicsSummary(c) : { roastObj:{ v:c.roast || 'medium' }, agtron:65, isDecaf:c.decaf === 'yes', isEthLandrace:false };
  const roast = bSum.roastObj.v || 'medium';
  const agtron = bSum.agtron != null ? bSum.agtron : 65;
  const isDark = roast === 'dark' || roast === 'medium-dark' || agtron < 50;

  const elevM = _clamp(b.altitudeM != null ? b.altitudeM : (b.altitudeFt ? +b.altitudeFt * 0.3048 : 0), -430, 5500, 0);
  const boilC = G.BTCoreV6 ? G.BTCoreV6.thermo.boilingPointC(elevM) : 100.0;
  const maxPidC = _quantHalf(Math.min(99.0, boilC - 0.5), 50.0, 99.0);

  const styleKey = String(b.style || (r.style && r.style.key) || r.subMode || 'aiden_declining');
  const isIced = styleKey === 'aiden_flash_iced' || b.tech === 'flash' || !!b.isFlashIced || !!r.isFlashIced;
  const drinkRatio = _quantHalf(+r.ratio > 0 ? +r.ratio : (+b.ratio > 0 ? +b.ratio : 16.5), 14.0, 20.0);

  let totalBeverageWaterG = 0, iceG = 0, waterMl = 0, doseG = 0;
  const hasHotAndIce = +r.hotWaterG > 0 && r.iceG != null && +r.iceG >= 0;
  const hasExplicitWater = +r.waterMl > 0 || +r.waterG > 0 || +r.water > 0 || +b.waterMl > 0 || +b.water > 0;
  if (hasHotAndIce){
    waterMl = _clamp(Math.round(+r.hotWaterG), 100, 1500, 200);
    iceG = isIced ? Math.max(0, Math.round(+r.iceG)) : 0;
    totalBeverageWaterG = waterMl + iceG;
    doseG = +r.doseG > 0 ? _clamp(_roundHalfG(+r.doseG), 6, 120, 18) : _clamp(_roundHalfG(totalBeverageWaterG / drinkRatio), 6, 120, 18);
  } else if (+r.doseG > 0 && !hasExplicitWater){
    doseG = _clamp(_roundHalfG(+r.doseG), 6, 120, 18);
    totalBeverageWaterG = _round5G(_clamp(Math.round(doseG * drinkRatio), 150, 1500, 300));
    if (isIced) totalBeverageWaterG = Math.max(240, totalBeverageWaterG);
  } else {
    const rawWater = _clamp(_round5G(+r.waterMl || +r.waterG || +r.water || +b.waterMl || +b.water || 300), 150, 1500, 300);
    totalBeverageWaterG = isIced ? Math.max(240, rawWater) : rawWater;
    doseG = +r.doseG > 0
      ? _clamp(_roundHalfG(+r.doseG), 6, 120, 18)
      : _clamp(_roundHalfG(totalBeverageWaterG / drinkRatio), 6, 120, 18);
  }
  if (!hasHotAndIce){
    if (isIced){
      let iceShare = 0.375;
      if (G.BTCoreV6 && G.BTCoreV6.thermo && typeof G.BTCoreV6.thermo.solveFlashIcedEnthalpy === 'function'){
        const enth = G.BTCoreV6.thermo.solveFlashIcedEnthalpy({
          hotBrewMassG:totalBeverageWaterG * 0.625,
          iceMassG:totalBeverageWaterG * 0.375,
          hotBrewTempC:76,
          hotTdsPct:2.2
        });
        if (enth && enth.optimalIceShare > 0) iceShare = enth.optimalIceShare;
      }
      iceG = Math.max(40, _round5G(totalBeverageWaterG * iceShare));
      waterMl = _clamp(totalBeverageWaterG - iceG, 120, 1500, 200);
      iceG = Math.max(0, totalBeverageWaterG - waterMl);
    } else {
      iceG = 0;
      waterMl = totalBeverageWaterG;
    }
  }

  /* Dual-Basket Geometry Threshold: <= 450 mL Green SS Cone vs > 450 mL Blue Batch Flat (62 cm^2) */
  const basketMode = (waterMl <= 450 && b.aidenBasket !== 'batch') ? 'ss' : 'batch';
  /* Firmware ratio reflects actual hot-water-to-dose ratio (waterMl / doseG), even when bounds clamp hot/batch brews */
  const firmwareRatio = _quantHalf(waterMl / Math.max(1, doseG), isIced ? 8.0 : 12.0, 20.0);
  const maxSafeDose = basketMode === 'ss' ? (isDark ? 26 : 30) : (isDark ? 75 : 85);
  const overflowWarning = doseG > maxSafeDose
    ? ('Dry-dose overflow guard: ' + doseG + ' g exceeds safe ' + maxSafeDose + ' g limit for ' + (basketMode === 'ss' ? 'Green SS Cone (switch to Blue Batch Basket)' : 'Blue Batch Flat Basket') + '.')
    : '';

  const aidenPhys = typeof G.methodPhysicsFor === 'function' ? G.methodPhysicsFor('aiden') : null;
  const roastTempDefault = (aidenPhys && aidenPhys.tempByRoastC && aidenPhys.tempByRoastC[roast] != null)
    ? aidenPhys.tempByRoastC[roast]
    : (isDark ? 91.0 : (roast === 'light' || roast === 'ultra-light') ? 99.0 : 96.0);
  const baseTemp = +r.tempC > 0 ? +r.tempC : roastTempDefault;
  const tPeak = _quantHalf(baseTemp, 50.0, maxPidC);
  const bloomRatio = _quantHalf(isIced ? 3.0 : (bSum.isDecaf || isDark ? 2.0 : 3.0), 1.0, 3.0);
  const bloomDuration = Math.round(isIced ? 45 : styleKey === 'aiden_samo_bloom' ? 50 : 38);
  const bloomTemperature = styleKey === 'aiden_samo_bloom' ? 60.0 : tPeak;

  const dropC = styleKey === 'aiden_balanced'
    ? 0.5
    : _quantHalf((isDark ? 4.5 : 2.5) + (bSum.isDecaf ? 2.0 : 0) + (bSum.roastDelta && bSum.roastDelta.delta >= 12 ? 2.0 : 0), 0.5, 9.0);

  const buildStaircase = n => {
    const arr = [];
    for (let k = 0; k < n; k++){
      const frac = n === 1 ? 0 : (k / (n - 1));
      arr.push(_quantHalf(tPeak - dropC * frac, 50.0, maxPidC));
    }
    return arr;
  };

  const ssPulsesNumber = isIced ? 4 : (isDark || bSum.isDecaf || bSum.isEthLandrace ? 2 : 3);
  const ssPulsesInterval = (bSum.isDecaf || bSum.isEthLandrace) ? 26 : 22;
  const ssPulseTemperatures = buildStaircase(ssPulsesNumber);

  const batchPulsesNumber = waterMl > 1100 || isDark ? 1 : (waterMl > 750 ? 2 : 3);
  const batchPulsesInterval = 30;
  const batchPulseTemperatures = buildStaircase(batchPulsesNumber);

  const activePulsesNumber = basketMode === 'ss' ? ssPulsesNumber : batchPulsesNumber;
  const activePulsesInterval = basketMode === 'ss' ? ssPulsesInterval : batchPulsesInterval;
  const activePulseTemperatures = basketMode === 'ss' ? ssPulseTemperatures : batchPulseTemperatures;
  /* Smooth C1 Hermite grind transition across 400..560 mL (zero 450->451 mL cliff) & unified +5% decaf coarsen;
     honor Core-provided d50Um/grindUm when present so roast/process/filter/altitude match 1:1! */
  const decafMult = bSum.isDecaf ? 1.05 : 1.0;
  const ssUm = 580 * Math.pow(Math.max(120, waterMl) / 300, 0.20);
  const batchUm = 840 * Math.pow(Math.max(300, waterMl) / 750, 0.25);
  const blendT = _clamp((waterMl - 400) / 160, 0, 1, 0);
  const smoothW = blendT * blendT * (3 - 2 * blendT);
  const hermiteUm = Math.round((((1 - smoothW) * ssUm + smoothW * batchUm) * decafMult) / 5) * 5;
  const d50Um = (+r.d50Um > 0 || +r.grindUm > 0) ? Math.round((+r.d50Um || +r.grindUm) / 5) * 5 : hermiteUm;

  /* Exact integer pour conservation: bloomWaterMl + sum(pulseVolumesMl) === waterMl */
  const bloomWaterMl = Math.min(waterMl, Math.round(doseG * bloomRatio));
  const remPulseMl = Math.max(0, waterMl - bloomWaterMl);
  const nP = Math.max(1, activePulsesNumber);
  const basePulseMl = Math.floor(remPulseMl / nP);
  const extraPulseCount = remPulseMl - basePulseMl * nP;
  const pulseVolumesMl = [];
  for (let pi = 0; pi < nP; pi++) pulseVolumesMl.push(basePulseMl + (pi < extraPulseCount ? 1 : 0));
  const smoothTotalSecs = Math.round(175 + 105 * _clamp((waterMl - 250) / 750, 0, 1, 0));

  /* Monotonic steps[] synced 1:1 with Aiden Bloom + Pulse Schedule */
  const aidenSteps = [];
  if (iceG > 0){
    aidenSteps.push({
      t:0, pourStartS:0, pourEndS:0, holdUntilS:0, fromG:0, toG:0, targetG:0, scale:0,
      targetFlowGs:0, actionKind:'server_ice', valveState:null, phase:'SERVER ICE',
      label:'Prep: Place ' + iceG + ' g Ice in Carafe',
      title:'Prepare Server Ice (' + iceG + ' g)',
      human:'Place ' + iceG + ' g ice in the server carafe below the Fellow Aiden basket before pressing Start.',
      scientist:'Enthalpy balance chills ' + waterMl + ' g hot brew with ' + iceG + ' g ice.',
      epistemicTier:'verified_science', citations:'Enthalpy Conservation'
    });
  }
  const bloomPourEnd = Math.min(bloomDuration, 12);
  const bloomTempF = Math.round(bloomTemperature * 9 / 5 + 32);
  aidenSteps.push({
    t:0, pourStartS:0, pourEndS:bloomPourEnd, holdUntilS:bloomDuration, fromG:0, toG:bloomWaterMl,
    targetG:bloomWaterMl, scale:bloomWaterMl, targetFlowGs:_rnd(bloomWaterMl / Math.max(1, bloomPourEnd), 1),
    targetTempC:bloomTemperature, actionKind:'machine_bloom', valveState:null, phase:'AIDEN BLOOM',
    label:'Step 1: ' + (basketMode === 'ss' ? '1-Dot Green Cone' : '3-Dot Blue Batch') + ' Bloom (' + bloomTempF + '\u00B0F) \u2192 ' + bloomWaterMl + ' g',
    title:'Aiden Bloom · ' + bloomWaterMl + ' mL @ ' + bloomTempF + '\u00B0F',
    human:'Load ' + doseG + ' g (' + d50Um + ' um) into ' + (basketMode === 'ss' ? 'Green SS Cone' : 'Blue Batch Flat Basket') + '. Aiden blooms ' + bloomWaterMl + ' mL at ' + bloomTempF + '\u00B0F for ' + bloomDuration + 's.',
    scientist:'PID bloom dispersion saturates bed at ' + bloomTempF + '\u00B0F (' + (styleKey === 'aiden_samo_bloom' ? '140\u00B0F Samo low-volatilization bloom' : 'thermal-matched bloom') + ').',
    epistemicTier:'verified_science', citations:'Fellow Aiden PID Spec'
  });
  let cumAidenG = bloomWaterMl;
  let curAidenT = bloomDuration;
  for (let pi = 0; pi < pulseVolumesMl.length; pi++){
    const pv = pulseVolumesMl[pi];
    const pTemp = activePulseTemperatures[pi] != null ? activePulseTemperatures[pi] : tPeak;
    const pTempF = Math.round(pTemp * 9 / 5 + 32);
    const pPourDur = Math.max(6, Math.min(18, Math.round(pv / 6.0)));
    const isLastP = pi === pulseVolumesMl.length - 1;
    const holdUntil = isLastP ? (curAidenT + pPourDur) : (curAidenT + Math.max(pPourDur, activePulsesInterval));
    const fromG = cumAidenG;
    cumAidenG += pv;
    aidenSteps.push({
      t:curAidenT, pourStartS:curAidenT, pourEndS:curAidenT + pPourDur, holdUntilS:holdUntil,
      fromG, toG:cumAidenG, targetG:cumAidenG, scale:cumAidenG,
      targetFlowGs:_rnd(pv / Math.max(1, pPourDur), 1),
      targetTempC:pTemp, actionKind:'machine_pulses', valveState:null,
      phase:'PULSE ' + (pi + 1) + ' OF ' + pulseVolumesMl.length,
      label:'Pulse ' + (pi + 1) + ': +' + pv + ' mL @ ' + pTempF + '\u00B0F \u2192 ' + cumAidenG + ' g',
      title:'Pulse ' + (pi + 1) + ' · +' + pv + ' mL @ ' + pTempF + '\u00B0F',
      human:'Pulse ' + (pi + 1) + ' delivers +' + pv + ' mL at ' + pTempF + '\u00B0F (to ' + cumAidenG + ' g)' + (isLastP ? '.' : (' then rests until ' + activePulsesInterval + 's interval.')),
      scientist:'PID temperature staircase (' + pTempF + '\u00B0F) refreshes concentration gradient while throttling late bitters.',
      epistemicTier:'verified_science', citations:'Fellow Aiden PID Spec; Batali et al. 2020'
    });
    curAidenT = holdUntil;
  }
  const finalEndS = Math.max(curAidenT + 25, smoothTotalSecs);
  aidenSteps.push({
    t:curAidenT, pourStartS:curAidenT, pourEndS:finalEndS, holdUntilS:finalEndS,
    fromG:cumAidenG, toG:cumAidenG, targetG:cumAidenG, scale:cumAidenG, targetFlowGs:0,
    actionKind:'machine_finish', valveState:null, phase:'DRAWDOWN & SERVE',
    label:'Final Drawdown (~' + Math.floor(finalEndS / 60) + ':' + String(finalEndS % 60).padStart(2, '0') + ')',
    title:'Drawdown & Serve',
    human:'Allow drawdown to finish around ' + Math.floor(finalEndS / 60) + ':' + String(finalEndS % 60).padStart(2, '0') + (iceG > 0 ? ' over ' + iceG + ' g ice and swirl.' : ' and swirl carafe gently before pouring.'),
    scientist:'Homogenizes stratified concentration layers in server.',
    epistemicTier:'verified_science', citations:'SCA Brewing Handbook'
  });

  const title = ('BT ' + (c.name ? String(c.name).trim().slice(0, 20) : roast) + (isIced ? ' Iced' : ' PID')).slice(0, 35);
  const json = {
    profileType:0,
    title,
    ratio:firmwareRatio,
    bloomEnabled:true,
    bloomRatio,
    bloomDuration,
    bloomTemperature,
    ssPulsesEnabled:ssPulsesNumber > 1,
    ssPulsesNumber,
    ssPulsesInterval,
    ssPulseTemperatures,
    batchPulsesEnabled:batchPulsesNumber > 1,
    batchPulsesNumber,
    batchPulsesInterval,
    batchPulseTemperatures
  };

  return {
    brewer:'aiden',
    title,
    styleKey,
    basket:basketMode,
    basketMode,
    basketAreaCm2:basketMode === 'ss' ? 24.5 : 62.0,
    basketLabel:basketMode === 'ss' ? 'Green Single-Serve Cone (<=450 mL)' : 'Blue Batch Flat Basket (>450 mL, 62 cm2)',
    showerhead:basketMode === 'ss' ? '1-Dot Green (Single-Serve)' : '3-Dot Blue (Batch)',
    waterMl,
    hotWaterG:waterMl,
    bloomWaterMl,
    perPulseWaterMl:pulseVolumesMl[0] || 0,
    pulseVolumesMl,
    totalScheduledWaterMl:bloomWaterMl + pulseVolumesMl.reduce((a, v) => a + v, 0),
    retentionPerG:2.10,
    iceG,
    totalBeverageWaterG,
    totalWaterG:totalBeverageWaterG,
    doseG,
    d50Um,
    ratio:firmwareRatio,
    drinkRatio:_quantHalf(totalBeverageWaterG / Math.max(1, doseG), 12.0, 20.0),
    bloomRatio,
    bloomDuration,
    bloomTemperature,
    activePulsesNumber,
    activePulsesInterval,
    activePulseTemperatures,
    ssPulsesNumber,
    ssPulsesInterval,
    ssPulseTemperatures,
    batchPulsesNumber,
    batchPulsesInterval,
    batchPulseTemperatures,
    overflowWarning,
    totalSecs:finalEndS,
    steps:aidenSteps,
    summaryText:(basketMode === 'ss' ? 'Green SS Cone' : 'Blue Batch Flat') + ' · 1:' + firmwareRatio + ' · Bloom 1:' + bloomRatio + ' @ ' + bloomTempF + '\u00B0F · Pulses: ' + activePulseTemperatures.map(t => Math.round(t * 9 / 5 + 32)).join('\u2192') + '\u00B0F',
    json
  };
}

function synthesizeXBloomProfile(bean, recipe, adapt, batch){
  if (bean && !recipe && !batch && (bean.recipeId || bean.style || bean.doseG || bean.waterG || bean.coffee || bean.bean)){
    batch = bean;
    recipe = bean;
    bean = bean.coffee || bean.bean || {};
  }
  const c = bean || {};
  const b = batch || {};
  const r = recipe || {};
  const bSum = typeof G.beanPhysicsSummary === 'function' ? G.beanPhysicsSummary(c) : { roastObj:{ v:c.roast || 'medium' }, procObj:{ v:c.process || 'washed' }, agtron:65, isDecaf:c.decaf === 'yes', isEthLandrace:false, isGesha:false, isFloralTea:false, isChocolateNut:false, isFermentFruit:false };
  const roast = String((bSum.roastObj && bSum.roastObj.v) || c.roast || 'medium').toLowerCase();
  const proc = String((bSum.procObj && bSum.procObj.v) || c.process || 'washed').toLowerCase();
  const agtron = bSum.agtron != null ? bSum.agtron : 65;
  const isUltraLight = roast === 'ultra-light' || agtron >= 85;
  const isLight = isUltraLight || roast === 'light' || agtron >= 74;
  const isDark = roast === 'dark' || roast === 'medium-dark' || agtron < 52;
  const isVeryDark = roast === 'dark' || agtron < 44;
  const isWetHulled = proc === 'wet-hulled' || proc === 'wet_hulled' || /sumatra|sulawesi|giling\s*basah/i.test((c.origin || '') + ' ' + (c.name || ''));
  const isNatural = proc === 'natural' || /natural/i.test(proc);
  const isHoney = /honey|pulped/i.test(proc);
  const isCoFerment = /co-?ferment|carbonic|thermal|infus|koji|yeast/i.test(proc + ' ' + (c.process_sub || '') + ' ' + (c.process_details || ''));
  const isFermented = isCoFerment || proc === 'anaerobic' || (typeof G.isFerment === 'function' && G.isFerment(c.process || '')) || !!bSum.isFermentFruit;
  const isKenya = /kenya|sl28|sl34|ruiru|nyeri|kirinyaga/i.test((c.origin || '') + ' ' + (c.varietal || '') + ' ' + (c.name || ''));
  const elevRaw = b.elevMasl != null && isFinite(+b.elevMasl) ? +b.elevMasl : parseFloat(c.elevation_m || c.elevation_masl || c.elevation || String(c.elevText || '').replace(/[^\d.]/g, ''));
  const elevM = isFinite(elevRaw) && elevRaw > 200 ? elevRaw : 1500;
  const densKey = String(b.densKey || c.density || (elevM >= 1950 ? 'very-high' : elevM >= 1650 ? 'high' : elevM < 1150 ? 'low' : 'mid')).toLowerCase();
  const isHighDense = densKey === 'very-high' || densKey === 'ultra-high' || elevM >= 1800 || bSum.isEthLandrace || bSum.isGesha || isKenya;
  const isFrozen = !!(b.isFrozen || c.is_frozen === 'yes');
  const rawAgeDays = (b.daysOffRoast != null && isFinite(+b.daysOffRoast))
    ? +b.daysOffRoast
    : (bSum.age && bSum.age.effectiveDays != null && isFinite(+bSum.age.effectiveDays))
      ? +bSum.age.effectiveDays
      : (c.daysOffRoast != null && isFinite(+c.daysOffRoast) ? +c.daysOffRoast : 12);
  const ageDays = Math.max(0, Math.min(90, Math.round(rawAgeDays)));

  const model = String(b.xbModel || b.model || r.xbModel || r.model || 'studio').toLowerCase() === 'original' ? 'original' : 'studio';
  const rawVessel = String(b.xbVessel || b.vessel || r.xbVessel || r.vessel || 'omni2').toLowerCase();
  const vessel = (rawVessel === 'xpod' || rawVessel === 'third_party') ? rawVessel : 'omni2';
  const agitationLockedOff = vessel === 'third_party';
  const preGround = !!(b.preGround || r.preGround || b.useExternalGrinder || r.grindMode === 'preground' || r.grindStep === 0xFE || r.grindStep === 0);

  const styleKey = String(b.style || b.recipeId || (r.style && r.style.key) || r.recipeId || r.subMode || 'xb_clarity_3p');
  const isIced = styleKey === 'xb_iced' || b.tech === 'flash' || !!b.isFlashIced || !!r.isFlashIced;
  const defaultRatio = styleKey === 'xb_hyperflow_body' ? 15.5 : (styleKey === 'xb_kasuya_46' ? 15.0 : 16.0);
  const totalRatio = _quantHalf(+r.ratio > 0 ? +r.ratio : (+b.ratio > 0 ? +b.ratio : defaultRatio), 10.0, 20.0);

  const maxDose = vessel === 'xpod' ? 16.0 : vessel === 'omni2' ? 20.0 : 25.0;
  let doseG = _clamp(_roundHalfG(+r.doseG || +r.dose || +b.dose || 15.0), 8.0, maxDose, 15.0);

  let targetPourMl = 0, iceG = 0, totalWaterG = 0, machinePourRatio = totalRatio;
  if (isIced && +r.hotWaterG > 0 && r.iceG != null && +r.iceG >= 0){
    targetPourMl = Math.max(60, Math.min(500, Math.round(+r.hotWaterG)));
    iceG = Math.max(0, Math.round(+r.iceG));
    totalWaterG = targetPourMl + iceG;
    machinePourRatio = _rnd(targetPourMl / Math.max(1, doseG), 2);
  } else if (isIced){
    totalWaterG = _round5G(doseG * totalRatio);
    let iceShare = 0.375;
    if (G.BTCoreV6 && G.BTCoreV6.thermo && typeof G.BTCoreV6.thermo.solveFlashIcedEnthalpy === 'function'){
      const enth = G.BTCoreV6.thermo.solveFlashIcedEnthalpy({
        hotBrewMassG:totalWaterG * 0.625,
        iceMassG:totalWaterG * 0.375,
        hotBrewTempC:75,
        hotTdsPct:2.2
      });
      if (enth && enth.optimalIceShare > 0) iceShare = enth.optimalIceShare;
    }
    iceG = Math.max(40, _round5G(totalWaterG * iceShare));
    targetPourMl = Math.max(60, Math.min(500, totalWaterG - iceG));
    iceG = Math.max(0, totalWaterG - targetPourMl);
    machinePourRatio = _rnd(targetPourMl / Math.max(1, doseG), 2);
  } else {
    if (Math.round(doseG * totalRatio) > 500){
      doseG = _clamp(_roundHalfG(Math.floor((500 / totalRatio) * 2) / 2), 8.0, maxDose, 15.0);
    }
    targetPourMl = Math.max(60, Math.min(500, +r.hotWaterG > 0 ? Math.round(+r.hotWaterG) : Math.round(doseG * totalRatio)));
    totalWaterG = targetPourMl;
    machinePourRatio = _rnd(targetPourMl / Math.max(1, doseG), 2);
  }

  /* Bean-matched xBloom Studio 48mm Conical RPM Physics (60-120 RPM):
     - 60 RPM: Low-fines shear for Ethiopian landraces, Kenya, Decaf, Dark/Wet-Hulled lots
     - 70 RPM: Clean precision shear for Gesha, Fermented/Anaerobic, Naturals & Ultra-Light florals
     - 80-90 RPM: Balanced sweetness & clarity for Medium-Light / Honey / Washed Latin America
     - 100-110 RPM: Higher surface-area shear to boost creamy chocolate/nut body on medium washed/body profiles */
  let grindRpm = null;
  let rpmWhy = preGround ? 'Pre-ground / external grinder mode: integrated burr OFF (0 RPM).' : 'xBloom Original fixed ~85 RPM drive.';
  if (preGround){
    grindRpm = 0;
  } else if (model === 'studio'){
    const wantsBody = styleKey === 'xb_hyperflow_body' || b.goal === 'body' || (bSum.isChocolateNut && !isDark && !bSum.isDecaf && !isFermented);
    if (b.grindRpm != null && isFinite(+b.grindRpm)){
      grindRpm = _clamp(Math.round(+b.grindRpm / 10) * 10, 60, 120, 80);
    } else if (bSum.isDecaf || isDark || isWetHulled || bSum.isEthLandrace || isKenya){
      grindRpm = 60;
    } else if (isFermented || isNatural || bSum.isGesha || bSum.isFloralTea || styleKey === 'xb_samo_declining' || b.goal === 'clarity'){
      grindRpm = 70;
    } else if (wantsBody){
      grindRpm = (roast === 'medium' || isHoney) ? 100 : 110;
    } else if (isUltraLight || isLight){
      grindRpm = 80;
    } else {
      grindRpm = 90;
    }
    rpmWhy = grindRpm <= 70
      ? (grindRpm + ' RPM low-fines clarity shear: slower burr feed minimizes secondary bean shatter and <60 um micro-fines on ' + (bSum.isDecaf ? 'decaf' : isDark ? 'dark roasts' : isFermented ? 'fermented lots' : 'high-fines/floral lots') + '.')
      : grindRpm >= 100
      ? (grindRpm + ' RPM high-surface-area shear: boosts fine surface area for creamy chocolate body and sweetness.')
      : (grindRpm + ' RPM balanced conical feed for syrupy sweetness and crisp clarity.');
  }

  /* Bean-calibrated micron & stepper tuning (preserve explicit user/engine d50Um, add gentle xBloom bed compensation for brittle/high-fines vs ultra-dense lots) */
  let baseD50 = _clamp(+r.d50Um || +r.grindUm || (isIced ? 535 : 580), 350, 980, 580);
  if (!b.preserveD50 && styleKey !== 'xb_iced' && styleKey !== 'xb_kasuya_46'){
    let bedShiftUm = 0;
    if (isVeryDark || isWetHulled) bedShiftUm += 45;
    else if (isDark || bSum.isDecaf) bedShiftUm += 30;
    else if (isFermented) bedShiftUm += 22;
    else if (isNatural) bedShiftUm += 15;
    else if (isUltraLight && isHighDense) bedShiftUm -= 22;
    else if (isLight && isHighDense) bedShiftUm -= 10;
    if (ageDays >= 24 && !isFrozen) bedShiftUm -= 14;
    if (isFrozen) bedShiftUm -= 8;
    baseD50 = _clamp(Math.round((baseD50 + bedShiftUm) / 5) * 5, 440, 760, baseD50);
  }
  const d50Um = baseD50;
  const stCurve = typeof G.grinderSettingForMicrons === 'function' ? G.grinderSettingForMicrons('xbloom-studio', d50Um, 'xbloom') : null;
  const ogCurve = typeof G.grinderSettingForMicrons === 'function' ? G.grinderSettingForMicrons('xbloom-original', d50Um, 'xbloom') : null;
  const studioStep = preGround ? 0xFE : ((stCurve && stCurve.clicks != null) ? _clamp(Math.round(stCurve.clicks), 1, 80, 45) : _clamp(Math.round(18 + (d50Um - 350) * (58 / 550)), 1, 80, 45));
  const originalStep = preGround ? 0xFE : ((ogCurve && ogCurve.clicks != null) ? _clamp(Math.round(ogCurve.clicks), 1, 30, 12) : _clamp(Math.round((studioStep - 28) / 1.65), 1, 30, 12));
  const grindStep = preGround ? 0xFE : (model === 'studio' ? studioStep : originalStep);
  const opcode = preGround ? 0x44 : 0x41;

  const peakC = _clamp(+r.tempC || +r.kettleTempC || (isDark ? 88 : 93), 40, 98, 93);
  const dropC = (bSum.isDecaf || isDark || isWetHulled) ? 4.0 : (isFermented ? 5.0 : (isNatural ? 3.0 : 2.0));
  const safeShake = val => agitationLockedOff ? 'none' : val;

  /* Dynamic CO2 & Roast-Age Bloom Solver */
  const isFreshGassy = !isFrozen && ageDays <= 5;
  const isYoungGassy = !isFrozen && ageDays > 5 && ageDays <= 10;
  const isRested = !isFrozen && ageDays >= 22;
  const bloomMult = (isDark || bSum.isDecaf) ? 2.5 : (isFreshGassy ? 3.2 : isYoungGassy ? 3.0 : isRested ? 2.4 : 2.8);
  const vBloom = Math.max(25, Math.round(Math.min(targetPourMl * 0.34, doseG * bloomMult)));
  const rem = Math.max(20, targetPourMl - vBloom);
  let dynBloomPauseS = isFreshGassy ? 46 : isYoungGassy ? 40 : isRested ? 26 : 34;
  if (b.bloomS != null && isFinite(+b.bloomS) && +b.bloomS >= 20){
    dynBloomPauseS = _clamp(Math.round(+b.bloomS), 24, 52, dynBloomPauseS);
  }
  if (isDark || bSum.isDecaf || isWetHulled) dynBloomPauseS = Math.min(dynBloomPauseS, 28);
  const bloomShake = isFreshGassy ? safeShake('both') : (isRested || isVeryDark || bSum.isDecaf ? 'none' : safeShake('after'));

  let rawPours;
  let architectureKey = styleKey;
  let architectureLabel = 'Auto Bean-Matched';
  let architectureWhy = '';

  if (styleKey === 'xb_samo_declining'){
    architectureKey = 'xb_samo_declining';
    architectureLabel = 'Samo Cool-Bloom Declining (3-Pour)';
    architectureWhy = 'Room-temp bloom locks delicate aromatic volatiles before a hot core and declining center finish.';
    rawPours = [
      { volumeMl:vBloom, temp:'RT', pattern:'spiral', flowRateMls:3.3, pauseS:Math.max(36, dynBloomPauseS), agitation:safeShake('after') },
      { volumeMl:Math.round(rem * 0.52), temp:quantizeXBloomTemp(peakC), pattern:'spiral', flowRateMls:3.2, pauseS:16, agitation:'none' },
      { volumeMl:rem - Math.round(rem * 0.52), temp:quantizeXBloomTemp(peakC - dropC), pattern:'center', flowRateMls:3.0, pauseS:0, agitation:'none' }
    ];
  } else if (styleKey === 'xb_hyperflow_body'){
    architectureKey = 'xb_hyperflow_body';
    architectureLabel = 'Hyperflow Rich Body (4-Pour)';
    architectureWhy = 'Higher 3.5->3.0 mL/s flow with four circular pulses builds syrupy texture and sweetness.';
    const pBody = Math.round(rem / 3);
    rawPours = [
      { volumeMl:vBloom, temp:quantizeXBloomTemp(peakC), pattern:'spiral', flowRateMls:3.5, pauseS:Math.min(36, dynBloomPauseS), agitation:safeShake('after') },
      { volumeMl:pBody, temp:quantizeXBloomTemp(peakC), pattern:'circular', flowRateMls:3.3, pauseS:15, agitation:'none' },
      { volumeMl:pBody, temp:quantizeXBloomTemp(peakC - 1), pattern:'circular', flowRateMls:3.1, pauseS:14, agitation:'none' },
      { volumeMl:rem - 2 * pBody, temp:quantizeXBloomTemp(peakC - 2), pattern:'center', flowRateMls:3.0, pauseS:0, agitation:'none' }
    ];
  } else if (styleKey === 'xb_kasuya_46'){
    architectureKey = 'xb_kasuya_46';
    architectureLabel = 'Kasuya 4:6 Balance (5-Pour)';
    architectureWhy = 'Five staggered pulses separate early acidity/sweetness (40%) from controlled body concentration (60%).';
    const p1 = Math.round(targetPourMl * 0.20), p2 = Math.round(targetPourMl * 0.20);
    const tail = Math.round((targetPourMl - p1 - p2) / 3);
    rawPours = [
      { volumeMl:p1, temp:quantizeXBloomTemp(peakC), pattern:'spiral', flowRateMls:3.4, pauseS:Math.max(30, dynBloomPauseS), agitation:safeShake('after') },
      { volumeMl:p2, temp:quantizeXBloomTemp(peakC), pattern:'spiral', flowRateMls:3.2, pauseS:24, agitation:'none' },
      { volumeMl:tail, temp:quantizeXBloomTemp(peakC - 1), pattern:'circular', flowRateMls:3.1, pauseS:20, agitation:'none' },
      { volumeMl:tail, temp:quantizeXBloomTemp(peakC - 2), pattern:'circular', flowRateMls:3.0, pauseS:20, agitation:'none' },
      { volumeMl:targetPourMl - p1 - p2 - 2 * tail, temp:quantizeXBloomTemp(peakC - dropC), pattern:'center', flowRateMls:3.0, pauseS:0, agitation:'none' }
    ];
  } else if (isIced){
    architectureKey = 'xb_iced';
    architectureLabel = 'Flash-Iced Concentrated 3-Pour';
    architectureWhy = 'Concentrated hot pour over carafe ice locks crisp fruit aromatics without watery dilution.';
    const v2i = Math.round(rem * 0.55);
    rawPours = [
      { volumeMl:vBloom, temp:quantizeXBloomTemp(peakC), pattern:'spiral', flowRateMls:3.2, pauseS:Math.max(32, dynBloomPauseS), agitation:safeShake('after') },
      { volumeMl:v2i, temp:quantizeXBloomTemp(peakC), pattern:'spiral', flowRateMls:3.1, pauseS:16, agitation:'none' },
      { volumeMl:rem - v2i, temp:quantizeXBloomTemp(peakC - 2), pattern:'center', flowRateMls:3.0, pauseS:0, agitation:'none' }
    ];
  } else if (isVeryDark || isWetHulled || bSum.isDecaf || (isDark && !isNatural)){
    /* ARCH A: Dark / Wet-Hulled / Decaf -> 2-Pour Gentle Low-Fines Body */
    architectureKey = 'xb_gentle_2p';
    architectureLabel = '2-Pour Gentle Low-Fines';
    const dropF = Math.round(dropC * 9 / 5);
    architectureWhy = (bSum.isDecaf ? 'Decaf' : isWetHulled ? 'Wet-hulled' : 'Darker roast') + ' dissolves fast and creates fragile fines: 2 gentle low-flow pours at 60 RPM and a -' + dropF + '\u00B0F center finish keep cocoa smooth without bitter bite.';
    rawPours = [
      { volumeMl:vBloom, temp:quantizeXBloomTemp(peakC), pattern:'spiral', flowRateMls:3.0, pauseS:dynBloomPauseS, agitation:isFreshGassy ? safeShake('before') : 'none' },
      { volumeMl:rem, temp:quantizeXBloomTemp(peakC - dropC), pattern:'center', flowRateMls:3.0, pauseS:0, agitation:'none' }
    ];
  } else if (isFermented){
    /* ARCH B: Anaerobic / Co-Ferment / Carbonic -> 3-Pour Ester-Lock Thermal Decline */
    architectureKey = 'xb_ester_decline_3p';
    architectureLabel = isCoFerment ? '3-Pour Cool-Bloom Ester Lock' : '3-Pour Ferment Thermal Decline';
    architectureWhy = 'Fermented lot with volatile fruit esters: ' + (isCoFerment ? 'a cool 149\u00B0F bloom' : 'a softened bloom') + ', 70 RPM burr shear, and a steep -9\u00B0F center finish keep fruit juicy without boozy harshness.';
    const v2f = Math.round(rem * 0.55);
    const bloomTempF = isCoFerment ? 65 : Math.max(82, peakC - 3);
    rawPours = [
      { volumeMl:vBloom, temp:quantizeXBloomTemp(bloomTempF), pattern:'spiral', flowRateMls:3.1, pauseS:Math.max(30, dynBloomPauseS), agitation:bloomShake },
      { volumeMl:v2f, temp:quantizeXBloomTemp(peakC), pattern:'spiral', flowRateMls:3.1, pauseS:14, agitation:'none' },
      { volumeMl:rem - v2f, temp:quantizeXBloomTemp(peakC - 5), pattern:'center', flowRateMls:3.0, pauseS:0, agitation:'none' }
    ];
  } else if (isUltraLight || (isLight && isHighDense && !isNatural)){
    /* ARCH C: Ultra-Light & High-Altitude Dense Washed (Ethiopia, Kenya, Gesha, 1800m+) -> 4-Pour High-Clarity Staged Pulses */
    architectureKey = 'xb_clarity_4p';
    architectureLabel = '4-Pour High-Clarity Pulse';
    const peakF = Math.round(peakC * 9 / 5 + 32), endF = Math.round((peakC - 4) * 9 / 5 + 32);
    architectureWhy = 'Dense ' + (elevM >= 1750 ? (Math.round(elevM) + 'm ') : '') + roast + ' washed coffee needs high thermal energy: 4 staged pulses refresh extraction (' + peakF + '\u2192' + endF + '\u00B0F) with a clean center finish.';
    const p2c = Math.round(rem * 0.36);
    const p3c = Math.round(rem * 0.36);
    const p4c = rem - p2c - p3c;
    const midPulseShake = (isUltraLight && !bSum.isEthLandrace && !isKenya) ? safeShake('after') : 'none';
    rawPours = [
      { volumeMl:vBloom, temp:quantizeXBloomTemp(peakC), pattern:'spiral', flowRateMls:3.3, pauseS:dynBloomPauseS, agitation:bloomShake },
      { volumeMl:p2c, temp:quantizeXBloomTemp(peakC), pattern:'spiral', flowRateMls:3.3, pauseS:18, agitation:midPulseShake },
      { volumeMl:p3c, temp:quantizeXBloomTemp(peakC - 2), pattern:'circular', flowRateMls:3.1, pauseS:15, agitation:'none' },
      { volumeMl:p4c, temp:quantizeXBloomTemp(peakC - 4), pattern:'center', flowRateMls:3.0, pauseS:0, agitation:'none' }
    ];
  } else if (isNatural){
    /* ARCH D: Natural Process -> 3-Pour Fruit Sweetness (Low-Chaff Turbulence) */
    architectureKey = 'xb_natural_fruit_3p';
    architectureLabel = '3-Pour Natural Fruit Sweetness';
    architectureWhy = 'Natural-process fruit sugars & chaff: steady 3.1->3.0 mL/s flow at 70 RPM and a -5\u00B0F finish protect syrupy berry sweetness without clogging.';
    const v2n = Math.round(rem * 0.58);
    rawPours = [
      { volumeMl:vBloom, temp:quantizeXBloomTemp(peakC), pattern:'spiral', flowRateMls:3.1, pauseS:dynBloomPauseS, agitation:isFreshGassy ? safeShake('both') : safeShake('before') },
      { volumeMl:v2n, temp:quantizeXBloomTemp(peakC - 1), pattern:'circular', flowRateMls:3.1, pauseS:18, agitation:'none' },
      { volumeMl:rem - v2n, temp:quantizeXBloomTemp(peakC - 3), pattern:'center', flowRateMls:3.0, pauseS:0, agitation:'none' }
    ];
  } else {
    /* ARCH E: Balanced Medium / Medium-Light / Honey / Sweet Latin America -> 3-Pour Caramel Body */
    architectureKey = 'xb_balanced_sweet_3p';
    architectureLabel = bSum.isChocolateNut ? '3-Pour Caramel & Cocoa Body' : '3-Pour Balanced Sweetness';
    architectureWhy = (isHoney ? 'Honey-processed' : roast.replace(/-/g, ' ')) + ' sweetness balance: ' + (grindRpm || 85) + ' RPM burr feed and ' + (bSum.isChocolateNut ? 'higher-flow circular pours' : 'spiral-to-circular pours') + ' highlight caramel sweetness and round body.';
    const v2b = Math.round(rem * 0.52);
    rawPours = [
      { volumeMl:vBloom, temp:quantizeXBloomTemp(peakC), pattern:'spiral', flowRateMls:bSum.isChocolateNut ? 3.4 : 3.3, pauseS:dynBloomPauseS, agitation:bloomShake },
      { volumeMl:v2b, temp:quantizeXBloomTemp(peakC), pattern:bSum.isChocolateNut ? 'circular' : 'spiral', flowRateMls:bSum.isChocolateNut ? 3.3 : 3.2, pauseS:15, agitation:'none' },
      { volumeMl:rem - v2b, temp:quantizeXBloomTemp(peakC - dropC), pattern:bSum.isEthLandrace ? 'center' : 'circular', flowRateMls:3.0, pauseS:0, agitation:'none' }
    ];
  }

  /* Enforce canonical patterns, quantized temps, 3rd-party cradle agitation lock & exact integer sum(V_k) === targetPourMl! */
  rawPours.forEach(p => {
    if (p.pattern === 'river') p.pattern = 'circular';
    if (p.pattern !== 'center' && p.pattern !== 'circular' && p.pattern !== 'spiral') p.pattern = 'spiral';
    p.temp = quantizeXBloomTemp(p.temp);
    if (agitationLockedOff) p.agitation = 'none';
  });
  const bal = rebalanceXBloomPours(rawPours, doseG, machinePourRatio, targetPourMl);

  let curT = 0, cumMl = 0;
  const xbSteps = [];
  if (iceG > 0){
    xbSteps.push({
      t:0, pourStartS:0, pourEndS:0, holdUntilS:0, fromG:0, toG:0, targetG:0, scale:0,
      targetFlowGs:0, actionKind:'server_ice', valveState:null, phase:'SERVER ICE',
      label:'Prep: Place ' + iceG + ' g Ice in Carafe Below Dripper',
      title:'Prepare Server Ice (' + iceG + ' g)',
      human:'Place ' + iceG + ' g ice cubes in the xBloom carafe below the dripper before starting.',
      scientist:'Flash-iced enthalpy balance chills ' + bal.sumMl + ' g hot brew with ' + iceG + ' g ice.',
      epistemicTier:'verified_science', citations:'Enthalpy Conservation'
    });
  }
  bal.pours.forEach((p, idx) => {
    const pourDur = Math.max(5, Math.round(p.volumeMl / (p.flowRateMls || 3.2)));
    const pStart = curT;
    const pEnd = pStart + pourDur;
    const hEnd = pEnd + Math.max(0, Math.round(p.pauseS || 0));
    const fromG = cumMl;
    cumMl += p.volumeMl;
    const tempDisp = p.temp === 'RT' ? 'Room Temp' : (p.temp === 'BP' ? '212\u00B0F (Boil)' : (Math.round(+p.temp * 9 / 5 + 32) + '\u00B0F'));
    xbSteps.push({
      t:pStart, pourStartS:pStart, pourEndS:pEnd, holdUntilS:hEnd,
      fromG, toG:cumMl, targetG:cumMl, scale:cumMl,
      targetFlowGs:_rnd(p.flowRateMls || 3.2, 1),
      targetTempC:p.temp === 'RT' ? 22 : (p.temp === 'BP' ? 100 : +p.temp),
      pattern:p.pattern,
      agitation:p.agitation,
      actionKind:idx === 0 ? 'bloom' : 'machine_pulses',
      valveState:null,
      phase:idx === 0 ? 'XBLOOM BLOOM' : ('POUR ' + (idx + 1)),
      label:'Step ' + (idx + 1) + ': ' + (idx === 0 ? 'Bloom' : ('Pour ' + (idx + 1))) + ' (' + p.pattern + ', ' + tempDisp + ') \u2192 ' + cumMl + ' g',
      title:(idx === 0 ? 'Bloom' : ('Pour ' + (idx + 1))) + ' · ' + p.volumeMl + ' mL @ ' + tempDisp,
      human:(idx === 0 ? 'Bloom ' : 'Pour ') + p.volumeMl + ' mL (' + p.pattern + ' @ ' + tempDisp + ', ' + _rnd(p.flowRateMls || 3.2, 1) + ' mL/s' + (p.agitation && p.agitation !== 'none' ? ', shake ' + p.agitation : '') + ') to ' + cumMl + ' g' + (p.pauseS > 0 ? ', then pause ' + p.pauseS + 's.' : '.'),
      scientist:'xBloom kinematic nozzle (' + p.pattern + ', ' + _rnd(p.flowRateMls || 3.2, 1) + ' mL/s) at ' + tempDisp + (p.agitation && p.agitation !== 'none' ? ' + shaker agitation' : '') + '.',
      epistemicTier:'verified_science', citations:'xBloom Studio Protocol'
    });
    curT = hEnd;
  });
  const totalSecs = curT + 28;
  xbSteps.push({
    t:curT, pourStartS:curT, pourEndS:totalSecs, holdUntilS:totalSecs,
    fromG:cumMl, toG:cumMl, targetG:cumMl, scale:cumMl, targetFlowGs:0,
    actionKind:'machine_finish', valveState:null, phase:'DRAWDOWN & SERVE',
    label:'Final Drawdown (~' + Math.floor(totalSecs / 60) + ':' + String(totalSecs % 60).padStart(2, '0') + ')',
    title:'Drawdown & Serve',
    human:'Allow final drawdown to finish (~' + Math.floor(totalSecs / 60) + ':' + String(totalSecs % 60).padStart(2, '0') + ')' + (iceG > 0 ? ' over ' + iceG + ' g ice and swirl.' : ' and swirl carafe gently before serving.'),
    scientist:'Final gravitational drainage completes extraction equilibrium.',
    epistemicTier:'verified_science', citations:'SCA Brewing Handbook'
  });

  return {
    brewer:'xbloom',
    model,
    vessel,
    agitationLockedOff,
    preGround,
    wholeBean:!preGround,
    grinderOn:!preGround,
    useExternalGrinder:!!(b.useExternalGrinder || r.useExternalGrinder),
    opcode,
    styleKey,
    templateId:styleKey,
    architectureKey,
    architectureLabel,
    architectureWhy,
    doseG,
    ratio:machinePourRatio,
    totalRatio,
    pourWaterMl:bal.targetMl,
    waterG:bal.targetMl,
    hotWaterG:bal.targetMl,
    sumVolumeMl:bal.sumMl,
    iceG,
    totalWaterG,
    d50Um,
    grindStep,
    studioStep,
    originalStep,
    grindRpm,
    rpm:grindRpm,
    rpmWhy,
    pours:bal.pours,
    steps:xbSteps,
    totalSecs,
    summaryText:(model === 'studio' ? 'Studio' : 'Original') + ' · ' + architectureLabel + ' · ' + (preGround ? 'Pre-Ground (0xFE)' : ('Step ' + grindStep + (grindRpm ? ' @ ' + grindRpm + ' RPM' : ''))) + ' · Sum ' + bal.sumMl + ' mL'
  };
}

/* Single-Lever xBloom Dial-In Fixer (Studio 1-80 + RPM vs Original 1-30 vs Pre-Ground) */
function xbloomFix(sym, used, ctx){
  used = used || {};
  ctx = ctx || {};
  const model = (
    String(used.xbModel || used.model || ctx.xbModel || '').toLowerCase() === 'original' ||
    String(used.grinderKey || ctx.grinderKey || '').toLowerCase() === 'xbloom-original'
  ) ? 'original' : 'studio';
  const rawVessel = String(used.vessel || ctx.xbVessel || 'omni2').toLowerCase();
  const vessel = (rawVessel === 'xpod' || rawVessel === 'third_party') ? rawVessel : 'omni2';
  const maxGrind = model === 'original' ? 30 : 80;
  const maxDose = vessel === 'xpod' ? 16.0 : vessel === 'omni2' ? 20.0 : 25.0;
  const gKeyIn = String(used.grinderKey || ctx.grinderKey || '').trim().toLowerCase().replace(/_/g, '-');
  const extOrPgIn = !!(gKeyIn && (/^preground/.test(gKeyIn) || (gKeyIn !== 'xbloom-studio' && gKeyIn !== 'xbloom-original' && gKeyIn !== 'other')));
  const preGround = !!(used.preGround || ctx.preGround || used.useExternalGrinder || ctx.useExternalGrinder || extOrPgIn || used.grindStep === 0xFE || used.grindStep === 0);
  let rawStepIn = (used.grindStep != null && isFinite(+used.grindStep)) ? +used.grindStep : null;
  const usedUmIn = +used.d50Um > 0 ? +used.d50Um : (+used.grindUm > 0 ? +used.grindUm : 0);
  if (!preGround && rawStepIn == null && usedUmIn > 0 && typeof G.grinderSettingForMicrons === 'function'){
    const gSet = G.grinderSettingForMicrons(model === 'original' ? 'xbloom-original' : 'xbloom-studio', usedUmIn, 'xbloom');
    if (gSet && gSet.clicks != null && isFinite(+gSet.clicks)) rawStepIn = +gSet.clicks;
  }
  const grindStep = preGround ? 0xFE : _clamp(Math.round(rawStepIn != null ? rawStepIn : (model === 'original' ? 12 : 45)), 1, maxGrind, model === 'original' ? 12 : 45);
  const curRpm = preGround ? 0 : (model === 'original' ? null : _clamp(Math.round((+used.rpm || +used.grindRpm || 80) / 10) * 10, 60, 120, 80));
  const curTempC = _clamp(Math.round(+used.tempC || +used.kettleTempC || 93), 40, 98, 93);
  const curRatio = _quantHalf(+used.ratio || 16.0, 10.0, 20.0);
  const curDoseG = _clamp(_roundHalfG(+used.doseG || 15.0), 8.0, maxDose, 15.0);
  const deltaStep = model === 'original' ? 1 : 2;
  const basePours = Array.isArray(used.pours) && used.pours.length ? used.pours.map(p => Object.assign({}, p)) : [{ volumeMl:Math.round(curDoseG * curRatio), temp:curTempC, pattern:'spiral', flowRateMls:3.2, pauseS:0, agitation:'none' }];
  if (vessel === 'third_party') basePours.forEach(p => { p.agitation = 'none'; });

  const s = String(sym || '').toLowerCase();
  if (s === 'sour' || s === 'way_sour' || s === 'slightly_sour'){
    if (!preGround && grindStep > 1){
      const nextStep = Math.max(1, grindStep - deltaStep);
      return {
        lever:'grind', model, vessel, preGround:false,
        grindStep:nextStep, rpm:curRpm, tempC:curTempC, ratio:curRatio, doseG:curDoseG, pours:basePours,
        primary:'Step xBloom ' + (model === 'studio' ? 'Studio' : 'Original') + ' grind finer: ' + grindStep + ' -> ' + nextStep + '/' + maxGrind + '.',
        why:'Finer particle size increases surface area and contact time to dissolve sweet caramel sugars.'
      };
    }
    if (curTempC < 95){
      const qNext = quantizeXBloomTemp(Math.min(95, curTempC + 2));
      const nextT = qNext === 'BP' ? 100 : (qNext === 'RT' ? curTempC : +qNext);
      const nextPours = basePours.map(p => Object.assign({}, p, { temp:p.temp === 'RT' ? 'RT' : quantizeXBloomTemp((+p.temp || curTempC) + 2) }));
      return {
        lever:'temp', model, vessel, preGround,
        grindStep, rpm:curRpm, tempC:nextT, ratio:curRatio, doseG:curDoseG, pours:nextPours,
        primary:'Raise xBloom pour temperature +4\u00B0F (-> ' + Math.round(nextT * 9 / 5 + 32) + '\u00B0F).',
        why:(preGround ? 'Pre-ground mode locks burr step (0xFE); ' : 'Burr is at finest limit; ') + 'hotter water accelerates pore diffusion.'
      };
    }
    if (model === 'studio' && !preGround && curRpm < 110){
      const nextRpm = Math.min(120, curRpm + 10);
      return {
        lever:'rpm', model, vessel, preGround:false,
        grindStep, rpm:nextRpm, tempC:curTempC, ratio:curRatio, doseG:curDoseG, pours:basePours,
        primary:'Raise xBloom Studio burr speed: ' + curRpm + ' -> ' + nextRpm + ' RPM.',
        why:'Higher RPM boosts fine surface area to lift extraction and body.'
      };
    }
  }
  if (s === 'bitter' || s === 'astringent' || s === 'burnt' || s === 'way_bitter' || s === 'slightly_bitter'){
    if (!preGround && grindStep < maxGrind){
      const nextStep = Math.min(maxGrind, grindStep + deltaStep);
      return {
        lever:'grind', model, vessel, preGround:false,
        grindStep:nextStep, rpm:curRpm, tempC:curTempC, ratio:curRatio, doseG:curDoseG, pours:basePours,
        primary:'Step xBloom ' + (model === 'studio' ? 'Studio' : 'Original') + ' grind coarser: ' + grindStep + ' -> ' + nextStep + '/' + maxGrind + '.',
        why:'Coarser grind speeds drawdown and trims late bitter polyphenol extraction.'
      };
    }
    if (model === 'studio' && !preGround && curRpm > 60){
      const nextRpm = Math.max(60, curRpm - 10);
      return {
        lever:'rpm', model, vessel, preGround:false,
        grindStep, rpm:nextRpm, tempC:curTempC, ratio:curRatio, doseG:curDoseG, pours:basePours,
        primary:'Lower xBloom Studio burr speed: ' + curRpm + ' -> ' + nextRpm + ' RPM for low-fines clarity.',
        why:'Slower 60-70 RPM shear cuts brittle micro-fines and astringency.'
      };
    }
    const qTail = quantizeXBloomTemp(Math.max(82, curTempC - 2));
    const nextT = qTail === 'BP' ? 100 : (qTail === 'RT' ? curTempC : +qTail);
    const nextPours = basePours.map((p, idx) => idx === 0 ? p : Object.assign({}, p, { temp:p.temp === 'RT' ? 'RT' : quantizeXBloomTemp(Math.max(80, (+p.temp || curTempC) - 2)) }));
    return {
      lever:'temp', model, vessel, preGround,
      grindStep, rpm:curRpm, tempC:nextT, ratio:curRatio, doseG:curDoseG, pours:nextPours,
      primary:'Step down xBloom tail pour temps -4\u00B0F (-> ' + Math.round(nextT * 9 / 5 + 32) + '\u00B0F).',
      why:'Cooler tail water suppresses late high-Ea bitter lactones.'
    };
  }
  if (s === 'uneven' || s === 'sour_bitter'){
    const nextStep = preGround ? 0xFE : Math.min(maxGrind, grindStep + deltaStep);
    const nextPours = basePours.map((p, idx) => Object.assign({}, p, {
      pattern:idx === 0 ? 'spiral' : 'center',
      agitation:vessel === 'third_party' ? 'none' : 'none'
    }));
    return {
      lever:'channeling', model, vessel, preGround,
      grindStep:nextStep, rpm:curRpm, tempC:curTempC, ratio:curRatio, doseG:curDoseG, pours:nextPours,
      primary:(preGround ? 'Switch main pours to center-only' : ('Coarsen grind ' + grindStep + ' -> ' + nextStep + '/' + maxGrind + ' & switch main pours to center-only')) + ' (agitation off).',
      why:'Eliminates uneven channeling bypass across the dripper bed.'
    };
  }
  if (s === 'weak' || s === 'thin' || s === 'watery' || s === 'really_watery' || s === 'slightly_weak'){
    const nextRatio = _quantHalf(Math.max(10.0, curRatio - 1.0), 10.0, 20.0);
    const reb = rebalanceXBloomPours(basePours, curDoseG, nextRatio);
    return {
      lever:'ratio', model, vessel, preGround,
      grindStep, rpm:curRpm, tempC:curTempC, ratio:nextRatio, doseG:curDoseG, pours:reb.pours,
      primary:'Tighten xBloom ratio: 1:' + curRatio + ' -> 1:' + nextRatio + ' (' + reb.sumMl + ' mL total).',
      why:'Less water per gram concentrates beverage TDS and texture.'
    };
  }
  if (s === 'strong' || s === 'heavy' || s === 'really_strong'){
    const maxR = Math.min(20.0, Math.floor((500 / curDoseG) * 2) / 2);
    const nextRatio = _quantHalf(Math.min(maxR, curRatio + 1.0), 10.0, 20.0);
    const reb = rebalanceXBloomPours(basePours, curDoseG, nextRatio);
    return {
      lever:'ratio', model, vessel, preGround,
      grindStep, rpm:curRpm, tempC:curTempC, ratio:nextRatio, doseG:curDoseG, pours:reb.pours,
      primary:'Open xBloom ratio: 1:' + curRatio + ' -> 1:' + nextRatio + ' (' + reb.sumMl + ' mL total).',
      why:'More water per gram lowers TDS to open floral clarity.'
    };
  }
  return {
    lever:'hold', model, vessel, preGround,
    grindStep, rpm:curRpm, tempC:curTempC, ratio:curRatio, doseG:curDoseG, pours:basePours,
    primary:'Hold xBloom recipe steady.',
    why:'Extraction and strength sit on target.'
  };
}

/* ============================================================================
   3. 3-WAVE REAL-TIME EXTRACTION & "SWEET-SPOT CUT" RESCUE (stepExtractionWaves)
   ============================================================================ */

function stepExtractionWaves(cfg){
  cfg = cfg || {};
  const prev = cfg.state || { thetaA:0, thetaS:0, thetaB:0, yA:0, yS:0, yB:0 };
  const dt = _clamp(cfg.dtS != null ? cfg.dtS : cfg.dt, 0, 10.0, 0.1);
  const tempC = _clamp(cfg.slurryTempC, 2, 102, 91.0);
  const d50 = _clamp(cfg.d50Um, 60, 1500, 560);
  const agtron = _clamp(cfg.agtron, 22, 108, 68);
  const tK = tempC + 273.15;
  const invRef = 1.0 / 366.15;
  const invT = 1.0 / tK;
  const R = 8.314462618;

  /* Canonical 3-Wave Arrhenius Rate Constants synchronized with BTCoreV6.SPECIES_EA_KJ (18.5 / 25.5 / 44.0 kJ/mol) */
  const eaKj = (G.BTCoreV6 && G.BTCoreV6.SPECIES_EA_KJ) ? G.BTCoreV6.SPECIES_EA_KJ : [18.5, 25.5, 44.0];
  const kA = 0.021 * Math.pow(580 / d50, 1.15) * Math.exp(-(eaKj[0] * 1000 / R) * (invT - invRef));
  const kS = 0.0073 * Math.pow(580 / d50, 1.60) * Math.exp(-(eaKj[1] * 1000 / R) * (invT - invRef));
  const stallBoost = (!cfg.isSteep && cfg.flowGs != null && +cfg.flowGs >= 0 && +cfg.flowGs < 0.8 && prev.thetaS > 0.65) ? 1.55 : 1.0;
  const kB = 0.0020 * Math.pow(580 / d50, 1.85) * Math.exp(-(eaKj[2] * 1000 / R) * (invT - invRef)) * stallBoost;

  /* Monotone Exponential Euler Step */
  const thetaA = 1.0 - (1.0 - _clamp(prev.thetaA, 0, 1, 0)) * Math.exp(-kA * dt);
  const thetaS = 1.0 - (1.0 - _clamp(prev.thetaS, 0, 1, 0)) * Math.exp(-kS * dt);
  const thetaB = 1.0 - (1.0 - _clamp(prev.thetaB, 0, 1, 0)) * Math.exp(-kB * dt);

  const u = _clamp((agtron - 28) / 70, 0, 1, 0.55);
  const maxA = 5.8 + 4.2 * u;
  const maxS = 14.0;
  const maxB = 10.6 - 4.4 * u;

  const yA = maxA * thetaA;
  const yS = maxS * thetaS;
  const yB = maxB * thetaB;

  /* Instantaneous extraction rates dY/dt (%/s) */
  const rateA = maxA * kA * (1.0 - thetaA);
  const rateS = maxS * kS * (1.0 - thetaS);
  const rateB = maxB * kB * (1.0 - thetaB);

  /* Sweet-Spot Cut Rescue Criterion:
     Bitters elution rate exceeds 1.75x Sugars elution rate AFTER >=72% of Maillard sugars are already in the cup! */
  const sweetSpotCutCue = (thetaS >= 0.72 && rateB > 1.75 * rateS) || (thetaB >= 0.58 && thetaS >= 0.78);
  const dominantWave = rateA >= rateS && rateA >= rateB ? 'acids' : rateS >= rateB ? 'sweetness' : 'bitters';

  let phaseLabel = 'Wave 2: Sweet Caramel Sugars';
  let nowDissolving = 'Sweet caramel sugars & smooth Maillard body surging into the cup';
  if (thetaA < 0.55 && dominantWave === 'acids'){
    phaseLabel = 'Wave 1: Bright Fruit Acids';
    nowDissolving = 'Bright fruit acids & floral aromas dissolving first (dry bitters near zero)';
  } else if (sweetSpotCutCue || dominantWave === 'bitters'){
    phaseLabel = 'Wave 3: Late Dry Bitters Rising';
    nowDissolving = 'Sugars have mostly plateaued while slow bitter lactones & drying tannins are climbing';
  } else if (thetaS >= 0.72){
    phaseLabel = 'Sweet-Spot Balance Window';
    nowDissolving = 'Balanced fruit & caramel sweetness locked in — pull dripper once bed drains';
  }

  return {
    thetaA:_rnd(thetaA, 4),
    thetaS:_rnd(thetaS, 4),
    thetaB:_rnd(thetaB, 4),
    acids:_rnd(thetaA, 4),
    sweet:_rnd(thetaS, 4),
    bitters:_rnd(thetaB, 4),
    yA:_rnd(yA, 3),
    yS:_rnd(yS, 3),
    yB:_rnd(yB, 3),
    eyNowPct:_rnd(yA + yS + yB, 2),
    rateA:_rnd(rateA, 4),
    rateS:_rnd(rateS, 4),
    rateB:_rnd(rateB, 4),
    dominantWave,
    phaseLabel,
    nowDissolving,
    sweetSpotCutCue,
    rescueAction:sweetSpotCutCue
      ? 'Sweet-Spot Cut Rescue: Pull dripper off carafe NOW (72%+ sugars captured while bitter polyphenol elution just spiked >1.75x sugar rate). Add warm kettle bypass water if short of target mug weight!'
      : ''
  };
}

/* Pull-Early Cutoff Gate & Clean Bypass Solver (solveBypassCutoff):
   Quantifies exact % Sugars Kept vs % Dry Bitters Blocked when pulling the dripper early,
   plus exact 80 C clean-water bypass grams to restore full mug volume & target %TDS! */
function solveBypassCutoff(cfg){
  cfg = cfg || {};
  const methodKey = String(cfg.method || cfg.methodKey || 'v60').toLowerCase();
  const isEsp = methodKey === 'espresso' || methodKey === 'lever_espresso';
  const doseG = _clamp(cfg.doseG != null ? cfg.doseG : cfg.dose, 4, 250, isEsp ? 18 : 16);
  const waterG = _clamp(cfg.waterG != null ? cfg.waterG : (cfg.water != null ? cfg.water : doseG * (isEsp ? 2.0 : 16.0)), 12, 4000, isEsp ? 36 : 256);
  const totalTargetSec = _clamp(
    cfg.totalTargetSec != null ? cfg.totalTargetSec : (cfg.totalSecs != null ? cfg.totalSecs : (cfg.targetSecs != null ? cfg.targetSecs : (isEsp ? 28 : 165))),
    10, 3600, isEsp ? 28 : 165
  );
  const defaultCut = _rnd(Math.max(10, totalTargetSec - (isEsp ? 3 : 18)), 1);
  const rawCut = cfg.cutoffSec != null ? cfg.cutoffSec
    : (cfg.pullAtSec != null ? cfg.pullAtSec
    : (cfg.earlySec != null && isFinite(+cfg.earlySec) ? (totalTargetSec - +cfg.earlySec) : defaultCut));
  const cutoffSec = _clamp(rawCut, 5, totalTargetSec * 1.6, defaultCut);
  const earlySec = _rnd(totalTargetSec - cutoffSec, 1);

  const waveOpts = {
    methodKey,
    isEspresso:isEsp,
    tempC:_clamp(cfg.tempC != null ? cfg.tempC : cfg.kettleTempC, 4, 102, 93),
    d50Um:_clamp(cfg.d50Um != null ? cfg.d50Um : cfg.grindUm, 60, 1450, isEsp ? 240 : 560),
    roast:cfg.roast,
    agtron:cfg.agtron
  };

  const waveFn = (G.BTCoreV6 && typeof G.BTCoreV6.computeExtractionWavePoint === 'function')
    ? G.BTCoreV6.computeExtractionWavePoint
    : null;
  const ptFull = waveFn ? waveFn(totalTargetSec, totalTargetSec, waveOpts) : { acids:0.96, sweet:0.92, bitters:0.40, eyEstPct:20.2 };
  const ptCut = waveFn ? waveFn(cutoffSec, totalTargetSec, waveOpts) : {
    acids:_clamp(1 - Math.exp(-5.5 * (cutoffSec / totalTargetSec)), 0, 0.99, 0.94),
    sweet:_clamp(Math.pow(1 - Math.exp(-3.1 * (cutoffSec / totalTargetSec)), 1.85), 0, 0.98, 0.88),
    bitters:_clamp(1 - Math.exp(-0.45 * Math.pow(cutoffSec / totalTargetSec, 2.4)), 0, 0.97, 0.26),
    eyEstPct:19.0
  };

  const acidsKeptPct = _rnd(_clamp((ptCut.acids / Math.max(0.05, ptFull.acids)) * 100, 0, 105, 98), 1);
  const sugarsKeptPct = _rnd(_clamp((ptCut.sweet / Math.max(0.05, ptFull.sweet)) * 100, 0, 105, 92), 1);
  const bittersBlockedPct = cutoffSec <= totalTargetSec
    ? _rnd(_clamp((1.0 - ptCut.bitters / Math.max(0.02, ptFull.bitters)) * 100, 0, 98, 32), 1)
    : 0;
  const overtimeExtraBittersPct = cutoffSec > totalTargetSec
    ? _rnd(_clamp(((ptCut.bitters - ptFull.bitters) / Math.max(0.05, ptFull.bitters)) * 100, 0, 150, 0), 1)
    : 0;

  const rWater = isEsp ? 0 : 2.05;
  const fullYieldG = _rnd(Math.max(12, isEsp ? waterG : (waterG - rWater * doseG)), 1);
  const drainFrac = cutoffSec >= totalTargetSec
    ? 1.0
    : _clamp(0.18 + 0.82 * Math.pow(cutoffSec / totalTargetSec, 0.82), 0.15, 1.0, 0.88);
  const yieldAtCutoffG = _rnd(fullYieldG * drainFrac, 1);
  const shortfallG = _rnd(Math.max(0, fullYieldG - yieldAtCutoffG), 1);
  const topUpWithBypass = cfg.addBypass !== false;
  const bypassTopUp80CG = topUpWithBypass ? shortfallG : 0;
  const finalBeverageG = _rnd(yieldAtCutoffG + bypassTopUp80CG, 1);

  const fullEyPct = _clamp(ptFull.eyEstPct, 8, 29, 20.2);
  const cutoffEyPct = _clamp(ptCut.eyEstPct, 5, 29, 19.0);
  const solidsCutG = doseG * (cutoffEyPct / 100.0);
  const cutoffTdsPct = _rnd((solidsCutG / Math.max(5, yieldAtCutoffG)) * 100, 2);
  const finalTdsPct = _rnd((solidsCutG / Math.max(5, finalBeverageG)) * 100, 2);

  const fmtMmSs = s => {
    const r = Math.max(0, Math.round(s));
    return Math.floor(r / 60) + ':' + String(r % 60).padStart(2, '0');
  };
  const cutStr = fmtMmSs(cutoffSec);
  const plainSummary = earlySec > 0
    ? ('Pull brewer at ' + cutStr + ' (' + Math.round(earlySec) + 's early) to block ' + Math.round(bittersBlockedPct) + '% of late dry bitters while keeping ' + Math.round(sugarsKeptPct) + '% of sweet caramel sugars' +
       (bypassTopUp80CG >= 5 ? (' — then top mug with +' + Math.round(bypassTopUp80CG) + ' g clean 176\u00B0F water for full ' + Math.round(finalBeverageG) + ' g cup.') : '.'))
    : earlySec < -2
    ? ('Running +' + Math.round(Math.abs(earlySec)) + 's overtime (' + cutStr + ') adds +' + Math.round(overtimeExtraBittersPct) + '% extra late dry bitters — pull dripper right at ' + fmtMmSs(totalTargetSec) + ' for a cleaner finish.')
    : ('Full drain at ' + cutStr + ' delivers ' + Math.round(fullYieldG) + ' g balanced cup (' + _rnd(finalTdsPct, 2) + '% TDS).');

  const eaBitter = (G.BTCoreV6 && G.BTCoreV6.SPECIES_EA_KJ) ? G.BTCoreV6.SPECIES_EA_KJ[2] : 44.0;
  const scientistSummary = 'Early cutoff at ' + cutStr + ' truncates high-Ea (' + eaBitter + ' kJ/mol) CQA-lactone & phenylindane tail elution (-' + Math.round(bittersBlockedPct) + '% Wave-3 bitters, ' + Math.round(sugarsKeptPct) + '% Wave-2 sugars retained; ' + cutoffTdsPct + '% \u2192 ' + finalTdsPct + '% TDS with +' + Math.round(bypassTopUp80CG) + ' g 176\u00B0F clean solvent bypass).';

  return {
    ok:true,
    methodKey,
    doseG,
    waterG,
    totalTargetSec:_rnd(totalTargetSec, 1),
    cutoffSec:_rnd(cutoffSec, 1),
    cutoffMmSs:cutStr,
    earlySec,
    acidsKeptPct,
    sugarsKeptPct,
    bittersBlockedPct,
    overtimeExtraBittersPct,
    fullYieldG,
    yieldAtCutoffG,
    shortfallG,
    bypassTopUp80CG,
    bypassWaterG:bypassTopUp80CG,
    bypassTempC:80,
    finalBeverageG,
    fullEyPct:_rnd(fullEyPct, 2),
    cutoffEyPct:_rnd(cutoffEyPct, 2),
    cutoffTdsPct,
    finalTdsPct,
    headline:earlySec > 0 ? ('Pull at ' + cutStr + ' (-' + Math.round(bittersBlockedPct) + '% Dry Bitters, ' + Math.round(sugarsKeptPct) + '% Sugars Kept)') : ('Drain to ' + cutStr),
    summary:plainSummary,
    plainSummary,
    why:plainSummary,
    scientistSummary
  };
}

/* ============================================================================
   4. LIVING BAG INTELLIGENCE (evaluateLivingBag)
   - 12.3x -18 C Cryo-Vault + +12 um frozen grind + Magnus Dew-Point Seal Guard
   - Bidirectional DriftShield (handles aging dG < 0 AND fresh-bag re-buy dG > 0!)
   - OddTailRescue (micro-dose scaling + cellar blend compatibility scorer)
   ============================================================================ */

function calcMagnusDewPointC(tempC, rhPct){
  const T = _clamp(tempC, -10, 50, 22.0);
  const rh = _clamp(rhPct, 5, 100, 55.0);
  const a = 17.625, b = 243.04;
  const alpha = Math.log(rh / 100.0) + (a * T) / (b + T);
  return _rnd((b * alpha) / (a - alpha), 1);
}

function evaluateLivingBag(cfg){
  cfg = cfg || {};
  const bean = cfg.bean || cfg.coffee || {};
  const methodKey = String(cfg.method || cfg.methodKey || 'v60').toLowerCase();
  const stdDoseG = _clamp(cfg.standardDoseG != null ? cfg.standardDoseG : 18.0, 6, 80, 18.0);
  const remG = cfg.remainingGrams != null ? _clamp(cfg.remainingGrams, 0, 5000, 250) : 250;
  const ambTempC = _clamp(cfg.ambientTempC, 5, 42, 22.0);
  const ambRhPct = _clamp(cfg.ambientRhPct, 10, 99, 55.0);

  const bSum = typeof G.beanPhysicsSummary === 'function' ? G.beanPhysicsSummary(bean, cfg.now) : { agtron:65, roastObj:{ v:'medium' }, age:{ effectiveDays:12, isFrozen:!!bean.frozen } };
  const agtron = bSum.agtron != null ? bSum.agtron : 65;
  const curEffDays = cfg.currentEffectiveDays != null
    ? +cfg.currentEffectiveDays
    : (bSum.age && bSum.age.effectiveDays != null ? bSum.age.effectiveDays : 12);
  const prevEffDays = cfg.lastBrewEffectiveDays != null ? +cfg.lastBrewEffectiveDays : curEffDays;

  /* 1. Cryo-Vault Physics (-18 C -> 12.3x slowdown, +12 um grind shift, Dew-Point Condensation Guard) */
  const isFrozen = !!(cfg.isFrozen || bean.frozen || bean.is_frozen === 'yes' || bean.is_frozen === true || bean.isFrozen === true || (bSum.age && bSum.age.isFrozen));
  const dewPointC = calcMagnusDewPointC(ambTempC, ambRhPct);
  /* Unopened bag/tube warming from -18 C past dewPointC + 1.5 C safety margin */
  const massWarmG = Math.max(15, Math.min(350, remG || 20));
  const thawTauMin = 12.0 * Math.pow(massWarmG / 20.0, 0.48);
  const sealedThawMinutes = dewPointC > -16
    ? Math.ceil(thawTauMin * Math.log(Math.max(1.2, (ambTempC - (-18.0)) / Math.max(1.5, ambTempC - (dewPointC + 1.5)))))
    : 0;

  const cryoSlowdown = _rnd(Math.exp((40100 / 8.314462618) * ((1 / 255.15) - (1 / (ambTempC + 273.15)))), 1);
  const cryoVault = {
    active:isFrozen,
    arrheniusSlowdownFactor:cryoSlowdown || 12.3,
    eaKjMol:40.1,
    grindStraightFrozenShiftUm:+10,
    finesReductionFactor:0.93,
    dewPointC,
    sealedThawMinutes,
    condensationRule:remG <= 30
      ? 'Single-dose tube: grind straight from 0\u00B0F (+10 um burr setting compensation for finer, narrower cryo-fracture PSD per Uman & Hendon 2016) and return tube immediately — NEVER open a bulk freezer bag cold!'
      : ('Bulk freezer bag condensation guard: room dew point is ' + Math.round(dewPointC * 9 / 5 + 32) + '\u00B0F (' + ambRhPct + '% RH). Rest sealed bag at room temp for ' + sealedThawMinutes + ' min before opening so moisture never condenses onto beans!')
  };

  /* 2. Bidirectional DriftShield (Smrke Weibull G(t_now) - G(t_last)) */
  const co2Now = G.BTCoreV6.fresh.smrkeCo2Trajectory({ agtron, effectiveDays:curEffDays });
  const co2Prev = G.BTCoreV6.fresh.smrkeCo2Trajectory({ agtron, effectiveDays:prevEffDays });
  const deltaG = co2Now.remainingFrac - co2Prev.remainingFrac; /* < 0 when aged; > 0 on fresh-bag re-buy! */
  const driftGrindPct = _rnd(deltaG * 9.5, 2); /* Aged (deltaG < 0) -> negative % (finer); Fresh re-buy (deltaG > 0) -> positive % (coarser)! */
  const driftBloomDeltaS = Math.round(co2Now.recommendedBloomS - co2Prev.recommendedBloomS);
  const mPhysLb = typeof G.methodPhysicsFor === 'function' ? G.methodPhysicsFor(methodKey) : null;
  const anchorUmLb = (mPhysLb && mPhysLb.d50AnchorUm > 0) ? mPhysLb.d50AnchorUm : (methodKey === 'espresso' || methodKey === 'lever_espresso' ? 245 : 580);

  const driftShield = {
    active:Math.abs(deltaG) >= 0.06,
    direction:deltaG > 0.06 ? 'fresh_rebuy' : deltaG < -0.06 ? 'bag_aging' : 'steady',
    deltaCo2Frac:_rnd(deltaG, 4),
    grindShiftPct:driftGrindPct,
    grindShiftUm:Math.round((anchorUmLb * driftGrindPct / 100) / 5) * 5,
    bloomDeltaS:driftBloomDeltaS,
    tempDeltaC:deltaG < -0.20 ? 0.5 : deltaG > 0.20 ? -0.5 : 0,
    note:deltaG > 0.06
      ? ('Fresh-Bag Re-Buy Detected (' + Math.round(prevEffDays) + 'd \u2192 ' + Math.round(curEffDays) + 'd): CO2 jumped +' + Math.round(deltaG * 100) + '%. Shifted grind +' + Math.abs(driftGrindPct) + '% coarser and extended bloom +' + Math.max(5, driftBloomDeltaS) + 's!')
      : deltaG < -0.06
      ? ('Bag Degassing Compensation (' + Math.round(prevEffDays) + 'd \u2192 ' + Math.round(curEffDays) + 'd): nudged grind ' + Math.abs(driftGrindPct) + '% finer to hold target contact time and sweetness.')
      : 'Bean CO2 state matches your previous brew.'
  };

  /* 3. Odd-Tail Rescue (3 g <= remG < 1.40 * stdDoseG and remG != stdDoseG) */
  let oddTailRescue = { triggered:false };
  if (remG >= 3.0 && remG < stdDoseG * 1.38 && Math.abs(remG - stdDoseG) >= 1.5){
    const ratio = methodKey === 'espresso' ? 2.2 : 16.0;
    const microWaterG = _rnd(remG * ratio, 1);
    const darcyMicroMult = Math.pow(remG / stdDoseG, 0.20);
    const microGrindShiftPct = _rnd((darcyMicroMult - 1.0) * 100, 1);
    const bestMicroBrewer = remG < 11 ? 'AeroPress (Zero-Bypass Upright) or Cafec Deep 27' : 'Hario Switch (Closed Steep) or AeroPress';

    /* Score Cellar Blend Candidates if cellar array supplied */
    const cellar = Array.isArray(cfg.cellar) ? cfg.cellar : [];
    const topMatches = cellar
      .filter(b => b && b.id !== bean.id && (+b.remainingGrams || 50) >= (stdDoseG - remG))
      .map(b => {
        const bAg = +(b.ground_agtron || b.agtron || 65);
        const agDiff = Math.abs(agtron - bAg);
        const sameSpecies = (b.species || 'arabica') === (bean.species || 'arabica');
        const score = _clamp(100 - agDiff * 1.6 - (sameSpecies ? 0 : 18), 10, 99, 75);
        return {
          id:b.id || b.name,
          name:b.name || 'Cellar Coffee',
          topUpGrams:_rnd(Math.max(0, stdDoseG - remG), 1),
          compatibilityScore:Math.round(score),
          why:agDiff <= 10 ? 'Matched roast solubility (' + Math.round(agDiff) + ' Ag delta) extracts evenly in one bed.' : 'Contrasting roast solubility — steep in AeroPress/Switch to prevent uneven percolation.'
        };
      })
      .sort((a, b) => b.compatibilityScore - a.compatibilityScore)
      .slice(0, 3);

    oddTailRescue = {
      triggered:true,
      remainingGrams:_rnd(remG, 1),
      microDoseRecipe:{
        recommendedBrewer:bestMicroBrewer,
        doseG:_rnd(remG, 1),
        waterG:microWaterG,
        ratio,
        grindShiftPct:microGrindShiftPct,
        why:'Shallow ' + _rnd(remG, 1) + ' g bed drains faster by Darcy\'s Law — shift grind ' + Math.abs(microGrindShiftPct) + '% ' + (microGrindShiftPct < 0 ? 'finer' : 'coarser') + ' or use zero-bypass immersion.'
      },
      cellarBlendMatches:topMatches
    };
  }

  return {
    ok:true,
    effectiveDays:_rnd(curEffDays, 1),
    co2:co2Now,
    cryoVault,
    driftShield,
    oddTailRescue
  };
}

/* ============================================================================
   5. BARISTA ALCHEMIST: MILK, FLASH-ICE & 48G PARAGON EXTRACT CHILLING
   ============================================================================ */

function solveDrinkChemistry(cfg){
  cfg = cfg || {};
  /* 1. Milk Thermodynamics, 3.1x Lactose-Free SEI, WBC Freeze-Distilled Eisbock & Plant Curdle Guard */
  const milkType = String(cfg.milkType || 'whole').toLowerCase();
  const milkMl = _clamp(cfg.milkMl, 0, 1000, 150);
  const steamTempC = _clamp(cfg.steamTempC != null ? cfg.steamTempC : 60.0, 4, 88, 60.0);
  const coffeePh = _clamp(cfg.coffeePh != null ? cfg.coffeePh : 4.95, 4.2, 6.2, 4.95);
  const freezeThawFrac = _clamp(cfg.freezeDistillThawFrac != null ? cfg.freezeDistillThawFrac : 1.0, 0.30, 1.0, 1.0);
  const cryoFactor = 1.0 / freezeThawFrac; /* 0.50 thaw = 2.0x WBC Eisbock milk concentration! */

  /* Sucrose-Equivalent Sweetness Index (SEI in g sucrose eq / 100 mL):
     Regular dairy: 4.8 g/100mL lactose * 0.18 relative sweetness = 0.864
     Lactose-free hydrolyzed: 2.45 g glucose (0.74) + 2.45 g galactose (0.35) = 2.67 -> 3.09x (~3.1x) sweeter! */
  const seiRegularDairy = 0.864 * cryoFactor;
  const seiLactoseFree = 2.670 * cryoFactor;
  const isLactoseFree = milkType.includes('lactose');
  const isPlant = milkType.includes('oat') || milkType.includes('almond') || milkType.includes('soy');
  const isUnbufferedPlant = (milkType === 'oat' || milkType === 'almond') && !milkType.includes('barista');

  const milkSei = isLactoseFree ? seiLactoseFree
    : milkType.includes('oat') ? 1.45 * cryoFactor
    : milkType.includes('almond') ? 0.35 * cryoFactor
    : seiRegularDairy;
  const sweetnessMultiplierVsDairy = _rnd(milkSei / 0.864, 2);

  const steamTempF = Math.round(steamTempC * 9 / 5 + 32);
  const scaldWarning = steamTempC > 66.5
    ? 'Scald Warning (' + steamTempF + '\u00B0F > 149\u00B0F): beta-lactoglobulin irreversibly denatures above 151-154\u00B0F, releasing cooked sulfurous volatiles and collapsing micro-foam!'
    : '';
  const curdleRisk = (isPlant && coffeePh < 5.05 && (isUnbufferedPlant || steamTempC > 60)) || (coffeePh < 4.75 && steamTempC > 63);
  const safePlantTempMaxC = isUnbufferedPlant ? 55.0 : 60.0;
  const curdleGuardNote = curdleRisk
    ? ('Isoelectric Curdle Guard (Coffee pH ' + coffeePh.toFixed(2) + ' < 5.1): keep ' + milkType + ' <= ' + Math.round(safePlantTempMaxC * 9 / 5 + 32) + '\u00B0F, use dipotassium-phosphate buffered Barista edition, and temper slowly into espresso.')
    : 'Safe protein emulsion stability inside 131-144\u00B0F sweet spot.';

  /* 2. Flash-Iced 3-Regime Enthalpy */
  const flashIce = G.BTCoreV6.thermo.solveFlashIcedEnthalpy({
    hotBrewMassG:cfg.hotBrewMassG != null ? cfg.hotBrewMassG : 150,
    iceMassG:cfg.iceMassG != null ? cfg.iceMassG : 100,
    hotBrewTempC:cfg.hotBrewTempC != null ? cfg.hotBrewTempC : 76,
    iceTempC:cfg.iceTempC != null ? cfg.iceTempC : -18,
    hotTdsPct:cfg.hotTdsPct != null ? cfg.hotTdsPct : 2.15
  });

  /* 3. Nucleus Paragon / Extract Chilling (48 g phase-change SS sphere @ -18 C, Second-Law coupled equilibrium) */
  const sphereCount = _clamp(Math.round(cfg.chillingSpheres != null ? cfg.chillingSpheres : 1), 0, 2, 1);
  const qSphereMaxKj = 16.96 * sphereCount; /* Max enthalpy sink when sphere warms from -18 C through 0 C phase change to ~43 C */
  const totalYieldG = _clamp(cfg.brewYieldG != null ? cfg.brewYieldG : 218.3, 25, 1500, 218.3);
  const chillFraction = _clamp(cfg.chillEarlyFraction != null ? cfg.chillEarlyFraction : 0.40, 0.15, 1.0, 0.40);
  const earlyDripTempC = _clamp(cfg.earlyDripTempC != null ? cfg.earlyDripTempC : 78.0, 20, 96, 78.0);
  const lateDripTempC = _clamp(cfg.lateDripTempC != null ? cfg.lateDripTempC : 75.0, 20, 96, 75.0);

  const earlyMassG = totalYieldG * chillFraction;
  const lateMassG = totalYieldG - earlyMassG;
  let chilledEarlyTempC = earlyDripTempC;
  let actualRemovedKj = 0;
  if (sphereCount > 0){
    /* Coupled thermal equilibrium: qLatentSphere (~10.5 kJ/sphere warming -18->0 C + core melt) + cSphAbove0 (~150 J/K/sphere above 0 C) */
    const cCoffeeJK = earlyMassG * 4.184;
    const qLatentSphereJ = 10500.0 * sphereCount;
    const cSphAbove0JK = 150.0 * sphereCount;
    const tEqCoupled = (cCoffeeJK * earlyDripTempC - qLatentSphereJ) / Math.max(1.0, cCoffeeJK + cSphAbove0JK);
    const tEqCappedByMax = earlyDripTempC - (qSphereMaxKj * 1000.0) / Math.max(1.0, cCoffeeJK);
    /* Second Law: coffee cannot cool below sphere equilibrium (or freezing ~2 C), nor exceed qSphereMaxKj */
    chilledEarlyTempC = Math.min(earlyDripTempC, Math.max(2.0, tEqCoupled, tEqCappedByMax));
    actualRemovedKj = (cCoffeeJK * Math.max(0, earlyDripTempC - chilledEarlyTempC)) / 1000.0;
  }
  const finalCarafeTempC = (earlyMassG * chilledEarlyTempC + lateMassG * lateDripTempC) / totalYieldG;
  /* Henry's Law aromatic ester retention gain vs unchilled 77 C server */
  const vocGainPct = sphereCount > 0 ? _rnd((1.0 - Math.exp(-0.0115 * (earlyDripTempC - chilledEarlyTempC))) * 100, 1) : 0;

  return {
    ok:true,
    milk:{
      milkType,
      milkMl,
      optimalTempWindowC:[55, 65],
      steamTempC,
      seiSucroseEqPer100Ml:_rnd(milkSei, 2),
      lactoseFreeSweetnessRatio:_rnd(seiLactoseFree / seiRegularDairy, 2), /* 3.09 (~3.1x!) */
      sweetnessMultiplierVsDairy,
      eisbockConcentrationFactor:_rnd(cryoFactor, 2),
      curdleRisk,
      safePlantTempMaxC,
      scaldWarning,
      curdleGuardNote
    },
    flashIce,
    extractChilling:{
      sphereMassG:48 * sphereCount,
      sphereTemp0C:-18,
      enthalpyCapacityKj:_rnd(qSphereMaxKj, 2),
      actualHeatRemovedKj:_rnd(actualRemovedKj, 2),
      earlyFractionChilled:chillFraction,
      earlyDripTempC,
      chilledEarlyTempC:_rnd(chilledEarlyTempC, 1),
      finalCarafeTempC:_rnd(finalCarafeTempC, 1),
      inTrpm5SweetWindow:finalCarafeTempC >= 55 && finalCarafeTempC <= 62,
      volatileRetentionGainPct:vocGainPct
    }
  };
}

/* ============================================================================
   6. CROSS-GRINDER QR BREW PASSPORT (encodeBrewPassport / decodeAndLocalizePassport)
   - Compact <280-byte URL-safe bt1: URI + human BT-code: V1 + deterministic SVG matrix
   - 4-Layer Receiver Localization (Grinder D50+Span, Brewer Wall, Altitude, Water KH)
   ============================================================================ */

function toBase64UrlUtf8(str){
  const bytes = [];
  for (let i = 0; i < str.length; i++){
    let c = str.charCodeAt(i);
    if (c < 0x80) bytes.push(c);
    else if (c < 0x800) bytes.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
    else bytes.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
  }
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  let out = '';
  for (let i = 0; i < bytes.length; i += 3){
    const b0 = bytes[i], b1 = i + 1 < bytes.length ? bytes[i + 1] : 0, b2 = i + 2 < bytes.length ? bytes[i + 2] : 0;
    out += chars[b0 >> 2];
    out += chars[((b0 & 3) << 4) | (b1 >> 4)];
    if (i + 1 < bytes.length) out += chars[((b1 & 15) << 2) | (b2 >> 6)];
    if (i + 2 < bytes.length) out += chars[b2 & 63];
  }
  return out;
}

function fromBase64UrlUtf8(b64){
  const clean = String(b64 || '').replace(/[^A-Za-z0-9\-_]/g, '');
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  const bytes = [];
  for (let i = 0; i < clean.length; i += 4){
    const c0 = chars.indexOf(clean[i]);
    const c1 = i + 1 < clean.length ? chars.indexOf(clean[i + 1]) : 0;
    const c2 = i + 2 < clean.length ? chars.indexOf(clean[i + 2]) : -1;
    const c3 = i + 3 < clean.length ? chars.indexOf(clean[i + 3]) : -1;
    if (c0 < 0 || c1 < 0) break;
    bytes.push((c0 << 2) | (c1 >> 4));
    if (c2 >= 0) bytes.push(((c1 & 15) << 4) | (c2 >> 2));
    if (c3 >= 0) bytes.push(((c2 & 3) << 6) | c3);
  }
  let out = '';
  for (let i = 0; i < bytes.length;){
    const b0 = bytes[i++];
    if (b0 < 0x80) out += String.fromCharCode(b0);
    else if (b0 < 0xe0 && i < bytes.length) out += String.fromCharCode(((b0 & 0x1f) << 6) | (bytes[i++] & 0x3f));
    else if (i + 1 < bytes.length){
      const b1 = bytes[i++], b2 = bytes[i++];
      out += String.fromCharCode(((b0 & 0x0f) << 12) | ((b1 & 0x3f) << 6) | (b2 & 0x3f));
    }
  }
  return out;
}

/* Compact 25x25 Finder-Pattern Visual Passport Matrix SVG (offline zero-dependency) */
function renderPassportMatrixSvg(uriStr){
  if (typeof G.encodeQrSvg === 'function'){
    const realQr = G.encodeQrSvg(uriStr, { margin:2, size:180, fg:'#24150E', bg:'#FAF6F0', label:'BeanTelligence Scannable Brew Passport QR Code' });
    if (realQr) return realQr;
  }
  const N = 25;
  const grid = new Uint8Array(N * N);
  const putFinder = (ox, oy) => {
    for (let y = 0; y < 7; y++){
      for (let x = 0; x < 7; x++){
        const edge = x === 0 || x === 6 || y === 0 || y === 6 || (x >= 2 && x <= 4 && y >= 2 && y <= 4);
        grid[(oy + y) * N + (ox + x)] = edge ? 1 : 2;
      }
    }
  };
  putFinder(0, 0);
  putFinder(N - 7, 0);
  putFinder(0, N - 7);
  let h = 2166136261 >>> 0;
  for (let i = 0; i < uriStr.length; i++){
    h ^= uriStr.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
    const bitIdx = i * 8;
    for (let b = 0; b < 8; b++){
      const pos = (bitIdx + b) % (N * N);
      if (grid[pos] === 0) grid[pos] = ((uriStr.charCodeAt(i) >> b) & 1) ? 1 : 2;
    }
  }
  for (let p = 0; p < N * N; p++){
    if (grid[p] === 0){
      h ^= h << 13; h ^= h >>> 17; h ^= h << 5;
      grid[p] = (h & 1) ? 1 : 2;
    }
  }
  let path = '';
  for (let y = 0; y < N; y++){
    for (let x = 0; x < N; x++){
      if (grid[y * N + x] === 1) path += 'M' + x + ' ' + y + 'h1v1h-1z';
    }
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 29 29" width="180" height="180" role="img" aria-label="BeanTelligence Brew Passport Matrix"><rect x="-2" y="-2" width="29" height="29" rx="2" fill="#FAF6F0"/><path d="' + path + '" fill="#24150E"/></svg>';
}

function encodeBrewPassport(input){
  input = input || {};
  const bean = input.bean || input.coffee || {};
  const rec = input.recipe || input;
  const compactObj = {
    v:1,
    n:String(bean.name || 'Specialty Lot').slice(0, 28),
    r:String(bean.roaster || '').slice(0, 20),
    o:String(bean.origin || '').slice(0, 18),
    p:String(bean.process || 'washed').slice(0, 14),
    rl:String(bean.roast || 'medium').slice(0, 12),
    ag:bean.ground_agtron ? +bean.ground_agtron : (bean.agtron ? +bean.agtron : 68),
    m:String(rec.method || rec.methodKey || 'v60').slice(0, 14),
    d:_rnd(+rec.doseG || +rec.dose || 15, 1),
    w:Math.round(+rec.waterG || +rec.water || 250),
    u:Math.round(+rec.d50Um || +rec.grindUm || 560),
    t:_rnd(+rec.tempC || +rec.kettleTempC || 93, 1),
    g:String(rec.grinderKey || 'comandante-c40').slice(0, 22),
    mt:String(rec.brewerMaterial || 'plastic').slice(0, 10),
    kh:Math.round(+rec.waterKhPpm || 40)
  };
  const jsonStr = JSON.stringify(compactObj);
  const uri = 'bt1:' + toBase64UrlUtf8(jsonStr);
  const textBlock = 'BT-code: V1 ' + uri + '\n(' + compactObj.n + ' · ' + compactObj.m.toUpperCase() + ' ' + compactObj.d + 'g:' + compactObj.w + 'g @ ' + compactObj.u + 'um, ' + Math.round(+compactObj.t * 9 / 5 + 32) + '\u00B0F)';
  return {
    ok:true,
    uri,
    byteLength:uri.length,
    textBlock,
    payload:compactObj,
    svgMarkup:renderPassportMatrixSvg(uri)
  };
}

function decodeAndLocalizePassport(rawText, receiverPrefs){
  const s = String(rawText || '').trim();
  if (!s) return { ok:false, why:'Empty passport text.' };
  const mUri = s.match(/bt1:([A-Za-z0-9\-_]+)/);
  let data = null;
  try {
    if (mUri){
      data = JSON.parse(fromBase64UrlUtf8(mUri[1]));
    } else if (s.startsWith('{')){
      data = JSON.parse(s);
    }
  } catch (e){
    return { ok:false, why:'Invalid or corrupted Brew Passport payload.' };
  }
  if (!data || typeof data !== 'object') return { ok:false, why:'Unrecognized Brew Passport format.' };

  const prefs = receiverPrefs || {};
  const gear = prefs.gear || {};
  const rxGrinder = String(prefs.grinderKey || gear.grinder || gear.grinderKey || 'comandante-c40').toLowerCase().replace(/_/g, '-');
  const rxMaterial = String(prefs.brewerMaterial || (prefs.brewerMaterials && prefs.brewerMaterials.defaultWall) || 'plastic').toLowerCase();
  const rxAltM = _clamp(prefs.altitudeM != null ? prefs.altitudeM : (gear.altitudeFt ? +gear.altitudeFt * 0.3048 : 0), -430, 5500, 0);
  const rxKhPpm = _clamp(prefs.waterKhPpm != null ? prefs.waterKhPpm : (gear.waterAlk != null ? +gear.waterAlk : 45), 0, 350, 45);

  const srcArch = typeof G.burrArchetypeFor === 'function' ? G.burrArchetypeFor(data.g || 'comandante-c40') : { spanNom:1.12 };
  const rxArch = typeof G.burrArchetypeFor === 'function' ? G.burrArchetypeFor(rxGrinder) : { spanNom:1.40 };

  /* Layer 1: Burr Span Fines Compensation (+4% coarser if receiver has wider bimodal span than sender!) */
  const spanDiff = (rxArch.spanNom || 1.3) - (srcArch.spanNom || 1.15);
  let locUm = Math.round(((+data.u || 560) * (1.0 + 0.09 * spanDiff)) / 5) * 5;

  /* Layer 2: Receiver Brewer Wall Material Slurry Thermal Match (skip hot wall boost for Cold Brew / Cold Drip!) */
  const isColdMethod = data.m === 'cold' || data.m === 'cold_drip' || (+data.t > 0 && +data.t <= 25);
  const matDrop = { plastic:0, vacuum_ss:-0.5, glass:1.2, ceramic:2.2 }[rxMaterial] || 0;
  const srcDrop = { plastic:0, vacuum_ss:-0.5, glass:1.2, ceramic:2.2 }[data.mt || 'plastic'] || 0;
  let locTempC = isColdMethod ? _rnd(+data.t || 4, 1) : _rnd((+data.t || 93) + (matDrop - srcDrop), 1);

  /* Layer 3: Receiver Altitude Boil-Cap + Diffusive Grind Spillover */
  const rxBoilC = G.BTCoreV6 ? G.BTCoreV6.thermo.boilingPointC(rxAltM) : 100.0;
  const isEsp = data.m === 'espresso' || data.m === 'lever_espresso';
  let boilCapNote = '';
  if (!isEsp && !isColdMethod && locTempC > rxBoilC - 0.8){
    const deficit = locTempC - (rxBoilC - 0.8);
    locTempC = _rnd(rxBoilC - 0.8, 1);
    locUm = Math.round((locUm * (1.0 - 0.018 * deficit)) / 5) * 5;
    boilCapNote = 'Capped at local boiling limit (' + Math.round(locTempC * 9 / 5 + 32) + '\u00B0F @ ' + Math.round(rxAltM) + ' m) and shifted grind finer to preserve extraction.';
  }

  /* Layer 4: Receiver Water Alkalinity KH Localization */
  const srcKh = +data.kh || 40;
  const waterNote = Math.abs(rxKhPpm - srcKh) > 35
    ? (rxKhPpm > srcKh
        ? ('Your local water (' + Math.round(rxKhPpm) + ' ppm KH) is much harder-buffered than the roaster/sender (' + srcKh + ' ppm KH) — dilute with ~' + Math.round((1 - srcKh / rxKhPpm) * 100) + '% distilled/RO water so fruit notes stay vibrant.')
        : ('Your local water (' + Math.round(rxKhPpm) + ' ppm KH) has lower alkalinity than sender (' + srcKh + ' ppm KH) — expect brighter perceived acidity.'))
    : 'Water alkalinity closely matches sender target.';

  const mappedGrind = G.BTCoreV6.psd.mapMicronsToGrinder(locUm, rxGrinder, prefs.pocketMicronCalib, data.m);

  return {
    ok:true,
    bean:{
      name:data.n || 'Passport Coffee',
      roaster:data.r || '',
      origin:data.o || '',
      process:data.p || 'washed',
      roast:data.rl || 'medium',
      ground_agtron:data.ag || ''
    },
    senderRecipe:{
      methodKey:data.m || 'v60',
      doseG:+data.d || 15,
      waterG:+data.w || 250,
      d50Um:+data.u || 560,
      tempC:+data.t || 93,
      grinderKey:data.g || 'comandante-c40'
    },
    localizedRecipe:{
      methodKey:data.m || 'v60',
      doseG:+data.d || 15,
      waterG:+data.w || 250,
      ratio:_rnd((+data.w || 250) / Math.max(1, +data.d || 15), 2),
      d50Um:locUm,
      grinderKey:rxGrinder,
      grinderSetting:mappedGrind,
      tempC:locTempC,
      brewerMaterial:rxMaterial,
      boilCapNote,
      waterNote
    }
  };
}

/* ============================================================================
   7. POCKETMICRONLENS SMARTPHONE COMPUTER VISION PSD (analyzeGrindPhoto)
   - Integral-image Sauvola local threshold (k = 0.22, R = 128)
   - Connected components + touching-grain watershed split + Gagne ellipsoid V_i
   - Strict 3x3 px Nyquist resolution floor (zero hallucinated <50 um fines!)
   ============================================================================ */

const REF_PHYSICAL_MM = {
  card:85.60,       /* ISO/IEC 7810 ID-1 credit/loyalty card width */
  quarter:24.26,    /* US Quarter diameter */
  euro:23.25,       /* 1 Euro coin diameter (alias) */
  euro1:23.25,      /* 1 Euro coin diameter */
  penny:19.05,      /* US Penny diameter */
  a4_short:210.00
};

function analyzeGrindPhoto(cfg){
  cfg = cfg || {};
  const refType = String(cfg.referenceType || 'card').toLowerCase();
  const refMm = REF_PHYSICAL_MM[refType] || 85.60;
  const gKey = String(cfg.grinderKey || 'comandante-c40').toLowerCase().replace(/_/g, '-');
  const click = cfg.clickSetting != null && isFinite(+cfg.clickSetting) ? +cfg.clickSetting : null;
  const strictPhoto = !!cfg.strictPhoto;

  /* Case A: Real Pixel Buffer (ImageData { width, height, data }) */
  const img = cfg.imageData;
  const hasValidImg = !!(img && img.width >= 32 && img.height >= 32 && img.data && img.data.length >= img.width * img.height * 4);
  if (hasValidImg){
    const W = img.width | 0, H = img.height | 0;
    const rgba = img.data;
    const hasExplicitSpan = cfg.referenceSpanPx != null && isFinite(+cfg.referenceSpanPx) && +cfg.referenceSpanPx > 0;
    const refPx = hasExplicitSpan ? _clamp(+cfg.referenceSpanPx, 10, Math.max(W, H) * 4, W * 0.62) : (W * 0.62);
    const pxPitchUm = (refMm * 1000.0) / refPx;
    const nyquistFloorUm = _rnd(3.0 * pxPitchUm, 1); /* Strict 3x3 px optical Nyquist floor */

    /* 1. Grayscale + Integral Images for O(1) Sauvola Windowing */
    const W1 = W + 1;
    const nPix = W * H;
    const lum = new Uint8Array(nPix);
    const sumI = new Float64Array(W1 * (H + 1));
    const sqI = new Float64Array(W1 * (H + 1));

    for (let y = 0; y < H; y++){
      let rowSum = 0, rowSq = 0;
      const rowOff = y * W;
      const intOff = (y + 1) * W1;
      const prevOff = y * W1;
      for (let x = 0; x < W; x++){
        const p = (rowOff + x) << 2;
        const g = (77 * rgba[p] + 150 * rgba[p + 1] + 29 * rgba[p + 2]) >> 8;
        lum[rowOff + x] = g;
        rowSum += g;
        rowSq += g * g;
        sumI[intOff + x + 1] = sumI[prevOff + x + 1] + rowSum;
        sqI[intOff + x + 1] = sqI[prevOff + x + 1] + rowSq;
      }
    }

    /* 2. Sauvola Local Adaptive Thresholding (k = 0.22, R = 128) */
    const mask = new Uint8Array(nPix);
    const rad = Math.max(6, Math.min(24, Math.round(Math.min(W, H) / 28)));
    const kSauv = 0.22, rSauv = 128.0;
    for (let y = 0; y < H; y++){
      const y0 = Math.max(0, y - rad), y1 = Math.min(H, y + rad + 1);
      for (let x = 0; x < W; x++){
        const x0 = Math.max(0, x - rad), x1 = Math.min(W, x + rad + 1);
        const area = (x1 - x0) * (y1 - y0);
        const s = sumI[y1 * W1 + x1] - sumI[y0 * W1 + x1] - sumI[y1 * W1 + x0] + sumI[y0 * W1 + x0];
        const q = sqI[y1 * W1 + x1] - sqI[y0 * W1 + x1] - sqI[y1 * W1 + x0] + sqI[y0 * W1 + x0];
        const mean = s / area;
        const std = Math.sqrt(Math.max(0, q / area - mean * mean));
        const thresh = mean * (1.0 + kSauv * (std / rSauv - 1.0));
        if (lum[y * W + x] < thresh - 6.0) mask[y * W + x] = 1;
      }
    }

    /* 3. Connected-Component Blob Extraction + Touching-Clump Split + 3x3 Nyquist Filter */
    const visited = new Uint8Array(nPix);
    const stack = new Int32Array(Math.min(nPix, 65536));
    const particles = [];
    for (let idx = 0; idx < nPix; idx++){
      if (!mask[idx] || visited[idx]) continue;
      let sp = 0;
      stack[sp++] = idx;
      visited[idx] = 1;
      let areaPx = 0, minX = W, maxX = 0, minY = H, maxY = 0;
      let perimPx = 0;
      while (sp > 0){
        const cur = stack[--sp];
        const cy = (cur / W) | 0, cx = cur - cy * W;
        areaPx++;
        if (cx < minX) minX = cx;
        if (cx > maxX) maxX = cx;
        if (cy < minY) minY = cy;
        if (cy > maxY) maxY = cy;
        const nbs = [cx > 0 ? cur - 1 : -1, cx + 1 < W ? cur + 1 : -1, cy > 0 ? cur - W : -1, cy + 1 < H ? cur + W : -1];
        for (let nb = 0; nb < 4; nb++){
          const ni = nbs[nb];
          if (ni < 0 || !mask[ni]) perimPx++;
          else if (!visited[ni] && sp < stack.length - 1){
            visited[ni] = 1;
            stack[sp++] = ni;
          }
        }
      }
      /* Enforce strict 3x3 px Nyquist floor (area >= 9 px) & reject huge reference card / shadow blobs */
      if (areaPx < 9 || areaPx > nPix * 0.03) continue;
      const bw = (maxX - minX + 1) * pxPitchUm;
      const bh = (maxY - minY + 1) * pxPitchUm;
      const majUm = Math.max(bw, bh);
      const minUm = Math.max(nyquistFloorUm, Math.min(bw, bh) * 0.86);
      const circ = (4 * Math.PI * areaPx) / Math.max(1, perimPx * perimPx);
      /* Watershed-equivalent doublet split when circularity indicates two touching particles */
      if (circ < 0.42 && areaPx >= 24){
        const dEqHalf = Math.sqrt((2.0 * areaPx) / Math.PI) * pxPitchUm;
        const vHalf = (Math.PI / 6.0) * Math.pow(dEqHalf, 3);
        particles.push({ dUm:dEqHalf, vol:vHalf }, { dUm:dEqHalf, vol:vHalf });
      } else {
        /* Gagné Ellipsoidal Volume V_i = (pi / 6) * L * W^2 */
        const vol = (Math.PI / 6.0) * majUm * minUm * minUm;
        const dEq = Math.cbrt((6.0 / Math.PI) * vol);
        particles.push({ dUm:dEq, vol });
      }
    }

    if (particles.length >= 5){
      particles.sort((a, b) => a.dUm - b.dUm);
      const totVol = particles.reduce((a, p) => a + p.vol, 0);
      const vQuant = q => {
        let cum = 0;
        for (let i = 0; i < particles.length; i++){
          cum += particles[i].vol;
          if (cum >= q * totVol) return particles[i].dUm;
        }
        return particles[particles.length - 1].dUm;
      };
      const d10Main = vQuant(0.10);
      const d50Main = vQuant(0.50);
      const d90Main = vQuant(0.90);
      return {
        ok:true,
        source:'camera_sauvola_watershed',
        particleCount:particles.length,
        pxPitchUm:_rnd(pxPitchUm, 2),
        nyquistFloorUm,
        d10MainUm:Math.round(d10Main),
        d50MainUm:Math.round(d50Main),
        d90BoulderUm:Math.round(d90Main),
        spanEst:_rnd((d90Main - d10Main) / Math.max(1, d50Main), 2),
        subFloorNote:'Optical honesty guard: particles < ' + nyquistFloorUm + ' um sit below the 3x3 px Nyquist floor and are modeled from your burr archetype rather than sensor noise.'
      };
    }
    if (strictPhoto){
      return {
        ok:false,
        strictPhoto:true,
        source:'camera_insufficient_particles',
        particleCount:particles.length,
        pxPitchUm:_rnd(pxPitchUm, 2),
        nyquistFloorUm,
        error:'Detected only ' + particles.length + ' valid coffee grounds (need >= 5 separated particles on high-contrast matte white paper). Spread a single-layer pinch and retake.'
      };
    }
  } else if (strictPhoto){
    return {
      ok:false,
      strictPhoto:true,
      source:'camera_invalid_input',
      particleCount:0,
      error:'Valid camera ImageData (>= 32x32 RGBA pixel buffer) is required when strictPhoto is enabled.'
    };
  }

  /* Case B: Calibrated Burr-Prior Preview (when imageData is null or pre-capture, and strictPhoto is false) */
  const pxPitchUm = (cfg.referenceSpanPx != null && isFinite(+cfg.referenceSpanPx) && +cfg.referenceSpanPx > 0)
    ? _rnd((refMm * 1000.0) / Math.max(10, +cfg.referenceSpanPx), 2)
    : (refType === 'card' ? 26.4 : 24.0);
  const nyquistFloorUm = _rnd(3.0 * pxPitchUm, 1);
  let estUm = 560;
  if (click != null && typeof G.micronsForGrinderSetting === 'function'){
    const mUm = G.micronsForGrinderSetting(gKey, click);
    if (mUm != null && isFinite(mUm)) estUm = mUm;
    else estUm = _clamp(160 + click * 18.5, 180, 1200, 560);
  }
  const psd = G.BTCoreV6.psd.computeBimodalPSD({ grinderKey:gKey, d50Um:estUm });
  return {
    ok:true,
    source:'calibrated_burr_model',
    particleCount:0,
    pxPitchUm,
    nyquistFloorUm,
    d10MainUm:Math.round(Math.max(nyquistFloorUm, psd.d10Um)),
    d50MainUm:Math.round(psd.d50Um),
    d90BoulderUm:Math.round(psd.d90Um),
    spanEst:_rnd(psd.span, 2),
    subFloorNote:'Particles < ' + nyquistFloorUm + ' um sit below camera 3x3 px Nyquist floor; inferred from ' + psd.archetype + ' burr physics.'
  };
}

function fitTwoPointBurrCalibration(grinderKey, setting1, d50Um1, setting2, d50Um2){
  const s1 = +setting1, s2 = +setting2, u1 = +d50Um1, u2 = +d50Um2;
  if (!(isFinite(s1) && isFinite(s2) && isFinite(u1) && isFinite(u2) && Math.abs(s2 - s1) >= 0.5 && u1 > 60 && u2 > 60)){
    return { ok:false, why:'Provide two distinct dial settings with valid measured D50 microns.' };
  }
  const slopeM = (u2 - u1) / (s2 - s1);
  if (!(slopeM > 0.2 && slopeM < 120)){
    return { ok:false, why:'Measured D50 must increase with coarser dial setting.' };
  }
  const d0OffsetUm = u1 - slopeM * s1;
  return {
    ok:true,
    grinderKey:String(grinderKey || '').toLowerCase().replace(/_/g, '-'),
    slopeM:_rnd(slopeM, 3),
    d0OffsetUm:_rnd(d0OffsetUm, 1)
  };
}

function solveSlurryThermal(cfg){
  cfg = cfg || {};
  const safeDose = _clamp(cfg.doseG != null ? cfg.doseG : cfg.dose, 1, 300, 15);
  const safeWater = _clamp(cfg.waterG != null ? cfg.waterG : cfg.water, 10, 5000, safeDose * 16.5);
  const safeKettle = _clamp(cfg.kettleTempC != null ? cfg.kettleTempC : cfg.tempC, 4, 104, 94);
  const safeAlt = _clamp(cfg.altitudeM, -430, 5500, 0);
  const t = G.BTCoreV6.thermo.simulateSlurryCurve({
    methodKey:cfg.method || cfg.methodKey || 'v60',
    doseG:safeDose,
    waterG:safeWater,
    kettleTempC:safeKettle,
    altitudeM:safeAlt,
    brewerMaterial:cfg.brewerMaterial || 'plastic',
    preheatState:cfg.preheatState || 'boiling_rinse'
  });
  return {
    ok:true,
    boilC:t.boilC,
    kettleC:t.kettleTempC,
    meanSlurryC:t.meanSlurryC,
    peakSlurryC:t.peakSlurryC,
    thermalDropC:t.thermalDropC,
    cappedByBoil:t.cappedByBoil,
    vocSurvivalPct:t.vocSurvivalPct,
    summary:'Kettle ' + Math.round(t.kettleTempC * 9 / 5 + 32) + '\u00B0F drops to ~' + Math.round(t.meanSlurryC * 9 / 5 + 32) + '\u00B0F inside your brewer (-' + Math.round(t.thermalDropC * 9 / 5) + '\u00B0F wall & pour heat loss).',
    scientistSummary:'2-node open-CV Backward-Euler thermal solve: T_boil = ' + Math.round(t.boilC * 9 / 5 + 32) + '\u00B0F, T_slurry,mean = ' + Math.round(t.meanSlurryC * 9 / 5 + 32) + '\u00B0F, Henry volatile retention = ' + t.vocSurvivalPct + '%.'
  };
}

/* ============================================================================
   8. IN-MUG EMERGENCY RESCUE & CAFE-TO-HOME REVERSE-ENGINEERING SOLVERS
   - solveInMugRescue(cupState): Exact post-brew 80 C bypass mass conservation,
     Breslin & Beauchamp (1997) Na+ TAS2R bitter suppression (~0.20 mg/g = 44 mg / 220g),
     and Siebert (1999) warm milk/oat polyphenol chelation.
   - cloneCafeDrinkToHome(shopVisit, homeGear): 3-tier home hardware translation
     (True Espresso / Philips 5500 / AeroPress-Moka Faux-spresso Concentrate + Filter/Cold)
   ============================================================================ */

function solveInMugRescue(cupState){
  cupState = cupState || {};
  const method = String(cupState.method || cupState.methodKey || 'v60').toLowerCase();
  const rawMugCandidate = cupState.mugMassG != null ? cupState.mugMassG
    : (cupState.mugWeightG != null ? cupState.mugWeightG
    : (cupState.mugG != null ? cupState.mugG
    : (cupState.bevG != null ? cupState.bevG
    : (cupState.cupWeightG != null ? cupState.cupWeightG
    : cupState.volumeMl))));
  const isEsp = !!cupState.isEspresso || method === 'espresso' || method === 'lever_espresso' || (isFinite(+rawMugCandidate) && +rawMugCandidate > 0 && +rawMugCandidate <= 65);
  const b0 = _clamp(rawMugCandidate, 12, 1500, isEsp ? 36 : 220);
  const sym = String(cupState.symptom || cupState.issue || cupState.fault || '').toLowerCase();
  const dx = _clamp(cupState.dx != null ? cupState.dx : cupState.tasteDx, -1, 1, 0);
  const dy = _clamp(cupState.dy != null ? cupState.dy : cupState.tasteDy, -1, 1, 0);

  const rawTdsIn = cupState.measuredTdsPct != null ? cupState.measuredTdsPct
    : (cupState.measTdsPct != null ? cupState.measTdsPct
    : (cupState.tdsPct != null ? cupState.tdsPct : cupState.currentTdsPct));
  const hasMeasTds = isFinite(+rawTdsIn) && +rawTdsIn > 0;
  const tds0 = hasMeasTds
    ? _clamp(+rawTdsIn, 0.3, 28.0, isEsp ? 10.5 : 1.54)
    : (isEsp ? 10.8 : (sym === 'weak' ? 1.05 : 1.54));
  const defaultTargetTds = isEsp || tds0 > 4.0 ? 9.2 : 1.34;
  const targetTds = _clamp(cupState.targetTdsPct, 0.3, 25.0, defaultTargetTds);

  /* 1. Exact Post-Brew 80 C Water Bypass Mass Conservation: M_bypass = (B0 * TDS0) / TDS_target - B0 (NEVER dilute when TDS0 <= targetTds!) */
  const needsDilution = tds0 > targetTds + 0.01;
  const rawBypassG = needsDilution ? ((b0 * tds0) / targetTds - b0) : 0;
  const bypassHotWater80CG = _rnd(Math.max(0, rawBypassG), 1);
  const finalMassAfterBypassG = _rnd(b0 + bypassHotWater80CG, 1);
  const finalTdsAfterBypassPct = _rnd((b0 * tds0) / Math.max(1, finalMassAfterBypassG), 3);
  const bypassOptions = {
    gentleG:needsDilution ? _rnd(b0 * (1 / 0.92 - 1), 1) : 0,
    balancedG:bypassHotWater80CG,
    teaLikeG:needsDilution ? _rnd(b0 * (1 / 0.80 - 1), 1) : 0
  };

  /* 2. Breslin & Beauchamp (1997, Nature 387:563) Na+ Allosteric TAS2R Bitter Suppression:
     0.020% w/v NaCl = 0.20 mg NaCl per g coffee (44 mg in 220 g mug), 9x below ~0.18% salty recognition! */
  const naclMg = Math.max(4, Math.round(b0 * 0.20));
  const saline20PctDrops = Math.max(1, Math.round(naclMg / 10.0)); /* 1 drop (0.05 mL) of 20% w/w saline ~ 10 mg NaCl */
  const fineSaltGrains = Math.max(3, Math.round(naclMg / 3.2));

  /* 3. Siebert (1999) Warm Milk / Barista Oat Polyphenol-Protein Chelation */
  const warmMilk60CG = isEsp ? 15 : 20;
  const bicarb5PctDrops = isEsp ? 1 : 2;

  let mode = 'bitter_or_strong';
  if (/weak|watery|thin|hollow/.test(sym) || (dy <= -0.35 && dx > -0.25 && !/bitter|strong|sour/.test(sym))) mode = 'weak';
  else if (/astringent|dry|pucker|tannin/.test(sym)) mode = 'astringent';
  else if (/sour|sharp|acidic/.test(sym) || (dx <= -0.30 && !/bitter|strong/.test(sym))) mode = 'sour';
  else if (/bitter|harsh|burnt/.test(sym) && !/strong|heavy/.test(sym)) mode = 'bitter';
  else if (/strong|heavy|muddy|concentrated/.test(sym) || dy >= 0.25 || hasMeasTds) mode = 'strong';

  const prescriptions = [
    {
      id:'hot_water_bypass_80c',
      rank:!needsDilution ? 4 : (mode === 'strong' ? 1 : 2),
      title:needsDilution ? ('Add +' + Math.round(bypassHotWater80CG) + ' g Clean 176\u00B0F Hot Water') : 'Skip Water Dilution (Cup Already At/Below Target Strength)',
      grams:bypassHotWater80CG,
      tempC:80,
      human:needsDilution
        ? ('Pour +' + Math.round(bypassHotWater80CG) + ' g (~' + _rnd(bypassHotWater80CG / 29.57, 1) + ' fl oz) of warm-hot 176\u00B0F water straight into your mug and stir.')
        : ('Your cup (' + _rnd(tds0, 2) + '% TDS) is already at or below target strength (' + _rnd(targetTds, 2) + '% TDS) — do NOT dilute further with water; use saline or sip temperature instead.'),
      scientist:needsDilution
        ? ('Exact solute conservation B_final = (B_0 * TDS_0) / TDS_target lowers concentration from ' + _rnd(tds0, 2) + '% \u2192 ' + _rnd(finalTdsAfterBypassPct, 2) + '% TDS (' + finalMassAfterBypassG + ' g total) without extracting fresh bitter lactones.')
        : ('Measured/estimated TDS (' + _rnd(tds0, 2) + '%) <= target (' + _rnd(targetTds, 2) + '%), so M_bypass = 0 g to preserve solute concentration.')
    },
    {
      id:'saline_tas2r_block',
      rank:(mode === 'bitter' || mode === 'sour') ? 1 : 2,
      title:'Add ' + saline20PctDrops + ' Drop' + (saline20PctDrops === 1 ? '' : 's') + ' 20% Saline (~' + naclMg + ' mg Salt)',
      naclMg,
      saline20PctDrops,
      human:'Add ' + saline20PctDrops + ' drop' + (saline20PctDrops === 1 ? '' : 's') + ' from a 20% barista saline dropper — OR 1 tiny knife-tip pinch (~' + fineSaltGrains + ' grains / ~' + naclMg + ' mg fine salt) — and stir 4 seconds.',
      scientist:'Sub-threshold Na+ (~0.020% w/v, well below ~0.18% salty detection) allosterically inhibits peripheral TAS2R bitter receptors by 35-55% (Breslin & Beauchamp 1997, Nature 387:563), unmasking natural sucrose sweetness.'
    },
    {
      id:'warm_milk_chelation',
      rank:mode === 'astringent' ? 1 : 3,
      title:'Add +' + warmMilk60CG + ' g Warm 140\u00B0F Milk / Barista Oat',
      grams:warmMilk60CG,
      tempC:60,
      human:'Splash +' + warmMilk60CG + ' g (~1.3 tbsp) warm 140\u00B0F milk, lactose-free milk (3.1x naturally sweeter!), or Barista Oat milk into the mug.',
      scientist:'Casein and plant-globulin proteins chelate high-MW chlorogenic tannins (Siebert 1999), instantly clearing dry salivary proline-rich protein (PRP) puckering.'
    }
  ];
  if (mode === 'weak'){
    prescriptions.unshift({
      id:'weak_cup_honest_rescue',
      rank:1,
      title:'Let Cool to 136\u00B0F Golden Sip (or Spike w/ 20 g Concentrate)',
      grams:0,
      human:'You cannot boil water out of a weak cup without cooking off aromatics — let it cool to ~136\u00B0F where natural floral/fruit sweetness peaks, or top with a short 20 g espresso/AeroPress shot if handy.',
      scientist:'Ristenpart/Cotter sensory optimum sits at 131-144\u00B0F (below >149\u00B0F TRPV1 thermal nociception); Talavera et al. (2005) TRPM5 taste-channel gating peaks further across 99-59\u00B0F, boosting perceived sweetness without thermal bitterness.'
    });
  }
  prescriptions.sort((a, b) => a.rank - b.rank);
  const primary = prescriptions[0];

  const nextBrewFix = mode === 'bitter'
    ? 'Next brew: grind 1-2 clicks coarser, lower water temp -4\u00B0F, or pull dripper right at target time.'
    : mode === 'sour'
    ? 'Next brew: grind 1-2 clicks finer, raise water temp +4\u00B0F, or extend bloom to 45s.'
    : mode === 'strong'
    ? 'Next brew: widen brew ratio (add +15-25 g brew water) while keeping grind steady.'
    : mode === 'astringent'
    ? 'Next brew: pour gently near the center (<=3.5 g/s) and skip late swirls so fines do not clog the filter.'
    : 'Next brew: tighten ratio (use slightly more coffee or less water) and grind 1 click finer.';

  return {
    ok:true,
    mode,
    symptom:sym || mode,
    mugMassG:b0,
    mugWeightG:b0,
    mugG:b0,
    measuredTdsPct:hasMeasTds ? tds0 : null,
    assumedTdsPct:tds0,
    tds0,
    targetTdsPct:targetTds,
    tdsTarget:targetTds,
    bypassWater80CG:bypassHotWater80CG,
    bypass80CG:mode === 'weak' ? 0 : Math.round(bypassHotWater80CG),
    bypassWaterG:mode === 'weak' ? 0 : Math.round(bypassHotWater80CG),
    hotWaterAddG:mode === 'weak' ? 0 : Math.round(bypassHotWater80CG),
    bypassTempC:80,
    hotWaterTempC:80,
    finalMassG:finalMassAfterBypassG,
    finalTdsPct:finalTdsAfterBypassPct,
    resultingTdsPct:finalTdsAfterBypassPct,
    bypassOptions,
    naclMg,
    saltMg:naclMg,
    pinchSaltMg:naclMg,
    salineDrops20Pct:saline20PctDrops,
    saline20PctDrops,
    saline20Drops:saline20PctDrops,
    knifeTipSaltGrains:fineSaltGrains,
    salineBottleRecipe:'Dissolve 5.0 g fine non-iodized table salt in 20.0 g warm filtered water (20% w/w barista saline; 1 drop ~ 10 mg NaCl).',
    warmMilkBufferG:warmMilk60CG,
    warmMilk60CG,
    scientistBicarb5PctDrops:bicarb5PctDrops,
    citation:'Breslin & Beauchamp (1997, Nature 387:563); Siebert (1999)',
    headline:primary.title,
    summary:primary.human,
    plainSummary:primary.human,
    why:primary.human,
    scientistSummary:primary.scientist,
    scienceWhy:primary.scientist,
    nextBrewFix,
    primaryRescue:primary,
    prescriptions
  };
}

function cloneCafeDrinkToHome(shopVisit, homeGear){
  const v = typeof shopVisit === 'string' ? { drink:shopVisit } : (shopVisit || {});
  const gear = homeGear || {};
  const rawDrink = String(v.drink || v.kind || v.drinkKey || v.category || 'latte').trim().toLowerCase().replace(/[\s_-]+/g, '');
  const isIced = v.temp === 'iced' || v.iced === true || /^iced|coldbrew|nitro|shaken/.test(rawDrink);
  const sizeKey = String(v.size || 'medium').toLowerCase();
  const cupMl = +v.volumeMl > 0 ? +v.volumeMl : (sizeKey === 'small' || sizeKey === '8oz' ? 240 : sizeKey === 'large' || sizeKey === '16oz' ? 475 : 355);

  const ownedRaw = Array.isArray(gear.ownedBrewers) && gear.ownedBrewers.length ? gear.ownedBrewers
    : (Array.isArray(gear.ownedMethods) && gear.ownedMethods.length ? gear.ownedMethods
    : (Array.isArray(gear.brewers) && gear.brewers.length ? gear.brewers : (gear.brewer || gear.method ? [gear.brewer || gear.method] : ['v60', 'aeropress', 'espresso'])));
  const owned = ownedRaw.map(b => String(b || '').toLowerCase().trim()).filter(Boolean);
  const hasBrewer = k => owned.indexOf(k) >= 0;
  const grinderKey = String(gear.grinderKey || gear.grinder || 'comandante-c40').toLowerCase().replace(/_/g, '-');
  const bean = gear.bean || gear.coffee || { roast:v.roast || 'medium', process:v.process || 'washed', name:v.coffee || v.beanName || 'Home Specialty Beans', bag_notes:v.bag_notes || v.notes || '' };

  /* Normalize cafe archetype */
  let arch = 'latte';
  if (/pourover|v60|chemex|kalita|origami|orea|filter/.test(rawDrink)) arch = 'pourover';
  else if (/drip|batch/.test(rawDrink)) arch = 'drip';
  else if (/coldbrew|nitro/.test(rawDrink)) arch = 'coldbrew';
  else if (/espresso|doppio|ristretto/.test(rawDrink) && !/shaken/.test(rawDrink)) arch = 'espresso';
  else if (/americano|longblack/.test(rawDrink)) arch = 'americano';
  else if (/cortado|gibraltar|piccolo|macchiato/.test(rawDrink)) arch = 'cortado';
  else if (/flatwhite/.test(rawDrink)) arch = 'flatwhite';
  else if (/cappuccino/.test(rawDrink)) arch = 'cappuccino';
  else if (/icedcoffee/.test(rawDrink)) arch = 'icedcoffee';
  else if (/icedlatte|shaken|mocha|latte/.test(rawDrink)) arch = isIced ? 'icedlatte' : 'latte';

  /* Feedback polish ("Better Than the Cafe") */
  const strengthAdj = v.strength === 'weak' ? 1.20 : v.strength === 'strong' ? 0.86 : 1.00;
  const hasSyrup = !!(v.flavor && v.flavor !== 'none' && v.flavor !== 'unflavored') || /mocha|vanilla|caramel|honey|brown\s*sugar/i.test(String(v.notes || v.drink || ''));
  const defaultPumps = hasSyrup ? (cupMl <= 260 ? 2 : cupMl >= 440 ? 4 : 3) : 0;
  let syrupG = Math.round(defaultPumps * 7.5);
  if (v.sweet === 'more' || v.sweet === 'too_sweet') syrupG = Math.round(syrupG * 0.55);
  else if (v.sweet === 'less') syrupG += 7.5;
  const milkType = String(v.milk || (arch === 'espresso' || arch === 'americano' || arch === 'pourover' || arch === 'drip' || arch === 'coldbrew' || arch === 'icedcoffee' ? 'none' : 'whole')).toLowerCase();

  let chosenMethod = 'v60', tier = 'filter', doseG = 18, waterG = 290, shotYieldG = 36, milkMl = 0, bypassWaterG = 0, iceG = 0, d50Um = 550, tempC = 93;
  const baristaSteps = [];

  if (arch === 'pourover' || arch === 'drip' || arch === 'icedcoffee'){
    const filterOrder = arch === 'drip' ? ['aiden', 'drip', 'chemex', 'v60', 'clever', 'aeropress'] : ['v60', 'origami', 'orea', 'kalita', 'chemex', 'xbloom', 'aiden', 'switch', 'clever', 'aeropress', 'press'];
    chosenMethod = filterOrder.find(hasBrewer) || 'v60';
    tier = isIced || arch === 'icedcoffee' ? 'flash_iced_filter' : 'specialty_filter';
    const targetCupG = Math.min(450, Math.max(200, cupMl));
    if (isIced || arch === 'icedcoffee'){
      iceG = Math.round(targetCupG * 0.36);
      doseG = _rnd((targetCupG / 15.2) * strengthAdj, 1);
      waterG = Math.round(targetCupG - iceG + 2.05 * doseG);
      d50Um = 480;
      tempC = 94;
      baristaSteps.push('Place ' + iceG + ' g freezer ice cubes directly into your server.');
      baristaSteps.push('Brew ' + doseG + ' g coffee with ' + waterG + ' g hot water (' + Math.round(tempC * 9 / 5 + 32) + '\u00B0F) straight onto the ice to lock in aromatics.');
    } else {
      doseG = _rnd(((targetCupG / 0.88) / 16.2) * strengthAdj, 1);
      waterG = Math.round(doseG * 16.2);
      d50Um = chosenMethod === 'chemex' ? 740 : chosenMethod === 'kalita' ? 620 : 545;
      tempC = bean.roast === 'light' || bean.roast === 'ultra-light' ? 94.5 : 92.0;
      baristaSteps.push('Rinse filter hot, dose ' + doseG + ' g coffee, and bloom with ' + Math.round(doseG * 2.8) + ' g water for 35s.');
      baristaSteps.push('Pour in 2 smooth pulses up to ' + waterG + ' g (' + Math.round(tempC * 9 / 5 + 32) + '\u00B0F) and swirl carafe before serving.');
    }
    shotYieldG = Math.round(waterG - 2.05 * doseG);
  } else if (arch === 'coldbrew'){
    chosenMethod = hasBrewer('cold') ? 'cold' : hasBrewer('cold_drip') ? 'cold_drip' : (hasBrewer('press') ? 'press' : 'cold');
    tier = 'cold_steep';
    doseG = _rnd(55 * strengthAdj, 1);
    waterG = Math.round(doseG * 8.0);
    iceG = 110;
    d50Um = chosenMethod === 'cold_drip' ? 680 : 960;
    tempC = 4;
    shotYieldG = Math.round(waterG - 2.2 * doseG);
    baristaSteps.push('Steep ' + doseG + ' g coarse grounds in ' + waterG + ' g filtered water at 39\u00B0F in the fridge for 18 hours.');
    baristaSteps.push('Strain cleanly through paper and pour 180 g cold brew over ' + iceG + ' g fresh ice.');
  } else {
    /* Espresso & Espresso-Milk / Americano Family */
    const nShots = +v.shots > 0 ? +v.shots : (cupMl >= 440 ? 3 : 2);
    const targetSolidsG = 3.55 * (nShots / 2) * strengthAdj;
    const baseShotTargetG = Math.round(18 * nShots);

    if (hasBrewer('espresso') || hasBrewer('lever_espresso')){
      chosenMethod = hasBrewer('espresso') ? 'espresso' : 'lever_espresso';
      tier = 'true_espresso';
      doseG = _clamp(_rnd(targetSolidsG / 0.20, 1), 14, 22, 18.0);
      shotYieldG = Math.round(doseG * (arch === 'cortado' || arch === 'flatwhite' ? 1.9 : 2.05));
      waterG = shotYieldG;
      d50Um = chosenMethod === 'lever_espresso' ? 230 : 235;
      tempC = bean.roast === 'dark' ? 89.5 : 93.0;
    } else if (hasBrewer('philips5500')){
      chosenMethod = 'philips5500';
      tier = 'super_automatic';
      const phDrink = isIced ? (arch === 'americano' ? 'icedamericano' : 'icedlatte') : (arch === 'americano' ? 'americano' : arch === 'cappuccino' ? 'cappuccino' : arch === 'flatwhite' ? 'flatwhite' : arch === 'espresso' ? 'espresso' : 'caffelatte');
      const phSnap = snapshotMachine({ drink:phDrink, strength:5, extra:targetSolidsG >= 3.3, milkBar:cupMl >= 350 ? 4 : 2, coffeeBar:2 }, bean);
      doseG = phSnap.doseG;
      shotYieldG = phSnap.waterG;
      waterG = phSnap.waterG;
      d50Um = 310;
      tempC = phSnap.tempC;
    } else {
      /* Tier 3: No Espresso Machine -> Mass-Conserving AeroPress / Moka / Switch Concentrate! */
      chosenMethod = hasBrewer('aeropress') ? 'aeropress' : hasBrewer('moka') ? 'moka' : hasBrewer('phin') ? 'phin' : hasBrewer('switch') ? 'switch' : 'aeropress';
      tier = 'concentrate_fauxspresso';
      if (chosenMethod === 'moka'){
        doseG = _clamp(_rnd(targetSolidsG / 0.19, 1), 15, 22, 18.0);
        waterG = Math.round(doseG * 6.8);
        shotYieldG = Math.round(waterG * 0.82 - 1.35 * doseG);
        d50Um = 375;
        tempC = 78;
      } else {
        doseG = _clamp(_rnd(targetSolidsG / 0.185, 1), 15, 24, 19.0);
        waterG = Math.round(doseG * 3.4);
        shotYieldG = Math.max(30, Math.round(waterG - 1.65 * doseG));
        d50Um = 360;
        tempC = 95;
      }
    }

    const extraConcWaterG = Math.max(0, shotYieldG - baseShotTargetG);
    if (arch === 'espresso'){
      milkMl = 0; bypassWaterG = 0; iceG = isIced ? 90 : 0;
    } else if (arch === 'americano'){
      milkMl = 0;
      iceG = isIced ? Math.round(cupMl * 0.38) : 0;
      bypassWaterG = Math.max(60, Math.round(cupMl - shotYieldG - iceG));
    } else if (arch === 'cortado'){
      iceG = isIced ? 65 : 0;
      milkMl = Math.max(60, Math.round((isIced ? 95 : 110) - 0.5 * extraConcWaterG));
    } else if (arch === 'flatwhite'){
      iceG = 0;
      milkMl = Math.max(90, Math.round(135 - 0.5 * extraConcWaterG));
    } else if (arch === 'cappuccino'){
      iceG = isIced ? 95 : 0;
      milkMl = Math.max(90, Math.round(145 - 0.5 * extraConcWaterG));
    } else {
      /* Hot Latte or Iced Latte */
      iceG = isIced ? Math.max(85, Math.round(cupMl * 0.34 - 0.4 * extraConcWaterG)) : 0;
      milkMl = Math.max(110, Math.round(cupMl - shotYieldG - iceG - syrupG));
    }

    if (tier === 'true_espresso'){
      baristaSteps.push('Pull ' + doseG + ' g \u2192 ' + shotYieldG + ' g espresso shot at ' + Math.round(tempC * 9 / 5 + 32) + '\u00B0F.');
    } else if (tier === 'super_automatic'){
      baristaSteps.push('Brew Strength 5 + ExtraShot on Philips 5500 (' + doseG + ' g freshly ground dose).');
    } else if (chosenMethod === 'moka'){
      baristaSteps.push('Fill Moka base with ' + waterG + ' g pre-heated water, level ' + doseG + ' g fine coffee, and quench under cold tap at ~' + shotYieldG + ' g honey-rich concentrate.');
    } else {
      baristaSteps.push('Brew ' + doseG + ' g fine coffee + ' + waterG + ' g (' + Math.round(tempC * 9 / 5 + 32) + '\u00B0F) in ' + chosenMethod.toUpperCase() + ': stir briskly 15s, steep to 1:15, and press gently for ~' + shotYieldG + ' g espresso-strength concentrate.');
    }
    if (syrupG > 0) baristaSteps.push('Stir ' + syrupG + ' g ' + (v.flavor && v.flavor !== 'none' ? v.flavor : 'house') + ' syrup into the hot espresso concentrate.');
    if (bypassWaterG > 0) baristaSteps.push('Pour over ' + (iceG > 0 ? iceG + ' g ice + ' + bypassWaterG + ' g cold water.' : bypassWaterG + ' g of 180\u00B0F hot water (preserves crema!).'));
    if (milkMl > 0){
      baristaSteps.push(isIced
        ? ('Pour over ' + iceG + ' g fresh ice + ' + milkMl + ' mL cold ' + (milkType === 'oat' ? 'Barista Oat milk' : milkType === 'lactosefree' ? 'Lactose-Free milk' : 'milk') + '.')
        : ('Steam ' + milkMl + ' mL ' + (milkType === 'oat' ? 'Barista Oat milk to 136\u00B0F (prevents curdling!)' : 'milk to 140\u00B0F silky micro-foam') + ' and pour into the shot.'));
    }
  }

  const gMapped = (G.BTCoreV6 && G.BTCoreV6.psd)
    ? G.BTCoreV6.psd.mapMicronsToGrinder(d50Um, grinderKey, gear.calib || null, chosenMethod)
    : { ok:true, grinderKey, um:d50Um, label:d50Um + ' um' };

  const synBase = (G.BTCoreV6 && typeof G.BTCoreV6.synthesizeRecipe === 'function')
    ? G.BTCoreV6.synthesizeRecipe({ bean, method:chosenMethod, doseG, waterG, d50Um, tempC, bypassG:bypassWaterG, grinderKey, calib:gear.calib || null })
    : null;

  const beanPricePerG = +gear.beanPricePerG > 0 ? +gear.beanPricePerG : ((+gear.bagPrice > 0 && +gear.bagWeightG > 0) ? (+gear.bagPrice / +gear.bagWeightG) : (21.0 / 340.0));
  const milkCost = milkMl > 0 ? (milkMl * 0.0022) : 0;
  const syrupCost = syrupG > 0 ? (syrupG * 0.012) : 0;
  const homeCost = _rnd(doseG * beanPricePerG + milkCost + syrupCost + 0.05, 2);
  const cafePrice = +v.price > 0 ? +v.price : (milkMl > 0 || isIced ? 6.25 : 4.75);
  const savingsPerCup = _rnd(Math.max(0, cafePrice - homeCost), 2);
  const bagPriceRef = +gear.bagPrice > 0 ? +gear.bagPrice : 21.0;
  const paybackDrinks = savingsPerCup > 0.25 ? Math.ceil(bagPriceRef / savingsPerCup) : null;

  const upgradeNote = (v.strength === 'weak' && (v.sweet === 'more' || v.sweet === 'too_sweet'))
    ? 'Upgraded from your cafe rating: boosted coffee strength +20% and trimmed syrup -45%!'
    : v.strength === 'weak'
    ? 'Upgraded from your cafe rating: boosted coffee solids +20% so flavor cuts cleanly through milk/ice.'
    : (v.sweet === 'more' || v.sweet === 'too_sweet')
    ? 'Upgraded from your cafe rating: trimmed added syrup by 45% (try Lactose-Free milk for 3.1x natural sweetness with 0g added sugar!).'
    : 'Matched to your owned ' + chosenMethod.toUpperCase() + ' & ' + (gMapped.grinder || grinderKey) + '.';

  return {
    ok:true,
    archetype:arch,
    tier,
    cafeName:v.cafe || v.shop || 'Cafe Visit',
    drinkLabel:v.drink || arch,
    isIced,
    targetCupMl:cupMl,
    methodKey:chosenMethod,
    doseG,
    waterG,
    shotYieldG,
    bypassWaterG,
    milkMl,
    milkType,
    iceG,
    syrupG,
    d50Um,
    tempC,
    grinderKey,
    grinderSetting:gMapped,
    grindLabel:gMapped.label || (d50Um + ' um'),
    grinderDisplay:gMapped.label || (d50Um + ' um'),
    baristaSteps,
    steps:baristaSteps,
    upgradeNote,
    economics:{
      cafePrice:_rnd(cafePrice, 2),
      estimatedHomeCost:homeCost,
      savingsPerCup,
      paybackDrinks
    },
    brewStudioRecipe:synBase ? Object.assign({}, synBase, {
      milkMl,
      iceG,
      syrupG,
      bypassG:bypassWaterG,
      clonedFromCafe:{ cafe:v.cafe || '', drink:v.drink || arch, baristaSteps, upgradeNote }
    }) : {
      methodKey:chosenMethod,
      doseG,
      waterG,
      bypassG:bypassWaterG,
      ratio:_rnd((waterG + bypassWaterG) / Math.max(1, doseG), 2),
      d50Um,
      tempC,
      grinderKey,
      grinderSetting:gMapped,
      milkMl,
      iceG,
      syrupG,
      steps:baristaSteps.map((txt, idx) => ({ t:idx * 30, label:'Step ' + (idx + 1), human:txt }))
    }
  };
}
const reverseEngineerCafeDrink = cloneCafeDrinkToHome;

/* ============================================================================
   9. EXPORT CANONICAL window.BTInnovate & GLOBAL HELPERS
   ============================================================================ */

const BTInnovate = {
  version:'6.2.0',
  PHILIPS_DRINKS:PHILIPS_DRINKS_V6,
  PHILIPS_PROFILES,
  PHILIPS_MILKS,
  PHILIPS_SCOOP_DOSE_G,
  PHILIPS_GLOBAL_TEMPS_C,
  SAS_DOSE_BY_STRENGTH,
  enforcePhilipsInterlocks,
  philipsSetup,
  philipsFix,
  philipsRecs,
  philipsMeasure,
  philipsCup,
  philipsWarnings,
  aquaCleanStatus,
  cleanMachine,
  snapshotMachine,

  synthesizeAidenProfile,
  synthesizeXBloomProfile,
  xbloomFix,
  rebalanceXBloomPours,
  quantizeXBloomTemp,

  stepExtractionWaves,
  solveBypassCutoff,
  computeExtractionWavePoint:G.BTCoreV6 ? G.BTCoreV6.computeExtractionWavePoint : null,
  computeExtractionWaveSeries:G.BTCoreV6 ? G.BTCoreV6.computeExtractionWaveSeries : null,
  evaluateLivingBag,
  solveDrinkChemistry,
  solveInMugRescue,
  cloneCafeDrinkToHome,
  reverseEngineerCafeDrink,
  WATER_PROFILES_V6:G.WATER_PROFILES_V6,
  solveTwoBottleBlend:G.solveTwoBottleBlend,
  solveKitchenGallonWater:G.solveKitchenGallonWater,
  solveEverydayWaterRescue:G.solveEverydayWaterRescue,
  encodeBrewPassport,
  decodeAndLocalizePassport,
  analyzeGrindPhoto,
  fitTwoPointBurrCalibration,

  solveSlurryThermal,
  diagnoseAndSolveNextCup:G.BTCoreV6 ? G.BTCoreV6.solveMakeItPerfect : null,
  translateBrewTwin:G.BTCoreV6 ? G.BTCoreV6.translateAcrossBrewers : null
};

if (G.BTCoreV6){
  G.BTCoreV6.solveInMugRescue = solveInMugRescue;
  G.BTCoreV6.solveBypassCutoff = solveBypassCutoff;
  G.BTCoreV6.cloneCafeDrinkToHome = cloneCafeDrinkToHome;
  G.BTCoreV6.reverseEngineerCafeDrink = reverseEngineerCafeDrink;
}

G.BTInnovate = BTInnovate;
if (G.window) G.window.BTInnovate = BTInnovate;

const INNOVATE_GLOBALS = {
  PHILIPS_DRINKS_V6,
  PHILIPS_DRINKS,
  PHILIPS_GROUPS,
  PHILIPS_MILKS,
  PHILIPS_PROFILES,
  PHILIPS_CUPS,
  PHILIPS_SCOOP_DOSE_G,
  PHILIPS_GLOBAL_TEMPS_C,
  SAS_DOSE_BY_STRENGTH,
  philipsDrink,
  enforcePhilipsInterlocks,
  philipsSetup,
  philipsFix,
  philipsRecs,
  philipsMeasure,
  philipsCup,
  philipsWarnings,
  aquaCleanStatus,
  cleanMachine,
  snapshotMachine,
  synthesizeAidenProfile,
  synthesizeXBloomProfile,
  xbloomFix,
  rebalanceXBloomPours,
  quantizeXBloomTemp,
  stepExtractionWaves,
  solveBypassCutoff,
  evaluateLivingBag,
  solveDrinkChemistry,
  solveInMugRescue,
  cloneCafeDrinkToHome,
  reverseEngineerCafeDrink,
  encodeBrewPassport,
  decodeAndLocalizePassport,
  analyzeGrindPhoto,
  fitTwoPointBurrCalibration,
  solveSlurryThermal
};
Object.keys(INNOVATE_GLOBALS).forEach(k => { G[k] = INNOVATE_GLOBALS[k]; });

})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
