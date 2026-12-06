import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

function loadAppRuntime() {
  const windowObj = {
    location: { protocol: 'https:', hostname: 'localhost' },
    navigator: {},
    localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
    dispatchEvent: () => {},
    addEventListener: () => {}
  };
  const ctx = vm.createContext({
    window: windowObj,
    self: windowObj,
    globalThis: windowObj,
    console,
    Math,
    Number,
    String,
    Boolean,
    Array,
    Object,
    JSON,
    Date,
    RegExp,
    Error,
    Set,
    Map,
    Uint8Array,
    Uint16Array,
    Int32Array,
    Float64Array,
    DataView,
    TextEncoder,
    TextDecoder,
    parseInt,
    parseFloat,
    isFinite,
    isNaN,
    setTimeout,
    clearTimeout
  });
  windowObj.window = windowObj;
  windowObj.self = windowObj;

  const files = [
    'src/v6/core/01-schema-codecs.js',
    'src/v6/core/02-methods-grinders-water-pk.js',
    'src/v6/core/04-machines-innovations.js',
    'src/v6/core/03-bt-core-v6.js',
    'src/v6/platform/02-bt-ble-codecs.js'
  ];
  for (const rel of files) {
    const abs = path.join(ROOT, rel);
    const code = fs.readFileSync(abs, 'utf8');
    vm.runInContext(code, ctx, { filename: rel });
  }
  return { ctx, win: windowObj };
}

const { ctx, win } = loadAppRuntime();
const core = win.BTCoreV6;
const inn = win.BTInnovate;
const bleCodecs = win.BTBleCodecs || {};
const METHODS = win.METHOD_PHYSICS_V6 || [];
const GRINDERS = win.GRINDERS_ALL_V6 || win.GRINDERS || [];
const GRINDER_CURVES = win.GRINDER_CURVES || {};
const PREGROUND = win.PREGROUND_PROFILES || {};
const encodeXBloom = win.encodeXBloomRecipePayload || bleCodecs.encodeXBloomRecipePayload || (bleCodecs.commands && bleCodecs.commands.encodeXBloomRecipePayload);

assert(core && typeof core.synthesizeRecipe === 'function', 'BTCoreV6.synthesizeRecipe missing');
assert(typeof core.simulateBrew === 'function', 'BTCoreV6.simulateBrew missing');
assert(typeof core.solveMakeItPerfect === 'function', 'BTCoreV6.solveMakeItPerfect missing');
assert(typeof core.solvePersonalTargetRecipe === 'function', 'BTCoreV6.solvePersonalTargetRecipe missing');
assert(inn && typeof inn.synthesizeAidenProfile === 'function', 'BTInnovate.synthesizeAidenProfile missing');
assert(typeof inn.synthesizeXBloomProfile === 'function', 'BTInnovate.synthesizeXBloomProfile missing');
assert(typeof inn.xbloomFix === 'function', 'BTInnovate.xbloomFix missing');
assert(typeof inn.philipsFix === 'function', 'BTInnovate.philipsFix missing');
assert(typeof encodeXBloom === 'function', 'encodeXBloomRecipePayload missing');

let passed = 0;
function check(label, fn) {
  try {
    fn();
    passed++;
  } catch (err) {
    console.error('[FAIL]', label, '->', err && err.stack ? err.stack : err);
    throw err;
  }
}

async function checkAsync(label, fn) {
  try {
    await fn();
    passed++;
  } catch (err) {
    console.error('[FAIL]', label, '->', err && err.stack ? err.stack : err);
    throw err;
  }
}

/* =========================================================================
   SUITE 1: 25 Brewers x 5 Roasts x 4 Processes + Sub-Modes & Physics Checks
   ========================================================================= */
check('Suite 1: 25 brewers x 5 roasts x 4 processes matrix', () => {
  assert.equal(METHODS.length, 25, 'Expected 25 brewers in METHOD_PHYSICS_V6');
  const roasts = ['light', 'medium-light', 'medium', 'medium-dark', 'dark'];
  const processes = ['washed', 'natural', 'honey', 'anaerobic'];
  let totalRuns = 0;

  for (const m of METHODS) {
    for (const roast of roasts) {
      for (const process of processes) {
        const syn = core.synthesizeRecipe({
          bean: { name: `${roast}-${process}`, roast, process, altitude_m: 1650 },
          methodKey: m.key,
          grinderKey: m.key === 'xbloom' ? 'xbloom-studio' : (m.key === 'philips5500' ? 'philips-5500' : 'comandante-c40')
        });
        assert.equal(syn.ok, true, `${m.key}/${roast}/${process} ok`);
        assert(Number.isFinite(syn.tdsPct) && syn.tdsPct > 0.3 && syn.tdsPct < 18, `${m.key} tdsPct valid: ${syn.tdsPct}`);
        assert(Number.isFinite(syn.eyPct) && syn.eyPct > 10 && syn.eyPct <= 100, `${m.key} eyPct valid: ${syn.eyPct}`);
        assert(Number.isFinite(syn.doseG) && syn.doseG >= 1.5, `${m.key} doseG valid: ${syn.doseG}`);
        assert(Number.isFinite(syn.waterG) && syn.waterG > 5, `${m.key} waterG valid: ${syn.waterG}`);
        assert(Number.isFinite(syn.totalWaterG) && syn.totalWaterG >= syn.waterG, `${m.key} totalWaterG valid`);
        assert(Array.isArray(syn.steps) && syn.steps.length >= 1, `${m.key} has steps`);

        /* Monotonic step water & time check */
        let prevTime = -1;
        for (const st of syn.steps) {
          assert(Number.isFinite(st.pourEndS), `${m.key} step pourEndS finite`);
          assert(st.pourStartS == null || st.pourEndS >= st.pourStartS, `${m.key} pourEndS >= pourStartS`);
          assert((st.t != null ? st.t : 0) >= prevTime - 1e-6, `${m.key} monotonic step times`);
          prevTime = st.t != null ? st.t : prevTime;
        }

        /* Kitchen rounding check */
        if (m.key !== 'philips5500') {
          assert(Math.abs(syn.doseG * 2 - Math.round(syn.doseG * 2)) < 1e-6, `${m.key} doseG 0.5g rounded: ${syn.doseG}`);
        }
        if (m.key !== 'espresso' && m.key !== 'lever_espresso' && m.key !== 'moka' && m.key !== 'turkish' && m.key !== 'phin' && m.key !== 'philips5500') {
          assert(Math.abs(syn.waterG % 5) < 1e-6, `${m.key} waterG 5g rounded: ${syn.waterG}`);
        }
        if (!['cold', 'cold_drip', 'instant'].includes(m.key)) {
          assert(Math.abs(syn.tempC - Math.round(syn.tempC)) < 1e-6, `${m.key} tempC whole number: ${syn.tempC}`);
        }
        totalRuns++;
      }
    }
  }
  assert.equal(totalRuns, 500, '500 brewer-roast-process combinations');

  /* Exhaustive sub-mode matrix across ALL 25 brewers */
  const NON_POUROVER_METHODS = new Set([
    'espresso', 'lever_espresso', 'moka', 'turkish', 'phin',
    'cold', 'cold_drip', 'press', 'clever', 'aeropress', 'siphon',
    'pod', 'instant', 'philips5500'
  ]);
  let subModeRuns = 0;
  for (const m of METHODS) {
    const subs = (Array.isArray(m.subModes) && m.subModes.length) ? m.subModes : [{ id: null, label: 'default' }];
    for (const sm of subs) {
      const syn = core.synthesizeRecipe({
        bean: { name: `${m.key}-${sm.id || 'default'}`, roast: 'medium', process: 'washed', altitude_m: 1650 },
        methodKey: m.key,
        subMode: sm.id || undefined,
        grinderKey: m.key === 'xbloom' ? 'xbloom-studio' : (m.key === 'philips5500' ? 'philips-5500' : 'comandante-c40')
      });
      assert.equal(syn.ok, true, `${m.key}/${sm.id} ok`);
      assert(Array.isArray(syn.steps) && syn.steps.length >= 1, `${m.key}/${sm.id} has steps`);

      let prevT = -1;
      let prevEnd = 0;
      for (let i = 0; i < syn.steps.length; i++) {
        const st = syn.steps[i];
        assert(Number.isFinite(st.pourEndS), `${m.key}/${sm.id} step[${i}] pourEndS finite`);
        assert(st.pourStartS == null || st.pourEndS >= st.pourStartS, `${m.key}/${sm.id} step[${i}] pourEndS >= pourStartS`);
        assert(st.holdUntilS == null || st.holdUntilS >= st.pourEndS, `${m.key}/${sm.id} step[${i}] holdUntilS (${st.holdUntilS}) >= pourEndS (${st.pourEndS})`);
        assert((st.t != null ? st.t : 0) >= prevT - 1e-6, `${m.key}/${sm.id} step[${i}] monotonic t`);
        if (st.pourStartS != null && i > 0 && syn.steps[i - 1].actionKind !== 'server_ice') {
          assert(st.pourStartS >= prevEnd, `${m.key}/${sm.id} step[${i}] non-overlapping pourStartS (${st.pourStartS}) >= prev pourEndS (${prevEnd})`);
        }
        prevT = st.t != null ? st.t : prevT;
        prevEnd = st.pourEndS;
      }

      if (m.key !== 'philips5500') {
        assert(Math.abs(syn.doseG * 2 - Math.round(syn.doseG * 2)) < 1e-6, `${m.key}/${sm.id} doseG 0.5g rounded`);
      }
      if (!['espresso', 'lever_espresso', 'moka', 'turkish', 'phin', 'philips5500'].includes(m.key) && !sm.water) {
        assert(Math.abs(syn.waterG % 5) < 1e-6, `${m.key}/${sm.id} waterG 5g rounded`);
      }
      if (syn.isFlashIced || syn.iceG > 0) {
        assert(syn.iceG > 0 && syn.hotWaterG > 0, `${m.key}/${sm.id} flash-iced partitions iceG and hotWaterG`);
        assert(Math.abs((syn.hotWaterG + syn.iceG + (syn.bypassG || 0)) - syn.totalWaterG) <= 1, `${m.key}/${sm.id} flash-iced mass conservation`);
      }
      if (NON_POUROVER_METHODS.has(m.key)) {
        const stepTxt = JSON.stringify(syn.steps);
        assert(!/gooseneck|spiral|3-pulse/i.test(stepTxt), `${m.key}/${sm.id} zero pour-over leak`);
      }
      subModeRuns++;
    }
  }
  assert(subModeRuns >= 60, `Expected >= 60 subMode runs across 25 brewers, ran ${subModeRuns}`);

  /* Regression Fix 1: press:press-cup monotonic timestamps & staircase */
  const pressCupStepsCheck = core.synthesizeRecipe({ bean: { roast: 'medium', process: 'washed' }, methodKey: 'press', subMode: 'press-cup' });
  assert.equal(pressCupStepsCheck.steps[1].pourStartS, 240);
  assert.equal(pressCupStepsCheck.steps[1].pourEndS, 255);
  assert.equal(pressCupStepsCheck.steps[1].holdUntilS, 255);
  assert.equal(pressCupStepsCheck.steps[2].t, 255);
  assert.equal(pressCupStepsCheck.steps[2].pourStartS, 255);
  assert(pressCupStepsCheck.steps[2].pourEndS >= 270, `press-cup Step 3 pourEndS >= 270, got ${pressCupStepsCheck.steps[2].pourEndS}`);
  assert.equal(pressCupStepsCheck.steps[2].holdUntilS, pressCupStepsCheck.steps[2].pourEndS);
  assert.equal(pressCupStepsCheck.stepStaircase[2].t0, 240);
  assert.equal(pressCupStepsCheck.stepStaircase[2].t1, pressCupStepsCheck.steps[2].pourEndS);

  /* Specific physics targets */
  const darkV60 = core.synthesizeRecipe({ bean: { roast: 'dark', process: 'washed' }, methodKey: 'v60' });
  assert(darkV60.tempC >= 86 && darkV60.tempC <= 91, `Dark V60 temp expected 86-91C, got ${darkV60.tempC}`);
  assert(darkV60.eyPct >= 17.5 && darkV60.eyPct <= 20.6, `Dark V60 EY expected ~18.5-20%, got ${darkV60.eyPct}`);

  const lightEsp = core.synthesizeRecipe({ bean: { roast: 'light', process: 'washed' }, methodKey: 'espresso' });
  assert(lightEsp.ratio >= 2.0 && lightEsp.ratio <= 2.6, `Light espresso ratio expected ~2.2, got ${lightEsp.ratio}`);
  assert(lightEsp.eyPct >= 19.5 && lightEsp.eyPct <= 22.8, `Light espresso EY expected ~20.5-21.8%, got ${lightEsp.eyPct}`);

  /* Instant coffee soluble dissolution */
  const inst = core.synthesizeRecipe({ bean: { roast: 'medium', process: 'washed' }, methodKey: 'instant' });
  assert.equal(inst.eyPct, 100, 'Instant EY must be 100%');
  assert.equal(inst.simulation.waterBalanceResidualG, 0, 'Instant residual zero');

  /* French press press-cup not clamped at 16.5 */
  const pressCup = core.synthesizeRecipe({ bean: { roast: 'medium', process: 'washed' }, methodKey: 'press', subMode: 'press-cup' });
  assert(pressCup.ratio >= 17.5, `press-cup ratio must reach ~18.0, got ${pressCup.ratio}`);

  /* Coarse preground espresso must NOT choke */
  const coarseEspSim = core.simulateBrew({ methodKey: 'espresso', doseG: 18, waterG: 36, d50Um: 460, kettleTempC: 93 });
  assert(coarseEspSim.brewTimeS < 18, `Coarse 460um espresso must be a fast gusher (<18s), got ${coarseEspSim.brewTimeS}s`);

  /* Hybrid valve exclusion on tricolate-open + switch-steep */
  const tricOpen = core.synthesizeRecipe({ bean: { roast: 'light', process: 'washed' }, methodKey: 'tricolate', subMode: 'tricolate-open' });
  assert(!tricOpen.steps.some(s => /valve|close/i.test(s.label || '')), 'tricolate-open must not emit valve steps');
  const swSteep = core.synthesizeRecipe({ bean: { roast: 'medium', process: 'washed' }, methodKey: 'switch', subMode: 'switch-steep' });
  assert(swSteep.steps.some(s => s.valveState === 'closed'), 'switch-steep must close valve');
  const swStd = core.synthesizeRecipe({ bean: { roast: 'medium', process: 'washed' }, methodKey: 'switch', subMode: 'standard' });
  const closeStep = swStd.steps.find(s => s.actionKind === 'valve_close');
  const flushStep = swStd.steps.find(s => s.actionKind === 'flush');
  if (closeStep && flushStep) {
    assert(closeStep.t >= flushStep.pourEndS + 5, `Switch close time (${closeStep.t}) >= flushEnd+5 (${flushStep.pourEndS + 5})`);
  }

  /* Espresso non-overlapping pourEndS */
  for (let i = 1; i < lightEsp.steps.length; i++) {
    assert(lightEsp.steps[i].pourStartS >= lightEsp.steps[i - 1].pourEndS, 'Espresso steps must not overlap');
  }

  /* No 'lid off ~45 s' hallucinated copy anywhere */
  const coldRec = core.synthesizeRecipe({ bean: { roast: 'medium' }, methodKey: 'cold' });
  assert(!JSON.stringify(darkV60.steps).includes('lid off') && !JSON.stringify(coldRec.steps).includes('lid off'), 'No lid off ~45s copy');
});

/* =========================================================================
   SUITE 2: Flash-Iced & Bypass Mass / Enthalpy Conservation
   ========================================================================= */
check('Suite 2: Flash-Iced & Bypass mass and enthalpy conservation', () => {
  const icedCases = [
    { methodKey: 'v60', subMode: 'v60-iced' },
    { methodKey: 'aiden', subMode: 'aiden_flash_iced' },
    { methodKey: 'xbloom', subMode: 'xb_iced' },
    { methodKey: 'press', subMode: 'press-iced' },
    { methodKey: 'origami', subMode: 'origami-iced' }
  ];
  for (const tc of icedCases) {
    const syn = core.synthesizeRecipe({ bean: { roast: 'light', process: 'washed' }, methodKey: tc.methodKey, subMode: tc.subMode });
    assert(syn.iceG > 0, `${tc.methodKey}/${tc.subMode} must partition iceG > 0`);
    assert(syn.hotWaterG > 0 && syn.totalWaterG > syn.hotWaterG, `${tc.methodKey} totalWaterG > hotWaterG`);
    assert(Math.abs((syn.hotWaterG + syn.iceG + (syn.bypassG || 0)) - syn.totalWaterG) <= 1, `${tc.methodKey} water mass conservation`);
    assert(syn.steps.some(s => s.actionKind === 'server_ice' || /ice/i.test(s.label || '')), `${tc.methodKey} must include server ice step`);
    /* Diluted TDS must match diluted total beverage */
    const hotSim = core.simulateBrew({ methodKey: tc.methodKey, doseG: syn.doseG, waterG: syn.hotWaterG, d50Um: syn.d50Um, kettleTempC: syn.kettleTempC });
    assert(syn.tdsPct < hotSim.tdsPct, `${tc.methodKey} iced TDS (${syn.tdsPct}) < undiluted hot TDS (${hotSim.tdsPct})`);
  }

  for (const subMode of ['ap-concentrate', 'ap-prismo']) {
    const ap = core.synthesizeRecipe({ bean: { roast: 'medium', process: 'washed' }, methodKey: 'aeropress', subMode });
    assert(ap.bypassG > 40, `${subMode} must include clean bypass water (${ap.bypassG}g)`);
    assert(Math.abs((ap.hotWaterG + ap.iceG + ap.bypassG) - ap.totalWaterG) <= 1, `${subMode} bypass mass conservation`);
    assert(ap.steps.some(s => /bypass|dilut/i.test((s.label || '') + ' ' + (s.human || ''))), `${subMode} must include bypass step`);
  }

  /* Regression Fix 2: xBloom cradle-clamp resync (xpod 20g->16g & 90g->20g xb_iced) */
  const xbXpodClamp = core.synthesizeRecipe({
    bean: { roast: 'light', process: 'washed' },
    methodKey: 'xbloom',
    subMode: 'xb_iced',
    xbModel: 'original',
    xbVessel: 'xpod',
    doseG: 20,
    ratio: 16
  });
  assert.equal(xbXpodClamp.doseG, 16, 'xpod clamps 20g -> 16g');
  assert.equal(xbXpodClamp.doseG, xbXpodClamp.xbloomProfile.doseG);
  assert.equal(xbXpodClamp.simulation.doseG, 16, 'simulation.doseG matches clamped 16g');
  assert.equal(xbXpodClamp.hotWaterG, xbXpodClamp.xbloomProfile.waterG);
  assert.equal(xbXpodClamp.iceG, xbXpodClamp.xbloomProfile.iceG);
  assert.equal(xbXpodClamp.hotWaterG + xbXpodClamp.iceG + (xbXpodClamp.bypassG || 0), xbXpodClamp.totalWaterG);
  assert.equal(xbXpodClamp.totalWaterG, xbXpodClamp.xbloomProfile.totalWaterG);
  assert.equal(xbXpodClamp.ratio, 20, `xpod clamped 320g / 16g => ratio 20, got ${xbXpodClamp.ratio}`);
  assert(xbXpodClamp.tdsPct < 1.30 && xbXpodClamp.tdsPct === xbXpodClamp.simulation.tdsPct, `xpod clamped diluted TDS ~1.12% (not 1.43%), got ${xbXpodClamp.tdsPct}`);

  const xbMegaClamp = core.synthesizeRecipe({
    bean: { roast: 'light', process: 'washed' },
    methodKey: 'xbloom',
    subMode: 'xb_iced',
    doseG: 90
  });
  assert.equal(xbMegaClamp.doseG, 20, 'omni2 clamps 90g -> 20g');
  assert.equal(xbMegaClamp.simulation.doseG, 20, 'simulation.doseG matches 20g');
  assert.equal(xbMegaClamp.hotWaterG, xbMegaClamp.xbloomProfile.waterG);
  assert.equal(xbMegaClamp.iceG, xbMegaClamp.xbloomProfile.iceG);
  assert.equal(xbMegaClamp.hotWaterG + xbMegaClamp.iceG + (xbMegaClamp.bypassG || 0), xbMegaClamp.totalWaterG);
  assert.equal(xbMegaClamp.totalWaterG, xbMegaClamp.xbloomProfile.totalWaterG);
  assert.equal(xbMegaClamp.tdsPct, xbMegaClamp.simulation.tdsPct);
  assert.equal(xbMegaClamp.eyPct, xbMegaClamp.simulation.eyPct);
});

/* =========================================================================
   SUITE 3: Grinder Matrix (55 Grinders + 3 Pre-Ground + Single Filter Scaling)
   ========================================================================= */
