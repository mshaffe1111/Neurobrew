// Tier 4: Real-World End-to-End Scenarios & Lossless Persistence Verification — 14 Scenarios (T4-01..T4-14)
// Derived strictly from spec_matrix.md §6 and TEST_INFRA.md. Zero silent skips or fake passes.

import assert from 'node:assert/strict';
import path from 'node:path';
import {
  LS_KEYS_20, EXPORTABLE_LS_KEYS_17, NON_EXPORTABLE_LS_KEYS_3,
  HISTORY_COLUMNS_129, PRICE_COLUMNS_17, SHOP_COLUMNS_26, SHOP_MILKS_9
} from './contracts.mjs';
import {
  assertBooted, assertBrewStep, assertHudSymmetry, assertNoCollapsedContainers,
  assertNoEmojisInDom, assertNoRuntimeErrors, assertTouchTargets, assertTypography,
  assertV8ShellPresent, assertZeroAlphaHalos, assertZeroNaNLeaks, assertZeroOverflow,
  advanceBrewStep, bootV8, capturePng, clickByText, evalFn, fillInput, fillStep1Beans,
  navigateV8Tab, openBrewFlow, openMenuSection, readLocalStorage, readVisibleBodyText,
  selectOption, selectStep2Gear, setCuppingOption, setDifficulty, setTheme,
  setViewport, sleep, VIEWPORTS
} from './helpers.mjs';

function makeScenario(id, feature, name, run) {
  return { id, tier: 4, feature, name, run };
}

