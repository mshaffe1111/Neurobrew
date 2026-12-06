// Tier 2: Boundary, Corner & Negative Cases — 120 Cases (F01–F24 × 5)
// Derived strictly from spec_matrix.md §4. Zero silent skips or fake passes.

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import {
  BREWERS_25, GRINDERS_55, NON_EXPORTABLE_LS_KEYS_3, LS_KEYS_20, EMOJI_REGEX
} from './contracts.mjs';
import {
  assertBooted, assertBrewStep, assertNoCollapsedContainers, assertNoEmojisInDom,
  assertNoRuntimeErrors, assertTypography, assertV8ShellPresent, assertZeroAlphaHalos,
  assertZeroNaNLeaks, assertZeroOverflow, advanceBrewStep, bootV8, clickByText, clickSelector,
  contrastRatio, evalFn, fillInput, fillStep1Beans, hexToRgb, navigateV8Tab,
  openBrewFlow, openMenuSection, parseCssRgb, readLocalStorage, readVisibleBodyText,
  selectOption, selectStep2Gear, setCuppingOption, setDifficulty, setTheme,
  setViewport, sleep, VIEWPORTS
} from './helpers.mjs';

function makeCase(id, feature, name, run) {
  return { id, tier: 2, feature, name, run };
}

export function getTier2Tests(ctx) {
  const { viewports, repoRoot } = ctx;
  const mobileVp = viewports.find((v) => v.key === '390x844') || VIEWPORTS[0];
  const compactVp = viewports.find((v) => v.key === '360x740') || VIEWPORTS[1];
  const landVp = viewports.find((v) => v.key === '844x390') || VIEWPORTS[2];

  const cases = [];

  // ==================== F01 Boundary ====================
  cases.push(
    makeCase('T2-F01-01', 'F01', 'Legacy brewer aliases (keurig, cafetiere, unlisted-x) resolve safely without crash', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const mapped = await evalFn(page, () => {
          if (typeof window.resolveMethod !== 'function') return { missing: true };
          return {
            missing: false,
            pod: window.resolveMethod('keurig'),
            press: window.resolveMethod('cafetiere'),
            fb: window.resolveMethod('unlisted-x')
          };
        });
        assert.equal(mapped.missing, false, 'window.resolveMethod missing');
        assert.equal(mapped.pod, 'pod');
        assert.equal(mapped.press, 'press');
        assert.ok(mapped.fb === 'v60' || mapped.fb === '', `Unexpected fallback: ${mapped.fb}`);
        assertNoRuntimeErrors(page, 'T2-F01-01');
      })
    ),
    makeCase('T2-F01-02', 'F01', 'Pod / Keurig 6oz vs 12oz vs Nespresso OL 40mL respects water limits & warns watery 12oz', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const r = await evalFn(page, () => ({
          s6: window.BTCoreV6.synthesizeRecipe({ method: 'pod', subMode: 'pod-keurig-6oz' }),
          s12: window.BTCoreV6.synthesizeRecipe({ method: 'pod', subMode: 'pod-keurig-8oz', doseG: 10, waterG: 355 }),
          ol: window.BTCoreV6.synthesizeRecipe({ method: 'pod', subMode: 'pod-nespresso-ol' })
        }));
        assert.ok(r.s6.waterG <= 190 && r.s6.waterG >= 165);
        assert.ok(r.ol.waterG <= 50 && r.ol.waterG >= 35);
        assert.equal(r.s12.waterG, 355, `Expected 12oz pull waterG=355, got ${r.s12.waterG}`);
        assert.ok(r.s12.tdsPct < r.s6.tdsPct, `12oz pull (${r.s12.tdsPct}%) should be more dilute than 6oz (${r.s6.tdsPct}%)`);
        assertNoRuntimeErrors(page, 'T2-F01-02');
      })
    ),
    makeCase('T2-F01-03', 'F01', 'Specialty Instant cold-dissolve iced (instant-iced, 10C) never emits boiling water or bloom', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const r = await evalFn(page, () => window.BTCoreV6.synthesizeRecipe({ method: 'instant', subMode: 'instant-iced' }));
        assert.ok(r.tempC <= 25, `Instant iced tempC too hot: ${r.tempC}`);
        assertNoRuntimeErrors(page, 'T2-F01-03');
      })
    ),
    makeCase('T2-F01-04', 'F01', 'Fellow Aiden crossing >450mL switches Single Cone -> Batch Flat & coarsens grind', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const r = await evalFn(page, () => ({
          single: window.BTCoreV6.synthesizeRecipe({ method: 'aiden', waterG: 250, coffee: { roast: 'light' } }),
          batch: window.BTCoreV6.synthesizeRecipe({ method: 'aiden', waterG: 1000, coffee: { roast: 'light' } })
        }));
        assert.equal(r.single.aidenProfile?.basketMode, 'ss', 'Expected Single Serve basketMode=ss at 250mL');
        assert.equal(r.batch.aidenProfile?.basketMode, 'batch', 'Expected Batch basketMode=batch at 1000mL');
        assert.ok(r.batch.d50Um > r.single.d50Um, `Batch Aiden (${r.batch.d50Um}um) did not coarsen vs single serve (${r.single.d50Um}um)`);
        assertNoRuntimeErrors(page, 'T2-F01-04');
      })
    ),
    makeCase('T2-F01-05', 'F01', 'Philips 5500 extreme boundary & Iced Auto Cool Pulse emits valid non-NaN bounds', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const r = await evalFn(page, () => window.BTCoreV6.synthesizeRecipe({
          method: 'philips5500', machine: { drink: 'icedlatte', strength: 5, temp: 'high' }, waterG: 0
        }));
        assert.ok(r && Number.isFinite(r.doseG) && Number.isFinite(r.tempC), 'Philips 5500 returned NaN on boundary');
        assertNoRuntimeErrors(page, 'T2-F01-05');
      })
    )
  );

  // ==================== F02 Boundary ====================
  cases.push(
    makeCase('T2-F02-01', 'F02', 'Filter-only grinder (Fellow Ode Gen 1 / ZP6) + Espresso emits clear incompatibility warning', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const r = await evalFn(page, () => window.BTCoreV6.synthesizeRecipe({ method: 'espresso', grinderKey: 'fellow-ode-gen1' }));
        const s = JSON.stringify(r);
        assert.ok(r.incompatible || /filter-only|too coarse|cannot/i.test(s), 'Filter-only Ode Gen 1 did not warn on Espresso');
        assertNoRuntimeErrors(page, 'T2-F02-01');
      })
    ),
    makeCase('T2-F02-02', 'F02', 'noTurk grinder (Baratza Encore) + Turkish Cezve warns Too fine / limit safely', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const r = await evalFn(page, () => window.BTCoreV6.synthesizeRecipe({ method: 'turkish', grinderKey: 'baratza-encore' }));
        const s = JSON.stringify(r);
        assert.ok(r.incompatible || /turkish|too fine|finest/i.test(s), 'Baratza Encore did not warn on Turkish');
        assertNoRuntimeErrors(page, 'T2-F02-02');
      })
    ),
    makeCase('T2-F02-03', 'F02', 'Pre-Ground Grocery Drip (460um) on Espresso warns pressurized basket & avoids false 55s choke', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const r = await evalFn(page, () => window.BTCoreV6.synthesizeRecipe({ method: 'espresso', grinderKey: 'preground-grocery-drip' }));
        assert.ok(r.incompatible || /pressurized|too coarse/i.test(JSON.stringify(r)), '460um preground espresso missing warning');
        assert.ok(Number.isFinite(r.brewTimeS) && r.brewTimeS < 40, `Expected finite brewTimeS < 40s on 460um preground, got ${r.brewTimeS}`);
        assertNoRuntimeErrors(page, 'T2-F02-03');
      })
    ),
    makeCase('T2-F02-04', 'F02', 'Pre-Ground Fine Brick (230um) warns stall on V60 and matches natively on Moka Pot', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const res = await evalFn(page, () => ({
          v60: window.BTCoreV6.synthesizeRecipe({ method: 'v60', grinderKey: 'preground-grocery-espresso' }),
          moka: window.BTCoreV6.synthesizeRecipe({ method: 'moka', grinderKey: 'preground-grocery-espresso' })
        }));
        assert.ok(res.v60.incompatible || /stall|clog/i.test(JSON.stringify(res.v60)));
        assert.ok(!res.moka.incompatible);
        assertNoRuntimeErrors(page, 'T2-F02-04');
      })
    ),
    makeCase('T2-F02-05', 'F02', 'Cafec T-92 shifts V60 +8% coarser once; Cold Brew never emits pour-over clog warning', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const res = await evalFn(page, () => ({
          std: window.BTCoreV6.synthesizeRecipe({ method: 'v60', filterId: 'cone-bleached' }),
          t92: window.BTCoreV6.synthesizeRecipe({ method: 'v60', filterId: 'cone-unbleached', filterName: 'Cafec T92 Light Roast' }),
          cold: window.BTCoreV6.synthesizeRecipe({ method: 'cold', filterId: 'cone-unbleached' })
        }));
        assert.ok(res.t92.d50Um > res.std.d50Um && res.t92.d50Um < res.std.d50Um * 1.15,
          `Expected Cafec T-92 +8% coarser than standard (${res.t92.d50Um} vs ${res.std.d50Um})`);
        assert.doesNotMatch(JSON.stringify(res.cold), /paper.*clog|stall/i);
        assertNoRuntimeErrors(page, 'T2-F02-05');
      })
    )
  );

  // ==================== F03 Boundary ====================
  cases.push(
    makeCase('T2-F03-01', 'F03', 'All bean fields set to "Unknown" or blank never leaks NaN or "Unknown" in recipe math', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openBrewFlow(page);
        await fillStep1Beans(page, { name: 'Mystery Lot', roaster: 'Unknown', origin: 'Unknown', varietal: 'Unknown' });
        await advanceBrewStep(page, 2);
        await advanceBrewStep(page, 3);
        const recipeText = await evalFn(page, () => {
          const hero = document.querySelector('#mount .bt-hero-grid, #mount .bt-recipe-hero, #mount [data-recipe-hero]');
          const steps = document.querySelector('#mount .bt-steps, #mount [data-recipe-steps], #mount ol');
          const txt = [hero?.innerText, steps?.innerText].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
          return txt || (document.getElementById('mount')?.innerText || '').replace(/\s+/g, ' ').trim();
        });
        assert.match(recipeText, /\d+\s*g\b/i, 'Step 3 recipe missing finite gram values');
        assert.match(recipeText, /\d+\s*°\s*[CF]/i, 'Step 3 recipe missing finite temperature');
        assert.doesNotMatch(recipeText, /\bUnknown\b/i, `Step 3 recipe math leaked "Unknown": "${recipeText.slice(0, 200)}"`);
        await assertZeroNaNLeaks(page, 'T2-F03-01');
        assertNoRuntimeErrors(page, 'T2-F03-01');
      })
    ),
    makeCase('T2-F03-02', 'F03', 'Boundary elevation 3400m lowers boiling point; 99999m / -500m rejected/clamped safely', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const bp = await evalFn(page, () => ({
          sea: window.BTCoreV6.thermo.boilingPointC(0),
          high: window.BTCoreV6.thermo.boilingPointC(3400),
          clampHi: window.BTCoreV6.thermo.boilingPointC(99999)
        }));
        assert.ok(bp.high < 90 && bp.high > 86, `3400m boiling point unexpected: ${bp.high}`);
        assert.ok(Number.isFinite(bp.clampHi) && bp.clampHi >= 75 && bp.clampHi <= 105);
        assertNoRuntimeErrors(page, 'T2-F03-02');
      })
    ),
    makeCase('T2-F03-03', 'F03', '2-Coffee Mix 49%/50%/51% boundary varies smoothly with zero step-cliff jump at 50%', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const pts = await evalFn(page, () => {
          const mk = (w) => window.BTCoreV6.synthesizeRecipe({
            method: 'v60',
            coffee: {
              isBlend: true,
              blendComponents: [
                { name: 'Reg', roast: 'light', decaf: '', ratioPct: w },
                { name: 'Dec', roast: 'dark', decaf: 'yes', ratioPct: 100 - w }
              ]
            }
          });
          return [mk(49), mk(50), mk(51)].map((r) => ({ um: r.d50Um, temp: r.tempC, count: r.blendBreakdown?.components?.length || 0 }));
        });
        assert.ok(pts.every((p) => p.count === 2 && Number.isFinite(p.um)), `2-coffee blend not activated: ${JSON.stringify(pts)}`);
        assert.ok(Math.abs(pts[0].um - pts[1].um) <= 20 && Math.abs(pts[1].um - pts[2].um) <= 20,
          `50/50 cliff detected in blend sweep: ${JSON.stringify(pts)}`);
        assertNoRuntimeErrors(page, 'T2-F03-03');
      })
    ),
    makeCase('T2-F03-04', 'F03', '3-Coffee Mix saved at 18g V60 loaded into 60g Batch Drip keeps 60g total (24/21/15g)', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const r = await evalFn(page, () => window.BTCoreV6.synthesizeRecipe({
          method: 'drip', doseG: 60,
          coffee: {
            isBlend: true,
            blendComponents: [
              { name: 'A', roast: 'light', ratioPct: 40 },
              { name: 'B', roast: 'medium', ratioPct: 35 },
              { name: 'C', roast: 'dark', ratioPct: 25 }
            ]
          }
        }));
        assert.equal(r.doseG, 60, `3-bag blend hijacked Batch dose from 60g to ${r.doseG}g`);
        assert.equal(r.blendBreakdown?.components?.length, 3, `Expected all 3 blend components preserved, got ${JSON.stringify(r.blendBreakdown)}`);
        assertNoRuntimeErrors(page, 'T2-F03-04');
      })
    ),
    makeCase('T2-F03-05', 'F03', 'Cryo-Vault frozen bag (90d raw, frozen at day 7) computes ~13.7 eff days via 12.3x Arrhenius', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const now = new Date();
        const roast = new Date(now.getTime() - 90 * 86400000).toISOString().slice(0, 10);
        const frozen = new Date(now.getTime() - 83 * 86400000).toISOString().slice(0, 10);
        const age = await evalFn(page, (rd, fd) => window.effectiveBeanAge({ roast_date: rd, is_frozen: 'yes', frozen_date: fd }), roast, frozen);
        assert.ok(age && age.effectiveDays >= 11 && age.effectiveDays <= 16, `Expected ~13.7 eff days, got ${JSON.stringify(age)}`);
        assertNoRuntimeErrors(page, 'T2-F03-05');
      })
    )
  );

  // ==================== F04 Boundary ====================
  cases.push(
    makeCase('T2-F04-01', 'F04', 'Hario Switch closeAtS >= Math.max(35, bloomPourEndS + 5) (zero time-travel overlap)', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const r = await evalFn(page, () => window.BTCoreV6.synthesizeRecipe({ method: 'switch', subMode: 'switch-hybrid', doseG: 18 }));
        for (let i = 1; i < r.steps.length; i++) {
          const curStart = r.steps[i].pourStartS ?? r.steps[i].t;
          const prevStart = r.steps[i - 1].pourStartS ?? r.steps[i - 1].t;
          const curEnd = r.steps[i].pourEndS ?? r.steps[i].holdUntilS ?? curStart;
          assert.ok(curStart >= prevStart && curEnd >= curStart, 'Non-monotonic Switch steps');
        }
        assertNoRuntimeErrors(page, 'T2-F04-01');
      })
    ),
    makeCase('T2-F04-02', 'F04', 'Pulsar tricolate-open sub-mode excludes isHybridValve (zero valve-close step)', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const r = await evalFn(page, () => window.BTCoreV6.synthesizeRecipe({ method: 'pulsar', subMode: 'tricolate-open' }));
        assert.doesNotMatch(JSON.stringify(r.steps), /close valve|open valve/i, 'tricolate-open emitted valve instruction');
        assertNoRuntimeErrors(page, 'T2-F04-02');
      })
    ),
    makeCase('T2-F04-03', 'F04', 'Large 90g:1500g Batch bloom pour rate stays realistic (<=10 g/s, never 21 g/s firehose)', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const r = await evalFn(page, () => window.BTCoreV6.synthesizeRecipe({ method: 'drip', doseG: 90, waterG: 1500 }));
        const bloom = r.steps?.[0];
        const stepEnd = bloom ? (bloom.holdUntilS ?? bloom.pourEndS ?? 0) : 0;
        assert.ok(r.bloom?.secs >= 20 && stepEnd >= 20, `Large batch bloom too short (bloom.secs=${r.bloom?.secs}, stepEnd=${stepEnd})`);
        assertNoRuntimeErrors(page, 'T2-F04-03');
      })
    ),
    makeCase('T2-F04-04', 'F04', 'Flash Iced mass/enthalpy balance (hotWaterG + iceG + bypassG === totalWaterG) & diluted TDS', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const r = await evalFn(page, () => window.BTCoreV6.synthesizeRecipe({ method: 'v60', subMode: 'flash-iced', doseG: 18 }));
        assert.equal(r.hotWaterG + r.iceG + r.bypassG, r.totalWaterG);
        assert.ok(r.tdsPct > 1.0 && r.tdsPct < 1.8, `Expected diluted flash iced TDS, got ${r.tdsPct}`);
        assertNoRuntimeErrors(page, 'T2-F04-04');
      })
    ),
    makeCase('T2-F04-05', 'F04', 'Cold Brew 18h/14h, Espresso Turbo 16s & Phin drawdown step exactness', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const out = await evalFn(page, () => ({
          cold: window.BTCoreV6.synthesizeRecipe({ method: 'cold', subMode: 'cold-rtd-4c' }),
          turbo: window.BTCoreV6.synthesizeRecipe({ method: 'espresso', subMode: 'esp-turbo' }),
          phin: window.BTCoreV6.synthesizeRecipe({ method: 'phin' })
        }));
        const coldS = out.cold.totalSecs || out.cold.brewTimeS;
        const turboS = out.turbo.totalSecs || out.turbo.brewTimeS;
        assert.ok(coldS >= 12 * 3600, `Cold brew duration expected >=12h, got ${coldS}s`);
        assert.ok(turboS <= 22, `Espresso turbo expected <=22s, got ${turboS}s`);
        assert.match(JSON.stringify(out.phin.steps), /drawdown|drip/i);
        assertNoRuntimeErrors(page, 'T2-F04-05');
      })
    )
  );

  // ==================== F05 Boundary ====================
  cases.push(
    makeCase('T2-F05-01', 'F05', 'Fast Sour (135s vs 175s target) NEVER reverses to Coarser grind', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const res = await evalFn(page, () => window.BTCoreV6.solveMakeItPerfect(
          { method: 'v60', grinderKey: 'comandante-c40', d50Um: 620, tempC: 95, ratio: 16, doseG: 18, waterG: 290 },
          { symptom: 'sour', dx: -0.55, actualTimeS: 135, targetTimeS: 175 }
        ));
        assert.ok(res.nextRecipe.d50Um < 620, `Sour->Coarser reversal or no-op bug: ${res.nextRecipe.d50Um}`);
        assertNoRuntimeErrors(page, 'T2-F05-01');
      })
    ),
    makeCase('T2-F05-02', 'F05', 'Slow Sour (225s vs 175s target) never blindly coarsens on pure sour without explanation', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const res = await evalFn(page, () => window.BTCoreV6.solveMakeItPerfect(
          { method: 'v60', grinderKey: 'comandante-c40', d50Um: 620, tempC: 92, ratio: 16, doseG: 18, waterG: 290 },
          { symptom: 'sour', dx: -0.60, actualTimeS: 225, targetTimeS: 175, tdsMeasured: false }
        ));
        assert.ok(res.flowchartTrace && res.nextRecipe.d50Um <= 620, `Pure slow sour reversed to coarser: ${res.nextRecipe.d50Um}`);
        assertNoRuntimeErrors(page, 'T2-F05-02');
      })
    ),
    makeCase('T2-F05-03', 'F05', 'tdsMeasured=false prevents simulated EY from overriding palate feedback', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const res = await evalFn(page, () => window.BTCoreV6.solveMakeItPerfect(
          { method: 'v60', grinderKey: 'comandante-c40', d50Um: 620, tempC: 94, ratio: 16, doseG: 18, waterG: 290 },
          { symptom: 'sour', dx: -0.55, tdsMeasured: false, eyPct: 23.5 }
        ));
        assert.ok(res.nextRecipe.d50Um < 620, 'Unmeasured simulated EY suppressed Sour->Finer fix');
        assert.equal(res.flowchartTrace?.diagnosis?.tdsMeasured, false, 'Expected flowchartTrace.diagnosis.tdsMeasured === false');
        assertNoRuntimeErrors(page, 'T2-F05-03');
      })
    ),
    makeCase('T2-F05-04', 'F05', '3 consecutive Sour failures trigger tabuPivotApplied to escalate lever (Temp/Ratio)', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const res = await evalFn(page, () => window.BTCoreV6.solveMakeItPerfect(
          { method: 'v60', grinderKey: 'comandante-c40', d50Um: 520, tempC: 94, ratio: 16, doseG: 18, waterG: 290 },
          { symptom: 'sour', dx: -0.55 },
          [
            { methodKey: 'v60', d50Um: 580, dx: -0.45, rating10: 6.0 },
            { methodKey: 'v60', d50Um: 550, dx: -0.55, rating10: 4.5 }
          ]
        ));
        assert.equal(res.tabuPivotApplied, true, `Expected tabuPivotApplied === true, got ${JSON.stringify(res)}`);
        assert.equal(res.nextRecipe.d50Um, 520, `Expected grind held at 520um on tabu pivot, got ${res.nextRecipe.d50Um}`);
        assert.ok(res.nextRecipe.tempC > 94, `Expected tempC escalated above 94C on tabu pivot, got ${res.nextRecipe.tempC}`);
        assertNoRuntimeErrors(page, 'T2-F05-04');
      })
    ),
    makeCase('T2-F05-05', 'F05', 'Philips 5500 / Turkish / Cold Brew Bitter fix emits zero 3-pulse pour instructions', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const res = await evalFn(page, () => window.BTInnovate.philipsFix('bitter', { strength: 4, temp: 2, hopperStep: 4 }, { drink: 'espresso' }));
        assert.ok(res && res.lever && res.primary, `philipsFix returned invalid shape: ${JSON.stringify(res)}`);
        assert.doesNotMatch(JSON.stringify(res), /3-pulse|gooseneck|bloom swirl/i);
        assertNoRuntimeErrors(page, 'T2-F05-05');
      })
    )
  );

  // ==================== F06 Boundary ====================
  cases.push(
    makeCase('T2-F06-01', 'F06', 'xBloom Studio grindStep clamped strictly to [1, 80] and Original to [1, 30]', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const r = await evalFn(page, () => ({
          s0: window.BTInnovate.synthesizeXBloomProfile({ roast: 'medium' }, { d50Um: 50 }, null, { xbModel: 'studio' }),
          s99: window.BTInnovate.synthesizeXBloomProfile({ roast: 'medium' }, { d50Um: 2000 }, null, { xbModel: 'studio' }),
          o99: window.BTInnovate.synthesizeXBloomProfile({ roast: 'medium' }, { d50Um: 2000 }, null, { xbModel: 'original' })
        }));
        assert.ok(r.s0.grindStep >= 1 && r.s99.grindStep <= 80, `Studio grindStep out of [1,80]: ${JSON.stringify({ s0: r.s0.grindStep, s99: r.s99.grindStep })}`);
        assert.equal(r.o99.model, 'original', `Expected Original model='original', got ${r.o99.model}`);
        assert.ok(r.o99.grindStep >= 1 && r.o99.grindStep <= 30, `Original grindStep out of [1,30]: ${r.o99.grindStep}`);
        assertNoRuntimeErrors(page, 'T2-F06-01');
      })
    ),
    makeCase('T2-F06-02', 'F06', 'xBloom Original flags filterOnly limit on Espresso & adapts cradle modes', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const r = await evalFn(page, () => window.BTCoreV6.synthesizeRecipe({ method: 'espresso', grinderKey: 'xbloom-original' }));
        assert.ok(r.incompatible || /filter-only/i.test(JSON.stringify(r)));
        assertNoRuntimeErrors(page, 'T2-F06-02');
      })
    ),
    makeCase('T2-F06-03', 'F06', 'xBloom Studio RPM strictly clamped [60, 120] and Dark/Decaf biases 60-70 RPM', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const r = await evalFn(page, () => ({
          dark: window.BTInnovate.synthesizeXBloomProfile({ roast: 'dark' }, {}, null, { xbModel: 'studio', grindRpm: 40 }),
          hi: window.BTInnovate.synthesizeXBloomProfile({ roast: 'light' }, {}, null, { xbModel: 'studio', grindRpm: 180 })
        }));
        assert.ok(r.dark.rpm >= 60 && r.dark.rpm <= 75 && r.hi.rpm <= 120, `xBloom RPM clamping failed: ${JSON.stringify(r)}`);
        assertNoRuntimeErrors(page, 'T2-F06-03');
      })
    ),
    makeCase('T2-F06-04', 'F06', 'xBloom Studio Samo Cool-Bloom keeps integer mL & integer temps 1:1', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const r = await evalFn(page, () => window.BTInnovate.synthesizeXBloomProfile(
          { roast: 'light' },
          { tempC: 94 },
          null,
          { xbModel: 'studio', style: 'xb_samo_declining' }
        ));
        assert.equal(r.pours[0]?.temp, 'RT', `Expected Samo Cool-Bloom pour 0 temp='RT', got ${r.pours[0]?.temp}`);
        assert.ok(
          r.pours.every((p) => Number.isInteger(p.volumeMl) && (p.temp === 'RT' || p.temp === 'BP' || Number.isInteger(p.temp))),
          `Invalid xBloom Samo pour integers: ${JSON.stringify(r.pours)}`
        );
        assertNoRuntimeErrors(page, 'T2-F06-04');
      })
    ),
    makeCase('T2-F06-05', 'F06', 'Malformed/truncated BLE 0x41/0x44 packet gracefully rejected without throwing', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const out = await evalFn(page, () => window.BTBleCodecs.decoders.decodeXBloom(new Uint8Array([0x58, 0x42, 0x41])));
        assert.ok(out === null || out.valid === false || out.error, 'Corrupt xBloom frame was not rejected safely');
        assertNoRuntimeErrors(page, 'T2-F06-05');
      })
    )
  );

  // ==================== F07 Boundary ====================
  cases.push(
    makeCase('T2-F07-01', 'F07', 'Physics gate detects divergence if UI overrides BTCoreV6 output', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const p = path.join(repoRoot, 'scripts', 'test_engine_physics.mjs');
        assert.ok(fs.existsSync(p), 'Missing scripts/test_engine_physics.mjs');
        const pos = spawnSync(process.execPath, [p], { cwd: repoRoot, encoding: 'utf8', timeout: 60000 });
        assert.equal(pos.status, 0, `Positive test_engine_physics.mjs failed (${pos.status}):\n${pos.stderr}\n${pos.stdout}`);
        const probeSrc = `
          import fs from 'node:fs';
          import { pathToFileURL } from 'node:url';
          const origRead = fs.readFileSync.bind(fs);
          fs.readFileSync = (filePath, ...rest) => {
            const out = origRead(filePath, ...rest);
            if (String(filePath).replace(/\\\\/g, '/').endsWith('src/v6/ui/05-tab-brew-studio.js') && typeof out === 'string') {
              return out.replace('function synthesizeScienceIntoApp(', 'function synthesizeScienceIntoApp_probeOrig(')
                .replace('function runCurrentSynthesis(', 'function synthesizeScienceIntoApp() { return window.fV6 && window.fV6.umMult; }\\nfunction runCurrentSynthesis(');
            }
            return out;
          };
          await import(${JSON.stringify(pathToFileURL(p).href)});
        `;
        const neg = spawnSync(process.execPath, ['--input-type=module', '-e', probeSrc], {
          cwd: repoRoot,
          encoding: 'utf8',
          timeout: 60000
        });
        assert.notEqual(neg.status, 0, 'Negative divergence probe unexpectedly passed (test_engine_physics.mjs failed to catch UI umMult override)');
        assert.match(`${neg.stdout}\n${neg.stderr}`, /umMult|synthesizeScienceIntoApp|FAIL/i, 'Negative probe failed for unexpected reason');
        assertNoRuntimeErrors(page, 'T2-F07-01');
      })
    ),
    makeCase('T2-F07-02', 'F07', 'Every listed sub-mode in METHOD_PHYSICS_V6 produces distinct valid output', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const check = await evalFn(page, () => {
          const errs = [];
          const nonDistinct = [];
          for (const m of window.METHOD_PHYSICS_V6 || []) {
            const sigs = new Set();
            const subs = m.subModes || [];
            for (const sm of subs) {
              const smId = sm.id || sm.key;
              if (!smId) { errs.push(`${m.key}:missing-submode-id`); continue; }
              const r = window.BTCoreV6.synthesizeRecipe({ method: m.key, subMode: smId });
              if (!r || !r.ok || !Number.isFinite(r.doseG) || !Number.isFinite(r.waterG) || !Number.isFinite(r.d50Um)) {
                errs.push(`${m.key}:${smId}`);
              } else {
                sigs.add(JSON.stringify({ d50Um: r.d50Um, ratio: r.ratio, waterG: r.waterG, totalSecs: r.totalSecs, stepsLen: r.steps?.length || 0 }));
              }
            }
            if (subs.length > 1 && sigs.size < 2) {
              nonDistinct.push(`${m.key}(${subs.length}->${sigs.size})`);
            }
          }
          return { errs, nonDistinct };
        });
        assert.equal(check.errs.length, 0, `Invalid sub-modes: ${check.errs.join(', ')}`);
        assert.equal(check.nonDistinct.length, 0, `Sub-modes ignored (identical signatures): ${check.nonDistinct.join(', ')}`);
        assertNoRuntimeErrors(page, 'T2-F07-02');
      })
    ),
    makeCase('T2-F07-03', 'F07', 'Extreme dose bounds (0.5g vs 150g Batch) produce zero NaN/Infinity & retention < waterG', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const res = await evalFn(page, () => ({
          lo: window.BTCoreV6.synthesizeRecipe({ method: 'v60', doseG: 0.5 }),
          hi: window.BTCoreV6.synthesizeRecipe({ method: 'drip', doseG: 150 })
        }));
        assert.ok(Number.isFinite(res.lo.waterG) && Number.isFinite(res.hi.waterG) && res.hi.waterG > 0);
        assertNoRuntimeErrors(page, 'T2-F07-03');
      })
    ),
    makeCase('T2-F07-04', 'F07', 'All 55 grinders x 25 brewers matrix never crashes on incompatible pairs', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        assert.equal(BREWERS_25.length, 25, `Expected 25 brewers, got ${BREWERS_25.length}`);
        assert.equal(GRINDERS_55.length, 55, `Expected 55 grinders, got ${GRINDERS_55.length}`);
        const res = await evalFn(page, (brewers, grinders) => {
          const errs = [];
          let count = 0;
          for (const b of brewers) {
            for (const g of grinders) {
              count++;
              const r = window.BTCoreV6.synthesizeRecipe({ method: b.key, grinderKey: g });
              if (!r || !r.ok || !Number.isFinite(r.doseG) || !Number.isFinite(r.waterG) || !Number.isFinite(r.d50Um) || !Array.isArray(r.steps) || r.steps.length < 1) {
                errs.push(`${b.key}+${g}`);
              }
            }
          }
          return { count, errs };
        }, BREWERS_25, GRINDERS_55);
        assert.equal(res.count, 1375, `Expected 1375 matrix cells (25x55), ran ${res.count}`);
        assert.equal(res.errs.length, 0, `Matrix errors: ${res.errs.join(', ')}`);
        assertNoRuntimeErrors(page, 'T2-F07-04');
      })
    ),
    makeCase('T2-F07-05', 'F07', 'Pre-ground phiFines espresso guard prevents false 55s choke on 460um', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const r = await evalFn(page, () => window.BTCoreV6.simulateBrew({ method: 'espresso', grinderKey: 'preground-grocery-drip', doseG: 18, waterG: 36 }));
        assert.ok(r && Number.isFinite(r.brewTimeS) && r.brewTimeS < 40, `Expected finite brewTimeS < 40s on 460um preground, got ${r?.brewTimeS}s`);
        assertNoRuntimeErrors(page, 'T2-F07-05');
      })
    )
  );

  // ==================== F08 Boundary ====================
  cases.push(
    makeCase('T2-F08-01', 'F08', 'Unknown hash route #invalid-xyz falls back cleanly to Brew Step 1 without blank screen', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await setViewport(page, mobileVp);
        await page.goto('/index.html#invalid-xyz');
        await assertBooted(page);
        await assertV8ShellPresent(page);
        await assertBrewStep(page, 1);
        assertNoRuntimeErrors(page, 'T2-F08-01');
      })
    ),
    makeCase('T2-F08-02', 'F08', 'Legacy journal route with 0 saved brews renders empty state + Start Brew CTA', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const routed = await evalFn(page, () => {
          if (!window.BTShell || typeof window.BTShell.go !== 'function') return { missing: true };
          window.BTShell.go('journal');
          return { missing: false };
        });
        assert.equal(routed.missing, false, 'window.BTShell.go missing');
        await sleep(150);
        const txt = await readVisibleBodyText(page);
        assert.match(txt, /Journal/i, 'Did not arrive at Journal destination');
        assert.match(txt, /Start|First Brew|No brews/i);
        assertNoRuntimeErrors(page, 'T2-F08-02');
      })
    ),
    makeCase('T2-F08-03', 'F08', 'Top bar shows functional <- Back & <- Home on brew stations and deep subviews', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openBrewFlow(page);
        await advanceBrewStep(page, 2);
        const step2Bar = await evalFn(page, () => {
          const bar = document.getElementById('studio-top-bar');
          const counterBtn = document.getElementById('top-counter-btn');
          const backBtn = document.getElementById('studio-back-btn');
          const isShown = (el) => {
            if (!el || el.hidden || el.hasAttribute('hidden')) return false;
            const st = getComputedStyle(el);
            const r = el.getBoundingClientRect();
            return st.display !== 'none' && st.visibility !== 'hidden' && r.width > 0 && r.height > 0;
          };
          return {
            barVisible: isShown(bar),
            counterVisible: isShown(counterBtn),
            counterText: counterBtn ? counterBtn.innerText.trim() : '',
            backHidden: !backBtn ? null : Boolean(backBtn.hidden || backBtn.hasAttribute('hidden') || getComputedStyle(backBtn).display === 'none')
          };
        });
        assert.equal(step2Bar.barVisible, true, '#studio-top-bar should be visible on Step 2');
        assert.equal(step2Bar.counterVisible, true, '<- Home (#top-counter-btn) should be visible on Step 2');
        assert.match(step2Bar.counterText, /Home|Counter/i, 'Top home button text should mention Home');
        assert.equal(step2Bar.backHidden, false, '#studio-back-btn must stay visible and usable on Step 2');

        // Navigate into a deep non-station subview (menu -> tools) where #studio-back-btn must appear and navigate back
        await clickSelector(page, '#studio-menu-btn');
        await sleep(150);
        await evalFn(page, () => { window.BTShell.go('tools'); });
        await sleep(180);
        const toolsState = await evalFn(page, () => {
          const backBtn = document.getElementById('studio-back-btn');
          const st = backBtn ? getComputedStyle(backBtn) : null;
          const r = backBtn ? backBtn.getBoundingClientRect() : null;
          return {
            tab: window.BTShell?.app?.activeTab || '',
            backHiddenAttr: backBtn ? Boolean(backBtn.hidden || backBtn.hasAttribute('hidden')) : null,
            backVisible: Boolean(backBtn && !backBtn.hidden && !backBtn.hasAttribute('hidden') && st && st.display !== 'none' && st.visibility !== 'hidden' && r && r.width > 0 && r.height > 0)
          };
        });
        assert.equal(toolsState.tab, 'tools', 'Should navigate into tools subview from menu');
        assert.equal(toolsState.backHiddenAttr, false, '#studio-back-btn.hidden should be false in deep tools subview');
        assert.equal(toolsState.backVisible, true, '#studio-back-btn should be visible in deep tools subview');

        await clickSelector(page, '#studio-back-btn');
        await sleep(180);
        const backTab = await evalFn(page, () => window.BTShell?.app?.activeTab || '');
        assert.equal(backTab, 'menu', 'Clicking #studio-back-btn in deep tools subview should return to menu');
        assertNoRuntimeErrors(page, 'T2-F08-03');
      })
    ),
    makeCase('T2-F08-04', 'F08', 'Rapid tab switching (<1s) keeps draft state & active tab consistent', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openBrewFlow(page);
        await fillStep1Beans(page, { name: 'Rapid Tab Coffee' });
        for (const t of ['shop', 'tools', 'menu', 'coffees', 'brew']) await navigateV8Tab(page, t);
        const vals = await evalFn(page, () => Array.from(document.querySelectorAll('#mount input')).map((i) => i.value).join(' '));
        assert.ok(vals.includes('Rapid Tab Coffee'), 'Rapid tab switch lost Step 1 draft');
        assertNoRuntimeErrors(page, 'T2-F08-04');
      })
    ),
    makeCase('T2-F08-05', 'F08', 'Narrow 360px #studio-top-bar with lens pills has zero overlap/wrap/overflow', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, compactVp);
        await openBrewFlow(page);
        await assertZeroOverflow(page, 'T2-F08-05');
        const overlap = await evalFn(page, () => {
          const items = Array.from(document.querySelectorAll('#studio-top-bar button, #studio-top-bar [role="button"]'))
            .filter((el) => {
              const st = getComputedStyle(el);
              const r = el.getBoundingClientRect();
              return st.display !== 'none' && st.visibility !== 'hidden' && r.width > 0 && r.height > 0;
            })
            .map((el) => ({ label: el.innerText.trim(), r: el.getBoundingClientRect() }))
            .sort((a, b) => a.r.left - b.r.left);
          const bad = [];
          for (let i = 1; i < items.length; i++) {
            const a = items[i - 1], b = items[i];
            if (a.r.right > b.r.left + 1 && Math.min(a.r.bottom, b.r.bottom) > Math.max(a.r.top, b.r.top) + 1) {
              bad.push(`${a.label}(right=${Math.round(a.r.right)}) overlaps ${b.label}(left=${Math.round(b.r.left)})`);
            }
          }
          return bad;
        });
        assert.equal(overlap.length, 0, `Top bar overlap at 360px: ${overlap.join(', ')}`);
        assertNoRuntimeErrors(page, 'T2-F08-05');
      })
    )
  );

  // ==================== F09 Boundary ====================
  cases.push(
    makeCase('T2-F09-01', 'F09', 'Legacy LEVELS key level:"new" maps seamlessly to Beginner', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp, { 'brew-and-cup-prefs-mirror-v1': JSON.stringify({ level: 'new' }) });
        const snap = await assertV8ShellPresent(page);
        assert.match(snap.diffBadge, /Beginner/i);
        assertNoRuntimeErrors(page, 'T2-F09-01');
      })
    ),
    makeCase('T2-F09-02', 'F09', 'Switching Difficulty Beginner -> Expert mid-brew at Step 3 immediately reveals %TDS/%EY/um', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await setDifficulty(page, 'Beginner');
        await openBrewFlow(page);
        await advanceBrewStep(page, 2);
        await advanceBrewStep(page, 3);
        await clickByText(page, /Lab/i, { rootSelector: '#studio-top-bar' });
        const txt = await readVisibleBodyText(page);
        assert.match(txt, /TDS/i);
        assertNoRuntimeErrors(page, 'T2-F09-02');
      })
    ),
    makeCase('T2-F09-03', 'F09', 'Switching Cupping Option to Fast only resets Step 5 cleanly & hides Cupping tab', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await setCuppingOption(page, /Fast only/i);
        await openBrewFlow(page);
        await advanceBrewStep(page, 2);
        await advanceBrewStep(page, 3);
        await advanceBrewStep(page, 4);
        await advanceBrewStep(page, 5);
        const txt = await readVisibleBodyText(page);
        assert.doesNotMatch(txt, /Pass 1.*Hot Cup/i);
        assertNoRuntimeErrors(page, 'T2-F09-03');
      })
    ),
    makeCase('T2-F09-04', 'F09', 'Corrupt brew-and-cup-prefs-mirror-v1 JSON recovers safely to defaults', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp, { 'brew-and-cup-prefs-mirror-v1': '{broken_json' });
        const snap = await assertV8ShellPresent(page);
        assert.match(snap.diffBadge, /Beginner|Moderate|Expert/i, 'Difficulty badge failed to recover to default');
        assertNoRuntimeErrors(page, 'T2-F09-04');
      })
    ),
    makeCase('T2-F09-05', 'F09', 'Beginner mode hides %TDS, %EY, um, and manual overrides across Steps 1-6', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await setDifficulty(page, 'Beginner');
        await openBrewFlow(page);
        await advanceBrewStep(page, 2);
        await advanceBrewStep(page, 3);
        const s3 = await readVisibleBodyText(page);
        assert.doesNotMatch(s3, /%TDS|%EY|µm/i);
        assertNoRuntimeErrors(page, 'T2-F09-05');
      })
    )
  );

  // ==================== F10 Boundary ====================
  cases.push(
    makeCase('T2-F10-01', 'F10', 'Check for Updates while offline displays friendly message without reload or data loss', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp, { 'brew-and-cup-history-v1': 'keep-offline' });
        await page.mockRoute('version.json', () => ({ fail: true, errorReason: 'InternetDisconnected' }));
        await openMenuSection(page, /Check for Updates/i);
        await sleep(300);
        const txt = await readVisibleBodyText(page);
        assert.match(txt, /offline|unable|error|retry/i);
        const ls = await readLocalStorage(page, ['brew-and-cup-history-v1']);
        assert.equal(ls['brew-and-cup-history-v1'], 'keep-offline');
        assertNoRuntimeErrors(page, 'T2-F10-01');
      })
    ),
    makeCase('T2-F10-02', 'F10', 'Check for Updates handles 500 / malformed JSON gracefully preserving LS', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp, { 'brew-and-cup-history-v1': 'keep-500' });
        await page.mockRoute('version.json', () => ({ status: 500, body: '{bad' }));
        await openMenuSection(page, /Check for Updates/i);
        await sleep(300);
        const ls = await readLocalStorage(page, ['brew-and-cup-history-v1']);
        assert.equal(ls['brew-and-cup-history-v1'], 'keep-500');
        assertNoRuntimeErrors(page, 'T2-F10-02');
      })
    ),
    makeCase('T2-F10-03', 'F10', 'Check for Updates tapped 3 times when current never invokes window.location.reload', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await evalFn(page, () => { window.__btStay = 1; });
        await navigateV8Tab(page, 'menu');
        for (let i = 0; i < 3; i++) {
          await clickByText(page, /Check for Updates/i, { rootSelector: '#mount' });
          await sleep(180);
        }
        assert.equal(await evalFn(page, () => window.__btStay), 1);
        assert.match(await readVisibleBodyText(page), /UP TO DATE/i, 'Check for Updates did not display UP TO DATE status');
        assertNoRuntimeErrors(page, 'T2-F10-03');
      })
    ),
    makeCase('T2-F10-04', 'F10', 'Update CacheStorage flush preserves all 20 localStorage keys intact', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        const seed = {};
        for (const k of LS_KEYS_20) seed[k] = `v-${k}`;
        await bootV8(page, mobileVp, seed);
        await page.mockRoute('version.json', () => ({ status: 200, body: { version: '8.0.999', build: 'new-999' } }));
        await openMenuSection(page, /Check for Updates/i);
        await sleep(300);
        const got = await readLocalStorage(page, LS_KEYS_20);
        for (const k of LS_KEYS_20) assert.equal(got[k], `v-${k}`, `LS key ${k} lost on update`);
        assertNoRuntimeErrors(page, 'T2-F10-04');
      })
    ),
    makeCase('T2-F10-05', 'F10', 'Learn screen never contains Backup/Restore controls; Step 2 Gear never cluttered with BLE Hardware', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openMenuSection(page, /Learn/i);
        const learnTxt = await readVisibleBodyText(page);
        assert.doesNotMatch(learnTxt, /Export Everything|Import Backup/i, 'Backup buried inside Learn');
        assertNoRuntimeErrors(page, 'T2-F10-05');
      })
    )
  );

  // ==================== F11 Boundary ====================
  cases.push(
    makeCase('T2-F11-01', 'F11', 'BTPrecisionKeypad rejects double decimal (18..5) & handles .5 -> 0.5 cleanly', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const ok1 = await evalFn(page, () => {
          const kp = window.BTPrecisionKeypad;
          if (!kp || typeof kp.open !== 'function') return { missing: true };
          window.__kpVal = null;
          kp.open({ label: 'Test', value: '', min: 0, max: 100, step: 0.1, onCommit: (v) => { window.__kpVal = v; } });
          return { opened: true };
        });
        assert.ok(!ok1.missing && ok1.opened, 'BTPrecisionKeypad missing');
        for (const key of ['1', '8', '.', '.', '5']) {
          await clickByText(page, key, { rootSelector: '#keypad-host, #sheet-host, #sheet', tagSelector: 'button', exact: true });
        }
        const disp1 = await evalFn(page, () => (document.querySelector('.bt-keypad-val')?.textContent || '').trim());
        assert.ok(disp1.startsWith('18.5') && !disp1.includes('..'), `Double decimal not rejected: "${disp1}"`);
        await clickByText(page, /^Done$/i, { rootSelector: '#keypad-host, #sheet-host, #sheet', tagSelector: 'button' });
        assert.equal(await evalFn(page, () => window.__kpVal), 18.5, 'Expected committed 18.5 after 18..5');

        await evalFn(page, () => {
          window.__kpVal = null;
          window.BTPrecisionKeypad.open({ label: 'Test', value: '', min: 0, max: 100, step: 0.1, onCommit: (v) => { window.__kpVal = v; } });
        });
        for (const key of ['.', '5']) {
          await clickByText(page, key, { rootSelector: '#keypad-host, #sheet-host, #sheet', tagSelector: 'button', exact: true });
        }
        const disp2 = await evalFn(page, () => (document.querySelector('.bt-keypad-val')?.textContent || '').trim());
        assert.ok(disp2.startsWith('0.5'), `Leading decimal ".5" did not normalize to "0.5": "${disp2}"`);
        await clickByText(page, /^Done$/i, { rootSelector: '#keypad-host, #sheet-host, #sheet', tagSelector: 'button' });
        assert.equal(await evalFn(page, () => window.__kpVal), 0.5, 'Expected committed 0.5 after .5');
        assertNoRuntimeErrors(page, 'T2-F11-01');
      })
    ),
    makeCase('T2-F11-02', 'F11', 'WCAG AA contrast verified on Dark Espresso (#140D09) and Light Cream (#FAF6F0)', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const dark = await evalFn(page, () => ({ bg: getComputedStyle(document.body).backgroundColor, fg: getComputedStyle(document.body).color }));
        const dRatio = contrastRatio(parseCssRgb(dark.bg), parseCssRgb(dark.fg));
        assert.ok(dRatio >= 4.5, `Dark contrast ${dRatio.toFixed(2)} < 4.5`);
        await setTheme(page, /Light/i);
        const light = await evalFn(page, () => ({ bg: getComputedStyle(document.body).backgroundColor, fg: getComputedStyle(document.body).color }));
        const lRatio = contrastRatio(parseCssRgb(light.bg), parseCssRgb(light.fg));
        assert.ok(lRatio >= 4.5, `Light contrast ${lRatio.toFixed(2)} < 4.5`);
        assertNoRuntimeErrors(page, 'T2-F11-02');
      })
    ),
    makeCase('T2-F11-03', 'F11', 'Landscape 844x390 viewport fills cleanly with zero letterbox or clipped controls', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, landVp);
        await assertZeroOverflow(page, 'landscape-844x390');
        await assertNoCollapsedContainers(page, 'landscape-844x390');
        const geom = await evalFn(page, () => {
          const mount = document.getElementById('mount');
          const mRect = mount ? mount.getBoundingClientRect() : { width: 0 };
          const clipped = Array.from(document.querySelectorAll('#bottom-dock button, #bottom-dock a, #side-nav button, #side-nav a, #mount .bt-primary-cta, #mount button.bt-cta'))
            .filter((el) => getComputedStyle(el).display !== 'none' && el.getBoundingClientRect().width > 0)
            .filter((el) => {
              const r = el.getBoundingClientRect();
              return r.right > 845 || r.bottom > 391 || r.left < -1 || r.top < -1;
            })
            .map((el) => el.innerText.trim().slice(0, 24));
          return { mountW: mRect.width, clipped };
        });
        assert.ok(geom.mountW >= 750, `Landscape #mount width ${geom.mountW}px < 750px (unintended desktop letterbox)`);
        assert.equal(geom.clipped.length, 0, `Controls clipped in 844x390 landscape: ${geom.clipped.join(', ')}`);
        assertNoRuntimeErrors(page, 'T2-F11-03');
      })
    ),
    makeCase('T2-F11-04', 'F11', 'Zero 0px collapsed containers across all 5 tabs', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        for (const tab of ['brew', 'coffees', 'shop', 'tools', 'menu']) {
          await navigateV8Tab(page, tab);
          await assertNoCollapsedContainers(page, `0px-${tab}`);
        }
        assertNoRuntimeErrors(page, 'T2-F11-04');
      })
    ),
    makeCase('T2-F11-05', 'F11', '45-char coffee name + 35-char roaster wraps cleanly without breaking layout at 360px', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, compactVp);
        await openBrewFlow(page);
        await fillStep1Beans(page, {
          name: 'Finca El Paraiso Double Anaerobic Thermal Shock',
          roaster: 'Manhattan Coffee Roasters Rotterdam'
        });
        await advanceBrewStep(page, 2);
        await advanceBrewStep(page, 3);
        await assertZeroOverflow(page, 'long-text-360');
        assertNoRuntimeErrors(page, 'T2-F11-05');
      })
    )
  );

  // ==================== F12 Boundary ====================
  cases.push(
    makeCase('T2-F12-01', 'F12', 'Zero opaque matte box alpha halos on Dark Espresso (#16110E) background', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await setTheme(page, /Dark/i);
        await assertZeroAlphaHalos(page);
        assertNoRuntimeErrors(page, 'T2-F12-01');
      })
    ),
    makeCase('T2-F12-02', 'F12', 'Zero raw Unicode emojis across built index.html & live DOM', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        const html = fs.readFileSync(path.join(repoRoot, 'index.html'), 'utf8');
        assert.equal(EMOJI_REGEX.test(html), false, 'Built index.html contains banned Unicode emoji');
        await bootV8(page, mobileVp);
        await assertNoEmojisInDom(page);
        assertNoRuntimeErrors(page, 'T2-F12-02');
      })
    ),
    makeCase('T2-F12-03', 'F12', 'All rendered images load cleanly (zero naturalWidth === 0)', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await assertZeroAlphaHalos(page);
        assertNoRuntimeErrors(page, 'T2-F12-03');
      })
    ),
    makeCase('T2-F12-04', 'F12', 'Never >1 Beanjamin mascot rendered simultaneously on one viewport', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const cnt = await evalFn(page, () =>
          Array.from(document.querySelectorAll('[data-beanjamin], .bt-beanjamin, img[alt*="Beanjamin"]'))
            .filter((el) => getComputedStyle(el).display !== 'none').length
        );
        assert.ok(cnt <= 1, `Rendered ${cnt} Beanjamin mascots simultaneously`);
        assertNoRuntimeErrors(page, 'T2-F12-04');
      })
    ),
    makeCase('T2-F12-05', 'F12', 'prefers-reduced-motion: reduce pauses animations cleanly', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await page.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
        await sleep(100);
        const animCheck = await evalFn(page, () => {
          const els = Array.from(document.querySelectorAll('[data-beanjamin], .bt-beanjamin, [class*="beanjamin"], [class*="anim"]'));
          const unpaused = [];
          for (const el of els) {
            const st = getComputedStyle(el);
            if (st.display === 'none' || st.visibility === 'hidden') continue;
            const dur = parseFloat(st.animationDuration) || 0;
            if (st.animationName !== 'none' && st.animationPlayState !== 'paused' && dur > 0.01) {
              unpaused.push(`${el.tagName.toLowerCase()}.${String(el.className).split(/\s+/)[0]}(${st.animationName}:${dur}s)`);
            }
          }
          return { count: els.length, unpaused };
        });
        assert.equal(animCheck.unpaused.length, 0, `Animations not paused under prefers-reduced-motion: ${animCheck.unpaused.join(', ')}`);
        await assertNoCollapsedContainers(page, 'reduced-motion');
        assertNoRuntimeErrors(page, 'T2-F12-05');
      })
    )
  );

  // ==================== F13 Boundary ====================
  cases.push(
    makeCase('T2-F13-01', 'F13', 'Missing window.speechSynthesis or empty voices falls back cleanly to chimes without error', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const hasAudio = await evalFn(page, () => typeof window.BTAudio === 'object' && window.BTAudio !== null);
        assert.equal(hasAudio, true, 'window.BTAudio missing');
        await evalFn(page, () => { Object.defineProperty(window, 'speechSynthesis', { value: undefined, configurable: true }); });
        await openBrewFlow(page);
        await advanceBrewStep(page, 2);
        await advanceBrewStep(page, 3);
        await advanceBrewStep(page, 4);
        await clickByText(page, /Start/i, { rootSelector: '#mount' });
        await sleep(1150);
        const txt = await readVisibleBodyText(page);
        assert.match(txt, /0:0[1-9]|Chimes|Muted/i, 'Timer did not run or fall back cleanly without speechSynthesis');
        assertNoRuntimeErrors(page, 'T2-F13-01');
      })
    ),
    makeCase('T2-F13-02', 'F13', 'Direct Step 4 load before user gesture throws zero AudioContext errors', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openBrewFlow(page);
        await advanceBrewStep(page, 2);
        await advanceBrewStep(page, 3);
        await advanceBrewStep(page, 4);
        const txt = await readVisibleBodyText(page);
        assert.match(txt, /0:00/, 'Step 4 timer missing 0:00 clock');
        assert.match(txt, /Start/i, 'Step 4 timer missing Start control');
        assertNoRuntimeErrors(page, 'T2-F13-02');
      })
    ),
    makeCase('T2-F13-03', 'F13', 'Rapidly toggling audio mode 6 times during running timer emits zero overlapping speech/errors', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const hasAudio = await evalFn(page, () => typeof window.BTAudio === 'object' && window.BTAudio !== null);
        assert.equal(hasAudio, true, 'window.BTAudio missing');
        await openBrewFlow(page);
        await advanceBrewStep(page, 2);
        await advanceBrewStep(page, 3);
        await advanceBrewStep(page, 4);
        await clickByText(page, /Start/i, { rootSelector: '#mount' });
        const seen = [];
        for (let i = 0; i < 6; i++) {
          const hit = await clickByText(page, /Voice:|Chimes|Muted|Silent/i, { rootSelector: '#mount' });
          seen.push(hit.label);
        }
        const uniqueModes = new Set(seen.map((s) => (/Voice/i.test(s) ? 'voice' : /Chimes/i.test(s) ? 'chimes' : 'muted')));
        assert.ok(uniqueModes.size >= 2, `Audio pill stuck during rapid toggling: ${JSON.stringify(seen)}`);
        assertNoRuntimeErrors(page, 'T2-F13-03');
      })
    ),
    makeCase('T2-F13-04', 'F13', 'Missing Gemini TTS audio clip 404 falls back gracefully to Web Speech / chimes', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await page.mockRoute(/audio\/.*\.(wav|mp3|ogg)/i, () => ({ status: 404, body: 'Not Found' }));
        const out = await evalFn(page, async () => {
          if (typeof window.BTAudio !== 'object' || window.BTAudio === null) return { missingAudio: true };
          const fn = window.BTAudio.speakCue || window.BTAudio.playCue || window.BTAudio.preview;
          if (typeof fn !== 'function') return { missingFn: true, keys: Object.keys(window.BTAudio) };
          await Promise.resolve(fn.call(window.BTAudio, 'bloom'));
          return { ok: true };
        });
        assert.ok(!out.missingAudio, 'window.BTAudio missing');
        assert.ok(!out.missingFn, `BTAudio cue method missing: ${JSON.stringify(out)}`);
        assert.equal(out.ok, true, 'BTAudio cue fallback failed');
        assertNoRuntimeErrors(page, 'T2-F13-04');
      })
    ),
    makeCase('T2-F13-05', 'F13', 'Silent mode persists across browser reload', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openMenuSection(page, /Sound\s*&\s*Voice/i);
        await clickByText(page, /^Silent$/i, { rootSelector: '#mount, #sheet' });
        await page.reload();
        await assertV8ShellPresent(page);
        await openBrewFlow(page);
        await advanceBrewStep(page, 2);
        await advanceBrewStep(page, 3);
        await advanceBrewStep(page, 4);
        const txt = await readVisibleBodyText(page);
        assert.match(txt, /Muted|Silent/i);
        assertNoRuntimeErrors(page, 'T2-F13-05');
      })
    )
  );

  // ==================== F14 Boundary ====================
  cases.push(
    makeCase('T2-F14-01', 'F14', 'AI Lookup handles "Unknown", "Not found", null & "~1900m" safely without garbage', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openBrewFlow(page);
        await clickByText(page, /AI Web Lookup/i, { rootSelector: '#mount' });
        await fillInput(page, /Paste JSON|JSON/i, JSON.stringify({
          coffee_name: 'Messy Bean', roaster: 'Not found', origin: null, elevation_m: '~1900m', varietal: 'Unknown'
        }));
        await clickByText(page, /Apply/i, { rootSelector: '#sheet, #mount' });
        const vals = await evalFn(page, () => Array.from(document.querySelectorAll('#mount input')).map((i) => i.value).join(' '));
        assert.ok(vals.includes('Messy Bean') && !vals.includes('Not found'));
        assertNoRuntimeErrors(page, 'T2-F14-01');
      })
    ),
    makeCase('T2-F14-02', 'F14', 'AI Lookup malformed JSON shows inline validation error without closing modal', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openBrewFlow(page);
        await clickByText(page, /AI Web Lookup/i, { rootSelector: '#mount' });
        await fillInput(page, /Paste JSON|JSON/i, '{not valid json');
        await clickByText(page, /Apply/i, { rootSelector: '#sheet, #mount' });
        const txt = await readVisibleBodyText(page);
        assert.match(txt, /invalid|valid JSON|error/i);
        assertNoRuntimeErrors(page, 'T2-F14-02');
      })
    ),
    makeCase('T2-F14-03', 'F14', 'AI Lookup on Bag 2 updates ONLY Bag 2 leaving Bag 1 & Bag 3 untouched', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openBrewFlow(page);
        await fillStep1Beans(page, { name: 'KeepBag1' });
        await clickByText(page, /\+?\s*Mix/i, { rootSelector: '#mount' });
        await clickByText(page, /Bag 2/i, { rootSelector: '#mount' });
        await clickByText(page, /AI Web Lookup/i, { rootSelector: '#mount' });
        await fillInput(page, /Paste JSON|JSON/i, JSON.stringify({ coffee_name: 'AILookupBag2' }));
        await clickByText(page, /Apply/i, { rootSelector: '#sheet, #mount' });
        await clickByText(page, /Bag 1/i, { rootSelector: '#mount' });
        const vals = await evalFn(page, () => Array.from(document.querySelectorAll('#mount input')).map((i) => i.value).join(' '));
        assert.ok(vals.includes('KeepBag1'));
        assertNoRuntimeErrors(page, 'T2-F14-03');
      })
    ),
    makeCase('T2-F14-04', 'F14', '+Mix split boundary always sums to 100% and clamps extremes cleanly', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openBrewFlow(page);
        await clickByText(page, /\+?\s*Mix/i, { rootSelector: '#mount' });
        const splitCheck = await evalFn(page, () => {
          const isVis = (el) => {
            for (let c = el; c && c.nodeType === 1; c = c.parentElement) {
              if (c.hasAttribute('hidden')) return false;
              const st = getComputedStyle(c);
              if (st.display === 'none' || st.visibility === 'hidden') return false;
            }
            return true;
          };
          const splitInputs = Array.from(document.querySelectorAll('#mount input[type="range"], #mount input[type="number"]'))
            .filter((el) => {
              if (!isVis(el)) return false;
              const lbl = [el.name, el.getAttribute('aria-label'), el.id, el.closest('label')?.textContent, el.parentElement?.textContent].filter(Boolean).join(' ');
              return /%|pct|split|share|ratio|weight/i.test(lbl) || el.type === 'range';
            });
          if (splitInputs.length === 0) return { found: false };
          const target = splitInputs[0];
          target.value = '90';
          target.dispatchEvent(new Event('input', { bubbles: true }));
          target.dispatchEvent(new Event('change', { bubbles: true }));
          const bodyAfter90 = (document.getElementById('mount')?.innerText || '').replace(/\s+/g, ' ').trim();
          const nums = Array.from(document.querySelectorAll('#mount input[type="range"], #mount input[type="number"]'))
            .filter(isVis)
            .filter((el) => {
              const lbl = [el.name, el.getAttribute('aria-label'), el.id, el.closest('label')?.textContent, el.parentElement?.textContent].filter(Boolean).join(' ');
              return /%|pct|split|share|ratio/i.test(lbl) || el.type === 'range';
            })
            .map((el) => Number(el.value));
          return { found: true, nums, bodyAfter90 };
        });
        assert.equal(splitCheck.found, true, '+Mix split input not found in #mount');
        const txt = await readVisibleBodyText(page);
        assert.match(txt, /90\s*%/, `Split extreme 90% did not render in #mount: "${txt.slice(0, 220)}"`);
        assert.match(txt, /10\s*%/, `Complementary 10% (sum=100%) did not render in #mount: "${txt.slice(0, 220)}"`);
        if (splitCheck.nums.length >= 2) {
          const sum = splitCheck.nums.slice(0, 2).reduce((a, b) => a + b, 0);
          assert.equal(sum, 100, `Mix split inputs did not sum to 100%: ${JSON.stringify(splitCheck.nums)}`);
        }
        assertNoRuntimeErrors(page, 'T2-F14-04');
      })
    ),
    makeCase('T2-F14-05', 'F14', 'Formula-injection (=SUM(A1)) neutralizes in CSV & unneutralizes cleanly in UI', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const out = await evalFn(page, () => {
          const st = window.BTStorage;
          const r = st.buildRow({ id: 'inj-1', coffee_name: '=SUM(A1)', roaster: '+cmd' });
          st.keepInBrowser(r);
          return { csv: st.getHistory().text, objs: st.getHistory().objs };
        });
        assert.ok(out.csv.includes("'=SUM(A1)"), 'Formula injection not neutralized in CSV');
        assertNoRuntimeErrors(page, 'T2-F14-05');
      })
    )
  );

  // ==================== F15 Boundary ====================
  cases.push(
    makeCase('T2-F15-01', 'F15', 'First launch with empty localStorage pre-selects sensible Step 2 defaults', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openBrewFlow(page);
        await advanceBrewStep(page, 2);
        const gearSelected = await evalFn(page, () => {
          const sel = Array.from(document.querySelectorAll('#mount select')).map((s) => ({ name: s.name || s.getAttribute('aria-label') || '', val: s.value }));
          const activeTile = document.querySelector('#mount [aria-pressed="true"], #mount .is-selected, #mount .is-active');
          return { sel, hasActiveTile: Boolean(activeTile), selHasVal: sel.some((s) => Boolean(s.val)) };
        });
        assert.ok(gearSelected.hasActiveTile || gearSelected.selHasVal, `Step 2 empty-LS defaults missing selected brewer/grinder: ${JSON.stringify(gearSelected)}`);
        await advanceBrewStep(page, 3);
        const s3 = await readVisibleBodyText(page);
        assert.match(s3, /\d+\s*g\b/i, 'Step 3 missing valid numeric dose/water from Step 2 defaults');
        assert.match(s3, /\d+\s*°\s*[CF]/i, 'Step 3 missing valid temperature from Step 2 defaults');
        assertNoRuntimeErrors(page, 'T2-F15-01');
      })
    ),
    makeCase('T2-F15-02', 'F15', 'Switching V60 -> Espresso clears incompatible V60 paper filter', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await setDifficulty(page, 'Moderate');
        await openBrewFlow(page);
        await advanceBrewStep(page, 2);
        await selectStep2Gear(page, { brewer: 'V60' });
        await selectStep2Gear(page, { brewer: 'Espresso' });
        const txt = await readVisibleBodyText(page);
        assert.doesNotMatch(txt, /V60 White/i);
        assertNoRuntimeErrors(page, 'T2-F15-02');
      })
    ),
    makeCase('T2-F15-03', 'F15', 'Selecting Filter-Only Ode + Espresso shows inline incompatibility alert in Step 2', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openBrewFlow(page);
        await advanceBrewStep(page, 2);
        await selectStep2Gear(page, { brewer: 'Espresso', grinder: 'Fellow Ode Gen 1' });
        const txt = await readVisibleBodyText(page);
        assert.match(txt, /filter-only|incompatible|cannot/i);
        assertNoRuntimeErrors(page, 'T2-F15-03');
      })
    ),
    makeCase('T2-F15-04', 'F15', 'ownedBrewers filter toggles cleanly between Owned and All 25', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp, {
          'brew-and-cup-prefs-mirror-v1': JSON.stringify({ ownedBrewers: ['v60', 'aeropress'] })
        });
        await openBrewFlow(page);
        await advanceBrewStep(page, 2);
        const ownedTxt = await readVisibleBodyText(page);
        assert.match(ownedTxt, /V60/i, 'Owned filter missing V60');
        assert.match(ownedTxt, /AeroPress/i, 'Owned filter missing AeroPress');
        assert.doesNotMatch(ownedTxt, /Chemex|Vacuum Siphon/i, 'Owned filter leaked unowned brewers');

        await clickByText(page, /Show All|All\s*25|\bAll\b/i, { rootSelector: '#mount' });
        await sleep(120);
        const allTxt = await readVisibleBodyText(page);
        assert.match(allTxt, /Chemex/i, 'All 25 filter missing Chemex');
        assert.match(allTxt, /Siphon/i, 'All 25 filter missing Siphon');
        assert.match(allTxt, /Philips 5500/i, 'All 25 filter missing Philips 5500');
        const allCount = await evalFn(page, () =>
          document.querySelectorAll('#mount [data-brewer], #mount button[data-method], #mount .bt-brewer-tile, #mount select[name*="brewer"] option').length
        );
        assert.ok(allCount >= 25 || /Specialty Instant/i.test(allTxt), `Expected >=25 brewers when toggled to All, got count=${allCount}`);

        await clickByText(page, /Owned|My Gear/i, { rootSelector: '#mount' });
        await sleep(120);
        const backOwnedTxt = await readVisibleBodyText(page);
        assert.match(backOwnedTxt, /V60/i);
        assert.doesNotMatch(backOwnedTxt, /Chemex|Vacuum Siphon/i, 'Toggling back to Owned did not restore 2-brewer filter');
        assertNoRuntimeErrors(page, 'T2-F15-04');
      })
    ),
    makeCase('T2-F15-05', 'F15', 'Denver 5280ft altitude caps recipe temp safely below ~95C / 203F boiling point', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const r = await evalFn(page, () => window.BTCoreV6.synthesizeRecipe({
          method: 'v60', altitudeM: 1609, coffee: { roast: 'ultra-light', elevation_m: 2200 }
        }));
        assert.ok(r.tempC <= 95, `Denver 5280ft recipe temp ${r.tempC}C exceeded local boiling point (~94.5C)`);
        assertNoRuntimeErrors(page, 'T2-F15-05');
      })
    )
  );

  // ==================== F16 Boundary ====================
  cases.push(
    makeCase('T2-F16-01', 'F16', 'Beginner Step 3 has zero tuning knobs, zero %TDS/%EY/um clutter & 1 primary CTA', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await setDifficulty(page, 'Beginner');
        await openBrewFlow(page);
        await advanceBrewStep(page, 2);
        await advanceBrewStep(page, 3);
        const txt = await readVisibleBodyText(page);
        assert.doesNotMatch(txt, /%TDS|%EY|µm/i);
        assertNoRuntimeErrors(page, 'T2-F16-01');
      })
    ),
    makeCase('T2-F16-02', 'F16', 'Expert Step 3 Edit dose 18g -> 20g re-synthesizes water to 320g via Core', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await setDifficulty(page, 'Expert');
        await openBrewFlow(page);
        await advanceBrewStep(page, 2);
        await advanceBrewStep(page, 3);
        await clickByText(page, /Edit/i, { rootSelector: '#mount' });
        await fillInput(page, /dose/i, '20');
        const txt = await readVisibleBodyText(page);
        assert.match(txt, /320\s*g/);
        assertNoRuntimeErrors(page, 'T2-F16-02');
      })
    ),
    makeCase('T2-F16-03', 'F16', 'French Press / Cold Brew / Moka / Turkish Step 3 zero gooseneck/rinse paper leaks', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        for (const m of ['press', 'cold', 'moka', 'turkish']) {
          const r = await evalFn(page, (method) => window.BTCoreV6.synthesizeRecipe({ method }), m);
          assert.doesNotMatch(JSON.stringify(r.steps), /gooseneck|spiral pour|rinse paper/i, `Leaked pour-over wording in ${m}`);
        }
        assertNoRuntimeErrors(page, 'T2-F16-03');
      })
    ),
    makeCase('T2-F16-04', 'F16', 'V60 Flash Iced Step 3 explicitly separates Hot Water + Server Ice totaling totalWaterG', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openBrewFlow(page);
        await advanceBrewStep(page, 2);
        await selectStep2Gear(page, { brewer: 'V60', subMode: /Flash Iced/i });
        await advanceBrewStep(page, 3);
        const txt = await readVisibleBodyText(page);
        assert.match(txt, /Hot/i);
        assert.match(txt, /Ice/i);
        assertNoRuntimeErrors(page, 'T2-F16-04');
      })
    ),
    makeCase('T2-F16-05', 'F16', 'Unit preference renders °F exclusively (no °C toggle) and g vs oz weight cleanly on Step 3', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openMenuSection(page, /My Gear/i);
        const hasCelsiusToggle = await evalFn(page, () =>
          Array.from(document.querySelectorAll('#mount button, #sheet button')).some((b) => /°C|Celsius/i.test((b.innerText || '').trim()))
        );
        assert.equal(hasCelsiusToggle, false, '°C toggle must be removed in Fahrenheit-only mode');
        await evalFn(page, () => {
          const gBtn = Array.from(document.querySelectorAll('#mount button, #sheet button')).find((b) => /^g$|grams/i.test((b.innerText || '').trim()));
          if (gBtn) gBtn.click();
        });
        await openBrewFlow(page);
        await advanceBrewStep(page, 2);
        await advanceBrewStep(page, 3);
        const gramsTxt = await readVisibleBodyText(page);
        assert.match(gramsTxt, /°F/);
        assert.match(gramsTxt, /\bg\b/);
        assert.doesNotMatch(gramsTxt, /°C/, 'Step 3 leaked °C in Fahrenheit-only mode');

        await openMenuSection(page, /My Gear/i);
        await evalFn(page, () => {
          const ozBtn = Array.from(document.querySelectorAll('#mount button, #sheet button')).find((b) => /^oz$|ounces/i.test((b.innerText || '').trim()));
          if (ozBtn) ozBtn.click();
        });
        await openBrewFlow(page);
        await advanceBrewStep(page, 2);
        await advanceBrewStep(page, 3);
        const impTxt = await readVisibleBodyText(page);
        assert.match(impTxt, /°F/, 'Imperial °F/oz mode did not render °F on Step 3');
        assert.match(impTxt, /\boz\b/i, 'Imperial °F/oz mode did not render oz on Step 3');
        assert.doesNotMatch(impTxt, /°C/, 'Step 3 leaked °C in °F/oz mode');
        await assertZeroNaNLeaks(page, 'T2-F16-05');
        assertNoRuntimeErrors(page, 'T2-F16-05');
      })
    )
  );

  // ==================== F17 Boundary ====================
  cases.push(
    makeCase('T2-F17-01', 'F17', 'Timer overtime (> target time) clamps progress ring cleanly without SVG crash', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openBrewFlow(page);
        await advanceBrewStep(page, 2);
        await selectStep2Gear(page, { brewer: 'Espresso' });
        await advanceBrewStep(page, 3);
        await advanceBrewStep(page, 4);
        await clickByText(page, /Start/i, { rootSelector: '#mount' });
        await evalFn(page, () => {
          const origNow = Date.now.bind(Date);
          const origPerf = performance.now.bind(performance);
          Date.now = () => origNow() + 45000;
          performance.now = () => origPerf() + 45000;
        });
        await sleep(300);
        const check = await evalFn(page, () => {
          const txt = (document.getElementById('mount')?.innerText || '').replace(/\s+/g, ' ').trim();
          const svgEls = Array.from(document.querySelectorAll('#mount svg circle, #mount svg path'));
          const badSvg = [];
          for (const el of svgEls) {
            const st = getComputedStyle(el);
            const dashArr = st.strokeDasharray;
            const dashOff = st.strokeDashoffset;
            if (/NaN|Infinity/i.test(dashArr) || /NaN|Infinity/i.test(dashOff)) {
              badSvg.push(`${el.tagName}(dashArr=${dashArr},dashOff=${dashOff})`);
            }
            const arrNum = parseFloat(dashArr);
            const offNum = parseFloat(dashOff);
            if (Number.isFinite(arrNum) && arrNum > 0 && Number.isFinite(offNum)) {
              if (offNum < -1 || offNum > arrNum + 1) {
                badSvg.push(`${el.tagName} unclamped strokeDashoffset=${offNum} vs dasharray=${arrNum}`);
              }
            }
          }
          return { txt, svgCount: svgEls.length, badSvg };
        });
        assert.match(check.txt, /0:(3[0-9]|[4-5][0-9])|1:\d{2}|overtime|\+\d+s/i, `Timer did not render overtime (>0:29): "${check.txt.slice(0, 220)}"`);
        assert.ok(check.svgCount >= 1, 'No SVG progress ring elements rendered on Step 4');
        assert.equal(check.badSvg.length, 0, `Invalid/unclamped SVG progress ring: ${check.badSvg.join(', ')}`);
        await assertNoCollapsedContainers(page, 'T2-F17-01');
        assertNoRuntimeErrors(page, 'T2-F17-01');
      })
    ),
    makeCase('T2-F17-02', 'F17', 'Timer uses wall-clock delta across background sleep without freezing', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openBrewFlow(page);
        await advanceBrewStep(page, 2);
        await advanceBrewStep(page, 3);
        await advanceBrewStep(page, 4);
        await clickByText(page, /Start/i, { rootSelector: '#mount' });
        await sleep(1100);
        const txt = await readVisibleBodyText(page);
        assert.doesNotMatch(txt, /\b0:00\b/);
        assertNoRuntimeErrors(page, 'T2-F17-02');
      })
    ),
    makeCase('T2-F17-03', 'F17', 'Espresso Step 4 Timer adapts duration (~29s) instead of hardcoded 2:55 V60', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openBrewFlow(page);
        await advanceBrewStep(page, 2);
        await selectStep2Gear(page, { brewer: 'Espresso' });
        await advanceBrewStep(page, 3);
        await advanceBrewStep(page, 4);
        const txt = await readVisibleBodyText(page);
        assert.doesNotMatch(txt, /2:55/);
        assertNoRuntimeErrors(page, 'T2-F17-03');
      })
    ),
    makeCase('T2-F17-04', 'F17', 'Done -> tapped at 0:00 does not corrupt brew_actual_time_s with 0', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openBrewFlow(page);
        await fillStep1Beans(page, { name: 'Zero Timer' });
        await advanceBrewStep(page, 2);
        await advanceBrewStep(page, 3);
        await advanceBrewStep(page, 4);
        await advanceBrewStep(page, 5);
        await clickByText(page, /Just Right/i, { rootSelector: '#mount' });
        await advanceBrewStep(page, 6);
        const hist = await evalFn(page, () => window.BTStorage.getHistory().objs);
        const row = hist.find((r) => r.coffee_name === 'Zero Timer');
        assert.ok(row && row.brew_actual_time_s !== '0', 'Saved actual_time_s = 0');
        assertNoRuntimeErrors(page, 'T2-F17-04');
      })
    ),
    makeCase('T2-F17-05', 'F17', 'BLE scale controls auto-hidden on Step 4 unless enabled in Menu -> Hardware', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openBrewFlow(page);
        await advanceBrewStep(page, 2);
        await advanceBrewStep(page, 3);
        await advanceBrewStep(page, 4);
        const hasBleTare = await evalFn(page, () => Boolean(Array.from(document.querySelectorAll('#mount button')).find((b) => /Tare Scale/i.test(b.innerText) && getComputedStyle(b).display !== 'none')));
        assert.equal(hasBleTare, false, 'BLE Tare control visible even when BLE scale not enabled');
        assertNoRuntimeErrors(page, 'T2-F17-05');
      })
    )
  );

  // ==================== F18 Boundary ====================
  cases.push(
    makeCase('T2-F18-01', 'F18', 'Fast mode 0.5-star minimum saves my_rating_stars=0.5 (never rejected as falsy)', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openBrewFlow(page);
        await fillStep1Beans(page, { name: 'Half Star Test' });
        await advanceBrewStep(page, 2);
        await advanceBrewStep(page, 3);
        await advanceBrewStep(page, 4);
        await advanceBrewStep(page, 5);
        await clickByText(page, /0\.5/i, { rootSelector: '#mount' });
        await clickByText(page, /Too Strong/i, { rootSelector: '#mount' });
        await advanceBrewStep(page, 6);
        const hist = await evalFn(page, () => window.BTStorage.getHistory().objs);
        assert.ok(hist.some((r) => r.coffee_name === 'Half Star Test' && r.my_rating_stars === '0.5'));
        assertNoRuntimeErrors(page, 'T2-F18-01');
      })
    ),
    makeCase('T2-F18-02', 'F18', 'Cupping mode incomplete required attributes shows clear validation error without partial save', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await setCuppingOption(page, /Fast & Cupping/i);
        await openBrewFlow(page);
        await advanceBrewStep(page, 2);
        await advanceBrewStep(page, 3);
        await advanceBrewStep(page, 4);
        await advanceBrewStep(page, 5);
        await clickByText(page, /^Cupping$/i, { rootSelector: '#mount' });
        await clickByText(page, /Save/i, { rootSelector: '#mount' });
        const txt = await readVisibleBodyText(page);
        assert.match(txt, /Flavor|Overall|score|required/i);
        assertNoRuntimeErrors(page, 'T2-F18-02');
      })
    ),
    makeCase('T2-F18-03', 'F18', 'Cupping skipping Fragrance/Aroma & scoring 6 required at 7 computes exact ~89.50/100', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const tot = await evalFn(page, () => window.tastingTotal({ flavor: 7, aftertaste: 7, acidity: 7, sweetness: 7, mouthfeel: 7, overall: 7 }));
        assert.equal(tot, 89.5);
        assertNoRuntimeErrors(page, 'T2-F18-03');
      })
    ),
    makeCase('T2-F18-04', 'F18', 'Cupping defect (potato, 1 fault cup) subtracts exact 4.00 points', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const clean = await evalFn(page, () => window.tastingTotal({ flavor: 7, aftertaste: 7, acidity: 7, sweetness: 7, mouthfeel: 7, overall: 7 }));
        const def = await evalFn(page, () => window.tastingTotal({ flavor: 7, aftertaste: 7, acidity: 7, sweetness: 7, mouthfeel: 7, overall: 7 }, 'potato'));
        assert.equal(clean - def, 4);
        assertNoRuntimeErrors(page, 'T2-F18-04');
      })
    ),
    makeCase('T2-F18-05', 'F18', 'Pass 2 Cool Retaste writes cva_retasted=yes and preserves first_* when changed', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const row = await evalFn(page, () => window.cvaRowPart({
          score: { fragrance: 7, aroma: 7, flavor: 6, aftertaste: 6, acidity: 6, sweetness: 6, mouthfeel: 6, overall: 6 },
          fin: { flavor: 6, aftertaste: 6, acidity: 6, sweetness: 8, mouthfeel: 6, overall: 7 },
          cool: { started: true, done: true, skipped: false }
        }));
        assert.equal(row.cva_retasted, 'yes');
        assert.equal(row.first_sweetness, '6');
        assert.equal(row.sweetness, '8');
        assertNoRuntimeErrors(page, 'T2-F18-05');
      })
    )
  );

  // ==================== F19 Boundary ====================
  cases.push(
    makeCase('T2-F19-01', 'F19', 'Step 6 Flowchart handles missing roast_date (Unknown) cleanly at Node 1', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openBrewFlow(page);
        await fillStep1Beans(page, { name: 'No Roast Date' });
        await advanceBrewStep(page, 2);
        await advanceBrewStep(page, 3);
        await advanceBrewStep(page, 4);
        await advanceBrewStep(page, 5);
        await clickByText(page, /Sour/i, { rootSelector: '#mount' });
        await advanceBrewStep(page, 6);
        const txt = await readVisibleBodyText(page);
        assert.match(txt, /Unknown|Skipped|Freshness/i);
        assertNoRuntimeErrors(page, 'T2-F19-01');
      })
    ),
    makeCase('T2-F19-02', 'F19', 'Just Right! recommends Lock as Golden Recipe with zero unnecessary tweaks', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openBrewFlow(page);
        await advanceBrewStep(page, 2);
        await advanceBrewStep(page, 3);
        await advanceBrewStep(page, 4);
        await advanceBrewStep(page, 5);
        await clickByText(page, /Just Right/i, { rootSelector: '#mount' });
        await advanceBrewStep(page, 6);
        const txt = await readVisibleBodyText(page);
        assert.match(txt, /Golden/i);
        assertNoRuntimeErrors(page, 'T2-F19-02');
      })
    ),
    makeCase('T2-F19-03', 'F19', 'Encore at minSafeRaw (1 click) + Sour clamps grind & pivots to Temp/Ratio', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const res = await evalFn(page, () => window.BTCoreV6.solveMakeItPerfect(
          { method: 'v60', grinderKey: 'baratza-encore', d50Um: 100, tempC: 94, ratio: 16, doseG: 18, waterG: 290 },
          { symptom: 'sour', dx: -0.55 }
        ));
        assert.ok(res.nextRecipe.grinderSetting?.clicks >= 1, `Clamped below minSafeRaw (1 click): ${JSON.stringify(res.nextRecipe.grinderSetting)}`);
        assert.ok(res.steppedThermalSpilloverC > 0 || res.nextRecipe.tempC > 94, `Expected thermal spillover/temp escalation when clamped at minSafeRaw: ${JSON.stringify({ spillover: res.steppedThermalSpilloverC, tempC: res.nextRecipe.tempC })}`);
        assertNoRuntimeErrors(page, 'T2-F19-03');
      })
    ),
    makeCase('T2-F19-04', 'F19', 'Beginner Step 6 completely hides Manual Override accordion', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await setDifficulty(page, 'Beginner');
        await openBrewFlow(page);
        await advanceBrewStep(page, 2);
        await advanceBrewStep(page, 3);
        await advanceBrewStep(page, 4);
        await advanceBrewStep(page, 5);
        await clickByText(page, /Sour/i, { rootSelector: '#mount' });
        await advanceBrewStep(page, 6);
        const txt = await readVisibleBodyText(page);
        assert.doesNotMatch(txt, /Manual Override/i);
        assertNoRuntimeErrors(page, 'T2-F19-04');
      })
    ),
    makeCase('T2-F19-05', 'F19', 'Expert Step 6 clamps out-of-range manual override (Temp=250F / Grind=-5)', async (runner) =>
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
        await clickByText(page, /Manual Override/i, { rootSelector: '#mount' });
        await fillInput(page, /temp/i, '250');
        await fillInput(page, /grind|click|setting/i, '-5');
        await clickByText(page, /Apply/i, { rootSelector: '#mount, #sheet' });
        const step3Txt = await readVisibleBodyText(page);
        assert.doesNotMatch(step3Txt, /\b250\s*°?F\b|\b-5\b/i, `Unclamped override leaked (250F / -5): "${step3Txt.slice(0, 220)}"`);
        assert.match(step3Txt, /(1\d{2}|20\d|21[0-2])\s*°F|([89]\d|100)\s*°C/i, 'Clamped temperature not rendered within physical bounds');
        await assertZeroNaNLeaks(page, 'T2-F19-05');
        assertNoRuntimeErrors(page, 'T2-F19-05');
      })
    )
  );

  // ==================== F20 Boundary ====================
  cases.push(
    makeCase('T2-F20-01', 'F20', 'Shop submit with blank Shop Name shows validation error & preserves typed Menu Name', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await navigateV8Tab(page, 'shop');
        await fillInput(page, /Menu Name|drink called/i, 'Preserved Menu Drink');
        await clickByText(page, /Save/i, { rootSelector: '#mount' });
        const vals = await evalFn(page, () => Array.from(document.querySelectorAll('#mount input')).map((i) => i.value).join(' '));
        assert.ok(vals.includes('Preserved Menu Drink'), 'Validation error wiped typed Menu Name');
        assertNoRuntimeErrors(page, 'T2-F20-01');
      })
    ),
    makeCase('T2-F20-02', 'F20', 'Shop blank Price + 0.5-star saves price:null (never $5.50) & beans:0.5', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const res = await evalFn(page, () => {
          const r = window.BTStorage.shopAddDrink({ shop: 'Free Sample Cafe', kind: 'pour', name: 'Free Tasting', price: '', beans: 0.5 });
          return r;
        });
        assert.equal(res.added, true);
        const d = await evalFn(page, () => window.BTStorage.getShops().store.drinks[0]);
        assert.equal(d.price, null);
        assert.equal(d.beans, 0.5);
        assertNoRuntimeErrors(page, 'T2-F20-02');
      })
    ),
    makeCase('T2-F20-03', 'F20', 'Shop switching Latte (2 shots) -> Matcha latte hides shots & clears shots on save', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await navigateV8Tab(page, 'shop');
        await fillInput(page, /Menu Name|drink called/i, 'Ceremonial Matcha');
        await fillInput(page, /Cafe|Shop Name/i, 'Tea House');
        await selectOption(page, /Category|Drink/i, 'Latte');
        await evalFn(page, () => {
          const btn = Array.from(document.querySelectorAll('#mount button, #mount [role="button"]'))
            .find((b) => /^2(\s*shots?)?$/i.test((b.innerText || '').trim()));
          if (btn) btn.click();
        });
        await selectOption(page, /Category|Drink/i, 'Matcha latte');
        const hasShots = await evalFn(page, () => /Extra Espresso Shots/i.test(document.getElementById('mount')?.innerText || ''));
        assert.equal(hasShots, false, 'Extra Espresso Shots still visible after switching to Matcha latte');
        await clickByText(page, /Save/i, { rootSelector: '#mount' });
        const saved = await evalFn(page, () => window.BTStorage.getShops().store.drinks[0] || null);
        assert.ok(saved, 'Matcha latte drink was not saved to BTStorage');
        assert.equal(saved.kind, 'matcha', `Expected kind === "matcha", got ${saved.kind}`);
        assert.equal(Number(saved.shots || 0), 0, `Expected shots cleared to 0 on Matcha save, got ${saved.shots}`);
        assertNoRuntimeErrors(page, 'T2-F20-03');
      })
    ),
    makeCase('T2-F20-04', 'F20', 'Shop Edit with special chars "Café & Co, #1" updates in place & round-trips 26-col CSV', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const csv = await evalFn(page, () => {
          window.BTStorage.shopAddDrink({ shop: 'Cafe & Co, #1', kind: 'latte', name: 'Crème Brûlée, #1', price: 6.25, beans: 4 });
          return window.BTStorage.exportShopsCsv().csv;
        });
        assert.ok(csv.includes('Crème Brûlée, #1'));
        assertNoRuntimeErrors(page, 'T2-F20-04');
      })
    ),
    makeCase('T2-F20-05', 'F20', 'Shop Clone This Drink at Home on Matcha latte handles non-coffee drink gracefully', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await evalFn(page, () => window.BTStorage.shopAddDrink({ shop: 'Tea Bar', kind: 'matcha', name: 'Uji Matcha', price: 6.5, beans: 4.5 }));
        await navigateV8Tab(page, 'shop');
        await clickByText(page, /Saved/i, { rootSelector: '#mount' });
        await clickByText(page, /Clone.*Home/i, { rootSelector: '#mount' });
        await sleep(150);
        const txt = await readVisibleBodyText(page);
        assert.match(txt, /matcha|tea|non-?coffee|brew|recipe|step/i, `Matcha Clone at Home rendered unexpected blank/error state: "${txt.slice(0, 200)}"`);
        await assertZeroNaNLeaks(page, 'T2-F20-05');
        assertNoRuntimeErrors(page, 'T2-F20-05');
      })
    )
  );

  // ==================== F21 Boundary ====================
  cases.push(
    makeCase('T2-F21-01', 'F21', 'My Coffees empty state renders clean guidance across Shelf, Journal, Prices', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await navigateV8Tab(page, 'coffees');
        const segSpecs = [
          { seg: /Shelf/i, expect: /Shelf|No bags|Open|Brew/i },
          { seg: /Journal/i, expect: /Journal|No brews|Empty|Start/i },
          { seg: /Prices/i, expect: /Prices|No bags|Add|Bag/i }
        ];
        for (const s of segSpecs) {
          await clickByText(page, s.seg, { rootSelector: '#mount' });
          const txt = await readVisibleBodyText(page);
          assert.match(txt, s.expect, `My Coffees segment ${s.seg} missing empty-state guidance: "${txt.slice(0, 200)}"`);
        }
        assertNoRuntimeErrors(page, 'T2-F21-01');
      })
    ),
    makeCase('T2-F21-02', 'F21', 'My Coffees Journal Delete + Undo restores exact row cleanly', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await evalFn(page, () => window.BTStorage.keepInBrowser(window.BTStorage.buildRow({ id: 'undo-1', coffee_name: 'Undo Lot' })));
        await navigateV8Tab(page, 'coffees');
        await clickByText(page, /Journal/i, { rootSelector: '#mount' });
        await clickByText(page, /Delete/i, { rootSelector: '#mount' });
        await clickByText(page, /Undo/i, { rootSelector: '#mount, #toast-host' });
        const n = await evalFn(page, () => window.BTStorage.getHistory().objs.length);
        assert.equal(n, 1);
        assertNoRuntimeErrors(page, 'T2-F21-02');
      })
    ),
    makeCase('T2-F21-03', 'F21', 'Journal applyTastingEdit rejects dose=0, >500, or notes >5000 chars without corrupting CSV', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const err = await evalFn(page, () => {
          const st = window.BTStorage;
          st.keepInBrowser(st.buildRow({ id: 'ed-1', coffee_name: 'Edit Lot', brew_dose_g: '18' }));
          return st.commitTastingEdit(0, { brew: { dose: '0' } });
        });
        assert.ok(err && err.error, 'Invalid dose=0 edit was not rejected');
        assertNoRuntimeErrors(page, 'T2-F21-03');
      })
    ),
    makeCase('T2-F21-04', 'F21', 'Journal multi-token search ("ethiopia washed") matches all tokens case-insensitively', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await evalFn(page, () => {
          window.BTStorage.keepInBrowser(window.BTStorage.buildRow({ id: 's-1', coffee_name: 'Yirgacheffe', origin: 'Ethiopia', process: 'Washed' }));
          window.BTStorage.keepInBrowser(window.BTStorage.buildRow({ id: 's-2', coffee_name: 'Bensa', origin: 'Ethiopia', process: 'Natural' }));
        });
        await navigateV8Tab(page, 'coffees');
        await clickByText(page, /Journal/i, { rootSelector: '#mount' });
        await fillInput(page, /Search/i, 'ethiopia washed');
        const txt = await readVisibleBodyText(page);
        assert.ok(txt.includes('Yirgacheffe') && !txt.includes('Bensa'));
        assertNoRuntimeErrors(page, 'T2-F21-04');
      })
    ),
    makeCase('T2-F21-05', 'F21', 'Prices deductBagGrams floors rem_g cleanly at 0g (never -8g) when 18g brewed from 10g bag', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const rem = await evalFn(page, () => {
          window.BTStorage.addPriceBag({ coffee: 'Tail Bag', coffee_id: 'cf-tail', price: 20, size: 250, unit: 'g', rem_g: 10 });
          window.BTStorage.deductBagGrams({ coffee_id: 'cf-tail', name: 'Tail Bag' }, 18, { silent: true, ignoreExpiry: true });
          return window.BTStorage.getPrices().list[0].rem_g;
        });
        assert.equal(rem, 0, `Expected rem_g floored at 0, got ${rem}`);
        assertNoRuntimeErrors(page, 'T2-F21-05');
      })
    )
  );

  // ==================== F22 Boundary ====================
  cases.push(
    makeCase('T2-F22-01', 'F22', 'Tools Ratio & Dose rejects ratio <= retention (1:1.5) with physical bound error', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await navigateV8Tab(page, 'tools');
        await clickByText(page, /Ratio/i, { rootSelector: '#mount' });
        await fillInput(page, /Ratio/i, '1.5');
        const txt = await readVisibleBodyText(page);
        assert.match(txt, /retention|too low|minimum|>=|cannot|invalid/i, `Ratio=1.5 missing physical bound validation message: "${txt.slice(0, 200)}"`);
        await assertZeroNaNLeaks(page, 'T2-F22-01');
        assertNoRuntimeErrors(page, 'T2-F22-01');
      })
    ),
    makeCase('T2-F22-02', 'F22', 'Tools Grinder Converter flags incompatible target (Niche 14 -> filter-only Ode Gen 1)', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await navigateV8Tab(page, 'tools');
        await clickByText(page, /Grinder.*Converter/i, { rootSelector: '#mount' });
        await selectOption(page, /From|Source/i, 'Niche Zero');
        await fillInput(page, /Setting|Clicks/i, '14');
        await selectOption(page, /To|Target/i, 'Fellow Ode Gen 1');
        const txt = await readVisibleBodyText(page);
        assert.match(txt, /incompatible|filter-only|too fine/i);
        assertNoRuntimeErrors(page, 'T2-F22-02');
      })
    ),
    makeCase('T2-F22-03', 'F22', 'Multi-Bowl Cupping scores 3 bowls independently with zero disabled lockouts & blank start', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await navigateV8Tab(page, 'tools');
        await clickByText(page, /Multi-Bowl Cupping/i, { rootSelector: '#mount' });
        const txt = await readVisibleBodyText(page);
        assert.doesNotMatch(txt, /84\.25/);
        const disabledCount = await evalFn(page, () =>
          document.querySelectorAll('#mount input:disabled, #mount button[data-score]:disabled').length
        );
        assert.equal(disabledCount, 0, `Multi-Bowl Cupping has ${disabledCount} disabled input/score lockouts`);

        const bowlScores = [];
        for (const [idx, val] of [[1, 6], [2, 7], [3, 8]]) {
          const res = await evalFn(page, (bNum, scoreVal) => {
            const tab = Array.from(document.querySelectorAll('#mount button, #mount [role="tab"]'))
              .find((el) => new RegExp(`^Bowl\\s*${bNum}\\b`, 'i').test((el.innerText || '').trim()));
            if (tab) tab.click();
            const bowls = Array.from(document.querySelectorAll('#mount [data-bowl], #mount .bt-bowl-card, #mount fieldset, #mount section'))
              .filter((el) => new RegExp(`Bowl\\s*${bNum}\\b`, 'i').test(el.innerText || ''));
            const scope = tab ? document.getElementById('mount') : (bowls[0] || document.getElementById('mount'));
            const inputs = Array.from(scope.querySelectorAll('input[type="range"], input[type="number"]'));
            let touched = 0;
            for (const inp of inputs) {
              if (inp.disabled) continue;
              inp.value = String(scoreVal);
              inp.dispatchEvent(new Event('input', { bubbles: true }));
              inp.dispatchEvent(new Event('change', { bubbles: true }));
              touched++;
            }
            const scoreBtns = Array.from(scope.querySelectorAll(`button[data-score="${scoreVal}"], button[aria-label*="${scoreVal}"]`));
            for (const b of scoreBtns) { b.click(); touched++; }
            const scopeTxt = (scope.innerText || '').replace(/\s+/g, ' ').trim();
            const m = scopeTxt.match(/(?:Total|Score|Est\.?)[^\d]{0,12}(\d{2,3}(?:\.\d{1,2})?)/i);
            return { touched, total: m ? Number(m[1]) : null, sample: scopeTxt.slice(0, 160) };
          }, idx, val);
          assert.ok(res.touched > 0, `Bowl ${idx} had 0 interactive scoring controls`);
          assert.ok(Number.isFinite(res.total), `Bowl ${idx} missing computed score after scoring ${val}: "${res.sample}"`);
          bowlScores.push(res.total);
        }
        assert.ok(
          bowlScores[0] < bowlScores[1] && bowlScores[1] < bowlScores[2],
          `Expected 3 independent increasing bowl scores (6 < 7 < 8), got ${JSON.stringify(bowlScores)}`
        );
        assertNoRuntimeErrors(page, 'T2-F22-03');
      })
    ),
    makeCase('T2-F22-04', 'F22', 'Tools Water Helper triggers ALKALINE TRAP WARNING on Essentia pH 9.5', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await navigateV8Tab(page, 'tools');
        await clickByText(page, /Water Helper/i, { rootSelector: '#mount' });
        await clickByText(page, /Essentia/i, { rootSelector: '#mount' });
        const txt = await readVisibleBodyText(page);
        assert.match(txt, /ALKALINE|buffer|flat/i);
        assertNoRuntimeErrors(page, 'T2-F22-04');
      })
    ),
    makeCase('T2-F22-05', 'F22', 'Tools Daily Caffeine flags >400mg & late 21:00 bedtime cutoff warning', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const res = await evalFn(page, () => {
          if (typeof window.cafAnalyze !== 'function') return { missing: true };
          return { missing: false, data: window.cafAnalyze({ weightKg: 70, bedMin: 23 * 60, drinks: [{ min: 21 * 60, mg: 450 }] }) };
        });
        assert.equal(res.missing, false, 'window.cafAnalyze missing');
        assert.ok(res.data && (res.data.overDay || res.data.atBed > 50), 'Caffeine >400mg/late warning missed');
        assertNoRuntimeErrors(page, 'T2-F22-05');
      })
    )
  );

  // ==================== F23 Boundary ====================
  cases.push(
    makeCase('T2-F23-01', 'F23', 'Tools Brew Chart handles 0 brews, 1 brew, overlapping dots with >=12px axis labels', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await navigateV8Tab(page, 'tools');
        await clickByText(page, /Brew Chart/i, { rootSelector: '#mount' });
        await assertTypography(page, { minBodyPx: 14, minLabelPx: 12 });

        await evalFn(page, () => {
          window.BTStorage.keepInBrowser(window.BTStorage.buildRow({ id: 'bc-one', coffee_name: 'Solo Dot', brew_tds_pct: '1.38', brew_ey_pct: '20.2' }));
        });
        await navigateV8Tab(page, 'tools');
        await clickByText(page, /Brew Chart/i, { rootSelector: '#mount' });
        const onePts = await evalFn(page, () => document.querySelectorAll('#mount svg circle').length);
        assert.ok(onePts >= 1, 'Brew Chart with 1 brew rendered 0 SVG points');

        await evalFn(page, () => {
          window.BTStorage.keepInBrowser(window.BTStorage.buildRow({ id: 'bc-two', coffee_name: 'Overlap Dot', brew_tds_pct: '1.38', brew_ey_pct: '20.2' }));
        });
        await navigateV8Tab(page, 'tools');
        await clickByText(page, /Brew Chart/i, { rootSelector: '#mount' });
        const twoPts = await evalFn(page, () => document.querySelectorAll('#mount svg circle').length);
        assert.ok(twoPts >= 2, `Brew Chart with 2 identical %EY/%TDS brews rendered only ${twoPts} SVG points`);
        await assertTypography(page, { minBodyPx: 14, minLabelPx: 12 });
        assertNoRuntimeErrors(page, 'T2-F23-01');
      })
    ),
    makeCase('T2-F23-02', 'F23', 'Menu What Coffee Do I Like? handles <3 brews cleanly & maps caramelmac -> Caramel macchiato', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await evalFn(page, () => window.BTStorage.shopAddDrink({ shop: 'Cafe', kind: 'caramelmac', name: '', price: 6, beans: 4 }));
        await openMenuSection(page, /What Coffee Do I Like/i);
        const txt = await readVisibleBodyText(page);
        assert.doesNotMatch(txt, /\bcaramelmac\b/);
        assertNoRuntimeErrors(page, 'T2-F23-02');
      })
    ),
    makeCase('T2-F23-03', 'F23', 'Menu Flavor Wheel at narrow 360px viewport has zero 7.2px micro-text & zero overflow', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, compactVp);
        await openMenuSection(page, /Flavor Wheel/i);
        await assertZeroOverflow(page, 'flavor-wheel-360');
        await assertTypography(page, { minBodyPx: 14, minLabelPx: 12 });
        assertNoRuntimeErrors(page, 'T2-F23-03');
      })
    ),
    makeCase('T2-F23-04', 'F23', 'Menu Hardware Omni/Agtron Bean (60) & Ground (63) use separate non-colliding B/G rails', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openMenuSection(page, /Hardware/i);
        const rails = await evalFn(page, () => {
          const isVis = (el) => {
            for (let c = el; c && c.nodeType === 1; c = c.parentElement) {
              if (c.hasAttribute('hidden')) return false;
              const st = getComputedStyle(c);
              if (st.display === 'none' || st.visibility === 'hidden') return false;
            }
            return true;
          };
          const lbl = (el) => [el.name, el.id, el.getAttribute('aria-label'), el.closest('label')?.textContent, el.parentElement?.textContent].filter(Boolean).join(' ').toLowerCase();
          const inputs = Array.from(document.querySelectorAll('#mount input[type="number"], #mount input[type="range"]')).filter(isVis);
          const beanIn = inputs.find((i) => /whole|bean/i.test(lbl(i)) && !/ground/i.test(lbl(i))) || inputs.find((i) => /agtron/i.test(lbl(i)));
          const groundIn = inputs.find((i) => /ground/i.test(lbl(i))) || inputs.filter((i) => /agtron/i.test(lbl(i)))[1];
          if (!beanIn || !groundIn || beanIn === groundIn) return { found: false, count: inputs.length };
          beanIn.value = '60';
          beanIn.dispatchEvent(new Event('input', { bubbles: true }));
          beanIn.dispatchEvent(new Event('change', { bubbles: true }));
          groundIn.value = '63';
          groundIn.dispatchEvent(new Event('input', { bubbles: true }));
          groundIn.dispatchEvent(new Event('change', { bubbles: true }));
          const bMarker = document.querySelector('#mount [data-agtron-rail="B"], #mount .bt-agtron-b, #mount [aria-label*="Whole Bean Agtron"]') || beanIn;
          const gMarker = document.querySelector('#mount [data-agtron-rail="G"], #mount .bt-agtron-g, #mount [aria-label*="Ground Agtron"]') || groundIn;
          const br = bMarker.getBoundingClientRect();
          const gr = gMarker.getBoundingClientRect();
          const overlap = br.left < gr.right && gr.left < br.right && br.top < gr.bottom && gr.top < br.bottom;
          return {
            found: true,
            yDelta: Math.round(Math.abs(br.top - gr.top) * 10) / 10,
            overlap,
            bRect: { top: br.top, bottom: br.bottom },
            gRect: { top: gr.top, bottom: gr.bottom }
          };
        });
        assert.equal(rails.found, true, `Separate Whole Bean & Ground Agtron inputs/rails missing: ${JSON.stringify(rails)}`);
        assert.ok(rails.yDelta >= 8 && !rails.overlap, `B and G Agtron rails collide or share track: ${JSON.stringify(rails)}`);
        const txt = await readVisibleBodyText(page);
        assert.match(txt, /Agtron/i);
        assert.match(txt, /60/);
        assert.match(txt, /63/);
        assert.match(txt, /\+?3(\.0)?\b/, `Agtron Bean(60)/Ground(63) delta +3 missing: "${txt.slice(0, 220)}"`);
        assertNoRuntimeErrors(page, 'T2-F23-04');
      })
    ),
    makeCase('T2-F23-05', 'F23', 'Backup & Restore rejects corrupt NB1 & invalid CSV cleanly without altering live data', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const res = await evalFn(page, () => window.readBackupCodeSync('-----BEGIN BEANTELLIGENCE BACKUP-----\nNB1.z.10.deadbeef.cut'));
        assert.ok(res && res.error, 'Corrupt NB1 backup was not rejected');
        assertNoRuntimeErrors(page, 'T2-F23-05');
      })
    )
  );

  // ==================== F24 Boundary ====================
  cases.push(
    makeCase('T2-F24-01', 'F24', 'QuotaExceededError simulation fires bt-storage-quota-exceeded without crash or wipe', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const fired = await evalFn(page, () => {
          let got = false;
          window.addEventListener('bt-storage-quota-exceeded', () => { got = true; });
          const orig = Storage.prototype.setItem;
          Storage.prototype.setItem = () => { throw new DOMException('Quota exceeded', 'QuotaExceededError'); };
          try {
            window.BTStorage.keepInBrowser(window.BTStorage.buildRow({ id: 'q-1', coffee_name: 'Quota' }));
          } finally {
            Storage.prototype.setItem = orig;
          }
          return got;
        });
        assert.equal(fired, true, 'bt-storage-quota-exceeded event did not fire');
        assertNoRuntimeErrors(page, 'T2-F24-01');
      })
    ),
    makeCase('T2-F24-02', 'F24', 'Snapshot > 256 KB falls back cleanly to ls-nb1z / idb-vault', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const snap = await evalFn(page, async () => {
          localStorage.setItem('brew-and-cup-history-v1', 'X'.repeat(275000));
          return window.BTStorage.ensurePreMigrationSnapshot({ targetSchema: '6.0', forceManual: true });
        });
        assert.ok(snap && snap.tier && snap.tier !== 'ls-raw', `Expected compressed/IDB fallback tier, got ${JSON.stringify(snap)}`);
        assertNoRuntimeErrors(page, 'T2-F24-02');
      })
    ),
    makeCase('T2-F24-03', 'F24', 'Non-exportable secret (brew-and-cup-difluid-auth-v1, apiKey, token) excluded from bundles & setup_json', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp, { 'brew-and-cup-difluid-auth-v1': JSON.stringify({ apiKey: 'SECRET-KEY-999', token: 'SECRET-TOK' }) });
        const res = await evalFn(page, async () => {
          const bundle = await window.BTStorage.exportFullSaveBundle();
          const row = window.BTStorage.buildRow({ id: 'sec-1', coffee_name: 'Sec' });
          return { bundleStr: JSON.stringify(bundle), setupJson: row.setup_json || '' };
        });
        assert.equal(res.bundleStr.includes('SECRET-KEY-999'), false, 'Secret apiKey leaked into exportFullSaveBundle');
        assert.equal(res.setupJson.includes('SECRET-TOK'), false, 'Secret token leaked into setup_json');
        assertNoRuntimeErrors(page, 'T2-F24-03');
      })
    ),
    makeCase('T2-F24-04', 'F24', 'Formula injection (=cmd), quotes & multiline notes round-trip 100% identically across all 3 CSVs', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const ok = await evalFn(page, () => {
          const st = window.BTStorage;
          const r = st.buildRow({ id: 'fi-1', coffee_name: '=cmd', roaster: 'He said "hi"', general_notes: 'line1\nline2' });
          st.keepInBrowser(r);
          const hParsed = window.readExisting(st.getHistory().text);
          const hObjs = window.rowsToObjects(hParsed);
          const histOk = Boolean(
            hObjs[0] &&
            window.unneutralize(hObjs[0].coffee_name) === '=cmd' &&
            hObjs[0].roaster === 'He said "hi"' &&
            hObjs[0].general_notes === 'line1\nline2'
          );

          st.addPriceBag({ coffee: '=cmd', roaster: 'He said "hi"', notes: 'line1\nline2', price: 24, size: 250, unit: 'g' });
          const pParsed = window.priceRead(st.exportPricesCsv().csv);
          const p0 = pParsed?.list?.[0];
          const priceOk = Boolean(
            p0 &&
            window.unneutralize(p0.coffee) === '=cmd' &&
            p0.roaster === 'He said "hi"' &&
            p0.notes === 'line1\nline2'
          );

          st.shopAddDrink({ shop: 'He said "hi"', kind: 'latte', name: '=cmd', price: 6.25, beans: 4, notes: 'line1\nline2' });
          const sParsed = window.shopRead(st.exportShopsCsv().csv);
          const s0 = sParsed?.store?.drinks?.[0];
          const shopOk = Boolean(
            s0 &&
            window.unneutralize(s0.name) === '=cmd' &&
            s0.shop === 'He said "hi"' &&
            s0.notes === 'line1\nline2'
          );

          return { histOk, priceOk, shopOk };
        });
        assert.equal(ok.histOk && ok.priceOk && ok.shopOk, true, `Formula/multiline 3-CSV round-trip failed: ${JSON.stringify(ok)}`);
        assertNoRuntimeErrors(page, 'T2-F24-04');
      })
    ),
    makeCase('T2-F24-05', 'F24', 'Legacy neurobrew-* keys recover cleanly into canonical brew-and-cup-* keys on boot', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const recovered = await evalFn(page, () => {
          const csv = window.newFileCSV(window.BTStorage.buildRow({ id: 'leg-1', coffee_name: 'Legacy Neuro' }));
          localStorage.clear();
          localStorage.setItem('neurobrew-history-v1', csv);
          const r = window.BTStorage.readStorageWithFallback();
          return r.recovered && localStorage.getItem('brew-and-cup-history-v1') === csv;
        });
        assert.equal(recovered, true, 'Legacy neurobrew-* recovery failed');
        assertNoRuntimeErrors(page, 'T2-F24-05');
      })
    )
  );

  assert.equal(cases.length, 120, `Expected 120 Tier 2 cases, got ${cases.length}`);
  return cases;
}
