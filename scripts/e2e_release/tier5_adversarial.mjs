#!/usr/bin/env node
// BeanTelligence v8.1 Tier 5 Adversarial Regression Suite
// Covers all 6 Material Coverage Gaps + BUG-1..4 & MIN-1 regressions.
// Zero external npm dependencies. Exits 0 with zero console/page/HTTP errors & zero temp leaks.

import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  ALL_VIEWPORTS,
  GOUACHE_SPRITES_15,
  LS_KEYS_18,
  LS_KEYS_20
} from './lib/contracts.mjs';
import { startStaticServer } from './lib/preview_server.mjs';
import { createRunner, launchEdgeCdp } from './lib/edge_cdp.mjs';
import {
  clickByText,
  clickSelector,
  clickSvgNormalized,
  evalFn,
  fillInput,
  setViewport,
  sleep,
  waitFor
} from './lib/interaction.mjs';
import {
  assertBooted,
  assertNoHorizontalOverflow,
  assertNoRuntimeErrors,
  assertStationActive,
  assertZeroSelects,
  assertZeroTables,
  navigateDock
} from './lib/assertions.mjs';
import {
  assertAudioManifestAndClips,
  installXBloomGattMock
} from './lib/media_ble_storage.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../..');

const VP_MOBILE = ALL_VIEWPORTS.find((v) => v.key === '390x844');
const VP_LAND = ALL_VIEWPORTS.find((v) => v.key === '844x390');
const VP_LAPTOP = ALL_VIEWPORTS.find((v) => v.key === '1280x800');
const VP_WIDE = ALL_VIEWPORTS.find((v) => v.key === '1440x900');
const VP_COMPACT = ALL_VIEWPORTS.find((v) => v.key === '360x740');

async function bootApp(page, vp = VP_MOBILE, route = '/index.html') {
  await setViewport(page, vp);
  await page.goto(route);
  await assertBooted(page);
}