check('Suite 3: 55 grinders + 3 preground + single filter scaling', () => {
  assert.equal(GRINDERS.length, 55, `Expected 55 grinders, got ${GRINDERS.length}`);
  assert(Object.keys(PREGROUND).length >= 3, 'Expected >=3 preground profiles');

  for (const g of GRINDERS) {
    const gKey = g.key;
    for (const [mKey, um] of [['espresso', 260], ['v60', 560], ['press', 920]]) {
      const m = core.psd.mapMicronsToGrinder(um, gKey, null, mKey);
      assert(m && Number.isFinite(m.um), `${gKey}/${mKey} mapMicronsToGrinder failed`);
      if (m.clicks != null && !m.preground && g.kind !== 'calibrate') {
        assert(!Number.isNaN(m.clicks), `${gKey}/${mKey} clicks NaN`);
        assert(m.label && m.label.length > 0, `${gKey}/${mKey} label present`);
        /* Verify no click clobbering on 0.5/0.25/0.1 formats */
        const inc = m.clickInc || 1;
        const snapped = Math.round(m.clicks / inc) * inc;
        assert(Math.abs(m.clicks - snapped) < 0.05, `${gKey} clicks ${m.clicks} aligned to inc ${inc}`);
      }
    }
  }

  /* Verify preground clog warning gating */
  const espPg = PREGROUND['preground-grocery-espresso'];
  assert.equal(espPg.forMethod('v60').incompatible, true);
  assert.match(espPg.forMethod('v60').note, /clog/i, 'Grocery espresso warns clog on v60 paper filter');
  assert(!/clog/i.test(espPg.forMethod('cold').note), 'Grocery espresso never warns paper-clog on cold brew');
  assert.match(espPg.forMethod('turkish').note, /Ibrik|Turkish|cezve/i);
  assert.match(espPg.forMethod('philips5500').note, /bypass|hopper|Philips/i);
  assert.match(espPg.forMethod('phin').note, /Phin/i);

  /* Check Core applies filter umMult once, and 05-tab-brew-studio.js does NOT double-scale it */
  const defaultV60 = core.synthesizeRecipe({ bean: { roast: 'medium' }, methodKey: 'v60' });
  const sibaristFast = core.synthesizeRecipe({ bean: { roast: 'medium' }, methodKey: 'v60', filterId: 'cone-sibarist' });
  assert(sibaristFast.d50Um < defaultV60.d50Um, 'cone-sibarist should synthesize finer D50 than standard V60');
  assert(Math.abs(sibaristFast.d50Um / defaultV60.d50Um - 0.86) < 0.03, `Single 0.86x filter umMult scaling expected (${sibaristFast.d50Um}/${defaultV60.d50Um})`);

  const ui05 = fs.readFileSync(path.join(ROOT, 'src/v6/ui/05-tab-brew-studio.js'), 'utf8');
  const synthSection = ui05.slice(ui05.indexOf('function synthesizeScienceIntoApp'), ui05.indexOf('function runCurrentSynthesis'));
  assert(!synthSection.includes('fV6.umMult'), '05-tab-brew-studio.js synthesizeScienceIntoApp must NOT re-apply fV6.umMult');
  assert(!synthSection.includes('0.91'), '05-tab-brew-studio.js synthesizeScienceIntoApp must NOT double-scale 0.91 iced grind');

  /* Regression Fix 5: rescaleAidenGrindForWater passes total waterG: wG (not pre-split hotW) to Core */
  const rescaleSection = ui05.slice(ui05.indexOf('function rescaleAidenGrindForWater'), ui05.indexOf('function fmtClock'));
  assert(/waterG:\s*wG\b/.test(rescaleSection), 'rescaleAidenGrindForWater must pass total waterG: wG to Core');
  assert(!/waterG:\s*hotW\b/.test(rescaleSection), 'rescaleAidenGrindForWater must NOT pass pre-split waterG: hotW to Core');
  assert(rescaleSection.includes('fDef.umMult'), 'rescaleAidenGrindForWater fallback normalizes fV6.umMult by fDef.umMult');
});

/* =========================================================================
   SUITE 4: Continuous Multi-Origin Blend Interpolation (2, 3, 4 Components)
   ========================================================================= */
check('Suite 4: Continuous N>=2 blend interpolation & dose protection', () => {
  /* 4-component blend summing to 100g must NOT overwrite 18g Espresso or 15g V60 dose */
  const fourWay = [
    { coffee: { name: 'Col A', process: 'washed', roast: 'light', altitude_m: 1900 }, weight_g: 40 },
    { coffee: { name: 'Braz B', process: 'natural', roast: 'medium-dark', altitude_m: 1000 }, weight_g: 30 },
    { coffee: { name: 'Eth C', origin: 'Ethiopia', process: 'honey', roast: 'light', altitude_m: 2100 }, weight_g: 20 },
    { coffee: { name: 'Decaf D', process: 'ea-decaf', roast: 'medium', decaf: 'yes', altitude_m: 1600 }, weight_g: 10 }
  ];
  const espBlend = core.synthesizeRecipe({ bean: { is_blend: true, components: fourWay }, methodKey: 'espresso' });
  assert(espBlend.doseG >= 16 && espBlend.doseG <= 20, `Espresso dose must stay ~18g, NOT 100g blend sum! Got ${espBlend.doseG}`);
  assert(espBlend.blendBreakdown && espBlend.blendBreakdown.components.length === 4, 'All 4 blend components preserved (no slice(0,2))');

  /* Changing component 3/4 decaf share must visibly affect decafPct & grind */
  const noDecafComp = fourWay.slice(0, 3).concat([{ coffee: { name: 'Wash D', process: 'washed', roast: 'medium', altitude_m: 1600 }, weight_g: 10 }]);
  const withMoreDecaf = fourWay.slice(0, 2).concat([
    { coffee: { name: 'Decaf C', process: 'ea-decaf', roast: 'medium', decaf: 'yes', altitude_m: 1600 }, weight_g: 20 },
    { coffee: { name: 'Decaf D', process: 'ea-decaf', roast: 'medium', decaf: 'yes', altitude_m: 1600 }, weight_g: 10 }
  ]);
  const r0 = core.synthesizeRecipe({ bean: { is_blend: true, components: noDecafComp }, methodKey: 'v60' });
  const r30 = core.synthesizeRecipe({ bean: { is_blend: true, components: withMoreDecaf }, methodKey: 'v60' });
  assert(r0.caffeineMg > r30.caffeineMg, `Component 3/4 decaf must smoothly drop caffeine (${r0.caffeineMg} -> ${r30.caffeineMg})`);

  /* Smooth sweep across 0 -> 25 -> 50 -> 75 -> 100% Ethiopia washed/natural without step cliff */
  const temps = [];
  for (const w of [0, 25, 50, 75, 100]) {
    const comps = [];
    if (w > 0) comps.push({ coffee: { origin: 'Ethiopia', process: 'natural', roast: 'light', altitude_m: 2050 }, weight_g: w });
    if (100 - w > 0) comps.push({ coffee: { origin: 'Brazil', process: 'washed', roast: 'medium-dark', altitude_m: 1050 }, weight_g: 100 - w });
    const beanArg = comps.length > 1 ? { is_blend: true, components: comps } : comps[0].coffee;
    const rec = core.synthesizeRecipe({ bean: beanArg, methodKey: 'v60', preserveRecipeParams: false });
    temps.push(rec.slurryMeanC);
  }
  for (let i = 1; i < temps.length; i++) {
    assert(temps[i] >= temps[i - 1] - 0.1, `Monotonic smooth blend slurryMeanC sweep: ${temps.join(', ')}`);
  }
});

/* =========================================================================
   SUITE 5: 5-Turn Dial-In Loops, Single-Lever, Trace, Zero Reversal & History
   ========================================================================= */
check('Suite 5: Dial-in loops, flowchartTrace, zero Sour->Coarser, history & personalization', () => {
  /* Multi-turn loop on V60 starting sour */
  let rec = core.synthesizeRecipe({ bean: { roast: 'light', process: 'washed' }, methodKey: 'v60', d50Um: 720, preserveRecipeParams: true });
  const hist = [];
  for (let turn = 0; turn < 5; turn++) {
    const res = core.solveMakeItPerfect(rec, { symptom: turn < 3 ? 'sour' : 'balanced', dx: turn < 3 ? -0.55 : 0.0, dy: 0, stars: turn < 3 ? 2.5 : 5, tdsMeasured: false }, hist);
    assert(res.flowchartTrace && res.flowchartTrace.freshnessCheck && res.flowchartTrace.timeCheck && res.flowchartTrace.diagnosis && Array.isArray(res.flowchartTrace.blockedMoves) && res.flowchartTrace.primaryFix && res.flowchartTrace.beforeAfterDiff, `Turn ${turn} missing flowchartTrace keys`);
    if (turn < 3) {
      assert(res.grindDeltaUm < 0, `Turn ${turn} sour must go finer, got ${res.grindDeltaUm}`);
      assert.equal(res.tempDeltaC, 0, `Turn ${turn} single-lever sour must hold tempC when grind unlocked, got ${res.tempDeltaC}`);
      assert.equal(res.isBalanced, false, `Turn ${turn} active dial-in must set isBalanced === false`);
      hist.push({ methodKey: 'v60', d50Um: rec.d50Um, dx: -0.55, rating10: 5.0 });
      rec = Object.assign({}, rec, res.nextRecipe);
    } else {
      assert.equal(res.convergenceMode, 'sweet_spot_locked');
      assert.equal(res.isBalanced, true, 'sweet_spot_locked must set isBalanced === true');
    }
  }

  /* Regression Fix 6: explicit isBalanced booleans on all solveMakeItPerfect return paths */
  const staleRes = core.solveMakeItPerfect(
    core.synthesizeRecipe({ bean: { roast: 'medium' }, methodKey: 'v60' }),
    { symptom: 'stale', dx: -0.3 },
    []
  );
  assert.equal(staleRes.convergenceMode, 'freshness_check_hold');
  assert.equal(staleRes.isBalanced, false);

  const clueRes = core.solveMakeItPerfect(
    core.synthesizeRecipe({ bean: { roast: 'medium' }, methodKey: 'v60' }),
    { stars: 2.0 },
    []
  );
  assert.equal(clueRes.convergenceMode, 'needs_sensory_clue');
  assert.equal(clueRes.isBalanced, false);

  const goldRes = core.solveMakeItPerfect(
    core.synthesizeRecipe({ bean: { roast: 'medium' }, methodKey: 'v60' }),
    { dial_locked: 'yes', dx: 0, dy: 0 },
    []
  );
  assert.equal(goldRes.convergenceMode, 'golden_lock_hold');
  assert.equal(goldRes.isBalanced, true);

  /* Anti-reversal checks: Slow time + sour, Case C worsening sour, H3 without verified tdsMeasured */
  const baseV60 = core.synthesizeRecipe({ bean: { roast: 'medium', process: 'washed' }, methodKey: 'v60' });
  const slowSour = core.solveMakeItPerfect(baseV60, { symptom: 'sour', dx: -0.60, actualTimeS: 260, targetTimeS: 170, tdsMeasured: false }, []);
  assert(slowSour.grindDeltaUm <= 0, `Slow sour must NEVER go coarser! Got ${slowSour.grindDeltaUm}`);

  const caseCSour = core.solveMakeItPerfect(
    Object.assign({}, baseV60, { d50Um: 520 }),
    { symptom: 'sour', dx: -0.75, tdsMeasured: false },
    [{ methodKey: 'v60', d50Um: 580, dx: -0.45, rating10: 6.0 }]
  );
  assert(caseCSour.grindDeltaUm <= 0, `Case C sour must NEVER go coarser! Got ${caseCSour.grindDeltaUm}`);

  const h3Unverified = core.solveMakeItPerfect(baseV60, { symptom: 'sour', dx: -0.50, tdsPct: 1.55, eyPct: 23.4, tdsMeasured: false }, []);
  assert(h3Unverified.grindDeltaUm <= 0, `H3 without tdsMeasured=true must NEVER go coarser! Got ${h3Unverified.grindDeltaUm}`);

  /* Regression Fix 3: omitted tdsMeasured with bare simulated tdsPct/eyPct must NOT activate R2 or flip sour coarser */
  const simEchoHighEy = core.solveMakeItPerfect(baseV60, { symptom: 'sour', dx: -0.55, tdsPct: 1.55, eyPct: 23.5 }, []);
  assert(simEchoHighEy.grindDeltaUm <= 0, `Omitted tdsMeasured with tdsPct 1.55/eyPct 23.5 must stay finer, got ${simEchoHighEy.grindDeltaUm}`);
  assert.equal(simEchoHighEy.r2Discrepancy.active, false, 'Omitted tdsMeasured must leave r2Discrepancy.active === false');

  const simEchoBalanced = core.solveMakeItPerfect(baseV60, { symptom: 'sour', dx: -0.55, tdsPct: 1.38, eyPct: 20.2 }, []);
  assert.equal(simEchoBalanced.r2Discrepancy.active, false, 'Omitted tdsMeasured must not trigger H3_personal_palate_offset');
  assert.notEqual(simEchoBalanced.topHypothesis.id, 'H3_personal_palate_offset');
  assert(simEchoBalanced.grindDeltaUm < 0, 'Omitted tdsMeasured sour continues finer cleanly');

  const trueMeasHighEy = core.solveMakeItPerfect(baseV60, { symptom: 'sour', dx: -0.55, tdsPct: 1.55, eyPct: 23.5, tdsMeasured: true }, []);
  assert.equal(trueMeasHighEy.r2Discrepancy.active, true, 'Explicit tdsMeasured: true still activates R2 reconciliation');

  /* pourStructureShift strictly gated to MANUAL_POUROVER_SET */
  for (const nonManual of ['aiden', 'xbloom', 'drip', 'pulsar', 'switch', 'aeropress']) {
    const mRec = core.synthesizeRecipe({ bean: { roast: 'medium' }, methodKey: nonManual });
    const mFix = core.solveMakeItPerfect(mRec, { symptom: 'uneven', dx: 0.90, dy: -0.60, stars: 2.0 }, []);
    assert.equal(mFix.pourStructureShift, null, `${nonManual} must NEVER receive manual pourStructureShift`);
    assert(mFix.flowchartTrace.blockedMoves.includes('pour_structure_non_manual_brewer'), `${nonManual} blockedMoves trace`);
  }

  /* Single-lever on instant & pod */
  const instFix = core.solveMakeItPerfect(core.synthesizeRecipe({ bean: { roast: 'medium' }, methodKey: 'instant' }), { symptom: 'weak', dy: -0.65, stars: 2.5 }, []);
  assert.equal(instFix.grindDeltaUm, 0);
  assert.equal(instFix.tempDeltaC, 0);
  assert(instFix.ratioDelta < 0, 'Weak instant tightens ratio');

  const podFix = core.solveMakeItPerfect(core.synthesizeRecipe({ bean: { roast: 'medium' }, methodKey: 'pod' }), { symptom: 'bitter', dx: 0.65, stars: 2.5 }, []);
  assert.equal(podFix.grindDeltaUm, 0);
  assert.equal(podFix.tempDeltaC, 0);
  assert(podFix.ratioDelta < 0, 'Bitter pod pulls shorter volume');

  /* Machine-native trace for philips5500 & xbloom */
  const phRec = core.synthesizeRecipe({ bean: { roast: 'medium' }, methodKey: 'philips5500' });
  const phFix = core.solveMakeItPerfect(phRec, { symptom: 'sour', dx: -0.55, stars: 2.5 }, []);
  assert(phFix.flowchartTrace.philipsFix && phFix.flowchartTrace.philipsFix.lever, 'philipsFix wired into solveMakeItPerfect');

  const xbRec = core.synthesizeRecipe({ bean: { roast: 'light' }, methodKey: 'xbloom' });
  const xbFix = core.solveMakeItPerfect(xbRec, { symptom: 'bitter', dx: 0.55, stars: 2.5 }, []);
  assert(xbFix.flowchartTrace.xbloomFix && xbFix.flowchartTrace.xbloomFix.lever, 'xbloomFix wired into solveMakeItPerfect');

  /* Same-bag Golden Lock & Cross-bag transfer + solvePersonalTargetRecipe forwarding */
  const bean = { id: 'bag-1', name: 'Test Ethiopia', roast: 'light', process: 'washed' };
  const lockedSyn = core.synthesizeRecipe({
    bean, methodKey: 'v60',
    history: [{ coffee_name: 'Test Ethiopia', methodKey: 'v60', d50Um: 515, tempC: 96, ratio: 16.5, stars: 5, dial_locked: 'yes' }]
  });
  assert.equal(lockedSyn.locked, true);
  assert.equal(lockedSyn.d50Um, 515);

  const pers = core.solvePersonalTargetRecipe(
    Object.assign({}, baseV60, { filterId: 'cone-sibarist', altitudeM: 1600, water: { kh: 35, gh: 70 } }),
    { archetype: 'Sweet & Bright', cStarPct: 1.44, eStarPct: 20.6, confidence: 0.9 },
    win.methodPhysicsFor('v60'),
    core.simulateBrew
  );
  assert.equal(pers.ok, true);
  assert(Math.round(pers.steps[pers.steps.length - 1].toG) === Math.round(pers.waterG), 'Personalized steps match waterG');

  /* Regression Fix 4: solvePersonalTargetRecipe propagates altitude boil cap (boilC, cappedByBoil, tempC, kettleTempC) */
  const lightV60 = core.synthesizeRecipe({ bean: { roast: 'light', process: 'washed' }, methodKey: 'v60' });
  const persAlt = core.solvePersonalTargetRecipe(
    Object.assign({}, lightV60, { filterId: 'cone-fast-abaca', water: { kh: 115, gh: 150 }, altitudeM: 1800 }),
    { archetype: 'Sweet & Bright', targetTdsPct: 1.42, targetEyPct: 20.5, confidence: 0.9 },
    win.methodPhysicsFor('v60'),
    core.simulateBrew
  );
  assert(persAlt.boilC < 95 && Math.abs(persAlt.boilC - 93.9) < 0.15, `1800m boilC ~93.9, got ${persAlt.boilC}`);
  assert.equal(persAlt.cappedByBoil, true, '1800m light V60 must preserve cappedByBoil === true');
  assert(persAlt.kettleTempC < persAlt.boilC, `1800m kettleTempC (${persAlt.kettleTempC}) must be capped below boilC (${persAlt.boilC})`);
  assert.equal(persAlt.tempC, persAlt.kettleTempC);
});

/* =========================================================================
   SUITE 6: Machine Synthesizer Parity (Aiden, Philips 5500, xBloom)
   ========================================================================= */
check('Suite 6: Aiden, Philips 5500, xBloom synthesizer parity', () => {
  assert.equal(inn.PHILIPS_SCOOP_DOSE_G, 8.5, 'PHILIPS_SCOOP_DOSE_G === 8.5');
  assert(inn.PHILIPS_GLOBAL_TEMPS_C && inn.PHILIPS_GLOBAL_TEMPS_C[1] === 88 && inn.PHILIPS_GLOBAL_TEMPS_C[3] === 93, 'PHILIPS_GLOBAL_TEMPS_C exported');

  const phSnap = inn.snapshotMachine('philips5500', { drinkId: 'travelmug', travelSizeMl: 340, strength: 4, scoopMode: true, globalTemp: 3 }, { roast: 'medium' });
  assert.equal(phSnap.doseG, 8.5);
  assert.equal(phSnap.coffeeMl + phSnap.waterMl, 340);
  assert.equal(phSnap.waterG, 340);

  const phIcedFix = inn.philipsFix('sour', { strength: 3, tempLevel: 2, grinderStep: 6, coffeeBar: 2, waterBar: 2, isIced: true }, {});
  assert.equal(phIcedFix.tempDelta, 0, 'philipsFix tempDelta forced 0 when isIced === true');
  assert('hopperDelta' in phIcedFix && 'coffeeBarDelta' in phIcedFix && 'lever' in phIcedFix);

  const aiden = core.synthesizeRecipe({ bean: { roast: 'light', process: 'washed' }, methodKey: 'aiden', subMode: 'aiden_flash_iced', doseG: 20, waterG: 320 });
  const ap = aiden.aidenProfile;
  assert(ap && Array.isArray(ap.steps) && ap.steps.length >= 2, 'Aiden profile has steps');
  const sumPulse = ap.pulseVolumesMl.reduce((a, b) => a + b, 0);
  assert.equal(ap.bloomWaterMl + sumPulse, ap.waterMl, `Aiden bloom+pulses (${ap.bloomWaterMl + sumPulse}) === waterMl (${ap.waterMl})`);
  assert.equal(ap.hotWaterG + ap.iceG, ap.totalWaterG, 'Aiden iced enthalpy conservation');

  const xbThird = inn.synthesizeXBloomProfile({ roast: 'medium', process: 'washed' }, { model: 'studio', vessel: 'third_party', doseG: 22, ratio: 16, preGround: true });
  assert.equal(xbThird.agitationLockedOff, true, 'third_party vessel locks off agitation');
  assert.equal(xbThird.grindStep, 0xFE, 'preGround sets 0xFE');
  assert.equal(xbThird.rpm, 0, 'preGround sets 0 RPM');
  assert.equal(xbThird.opcode, 0x44, 'preGround sets opcode 0x44');
  assert(!xbThird.pours.some(p => p.pattern === 'river'), 'No river pattern allowed');
  assert(xbThird.totalSecs !== 175 || xbThird.totalSecs > 90, 'Computed realistic totalSecs');

  const xbFixBitter = inn.xbloomFix('bitter', xbThird, { preGround: true });
  assert.equal(xbFixBitter.lever, 'temp', 'Pre-ground xBloom bitter falls back to temperature');
});

/* =========================================================================
   SUITE 7: xBloom Binary BLE Codec Verification (0x41 / 0x44 / 0xFE)
   ========================================================================= */
check('Suite 7: xBloom binary BLE codecs 0x41 / 0x44 / 0xFE', () => {
  /* Verify CRC-16 Modbus + Whole Bean Original (clamp 1..30, 85 RPM) + >=95.5 temp -> 100 + river -> 2 + >127mL split */
  const pktOrig = encodeXBloom({
    model: 'original',
    doseG: 16,
    ratio: 16.0,
    grindStep: 55,
    rpm: 120,
    vessel: 'third_party',
    pours: [
      { volumeMl: 48, temp: 96, pattern: 'spiral', flowRateMls: 3.5, pauseS: 30, agitation: 'before' },
      { volumeMl: 208, temp: 93, pattern: 'river', flowRateMls: 3.2, pauseS: 0, agitation: 'after' }
    ]
  }, { wholeBean: true });

  assert.equal(pktOrig[0], 0x58);
  assert.equal(pktOrig[1], 0x42);
  assert.equal(pktOrig[2], 0x41, 'Whole bean opcode 0x41');
  assert.equal(pktOrig[6], 30, 'Original model grindStep clamped to 30');
  assert.equal(pktOrig[7], 85, 'Original model RPM forced to 85');

  const segCount = pktOrig[8];
  assert.equal(segCount, 3, '208 mL pour split into 127 + 81 -> 3 segments total');
  let sumVol = 0;
  for (let i = 0; i < segCount; i++) {
    const off = 9 + i * 6;
    sumVol += pktOrig[off];
    assert.equal(pktOrig[off + 5], 0, 'third_party vessel locks agitation byte to 0');
  }
  assert.equal(sumVol, 48 + 208, 'Total volume preserved across >127 mL split');
  assert.equal(pktOrig[9 + 1], 100, '>= 95.5 C maps to 100 (BP)');
  assert.equal(pktOrig[9 + 6 + 2], 2, 'river pattern maps to circular code 2');

  /* Pre-ground Studio packet: 0x44, 0xFE, 0x00 RPM */
  const pktPg = encodeXBloom({
    model: 'studio',
    doseG: 15,
    ratio: 16,
    preGround: true,
    rpm: 90,
    pours: [{ volumeMl: 240, temp: 93, pattern: 'center', flowRateMls: 3.3, pauseS: 0 }]
  }, { preGround: true });
  assert.equal(pktPg[2], 0x44, 'Pre-ground opcode 0x44');
  assert.equal(pktPg[6], 0xFE, 'Pre-ground grind byte 0xFE');
  assert.equal(pktPg[7], 0x00, 'Pre-ground RPM byte 0x00');
});

