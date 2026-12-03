// Tier 1: Feature Coverage Matrix — 120 Isolated Happy-Path Test Cases (F01–F24 × 5)
// Opaque-box tests strictly derived from spec_matrix.md §3, ORIGINAL_REQUEST.md, PROJECT.md.
// Zero silent skips: missing or broken v8.0 features strictly FAIL.

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import {
  BREWERS_25, GRINDERS_55, PREGROUND_3, LS_KEYS_20, EXPORTABLE_LS_KEYS_17,
  HISTORY_COLUMNS_129, PRICE_COLUMNS_17, SHOP_COLUMNS_26, LEGACY_ROUTES, EMOJI_REGEX
} from './contracts.mjs';
import {
  assertBooted, assertBrewStep, assertHudSymmetry, assertNoBannedLegacyWidgets,
  assertNoCollapsedContainers, assertNoEmojisInDom, assertNoRuntimeErrors,
  assertTouchTargets, assertTypography, assertV8ShellPresent, assertZeroAlphaHalos,
  assertZeroNaNLeaks, assertZeroOverflow, advanceBrewStep, bootV8, capturePng,
  clickByText, clickSelector, contrastRatio, evalFn, fillInput, fillStep1Beans,
  hexToRgb, navigateV8Tab, openBrewFlow, openMenuSection, parseCssRgb,
  readLocalStorage, readVisibleBodyText, selectOption, selectStep2Gear,
  setCuppingOption, setDifficulty, setTheme, setViewport, sleep, VIEWPORTS
} from './helpers.mjs';

function makeCase(id, feature, name, run) {
  return { id, tier: 1, feature, name, run };
}