function sha256File(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

function buildTier5Cases(repoRoot) {
  return [
    // ==================== T5-01: BUG-1, BUG-2, BUG-3 Extreme-Brewer Bounds ====================
    {
      id: 'T5-01',
      name: 'Extreme-brewer #doctor-fix-btn, Bar Fix Cup, and Gear Dial bounds (Turkish, Cold Brew, Espresso, V60)',
      run: (runner) =>
        runner.withIsolatedPage(async (page) => {
          await bootApp(page, VP_MOBILE);

          // 1. Turkish (90 um, bounds [55..130] um)
          await navigateDock(page, 'gear');
          await clickSelector(page, '#bt-step2-catalog-toggle-btn');
          await clickSelector(page, '[data-brewer-key="turkish"]');
          const turkishGear = await evalFn(page, () => ({
            method: window.BTShell?.app?.brew?.method,
            grindUm: window.BTShell?.app?.brew?.grindUm,
            grindStep: window.BTShell?.app?.brew?.grindStep,
            dialMain: (document.getElementById('dial-main-val')?.textContent || '').trim(),
            dialMicron: (document.getElementById('dial-micron-val')?.textContent || '').trim()
          }));
          assert.equal(turkishGear.method, 'turkish');
          assert.ok(turkishGear.grindUm >= 55 && turkishGear.grindUm <= 130, `Turkish grindUm out of [55..130]: ${JSON.stringify(turkishGear)}`);
          assert.match(turkishGear.dialMicron, /^90\s*um/i, `Gear dial clamped Turkish 90um: ${JSON.stringify(turkishGear)}`);
          assert.notEqual(turkishGear.dialMain, '10', `Gear dial falsely showed Step 10 for Turkish: ${JSON.stringify(turkishGear)}`);

          // Fine lug nudge on Turkish keeps grind within [55..130] (finer than 90)
          await clickByText(page, /Fine/i, { rootSelector: '#mob-gear' });
          const turkishFine = await evalFn(page, () => ({
            grindUm: window.BTShell?.app?.brew?.grindUm,
            dialMicron: (document.getElementById('dial-micron-val')?.textContent || '').trim()
          }));
          assert.ok(turkishFine.grindUm < turkishGear.grindUm && turkishFine.grindUm >= 55, `Turkish Fine lug failed: ${JSON.stringify(turkishFine)}`);

          // Reset Turkish to 90 um and test Bar Fix Cup Too Sour
          await evalFn(page, () => {
            const b = window.BTShell.app.brew;
            b.grindUm = 90; b.grind_um = 90; b.grindStep = 0; b.grind_setting = '90 um';
            window.BTShell.flushDraft();
          });
          await navigateDock(page, 'start');
          await clickByText(page, /Fix Cup/i, { rootSelector: '#mob-start' });
          await clickByText(page, /Too Sour/i, { rootSelector: '#start-rescue-drawer' });
          const turkishBarFix = await evalFn(page, () => ({
            grindUm: window.BTShell?.app?.brew?.grindUm,
            spec: document.getElementById('tray-bag-spec')?.innerText || ''
          }));
          assert.ok(turkishBarFix.grindUm < 90 && turkishBarFix.grindUm >= 55, `Bar Fix Cup Sour on Turkish went wrong direction: ${JSON.stringify(turkishBarFix)}`);

          // Reset Turkish to 90 um and test Taste #doctor-fix-btn Too Sour
          await evalFn(page, () => {
            const b = window.BTShell.app.brew;
            b.grindUm = 90; b.grind_um = 90; b.grindStep = 0; b.grind_setting = '90 um';
            window.BTShell.flushDraft();
          });
          await navigateDock(page, 'taste');
          await clickSelector(page, '[data-verdict="sour"]');
          const turkishDocBtnTxt = await evalFn(page, () => document.getElementById('doctor-fix-btn')?.innerText || '');
          assert.match(turkishDocBtnTxt, /finer|limit|85|80|75|70|65|60|55/i, `Turkish doctor button copy mismatched: "${turkishDocBtnTxt}"`);
          await clickSelector(page, '#doctor-fix-btn');
          const turkishAfterDoc = await evalFn(page, () => ({
            grindUm: window.BTShell?.app?.brew?.grindUm,
            grindStep: window.BTShell?.app?.brew?.grindStep,
            grindSetting: window.BTShell?.app?.brew?.grind_setting || '',
            btnTxt: document.getElementById('doctor-fix-btn')?.innerText || '',
            pendingUm: window.BTShell?.app?.coffee?.pendingNextRecipe?.grindUm
          }));
          assert.ok(turkishAfterDoc.grindUm < 90 && turkishAfterDoc.grindUm >= 55, `Turkish #doctor-fix-btn moved coarser instead of finer: ${JSON.stringify(turkishAfterDoc)}`);
          assert.equal(turkishAfterDoc.grindStep, 0, `Turkish #doctor-fix-btn leaked grindStep: ${JSON.stringify(turkishAfterDoc)}`);
          assert.notEqual(turkishAfterDoc.btnTxt, turkishDocBtnTxt, `Turkish #doctor-fix-btn label froze stale after click: "${turkishAfterDoc.btnTxt}"`);

          // Multi-click #doctor-fix-btn down to Turkish physical floor (55 um)
          for (let k = 0; k < 5; k++) {
            await clickSelector(page, '#doctor-fix-btn');
          }
          const turkishFloor = await evalFn(page, () => ({
            grindUm: window.BTShell?.app?.brew?.grindUm,
            grindStep: window.BTShell?.app?.brew?.grindStep,
            grindSetting: window.BTShell?.app?.brew?.grind_setting || '',
            btnTxt: document.getElementById('doctor-fix-btn')?.innerText || ''
          }));
          assert.equal(turkishFloor.grindUm, 55, `Turkish did not reach 55um floor: ${JSON.stringify(turkishFloor)}`);
          assert.equal(turkishFloor.grindStep, 0, `Turkish floor leaked xBloom grindStep: ${JSON.stringify(turkishFloor)}`);
          assert.equal(/Setting\s+(?:1|80)\b|^Step\s+\d+$/i.test(turkishFloor.grindSetting), false, `Turkish floor corrupted grind_setting: ${JSON.stringify(turkishFloor)}`);
          assert.match(turkishFloor.btnTxt, /limit|55/i, `Turkish floor button text did not update to physical limit: "${turkishFloor.btnTxt}"`);

          // 2. Cold Brew (1120 um, Bitter -> coarser > 1120 && <= 1450)
          await navigateDock(page, 'gear');
          await clickSelector(page, '#bt-step2-catalog-toggle-btn');
          await clickSelector(page, '[data-brewer-key="cold"]');
          await evalFn(page, () => {
            const b = window.BTShell.app.brew;
            b.grindUm = 1120; b.grind_um = 1120; b.grindStep = 0; b.grind_setting = '1120 um';
            window.BTShell.flushDraft();
            window.BTShell.render();
          });
          const coldGear = await evalFn(page, () => ({
            grindUm: window.BTShell?.app?.brew?.grindUm,
            dialMicron: (document.getElementById('dial-micron-val')?.textContent || '').trim()
          }));
          assert.match(coldGear.dialMicron, /^1120\s*um/i, `Gear dial clamped Cold Brew 1120um: ${JSON.stringify(coldGear)}`);

          await navigateDock(page, 'start');
          await clickByText(page, /Fix Cup/i, { rootSelector: '#mob-start' });
          await clickByText(page, /Too Bitter/i, { rootSelector: '#start-rescue-drawer' });
          const coldBarFix = await evalFn(page, () => window.BTShell?.app?.brew?.grindUm);
          assert.ok(coldBarFix > 1120 && coldBarFix <= 1450, `Bar Fix Cup Bitter on Cold Brew failed: ${coldBarFix}`);

          await evalFn(page, () => {
            const b = window.BTShell.app.brew;
            b.grindUm = 1120; b.grind_um = 1120; b.grindStep = 0; b.grind_setting = '1120 um';
            window.BTShell.flushDraft();
          });
          await navigateDock(page, 'taste');
          await clickSelector(page, '[data-verdict="bitter"]');
          const coldBtnBefore = await evalFn(page, () => document.getElementById('doctor-fix-btn')?.innerText || '');
          for (let k = 0; k < 12; k++) {
            await clickSelector(page, '#doctor-fix-btn');
          }
          const coldCeil = await evalFn(page, () => ({
            grindUm: window.BTShell?.app?.brew?.grindUm,
            grindStep: window.BTShell?.app?.brew?.grindStep,
            grindSetting: window.BTShell?.app?.brew?.grind_setting || '',
            btnTxt: document.getElementById('doctor-fix-btn')?.innerText || ''
          }));
          assert.equal(coldCeil.grindUm, 1450, `Cold Brew did not reach 1450um ceiling: ${JSON.stringify(coldCeil)}`);
          assert.equal(coldCeil.grindStep, 0, `Cold Brew ceiling leaked grindStep: ${JSON.stringify(coldCeil)}`);
          assert.equal(/Setting\s+80\b/i.test(coldCeil.grindSetting), false, `Cold Brew ceiling corrupted grind_setting with Setting 80: ${JSON.stringify(coldCeil)}`);
          assert.notEqual(coldCeil.btnTxt, coldBtnBefore, `Cold Brew button text froze stale: "${coldCeil.btnTxt}"`);
          assert.match(coldCeil.btnTxt, /limit|1450/i, `Cold Brew button text missing physical limit: "${coldCeil.btnTxt}"`);

          // 3. Espresso via real UI grinder selection (Niche Zero + [data-brw="espresso"], NO manual grindUm/grindStep override!)
          await navigateDock(page, 'gear');
          for (let g = 0; g < 6; g++) {
            const gTxt = await evalFn(page, () => document.getElementById('grinder-model-btn')?.textContent || '');
            if (/Niche/i.test(gTxt)) break;
            await clickSelector(page, '#grinder-model-btn');
          }
          await clickSelector(page, '[data-brw="espresso"]');
          const espDefaultUi = await evalFn(page, () => ({
            grinderKey: window.BTShell?.app?.brew?.grinderKey,
            grindUm: window.BTShell?.app?.brew?.grindUm,
            grindStep: window.BTShell?.app?.brew?.grindStep,
            grindSetting: window.BTShell?.app?.brew?.grind_setting || '',
            dialMain: (document.getElementById('dial-main-val')?.textContent || '').trim(),
            dialMicron: (document.getElementById('dial-micron-val')?.textContent || '').trim()
          }));
          assert.equal(espDefaultUi.grinderKey, 'niche-zero', `Failed to select Niche Zero in Gear UI: ${JSON.stringify(espDefaultUi)}`);
          assert.equal(espDefaultUi.grindStep, 0, `Espresso on Niche Zero forced xBloom grindStep: ${JSON.stringify(espDefaultUi)}`);
          assert.ok(espDefaultUi.grindUm >= 200 && espDefaultUi.grindUm <= 255, `Espresso default baseline out of range: ${JSON.stringify(espDefaultUi)}`);
          assert.equal(/^Step\s+14$/i.test(espDefaultUi.grindSetting), false, `Espresso forced Step 14: ${JSON.stringify(espDefaultUi)}`);

          // Dial Gear - Fine below 245 um down below 200 um (verifying not trapped at 245 um)
          for (let f = 0; f < 5; f++) {
            await clickByText(page, /Fine/i, { rootSelector: '#mob-gear' });
          }
          const espDialFine = await evalFn(page, () => ({
            grindUm: window.BTShell?.app?.brew?.grindUm,
            grindStep: window.BTShell?.app?.brew?.grindStep,
            dialMicron: (document.getElementById('dial-micron-val')?.textContent || '').trim()
          }));
          assert.ok(espDialFine.grindUm < espDefaultUi.grindUm && espDialFine.grindUm < 210 && espDialFine.grindUm >= 130, `Espresso Gear Fine trapped near 245um: ${JSON.stringify(espDialFine)}`);
          assert.equal(espDialFine.grindStep, 0);

          // Bar Fix Cup Too Sour moves Espresso even finer (not trapped at 266 um)
          await navigateDock(page, 'start');
          await clickByText(page, /Fix Cup/i, { rootSelector: '#mob-start' });
          await clickByText(page, /Too Sour/i, { rootSelector: '#start-rescue-drawer' });
          const espBarFix = await evalFn(page, () => ({
            grindUm: window.BTShell?.app?.brew?.grindUm,
            grindStep: window.BTShell?.app?.brew?.grindStep
          }));
          assert.ok(espBarFix.grindUm < espDialFine.grindUm && espBarFix.grindUm >= 130, `Bar Fix Cup Sour trapped Espresso: ${JSON.stringify(espBarFix)}`);
          assert.equal(espBarFix.grindStep, 0);

          // Taste #doctor-fix-btn multi-click down to 130 um physical floor
          await navigateDock(page, 'taste');
          await clickSelector(page, '[data-verdict="sour"]');
          const espBtnBefore = await evalFn(page, () => document.getElementById('doctor-fix-btn')?.innerText || '');
          for (let k = 0; k < 8; k++) {
            await clickSelector(page, '#doctor-fix-btn');
          }
          const espFloor = await evalFn(page, () => ({
            grindUm: window.BTShell?.app?.brew?.grindUm,
            grindStep: window.BTShell?.app?.brew?.grindStep,
            grindSetting: window.BTShell?.app?.brew?.grind_setting || '',
            btnTxt: document.getElementById('doctor-fix-btn')?.innerText || ''
          }));
          assert.equal(espFloor.grindUm, 130, `Espresso did not reach 130um floor: ${JSON.stringify(espFloor)}`);
          assert.equal(espFloor.grindStep, 0, `Espresso floor leaked xBloom grindStep: ${JSON.stringify(espFloor)}`);
          assert.equal(/^Setting\s+1$/i.test(espFloor.grindSetting), false, `Espresso floor corrupted with Setting 1: ${JSON.stringify(espFloor)}`);
          assert.notEqual(espFloor.btnTxt, espBtnBefore, `Espresso #doctor-fix-btn label froze stale: "${espFloor.btnTxt}"`);
          assert.match(espFloor.btnTxt, /limit|130/i, `Espresso floor button text missing physical limit: "${espFloor.btnTxt}"`);

          // 4. BUG-A: Post-brew brewer switch (V60 brew finished -> switch to Turkish -> Taste Sour #doctor-fix-btn must NOT hijack back to V60)
          await navigateDock(page, 'gear');
          await clickSelector(page, '[data-brw="v60"]');
          await navigateDock(page, 'timer');
          await clickSelector(page, '#chrono-rate-btn');
          await assertStationActive(page, 'taste');
          const afterV60Finish = await evalFn(page, () => ({
            cupBrewKey: window.BTShell?.app?.cupBrew?.key || '',
            method: window.BTShell?.app?.brew?.method || ''
          }));
          assert.equal(afterV60Finish.cupBrewKey, 'v60');
          await navigateDock(page, 'gear');
          await clickSelector(page, '#bt-step2-catalog-toggle-btn');
          await clickSelector(page, '[data-brewer-key="turkish"]');
          const afterSwitchTurkish = await evalFn(page, () => ({
            cupBrew: window.BTShell?.app?.cupBrew || null,
            method: window.BTShell?.app?.brew?.method || ''
          }));
          assert.equal(afterSwitchTurkish.method, 'turkish');
          assert.equal(afterSwitchTurkish.cupBrew, null, `Switching brewer did not clear stale cupBrew: ${JSON.stringify(afterSwitchTurkish)}`);
          await navigateDock(page, 'taste');
          await clickSelector(page, '[data-verdict="sour"]');
          await clickSelector(page, '#doctor-fix-btn');
          const afterSwitchDoc = await evalFn(page, () => ({
            method: window.BTShell?.app?.brew?.method || '',
            um: window.BTShell?.app?.brew?.grindUm || 0
          }));
          assert.equal(afterSwitchDoc.method, 'turkish', `BUG-A: Taste #doctor-fix-btn hijacked method back from turkish: ${JSON.stringify(afterSwitchDoc)}`);
          assert.ok(afterSwitchDoc.um >= 55 && afterSwitchDoc.um <= 130, `Turkish grindUm hijacked after switch: ${JSON.stringify(afterSwitchDoc)}`);

          // Also verify stale cupBrew guard even if a mismatched cupBrew exists in draft
          await evalFn(page, () => {
            window.BTShell.app.cupBrew = { key: 'v60', method: 'v60', dose: 18, water: 295, temp_c: 93, grind_um: 540, actual_s: 1 };
            window.BTShell.flushDraft();
            window.BTShell.render();
          });
          await clickSelector(page, '[data-verdict="sour"]');
          await clickSelector(page, '#doctor-fix-btn');
          const afterStaleGuard = await evalFn(page, () => window.BTShell?.app?.brew?.method || '');
          assert.equal(afterStaleGuard, 'turkish', `Stale cupBrew guard failed to protect turkish: ${afterStaleGuard}`);

          // 5. V60 sanity check (xBloom stepped [12..78] preserved)
          await navigateDock(page, 'gear');
          await clickSelector(page, '[data-brw="v60"]');
          await evalFn(page, () => {
            const b = window.BTShell.app.brew;
            b.grinderKey = 'xbloom-studio'; b.grinder = 'xbloom-studio';
            b.grindStep = 42; b.grindClicks = 42; b.grindUm = 581; b.grind_um = 581; b.grind_setting = 'Step 42';
            window.BTShell.flushDraft();
          });
          await navigateDock(page, 'taste');
          await clickSelector(page, '[data-verdict="sour"]');
          await clickSelector(page, '#doctor-fix-btn');
          const v60AfterDoc = await evalFn(page, () => ({
            step: window.BTShell?.app?.brew?.grindStep,
            um: window.BTShell?.app?.brew?.grindUm
          }));
          assert.equal(v60AfterDoc.step, 39, `V60 xBloom stepped Doctor Fix sanity failed: ${JSON.stringify(v60AfterDoc)}`);

          // 6. BUG-E: Dry & Thin (hollow) verdicts + saveStep5TastingAndApply bounds/headline checks
          // 6a. Turkish Dry bounds [55..130] um (restore default xBloom Studio state first)
          await evalFn(page, () => {
            const a = window.BTShell.app;
            a.brew._userSelectedGrinder = false;
            a.brew._lastExternalGrinder = '';
            a.brew.grinderKey = 'xbloom-studio';
            a.brew.grinder = 'xbloom-studio';
            if (a.prefs && a.prefs.gear) {
              a.prefs.gear.grinderKey = 'xbloom-studio';
              a.prefs.gear.grinder = 'xbloom-studio';
              a.prefs.gear._lastExternalGrinder = '';
            }
            window.BTShell.flushDraft();
            window.BTShell.render();
          });
          await navigateDock(page, 'gear');
          await clickSelector(page, '#bt-step2-catalog-toggle-btn');
          await clickSelector(page, '[data-brewer-key="turkish"]');
          await evalFn(page, () => {
            const b = window.BTShell.app.brew;
            b.grindUm = 90; b.grind_um = 90; b.grindStep = 0; b.grind_setting = '90 \u00B5m';
            window.BTShell.flushDraft();
          });
          await navigateDock(page, 'taste');
          await clickSelector(page, '[data-verdict="dry"]');
          const turkishDryBtn0 = await evalFn(page, () => document.getElementById('doctor-fix-btn')?.innerText || '');
          assert.equal(/Finest setting limit|Setting\s+(?:1|80)\b|xBloom Studio|\d+\.\d+\s+steps/i.test(turkishDryBtn0), false, `BUG-E Turkish Dry leaked bogus label: "${turkishDryBtn0}"`);
          for (let k = 0; k < 5; k++) await clickSelector(page, '#doctor-fix-btn');
          const turkishDryCeil = await evalFn(page, () => ({
            um: window.BTShell?.app?.brew?.grindUm,
            step: window.BTShell?.app?.brew?.grindStep,
            setting: window.BTShell?.app?.brew?.grind_setting || '',
            btnTxt: document.getElementById('doctor-fix-btn')?.innerText || ''
          }));
          assert.ok(turkishDryCeil.um > 90 && turkishDryCeil.um <= 130, `BUG-E Turkish Dry breached [91..130]: ${JSON.stringify(turkishDryCeil)}`);
          assert.equal(turkishDryCeil.step, 0, `BUG-E Turkish Dry leaked grindStep: ${JSON.stringify(turkishDryCeil)}`);
          assert.equal(/Setting\s+\d+|^Step\s+\d+$/i.test(turkishDryCeil.setting), false, `BUG-E Turkish Dry corrupted grind_setting: ${JSON.stringify(turkishDryCeil)}`);
          assert.match(turkishDryCeil.btnTxt, /limit|130/i, `BUG-E Turkish Dry missing 130um physical limit: "${turkishDryCeil.btnTxt}"`);

          // 6b. Cold Brew Dry (1120 um -> 1450 um, never Setting 80)
          await navigateDock(page, 'gear');
          await clickSelector(page, '#bt-step2-catalog-toggle-btn');
          await clickSelector(page, '[data-brewer-key="cold"]');
          await evalFn(page, () => {
            const b = window.BTShell.app.brew;
            b.grindUm = 1120; b.grind_um = 1120; b.grindStep = 0; b.grind_setting = '1120 \u00B5m';
            window.BTShell.flushDraft();
          });
          await navigateDock(page, 'taste');
          await clickSelector(page, '[data-verdict="dry"]');
          const coldDryBtn0 = await evalFn(page, () => document.getElementById('doctor-fix-btn')?.innerText || '');
          assert.equal(/Setting\s+80\b|xBloom Studio/i.test(coldDryBtn0), false, `BUG-E Cold Brew Dry leaked Setting 80: "${coldDryBtn0}"`);
          for (let k = 0; k < 12; k++) await clickSelector(page, '#doctor-fix-btn');
          const coldDryCeil = await evalFn(page, () => ({
            um: window.BTShell?.app?.brew?.grindUm,
            step: window.BTShell?.app?.brew?.grindStep,
            btnTxt: document.getElementById('doctor-fix-btn')?.innerText || ''
          }));
          assert.equal(coldDryCeil.um, 1450, `BUG-E Cold Brew Dry did not reach 1450um ceiling: ${JSON.stringify(coldDryCeil)}`);
          assert.equal(coldDryCeil.step, 0);
          assert.match(coldDryCeil.btnTxt, /limit|1450/i, `BUG-E Cold Brew Dry missing 1450um limit: "${coldDryCeil.btnTxt}"`);

          // 6c. Espresso (235 um, default xbloom-studio) Dry -> no Setting 10..22 leak
          await navigateDock(page, 'gear');
          await clickSelector(page, '[data-brw="espresso"]');
          await evalFn(page, () => {
            const b = window.BTShell.app.brew;
            b.grindUm = 235; b.grind_um = 235; b.grindStep = 0; b.grind_setting = '235 \u00B5m';
            window.BTShell.flushDraft();
          });
          await navigateDock(page, 'taste');
          await clickSelector(page, '[data-verdict="dry"]');
          const espDryBtn0 = await evalFn(page, () => document.getElementById('doctor-fix-btn')?.innerText || '');
          assert.equal(/xBloom Studio|Setting\s+\d+/i.test(espDryBtn0), false, `BUG-E Espresso Dry leaked xBloom Setting: "${espDryBtn0}"`);
          for (let k = 0; k < 3; k++) await clickSelector(page, '#doctor-fix-btn');
          const espDryAfter = await evalFn(page, () => ({
            grinderKey: window.BTShell?.app?.brew?.grinderKey || '',
            um: window.BTShell?.app?.brew?.grindUm,
            step: window.BTShell?.app?.brew?.grindStep,
            setting: window.BTShell?.app?.brew?.grind_setting || ''
          }));
          assert.equal(espDryAfter.grinderKey, 'xbloom-studio');
          assert.ok(espDryAfter.um > 235 && espDryAfter.um <= 420, `BUG-E Espresso Dry out of [236..420]: ${JSON.stringify(espDryAfter)}`);
          assert.equal(espDryAfter.step, 0);
          assert.equal(/Setting\s+\d+/i.test(espDryAfter.setting), false, `BUG-E Espresso Dry leaked Setting N: ${JSON.stringify(espDryAfter)}`);

          // 6d. Moka Dry & Thin -> no xBloom Studio Setting 31/18 leak
          await navigateDock(page, 'gear');
          await clickSelector(page, '#bt-step2-catalog-toggle-btn');
          await clickSelector(page, '[data-brewer-key="moka"]');
          await navigateDock(page, 'taste');
          await clickSelector(page, '[data-verdict="dry"]');
          const mokaDryBtn = await evalFn(page, () => document.getElementById('doctor-fix-btn')?.innerText || '');
          assert.equal(/xBloom Studio|Setting\s+\d+/i.test(mokaDryBtn), false, `BUG-E Moka Dry leaked xBloom Setting: "${mokaDryBtn}"`);
          await clickSelector(page, '[data-verdict="hollow"]');
          const mokaThinBtn = await evalFn(page, () => document.getElementById('doctor-fix-btn')?.innerText || '');
          assert.equal(/xBloom Studio|Setting\s+\d+/i.test(mokaThinBtn), false, `BUG-E Moka Thin leaked xBloom Setting: "${mokaThinBtn}"`);

          // 6e. V60 finish -> switch to Turkish -> Save & Go to Adjust checks dial_change & brew_out_g
          await navigateDock(page, 'gear');
          await clickSelector(page, '[data-brw="v60"]');
          await navigateDock(page, 'timer');
          await clickSelector(page, '#chrono-rate-btn');
          await navigateDock(page, 'gear');
          await clickSelector(page, '#bt-step2-catalog-toggle-btn');
          await clickSelector(page, '[data-brewer-key="turkish"]');
          const afterSwitchYield = await evalFn(page, () => window.BTShell?.app?.brew?.yieldOut ?? null);
          assert.equal(afterSwitchYield, null, `BUG-F: V60 -> Turkish did not clear yieldOut: ${afterSwitchYield}`);
          await navigateDock(page, 'taste');
          await clickSelector(page, '[data-verdict="sour"]');
          await clickSelector(page, '#bt-step5-save-adjust-btn');
          const savedTurkRow = await evalFn(page, () => {
            const objs = window.BTStorage?.getHistory?.()?.objs || [];
            return objs[objs.length - 1] || null;
          });
          assert.ok(savedTurkRow, 'Missing saved Turkish row after #bt-step5-save-adjust-btn');
          assert.equal(savedTurkRow.brew_method, 'turkish');
          assert.equal(/Finest setting limit|Setting\s+\d+|\d+\.\d+\s+steps/i.test(savedTurkRow.dial_change || ''), false, `BUG-E Turkish history dial_change leaked bogus text: "${savedTurkRow.dial_change}"`);
          assert.ok(Number(savedTurkRow.brew_out_g || 0) < 150, `BUG-F Turkish history inherited V60 brew_out_g: ${savedTurkRow.brew_out_g}`);

          // 7. BUG-F: Post-brew Station 1 Beans 5-slot shelf switch clears cupBrew, actualSecs, yieldOut & rotates coffee.id
          await navigateDock(page, 'beans');
          await clickSelector(page, '[data-sbag="onyx"]');
          const onyxId = await evalFn(page, () => window.BTShell?.app?.coffee?.id || '');
          await navigateDock(page, 'gear');
          await clickSelector(page, '[data-brw="v60"]');
          await navigateDock(page, 'timer');
          await clickSelector(page, '#chrono-rate-btn');
          await assertStationActive(page, 'taste');
          await navigateDock(page, 'beans');
          await clickSelector(page, '[data-sbag="sey"]');
          const afterSeySwitch = await evalFn(page, () => ({
            coffeeId: window.BTShell?.app?.coffee?.id || '',
            coffeeName: window.BTShell?.app?.coffee?.name || '',
            cupBrew: window.BTShell?.app?.cupBrew || null,
            actualSecs: window.BTShell?.app?.brew?.actualSecs ?? null,
            yieldOut: window.BTShell?.app?.brew?.yieldOut ?? null
          }));
          assert.match(afterSeySwitch.coffeeName, /Worka Sakaro/i);
          assert.notEqual(afterSeySwitch.coffeeId, onyxId, `BUG-F: Switching Onyx -> Sey kept Onyx coffee.id: ${JSON.stringify(afterSeySwitch)}`);
          assert.equal(afterSeySwitch.cupBrew, null, `BUG-F: Switching Onyx -> Sey kept stale cupBrew: ${JSON.stringify(afterSeySwitch)}`);
          assert.equal(afterSeySwitch.actualSecs, null, `BUG-F: Switching Onyx -> Sey kept stale actualSecs: ${JSON.stringify(afterSeySwitch)}`);
          assert.equal(afterSeySwitch.yieldOut, null, `BUG-F: Switching Onyx -> Sey kept stale yieldOut: ${JSON.stringify(afterSeySwitch)}`);

          // 8. BUG-G: runCurrentSynthesis preserves clean microns on xbloom-studio Espresso <180um, Turkish, and Cold Brew
          await navigateDock(page, 'gear');
          await clickSelector(page, '[data-brw="espresso"]');
          for (let f = 0; f < 10; f++) {
            await clickByText(page, /Fine/i, { rootSelector: '#mob-gear' });
          }
          const espSub180 = await evalFn(page, () => ({
            grinderKey: window.BTShell?.app?.brew?.grinderKey || '',
            um: window.BTShell?.app?.brew?.grindUm,
            step: window.BTShell?.app?.brew?.grindStep,
            setting: window.BTShell?.app?.brew?.grind_setting || ''
          }));
          assert.equal(espSub180.grinderKey, 'xbloom-studio');
          assert.ok(espSub180.um < 180 && espSub180.um >= 130, `Espresso - Fine did not drop below 180um: ${JSON.stringify(espSub180)}`);
          assert.equal(espSub180.step, 0);
          assert.match(espSub180.setting, /^\d+\s*(?:\u00B5m|um)/i, `BUG-G Espresso <180um overwritten with bogus setting: ${JSON.stringify(espSub180)}`);

          await clickSelector(page, '#bt-step2-catalog-toggle-btn');
          await clickSelector(page, '[data-brewer-key="turkish"]');
          await navigateDock(page, 'recipe');
          const turkPourSetting = await evalFn(page, () => window.BTShell?.app?.brew?.grind_setting || '');
          assert.match(turkPourSetting, /^90\s*(?:\u00B5m|um)/i, `BUG-G Turkish Pour overwrote grind_setting: "${turkPourSetting}"`);

          await navigateDock(page, 'gear');
          await clickSelector(page, '#bt-step2-catalog-toggle-btn');
          await clickSelector(page, '[data-brewer-key="cold"]');
          await evalFn(page, () => {
            const b = window.BTShell.app.brew;
            b.grindUm = 900; b.grind_um = 900; b.grindStep = 0; b.grind_setting = '900 \u00B5m';
            window.BTShell.flushDraft();
          });
          await navigateDock(page, 'recipe');
          const coldPourSetting = await evalFn(page, () => window.BTShell?.app?.brew?.grind_setting || '');
          assert.equal(/Setting\s+\d+|limit/i.test(coldPourSetting), false, `BUG-G Cold Brew Pour overwrote grind_setting: "${coldPourSetting}"`);

          // 9. BUG-H: Post-brew Out at a Cafe Clone Drink Into My Home Carafe -> clears stale brew/timer/taste telemetry
          await navigateDock(page, 'beans');
          await clickSelector(page, '[data-sbag="onyx"]');
          await navigateDock(page, 'gear');
          await clickSelector(page, '[data-brw="v60"]');
          await navigateDock(page, 'timer');
          await clickSelector(page, '#chrono-play-btn');
          await sleep(1200);
          await clickSelector(page, '#chrono-rate-btn');
          await assertStationActive(page, 'taste');
          await evalFn(page, () => {
            window.BTShell.app.recipeLocked = true;
            window.BTShell.app.brew.measuredBeverageG = 276;
            window.BTShell.flushDraft();
          });
          await clickSelector(page, '#top-cafe-jump');
          await clickSelector(page, '[data-cdrk="cortado"]');
          await clickSelector(page, '#ctab-pane-order .copper-paddle');
          await assertStationActive(page, 'recipe');
          const afterCafeClone = await evalFn(page, () => ({
            coffeeName: window.BTShell?.app?.coffee?.name || '',
            cupBrew: window.BTShell?.app?.cupBrew ?? null,
            recipeLocked: window.BTShell?.app?.recipeLocked,
            lockedMethod: window.BTShell?.app?.lockedMethod || '',
            dialNote: window.BTShell?.app?.dialNote ?? null,
            actualSecs: window.BTShell?.app?.brew?.actualSecs ?? null,
            actualFromTimer: Boolean(window.BTShell?.app?.brew?.actualFromTimer),
            yieldOut: window.BTShell?.app?.brew?.yieldOut ?? null,
            measuredBeverageG: window.BTShell?.app?.brew?.measuredBeverageG ?? null,
            dialAdaptation: window.BTShell?.app?.brew?.dialAdaptation ?? null
          }));
          assert.match(afterCafeClone.coffeeName, /Cortado.*Home Clone/i);
          assert.equal(afterCafeClone.cupBrew, null, `BUG-H Cafe Clone kept stale cupBrew: ${JSON.stringify(afterCafeClone)}`);
          assert.equal(afterCafeClone.recipeLocked, false, `BUG-H Cafe Clone kept recipeLocked=true: ${JSON.stringify(afterCafeClone)}`);
          assert.equal(afterCafeClone.lockedMethod, '', `BUG-H Cafe Clone kept lockedMethod: ${JSON.stringify(afterCafeClone)}`);
          assert.equal(afterCafeClone.dialNote, null, `BUG-H Cafe Clone kept dialNote: ${JSON.stringify(afterCafeClone)}`);
          assert.equal(afterCafeClone.actualSecs, null, `BUG-H Cafe Clone kept actualSecs: ${JSON.stringify(afterCafeClone)}`);
          assert.equal(afterCafeClone.actualFromTimer, false, `BUG-H Cafe Clone kept actualFromTimer=true: ${JSON.stringify(afterCafeClone)}`);
          assert.equal(afterCafeClone.yieldOut, null, `BUG-H Cafe Clone kept yieldOut: ${JSON.stringify(afterCafeClone)}`);
          assert.equal(afterCafeClone.measuredBeverageG, null, `BUG-H Cafe Clone kept measuredBeverageG: ${JSON.stringify(afterCafeClone)}`);
          assert.equal(afterCafeClone.dialAdaptation, null, `BUG-H Cafe Clone kept dialAdaptation: ${JSON.stringify(afterCafeClone)}`);
          await navigateDock(page, 'taste');
          const cafeCloneTasteTxt = await evalFn(page, () => document.getElementById('mob-taste')?.innerText || '');
          assert.equal(/\b00:01\b|Flow Clue:|276\s*g\b/i.test(cafeCloneTasteTxt), false, `BUG-H Taste rendered stale pre-clone telemetry: "${cafeCloneTasteTxt.slice(0, 300)}"`);

          // 10. BUG-H: Coffees Brew Again -> clears both yieldOut and measuredBeverageG
          await page.goto('/index.html?route=coffees');
          await assertBooted(page);
          await clickByText(page, /\+\s*Add Bag/i, { rootSelector: '#bt-tab-cellar-journal' });
          await fillInput(page, 'Bag coffee name', 'Worka Sakaro');
          await fillInput(page, 'Bag roaster', 'Sey');
          await clickByText(page, /Save Bag to Shelf/i, { rootSelector: '#bt-tab-cellar-journal' });
          await navigateDock(page, 'gear');
          await clickSelector(page, '[data-brw="espresso"]');
          await evalFn(page, () => {
            window.BTShell.app.brew.yieldOut = 278;
            window.BTShell.app.brew.measuredBeverageG = 276;
            window.BTShell.flushDraft();
          });
          await page.goto('/index.html?route=coffees');
          await assertBooted(page);
          await clickByText(page, /Brew Again/i, { rootSelector: '#bt-tab-cellar-journal' });
          const stillOnCoffees = await evalFn(page, () => Boolean(document.getElementById('bt-tab-cellar-journal')));
          if (stillOnCoffees) {
            await clickByText(page, /Confirm Switch/i, { rootSelector: '#bt-tab-cellar-journal' });
          }
          await assertStationActive(page, 'recipe');
          const afterBrewAgain = await evalFn(page, () => ({
            cupBrew: window.BTShell?.app?.cupBrew ?? null,
            actualSecs: window.BTShell?.app?.brew?.actualSecs ?? null,
            yieldOut: window.BTShell?.app?.brew?.yieldOut ?? null,
            measuredBeverageG: window.BTShell?.app?.brew?.measuredBeverageG ?? null
          }));
          assert.equal(afterBrewAgain.cupBrew, null, `BUG-H Brew Again kept cupBrew: ${JSON.stringify(afterBrewAgain)}`);
          assert.equal(afterBrewAgain.actualSecs, null, `BUG-H Brew Again kept actualSecs: ${JSON.stringify(afterBrewAgain)}`);
          assert.equal(afterBrewAgain.yieldOut, null, `BUG-H Brew Again kept yieldOut: ${JSON.stringify(afterBrewAgain)}`);
          assert.equal(afterBrewAgain.measuredBeverageG, null, `BUG-H Brew Again kept measuredBeverageG: ${JSON.stringify(afterBrewAgain)}`);

          // 11. BUG-I: Gear Coarse + upper bound on default xbloom-studio Espresso caps <= 420 um (never Step 80 / 980 um)
          await navigateDock(page, 'gear');
          await clickSelector(page, '[data-brw="espresso"]');
          for (let c = 0; c < 15; c++) {
            await clickByText(page, /Coarse\s*\+/i, { rootSelector: '#mob-gear' });
          }
          const espCoarseMax = await evalFn(page, () => ({
            grinderKey: window.BTShell?.app?.brew?.grinderKey || '',
            um: window.BTShell?.app?.brew?.grindUm,
            step: window.BTShell?.app?.brew?.grindStep,
            dialMain: (document.getElementById('dial-main-val')?.textContent || '').trim()
          }));
          assert.equal(espCoarseMax.grinderKey, 'xbloom-studio');
          assert.ok(espCoarseMax.um <= 420 && espCoarseMax.um >= 380, `BUG-I Espresso Coarse + exceeded 420um ceiling: ${JSON.stringify(espCoarseMax)}`);
          assert.ok(espCoarseMax.step <= 26, `BUG-I Espresso Coarse + overshot Step 26: ${JSON.stringify(espCoarseMax)}`);
          assert.notEqual(espCoarseMax.dialMain, '80', `BUG-I Espresso Coarse + hit Step 80: ${JSON.stringify(espCoarseMax)}`);

          // 12. BUG-J: Palate -> Will I Love This Bag? -> #bt-scanner-buy-cta clears _preDeducted & stale brew telemetry and deducts newly bought bag (250g -> 232g)
          await navigateDock(page, 'beans');
          await clickSelector(page, '[data-sbag="onyx"]');
          await navigateDock(page, 'gear');
          await clickSelector(page, '[data-brw="v60"]');
          await navigateDock(page, 'timer');
          await clickSelector(page, '#chrono-play-btn');
          await sleep(1100);
          await clickSelector(page, '#chrono-rate-btn');
          await assertStationActive(page, 'taste');
          await evalFn(page, () => {
            window.BTShell.app.lockedMethod = 'v60';
            window.BTShell.app.brew._preDeducted = true;
            window.BTShell.app.brew.yieldOut = 281;
            window.BTShell.app.brew.measuredBeverageG = 276;
            window.BTShell.flushDraft();
          });
          await page.goto('/index.html?route=buy');
          await assertBooted(page);
          await clickSelector(page, '#bt-scanner-buy-cta');
          await assertStationActive(page, 'recipe');
          const afterPalateBuy = await evalFn(page, () => {
            const a = window.BTShell?.app;
            const bag0 = window.BTStorage?.getPrices?.()?.list?.[0] || null;
            return {
              coffeeName: a?.coffee?.name || '',
              remBeforeBrew: bag0 ? Number(bag0.rem_g) : null,
              doseG: Number(a?.brew?.dose || 0),
              preDeducted: a?.brew?._preDeducted ?? null,
              cupBrew: a?.cupBrew ?? null,
              lockedMethod: a?.lockedMethod || '',
              yieldOut: a?.brew?.yieldOut ?? null,
              measuredBeverageG: a?.brew?.measuredBeverageG ?? null,
              actualSecs: a?.brew?.actualSecs ?? null,
              manualDialMethod: a?.brew?._manualDialMethod || ''
            };
          });
          assert.equal(afterPalateBuy.preDeducted, null, `BUG-J #bt-scanner-buy-cta kept _preDeducted: ${JSON.stringify(afterPalateBuy)}`);
          assert.equal(afterPalateBuy.cupBrew, null, `BUG-J #bt-scanner-buy-cta kept cupBrew: ${JSON.stringify(afterPalateBuy)}`);
          assert.equal(afterPalateBuy.lockedMethod, '', `BUG-J #bt-scanner-buy-cta kept lockedMethod: ${JSON.stringify(afterPalateBuy)}`);
          assert.equal(afterPalateBuy.yieldOut, null, `BUG-J #bt-scanner-buy-cta kept yieldOut: ${JSON.stringify(afterPalateBuy)}`);
          assert.equal(afterPalateBuy.measuredBeverageG, null, `BUG-J #bt-scanner-buy-cta kept measuredBeverageG: ${JSON.stringify(afterPalateBuy)}`);
          assert.equal(afterPalateBuy.actualSecs, null, `BUG-J #bt-scanner-buy-cta kept actualSecs: ${JSON.stringify(afterPalateBuy)}`);
          assert.equal(afterPalateBuy.remBeforeBrew, 250, `BUG-J newly bought bag did not start at 250g: ${JSON.stringify(afterPalateBuy)}`);
          assert.equal(afterPalateBuy.doseG, 18, `BUG-J expected 18g dose on newly bought bag: ${JSON.stringify(afterPalateBuy)}`);

          await navigateDock(page, 'timer');
          await clickSelector(page, '#chrono-play-btn');
          await sleep(1100);
          await clickSelector(page, '#chrono-rate-btn');
          await assertStationActive(page, 'taste');
          const afterBuyBrew = await evalFn(page, () => {
            const bag0 = window.BTStorage?.getPrices?.()?.list?.[0] || null;
            return {
              bagName: bag0?.coffee || '',
              remAfterBrew: bag0 ? Number(bag0.rem_g) : null,
              preDeducted: Boolean(window.BTShell?.app?.brew?._preDeducted)
            };
          });
          assert.equal(afterBuyBrew.remAfterBrew, 232, `BUG-J failed to deduct 18g dose from newly bought bag (expected 232g): ${JSON.stringify(afterBuyBrew)}`);

          // 13. BUG-K: Coffees -> Detail Sheet -> Re-brew Exact Old Settings & Apply Fix & Brew Next reset active Chrono Timer
          await clickSelector(page, '[data-verdict="sour"]');
          await clickSelector(page, '#bt-step5-save-adjust-btn');
          await navigateDock(page, 'timer');
          await clickSelector(page, '#chrono-play-btn');
          await sleep(1100);
          await page.goto('/index.html?route=journal');
          await assertBooted(page);
          await clickByText(page, /Inspect Detail/i, { rootSelector: '#bt-tab-cellar-journal' });
          await clickByText(page, /Re-brew Exact Old Settings/i, { rootSelector: '#bt-screen-detail' });
          await assertStationActive(page, 'recipe');
          const afterDetailRebrew = await evalFn(page, () => ({
            timerSave: window.BTShell?.app?.timerSave || null
          }));
          assert.equal(Boolean(afterDetailRebrew.timerSave && afterDetailRebrew.timerSave.running), false, `BUG-K Re-brew Exact Old Settings kept timerSave.running=true: ${JSON.stringify(afterDetailRebrew)}`);
          await navigateDock(page, 'timer');
          const timerAfterRebrew = await evalFn(page, () => ({
            playTxt: (document.getElementById('chrono-play-btn')?.textContent || '').trim(),
            clockTxt: (document.getElementById('chrono-clock-txt')?.textContent || '').trim()
          }));
          assert.equal(timerAfterRebrew.playTxt, 'Start', `BUG-K Timer did not reset to Start: ${JSON.stringify(timerAfterRebrew)}`);
          assert.equal(timerAfterRebrew.clockTxt, '00:00', `BUG-K Timer clock did not reset to 00:00: ${JSON.stringify(timerAfterRebrew)}`);

          // Also verify Apply Fix & Brew Next resets active timer
          await clickSelector(page, '#chrono-play-btn');
          await sleep(1100);
          await page.goto('/index.html?route=journal');
          await assertBooted(page);
          await clickByText(page, /Inspect Detail/i, { rootSelector: '#bt-tab-cellar-journal' });
          await clickByText(page, /Apply Fix & Brew Next/i, { rootSelector: '#bt-screen-detail' });
          await assertStationActive(page, 'recipe');
          const afterApplyFix = await evalFn(page, () => Boolean(window.BTShell?.app?.timerSave?.running));
          assert.equal(afterApplyFix, false, 'BUG-K Apply Fix & Brew Next kept timerSave.running=true');

          // 14. BUG-L: xbloom-studio Espresso (- Fine past Step 10 -> Coarse + x 25) & Niche Zero Espresso (Coarse + x 25) cap <= 420 um and keep grindStep synced
          await navigateDock(page, 'gear');
          for (let g = 0; g < 6; g++) {
            const gTxt = await evalFn(page, () => document.getElementById('grinder-model-btn')?.textContent || '');
            if (/xBloom/i.test(gTxt)) break;
            await clickSelector(page, '#grinder-model-btn');
          }
          await clickSelector(page, '[data-brw="espresso"]');
          for (let f = 0; f < 4; f++) {
            await clickByText(page, /Fine/i, { rootSelector: '#mob-gear' });
          }
          const afterXbFineDrop = await evalFn(page, () => ({
            um: window.BTShell?.app?.brew?.grindUm,
            step: window.BTShell?.app?.brew?.grindStep
          }));
          assert.ok(afterXbFineDrop.um < 245 && afterXbFineDrop.um >= 130, `BUG-L xbloom - Fine x 4 did not drop below 245um: ${JSON.stringify(afterXbFineDrop)}`);
          assert.equal(afterXbFineDrop.step, 0, `BUG-L xbloom <245um leaked grindStep: ${JSON.stringify(afterXbFineDrop)}`);

          for (let c = 0; c < 25; c++) {
            await clickByText(page, /Coarse\s*\+/i, { rootSelector: '#mob-gear' });
          }
          const afterXbFineThenCoarse = await evalFn(page, () => ({
            grinderKey: window.BTShell?.app?.brew?.grinderKey || '',
            um: window.BTShell?.app?.brew?.grindUm,
            step: window.BTShell?.app?.brew?.grindStep,
            dialUnit: (document.getElementById('dial-unit-lbl')?.textContent || '').trim(),
            dialMain: (document.getElementById('dial-main-val')?.textContent || '').trim()
          }));
          assert.equal(afterXbFineThenCoarse.grinderKey, 'xbloom-studio');
          assert.ok(afterXbFineThenCoarse.um <= 420 && afterXbFineThenCoarse.um >= 380, `BUG-L xbloom - Fine -> Coarse + x 25 breached 420um: ${JSON.stringify(afterXbFineThenCoarse)}`);
          assert.ok(afterXbFineThenCoarse.step >= 24 && afterXbFineThenCoarse.step <= 26, `BUG-L xbloom did not re-sync grindStep <= 26: ${JSON.stringify(afterXbFineThenCoarse)}`);
          assert.equal(afterXbFineThenCoarse.dialUnit, 'Step', `BUG-L xbloom dialUnit did not re-engage Step: ${JSON.stringify(afterXbFineThenCoarse)}`);
          assert.equal(Number(afterXbFineThenCoarse.dialMain), afterXbFineThenCoarse.step, `BUG-L dialMain desynced from grindStep: ${JSON.stringify(afterXbFineThenCoarse)}`);

          // Niche Zero standard Espresso Coarse + x 25 caps <= 420 um
          for (let g = 0; g < 6; g++) {
            const gTxt = await evalFn(page, () => document.getElementById('grinder-model-btn')?.textContent || '');
            if (/Niche/i.test(gTxt)) break;
            await clickSelector(page, '#grinder-model-btn');
          }
          await clickSelector(page, '[data-brw="espresso"]');
          for (let c = 0; c < 25; c++) {
            await clickByText(page, /Coarse\s*\+/i, { rootSelector: '#mob-gear' });
          }
          const nicheEspMax = await evalFn(page, () => ({
            grinderKey: window.BTShell?.app?.brew?.grinderKey || '',
            um: window.BTShell?.app?.brew?.grindUm,
            step: window.BTShell?.app?.brew?.grindStep
          }));
          assert.equal(nicheEspMax.grinderKey, 'niche-zero');
          assert.ok(nicheEspMax.um <= 420 && nicheEspMax.um >= 380, `BUG-L Niche Zero Espresso Coarse + breached 420um: ${JSON.stringify(nicheEspMax)}`);
          assert.equal(nicheEspMax.step, 0, `BUG-L Niche Zero leaked grindStep: ${JSON.stringify(nicheEspMax)}`);

          // 15. BUG-M: Shared-brew / passport import flows (?route=loadshared & ?route=vault BT6:) clear stale brew/timer/taste state & deduct bag dose (250g -> 235g)
          await page.goto('/index.html?route=coffees');
          await assertBooted(page);
          await clickByText(page, /\+\s*Add Bag/i, { rootSelector: '#bt-tab-cellar-journal' });
          await fillInput(page, 'Bag coffee name', 'Worka Chelbesa Washed');
          await fillInput(page, 'Bag roaster', 'Sey Coffee');
          await clickByText(page, /Save Bag to Shelf/i, { rootSelector: '#bt-tab-cellar-journal' });
          const seededWorka = await evalFn(page, () => {
            const list = window.BTStorage?.getPrices?.()?.list || [];
            const bag = list.find((b) => /Worka Chelbesa Washed/i.test(String(b?.coffee || '')));
            return bag ? Number(bag.rem_g) : null;
          });
          assert.equal(seededWorka, 250, `BUG-M failed to pre-seed 250g Worka Chelbesa Washed bag: ${seededWorka}`);

          // 15a. ?route=loadshared (Try Sample BT6: Code -> Apply & Open Recipe ->)
          await navigateDock(page, 'beans');
          await clickSelector(page, '[data-sbag="onyx"]');
          await navigateDock(page, 'gear');
          await clickSelector(page, '[data-brw="v60"]');
          await navigateDock(page, 'timer');
          await clickSelector(page, '#chrono-play-btn');
          await sleep(1100);
          await clickSelector(page, '#chrono-rate-btn');
          await assertStationActive(page, 'taste');
          await navigateDock(page, 'timer');
          await clickSelector(page, '#chrono-play-btn');
          await sleep(600);
          await evalFn(page, () => {
            window.BTShell.app.recipeLocked = true;
            window.BTShell.app.lockedMethod = 'v60';
            window.BTShell.app.dialNote = { symptom: 'sour', change: ['test'] };
            window.BTShell.app.brew._preDeducted = true;
            window.BTShell.app.brew.yieldOut = 281;
            window.BTShell.app.brew.measuredBeverageG = 276;
            window.BTShell.app.brew.actualSecs = 45;
            window.BTShell.app.brew.actualFromTimer = true;
            window.BTShell.app.brew.pendingNextRecipe = { dose: 18 };
            window.BTShell.flushDraft();
          });

          await page.goto('/index.html?route=loadshared');
          await assertBooted(page);
          await clickByText(page, /Try Sample BT6: Code/i);
          await clickByText(page, /Apply & Open Recipe/i);
          await assertStationActive(page, 'recipe');
          const afterLoadShared = await evalFn(page, () => {
            const a = window.BTShell?.app;
            return {
              coffeeName: a?.coffee?.name || '',
              doseG: Number(a?.brew?.dose || 0),
              cupBrew: a?.cupBrew ?? null,
              preDeducted: a?.brew?._preDeducted ?? null,
              pendingNextRecipe: a?.brew?.pendingNextRecipe ?? null,
              yieldOut: a?.brew?.yieldOut ?? null,
              measuredBeverageG: a?.brew?.measuredBeverageG ?? null,
              actualSecs: a?.brew?.actualSecs ?? null,
              actualFromTimer: Boolean(a?.brew?.actualFromTimer),
              dialAdaptation: a?.brew?.dialAdaptation ?? null,
              dialNote: a?.dialNote ?? null,
              recipeLocked: Boolean(a?.recipeLocked),
              lockedMethod: a?.lockedMethod || '',
              timerRunning: Boolean(a?.timerSave?.running)
            };
          });
          assert.match(afterLoadShared.coffeeName, /Worka Chelbesa Washed/i);
          assert.equal(afterLoadShared.doseG, 15, `BUG-M loadshared expected 15g dose: ${JSON.stringify(afterLoadShared)}`);
          assert.equal(afterLoadShared.cupBrew, null, `BUG-M loadshared kept stale cupBrew: ${JSON.stringify(afterLoadShared)}`);
          assert.equal(afterLoadShared.preDeducted, null, `BUG-M loadshared kept _preDeducted: ${JSON.stringify(afterLoadShared)}`);
          assert.equal(afterLoadShared.pendingNextRecipe, null, `BUG-M loadshared kept pendingNextRecipe: ${JSON.stringify(afterLoadShared)}`);
          assert.equal(afterLoadShared.yieldOut, null, `BUG-M loadshared kept yieldOut: ${JSON.stringify(afterLoadShared)}`);
          assert.equal(afterLoadShared.measuredBeverageG, null, `BUG-M loadshared kept measuredBeverageG: ${JSON.stringify(afterLoadShared)}`);
          assert.equal(afterLoadShared.actualSecs, null, `BUG-M loadshared kept actualSecs: ${JSON.stringify(afterLoadShared)}`);
          assert.equal(afterLoadShared.actualFromTimer, false, `BUG-M loadshared kept actualFromTimer=true: ${JSON.stringify(afterLoadShared)}`);
          assert.equal(afterLoadShared.dialAdaptation, null, `BUG-M loadshared kept dialAdaptation: ${JSON.stringify(afterLoadShared)}`);
          assert.equal(afterLoadShared.dialNote, null, `BUG-M loadshared kept dialNote: ${JSON.stringify(afterLoadShared)}`);
          assert.equal(afterLoadShared.recipeLocked, false, `BUG-M loadshared kept recipeLocked=true: ${JSON.stringify(afterLoadShared)}`);
          assert.equal(afterLoadShared.lockedMethod, '', `BUG-M loadshared kept lockedMethod: ${JSON.stringify(afterLoadShared)}`);
          assert.equal(afterLoadShared.timerRunning, false, `BUG-M loadshared kept timerSave.running=true: ${JSON.stringify(afterLoadShared)}`);

          await navigateDock(page, 'timer');
          await clickSelector(page, '#chrono-play-btn');
          await sleep(1100);
          await clickSelector(page, '#chrono-rate-btn');
          await assertStationActive(page, 'taste');
          const afterLoadSharedBrew = await evalFn(page, () => {
            const list = window.BTStorage?.getPrices?.()?.list || [];
            const bag = list.find((b) => /Worka Chelbesa Washed/i.test(String(b?.coffee || '')));
            return {
              remG: bag ? Number(bag.rem_g) : null,
              preDeducted: Boolean(window.BTShell?.app?.brew?._preDeducted)
            };
          });
          assert.equal(afterLoadSharedBrew.remG, 235, `BUG-M loadshared failed to deduct 15g dose (expected 235g): ${JSON.stringify(afterLoadSharedBrew)}`);

          // 15b. ?route=vault (Restore Pasted Code / QR with BT6:)
          await evalFn(page, () => {
            const pr = window.BTStorage?.getPrices?.();
            if (pr && Array.isArray(pr.list)) {
              pr.list = pr.list.map((b) => (/Worka Chelbesa Washed/i.test(String(b?.coffee || '')) ? Object.assign({}, b, { rem_g: 250, size: 250, finished: '' }) : b));
              window.BTStorage.savePrices(pr.list);
            }
          });
          await navigateDock(page, 'beans');
          await clickSelector(page, '[data-sbag="onyx"]');
          await navigateDock(page, 'gear');
          await clickSelector(page, '[data-brw="v60"]');
          await navigateDock(page, 'timer');
          await clickSelector(page, '#chrono-play-btn');
          await sleep(1100);
          await clickSelector(page, '#chrono-rate-btn');
          await assertStationActive(page, 'taste');
          await navigateDock(page, 'timer');
          await clickSelector(page, '#chrono-play-btn');
          await sleep(600);
          await evalFn(page, () => {
            window.BTShell.app.recipeLocked = true;
            window.BTShell.app.lockedMethod = 'v60';
            window.BTShell.app.dialNote = { symptom: 'bitter', change: ['test'] };
            window.BTShell.app.brew._preDeducted = true;
            window.BTShell.app.brew.yieldOut = 281;
            window.BTShell.app.brew.measuredBeverageG = 276;
            window.BTShell.app.brew.actualSecs = 45;
            window.BTShell.app.brew.actualFromTimer = true;
            window.BTShell.app.brew.pendingNextRecipe = { dose: 18 };
            window.BTShell.flushDraft();
          });

          const bt6Payload = {
            v: 6,
            n: 'Worka Chelbesa Washed',
            r: 'Sey Coffee',
            o: 'Ethiopia',
            p: 'washed',
            rl: 'ultra-light',
            m: 'origami',
            st: 'origami-cone',
            d: 15,
            w: 250,
            ra: 16.7,
            tc: 96,
            um: 535,
            gk: '1zpresso-zp6',
            gs: 'Dial 3.9 (39c)'
          };
          const bt6Code = 'BT6:' + Buffer.from(JSON.stringify(bt6Payload), 'utf8').toString('base64url');
          await page.goto('/index.html?route=vault');
          await assertBooted(page);
          await clickByText(page, /Advanced Multi-Part Backups/i);
          await fillInput(page, 'textarea.bt-lab-textarea', bt6Code);
          await clickByText(page, /Restore Pasted Code \/ QR/i);
          await assertStationActive(page, 'recipe');
          const afterVaultRestore = await evalFn(page, () => {
            const a = window.BTShell?.app;
            return {
              coffeeName: a?.coffee?.name || '',
              doseG: Number(a?.brew?.dose || 0),
              cupBrew: a?.cupBrew ?? null,
              preDeducted: a?.brew?._preDeducted ?? null,
              pendingNextRecipe: a?.brew?.pendingNextRecipe ?? null,
              yieldOut: a?.brew?.yieldOut ?? null,
              measuredBeverageG: a?.brew?.measuredBeverageG ?? null,
              actualSecs: a?.brew?.actualSecs ?? null,
              actualFromTimer: Boolean(a?.brew?.actualFromTimer),
              dialAdaptation: a?.brew?.dialAdaptation ?? null,
              dialNote: a?.dialNote ?? null,
              recipeLocked: Boolean(a?.recipeLocked),
              lockedMethod: a?.lockedMethod || '',
              timerRunning: Boolean(a?.timerSave?.running)
            };
          });
          assert.match(afterVaultRestore.coffeeName, /Worka Chelbesa Washed/i);
          assert.equal(afterVaultRestore.doseG, 15, `BUG-M vault BT6 expected 15g dose: ${JSON.stringify(afterVaultRestore)}`);
          assert.equal(afterVaultRestore.cupBrew, null, `BUG-M vault BT6 kept stale cupBrew: ${JSON.stringify(afterVaultRestore)}`);
          assert.equal(afterVaultRestore.preDeducted, null, `BUG-M vault BT6 kept _preDeducted: ${JSON.stringify(afterVaultRestore)}`);
          assert.equal(afterVaultRestore.pendingNextRecipe, null, `BUG-M vault BT6 kept pendingNextRecipe: ${JSON.stringify(afterVaultRestore)}`);
          assert.equal(afterVaultRestore.yieldOut, null, `BUG-M vault BT6 kept yieldOut: ${JSON.stringify(afterVaultRestore)}`);
          assert.equal(afterVaultRestore.measuredBeverageG, null, `BUG-M vault BT6 kept measuredBeverageG: ${JSON.stringify(afterVaultRestore)}`);
          assert.equal(afterVaultRestore.actualSecs, null, `BUG-M vault BT6 kept actualSecs: ${JSON.stringify(afterVaultRestore)}`);
          assert.equal(afterVaultRestore.actualFromTimer, false, `BUG-M vault BT6 kept actualFromTimer=true: ${JSON.stringify(afterVaultRestore)}`);
          assert.equal(afterVaultRestore.dialAdaptation, null, `BUG-M vault BT6 kept dialAdaptation: ${JSON.stringify(afterVaultRestore)}`);
          assert.equal(afterVaultRestore.dialNote, null, `BUG-M vault BT6 kept dialNote: ${JSON.stringify(afterVaultRestore)}`);
          assert.equal(afterVaultRestore.recipeLocked, false, `BUG-M vault BT6 kept recipeLocked=true: ${JSON.stringify(afterVaultRestore)}`);
          assert.equal(afterVaultRestore.lockedMethod, '', `BUG-M vault BT6 kept lockedMethod: ${JSON.stringify(afterVaultRestore)}`);
          assert.equal(afterVaultRestore.timerRunning, false, `BUG-M vault BT6 kept timerSave.running=true: ${JSON.stringify(afterVaultRestore)}`);

          await navigateDock(page, 'timer');
          await clickSelector(page, '#chrono-play-btn');
          await sleep(1100);
          await clickSelector(page, '#chrono-rate-btn');
          await assertStationActive(page, 'taste');
          const afterVaultBrew = await evalFn(page, () => {
            const list = window.BTStorage?.getPrices?.()?.list || [];
            const bag = list.find((b) => /Worka Chelbesa Washed/i.test(String(b?.coffee || '')));
            return {
              remG: bag ? Number(bag.rem_g) : null,
              preDeducted: Boolean(window.BTShell?.app?.brew?._preDeducted)
            };
          });
          assert.equal(afterVaultBrew.remG, 235, `BUG-M vault BT6 failed to deduct 15g dose (expected 235g): ${JSON.stringify(afterVaultBrew)}`);

          // Helper for BUG-N dirty state setup (reset Worka Chelbesa Washed to 250g + Onyx post-brew + running Chrono Timer + stale telemetry)
          const seedDirtyOnyxAndWorka = async (symptom) => {
            await evalFn(page, () => {
              const pr = window.BTStorage?.getPrices?.();
              if (pr && Array.isArray(pr.list)) {
                pr.list = pr.list.map((b) => (/Worka Chelbesa Washed/i.test(String(b?.coffee || '')) ? Object.assign({}, b, { rem_g: 250, size: 250, finished: '' }) : b));
                window.BTStorage.savePrices(pr.list);
              }
            });
            await navigateDock(page, 'beans');
            await clickSelector(page, '[data-sbag="onyx"]');
            await navigateDock(page, 'gear');
            await clickSelector(page, '[data-brw="v60"]');
            await navigateDock(page, 'timer');
            await clickSelector(page, '#chrono-play-btn');
            await sleep(1100);
            await clickSelector(page, '#chrono-rate-btn');
            await assertStationActive(page, 'taste');
            await navigateDock(page, 'timer');
            await clickSelector(page, '#chrono-play-btn');
            await sleep(600);
            await evalFn(page, (sym) => {
              window.BTShell.app.recipeLocked = true;
              window.BTShell.app.lockedMethod = 'v60';
              window.BTShell.app.dialNote = { symptom: sym, change: ['test'] };
              window.BTShell.app.brew._preDeducted = true;
              window.BTShell.app.brew.yieldOut = 281;
              window.BTShell.app.brew.measuredBeverageG = 276;
              window.BTShell.app.brew.actualSecs = 45;
              window.BTShell.app.brew.actualFromTimer = true;
              window.BTShell.app.brew.pendingNextRecipe = { dose: 18 };
              window.BTShell.flushDraft();
            }, symptom);
          };

          const readSharedResetAudit = async () => evalFn(page, () => {
            const a = window.BTShell?.app;
            return {
              coffeeName: a?.coffee?.name || '',
              doseG: Number(a?.brew?.dose || 0),
              cupBrew: a?.cupBrew ?? null,
              preDeducted: a?.brew?._preDeducted ?? null,
              pendingNextRecipe: a?.brew?.pendingNextRecipe ?? null,
              yieldOut: a?.brew?.yieldOut ?? null,
              measuredBeverageG: a?.brew?.measuredBeverageG ?? null,
              actualSecs: a?.brew?.actualSecs ?? null,
              actualFromTimer: Boolean(a?.brew?.actualFromTimer),
              dialAdaptation: a?.brew?.dialAdaptation ?? null,
              dialNote: a?.dialNote ?? null,
              recipeLocked: Boolean(a?.recipeLocked),
              lockedMethod: a?.lockedMethod || '',
              timerRunning: Boolean(a?.timerSave?.running)
            };
          });

          // 15c. BUG-N: Boot deep-link /index.html?bt6=... clears dirty brew/timer/taste state & deducts 250g -> 235g
          await seedDirtyOnyxAndWorka('sour');
          const bt6Param = Buffer.from(JSON.stringify(bt6Payload), 'utf8').toString('base64url');
          await page.goto('/index.html?bt6=' + bt6Param);
          await assertBooted(page);
          await assertStationActive(page, 'recipe');
          const afterBootBt6 = await readSharedResetAudit();
          assert.match(afterBootBt6.coffeeName, /Worka Chelbesa Washed/i);
          assert.equal(afterBootBt6.doseG, 15, `BUG-N boot ?bt6= expected 15g dose: ${JSON.stringify(afterBootBt6)}`);
          assert.equal(afterBootBt6.cupBrew, null, `BUG-N boot ?bt6= kept stale cupBrew: ${JSON.stringify(afterBootBt6)}`);
          assert.equal(afterBootBt6.preDeducted, null, `BUG-N boot ?bt6= kept _preDeducted: ${JSON.stringify(afterBootBt6)}`);
          assert.equal(afterBootBt6.pendingNextRecipe, null, `BUG-N boot ?bt6= kept pendingNextRecipe: ${JSON.stringify(afterBootBt6)}`);
          assert.equal(afterBootBt6.yieldOut, null, `BUG-N boot ?bt6= kept yieldOut: ${JSON.stringify(afterBootBt6)}`);
          assert.equal(afterBootBt6.measuredBeverageG, null, `BUG-N boot ?bt6= kept measuredBeverageG: ${JSON.stringify(afterBootBt6)}`);
          assert.equal(afterBootBt6.actualSecs, null, `BUG-N boot ?bt6= kept actualSecs: ${JSON.stringify(afterBootBt6)}`);
          assert.equal(afterBootBt6.actualFromTimer, false, `BUG-N boot ?bt6= kept actualFromTimer=true: ${JSON.stringify(afterBootBt6)}`);
          assert.equal(afterBootBt6.dialAdaptation, null, `BUG-N boot ?bt6= kept dialAdaptation: ${JSON.stringify(afterBootBt6)}`);
          assert.equal(afterBootBt6.dialNote, null, `BUG-N boot ?bt6= kept dialNote: ${JSON.stringify(afterBootBt6)}`);
          assert.equal(afterBootBt6.recipeLocked, false, `BUG-N boot ?bt6= kept recipeLocked=true: ${JSON.stringify(afterBootBt6)}`);
          assert.equal(afterBootBt6.lockedMethod, '', `BUG-N boot ?bt6= kept lockedMethod: ${JSON.stringify(afterBootBt6)}`);
          assert.equal(afterBootBt6.timerRunning, false, `BUG-N boot ?bt6= kept timerSave.running=true: ${JSON.stringify(afterBootBt6)}`);

          await navigateDock(page, 'timer');
          await clickSelector(page, '#chrono-play-btn');
          await sleep(1100);
          await clickSelector(page, '#chrono-rate-btn');
          await assertStationActive(page, 'taste');
          const afterBootBt6Brew = await evalFn(page, () => {
            const list = window.BTStorage?.getPrices?.()?.list || [];
            const bag = list.find((b) => /Worka Chelbesa Washed/i.test(String(b?.coffee || '')));
            return { remG: bag ? Number(bag.rem_g) : null };
          });
          assert.equal(afterBootBt6Brew.remG, 235, `BUG-N boot ?bt6= failed to deduct 15g dose (expected 235g): ${JSON.stringify(afterBootBt6Brew)}`);

          // 15d. BUG-N: hashchange #bp1=... clears dirty brew/timer/taste state & deducts 250g -> 235g
          await seedDirtyOnyxAndWorka('bitter');
          const bt1Payload = {
            n: 'Worka Chelbesa Washed',
            r: 'Sey Coffee',
            o: 'Ethiopia',
            p: 'washed',
            rl: 'ultra-light',
            m: 'v60',
            d: 15,
            w: 250,
            t: 96,
            u: 535,
            g: '1zpresso-zp6'
          };
          const bt1B64 = Buffer.from(JSON.stringify(bt1Payload), 'utf8').toString('base64url');
          await evalFn(page, (h) => { window.location.hash = h; }, '#bp1=' + bt1B64);
          await waitFor(
            async () => evalFn(page, () => /Worka Chelbesa Washed/i.test(window.BTShell?.app?.coffee?.name || '') && window.BTShell?.app?.brewStep === 'recipe'),
            { timeoutMs: 5000, label: 'hashchange #bp1= did not apply shared brew' }
          );
          await assertStationActive(page, 'recipe');
          const afterHashBp1 = await readSharedResetAudit();
          assert.match(afterHashBp1.coffeeName, /Worka Chelbesa Washed/i);
          assert.equal(afterHashBp1.doseG, 15, `BUG-N hashchange #bp1= expected 15g dose: ${JSON.stringify(afterHashBp1)}`);
          assert.equal(afterHashBp1.cupBrew, null, `BUG-N hashchange #bp1= kept stale cupBrew: ${JSON.stringify(afterHashBp1)}`);
          assert.equal(afterHashBp1.preDeducted, null, `BUG-N hashchange #bp1= kept _preDeducted: ${JSON.stringify(afterHashBp1)}`);
          assert.equal(afterHashBp1.pendingNextRecipe, null, `BUG-N hashchange #bp1= kept pendingNextRecipe: ${JSON.stringify(afterHashBp1)}`);
          assert.equal(afterHashBp1.yieldOut, null, `BUG-N hashchange #bp1= kept yieldOut: ${JSON.stringify(afterHashBp1)}`);
          assert.equal(afterHashBp1.measuredBeverageG, null, `BUG-N hashchange #bp1= kept measuredBeverageG: ${JSON.stringify(afterHashBp1)}`);
          assert.equal(afterHashBp1.actualSecs, null, `BUG-N hashchange #bp1= kept actualSecs: ${JSON.stringify(afterHashBp1)}`);
          assert.equal(afterHashBp1.actualFromTimer, false, `BUG-N hashchange #bp1= kept actualFromTimer=true: ${JSON.stringify(afterHashBp1)}`);
          assert.equal(afterHashBp1.dialAdaptation, null, `BUG-N hashchange #bp1= kept dialAdaptation: ${JSON.stringify(afterHashBp1)}`);
          assert.equal(afterHashBp1.dialNote, null, `BUG-N hashchange #bp1= kept dialNote: ${JSON.stringify(afterHashBp1)}`);
          assert.equal(afterHashBp1.recipeLocked, false, `BUG-N hashchange #bp1= kept recipeLocked=true: ${JSON.stringify(afterHashBp1)}`);
          assert.equal(afterHashBp1.lockedMethod, '', `BUG-N hashchange #bp1= kept lockedMethod: ${JSON.stringify(afterHashBp1)}`);
          assert.equal(afterHashBp1.timerRunning, false, `BUG-N hashchange #bp1= kept timerSave.running=true: ${JSON.stringify(afterHashBp1)}`);

          await navigateDock(page, 'timer');
          await clickSelector(page, '#chrono-play-btn');
          await sleep(1100);
          await clickSelector(page, '#chrono-rate-btn');
          await assertStationActive(page, 'taste');
          const afterHashBp1Brew = await evalFn(page, () => {
            const list = window.BTStorage?.getPrices?.()?.list || [];
            const bag = list.find((b) => /Worka Chelbesa Washed/i.test(String(b?.coffee || '')));
            return { remG: bag ? Number(bag.rem_g) : null };
          });
          assert.equal(afterHashBp1Brew.remG, 235, `BUG-N hashchange #bp1= failed to deduct 15g dose (expected 235g): ${JSON.stringify(afterHashBp1Brew)}`);

          // 15e. BUG-O: ?route=loadshared decodes bp1:<validBt1Payload> cleanly (Ready to Import + Apply & Open Recipe ->)
          await page.goto('/index.html?route=loadshared');
          await assertBooted(page);
          await fillInput(page, 'textarea[aria-label="Shared brew recipe code"]', 'bp1:' + bt1B64);
          const loadSharedBp1Preview = await evalFn(page, () => {
            const sheet = document.querySelector('[role="dialog"], .bt-sheet, #bt-sheet-host');
            const txt = sheet ? (sheet.innerText || '') : (document.body.innerText || '');
            const btns = Array.from(document.querySelectorAll('button'));
            const applyBtn = btns.find((b) => /Apply & Open Recipe/i.test(b.textContent || ''));
            return {
              hasReady: /Ready to Import/i.test(txt),
              hasApplyBtn: Boolean(applyBtn && !applyBtn.disabled)
            };
          });
          assert.equal(loadSharedBp1Preview.hasReady, true, `BUG-O ?route=loadshared bp1: missing Ready to Import: ${JSON.stringify(loadSharedBp1Preview)}`);
          assert.equal(loadSharedBp1Preview.hasApplyBtn, true, `BUG-O ?route=loadshared bp1: missing enabled Apply & Open Recipe button: ${JSON.stringify(loadSharedBp1Preview)}`);
          await clickByText(page, /Apply & Open Recipe/i);
          await assertStationActive(page, 'recipe');
          const afterLoadSharedBp1 = await readSharedResetAudit();
          assert.match(afterLoadSharedBp1.coffeeName, /Worka Chelbesa Washed/i);
          assert.equal(afterLoadSharedBp1.doseG, 15, `BUG-O ?route=loadshared bp1: expected 15g dose: ${JSON.stringify(afterLoadSharedBp1)}`);

          assertNoRuntimeErrors(page, 'T5-01');
        })
    },

    // ==================== T5-02: BUG-4 Chrono Timer Persistence Across Reload ====================
    {
      id: 'T5-02',
      name: '#chrono-play-btn timerSave.running persistence, elapsed resume, pause/reset & cold-boot Bar guard',
      run: (runner) =>
        runner.withIsolatedPage(async (page) => {
          await bootApp(page, VP_MOBILE);
          // Cold boot without timerSave lands on Bar
          await assertStationActive(page, 'start');

          await navigateDock(page, 'timer');
          await clickSelector(page, '#chrono-play-btn');
          await sleep(1600);

          const beforeReload = await evalFn(page, () => {
            const raw = localStorage.getItem('brew-and-cup-draft-v1');
            const parsed = raw ? JSON.parse(raw) : null;
            return {
              playTxt: (document.getElementById('chrono-play-btn')?.textContent || '').trim(),
              clock: (document.getElementById('chrono-clock-txt')?.textContent || '').trim(),
              timerSave: parsed?.app?.timerSave || null
            };
          });
          assert.equal(beforeReload.playTxt, 'Pause', `Expected Pause after clicking Start: ${JSON.stringify(beforeReload)}`);
          assert.equal(beforeReload.timerSave?.running, true, `timerSave.running not persisted to LS: ${JSON.stringify(beforeReload)}`);
          assert.ok(beforeReload.timerSave?.startedAtMs > 0, 'timerSave.startedAtMs missing');

          // Reload while running -> must restore directly to Timer running & ticking forward
          await page.reload();
          await assertBooted(page);
          await assertStationActive(page, 'timer');
          const afterReload1 = await evalFn(page, () => ({
            playTxt: (document.getElementById('chrono-play-btn')?.textContent || '').trim(),
            clock: (document.getElementById('chrono-clock-txt')?.textContent || '').trim()
          }));
          assert.equal(afterReload1.playTxt, 'Pause', `Expected Pause after reload while running: ${JSON.stringify(afterReload1)}`);
          const parseMmSs = (s) => {
            const [m, sec] = String(s || '0:0').split(':').map(Number);
            return m * 60 + sec;
          };
          const secAfterReload = parseMmSs(afterReload1.clock);
          assert.ok(secAfterReload >= 1 && secAfterReload < 20, `Hydrated clock out of expected [1..19]s range: ${afterReload1.clock}`);

          await sleep(1500);
          const afterDwell = await evalFn(page, () => (document.getElementById('chrono-clock-txt')?.textContent || '').trim());
          assert.ok(parseMmSs(afterDwell) > secAfterReload, `Hydrated timer did not keep ticking (${afterReload1.clock} -> ${afterDwell})`);

          // Pause -> reload lands on Bar, navigating to Timer restores paused elapsedS & Resume
          await clickSelector(page, '#chrono-play-btn');
          const pausedSave = await evalFn(page, () => {
            const parsed = JSON.parse(localStorage.getItem('brew-and-cup-draft-v1') || '{}');
            return {
              playTxt: (document.getElementById('chrono-play-btn')?.textContent || '').trim(),
              timerSave: parsed?.app?.timerSave || null
            };
          });
          assert.equal(pausedSave.playTxt, 'Resume');
          assert.equal(pausedSave.timerSave?.running, false);
          assert.ok(pausedSave.timerSave?.elapsedS >= 2, `Paused elapsedS not saved: ${JSON.stringify(pausedSave)}`);

          await page.reload();
          await assertBooted(page);
          await assertStationActive(page, 'start');
          await navigateDock(page, 'timer');
          const hydratedPaused = await evalFn(page, () => ({
            playTxt: (document.getElementById('chrono-play-btn')?.textContent || '').trim(),
            clock: (document.getElementById('chrono-clock-txt')?.textContent || '').trim()
          }));
          assert.equal(hydratedPaused.playTxt, 'Resume');
          assert.ok(parseMmSs(hydratedPaused.clock) >= 2, `Paused clock reset to 00:00: ${JSON.stringify(hydratedPaused)}`);

          // Reset clears timerSave completely
          await clickSelector(page, '#chrono-reset-btn');
          const afterReset = await evalFn(page, () => {
            const parsed = JSON.parse(localStorage.getItem('brew-and-cup-draft-v1') || '{}');
            return {
              playTxt: (document.getElementById('chrono-play-btn')?.textContent || '').trim(),
              clock: (document.getElementById('chrono-clock-txt')?.textContent || '').trim(),
              timerSave: parsed?.app?.timerSave || null
            };
          });
          assert.equal(afterReset.playTxt, 'Start');
          assert.equal(afterReset.clock, '00:00');
          assert.equal(afterReset.timerSave, null);

          assertNoRuntimeErrors(page, 'T5-02');
        })
    },

    // ==================== T5-03: MIN-1 & xBloom BLE Adversarial Edges ====================
    {
      id: 'T5-03',
      name: 'xBloom BLE rapid double-click lock, split/malformed 0xFFE2 packets & mid-brew gattserverdisconnected cleanup',
      run: (runner) =>
        runner.withIsolatedPage(async (page) => {
          await bootApp(page, VP_MOBILE);
          await installXBloomGattMock(page);

          // Augment mock with exposed hooks for split/malformed 0xFFE2 packets and gattserverdisconnected
          await evalFn(page, () => {
            const origGetDevices = navigator.bluetooth.getDevices;
            const origRequestDevice = navigator.bluetooth.requestDevice;
            const patchDev = (dev) => {
              if (!dev || dev.__t5Patched) return dev;
              dev.__t5Patched = true;
              const discListeners = [];
              const origAdd = dev.addEventListener?.bind(dev);
              dev.addEventListener = (ev, fn) => {
                if (ev === 'gattserverdisconnected') discListeners.push(fn);
                if (origAdd) origAdd(ev, fn);
              };
              const origConnect = dev.gatt.connect.bind(dev.gatt);
              let ffe2NotifyFn = null;
              dev.gatt.connect = async () => {
                const srv = await origConnect();
                const origGetPrimaryServices = srv.getPrimaryServices.bind(srv);
                srv.getPrimaryServices = async () => {
                  const svcs = await origGetPrimaryServices();
                  const cmdSvc = svcs.find((s) => String(s.uuid).includes('e0ff'));
                  if (cmdSvc) {
                    const chars = await cmdSvc.getCharacteristics();
                    const c2 = chars.find((c) => String(c.uuid).includes('ffe2'));
                    if (c2 && !c2.__t5Wrapped) {
                      c2.__t5Wrapped = true;
                      const origC2Add = c2.addEventListener.bind(c2);
                      c2.addEventListener = (ev, fn) => {
                        if (ev === 'characteristicvaluechanged') ffe2NotifyFn = fn;
                        origC2Add(ev, fn);
                      };
                    }
                  }
                  return svcs;
                };
                return srv;
              };
              window.__t5BleMock = {
                emitRawFfe2: (bytesArr) => {
                  if (!ffe2NotifyFn) return false;
                  const u8 = new Uint8Array(bytesArr);
                  ffe2NotifyFn({ target: { value: new DataView(u8.buffer, u8.byteOffset, u8.byteLength) } });
                  return true;
                },
                buildStatusFrame: (stageCode) => {
                  const Codecs = window.BTBleCodecs;
                  const payload = new Uint8Array(63);
                  const enc = new TextEncoder();
                  payload.set(enc.encode('XB889900'), 0);
                  payload.set(enc.encode('Studio'), 13);
                  payload.set(enc.encode('V12.0D.500'), 19);
                  payload[33] = 1;
                  payload[35] = stageCode;
                  payload[37] = 93;
                  const total = 12 + payload.length;
                  const head = new Uint8Array(10 + payload.length);
                  const dv = new DataView(head.buffer);
                  head[0] = 0x58; head[1] = 0x02; head[2] = 0x07;
                  dv.setUint16(3, 40521, true);
                  dv.setUint32(5, total, true);
                  head[9] = 0xC1;
                  head.set(payload, 10);
                  const crc = Codecs.checksums.crc16Kermit(head);
                  const out = new Uint8Array(total);
                  out.set(head, 0);
                  out[total - 2] = crc[0];
                  out[total - 1] = crc[1];
                  return Array.from(out);
                },
                triggerDisconnect: () => {
                  dev.gatt.connected = false;
                  discListeners.forEach((fn) => fn({ target: dev }));
                }
              };
              return dev;
            };
            navigator.bluetooth.requestDevice = async (...a) => patchDev(await origRequestDevice(...a));
            navigator.bluetooth.getDevices = async (...a) => (await origGetDevices(...a)).map(patchDev);
          });

          await navigateDock(page, 'recipe');
          await clickSelector(page, '#bt-xbloom-pair-ble-btn');
          await waitFor(
            () => evalFn(page, () => {
              const st = window.BTBle?.getState?.();
              return Boolean(
                st?.xbloomConnected === true &&
                st?.xbloomHandshakeOk === true &&
                Array.isArray(window.__xbMockTxCmds) &&
                window.__xbMockTxCmds.includes(8100)
              );
            }),
            {
              timeoutMs: 6000,
              label: 'xBloom BLE paired & 8100 handshake complete'
            }
          );

          // Clear initial handshake cmds, then rapid double-click #bt-xbloom-send-ble-btn
          await evalFn(page, () => { window.__xbMockTxCmds = []; });
          await evalFn(page, () => {
            const btn = document.getElementById('bt-xbloom-send-ble-btn');
            btn.click();
            btn.click();
          });
          await waitFor(
            () => evalFn(page, () => window.__xbMockTxCmds.includes(8001)),
            { timeoutMs: 5000, label: 'single recipe push completed' }
          );
          await sleep(600);
          const pushRes = await evalFn(page, () => ({
            txCmds: window.__xbMockTxCmds.slice(),
            crcBad: window.__xbMockCrcBad,
            btnDisabledAfter: Boolean(document.getElementById('bt-xbloom-send-ble-btn')?.disabled),
            armed: Boolean(window.BTBle?.getState?.()?.xbloomRecipeArmed)
          }));
          const count8001 = pushRes.txCmds.filter((c) => c === 8001).length;
          const count8102 = pushRes.txCmds.filter((c) => c === 8102).length;
          assert.equal(count8001, 1, `Duplicate 8001 TX on rapid double-click: ${JSON.stringify(pushRes)}`);
          assert.equal(count8102, 1, `Duplicate 8102 TX on rapid double-click: ${JSON.stringify(pushRes)}`);
          assert.equal(pushRes.crcBad, 0);
          assert.equal(pushRes.btnDisabledAfter, false, 'Push button stayed disabled after settle');
          assert.equal(pushRes.armed, true);

          // Also verify Step 4 Timer #bt-timer-xbloom-push-btn double-click lock
          await navigateDock(page, 'timer');
          await evalFn(page, () => { window.__xbMockTxCmds = []; });
          await evalFn(page, () => {
            const b4 = document.getElementById('bt-timer-xbloom-push-btn');
            if (b4) { b4.click(); b4.click(); }
          });
          await waitFor(
            () => evalFn(page, () => window.__xbMockTxCmds.includes(8001)),
            { timeoutMs: 5000, label: 'step4 single recipe push completed' }
          );
          await sleep(450);
          const push4Res = await evalFn(page, () => ({
            txCmds: window.__xbMockTxCmds.slice(),
            btnDisabledAfter: Boolean(document.getElementById('bt-timer-xbloom-push-btn')?.disabled)
          }));
          assert.equal(push4Res.txCmds.filter((c) => c === 8001).length, 1, `Duplicate Step 4 push TX: ${JSON.stringify(push4Res)}`);
          assert.equal(push4Res.btnDisabledAfter, false, 'Step 4 push button stayed disabled after settle');

          // Navigate back to recipe, feed malformed garbage bytes + 3-way split valid 0xFFE2 frame (grinding)
          await navigateDock(page, 'recipe');
          const splitOk = await evalFn(page, async () => {
            window.__t5BleMock.emitRawFfe2([0xFF, 0x00, 0xAA, 0x55, 0x13]); // garbage
            const frame = window.__t5BleMock.buildStatusFrame(3); // 3 = grinding in codec
            window.__t5BleMock.emitRawFfe2(frame.slice(0, 7));
            await new Promise((r) => setTimeout(r, 20));
            window.__t5BleMock.emitRawFfe2(frame.slice(7, 29));
            await new Promise((r) => setTimeout(r, 20));
            window.__t5BleMock.emitRawFfe2(frame.slice(29));
            await new Promise((r) => setTimeout(r, 50));
            const st = window.BTBle?.getState?.() || {};
            return { stage: st.xbloomStage, connected: st.xbloomConnected };
          });
          assert.equal(splitOk.connected, true);
          assert.ok(Boolean(splitOk.stage), `Split 0xFFE2 status lost stage: ${JSON.stringify(splitOk)}`);

          // Mid-brew gattserverdisconnected cleanup
          await evalFn(page, () => window.__t5BleMock.triggerDisconnect());
          await sleep(150);
          const afterDisc = await evalFn(page, () => {
            const st = window.BTBle?.getState?.() || {};
            const pairVis = Boolean(document.getElementById('bt-xbloom-pair-ble-btn') && getComputedStyle(document.getElementById('bt-xbloom-pair-ble-btn')).display !== 'none');
            const reconnVis = Boolean(document.getElementById('bt-xbloom-reconnect-ble-btn') && getComputedStyle(document.getElementById('bt-xbloom-reconnect-ble-btn')).display !== 'none');
            return { connected: st.xbloomConnected, pairVis, reconnVis };
          });
          assert.equal(afterDisc.connected, false, `gattserverdisconnected left xbloomConnected=true: ${JSON.stringify(afterDisc)}`);
          assert.ok(afterDisc.pairVis || afterDisc.reconnVis, `Reconnect/Pair affordance hidden after disconnect: ${JSON.stringify(afterDisc)}`);

          assertNoRuntimeErrors(page, 'T5-03');
        })
    },

    // ==================== T5-04: All-18 LS Corruption + Comprehensive XSS ====================
    {
      id: 'T5-04',
      name: 'All-18 LS_KEYS + coffees/aroma corruption recovery and comprehensive XSS escaping across all views',
      run: (runner) =>
        runner.withIsolatedPage(async (page) => {
          await bootApp(page, VP_MOBILE);

          // 1. Corrupt all 20 LS keys with invalid JSON
          await evalFn(page, (keys20) => {
            for (const k of keys20) localStorage.setItem(k, '{corrupt_json_!@#');
          }, LS_KEYS_20);
          await page.reload();
          await assertBooted(page);

          // 2. Seed partial objects in draft + coffees + history
          await evalFn(page, () => {
            localStorage.setItem('brew-and-cup-draft-v1', JSON.stringify({ app: { coffee: {}, brew: {} }, at: Date.now() }));
            localStorage.setItem('brew-and-cup-coffees-v1', JSON.stringify([{ name: null }]));
            localStorage.setItem('brew-and-cup-history-v1', JSON.stringify([{ id: 'partial-1' }]));
          });
          await page.reload();
          await assertBooted(page);

          // 3. Comprehensive XSS injection across bean, roaster, tasting notes, customPours, cafe drink & passport
          await navigateDock(page, 'beans');
          await fillInput(page, '#tag-coffee', '<img src=x onerror="window.__t5xss=1"> Ethiopian <script>window.__t5xss=1</script>');
          await fillInput(page, '#tag-roaster', '<svg onload="window.__t5xss=1">& "Roaster"');

          await navigateDock(page, 'recipe');
          await evalFn(page, () => {
            const b = window.BTShell.app.brew;
            if (b.xbloomProfile && Array.isArray(b.xbloomProfile.pours) && b.xbloomProfile.pours.length) {
              b.xbloomProfile.pours[0].name = '<img src=x onerror="window.__p4xss=1">Bloom';
            }
            window.BTShell.flushDraft();
            window.BTShell.render();
          });
          const xbCarafeXss = await evalFn(page, () => ({
            p4xss: window.__p4xss,
            t5xss: window.__t5xss,
            badNodes: document.querySelectorAll('#carafe-builder-svg img, #carafe-builder-svg svg, #carafe-builder-svg script').length,
            txt: document.getElementById('carafe-builder-svg')?.textContent || ''
          }));
          assert.equal(xbCarafeXss.p4xss, undefined, 'xbloomProfile.pours[].name XSS fired!');
          assert.equal(xbCarafeXss.t5xss, undefined);
          assert.equal(xbCarafeXss.badNodes, 0, `Injected DOM nodes inside xbloom #carafe-builder-svg: ${xbCarafeXss.badNodes}`);

          // Also inject XSS into V60 customPours[].name (BUG-D)
          await navigateDock(page, 'gear');
          await clickSelector(page, '[data-brw="v60"]');
          await navigateDock(page, 'recipe');
          await evalFn(page, () => {
            const b = window.BTShell.app.brew;
            b.customPours = [
              { name: '<img src=x onerror="window.__p4xss=2">Bloom', volumeMl: 45, temp: 93, pattern: 'spiral' },
              { name: 'Main <svg onload="window.__p4xss=3">& "Pour"', volumeMl: 195, temp: 93, pattern: 'center' }
            ];
            b._customPoursMethod = 'v60';
            window.BTShell.flushDraft();
            window.BTShell.render();
          });
          const v60CarafeXss = await evalFn(page, () => ({
            p4xss: window.__p4xss,
            badNodes: document.querySelectorAll('#carafe-builder-svg img, #carafe-builder-svg svg, #carafe-builder-svg script').length,
            txt: document.getElementById('carafe-builder-svg')?.textContent || ''
          }));
          assert.equal(v60CarafeXss.p4xss, undefined, 'V60 customPours[].name XSS fired!');
          assert.equal(v60CarafeXss.badNodes, 0, `Injected DOM nodes inside V60 #carafe-builder-svg: ${v60CarafeXss.badNodes}`);

          // Out at a Cafe XSS + clone into home carafe
          await clickSelector(page, '#top-cafe-jump');
          await clickSelector(page, '[data-ctab="passport"]');
          await fillInput(page, '#pass-shop', '<img src=x onerror="window.__t5xss=1">& "Bar"');
          await clickByText(page, /Stamp Visit/i, { rootSelector: '#ctab-pane-passport' });

          // Taste + save to Journal/History + check Palate, Coffees, Academy, Lab
          await navigateDock(page, 'taste');
          await clickSelector(page, '[data-verdict="sweet"]');
          await clickSelector(page, '#bt-step5-save-adjust-btn');
          await sleep(150);

          for (const route of ['coffees', 'journal', 'palate', 'academy', 'hardware']) {
            await page.goto(`/index.html?route=${route}`);
            await assertBooted(page);
            await assertZeroSelects(page, `T5-04-${route}`);
            await assertZeroTables(page, `T5-04-${route}`);
            const domCheck = await evalFn(page, () => {
              const ids = Array.from(document.querySelectorAll('[id]')).map((el) => el.id);
              const dupIds = ids.filter((id, i) => ids.indexOf(id) !== i);
              const badImgs = Array.from(document.querySelectorAll('img[src="x"], svg img')).length;
              return {
                xss: Boolean(window.__t5xss),
                dupIds,
                badImgs
              };
            });
            assert.equal(domCheck.xss, false, `XSS executed on route ${route}!`);
            assert.equal(domCheck.badImgs, 0, `Unescaped <img> injected on route ${route}`);
            assert.deepEqual(domCheck.dupIds, [], `Duplicate IDs on route ${route}: ${JSON.stringify(domCheck.dupIds)}`);
          }

          assertNoRuntimeErrors(page, 'T5-04');
        })
    },

    // ==================== T5-05: Dynamic Live Resize & Orientation Flip Without Reload ====================
    {
      id: 'T5-05',
      name: 'Live viewport resize & orientation flip without reload (390x844 -> 844x390 -> 1280x800 -> 1440x900 -> 360x740)',
      run: (runner) =>
        runner.withIsolatedPage(async (page) => {
          await bootApp(page, VP_MOBILE);

          for (const vp of [VP_MOBILE, VP_LAND, VP_LAPTOP, VP_WIDE, VP_COMPACT]) {
            await setViewport(page, vp);
            await sleep(160);
            await assertNoHorizontalOverflow(page, `T5-05-${vp.key}`);
            const metrics = await evalFn(page, () => {
              const zoom = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--bt-shell-zoom') || '1') || 1;
              window.BTShell?.toast?.('Resize probe toast', { duration: 4000 });
              const toastEl = document.querySelector('#toast-host > *');
              const dockEl = document.getElementById('bottom-dock');
              const tRect = toastEl ? toastEl.getBoundingClientRect() : null;
              const dRect = dockEl ? dockEl.getBoundingClientRect() : null;
              return {
                zoom,
                hasToast: Boolean(tRect && tRect.height > 0),
                hasDock: Boolean(dRect && dRect.height > 0),
                gapPx: (tRect && dRect) ? (dRect.top - tRect.bottom) : null
              };
            });
            if (vp.width >= 1024) {
              assert.ok(metrics.zoom > 1.05, `Expected --bt-shell-zoom > 1.05 at ${vp.key}, got ${metrics.zoom}`);
            }
            if (metrics.hasToast && metrics.hasDock) {
              assert.ok(metrics.gapPx >= -1, `Toast overlapped bottom dock at ${vp.key}: gapPx=${metrics.gapPx}`);
            }
          }

          // Verify SVG getBoundingClientRect() scrubber accuracy at 1280x800 after live resize without reload
          await setViewport(page, VP_LAPTOP);
          await sleep(160);
          await navigateDock(page, 'beans');
          await clickSelector(page, '[data-ktab="origin"]');
          await clickSvgNormalized(page, '#ridge-svg', 0.15, 0.5);
          const ridgeLow = await evalFn(page, () => Number((document.getElementById('ridge-readout')?.innerText || '').replace(/,/g, '').match(/\d+/)?.[0] || 0));
          await clickSvgNormalized(page, '#ridge-svg', 0.85, 0.5);
          const ridgeHigh = await evalFn(page, () => Number((document.getElementById('ridge-readout')?.innerText || '').replace(/,/g, '').match(/\d+/)?.[0] || 0));
          assert.ok(ridgeHigh > ridgeLow + 400, `Live-resized #ridge-svg scrubber failed at 1280x800 (${ridgeLow} -> ${ridgeHigh})`);

          await navigateDock(page, 'taste');
          await clickSvgNormalized(page, '#sca-control-svg', 0.12, 0.5);
          const scaLow = await evalFn(page, () => document.getElementById('gauge-verdict-lbl')?.innerText || '');
          await clickSvgNormalized(page, '#sca-control-svg', 0.88, 0.5);
          const scaHigh = await evalFn(page, () => document.getElementById('gauge-verdict-lbl')?.innerText || '');
          assert.match(scaLow, /Under/i, `Expected Under-Extracted at left SCA scrub, got "${scaLow}"`);
          assert.match(scaHigh, /Over/i, `Expected Over-Extracted at right SCA scrub, got "${scaHigh}"`);

          assertNoRuntimeErrors(page, 'T5-05');
        })
    },

    // ==================== T5-06: Real SW Offline Reload, LS Preservation, 70/70 Audio & www Parity ====================
    {
      id: 'T5-06',
      name: 'SW bt-pwa-v8.1.2 offline reload resilience, LS preservation, 70/70 RIFFWAVE audio & mobile/www parity',
      run: (runner) =>
        runner.withIsolatedPage(async (page) => {
          await bootApp(page, VP_MOBILE);

          // Wait for SW registration & activation (bt-pwa-v8.1.2)
          const swReady = await waitFor(
            () => evalFn(page, async () => {
              if (!('serviceWorker' in navigator)) return { error: 'no-sw' };
              const reg = await navigator.serviceWorker.ready;
              const keys = await caches.keys();
              const hasCache = keys.includes('bt-pwa-v8.1.2');
              if (!hasCache) return null;
              const cache = await caches.open('bt-pwa-v8.1.2');
              const cachedUrls = (await cache.keys()).map((r) => r.url);
              const hasIndex = cachedUrls.some((u) => /\/index\.html(\?|$)/.test(u));
              const hasStage = cachedUrls.some((u) => /icons\/gouache\/stage\.webp/.test(u));
              const hasManifest = cachedUrls.some((u) => /audio\/beanjamin\/manifest\.json/.test(u));
              return (reg && reg.active && hasIndex && hasStage && hasManifest)
                ? { state: reg.active.state, cacheCount: cachedUrls.length, keys }
                : null;
            }),
            { timeoutMs: 12000, intervalMs: 150, label: 'SW bt-pwa-v8.1.2 activated & precached' }
          );
          assert.ok(swReady && swReady.cacheCount >= 90, `Unexpected SW precache count: ${JSON.stringify(swReady)}`);

          // Reload once online so SW controls the client
          await page.goto('/index.html');
          await assertBooted(page);
          const ctrlOnline = await evalFn(page, () => {
            localStorage.setItem('brew-and-cup-prices-v1', 't5-offline-sentinel');
            return Boolean(navigator.serviceWorker?.controller);
          });
          assert.equal(ctrlOnline, true, 'Page not controlled by SW after reload');

          // Go offline via CDP Network.emulateNetworkConditions and navigate to /index.html
          await page.send('Network.emulateNetworkConditions', {
            offline: true,
            latency: 0,
            downloadThroughput: 0,
            uploadThroughput: 0
          });
          await page.goto('/index.html');
          await assertBooted(page);
          const offlineState = await evalFn(page, () => {
            const img = document.getElementById('hero-stage-img');
            return {
              lsSentinel: localStorage.getItem('brew-and-cup-prices-v1'),
              heroOk: Boolean(img && img.complete && img.naturalWidth > 0),
              ctrl: Boolean(navigator.serviceWorker?.controller)
            };
          });
          assert.equal(offlineState.lsSentinel, 't5-offline-sentinel', 'Offline reload lost localStorage sentinel');
          assert.equal(offlineState.heroOk, true, 'Hero stage.webp failed to load from SW cache offline');
          assert.equal(offlineState.ctrl, true, 'SW controller missing during offline load');

          // Restore online & verify non-destructive Check for Updates + 70/70 audio RIFFWAVE + mobile/www parity
          await page.send('Network.emulateNetworkConditions', {
            offline: false,
            latency: 0,
            downloadThroughput: -1,
            uploadThroughput: -1
          });

          await clickSelector(page, '#bar-menu-btn');
          await clickByText(page, /Check for Updates/i);
          await waitFor(
            () => evalFn(page, () => {
              const st = document.querySelector('.bt-update-status');
              return st && /UP TO DATE|BUILD/i.test(st.innerText || '') ? st.innerText : null;
            }),
            { timeoutMs: 4000, label: 'UP TO DATE status' }
          );
          const lsAfterUpdateCheck = await evalFn(page, () => localStorage.getItem('brew-and-cup-prices-v1'));
          assert.equal(lsAfterUpdateCheck, 't5-offline-sentinel', 'Update check wiped localStorage');

          const audioRes = await assertAudioManifestAndClips(page, { sampleLimit: 0 });
          assert.equal(audioRes.totalClips, 70, `Expected 70 audio clips, got ${audioRes.totalClips}`);
          assert.equal(audioRes.verifiedCount, 70, `Expected 70 verified RIFFWAVE clips, got ${audioRes.verifiedCount}`);

          // Node-side disk parity between root and mobile/www
          const wwwDir = path.join(repoRoot, 'mobile', 'www');
          assert.equal(sha256File(path.join(repoRoot, 'version.json')), sha256File(path.join(wwwDir, 'version.json')), 'version.json mismatch with mobile/www');
          assert.equal(sha256File(path.join(repoRoot, 'audio/beanjamin/manifest.json')), sha256File(path.join(wwwDir, 'audio/beanjamin/manifest.json')), 'audio manifest.json mismatch with mobile/www');
          for (const sprite of GOUACHE_SPRITES_15) {
            const rootP = path.join(repoRoot, 'icons/gouache', sprite);
            const wwwP = path.join(wwwDir, 'icons/gouache', sprite);
            assert.equal(fs.existsSync(rootP), true, `Missing root gouache sprite: ${sprite}`);
            assert.equal(fs.existsSync(wwwP), true, `Missing mobile/www gouache sprite: ${sprite}`);
            assert.equal(sha256File(rootP), sha256File(wwwP), `Gouache sprite mismatch: ${sprite}`);
          }

          assertNoRuntimeErrors(page, 'T5-06');
        }, { bypassSW: false })
    },

    // ==================== T5-07: Real-World "XBLOOM 67V093" Hung FFE2 + GATT In-Progress Auto-Heal ====================
    {
      id: 'T5-07',
      name: 'XBLOOM 67V093 hung 0xFFE2 startNotifications -> clean GATT reset -> Push Recipe -> mid-session GATT wedge auto-heal -> Start Brew',
      run: (runner) =>
        runner.withIsolatedPage(async (page) => {
          await bootApp(page, VP_MOBILE);

          await evalFn(page, () => {
            const Codecs = window.BTBleCodecs;
            window.__xb67State = {
              activeGen: 0,
              connected: false,
              wedgedGen: 0,
              forceMidWedgeGen: 0,
              disconnects: 0,
              devInfoCharReads: 0,
              crcBad: 0,
              txCmds: [],
              copiedText: ''
            };
            if (navigator.clipboard) {
              navigator.clipboard.writeText = async (txt) => { window.__xb67State.copiedText = String(txt || ''); };
            } else {
              Object.defineProperty(navigator, 'clipboard', {
                configurable: true,
                value: { writeText: async (txt) => { window.__xb67State.copiedText = String(txt || ''); } }
              });
            }

            const discListeners = [];
            const makeGenServer = (gen) => {
              let rxReasm = new Uint8Array(0);
              const assertClean = () => {
                const st = window.__xb67State;
                if (!st.connected || st.activeGen !== gen) {
                  throw new DOMException('GATT Server is disconnected. Cannot perform GATT operations.', 'InvalidStateError');
                }
                if (st.wedgedGen === gen || st.forceMidWedgeGen === gen) {
                  throw new DOMException('GATT operation already in progress.', 'NetworkError');
                }
              };
              const ffe1 = {
                uuid: '0000ffe1-0000-1000-8000-00805f9b34fb',
                properties: { read: false, write: true, writeWithoutResponse: true, notify: false, indicate: false },
                writeValueWithResponse: async () => { throw new Error('FATAL: FFE1 rejects Write Request ATT 0x12'); },
                writeValueWithoutResponse: async (buf) => {
                  assertClean();
                  // Simulate Android/Bluefy 23-byte ATT MTU silent truncation (drops bytes >20 WITHOUT throwing!)
                  const part = Codecs.toU8(buf).subarray(0, 20);
                  const merged = new Uint8Array(rxReasm.length + part.length);
                  merged.set(rxReasm, 0);
                  merged.set(part, rxReasm.length);
                  rxReasm = merged;
                  while (rxReasm.length >= 9) {
                    const declLen = new DataView(rxReasm.buffer, rxReasm.byteOffset, rxReasm.byteLength).getUint32(5, true);
                    if (rxReasm.length < declLen) break;
                    const u8 = rxReasm.slice(0, declLen);
                    rxReasm = rxReasm.slice(declLen);
                    const crc = Codecs.checksums.crc16Kermit(u8.subarray(0, u8.length - 2));
                    if (u8[u8.length - 2] !== crc[0] || u8[u8.length - 1] !== crc[1]) {
                      window.__xb67State.crcBad++;
                    } else {
                      window.__xb67State.txCmds.push(u8[3] | (u8[4] << 8));
                    }
                  }
                }
              };
              const ffe2Hung = {
                uuid: '0000ffe2-0000-1000-8000-00805f9b34fb',
                properties: { read: true, write: false, writeWithoutResponse: false, notify: true, indicate: false },
                addEventListener: () => {},
                removeEventListener: () => {},
                startNotifications: () => {
                  assertClean();
                  window.__xb67State.wedgedGen = gen;
                  return new Promise(() => {});
                },
                stopNotifications: async () => { assertClean(); }
              };
              const ffe3Hung = {
                uuid: '0000ffe3-0000-1000-8000-00805f9b34fb',
                properties: { read: true, write: false, writeWithoutResponse: false, notify: true, indicate: false },
                addEventListener: () => {},
                removeEventListener: () => {},
                startNotifications: () => {
                  window.__xb67State.wedgedGen = gen;
                  return new Promise(() => {});
                }
              };
              const devInfoSvc = {
                uuid: '0000180a-0000-1000-8000-00805f9b34fb',
                getCharacteristics: async () => {
                  assertClean();
                  window.__xb67State.devInfoCharReads++;
                  return [];
                }
              };
              const xbSvc = {
                uuid: '0000e0ff-3c17-d293-8e48-14fe2e4da212',
                getCharacteristics: async () => {
                  assertClean();
                  return [ffe1, ffe2Hung, ffe3Hung];
                },
                getCharacteristic: async (cu) => {
                  assertClean();
                  const s = String(cu).toLowerCase();
                  if (s.includes('ffe1')) return ffe1;
                  if (s.includes('ffe2')) return ffe2Hung;
                  if (s.includes('ffe3')) return ffe3Hung;
                  throw new DOMException('NotFoundError', 'NotFoundError');
                }
              };
              return {
                get connected() { return window.__xb67State.connected && window.__xb67State.activeGen === gen; },
                getPrimaryServices: async () => { assertClean(); return [devInfoSvc, xbSvc]; },
                getPrimaryService: async (u) => {
                  assertClean();
                  if (String(u).toLowerCase().includes('e0ff')) return xbSvc;
                  if (String(u).toLowerCase().includes('180a')) return devInfoSvc;
                  throw new DOMException('NotFoundError', 'NotFoundError');
                }
              };
            };

            const mockDev = {
              id: 'xbloom-67v093',
              name: 'XBLOOM 67V093',
              addEventListener: (ev, fn) => { if (ev === 'gattserverdisconnected') discListeners.push(fn); },
              removeEventListener: (ev, fn) => {
                const i = discListeners.indexOf(fn);
                if (i >= 0) discListeners.splice(i, 1);
              },
              gatt: {
                get connected() { return window.__xb67State.connected; },
                connect: async () => {
                  const st = window.__xb67State;
                  st.activeGen++;
                  st.connected = true;
                  st.wedgedGen = 0;
                  return makeGenServer(st.activeGen);
                },
                disconnect: () => {
                  const st = window.__xb67State;
                  st.disconnects++;
                  st.connected = false;
                  st.wedgedGen = 0;
                  discListeners.slice().forEach((fn) => fn({ target: mockDev }));
                }
              }
            };

            Object.defineProperty(navigator, 'bluetooth', {
              configurable: true,
              value: {
                requestDevice: async () => mockDev,
                getDevices: async () => [mockDev]
              }
            });
          });

          await navigateDock(page, 'gear');
          await clickSelector(page, '[data-brw="xbloom"]');
          await navigateDock(page, 'recipe');

          // 1. Pair XBLOOM 67V093 -> FFE2 startNotifications hangs 3.2s -> clean GATT reset -> 8100 sent cleanly!
          await clickSelector(page, '#bt-xbloom-pair-ble-btn');
          const pairDone = await waitFor(
            () => evalFn(page, () => {
              const st = window.BTBle?.getState?.();
              return st?.xbloomConnected && st?.xbloomWriteReady && window.__xb67State.txCmds.includes(8100)
                ? { ble: st, hw: window.__xb67State }
                : null;
            }),
            { timeoutMs: 9000, label: 'XBLOOM 67V093 clean reset & 8100 handshake' }
          );
          assert.equal(pairDone.hw.devInfoCharReads, 0, 'Should not query 0x180A characteristics on xBloom');
          assert.equal(pairDone.hw.activeGen, 2, `Expected GATT gen 2 after clean reset, got ${pairDone.hw.activeGen}`);
          assert.equal(pairDone.ble.xbloomNotifyMode, 'paced');
          const barAfterPair = await evalFn(page, () => document.getElementById('bt-xbloom-conn-bar')?.innerText || '');
          assert.match(barAfterPair, /Connected:\s*XBLOOM 67V093/i, `Missing Connected headline: ${barAfterPair}`);
          assert.match(barAfterPair, /Direct BLE Command Link/i, `Missing Direct BLE Command Link badge: ${barAfterPair}`);

          // Verify Copy BLE Log prints v8.1.2 build ID + writeReady=true + notifyMode=paced
          await clickSelector(page, '#bt-xbloom-always-copy-log-btn');
          const diagCopied = await evalFn(page, () => window.__xb67State.copiedText);
          assert.match(diagCopied, /BeanTelligence v8\.1\.2 \([a-f0-9]{12}|dev\) xBloom BLE Diagnostics/);
          assert.match(diagCopied, /writeReady=true notifyMode=paced/);
          assert.equal(/Handshake warn:\s*GATT operation already in progress/i.test(diagCopied), false, `Unrecovered GATT warn in log: ${diagCopied}`);

          // 2. Push Recipe -> must write [8100, 8102, 8104, 8001] cleanly with ZERO "GATT operation already in progress"
          await evalFn(page, () => { window.__xb67State.txCmds = []; });
          await clickSelector(page, '#bt-xbloom-send-ble-btn');
          const pushDone = await waitFor(
            () => evalFn(page, () => {
              const st = window.BTBle?.getState?.();
              return st?.xbloomRecipeArmed ? { tx: window.__xb67State.txCmds.slice(), crcBad: window.__xb67State.crcBad, bar: document.getElementById('bt-xbloom-conn-bar')?.innerText || '' } : null;
            }),
            { timeoutMs: 7000, label: 'XBLOOM 67V093 paced Push Recipe armed' }
          );
          assert.equal(pushDone.crcBad, 0, 'CRC16-Kermit error during paced Push Recipe');
          assert.deepEqual(pushDone.tx, [8100, 8102, 8104, 8001], `Unexpected TX sequence: ${JSON.stringify(pushDone.tx)}`);
          assert.match(pushDone.bar, /Recipe Armed/i);

          // 3. Force a mid-session GATT wedge on gen 2, then click Start Brew -> auto-heals to gen 3, re-arms & starts Step 4 Timer!
          await evalFn(page, () => {
            window.__xb67State.txCmds = [];
            window.__xb67State.forceMidWedgeGen = window.__xb67State.activeGen;
          });
          await clickSelector(page, '#bt-xbloom-start-ble-btn');
          await waitFor(
            () => evalFn(page, () => {
              const st = window.BTBle?.getState?.();
              const stg = String(st?.xbloomStage || '').toLowerCase();
              return window.__xb67State.txCmds.includes(8002) && (stg === 'grinding' || stg === 'pouring') ? true : null;
            }),
            { timeoutMs: 9000, label: 'Mid-session GATT wedge auto-heal + 8002 EXECUTE + stage transition' }
          );
          await assertStationActive(page, 'timer');
          const finalHw = await evalFn(page, () => ({
            gen: window.__xb67State.activeGen,
            tx: window.__xb67State.txCmds.slice(),
            crcBad: window.__xb67State.crcBad
          }));
          assert.equal(finalHw.gen, 3, `Expected auto-heal to GATT gen 3, got ${finalHw.gen}`);
          assert.equal(finalHw.crcBad, 0);
          assert.deepEqual(finalHw.tx, [8100, 8102, 8104, 8001, 8002], `Expected re-arm + 8002 on gen 3, got ${JSON.stringify(finalHw.tx)}`);

          // 4. Verify Step 4 Timer #bt-timer-xbloom-pair-btn error path does NOT throw ReferenceError (syncXBloomLiveStatus out of scope)
          await evalFn(page, async () => {
            await window.BTBle.disconnectXBloom();
            navigator.bluetooth.requestDevice = async () => {
              const err = new Error('User cancelled chooser');
              err.name = 'NotFoundError';
              throw err;
            };
          });
          await sleep(120);
          await clickSelector(page, '#bt-timer-xbloom-pair-btn');
          await sleep(250);

          assertNoRuntimeErrors(page, 'T5-07');
        })
    },

    // ==================== T5-08: Microsoft Edge on Android ("XBLOOM 67V093") Hung FFE1 writeValueWithoutResponse ====================
    {
      id: 'T5-08',
      name: 'Edge on Android ("EdgA/131"): hung 0xFFE1 writeValueWithoutResponse -> ATT probe fallback & honest gatt_att_blocked teardown + Copy BLE Log',
      run: (runner) =>
        runner.withIsolatedPage(async (page) => {
          await page.send('Network.setUserAgentOverride', {
            userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8 Pro Build/UQ1A.240205.004) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.6778.104 Mobile Safari/537.36 EdgA/131.0.2903.77'
          });
          await bootApp(page, VP_MOBILE);

          await evalFn(page, () => {
            const Codecs = window.BTBleCodecs;
            window.__edgeXb = {
              mode: 'with_response_fallback',
              activeGen: 0,
              connected: false,
              wedgedGen: 0,
              crcBad: 0,
              nonStandalone: 0,
              txCmds: [],
              copiedText: ''
            };
            Object.defineProperty(navigator, 'clipboard', {
              configurable: true,
              value: { writeText: async (txt) => { window.__edgeXb.copiedText = String(txt || ''); } }
            });

            const discListeners = [];
            const makeEdgeGen = (gen) => {
              let rxReasm = new Uint8Array(0);
              const assertOk = () => {
                const st = window.__edgeXb;
                if (!st.connected || st.activeGen !== gen) {
                  throw new DOMException('GATT Server is disconnected.', 'InvalidStateError');
                }
                if (st.wedgedGen === gen) {
                  throw new DOMException('GATT operation already in progress.', 'NetworkError');
                }
              };
              const ffe1 = {
                uuid: '0000ffe1-0000-1000-8000-00805f9b34fb',
                properties: { read: false, write: true, writeWithoutResponse: true, notify: false, indicate: false },
                writeValueWithoutResponse: () => {
                  assertOk();
                  window.__edgeXb.wedgedGen = gen;
                  return new Promise(() => {});
                },
                writeValueWithResponse: (buf) => {
                  assertOk();
                  if (window.__edgeXb.mode === 'att_blocked') {
                    window.__edgeXb.wedgedGen = gen;
                    return new Promise(() => {});
                  }
                  if (!(buf instanceof Uint8Array) || buf.byteOffset !== 0 || buf.buffer.byteLength !== buf.byteLength) {
                    window.__edgeXb.nonStandalone++;
                  }
                  const part = buf.subarray(0, 20);
                  const merged = new Uint8Array(rxReasm.length + part.length);
                  merged.set(rxReasm, 0);
                  merged.set(part, rxReasm.length);
                  rxReasm = merged;
                  while (rxReasm.length >= 9) {
                    const declLen = new DataView(rxReasm.buffer, rxReasm.byteOffset, rxReasm.byteLength).getUint32(5, true);
                    if (rxReasm.length < declLen) break;
                    const u8 = rxReasm.slice(0, declLen);
                    rxReasm = rxReasm.slice(declLen);
                    const crc = Codecs.checksums.crc16Kermit(u8.subarray(0, u8.length - 2));
                    if (u8[u8.length - 2] !== crc[0] || u8[u8.length - 1] !== crc[1]) {
                      window.__edgeXb.crcBad++;
                    } else {
                      window.__edgeXb.txCmds.push(u8[3] | (u8[4] << 8));
                    }
                  }
                  return Promise.resolve();
                }
              };
              const ffe2 = {
                uuid: '0000ffe2-0000-1000-8000-00805f9b34fb',
                properties: { read: true, write: false, writeWithoutResponse: false, notify: false, indicate: false },
                readValue: () => {
                  assertOk();
                  if (window.__edgeXb.mode === 'att_blocked') {
                    window.__edgeXb.wedgedGen = gen;
                    return new Promise(() => {});
                  }
                  return Promise.resolve(new DataView(new Uint8Array([0x58, 0x02]).buffer));
                }
              };
              const ffe3 = {
                uuid: '0000ffe3-0000-1000-8000-00805f9b34fb',
                properties: { read: true, write: false, writeWithoutResponse: false, notify: true, indicate: false }
              };
              const devInfoSvc = { uuid: '0000180a-0000-1000-8000-00805f9b34fb', getCharacteristics: async () => [] };
              const xbSvc = {
                uuid: '0000e0ff-3c17-d293-8e48-14fe2e4da212',
                getCharacteristics: async () => { assertOk(); return [ffe1, ffe2, ffe3]; },
                getCharacteristic: async (cu) => {
                  assertOk();
                  const s = String(cu).toLowerCase();
                  if (s.includes('ffe1')) return ffe1;
                  if (s.includes('ffe2')) return ffe2;
                  if (s.includes('ffe3')) return ffe3;
                  throw new DOMException('NotFoundError', 'NotFoundError');
                }
              };
              return {
                get connected() { return window.__edgeXb.connected && window.__edgeXb.activeGen === gen; },
                getPrimaryServices: async () => { assertOk(); return [devInfoSvc, xbSvc]; },
                getPrimaryService: async (u) => String(u).toLowerCase().includes('e0ff') ? xbSvc : devInfoSvc
              };
            };

            const mockDev = {
              id: 'edge-android-67v093',
              name: 'XBLOOM 67V093',
              addEventListener: (ev, fn) => { if (ev === 'gattserverdisconnected') discListeners.push(fn); },
              removeEventListener: (ev, fn) => {
                const i = discListeners.indexOf(fn);
                if (i >= 0) discListeners.splice(i, 1);
              },
              gatt: {
                get connected() { return window.__edgeXb.connected; },
                connect: async () => {
                  const st = window.__edgeXb;
                  st.activeGen++;
                  st.connected = true;
                  st.wedgedGen = 0;
                  return makeEdgeGen(st.activeGen);
                },
                disconnect: () => {
                  const st = window.__edgeXb;
                  st.connected = false;
                  st.wedgedGen = 0;
                  discListeners.slice().forEach((fn) => fn({ target: mockDev }));
                }
              }
            };
            Object.defineProperty(navigator, 'bluetooth', {
              configurable: true,
              value: { requestDevice: async () => mockDev, getDevices: async () => [mockDev] }
            });
          });

          await navigateDock(page, 'gear');
          await clickSelector(page, '[data-brw="xbloom"]');
          await navigateDock(page, 'recipe');

          // 1. Pair XBLOOM 67V093 on Edge Android where FFE1 writeValueWithoutResponse hangs -> Probe B recovers via writeValueWithResponse
          await clickSelector(page, '#bt-xbloom-pair-ble-btn');
          const recovered = await waitFor(
            () => evalFn(page, () => {
              const st = window.BTBle?.getState?.();
              return st?.xbloomConnected && st?.xbloomWriteReady && st?.xbloomWriteMode === 'with-response'
                ? { ble: st, hw: window.__edgeXb }
                : null;
            }),
            { timeoutMs: 14000, label: 'Edge Android FFE1 writeValueWithResponse fallback' }
          );
          assert.equal(recovered.hw.crcBad, 0);
          assert.equal(recovered.hw.nonStandalone, 0);
          assert.deepEqual(recovered.hw.txCmds, [8100]);

          await clickSelector(page, '#bt-xbloom-always-copy-log-btn');
          const log1 = await evalFn(page, () => window.__edgeXb.copiedText);
          assert.match(log1, /platform=Edge Android Web Bluetooth Ready supported=true ua=Android\/14 .*EdgA\/131\.0/);
          assert.match(log1, /writeMode=with-response attProbe=read_ok\(2B\)\+wr_ok/);
          assert.match(log1, /services=0x180A \| xB:0xE0FF\[0xFFE1\(w,wnr\),0xFFE2\(r\),0xFFE3\(r,n\)\]/);

          // Push Recipe succeeds cleanly on Edge Android fallback mode
          await evalFn(page, () => { window.__edgeXb.txCmds = []; });
          await clickSelector(page, '#bt-xbloom-send-ble-btn');
          await waitFor(
            () => evalFn(page, () => window.BTBle?.getState?.()?.xbloomRecipeArmed ? true : null),
            { timeoutMs: 7000, label: 'Edge Android Push Recipe armed' }
          );
          const pushTx = await evalFn(page, () => window.__edgeXb.txCmds.slice());
          assert.deepEqual(pushTx, [8100, 8102, 8104, 8001]);

          // 2. Disconnect & switch mock to total Android ATT bearer block -> must tear down cleanly (connected=false) & keep Copy BLE Log button visible!
          await clickSelector(page, '#bt-xbloom-disc-ble-btn');
          await sleep(150);
          await evalFn(page, () => {
            window.__edgeXb.mode = 'att_blocked';
            window.__edgeXb.copiedText = '';
          });
          await clickSelector(page, '#bt-xbloom-pair-ble-btn');
          const blockedDone = await waitFor(
            () => evalFn(page, () => {
              const st = window.BTBle?.getState?.();
              return st?.xbloomLastErrorCode === 'gatt_att_blocked' && !st?.xbloomConnected && !st?.xbloomConnecting
                ? {
                    st,
                    diagVisible: getComputedStyle(document.getElementById('bt-xbloom-diag-box')).display !== 'none',
                    alwaysCopyVisible: getComputedStyle(document.getElementById('bt-xbloom-always-copy-log-btn')).display !== 'none',
                    diagTxt: document.getElementById('bt-xbloom-diag-box')?.innerText || ''
                  }
                : null;
            }),
            { timeoutMs: 18000, label: 'Edge Android ATT-blocked honest teardown' }
          );
          assert.equal(blockedDone.st.xbloomConnected, false, 'Must NOT report false-positive connected=true when ATT bearer is blocked');
          assert.equal(blockedDone.st.xbloomWriteReady, false);
          assert.equal(blockedDone.diagVisible, true);
          assert.equal(blockedDone.alwaysCopyVisible, true, 'Copy BLE Log action button must stay visible even after clean disconnect');
          assert.match(blockedDone.diagTxt, /Force stop.*Connected devices.*Forget\/Unpair/i);

          await clickSelector(page, '#bt-xbloom-always-copy-log-btn');
          const log2 = await evalFn(page, () => window.__edgeXb.copiedText);
          assert.match(log2, /connected=false connecting=false/);
          assert.match(log2, /lastErrorCode=gatt_att_blocked/);
          assert.match(log2, /attProbe=read_timeout\+wr_timeout/);

          await assertNoHorizontalOverflow(page, 'T5-08-EdgeAndroidDiag');
          assertNoRuntimeErrors(page, 'T5-08');
        })
    }
  ];
}

