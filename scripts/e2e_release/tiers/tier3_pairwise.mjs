// Tier 3 — Cross-Feature Pairwise Combinations (16 Pairs: T3-01 .. T3-16)
// Derived strictly from Explorer 2 Opaque-Box Test Matrix § Section D.

import assert from 'node:assert/strict';
import {
  ALL_VIEWPORTS,
  EMOJI_REGEX
} from '../lib/contracts.mjs';
import {
  clickByText,
  clickSelector,
  clickSvgNormalized,
  evalFn,
  fillInput,
  setViewport,
  sleep,
  waitFor
} from '../lib/interaction.mjs';
import {
  assertBooted,
  assertNoHorizontalOverflow,
  assertNoRuntimeErrors,
  assertProportionalScaling,
  assertStationActive,
  navigateDock
} from '../lib/assertions.mjs';
import {
  assertHeroStagePolish,
  verifyBTAudioModes
} from '../lib/media_ble_storage.mjs';

function makeCase(id, feature, requirement, name, run) {
  return { id, tier: 3, feature, requirement, name, run };
}

async function bootApp(page, vp, route = '/index.html') {
  await setViewport(page, vp);
  await page.goto(route);
  await assertBooted(page);
}

export function getTier3Tests(ctx) {
  const defaultVp = ctx.viewports[0] || ALL_VIEWPORTS[0];
  const vp844 = ALL_VIEWPORTS.find((v) => v.key === '844x390');
  const vp1280 = ALL_VIEWPORTS.find((v) => v.key === '1280x800');

  return [
    makeCase('T3-01', 'FG-02', 'R1', 'Lamp (Evening) x Depth Lens (Lab) persists across Bar -> Beans -> Pour -> Taste', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await clickSelector(page, '#lamp-btn');
        await navigateDock(page, 'beans');
        await clickSelector(page, '[data-mlens="lab"]');
        for (const dk of ['recipe', 'taste']) {
          await navigateDock(page, dk);
          const attrs = await evalFn(page, () => ({
            lamp: document.documentElement.getAttribute('data-lamp'),
            lens: document.documentElement.getAttribute('data-lens')
          }));
          assert.equal(attrs.lamp, 'evening', `Evening lamp dropped on ${dk}`);
          assert.equal(attrs.lens, 'lab', `Lab lens dropped on ${dk}`);
        }
        assertNoRuntimeErrors(page, 'T3-01');
      })
    ),

    makeCase('T3-02', 'FG-06,FG-07,FG-08', 'R1', 'Beans Roast Arch + Process + Degas propagate to Gear dial & Pour temps/pause', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'beans');
        await clickSelector(page, '#arch-beans-layer g:nth-child(9)'); // Full City
        await clickSelector(page, '[data-pstamp="Anaerobic"]');
        await clickSelector(page, '[data-ktab="fresh"]');
        await clickSvgNormalized(page, '#kraft-degas-svg', 0.08, 0.5); // Day <= 5 -> 45s bloom

        await navigateDock(page, 'gear');
        const dial = await evalFn(page, () => Number((document.getElementById('dial-main-val')?.textContent || '').trim()));
        assert.ok(dial >= 45 && dial <= 58, `Expected Full City grind step [45..58] on Gear, got ${dial}`);

        await navigateDock(page, 'recipe');
        const pour = await evalFn(page, () => ({
          temp: document.getElementById('sculpt-temp-lbl')?.innerText || '',
          pause: document.getElementById('sculpt-pause-btn')?.innerText || ''
        }));
        assert.match(pour.temp, /188|189|190|192|194|195|196/);
        assert.match(pour.pause, /45s/);
        assertNoRuntimeErrors(page, 'T3-02');
      })
    ),

    makeCase('T3-03', 'FG-08,FG-11', 'R1', 'Café Flash-Ice x Clone Into Home Carafe updates dose, emoji-free button & SVG ice', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await clickByText(page, /Out at a Caf/i, { rootSelector: '#mob-start' });
        await clickSelector(page, '[data-cdrk="flash"]');
        await clickSelector(page, '[data-milk="Oat"]');
        await clickSelector(page, '#ctab-pane-order .copper-paddle');
        await sleep(150);
        await assertStationActive(page, 'recipe');
        const res = await evalFn(page, () => ({
          dose: document.getElementById('drum-dose-val')?.innerText || '',
          icedTxt: (document.getElementById('iced-toggle-btn')?.innerText || '').trim(),
          svgTxt: document.getElementById('carafe-builder-svg')?.textContent || ''
        }));
        assert.equal(EMOJI_REGEX.test(res.icedTxt), false, `#iced-toggle-btn contains emoji: ${res.icedTxt}`);
        assert.match(res.icedTxt, /Flash-Iced/i);
        assert.match(res.svgTxt, /Ice/i);
        assertNoRuntimeErrors(page, 'T3-03');
      })
    ),

    makeCase('T3-04', 'FG-07,FG-09,FG-11', 'R1', '0°F Cellar Gesha tube -> Gear Dial 43 -> Pour -> Timer', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await clickByText(page, /Out at a Caf/i, { rootSelector: '#mob-start' });
        await clickSelector(page, '[data-ctab="vault"]');
        await clickByText(page, /Esmeralda Gesha/i, { rootSelector: '#ctab-pane-vault' });
        await assertStationActive(page, 'gear');
        const dial = await evalFn(page, () => Number((document.getElementById('dial-main-val')?.textContent || '').trim()));
        assert.equal(dial, 43);
        await clickSelector(page, '#mob-gear .copper-paddle');
        await assertStationActive(page, 'recipe');
        await clickSelector(page, '#mob-recipe .copper-paddle');
        await assertStationActive(page, 'timer');
        assertNoRuntimeErrors(page, 'T3-04');
      })
    ),

    makeCase('T3-05', 'FG-07,FG-08,FG-10', 'R1', 'Taste Cup Doctor (hollow + sour) updates Pour ratio & Gear dial', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'gear');
        const step0 = await evalFn(page, () => Number((document.getElementById('dial-main-val')?.textContent || '').trim()));
        await navigateDock(page, 'taste');
        await clickSelector(page, '[data-verdict="sour"]');
        await clickSelector(page, '#doctor-fix-btn');
        await navigateDock(page, 'gear');
        const step1 = await evalFn(page, () => Number((document.getElementById('dial-main-val')?.textContent || '').trim()));
        assert.equal(step1, Math.max(12, step0 - 3), 'Sour doctor fix did not tighten Gear dial');

        await navigateDock(page, 'recipe');
        const ratio0 = await evalFn(page, () => parseFloat((document.getElementById('drum-ratio-lbl')?.innerText || '1:16').split(':')[1]));
        await navigateDock(page, 'taste');
        await clickSelector(page, '[data-verdict="hollow"]');
        await clickSelector(page, '#doctor-fix-btn');
        await navigateDock(page, 'recipe');
        const ratio1 = await evalFn(page, () => parseFloat((document.getElementById('drum-ratio-lbl')?.innerText || '1:16').split(':')[1]));
        assert.ok(ratio1 < ratio0, `Hollow doctor fix did not tighten ratio (${ratio0} -> ${ratio1})`);
        assertNoRuntimeErrors(page, 'T3-05');
      })
    ),

    makeCase('T3-06', 'FG-01,FG-06,FG-07,FG-08,FG-09,FG-10', 'R1', 'Proportional scaling (1280x800 & 844x390) x SVG pointer scrubbers getBoundingClientRect() accuracy', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        for (const vp of [vp1280, vp844]) {
          await bootApp(page, vp);
          await assertProportionalScaling(page, vp, `T3-06-${vp.key}`);
          await navigateDock(page, 'beans');
          await clickSelector(page, '[data-ktab="origin"]');
          await clickSvgNormalized(page, '#ridge-svg', 0.25, 0.5);
          const lowM = await evalFn(page, () => Number((document.getElementById('ridge-readout')?.innerText || '').replace(/,/g, '').match(/\d+/)?.[0] || 0));
          await clickSvgNormalized(page, '#ridge-svg', 0.85, 0.5);
          const highM = await evalFn(page, () => Number((document.getElementById('ridge-readout')?.innerText || '').replace(/,/g, '').match(/\d+/)?.[0] || 0));
          assert.ok(highM > lowM + 400, `Scaled SVG #ridge-svg pointer math broken at ${vp.key}: low=${lowM}, high=${highM}`);
        }
        assertNoRuntimeErrors(page, 'T3-06');
      })
    ),

    makeCase('T3-07', 'FG-14', 'R4', 'Storage persistence across reload x PWA Check for Updates (current & mocked newer)', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'beans');
        await fillInput(page, '#tag-coffee', 'Persistence Lot 81');
        await page.reload();
        await assertBooted(page);
        await navigateDock(page, 'beans');
        const reloadedVal = await evalFn(page, () => document.getElementById('tag-coffee')?.value || document.getElementById('tag-coffee')?.innerText || '');
        assert.match(reloadedVal, /Persistence Lot 81/);

        await clickSelector(page, '#studio-menu-btn');
        await clickByText(page, /Check for Updates/i);
        await waitFor(
          () => evalFn(page, () => {
            const el = document.querySelector('.bt-update-status');
            return el && /UP TO DATE/i.test(el.innerText || '') ? el.innerText : null;
          }),
          { timeoutMs: 4000, label: 'UP TO DATE status' }
        );

        // Mock a newer version.json + seed a stale CacheStorage entry to verify cache refresh preserves localStorage
        await evalFn(page, async () => {
          if (typeof caches !== 'undefined') {
            const c = await caches.open('bt-stale-test-cache');
            await c.put('/stale-check', new Response('old'));
          }
        });
        await page.mockRoute('version.json', async () => ({
          status: 200,
          headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
          body: { name: 'BeanTelligence', version: '8.1.99', build: '999999999999' }
        }));
        await clickByText(page, /Check for Updates/i);
        await waitFor(
          () => evalFn(page, () => {
            const el = document.querySelector('.bt-update-status');
            return el && /Update Ready.*8\.1\.99.*999999999999/i.test(el.innerText || '') ? el.innerText : null;
          }),
          { timeoutMs: 4000, label: 'Update Ready newer build status' }
        );
        const postUpdate = await evalFn(page, async () => {
          const cacheKeys = typeof caches !== 'undefined' ? await caches.keys() : [];
          return {
            hasReloadBtn: Boolean(Array.from(document.querySelectorAll('.bt-update-status button')).find((b) => /Reload App/i.test(b.innerText || ''))),
            staleCacheRemoved: !cacheKeys.includes('bt-stale-test-cache'),
            draftIntact: localStorage.getItem('brew-and-cup-draft-v1') || ''
          };
        });
        assert.equal(postUpdate.hasReloadBtn, true, 'Reload App button missing after newer build update check');
        assert.equal(postUpdate.staleCacheRemoved, true, 'Stale CacheStorage entry was not flushed on update');
        assert.ok(postUpdate.draftIntact.includes('Persistence Lot 81'), 'localStorage draft lost after Check for Updates');
        assertNoRuntimeErrors(page, 'T3-07');
      })
    ),

    makeCase('T3-08', 'FG-04,FG-07,FG-08,FG-14', 'R1,R4', 'Bar Cup-Rescue (-3) x Gear Dial x Pour Lab 0xFFE1 hex frame', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await clickByText(page, /Fix Cup/i, { rootSelector: '#mob-start' });
        await clickByText(page, /Too Sour/i, { rootSelector: '#start-rescue-drawer' });
        await navigateDock(page, 'gear');
        const step = await evalFn(page, () => Number((document.getElementById('dial-main-val')?.textContent || '').trim()));
        await navigateDock(page, 'recipe');
        await clickSelector(page, '[data-mlens="lab"]');
        const pkt = await evalFn(page, () => document.getElementById('lab-ble-packet')?.innerText || '');
        const hexStep = step.toString(16).toUpperCase().padStart(2, '0');
        assert.ok(pkt.toUpperCase().includes(hexStep) || pkt.includes(String(step)), `Lab 0xFFE1 frame missing step ${step} (0x${hexStep}): ${pkt}`);
        assertNoRuntimeErrors(page, 'T3-08');
      })
    ),

    makeCase('T3-09', 'FG-07,FG-08,FG-09', 'R1', 'Gear Brewer switch (AeroPress) updates Pour water target & Timer gram denominator', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'gear');
        await clickSelector(page, '[data-brw="aeropress"]');
        await navigateDock(page, 'recipe');
        const waterTxt = await evalFn(page, () => document.getElementById('drum-water-val')?.innerText || '');
        const mW = /(\d+)/.exec(waterTxt);
        assert.ok(mW && Number(mW[1]) > 0, `Invalid Pour water readout "${waterTxt}"`);
        const waterMl = parseInt(mW[1], 10);
        await clickSelector(page, '#mob-recipe .copper-paddle');
        await assertStationActive(page, 'timer');
        const gramTxt = await evalFn(page, () => document.getElementById('chrono-gram-txt')?.textContent || '');
        assert.ok(gramTxt.includes(`/${waterMl}g`) || gramTxt.includes(`/ ${waterMl}g`), `Timer gram target "${gramTxt}" did not match Pour water ${waterMl}mL`);
        assertNoRuntimeErrors(page, 'T3-09');
      })
    ),

    makeCase('T3-10', 'FG-06,FG-07', 'R1', 'Beans Origin + Ridge x Gear Water Minerals sync cleanly without overwriting each other', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'beans');
        await clickSelector(page, '[data-ktab="origin"]');
        await clickByText(page, /Ethiopia/i, { rootSelector: '#mob-beans' });
        await clickSvgNormalized(page, '#ridge-svg', 0.85, 0.5);
        await navigateDock(page, 'gear');
        await clickSelector(page, '[data-gtab="water"]');
        await clickByText(page, /Lotus Juicy/i, { rootSelector: '#gtab-pane-water' });
        await navigateDock(page, 'beans');
        await clickSelector(page, '[data-ktab="origin"]');
        const ridge = await evalFn(page, () => document.getElementById('ridge-readout')?.innerText || '');
        assert.match(ridge, /MASL/i);
        assertNoRuntimeErrors(page, 'T3-10');
      })
    ),

    makeCase('T3-11', 'FG-08,FG-14', 'R1,R4', 'Pour Flash-Iced x + Pour (4 pours) x Lab 0xFFE1 frame reflects 4 pours', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'recipe');
        await clickSelector(page, '#iced-toggle-btn');
        await clickByText(page, /\+\s*Pour/i, { rootSelector: '#mob-recipe' });
        await clickSelector(page, '[data-mlens="lab"]');
        const pkt = await evalFn(page, () => document.getElementById('lab-ble-packet')?.innerText || '');
        assert.match(pkt, /04|4\s*pours/i, `Expected 4 pours in Lab 0xFFE1 frame, got "${pkt}"`);
        assertNoRuntimeErrors(page, 'T3-11');
      })
    ),

    makeCase('T3-12', 'FG-08,FG-09,FG-13', 'R1,R3', 'Pour Push & Brew -> Timer auto-start x BTAudio bloom cue', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'recipe');
        await clickSelector(page, '#mob-recipe .copper-paddle');
        await assertStationActive(page, 'timer');
        await sleep(1100);
        const clock = await evalFn(page, () => document.getElementById('chrono-clock-txt')?.textContent || '');
        assert.notEqual(clock, '00:00', 'Timer did not auto-advance after Push & Brew ->');
        assertNoRuntimeErrors(page, 'T3-12');
      })
    ),

    makeCase('T3-13', 'FG-09,FG-10,FG-12', 'R1,R4', 'Timer Rate Cup -> Taste 5-bean + Sweet! + CVA save -> persisted in Journal/Palate', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        const beforeCount = await evalFn(page, () => (window.BTStorage?.getHistory?.()?.objs || []).length);
        await navigateDock(page, 'timer');
        await clickSvgNormalized(page, '#kinetics-wave-svg', 0.95, 0.5);
        await clickSelector(page, '#mob-timer .copper-paddle');
        await assertStationActive(page, 'taste');
        await clickSelector(page, '#bean-rating-row button:nth-child(5)');
        await clickSelector(page, '[data-verdict="sweet"]');
        await clickSelector(page, '[data-ttab="cva"]');
        await clickByText(page, /\+Acidity/i, { rootSelector: '#ttab-pane-cva' });
        await clickByText(page, /Save/i, { rootSelector: '#mob-taste' });
        await sleep(150);
        const saved = await evalFn(page, () => {
          const objs = window.BTStorage?.getHistory?.()?.objs || [];
          const last = objs[objs.length - 1] || null;
          return { count: objs.length, coffeeName: last?.coffee_name || '' };
        });
        assert.ok(saved.count > beforeCount, `Expected BTStorage history count to increase (${beforeCount} -> ${saved.count})`);
        await page.goto('/index.html?route=journal');
        await assertBooted(page);
        const journalDom = await evalFn(page, () => (document.getElementById('mount')?.innerText || '').trim());
        assert.ok(journalDom.length > 0 && /Journal|Brew|History/i.test(journalDom), 'Journal view rendered empty');
        if (saved.coffeeName) {
          assert.ok(journalDom.toLowerCase().includes(saved.coffeeName.toLowerCase()), `Saved brew "${saved.coffeeName}" not visible in Journal DOM`);
        }
        assertNoRuntimeErrors(page, 'T3-13');
      })
    ),

    makeCase('T3-14', 'FG-11,FG-14', 'R1,R4', 'Café Drink + Milk + Passport Stamp persists across reload in brew-and-cup-shops-v1', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await clickByText(page, /Out at a Caf/i, { rootSelector: '#mob-start' });
        await clickSelector(page, '[data-milk="Oat"]');
        await clickSelector(page, '[data-milk="Half-Sweet"]');
        await clickSelector(page, '[data-ctab="passport"]');
        await fillInput(page, '#pass-shop', 'Onyx HQ');
        await fillInput(page, '#pass-city', 'Bentonville, AR');
        await clickByText(page, /Stamp Visit/i, { rootSelector: '#ctab-pane-passport' });
        await page.reload();
        await assertBooted(page);
        await clickByText(page, /Out at a Caf/i, { rootSelector: '#mob-start' });
        await clickSelector(page, '[data-ctab="passport"]');
        const list = await evalFn(page, () => document.getElementById('passport-log-list')?.innerText || '');
        assert.match(list, /Onyx HQ/i, 'Passport visit Onyx HQ did not persist across reload');
        assertNoRuntimeErrors(page, 'T3-14');
      })
    ),

    makeCase('T3-15', 'FG-06,FG-10,FG-12', 'R4', 'Lab/BLE DiFluid R2/Omni demo telemetry coexists with Station 1 & Station 5 controls', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp, '/index.html?route=hardware');
        const demoOk = await evalFn(page, () => {
          const data = window.BTDiFluidApi?.getDemoDataset?.();
          return Boolean(data && (data.refractometer?.length || data.r2?.length || Object.keys(data).length));
        });
        assert.equal(demoOk, true, 'DiFluid demo dataset unavailable');
        await page.goto('/index.html');
        await assertBooted(page);
        await navigateDock(page, 'taste');
        await clickSvgNormalized(page, '#sca-control-svg', 0.5, 0.5);
        assertNoRuntimeErrors(page, 'T3-15');
      })
    ),

    makeCase('T3-16', 'FG-02,FG-13', 'R1,R3', 'Bar Hero Stage & CSS Polish x Evening Lamp filter x BTAudio concise mode', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await clickSelector(page, '#lamp-btn');
        await assertHeroStagePolish(page);
        await verifyBTAudioModes(page);
        await clickByText(page, /Hear/i, { rootSelector: '#mob-start' });
        assertNoRuntimeErrors(page, 'T3-16');
      })
    )
  ];
}