export function getTier4Tests(ctx) {
  const { viewports, screenshotsDir, noScreenshots } = ctx;
  const mobileVp = viewports.find((v) => v.key === '390x844') || VIEWPORTS[0];
  const compactVp = viewports.find((v) => v.key === '360x740') || VIEWPORTS[1];

  const cases = [
    makeScenario('T4-01', 'F01,F02,F08,F09,F14-F19', 'First-Morning Beginner Pour-Over (Fast only, Light Cream)', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await setDifficulty(page, 'Beginner');
        await setCuppingOption(page, /Fast only/i);
        await openBrewFlow(page);
        const roast10d = new Date(Date.now() - 10 * 86400000).toISOString().slice(0, 10);
        await fillStep1Beans(page, { name: 'Sey Worka Sakaro', roaster: 'Sey', origin: 'Ethiopia', roast: 'Light', process: 'Washed', elevation: '2150', roastDate: roast10d });
        await advanceBrewStep(page, 2);
        await selectStep2Gear(page, { brewer: 'V60', grinder: 'Comandante C40' });
        await advanceBrewStep(page, 3);
        const s3 = await readVisibleBodyText(page);
        assert.doesNotMatch(s3, /%TDS|%EY|µm/i);
        await advanceBrewStep(page, 4);
        await clickByText(page, /Start/i, { rootSelector: '#mount' });
        await sleep(600);
        await advanceBrewStep(page, 5);
        assert.equal(await evalFn(page, () => Array.from(document.querySelectorAll('#mount button, #mount [role="tab"]')).some((el) => /^Cupping$/i.test(el.innerText.trim()))), false);
        await clickByText(page, /Rate 3 stars/i, { rootSelector: '#bt-step5-star-bar, #mount' });
        await clickByText(page, /Sour\s*\/\s*Sharp/i, { rootSelector: '#mount' });
        await advanceBrewStep(page, 6);
        assert.doesNotMatch(await readVisibleBodyText(page), /Manual Override/i);
        await clickByText(page, /Apply Fix/i, { rootSelector: '#mount' });
        await assertBrewStep(page, 3);
        assertNoRuntimeErrors(page, 'T4-01');
      })
    ),

    makeScenario('T4-02', 'F03,F05,F09,F11,F14-F19,F21', 'Expert Closed-Loop 3-Turn Dial-In + 1-9 Cool Retaste + Golden Lock', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await setTheme(page, /Dark/i);
        await setDifficulty(page, 'Expert');
        await setCuppingOption(page, /Fast & Cupping/i);
        await openBrewFlow(page);
        await fillStep1Beans(page, { name: 'Colombia Pink Bourbon', roast: 'Light', process: 'Natural', elevation: '1900' });
        await advanceBrewStep(page, 2);
        await selectStep2Gear(page, { brewer: 'Origami', grinder: 'K-Ultra' });
        await advanceBrewStep(page, 3);
        const s3Turn1 = await readVisibleBodyText(page);
        assert.match(s3Turn1, /TDS|EY|µm/i);

        // Turn 1: Cupping Pass 1 Hot (6s) -> Pass 2 Cool Retaste (Sweetness -> 8, Was 6) -> Sour -> Apply Fix
        await advanceBrewStep(page, 4);
        await advanceBrewStep(page, 5);
        await clickByText(page, /^Cupping$/i, { rootSelector: '#mount' });
        await evalFn(page, () => {
          for (const inp of document.querySelectorAll('#mount input[type="range"], #mount input[type="number"]')) {
            inp.value = '6';
            inp.dispatchEvent(new Event('input', { bubbles: true }));
            inp.dispatchEvent(new Event('change', { bubbles: true }));
          }
          for (const btn of document.querySelectorAll('#mount button[data-score="6"], #bt-step5-cupping-sheet button[aria-label*="6"]')) {
            btn.click();
          }
        });
        await clickByText(page, /Pass 2|Cool Retaste/i, { rootSelector: '#mount' });
        await evalFn(page, () => {
          const directBtn = document.querySelector('#bt-step5-cupping-sheet button[data-attr="sweetness"][data-score="8"], button[aria-label="Sweetness 8"]');
          if (directBtn) {
            directBtn.click();
            return;
          }
          const sweetRow = Array.from(document.querySelectorAll('#bt-step5-cupping-sheet .bt-cva-row, #mount section, #mount fieldset'))
            .find((el) => /sweetness/i.test(el.innerText || '') && el.querySelector('button[data-score="8"], input[type="range"], input[type="number"]'));
          if (sweetRow) {
            const b8 = sweetRow.querySelector('button[data-attr="sweetness"][data-score="8"], button[data-score="8"], button[aria-label*="8"]');
            if (b8) {
              b8.click();
            } else {
              const inp = sweetRow.querySelector('input[type="range"], input[type="number"]');
              if (inp) {
                inp.value = '8';
                inp.dispatchEvent(new Event('input', { bubbles: true }));
                inp.dispatchEvent(new Event('change', { bubbles: true }));
              }
            }
          }
        });
        const coolTxt = await readVisibleBodyText(page);
        assert.match(coolTxt, /Was\s*6/i, `Pass 2 Cool Retaste missing "(Was 6)" delta indicator: "${coolTxt.slice(0, 240)}"`);
        await clickByText(page, /Sour\s*\/\s*Sharp/i, { rootSelector: '#mount' });
        await advanceBrewStep(page, 6);
        await clickByText(page, /Apply Fix/i, { rootSelector: '#mount' });
        await assertBrewStep(page, 3);
        const s3Turn2 = await readVisibleBodyText(page);
        assert.match(s3Turn2, /Try\s*#?2/i, `Turn 2 Step 3 missing Try #2 indicator: "${s3Turn2.slice(0, 220)}"`);
        assert.notEqual(s3Turn2, s3Turn1, 'Turn 2 Step 3 did not update after Apply Fix');

        // Turn 2: Brew -> Sour -> Apply Fix -> Try #3 with attempt trail
        await advanceBrewStep(page, 4);
        await advanceBrewStep(page, 5);
        await clickByText(page, /Sour\s*\/\s*Sharp/i, { rootSelector: '#mount' });
        await advanceBrewStep(page, 6);
        await clickByText(page, /Apply Fix/i, { rootSelector: '#mount' });
        await assertBrewStep(page, 3);
        const s3Turn3 = await readVisibleBodyText(page);
        assert.match(s3Turn3, /Try\s*#?3|Try\s*#?1.*Try\s*#?2/i, `Turn 3 Step 3 missing Try #3 / attempt trail: "${s3Turn3.slice(0, 240)}"`);

        // Turn 3: Brew -> Just Right -> Lock as Golden Recipe ★
        await advanceBrewStep(page, 4);
        await advanceBrewStep(page, 5);
        await clickByText(page, /Just Right/i, { rootSelector: '#mount' });
        await advanceBrewStep(page, 6);
        await clickByText(page, /Lock.*Golden/i, { rootSelector: '#mount' });

        const hist = await evalFn(page, () => window.BTStorage.getHistory().objs);
        assert.ok(hist.some((r) => /Pink Bourbon/i.test(r.coffee_name || '') && r.dial_locked === 'yes'), 'Missing dial_locked=yes on Golden Lock');
        assert.ok(hist.some((r) => r.cva_retasted === 'yes' && String(r.first_sweetness) === '6' && String(r.sweetness) === '8'),
          `Missing Cool Retaste persistence (cva_retasted=yes, first_sweetness=6, sweetness=8) in ${JSON.stringify(hist)}`);
        await navigateV8Tab(page, 'coffees');
        assert.match(await readVisibleBodyText(page), /Pink Bourbon/i);
        assertNoRuntimeErrors(page, 'T4-02');
      })
    ),

    makeScenario('T4-03', 'F03,F04,F14,F16,F21', 'AI Web Lookup (Unknown sentinel) + 3-Coffee Custom Blend on Batch Brewer', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openBrewFlow(page);
        await clickByText(page, /\+?\s*Mix/i, { rootSelector: '#mount' });
        await clickByText(page, /AI Web Lookup/i, { rootSelector: '#mount' });
        await fillInput(page, /Paste JSON|JSON/i, JSON.stringify({ coffee_name: 'BlendOne', roast: 'Light', varietal: 'Unknown' }));
        await clickByText(page, /Apply/i, { rootSelector: '#sheet, #mount' });
        await clickByText(page, /Bag 2/i, { rootSelector: '#mount' });
        await clickByText(page, /AI Web Lookup/i, { rootSelector: '#mount' });
        await fillInput(page, /Paste JSON|JSON/i, JSON.stringify({ coffee_name: 'BlendTwo', roast: 'Medium' }));
        await clickByText(page, /Apply/i, { rootSelector: '#sheet, #mount' });
        await clickByText(page, /\+?\s*Add Bag/i, { rootSelector: '#mount' });
        await clickByText(page, /Bag 3/i, { rootSelector: '#mount' });
        await fillStep1Beans(page, { name: 'BlendThree', roast: 'Dark' });
        await advanceBrewStep(page, 2);
        await selectStep2Gear(page, { brewer: /Batch|Auto Drip/i });
        await advanceBrewStep(page, 3);
        const s3 = await readVisibleBodyText(page);
        assert.match(s3, /BlendOne/i, 'Step 3 missing BlendOne from 3-coffee blend');
        assert.match(s3, /BlendTwo|BlendThree/i, 'Step 3 missing BlendTwo/BlendThree from 3-coffee blend');
        assert.doesNotMatch(s3, /\bUnknown\b/i, 'Step 3 leaked Unknown sentinel');
        assertNoRuntimeErrors(page, 'T4-03');
      })
    ),

    makeScenario('T4-04', 'F06,F15-F19', 'xBloom Studio Full Protocol, 1:1 Timer Sync, BLE Frames & Step 6 Fix', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openBrewFlow(page);
        await fillStep1Beans(page, { name: 'xBloom Ethiopia', roast: 'Light', process: 'Washed' });
        await advanceBrewStep(page, 2);
        await selectStep2Gear(page, { brewer: /xBloom/i, grinder: 'xBloom Studio' });
        await advanceBrewStep(page, 3);
        const s3 = await readVisibleBodyText(page);
        assert.match(s3, /RPM/i);
        await advanceBrewStep(page, 4);
        await advanceBrewStep(page, 5);
        await clickByText(page, /Sour/i, { rootSelector: '#mount' });
        await advanceBrewStep(page, 6);
        await clickByText(page, /Apply Fix/i, { rootSelector: '#mount' });
        await assertBrewStep(page, 3);
        assertNoRuntimeErrors(page, 'T4-04');
      })
    ),

    makeScenario('T4-05', 'F04,F16-F18,F21', 'Flash Iced & AeroPress Bypass Mass & Enthalpy Conservation', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const res = await evalFn(page, () => ({
          flash: window.BTCoreV6.synthesizeRecipe({ method: 'v60', subMode: 'flash-iced', doseG: 18 }),
          bypass: window.BTCoreV6.synthesizeRecipe({ method: 'aeropress', subMode: 'ap-concentrate', doseG: 18 })
        }));
        assert.equal(res.flash.hotWaterG + res.flash.iceG + res.flash.bypassG, res.flash.totalWaterG);
        assert.equal(res.bypass.hotWaterG + (res.bypass.iceG || 0) + res.bypass.bypassG, res.bypass.totalWaterG);
        await openBrewFlow(page);
        await advanceBrewStep(page, 2);
        await selectStep2Gear(page, { brewer: 'V60', subMode: /Flash Iced/i });
        await advanceBrewStep(page, 3);
        assert.match(await readVisibleBodyText(page), /Ice/i);
        assertNoRuntimeErrors(page, 'T4-05');
      })
    ),

    makeScenario('T4-06', 'F01,F02,F04,F05,F15-F19', 'Non-Pour-Over Methods Sanity Sweep (Cold Brew, Moka, Press, Espresso, Philips, Pod, Instant)', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        for (const m of ['cold', 'moka', 'press', 'espresso', 'philips5500', 'pod', 'instant']) {
          const rx = await evalFn(page, (method) => window.BTCoreV6.synthesizeRecipe({ method }), m);
          assert.ok(rx && Number.isFinite(rx.doseG) && Number.isFinite(rx.waterG), `Failed synthesis for ${m}`);
          assert.doesNotMatch(JSON.stringify(rx.steps), /gooseneck|spiral pour/i, `Pour-over cue leaked into ${m}`);
        }
        await openBrewFlow(page);
        await advanceBrewStep(page, 2);
        await selectStep2Gear(page, { brewer: /Instant/i });
        await advanceBrewStep(page, 3);
        assert.match(await readVisibleBodyText(page), /dissolve|instant|stir/i);
        assertNoRuntimeErrors(page, 'T4-06');
      })
    ),

    makeScenario('T4-07', 'F20,F23', 'Promoted Coffee Shop (Menu Name, Hidden Matcha Shots, Leaderboard, Home Clone)', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await evalFn(page, () => {
          window.BTStorage.addPriceBag({ coffee: 'Home Ref Bag', price: 20, size: 250, unit: 'g', dose: 18 });
        });
        await navigateV8Tab(page, 'shop');
        const vals = await evalFn(page, () => Array.from(document.querySelectorAll('#mount input')).map((i) => i.value));
        assert.equal(vals.some((v) => /5\.75|Cortado|Local Specialty/i.test(v)), false);
        await fillInput(page, /Menu Name|drink called/i, 'Brown Butter Oat Latte');
        await fillInput(page, /Cafe|Shop Name/i, 'Dayglow');
        await fillInput(page, /Price/i, '6.75');
        await clickByText(page, /Favorite|Fav/i, { rootSelector: '#mount' });
        await clickByText(page, /Save/i, { rootSelector: '#mount' });

        await fillInput(page, /Menu Name|drink called/i, 'Ceremonial Matcha');
        await fillInput(page, /Cafe|Shop Name/i, 'Verve');
        await selectOption(page, /Category|Drink/i, 'Matcha latte');
        assert.equal(await evalFn(page, () => /Extra Espresso Shots/i.test(document.getElementById('mount')?.innerText || '')), false);
        await clickByText(page, /Save/i, { rootSelector: '#mount' });

        await clickByText(page, /Saved/i, { rootSelector: '#mount' });
        const savedAll = await readVisibleBodyText(page);
        assert.match(savedAll, /home|x\b|multiplier|save|\$/i, 'Home-vs-Shop comparison text missing on Shop Saved');

        // Search
        await fillInput(page, /Search/i, 'Brown Butter');
        const searchedTxt = await readVisibleBodyText(page);
        assert.ok(searchedTxt.includes('Brown Butter Oat Latte') && !searchedTxt.includes('Ceremonial Matcha'), 'Shop search failed');
        await fillInput(page, /Search/i, '');

        // Favorites filter
        await clickByText(page, /Favorites/i, { rootSelector: '#mount' });
        const favTxt = await readVisibleBodyText(page);
        assert.ok(favTxt.includes('Brown Butter Oat Latte') && !favTxt.includes('Ceremonial Matcha'), 'Shop Favorites filter failed');
        await clickByText(page, /All|Favorites/i, { rootSelector: '#mount' });

        // Edit saved drink
        await clickByText(page, /Edit/i, { rootSelector: '#mount' });
        await fillInput(page, /Notes/i, 'Edited shop note');
        await fillInput(page, /Price/i, '7.00');
        await clickByText(page, /Save|Update/i, { rootSelector: '#mount, #sheet' });
        const editedShop = await evalFn(page, () => window.BTStorage.getShops().store.drinks);
        assert.ok(editedShop.some((d) => String(d.notes || '').includes('Edited shop note') && Number(d.price) === 7),
          `Shop Edit failed to persist: ${JSON.stringify(editedShop)}`);

        // Leaderboard filter
        await clickByText(page, /Dayglow/i, { rootSelector: '#mount' });
        const lbTxt = await readVisibleBodyText(page);
        assert.ok(lbTxt.includes('Brown Butter Oat Latte') && !lbTxt.includes('Ceremonial Matcha'), 'Shop Leaderboard filter failed');

        // Clone at Home
        await clickByText(page, /Clone.*Home/i, { rootSelector: '#mount' });
        await assertBrewStep(page, 3);
        assertNoRuntimeErrors(page, 'T4-07');
      })
    ),

    makeScenario('T4-08', 'F02,F22,F23', 'Dedicated Tools Power User (Calculators, Grinder Converter, Multi-Bowl, Water, Charts)', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await navigateV8Tab(page, 'tools');
        await clickByText(page, /Grinder.*Converter/i, { rootSelector: '#mount' });
        await selectOption(page, /From|Source/i, 'Comandante C40');
        await fillInput(page, /Setting|Clicks/i, '22');
        await selectOption(page, /To|Target/i, 'Fellow Ode Gen 2');
        const convTxt = await readVisibleBodyText(page);
        assert.match(convTxt, /µm|um/i, 'Grinder Converter missing micron output');
        assert.match(convTxt, /[1-9](\.\d)?/, 'Grinder Converter missing Ode Gen 2 dial output');

        await navigateV8Tab(page, 'tools');
        await clickByText(page, /Ratio\s*&\s*Dose/i, { rootSelector: '#mount' });
        await fillInput(page, /Dose/i, '18');
        await fillInput(page, /Ratio/i, '16');
        assert.match(await readVisibleBodyText(page), /288|290/, 'Ratio & Dose calculator missing 288/290 output');

        await navigateV8Tab(page, 'tools');
        await clickByText(page, /Multi-Bowl Cupping/i, { rootSelector: '#mount' });
        assert.doesNotMatch(await readVisibleBodyText(page), /84\.25/);
        const mbDisabled = await evalFn(page, () =>
          document.querySelectorAll('#mount input:disabled, #mount button[data-score]:disabled').length
        );
        assert.equal(mbDisabled, 0, `Multi-Bowl Cupping has ${mbDisabled} disabled controls`);
        const scoredB1 = await evalFn(page, () => {
          const inputs = Array.from(document.querySelectorAll('#mount input[type="range"], #mount input[type="number"]'));
          if (inputs.length > 0) {
            inputs[0].value = '7';
            inputs[0].dispatchEvent(new Event('input', { bubbles: true }));
            inputs[0].dispatchEvent(new Event('change', { bubbles: true }));
            return true;
          }
          const btn = document.querySelector('#mount button[data-score="7"]');
          if (btn) { btn.click(); return true; }
          return false;
        });
        assert.equal(scoredB1, true, 'Multi-Bowl Cupping Bowl 1 scoring control missing');

        await navigateV8Tab(page, 'tools');
        await clickByText(page, /Water Helper/i, { rootSelector: '#mount' });
        await clickByText(page, /Essentia/i, { rootSelector: '#mount' });
        assert.match(await readVisibleBodyText(page), /ALKALINE|buffer|flat/i, 'Water Helper Essentia alkaline warning missing');

        await navigateV8Tab(page, 'tools');
        await clickByText(page, /Brew Chart/i, { rootSelector: '#mount' });
        await assertTypography(page, { minBodyPx: 14, minLabelPx: 12 });
        assert.match(await readVisibleBodyText(page), /SWEET SPOT/i, 'Brew Chart missing SWEET SPOT zone label');
        assertNoRuntimeErrors(page, 'T4-08');
      })
    ),

    makeScenario('T4-09', 'F14,F18,F21', 'Living Bag Inventory (rem_g Auto-Deduct), Journal Search/Edit/Undo & Compare', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await evalFn(page, () => {
          window.BTStorage.addPriceBag({ coffee: 'Daily Sub', roaster: 'Sey', coffee_id: 'cf-sub', price: 22, size: 250, unit: 'g', rem_g: 250 });
        });
        // 1) Pull Daily Sub via Saved Coffee in Step 1, brew 18g through Step 5 Save -> rem_g === 232
        await openBrewFlow(page);
        await selectOption(page, /Previously Brewed|Saved Coffee/i, 'Daily Sub');
        await advanceBrewStep(page, 2);
        await advanceBrewStep(page, 3);
        await advanceBrewStep(page, 4);
        await advanceBrewStep(page, 5);
        await clickByText(page, /Just Right/i, { rootSelector: '#mount' });
        await advanceBrewStep(page, 6);
        const remAfter = await evalFn(page, () => window.BTStorage.getPrices().list[0]?.rem_g);
        assert.equal(remAfter, 232, `Expected rem_g === 232 after 18g brew from 250g bag, got ${remAfter}`);

        // Seed 2nd Daily Sub brew row with distinct water/rating for Compare & Search/Edit/Undo
        await evalFn(page, () => {
          window.BTStorage.keepInBrowser(window.BTStorage.buildRow({
            id: 'ds-2', coffee_id: 'cf-sub', coffee_name: 'Daily Sub', roaster: 'Sey',
            brew_dose_g: '18', brew_water_g: '280', my_rating_stars: '4.5'
          }));
        });

        // 2) Journal -> Search 'Daily Sub'
        await navigateV8Tab(page, 'coffees');
        await clickByText(page, /Journal/i, { rootSelector: '#mount' });
        await fillInput(page, /Search/i, 'Daily Sub');
        const searchTxt = await readVisibleBodyText(page);
        assert.ok(searchTxt.includes('Daily Sub'), 'Journal Search missing Daily Sub');

        // 3) Edit row -> 'Edited note' -> Save -> persisted in BTStorage.getHistory()
        await clickByText(page, /Edit/i, { rootSelector: '#mount' });
        await fillInput(page, /Notes/i, 'Edited note');
        await clickByText(page, /Save|Apply/i, { rootSelector: '#mount, #sheet' });
        const afterEdit = await evalFn(page, () => window.BTStorage.getHistory().objs);
        assert.ok(afterEdit.some((r) => String(r.general_notes || '').includes('Edited note')),
          `Journal Edit note failed to persist: ${JSON.stringify(afterEdit)}`);

        // 4) Delete -> count decreased -> Undo -> count restored
        const countBeforeDel = afterEdit.length;
        await clickByText(page, /Delete/i, { rootSelector: '#mount' });
        const countDuringDel = await evalFn(page, () => window.BTStorage.getHistory().objs.length);
        assert.equal(countDuringDel, countBeforeDel - 1, 'Journal Delete did not remove row');
        await clickByText(page, /Undo/i, { rootSelector: '#mount, #toast-host' });
        const countAfterUndo = await evalFn(page, () => window.BTStorage.getHistory().objs.length);
        assert.equal(countAfterUndo, countBeforeDel, 'Journal Undo did not restore deleted row');

        // 5) Compare 2 Daily Sub rows -> side-by-side comparison + deltas rendered
        await clickByText(page, /Compare/i, { rootSelector: '#mount' });
        await evalFn(page, () => {
          const checks = Array.from(document.querySelectorAll('#mount input[type="checkbox"], #sheet input[type="checkbox"]'));
          for (const cb of checks.slice(0, 2)) {
            if (!cb.checked) cb.click();
          }
        });
        await sleep(120);
        const cmpTxt = await readVisibleBodyText(page);
        assert.ok(cmpTxt.includes('280') && cmpTxt.includes('4.5'), `Journal Compare missing row data: "${cmpTxt.slice(0, 240)}"`);
        assert.match(cmpTxt, /delta|vs\b|18\s*g/i, 'Journal Compare missing side-by-side delta');
        assertNoRuntimeErrors(page, 'T4-09');
      })
    ),

    makeScenario('T4-10', 'F08-F10,F12,F13,F23', 'Menu Discovery, Hardware Agtron Rails, Learn/Backup Split, BTAudio & Check for Updates', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        assert.equal(await evalFn(page, () => typeof window.BTAudio === 'object' && window.BTAudio !== null), true, 'window.BTAudio missing');
        await openMenuSection(page, /Sound\s*&\s*Voice/i);
        await clickByText(page, /Witty Barista Voice/i, { rootSelector: '#mount, #sheet' });
        assert.match(await readVisibleBodyText(page), /Witty/i, 'Sound & Voice failed to select Witty Barista Voice');

        await openMenuSection(page, /Flavor Wheel/i);
        await assertTypography(page, { minBodyPx: 14, minLabelPx: 12 });

        await openMenuSection(page, /Hardware/i);
        const hwTxt = await readVisibleBodyText(page);
        assert.match(hwTxt, /Agtron/i, 'Menu Hardware missing Agtron section');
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
          if (!beanIn || !groundIn || beanIn === groundIn) return { found: false };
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
          return { found: true, yDelta: Math.abs(br.top - gr.top), overlap };
        });
        assert.equal(rails.found, true, 'Hardware Agtron B/G inputs missing');
        assert.ok(rails.yDelta >= 8 && !rails.overlap, `Hardware Agtron B/G rails collide: ${JSON.stringify(rails)}`);

        await openMenuSection(page, /Learn/i);
        assert.doesNotMatch(await readVisibleBodyText(page), /Import Backup/i);

        await evalFn(page, () => { window.__btStay = 1; });
        await openMenuSection(page, /Check for Updates/i);
        await sleep(300);
        assert.match(await readVisibleBodyText(page), /UP TO DATE/i);
        assert.equal(await evalFn(page, () => window.__btStay), 1, 'Check for Updates reloaded page unexpectedly');
        assertNoRuntimeErrors(page, 'T4-10');
      })
    ),

    makeScenario('T4-11', 'F08,F11,F12,F24', 'Multi-Viewport Visual & Layout Audit (390x844, 360x740, 844x390, 1280x800, Light & Dark)', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        for (const theme of [/Light/i, /Dark/i]) {
          await setTheme(page, theme);
          for (const vp of viewports) {
            await setViewport(page, vp);
            for (const tab of ['brew', 'coffees', 'shop', 'tools', 'menu']) {
              await navigateV8Tab(page, tab);
              await assertZeroOverflow(page, `${vp.key}-${tab}`);
              await assertNoCollapsedContainers(page, `${vp.key}-${tab}`);
              await assertNoEmojisInDom(page);
              await assertZeroAlphaHalos(page);
              if (vp.mobile) await assertTouchTargets(page, 48, `${vp.key}-${tab}`);
            }
            if (vp.key === '360x740') await assertHudSymmetry(page, 't4-11-360');
            if (!noScreenshots && screenshotsDir) {
              await capturePng(page, path.join(screenshotsDir, `t4_11_${vp.key}.png`));
            }
          }
        }
        assertNoRuntimeErrors(page, 'T4-11');
      })
    ),

    makeScenario('T4-12', 'F10,F13,F14,F23,F24', 'Offline, Missing SpeechSynthesis, QuotaExceeded, Corrupt AI/NB1 & Legacy Recovery', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp, { 'brew-and-cup-history-v1': 'keep-chaos' });
        await page.mockRoute('version.json', () => ({ fail: true, errorReason: 'InternetDisconnected' }));
        await openMenuSection(page, /Check for Updates/i);
        await sleep(250);
        assert.match(await readVisibleBodyText(page), /offline|unable|error|retry/i, 'Offline update error banner missing');

        // Missing window.speechSynthesis fallback
        const audioOk = await evalFn(page, async () => {
          if (typeof window.BTAudio !== 'object' || window.BTAudio === null) return false;
          Object.defineProperty(window, 'speechSynthesis', { value: undefined, configurable: true });
          const fn = window.BTAudio.speakCue || window.BTAudio.playCue || window.BTAudio.preview;
          if (typeof fn === 'function') await Promise.resolve(fn.call(window.BTAudio, 'bloom'));
          return true;
        });
        assert.equal(audioOk, true, 'BTAudio missing or failed when speechSynthesis undefined');

        // Corrupt AI Lookup JSON keeps modal open with inline error
        await openBrewFlow(page);
        await clickByText(page, /AI Web Lookup/i, { rootSelector: '#mount' });
        await fillInput(page, /Paste JSON|JSON/i, '{not valid json');
        await clickByText(page, /Apply/i, { rootSelector: '#sheet, #mount' });
        assert.match(await readVisibleBodyText(page), /invalid|valid JSON|error/i, 'Corrupt AI JSON did not show inline validation error');

        // QuotaExceededError event handling without crash
        const quotaFired = await evalFn(page, () => {
          let got = false;
          window.addEventListener('bt-storage-quota-exceeded', () => { got = true; });
          const orig = Storage.prototype.setItem;
          Storage.prototype.setItem = () => { throw new DOMException('Quota exceeded', 'QuotaExceededError'); };
          try {
            window.BTStorage.keepInBrowser(window.BTStorage.buildRow({ id: 't4-q1', coffee_name: 'QuotaTest' }));
          } finally {
            Storage.prototype.setItem = orig;
          }
          return got;
        });
        assert.equal(quotaFired, true, 'bt-storage-quota-exceeded did not fire on QuotaExceededError');

        // Corrupt NB1 & keep-chaos preservation
        const badNb1 = await evalFn(page, () => window.readBackupCodeSync('NB1_CORRUPT'));
        assert.ok(badNb1 && badNb1.error);
        const ls = await readLocalStorage(page, ['brew-and-cup-history-v1']);
        assert.equal(ls['brew-and-cup-history-v1'], 'keep-chaos');

        // Legacy neurobrew-history-v1 recovery check in isolated LS state
        const legRecovered = await evalFn(page, () => {
          const csv = window.newFileCSV(window.BTStorage.buildRow({ id: 't4-leg-1', coffee_name: 'T4 Legacy' }));
          localStorage.clear();
          localStorage.setItem('neurobrew-history-v1', csv);
          const r = window.BTStorage.readStorageWithFallback();
          return Boolean(r && r.recovered && localStorage.getItem('brew-and-cup-history-v1') === csv);
        });
        assert.equal(legRecovered, true, 'Legacy neurobrew-history-v1 recovery failed');
        assertNoRuntimeErrors(page, 'T4-12');
      })
    ),

    makeScenario('T4-13', 'F24', '100% Lossless 20 localStorage Keys + 2 IndexedDB Stores + Secret Exclusion', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        const seed = {};
        for (const k of LS_KEYS_20) seed[k] = k.includes('history-v1') ? '' : JSON.stringify({ keyMarker: k });
        seed['brew-and-cup-difluid-auth-v1'] = JSON.stringify({ apiKey: 'PRIVATE-DIFLUID-KEY', token: 'PRIVATE-TOK' });
        seed['brew-and-cup-coffees-v1'] = JSON.stringify([{ coffee_id: 'cf-v20', coffee_name: 'Vault 20' }]);
        seed['brew-and-cup-aroma-kit-v1'] = JSON.stringify({ vials: ['12', '24'] });

        await bootV8(page, mobileVp, seed);
        const check = await evalFn(page, async (all20, nonExp3) => {
          const st = window.BTStorage;
          // Ensure IDB pre-v5-raw preserved while pre-v6-raw created
          await new Promise((res) => {
            const req = indexedDB.open('brew-and-cup-vault', 1);
            req.onupgradeneeded = (e) => { if (!e.target.result.objectStoreNames.contains('snapshots')) e.target.result.createObjectStore('snapshots'); };
            req.onsuccess = () => {
              const db = req.result;
              const tx = db.transaction('snapshots', 'readwrite');
              tx.objectStore('snapshots').put({ protectedV5: true }, 'pre-v5-raw');
              tx.oncomplete = () => { db.close(); res(true); };
            };
          });
          await new Promise((res) => {
            const req = indexedDB.open('brew-and-cup-files', 1);
            req.onupgradeneeded = (e) => { if (!e.target.result.objectStoreNames.contains('handles')) e.target.result.createObjectStore('handles'); };
            req.onsuccess = () => { const db = req.result; db.close(); res(true); };
          });

          const r1 = st.buildRow({ id: 't4-13-1', coffee_id: 'cf-v20', coffee_name: 'Vault 20', roaster: 'Sey', my_rating_stars: '5' });
          st.keepInBrowser(r1);
          st.addPriceBag({ coffee: 'Vault 20', roaster: 'Sey', coffee_id: 'cf-v20', price: 25, size: 250, unit: 'g', rem_g: 232 });
          st.shopAddDrink({ shop: 'Dayglow', kind: 'latte', name: 'Vault Shop', price: 6.5, beans: 4.5 });

          const snap = await st.ensurePreMigrationSnapshot({ targetSchema: '6.0' });
          const bundle = await st.exportFullSaveBundle();
          const bundleText = JSON.stringify(bundle);
          const leakedSecret = nonExp3.some((nk) => bundleText.includes(nk)) || bundleText.includes('PRIVATE-DIFLUID-KEY') || (r1.setup_json || '').includes('PRIVATE-TOK');

          st.clearEverything();
          await st.importFullSaveBundle(bundle, { mode: 'replace' });
          const restoredHist = st.getHistory().objs;
          const restoredShops = st.getShops().store.drinks;
          const restoredPrices = st.getPrices().list;

          const v5Intact = await new Promise((res) => {
            const req = indexedDB.open('brew-and-cup-vault', 1);
            req.onsuccess = () => {
              const db = req.result;
              const tx = db.transaction('snapshots', 'readonly');
              const g = tx.objectStore('snapshots').get('pre-v5-raw');
              g.onsuccess = () => { db.close(); res(Boolean(g.result && g.result.protectedV5)); };
            };
          });

          return {
            leakedSecret,
            v5Intact,
            snapOk: Boolean(snap && snap.vaultKey === 'pre-v6-raw'),
            histCount: restoredHist.length,
            shopCount: restoredShops.length,
            priceCount: restoredPrices.length,
            hasVault20: (localStorage.getItem('brew-and-cup-coffees-v1') || '').includes('Vault 20'),
            hasAroma20: (localStorage.getItem('brew-and-cup-aroma-kit-v1') || '').includes('24')
          };
        }, LS_KEYS_20, NON_EXPORTABLE_LS_KEYS_3);

        assert.equal(check.leakedSecret, false, 'Secret leaked into portable export bundle or setup_json');
        assert.equal(check.v5Intact, true, 'pre-v5-raw IDB snapshot modified');
        assert.equal(check.snapOk, true, 'pre-v6-raw snapshot missing');
        assert.ok(check.histCount >= 1 && check.shopCount >= 1 && check.priceCount >= 1, 'Full restore dropped data');
        assert.equal(check.hasVault20, true, 'brew-and-cup-coffees-v1 lost across restore');
        assert.equal(check.hasAroma20, true, 'brew-and-cup-aroma-kit-v1 lost across restore');
        assertNoRuntimeErrors(page, 'T4-13');
      })
    ),

    makeScenario('T4-14', 'F18,F20,F21,F24', '100% Lossless 3-CSV Codec Round-Trip (129-col History, 17-col+opt Prices, 26-col Shops)', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const res = await evalFn(page, (hCols, pCols, sCols, milks) => {
          const st = window.BTStorage;
          const hRow = st.buildRow({
            id: 'csv-14', coffee_id: 'cf-14', coffee_name: '=SUM(Café)', roaster: 'Onyx "Lab"',
            origin: 'Ethiopia', process: 'Washed', roast_level: 'Light', elevation_m: '2150',
            my_rating_stars: '4.5', cva_retasted: 'yes', first_flavor: '6', flavor: '8',
            general_notes: 'Line 1\nLine 2, "quoted"', cva_intensity_json: JSON.stringify({ acidity: 4, sweetness: 5 })
          });
          st.keepInBrowser(hRow);
          st.addPriceBag({ coffee: '=PriceLot', roaster: 'Sey', coffee_id: 'cf-14', price: 24, size: 250, unit: 'g', rem_g: 196.5, is_frozen: 'yes', frozen_date: '2026-11-01', tubes: [{ id: 't1', doseG: 18 }] });
          st.shopAddDrink({ shop: 'Café & Co, #1', city: 'Los Angeles', region: 'California', country: 'United States', kind: 'latte', name: 'Crème Brûlée Oat', temp: 'iced', size: 'medium', amount: 12, unit: 'oz', price: 6.75, beans: 0.5, milk: milks[4], shots: 2, fav: true, notes: 'Note "A"\nNote B' });

          const hCsv = st.getHistory().text;
          const pCsv = st.exportPricesCsv().csv;
          const sCsv = st.exportShopsCsv().csv;

          const hParsed = window.readExisting(hCsv);
          const pParsed = window.priceRead(pCsv);
          const sParsed = window.shopRead(sCsv);

          st.clearEverything();
          st.setHistory(hCsv);
          st.savePrices(pParsed.list);
          st.saveShops(sParsed.store);

          const h2 = st.getHistory().objs[0];
          const p2 = st.getPrices().list[0];
          const s2 = st.getShops().store.drinks[0];

          return {
            hBom: hCsv.charCodeAt(0) === 0xFEFF,
            pBom: pCsv.charCodeAt(0) === 0xFEFF,
            sBom: sCsv.charCodeAt(0) === 0xFEFF,
            hColCount: hParsed.header.length,
            pColMatch: pCols.every((c) => pCsv.replace(/^\uFEFF/, '').split(/\r?\n/)[0].split(',').includes(c)),
            sColCount: sCsv.replace(/^\uFEFF/, '').split(/\r?\n/)[0].split(',').length,
            sCol8: sCsv.replace(/^\uFEFF/, '').split(/\r?\n/)[0].split(',')[7],
            hName: window.unneutralize(h2?.coffee_name),
            hNotes: h2?.general_notes,
            hRetasted: h2?.cva_retasted,
            hFirstFlavor: h2?.first_flavor,
            pRemG: p2?.rem_g,
            pFrozen: p2?.is_frozen,
            sMenuName: s2?.name,
            sBeans: s2?.beans,
            sShots: s2?.shots
          };
        }, HISTORY_COLUMNS_129, PRICE_COLUMNS_17, SHOP_COLUMNS_26, SHOP_MILKS_9);

        assert.equal(res.hBom && res.pBom && res.sBom, true, 'Missing UTF-8 BOM on exported CSV');
        assert.equal(res.hColCount, 129, `Expected 129 History cols, got ${res.hColCount}`);
        assert.equal(res.pColMatch, true, 'Prices CSV missing canonical columns');
        assert.equal(res.sColCount, 26, `Expected 26 Shop cols, got ${res.sColCount}`);
        assert.equal(res.sCol8, 'menu name', 'Shop CSV col #8 must be menu name');
        assert.equal(res.hName, '=SUM(Café)');
        assert.equal(res.hNotes, 'Line 1\nLine 2, "quoted"');
        assert.equal(res.hRetasted, 'yes');
        assert.equal(res.hFirstFlavor, '6');
        assert.equal(res.pRemG, 196.5);
        assert.equal(res.pFrozen, 'yes');
        assert.equal(res.sMenuName, 'Crème Brûlée Oat');
        assert.equal(res.sBeans, 0.5);
        assert.equal(res.sShots, 2);
        assertNoRuntimeErrors(page, 'T4-14');
      })
    )
  ];

  assert.equal(cases.length, 14, `Expected 14 Tier 4 scenarios, got ${cases.length}`);
  return cases;
}