async function main() {
  let srv = null;
  const edgeRef = { current: null };
  const recycleEdge = async () => {
    const prev = edgeRef.current;
    edgeRef.current = null;
    if (prev) await prev.close();
    edgeRef.current = await launchEdgeCdp();
    return edgeRef.current;
  };

  let cleanupDone = false;
  const cleanup = async () => {
    if (cleanupDone) return;
    cleanupDone = true;
    if (edgeRef.current) {
      const edge = edgeRef.current;
      edgeRef.current = null;
      try { await edge.close(); } catch {}
    }
    if (srv) {
      const s = srv;
      srv = null;
      try { await s.close(); } catch {}
    }
  };

  let results = [];
  try {
    srv = await startStaticServer({ rootDir: REPO_ROOT, serveWww: false });
    await recycleEdge();
    const runner = createRunner({
      edgeRef,
      recycleEdge,
      baseUrl: srv.baseUrl,
      repoRoot: REPO_ROOT,
      opts: { timeoutMs: 60000 }
    });
    const filterArg = process.argv.slice(2).find((a) => a.startsWith('--filter='));
    const filterRe = filterArg ? new RegExp(filterArg.slice('--filter='.length), 'i') : null;
    const cases = buildTier5Cases(REPO_ROOT).filter((tc) => !filterRe || filterRe.test(tc.id) || filterRe.test(tc.name));
    console.log(`[BeanTelligence Tier 5 Adversarial] baseUrl=${srv.baseUrl} cases=${cases.length}`);
    for (const tc of cases) {
      const t0 = Date.now();
      try {
        await tc.run(runner);
        const dur = Date.now() - t0;
        console.log(`  PASS ${tc.id} [${dur}ms] - ${tc.name}`);
        results.push({ id: tc.id, status: 'pass', durationMs: dur });
      } catch (err) {
        const dur = Date.now() - t0;
        console.error(`  FAIL ${tc.id} [${dur}ms] -> ${err?.message || err}`);
        results.push({ id: tc.id, status: 'fail', durationMs: dur, error: err?.message || String(err) });
      }
    }
    const passed = results.filter((r) => r.status === 'pass').length;
    const failed = results.filter((r) => r.status === 'fail').length;
    console.log(`\n[BeanTelligence Tier 5 Summary] total=${results.length} passed=${passed} failed=${failed}`);
    process.exitCode = results.length > 0 && failed === 0 ? 0 : 1;
  } finally {
    await cleanup();
    const forceExitTimer = setTimeout(() => process.exit(process.exitCode ?? 0), 2000);
    forceExitTimer.unref?.();
  }
}

main().catch((err) => {
  console.error('[Tier 5 Fatal]', err);
  process.exit(2);
});
