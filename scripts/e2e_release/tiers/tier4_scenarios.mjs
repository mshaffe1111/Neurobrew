// Tier 4 — Real-World End-to-End Scenarios & Strict Anti-Goal/Media Audit (10 Tests: T4-01 .. T4-10)
// Derived strictly from Explorer 2 Opaque-Box Test Matrix § Section E.

import assert from 'node:assert/strict';
import {
  ALL_VIEWPORTS,
  EMOJI_REGEX,
  LS_KEYS_18,
  STATIONS_6
} from '../lib/contracts.mjs';
import {
  clickByText,
  clickSelector,
  clickSvgNormalized,
  evalFn,
  fillInput,
  maybeScreenshot,
  scrubSvgNormalized,
  setViewport,
  sleep,
  waitFor
} from '../lib/interaction.mjs';
import {
  assertBooted,
  assertMascotCompliance,
  assertNoClippedControls,
  assertNoEmojisInDom,
  assertNoHorizontalOverflow,
  assertNoLegacyV8Icons,
  assertNoRuntimeErrors,
  assertNoSaasFormChrome,
  assertProportionalScaling,
  assertStationActive,
  assertZeroAlphaHalos,
  assertZeroCollapsed,
  assertZeroSelects,
  assertZeroTables,
  navigateDock
} from '../lib/assertions.mjs';
import {
  assertAudioManifestAndClips,
  assertHeroStagePolish,
  assertReducedMotionFallback,
  installXBloomGattMock,
  verifyPwaManifestAndSw,
  verifyXBloomCodecs
} from '../lib/media_ble_storage.mjs';

function makeCase(id, feature, requirement, name, run) {
  return { id, tier: 4, feature, requirement, name, run };
}

async function bootApp(page, vp, route = '/index.html') {
  await setViewport(page, vp);
  await page.goto(route);
  await assertBooted(page);
}