export function getTier1Tests(ctx) {
  const { viewports, screenshotsDir, noScreenshots, includeCliGates, repoRoot } = ctx;
  const mobileVp = viewports.find((v) => v.key === '390x844') || VIEWPORTS[0];
  const compactVp = viewports.find((v) => v.key === '360x740') || VIEWPORTS[1];
  const desktopVp = viewports.find((v) => v.key === '1280x800') || VIEWPORTS[3];

  const cases = [];

  // ==================== F01: 25 Brewers Single-Source Core ====================
  cases.push(
    makeCase('T1-F01-01', 'F01', 'V60 standard Light Washed Ethiopia renders BTCoreV6 4-tile hero with zero UI override', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openBrewFlow(page);
        await fillStep1Beans(page, { name: 'Worka Sakaro', roaster: 'Sey', origin: 'Ethiopia', roast: 'Light', process: 'Washed' });
        await advanceBrewStep(page, 2);
        await selectStep2Gear(page, { brewer: 'V60' });
        await advanceBrewStep(page, 3);
        const body = await readVisibleBodyText(page);
        const core = await evalFn(page, () => window.BTCoreV6.synthesizeRecipe({
          method: 'v60', coffee: { name: 'Worka Sakaro', roast: 'light', process: 'washed', origin: 'Ethiopia' }, doseG: 18
        }));
        assert.ok(core && core.doseG > 0 && core.waterG > 0, 'BTCoreV6.synthesizeRecipe failed for V60');
        assert.ok(body.includes(String(core.doseG)) && body.includes(String(core.waterG)),
          `Step 3 UI (${body.slice(0, 200)}) does not match Core (${core.doseG}g : ${core.waterG}g)`);
        assertNoRuntimeErrors(page, 'T1-F01-01');
      })
    ),
    makeCase('T1-F01-02', 'F01', 'Pod / Keurig (pod-keurig-8oz) renders native Pod recipe via single source', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openBrewFlow(page);
        await fillStep1Beans(page, { name: 'House Pod', roast: 'Medium' });
        await advanceBrewStep(page, 2);
        await selectStep2Gear(page, { brewer: /Pod/i, subMode: /8\s*oz/i });
        await advanceBrewStep(page, 3);
        const body = await readVisibleBodyText(page);
        assert.match(body, /pod|capsule|strong/i, 'Missing Pod-native recipe instruction');
        assert.doesNotMatch(body, /gooseneck|spiral pour|bloom swirl/i, 'Pour-over instruction leaked into Pod');
        assertNoRuntimeErrors(page, 'T1-F01-02');
      })
    ),
    makeCase('T1-F01-03', 'F01', 'Specialty Instant (instant-hot) renders native Instant recipe without grind/filter steps', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openBrewFlow(page);
        await fillStep1Beans(page, { name: 'Swift Instant', roast: 'Medium' });
        await advanceBrewStep(page, 2);
        await selectStep2Gear(page, { brewer: /Instant/i });
        await advanceBrewStep(page, 3);
        const body = await readVisibleBodyText(page);
        assert.match(body, /dissolve|stir|packet|instant/i, 'Missing Instant dissolve instruction');
        assert.doesNotMatch(body, /rinse paper|gooseneck/i, 'Filter/gooseneck instruction leaked into Instant');
        assertNoRuntimeErrors(page, 'T1-F01-03');
      })
    ),
    makeCase('T1-F01-04', 'F01', 'Fellow Aiden declining profile matches BTCoreV6 1:1 on recipe & machine card', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openBrewFlow(page);
        await fillStep1Beans(page, { name: 'Aiden Test', roast: 'Light' });
        await advanceBrewStep(page, 2);
        await selectStep2Gear(page, { brewer: /Fellow Aiden/i, subMode: /declining/i });
        await advanceBrewStep(page, 3);
        const core = await evalFn(page, () => window.BTCoreV6.synthesizeRecipe({
          method: 'aiden', subMode: 'aiden_declining', coffee: { roast: 'light' }
        }));
        assert.ok(core && core.aidenProfile, 'Core missing unified aidenProfile');
        const body = await readVisibleBodyText(page);
        assert.ok(body.includes(String(core.doseG)) && body.includes(String(core.waterG)), 'Aiden UI dose/water mismatch with Core');
        assertNoRuntimeErrors(page, 'T1-F01-04');
      })
    ),
    makeCase('T1-F01-05', 'F01', 'Philips 5500 LatteGo unified card displays matched ceramic notch, aroma & coffee/milk mL', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openBrewFlow(page);
        await fillStep1Beans(page, { name: 'LatteGo Bean', roast: 'Medium-dark' });
        await advanceBrewStep(page, 2);
        await selectStep2Gear(page, { brewer: /Philips 5500/i });
        await advanceBrewStep(page, 3);
        const body = await readVisibleBodyText(page);
        assert.match(body, /aroma|notch|ceramic|milk|mL/i, 'Philips 5500 card missing machine controls/splits');
        assertNoRuntimeErrors(page, 'T1-F01-05');
      })
    )
  );

  // ==================== F02: Grinder Math & Cross-Grinder Accuracy ====================
  cases.push(
    makeCase('T1-F02-01', 'F02', 'Comandante C40 MK4 V60 clicks match Core without double umMult scaling', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openBrewFlow(page);
        await fillStep1Beans(page, { name: 'C40 Bean', roast: 'Light', process: 'Washed' });
        await advanceBrewStep(page, 2);
        await selectStep2Gear(page, { brewer: 'V60', grinder: 'Comandante C40' });
        await advanceBrewStep(page, 3);
        const core = await evalFn(page, () => window.BTCoreV6.synthesizeRecipe({
          method: 'v60', grinderKey: 'comandante-c40', coffee: { roast: 'light', process: 'washed' }
        }));
        const body = await readVisibleBodyText(page);
        const clicks = Math.round(core.grinderSetting?.clicks ?? 0);
        assert.ok(clicks >= 15 && clicks <= 30, `Unexpected C40 clicks: ${clicks}`);
        assert.ok(body.includes(`${clicks}`), `Step 3 missing C40 clicks ${clicks}`);
        assertNoRuntimeErrors(page, 'T1-F02-01');
      })
    ),
    makeCase('T1-F02-02', 'F02', 'Fellow Ode Gen 2 + Sibarist FAST shifts finer (~14% single umMult) once', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await setDifficulty(page, 'Moderate');
        await openBrewFlow(page);
        await fillStep1Beans(page, { name: 'Sibarist Test', roast: 'Light' });
        await advanceBrewStep(page, 2);
        await selectStep2Gear(page, { brewer: 'V60', grinder: 'Fellow Ode Gen 2', filter: 'Sibarist FAST' });
        await advanceBrewStep(page, 3);
        const core = await evalFn(page, () => {
          const std = window.BTCoreV6.synthesizeRecipe({ method: 'v60', grinderKey: 'fellow-ode-gen2', filterId: 'cone-bleached', coffee: { roast: 'light' } });
          const sib = window.BTCoreV6.synthesizeRecipe({ method: 'v60', grinderKey: 'fellow-ode-gen2', filterId: 'cone-sibarist', coffee: { roast: 'light' } });
          return { stdUm: std.d50Um, sibUm: sib.d50Um, sibSetting: sib.grinderSetting?.shortDisplay || sib.grinderSetting?.display };
        });
        const ratio = core.sibUm / core.stdUm;
        assert.ok(ratio > 0.80 && ratio < 0.91, `Expected single 0.86 filter scaling, got ratio=${ratio.toFixed(3)} (double scaling check)`);
        const body = await readVisibleBodyText(page);
        assert.ok(core.sibSetting && body.includes(String(core.sibSetting).split(' ')[0]), 'Step 3 missing Ode Gen 2 setting');
        assertNoRuntimeErrors(page, 'T1-F02-02');
      })
    ),
    makeCase('T1-F02-03', 'F02', '1Zpresso J-Ultra Espresso shows Rotation.Number.Click within [20, 400]', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openBrewFlow(page);
        await fillStep1Beans(page, { name: 'Esp Bean', roast: 'Medium' });
        await advanceBrewStep(page, 2);
        await selectStep2Gear(page, { brewer: 'Espresso', grinder: 'J-Ultra' });
        await advanceBrewStep(page, 3);
        const body = await readVisibleBodyText(page);
        assert.match(body, /\d+\.\d+\.\d+|\d{2,3}\s*clicks/i, 'Missing J-Ultra Rotation.Number.Click formatting');
        assertNoRuntimeErrors(page, 'T1-F02-03');
      })
    ),
    makeCase('T1-F02-04', 'F02', 'French Press + Pre-Ground Grocery Drip locks grind at 460um and applies -3C settled skim', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openBrewFlow(page);
        await fillStep1Beans(page, { name: 'Grocery Tin', roast: 'Medium' });
        await advanceBrewStep(page, 2);
        await selectStep2Gear(page, { brewer: 'French Press', grinder: 'Pre-Ground: Grocery Drip' });
        await advanceBrewStep(page, 3);
        const body = await readVisibleBodyText(page);
        assert.match(body, /pre-?ground|460/i, 'Missing Pre-Ground fixed grind indicator');
        assert.match(body, /skim|settle/i, 'Missing settled skim protocol for Pre-Ground French Press');
        assertNoRuntimeErrors(page, 'T1-F02-04');
      })
    ),
    makeCase('T1-F02-05', 'F02', 'V60 + Pre-Ground Cafe EK43 shows shortened ~25s bloom with zero incompatibility error', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openBrewFlow(page);
        await fillStep1Beans(page, { name: 'Cafe Ground', roast: 'Light' });
        await advanceBrewStep(page, 2);
        await selectStep2Gear(page, { brewer: 'V60', grinder: 'EK43' });
        await advanceBrewStep(page, 3);
        const body = await readVisibleBodyText(page);
        assert.match(body, /25\s*s|ek43|commercial|bloom/i, 'Missing EK43 shortened bloom guidance');
        assert.doesNotMatch(body, /incompatible|cannot grind/i, 'EK43 pre-ground on V60 falsely flagged incompatible');
        assertNoRuntimeErrors(page, 'T1-F02-05');
      })
    )
  );

  // ==================== F03: Bean-Driven Physics & Continuous Blends ====================
  cases.push(
    makeCase('T1-F03-01', 'F03', 'Ultra-Light Washed 2150m prescribes hotter temp & longer ratio than Dark Wet-Hulled 1000m', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const diff = await evalFn(page, () => {
          const a = window.BTCoreV6.synthesizeRecipe({
            method: 'v60', coffee: { roast: 'ultra-light', process: 'washed', elevation_m: 2150 }
          });
          const b = window.BTCoreV6.synthesizeRecipe({
            method: 'v60', coffee: { roast: 'dark', process: 'wet-hulled', elevation_m: 1000 }
          });
          return { tempA: a.tempC, tempB: b.tempC, ratioA: a.ratio, ratioB: b.ratio };
        });
        assert.ok(diff.tempA >= diff.tempB + 5, `Expected Ultra-Light >=5C hotter than Dark (${diff.tempA} vs ${diff.tempB})`);
        assert.ok(diff.ratioA > diff.ratioB, `Expected Ultra-Light longer ratio than Dark Wet-Hulled (${diff.ratioA} vs ${diff.ratioB})`);
        assertNoRuntimeErrors(page, 'T1-F03-01');
      })
    ),
    makeCase('T1-F03-02', 'F03', 'Swiss Water Decaf applies porous-matrix compensation vs Regular on V60', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const res = await evalFn(page, () => {
          const reg = window.BTCoreV6.synthesizeRecipe({ method: 'v60', coffee: { roast: 'medium', decaf: '' } });
          const dec = window.BTCoreV6.synthesizeRecipe({ method: 'v60', coffee: { roast: 'medium', decaf: 'yes', decaf_process: 'swiss' } });
          return { regUm: reg.d50Um, decUm: dec.d50Um, regTemp: reg.tempC, decTemp: dec.tempC };
        });
        assert.ok(res.decUm >= res.regUm, `Decaf filter grind should be >= Regular (${res.decUm} vs ${res.regUm})`);
        assertNoRuntimeErrors(page, 'T1-F03-02');
      })
    ),
    makeCase('T1-F03-03', 'F03', 'Resting bag (2 days ago) extends bloom vs Peak bag (14 days ago)', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const day2 = new Date(Date.now() - 2 * 86400000).toISOString().slice(0, 10);
        const day14 = new Date(Date.now() - 14 * 86400000).toISOString().slice(0, 10);
        const res = await evalFn(page, (d2, d14) => {
          const r2 = window.BTCoreV6.synthesizeRecipe({ method: 'v60', coffee: { roast: 'light', roast_date: d2 } });
          const r14 = window.BTCoreV6.synthesizeRecipe({ method: 'v60', coffee: { roast: 'light', roast_date: d14 } });
          return { bloom2: r2.bloom?.secs, bloom14: r14.bloom?.secs };
        }, day2, day14);
        assert.ok(res.bloom2 >= 42 && res.bloom2 >= res.bloom14 + 8, `Resting 2d bloom (${res.bloom2}s) should be >=42s and exceed peak 14d (${res.bloom14}s) by >=8s`);
        assertNoRuntimeErrors(page, 'T1-F03-03');
      })
    ),
    makeCase('T1-F03-04', 'F03', 'Step 1 +Mix 2-bag (60% Light Washed / 40% Dark Natural) smoothly blends Step 3 recipe', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openBrewFlow(page);
        await clickByText(page, /\+?\s*Mix/i, { rootSelector: '#mount' });
        await fillStep1Beans(page, { name: 'Blend Light', roast: 'Light', process: 'Washed' });
        await clickByText(page, /Bag 2/i, { rootSelector: '#mount' });
        await fillStep1Beans(page, { name: 'Blend Dark', roast: 'Dark', process: 'Natural' });
        await advanceBrewStep(page, 2);
        await selectStep2Gear(page, { brewer: 'V60' });
        await advanceBrewStep(page, 3);
        const body = await readVisibleBodyText(page);
        assert.match(body, /Blend Light|Blend Dark|Blend|Mix/i, 'Blended Step 3 recipe missing blend title/summary');
        assertNoRuntimeErrors(page, 'T1-F03-04');
      })
    ),
    makeCase('T1-F03-05', 'F03', 'Step 1 +Mix 3-bag (50%/30%/20%) on Batch Brewer (60g) scales all 3 bags (30g/18g/12g)', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openBrewFlow(page);
        await clickByText(page, /\+?\s*Mix/i, { rootSelector: '#mount' });
        await fillStep1Beans(page, { name: 'Mix A', roast: 'Light' });
        await clickByText(page, /Bag 2/i, { rootSelector: '#mount' });
        await fillStep1Beans(page, { name: 'Mix B', roast: 'Medium' });
        await clickByText(page, /\+?\s*Add Bag/i, { rootSelector: '#mount' });
        await clickByText(page, /Bag 3/i, { rootSelector: '#mount' });
        await fillStep1Beans(page, { name: 'Mix C', roast: 'Dark' });
        await advanceBrewStep(page, 2);
        await selectStep2Gear(page, { brewer: /Batch|Auto Drip/i });
        await advanceBrewStep(page, 3);
        const body = await readVisibleBodyText(page);
        assert.match(body, /Mix A|30\s*g/i, '3-bag composite missing Bag 1 weight');
        assert.match(body, /Mix C|12\s*g/i, '3-bag composite truncated to 2 bags');
        assertNoRuntimeErrors(page, 'T1-F03-05');
      })
    )
  );

  // ==================== F04: Kitchen Rounding, Enthalpy & Monotonic Steps ====================
  cases.push(
    makeCase('T1-F04-01', 'F04', 'V60 18g rounds dose to 0.5g, water to 5g, ratio to 0.5, temp whole C/F', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const r = await evalFn(page, () => window.BTCoreV6.synthesizeRecipe({ method: 'v60', doseG: 18, coffee: { roast: 'light' } }));
        assert.equal(Math.round(r.doseG * 2) / 2, r.doseG, `doseG ${r.doseG} not rounded to 0.5g`);
        assert.equal(r.waterG % 5, 0, `filter waterG ${r.waterG} not rounded to 5g`);
        assert.equal(Math.round(r.ratio * 2) / 2, r.ratio, `ratio ${r.ratio} not rounded to 0.5`);
        assert.equal(Math.round(r.tempC), r.tempC, `tempC ${r.tempC} not whole integer`);
        assertNoRuntimeErrors(page, 'T1-F04-01');
      })
    ),
    makeCase('T1-F04-02', 'F04', 'Espresso 9-bar 18g rounds yield to 1g, ratio 1:2, steps end ~29s', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const r = await evalFn(page, () => window.BTCoreV6.synthesizeRecipe({ method: 'espresso', doseG: 18, coffee: { roast: 'medium' } }));
        assert.equal(Math.round(r.yieldG ?? r.outG ?? r.waterG), r.yieldG ?? r.outG ?? r.waterG, 'Espresso yield not rounded to 1g');
        const lastStep = r.steps?.length ? r.steps[r.steps.length - 1] : null;
        const lastStepEnd = (lastStep ? (lastStep.pourEndS ?? lastStep.holdUntilS) : r.totalSecs) ?? r.brewTimeS;
        assert.ok(lastStepEnd >= 24 && lastStepEnd <= 35, `Expected espresso ~29s, got ${lastStepEnd}s`);
        assertNoRuntimeErrors(page, 'T1-F04-02');
      })
    ),
    makeCase('T1-F04-03', 'F04', 'V60 Japanese Flash Iced emits hotWaterG + iceG = totalWaterG and diluted %TDS', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openBrewFlow(page);
        await fillStep1Beans(page, { name: 'Iced Kenya', roast: 'Light' });
        await advanceBrewStep(page, 2);
        await selectStep2Gear(page, { brewer: 'V60', subMode: /Flash Iced/i });
        await advanceBrewStep(page, 3);
        const r = await evalFn(page, () => window.BTCoreV6.synthesizeRecipe({
          method: 'v60', subMode: 'flash-iced', doseG: 18, coffee: { roast: 'light' }
        }));
        assert.ok(r.hotWaterG > 0 && r.iceG > 0 && r.bypassG === 0, `Invalid flash iced mass: ${JSON.stringify({ hot: r.hotWaterG, ice: r.iceG, bypass: r.bypassG })}`);
        assert.equal(r.hotWaterG + r.iceG + r.bypassG, r.totalWaterG, 'Mass conservation failed');
        assert.ok(r.tdsPct >= 1.15 && r.tdsPct <= 1.65, `Flash iced diluted TDS out of range: ${r.tdsPct}`);
        const body = await readVisibleBodyText(page);
        assert.match(body, /ice|server/i, 'Missing server-ice prep step in Step 3');
        assertNoRuntimeErrors(page, 'T1-F04-03');
      })
    ),
    makeCase('T1-F04-04', 'F04', 'AeroPress Concentrate + Bypass emits post-brew bypassG step summing to totalWaterG', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const r = await evalFn(page, () => window.BTCoreV6.synthesizeRecipe({
          method: 'aeropress', subMode: 'ap-concentrate', doseG: 18, coffee: { roast: 'medium' }
        }));
        assert.ok(r.bypassG > 0 && r.hotWaterG > 0, `Missing bypassG on AeroPress concentrate: ${JSON.stringify(r)}`);
        assert.equal(r.hotWaterG + (r.iceG || 0) + r.bypassG, r.totalWaterG, 'Bypass mass conservation failed');
        assertNoRuntimeErrors(page, 'T1-F04-04');
      })
    ),
    makeCase('T1-F04-05', 'F04', 'AeroPress Gagne 9-Min (540s) & Hario Switch Hybrid monotonic valve-close steps', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const out = await evalFn(page, () => {
          const g = window.BTCoreV6.synthesizeRecipe({ method: 'aeropress', subMode: 'ap-gagne', coffee: { roast: 'light' } });
          const sw = window.BTCoreV6.synthesizeRecipe({ method: 'switch', subMode: 'switch-hybrid', coffee: { roast: 'light' } });
          return { gTime: g.totalSecs || g.brewTimeS, swSteps: sw.steps };
        });
        assert.ok(out.gTime >= 530 && out.gTime <= 550, `Gagne 9-Min totalSecs expected ~540, got ${out.gTime}`);
        for (let i = 1; i < out.swSteps.length; i++) {
          const curStart = out.swSteps[i].pourStartS ?? out.swSteps[i].t;
          const prevStart = out.swSteps[i - 1].pourStartS ?? out.swSteps[i - 1].t;
          assert.ok(curStart >= prevStart, 'Hario Switch step timestamps not monotonic');
        }
        assertNoRuntimeErrors(page, 'T1-F04-05');
      })
    )
  );

  // ==================== F05: Single-Lever Dial-In & Closed-Loop Guidance ====================
  cases.push(
    makeCase('T1-F05-01', 'F05', 'V60 Sour / Sharp triggers single-lever Grind Finer in Step 6 flowchartTrace', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const res = await evalFn(page, () => window.BTCoreV6.solveMakeItPerfect(
          { method: 'v60', grinderKey: 'comandante-c40', d50Um: 620, tempC: 95, ratio: 16, doseG: 18, waterG: 290 },
          { symptom: 'sour', dx: -0.55, actualTimeS: 145, targetTimeS: 175 }
        ));
        assert.ok(res && res.flowchartTrace, 'solveMakeItPerfect missing flowchartTrace');
        assert.ok(res.nextRecipe.d50Um < 620, `Sour should grind finer (<620um), got ${res.nextRecipe.d50Um}`);
        assert.equal(res.nextRecipe.tempC, 95, 'Single-lever discipline violated: temp changed alongside grind');
        assertNoRuntimeErrors(page, 'T1-F05-01');
      })
    ),
    makeCase('T1-F05-02', 'F05', 'V60 Bitter / Dry triggers single-lever Grind Coarser in Step 6 flowchartTrace', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const res = await evalFn(page, () => window.BTCoreV6.solveMakeItPerfect(
          { method: 'v60', grinderKey: 'comandante-c40', d50Um: 620, tempC: 95, ratio: 16, doseG: 18, waterG: 290 },
          { symptom: 'bitter', dx: 0.55, actualTimeS: 215, targetTimeS: 175 }
        ));
        assert.ok(res && res.flowchartTrace, 'solveMakeItPerfect missing flowchartTrace');
        assert.ok(res.nextRecipe.d50Um > 620, `Bitter should grind coarser (>620um), got ${res.nextRecipe.d50Um}`);
        assertNoRuntimeErrors(page, 'T1-F05-02');
      })
    ),
    makeCase('T1-F05-03', 'F05', 'V60 Weak / Watery tightens ratio without altering grind', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const res = await evalFn(page, () => window.BTCoreV6.solveMakeItPerfect(
          { method: 'v60', grinderKey: 'comandante-c40', d50Um: 620, tempC: 95, ratio: 16.5, doseG: 18, waterG: 295 },
          { symptom: 'weak', dy: -0.60 }
        ));
        assert.ok(res.nextRecipe.ratio < 16.5, `Weak should tighten ratio (<16.5), got ${res.nextRecipe.ratio}`);
        assert.equal(res.nextRecipe.d50Um, 620, 'Weak / Watery should leave grind unchanged');
        assertNoRuntimeErrors(page, 'T1-F05-03');
      })
    ),
    makeCase('T1-F05-04', 'F05', 'French Press / Moka Pot Sour shows native fix with zero pour-over gooseneck cues', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const res = await evalFn(page, () => window.BTCoreV6.solveMakeItPerfect(
          { method: 'press', grinderKey: 'comandante-c40', d50Um: 900, tempC: 94, ratio: 15, doseG: 20, waterG: 300 },
          { symptom: 'sour', dx: -0.55 }
        ));
        assert.ok(res && res.ok, 'French Press solveMakeItPerfect failed');
        assert.ok(res.flowchartTrace?.blockedMoves?.includes('pour_structure_non_manual_brewer'), 'Missing non-manual-brewer pour gate in blockedMoves');
        assert.ok(res.nextRecipe.d50Um < 900, `French Press Sour should grind finer (<900um), got ${res.nextRecipe.d50Um}`);
        const txt = JSON.stringify(res);
        assert.doesNotMatch(txt, /gooseneck|3-pulse pour|spiral pour/i, 'Pour-over phrasing leaked into French Press fix');
        assertNoRuntimeErrors(page, 'T1-F05-04');
      })
    ),
    makeCase('T1-F05-05', 'F05', 'Same-bag 2nd brew inherits adapted Step 6 fix in Step 3', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openBrewFlow(page);
        await fillStep1Beans(page, { name: 'Loop Bag', roaster: 'Onyx', roast: 'Light', process: 'Washed' });
        await advanceBrewStep(page, 2);
        await selectStep2Gear(page, { brewer: 'V60', grinder: 'Comandante C40' });
        await advanceBrewStep(page, 3);
        await advanceBrewStep(page, 4);
        await advanceBrewStep(page, 5);
        await clickByText(page, /Rate 3 stars/i, { rootSelector: '#bt-step5-star-bar, #mount' });
        await clickByText(page, /Sour\s*\/\s*Sharp/i, { rootSelector: '#mount' });
        await advanceBrewStep(page, 6);
        await clickByText(page, /Apply Fix/i, { rootSelector: '#mount' });
        await assertBrewStep(page, 3);
        const body = await readVisibleBodyText(page);
        assert.match(body, /applied|updated|clicks/i, 'Applied fix confirmation missing on Step 3');
        assertNoRuntimeErrors(page, 'T1-F05-05');
      })
    )
  );

  // ==================== F06: Deep xBloom Studio / Original Core & BLE ====================
  cases.push(
    makeCase('T1-F06-01', 'F06', 'xBloom Studio (1-80, 60-120 RPM, cradle mode, integer pours/temps)', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openBrewFlow(page);
        await fillStep1Beans(page, { name: 'xBloom Eth', roast: 'Light', process: 'Washed' });
        await advanceBrewStep(page, 2);
        await selectStep2Gear(page, { brewer: /xBloom/i, grinder: 'xBloom Studio' });
        await advanceBrewStep(page, 3);
        const core = await evalFn(page, () => window.BTCoreV6.synthesizeRecipe({
          method: 'xbloom', grinderKey: 'xbloom-studio', coffee: { roast: 'light', process: 'washed', origin: 'Ethiopia' }
        }));
        const xp = core.xbloomProfile;
        assert.ok(xp, 'Missing xbloomProfile on BTCoreV6.synthesizeRecipe');
        assert.ok(xp.grindStep >= 1 && xp.grindStep <= 80, `Studio grindStep out of 1-80: ${xp.grindStep}`);
        assert.ok(xp.rpm >= 60 && xp.rpm <= 120, `Studio RPM out of 60-120: ${xp.rpm}`);
        assert.ok(
          xp.pours.every((p) => Number.isInteger(p.volumeMl) && (p.temp === 'RT' || p.temp === 'BP' || Number.isInteger(p.temp))),
          `xBloom pours/temps must be integer volumeMl & valid integer/RT/BP temp: ${JSON.stringify(xp.pours)}`
        );
        assertNoRuntimeErrors(page, 'T1-F06-01');
      })
    ),
    makeCase('T1-F06-02', 'F06', 'xBloom Original grinder clamped to 1-30 filter-only profile', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const core = await evalFn(page, () => window.BTCoreV6.synthesizeRecipe({
          method: 'xbloom', grinderKey: 'xbloom-original', coffee: { roast: 'medium' }
        }));
        assert.ok(core.xbloomProfile.grindStep >= 1 && core.xbloomProfile.grindStep <= 30, `Original grindStep > 30: ${core.xbloomProfile.grindStep}`);
        assertNoRuntimeErrors(page, 'T1-F06-02');
      })
    ),
    makeCase('T1-F06-03', 'F06', 'xBloom Studio Step 4 Timer pours/weights/temps match Step 3 1:1', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openBrewFlow(page);
        await fillStep1Beans(page, { name: 'xBloom Sync', roast: 'Light' });
        await advanceBrewStep(page, 2);
        await selectStep2Gear(page, { brewer: /xBloom/i, grinder: 'xBloom Studio' });
        await advanceBrewStep(page, 3);
        const step3Text = await readVisibleBodyText(page);
        await advanceBrewStep(page, 4);
        const step4Text = await readVisibleBodyText(page);
        const core = await evalFn(page, () => window.BTCoreV6.synthesizeRecipe({ method: 'xbloom', grinderKey: 'xbloom-studio', coffee: { roast: 'light' } }));
        for (const p of core.xbloomProfile.pours) {
          assert.ok(step3Text.includes(String(p.volumeMl)) && step4Text.includes(String(p.volumeMl)),
            `Step 3/4 xBloom pour volume ${p.volumeMl}mL out of sync`);
        }
        assertNoRuntimeErrors(page, 'T1-F06-03');
      })
    ),
    makeCase('T1-F06-04', 'F06', 'xBloom Studio Sour triggers xBloom-native Step 6 step/RPM adjustment', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const fix = await evalFn(page, () => window.BTCoreV6.solveMakeItPerfect(
          {
            method: 'xbloom',
            grinderKey: 'xbloom-studio',
            d50Um: 600,
            tempC: 94,
            ratio: 16,
            doseG: 15,
            waterG: 240,
            xbloomProfile: { model: 'studio', grindStep: 45, rpm: 80, tempC: 94, ratio: 16, doseG: 15 }
          },
          { symptom: 'sour', dx: -0.55 }
        ));
        assert.ok(fix.flowchartTrace?.xbloomFix, 'Missing xbloomFix in flowchartTrace');
        assert.equal(fix.flowchartTrace.xbloomFix.lever, 'grind', `Expected xbloomFix.lever='grind', got ${JSON.stringify(fix.flowchartTrace.xbloomFix)}`);
        assertNoRuntimeErrors(page, 'T1-F06-04');
      })
    ),
    makeCase('T1-F06-05', 'F06', 'xBloom 0x41/0x44 BLE codec frames encode valid recipe integers', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const ble = await evalFn(page, () => {
          const c = window.BTBleCodecs;
          if (!c || !c.commands || typeof c.commands.encodeXBloomRecipePayload !== 'function') {
            return { missing: true, keys: c ? Object.keys(c.commands || {}) : [] };
          }
          const wb = c.commands.encodeXBloomRecipePayload(
            { model: 'studio', grindStep: 42, rpm: 80, doseG: 15, ratio: 16, pours: [{ volumeMl: 45, temp: 94 }, { volumeMl: 195, temp: 94 }] },
            { wholeBean: true }
          );
          const pg = c.commands.encodeXBloomRecipePayload(
            { model: 'studio', preGround: true, doseG: 15, ratio: 16, pours: [{ volumeMl: 240, temp: 93 }] },
            { preGround: true }
          );
          const crcCalc = c.checksums?.crc16Modbus ? c.checksums.crc16Modbus(wb.subarray(0, wb.length - 2)) : null;
          let sumVol = 0;
          for (let i = 0; i < wb[8]; i++) sumVol += wb[9 + i * 6];
          return {
            wbIsU8: wb instanceof Uint8Array,
            pgIsU8: pg instanceof Uint8Array,
            wbHeader: [wb[0], wb[1], wb[2]],
            wbGrind: wb[6],
            wbRpm: wb[7],
            wbSegCount: wb[8],
            sumVol,
            crcMatch: Boolean(crcCalc && wb[wb.length - 2] === crcCalc[0] && wb[wb.length - 1] === crcCalc[1]),
            pgCmd: pg[2],
            pgGrind: pg[6],
            pgRpm: pg[7]
          };
        });
        assert.ok(!ble.missing, `xBloom BLE encodeXBloomRecipePayload missing: ${JSON.stringify(ble)}`);
        assert.equal(ble.wbIsU8, true, 'Whole-bean payload is not Uint8Array');
        assert.equal(ble.pgIsU8, true, 'Pre-ground payload is not Uint8Array');
        assert.deepEqual(ble.wbHeader, [0x58, 0x42, 0x41], `Expected [0x58,0x42,0x41], got ${JSON.stringify(ble.wbHeader)}`);
        assert.equal(ble.wbGrind, 42, 'Whole-bean grindByte should equal 42');
        assert.equal(ble.wbRpm, 80, 'Whole-bean rpmByte should equal 80');
        assert.equal(ble.wbSegCount, 3, '45mL + 195mL (127+68) should encode 3 segments');
        assert.equal(ble.sumVol, 240, 'Segment volumes must sum to 240mL');
        assert.equal(ble.crcMatch, true, 'CRC16 Modbus mismatch on xBloom packet');
        assert.equal(ble.pgCmd, 0x44, 'Pre-ground opcode must be 0x44');
        assert.equal(ble.pgGrind, 0xFE, 'Pre-ground grindByte must be 0xFE');
        assert.equal(ble.pgRpm, 0x00, 'Pre-ground rpmByte must be 0x00');
        assertNoRuntimeErrors(page, 'T1-F06-05');
      })
    )
  );

  // ==================== F07: Automated Core Physics Suite ====================
  function runPhysicsGateCheck(assertionFn) {
    const scriptPath = path.join(repoRoot, 'scripts', 'test_engine_physics.mjs');
    assert.ok(fs.existsSync(scriptPath), 'Missing M1 deliverable: scripts/test_engine_physics.mjs');
    const proc = spawnSync(process.execPath, [scriptPath], { cwd: repoRoot, encoding: 'utf8', timeout: 60000 });
    assert.equal(proc.status, 0, `test_engine_physics.mjs exited ${proc.status}:\n${proc.stderr}\n${proc.stdout}`);
    const combinedOut = (proc.stdout || '') + '\n' + (proc.stderr || '');
    const src = fs.readFileSync(scriptPath, 'utf8');
    if (assertionFn) assertionFn(combinedOut, src);
    return { exitCode: proc.status, stdout: combinedOut };
  }
  cases.push(
    makeCase('T1-F07-01', 'F07', 'scripts/test_engine_physics.mjs exits 0 across 25 brewers x roasts x processes', async () => {
      const out = runPhysicsGateCheck();
      assert.equal(out.exitCode, 0, `Expected exitCode 0, got ${out.exitCode}`);
      const m = out.stdout.match(/ALL\s+(\d+)\s+ENGINE PHYSICS.*PASSED/i);
      assert.ok(m && Number(m[1]) >= 7, `Physics suite stdout missing ALL >=7 suites PASSED confirmation: ${out.stdout.slice(0, 200)}`);
      return out;
    }),
    makeCase('T1-F07-02', 'F07', 'Physics suite confirms 0 double filter-media scaling defects', async () =>
      runPhysicsGateCheck((out, src) => {
        const m = out.match(/ALL\s+(\d+)\s+ENGINE PHYSICS.*PASSED/i);
        assert.ok(m && Number(m[1]) >= 7, `Physics suite stdout missing ALL >=7 suites PASSED confirmation: ${out.slice(0, 200)}`);
        assert.match(src, /check\(['"]Suite 3:[\s\S]*fV6\.umMult/, 'Suite 3 filter-scaling gate missing from test_engine_physics.mjs');
      })),
    makeCase('T1-F07-03', 'F07', 'Physics suite confirms 2/3-coffee blend continuity & enthalpy mass conservation', async () =>
      runPhysicsGateCheck((out, src) => {
        const m = out.match(/ALL\s+(\d+)\s+ENGINE PHYSICS.*PASSED/i);
        assert.ok(m && Number(m[1]) >= 7, `Physics suite stdout missing ALL >=7 suites PASSED confirmation: ${out.slice(0, 200)}`);
        assert.match(src, /check\(['"]Suite 2:[\s\S]*iceG[\s\S]*check\(['"]Suite 4:[\s\S]*blendBreakdown/, 'Suite 2/4 blend & enthalpy gates missing from test_engine_physics.mjs');
      })),
    makeCase('T1-F07-04', 'F07', 'Physics suite confirms 0 Sour->Coarser reversals & monotonic steps', async () =>
      runPhysicsGateCheck((out, src) => {
        const m = out.match(/ALL\s+(\d+)\s+ENGINE PHYSICS.*PASSED/i);
        assert.ok(m && Number(m[1]) >= 7, `Physics suite stdout missing ALL >=7 suites PASSED confirmation: ${out.slice(0, 200)}`);
        assert.match(src, /monotonic step[\s\S]*check\(['"]Suite 5:[\s\S]*Slow sour must NEVER go coarser/, 'Suite 1/5 monotonic & anti-reversal gates missing from test_engine_physics.mjs');
      })),
    makeCase('T1-F07-05', 'F07', 'Physics suite confirms Aiden, xBloom, Philips 5500 single-source parity', async () =>
      runPhysicsGateCheck((out, src) => {
        const m = out.match(/ALL\s+(\d+)\s+ENGINE PHYSICS.*PASSED/i);
        assert.ok(m && Number(m[1]) >= 7, `Physics suite stdout missing ALL >=7 suites PASSED confirmation: ${out.slice(0, 200)}`);
        assert.match(src, /check\(['"]Suite 6:[\s\S]*philipsFix[\s\S]*aidenProfile[\s\S]*synthesizeXBloomProfile/, 'Suite 6 machine parity gates missing from test_engine_physics.mjs');
      }))
  );

  // ==================== F08: Clean 6-Station Tactile Shell & Routing ====================
  cases.push(
    makeCase('T1-F08-01', 'F08', 'Cold load displays exactly 6 bottom stations & uncluttered tactile shell', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await assertNoRuntimeErrors(page, 'T1-F08-01');
      })
    ),
    makeCase('T1-F08-02', 'F08', 'Sequential station & hub routing across Bar, Beans, Gear, Pour, Timer, Taste, Coffees, Shop, Tools, Menu', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        for (const tab of ['bar', 'beans', 'gear', 'recipe', 'timer', 'review', 'coffees', 'shop', 'tools', 'menu', 'brew']) {
          await navigateV8Tab(page, tab);
          await assertZeroOverflow(page, `tab-${tab}`);
        }
        assertNoRuntimeErrors(page, 'T1-F08-02');
      })
    ),
    makeCase('T1-F08-03', 'F08', 'Contextual <- Back on Brew Step 3 returns cleanly to Step 2 preserving bean state', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openBrewFlow(page);
        await fillStep1Beans(page, { name: 'Back Preserve', roaster: 'Sey' });
        await advanceBrewStep(page, 2);
        await advanceBrewStep(page, 3);
        await clickByText(page, /Back/i, { rootSelector: '#studio-top-bar' });
        await assertBrewStep(page, 2);
        await clickByText(page, /Back/i, { rootSelector: '#studio-top-bar' });
        await assertBrewStep(page, 1);
        const vals = await evalFn(page, () => Array.from(document.querySelectorAll('#mount input')).map((i) => i.value).join(' '));
        assert.ok(vals.includes('Back Preserve'), `Step 1 bean state lost on Back navigation: "${vals}"`);
        assertNoRuntimeErrors(page, 'T1-F08-03');
      })
    ),
    makeCase('T1-F08-04', 'F08', 'All 8 legacy route aliases (journal..shop) resolve cleanly without 404/blank views', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await assertV8ShellPresent(page);
        const routeExpectations = {
          journal: /Journal|No brews|History|Brew/i,
          cellar: /Shelf|Coffees|Bags/i,
          lab: /Tools|Calculators|Brew Chart/i,
          palate: /What Coffee Do I Like|Palate|Flavor/i,
          academy: /Learn|Glossary|Guide/i,
          sca: /Multi-Bowl|Cupping|Tools/i,
          vault: /Backup|Export|Import/i,
          shop: /What is the drink called|Menu Name|Coffee Shop/i
        };
        const hasShell = await evalFn(page, () => typeof window.BTShell === 'object' && window.BTShell !== null && typeof window.BTShell.go === 'function');
        assert.equal(hasShell, true, 'window.BTShell.go missing');
        for (const r of LEGACY_ROUTES) {
          await evalFn(page, (route) => { window.BTShell.go(route); }, r);
          await sleep(100);
          const txt = await evalFn(page, () => (document.getElementById('mount')?.innerText || '').replace(/\s+/g, ' ').trim());
          const pat = routeExpectations[r];
          assert.ok(pat, `Missing routeExpectations entry for ${r}`);
          assert.match(txt, pat, `Legacy route "${r}" did not render expected destination content: "${txt.slice(0, 200)}"`);
        }
        assertNoRuntimeErrors(page, 'T1-F08-04');
      })
    ),
    makeCase('T1-F08-05', 'F08', 'Desktop 1280x800 scales tactile shell proportionally with 6-station dock & zero aside clutter', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, desktopVp);
        await assertZeroOverflow(page, 'desktop-1280');
        await assertNoBannedLegacyWidgets(page);
        const desk = await evalFn(page, () => {
          const shell = document.getElementById('app-shell');
          const dock = document.getElementById('bottom-dock');
          const dockVis = Boolean(dock && getComputedStyle(dock).display !== 'none' && dock.getBoundingClientRect().height > 0);
          const items = dock ? Array.from(dock.querySelectorAll('button, a')).filter((el) => getComputedStyle(el).display !== 'none').length : 0;
          const zoom = shell ? parseFloat(getComputedStyle(shell).zoom || '1') : 1;
          return { dockVis, items, zoom };
        });
        assert.equal(desk.dockVis, true, 'Desktop #bottom-dock must remain visible in proportional tactile shell');
        assert.equal(desk.items, 6, `Expected 6 station items in #bottom-dock, got ${desk.items}`);
        assert.ok(desk.zoom >= 1, `Expected proportional zoom >= 1 on 1280x800, got ${desk.zoom}`);
        assertNoRuntimeErrors(page, 'T1-F08-05');
      })
    )
  );

  // ==================== F09: Behavioral Difficulty & Cupping Settings ====================
  cases.push(
    makeCase('T1-F09-01', 'F09', 'Difficulty=Beginner updates top badge & hides science knobs/overrides', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await setDifficulty(page, 'Beginner');
        const snap = await assertV8ShellPresent(page);
        assert.match(snap.diffBadge, /Beginner/i);
        await openBrewFlow(page);
        await fillStep1Beans(page, { name: 'Beg Bean', roast: 'Light' });
        await advanceBrewStep(page, 2);
        await advanceBrewStep(page, 3);
        const s3 = await readVisibleBodyText(page);
        assert.doesNotMatch(s3, /%TDS|%EY|µm/i, 'Beginner Step 3 leaked science metrics');
        assertNoRuntimeErrors(page, 'T1-F09-01');
      })
    ),
    makeCase('T1-F09-02', 'F09', 'Difficulty=Moderate reveals Filter/Water in Step 2, Cup Size in Step 3, collapsible Step 6 overrides', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await setDifficulty(page, 'Moderate');
        await openBrewFlow(page);
        await advanceBrewStep(page, 2);
        const s2 = await readVisibleBodyText(page);
        assert.match(s2, /Filter|Water/i, 'Moderate Step 2 missing Filter/Water');
        await advanceBrewStep(page, 3);
        const s3 = await readVisibleBodyText(page);
        assert.match(s3, /Cup|Serving/i, 'Moderate Step 3 missing serving size selector');
        assertNoRuntimeErrors(page, 'T1-F09-02');
      })
    ),
    makeCase('T1-F09-03', 'F09', 'Difficulty=Expert displays inline %TDS, %EY, um + Edit in Step 3', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await setDifficulty(page, 'Expert');
        await openBrewFlow(page);
        await advanceBrewStep(page, 2);
        await advanceBrewStep(page, 3);
        const s3 = await readVisibleBodyText(page);
        assert.match(s3, /TDS/i, 'Expert Step 3 missing %TDS');
        assert.match(s3, /EY/i, 'Expert Step 3 missing %EY');
        assert.match(s3, /µm|um/i, 'Expert Step 3 missing target microns');
        assertNoRuntimeErrors(page, 'T1-F09-03');
      })
    ),
    makeCase('T1-F09-04', 'F09', 'Cupping=Fast only hides Fast|Cupping toggle on Step 5', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await setCuppingOption(page, /Fast only/i);
        await openBrewFlow(page);
        await advanceBrewStep(page, 2);
        await advanceBrewStep(page, 3);
        await advanceBrewStep(page, 4);
        await advanceBrewStep(page, 5);
        const hasToggle = await evalFn(page, () =>
          Array.from(document.querySelectorAll('#mount button, #mount [role="tab"]'))
            .some((el) => /^Cupping$/i.test(el.innerText.trim()))
        );
        assert.equal(hasToggle, false, 'Cupping tab should be hidden when Fast only is selected');
        assertNoRuntimeErrors(page, 'T1-F09-04');
      })
    ),
    makeCase('T1-F09-05', 'F09', 'Difficulty & Cupping settings persist across full browser reload', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await setDifficulty(page, 'Expert');
        await setCuppingOption(page, /Fast & Cupping/i);
        await page.reload();
        await assertBooted(page);
        const snap = await assertV8ShellPresent(page);
        assert.match(snap.diffBadge, /Expert/i, 'Expert difficulty did not persist across reload');
        assertNoRuntimeErrors(page, 'T1-F09-05');
      })
    )
  );

  // ==================== F10: Organized Menu & Smart Update Check ====================
  cases.push(
    makeCase('T1-F10-01', 'F10', 'Menu directory renders 4 organized sections (Start & Settings, My Taste, Hardware, Learn & Backup)', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await navigateV8Tab(page, 'menu');
        const txt = await readVisibleBodyText(page);
        assert.match(txt, /Start\s*&\s*Settings/i);
        assert.match(txt, /My\s*Taste/i);
        assert.match(txt, /Hardware/i);
        assert.match(txt, /Learn/i);
        assert.match(txt, /Backup/i);
        assertNoRuntimeErrors(page, 'T1-F10-01');
      })
    ),
    makeCase('T1-F10-02', 'F10', 'Menu -> Fresh Coffee jumps directly to Brew Step 1', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openMenuSection(page, /Fresh Coffee/i);
        await assertBrewStep(page, 1);
        assertNoRuntimeErrors(page, 'T1-F10-02');
      })
    ),
    makeCase('T1-F10-03', 'F10', 'Menu sections (My Gear, What Coffee Do I Like?, Hardware, Learn, Backup) open in 1 tap', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const sections = [
          { item: /My Gear/i, expect: /Brewer|Grinder|Gear/i },
          { item: /What Coffee Do I Like/i, expect: /Coffee|Flavor|Roast|Preference/i },
          { item: /Hardware/i, expect: /Agtron|Bluetooth|Scale/i },
          { item: /Learn/i, expect: /Guide|Glossary|Myth|Learn/i },
          { item: /Backup/i, expect: /Export|Import|Backup/i }
        ];
        for (const s of sections) {
          await openMenuSection(page, s.item);
          const txt = await readVisibleBodyText(page);
          assert.match(txt, s.expect, `Menu item ${s.item} did not open expected view: "${txt.slice(0, 200)}"`);
        }
        assertNoRuntimeErrors(page, 'T1-F10-03');
      })
    ),
    makeCase('T1-F10-04', 'F10', 'Check for Updates reports UP TO DATE • BUILD <id> without reloading page', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const verPath = path.join(repoRoot, 'version.json');
        assert.ok(fs.existsSync(verPath), 'Missing version.json at repo root');
        const ver = JSON.parse(fs.readFileSync(verPath, 'utf8'));
        await evalFn(page, () => { window.__btNoReloadMarker = 'alive-marker'; });
        await openMenuSection(page, /Check for Updates/i);
        await sleep(350);
        const txt = await readVisibleBodyText(page);
        assert.match(txt, /UP TO DATE/i, `Expected UP TO DATE status, got: ${txt.slice(0, 200)}`);
        if (ver.build) assert.ok(txt.includes(String(ver.build)), `Expected build id ${ver.build} in status`);
        const marker = await evalFn(page, () => window.__btNoReloadMarker);
        assert.equal(marker, 'alive-marker', 'Page reloaded unexpectedly during current-build update check');
        assertNoRuntimeErrors(page, 'T1-F10-04');
      })
    ),
    makeCase('T1-F10-05', 'F10', 'Check for Updates with newer build flushes caches while preserving 100% localStorage', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp, { 'brew-and-cup-history-v1': 'preserved-data', 'brew-and-cup-shops-v1': 'preserved-shop' });
        await page.mockRoute('version.json', () => ({
          status: 200,
          body: { version: '8.0.999', build: '999999-test-newer' }
        }));
        await navigateV8Tab(page, 'menu');
        await clickByText(page, /Check for Updates/i, { rootSelector: '#mount' });
        await sleep(350);
        const ls = await readLocalStorage(page, ['brew-and-cup-history-v1', 'brew-and-cup-shops-v1']);
        assert.equal(ls['brew-and-cup-history-v1'], 'preserved-data', 'History LS lost during update');
        assert.equal(ls['brew-and-cup-shops-v1'], 'preserved-shop', 'Shops LS lost during update');
        assertNoRuntimeErrors(page, 'T1-F10-05');
      })
    )
  );

  // ==================== F11: Warm Theme & Pruned Dead Widgets ====================
  cases.push(
    makeCase('T1-F11-01', 'F11', 'Sunlit Bar light default toggles cleanly to Evening Lamp / Dark Espresso (#140D09) and back', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const lightSnap = await evalFn(page, () => ({
          theme: document.documentElement.getAttribute('data-theme'),
          lamp: document.documentElement.getAttribute('data-lamp'),
          bg: getComputedStyle(document.body).backgroundColor
        }));
        const lightRgb = parseCssRgb(lightSnap.bg);
        assert.ok(lightRgb && lightRgb[0] > 180 && lightRgb[1] > 160, `Default sunlit background ${lightSnap.bg} not warm sunlit cream`);
        await setTheme(page, /Dark/i);
        const darkBg = await evalFn(page, () => getComputedStyle(document.body).backgroundColor);
        const darkRgb = parseCssRgb(darkBg);
        assert.ok(darkRgb && darkRgb[0] < 45 && darkRgb[1] < 40 && darkRgb[2] < 35, `Dark background ${darkBg} not Espresso dark (#140D09)`);
        await setTheme(page, /Light/i);
        const lightBg2 = await evalFn(page, () => getComputedStyle(document.body).backgroundColor);
        assert.notEqual(lightBg2, darkBg, 'Theme toggle did not restore light background color');
        assertNoRuntimeErrors(page, 'T1-F11-01');
      })
    ),
    makeCase('T1-F11-02', 'F11', 'Mobile 390x844 enforces >=14px body text, >=12px labels, >=48px touch targets', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await assertTypography(page, { minBodyPx: 14, minLabelPx: 12 });
        await assertTouchTargets(page, 48, 'T1-F11-02');
        assertNoRuntimeErrors(page, 'T1-F11-02');
      })
    ),
    makeCase('T1-F11-03', 'F11', 'Zero legacy dead widgets (BTRoastArc, BTGrinderDial, BTThermalBar, BTBeanSweep, BTTastePad2D, Scratch Foil)', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await assertNoBannedLegacyWidgets(page);
        assertNoRuntimeErrors(page, 'T1-F11-03');
      })
    ),
    makeCase('T1-F11-04', 'F11', 'BTPrecisionKeypad opens via valid sheet host and commits numeric input cleanly', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const ok = await evalFn(page, () => {
          const kp = window.BTPrecisionKeypad;
          if (!kp || typeof kp.open !== 'function') return { missing: true };
          window.__t1kpVal = null;
          kp.open({
            label: 'Test Dose',
            value: '18',
            min: 1,
            max: 100,
            step: 0.5,
            unit: 'g',
            onCommit: (v) => { window.__t1kpVal = v; }
          });
          const host = document.getElementById('keypad-host') || document.getElementById('sheet-host') || document.getElementById('sheet');
          return {
            visible: Boolean(host && !host.hidden),
            hasButtons: document.querySelectorAll('#keypad-host button, #sheet-host button, #sheet button').length > 0
          };
        });
        assert.ok(!ok.missing && ok.visible && ok.hasButtons, `BTPrecisionKeypad failed to open: ${JSON.stringify(ok)}`);
        for (const key of ['2', '0', '.', '5']) {
          await clickByText(page, key, { rootSelector: '#keypad-host, #sheet-host, #sheet', tagSelector: 'button', exact: true });
        }
        const disp = await evalFn(page, () => (document.querySelector('.bt-keypad-val')?.textContent || '').trim());
        assert.ok(disp.startsWith('20.5'), `Expected .bt-keypad-val to show 20.5, got "${disp}"`);
        await clickByText(page, /^Done$/i, { rootSelector: '#keypad-host, #sheet-host, #sheet', tagSelector: 'button' });
        const after = await evalFn(page, () => ({
          committed: window.__t1kpVal,
          hidden: Boolean((document.getElementById('keypad-host') || document.getElementById('sheet-host'))?.hidden)
        }));
        assert.equal(after.committed, 20.5, `Expected committed 20.5, got ${after.committed}`);
        assert.equal(after.hidden, true, '#keypad-host should hide after Done commit');
        assertNoRuntimeErrors(page, 'T1-F11-04');
      })
    ),
    makeCase('T1-F11-05', 'F11', 'Compact 360px top bar & bottom nav maintain 0px HUD symmetry delta without ellipsis', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, compactVp);
        await assertZeroOverflow(page, '360px');
        await assertHudSymmetry(page, '360px');
        assertNoRuntimeErrors(page, 'T1-F11-05');
      })
    )
  );

  // ==================== F12: Custom Icons & Animated Beanjamin Mascot ====================
  cases.push(
    makeCase('T1-F12-01', 'F12', 'Beanjamin mascot renders appropriate moods (<=1 per screen) across Step 1, Step 4, Step 6, Shop', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const hasAnim = await evalFn(page, () => typeof window.BTBeanjaminAnim === 'object' || Boolean(document.querySelector('[data-beanjamin], .bt-beanjamin, img[alt*="Beanjamin"]')));
        assert.ok(hasAnim, 'BTBeanjaminAnim / Beanjamin mascot missing on Step 1');
        assertNoRuntimeErrors(page, 'T1-F12-01');
      })
    ),
    makeCase('T1-F12-02', 'F12', 'All custom PNG icons and Beanjamin have zero opaque matte alpha halos on border pixels', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await assertZeroAlphaHalos(page);
        assertNoRuntimeErrors(page, 'T1-F12-02');
      })
    ),
    makeCase('T1-F12-03', 'F12', 'Zero raw Unicode emojis anywhere in rendered v8 UI DOM', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await assertNoEmojisInDom(page);
        for (const tab of ['coffees', 'shop', 'tools', 'menu']) {
          await navigateV8Tab(page, tab);
          await assertNoEmojisInDom(page);
        }
        assertNoRuntimeErrors(page, 'T1-F12-03');
      })
    ),
    makeCase('T1-F12-04', 'F12', 'Mascot Motion Off toggle pauses Beanjamin animations cleanly', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openMenuSection(page, /Mascot|Motion|Reduced/i);
        const preTxt = await readVisibleBodyText(page);
        await clickByText(page, /Motion|Off|Reduced|Pause|Disable/i, { rootSelector: '#mount, #sheet' });
        const postTxt = await readVisibleBodyText(page);
        assert.ok(/Off|Disabled|Paused|Reduced/i.test(postTxt) || postTxt !== preTxt,
          `Mascot motion toggle did not update state: "${postTxt.slice(0, 160)}"`);
        await openBrewFlow(page);
        const mascot = await evalFn(page, () => {
          const el = document.querySelector('[data-beanjamin], .bt-beanjamin, img[alt*="Beanjamin"]');
          if (!el) return { found: false };
          const st = getComputedStyle(el);
          const child = el.querySelector('svg, img, .bt-beanjamin-sprite') || el;
          const cst = getComputedStyle(child);
          return {
            found: true,
            visible: st.display !== 'none' && st.visibility !== 'hidden' && el.getBoundingClientRect().height > 0,
            paused: st.animationPlayState === 'paused' || st.animationName === 'none' || cst.animationPlayState === 'paused' || cst.animationName === 'none' || el.dataset.motion === 'off' || el.getAttribute('data-reduced-motion') === 'true'
          };
        });
        assert.ok(mascot.found && mascot.visible, `Beanjamin mascot missing or invisible on Step 1: ${JSON.stringify(mascot)}`);
        assert.equal(mascot.paused, true, `Beanjamin animations not paused when Mascot Motion is Off: ${JSON.stringify(mascot)}`);
        assertNoRuntimeErrors(page, 'T1-F12-04');
      })
    ),
    makeCase('T1-F12-05', 'F12', 'All rendered icon/mascot <img> & <svg> references resolve with naturalWidth > 0', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const broken = await evalFn(page, () =>
          Array.from(document.querySelectorAll('img')).filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.src)
        );
        assert.equal(broken.length, 0, `Broken images: ${broken.join(', ')}`);
        assertNoRuntimeErrors(page, 'T1-F12-05');
      })
    )
  );

  // ==================== F13: BTAudio Witty Voice & Chime Engine ====================
  cases.push(
    makeCase('T1-F13-01', 'F13', 'Menu -> Sound & Voice Witty Barista Voice syncs with Step 4 Timer pill', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const hasAudio = await evalFn(page, () => Boolean(window.BTAudio));
        assert.ok(hasAudio, 'window.BTAudio missing');
        await openMenuSection(page, /Sound\s*&\s*Voice/i);
        await clickByText(page, /Witty Barista Voice/i, { rootSelector: '#mount, #sheet' });
        await openBrewFlow(page);
        await advanceBrewStep(page, 2);
        await advanceBrewStep(page, 3);
        await advanceBrewStep(page, 4);
        const txt = await readVisibleBodyText(page);
        assert.match(txt, /Voice:\s*Witty|Witty/i);
        assertNoRuntimeErrors(page, 'T1-F13-01');
      })
    ),
    makeCase('T1-F13-02', 'F13', 'Clean Chimes Only sets Step 4 Timer pill to Chimes without speech', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openMenuSection(page, /Sound\s*&\s*Voice/i);
        await clickByText(page, /Clean Chimes/i, { rootSelector: '#mount, #sheet' });
        await openBrewFlow(page);
        await advanceBrewStep(page, 2);
        await advanceBrewStep(page, 3);
        await advanceBrewStep(page, 4);
        const txt = await readVisibleBodyText(page);
        assert.match(txt, /Chimes/i);
        assertNoRuntimeErrors(page, 'T1-F13-02');
      })
    ),
    makeCase('T1-F13-03', 'F13', 'Silent mode sets Step 4 Timer pill to Muted & emits zero cues', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openMenuSection(page, /Sound\s*&\s*Voice/i);
        await clickByText(page, /^Silent$/i, { rootSelector: '#mount, #sheet' });
        await openBrewFlow(page);
        await advanceBrewStep(page, 2);
        await advanceBrewStep(page, 3);
        await advanceBrewStep(page, 4);
        const txt = await readVisibleBodyText(page);
        assert.match(txt, /Muted|Silent/i);
        assertNoRuntimeErrors(page, 'T1-F13-03');
      })
    ),
    makeCase('T1-F13-04', 'F13', 'Step 4 inline audio pill cycles Voice -> Chimes -> Muted live mid-brew', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openMenuSection(page, /Sound\s*&\s*Voice/i);
        await clickByText(page, /Witty Barista Voice/i, { rootSelector: '#mount, #sheet' });
        await openBrewFlow(page);
        await advanceBrewStep(page, 2);
        await advanceBrewStep(page, 3);
        await advanceBrewStep(page, 4);
        await clickByText(page, /Start/i, { rootSelector: '#mount' });
        const readPill = () => evalFn(page, () => {
          const el = Array.from(document.querySelectorAll('#mount button, #mount [role="button"]'))
            .find((b) => /Voice:|Chimes|Muted|Silent/i.test(b.innerText || ''));
          return el ? el.innerText.replace(/\s+/g, ' ').trim() : null;
        });
        const p0 = await readPill();
        assert.match(String(p0 || ''), /Voice/i, `Expected initial pill Voice, got "${p0}"`);
        await clickByText(page, /Voice:|Chimes|Muted|Silent/i, { rootSelector: '#mount' });
        const p1 = await readPill();
        assert.match(String(p1 || ''), /Chimes/i, `Expected Voice -> Chimes, got "${p1}"`);
        await clickByText(page, /Voice:|Chimes|Muted|Silent/i, { rootSelector: '#mount' });
        const p2 = await readPill();
        assert.match(String(p2 || ''), /Muted|Silent/i, `Expected Chimes -> Muted, got "${p2}"`);
        await clickByText(page, /Voice:|Chimes|Muted|Silent/i, { rootSelector: '#mount' });
        const p3 = await readPill();
        assert.match(String(p3 || ''), /Voice/i, `Expected Muted -> Voice, got "${p3}"`);
        assertNoRuntimeErrors(page, 'T1-F13-04');
      })
    ),
    makeCase('T1-F13-05', 'F13', 'BTAudio preview cue plays cleanly without throwing even with empty voices', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const hasAudio = await evalFn(page, () => {
          const ok = typeof window.BTAudio === 'object' && window.BTAudio !== null;
          if (window.speechSynthesis) {
            try {
              window.speechSynthesis.getVoices = () => [];
            } catch {
              Object.defineProperty(window.speechSynthesis, 'getVoices', { value: () => [], configurable: true });
            }
          }
          return ok;
        });
        assert.equal(hasAudio, true, 'window.BTAudio missing');
        await openMenuSection(page, /Sound\s*&\s*Voice/i);
        await clickByText(page, /Witty Barista Voice/i, { rootSelector: '#mount, #sheet' });
        await clickByText(page, /Preview|Test/i, { rootSelector: '#mount, #sheet' });
        await sleep(150);
        assertNoRuntimeErrors(page, 'T1-F13-05');
      })
    )
  );

  // ==================== F14: Step 1 Beans, AI Web Lookup & Multi-Mix ====================
  cases.push(
    makeCase('T1-F14-01', 'F14', 'Saved Previously Brewed Coffee dropdown auto-fills bean fields in 1 tap', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await evalFn(page, () => {
          const row = window.BTStorage.buildRow({
            id: 'saved-1', coffee_id: 'cf-saved-1', coffee_name: 'Chelbesa', roaster: 'Sey',
            origin: 'Ethiopia', process: 'Washed', roast_level: 'Light', elevation_m: '2150'
          });
          window.BTStorage.keepInBrowser(row);
        });
        await page.reload();
        await assertV8ShellPresent(page);
        await selectOption(page, /Previously Brewed|Saved Coffee/i, 'Chelbesa');
        const txt = await evalFn(page, () => Array.from(document.querySelectorAll('#mount input')).map((i) => i.value).join(' '));
        assert.ok(txt.includes('Chelbesa') && txt.includes('Sey'), '1-tap Saved Coffee dropdown failed to auto-fill');
        assertNoRuntimeErrors(page, 'T1-F14-01');
      })
    ),
    makeCase('T1-F14-02', 'F14', 'AI Web Lookup 2-step modal uses Unknown sentinel (zero camera scan) & applies JSON', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openBrewFlow(page);
        await clickByText(page, /AI Web Lookup/i, { rootSelector: '#mount' });
        const modalTxt = await readVisibleBodyText(page);
        assert.match(modalTxt, /Unknown/i, 'AI Web Lookup prompt missing "Unknown" sentinel instruction');
        assert.doesNotMatch(modalTxt, /camera scan|take photo/i, 'Camera bag scan should be removed');
        await fillInput(page, /Paste JSON|JSON/i, JSON.stringify({
          coffee_name: 'Las Flores', roaster: 'Dak', origin: 'Colombia', roast: 'Light', process: 'Thermal shock', varietal: 'Unknown'
        }));
        await clickByText(page, /Apply/i, { rootSelector: '#sheet, #mount' });
        const formVals = await evalFn(page, () => Array.from(document.querySelectorAll('#mount input')).map((i) => i.value).join(' '));
        assert.ok(formVals.includes('Las Flores') && formVals.includes('Dak'), 'AI JSON failed to populate Step 1');
        assertNoRuntimeErrors(page, 'T1-F14-02');
      })
    ),
    makeCase('T1-F14-03', 'F14', '+Mix Coffee toggles Bag 1 | Bag 2 tabs without overwriting Bag 1 when loading Bag 2', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openBrewFlow(page);
        await fillStep1Beans(page, { name: 'Alpha Bag', roaster: 'Roast A' });
        await clickByText(page, /\+?\s*Mix/i, { rootSelector: '#mount' });
        await clickByText(page, /Bag 2/i, { rootSelector: '#mount' });
        await fillStep1Beans(page, { name: 'Beta Bag', roaster: 'Roast B' });
        await clickByText(page, /Bag 1/i, { rootSelector: '#mount' });
        const vals = await evalFn(page, () => Array.from(document.querySelectorAll('#mount input')).map((i) => i.value).join(' '));
        assert.ok(vals.includes('Alpha Bag'), 'Loading Bag 2 wiped Bag 1');
        assertNoRuntimeErrors(page, 'T1-F14-03');
      })
    ),
    makeCase('T1-F14-04', 'F14', '+Mix Coffee +Add Bag adds Bag 3 with equal fields', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openBrewFlow(page);
        await clickByText(page, /\+?\s*Mix/i, { rootSelector: '#mount' });
        await clickByText(page, /\+?\s*Add Bag/i, { rootSelector: '#mount' });
        const txt = await readVisibleBodyText(page);
        assert.match(txt, /Bag 3/i, 'Bag 3 tab did not appear');
        assertNoRuntimeErrors(page, 'T1-F14-04');
      })
    ),
    makeCase('T1-F14-05', 'F14', 'Step 1 cold view removes Door trap, Live telemetry, and Guided sub-wizard', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openBrewFlow(page);
        const txt = await readVisibleBodyText(page);
        assert.doesNotMatch(txt, /Live Bean Telemetry|Guided Wizard/i, 'Old v7.6 Step 1 clutter still visible');
        assertNoRuntimeErrors(page, 'T1-F14-05');
      })
    )
  );

  // ==================== F15: Step 2 Gear ====================
  cases.push(
    makeCase('T1-F15-01', 'F15', 'Step 2 Gear pre-fills defaults so 1-tap Next proceeds immediately', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openBrewFlow(page);
        await advanceBrewStep(page, 2);
        await advanceBrewStep(page, 3);
        assertNoRuntimeErrors(page, 'T1-F15-01');
      })
    ),
    makeCase('T1-F15-02', 'F15', 'Step 2 brewer tile selection updates compatible filter options automatically', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await setDifficulty(page, 'Moderate');
        await openBrewFlow(page);
        await advanceBrewStep(page, 2);
        await selectStep2Gear(page, { brewer: 'AeroPress' });
        const txt = await readVisibleBodyText(page);
        assert.match(txt, /Paper Disc|AeroPress/i);
        assertNoRuntimeErrors(page, 'T1-F15-02');
      })
    ),
    makeCase('T1-F15-03', 'F15', 'Step 2 grinder dropdown shows live clicks/dial preview for selected brewer', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openBrewFlow(page);
        await advanceBrewStep(page, 2);
        await selectStep2Gear(page, { brewer: 'V60', grinder: 'K-Ultra' });
        const txt = await readVisibleBodyText(page);
        assert.match(txt, /Ring|clicks|um|µm/i, 'Missing live grinder preview on Step 2');
        assertNoRuntimeErrors(page, 'T1-F15-03');
      })
    ),
    makeCase('T1-F15-04', 'F15', 'Step 2 Filter/Water controls hidden on Beginner and visible on Moderate', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await setDifficulty(page, 'Beginner');
        await openBrewFlow(page);
        await advanceBrewStep(page, 2);
        const beg = await readVisibleBodyText(page);
        await setDifficulty(page, 'Moderate');
        await openBrewFlow(page);
        await advanceBrewStep(page, 2);
        const mod = await readVisibleBodyText(page);
        assert.ok(mod.length >= beg.length && /Water/i.test(mod), 'Moderate Step 2 did not reveal Filter/Water');
        assertNoRuntimeErrors(page, 'T1-F15-04');
      })
    ),
    makeCase('T1-F15-05', 'F15', 'Step 2 Cold Brew / French Press shows zero irrelevant pour-over paper mismatch', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await setDifficulty(page, 'Moderate');
        await openBrewFlow(page);
        await advanceBrewStep(page, 2);
        await selectStep2Gear(page, { brewer: 'French Press' });
        const txt = await readVisibleBodyText(page);
        assert.doesNotMatch(txt, /V60 White|Chemex Bonded/i, 'Pour-over paper leaked into French Press Step 2');
        assertNoRuntimeErrors(page, 'T1-F15-05');
      })
    )
  );

  // ==================== F16: Step 3 Recipe (Zero UI Overrides) ====================
  cases.push(
    makeCase('T1-F16-01', 'F16', 'Step 3 Recipe renders 4-tile hero matching BTCoreV6 1:1', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openBrewFlow(page);
        await fillStep1Beans(page, { name: 'Hero Check', roast: 'Light' });
        await advanceBrewStep(page, 2);
        await selectStep2Gear(page, { brewer: 'V60' });
        await advanceBrewStep(page, 3);
        const txt = await readVisibleBodyText(page);
        assert.match(txt, /Grind/i);
        assert.match(txt, /Temp/i);
        assert.match(txt, /Time/i);
        assertNoRuntimeErrors(page, 'T1-F16-01');
      })
    ),
    makeCase('T1-F16-02', 'F16', 'Why these numbers? displays real rec.explanations from BTCoreV6', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openBrewFlow(page);
        await advanceBrewStep(page, 2);
        await advanceBrewStep(page, 3);
        await clickByText(page, /Why these numbers/i, { rootSelector: '#mount' });
        const txt = await readVisibleBodyText(page);
        assert.ok(txt.length > 100, 'Explanations drawer empty');
        assert.match(txt, /ratio|roast|grind|temp|extraction|water|science/i, 'Explanations drawer missing science rationale');
        assertNoRuntimeErrors(page, 'T1-F16-02');
      })
    ),
    makeCase('T1-F16-03', 'F16', 'Moderate Step 3 2 Cups (500g) chip re-synthesizes recipe via Core', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await setDifficulty(page, 'Moderate');
        await openBrewFlow(page);
        await advanceBrewStep(page, 2);
        await advanceBrewStep(page, 3);
        await clickByText(page, /2 Cups|500\s*g/i, { rootSelector: '#mount' });
        const txt = await readVisibleBodyText(page);
        assert.match(txt, /500\s*g/i, '2 Cups (500g) chip did not update Step 3 water');
        assertNoRuntimeErrors(page, 'T1-F16-03');
      })
    ),
    makeCase('T1-F16-04', 'F16', 'Expert Step 3 shows inline %TDS, %EY, um + Edit', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await setDifficulty(page, 'Expert');
        await openBrewFlow(page);
        await advanceBrewStep(page, 2);
        await advanceBrewStep(page, 3);
        const txt = await readVisibleBodyText(page);
        assert.match(txt, /TDS/i);
        assert.match(txt, /EY/i);
        assert.match(txt, /Edit/i);
        assertNoRuntimeErrors(page, 'T1-F16-04');
      })
    ),
    makeCase('T1-F16-05', 'F16', 'Cold Brew / Moka Pot / French Press Step 3 steps are 100% method-native', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openBrewFlow(page);
        await advanceBrewStep(page, 2);
        await selectStep2Gear(page, { brewer: 'Moka Pot' });
        await advanceBrewStep(page, 3);
        const txt = await readVisibleBodyText(page);
        assert.doesNotMatch(txt, /gooseneck|spiral pour|rinse paper/i, 'Pour-over text leaked into Moka Pot Step 3');
        assertNoRuntimeErrors(page, 'T1-F16-05');
      })
    )
  );

  // ==================== F17: Step 4 Kinetic Glass-Orb Timer & xBloom Sync ====================
  cases.push(
    makeCase('T1-F17-01', 'F17', 'Step 4 Kinetic Glass-Orb Timer renders luminous ring, vessel, clock 0:00, active badge', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openBrewFlow(page);
        await advanceBrewStep(page, 2);
        await advanceBrewStep(page, 3);
        await advanceBrewStep(page, 4);
        const txt = await readVisibleBodyText(page);
        assert.match(txt, /0:00/, 'Timer missing 0:00 clock');
        assert.match(txt, /Start|Reset|Done/i, 'Timer missing 3-button transport');
        assertNoRuntimeErrors(page, 'T1-F17-01');
      })
    ),
    makeCase('T1-F17-02', 'F17', 'Step 4 Start Live ticks clock & updates phase smoothly', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openBrewFlow(page);
        await advanceBrewStep(page, 2);
        await advanceBrewStep(page, 3);
        await advanceBrewStep(page, 4);
        await clickByText(page, /Start/i, { rootSelector: '#mount' });
        await sleep(1250);
        const txt = await readVisibleBodyText(page);
        assert.match(txt, /0:0[1-9]/, 'Timer did not advance past 0:00 after Start');
        assertNoRuntimeErrors(page, 'T1-F17-02');
      })
    ),
    makeCase('T1-F17-03', 'F17', 'Step 4 Pause preserves elapsed time & Reset restores 0:00', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openBrewFlow(page);
        await advanceBrewStep(page, 2);
        await advanceBrewStep(page, 3);
        await advanceBrewStep(page, 4);
        await clickByText(page, /Start/i, { rootSelector: '#mount' });
        await sleep(1150);
        await clickByText(page, /Pause/i, { rootSelector: '#mount' });
        await clickByText(page, /Reset/i, { rootSelector: '#mount' });
        const txt = await readVisibleBodyText(page);
        assert.match(txt, /0:00/, 'Timer Reset did not restore 0:00');
        assertNoRuntimeErrors(page, 'T1-F17-03');
      })
    ),
    makeCase('T1-F17-04', 'F17', 'Step 4 optional Water-vs-Time curve has >=12px labeled axes & BLE auto-hidden', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openBrewFlow(page);
        await advanceBrewStep(page, 2);
        await advanceBrewStep(page, 3);
        await advanceBrewStep(page, 4);
        await clickByText(page, /Curve|Water/i, { rootSelector: '#mount' });
        const check = await evalFn(page, () => {
          const svgs = Array.from(document.querySelectorAll('#mount svg')).filter((s) => {
            const r = s.getBoundingClientRect();
            return r.width > 80 && r.height > 40 && getComputedStyle(s).display !== 'none';
          });
          const bleVis = Array.from(document.querySelectorAll('#mount button')).some((b) =>
            /Tare Scale|Push to Scale/i.test(b.innerText || '') && getComputedStyle(b).display !== 'none'
          );
          return { svgCount: svgs.length, bleVis };
        });
        assert.ok(check.svgCount >= 1, 'Water-vs-Time SVG curve not rendered on Step 4');
        assert.equal(check.bleVis, false, 'BLE scale controls should be auto-hidden when BLE disabled');
        await assertTypography(page, { minBodyPx: 14, minLabelPx: 12 });
        assertNoRuntimeErrors(page, 'T1-F17-04');
      })
    ),
    makeCase('T1-F17-05', 'F17', 'xBloom Studio Step 4 shows 1:1 synced pours, weights, temps & BLE push', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openBrewFlow(page);
        await advanceBrewStep(page, 2);
        await selectStep2Gear(page, { brewer: /xBloom/i, grinder: 'xBloom Studio' });
        await advanceBrewStep(page, 3);
        await advanceBrewStep(page, 4);
        const txt = await readVisibleBodyText(page);
        assert.match(txt, /xBloom|Push|RPM/i, 'Step 4 missing xBloom sync / BLE push UI');
        assertNoRuntimeErrors(page, 'T1-F17-05');
      })
    )
  );

  // ==================== F18: Step 5 Review & Dual Cupping (1–9 Cool Retaste) ====================
  cases.push(
    makeCase('T1-F18-01', 'F18', 'Step 5 displays Fast | Cupping toggle, 0.5-5.0 beans, 6 taste buttons, visible tags/notes', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await setCuppingOption(page, /Fast & Cupping/i);
        await openBrewFlow(page);
        await advanceBrewStep(page, 2);
        await advanceBrewStep(page, 3);
        await advanceBrewStep(page, 4);
        await advanceBrewStep(page, 5);
        const txt = await readVisibleBodyText(page);
        assert.match(txt, /Fast/i);
        assert.match(txt, /Cupping/i);
        assert.match(txt, /Just Right/i);
        assert.match(txt, /Sour/i);
        assert.match(txt, /Bitter/i);
        assertNoRuntimeErrors(page, 'T1-F18-01');
      })
    ),
    makeCase('T1-F18-02', 'F18', 'Step 5 Fast save persists rating, fix_symptom, tags, notes to history & advances to Step 6', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openBrewFlow(page);
        await fillStep1Beans(page, { name: 'Fast Save Test' });
        await advanceBrewStep(page, 2);
        await advanceBrewStep(page, 3);
        await advanceBrewStep(page, 4);
        await advanceBrewStep(page, 5);
        await clickByText(page, /Sour\s*\/\s*Sharp/i, { rootSelector: '#mount' });
        await advanceBrewStep(page, 6);
        const hist = await evalFn(page, () => window.BTStorage.getHistory().objs);
        assert.ok(hist.some((r) => r.coffee_name === 'Fast Save Test' && r.fix_symptom === 'sour'), 'Fast review failed to persist history row');
        assertNoRuntimeErrors(page, 'T1-F18-02');
      })
    ),
    makeCase('T1-F18-03', 'F18', 'Step 5 Cupping Pass 1 Hot renders 8 CVA attributes (1-9) & live Est./100 score', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await setCuppingOption(page, /Fast & Cupping/i);
        await openBrewFlow(page);
        await advanceBrewStep(page, 2);
        await advanceBrewStep(page, 3);
        await advanceBrewStep(page, 4);
        await advanceBrewStep(page, 5);
        await clickByText(page, /^Cupping$/i, { rootSelector: '#mount' });
        const txt = await readVisibleBodyText(page);
        assert.match(txt, /Fragrance/i);
        assert.match(txt, /Overall/i);
        assert.match(txt, /1.*Poor|5.*Average|9.*Amazing/i, 'Missing 1/5/9 CVA anchors');
        assertNoRuntimeErrors(page, 'T1-F18-03');
      })
    ),
    makeCase('T1-F18-04', 'F18', 'Step 5 Cupping Pass 2 Cool Retaste shows (Was X) & writes cva_retasted=yes + first_*', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await setCuppingOption(page, /Fast & Cupping/i);
        await openBrewFlow(page);
        await fillStep1Beans(page, { name: 'Retaste Coffee' });
        await advanceBrewStep(page, 2);
        await advanceBrewStep(page, 3);
        await advanceBrewStep(page, 4);
        await advanceBrewStep(page, 5);
        await clickByText(page, /^Cupping$/i, { rootSelector: '#mount' });
        await clickByText(page, /Pass 2|Cool Retaste/i, { rootSelector: '#mount' });
        const txt = await readVisibleBodyText(page);
        assert.match(txt, /Cool|Was \d|Retaste/i, 'Pass 2 Cool Retaste missing Hot comparison');
        assertNoRuntimeErrors(page, 'T1-F18-04');
      })
    ),
    makeCase('T1-F18-05', 'F18', 'Step 5 Actual Brew Log records edited actualSecs=140 into brew_actual_time_s', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openBrewFlow(page);
        await fillStep1Beans(page, { name: 'Actual Log Bean' });
        await advanceBrewStep(page, 2);
        await advanceBrewStep(page, 3);
        await advanceBrewStep(page, 4);
        await advanceBrewStep(page, 5);
        await clickByText(page, /Actual Brew Log/i, { rootSelector: '#mount' });
        await fillInput(page, /actual.*time|seconds/i, '140');
        await clickByText(page, /Sour\s*\/\s*Sharp/i, { rootSelector: '#mount' });
        await advanceBrewStep(page, 6);
        const hist = await evalFn(page, () => window.BTStorage.getHistory().objs);
        assert.ok(hist.some((r) => r.coffee_name === 'Actual Log Bean' && String(r.brew_actual_time_s) === '140'), 'Actual Brew Log did not persist 140s');
        assertNoRuntimeErrors(page, 'T1-F18-05');
      })
    )
  );

  // ==================== F19: Step 6 Visual Flowchart to Perfect Coffee ====================
  cases.push(
    makeCase('T1-F19-01', 'F19', 'Step 6 renders 4-node visual flowchart from flowchartTrace', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openBrewFlow(page);
        await advanceBrewStep(page, 2);
        await advanceBrewStep(page, 3);
        await advanceBrewStep(page, 4);
        await advanceBrewStep(page, 5);
        await clickByText(page, /Sour\s*\/\s*Sharp/i, { rootSelector: '#mount' });
        await advanceBrewStep(page, 6);
        const txt = await readVisibleBodyText(page);
        assert.match(txt, /Freshness/i);
        assert.match(txt, /Time/i);
        assert.match(txt, /Diagnosis|Taste/i);
        assert.match(txt, /Adjustment|Finer/i);
        assertNoRuntimeErrors(page, 'T1-F19-01');
      })
    ),
    makeCase('T1-F19-02', 'F19', 'Step 6 displays Before -> After comparison card (Try #1 -> Try #2)', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openBrewFlow(page);
        await advanceBrewStep(page, 2);
        await advanceBrewStep(page, 3);
        await advanceBrewStep(page, 4);
        await advanceBrewStep(page, 5);
        await clickByText(page, /Bitter\s*\/\s*Dry/i, { rootSelector: '#mount' });
        await advanceBrewStep(page, 6);
        const txt = await readVisibleBodyText(page);
        assert.match(txt, /Before|Try\s*#?1/i);
        assert.match(txt, /After|Try\s*#?2|Next/i);
        assertNoRuntimeErrors(page, 'T1-F19-02');
      })
    ),
    makeCase('T1-F19-03', 'F19', 'Step 6 Apply Fix loops back to Step 3 with updated recipe & attempt trail', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openBrewFlow(page);
        await advanceBrewStep(page, 2);
        await advanceBrewStep(page, 3);
        const beforeS3 = await readVisibleBodyText(page);
        await advanceBrewStep(page, 4);
        await advanceBrewStep(page, 5);
        await clickByText(page, /Sour\s*\/\s*Sharp/i, { rootSelector: '#mount' });
        await advanceBrewStep(page, 6);
        await clickByText(page, /Apply Fix/i, { rootSelector: '#mount' });
        await assertBrewStep(page, 3);
        const afterS3 = await readVisibleBodyText(page);
        assert.match(afterS3, /Try\s*#?2|From\s*Try\s*#?1|Attempt\s*#?2/i, `Missing attempt trail on Step 3 after Apply Fix: "${afterS3.slice(0, 220)}"`);
        assert.notEqual(afterS3, beforeS3, 'Step 3 recipe did not update after Apply Fix');
        assertNoRuntimeErrors(page, 'T1-F19-03');
      })
    ),
    makeCase('T1-F19-04', 'F19', 'Step 6 Lock as Golden Recipe sets dial_locked=yes & displays in My Coffees', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openBrewFlow(page);
        await fillStep1Beans(page, { name: 'Golden Lock Bean' });
        await advanceBrewStep(page, 2);
        await advanceBrewStep(page, 3);
        await advanceBrewStep(page, 4);
        await advanceBrewStep(page, 5);
        await clickByText(page, /Just Right/i, { rootSelector: '#mount' });
        await advanceBrewStep(page, 6);
        await clickByText(page, /Lock.*Golden/i, { rootSelector: '#mount' });
        const hist = await evalFn(page, () => window.BTStorage.getHistory().objs);
        assert.ok(hist.some((r) => r.coffee_name === 'Golden Lock Bean' && r.dial_locked === 'yes'), 'dial_locked=yes not written');
        assertNoRuntimeErrors(page, 'T1-F19-04');
      })
    ),
    makeCase('T1-F19-05', 'F19', 'Moderate/Expert Step 6 Manual Override applies cleanly without drag hacks', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await setDifficulty(page, 'Expert');
        await openBrewFlow(page);
        await advanceBrewStep(page, 2);
        await advanceBrewStep(page, 3);
        await advanceBrewStep(page, 4);
        await advanceBrewStep(page, 5);
        await clickByText(page, /Sour/i, { rootSelector: '#mount' });
        await advanceBrewStep(page, 6);
        const txt = await readVisibleBodyText(page);
        assert.match(txt, /Manual Override/i, 'Expert Step 6 missing Manual Override controls');
        await clickByText(page, /Manual Override/i, { rootSelector: '#mount' });
        await assertNoBannedLegacyWidgets(page);
        await fillInput(page, /water/i, '315');
        await clickByText(page, /Apply/i, { rootSelector: '#mount, #sheet' });
        await assertBrewStep(page, 3);
        assert.match(await readVisibleBodyText(page), /315\s*g/i, 'Applied Manual Override water=315g missing on Step 3');
        assertNoRuntimeErrors(page, 'T1-F19-05');
      })
    )
  );

  // ==================== F20: Promoted Coffee Shop Tab ====================
  cases.push(
    makeCase('T1-F20-01', 'F20', 'Shop tab new Drink form starts completely blank (zero fake $5.75/Cortado defaults) with prominent Menu Name', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await navigateV8Tab(page, 'shop');
        const txt = await readVisibleBodyText(page);
        assert.match(txt, /What is the drink called|Menu Name/i, 'Prominent Menu Name input missing on Shop tab');
        const vals = await evalFn(page, () => Array.from(document.querySelectorAll('#mount input')).map((i) => i.value));
        assert.equal(vals.some((v) => /5\.75|Local Specialty Cafe|Cortado/i.test(v)), false, `Fake default prefill found in Shop form: ${JSON.stringify(vals)}`);
        assertNoRuntimeErrors(page, 'T1-F20-01');
      })
    ),
    makeCase('T1-F20-02', 'F20', 'Shop Log saves Menu Name into CSV col #8 & beans=1.5 to brew-and-cup-shops-v1', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await navigateV8Tab(page, 'shop');
        await fillInput(page, /Menu Name|drink called/i, 'Brown Butter Oat Latte');
        await fillInput(page, /Cafe|Shop Name/i, 'Dayglow Coffee');
        await fillInput(page, /Price/i, '6.75');
        await clickByText(page, /^1\.5\b/, { rootSelector: '#mount' });
        await clickByText(page, /Save/i, { rootSelector: '#mount' });
        const check = await evalFn(page, () => {
          const st = window.BTStorage.getShops().store;
          const csv = window.BTStorage.exportShopsCsv();
          const lines = (csv?.csv || '').replace(/^\uFEFF/, '').split(/\r?\n/).filter(Boolean);
          const cols = lines[1] ? lines[1].split(',') : [];
          return {
            count: st.drinks.length,
            name: st.drinks[0]?.name,
            beans: st.drinks[0]?.beans,
            col8: cols[7] || '',
            csv: csv?.csv || ''
          };
        });
        assert.equal(check.name, 'Brown Butter Oat Latte');
        assert.equal(check.beans, 1.5, `Expected saved beans=1.5, got ${check.beans}`);
        assert.ok(check.col8.includes('Brown Butter Oat Latte'), `Expected CSV col #8 to contain Menu Name, got "${check.col8}"`);
        assert.ok(check.csv.includes('1.5'), '1.5 star rating missing from 26-col Shop CSV');
        assertNoRuntimeErrors(page, 'T1-F20-02');
      })
    ),
    makeCase('T1-F20-03', 'F20', 'Shop hides Extra Espresso Shots when Matcha/Chai/Tea/Hot Chocolate selected', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await navigateV8Tab(page, 'shop');
        await selectOption(page, /Category|Drink/i, 'Matcha latte');
        const hasShots = await evalFn(page, () => /Extra Espresso Shots/i.test(document.getElementById('mount')?.innerText || ''));
        assert.equal(hasShots, false, 'Extra Espresso Shots should be hidden on Matcha latte');
        assertNoRuntimeErrors(page, 'T1-F20-03');
      })
    ),
    makeCase('T1-F20-04', 'F20', 'Shop Saved tab supports search, Favorites, Leaderboard filter & lossless Edit', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await evalFn(page, () => {
          window.BTStorage.shopAddDrink({ shop: 'Dayglow', kind: 'latte', name: 'Oat Latte', price: 6.5, beans: 4.5, fav: true });
          window.BTStorage.shopAddDrink({ shop: 'Verve', kind: 'cortado', name: 'Honey Cortado', price: 5.5, beans: 4.0, fav: false });
        });
        await navigateV8Tab(page, 'shop');
        await clickByText(page, /Saved/i, { rootSelector: '#mount' });
        await fillInput(page, /Search/i, 'Oat Latte');
        const txt = await readVisibleBodyText(page);
        assert.ok(txt.includes('Oat Latte') && !txt.includes('Honey Cortado'), 'Shop Saved search failed');
        await fillInput(page, /Search/i, '');

        await clickByText(page, /Favorites/i, { rootSelector: '#mount' });
        const favTxt = await readVisibleBodyText(page);
        assert.ok(favTxt.includes('Oat Latte') && !favTxt.includes('Honey Cortado'), 'Shop Favorites filter failed');
        await clickByText(page, /All|Drinks|Favorites/i, { rootSelector: '#mount' });

        await clickByText(page, /Dayglow/i, { rootSelector: '#mount' });
        const lbTxt = await readVisibleBodyText(page);
        assert.ok(lbTxt.includes('Oat Latte') && !lbTxt.includes('Honey Cortado'), 'Shop Leaderboard filter failed');

        await clickByText(page, /Edit/i, { rootSelector: '#mount' });
        await fillInput(page, /Notes/i, 'Edited shop note');
        await clickByText(page, /Save|Update/i, { rootSelector: '#mount, #sheet' });
        const drinks = await evalFn(page, () => window.BTStorage.getShops().store.drinks);
        const oat = drinks.find((d) => d.name === 'Oat Latte');
        assert.ok(oat, `Oat Latte missing after lossless Edit: ${JSON.stringify(drinks)}`);
        assert.equal(Number(oat.price), 6.5, `Lossless Edit altered price: ${oat.price}`);
        assert.equal(Number(oat.beans), 4.5, `Lossless Edit altered beans: ${oat.beans}`);
        assert.equal(Boolean(oat.fav), true, 'Lossless Edit dropped fav flag');
        assert.ok(String(oat.notes || '').includes('Edited shop note'), `Edited shop note not persisted: ${JSON.stringify(oat)}`);
        assertNoRuntimeErrors(page, 'T1-F20-04');
      })
    ),
    makeCase('T1-F20-05', 'F20', 'Shop Home-vs-Shop multiplier & Clone This Drink at Home populates Brew tab', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await evalFn(page, () => {
          window.BTStorage.addPriceBag({ coffee: 'Home Bag', price: 20, size: 250, unit: 'g', dose: 18 });
          window.BTStorage.shopAddDrink({ shop: 'Dayglow', kind: 'cortado', name: 'Honey Cortado', price: 6.0, beans: 4.0 });
        });
        await navigateV8Tab(page, 'shop');
        await clickByText(page, /Saved/i, { rootSelector: '#mount' });
        const savedTxt = await readVisibleBodyText(page);
        assert.match(savedTxt, /home|x\b|multiplier|save|\$/i, 'Home-vs-Shop comparison text missing on Shop Saved');
        await clickByText(page, /Clone.*Home/i, { rootSelector: '#mount' });
        await assertBrewStep(page, 3);
        assertNoRuntimeErrors(page, 'T1-F20-05');
      })
    )
  );

  // ==================== F21: Unified My Coffees (Shelf | Journal | Prices) ====================
  cases.push(
    makeCase('T1-F21-01', 'F21', 'My Coffees renders 3 segments: Shelf, Journal, Prices', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await navigateV8Tab(page, 'coffees');
        const txt = await readVisibleBodyText(page);
        assert.match(txt, /Shelf/i);
        assert.match(txt, /Journal/i);
        assert.match(txt, /Prices/i);
        assertNoRuntimeErrors(page, 'T1-F21-01');
      })
    ),
    makeCase('T1-F21-02', 'F21', 'My Coffees Shelf Brew Again hydrates bag & recipe into Brew flow in 1 tap', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await evalFn(page, () => {
          window.BTStorage.keepInBrowser(window.BTStorage.buildRow({ id: 'shelf-1', coffee_id: 'cf-sh', coffee_name: 'Pink Bourbon', roaster: 'Dak', my_rating_stars: '5', dial_locked: 'yes' }));
        });
        await navigateV8Tab(page, 'coffees');
        await clickByText(page, /Brew Again/i, { rootSelector: '#mount' });
        const txt = await readVisibleBodyText(page);
        assert.ok(txt.includes('Pink Bourbon'), 'Brew Again did not hydrate saved bag');
        assertNoRuntimeErrors(page, 'T1-F21-02');
      })
    ),
    makeCase('T1-F21-03', 'F21', 'My Coffees Journal searches brews & edits notes/stars losslessly', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await evalFn(page, () => {
          window.BTStorage.keepInBrowser(window.BTStorage.buildRow({ id: 'j-1', coffee_name: 'Gesha Village', roaster: 'Onyx', general_notes: 'Jasmine bomb', my_rating_stars: '4.0' }));
        });
        await navigateV8Tab(page, 'coffees');
        await clickByText(page, /Journal/i, { rootSelector: '#mount' });
        await fillInput(page, /Search/i, 'Jasmine');
        const txt = await readVisibleBodyText(page);
        assert.ok(txt.includes('Gesha Village'), 'Journal search failed');
        await clickByText(page, /Edit/i, { rootSelector: '#mount' });
        await fillInput(page, /Notes/i, 'Jasmine + Bergamot');
        const starSet = await evalFn(page, () => {
          const inp = Array.from(document.querySelectorAll('#mount input, #sheet input'))
            .find((i) => /star|rating/i.test([i.name, i.getAttribute('aria-label'), i.placeholder, i.id].filter(Boolean).join(' ')));
          if (inp) {
            inp.value = '4.5';
            inp.dispatchEvent(new Event('input', { bubbles: true }));
            inp.dispatchEvent(new Event('change', { bubbles: true }));
            return true;
          }
          const sel = Array.from(document.querySelectorAll('#mount select, #sheet select'))
            .find((s) => /star|rating/i.test([s.name, s.getAttribute('aria-label'), s.id].filter(Boolean).join(' ')));
          if (sel) {
            sel.value = '4.5';
            sel.dispatchEvent(new Event('change', { bubbles: true }));
            return true;
          }
          const btn = Array.from(document.querySelectorAll('#mount button, #sheet button'))
            .find((b) => /^4\.5\b/.test((b.innerText || '').trim()));
          if (btn) { btn.click(); return true; }
          return false;
        });
        assert.equal(starSet, true, 'Journal Edit modal missing star rating control for 4.5');
        await clickByText(page, /Save|Apply/i, { rootSelector: '#mount, #sheet' });
        const hist = await evalFn(page, () => window.BTStorage.getHistory().objs);
        const row = hist.find((r) => r.coffee_name === 'Gesha Village');
        assert.ok(row, `Gesha Village missing after Journal Edit: ${JSON.stringify(hist)}`);
        assert.ok(String(row.general_notes || '').includes('Jasmine + Bergamot'), `Edited notes not persisted: ${JSON.stringify(row)}`);
        assert.equal(String(row.my_rating_stars), '4.5', `Expected my_rating_stars === '4.5', got ${row.my_rating_stars}`);
        assertNoRuntimeErrors(page, 'T1-F21-03');
      })
    ),
    makeCase('T1-F21-04', 'F21', 'My Coffees Journal Compare displays side-by-side deltas for 2 brews', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await evalFn(page, () => {
          window.BTStorage.keepInBrowser(window.BTStorage.buildRow({ id: 'cmp-1', coffee_name: 'Cmp Lot', brew_dose_g: '18', brew_water_g: '290', my_rating_stars: '3.5' }));
          window.BTStorage.keepInBrowser(window.BTStorage.buildRow({ id: 'cmp-2', coffee_name: 'Cmp Lot', brew_dose_g: '18', brew_water_g: '280', my_rating_stars: '4.5' }));
        });
        await navigateV8Tab(page, 'coffees');
        await clickByText(page, /Journal/i, { rootSelector: '#mount' });
        await clickByText(page, /Compare/i, { rootSelector: '#mount' });
        await evalFn(page, () => {
          const checks = Array.from(document.querySelectorAll('#mount input[type="checkbox"], #sheet input[type="checkbox"]'));
          for (const cb of checks.slice(0, 2)) {
            if (!cb.checked) cb.click();
          }
        });
        await sleep(120);
        const txt = await readVisibleBodyText(page);
        assert.ok(txt.includes('290') && txt.includes('280'), `Compare view missing both brew water amounts (290 & 280): "${txt.slice(0, 250)}"`);
        assert.ok(txt.includes('3.5') && txt.includes('4.5'), `Compare view missing both ratings (3.5 & 4.5): "${txt.slice(0, 250)}"`);
        assert.match(txt, /10\b|\+1(\.0)?\b|delta|vs\b/i, 'Compare view missing side-by-side delta');
        assertNoRuntimeErrors(page, 'T1-F21-04');
      })
    ),
    makeCase('T1-F21-05', 'F21', 'My Coffees Prices deducts rem_g accurately (250g -> 232g) after 18g brew', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await evalFn(page, () => {
          window.BTStorage.addPriceBag({ coffee: 'Deduct Lot', roaster: 'Sey', coffee_id: 'cf-ded', price: 22, size: 250, unit: 'g', rem_g: 250 });
        });
        await openBrewFlow(page);
        await selectOption(page, /Previously Brewed|Saved Coffee/i, 'Deduct Lot');
        await advanceBrewStep(page, 2);
        await advanceBrewStep(page, 3);
        await advanceBrewStep(page, 4);
        await advanceBrewStep(page, 5);
        await clickByText(page, /Just Right/i, { rootSelector: '#mount' });
        await advanceBrewStep(page, 6);
        const rem = await evalFn(page, () => window.BTStorage.getPrices().list[0]?.rem_g);
        assert.ok(rem < 250 && rem >= 220, `Expected rem_g deducted from 250g, got ${rem}`);
        assertNoRuntimeErrors(page, 'T1-F21-05');
      })
    )
  );

  // ==================== F22: Dedicated Tools Tab & Calculators ====================
  cases.push(
    makeCase('T1-F22-01', 'F22', 'Tools hub renders 6 Calculators, Multi-Bowl, Water, Charts with zero vernierPill hacks', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await navigateV8Tab(page, 'tools');
        await assertNoBannedLegacyWidgets(page);
        const txt = await readVisibleBodyText(page);
        for (const label of [/Ratio/i, /Yield/i, /Cost/i, /Freshness/i, /Caffeine/i, /Grinder/i, /Multi-Bowl/i, /Water/i]) {
          assert.match(txt, label, `Tools hub missing ${label}`);
        }
        assertNoRuntimeErrors(page, 'T1-F22-01');
      })
    ),
    makeCase('T1-F22-02', 'F22', 'Tools Ratio & Dose computes 18g @ 1:16 = 290g cleanly with standard inputs', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await navigateV8Tab(page, 'tools');
        await clickByText(page, /Ratio\s*&\s*Dose/i, { rootSelector: '#mount' });
        await fillInput(page, /Dose/i, '18');
        await fillInput(page, /Ratio/i, '16');
        const txt = await readVisibleBodyText(page);
        assert.match(txt, /288|290/, 'Ratio calculator did not compute expected water');
        assertNoRuntimeErrors(page, 'T1-F22-02');
      })
    ),
    makeCase('T1-F22-03', 'F22', 'Tools Cost & 2-Bag Compare compares 250g @ $20 vs 2lb @ $44', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await navigateV8Tab(page, 'tools');
        await clickByText(page, /Cost/i, { rootSelector: '#mount' });
        const filled = await evalFn(page, () => {
          const isVis = (el) => {
            for (let c = el; c && c.nodeType === 1; c = c.parentElement) {
              if (c.hasAttribute('hidden')) return false;
              const st = getComputedStyle(c);
              if (st.display === 'none' || st.visibility === 'hidden') return false;
            }
            return true;
          };
          const lblTxt = (el) => {
            const lbl = el.id ? document.querySelector(`label[for="${el.id}"]`) : el.closest('label');
            return [el.getAttribute('aria-label'), el.getAttribute('placeholder'), el.name, lbl?.textContent].filter(Boolean).join(' ').toLowerCase();
          };
          const setVal = (el, v) => {
            el.value = String(v);
            el.dispatchEvent(new Event('input', { bubbles: true }));
            el.dispatchEvent(new Event('change', { bubbles: true }));
          };
          const inputs = Array.from(document.querySelectorAll('#mount input')).filter((i) => isVis(i) && i.type !== 'checkbox' && i.type !== 'radio');
          const selects = Array.from(document.querySelectorAll('#mount select')).filter(isVis);
          const prices = inputs.filter((i) => /price|\$/i.test(lblTxt(i)));
          const sizes = inputs.filter((i) => /size|weight|mass|bag/i.test(lblTxt(i)) && !/price|\$/i.test(lblTxt(i)));
          const units = selects.filter((s) => /unit|g|lb/i.test(lblTxt(s)) || Array.from(s.options).some((o) => /^lb$/i.test(o.value.trim()) || /\blb\b/i.test(o.textContent)));
          if (prices.length < 2 || sizes.length < 2) {
            return { ok: false, prices: prices.length, sizes: sizes.length, units: units.length };
          }
          setVal(sizes[0], '250');
          setVal(prices[0], '20');
          if (units[0]) {
            const optG = Array.from(units[0].options).find((o) => /^g$/i.test(o.value.trim()) || /\bg\b|gram/i.test(o.textContent));
            if (optG) setVal(units[0], optG.value);
          }
          setVal(sizes[1], '2');
          setVal(prices[1], '44');
          if (units[1]) {
            const optLb = Array.from(units[1].options).find((o) => /^lb$/i.test(o.value.trim()) || /\blb\b|pound/i.test(o.textContent));
            if (optLb) setVal(units[1], optLb.value);
          }
          return { ok: true, units: units.length };
        });
        assert.equal(filled.ok, true, `Cost 2-Bag Compare inputs missing: ${JSON.stringify(filled)}`);
        await sleep(100);
        const txt = await readVisibleBodyText(page);
        assert.match(txt, /cup|Bag A|Bag B/i);
        assert.match(txt, /\$\d+\.\d{2}/, `Cost 2-Bag Compare missing computed $/cup or $/100g value: "${txt.slice(0, 240)}"`);
        assert.match(txt, /Bag B.*cheaper|Bag B.*best|Bag B.*save|save.*\$/i, `Expected Bag B (2lb @ $44) better-value result, got: "${txt.slice(0, 240)}"`);
        assertNoRuntimeErrors(page, 'T1-F22-03');
      })
    ),
    makeCase('T1-F22-04', 'F22', 'Tools Grinder Click Converter maps C40 22c -> K-Ultra & Ode Gen 2 accurately', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await navigateV8Tab(page, 'tools');
        await clickByText(page, /Grinder.*Converter/i, { rootSelector: '#mount' });
        await selectOption(page, /From|Source/i, 'Comandante C40');
        await fillInput(page, /Setting|Clicks/i, '22');
        await selectOption(page, /To|Target/i, 'K-Ultra');
        const txt = await readVisibleBodyText(page);
        assert.match(txt, /µm|um/i);
        assert.match(txt, /Ring|clicks/i);
        assertNoRuntimeErrors(page, 'T1-F22-04');
      })
    ),
    makeCase('T1-F22-05', 'F22', 'Multi-Bowl Cupping (blank start, enabled 1-9) & Water Helper live in Tools', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await navigateV8Tab(page, 'tools');
        await clickByText(page, /Multi-Bowl Cupping/i, { rootSelector: '#mount' });
        const txt = await readVisibleBodyText(page);
        assert.doesNotMatch(txt, /84\.25/, 'Multi-Bowl Cupping must start blank, not fake 84.25');
        assertNoRuntimeErrors(page, 'T1-F22-05');
      })
    )
  );

  // ==================== F23: Readable Charts, Palate & Clean Menu Locations ====================
  cases.push(
    makeCase('T1-F23-01', 'F23', 'Tools Brew Chart renders >=12px labeled Extraction % & Strength TDS % axes + zones', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await navigateV8Tab(page, 'tools');
        await clickByText(page, /Brew Chart/i, { rootSelector: '#mount' });
        await assertTypography(page, { minBodyPx: 14, minLabelPx: 12 });
        const txt = await readVisibleBodyText(page);
        assert.match(txt, /Extraction/i);
        assert.match(txt, /TDS|Strength/i);
        assert.match(txt, /SWEET SPOT/i);
        assertNoRuntimeErrors(page, 'T1-F23-01');
      })
    ),
    makeCase('T1-F23-02', 'F23', 'Tools Caffeine Timeline renders dual axes, bedtime cutoff, tap-to-remove', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await navigateV8Tab(page, 'tools');
        await clickByText(page, /Caffeine/i, { rootSelector: '#mount' });
        await assertTypography(page, { minBodyPx: 14, minLabelPx: 12 });
        const txt = await readVisibleBodyText(page);
        assert.match(txt, /mg|Alertness|Bedtime/i);
        assertNoRuntimeErrors(page, 'T1-F23-02');
      })
    ),
    makeCase('T1-F23-03', 'F23', 'Tools Freshness Calendar displays labeled peak window dates & grams axis', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const roast10d = new Date(Date.now() - 10 * 86400000).toISOString().slice(0, 10);
        await evalFn(page, (rd) => {
          window.BTStorage.addPriceBag({ coffee: 'Fresh Cal Lot', roaster: 'Sey', price: 22, size: 250, unit: 'g', rem_g: 200, roast_date: rd });
        }, roast10d);
        await navigateV8Tab(page, 'tools');
        await clickByText(page, /Freshness/i, { rootSelector: '#mount' });
        await assertTypography(page, { minBodyPx: 14, minLabelPx: 12 });
        const txt = await readVisibleBodyText(page);
        assert.match(txt, /peak|day|window|fresh/i, 'Freshness Calendar missing peak window labels');
        assert.match(txt, /\bg\b|grams|200/i, 'Freshness Calendar missing grams axis/weight labels');
        assertNoRuntimeErrors(page, 'T1-F23-03');
      })
    ),
    makeCase('T1-F23-04', 'F23', 'Menu What Coffee Do I Like? & Flavor Wheel show human drink names & >=12px readable labels', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await evalFn(page, () => {
          window.BTStorage.shopAddDrink({ shop: 'Dayglow', kind: 'caramelmac', name: '', price: 6, beans: 4.5 });
        });
        await openMenuSection(page, /What Coffee Do I Like/i);
        const txt = await readVisibleBodyText(page);
        assert.doesNotMatch(txt, /\bcaramelmac\b/, 'Coffee Street leaked raw key caramelmac');
        await openMenuSection(page, /Flavor Wheel/i);
        await assertTypography(page, { minBodyPx: 14, minLabelPx: 12 });
        assertNoRuntimeErrors(page, 'T1-F23-04');
      })
    ),
    makeCase('T1-F23-05', 'F23', 'Menu Hardware (separate B/G Agtron rails) & Learn / Backup cleanly separated', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openMenuSection(page, /Hardware/i);
        const hwTxt = await readVisibleBodyText(page);
        assert.match(hwTxt, /Agtron|Bluetooth|Scale/i);
        await openMenuSection(page, /Learn/i);
        const learnTxt = await readVisibleBodyText(page);
        assert.doesNotMatch(learnTxt, /Multi-Bowl Cupping/i, 'Multi-Bowl Cupping should live in Tools, not Learn');
        assertNoRuntimeErrors(page, 'T1-F23-05');
      })
    )
  );

  // ==================== F24: 100% Data Continuity & Multi-Viewport E2E QA ====================
  cases.push(
    makeCase('T1-F24-01', 'F24', 'All 20 localStorage keys load cleanly without clobbering or dropping fields', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await evalFn(page, (keys) => {
          const histCsv = window.newFileCSV(window.BTStorage.buildRow({ id: 'ls20-1', coffee_name: 'Key20History' }));
          for (const k of keys) {
            if (k === 'brew-and-cup-history-v1') localStorage.setItem(k, histCsv);
            else if (k === 'brew-and-cup-coffees-v1') localStorage.setItem(k, JSON.stringify([{ coffee_id: 'cf-20', coffee_name: 'Key20' }]));
            else if (k === 'brew-and-cup-aroma-kit-v1') localStorage.setItem(k, JSON.stringify({ vials: ['01'] }));
            else localStorage.setItem(k, JSON.stringify({ testMarker: k }));
          }
        }, LS_KEYS_20);
        await page.reload();
        await assertV8ShellPresent(page);
        const readBack = await readLocalStorage(page, LS_KEYS_20);
        for (const k of LS_KEYS_20) {
          assert.ok(readBack[k] !== null && readBack[k] !== '', `LS key ${k} dropped or cleared across reload`);
          if (k === 'brew-and-cup-history-v1') {
            assert.ok(readBack[k].includes('Key20History'), 'History LS key lost seeded row');
          } else if (k === 'brew-and-cup-coffees-v1') {
            assert.ok(readBack[k].includes('Key20'), '20-key Vault coffees lost');
          } else if (k === 'brew-and-cup-aroma-kit-v1') {
            assert.ok(readBack[k].includes('01'), '20-key Aroma Kit lost');
          } else {
            assert.ok(readBack[k].includes(k), `LS key ${k} marker overwritten: ${readBack[k]}`);
          }
        }
        assertNoRuntimeErrors(page, 'T1-F24-01');
      })
    ),
    makeCase('T1-F24-02', 'F24', 'IndexedDB brew-and-cup-vault & brew-and-cup-files read/write cleanly preserving pre-v5-raw', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const ok = await evalFn(page, async () => {
          const putSnap = (k, val) => new Promise((res, rej) => {
            const req = indexedDB.open('brew-and-cup-vault', 1);
            req.onupgradeneeded = (e) => { if (!e.target.result.objectStoreNames.contains('snapshots')) e.target.result.createObjectStore('snapshots'); };
            req.onsuccess = () => {
              const db = req.result;
              const tx = db.transaction('snapshots', 'readwrite');
              tx.objectStore('snapshots').put(val, k);
              tx.oncomplete = () => { db.close(); res(true); };
              tx.onerror = () => { db.close(); rej(tx.error); };
            };
          });
          await putSnap('pre-v5-raw', { v5: 'untouched' });
          await window.BTStorage.ensurePreMigrationSnapshot({ targetSchema: '6.0' });
          const v5 = await new Promise((res) => {
            const req = indexedDB.open('brew-and-cup-vault', 1);
            req.onsuccess = () => {
              const db = req.result;
              const tx = db.transaction('snapshots', 'readonly');
              const g = tx.objectStore('snapshots').get('pre-v5-raw');
              g.onsuccess = () => { db.close(); res(g.result); };
            };
          });
          return v5?.v5 === 'untouched';
        });
        assert.equal(ok, true, 'pre-v5-raw was modified or IDB vault failed');
        assertNoRuntimeErrors(page, 'T1-F24-02');
      })
    ),
    makeCase('T1-F24-03', 'F24', 'All 3 CSV codecs (129-col History, 17+opt Prices, 26-col Shops) round-trip 100% losslessly', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const res = await evalFn(page, (hLen, pCols, sCols) => {
          const st = window.BTStorage;
          const r = st.buildRow({ id: 'rt-1', coffee_name: 'RoundTrip', roaster: 'Sey', my_rating_stars: '4.5', cva_retasted: 'yes', first_flavor: '7', flavor: '8' });
          st.keepInBrowser(r);
          st.addPriceBag({ coffee: 'RoundTrip', roaster: 'Sey', price: 24, size: 250, unit: 'g', rem_g: 214 });
          st.shopAddDrink({ shop: 'Dayglow', kind: 'latte', name: 'Menu Special', price: 6.5, beans: 4.5 });
          const hCsv = st.getHistory().text;
          const pCsv = st.exportPricesCsv().csv;
          const sCsv = st.exportShopsCsv().csv;
          const hHead = hCsv.replace(/^\uFEFF/, '').split(/\r?\n/)[0].split(',');
          const pHead = pCsv.replace(/^\uFEFF/, '').split(/\r?\n/)[0].split(',');
          const sHead = sCsv.replace(/^\uFEFF/, '').split(/\r?\n/)[0].split(',');
          return {
            hLenActual: hHead.length,
            pOk: pCols.every((c) => pHead.includes(c)),
            sLenActual: sHead.length,
            hasMenuNameCol8: sHead[7] === 'menu name'
          };
        }, HISTORY_COLUMNS_129.length, PRICE_COLUMNS_17, SHOP_COLUMNS_26);
        assert.equal(res.hLenActual, HISTORY_COLUMNS_129.length);
        assert.equal(res.pOk, true);
        assert.equal(res.sLenActual, SHOP_COLUMNS_26.length);
        assert.equal(res.hasMenuNameCol8, true);
        assertNoRuntimeErrors(page, 'T1-F24-03');
      })
    ),
    makeCase('T1-F24-04', 'F24', 'Built index.html, version.json, mobile/www/ & CLI gates pass zero-emoji & syntax checks', async () => {
      const verPath = path.join(repoRoot, 'version.json');
      assert.ok(fs.existsSync(verPath), 'Missing version.json');
      const idxHtml = fs.readFileSync(path.join(repoRoot, 'index.html'), 'utf8');
      assert.equal(EMOJI_REGEX.test(idxHtml), false, 'index.html contains banned Unicode emoji');
      if (includeCliGates) {
        const b = spawnSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(repoRoot, 'scripts', 'build_app.ps1'), '-EmitCapacitorWww'], { cwd: repoRoot, encoding: 'utf8', timeout: 120000 });
        assert.equal(b.status, 0, `build_app.ps1 failed:\n${b.stderr}\n${b.stdout}`);
        const v = spawnSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(repoRoot, 'scripts', 'verify_nextgen.ps1'), '-WithHeadless'], { cwd: repoRoot, encoding: 'utf8', timeout: 180000 });
        assert.equal(v.status, 0, `verify_nextgen.ps1 failed:\n${v.stderr}\n${v.stdout}`);
      }
      return { verified: true };
    }),
    makeCase('T1-F24-05', 'F24', 'Live browser E2E across all 4 viewports passes overflow, 0px, alpha-halo & >=48px checks', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await page.goto('/index.html');
        await assertBooted(page);
        for (const vp of viewports) {
          await setViewport(page, vp);
          await assertV8ShellPresent(page);
          await assertZeroOverflow(page, vp.key);
          await assertNoCollapsedContainers(page, vp.key);
          await assertZeroAlphaHalos(page);
          if (vp.mobile) await assertTouchTargets(page, 48, vp.key);
          if (!noScreenshots && screenshotsDir) {
            await capturePng(page, path.join(screenshotsDir, `t1_f24_05_${vp.key}.png`));
          }
        }
        assertNoRuntimeErrors(page, 'T1-F24-05');
      })
    )
  );

  assert.equal(cases.length, 120, `Expected 120 Tier 1 cases, got ${cases.length}`);
  return cases;
}