/* =========================================================================
   SUITE 8: Centralized R2 Telemetry, Non-Reversal, Aiden Iced/Clamp & xBloom Parity
   ========================================================================= */
await checkAsync('Suite 8: Centralized R2 telemetry, non-reversal guards, CSV round-trip, Aiden & xBloom parity', async () => {
  /* 1. 5-turn dial-in loops across ALL grindable methods pushing unmeasured rec0 history */
  const nonGrindable = new Set(['pod', 'instant', 'philips5500', 'cold', 'cold_drip']);
  const grindableMethods = METHODS.filter(m => !nonGrindable.has(m.key));
  assert(grindableMethods.length >= 16, `Expected >=16 grindable methods, got ${grindableMethods.length}`);

  for (const m of grindableMethods) {
    let rec = core.synthesizeRecipe({
      bean: { roast: 'light', process: 'washed' },
      methodKey: m.key,
      grinderKey: m.key === 'xbloom' ? 'xbloom-studio' : 'comandante-c40'
    });
    const hist = [];
    for (let turn = 0; turn < 5; turn++) {
      const mip = core.solveMakeItPerfect(rec, { symptom: 'sour', dx: -0.55, stars: 2.5 }, hist);
      assert(mip.grindDeltaUm <= 0, `${m.key} turn ${turn} sour with unmeasured rec0 hist must NOT go coarser (got ${mip.grindDeltaUm})`);
      assert.notEqual(mip.convergenceMode, 'regula_falsi_bracket', `${m.key} turn ${turn} regula_falsi_bracket must not fire on unmeasured sour history`);
      assert.equal(mip.r2Discrepancy.active, false, `${m.key} turn ${turn} r2Discrepancy must remain inactive`);
      hist.push(Object.assign({}, rec, { symptom: 'sour', stars: 2.5, rating10: 5 }));
      rec = Object.assign({}, rec, mip.nextRecipe);
    }
  }

  /* 2. damped_secant directional sign guard & R2-only sour bracket block */
  const baseV60 = core.synthesizeRecipe({ bean: { roast: 'medium', process: 'washed' }, methodKey: 'v60' });
  const secantSour = core.solveMakeItPerfect(
    Object.assign({}, baseV60, { d50Um: 520 }),
    { symptom: 'sour', dx: -0.35, tdsMeasured: false },
    [{ methodKey: 'v60', d50Um: 460, dx: -0.75, rating10: 4.5 }]
  );
  assert(secantSour.grindDeltaUm <= 0, `damped_secant sour guard must not go coarser, got ${secantSour.grindDeltaUm}`);

  const r2SourHist = core.solveMakeItPerfect(
    Object.assign({}, baseV60, { d50Um: 520 }),
    { symptom: 'sour', dx: -0.55, tdsMeasured: false },
    [{ methodKey: 'v60', d50Um: 580, symptom: 'sour', tdsMeasured: true, measuredEyPct: 23.0, rating10: 5.0 }]
  );
  assert(r2SourHist.grindDeltaUm <= 0, `R2-only sour history must not bracket coarser, got ${r2SourHist.grindDeltaUm}`);
  assert.notEqual(r2SourHist.convergenceMode, 'regula_falsi_bracket');

  /* 3. 129-col CSV round-trip parity (measured vs unmeasured rows) */
  assert(typeof ctx.newFileCSV === 'function' && typeof ctx.readExisting === 'function' && typeof ctx.rowsToObjects === 'function', 'CSV codec helpers available');
  const measCsv = ctx.newFileCSV({
    schema_version: '6.0',
    id: 'row-meas-1',
    coffee_id: 'bag-csv-meas',
    coffee_name: 'CSV Meas Ethiopia',
    brew_method: 'v60',
    brew_dose_g: '15',
    brew_water_g: '240',
    brew_ratio: '16',
    brew_temp_c: '94',
    brew_grind_target_um: '560',
    brew_tds_pct: '1.42',
    brew_ey_pct: '21.5',
    total_score: '82.0',
    my_rating_stars: '4.0',
    dial_symptom: 'sour',
    recipe_adaptation_json: JSON.stringify({ tdsMeasured: true, v6: { tdsMeasured: true } })
  });
  const unmeasCsv = ctx.newFileCSV({
    schema_version: '6.0',
    id: 'row-unmeas-1',
    coffee_id: 'bag-csv-unmeas',
    coffee_name: 'CSV Unmeas Ethiopia',
    brew_method: 'v60',
    brew_dose_g: '15',
    brew_water_g: '240',
    brew_ratio: '16',
    brew_temp_c: '94',
    brew_grind_target_um: '560',
    brew_tds_pct: '',
    brew_ey_model: '22.05',
    total_score: '80.0',
    my_rating_stars: '3.5',
    dial_symptom: 'sour',
    recipe_adaptation_json: JSON.stringify({ tdsMeasured: false, v6: { tdsMeasured: false } })
  });
  const measRow = ctx.rowsToObjects(ctx.readExisting(measCsv))[0];
  const unmeasRow = ctx.rowsToObjects(ctx.readExisting(unmeasCsv))[0];
  assert.equal(measRow.brew_tds_pct, '1.42');
  assert.equal(unmeasRow.brew_tds_pct, '');

  const measSyn = core.synthesizeRecipe({
    bean: { id: 'bag-csv-meas', name: 'CSV Meas Ethiopia', roast: 'medium', process: 'washed' },
    methodKey: 'v60',
    history: [measRow]
  });
  const unmeasSyn = core.synthesizeRecipe({
    bean: { id: 'bag-csv-unmeas', name: 'CSV Unmeas Ethiopia', roast: 'medium', process: 'washed' },
    methodKey: 'v60',
    history: [unmeasRow]
  });
  assert.equal(measSyn.dialAdaptation.tdsPct, 1.42, 'Measured CSV row preserves tdsPct in synthesizeRecipe');
  assert.equal(unmeasSyn.dialAdaptation.tdsPct, null, 'Unmeasured CSV row has null tdsPct in synthesizeRecipe');

  const measAgreeCsv = ctx.newFileCSV({
    schema_version: '6.0',
    id: 'row-meas-agree-1',
    coffee_id: 'bag-csv-meas-agree',
    coffee_name: 'CSV Meas Bitter',
    brew_method: 'v60',
    brew_dose_g: '15',
    brew_water_g: '240',
    brew_ratio: '16',
    brew_temp_c: '94',
    brew_grind_target_um: '520',
    brew_tds_pct: '1.52',
    brew_ey_pct: '22.5',
    total_score: '76.0',
    my_rating_stars: '3.0',
    dial_symptom: 'bitter',
    recipe_adaptation_json: JSON.stringify({ tdsMeasured: true, v6: { tdsMeasured: true } })
  });
  const measAgreeRow = ctx.rowsToObjects(ctx.readExisting(measAgreeCsv))[0];

  const measMip = core.solveMakeItPerfect(baseV60, measRow, []);
  const measAgreeMip = core.solveMakeItPerfect(baseV60, measAgreeRow, []);
  const unmeasMip = core.solveMakeItPerfect(baseV60, unmeasRow, []);
  assert.equal(measMip.r2Discrepancy.active, true, 'Measured CSV row activates R2 reconciliation when palate disagrees');
  assert.equal(measMip.r2Discrepancy.measuredEyPct, 21.5, 'Measured CSV row preserves measuredEyPct 21.5');
  assert.equal(measAgreeMip.flowchartTrace.diagnosis.tdsMeasured, true, 'Measured CSV row sets diagnosis.tdsMeasured true');
  assert.equal(measAgreeMip.flowchartTrace.diagnosis.measEy, 22.5, 'Measured CSV row preserves diagnosis.measEy 22.5');
  assert.equal(unmeasMip.r2Discrepancy.active, false, 'Unmeasured CSV row keeps r2Discrepancy inactive');
  assert.equal(unmeasMip.flowchartTrace.diagnosis.tdsMeasured, false, 'Unmeasured CSV row keeps tdsMeasured false');
  assert.equal(unmeasMip.flowchartTrace.diagnosis.measEy, null, 'Unmeasured CSV row keeps measEy null');

  /* 4. Aiden aiden_flash_iced d50Um uses post-ice-split hot water (waterG: 500 -> SS cone d50Um < 700) */
  const a500 = core.synthesizeRecipe({
    bean: { roast: 'medium', process: 'washed' },
    methodKey: 'aiden',
    subMode: 'aiden_flash_iced',
    waterG: 500
  });
  assert.equal(a500.aidenProfile.basketMode, 'ss', 'aiden_flash_iced 500g total -> SS cone basket');
  assert(a500.d50Um < 700, `aiden_flash_iced 500g d50Um must be < 700 (SS cone), got ${a500.d50Um}`);
  assert.equal(a500.aidenProfile.d50Um, a500.d50Um, 'aidenProfile.d50Um matches Core d50Um');

  /* 5. Aiden boundary clamp sweep across all 4 sub-modes */
  const aidenSubs = ['aiden_declining', 'aiden_balanced', 'aiden_samo_bloom', 'aiden_flash_iced'];
  for (const subMode of aidenSubs) {
    for (const d of [4, 5, 6, 8, 10, 18, 60, 100, 120, 150]) {
      const r = core.synthesizeRecipe({
        bean: { roast: 'medium', process: 'washed' },
        methodKey: 'aiden',
        subMode,
        doseG: d
      });
      assert.equal(r.aidenProfile.doseG, r.doseG, `Aiden ${subMode}/${d}g doseG parity`);
      assert.equal(r.aidenProfile.waterMl, r.hotWaterG, `Aiden ${subMode}/${d}g waterMl parity`);
      assert.equal(r.aidenProfile.totalScheduledWaterMl, r.hotWaterG, `Aiden ${subMode}/${d}g scheduled sum parity`);
      assert.equal(r.aidenProfile.iceG, r.iceG, `Aiden ${subMode}/${d}g iceG parity`);
      assert.equal(r.aidenProfile.totalWaterG, r.totalWaterG, `Aiden ${subMode}/${d}g totalWaterG parity`);
      assert.equal(r.hotWaterG + r.iceG + (r.bypassG || 0), r.totalWaterG, `Aiden ${subMode}/${d}g mass conservation`);
      assert.equal(r.steps[r.steps.length - 1].toG, r.hotWaterG, `Aiden ${subMode}/${d}g final step toG === hotWaterG`);
      assert.equal(r.simulation.doseG, r.doseG, `Aiden ${subMode}/${d}g sim.doseG parity`);
      assert.equal(r.simulation.tdsPct, r.tdsPct, `Aiden ${subMode}/${d}g sim.tdsPct parity`);
      assert.equal(r.simulation.eyPct, r.eyPct, `Aiden ${subMode}/${d}g sim.eyPct parity`);
      assert.equal(r.aidenProfile.d50Um, r.d50Um, `Aiden ${subMode}/${d}g d50Um parity`);
    }
  }

  /* 6. rescaleAidenGrindForWater (05-tab-brew-studio.js) ignores stale dose: 15 when waterG: 900 */
  const ui05 = fs.readFileSync(path.join(ROOT, 'src/v6/ui/05-tab-brew-studio.js'), 'utf8');
  const rescaleFnSrc = ui05.slice(ui05.indexOf('function rescaleAidenGrindForWater'), ui05.indexOf('function fmtClock'));
  const rescaleCtx = vm.createContext({
    window: win,
    Math,
    isRecipeLockedFor: () => false,
    getActiveGrinderKey: () => 'comandante-c40',
    getMethodObj: () => ({ defaultFilterId: 'cone-abaca' }),
    getActiveWaterConfig: () => ({}),
    mapGrinderClicks: (um) => ({ short: um + ' um' })
  });
  vm.runInContext(rescaleFnSrc, rescaleCtx, { filename: 'rescaleAidenGrindForWater.js' });
  const aidenAppMock = {
    coffee: { roast: 'medium', process: 'washed' },
    brew: { dose: 15, water: 250, ratio: 16.5, style: 'aiden_declining', grinder: 'comandante-c40' }
  };
  rescaleCtx.rescaleAidenGrindForWater(aidenAppMock, 900, 'aiden_declining');
  const expectedAiden900 = core.synthesizeRecipe({ bean: aidenAppMock.coffee, methodKey: 'aiden', style: 'aiden_declining', waterG: 900, ratio: 16.5 });
  assert(aidenAppMock.brew.grindUm >= 940, `rescaleAidenGrindForWater(900) expected >= 940 um, got ${aidenAppMock.brew.grindUm}`);
  assert.equal(aidenAppMock.brew.grindUm, expectedAiden900.d50Um, 'rescaleAidenGrindForWater matches Core 900g d50Um');

  /* 7. buildActiveXBloomProfileFromApp (09-tab-lab-devices.js) & synthesizeXBloomProfile model fallback */
  const ui09 = fs.readFileSync(path.join(ROOT, 'src/v6/ui/09-tab-lab-devices.js'), 'utf8');
  const buildXbSrc = ui09.slice(ui09.indexOf('function buildActiveXBloomProfileFromApp'), ui09.indexOf('function renderHardwareBench'));
  const xbAppState = {
    coffee: { roast: 'medium', process: 'washed' },
    brew: {
      dose: 18,
      ratio: 15.5,
      water: 280,
      hotWaterG: 155,
      iceG: 125,
      style: 'xb_iced',
      xbloomProfile: { model: 'original', vessel: 'omni2', ratio: 8.61, totalRatio: 15.5, pourWaterMl: 155, iceG: 125 }
    }
  };
  const xbLabCtx = vm.createContext({
    window: win,
    Math,
    Number,
    String,
    Object,
    Array,
    clamp: (v, lo, hi, fb) => {
      const n = typeof v === 'number' ? v : parseFloat(v);
      if (!Number.isFinite(n)) return fb !== undefined ? fb : lo;
      return n < lo ? lo : n > hi ? hi : n;
    },
    getApp: () => xbAppState,
    labState: { roastFresh: { groundG: 78 } }
  });
  vm.runInContext(buildXbSrc, xbLabCtx, { filename: 'buildActiveXBloomProfileFromApp.js' });
  const profOrigIced = xbLabCtx.buildActiveXBloomProfileFromApp(false);
  assert.equal(profOrigIced.model, 'original', 'buildActiveXBloomProfileFromApp preserves original model');
  assert(profOrigIced.grindStep <= 30, `Original xBloom grindStep <= 30, got ${profOrigIced.grindStep}`);
  assert.equal(profOrigIced.pourWaterMl, 155, 'xb_iced preserves pourWaterMl === 155');
  assert.equal(profOrigIced.iceG, 125, 'xb_iced preserves iceG === 125');
  assert.equal(profOrigIced.totalWaterG, 280, 'xb_iced preserves totalWaterG === 280');
  const pktOrigIced = encodeXBloom(profOrigIced);
  assert(pktOrigIced[6] <= 30, `BLE packet grind byte pkt[6] <= 30 for original, got ${pktOrigIced[6]}`);
  assert.equal(pktOrigIced[7], 85, `BLE packet RPM byte pkt[7] === 85 for original, got ${pktOrigIced[7]}`);

  const directOrig = inn.synthesizeXBloomProfile({}, { doseG: 15, ratio: 16, model: 'original' });
  assert.equal(directOrig.model, 'original', 'synthesizeXBloomProfile honors r.model fallback');
  assert.equal(directOrig.grinderOn, true, 'synthesizeXBloomProfile emits grinderOn: true for whole bean');
  const directPg = inn.synthesizeXBloomProfile({}, { doseG: 15, ratio: 16, preGround: true });
  assert.equal(directPg.grinderOn, false, 'synthesizeXBloomProfile emits grinderOn: false for preGround');

  /* 8. buildXBloomConsoleCard whole-bean BLE 0x41 + xbloom-original fallback (05-tab-brew-studio.js) */
  const xbCardSrc = ui05.slice(
    ui05.indexOf('var _activeXBloomBleCleanup = null;'),
    ui05.indexOf('/* ==================== 8. STEP 3:')
  );
  function makeMockDomNode(tag, props, children) {
    const node = {
      tag,
      props: props || {},
      attrs: {},
      children: [],
      id: (props && props.id) || '',
      hidden: !!(props && props.hidden),
      isConnected: true,
      style: {},
      _text: (props && props.text != null) ? String(props.text) : '',
      onclick: (props && typeof props.onclick === 'function') ? props.onclick : null,
      appendChild(...args) {
        const pushChild = (c) => {
          if (c == null || c === false) return;
          if (Array.isArray(c)) { c.forEach(pushChild); return; }
          if (typeof c === 'string' || typeof c === 'number') {
            this.children.push({ tag: '#text', _text: String(c), children: [], attrs: {} });
          } else {
            this.children.push(c);
          }
        };
        args.forEach(pushChild);
        return this;
      }
    };
    Object.defineProperty(node, 'textContent', {
      get() {
        return this._text + this.children.map(ch => ch.textContent != null ? ch.textContent : (ch._text || '')).join(' ');
      },
      set(v) {
        this._text = v == null ? '' : String(v);
        if (this._text === '') this.children = [];
      }
    });
    if (props) {
      for (const [k, v] of Object.entries(props)) {
        if (k === 'aria-pressed' || k.startsWith('aria-') || k.startsWith('data-')) {
          node.attrs[k] = String(v);
        }
      }
    }
    if (children && children.length) node.appendChild(...children);
    return node;
  }
  function findNode(root, pred) {
    if (!root) return null;
    if (pred(root)) return root;
    if (Array.isArray(root.children)) {
      for (const ch of root.children) {
        const hit = findNode(ch, pred);
        if (hit) return hit;
      }
    }
    return null;
  }

  const sentPayloads = [];
  const mockBle = {
    getState: () => ({ xbloomConnected: true, xbloomStage: 'idle', kettleTempC: 93 }),
    subscribe: () => () => {},
    sendXBloomRecipe: (payload) => {
      sentPayloads.push(payload);
      return Promise.resolve({ ok: true });
    }
  };
  const synStudioCard = core.synthesizeRecipe({
    bean: { roast: 'medium', process: 'washed' },
    methodKey: 'xbloom',
    subMode: 'xb_clarity_3p',
    grinderKey: 'xbloom-studio'
  });
  assert.equal(synStudioCard.xbloomProfile.grinderOn, true, 'Core xbloomProfile emits grinderOn: true');

  const appStudioMock = {
    coffee: { roast: 'medium', process: 'washed' },
    brew: { method: 'xbloom', style: 'xb_clarity_3p', dose: 15, ratio: 16, water: 240, tempC: 93, grindUm: synStudioCard.d50Um, grinderKey: 'xbloom-studio' },
    prefs: { gear: { grinderKey: 'xbloom-studio' } }
  };
  const xbCardWinStudio = Object.assign({}, win, { BTBle: mockBle, addEventListener: () => {}, removeEventListener: () => {} });
  const xbCardCtxStudio = vm.createContext({
    window: xbCardWinStudio,
    Math, Number, String, Object, Array, JSON, Promise, isFinite,
    dom: (tag, props, ...children) => makeMockDomNode(tag, props, children),
    buildRecipe: () => synStudioCard,
    getActiveGrinderKey: (a) => (a && a.brew && a.brew.grinderKey) || 'xbloom-studio',
    mapGrinderClicks: (um, gKey) => win.mapMicronsToGrinder(um, gKey, null, 'xbloom'),
    brewerIco: () => makeMockDomNode('span', {}),
    makeWhyPill: (t, lbl) => makeMockDomNode('button', { text: lbl }),
    ico: () => makeMockDomNode('span', {}),
    haptic: () => {},
    saveDraft: () => {},
    showToast: () => {}
  });
  vm.runInContext(xbCardSrc, xbCardCtxStudio, { filename: 'buildXBloomConsoleCard_studio.js' });
  const studioCardNode = xbCardCtxStudio.buildXBloomConsoleCard(appStudioMock, synStudioCard, null);
  const wholeBeanBtn = findNode(studioCardNode, n => n.tag === 'button' && n._text === 'Whole Bean · Grinder ON');
  const preGroundBtn = findNode(studioCardNode, n => n.tag === 'button' && n._text === 'Pre-Ground · Grinder OFF');
  assert(wholeBeanBtn && preGroundBtn, 'Whole Bean and Pre-Ground buttons rendered');
  assert.equal(wholeBeanBtn.attrs['aria-pressed'], 'true', 'Whole Bean button aria-pressed is "true" (never "undefined")');
  assert.equal(preGroundBtn.attrs['aria-pressed'], 'false', 'Pre-Ground button aria-pressed is "false"');

  const sendStudioBtn = findNode(studioCardNode, n => n.id === 'bt-xbloom-send-ble-btn');
  assert(sendStudioBtn && typeof sendStudioBtn.onclick === 'function', 'Send BLE button rendered');
  sendStudioBtn.onclick();
  await new Promise(r => setTimeout(r, 15));
  assert.equal(sentPayloads.length, 1, 'BLE sendXBloomRecipe invoked once for Studio whole-bean');
  const studioBlePayload = sentPayloads[0];
  assert.equal(studioBlePayload.opcode, 0x41, 'Studio whole-bean BLE payload opcode === 0x41');
  assert.equal(studioBlePayload.preGround, false, 'Studio whole-bean BLE payload preGround === false');
  assert.equal(studioBlePayload.grinderOn, true, 'Studio whole-bean BLE payload grinderOn === true');
  assert.equal(studioBlePayload.grindStep, synStudioCard.xbloomProfile.grindStep, 'Studio BLE grindStep matches synthesized profile');
  assert(studioBlePayload.rpm > 0, `Studio whole-bean BLE rpm > 0, got ${studioBlePayload.rpm}`);
  const studioBlePkt = encodeXBloom(studioBlePayload);
  assert.equal(studioBlePkt[2], 0x41, 'Encoded Studio BLE packet byte[2] === 0x41');
  assert.equal(studioBlePkt[6], synStudioCard.xbloomProfile.grindStep, 'Encoded Studio BLE packet grind byte matches');
  assert(studioBlePkt[7] > 0, 'Encoded Studio BLE packet RPM byte > 0');

  /* !coreXb fallback with xbloom-original */
  const appOrigFallback = {
    coffee: { roast: 'medium', process: 'washed' },
    brew: { method: 'xbloom', style: 'xb_clarity_3p', dose: 15, ratio: 16, water: 240, tempC: 93, grindUm: 580, grinderKey: 'xbloom-original' },
    prefs: { gear: { grinderKey: 'xbloom-original' } }
  };
  const xbCardWinOrig = Object.assign({}, win, { BTInnovate: null, BTBle: mockBle, addEventListener: () => {}, removeEventListener: () => {} });
  const xbCardCtxOrig = vm.createContext({
    window: xbCardWinOrig,
    Math, Number, String, Object, Array, JSON, Promise, isFinite,
    dom: (tag, props, ...children) => makeMockDomNode(tag, props, children),
    buildRecipe: () => ({ totalWaterG: 240, hotPourG: 240 }),
    getActiveGrinderKey: () => 'xbloom-original',
    mapGrinderClicks: (um, gKey) => win.mapMicronsToGrinder(um, gKey, null, 'xbloom'),
    brewerIco: () => makeMockDomNode('span', {}),
    makeWhyPill: (t, lbl) => makeMockDomNode('button', { text: lbl }),
    ico: () => makeMockDomNode('span', {}),
    haptic: () => {},
    saveDraft: () => {},
    showToast: () => {}
  });
  vm.runInContext(xbCardSrc, xbCardCtxOrig, { filename: 'buildXBloomConsoleCard_orig_fallback.js' });
  const origFallbackCard = xbCardCtxOrig.buildXBloomConsoleCard(appOrigFallback, null, null);
  assert.equal(appOrigFallback.brew.xbloomProfile.model, 'original', '!coreXb fallback initializes model: "original" for xbloom-original');
  assert.equal(appOrigFallback.brew.xbloomProfile.rpm, 85, '!coreXb fallback initializes rpm: 85 for xbloom-original');
  assert.equal(appOrigFallback.brew.xbloomProfile.grinderOn, true, '!coreXb fallback initializes grinderOn: true');
  assert(origFallbackCard.textContent.includes('xBloom Original'), 'Fallback card header renders xBloom Original');
  assert(origFallbackCard.textContent.includes('85 RPM'), 'Fallback card renders 85 RPM');
  const sendOrigBtn = findNode(origFallbackCard, n => n.id === 'bt-xbloom-send-ble-btn');
  sendOrigBtn.onclick();
  await new Promise(r => setTimeout(r, 15));
  assert.equal(sentPayloads.length, 2, 'BLE sendXBloomRecipe invoked for Original fallback');
  assert.equal(sentPayloads[1].opcode, 0x41, 'Original fallback sends 0x41');
  assert.equal(sentPayloads[1].model, 'original', 'Original fallback sends model: "original"');
  assert.equal(sentPayloads[1].rpm, 85, 'Original fallback sends rpm: 85');
  assert(sentPayloads[1].grindStep <= 30, `Original fallback grindStep <= 30, got ${sentPayloads[1].grindStep}`);

  /* 9. synthesizeRecipe({ methodKey: 'xbloom', grinderKey: 'xbloom-original' }) without xbModel + 05 caller */
  const synOrigInferred = core.synthesizeRecipe({
    bean: { roast: 'medium', process: 'washed' },
    methodKey: 'xbloom',
    grinderKey: 'xbloom-original'
  });
  assert.equal(synOrigInferred.xbloomProfile.model, 'original', 'synthesizeRecipe infers xbloomProfile.model === "original" from grinderKey');
  assert.equal(synOrigInferred.xbloomProfile.grinderOn, true, 'synthesizeRecipe Original xbloomProfile has grinderOn: true');
  assert.equal(synOrigInferred.grinderSetting.grinderKey, 'xbloom-original', 'grinderSetting uses xbloom-original');
  assert(synOrigInferred.xbloomProfile.grindStep >= 1 && synOrigInferred.xbloomProfile.grindStep <= 30, `Original grindStep in 1..30, got ${synOrigInferred.xbloomProfile.grindStep}`);

  const synSciSrc = ui05.slice(
    ui05.indexOf('function synthesizeScienceIntoApp'),
    ui05.indexOf('/* ==================== v7.4 2-COFFEE BLEND')
  );
  let capturedSynInput = null;
  const synSciCtx = vm.createContext({
    window: {
      BTCoreV6: {
        synthesizeRecipe: (inp) => {
          capturedSynInput = inp;
          return core.synthesizeRecipe(inp);
        }
      }
    },
    Math, Array, String, Object, isFinite,
    syncCoffeeObjAliases: () => {},
    syncBrewUnitAliases: () => {},
    getMethodObj: () => ({ key: 'xbloom', dose: 15, ratio: 16, d50AnchorUm: 580, defaultFilterId: 'cone-abaca' }),
    isRecipeLockedFor: () => false,
    runCurrentSynthesis: (a) => a,
    getSubModesFor: () => [{ id: 'xb_clarity_3p', ratio: 16 }],
    getActiveGrinderKey: () => 'xbloom-original',
    getActiveWaterConfig: () => ({}),
    getGearThermal: () => ({ brewerMaterial: 'plastic', preheat: false }),
    getHistoryObjsSafe: () => [],
    resetLegacyAdjust: () => {},
    getPalateTargetsSafe: () => null,
    mapGrinderClicks: (um, gKey) => win.mapMicronsToGrinder(um, gKey, null, 'xbloom')
  });
  vm.runInContext(synSciSrc, synSciCtx, { filename: 'synthesizeScienceIntoApp.js' });
  const appSynSci = { coffee: { roast: 'medium', process: 'washed' }, brew: { method: 'xbloom', grinder: 'xbloom-original' }, prefs: { gear: { grinderKey: 'xbloom-original' } } };
  synSciCtx.synthesizeScienceIntoApp(appSynSci, 'xbloom', { force: true });
  assert.equal(capturedSynInput.xbModel, 'original', 'synthesizeScienceIntoApp passes xbModel: "original"');
  assert.equal(appSynSci.brew.xbloomProfile.model, 'original', 'synthesizeScienceIntoApp seeds Original xbloomProfile');

  /* 10. regula_falsi_bracket non-monotonic sour guard (03-bt-core-v6.js) */
  const rfEmptySym = core.solveMakeItPerfect(
    Object.assign({}, baseV60, { d50Um: 520 }),
    { symptom: 'sour', stars: 2.5 },
    [{ methodKey: 'v60', d50Um: 580, symptom: '', tdsMeasured: true, measuredEyPct: 22.8, measuredTdsPct: 1.50, rating10: 6.0 }]
  );
  assert(rfEmptySym.grindDeltaUm <= 0, `Pure sour with empty-sym coarser R2 history must NOT go coarser, got ${rfEmptySym.grindDeltaUm}`);
  assert.notEqual(rfEmptySym.convergenceMode, 'regula_falsi_bracket');

  const rfAcidic = core.solveMakeItPerfect(
    Object.assign({}, baseV60, { d50Um: 520 }),
    { symptom: 'sour', stars: 2.5 },
    [{ methodKey: 'v60', d50Um: 580, symptom: 'acidic', tdsMeasured: true, measuredEyPct: 22.8, measuredTdsPct: 1.50, rating10: 6.0 }]
  );
  assert(rfAcidic.grindDeltaUm <= 0, `Pure sour with acidic coarser R2 history must NOT go coarser, got ${rfAcidic.grindDeltaUm}`);
  assert.notEqual(rfAcidic.convergenceMode, 'regula_falsi_bracket');

  const rfBitterCoarser = core.solveMakeItPerfect(
    Object.assign({}, baseV60, { d50Um: 520 }),
    { symptom: 'sour', stars: 2.5 },
    [{ methodKey: 'v60', d50Um: 580, symptom: 'bitter', dx: 0.45, rating10: 5.0 }]
  );
  assert(rfBitterCoarser.grindDeltaUm <= 0, `Pure sour with coarser bitter history (580 > 520) must NOT go coarser, got ${rfBitterCoarser.grindDeltaUm}`);
  assert.notEqual(rfBitterCoarser.convergenceMode, 'regula_falsi_bracket');

  const rfBitterMultiCoarser = core.solveMakeItPerfect(
    Object.assign({}, baseV60, { d50Um: 520 }),
    { symptom: 'sour', stars: 2.5 },
    [
      { methodKey: 'v60', d50Um: 580, symptom: 'bitter', dx: 0.45, rating10: 5.0 },
      { methodKey: 'v60', d50Um: 650, symptom: 'bitter', dx: 0.60, rating10: 4.5 }
    ]
  );
  assert(rfBitterMultiCoarser.grindDeltaUm <= 0, `Pure sour with multi-row coarser bitter history must NOT go coarser, got ${rfBitterMultiCoarser.grindDeltaUm}`);
  assert.notEqual(rfBitterMultiCoarser.convergenceMode, 'regula_falsi_bracket');

  const rfValidFinerBitter = core.solveMakeItPerfect(
    Object.assign({}, baseV60, { d50Um: 520 }),
    { symptom: 'sour', stars: 2.5 },
    [{ methodKey: 'v60', d50Um: 440, symptom: 'bitter', dx: 0.45, rating10: 5.0 }]
  );
  assert.equal(rfValidFinerBitter.convergenceMode, 'regula_falsi_bracket', 'Valid monotonic bracket (bitter 440 < sour 520) uses regula_falsi_bracket');
  assert(rfValidFinerBitter.grindDeltaUm < 0 && rfValidFinerBitter.nextRecipe.d50Um > 440 && rfValidFinerBitter.nextRecipe.d50Um < 520, 'Valid regula_falsi_bracket interpolates finer inside (440, 520)');

  /* 11. buildActiveXBloomProfileFromApp style switch cache invalidation (09-tab-lab-devices.js) */
  xbAppState.brew = {
    dose: 18,
    ratio: 15.5,
    water: 280,
    style: 'xb_iced',
    xbloomProfile: {
      model: 'original',
      vessel: 'omni2',
      styleKey: 'xb_clarity_3p',
      totalWaterG: 280,
      hotWaterG: 280,
      pourWaterMl: 280,
      iceG: 0,
      ratio: 15.5,
      totalRatio: 15.5
    }
  };
  const profSwitchIced = xbLabCtx.buildActiveXBloomProfileFromApp(false);
  assert.equal(profSwitchIced.styleKey, 'xb_iced', 'Style switch hot->xb_iced updates styleKey');
  assert(profSwitchIced.iceG > 0, `Style switch hot->xb_iced recomputes iceG > 0, got ${profSwitchIced.iceG}`);
  assert(profSwitchIced.pourWaterMl < 280, `Style switch hot->xb_iced lowers pourWaterMl < 280, got ${profSwitchIced.pourWaterMl}`);
  assert.equal(profSwitchIced.pourWaterMl + profSwitchIced.iceG, 280, 'Style switch hot->xb_iced conserves 280g mass');

  xbAppState.brew = {
    dose: 18,
    ratio: 15.5,
    water: 280,
    style: 'xb_clarity_3p',
    xbloomProfile: {
      model: 'original',
      vessel: 'omni2',
      styleKey: 'xb_iced',
      totalWaterG: 280,
      hotWaterG: 175,
      pourWaterMl: 175,
      iceG: 105,
      ratio: 9.72,
      totalRatio: 15.5
    }
  };
  const profSwitchHot = xbLabCtx.buildActiveXBloomProfileFromApp(false);
  assert.equal(profSwitchHot.styleKey, 'xb_clarity_3p', 'Style switch xb_iced->hot updates styleKey');
  assert.equal(profSwitchHot.iceG, 0, `Style switch xb_iced->hot clears iceG to 0, got ${profSwitchHot.iceG}`);
  assert.equal(profSwitchHot.pourWaterMl, profSwitchHot.totalWaterG, 'Style switch xb_iced->hot sets pourWaterMl === totalWaterG');
  assert(profSwitchHot.pourWaterMl >= 275, `Style switch xb_iced->hot restores full hot water, got ${profSwitchHot.pourWaterMl}`);

  /* 12. Bidirectional Step 2 grinder switch (xbloom-studio <-> xbloom-original) across 05 & 09 */
  const runCurSynSrc = ui05.slice(
    ui05.indexOf('function runCurrentSynthesis'),
    ui05.indexOf('function resolveCoffeeRemainingInfo')
  );
  const toastsRecorded = [];
  const biDirBlePayloads = [];
  const biDirBle = {
    getState: () => ({ xbloomConnected: true, xbloomStage: 'idle', kettleTempC: 93 }),
    subscribe: () => () => {},
    sendXBloomRecipe: (payload) => {
      biDirBlePayloads.push(payload);
      return Promise.resolve({ ok: true });
    }
  };
  const biDirWin = Object.assign({}, win, { BTBle: biDirBle, addEventListener: () => {}, removeEventListener: () => {} });
  const biDirCtx = vm.createContext({
    window: biDirWin,
    Math, Number, String, Object, Array, JSON, Promise, isFinite,
    dom: (tag, props, ...children) => makeMockDomNode(tag, props, children),
    ensureBrewState: (a) => { a.coffee = a.coffee || {}; a.brew = a.brew || {}; },
    syncCoffeeObjAliases: () => {},
    syncBrewUnitAliases: () => {},
    getMethodObj: () => ({ key: 'xbloom', dose: 15, ratio: 16, d50AnchorUm: 580, defaultFilterId: 'cone-abaca' }),
    isRecipeLockedFor: () => false,
    getSubModesFor: () => [{ id: 'xb_clarity_3p', ratio: 16 }],
    getActiveGrinderKey: (a) => (a && a.prefs && a.prefs.gear && a.prefs.gear.grinderKey) || (a && a.brew && a.brew.grinderKey) || 'xbloom-studio',
    getActiveGrinderObj: (a) => {
      const k = (a && a.prefs && a.prefs.gear && a.prefs.gear.grinderKey) || (a && a.brew && a.brew.grinderKey) || 'xbloom-studio';
      return { key: k, name: k, short: k };
    },
    getActiveWaterConfig: () => ({}),
    getGearThermal: () => ({ brewerMaterial: 'plastic', preheat: false }),
    isBlendActive: () => false,
    syncBlendWeightsToDose: () => {},
    getHistoryObjsSafe: () => [],
    resetLegacyAdjust: () => {},
    getPalateTargetsSafe: () => null,
    computeKettleWarmPlan: () => ({ totalKettleG: 240 }),
    cleanStepLabelNoSlang: (s) => String(s || ''),
    fmtClock: (s) => String(s),
    estimateCaffeineMg: () => 120,
    plainKitchenGrindWords: () => 'Medium-Fine',
    mapGrinderClicks: (um, gKey) => win.mapMicronsToGrinder(um, gKey, null, 'xbloom'),
    brewerIco: () => makeMockDomNode('span', {}),
    makeWhyPill: (t, lbl) => makeMockDomNode('button', { text: lbl }),
    ico: () => makeMockDomNode('span', {}),
    haptic: () => {},
    saveDraft: () => {},
    showToast: (msg) => { toastsRecorded.push(String(msg || '')); }
  });
  vm.runInContext(synSciSrc + '\n' + runCurSynSrc + '\nfunction buildRecipe(a){ return runCurrentSynthesis(a); }\n' + xbCardSrc, biDirCtx, { filename: 'xbloom_bidir_switch.js' });

  const appBiDir = {
    coffee: { roast: 'medium', process: 'washed' },
    brew: { method: 'xbloom', style: 'xb_clarity_3p', grinderKey: 'xbloom-studio' },
    prefs: { gear: { grinderKey: 'xbloom-studio' } }
  };
  const recInitStudio = biDirCtx.synthesizeScienceIntoApp(appBiDir, 'xbloom', { force: true });
  assert.equal(appBiDir.brew.xbloomProfile.model, 'studio', 'Initial xbloom synthesis creates Studio profile');
  assert.equal(recInitStudio.xbloomProfile.model, 'studio', 'Initial runCurrentSynthesis returns Studio profile');

  const cardInitStudio = biDirCtx.buildXBloomConsoleCard(appBiDir, recInitStudio, null);
  assert(cardInitStudio.textContent.includes('xBloom Studio'), 'Initial card header shows xBloom Studio');
  findNode(cardInitStudio, n => n.id === 'bt-xbloom-send-ble-btn').onclick();
  await new Promise(r => setTimeout(r, 15));
  assert.equal(biDirBlePayloads[0].model, 'studio', 'Initial BLE payload model is studio');
  assert(toastsRecorded[0].includes('3-pour') && toastsRecorded[0].includes('xBloom Studio'), `Dynamic toast expected 3-pour + xBloom Studio, got: ${toastsRecorded[0]}`);

  /* Switch Studio -> Original WITHOUT force:true (preserving populated xbloomProfile) */
  appBiDir.brew.grinderKey = 'xbloom-original';
  appBiDir.prefs.gear.grinderKey = 'xbloom-original';
  const recToOrig = biDirCtx.synthesizeScienceIntoApp(appBiDir, 'xbloom', { keepFilter: true, preserveBatch: true });
  assert.equal(appBiDir.brew.xbloomProfile.model, 'original', 'Studio->Original switch updates a.brew.xbloomProfile.model to original');
  assert(appBiDir.brew.xbloomProfile.grindStep >= 1 && appBiDir.brew.xbloomProfile.grindStep <= 30, `Studio->Original grindStep <= 30, got ${appBiDir.brew.xbloomProfile.grindStep}`);
  assert.equal(recToOrig.xbloomProfile.model, 'original', 'Studio->Original runCurrentSynthesis returns original');
  assert.equal(recToOrig.grindMap.grinderKey, 'xbloom-original', 'Studio->Original grindMap uses xbloom-original');

  const cardToOrig = biDirCtx.buildXBloomConsoleCard(appBiDir, recToOrig, null);
  assert(cardToOrig.textContent.includes('xBloom Original'), 'Studio->Original card header updates to xBloom Original');
  assert(cardToOrig.textContent.includes('85 RPM Fixed'), 'Studio->Original card shows 85 RPM Fixed');
  findNode(cardToOrig, n => n.id === 'bt-xbloom-send-ble-btn').onclick();
  await new Promise(r => setTimeout(r, 15));
  assert.equal(biDirBlePayloads[1].model, 'original', 'Studio->Original BLE payload updates model to original');
  assert.equal(biDirBlePayloads[1].rpm, 85, 'Studio->Original BLE payload updates rpm to 85');
  assert(biDirBlePayloads[1].grindStep <= 30, `Studio->Original BLE grindStep <= 30, got ${biDirBlePayloads[1].grindStep}`);
  assert(toastsRecorded[1].includes('3-pour') && toastsRecorded[1].includes('xBloom Original'), `Dynamic toast expected 3-pour + xBloom Original, got: ${toastsRecorded[1]}`);

  /* Switch Original -> Studio WITHOUT force:true (preserving populated xbloomProfile) */
  appBiDir.brew.grinderKey = 'xbloom-studio';
  appBiDir.prefs.gear.grinderKey = 'xbloom-studio';
  const recToStudio = biDirCtx.synthesizeScienceIntoApp(appBiDir, 'xbloom', { keepFilter: true, preserveBatch: true });
  assert.equal(appBiDir.brew.xbloomProfile.model, 'studio', 'Original->Studio switch updates a.brew.xbloomProfile.model to studio');
  assert.equal(recToStudio.xbloomProfile.model, 'studio', 'Original->Studio runCurrentSynthesis returns studio');
  assert.equal(recToStudio.grindMap.grinderKey, 'xbloom-studio', 'Original->Studio grindMap uses xbloom-studio');

  const cardToStudio = biDirCtx.buildXBloomConsoleCard(appBiDir, recToStudio, null);
  assert(cardToStudio.textContent.includes('xBloom Studio'), 'Original->Studio card header updates to xBloom Studio');
  findNode(cardToStudio, n => n.id === 'bt-xbloom-send-ble-btn').onclick();
  await new Promise(r => setTimeout(r, 15));
  assert.equal(biDirBlePayloads[2].model, 'studio', 'Original->Studio BLE payload updates model to studio');
  assert(biDirBlePayloads[2].grindStep >= 1 && biDirBlePayloads[2].grindStep <= 80, `Original->Studio BLE grindStep in 1..80, got ${biDirBlePayloads[2].grindStep}`);
  assert(toastsRecorded[2].includes('3-pour') && toastsRecorded[2].includes('xBloom Studio'), `Dynamic toast expected 3-pour + xBloom Studio, got: ${toastsRecorded[2]}`);

  /* Direct buildXBloomConsoleCard stale xbloomProfile healing */
  appBiDir.brew.grinderKey = 'xbloom-original';
  appBiDir.prefs.gear.grinderKey = 'xbloom-original';
  appBiDir.brew.xbloomProfile = { model: 'studio', rpm: 70, vessel: 'omni2', grinderOn: true, pours: recToStudio.xbloomProfile.pours };
  const cardHealOrig = biDirCtx.buildXBloomConsoleCard(appBiDir, recToStudio, null);
  assert.equal(appBiDir.brew.xbloomProfile.model, 'original', 'buildXBloomConsoleCard heals stale Studio profile when xbloom-original is active');
  assert.equal(appBiDir.brew.xbloomProfile.rpm, 85, 'buildXBloomConsoleCard heals stale RPM to 85 for xbloom-original');
  assert(cardHealOrig.textContent.includes('xBloom Original'), 'Healed card header renders xBloom Original');

  /* 09:buildActiveXBloomProfileFromApp with br.grinderKey and br.grinder only (stale xbloomProfile) */
  xbAppState.brew = {
    dose: 15,
    ratio: 16,
    water: 240,
    style: 'xb_clarity_3p',
    grinderKey: 'xbloom-original',
    xbloomProfile: { model: 'studio', rpm: 70, vessel: 'omni2', styleKey: 'xb_clarity_3p', totalWaterG: 240, hotWaterG: 240, pourWaterMl: 240, iceG: 0 }
  };
  const labOrigByKey = xbLabCtx.buildActiveXBloomProfileFromApp(false);
  assert.equal(labOrigByKey.model, 'original', '09:buildActiveXBloomProfileFromApp gives br.grinderKey=xbloom-original precedence over stale Studio profile');
  assert(labOrigByKey.grindStep <= 30, `09:buildActiveXBloomProfileFromApp Original grindStep <= 30, got ${labOrigByKey.grindStep}`);

  xbAppState.brew = {
    dose: 15,
    ratio: 16,
    water: 240,
    style: 'xb_clarity_3p',
    grinder: 'xbloom-original',
    xbloomProfile: { model: 'studio', rpm: 70, vessel: 'omni2', styleKey: 'xb_clarity_3p', totalWaterG: 240, hotWaterG: 240, pourWaterMl: 240, iceG: 0 }
  };
  const labOrigByGrinder = xbLabCtx.buildActiveXBloomProfileFromApp(false);
  assert.equal(labOrigByGrinder.model, 'original', '09:buildActiveXBloomProfileFromApp gives br.grinder=xbloom-original precedence over stale Studio profile');
  assert(labOrigByGrinder.grindStep <= 30, `09:buildActiveXBloomProfileFromApp Original (br.grinder) grindStep <= 30, got ${labOrigByGrinder.grindStep}`);

  xbAppState.brew = {
    dose: 15,
    ratio: 16,
    water: 240,
    style: 'xb_clarity_3p',
    grinderKey: 'xbloom-studio',
    xbloomProfile: { model: 'original', rpm: 85, vessel: 'omni2', styleKey: 'xb_clarity_3p', totalWaterG: 240, hotWaterG: 240, pourWaterMl: 240, iceG: 0 }
  };
  const labStudioFromOrig = xbLabCtx.buildActiveXBloomProfileFromApp(false);
  assert.equal(labStudioFromOrig.model, 'studio', '09:buildActiveXBloomProfileFromApp switches back to studio over stale Original profile');
  assert.notEqual(labStudioFromOrig.rpm, 85, `09:buildActiveXBloomProfileFromApp Studio does not inherit Original 85 RPM, got ${labStudioFromOrig.rpm}`);

  /* 13. solveMakeItPerfect -> BTInnovate.xbloomFix xbloom-original inference */
  const mipOrigNoProf = core.solveMakeItPerfect(
    { methodKey: 'xbloom', grinderKey: 'xbloom-original', bean: { roast: 'medium', process: 'washed' }, doseG: 15, waterG: 240, ratio: 16, tempC: 93, d50Um: 580 },
    { symptom: 'sour', stars: 2.5 },
    []
  );
  assert(mipOrigNoProf.flowchartTrace && mipOrigNoProf.flowchartTrace.xbloomFix, 'solveMakeItPerfect emits flowchartTrace.xbloomFix for xbloom');
  assert.equal(mipOrigNoProf.flowchartTrace.xbloomFix.model, 'original', 'solveMakeItPerfect infers xbloomFix.model === "original" from grinderKey');
  assert(mipOrigNoProf.flowchartTrace.xbloomFix.grindStep >= 1 && mipOrigNoProf.flowchartTrace.xbloomFix.grindStep <= 30, `xbloomFix Original grindStep in 1..30, got ${mipOrigNoProf.flowchartTrace.xbloomFix.grindStep}`);
  assert(mipOrigNoProf.flowchartTrace.xbloomFix.primary.includes('xBloom Original'), `xbloomFix primary mentions xBloom Original: ${mipOrigNoProf.flowchartTrace.xbloomFix.primary}`);

  const directFixOrig = inn.xbloomFix('sour', { grinderKey: 'xbloom-original' }, {});
  assert.equal(directFixOrig.model, 'original', 'Direct xbloomFix infers original from used.grinderKey');
  assert(directFixOrig.grindStep >= 1 && directFixOrig.grindStep <= 30, 'Direct xbloomFix Original grindStep in 1..30');

  /* 14. External Grinders & preground-* Safety on xbloom (03, 05, 09) */
  const synKUltra = core.synthesizeRecipe({ bean: { roast: 'medium', process: 'washed' }, methodKey: 'xbloom', grinderKey: '1zpresso-k-ultra' });
  assert.equal(synKUltra.grinderSetting.grinderKey, '1zpresso-k-ultra', 'xbloom + 1zpresso-k-ultra preserves grinderSetting.grinderKey');
  assert.equal(synKUltra.grinderSetting.preground, false, 'xbloom + 1zpresso-k-ultra keeps external grinder setting non-preground');
  assert.equal(synKUltra.xbloomProfile.preGround, true, 'xbloom + 1zpresso-k-ultra sets xbloomProfile.preGround === true');
  assert.equal(synKUltra.xbloomProfile.grinderOn, false, 'xbloom + 1zpresso-k-ultra sets xbloomProfile.grinderOn === false');
  assert.equal(synKUltra.xbloomProfile.opcode, 0x44, 'xbloom + 1zpresso-k-ultra sets xbloomProfile.opcode === 0x44');
  assert.equal(synKUltra.xbloomProfile.grindStep, 0xFE, 'xbloom + 1zpresso-k-ultra sets xbloomProfile.grindStep === 0xFE');
  assert.equal(synKUltra.xbloomProfile.rpm, 0, 'xbloom + 1zpresso-k-ultra sets xbloomProfile.rpm === 0');
  assert.equal(synKUltra.xbloomProfile.useExternalGrinder, true, 'xbloom + 1zpresso-k-ultra flags useExternalGrinder === true');

  const synC40Xb = core.synthesizeRecipe({ bean: { roast: 'medium', process: 'washed' }, methodKey: 'xbloom', grinderKey: 'comandante-c40' });
  assert.equal(synC40Xb.grinderSetting.grinderKey, 'comandante-c40', 'xbloom + explicit comandante-c40 preserves grinderSetting.grinderKey');
  assert.equal(synC40Xb.xbloomProfile.preGround, true, 'xbloom + explicit comandante-c40 sets xbloomProfile.preGround === true');
  assert.equal(synC40Xb.xbloomProfile.grinderOn, false, 'xbloom + explicit comandante-c40 sets xbloomProfile.grinderOn === false');
  assert.equal(synC40Xb.xbloomProfile.opcode, 0x44, 'xbloom + explicit comandante-c40 sets xbloomProfile.opcode === 0x44');
  assert.equal(synC40Xb.xbloomProfile.grindStep, 0xFE, 'xbloom + explicit comandante-c40 sets xbloomProfile.grindStep === 0xFE');

  const synPgCafe = core.synthesizeRecipe({ bean: { roast: 'medium', process: 'washed' }, methodKey: 'xbloom', grinderKey: 'preground-cafe' });
  assert.equal(synPgCafe.grinderSetting.grinderKey, 'preground-cafe', 'xbloom + preground-cafe preserves grinderSetting.grinderKey');
  assert.equal(synPgCafe.xbloomProfile.preGround, true, 'xbloom + preground-cafe sets preGround === true');
  assert.equal(synPgCafe.xbloomProfile.grinderOn, false, 'xbloom + preground-cafe sets grinderOn === false');
  assert.equal(synPgCafe.xbloomProfile.opcode, 0x44, 'xbloom + preground-cafe sets opcode === 0x44');
  assert.equal(synPgCafe.xbloomProfile.grindStep, 0xFE, 'xbloom + preground-cafe sets grindStep === 0xFE');

  const synOmittedGrinder = core.synthesizeRecipe({ bean: { roast: 'medium', process: 'washed' }, methodKey: 'xbloom' });
  assert.equal(synOmittedGrinder.grinderSetting.grinderKey, 'xbloom-studio', 'xbloom with omitted grinderKey defaults to xbloom-studio');
  assert.equal(synOmittedGrinder.xbloomProfile.preGround, false, 'xbloom with omitted grinderKey keeps preGround === false');
  assert.equal(synOmittedGrinder.xbloomProfile.grinderOn, true, 'xbloom with omitted grinderKey keeps grinderOn === true');
  assert.equal(synOmittedGrinder.xbloomProfile.opcode, 0x41, 'xbloom with omitted grinderKey keeps opcode === 0x41');

  /* 05: switch xbloom-studio -> preground-cafe WITHOUT force: true */
  appBiDir.brew.grinderKey = 'xbloom-studio';
  appBiDir.prefs.gear.grinderKey = 'xbloom-studio';
  biDirCtx.synthesizeScienceIntoApp(appBiDir, 'xbloom', { force: true });
  assert.equal(appBiDir.brew.xbloomProfile.preGround, false);
  appBiDir.brew.grinderKey = 'preground-cafe';
  appBiDir.prefs.gear.grinderKey = 'preground-cafe';
  const recToPgCafe = biDirCtx.synthesizeScienceIntoApp(appBiDir, 'xbloom', { keepFilter: true, preserveBatch: true });
  assert.equal(appBiDir.brew.xbloomProfile.preGround, true, '05: switching xbloom-studio -> preground-cafe without force updates a.brew.xbloomProfile.preGround');
  assert.equal(appBiDir.brew.xbloomProfile.grinderOn, false, '05: switching xbloom-studio -> preground-cafe without force updates grinderOn === false');
  assert.equal(recToPgCafe.xbloomProfile.opcode, 0x44, '05: preground-cafe runCurrentSynthesis returns opcode 0x44');

  const cardPgCafe = biDirCtx.buildXBloomConsoleCard(appBiDir, recToPgCafe, null);
  const pgOffBtnCafe = findNode(cardPgCafe, n => n.tag === 'button' && n._text === 'Pre-Ground · Grinder OFF');
  const wbOnBtnCafe = findNode(cardPgCafe, n => n.tag === 'button' && n._text === 'Whole Bean · Grinder ON');
  assert.equal(pgOffBtnCafe.attrs['aria-pressed'], 'true', '05: preground-cafe Pre-Ground button aria-pressed === true');
  assert.equal(wbOnBtnCafe.attrs['aria-pressed'], 'false', '05: preground-cafe Whole Bean button aria-pressed === false');
  const bleCountBeforePg = biDirBlePayloads.length;
  findNode(cardPgCafe, n => n.id === 'bt-xbloom-send-ble-btn').onclick();
  await new Promise(r => setTimeout(r, 15));
  const pgBlePayload = biDirBlePayloads[bleCountBeforePg];
  assert.equal(pgBlePayload.opcode, 0x44, '05: preground-cafe BLE sends opcode 0x44');
  assert.equal(pgBlePayload.preGround, true, '05: preground-cafe BLE sends preGround === true');
  assert.equal(pgBlePayload.grinderOn, false, '05: preground-cafe BLE sends grinderOn === false');
  assert.equal(pgBlePayload.grindStep, 0xFE, '05: preground-cafe BLE sends grindStep === 0xFE');
  assert.equal(pgBlePayload.rpm, 0, '05: preground-cafe BLE sends rpm === 0');

  /* 05: comandante-c40 on xbloom forces BLE 0x44 / 0xFE / 0 RPM even if stale whole-bean profile exists */
  appBiDir.brew.grinderKey = 'comandante-c40';
  appBiDir.prefs.gear.grinderKey = 'comandante-c40';
  appBiDir.brew.xbloomProfile = { model: 'studio', rpm: 70, vessel: 'omni2', grinderOn: true, wholeBean: true, preGround: false, pours: recToStudio.xbloomProfile.pours };
  const recToC40 = biDirCtx.synthesizeScienceIntoApp(appBiDir, 'xbloom', { keepFilter: true, preserveBatch: true });
  assert.equal(recToC40.grindMap.grinderKey, 'comandante-c40', '05: comandante-c40 preserves grindMap.grinderKey');
  const cardC40Xb = biDirCtx.buildXBloomConsoleCard(appBiDir, recToC40, null);
  const bleCountBeforeC40 = biDirBlePayloads.length;
  findNode(cardC40Xb, n => n.id === 'bt-xbloom-send-ble-btn').onclick();
  await new Promise(r => setTimeout(r, 15));
  const c40BlePayload = biDirBlePayloads[bleCountBeforeC40];
  assert.equal(c40BlePayload.opcode, 0x44, '05: comandante-c40 on xbloom BLE sends opcode 0x44');
  assert.equal(c40BlePayload.preGround, true, '05: comandante-c40 on xbloom BLE sends preGround === true');
  assert.equal(c40BlePayload.grinderOn, false, '05: comandante-c40 on xbloom BLE sends grinderOn === false');
  assert.equal(c40BlePayload.grindStep, 0xFE, '05: comandante-c40 on xbloom BLE sends grindStep === 0xFE');
  assert.equal(c40BlePayload.rpm, 0, '05: comandante-c40 on xbloom BLE sends rpm === 0');
  const c40BlePkt = encodeXBloom(c40BlePayload);
  assert.equal(c40BlePkt[2], 0x44, '05: comandante-c40 encoded BLE packet byte[2] === 0x44');
  assert.equal(c40BlePkt[6], 0xFE, '05: comandante-c40 encoded BLE packet byte[6] === 0xFE');
  assert.equal(c40BlePkt[7], 0, '05: comandante-c40 encoded BLE packet byte[7] === 0');

  /* 09: buildActiveXBloomProfileFromApp(false) with preground-cafe and 1zpresso-k-ultra */
  for (const extGk of ['preground-cafe', '1zpresso-k-ultra']) {
    xbAppState.brew = {
      dose: 15,
      ratio: 16,
      water: 240,
      style: 'xb_clarity_3p',
      grinderKey: extGk,
      xbloomProfile: { model: 'studio', rpm: 70, vessel: 'omni2', styleKey: 'xb_clarity_3p', preGround: false, grinderOn: true, totalWaterG: 240, hotWaterG: 240, pourWaterMl: 240, iceG: 0 }
    };
    const labExtProf = xbLabCtx.buildActiveXBloomProfileFromApp(false);
    assert.equal(labExtProf.preGround, true, `09:buildActiveXBloomProfileFromApp(${extGk}) forces preGround === true`);
    assert.equal(labExtProf.grinderOn, false, `09:buildActiveXBloomProfileFromApp(${extGk}) forces grinderOn === false`);
    assert.equal(labExtProf.opcode, 0x44, `09:buildActiveXBloomProfileFromApp(${extGk}) forces opcode === 0x44`);
    assert.equal(labExtProf.grindStep, 0xFE, `09:buildActiveXBloomProfileFromApp(${extGk}) forces grindStep === 0xFE`);
    assert.equal(labExtProf.rpm, 0, `09:buildActiveXBloomProfileFromApp(${extGk}) forces rpm === 0`);
    const labExtPkt = encodeXBloom(labExtProf);
    assert.equal(labExtPkt[2], 0x44, `09: encoded BLE packet for ${extGk} has opcode 0x44`);
    assert.equal(labExtPkt[6], 0xFE, `09: encoded BLE packet for ${extGk} has grindStep 0xFE`);
    assert.equal(labExtPkt[7], 0, `09: encoded BLE packet for ${extGk} has rpm 0`);
  }

  /* 15. solveMakeItPerfect -> xbloomFix grindStep inference from d50Um when xbloomProfile is omitted */
  const mipOrigAtStep1 = core.solveMakeItPerfect(
    { methodKey: 'xbloom', grinderKey: 'xbloom-original', bean: { roast: 'medium', process: 'washed' }, doseG: 15, waterG: 240, ratio: 16, tempC: 93, d50Um: 400 },
    { symptom: 'sour', stars: 2.0 },
    []
  );
  assert.equal(mipOrigAtStep1.flowchartTrace.xbloomFix.model, 'original', 'd50Um 400 xbloom-original keeps model original');
  assert.equal(mipOrigAtStep1.flowchartTrace.xbloomFix.grindStep, 1, 'd50Um 400 xbloom-original recognizes step 1/30');
  assert.equal(mipOrigAtStep1.flowchartTrace.xbloomFix.lever, 'temp', 'Step 1/30 sour pivots flowchartTrace.xbloomFix.lever to temp');
  assert(mipOrigAtStep1.flowchartTrace.xbloomFix.tempC > 93, 'Step 1/30 sour raises tempC');

  const directFixStep1 = inn.xbloomFix('sour', { model: 'original', d50Um: 400, tempC: 93 }, {});
  assert.equal(directFixStep1.lever, 'temp', 'Direct xbloomFix with d50Um: 400 pivots to temp');
  assert.equal(directFixStep1.grindStep, 1, 'Direct xbloomFix with d50Um: 400 infers step 1');

  let chainRec = { methodKey: 'xbloom', grinderKey: 'xbloom-original', bean: { roast: 'medium', process: 'washed' }, doseG: 15, waterG: 240, ratio: 16, tempC: 93, d50Um: 750 };
  const chainSteps = [];
  const chainUms = [];
  for (let turn = 0; turn < 5; turn++) {
    const symTurn = turn < 3 ? 'sour' : 'bitter';
    const mipTurn = core.solveMakeItPerfect(chainRec, { symptom: symTurn, stars: 2.0 }, []);
    const xf = mipTurn.flowchartTrace.xbloomFix;
    assert.equal(xf.model, 'original', `5-turn chain turn ${turn} model === original`);
    assert(xf.grindStep >= 1 && xf.grindStep <= 30, `5-turn chain turn ${turn} grindStep (${xf.grindStep}) in 1..30`);
    chainSteps.push(xf.grindStep);
    chainUms.push(mipTurn.nextRecipe.d50Um);
    chainRec = Object.assign({}, chainRec, mipTurn.nextRecipe);
    delete chainRec.xbloomProfile;
  }
  assert(chainSteps[0] > chainSteps[1] && chainSteps[1] > chainSteps[2], `Turns 0..2 sour grindStep must decrease monotonically with d50Um (${chainSteps.slice(0, 3).join(' -> ')})`);
  assert(chainSteps[3] < chainSteps[4], `Turns 3..4 bitter grindStep must increase monotonically with d50Um (${chainSteps.slice(3).join(' -> ')})`);

  /* 16. Hardware-Verified xBloom FFE1/FFE2 Wire Frames, Float32 Volume Gate & Stream Assembler */
  const bCodecs = win.BTBleCodecs;
  const kermitVec = Array.from(bCodecs.checksums.crc16Kermit(new TextEncoder().encode('123456789')));
  assert.deepEqual(kermitVec, [0x89, 0x21], 'CRC-16/KERMIT("123456789") === 0x2189 LE');
  assert.equal(bCodecs.bytesToHex(bCodecs.commands.xbloomExecute()), '580101421f0c000000017fcf', 'Byte-exact HCI capture vector for xbloomExecute (8002 / 0x1F42)');
  assert.equal(bCodecs.bytesToHex(bCodecs.commands.xbloomPause()), '580101469e0c0000000180a1', 'Byte-exact HCI capture vector for xbloomPause/StartConfirm (40518 / 0x9E46)');
  assert.equal(bCodecs.bytesToHex(bCodecs.commands.xbloomStop()), '580101479e0c00000001553e', 'Byte-exact HCI capture vector for xbloomStop (40519 / 0x9E47)');

  const wbLoad = bCodecs.commands.buildXBloomLoadFrames({
    model: 'studio',
    vessel: 'omni2',
    doseG: 15,
    ratio: 16,
    grindStep: 42,
    rpm: 80,
    wholeBean: true,
    grinderOn: true,
    pours: [
      { volumeMl: 45, temp: 'BP', pattern: 'spiral', agitation: true, pauseS: 32, flowRateMls: 3.3 },
      { volumeMl: 135, temp: 93, pattern: 'circular', agitation: false, pauseS: 12, flowRateMls: 3.2 },
      { volumeMl: 60, temp: 'RT', pattern: 'center', agitation: false, pauseS: 0, flowRateMls: 3.0 }
    ]
  }, { wholeBean: true });
  assert.equal(wbLoad.frames.length, 4, 'buildXBloomLoadFrames returns 4 load frames (never includes 8002 execute)');
  assert.deepEqual(Array.from(wbLoad.frames.map(f => f.code)), [8100, 8102, 8104, 8001], 'Whole-bean load sequence codes === [8100, 8102, 8104, 8001]');
  for (const lf of wbLoad.frames) {
    assert.notEqual(lf.code, 8002, 'Load frames must never include 8002 execute');
    const cCalc = bCodecs.checksums.crc16Kermit(lf.frame.subarray(0, lf.frame.length - 2));
    assert.equal(lf.frame[lf.frame.length - 2], cCalc[0], `${lf.name} CRC lo valid`);
    assert.equal(lf.frame[lf.frame.length - 1], cCalc[1], `${lf.name} CRC hi valid`);
  }
  const recFrameWb = wbLoad.frames[3].frame;
  assert.equal(recFrameWb[11 + 1], 98, 'BP sentinel encodes to wire byte 98');
  assert.equal(recFrameWb[11 + 2], 2, 'spiral pattern encodes to wire byte 2');
  assert.equal(recFrameWb[11 + 3], 2, 'spiral + shake encodes vibration byte 2');
  assert.equal(recFrameWb[recFrameWb.length - 4], 42, 'Whole-bean grindStep 42 encoded before ratio tail');

  const pgLoad = bCodecs.commands.buildXBloomLoadFrames({
    model: 'studio',
    doseG: 15,
    ratio: 16,
    preGround: true,
    grinderOn: false,
    pours: [{ volumeMl: 60, temp: 93 }, { volumeMl: 180, temp: 92 }]
  }, { preGround: true });
  assert.equal(pgLoad.frames[3].code, 8004, 'Pre-ground load uses 8004 (0x1F44) no-grind opcode');
  assert.equal(pgLoad.meta.grindByte, 0xFE, 'Pre-ground load sets grindByte 0xFE');
  assert.equal(pgLoad.meta.rpmByte, 0, 'Pre-ground load sets rpmByte 0');

  /* Multi-frame FFE2 stream assembler: split 58 02 07 frame across 2 chunks + coalesced frames */
  const makeNotify5802 = (cmd, payloadBytes) => {
    const total = 12 + payloadBytes.length;
    const head = new Uint8Array(10 + payloadBytes.length);
    const dv = new DataView(head.buffer);
    head[0] = 0x58; head[1] = 0x02; head[2] = 0x07;
    dv.setUint16(3, cmd, true);
    dv.setUint32(5, total, true);
    head[9] = 0xC1;
    head.set(payloadBytes, 10);
    const crc = bCodecs.checksums.crc16Kermit(head);
    const full = new Uint8Array(total);
    full.set(head, 0);
    full[total - 2] = crc[0];
    full[total - 1] = crc[1];
    return full;
  };
  const wtPayload = new Uint8Array(4);
  new DataView(wtPayload.buffer).setFloat32(0, 42.5, true);
  const wtFrame = makeNotify5802(20501, wtPayload);
  const ack8001 = makeNotify5802(8001, new Uint8Array(16));
  const xbStream = bCodecs.streams.createCharacteristicStream('xbloom', { slot: 'machine', serviceUuid: bCodecs.UUID.XBLOOM_SVC, charUuid: bCodecs.UUID.XBLOOM_SHORT_NOTIFY });
  assert.equal(xbStream.push(wtFrame.subarray(0, 4)).frames.length, 0, 'Partial 4B 5802 header buffers cleanly');
  const joinedRes = xbStream.push(wtFrame.subarray(4));
  assert.equal(joinedRes.frames.length, 1, 'Second chunk completes split 5802 weight frame');
  assert.equal(joinedRes.frames[0].weightG, 42.5, 'Decoded split FFE2 weight === 42.5g');
  const coalesced = new Uint8Array(wtFrame.length + ack8001.length);
  coalesced.set(wtFrame, 0);
  coalesced.set(ack8001, wtFrame.length);
  const coalRes = xbStream.push(coalesced);
  assert.equal(coalRes.frames.length, 2, 'Coalesced FFE2 notification splits into 2 decoded frames');
  assert.equal(coalRes.frames[1].cmd, 8001, 'Second coalesced frame is 8001 recipe ACK');
  assert.equal(coalRes.frames[1].stage, 'armed', '8001 recipe ACK transitions stage to armed');

  /* Multi-Service GATT Profile Resolution & OTA Safety Gate */
  const profCoexist = bCodecs.detectGattProfile([
    {
      uuid: bCodecs.UUID.XBLOOM_OTA_SVC,
      characteristics: [
        { uuid: '12a24d2e-fe14-488e-93d2-173cffe10000', properties: { writeWithoutResponse: true } },
        { uuid: '12a24d2e-fe14-488e-93d2-173cffe20000', properties: { notify: true } }
      ]
    },
    {
      uuid: bCodecs.UUID.XBLOOM_SIG_E0FF_SVC,
      characteristics: [
        { uuid: bCodecs.UUID.XBLOOM_SHORT_WRITE, properties: { writeWithoutResponse: true } },
        { uuid: bCodecs.UUID.XBLOOM_SHORT_NOTIFY, properties: { notify: true } }
      ]
    }
  ], 'XBLOOM J20', 'machine');
  assert.equal(profCoexist.family, 'xbloom', 'detectGattProfile resolves 16-bit 0xE0FF xBloom service');
  assert.equal(profCoexist.writeServiceUuid, bCodecs.UUID.XBLOOM_SIG_E0FF_SVC, 'Never binds OTA service when 0xE0FF is present');

  const profSplit = bCodecs.detectGattProfile([
    {
      uuid: bCodecs.UUID.XBLOOM_SPLIT_FFE5_SVC,
      characteristics: [{ uuid: bCodecs.UUID.XBLOOM_SHORT_WRITE, properties: { writeWithoutResponse: true } }]
    },
    {
      uuid: bCodecs.UUID.XBLOOM_SHORT_SVC,
      characteristics: [{ uuid: bCodecs.UUID.XBLOOM_SHORT_NOTIFY, properties: { notify: true } }]
    }
  ], 'TBDx Original', 'machine');
  assert.equal(profSplit.family, 'xbloom', 'detectGattProfile resolves split FFE5+FFE0 xBloom service');
  assert.equal(profSplit.writeServiceUuid, bCodecs.UUID.XBLOOM_SPLIT_FFE5_SVC, 'Split writeServiceUuid === 0xFFE5');
  assert.equal(profSplit.notifyServiceUuid, bCodecs.UUID.XBLOOM_SHORT_SVC, 'Split notifyServiceUuid === 0xFFE0');

  const profOtaOnly = bCodecs.detectGattProfile([
    {
      uuid: bCodecs.UUID.XBLOOM_OTA_SVC,
      characteristics: [
        { uuid: '12a24d2e-fe14-488e-93d2-173cffe10000', properties: { writeWithoutResponse: true } },
        { uuid: '12a24d2e-fe14-488e-93d2-173cffe20000', properties: { notify: true } }
      ]
    }
  ], 'XBLOOM 889900', 'machine');
  assert.equal(profOtaOnly, null, 'Safety gate: detectGattProfile never binds OTA service as command channel');
});

