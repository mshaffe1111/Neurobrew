// Tier 5: Adversarial White-Box Regression Suite (T5-01..T5-06)
// Covers M6 Phase 2 Hardening Gaps 1–5 + Final Round 2 fixes across blend Mix persistence, saved 3-bag blend reload & Step 1 CTA lock preservation,
// xBloom -> Espresso grinder restoration, v8.0.0 version check, 3D sprite / dead-widget cleanup, and Step 3/4 xBloom BP/RT temperature sync.

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  assertBooted, assertBrewStep, assertNoBannedLegacyWidgets, assertNoRuntimeErrors,
  assertZeroAlphaHalos, assertZeroOverflow, advanceBrewStep, bootV8, clickByText,
  clickSelector, evalFn, fillInput, fillStep1Beans, navigateV8Tab, openBrewFlow,
  openMenuSection, readVisibleBodyText, selectOption, selectStep2Gear, sleep, VIEWPORTS
} from './helpers.mjs';

function makeCase(id, feature, name, run) {
  return { id, tier: 5, feature, name, run };
}

export function getTier5Tests(ctx) {
  const { viewports, repoRoot } = ctx;
  const mobileVp = viewports.find((v) => v.key === '390x844') || VIEWPORTS[0];

  return [
    makeCase('T5-01', 'F03,F14', 'Step 1 +Mix preserves Bag 2+ on Bag 1 saved load & routes Quick Bag Pills to activeBagIdx >= 1', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await evalFn(page, () => {
          window.BTStorage.upsertCoffeeVaultRecord({
            coffee_id: 'cf_t5_alpha',
            name: 'Alpha Eth',
            roaster: 'Sey',
            roast: 'light',
            process: 'washed',
            origin: 'Ethiopia'
          }, { method: 'v60' });
          window.BTStorage.upsertCoffeeVaultRecord({
            coffee_id: 'cf_t5_beta',
            name: 'Beta Col',
            roaster: 'Onyx',
            roast: 'medium-light',
            process: 'natural',
            origin: 'Colombia'
          }, { method: 'v60' });
        });
        await page.reload();
        await assertBooted(page);
        await openBrewFlow(page);

        // Part A: Enable + Mix on Bag 1, load Alpha Eth from saved picker -> must keep isBlend === true
        await clickSelector(page, '#bt-step1-mix-toggle-btn');
        await clickSelector(page, '[data-bag-tab="0"]');
        await selectOption(page, /Previously Brewed|Saved Coffee|bt-step1-saved/i, 'Alpha Eth');
        await sleep(140);
        const afterBag1 = await evalFn(page, () => {
          const c = window.BTShell.app.coffee;
          return {
            isBlend: c.isBlend === true,
            name: c.name,
            comps: (c.blendComponents || []).map((x) => x.name),
            mixCardOpen: Boolean(document.getElementById('bt-step1-coffee-b-card'))
          };
        });
        assert.equal(afterBag1.isBlend, true, `Bag 1 saved load wiped +Mix mode: ${JSON.stringify(afterBag1)}`);
        assert.equal(afterBag1.mixCardOpen, true, 'Mix workbench card disappeared after Bag 1 saved load');
        assert.equal(afterBag1.comps[0], 'Alpha Eth', `Expected Bag 1 Alpha Eth, got ${JSON.stringify(afterBag1)}`);

        // Part B: Switch to Bag 2 tab and click Quick Bag Pill "Beta Col" -> must preserve Bag 1 and update Bag 2
        await clickSelector(page, '[data-bag-tab="1"]');
        await clickByText(page, /Beta Col/i, { rootSelector: '.bt-ce-quick-bags-row' });
        await sleep(140);
        const afterBag2 = await evalFn(page, () => {
          const c = window.BTShell.app.coffee;
          return {
            isBlend: c.isBlend === true,
            name: c.name,
            comps: (c.blendComponents || []).map((x) => x.name)
          };
        });
        assert.equal(afterBag2.isBlend, true, `Quick Bag Pill exited +Mix mode: ${JSON.stringify(afterBag2)}`);
        assert.equal(afterBag2.comps[0], 'Alpha Eth', `Quick Bag Pill on Bag 2 overwrote Bag 1: ${JSON.stringify(afterBag2)}`);
        assert.equal(afterBag2.comps[1], 'Beta Col', `Quick Bag Pill on Bag 2 did not set Bag 2: ${JSON.stringify(afterBag2)}`);
        await assertZeroOverflow(page, 'T5-01');
        assertNoRuntimeErrors(page, 'T5-01');
      })
    ),

    makeCase('T5-02', 'F03,F14,F16,F19', 'Saved 3-bag blend reload preserves blendComponents[0..2], single title on Step 3 & dynamic Bag N Vault labels', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await evalFn(page, () => {
          window.BTStorage.upsertCoffeeVaultRecord({
            coffee_id: 'cf_t5_helper',
            name: 'Helper Single',
            roaster: 'Heart',
            roast: 'light',
            process: 'washed'
          }, { method: 'v60' });
        });
        await page.reload();
        await assertBooted(page);
        await openBrewFlow(page);

        // Create 3-bag blend: TriA + TriB + TriC
        await fillStep1Beans(page, { name: 'TriA', roast: 'Light', process: 'Washed' });
        await clickSelector(page, '#bt-step1-mix-toggle-btn');
        await clickSelector(page, '[data-bag-tab="1"]');
        await fillInput(page, '#bt-step1-coffee-b-name', 'TriB');
        await clickSelector(page, '#bt-step1-mix-add-bag-btn');
        await clickSelector(page, '[data-bag-tab="2"]');

        // Verify Vault picker when targeting Bag 3 shows "Pick Bag 3" / "Use as Bag 3" (never hardcoded Coffee B)
        await clickSelector(page, '#bt-step1-pick-bag-b-btn');
        await sleep(160);
        const vaultTxt = await evalFn(page, () => (document.getElementById('bt-my-coffees-vault')?.innerText || '').replace(/\s+/g, ' '));
        assert.match(vaultTxt, /Pick Bag 3/i, `Vault picker missing "Pick Bag 3" header: ${vaultTxt.slice(0, 200)}`);
        assert.match(vaultTxt, /Use as Bag 3/i, `Vault picker missing "Use as Bag 3" button: ${vaultTxt.slice(0, 200)}`);
        assert.doesNotMatch(vaultTxt, /Coffee B/i, `Vault picker still hardcoded "Coffee B" on Bag 3: ${vaultTxt.slice(0, 200)}`);
        await clickByText(page, /^Back$/i, { rootSelector: '#bt-my-coffees-vault, #sheet' });
        await sleep(120);

        await fillInput(page, '#bt-step1-mix-bag-name-2', 'TriC');
        await advanceBrewStep(page, 2);
        await advanceBrewStep(page, 3);
        await advanceBrewStep(page, 4);
        await advanceBrewStep(page, 5);
        await clickByText(page, /Just Right/i, { rootSelector: '#mount' });
        await advanceBrewStep(page, 6);
        await clickByText(page, /Lock.*Golden/i, { rootSelector: '#mount' });
        await sleep(150);

        // Reload cold and re-select the saved 3-bag blend from saved picker
        await page.reload();
        await assertBooted(page);
        await openBrewFlow(page);
        await selectOption(page, /Previously Brewed|Saved Coffee|bt-step1-saved/i, /TriA \+ TriB \+ TriC Blend/i);
        await sleep(160);

        const reloaded = await evalFn(page, () => {
          const c = window.BTShell.app.coffee;
          return {
            isBlend: c.isBlend === true,
            name: c.name,
            comps: (c.blendComponents || []).map((x) => x.name),
            recipeLocked: window.BTShell.app.recipeLocked === true,
            attempt: Number(window.BTShell.app.attempt || 0)
          };
        });
        assert.equal(reloaded.isBlend, true, `Reloaded saved blend lost isBlend: ${JSON.stringify(reloaded)}`);
        assert.equal(reloaded.comps.length, 3, `Expected 3 blend components, got ${JSON.stringify(reloaded)}`);
        assert.deepEqual(reloaded.comps, ['TriA', 'TriB', 'TriC'], `Corrupted blendComponents[0..2]: ${JSON.stringify(reloaded)}`);
        assert.equal(reloaded.recipeLocked, true, `Reloaded saved blend did not restore recipeLocked: ${JSON.stringify(reloaded)}`);

        // Click Step 1 Primary CTA (#bt-ce-sticky-cta .bt-ce-cta-primary) -> must preserve recipeLocked & attempt
        await clickSelector(page, '#bt-ce-sticky-cta .bt-ce-cta-primary');
        await sleep(160);
        await assertBrewStep(page, 2);
        const afterPrimaryCta = await evalFn(page, () => ({
          recipeLocked: window.BTShell.app.recipeLocked === true,
          attempt: Number(window.BTShell.app.attempt || 0),
          name: window.BTShell.app.coffee.name,
          comps: (window.BTShell.app.coffee.blendComponents || []).map((x) => x.name)
        }));
        assert.equal(afterPrimaryCta.recipeLocked, true, `Step 1 primary CTA wiped Golden Lock on reloaded blend: ${JSON.stringify(afterPrimaryCta)}`);
        assert.equal(afterPrimaryCta.attempt, reloaded.attempt, `Step 1 primary CTA wiped attempt on reloaded blend: ${JSON.stringify(afterPrimaryCta)}`);

        await advanceBrewStep(page, 3);
        const step3Info = await evalFn(page, () => ({
          name: window.BTShell.app.coffee.name,
          comps: (window.BTShell.app.coffee.blendComponents || []).map((x) => x.name),
          recipeLocked: window.BTShell.app.recipeLocked === true,
          bodyTxt: (document.getElementById('mount')?.innerText || '').replace(/\s+/g, ' ')
        }));
        assert.equal(step3Info.name, 'TriA + TriB + TriC Blend', `Double-concatenated blend title: ${step3Info.name}`);
        assert.deepEqual(step3Info.comps, ['TriA', 'TriB', 'TriC'], `Step 3 corrupted comps: ${JSON.stringify(step3Info.comps)}`);
        assert.equal(step3Info.recipeLocked, true, `Step 3 lost recipeLocked on reloaded blend: ${JSON.stringify(step3Info)}`);
        assert.doesNotMatch(step3Info.bodyTxt, /Blend\s*\+\s*TriB/i, `Step 3 rendered double-concatenated blend text: ${step3Info.bodyTxt.slice(0, 260)}`);
        assertNoRuntimeErrors(page, 'T5-02');
      })
    ),

    makeCase('T5-03', 'F02,F06,F15,F16', 'Switching brewer away from xBloom to Espresso restores external grinder (never sticks on xBloom Studio)', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openBrewFlow(page);
        await fillStep1Beans(page, { name: 'Switch Check Lot', roast: 'Light', process: 'Washed' });
        await advanceBrewStep(page, 2);

        // Start on an external grinder, switch to xBloom + xBloom Studio, verify Step 3 uses xBloom Studio
        await selectStep2Gear(page, { grinder: 'Fellow Ode Gen 2' });
        await selectStep2Gear(page, { brewer: /xBloom/i, grinder: 'xBloom Studio' });
        await advanceBrewStep(page, 3);
        const xbState = await evalFn(page, () => ({
          method: window.BTShell.app.brew.method,
          grinderKey: window.BTShell.app.brew.grinderKey,
          gearGrinderKey: window.BTShell.app.prefs?.gear?.grinderKey || ''
        }));
        assert.equal(xbState.method, 'xbloom');
        assert.equal(xbState.grinderKey, 'xbloom-studio');

        // Go back to Step 2 and switch brewer to Espresso -> must restore external grinder (Fellow Ode Gen 2 or Comandante C40)
        await clickByText(page, /Gear/i, { rootSelector: '#bt-trail-bar, .bt-trail-bar, nav' });
        await assertBrewStep(page, 2);
        await clickSelector(page, '[data-brewer-key="espresso"]');
        await sleep(160);
        const espState = await evalFn(page, () => ({
          method: window.BTShell.app.brew.method,
          grinderKey: window.BTShell.app.brew.grinderKey,
          gearGrinderKey: window.BTShell.app.prefs?.gear?.grinderKey || '',
          mountText: (document.getElementById('mount')?.innerText || '').replace(/\s+/g, ' ')
        }));
        assert.equal(espState.method, 'espresso');
        assert.notEqual(espState.grinderKey, 'xbloom-studio', `Espresso stuck on xbloom-studio: ${JSON.stringify(espState)}`);
        assert.notEqual(espState.grinderKey, 'xbloom-original', `Espresso stuck on xbloom-original: ${JSON.stringify(espState)}`);
        assert.equal(espState.gearGrinderKey, espState.grinderKey, `prefs.gear.grinderKey out of sync: ${JSON.stringify(espState)}`);

        await advanceBrewStep(page, 3);
        const s3Txt = await readVisibleBodyText(page);
        assert.doesNotMatch(s3Txt, /xBloom Studio/i, `Espresso Step 3 rendered xBloom Studio grinder: ${s3Txt.slice(0, 240)}`);
        assertNoRuntimeErrors(page, 'T5-03');
      })
    ),

    makeCase('T5-04', 'F10', 'Menu -> Check for Updates reports v8.0.0 matching version.json & meta[name="bt-build"] without reload', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const verPath = path.join(repoRoot, 'version.json');
        assert.ok(fs.existsSync(verPath), 'Missing version.json at repo root');
        const ver = JSON.parse(fs.readFileSync(verPath, 'utf8'));
        assert.equal(ver.version, '8.0.0', `Expected version.json version === "8.0.0", got "${ver.version}"`);

        const metaBuild = await evalFn(page, () => {
          window.__btT5Alive = 'alive';
          return document.querySelector('meta[name="bt-build"]')?.getAttribute('content') || '';
        });
        assert.equal(metaBuild, ver.build, `meta[name="bt-build"] (${metaBuild}) !== version.json build (${ver.build})`);

        await openMenuSection(page, /Check for Updates/i);
        await sleep(350);
        const txt = await readVisibleBodyText(page);
        assert.match(txt, /UP TO DATE/i, `Expected UP TO DATE status, got: ${txt.slice(0, 220)}`);
        assert.ok(txt.includes('v8.0.0'), `Expected v8.0.0 in update status, got: ${txt.slice(0, 220)}`);
        assert.ok(txt.includes(String(ver.build)), `Expected build id ${ver.build} in update status`);
        assert.doesNotMatch(txt, /v7\.6\.0/i, `Stale v7.6.0 found in update status: ${txt.slice(0, 220)}`);
        const alive = await evalFn(page, () => window.__btT5Alive);
        assert.equal(alive, 'alive', 'Page reloaded unexpectedly during Check for Updates');
        assertNoRuntimeErrors(page, 'T5-04');
      })
    ),

    makeCase('T5-05', 'F12,F22', 'Dead ck.vernierPill removed, zero icons/v8/*.png & gouache sprites active', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await assertNoBannedLegacyWidgets(page);
        const spriteCheck = await evalFn(page, () => {
          const ckHasVernier = !!(window.BTChartKit && typeof window.BTChartKit.vernierPill === 'function');
          const cwEl = window.BTIcons && window.BTIcons.el ? window.BTIcons.el('cherry-washed', { size: 20 }) : null;
          const onEl = window.BTIcons && window.BTIcons.el ? window.BTIcons.el('omni-nir', { size: 20 }) : null;
          const xbEl = window.BTIcons && window.BTIcons.el ? window.BTIcons.el('xbloom', { size: 36 }) : null;
          const legacyV8Imgs = Array.from(document.querySelectorAll('img[src*="icons/v8/"]')).length;
          const drum = window.BTBrewCellarShared && typeof window.BTBrewCellarShared.makeVernierOrDrum === 'function'
            ? window.BTBrewCellarShared.makeVernierOrDrum({ label: 'Test', value: 12, min: 1, max: 30, step: 1 })
            : null;
          return {
            ckHasVernier,
            cwTag: cwEl ? cwEl.tagName : '',
            onTag: onEl ? onEl.tagName : '',
            xbSrc: xbEl ? (xbEl.getAttribute('src') || '') : '',
            gouacheStage: window.BTGouache ? window.BTGouache.stage : '',
            legacyV8Imgs,
            drumTag: drum ? drum.tagName : ''
          };
        });
        assert.equal(spriteCheck.ckHasVernier, false, 'BTChartKit.vernierPill still defined');
        assert.ok(spriteCheck.cwTag, `cherry-washed did not render element: ${JSON.stringify(spriteCheck)}`);
        assert.ok(spriteCheck.onTag, `omni-nir did not render element: ${JSON.stringify(spriteCheck)}`);
        assert.match(spriteCheck.xbSrc, /icons\/gouache\/brwXbloom\.webp/i);
        assert.match(spriteCheck.gouacheStage, /icons\/gouache\/stage\.webp/i);
        assert.equal(spriteCheck.legacyV8Imgs, 0, 'Legacy icons/v8/ <img> found in DOM');
        assert.ok(spriteCheck.drumTag, 'makeVernierOrDrum fallback did not return a DOM node');

        // Open Menu -> Hardware to verify zero legacy icons/v8/ sprites and zero halos
        await openMenuSection(page, /Hardware/i);
        await sleep(180);
        const v8Count = await evalFn(page, () =>
          document.querySelectorAll('img[src*="icons/v8/"]').length
        );
        assert.equal(v8Count, 0, 'Menu -> Hardware still rendered legacy icons/v8/ image');
        await assertZeroAlphaHalos(page);
        assertNoRuntimeErrors(page, 'T5-05');
      })
    ),

    makeCase('T5-06', 'F06,F16,F17', 'Step 3 xBloom Cockpit Pour Cards decode BP/RT cleanly and sync 1:1 with Step 4 Timer', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openBrewFlow(page);
        await fillStep1Beans(page, { name: 'Light Eth BP', roast: 'Light', process: 'Washed' });
        await advanceBrewStep(page, 2);
        await selectStep2Gear(page, { brewer: /xBloom/i, grinder: 'xBloom Studio' });
        await advanceBrewStep(page, 3);

        // Verify Step 3 Pour 1 decodes 'BP' as 212 °F (or 100 °C), never 199 °F (93 °C)
        const beforeStep = await evalFn(page, () => {
          const xb = window.BTShell.app.brew?.xbloomProfile;
          const row0 = document.querySelector('#bt-xbloom-console [data-xb-pour-idx="0"], [data-xb-pour-idx="0"]');
          return {
            rawTemp0: xb && xb.pours && xb.pours[0] ? xb.pours[0].temp : null,
            row0Text: row0 ? row0.innerText.replace(/\s+/g, ' ').trim() : '',
            tempUnit: (window.BTShell.app.prefs && window.BTShell.app.prefs.tempUnit) || 'F'
          };
        });
        assert.equal(beforeStep.rawTemp0, 'BP', `Expected Light/Washed xBloom Pour 1 raw temp 'BP', got ${JSON.stringify(beforeStep)}`);
        assert.doesNotMatch(beforeStep.row0Text, /199\s*°?F|93\s*°?C/i, `Step 3 Pour 1 misread 'BP' as 93°C/199°F: ${beforeStep.row0Text}`);
        if (beforeStep.tempUnit === 'C') {
          assert.match(beforeStep.row0Text, /100\s*°?C/i, `Expected 100 °C on Step 3 Pour 1, got: ${beforeStep.row0Text}`);
        } else {
          assert.match(beforeStep.row0Text, /212\s*°?F/i, `Expected 212 °F on Step 3 Pour 1, got: ${beforeStep.row0Text}`);
        }

        // Verify Step 4 Timer shows 1:1 212°F / 100°C before editing
        await advanceBrewStep(page, 4);
        const step4SyncBefore = await evalFn(page, () => ({
          syncBar: (document.getElementById('bt-timer-xbloom-sync')?.innerText || '').replace(/\s+/g, ' ').trim(),
          activeStep: (document.getElementById('bt-timer-active-step')?.innerText || document.getElementById('mount')?.innerText || '').replace(/\s+/g, ' ').trim()
        }));
        assert.match(step4SyncBefore.syncBar, /212\s*°?F|100\s*°?C/i, `Step 4 xBloom sync bar did not display 212°F/100°C for BP: ${step4SyncBefore.syncBar}`);
        assert.match(step4SyncBefore.activeStep, /212\s*°?F|100\s*°?C/i, `Step 4 active step did not display 212°F/100°C for BP: ${step4SyncBefore.activeStep.slice(0, 220)}`);

        // Return to Step 3 and click '-' on Pour 1 temp -> must step cleanly from 100°C (to 95°C or 99°C, never 92°C)
        await clickByText(page, /Recipe|Pour/i, { rootSelector: '#bt-trail-bar, .bt-trail-bar, #bottom-dock, nav' });
        await assertBrewStep(page, 3);
        await clickSelector(page, '[data-xb-pour-idx="0"] [aria-label="Decrease pour 1 temp"]');
        await sleep(160);
        const afterMinus = await evalFn(page, () => {
          const xb = window.BTShell.app.brew?.xbloomProfile;
          const row0 = document.querySelector('#bt-xbloom-console [data-xb-pour-idx="0"], [data-xb-pour-idx="0"]');
          return {
            rawTemp0: xb && xb.pours && xb.pours[0] ? xb.pours[0].temp : null,
            brewTempC: window.BTShell.app.brew?.tempC,
            row0Text: row0 ? row0.innerText.replace(/\s+/g, ' ').trim() : ''
          };
        });
        assert.ok(afterMinus.rawTemp0 === 95 || afterMinus.rawTemp0 === 99,
          `Expected Pour 1 '-' from BP (100°C) to step cleanly to 95°C or 99°C (not 92°C): ${JSON.stringify(afterMinus)}`);
        assert.doesNotMatch(afterMinus.row0Text, /198\s*°?F|92\s*°?C/i, `Pour 1 '-' dropped erroneously to 92°C/198°F: ${afterMinus.row0Text}`);

        // Verify Step 3 Pour 1 temp matches Step 4 Timer temp 1:1 after '-' step
        await advanceBrewStep(page, 4);
        const step4SyncAfter = await evalFn(page, () => ({
          syncBar: (document.getElementById('bt-timer-xbloom-sync')?.innerText || '').replace(/\s+/g, ' ').trim(),
          bodyTxt: (document.getElementById('mount')?.innerText || '').replace(/\s+/g, ' ').trim()
        }));
        const expectedC = afterMinus.rawTemp0;
        const expectedF = Math.round(expectedC * 9 / 5 + 32);
        const expRegex = new RegExp(`(${expectedF}\\s*°?F|${expectedC}\\s*°?C)`, 'i');
        assert.match(step4SyncAfter.syncBar, expRegex, `Step 4 sync bar did not match Step 3 Pour 1 temp (${expectedF}°F/${expectedC}°C): ${step4SyncAfter.syncBar}`);
        assert.match(step4SyncAfter.bodyTxt, expRegex, `Step 4 body did not match Step 3 Pour 1 temp (${expectedF}°F/${expectedC}°C)`);
        assertNoRuntimeErrors(page, 'T5-06');
      })
    ),

    makeCase('T5-07', 'F06,F16,F17,F23', 'Real-GATT xBloom FFE1/FFE2 Pair -> Handshake -> Push Recipe -> Start Brew -> Step 4 Live Timer', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openBrewFlow(page);
        await fillStep1Beans(page, { name: 'xBloom Live GATT', roast: 'Light', process: 'Washed' });
        await advanceBrewStep(page, 2);
        await selectStep2Gear(page, { brewer: /xBloom/i, grinder: 'xBloom Studio' });
        await advanceBrewStep(page, 3);

        // Install hardware-accurate WebBluetooth xBloom Studio mock:
        // - Phase A: force 3 GATT drops to verify persistent inline #bt-xbloom-diag-box
        // - Phase B: drop Attempt 1 transiently, succeed on Attempt 2 with coexisting OTA + 0xE0FF services AND 20-byte ATT MTU limit!
        await evalFn(page, () => {
          window.__xbMockTxCmds = [];
          window.__xbMockCrcBad = 0;
          window.__xbForceDropAll = true;
          window.__xbGattConnectCalls = 0;
          const Codecs = window.BTBleCodecs;
          const makeNotify = (cmd, payload) => {
            const total = 12 + payload.length;
            const head = new Uint8Array(10 + payload.length);
            const dv = new DataView(head.buffer);
            head[0] = 0x58; head[1] = 0x02; head[2] = 0x07;
            dv.setUint16(3, cmd, true);
            dv.setUint32(5, total, true);
            head[9] = 0xC1;
            head.set(payload, 10);
            const crc = Codecs.checksums.crc16Kermit(head);
            const out = new Uint8Array(total);
            out.set(head, 0);
            out[total - 2] = crc[0];
            out[total - 1] = crc[1];
            return out;
          };
          const notifyListeners = [];
          const emitNotify = (u8) => {
            const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
            notifyListeners.forEach((fn) => fn({ target: { value: dv } }));
          };
          let rxReassembly = new Uint8Array(0);
          const ffe1Char = {
            uuid: '0000ffe1-0000-1000-8000-00805f9b34fb',
            properties: { read: false, write: true, writeWithoutResponse: false, notify: false, indicate: false },
            writeValueWithResponse: async () => { throw new Error('FFE1 rejects Write Request (must use writeValueWithoutResponse)'); },
            writeValueWithoutResponse: async (buf) => {
              const part = Codecs.toU8(buf);
              if (part.length > 20) {
                throw new Error('InvalidModificationError: GATT Error: invalid attribute length (>20B ATT MTU)');
              }
              const merged = new Uint8Array(rxReassembly.length + part.length);
              merged.set(rxReassembly, 0);
              merged.set(part, rxReassembly.length);
              rxReassembly = merged;
              if (rxReassembly.length < 9) return;
              const declaredLen = new DataView(rxReassembly.buffer, rxReassembly.byteOffset, rxReassembly.byteLength).getUint32(5, true);
              if (rxReassembly.length < declaredLen) return;
              const u8 = rxReassembly.slice(0, declaredLen);
              rxReassembly = rxReassembly.slice(declaredLen);

              const crc = Codecs.checksums.crc16Kermit(u8.subarray(0, u8.length - 2));
              if (u8[u8.length - 2] !== crc[0] || u8[u8.length - 1] !== crc[1]) {
                window.__xbMockCrcBad++;
                return;
              }
              const cmd = u8[3] | (u8[4] << 8);
              window.__xbMockTxCmds.push(cmd);
              setTimeout(() => {
                emitNotify(makeNotify(cmd, new Uint8Array(16)));
                if (cmd === 8100) {
                  // Emit fragmented 4-chunk 75-byte RD_MachineInfo (40521)
                  const infoPl = new Uint8Array(63);
                  const enc = new TextEncoder();
                  infoPl.set(enc.encode('XB889900'), 0);
                  infoPl.set(enc.encode('Studio'), 13);
                  infoPl.set(enc.encode('V12.0D.500'), 19);
                  infoPl[33] = 1; // waterEnough = OK
                  infoPl[37] = 72; // grindSizeCurrent = 42
                  const infoFrame = makeNotify(40521, infoPl);
                  for (let off = 0; off < infoFrame.length; off += 20) {
                    emitNotify(infoFrame.subarray(off, Math.min(infoFrame.length, off + 20)));
                  }
                }
              }, 20);
            }
          };
          const ffe2Char = {
            uuid: '0000ffe2-0000-1000-8000-00805f9b34fb',
            properties: { read: true, write: false, writeWithoutResponse: false, notify: true, indicate: false },
            addEventListener: (ev, fn) => { if (ev === 'characteristicvaluechanged') notifyListeners.push(fn); },
            removeEventListener: () => {},
            startNotifications: async () => ffe2Char,
            stopNotifications: async () => {}
          };
          // Real xBloom Studio exposes auxiliary FFE3 whose CCCD hangs forever in Chromium WebBLE if subscribed!
          const ffe3HungChar = {
            uuid: '0000ffe3-0000-1000-8000-00805f9b34fb',
            properties: { read: true, write: false, writeWithoutResponse: false, notify: true, indicate: false },
            addEventListener: () => {},
            removeEventListener: () => {},
            startNotifications: () => new Promise(() => {})
          };
          const otaTrapChar = {
            uuid: '12a24d2e-fe14-488e-93d2-173cffe10000',
            properties: { writeWithoutResponse: true },
            writeValueWithoutResponse: async () => { throw new Error('FATAL: wrote brew command to OTA flasher characteristic!'); }
          };
          const otaSvc = {
            uuid: '12a24d2e-fe14-488e-93d2-173cffe00000',
            getCharacteristics: async () => [otaTrapChar]
          };
          const cmdSvc = {
            uuid: '0000e0ff-0000-1000-8000-00805f9b34fb',
            getCharacteristics: async () => [ffe2Char, ffe1Char, ffe3HungChar],
            getCharacteristic: async (cu) => String(cu).includes('ffe1') ? ffe1Char : (String(cu).includes('ffe3') ? ffe3HungChar : ffe2Char)
          };
          const mockDev = {
            id: 'xbloom-mock-hw-1',
            name: 'XBLOOM 889900',
            addEventListener: () => {},
            removeEventListener: () => {},
            gatt: {
              connected: true,
              connect: async () => {
                window.__xbGattConnectCalls++;
                return {
                  connected: true,
                  getPrimaryServices: async () => {
                    if (window.__xbForceDropAll || window.__xbGattConnectCalls === 1) {
                      throw new Error('NetworkError: GATT Server is disconnected.');
                    }
                    return [otaSvc, cmdSvc];
                  },
                  getPrimaryService: async (u) => {
                    if (window.__xbForceDropAll || window.__xbGattConnectCalls === 1) {
                      throw new Error('NetworkError: GATT Server is disconnected.');
                    }
                    if (String(u).includes('e0ff')) return cmdSvc;
                    throw new Error('NotFoundError');
                  }
                };
              },
              disconnect: () => {}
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

        const snapXb = async (name) => {
          if (!runner.opts?.screenshotsDir || runner.opts?.noScreenshots) return;
          fs.mkdirSync(runner.opts.screenshotsDir, { recursive: true });
          const { data } = await page.send('Page.captureScreenshot', { format: 'png' });
          fs.writeFileSync(path.join(runner.opts.screenshotsDir, `${name}.png`), Buffer.from(data, 'base64'));
        };

        await evalFn(page, () => document.getElementById('bt-xbloom-console')?.scrollIntoView({ block: 'start' }));
        await sleep(120);
        await assertZeroOverflow(page, 'T5-07-Step3-Unpaired');

        // 0. Verify persistent inline diagnostic box when OS/phone drops all 3 GATT attempts
        await clickSelector(page, '#bt-xbloom-pair-ble-btn');
        await sleep(2300);
        const diagState = await evalFn(page, () => {
          const box = document.getElementById('bt-xbloom-diag-box');
          return {
            visible: !!(box && getComputedStyle(box).display !== 'none'),
            text: (box?.innerText || '').replace(/\s+/g, ' ').trim()
          };
        });
        assert.equal(diagState.visible, true, `Expected #bt-xbloom-diag-box visible after GATT drop, got: ${JSON.stringify(diagState)}`);
        assert.match(diagState.text, /OS Bluetooth Settings|Remove\/Forget|Copy BLE Log/i, `Expected actionable OS pairing fix in diag box: ${diagState.text}`);
        await assertZeroOverflow(page, 'T5-07-Step3-DiagError');
        await snapXb('xbloom_v802_diag_error_390');

        // 1. Switch to realistic hardware mode (Attempt 1 drops transiently, Attempt 2 recovers automatically!)
        await evalFn(page, () => {
          window.__xbForceDropAll = false;
          window.__xbGattConnectCalls = 0;
        });
        await clickSelector(page, '#bt-xbloom-pair-ble-btn');
        await sleep(1400);
        const connTxt = await evalFn(page, () => document.getElementById('bt-xbloom-conn-bar')?.innerText || '');
        assert.match(connTxt, /Connected:\s*XBLOOM 889900/i, `Expected Connected XBLOOM 889900 after Attempt-2 recovery, got: ${connTxt}`);
        assert.match(connTxt, /Two-Way BLE Verified/i, `Expected Two-Way BLE Verified, got: ${connTxt}`);
        assert.match(connTxt, /V12\.0D\.500/i, `Expected fragmented FW V12.0D.500 decode, got: ${connTxt}`);
        assert.match(connTxt, /Tank OK/i, `Expected Tank OK, got: ${connTxt}`);

        // 2. Push Recipe -> verify 4 load frames [8100, 8102, 8104, 8001] (including 20B ATT MTU chunking!) & Recipe Armed (never 8002)
        await evalFn(page, () => { window.__xbMockTxCmds.length = 0; });
        await clickSelector(page, '#bt-xbloom-send-ble-btn');
        await sleep(850);
        const pushCheck = await evalFn(page, () => ({
          tx: window.__xbMockTxCmds.slice(),
          crcBad: window.__xbMockCrcBad,
          barTxt: document.getElementById('bt-xbloom-conn-bar')?.innerText || ''
        }));
        assert.equal(pushCheck.crcBad, 0, 'Invalid CRC16-Kermit sent to FFE1');
        assert.deepEqual(pushCheck.tx, [8100, 8102, 8104, 8001], `Expected [8100,8102,8104,8001] load sequence, got ${JSON.stringify(pushCheck.tx)}`);
        assert.match(pushCheck.barTxt, /Recipe Armed/i, `Expected Recipe Armed status after push, got: ${pushCheck.barTxt}`);
        await evalFn(page, () => document.getElementById('bt-xbloom-console')?.scrollIntoView({ block: 'start' }));
        await sleep(120);
        await assertZeroOverflow(page, 'T5-07-Step3-ArmedTop');
        await snapXb('xbloom_v802_connected_390');

        // 3. Start Brew -> sends 8002 EXECUTE directly (already armed!), transitions to Step 4 Live Timer
        await evalFn(page, () => { window.__xbMockTxCmds.length = 0; });
        await clickSelector(page, '#bt-xbloom-start-ble-btn');
        await sleep(1700);
        await assertBrewStep(page, 4);
        const startCheck = await evalFn(page, () => ({
          tx: window.__xbMockTxCmds.slice(),
          s4Txt: document.getElementById('bt-timer-xbloom-sync')?.innerText || ''
        }));
        assert.ok(startCheck.tx.includes(8002), `Expected 8002 EXECUTE command on Start, got ${JSON.stringify(startCheck.tx)}`);
        assert.match(startCheck.s4Txt, /Connected:\s*XBLOOM 889900/i, `Step 4 missing Connected XBLOOM status: ${startCheck.s4Txt}`);
        assert.match(startCheck.s4Txt, /Grinding|Pouring/i, `Step 4 missing Grinding/Pouring stage: ${startCheck.s4Txt}`);
        await evalFn(page, () => document.getElementById('bt-timer-xbloom-sync')?.scrollIntoView({ block: 'center' }));
        await sleep(120);
        await snapXb('xbloom_v801_step4_brewing');

        // 4. Pause & Stop on Step 4 -> sends 40518 (pause) & 40519 (stop)
        await clickSelector(page, '#bt-timer-xbloom-pause-btn');
        await sleep(250);
        await clickSelector(page, '#bt-timer-xbloom-stop-btn');
        await sleep(250);
        const finalTx = await evalFn(page, () => window.__xbMockTxCmds.slice());
        assert.ok(finalTx.includes(40518), `Expected 40518 PAUSE command, got ${JSON.stringify(finalTx)}`);
        assert.ok(finalTx.includes(40519), `Expected 40519 STOP command, got ${JSON.stringify(finalTx)}`);
        assertNoRuntimeErrors(page, 'T5-07');
      })
    )
  ];
}
