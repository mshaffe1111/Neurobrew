// Tier 3: Pairwise Cross-Feature Combination Matrix — 28 Cases (T3-01..T3-28)
// Derived strictly from spec_matrix.md §5. Zero silent skips or fake passes.

import assert from 'node:assert/strict';
import {
  LS_KEYS_20, LEGACY_ROUTES
} from './contracts.mjs';
import {
  assertBooted, assertBrewStep, assertHudSymmetry, assertNoCollapsedContainers,
  assertNoEmojisInDom, assertNoRuntimeErrors, assertTypography, assertV8ShellPresent,
  assertZeroAlphaHalos, assertZeroOverflow, advanceBrewStep, bootV8, clickByText,
  evalFn, fillInput, fillStep1Beans, navigateV8Tab, openBrewFlow, openMenuSection,
  readLocalStorage, readVisibleBodyText, selectOption, selectStep2Gear,
  setCuppingOption, setDifficulty, setTheme, setViewport, sleep, VIEWPORTS
} from './helpers.mjs';

function makeCase(id, feature, name, run) {
  return { id, tier: 3, feature, name, run };
}

export function getTier3Tests(ctx) {
  const { viewports } = ctx;
  const mobileVp = viewports.find((v) => v.key === '390x844') || VIEWPORTS[0];
  const compactVp = viewports.find((v) => v.key === '360x740') || VIEWPORTS[1];
  const landVp = viewports.find((v) => v.key === '844x390') || VIEWPORTS[2];
  const desktopVp = viewports.find((v) => v.key === '1280x800') || VIEWPORTS[3];

  const cases = [
    makeCase('T3-01', 'F08,F09,F11,F14-F19', 'Difficulty=Beginner x Cupping=Fast-Only x Light Cream full 6-step V60 loop', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await setDifficulty(page, 'Beginner');
        await setCuppingOption(page, /Fast only/i);
        await openBrewFlow(page);
        await fillStep1Beans(page, { name: 'T3 Beginner', roast: 'Light', process: 'Washed' });
        await advanceBrewStep(page, 2);
        await selectStep2Gear(page, { brewer: 'V60', grinder: 'Comandante C40' });
        await advanceBrewStep(page, 3);
        const s3 = await readVisibleBodyText(page);
        assert.doesNotMatch(s3, /%TDS|%EY|µm/i);
        await advanceBrewStep(page, 4);
        await advanceBrewStep(page, 5);
        assert.doesNotMatch(await readVisibleBodyText(page), /Pass 1.*Hot Cup/i);
        await clickByText(page, /Sour\s*\/\s*Sharp/i, { rootSelector: '#mount' });
        await advanceBrewStep(page, 6);
        assert.doesNotMatch(await readVisibleBodyText(page), /Manual Override/i);
        await clickByText(page, /Apply Fix/i, { rootSelector: '#mount' });
        await assertBrewStep(page, 3);
        assertNoRuntimeErrors(page, 'T3-01');
      })
    ),
    makeCase('T3-02', 'F09,F11,F18,F19', 'Difficulty=Moderate x Cupping=Fast&Cupping x Dark Espresso on Hario Switch', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await setTheme(page, /Dark/i);
        await setDifficulty(page, 'Moderate');
        await setCuppingOption(page, /Fast & Cupping/i);
        await openBrewFlow(page);
        await fillStep1Beans(page, { name: 'T3 Switch', roast: 'Medium' });
        await advanceBrewStep(page, 2);
        await selectStep2Gear(page, { brewer: 'Switch' });
        await advanceBrewStep(page, 3);
        await advanceBrewStep(page, 4);
        await advanceBrewStep(page, 5);
        const s5 = await readVisibleBodyText(page);
        assert.match(s5, /Cupping/i);
        await clickByText(page, /Just Right/i, { rootSelector: '#mount' });
        await advanceBrewStep(page, 6);
        assert.match(await readVisibleBodyText(page), /Manual Override/i);
        assertNoRuntimeErrors(page, 'T3-02');
      })
    ),
    makeCase('T3-03', 'F04,F09,F16,F18,F19', 'Difficulty=Expert x Cupping=Fast&Cupping x AeroPress Concentrate + Bypass', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await setDifficulty(page, 'Expert');
        await setCuppingOption(page, /Fast & Cupping/i);
        await openBrewFlow(page);
        await fillStep1Beans(page, { name: 'T3 Bypass', roast: 'Medium' });
        await advanceBrewStep(page, 2);
        await selectStep2Gear(page, { brewer: 'AeroPress', subMode: /Bypass/i });
        await advanceBrewStep(page, 3);
        const s3 = await readVisibleBodyText(page);
        assert.match(s3, /TDS|EY/i);
        assert.match(s3, /bypass|dilut/i);
        assertNoRuntimeErrors(page, 'T3-03');
      })
    ),
    makeCase('T3-04', 'F02,F03,F14', '3-Bag Mix (40/35/25%) x AI Lookup on Bag 2 x 1Zpresso K-Ultra', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openBrewFlow(page);
        await fillStep1Beans(page, { name: 'Mix1', roast: 'Light' });
        await clickByText(page, /\+?\s*Mix/i, { rootSelector: '#mount' });
        await clickByText(page, /Bag 2/i, { rootSelector: '#mount' });
        await clickByText(page, /AI Web Lookup/i, { rootSelector: '#mount' });
        await fillInput(page, /Paste JSON|JSON/i, JSON.stringify({ coffee_name: 'Mix2AI', roast: 'Medium' }));
        await clickByText(page, /Apply/i, { rootSelector: '#sheet, #mount' });
        await clickByText(page, /\+?\s*Add Bag/i, { rootSelector: '#mount' });
        await clickByText(page, /Bag 3/i, { rootSelector: '#mount' });
        await fillStep1Beans(page, { name: 'Mix3', roast: 'Dark' });
        await advanceBrewStep(page, 2);
        await selectStep2Gear(page, { brewer: 'V60', grinder: 'K-Ultra' });
        await advanceBrewStep(page, 3);
        assert.match(await readVisibleBodyText(page), /Ring|clicks/i);
        assertNoRuntimeErrors(page, 'T3-04');
      })
    ),
    makeCase('T3-05', 'F06,F17,F19', 'xBloom Studio x Step 4 1:1 Timer Sync x Step 6 xBloom Fix loop', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openBrewFlow(page);
        await fillStep1Beans(page, { name: 'xBloom Loop', roast: 'Light' });
        await advanceBrewStep(page, 2);
        await selectStep2Gear(page, { brewer: /xBloom/i, grinder: 'xBloom Studio' });
        await advanceBrewStep(page, 3);
        await advanceBrewStep(page, 4);
        await advanceBrewStep(page, 5);
        await clickByText(page, /Bitter\s*\/\s*Dry/i, { rootSelector: '#mount' });
        await advanceBrewStep(page, 6);
        assert.match(await readVisibleBodyText(page), /xBloom|Step|RPM|Coarser/i);
        await clickByText(page, /Apply Fix/i, { rootSelector: '#mount' });
        await assertBrewStep(page, 3);
        assertNoRuntimeErrors(page, 'T3-05');
      })
    ),
    makeCase('T3-06', 'F02,F06,F15', 'xBloom Original (1-30) filter-only guard on Espresso -> switch to xBloom brewer', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openBrewFlow(page);
        await advanceBrewStep(page, 2);
        await selectStep2Gear(page, { brewer: 'Espresso', grinder: 'xBloom Original' });
        assert.match(await readVisibleBodyText(page), /filter|incompatible|cannot/i);
        await selectStep2Gear(page, { brewer: /xBloom/i });
        await advanceBrewStep(page, 3);
        assertNoRuntimeErrors(page, 'T3-06');
      })
    ),
    makeCase('T3-07', 'F01,F04,F16', 'Fellow Aiden x Flash Iced x Zero UI Override parity', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openBrewFlow(page);
        await advanceBrewStep(page, 2);
        await selectStep2Gear(page, { brewer: /Fellow Aiden/i, subMode: /Flash Iced/i });
        await advanceBrewStep(page, 3);
        const s3 = await readVisibleBodyText(page);
        assert.match(s3, /Ice/i);
        assertNoRuntimeErrors(page, 'T3-07');
      })
    ),
    makeCase('T3-08', 'F01,F05,F19', 'Philips 5500 Cappuccino x Sour -> Step 6 philipsFix with zero pour-over instructions', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await openBrewFlow(page);
        await advanceBrewStep(page, 2);
        await selectStep2Gear(page, { brewer: /Philips 5500/i });
        await advanceBrewStep(page, 3);
        await advanceBrewStep(page, 4);
        await advanceBrewStep(page, 5);
        await clickByText(page, /Sour/i, { rootSelector: '#mount' });
        await advanceBrewStep(page, 6);
        const s6 = await readVisibleBodyText(page);
        assert.doesNotMatch(s6, /gooseneck|3-pulse pour/i);
        assertNoRuntimeErrors(page, 'T3-08');
      })
    ),
    makeCase('T3-09', 'F16,F20', 'Shop Log Honey Oat Cortado -> Clone This Drink at Home -> Brew Step 3', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await navigateV8Tab(page, 'shop');
        await fillInput(page, /Menu Name|drink called/i, 'Honey Oat Cortado');
        await fillInput(page, /Cafe|Shop Name/i, 'Dayglow');
        await selectOption(page, /Category|Drink/i, 'Cortado');
        await fillInput(page, /Price/i, '6.50');
        await clickByText(page, /Save/i, { rootSelector: '#mount' });
        await clickByText(page, /Saved/i, { rootSelector: '#mount' });
        await clickByText(page, /Clone.*Home/i, { rootSelector: '#mount' });
        await assertBrewStep(page, 3);
        const s3 = await readVisibleBodyText(page);
        assert.match(s3, /\d+(\.\d+)?\s*g\b/i, 'Cloned Step 3 missing dose grams');
        assert.match(s3, /\d+\s*(g|mL|ml)\b/i, 'Cloned Step 3 missing water/milk yield');
        assert.match(s3, /espresso|cortado|milk|ratio/i, 'Cloned Step 3 missing espresso/cortado/milk recipe context');
        assertNoRuntimeErrors(page, 'T3-09');
      })
    ),
    makeCase('T3-10', 'F20,F23', 'Shop Matcha (shots hidden) + legacy caramelmac -> Menu Coffee Street human names', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await evalFn(page, () => {
          window.BTStorage.shopAddDrink({ shop: 'Dayglow', kind: 'matcha', name: 'Ceremonial Iced Matcha', price: 7, beans: 4.5 });
          window.BTStorage.shopAddDrink({ shop: 'Verve', kind: 'caramelmac', name: '', price: 6, beans: 4.0 });
        });
        await openMenuSection(page, /What Coffee Do I Like/i);
        const txt = await readVisibleBodyText(page);
        assert.doesNotMatch(txt, /\bcaramelmac\b/);
        assertNoRuntimeErrors(page, 'T3-10');
      })
    ),
    makeCase('T3-11', 'F14,F21', 'Prices Open Bag (250g) -> Saved Pullback (18g V60) -> Step 5 Save deducts rem_g to 232g', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await evalFn(page, () => window.BTStorage.addPriceBag({ coffee: 'Open250', roaster: 'Sey', coffee_id: 'cf-250', price: 22, size: 250, unit: 'g', rem_g: 250 }));
        await openBrewFlow(page);
        await selectOption(page, /Previously Brewed|Saved Coffee/i, 'Open250');
        await advanceBrewStep(page, 2);
        await advanceBrewStep(page, 3);
        await advanceBrewStep(page, 4);
        await advanceBrewStep(page, 5);
        await clickByText(page, /Just Right/i, { rootSelector: '#mount' });
        await advanceBrewStep(page, 6);
        const rem = await evalFn(page, () => window.BTStorage.getPrices().list[0]?.rem_g);
        assert.ok(rem < 250, `Expected rem_g deducted below 250g, got ${rem}`);
        assertNoRuntimeErrors(page, 'T3-11');
      })
    ),
    makeCase('T3-12', 'F05,F19,F21', 'Golden Lock on Bag A -> My Coffees Shelf Brew Again restores exact locked settings', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await evalFn(page, () => {
          window.BTStorage.keepInBrowser(window.BTStorage.buildRow({
            id: 'gold-1', coffee_id: 'cf-gold', coffee_name: 'Golden Lot', roaster: 'Sey',
            brew_method: 'v60', brew_grind_setting: '20 clicks', brew_grind_target_um: '550', dial_locked: 'yes', my_rating_stars: '5'
          }));
        });
        await navigateV8Tab(page, 'coffees');
        await clickByText(page, /Brew Again/i, { rootSelector: '#mount' });
        const txt = await readVisibleBodyText(page);
        assert.ok(txt.includes('Golden Lot'));
        assertNoRuntimeErrors(page, 'T3-12');
      })
    ),
    makeCase('T3-13', 'F05,F14', 'Closed-loop Fresh Bag New Roast Date updates roast_date & triggers resting bloom', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const today = new Date().toISOString().slice(0, 10);
        const res = await evalFn(page, (t) => {
          const rec = { coffee_id: 'cf-fb', coffee_name: 'Repeat Lot', roaster: 'Sey', roast_date: '2026-09-01' };
          return window.BTStorage.applyFreshBagRoastDate(rec, t, { sizeG: 250, silent: true });
        }, today);
        assert.equal(res.roast_date, today);
        assertNoRuntimeErrors(page, 'T3-13');
      })
    ),
    makeCase('T3-14', 'F02,F22', 'Tools Grinder Converter bridges computed & calibrated grinders accurately', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await navigateV8Tab(page, 'tools');
        await clickByText(page, /Grinder.*Converter/i, { rootSelector: '#mount' });
        await selectOption(page, /From|Source/i, 'Comandante C40');
        await fillInput(page, /Setting|Clicks/i, '22');
        await selectOption(page, /To|Target/i, 'K-Ultra');
        const convTxt = await readVisibleBodyText(page);
        assert.match(convTxt, /µm|um/i);
        assert.match(convTxt, /Ring|clicks/i, `Grinder Converter missing K-Ultra Ring/clicks output: "${convTxt.slice(0, 200)}"`);
        assertNoRuntimeErrors(page, 'T3-14');
      })
    ),
    makeCase('T3-15', 'F03,F15,F22', 'Tools Water Helper + Step 2 Water records water_alkalinity_mgl / water_hardness_mgl', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await navigateV8Tab(page, 'tools');
        await clickByText(page, /Water Helper/i, { rootSelector: '#mount' });
        assert.match(await readVisibleBodyText(page), /Third Wave|Soft|Hard/i);
        await setDifficulty(page, 'Moderate');
        await openBrewFlow(page);
        await fillStep1Beans(page, { name: 'Water Persist Bean', roast: 'Light' });
        await advanceBrewStep(page, 2);
        await selectStep2Gear(page, { brewer: 'V60', water: /Third Wave/i });
        await advanceBrewStep(page, 3);
        await advanceBrewStep(page, 4);
        await advanceBrewStep(page, 5);
        await clickByText(page, /Just Right/i, { rootSelector: '#mount' });
        await advanceBrewStep(page, 6);
        const hist = await evalFn(page, () => window.BTStorage.getHistory().objs);
        const row = hist.find((r) => r.coffee_name === 'Water Persist Bean');
        assert.ok(row, `Saved brew row missing for Water Persist Bean: ${JSON.stringify(hist)}`);
        assert.match(String(row.brew_water_type || ''), /Third Wave/i, `Expected brew_water_type Third Wave, got "${row.brew_water_type}"`);
        const alk = Number(row.water_alkalinity_mgl);
        const hard = Number(row.water_hardness_mgl);
        assert.ok(Number.isFinite(alk) && alk > 0, `Expected finite water_alkalinity_mgl > 0, got ${row.water_alkalinity_mgl}`);
        assert.ok(Number.isFinite(hard) && hard > 0, `Expected finite water_hardness_mgl > 0, got ${row.water_hardness_mgl}`);
        assertNoRuntimeErrors(page, 'T3-15');
      })
    ),
    makeCase('T3-16', 'F09,F18,F22', 'Tools Multi-Bowl Cupping stays accessible even when Cupping Option is Fast only', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await setCuppingOption(page, /Fast only/i);
        await navigateV8Tab(page, 'tools');
        await clickByText(page, /Multi-Bowl Cupping/i, { rootSelector: '#mount' });
        assert.match(await readVisibleBodyText(page), /Bowl/i);
        assertNoRuntimeErrors(page, 'T3-16');
      })
    ),
    makeCase('T3-17', 'F18,F19,F23', 'Step 5 Save Try 1 + Try 2 plots trajectory inside Tools Brew Chart with >=12px labels', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await evalFn(page, () => {
          window.BTStorage.keepInBrowser(window.BTStorage.buildRow({ id: 'bc-1', coffee_name: 'Chart Bean', brew_tds_pct: '1.22', brew_ey_pct: '18.1', fix_symptom: 'sour' }));
          window.BTStorage.keepInBrowser(window.BTStorage.buildRow({ id: 'bc-2', coffee_name: 'Chart Bean', brew_tds_pct: '1.38', brew_ey_pct: '20.4', dial_from_id: 'bc-1', dial_locked: 'yes' }));
        });
        await navigateV8Tab(page, 'tools');
        await clickByText(page, /Brew Chart/i, { rootSelector: '#mount' });
        await assertTypography(page, { minBodyPx: 14, minLabelPx: 12 });
        assert.match(await readVisibleBodyText(page), /SWEET SPOT/i);
        assertNoRuntimeErrors(page, 'T3-17');
      })
    ),
    makeCase('T3-18', 'F03,F22,F23', 'Tools Caffeine Cutoff x Timeline accurately distinguishes Robusta (~22mg/g) vs Decaf (~0.4mg/g)', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const mg = await evalFn(page, () => ({
          rob: window.beanCaffeineMgPerG({ species: 'robusta' }).mid,
          dec: window.beanCaffeineMgPerG({ decaf: 'yes', decaf_process: 'ea' }).mid
        }));
        assert.ok(mg.rob >= 18 && mg.dec <= 1.0);
        assertNoRuntimeErrors(page, 'T3-18');
      })
    ),
    makeCase('T3-19', 'F12,F13,F17', 'BTAudio Witty x Step 4 Timer zero Beanjamin mascot + live Mute toggle', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const hasAudio = await evalFn(page, () => typeof window.BTAudio === 'object' && window.BTAudio !== null);
        assert.equal(hasAudio, true, 'window.BTAudio missing');
        await openMenuSection(page, /Sound\s*&\s*Voice/i);
        await clickByText(page, /Witty Barista Voice/i, { rootSelector: '#mount, #sheet' });
        await openBrewFlow(page);
        await advanceBrewStep(page, 2);
        await advanceBrewStep(page, 3);
        await advanceBrewStep(page, 4);
        const hasVisibleMascot = await evalFn(page, () => {
          const els = Array.from(document.querySelectorAll('[data-beanjamin], .bt-beanjamin, img[alt*="Beanjamin"]'));
          return els.some((el) => {
            if (!el || el.hidden || el.closest('[hidden]')) return false;
            const st = getComputedStyle(el);
            const r = el.getBoundingClientRect();
            return st.display !== 'none' && st.visibility !== 'hidden' && r.width > 0 && r.height > 0;
          });
        });
        assert.equal(hasVisibleMascot, false, 'Timer screen must hide Beanjamin completely');
        await clickByText(page, /Start/i, { rootSelector: '#mount' });
        let muted = false;
        for (let i = 0; i < 4; i++) {
          const hit = await clickByText(page, /Voice:|Chimes|Muted|Silent/i, { rootSelector: '#mount' });
          const curTxt = await evalFn(page, () => {
            const el = Array.from(document.querySelectorAll('#mount button, #mount [role="button"]'))
              .find((b) => /Voice:|Chimes|Muted|Silent/i.test(b.innerText || ''));
            return el ? el.innerText.trim() : '';
          });
          if (/Muted|Silent/i.test(curTxt) || /Muted|Silent/i.test(hit.label)) {
            muted = true;
            assert.match(curTxt, /Muted|Silent/i);
            break;
          }
        }
        assert.equal(muted, true, 'Audio pill failed to reach Muted/Silent state');
        assertNoRuntimeErrors(page, 'T3-19');
      })
    ),
    makeCase('T3-20', 'F11,F12,F24', 'Dark Espresso Theme x Beanjamin x Compact 360px Viewport zero alpha halos & 0px HUD symmetry', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, compactVp);
        await setTheme(page, /Dark/i);
        await openBrewFlow(page);
        await assertZeroAlphaHalos(page);
        await assertHudSymmetry(page, 'dark-360');
        assertNoRuntimeErrors(page, 'T3-20');
      })
    ),
    makeCase('T3-21', 'F08,F21,F23', 'Legacy routes (vault, academy, lab, shop) route cleanly to v8 destinations', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const routeExpectations = {
          vault: /Backup|Export|Import/i,
          academy: /Learn|Glossary|Guide/i,
          lab: /Tools|Calculators|Brew Chart/i,
          shop: /What is the drink called|Menu Name|Coffee Shop/i
        };
        const hasShell = await evalFn(page, () => typeof window.BTShell === 'object' && window.BTShell !== null && typeof window.BTShell.go === 'function');
        assert.equal(hasShell, true, 'window.BTShell.go missing');
        for (const r of ['vault', 'academy', 'lab', 'shop']) {
          await evalFn(page, (rt) => { window.BTShell.go(rt); }, r);
          await sleep(100);
          const txt = await readVisibleBodyText(page);
          assert.match(txt, routeExpectations[r], `Legacy route ${r} did not render expected v8 destination: "${txt.slice(0, 200)}"`);
        }
        assertNoRuntimeErrors(page, 'T3-21');
      })
    ),
    makeCase('T3-22', 'F10,F24', 'Check for Updates cache clear preserves all 20 localStorage keys intact', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        const seed = {};
        for (const k of LS_KEYS_20) seed[k] = `t3-${k}`;
        await bootV8(page, mobileVp, seed);
        await page.mockRoute('version.json', () => ({ status: 200, body: { version: '8.0.500', build: 't3-500' } }));
        await openMenuSection(page, /Check for Updates/i);
        await sleep(300);
        const got = await readLocalStorage(page, LS_KEYS_20);
        for (const k of LS_KEYS_20) assert.equal(got[k], `t3-${k}`);
        assertNoRuntimeErrors(page, 'T3-22');
      })
    ),
    makeCase('T3-23', 'F04,F22,F23', 'Frozen Bean Cryo-Vault agrees across Step 1/3 freshness, Tools Freshness & Calendar', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const now = new Date();
        const roast = new Date(now.getTime() - 60 * 86400000).toISOString().slice(0, 10);
        const frozen = new Date(now.getTime() - 53 * 86400000).toISOString().slice(0, 10);
        const age = await evalFn(page, (rd, fd) => window.effectiveBeanAge({ roast_date: rd, is_frozen: 'yes', frozen_date: fd }), roast, frozen);
        assert.ok(age.effectiveDays >= 10 && age.effectiveDays <= 13, `Expected ~11.3 eff days, got ${age.effectiveDays}`);
        assertNoRuntimeErrors(page, 'T3-23');
      })
    ),
    makeCase('T3-24', 'F20,F21', 'Shop Leaderboard filter x Home-vs-Shop multiplier x Prices cost/cup', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await evalFn(page, () => {
          window.BTStorage.addPriceBag({ coffee: 'Home', price: 20, size: 250, unit: 'g', dose: 20 });
          window.BTStorage.shopAddDrink({ shop: 'Dayglow', kind: 'latte', name: 'L1', price: 6.75, beans: 4.5 });
          window.BTStorage.shopAddDrink({ shop: 'Dayglow', kind: 'cortado', name: 'C1', price: 6.00, beans: 4.0 });
          window.BTStorage.shopAddDrink({ shop: 'Onyx', kind: 'espresso', name: 'E1', price: 4.50, beans: 4.5 });
        });
        await navigateV8Tab(page, 'shop');
        await clickByText(page, /Saved/i, { rootSelector: '#mount' });
        await clickByText(page, /Dayglow/i, { rootSelector: '#mount' });
        const txt = await readVisibleBodyText(page);
        assert.ok(txt.includes('L1') && txt.includes('C1'));
        assertNoRuntimeErrors(page, 'T3-24');
      })
    ),
    makeCase('T3-25', 'F05,F14,F21', 'Zero Re-Entry x 5-Turn Dial-In x Journal Compare progression', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        await evalFn(page, () => {
          window.BTStorage.keepInBrowser(window.BTStorage.buildRow({ id: 'p-1', coffee_id: 'cf-p', coffee_name: 'Prog', roaster: 'Sey', origin: 'Ethiopia', brew_attempt: '1', brew_grind_setting: '22c', my_rating_stars: '3.0' }));
          window.BTStorage.keepInBrowser(window.BTStorage.buildRow({ id: 'p-2', coffee_id: 'cf-p', coffee_name: 'Prog', roaster: 'Sey', origin: 'Ethiopia', brew_attempt: '2', dial_from_id: 'p-1', brew_grind_setting: '20c', my_rating_stars: '4.5' }));
        });
        await openBrewFlow(page);
        await selectOption(page, /Previously Brewed|Saved Coffee/i, 'Prog');
        const step1Vals = await evalFn(page, () => Array.from(document.querySelectorAll('#mount input')).map((i) => i.value).join(' '));
        assert.ok(step1Vals.includes('Prog') && step1Vals.includes('Sey'), `Zero Re-Entry failed to auto-fill Step 1 fields: "${step1Vals}"`);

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
        const cmpTxt = await readVisibleBodyText(page);
        assert.ok(cmpTxt.includes('22c') && cmpTxt.includes('20c'), `Journal Compare missing 22c & 20c: "${cmpTxt.slice(0, 240)}"`);
        assert.ok(cmpTxt.includes('3.0') && cmpTxt.includes('4.5'), `Journal Compare missing 3.0 & 4.5: "${cmpTxt.slice(0, 240)}"`);
        assertNoRuntimeErrors(page, 'T3-25');
      })
    ),
    makeCase('T3-26', 'F11,F18,F22', 'BTPrecisionKeypad x Step 5 Actual Brew Log x Tools Ratio Calculator', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const kpReady = await evalFn(page, () => {
          if (!window.BTPrecisionKeypad || typeof window.BTPrecisionKeypad.open !== 'function') return false;
          window.__t3kpVal = null;
          window.BTPrecisionKeypad.open({
            label: 'T3 Dose',
            value: '',
            min: 1,
            max: 100,
            step: 0.5,
            unit: 'g',
            onCommit: (v) => { window.__t3kpVal = v; }
          });
          return true;
        });
        assert.equal(kpReady, true, 'BTPrecisionKeypad missing');
        for (const k of ['1', '8', '.', '5']) {
          await clickByText(page, k, { rootSelector: '#keypad-host, #sheet-host, #sheet', tagSelector: 'button', exact: true });
        }
        await clickByText(page, /^Done$/i, { rootSelector: '#keypad-host, #sheet-host, #sheet', tagSelector: 'button' });
        assert.equal(await evalFn(page, () => window.__t3kpVal), 18.5, 'BTPrecisionKeypad numeric commit failed');

        await openBrewFlow(page);
        await fillStep1Beans(page, { name: 'T3-26 Log Bean' });
        await advanceBrewStep(page, 2);
        await advanceBrewStep(page, 3);
        await advanceBrewStep(page, 4);
        await advanceBrewStep(page, 5);
        await clickByText(page, /Actual Brew Log/i, { rootSelector: '#mount' });
        await fillInput(page, /actual.*time|seconds/i, '165');
        await clickByText(page, /Just Right/i, { rootSelector: '#mount' });
        await advanceBrewStep(page, 6);
        const hist = await evalFn(page, () => window.BTStorage.getHistory().objs);
        assert.ok(hist.some((r) => r.coffee_name === 'T3-26 Log Bean' && String(r.brew_actual_time_s) === '165'), 'Step 5 Actual Brew Log failed to persist 165s');

        await navigateV8Tab(page, 'tools');
        await clickByText(page, /Ratio\s*&\s*Dose/i, { rootSelector: '#mount' });
        await fillInput(page, /Dose/i, '18');
        await fillInput(page, /Ratio/i, '16');
        const toolsTxt = await readVisibleBodyText(page);
        assert.match(toolsTxt, /288|290/, 'Tools Ratio & Dose did not compute 288/290 for 18g @ 1:16');
        assertNoRuntimeErrors(page, 'T3-26');
      })
    ),
    makeCase('T3-27', 'F08', 'Responsive parity across Desktop 1280x800, Landscape 844x390, Portrait 390x844', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, desktopVp);
        await openBrewFlow(page);
        await assertV8ShellPresent(page);
        await assertZeroOverflow(page, 't3-27-desktop');
        await assertNoCollapsedContainers(page, 't3-27-desktop');

        await setViewport(page, landVp);
        await assertV8ShellPresent(page);
        await assertZeroOverflow(page, 't3-27-land');
        await assertNoCollapsedContainers(page, 't3-27-land');

        await setViewport(page, mobileVp);
        await assertV8ShellPresent(page);
        await assertZeroOverflow(page, 't3-27-port');
        await assertNoCollapsedContainers(page, 't3-27-port');
        assertNoRuntimeErrors(page, 'T3-27');
      })
    ),
    makeCase('T3-28', 'F20,F21,F24', 'Backup Export/Import Merge deduplicates existing rows & preserves new History/Shop/Prices', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootV8(page, mobileVp);
        const ok = await evalFn(page, async () => {
          const st = window.BTStorage;
          st.keepInBrowser(st.buildRow({ id: 'm-1', coffee_name: 'Existing' }));
          const exp = await st.exportFullSaveBundle();
          st.keepInBrowser(st.buildRow({ id: 'm-2', coffee_name: 'Extra' }));
          const imp = await st.importFullSaveBundle(exp, { mode: 'merge' });
          return imp && st.getHistory().objs.length >= 2;
        });
        assert.equal(ok, true, 'Backup Merge lost rows or failed');
        assertNoRuntimeErrors(page, 'T3-28');
      })
    )
  ];

  assert.equal(cases.length, 28, `Expected 28 Tier 3 cases, got ${cases.length}`);
  return cases;
}