/* =========================================================================
   SUITE 9: Chromium C++ GATT Lock Fidelity ("XBLOOM 67V093" Hung FFE2 + Auto-Heal)
   ========================================================================= */
await checkAsync('Suite 9: XBLOOM 67V093 hung FFE2 startNotifications -> clean GATT reset -> paced FFE1 Push Recipe & mid-session wedge auto-heal', async () => {
  let activeGen = 0;
  let connected = false;
  let gattOpInProgressOnGen = 0;
  let forceMidSessionWedgeGen = 0;
  let transientBusyInjected = false;
  let devInfoCharsQueried = 0;
  let disconnectCalls = 0;
  let ffe2NotifyAttempts = 0;
  let failAllConnects = false;
  let crcFailures = 0;
  const txCmds = [];
  const discListeners = [];

  const makeGattGen = (gen) => {
    let rxBuf = new Uint8Array(0);
    const guardGenAndLock = () => {
      if (!connected || gen !== activeGen) {
        const err = new Error('GATT Server is disconnected. Cannot perform GATT operations.');
        err.name = 'InvalidStateError';
        throw err;
      }
      if (gattOpInProgressOnGen === gen || forceMidSessionWedgeGen === gen) {
        const err = new Error('GATT operation already in progress.');
        err.name = 'NetworkError';
        throw err;
      }
    };

    const ffe1 = {
      uuid: '0000ffe1-0000-1000-8000-00805f9b34fb',
      properties: { read: false, write: true, writeWithoutResponse: true, notify: false, indicate: false },
      writeValueWithResponse: async () => {
        throw new Error('FATAL: FFE1 rejects ATT 0x12 Write Request (writeValueWithResponse)!');
      },
      writeValue: async () => {
        throw new Error('FATAL: FFE1 rejects legacy writeValue when writeValueWithoutResponse exists!');
      },
      writeValueWithoutResponse: async (buf) => {
        guardGenAndLock();
        if (!transientBusyInjected && txCmds.length >= 1) {
          transientBusyInjected = true;
          const busyErr = new Error('GATT operation already in progress.');
          busyErr.name = 'NetworkError';
          throw busyErr;
        }
        /* Simulate real Android/Bluefy 23-byte ATT MTU silent truncation (drops bytes >20 WITHOUT throwing!) */
        const part = bleCodecs.toU8(buf).subarray(0, 20);
        const merged = new Uint8Array(rxBuf.length + part.length);
        merged.set(rxBuf, 0);
        merged.set(part, rxBuf.length);
        rxBuf = merged;
        while (rxBuf.length >= 9) {
          const declLen = new DataView(rxBuf.buffer, rxBuf.byteOffset, rxBuf.byteLength).getUint32(5, true);
          if (rxBuf.length < declLen) break;
          const frame = rxBuf.slice(0, declLen);
          rxBuf = rxBuf.slice(declLen);
          const crc = bleCodecs.checksums.crc16Kermit(frame.subarray(0, frame.length - 2));
          if (frame[frame.length - 2] !== crc[0] || frame[frame.length - 1] !== crc[1]) {
            crcFailures++;
          } else {
            txCmds.push(frame[3] | (frame[4] << 8));
          }
        }
      }
    };

    const ffe2 = {
      uuid: '0000ffe2-0000-1000-8000-00805f9b34fb',
      properties: { read: true, write: false, writeWithoutResponse: false, notify: true, indicate: false },
      addEventListener: () => {},
      removeEventListener: () => {},
      startNotifications: () => {
        guardGenAndLock();
        ffe2NotifyAttempts++;
        /* Exact WinRT/Android CCCD hang: locks this GATT server generation forever until gatt.disconnect()! */
        gattOpInProgressOnGen = gen;
        return new Promise(() => {});
      },
      stopNotifications: async () => {
        guardGenAndLock();
      }
    };

    const ffe3 = {
      uuid: '0000ffe3-0000-1000-8000-00805f9b34fb',
      properties: { read: true, write: false, writeWithoutResponse: false, notify: true, indicate: false },
      addEventListener: () => {},
      removeEventListener: () => {},
      startNotifications: () => {
        gattOpInProgressOnGen = gen;
        return new Promise(() => {});
      }
    };

    const devInfoSvc = {
      uuid: '0000180a-0000-1000-8000-00805f9b34fb',
      getCharacteristics: async () => {
        guardGenAndLock();
        devInfoCharsQueried++;
        return [{ uuid: '00002a26-0000-1000-8000-00805f9b34fb', properties: { read: true } }];
      }
    };

    const xbVendorSvc = {
      uuid: '0000e0ff-3c17-d293-8e48-14fe2e4da212',
      getCharacteristics: async () => {
        guardGenAndLock();
        return [ffe1, ffe2, ffe3];
      },
      getCharacteristic: async (cu) => {
        guardGenAndLock();
        const s = String(cu).toLowerCase();
        if (s.includes('ffe1')) return ffe1;
        if (s.includes('ffe2')) return ffe2;
        if (s.includes('ffe3')) return ffe3;
        throw new Error('NotFoundError');
      }
    };

    return {
      get connected() { return connected && gen === activeGen; },
      getPrimaryServices: async () => {
        guardGenAndLock();
        return [devInfoSvc, xbVendorSvc];
      },
      getPrimaryService: async (su) => {
        guardGenAndLock();
        if (String(su).toLowerCase().includes('e0ff')) return xbVendorSvc;
        if (String(su).toLowerCase().includes('180a')) return devInfoSvc;
        throw new Error('NotFoundError');
      }
    };
  };

  const mockRawDev = {
    id: 'xbloom-67v093-id',
    name: 'XBLOOM 67V093',
    addEventListener: (ev, fn) => { if (ev === 'gattserverdisconnected') discListeners.push(fn); },
    removeEventListener: (ev, fn) => {
      const idx = discListeners.indexOf(fn);
      if (idx >= 0) discListeners.splice(idx, 1);
    },
    gatt: {
      get connected() { return connected; },
      connect: async () => {
        if (failAllConnects) {
          const dErr = new Error('NetworkError: GATT Server is disconnected.');
          dErr.name = 'NetworkError';
          throw dErr;
        }
        activeGen++;
        connected = true;
        if (gattOpInProgressOnGen !== activeGen) gattOpInProgressOnGen = 0;
        return makeGattGen(activeGen);
      },
      disconnect: () => {
        disconnectCalls++;
        connected = false;
        gattOpInProgressOnGen = 0;
        discListeners.slice().forEach(fn => fn({ target: mockRawDev }));
      }
    }
  };

  const bleWin = {
    isSecureContext: true,
    __BT_BLE_TIMING_OVERRIDES: {
      notifyStartMs: 260,
      firstWriteMs: 260,
      steadyWriteMs: 240,
      probeReadMs: 200,
      probeWithRespMs: 220,
      disconnectWaitMs: 80,
      resetSettleAndroidMs: 90,
      resetSettleDefaultMs: 80,
      postDiscoverySettleAndroidMs: 30
    },
    location: { href: 'https://mshaffe1111.github.io/Neurobrew/' },
    navigator: {
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131.0.0.0',
      bluetooth: {
        requestDevice: async () => mockRawDev,
        getDevices: async () => [mockRawDev]
      }
    },
    localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
    app: { prefs: { gear: { ble: { rememberedDevices: [] } } } },
    BTBleCodecs: bleCodecs,
    dispatchEvent: () => {},
    addEventListener: () => {}
  };
  const bleCtx = vm.createContext({
    window: bleWin,
    self: bleWin,
    globalThis: bleWin,
    navigator: bleWin.navigator,
    location: bleWin.location,
    localStorage: bleWin.localStorage,
    console,
    Math, Number, String, Boolean, Array, Object, JSON, Date, RegExp, Error, Set, Map, Promise,
    Uint8Array, Uint16Array, Int32Array, Float64Array, DataView, ArrayBuffer,
    parseInt, parseFloat, isFinite, isNaN, setTimeout, clearTimeout, setInterval, clearInterval
  });
  bleWin.window = bleWin;
  bleWin.self = bleWin;
  const sessSrc = fs.readFileSync(path.join(ROOT, 'src/v6/platform/03-bt-ble-session.js'), 'utf8');
  vm.runInContext(sessSrc, bleCtx, { filename: '03-bt-ble-session.js' });

  const BTBle = bleWin.BTBle;
  assert(BTBle && typeof BTBle.connectXBloom === 'function', 'BTBle.connectXBloom loaded');

  /* 1. Pair XBLOOM 67V093 where FFE2 startNotifications hangs -> must reset GATT and complete 8100 handshake cleanly */
  const stAfterPair = await BTBle.connectXBloom();
  assert.equal(devInfoCharsQueried, 0, 'Must skip getCharacteristics() on 0x180A Device Info during xBloom setup');
  assert(disconnectCalls >= 1 && activeGen === 2, `Expected clean GATT reset to gen 2 after FFE2 timeout (disconnectCalls=${disconnectCalls}, activeGen=${activeGen})`);
  assert.equal(stAfterPair.xbloomConnected, true, 'Remains xbloomConnected === true across clean reset');
  assert.equal(stAfterPair.xbloomWriteReady, true, 'xbloomWriteReady === true after 8100 handshake on clean GATT gen');
  assert.equal(stAfterPair.xbloomNotifyMode, 'paced', 'xbloomNotifyMode === paced');
  assert.deepEqual(txCmds, [8100], `Expected [8100] handshake written cleanly to FFE1, got ${JSON.stringify(txCmds)}`);
  assert(!stAfterPair.xbloomDiagLog.some(l => /Handshake warn:\s*GATT operation already in progress/i.test(l)), `Must not leave unrecovered GATT in-progress warn: ${stAfterPair.xbloomDiagLog.join(' | ')}`);

  /* 2. Push Whole-Bean Recipe (absorbs transient HCI busy error via backoff) */
  txCmds.length = 0;
  const pushWb = await BTBle.sendXBloomRecipe({
    model: 'studio',
    vessel: 'omni2',
    doseG: 15,
    ratio: 16,
    grindStep: 42,
    rpm: 80,
    wholeBean: true,
    grinderOn: true,
    pours: [
      { volumeMl: 60, temp: 93, pattern: 'spiral', agitation: true, pauseS: 30 },
      { volumeMl: 180, temp: 92, pattern: 'circular', agitation: false, pauseS: 0 }
    ]
  }, { wholeBean: true });
  assert.equal(pushWb.ok, true, 'Push Whole-Bean recipe succeeded in paced mode');
  assert.equal(crcFailures, 0, 'Zero CRC16-Kermit failures');
  assert.deepEqual(txCmds, [8100, 8102, 8104, 8001], `Expected [8100,8102,8104,8001], got ${JSON.stringify(txCmds)}`);

  /* 3. Push Updated Pre-Ground Recipe while armed -> sends 8017 QUIT_RECIPE + [8100, 8102, 8104, 8004] */
  txCmds.length = 0;
  const pgProf = {
    model: 'studio',
    vessel: 'omni2',
    doseG: 15,
    ratio: 16,
    preGround: true,
    grinderOn: false,
    pours: [
      { volumeMl: 60, temp: 93, pattern: 'spiral', agitation: false, pauseS: 30 },
      { volumeMl: 180, temp: 92, pattern: 'center', agitation: false, pauseS: 0 }
    ]
  };
  const pushPg = await BTBle.sendXBloomRecipe(pgProf, { preGround: true });
  assert.equal(pushPg.ok, true, 'Push Pre-Ground recipe succeeded');
  assert.deepEqual(txCmds, [8017, 8100, 8102, 8104, 8004], `Expected [8017,8100,8102,8104,8004], got ${JSON.stringify(txCmds)}`);

  /* 4. Mid-session permanent GATT wedge right before Start Brew -> auto-heals to gen 3, re-arms [8100,8102,8104,8004] & sends 8002 EXECUTE! */
  txCmds.length = 0;
  forceMidSessionWedgeGen = activeGen;
  const startRes = await BTBle.startXBloomBrew(pgProf, { preGround: true });
  assert.equal(startRes.ok, true, 'startXBloomBrew auto-healed mid-session GATT wedge');
  assert.equal(activeGen, 3, 'Advanced to clean GATT gen 3');
  assert.deepEqual(txCmds, [8100, 8102, 8104, 8004, 8002], `Expected re-arm + 8002 EXECUTE on fresh gen 3, got ${JSON.stringify(txCmds)}`);

  /* 5. Disconnect -> verify cold-boot autoReconnectRemembered({ skipXBloom: true }) does NOT hijack single-slot xBloom,
   *    and explicit reconnectXBloom() bypasses hung FFE2 completely (zero 3.2s wait, zero extra GATT reset)! */
  await BTBle.disconnectXBloom();
  assert.equal(BTBle.getState().xbloomConnected, false, 'Disconnected cleanly');
  const coldBootAuto = await BTBle.autoReconnectRemembered({ skipXBloom: true });
  assert.equal(coldBootAuto.reconnectedSlots.includes('machine'), false, 'Cold-boot autoReconnectRemembered({ skipXBloom: true }) must not hijack xBloom');
  assert.equal(BTBle.getState().xbloomConnected, false, 'Remains disconnected after cold-boot skipXBloom');
  assert.equal(activeGen, 3, 'No background GATT connect attempted during cold-boot skipXBloom');

  txCmds.length = 0;
  const ffe2BeforeReconn = ffe2NotifyAttempts;
  const stReconn = await BTBle.reconnectXBloom();
  assert.equal(stReconn.xbloomConnected, true, 'reconnectXBloom succeeded');
  assert.equal(ffe2NotifyAttempts, ffe2BeforeReconn, 'Must bypass hung FFE2 startNotifications on subsequent reconnects!');
  assert.equal(activeGen, 4, `Expected direct 1-step connect to gen 4 without reset, got ${activeGen}`);
  assert.deepEqual(txCmds, [8100], 'Sent 8100 handshake immediately on bypassed direct link');

  /* 6. Zombie-session guard: if mid-session resetConnection fails on all retries (machine powered off), xbloomConnected MUST flip to false! */
  forceMidSessionWedgeGen = activeGen;
  failAllConnects = true;
  let deadErr = null;
  try {
    await BTBle.tareXBloomScale();
  } catch (e) {
    deadErr = e;
  }
  assert(deadErr, 'Expected tareXBloomScale to throw when machine powered off mid-recovery');
  assert.equal(BTBle.getState().xbloomConnected, false, 'Must clear zombie xbloomConnected when resetConnection reconnect fails!');
});