export function getTier4Tests(ctx) {
  const vp390 = ALL_VIEWPORTS.find((v) => v.key === '390x844');
  const vp360 = ALL_VIEWPORTS.find((v) => v.key === '360x740');
  const vp844 = ALL_VIEWPORTS.find((v) => v.key === '844x390');
  const vp1280 = ALL_VIEWPORTS.find((v) => v.key === '1280x800');
  const vp1440 = ALL_VIEWPORTS.find((v) => v.key === '1440x900');

  return [
    makeCase('T4-01', 'FG-01..FG-10,FG-14', 'R1,R4', 'Morning Home Pour-Over Ritual across all 6 stations + reload persistence', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, vp390);
        await assertHeroStagePolish(page);
        await maybeScreenshot(runner, page, 't4_01_bar_390');

        await clickByText(page, /Brew at Home/i, { rootSelector: '#mob-start' });
        await assertStationActive(page, 'beans');
        await clickSelector(page, '#bt-step1-samples-toggle');
        await clickSelector(page, '[data-sbag="dak"]');
        await clickSelector(page, '#arch-beans-layer g:nth-child(4)');
        await clickSelector(page, '[data-ktab="origin"]');
        await clickSvgNormalized(page, '#ridge-svg', 0.8, 0.5);
        await clickSelector(page, '[data-ktab="fresh"]');
        await clickSvgNormalized(page, '#kraft-degas-svg', 0.35, 0.5);
        await maybeScreenshot(runner, page, 't4_01_beans_390');

        await clickSelector(page, '#mob-beans .copper-paddle');
        await assertStationActive(page, 'gear');
        await clickSelector(page, '[data-brw="v60"]');
        await clickSelector(page, '[data-gtab="filter"]');
        await clickSelector(page, '[data-gtab="water"]');
        await clickByText(page, /Third Wave/i, { rootSelector: '#gtab-pane-water' });
        await maybeScreenshot(runner, page, 't4_01_gear_390');

        await clickSelector(page, '#mob-gear .copper-paddle');
        await assertStationActive(page, 'recipe');
        await scrubSvgNormalized(page, '#sculpt-temp-svg', { x: 0.4, y: 0.5 }, { x: 0.75, y: 0.5 });
        await maybeScreenshot(runner, page, 't4_01_pour_390');

        await clickSelector(page, '#mob-recipe .copper-paddle');
        await assertStationActive(page, 'timer');
        await clickByText(page, /Next Cue/i, { rootSelector: '#mob-timer' });
        await maybeScreenshot(runner, page, 't4_01_timer_390');

        await clickSelector(page, '#mob-timer .copper-paddle');
        await assertStationActive(page, 'taste');
        await clickSelector(page, '#bean-rating-row button:nth-child(5)');
        await clickSelector(page, '[data-verdict="sweet"]');
        await clickSelector(page, '[data-ttab="wheel"]');
        await clickSelector(page, '#sunburst-wheel-svg path');
        await clickSelector(page, '[data-ttab="cva"]');
        await clickByText(page, /\+Acidity/i, { rootSelector: '#ttab-pane-cva' });
        await clickByText(page, /Save/i, { rootSelector: '#mob-taste' });
        await maybeScreenshot(runner, page, 't4_01_taste_390');

        await page.reload();
        await assertBooted(page);
        const persisted = await evalFn(page, () => (window.BTStorage?.getHistory?.()?.objs || []).length);
        assert.ok(persisted >= 1, 'Brew ritual did not persist to BTStorage history');
        assertNoRuntimeErrors(page, 'T4-01');
      })
    ),

    makeCase('T4-02', 'FG-07,FG-08,FG-09,FG-14', 'R4', 'xBloom Studio 0xFFE1 hardware + 0xFE pre-ground safety gate + live scale sync', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, vp390);
        await installXBloomGattMock(page, { forceDropAll: false });
        await navigateDock(page, 'gear');
        await clickSelector(page, '[data-mlens="lab"]');
        await clickSelector(page, '[data-brw="xbloom"]');
        await clickByText(page, /RPM/i, { rootSelector: '#mob-gear' });

        await navigateDock(page, 'recipe');
        const pkt = await evalFn(page, () => document.getElementById('lab-ble-packet')?.innerText || '');
        assert.match(pkt, /0xFFE1/i);

        await verifyXBloomCodecs(page);
        await clickSelector(page, '#bt-xbloom-pair-ble-btn');
        await sleep(1100);
        await clickSelector(page, '#bt-xbloom-send-ble-btn');
        await sleep(600);
        await clickSelector(page, '#bt-xbloom-start-ble-btn');
        await sleep(1200);
        await assertStationActive(page, 'timer');
        const pushOk = await evalFn(page, () => {
          if (typeof window.BTBle?._pushScaleSampleForTest !== 'function') return false;
          const st = window.BTBle._pushScaleSampleForTest(145.2, 3.6, false, Date.now());
          return st?.weightG === 145.2;
        });
        assert.equal(pushOk, true, 'BTBle._pushScaleSampleForTest failed to record 145.2g');
        assertNoRuntimeErrors(page, 'T4-02');
      })
    ),

    makeCase('T4-03', 'FG-08,FG-09,FG-11,FG-14', 'R1,R4', 'Out at a Café -> 5-Sec Order -> Clone Flash-Iced -> Home Carafe Brew + Passport', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, vp390);
        await clickByText(page, /Out at a Caf/i, { rootSelector: '#mob-start' });
        await clickSelector(page, '[data-cdrk="flash"]');
        await clickSelector(page, '[data-milk="Oat"]');
        await maybeScreenshot(runner, page, 't4_03_cafe_390');

        await clickSelector(page, '#ctab-pane-order .copper-paddle');
        await assertStationActive(page, 'recipe');
        const icedBtn = await evalFn(page, () => (document.getElementById('iced-toggle-btn')?.innerText || '').trim());
        assert.equal(EMOJI_REGEX.test(icedBtn), false, `Cloned #iced-toggle-btn has emoji: "${icedBtn}"`);
        assert.match(icedBtn, /Flash-Iced/i);
        await clickByText(page, /\+\s*Pour/i, { rootSelector: '#mob-recipe' });
        await maybeScreenshot(runner, page, 't4_03_cloned_carafe_390');

        await clickSelector(page, '#mob-recipe .copper-paddle');
        await assertStationActive(page, 'timer');
        await clickSelector(page, '#top-cafe-jump');
        await clickSelector(page, '[data-ctab="passport"]');
        await fillInput(page, '#pass-shop', 'Dayglow');
        await clickByText(page, /Stamp Visit/i, { rootSelector: '#ctab-pane-passport' });
        const list = await evalFn(page, () => document.getElementById('passport-log-list')?.innerText || '');
        assert.match(list, /Dayglow/i);
        assertNoRuntimeErrors(page, 'T4-03');
      })
    ),

    makeCase('T4-04', 'FG-07,FG-09,FG-11,FG-13', 'R1,R3', '0°F Freezer Cellar & Science Myth-Busters Audio -> Brew', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, vp390);
        await navigateDock(page, 'beans');
        await clickSelector(page, '#top-cafe-jump');
        await clickSelector(page, '[data-ctab="vault"]');
        await clickByText(page, /Myth/i, { rootSelector: '#ctab-pane-vault' });
        await clickByText(page, /Worka Sakaro/i, { rootSelector: '#ctab-pane-vault' });
        await assertStationActive(page, 'gear');
        const dial = await evalFn(page, () => Number((document.getElementById('dial-main-val')?.textContent || '').trim()));
        assert.equal(dial, 40);
        await clickSelector(page, '#mob-gear .copper-paddle');
        await assertStationActive(page, 'recipe');
        await clickSelector(page, '#mob-recipe .copper-paddle');
        await assertStationActive(page, 'timer');
        assertNoRuntimeErrors(page, 'T4-04');
      })
    ),

    makeCase('T4-05', 'FG-04,FG-07,FG-10,FG-12', 'R1,R4', 'Sour-to-Sweet 3-Cup Dial-In & Cup Rescue Loop + R2 SCA Plot', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, vp390);
        const beforeCount = await evalFn(page, () => (window.BTStorage?.getHistory?.()?.objs || []).length);
        await clickByText(page, /Fix Cup/i, { rootSelector: '#mob-start' });
        await clickByText(page, /Too Sour/i, { rootSelector: '#start-rescue-drawer' });
        await navigateDock(page, 'taste');
        await clickSelector(page, '[data-verdict="bitter"]');
        await clickSelector(page, '#doctor-fix-btn');
        await clickSvgNormalized(page, '#sca-control-svg', 0.5, 0.5);
        await clickByText(page, /Save/i, { rootSelector: '#mob-taste' });
        await sleep(150);
        await page.reload();
        await assertBooted(page);
        const afterSave = await evalFn(page, () => {
          const objs = window.BTStorage?.getHistory?.()?.objs || [];
          const last = objs[objs.length - 1] || null;
          return { count: objs.length, coffeeName: last?.coffee_name || '' };
        });
        assert.ok(afterSave.count > beforeCount, `Expected saved dial-in brew in BTStorage (${beforeCount} -> ${afterSave.count})`);
        await page.goto('/index.html?route=journal');
        await assertBooted(page);
        const journalDom = await evalFn(page, () => (document.getElementById('mount')?.innerText || '').trim());
        assert.ok(journalDom.length > 0 && /Journal|Brew|History/i.test(journalDom), 'Journal view rendered empty');
        if (afterSave.coffeeName) {
          assert.ok(journalDom.toLowerCase().includes(afterSave.coffeeName.toLowerCase()), `Saved brew "${afterSave.coffeeName}" not visible in Journal DOM`);
        }
        assertNoRuntimeErrors(page, 'T4-05');
      })
    ),

    makeCase('T4-06', 'FG-01,FG-06..FG-10', 'R1', 'Desktop & Laptop proportional scaling (1280x800, 1440x900) + SVG scrubbers', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        for (const vp of [vp1280, vp1440]) {
          await bootApp(page, vp);
          await assertProportionalScaling(page, vp, `T4-06-${vp.key}-start`);
          await maybeScreenshot(runner, page, `t4_06_bar_${vp.key}`);
          for (const st of STATIONS_6.slice(1)) {
            await navigateDock(page, st.dock);
            await assertProportionalScaling(page, vp, `T4-06-${vp.key}-${st.dock}`);
            await assertNoClippedControls(page, `T4-06-${vp.key}-${st.dock}`);
          }
          await navigateDock(page, 'beans');
          await clickSelector(page, '[data-ktab="origin"]');
          await clickSvgNormalized(page, '#ridge-svg', 0.78, 0.5);
        }
        assertNoRuntimeErrors(page, 'T4-06');
      })
    ),

    makeCase('T4-07', 'FG-01,FG-03..FG-11', 'R1', 'Mobile Landscape (844x390) & Narrow Android (360x740) ergonomics', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        for (const vp of [vp844, vp360]) {
          await bootApp(page, vp);
          await assertNoHorizontalOverflow(page, `T4-07-${vp.key}-start`);
          await assertNoClippedControls(page, `T4-07-${vp.key}-start`);
          await maybeScreenshot(runner, page, `t4_07_bar_${vp.key}`);
          for (const st of STATIONS_6.slice(1)) {
            await navigateDock(page, st.dock);
            await assertNoHorizontalOverflow(page, `T4-07-${vp.key}-${st.dock}`);
            await assertNoClippedControls(page, `T4-07-${vp.key}-${st.dock}`);
          }
          await clickSelector(page, '#top-cafe-jump');
          await assertNoHorizontalOverflow(page, `T4-07-${vp.key}-cafe`);
        }
        assertNoRuntimeErrors(page, 'T4-07');
      })
    ),

    makeCase('T4-08', 'FG-05,FG-12,FG-14', 'R1,R4', 'Lab/BLE Bench, DiFluid Demo, Palate DNA & 5-Bowl SCA Academy tactile audit', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await setViewport(page, vp390);
        const routeExpectations = [
          { route: 'hardware', pattern: /BLE|Bluetooth|xBloom|DiFluid/i },
          { route: 'palate', pattern: /Palate|Flavor|Roast|Origin|Fingerprint|DNA/i },
          { route: 'sca', pattern: /Academy|SCA|Origin|Atlas|Cupping|Glossary/i },
          { route: 'coffees', pattern: /Coffee|Cellar|Bag|Roast|Freezer/i }
        ];
        for (const item of routeExpectations) {
          await page.goto(`/index.html?route=${item.route}`);
          await assertBooted(page);
          const view = await evalFn(page, () => {
            const m = document.getElementById('mount');
            return { text: (m?.innerText || '').trim(), childCount: m ? m.children.length : 0 };
          });
          assert.ok(view.childCount > 0 && item.pattern.test(view.text), `Route ?route=${item.route} failed destination content check: "${view.text.slice(0, 120)}"`);
          await assertZeroSelects(page, `T4-08-${item.route}`);
          await assertZeroTables(page, `T4-08-${item.route}`);
          await assertNoLegacyV8Icons(page, `T4-08-${item.route}`);
          await assertNoEmojisInDom(page, `T4-08-${item.route}`);
          await assertNoSaasFormChrome(page, `T4-08-${item.route}`);
          await assertZeroCollapsed(page, `T4-08-${item.route}`);
          await assertNoHorizontalOverflow(page, `T4-08-${item.route}`);
        }
        await setViewport(page, vp1280);
        await page.goto('/index.html?route=sca');
        await assertBooted(page);
        await assertZeroTables(page, 'T4-08-sca-1280');
        await assertNoHorizontalOverflow(page, 'T4-08-sca-1280');
        assertNoRuntimeErrors(page, 'T4-08');
      })
    ),

    makeCase('T4-09', 'FG-12,FG-14', 'R4', 'Legacy localStorage continuity (ALL_18_LS_KEYS), Backup Vault & PWA Update Check', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, vp390);
        const seeded = await evalFn(page, (keys18) => {
          const st = window.BTStorage;
          st.keepInBrowser(st.buildRow({ id: 'legacy-seed-1', coffee_name: 'Legacy Seed Gesha', roaster: 'Sey', my_rating_stars: '5' }));
          for (const k of keys18) {
            if (!localStorage.getItem(k)) localStorage.setItem(k, JSON.stringify({ sentinel: k }));
          }
          return keys18.map((k) => [k, Boolean(localStorage.getItem(k))]);
        }, LS_KEYS_18);
        assert.ok(seeded.every(([, ok]) => ok), `Not all 18 LS keys could be seeded: ${JSON.stringify(seeded.filter(([, ok]) => !ok))}`);

        await page.reload();
        await assertBooted(page);
        const afterReload = await evalFn(page, (keys18) => {
          const hist = window.BTStorage?.getHistory?.();
          const allPresent = keys18.every((k) => Boolean(localStorage.getItem(k)));
          return {
            hasSeedRow: Boolean(hist?.objs?.some((o) => o.id === 'legacy-seed-1')),
            allPresent
          };
        }, LS_KEYS_18);
        assert.equal(afterReload.hasSeedRow, true, 'Seeded legacy history lost across reload');
        assert.equal(afterReload.allPresent, true, 'One or more ALL_18_LS_KEYS lost across reload');

        await clickByText(page, /^Menu$/i, { rootSelector: '#mob-start' });
        await clickByText(page, /Check for Updates/i);
        await waitFor(
          () => evalFn(page, () => {
            const el = document.querySelector('.bt-update-status');
            return el && /UP TO DATE/i.test(el.innerText || '') ? el.innerText : null;
          }),
          { timeoutMs: 4000, label: 'UP TO DATE build message' }
        );
        const postUpdateAll18 = await evalFn(page, (keys18) => keys18.every((k) => Boolean(localStorage.getItem(k))), LS_KEYS_18);
        assert.equal(postUpdateAll18, true, 'One or more ALL_18_LS_KEYS lost after Check for Updates');
        assertNoRuntimeErrors(page, 'T4-09');
      })
    ),

    makeCase('T4-10', 'FG-05,FG-13,FG-14', 'R1,R3,R4', 'Strict Anti-Goal, Mascot Fidelity, Hero Stage & Audio/SW Integrity Audit (T4-10A..H)', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        // Walk all stations and routes at 390x844 enforcing T4-10A..F
        await bootApp(page, vp390);
        await maybeScreenshot(runner, page, 't4_10_audit_390');

        // T4-10G: Hero stage.webp + CSS steam/sunbeam polish & zero broken <video>
        await assertHeroStagePolish(page, { dwellMs: 500 });

        // T4-10H: Audio manifest + WAV clips + PWA manifest & sw.js precache integrity
        await assertAudioManifestAndClips(page);
        await verifyPwaManifestAndSw(page);

        const auditRoutes = ['beans', 'gear', 'recipe', 'timer', 'taste', 'shop', 'hardware', 'palate', 'sca', 'coffees'];
        for (const r of auditRoutes) {
          await page.goto(`/index.html?route=${r}`);
          await assertBooted(page);
          // T4-10A: zero <select>
          await assertZeroSelects(page, `T4-10A-${r}`);
          // T4-10B: zero icons/v8/
          await assertNoLegacyV8Icons(page, `T4-10B-${r}`);
          // T4-10C: zero OS emoji codepoints
          await assertNoEmojisInDom(page, `T4-10C-${r}`);
          // T4-10D: zero <table>
          await assertZeroTables(page, `T4-10D-${r}`);
          // T4-10E: zero SaaS white/blue form boxes
          await assertNoSaasFormChrome(page, `T4-10E-${r}`);
          await assertZeroCollapsed(page, `T4-10-${r}`);
        }

        // T4-10F: Mascot non-blush & alpha halo audit on Start + Studio
        await bootApp(page, vp390);
        await assertMascotCompliance(page, 'T4-10F-bar');
        await assertZeroAlphaHalos(page, { label: 'T4-10F-bar-halos' });
        await navigateDock(page, 'beans');
        await assertMascotCompliance(page, 'T4-10F-studio');

        // T4-10G (part 2): Reduced-motion fallback check
        await bootApp(page, vp1280);
        await assertProportionalScaling(page, vp1280, 'T4-10-1280');
        await assertReducedMotionFallback(page);

        assertNoRuntimeErrors(page, 'T4-10');
      })
    )
  ];
}