/* =========================================================================
   SUITE 10: Microsoft Edge on Android ("XBLOOM 67V093") FFE1 Hung WriteWithoutResponse,
             Standalone ArrayBuffer Slicing, ATT Bearer Probes & Honest Block Detection
   ========================================================================= */
await checkAsync('Suite 10: Edge on Android FFE1 writeValueWithoutResponse timeout fallbacks (with-response, OEM blind-no-response, alt-char & ATT-blocked teardown)', async () => {
  const edgeAndroidUa = 'Mozilla/5.0 (Linux; Android 14; SM-S928U Build/UP1A.231005.007) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.6778.104 Mobile Safari/537.36 EdgA/131.0.2903.77';
  const sessSrc10 = fs.readFileSync(path.join(ROOT, 'src/v6/platform/03-bt-ble-session.js'), 'utf8');

  const createEdgeAndroidHarness = (behavior) => {
    let activeGen = 0;
    let connected = false;
    let wedgedGen = 0;
    let ffe2NotifyCalls = 0;
    let crcBad = 0;
    let nonStandaloneBufferViews = 0;
    const txCmds = [];
    const writeMethodsUsed = [];
    const discListeners = [];

    const ingestBytes = (rxState, u8, truncateTo20) => {
      if (!(u8 instanceof Uint8Array) || u8.byteOffset !== 0 || !u8.buffer || u8.buffer.byteLength !== u8.byteLength) {
        nonStandaloneBufferViews++;
      }
      const part = truncateTo20 ? u8.subarray(0, 20) : u8;
      const merged = new Uint8Array(rxState.buf.length + part.length);
      merged.set(rxState.buf, 0);
      merged.set(part, rxState.buf.length);
      rxState.buf = merged;
      while (rxState.buf.length >= 9) {
        const declLen = new DataView(rxState.buf.buffer, rxState.buf.byteOffset, rxState.buf.byteLength).getUint32(5, true);
        if (rxState.buf.length < declLen) break;
        const frame = rxState.buf.slice(0, declLen);
        rxState.buf = rxState.buf.slice(declLen);
        const crc = bleCodecs.checksums.crc16Kermit(frame.subarray(0, frame.length - 2));
        if (frame[frame.length - 2] !== crc[0] || frame[frame.length - 1] !== crc[1]) {
          crcBad++;
        } else {
          txCmds.push(frame[3] | (frame[4] << 8));
        }
      }
    };

    const makeGen = (gen) => {
      const rxState = { buf: new Uint8Array(0) };
      const checkGuard = () => {
        if (!connected || gen !== activeGen) {
          const e = new Error('GATT Server is disconnected.');
          e.name = 'InvalidStateError';
          throw e;
        }
        if (wedgedGen === gen) {
          const e = new Error('GATT operation already in progress.');
          e.name = 'NetworkError';
          throw e;
        }
      };

      const ffe1 = {
        uuid: '0000ffe1-0000-1000-8000-00805f9b34fb',
        properties: behavior.ffe1Props || { read: false, write: true, writeWithoutResponse: true, notify: false, indicate: false },
        writeValueWithoutResponse: (buf) => {
          checkGuard();
          writeMethodsUsed.push('wnr');
          if (behavior.mode === 'normal_wnr') {
            ingestBytes(rxState, buf, true);
            return Promise.resolve();
          }
          if (behavior.mode === 'oem_blind_wnr') {
            /* Exact Android OEM chipset bug: sends ATT 0x52 over the air (up to 512B MTU) while never firing onCharacteristicWrite! */
            ingestBytes(rxState, buf, false);
            wedgedGen = gen;
            return new Promise(() => {});
          }
          /* with_response_only, att_blocked, or alt_ffe3: FFE1 writeWithoutResponse hangs forever & wedges GATT gen */
          wedgedGen = gen;
          return new Promise(() => {});
        },
        writeValueWithResponse: async (buf) => {
          checkGuard();
          writeMethodsUsed.push('wr');
          if (behavior.mode === 'with_response_only') {
            ingestBytes(rxState, buf, true);
            return;
          }
          if (behavior.mode === 'oem_blind_wnr') {
            await new Promise((r) => setTimeout(r, 15));
            throw new Error('GATT Error: Write Not Permitted');
          }
          wedgedGen = gen;
          return new Promise(() => {});
        }
      };

      const ffe2 = {
        uuid: '0000ffe2-0000-1000-8000-00805f9b34fb',
        properties: behavior.ffe2Props || { read: true, write: false, writeWithoutResponse: false, notify: false, indicate: false },
        addEventListener: () => {},
        removeEventListener: () => {},
        readValue: () => {
          checkGuard();
          if (behavior.mode === 'att_blocked') {
            wedgedGen = gen;
            return new Promise(() => {});
          }
          const dvBuf = new Uint8Array([0x58, 0x02, 0x00, 0x01]).buffer;
          return Promise.resolve(new DataView(dvBuf));
        },
        startNotifications: () => {
          checkGuard();
          ffe2NotifyCalls++;
          if (behavior.ffe2NotifyOk) return Promise.resolve(ffe2);
          wedgedGen = gen;
          return new Promise(() => {});
        },
        stopNotifications: async () => {}
      };

      const ffe3 = {
        uuid: '0000ffe3-0000-1000-8000-00805f9b34fb',
        properties: behavior.ffe3Props || { read: true, write: false, writeWithoutResponse: false, notify: true, indicate: false },
        addEventListener: () => {},
        removeEventListener: () => {},
        writeValueWithoutResponse: async (buf) => {
          checkGuard();
          writeMethodsUsed.push('ffe3_wnr');
          ingestBytes(rxState, buf, true);
        }
      };

      const xbSvc = {
        uuid: '0000e0ff-3c17-d293-8e48-14fe2e4da212',
        getCharacteristics: async () => { checkGuard(); return [ffe1, ffe2, ffe3]; },
        getCharacteristic: async (cu) => {
          checkGuard();
          const s = String(cu).toLowerCase();
          if (s.includes('ffe1')) return ffe1;
          if (s.includes('ffe2')) return ffe2;
          if (s.includes('ffe3')) return ffe3;
          throw new Error('NotFoundError');
        }
      };
      const devInfoSvc = {
        uuid: '0000180a-0000-1000-8000-00805f9b34fb',
        getCharacteristics: async () => []
      };
      return {
        get connected() { return connected && gen === activeGen; },
        getPrimaryServices: async () => { checkGuard(); return [devInfoSvc, xbSvc]; },
        getPrimaryService: async (su) => {
          checkGuard();
          if (String(su).toLowerCase().includes('e0ff')) return xbSvc;
          if (String(su).toLowerCase().includes('180a')) return devInfoSvc;
          throw new Error('NotFoundError');
        }
      };
    };

    const rawDev = {
      id: 'xb-edge-android-67v093',
      name: 'XBLOOM 67V093',
      addEventListener: (ev, fn) => { if (ev === 'gattserverdisconnected') discListeners.push(fn); },
      removeEventListener: (ev, fn) => {
        const i = discListeners.indexOf(fn);
        if (i >= 0) discListeners.splice(i, 1);
      },
      gatt: {
        get connected() { return connected; },
        connect: async () => {
          activeGen++;
          connected = true;
          wedgedGen = 0;
          return makeGen(activeGen);
        },
        disconnect: () => {
          connected = false;
          wedgedGen = 0;
          discListeners.slice().forEach((fn) => fn({ target: rawDev }));
        }
      }
    };

    const rememberedSeed = behavior.seedPoisonedSkip
      ? [{ slot: 'machine', deviceId: 'xb-edge-android-67v093', brand: 'xbloom', name: 'XBLOOM 67V093', skipFfe2Notify: true }]
      : [];
    const winObj = {
      isSecureContext: true,
      __BT_BLE_TIMING_OVERRIDES: behavior.timingOverrides || {
        notifyStartMs: 260,
        firstWriteMs: 260,
        steadyWriteMs: 240,
        probeReadMs: 200,
        probeWithRespMs: 220,
        disconnectWaitMs: 80,
        resetSettleAndroidMs: 90,
        resetSettleDefaultMs: 80,
        postDiscoverySettleAndroidMs: 30
      },
      location: { href: 'https://mshaffe1111.github.io/Neurobrew/' },
      navigator: {
        userAgent: edgeAndroidUa,
        bluetooth: {
          requestDevice: async () => rawDev,
          getDevices: async () => [rawDev]
        }
      },
      localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
      app: { prefs: { gear: { ble: { rememberedDevices: rememberedSeed } } } },
      BTBleCodecs: bleCodecs,
      dispatchEvent: () => {},
      addEventListener: () => {}
    };
    const ctx = vm.createContext({
      window: winObj, self: winObj, globalThis: winObj,
      navigator: winObj.navigator, location: winObj.location, localStorage: winObj.localStorage,
      console, Math, Number, String, Boolean, Array, Object, JSON, Date, RegExp, Error, Set, Map, Promise,
      Uint8Array, Uint16Array, Int32Array, Float64Array, DataView, ArrayBuffer,
      parseInt, parseFloat, isFinite, isNaN, setTimeout, clearTimeout, setInterval, clearInterval
    });
    winObj.window = winObj;
    winObj.self = winObj;
    vm.runInContext(sessSrc10, ctx, { filename: '03-bt-ble-session.js' });
    return {
      BTBle: winObj.BTBle,
      app: winObj.app,
      getActiveGen: () => activeGen,
      getFfe2NotifyCalls: () => ffe2NotifyCalls,
      getCrcBad: () => crcBad,
      getNonStandaloneViews: () => nonStandaloneBufferViews,
      txCmds,
      writeMethodsUsed
    };
  };

  const sampleProfile = {
    model: 'studio',
    vessel: 'omni2',
    doseG: 15,
    ratio: 16,
    grindStep: 42,
    rpm: 80,
    wholeBean: true,
    grinderOn: true,
    pours: [
      { volumeMl: 60, temp: 93, pattern: 'spiral', agitation: true, pauseS: 28 },
      { volumeMl: 90, temp: 92, pattern: 'circular', agitation: false, pauseS: 16 },
      { volumeMl: 90, temp: 91, pattern: 'center', agitation: false, pauseS: 0 }
    ]
  };

  /* 10A. Edge Android UA detection, poisoned v8.1.1 skipFfe2Notify scrub, char property flags & standalone ArrayBuffer slices */
  {
    const hA = createEdgeAndroidHarness({
      mode: 'normal_wnr',
      seedPoisonedSkip: true,
      ffe2NotifyOk: true,
      ffe2Props: { read: true, write: false, writeWithoutResponse: false, notify: true, indicate: false }
    });
    const cap = hA.BTBle.capabilities();
    assert.equal(cap.isAndroid, true, 'Edge Android cap.isAndroid === true');
    assert.equal(cap.isEdge, true, 'Edge Android cap.isEdge === true');
    assert.equal(cap.platformLabel, 'Edge Android Web Bluetooth Ready', 'Detects Edge Android Web Bluetooth Ready');
    assert.match(cap.userAgentSummary, /Android\/14.*SM-S928U.*EdgA\/131\.0/, `Unexpected userAgentSummary: ${cap.userAgentSummary}`);

    const stA = await hA.BTBle.connectXBloom();
    assert.equal(hA.getFfe2NotifyCalls(), 1, 'Explicit connectXBloom() must scrub poisoned v8.1.1 skipFfe2Notify and attempt FFE2 notify');
    assert.equal(stA.xbloomNotifyMode, 'notify', 'FFE2 notify succeeded after scrubbing poisoned skip flag');
    assert.match(stA.xbloomDiagServices.join(' | '), /xB:0xE0FF\[0xFFE1\(w,wnr\),0xFFE2\(r,n\),0xFFE3\(r,n\)\]/, `Expected exact characteristic property flags in xbloomDiagServices: ${stA.xbloomDiagServices.join(' | ')}`);

    /* Also pass a subarray slice over a shared padded ArrayBuffer directly into transport write via sendXBloomRecipe */
    hA.txCmds.length = 0;
    const pushA = await hA.BTBle.sendXBloomRecipe(sampleProfile, { wholeBean: true });
    assert.equal(pushA.ok, true, '10A sendXBloomRecipe succeeded');
    assert.equal(hA.getNonStandaloneViews(), 0, 'Every outgoing BLE write chunk must be a standalone byteOffset===0 ArrayBuffer view');
    assert.equal(hA.getCrcBad(), 0, '10A zero CRC errors');
    assert.deepEqual(hA.txCmds, [8100, 8102, 8104, 8001], '10A wrote [8100, 8102, 8104, 8001]');
  }

  /* 10B. FFE1 writeValueWithoutResponse hangs 2800ms -> Probe B falls back to writeValueWithResponse ('with-response') */
  {
    const hB = createEdgeAndroidHarness({ mode: 'with_response_only' });
    const stB = await hB.BTBle.connectXBloom();
    assert.equal(stB.xbloomConnected, true, '10B connected via writeValueWithResponse fallback');
    assert.equal(stB.xbloomWriteReady, true, '10B xbloomWriteReady === true');
    assert.equal(stB.xbloomWriteMode, 'with-response', '10B switched xbloomWriteMode to with-response');
    assert.match(stB.xbloomAttProbe, /wr_ok/, `10B expected wr_ok in xbloomAttProbe, got ${stB.xbloomAttProbe}`);
    assert.deepEqual(hB.txCmds, [8100], '10B delivered 8100 handshake via writeValueWithResponse');

    hB.txCmds.length = 0;
    const startB = await hB.BTBle.startXBloomBrew(sampleProfile, { wholeBean: true });
    assert.equal(startB.ok, true, '10B startXBloomBrew succeeded in with-response mode');
    assert.equal(hB.getCrcBad(), 0, '10B zero CRC errors');
    assert.deepEqual(hB.txCmds, [8100, 8102, 8104, 8001, 8002], '10B delivered full load + 8002 EXECUTE via writeValueWithResponse');
  }

  /* 10C. Android OEM callback suppression: writeValueWithoutResponse transmits over the air without firing callback, readValue proves live ATT -> 'blind-no-response' */
  {
    const hC = createEdgeAndroidHarness({ mode: 'oem_blind_wnr' });
    const stC = await hC.BTBle.connectXBloom();
    assert.equal(stC.xbloomConnected, true, '10C connected via Android OEM blind-no-response fallback');
    assert.equal(stC.xbloomWriteReady, true, '10C xbloomWriteReady === true');
    assert.equal(stC.xbloomWriteMode, 'blind-no-response', '10C switched xbloomWriteMode to blind-no-response');
    assert.match(stC.xbloomAttProbe, /read_ok/, `10C expected read_ok in xbloomAttProbe, got ${stC.xbloomAttProbe}`);

    hC.txCmds.length = 0;
    const startC = await hC.BTBle.startXBloomBrew(sampleProfile, { wholeBean: true });
    assert.equal(startC.ok, true, '10C startXBloomBrew succeeded in blind-no-response coalesced burst mode');
    assert.equal(hC.getCrcBad(), 0, '10C zero CRC errors across coalesced bursts');
    assert.deepEqual(hC.txCmds, [8100, 8102, 8104, 8001, 8100, 8002], `10C expected coalesced load + [8100,8002] execute, got ${JSON.stringify(hC.txCmds)}`);
  }

  /* 10D. Total ATT bearer block (background Android xBloom app / OS PIN bond holds link) -> rejects honestly, disconnects cleanly, never poisons skipFfe2Notify */
  {
    const hD = createEdgeAndroidHarness({ mode: 'att_blocked' });
    let blockedErr = null;
    try {
      await hD.BTBle.connectXBloom();
    } catch (e) {
      blockedErr = e;
    }
    assert(blockedErr, '10D connectXBloom() MUST throw when every over-the-air ATT read & write is blocked');
    assert.match(blockedErr.message, /Force stop.*Pairing request.*Connected devices.*Forget/i, `10D expected Android-specific remediation, got: ${blockedErr.message}`);
    const stD = hD.BTBle.getState();
    assert.equal(stD.xbloomConnected, false, '10D must disconnect cleanly (never leave false-positive xbloomConnected===true)');
    assert.equal(stD.xbloomWriteReady, false, '10D xbloomWriteReady must be false');
    assert.equal(stD.xbloomLastErrorCode, 'gatt_att_blocked', '10D error code === gatt_att_blocked');
    const savedAfterBlock = hD.app.prefs.gear.ble.rememberedDevices || [];
    assert.equal(savedAfterBlock.some(d => d && d.skipFfe2Notify === true), false, '10D must NOT poison skipFfe2Notify in storage when entire ATT bearer was blocked');

    /* Verify Claude Fix #3: calling sendXBloomRecipe on a blocked link NEVER logs "Push recipe: 4 frames" */
    let pushAfterBlockErr = null;
    try {
      await hD.BTBle.sendXBloomRecipe(sampleProfile, { wholeBean: true });
    } catch (e) {
      pushAfterBlockErr = e;
    }
    assert(pushAfterBlockErr, 'sendXBloomRecipe must throw when ATT bearer is blocked');
    assert.equal(hD.BTBle.getState().xbloomDiagLog.some(l => /Push recipe:/i.test(l)), false, 'Must NEVER log or push recipe frames after ATT bearer blocked');
  }

  /* 10E. Alternate writable characteristic (0xFFE3 writable when 0xFFE1 hung or non-writable) */
  {
    const profNonWritableFfe1 = bleCodecs.detectGattProfile([
      {
        uuid: '0000e0ff-3c17-d293-8e48-14fe2e4da212',
        characteristics: [
          { uuid: '0000ffe1-0000-1000-8000-00805f9b34fb', properties: { read: true, write: false, writeWithoutResponse: false, notify: true } },
          { uuid: '0000ffe3-0000-1000-8000-00805f9b34fb', properties: { read: false, write: true, writeWithoutResponse: true, notify: false } }
        ]
      }
    ], 'XBLOOM 67V093', 'machine');
    assert.equal(profNonWritableFfe1.writeUuid, '0000ffe3-0000-1000-8000-00805f9b34fb', 'detectGattProfile must prefer writable 0xFFE3 over non-writable 0xFFE1');

    const hE = createEdgeAndroidHarness({
      mode: 'alt_ffe3',
      ffe3Props: { read: false, write: true, writeWithoutResponse: true, notify: false, indicate: false }
    });
    const stE = await hE.BTBle.connectXBloom();
    assert.equal(stE.xbloomConnected, true, '10E recovered via Probe C onto writable 0xFFE3');
    assert.equal(stE.xbloomActiveGattLabel, 'xB:0xE0FF/0xFFE3', '10E promoted activeGatt to xB:0xE0FF/0xFFE3');
    assert.deepEqual(hE.txCmds, [8100], '10E delivered 8100 handshake onto 0xFFE3');
  }

  /* 10F. Native Capacitor 6 Android BLE bridge (@capacitor-community/bluetooth-le@6.0.1 Conversion.kt space-hex + addListener events + MTU 23 guard) */
  {
    const listeners = new Map();
    const nativeWrites = [];
    const nativeTxCmds = [];
    let rxBuf = new Uint8Array(0);
    const xbSvc = '0000e0ff-3c17-d293-8e48-14fe2e4da212';
    const ffe1 = '0000ffe1-0000-1000-8000-00805f9b34fb';
    const ffe2 = '0000ffe2-0000-1000-8000-00805f9b34fb';
    const ffe3 = '0000ffe3-0000-1000-8000-00805f9b34fb';
    const devId = 'AA:BB:CC:DD:EE:93';
    const strictV6StringToBytes = (str) => {
      if (typeof str !== 'string' || !str.length) throw new Error('v6.0.1 Conversion.kt requires non-empty string');
      const parts = str.trim().split(' ');
      const out = new Uint8Array(parts.length);
      for (let i = 0; i < parts.length; i++) {
        if (parts[i].length !== 2 || !/^[0-9A-Fa-f]{2}$/.test(parts[i])) {
          throw new Error(`v6.0.1 Conversion.kt hexToByte crash on token "${parts[i]}" in "${str}"`);
        }
        out[i] = parseInt(parts[i], 16);
      }
      return out;
    };
    const bytesToSpaceHex = (u8) => Array.from(u8).map(b => b.toString(16).toUpperCase().padStart(2, '0')).join(' ');
    const buildAck5802 = (cmd) => {
      const head = new Uint8Array(10);
      const dv = new DataView(head.buffer);
      head[0] = 0x58; head[1] = 0x02; head[2] = 0x07;
      dv.setUint16(3, cmd, true);
      dv.setUint32(5, 12, true);
      head[9] = 0x00;
      const crc = bleCodecs.checksums.crc16Kermit(head);
      const full = new Uint8Array(12);
      full.set(head, 0); full[10] = crc[0]; full[11] = crc[1];
      return full;
    };
    const emitNativeEvent = (key, payload) => {
      const set = listeners.get(key);
      if (set) for (const fn of set) fn(payload);
    };
    const mockBluetoothLe = {
      initialize: async () => {},
      addListener: async (eventName, cb) => {
        if (!listeners.has(eventName)) listeners.set(eventName, new Set());
        listeners.get(eventName).add(cb);
        return { remove: async () => { listeners.get(eventName)?.delete(cb); } };
      },
      requestDevice: async (req) => {
        assert.match(String(req.namePrefix || ''), /XBLOOM/, `10F native requestDevice must include XBLOOM prefix, got ${JSON.stringify(req)}`);
        return { deviceId: devId, name: 'XBLOOM 67V093' };
      },
      connect: async ({ deviceId }) => { assert.equal(deviceId, devId); },
      disconnect: async () => {},
      getMtu: async () => ({ value: 23 }),
      getServices: async () => ({
        services: [{
          uuid: xbSvc,
          characteristics: [
            { uuid: ffe1, properties: { read: false, write: true, writeWithoutResponse: true, notify: false, indicate: false } },
            { uuid: ffe2, properties: { read: false, write: false, writeWithoutResponse: false, notify: true, indicate: false } },
            { uuid: ffe3, properties: { read: true, write: true, writeWithoutResponse: true, notify: true, indicate: false } }
          ]
        }]
      }),
      startNotifications: async () => {},
      stopNotifications: async () => {},
      writeWithoutResponse: async ({ value }) => {
        nativeWrites.push(value);
        const bytes = strictV6StringToBytes(value);
        const merged = new Uint8Array(rxBuf.length + bytes.length);
        merged.set(rxBuf, 0); merged.set(bytes, rxBuf.length);
        rxBuf = merged;
        while (rxBuf.length >= 11 && rxBuf[0] === 0x58 && rxBuf[1] === 0x01) {
          const dv = new DataView(rxBuf.buffer, rxBuf.byteOffset, rxBuf.byteLength);
          const cmd = dv.getUint16(3, true);
          const totalLen = dv.getUint32(5, true);
          if (rxBuf.length < totalLen) break;
          rxBuf = rxBuf.slice(totalLen);
          nativeTxCmds.push(cmd);
          setTimeout(() => {
            emitNativeEvent(`notification|${devId}|${xbSvc}|${ffe2}`, { value: bytesToSpaceHex(buildAck5802(cmd)) });
          }, 5);
        }
      },
      write: async ({ value }) => { strictV6StringToBytes(value); },
      read: async () => ({ value: '00 01' })
    };

    const nativeWin = {
      console, setTimeout, clearTimeout, setInterval, clearInterval,
      Date, Math, Promise, Uint8Array, Int8Array, Int16Array, Uint16Array, Int32Array, Uint32Array, Float32Array, ArrayBuffer, DataView,
      TextEncoder, TextDecoder,
      navigator: { userAgent: 'Mozilla/5.0 (Linux; Android 17; Pixel 11 Pro XL) AppleWebKit/537.36 Chrome/160.0.0.0 Mobile Safari/537.36' },
      BTPlatform: { isNative: () => true, getPlatform: () => 'android' },
      Capacitor: { isNativePlatform: () => true, getPlatform: () => 'android', Plugins: { BluetoothLe: mockBluetoothLe } },
      app: { prefs: { gear: { ble: { rememberedDevices: [] } } } },
      __BT_BLE_TIMING_OVERRIDES: { notifyStartMs: 500, firstWriteMs: 500, steadyWriteMs: 500, postDiscoverySettleAndroidMs: 25 }
    };
    nativeWin.window = nativeWin;
    nativeWin.globalThis = nativeWin;
    const nativeCtx = vm.createContext(nativeWin);
    vm.runInContext(fs.readFileSync(path.join(ROOT, 'src/v6/platform/02-bt-ble-codecs.js'), 'utf8'), nativeCtx);
    vm.runInContext(fs.readFileSync(path.join(ROOT, 'src/v6/platform/03-bt-ble-session.js'), 'utf8'), nativeCtx);

    const capF = nativeWin.BTBle.capabilities();
    assert.equal(capF.kind, 'capacitor-native', '10F auto-selects capacitor-native transport');
    assert.equal(capF.platformLabel, 'Native Android BLE Ready', '10F reports Native Android BLE Ready');
    assert.equal(capF.isAndroid, true, '10F reports isAndroid === true');

    const stF = await nativeWin.BTBle.connectXBloom();
    assert.equal(stF.xbloomConnected, true, '10F native connectXBloom succeeded');
    assert.equal(stF.xbloomNotifyMode, 'notify', '10F FFE2 notify active via Capacitor addListener');
    assert.equal(stF.xbloomHandshakeOk, true, '10F received live 8100 echo over FFE2 notification');
    assert(stF.xbloomDiagLog.some(l => /mtu=23/.test(l)), `10F diag log should capture mtu=23: ${stF.xbloomDiagLog.join(' | ')}`);
    assert(nativeWrites.length > 0 && nativeWrites.every(w => /^[0-9A-F]{2}( [0-9A-F]{2})*$/.test(w)), '10F every native write payload uses v6.0.1 space-separated uppercase hex');

    nativeTxCmds.length = 0;
    const startF = await nativeWin.BTBle.startXBloomBrew(sampleProfile, { wholeBean: true });
    assert.equal(startF.ok, true, '10F native startXBloomBrew succeeded');
    assert.deepEqual(nativeTxCmds, [8100, 8102, 8104, 8001, 8002], '10F delivered full [8100, 8102, 8104, 8001, 8002] over native Android BLE');

    /* Verify disconnected|<deviceId> event updates session cleanly */
    emitNativeEvent(`disconnected|${devId}`, null);
    assert.equal(nativeWin.BTBle.getState().xbloomConnected, false, '10F disconnected|<deviceId> event cleanly updates xbloomConnected=false');
  }

  /* 10G. Dedicated Native Kotlin XBloomBleManager Plugin (`XBloomNative`) end-to-end flow */
  {
    const xbListeners = new Map();
    const sentFramesHex = [];
    const sentCmds = [];
    const emitXb = (evName, payload) => {
      const set = xbListeners.get(evName);
      if (set) for (const fn of set) fn(payload);
    };
    const buildAck5802Hex = (cmd) => {
      const head = new Uint8Array(10);
      const dv = new DataView(head.buffer);
      head[0] = 0x58; head[1] = 0x02; head[2] = 0x07;
      dv.setUint16(3, cmd, true);
      dv.setUint32(5, 12, true);
      head[9] = 0x00;
      const crc = bleCodecs.checksums.crc16Kermit(head);
      const full = new Uint8Array(12);
      full.set(head, 0); full[10] = crc[0]; full[11] = crc[1];
      return bleCodecs.bytesToHex(full);
    };
    const mockXBloomNative = {
      addListener: async (evName, cb) => {
        if (!xbListeners.has(evName)) xbListeners.set(evName, new Set());
        xbListeners.get(evName).add(cb);
        return { remove: async () => { xbListeners.get(evName)?.delete(cb); } };
      },
      connect: async () => {
        emitXb('xbloomState', { state: 'SCANNING' });
        emitXb('xbloomState', { state: 'CONNECTING' });
        emitXb('xbloomState', { state: 'INITIALIZING' });
        return {
          ok: true,
          state: 'READY',
          deviceId: 'AA:BB:CC:DD:EE:93',
          name: 'XBLOOM 67V093',
          mtu: 185,
          services: ['xB:0xE0FF[0xFFE1(w,wnr),0xFFE2(n)]'],
          handshakeSent: true,
          handshakeAckHex: buildAck5802Hex(8100),
          rxCount: 1,
          diagLog: ['[18:20:00] 5/5 READY: mtu=185, cccd=OK, 8100=ECHOED']
        };
      },
      writeFrame: async ({ hex }) => {
        sentFramesHex.push(hex);
        const bytes = bleCodecs.hexToBytes(hex);
        assert.equal(bytes[0], 0x58, '10G full unchunked frame starts with 0x58');
        const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
        const cmd = dv.getUint16(3, true);
        assert.equal(bytes.length, dv.getUint32(5, true), '10G Kotlin XBloomBleManager receives complete frame (handles <=100B chunking natively)');
        sentCmds.push(cmd);
        setTimeout(() => emitXb('xbloomNotify', { hex: buildAck5802Hex(cmd) }), 5);
        return { ok: true, echoed: false, statusCode: 0 };
      },
      disconnect: async () => ({ ok: true, state: 'DISCONNECTED' })
    };
    const natXbWin = {
      console, setTimeout, clearTimeout, setInterval, clearInterval,
      Date, Math, Promise, Uint8Array, Int8Array, Int16Array, Uint16Array, Int32Array, Uint32Array, Float32Array, ArrayBuffer, DataView,
      TextEncoder, TextDecoder,
      navigator: { userAgent: 'Mozilla/5.0 (Linux; Android 17; Pixel 11 Pro XL) AppleWebKit/537.36 Chrome/160.0.0.0 Mobile Safari/537.36' },
      BTPlatform: { isNative: () => true, getPlatform: () => 'android' },
      Capacitor: { isNativePlatform: () => true, getPlatform: () => 'android', Plugins: { XBloomNative: mockXBloomNative } },
      app: { prefs: { gear: { ble: { rememberedDevices: [] } } } }
    };
    natXbWin.window = natXbWin;
    natXbWin.globalThis = natXbWin;
    const natXbCtx = vm.createContext(natXbWin);
    vm.runInContext(fs.readFileSync(path.join(ROOT, 'src/v6/platform/02-bt-ble-codecs.js'), 'utf8'), natXbCtx);
    vm.runInContext(fs.readFileSync(path.join(ROOT, 'src/v6/platform/03-bt-ble-session.js'), 'utf8'), natXbCtx);

    const capG = natXbWin.BTBle.capabilities();
    assert.equal(capG.platformLabel, 'Native Android XBloomBleManager Ready', '10G reports Native Android XBloomBleManager Ready');
    const stG = await natXbWin.BTBle.connectXBloom();
    assert.equal(stG.xbloomConnected, true, '10G connected via XBloomNative');
    assert.equal(stG.xbloomActiveGattLabel, 'xB:0xE0FF/0xFFE1(mtu=185)', '10G activeGatt reports mtu=185');
    const brewG = await natXbWin.BTBle.startXBloomBrew(sampleProfile, { wholeBean: true });
    assert.equal(brewG.ok, true, '10G startXBloomBrew succeeded');
    assert.deepEqual(sentCmds, [8100, 8102, 8104, 8001, 8002], '10G sent complete unchunked frames [8100, 8102, 8104, 8001, 8002] to Kotlin XBloomBleManager');
    emitXb('xbloomState', { state: 'DISCONNECTED' });
    assert.equal(natXbWin.BTBle.getState().xbloomConnected, false, '10G DISCONNECTED state updates xbloomConnected=false');
  }
});

/* ============================================================================
 * SUITE 11: M1 Coffee x Brewer x Grinder Matrix, Burr Adaptation, °F Copy & cupping_date Codec
 * ============================================================================ */
check('Suite 11: M1 coffee x 25 brewers x grinders, burr adaptation, F copy & cupping_date codec', () => {
  const core = win.BTCoreV6;
  const coffees = [
    { key: 'ethLightWashed', name: 'Ethiopia Yirgacheffe', origin: 'ethiopia', elevationM: 2050, roast: 'light', process: 'washed', daysOffRoast: 10 },
    { key: 'crMedHoney', name: 'Costa Rica Tarrazu', origin: 'costa rica', elevationM: 1650, roast: 'medium', process: 'honey', daysOffRoast: 14 },
    { key: 'brMedDarkNat', name: 'Brazil Cerrado', origin: 'brazil', elevationM: 1050, roast: 'medium-dark', process: 'natural', daysOffRoast: 18 },
    { key: 'sumDarkWet', name: 'Sumatra Mandheling', origin: 'indonesia', elevationM: 1350, roast: 'dark', process: 'wet-hulled', daysOffRoast: 21 }
  ];

  const allBrewers = win.METHOD_PHYSICS_V6.map(m => m.key);
  assert.equal(allBrewers.length, 25, `Expected 25 brewers in METHOD_PHYSICS_V6, got ${allBrewers.length}`);

  const celsiusCopyRe = /(?:°|\u00b0|\xB0)\s*C\b|\b\d+(?:\.\d+)?\s*C\b/;
  for (const brewerKey of allBrewers) {
    const sigs = new Set();
    for (const bean of coffees) {
      const r = core.synthesizeRecipe({ bean, methodKey: brewerKey, grinderKey: 'comandante-c40' });
      assert.equal(r.ok, true, `synthesizeRecipe(${brewerKey}, ${bean.key}) ok`);
      assert(Number.isFinite(r.d50Um) && r.d50Um >= 60 && r.d50Um <= 1600, `${brewerKey}/${bean.key} d50Um valid: ${r.d50Um}`);
      assert.equal(Math.round((r.hotWaterG + r.iceG + r.bypassG) * 10) / 10, Math.round(r.totalWaterG * 10) / 10, `${brewerKey}/${bean.key} mass conserved`);
      assert(Number.isFinite(r.kettleWaterG) && Number.isFinite(r.kettleFillG), `${brewerKey}/${bean.key} kettle metadata exposed`);
      assert(Number.isFinite(r.tempF) && r.tempF === Math.round(r.tempC * 9 / 5 + 32), `${brewerKey}/${bean.key} tempF=${r.tempF} matches tempC=${r.tempC}`);
      if (r.appliedRecipeTags) {
        for (const tag of r.appliedRecipeTags) {
          assert(!celsiusCopyRe.test(String(tag)), `${brewerKey}/${bean.key} appliedRecipeTag must use F only, got: ${tag}`);
        }
      }
      if (Array.isArray(r.steps)) {
        for (const st of r.steps) {
          for (const field of [st.label, st.title, st.human, st.scientist]) {
            if (field) assert(!celsiusCopyRe.test(String(field)), `${brewerKey}/${bean.key} step has C copy: ${field}`);
          }
        }
      }
      if (Array.isArray(r.explanations)) {
        for (const ex of r.explanations) {
          for (const field of [ex.text, ex.human, ex.scientist]) {
            if (field) assert(!celsiusCopyRe.test(String(field)), `${brewerKey}/${bean.key} explanation has C copy: ${field}`);
          }
        }
      }
      const stepSig = (r.steps || []).map(s => `${s.label}:${s.toG}`).join(',');
      sigs.add(`${r.d50Um}|${r.tempC}|${r.ratio}|${r.kettleFillG}|${stepSig}`);
    }
    assert(sigs.size >= 3, `Brewer ${brewerKey} must differentiate recipes across distinct coffees (got ${sigs.size}/4 unique signatures)`);
  }

  /* Machine differentiation: xBloom archetypes & Philips 5500 setup */
  const xbEth = core.synthesizeRecipe({ bean: coffees[0], methodKey: 'xbloom', grinderKey: 'xbloom-studio' });
  const xbBr = core.synthesizeRecipe({ bean: coffees[2], methodKey: 'xbloom', grinderKey: 'xbloom-studio' });
  const xbSum = core.synthesizeRecipe({ bean: coffees[3], methodKey: 'xbloom', grinderKey: 'xbloom-studio' });
  assert.notEqual(xbBr.xbloomProfile.architectureKey, xbSum.xbloomProfile.architectureKey, `xBloom separates Med-Dark Natural (${xbBr.xbloomProfile.architectureKey}) from Dark Wet-Hulled (${xbSum.xbloomProfile.architectureKey})`);
  assert(xbEth.tempC > xbSum.tempC, 'xBloom brews Light Washed Ethiopia hotter than Dark Wet-Hulled Sumatra');
  assert(xbEth.d50Um !== xbBr.d50Um && xbBr.d50Um !== xbSum.d50Um, 'xBloom differentiates grind microns across Ethiopia / Brazil / Sumatra');

  const phEth = core.synthesizeRecipe({ bean: coffees[0], methodKey: 'philips5500', grinderKey: 'comandante-c40' });
  const phSum = core.synthesizeRecipe({ bean: coffees[3], methodKey: 'philips5500', grinderKey: 'comandante-c40' });
  assert(phEth.philipsProfile.tempF > phSum.philipsProfile.tempF, 'Philips 5500 recommends higher temp for Light Washed than Dark Wet-Hulled');
  assert(phEth.philipsProfile.hopperStep < phSum.philipsProfile.hopperStep, 'Philips 5500 recommends finer hopper step for Light Washed than Dark Wet-Hulled');

  /* Grinder calibration curves: previously broken + representative grinders */
  const testGrinders = [
    { key: 'kalita-kh3', minV60: 3, filterOnly: false },
    { key: 'eureka-specialita', minV60: 3, filterOnly: false },
    { key: 'hario-skerton-pro', minV60: 2, filterOnly: false },
    { key: 'hario-mss1dtb', minV60: 2, filterOnly: false },
    { key: 'comandante-c40', minV60: 2, filterOnly: false },
    { key: 'fellow-ode-gen2', minV60: 2, filterOnly: true },
    { key: 'fellow-ode-gen2-ssp', minV60: 2, filterOnly: true },
    { key: '1zpresso-jx-pro', minV60: 3, filterOnly: false },
    { key: '1zpresso-zp6', minV60: 3, filterOnly: true },
    { key: 'baratza-encore-esp', minV60: 1, filterOnly: false },
    { key: 'niche-zero', minV60: 3, filterOnly: false }
  ];
  for (const g of testGrinders) {
    const gk = g.key;
    const v60Clicks = new Set();
    for (const bean of coffees) {
      const r = core.synthesizeRecipe({ bean, methodKey: 'v60', grinderKey: gk });
      assert.equal(r.grinderSetting.ok, true, `${gk} v60 ${bean.key} grinderSetting.ok`);
      assert.equal(typeof r.grinderSetting.clicks, 'number', `${gk} v60 ${bean.key} produces numeric clicks/dial (${r.grinderSetting.display})`);
      assert(r.grinderSetting.clicks > 0, `${gk} v60 ${bean.key} clicks > 0`);
      v60Clicks.add(r.grinderSetting.clicks);
    }
    assert(v60Clicks.size >= g.minV60, `${gk} on V60 must separate at least ${g.minV60} distinct settings across the 4 coffees (got ${Array.from(v60Clicks).join(', ')})`);

    const esR = core.synthesizeRecipe({ bean: coffees[1], methodKey: 'espresso', grinderKey: gk });
    const v60R = core.synthesizeRecipe({ bean: coffees[1], methodKey: 'v60', grinderKey: gk });
    const fpR = core.synthesizeRecipe({ bean: coffees[1], methodKey: 'press', grinderKey: gk });
    if (g.filterOnly) {
      assert.equal(esR.grinderSetting.ok, false, `${gk} marks espresso incompatible (filter-only)`);
      assert(v60R.grinderSetting.clicks < fpR.grinderSetting.clicks, `${gk} increases setting from V60 (${v60R.grinderSetting.display}) < Press (${fpR.grinderSetting.display})`);
    } else {
      assert(
        esR.grinderSetting.clicks < v60R.grinderSetting.clicks && v60R.grinderSetting.clicks < fpR.grinderSetting.clicks,
        `${gk} must strictly increase setting from Espresso (${esR.grinderSetting.display}) < V60 (${v60R.grinderSetting.display}) < Press (${fpR.grinderSetting.display})`
      );
    }
  }

  /* Burr archetype adaptation in synthesizeRecipe */
  const kenyaLightWashed = { name: 'Kenya Nyeri', origin: 'kenya', elevationM: 1850, roast: 'light', process: 'washed', daysOffRoast: 10 };
  const rZp6 = core.synthesizeRecipe({ bean: kenyaLightWashed, methodKey: 'v60', grinderKey: '1zpresso-zp6' });
  const rNiche = core.synthesizeRecipe({ bean: kenyaLightWashed, methodKey: 'v60', grinderKey: 'niche-zero' });
  const rBlade = core.synthesizeRecipe({ bean: kenyaLightWashed, methodKey: 'v60', grinderKey: 'blade' });
  assert(rZp6.d50Um < rNiche.d50Um && rNiche.d50Um < rBlade.d50Um, `Burr archetype shifts V60 d50Um: ZP6(${rZp6.d50Um}) < Niche(${rNiche.d50Um}) < Blade(${rBlade.d50Um})`);
  assert(rZp6.steps.length > rBlade.steps.length, `High-uniformity ZP6 uses more V60 clarity pours (${rZp6.steps.length}) than Blade (${rBlade.steps.length})`);

  /* cupping_date edit codec & F tempUnit default */
  assert.equal(ctx.setupDefaults().tempUnit, 'F', 'setupDefaults().tempUnit must be F');
  const csvSample = ctx.newFileCSV({
    cupping_date: '2026-11-20',
    coffee_name: 'Ethiopia Yirgacheffe',
    roast_date: '2026-11-14',
    days_since_roast: '6',
    roast_level: 'light',
    process: 'washed',
    brew_method: 'v60',
    dose_g: '15',
    water_g: '250',
    ratio: '16.7',
    water_temp_f: '201',
    rating: '4.5',
    would_brew_again: 'yes',
    cup_label: 'sweet,floral'
  });
  const parsed = ctx.readExisting(csvSample);
  const objs = ctx.rowsToObjects(parsed);
  const edit = ctx.tastingEditFromRow(objs[0]);
  assert.equal(edit.cupping_date, '2026-11-20', 'tastingEditFromRow populates cupping_date');

  const validEditRes = ctx.applyTastingEdit(parsed.header, parsed.rows, 0, Object.assign({}, edit, { cupping_date: '2026-11-28' }));
  assert.equal(validEditRes.error, undefined, `Valid cupping_date update should not fail: ${validEditRes.error}`);
  assert(validEditRes.changed >= 1, 'Valid cupping_date update records >= 1 change');
  assert(validEditRes.summary.includes('brew date'), 'Summary mentions brew date');
  const updatedObj = ctx.rowsToObjects({ header: validEditRes.header, rows: validEditRes.rows })[0];
  assert.equal(updatedObj.cupping_date, '2026-11-28', 'Updated row reflects new cupping_date');
  assert.equal(updatedObj.days_since_roast, '14', 'Recomputes days_since_roast from roast_date on cupping_date edit');

  for (const badDate of ['2026-02-30', '11/28/2026', 'not-a-date']) {
    const badRes = ctx.applyTastingEdit(parsed.header, parsed.rows, 0, Object.assign({}, edit, { cupping_date: badDate }));
    assert(typeof badRes.error === 'string' && badRes.error.length > 0, `Invalid cupping_date "${badDate}" rejected cleanly`);
  }

  /* Gate 2 Regressions: F copy across banners, passports, atoms, vessels, delta localizeTempText & post-clamp kettleFillG */
  const rDialTemp = core.synthesizeRecipe({
    bean: kenyaLightWashed, methodKey: 'v60', grinderKey: 'comandante-c40',
    history: [{
      id: 'h1', coffee_name: 'Kenya Nyeri', brew_method: 'v60', rating: 3.0, fix_symptom: 'bitter',
      grind_um: 550, water_temp_f: 205, dose_g: 15, water_g: 250, ratio: 16.7,
      adaptation_json: JSON.stringify({ next_recipe: { d50Um: 550, tempC: 91, ratio: 16.7, doseG: 15, waterG: 250, stars: 3, symptom: 'bitter' } })
    }]
  });
  const dialBannerF = rDialTemp.dialAdaptation && rDialTemp.dialAdaptation.summaryBanner;
  assert(dialBannerF && dialBannerF.includes('196°F') && !celsiusCopyRe.test(dialBannerF), `dialAdaptation.summaryBanner uses F only: ${dialBannerF}`);

  const passF = inn.encodeBrewPassport({ bean: kenyaLightWashed, recipe: { methodKey: 'v60', doseG: 15, waterG: 250, d50Um: 560, tempC: 93 } });
  assert(passF.textBlock.includes('199°F)') && !celsiusCopyRe.test(passF.textBlock), `encodeBrewPassport textBlock uses F: ${passF.textBlock}`);
  assert.equal(inn.decodeAndLocalizePassport(passF.textBlock).ok, true, 'encodeBrewPassport round-trips cleanly via decodeAndLocalizePassport');

  const rWaterKh = core.synthesizeRecipe({ bean: kenyaLightWashed, methodKey: 'v60', grinderKey: 'comandante-c40', water: { khPpm: 120, ghPpm: 80 } });
  const wpAtom = rWaterKh.explanations.find(e => e.id === 'water-bean-pairing');
  assert(wpAtom && wpAtom.human.includes('+2°F') && !celsiusCopyRe.test(wpAtom.human), `water-bean-pairing human uses +2°F: ${wpAtom && wpAtom.human}`);

  const rBlendAtom = core.synthesizeRecipe({
    blend: [
      { name: coffees[0].name, origin: coffees[0].origin, elevationM: coffees[0].elevationM, roast: coffees[0].roast, process: coffees[0].process, weightG: 9 },
      { name: coffees[2].name, origin: coffees[2].origin, elevationM: coffees[2].elevationM, roast: coffees[2].roast, process: coffees[2].process, weightG: 6 }
    ],
    methodKey: 'v60', grinderKey: 'comandante-c40'
  });
  const bcAtom = rBlendAtom.explanations.find(e => e.id === 'blend-composite');
  assert(bcAtom && bcAtom.scientist.includes('°F') && !celsiusCopyRe.test(bcAtom.scientist), `blend-composite scientist uses F delta: ${bcAtom && bcAtom.scientist}`);

  for (const v of win.GOLDEN_SIP_VESSELS) {
    assert(!celsiusCopyRe.test(v.tip), `GOLDEN_SIP_VESSELS[${v.key}].tip has no C leak: ${v.tip}`);
  }
  const roomVessel = win.GOLDEN_SIP_VESSELS.find(v => v.key === 'room_ceramic');
  assert(roomVessel && roomVessel.tip.includes('~16-22°F'), `room_ceramic tip uses exact F delta: ${roomVessel && roomVessel.tip}`);

  const mipClue = core.solveMakeItPerfect({ symptom: 'none', stars5: 2.0, prevRecipe: { methodKey: 'v60', doseG: 15, waterG: 250, ratio: 16.7, d50Um: 550, tempC: 94, grinderKey: 'comandante-c40' } });
  assert(mipClue.primaryActionHuman.includes('201°F steady') && !celsiusCopyRe.test(mipClue.primaryActionHuman), `solveMakeItPerfect hold clue uses F: ${mipClue.primaryActionHuman}`);

  assert.equal(win.localizeTempText('absorbs ~9-12 C immediately', 'F'), 'absorbs ~16-22°F immediately', 'localizeTempText delta range');
  assert.equal(win.localizeTempText('nudged +1.0 C to pull', 'F'), 'nudged +2°F to pull', 'localizeTempText +1.0 C to pull');
  assert.equal(win.localizeTempText('process dT = -1.5 C; decaf', 'F'), 'process dT = -3°F; decaf', 'localizeTempText dT =');
  assert.equal(win.localizeTempText('at -18C cryo', 'F'), 'at 0°F cryo', 'localizeTempText -18C cryo');

  const rAidenClamp = core.synthesizeRecipe({ bean: kenyaLightWashed, methodKey: 'aiden', waterG: 2200 });
  assert.equal(rAidenClamp.hotWaterG, 1500, 'aiden clamps hotWaterG to 1500g');
  assert.equal(rAidenClamp.kettleFillG, win.kettleFill(1500, { method: 'aiden', rinse: 60 }), 'aiden kettleFillG uses post-clamp water');
  const rXbClamp = core.synthesizeRecipe({ bean: kenyaLightWashed, methodKey: 'xbloom', waterG: 700 });
  assert.equal(rXbClamp.hotWaterG, 500, 'xbloom clamps hotWaterG to 500g');
  assert.equal(rXbClamp.kettleFillG, win.kettleFill(500, { method: 'xbloom', rinse: 60 }), 'xbloom kettleFillG uses post-clamp water');
});

console.log(`ALL ${passed} ENGINE PHYSICS & CODEC SUITES PASSED`);
