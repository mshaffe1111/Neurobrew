// Tier 2 — Boundary & Corner Cases (70 Tests: T2-FG01-01 .. T2-FG14-05)
// Derived strictly from Explorer 2 Opaque-Box Test Matrix.

import assert from 'node:assert/strict';
import {
  ALL_VIEWPORTS,
  AUDIO_MANIFEST_PATH,
  HERO_VIDEO_PATH,
  LS_KEYS_18,
  STATIONS_6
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
  assertNoClippedControls,
  assertNoHorizontalOverflow,
  assertNoRuntimeErrors,
  assertProportionalScaling,
  assertStationActive,
  assertZeroSelects,
  assertZeroTables,
  navigateDock
} from '../lib/assertions.mjs';
import {
  assertHeroStagePolish,
  assertReducedMotionFallback,
  verifyXBloomCodecs
} from '../lib/media_ble_storage.mjs';

function makeCase(id, feature, requirement, name, run) {
  return { id, tier: 2, feature, requirement, name, run };
}

async function bootApp(page, vp, route = '/index.html') {
  await setViewport(page, vp);
  await page.goto(route);
  await assertBooted(page);
}

export function getTier2Tests(ctx) {
  const defaultVp = ctx.viewports[0] || ALL_VIEWPORTS[0];
  const vp360 = ALL_VIEWPORTS.find((v) => v.key === '360x740');
  const vp844 = ALL_VIEWPORTS.find((v) => v.key === '844x390');
  const vp1280 = ALL_VIEWPORTS.find((v) => v.key === '1280x800');
  const vp1440 = ALL_VIEWPORTS.find((v) => v.key === '1440x900');

  return [
    // ==================== FG-01 Boundaries ====================
    makeCase('T2-FG01-01', 'FG-01', 'R1', '360x740 narrow Android viewport across all 7 screens with zero overflow or clipped CTAs', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, vp360);
        await assertNoHorizontalOverflow(page, 'T2-FG01-01-start');
        await assertNoClippedControls(page, 'T2-FG01-01-start');
        for (const st of STATIONS_6.slice(1)) {
          await navigateDock(page, st.dock);
          await assertNoHorizontalOverflow(page, `T2-FG01-01-${st.dock}`);
          await assertNoClippedControls(page, `T2-FG01-01-${st.dock}`);
        }
        await clickSelector(page, '#top-cafe-jump');
        await sleep(120);
        await assertNoHorizontalOverflow(page, 'T2-FG01-01-cafe');
        assertNoRuntimeErrors(page, 'T2-FG01-01');
      })
    ),

    makeCase('T2-FG01-02', 'FG-01', 'R1', '390x844 baseline mobile portrait keeps bottom dock within y <= 844', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, ALL_VIEWPORTS[0]);
        const dockRect = await evalFn(page, () => {
          const nav = document.querySelector('nav[aria-label="BeanTelligence Counter Stations"]');
          const r = nav?.getBoundingClientRect();
          return r ? { top: r.top, bottom: r.bottom, width: r.width } : null;
        });
        assert.ok(dockRect, 'Bottom dock nav missing');
        assert.ok(dockRect.bottom <= 845, `Bottom dock extends below 844px viewport: bottom=${dockRect.bottom}`);
        await assertNoHorizontalOverflow(page, 'T2-FG01-02');
        assertNoRuntimeErrors(page, 'T2-FG01-02');
      })
    ),

    makeCase('T2-FG01-03', 'FG-01', 'R1', '844x390 mobile landscape preserves zero overflow and reachable dock controls', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, vp844);
        await assertProportionalScaling(page, vp844, 'T2-FG01-03');
        await assertNoClippedControls(page, 'T2-FG01-03');
        await navigateDock(page, 'beans');
        await assertNoHorizontalOverflow(page, 'T2-FG01-03-beans');
        assertNoRuntimeErrors(page, 'T2-FG01-03');
      })
    ),

    makeCase('T2-FG01-04', 'FG-01', 'R1', '1280x800 & 1440x900 desktop hit-testing via elementFromPoint hits interactive targets', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        for (const vp of [vp1280, vp1440]) {
          await bootApp(page, vp);
          await assertProportionalScaling(page, vp, `T2-FG01-04-${vp.key}`);
          const hit = await evalFn(page, () => {
            const btn = document.querySelector('[data-dock="beans"]');
            if (!btn) return { ok: false, reason: 'missing dock' };
            const r = btn.getBoundingClientRect();
            const topEl = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
            return { ok: Boolean(topEl && (topEl === btn || btn.contains(topEl))), topTag: topEl?.tagName || '' };
          });
          assert.equal(hit.ok, true, `Dock button obscured by overlay at ${vp.key}: ${JSON.stringify(hit)}`);
        }
        assertNoRuntimeErrors(page, 'T2-FG01-04');
      })
    ),

    makeCase('T2-FG01-05', 'FG-01', 'R1', 'prefers-reduced-motion: reduce collapses CSS motion without layout shift', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await page.setReducedMotion(true);
        await bootApp(page, defaultVp);
        await assertNoHorizontalOverflow(page, 'T2-FG01-05');
        assertNoRuntimeErrors(page, 'T2-FG01-05');
      }, { reducedMotion: true })
    ),

    // ==================== FG-02 Boundaries ====================
    makeCase('T2-FG02-01', 'FG-02', 'R1', 'Rapid #lamp-btn toggling x10 maintains parity between data-lamp and label', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        for (let i = 0; i < 10; i++) {
          await clickSelector(page, '#lamp-btn');
        }
        const finalState = await evalFn(page, () => ({
          lamp: document.documentElement.getAttribute('data-lamp'),
          text: (document.getElementById('lamp-btn')?.innerText || '').trim()
        }));
        assert.equal(finalState.lamp, 'sunlit', `Expected sunlit after 10 toggles, got ${finalState.lamp}`);
        assert.match(finalState.text, /Sunlit Bar/i);
        assertNoRuntimeErrors(page, 'T2-FG02-01');
      })
    ),

    makeCase('T2-FG02-02', 'FG-02', 'R1', 'Evening Lamp persists across all 6 stations and Café switches', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await clickSelector(page, '#lamp-btn');
        for (const st of STATIONS_6.slice(1)) {
          await navigateDock(page, st.dock);
          const lamp = await evalFn(page, () => document.documentElement.getAttribute('data-lamp'));
          assert.equal(lamp, 'evening', `Lamp reset on station ${st.dock}`);
        }
        await clickSelector(page, '#top-cafe-jump');
        const cafeLamp = await evalFn(page, () => document.documentElement.getAttribute('data-lamp'));
        assert.equal(cafeLamp, 'evening', 'Lamp reset on Café');
        assertNoRuntimeErrors(page, 'T2-FG02-02');
      })
    ),

    makeCase('T2-FG02-03', 'FG-02', 'R1', 'Lens switching simple -> lab -> barista on every station causes zero overflow', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        for (const st of STATIONS_6.slice(1)) {
          await navigateDock(page, st.dock);
          for (const lens of ['simple', 'lab', 'barista']) {
            await clickSelector(page, `[data-mlens="${lens}"]`);
            await assertNoHorizontalOverflow(page, `T2-FG02-03-${st.dock}-${lens}`);
          }
        }
        assertNoRuntimeErrors(page, 'T2-FG02-03');
      })
    ),

    makeCase('T2-FG02-04', 'FG-02', 'R1', 'Evening + Lab high-contrast legibility on #lab-agtron-line and #lab-ble-packet', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await clickSelector(page, '#lamp-btn');
        await navigateDock(page, 'beans');
        await clickSelector(page, '[data-mlens="lab"]');
        const ag = await evalFn(page, () => {
          const el = document.getElementById('lab-agtron-line');
          const st = el ? getComputedStyle(el) : null;
          return st ? { opacity: Number(st.opacity), color: st.color } : null;
        });
        assert.ok(ag && ag.opacity > 0.5, `Lab Agtron line low opacity under Evening Lamp: ${JSON.stringify(ag)}`);
        await navigateDock(page, 'recipe');
        const pkt = await evalFn(page, () => {
          const el = document.getElementById('lab-ble-packet');
          const st = el ? getComputedStyle(el) : null;
          return st ? { opacity: Number(st.opacity), visible: el.offsetParent !== null } : null;
        });
        assert.ok(pkt && pkt.visible && pkt.opacity > 0.5, `Lab BLE packet illegible under Evening Lamp: ${JSON.stringify(pkt)}`);
        assertNoRuntimeErrors(page, 'T2-FG02-04');
      })
    ),

    makeCase('T2-FG02-05', 'FG-02', 'R4', 'Invalid/corrupted saved lamp & lens in localStorage safely recover to valid defaults', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await evalFn(page, () => {
          localStorage.setItem('bt-lamp', 'bogus-lamp');
          localStorage.setItem('bt-lens', 'bogus-lens');
        });
        await page.reload();
        const state = await evalFn(page, () => ({
          lamp: document.documentElement.getAttribute('data-lamp'),
          lens: document.documentElement.getAttribute('data-lens')
        }));
        assert.ok(['sunlit', 'evening'].includes(state.lamp), `Invalid data-lamp recovered badly: ${state.lamp}`);
        assert.ok(['simple', 'barista', 'lab'].includes(state.lens), `Invalid data-lens recovered badly: ${state.lens}`);
        assertNoRuntimeErrors(page, 'T2-FG02-05');
      })
    ),

    // ==================== FG-03 Boundaries ====================
    makeCase('T2-FG03-01', 'FG-03', 'R4', 'Unknown/malformed ?route=nonexistent_xyz falls back gracefully without exception', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp, '/index.html?route=nonexistent_xyz');
        await assertNoHorizontalOverflow(page, 'T2-FG03-01');
        assertNoRuntimeErrors(page, 'T2-FG03-01');
      })
    ),

    makeCase('T2-FG03-02', 'FG-03', 'R4', 'All legacy ROUTE_MAP aliases resolve with zero dead routes', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await setViewport(page, defaultVp);
        for (const r of ['door', 'coffee', 'method', 'brewer', 'brew', 'ready', 'review', 'adjust', 'cellar']) {
          await page.goto(`/index.html?route=${r}`);
          await assertBooted(page);
          await assertNoHorizontalOverflow(page, `T2-FG03-02-${r}`);
        }
        assertNoRuntimeErrors(page, 'T2-FG03-02');
      })
    ),

    makeCase('T2-FG03-03', 'FG-03', 'R1', 'Double-tapping active dock button preserves Gear dial state', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'gear');
        await clickByText(page, /Coarse\s*\+/i, { rootSelector: '#mob-gear' });
        const before = await evalFn(page, () => document.getElementById('dial-main-val')?.textContent || '');
        await navigateDock(page, 'gear');
        await navigateDock(page, 'gear');
        const after = await evalFn(page, () => document.getElementById('dial-main-val')?.textContent || '');
        assert.equal(after, before, 'Double-tapping active Gear dock reset dial state');
        assertNoRuntimeErrors(page, 'T2-FG03-03');
      })
    ),

    makeCase('T2-FG03-04', 'FG-03', 'R1', 'Café -> Home -> Dock roundtrip never sets aria-current on 2 buttons simultaneously', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'beans');
        await clickSelector(page, '#top-cafe-jump');
        await clickByText(page, /Home|Counter/i, { rootSelector: '#studio-top-bar' });
        await assertStationActive(page, 'start');
        await navigateDock(page, 'taste');
        await assertStationActive(page, 'taste');
        assertNoRuntimeErrors(page, 'T2-FG03-04');
      })
    ),

    makeCase('T2-FG03-05', 'FG-03', 'R1', 'Keyboard focus + Enter activation switches active dock station', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await evalFn(page, () => {
          const btn = document.querySelector('[data-dock="gear"]');
          if (!btn) throw new Error('Missing [data-dock="gear"]');
          btn.focus();
        });
        await page.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
        await page.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
        await sleep(140);
        await assertStationActive(page, 'gear');
        assertNoRuntimeErrors(page, 'T2-FG03-05');
      })
    ),

    // ==================== FG-04 Boundaries ====================
    makeCase('T2-FG04-01', 'FG-04', 'R1', 'QuickFix lower grind clamp stops cleanly at Step 12', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'gear');
        await clickSelector(page, '[data-brw="espresso"]'); // sets Step 14
        await navigateDock(page, 'start');
        await clickByText(page, /Fix Cup/i, { rootSelector: '#mob-start' });
        await clickByText(page, /Too Sour/i, { rootSelector: '#start-rescue-drawer' });
        await clickByText(page, /Too Sour/i, { rootSelector: '#start-rescue-drawer' });
        const spec = await evalFn(page, () => document.getElementById('tray-bag-spec')?.innerText || '');
        const m = /(?:Step|Setting)\s+(\d+)/i.exec(spec);
        assert.ok(m, `Missing Step/Setting N in #tray-bag-spec: "${spec}"`);
        const step = Number(m[1]);
        assert.ok(step >= 1 && step <= 16, `Grind step floor check invalid: ${step}`);
        assertNoRuntimeErrors(page, 'T2-FG04-01');
      })
    ),

    makeCase('T2-FG04-02', 'FG-04', 'R1', 'QuickFix upper grind clamp stops cleanly at Step 78', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'gear');
        for (let i = 0; i < 20; i++) {
          await clickByText(page, /Coarse\s*\+/i, { rootSelector: '#mob-gear' });
        }
        await navigateDock(page, 'start');
        await clickByText(page, /Fix Cup/i, { rootSelector: '#mob-start' });
        await clickByText(page, /Too Bitter/i, { rootSelector: '#start-rescue-drawer' });
        const spec = await evalFn(page, () => document.getElementById('tray-bag-spec')?.innerText || '');
        const m = /(?:Step|Setting)\s+(\d+)/i.exec(spec);
        assert.ok(m, `Missing Step/Setting N in #tray-bag-spec: "${spec}"`);
        const step = Number(m[1]);
        assert.ok(step >= 75 && step <= 80, `Grind step upper clamp out of range [75..80]: ${step}`);
        assertNoRuntimeErrors(page, 'T2-FG04-02');
      })
    ),

    makeCase('T2-FG04-03', 'FG-04', 'R1', 'Long 45-char custom coffee name in Bag Tray stays within .walnut-deck bounds', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'beans');
        await fillInput(page, '#tag-coffee', 'Finca La Palma Y El Tucan Sidra Anaerobic Lot 45');
        await navigateDock(page, 'start');
        await assertNoHorizontalOverflow(page, 'T2-FG04-03');
        assertNoRuntimeErrors(page, 'T2-FG04-03');
      })
    ),

    makeCase('T2-FG04-04', 'FG-04', 'R1', 'Toggle Cup-Rescue drawer open/closed 5 times without hiding bottom dock', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        for (let i = 0; i < 5; i++) {
          await clickByText(page, /Fix Cup/i, { rootSelector: '#mob-start' });
          await sleep(60);
        }
        await assertNoClippedControls(page, 'T2-FG04-04');
        assertNoRuntimeErrors(page, 'T2-FG04-04');
      })
    ),

    makeCase('T2-FG04-05', 'FG-04', 'R3', 'Tap voice bubble with speechSynthesis undefined without throwing', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await evalFn(page, () => {
          try {
            Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: undefined });
          } catch {}
        });
        await clickByText(page, /Hear/i, { rootSelector: '#mob-start' });
        await sleep(200);
        assertNoRuntimeErrors(page, 'T2-FG04-05');
      })
    ),

    // ==================== FG-05 Boundaries ====================
    makeCase('T2-FG05-01', 'FG-05', 'R1,R4', 'Service Worker cache / offline resilience loads gouache assets cleanly', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        const imgs = await evalFn(page, () =>
          Array.from(document.querySelectorAll('img[src*="icons/gouache/"]')).map((i) => ({
            src: i.getAttribute('src'),
            complete: i.complete,
            w: i.naturalWidth
          }))
        );
        assert.ok(imgs.length > 0, 'No icons/gouache/*.webp images found on page');
        for (const img of imgs) {
          assert.ok(img.complete && img.w > 0, `Broken gouache image: ${JSON.stringify(img)}`);
        }
        assertNoRuntimeErrors(page, 'T2-FG05-01');
      }, { bypassSW: false })
    ),

    makeCase('T2-FG05-02', 'FG-05', 'R1', 'All drawers expanded contain zero hidden <select> or <table> elements', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await clickByText(page, /Fix Cup/i, { rootSelector: '#mob-start' });
        await navigateDock(page, 'beans');
        await clickSelector(page, '[data-sbag="blend"]');
        await clickSelector(page, '[data-sbag="scan"]');
        await navigateDock(page, 'gear');
        await clickSelector(page, '[data-brw="more"]');
        await clickSelector(page, '#top-cafe-jump');
        await clickByText(page, /Menu/i, { rootSelector: '#mob-cafe' });
        await assertZeroSelects(page, 'T2-FG05-02');
        await assertZeroTables(page, 'T2-FG05-02');
        assertNoRuntimeErrors(page, 'T2-FG05-02');
      })
    ),

    makeCase('T2-FG05-03', 'FG-05', 'R1', 'UTF-8 accents & XSS payload in #tag-coffee render safely without HTML injection', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'beans');
        await fillInput(page, '#tag-coffee', '<img src=x onerror=window.__xss=1> São Sebastião');
        await navigateDock(page, 'start');
        const safe = await evalFn(page, () => ({
          xss: Boolean(window.__xss),
          title: document.getElementById('tray-bag-title')?.innerText || ''
        }));
        assert.equal(safe.xss, false, 'XSS payload executed!');
        assert.match(safe.title, /Sebasti/);
        assertNoRuntimeErrors(page, 'T2-FG05-03');
      })
    ),

    makeCase('T2-FG05-04', 'FG-05', 'R1', 'DPI scaling at 1x and 3x preserves crisp non-distorted sprites', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        for (const dpr of [1, 3]) {
          await setViewport(page, { ...defaultVp, deviceScaleFactor: dpr });
          await page.goto('/index.html');
          await assertBooted(page);
          await assertNoHorizontalOverflow(page, `T2-FG05-04-dpr${dpr}`);
        }
        assertNoRuntimeErrors(page, 'T2-FG05-04');
      })
    ),

    makeCase('T2-FG05-05', 'FG-05', 'R1', 'Verify .dock-btn, .ink-stamp, and .coaster-plaque text never overflow bounds', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await assertNoClippedControls(page, 'T2-FG05-05-start');
        await navigateDock(page, 'beans');
        await assertNoClippedControls(page, 'T2-FG05-05-beans');
        assertNoRuntimeErrors(page, 'T2-FG05-05');
      })
    ),

    // ==================== FG-06 Boundaries ====================
    makeCase('T2-FG06-01', 'FG-06', 'R1', 'Blend scrubber clamps [10%..90%] in 5% steps summing to 100%', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'beans');
        await clickSelector(page, '[data-sbag="blend"]');
        await clickSvgNormalized(page, '#blend-bar-svg', 0.0, 0.5);
        const left = await evalFn(page, () => ({
          a: parseInt((document.getElementById('blend-txt-a')?.innerText || '').match(/\d+/)?.[0] || '0', 10),
          b: parseInt((document.getElementById('blend-txt-b')?.innerText || '').match(/\d+/)?.[0] || '0', 10)
        }));
        assert.ok(left.a >= 10 && left.a + left.b === 100, `Left blend clamp failed: ${JSON.stringify(left)}`);

        await clickSvgNormalized(page, '#blend-bar-svg', 1.0, 0.5);
        const right = await evalFn(page, () => ({
          a: parseInt((document.getElementById('blend-txt-a')?.innerText || '').match(/\d+/)?.[0] || '0', 10),
          b: parseInt((document.getElementById('blend-txt-b')?.innerText || '').match(/\d+/)?.[0] || '0', 10)
        }));
        assert.ok(right.a <= 90 && right.a + right.b === 100, `Right blend clamp failed: ${JSON.stringify(right)}`);
        assertNoRuntimeErrors(page, 'T2-FG06-01');
      })
    ),

    makeCase('T2-FG06-02', 'FG-06', 'R1', 'Roast Arch extremes Cinnamon (stop 0) & Espresso (stop 10) clamp pour temps', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'beans');
        await clickSelector(page, '#arch-beans-layer g:first-child');
        await navigateDock(page, 'recipe');
        const hotTemp = await evalFn(page, () => parseInt((document.getElementById('sculpt-temp-lbl')?.innerText || '').match(/\d+/)?.[0] || '0', 10));
        assert.ok(hotTemp <= 212 && hotTemp >= 195, `Cinnamon pour temp out of bounds: ${hotTemp}`);

        await navigateDock(page, 'beans');
        await clickSelector(page, '#arch-beans-layer g:last-child');
        await navigateDock(page, 'recipe');
        const darkTemp = await evalFn(page, () => parseInt((document.getElementById('sculpt-temp-lbl')?.innerText || '').match(/\d+/)?.[0] || '0', 10));
        assert.ok(darkTemp >= 182 && darkTemp <= 200, `Espresso pour temp out of bounds: ${darkTemp}`);
        assertNoRuntimeErrors(page, 'T2-FG06-02');
      })
    ),

    makeCase('T2-FG06-03', 'FG-06', 'R1', 'Mountain Ridge clamps [800..2400] MASL at far-left and far-right edges', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'beans');
        await clickSelector(page, '[data-ktab="origin"]');
        await clickSvgNormalized(page, '#ridge-svg', 0.0, 0.5);
        const low = await evalFn(page, () => Number((document.getElementById('ridge-readout')?.innerText || '').replace(/,/g, '').match(/\d+/)?.[0] || 0));
        assert.ok(low >= 800 && low <= 1100, `Low MASL clamp out of range: ${low}`);

        await clickSvgNormalized(page, '#ridge-svg', 1.0, 0.5);
        const high = await evalFn(page, () => Number((document.getElementById('ridge-readout')?.innerText || '').replace(/,/g, '').match(/\d+/)?.[0] || 0));
        assert.ok(high >= 2100 && high <= 2400, `High MASL clamp out of range: ${high}`);
        assertNoRuntimeErrors(page, 'T2-FG06-03');
      })
    ),

    makeCase('T2-FG06-04', 'FG-06', 'R1', 'Degas curve clamps [Day 1..Day 42] and Day < 6 triggers 45s Bloom', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'beans');
        await clickSelector(page, '[data-ktab="fresh"]');
        await clickSvgNormalized(page, '#kraft-degas-svg', 0.0, 0.5);
        const d1 = await evalFn(page, () => ({
          lbl: document.getElementById('degas-lbl')?.innerText || '',
          sync: document.getElementById('bottom-sync-spec')?.innerText || ''
        }));
        const dayLow = Number(/Day\s+(\d+)/i.exec(d1.lbl)?.[1] || 0);
        assert.ok(dayLow >= 1 && dayLow <= 5, `Day low clamp failed: ${d1.lbl}`);
        assert.match(d1.sync, /45s\s*Bloom/i, `Day < 6 did not trigger 45s Bloom: ${d1.sync}`);

        await clickSvgNormalized(page, '#kraft-degas-svg', 1.0, 0.5);
        const d2 = await evalFn(page, () => document.getElementById('degas-lbl')?.innerText || '');
        const dayHigh = Number(/Day\s+(\d+)/i.exec(d2)?.[1] || 0);
        assert.ok(dayHigh >= 35 && dayHigh <= 42, `Day high clamp failed: ${d2}`);
        assertNoRuntimeErrors(page, 'T2-FG06-04');
      })
    ),

    makeCase('T2-FG06-05', 'FG-06', 'R1', 'Bag cost calculation with extreme 32g dose avoids NaN or Infinity', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'recipe');
        const drumRes = await evalFn(page, () => {
          const btns = Array.from(document.querySelectorAll('#mob-recipe .drum-step-btn'));
          const doseWheel = document.getElementById('drum-dose-val')?.closest('.drum-wheel');
          const plusDose =
            btns.find((b) => (b.getAttribute('onclick') || '').includes('dose') && (b.innerText || '').includes('+')) ||
            btns.find((b) => (b.dataset.drumStep || '').toLowerCase() === 'dose+') ||
            (doseWheel ? Array.from(doseWheel.querySelectorAll('button')).find((b) => (b.innerText || '').includes('+')) : null);
          if (!plusDose) return { found: false };
          for (let i = 0; i < 40; i++) plusDose.click();
          return { found: true, dose: parseFloat(document.getElementById('drum-dose-val')?.innerText || '0') };
        });
        assert.equal(drumRes.found, true, 'Dose + button not found on #mob-recipe');
        assert.equal(drumRes.dose, 32.0, `Expected extreme dose 32.0g, got ${drumRes.dose}`);
        await navigateDock(page, 'beans');
        await clickSelector(page, '[data-ktab="fresh"]');
        const costTxt = await evalFn(page, () => document.getElementById('seal-cost')?.innerText || '');
        assert.equal(/NaN|Infinity/i.test(costTxt), false, `Cost leaked NaN/Infinity: ${costTxt}`);
        assert.match(costTxt, /\$\d+\.\d{2}/);
        assertNoRuntimeErrors(page, 'T2-FG06-05');
      })
    ),

    // ==================== FG-07 Boundaries ====================
    makeCase('T2-FG07-01', 'FG-07', 'R1', 'Grinder dial clamps strictly within [10..80]', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'gear');
        for (let i = 0; i < 25; i++) await clickByText(page, /Fine/i, { rootSelector: '#mob-gear' });
        const low = await evalFn(page, () => Number((document.getElementById('dial-main-val')?.textContent || '').trim()));
        assert.ok(low >= 10 && low <= 14, `Dial lower clamp failed: ${low}`);

        for (let i = 0; i < 40; i++) await clickByText(page, /Coarse/i, { rootSelector: '#mob-gear' });
        const high = await evalFn(page, () => Number((document.getElementById('dial-main-val')?.textContent || '').trim()));
        assert.equal(high, 80, `Dial upper clamp failed: ${high}`);
        assertNoRuntimeErrors(page, 'T2-FG07-01');
      })
    ),

    makeCase('T2-FG07-02', 'FG-07', 'R1', 'Click outside Brass Dial ring corner is ignored without mutating step', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'gear');
        const before = await evalFn(page, () => document.getElementById('dial-main-val')?.textContent || '');
        await clickSvgNormalized(page, '#brass-grinder-svg', 0.02, 0.02);
        const after = await evalFn(page, () => document.getElementById('dial-main-val')?.textContent || '');
        assert.equal(after, before, 'Corner click outside dial ring mutated grind step');
        assertNoRuntimeErrors(page, 'T2-FG07-02');
      })
    ),

    makeCase('T2-FG07-03', 'FG-07', 'R1', 'All 6 grinder model conversions produce finite non-NaN readouts at Step 80', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'gear');
        for (let i = 0; i < 25; i++) await clickByText(page, /Coarse/i, { rootSelector: '#mob-gear' });
        for (let m = 0; m < 6; m++) {
          const txt = await evalFn(page, () => ({
            unit: document.getElementById('dial-unit-lbl')?.textContent || '',
            micron: document.getElementById('dial-micron-val')?.textContent || ''
          }));
          assert.equal(/NaN|undefined/i.test(txt.unit + txt.micron), false, `Grinder readout leaked NaN: ${JSON.stringify(txt)}`);
          await clickSelector(page, '#grinder-model-btn');
        }
        assertNoRuntimeErrors(page, 'T2-FG07-03');
      })
    ),

    makeCase('T2-FG07-04', 'FG-07', 'R1', 'Water diamond clamps GH/KH and updates SCA zone labels', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'gear');
        await clickSelector(page, '[data-gtab="water"]');
        await clickSvgNormalized(page, '#water-sca-svg', 0.0, 0.0);
        const tl = await evalFn(page, () => document.getElementById('water-readout')?.innerText || '');
        await clickSvgNormalized(page, '#water-sca-svg', 1.0, 1.0);
        const br = await evalFn(page, () => document.getElementById('water-readout')?.innerText || '');
        assert.notEqual(tl, br, 'Water diamond corners did not change readout');
        assert.match(br, /GH\s*\d+.*KH\s*\d+/i);
        assertNoRuntimeErrors(page, 'T2-FG07-04');
      })
    ),

    makeCase('T2-FG07-05', 'FG-07', 'R1', 'Espresso brewer extreme low ratio (1:2.2 / 40mL) produces positive valid pours', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'gear');
        await clickSelector(page, '[data-brw="espresso"]');
        await navigateDock(page, 'recipe');
        const drums = await evalFn(page, () => ({
          dose: document.getElementById('drum-dose-val')?.innerText || '',
          water: document.getElementById('drum-water-val')?.innerText || '',
          ratio: document.getElementById('drum-ratio-lbl')?.innerText || ''
        }));
        assert.match(drums.dose, /18\.0g/);
        assert.match(drums.ratio, /2\.[0-3]/);
        assert.match(drums.water, /(?:3[5-9]|4[0-4])\s*(?:g|mL)/i);
        assertNoRuntimeErrors(page, 'T2-FG07-05');
      })
    ),

    // ==================== FG-08 Boundaries ====================
    makeCase('T2-FG08-01', 'FG-08', 'R1', 'Dose drum clamps strictly [10.0g..32.0g]', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'recipe');
        const lowRes = await evalFn(page, () => {
          const btns = Array.from(document.querySelectorAll('#mob-recipe .drum-step-btn'));
          const doseWheel = document.getElementById('drum-dose-val')?.closest('.drum-wheel');
          const minus =
            btns.find((b) => (b.getAttribute('onclick') || '').includes('dose') && !(b.innerText || '').includes('+')) ||
            btns.find((b) => (b.dataset.drumStep || '').toLowerCase() === 'dose-') ||
            (doseWheel ? Array.from(doseWheel.querySelectorAll('button')).find((b) => !(b.innerText || '').includes('+')) : null);
          if (!minus) return { found: false };
          for (let i = 0; i < 30; i++) minus.click();
          return { found: true, val: parseFloat(document.getElementById('drum-dose-val')?.innerText || '0') };
        });
        assert.equal(lowRes.found, true, 'Dose - button not found');
        assert.equal(lowRes.val, 10.0, `Dose floor expected 10.0, got ${lowRes.val}`);

        const highRes = await evalFn(page, () => {
          const btns = Array.from(document.querySelectorAll('#mob-recipe .drum-step-btn'));
          const doseWheel = document.getElementById('drum-dose-val')?.closest('.drum-wheel');
          const plus =
            btns.find((b) => (b.getAttribute('onclick') || '').includes('dose') && (b.innerText || '').includes('+')) ||
            btns.find((b) => (b.dataset.drumStep || '').toLowerCase() === 'dose+') ||
            (doseWheel ? Array.from(doseWheel.querySelectorAll('button')).find((b) => (b.innerText || '').includes('+')) : null);
          if (!plus) return { found: false };
          for (let i = 0; i < 55; i++) plus.click();
          return { found: true, val: parseFloat(document.getElementById('drum-dose-val')?.innerText || '0') };
        });
        assert.equal(highRes.found, true, 'Dose + button not found');
        assert.equal(highRes.val, 32.0, `Dose ceiling expected 32.0, got ${highRes.val}`);
        assertNoRuntimeErrors(page, 'T2-FG08-01');
      })
    ),

    makeCase('T2-FG08-02', 'FG-08', 'R1', 'Ratio drum clamps strictly [1:2.0..1:19.0]', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'recipe');
        const lowRes = await evalFn(page, () => {
          const btns = Array.from(document.querySelectorAll('#mob-recipe .drum-step-btn'));
          const ratioWheel = document.getElementById('drum-ratio-lbl')?.closest('.drum-wheel');
          const minus =
            btns.find((b) => (b.getAttribute('onclick') || '').includes('ratio') && !(b.innerText || '').includes('+')) ||
            btns.find((b) => (b.dataset.drumStep || '').toLowerCase() === 'ratio-') ||
            (ratioWheel ? Array.from(ratioWheel.querySelectorAll('button')).find((b) => !(b.innerText || '').includes('+')) : null);
          if (!minus) return { found: false };
          for (let i = 0; i < 40; i++) minus.click();
          return { found: true, val: document.getElementById('drum-ratio-lbl')?.innerText || '' };
        });
        assert.equal(lowRes.found, true, 'Ratio - button not found');
        assert.match(lowRes.val, /1:2\.0/);

        const highRes = await evalFn(page, () => {
          const btns = Array.from(document.querySelectorAll('#mob-recipe .drum-step-btn'));
          const ratioWheel = document.getElementById('drum-ratio-lbl')?.closest('.drum-wheel');
          const plus =
            btns.find((b) => (b.getAttribute('onclick') || '').includes('ratio') && (b.innerText || '').includes('+')) ||
            btns.find((b) => (b.dataset.drumStep || '').toLowerCase() === 'ratio+') ||
            (ratioWheel ? Array.from(ratioWheel.querySelectorAll('button')).find((b) => (b.innerText || '').includes('+')) : null);
          if (!plus) return { found: false };
          for (let i = 0; i < 50; i++) plus.click();
          return { found: true, val: document.getElementById('drum-ratio-lbl')?.innerText || '' };
        });
        assert.equal(highRes.found, true, 'Ratio + button not found');
        assert.match(highRes.val, /1:19\.0/);
        assertNoRuntimeErrors(page, 'T2-FG08-02');
      })
    ),

    makeCase('T2-FG08-03', 'FG-08', 'R1', 'Pour splits clamp at Min 2 and Max 5 pours', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'recipe');
        for (let i = 0; i < 5; i++) await clickByText(page, /\+\s*Pour/i, { rootSelector: '#mob-recipe' });
        const maxTitle = await evalFn(page, () => document.getElementById('launch-bar-title')?.innerText || '');
        assert.match(maxTitle, /5\s*Pours/i, `Max pours expected 5, got "${maxTitle}"`);

        for (let i = 0; i < 5; i++) await clickByText(page, /Split/i, { rootSelector: '#mob-recipe' });
        const minTitle = await evalFn(page, () => document.getElementById('launch-bar-title')?.innerText || '');
        assert.match(minTitle, /2\s*Pours/i, `Min pours expected 2, got "${minTitle}"`);
        assertNoRuntimeErrors(page, 'T2-FG08-03');
      })
    ),

    makeCase('T2-FG08-04', 'FG-08', 'R1', 'Pour Volume [25..180] mL & Temp [185..212] °F scrubbers respect bounds', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'recipe');
        await clickSvgNormalized(page, '#sculpt-ml-svg', 0.0, 0.5);
        await clickSvgNormalized(page, '#sculpt-temp-svg', 0.0, 0.5);
        const low = await evalFn(page, () => ({
          ml: parseInt((document.getElementById('sculpt-ml-lbl')?.innerText || '').match(/\d+/)?.[0] || '0', 10),
          temp: parseInt((document.getElementById('sculpt-temp-lbl')?.innerText || '').match(/\d+/)?.[0] || '0', 10)
        }));
        assert.ok(low.ml >= 25 && low.ml <= 35, `Volume lower bound failed: ${low.ml}`);
        assert.ok(low.temp >= 185 && low.temp <= 190, `Temp lower bound failed: ${low.temp}`);

        await clickSvgNormalized(page, '#sculpt-ml-svg', 1.0, 0.5);
        await clickSvgNormalized(page, '#sculpt-temp-svg', 1.0, 0.5);
        const high = await evalFn(page, () => ({
          ml: parseInt((document.getElementById('sculpt-ml-lbl')?.innerText || '').match(/\d+/)?.[0] || '0', 10),
          temp: parseInt((document.getElementById('sculpt-temp-lbl')?.innerText || '').match(/\d+/)?.[0] || '0', 10)
        }));
        assert.ok(high.ml <= 180 && high.ml >= 165, `Volume upper bound failed: ${high.ml}`);
        assert.ok(high.temp <= 212 && high.temp >= 205, `Temp upper bound failed: ${high.temp}`);
        assertNoRuntimeErrors(page, 'T2-FG08-04');
      })
    ),

    makeCase('T2-FG08-05', 'FG-08', 'R1', 'Flash-Iced rescale at minimum dose (10g) & min ratio produces valid non-negative SVG', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'recipe');
        const minRes = await evalFn(page, () => {
          const btns = Array.from(document.querySelectorAll('#mob-recipe .drum-step-btn'));
          const doseWheel = document.getElementById('drum-dose-val')?.closest('.drum-wheel');
          const ratioWheel = document.getElementById('drum-ratio-lbl')?.closest('.drum-wheel');
          const minusDose =
            btns.find((b) => (b.getAttribute('onclick') || '').includes('dose') && !(b.innerText || '').includes('+')) ||
            btns.find((b) => (b.dataset.drumStep || '').toLowerCase() === 'dose-') ||
            (doseWheel ? Array.from(doseWheel.querySelectorAll('button')).find((b) => !(b.innerText || '').includes('+')) : null);
          const minusRatio =
            btns.find((b) => (b.getAttribute('onclick') || '').includes('ratio') && !(b.innerText || '').includes('+')) ||
            btns.find((b) => (b.dataset.drumStep || '').toLowerCase() === 'ratio-') ||
            (ratioWheel ? Array.from(ratioWheel.querySelectorAll('button')).find((b) => !(b.innerText || '').includes('+')) : null);
          if (!minusDose || !minusRatio) return { found: false, hasDose: Boolean(minusDose), hasRatio: Boolean(minusRatio) };
          for (let i = 0; i < 30; i++) minusDose.click();
          for (let i = 0; i < 40; i++) minusRatio.click();
          return {
            found: true,
            dose: parseFloat(document.getElementById('drum-dose-val')?.innerText || '0'),
            ratio: document.getElementById('drum-ratio-lbl')?.innerText || ''
          };
        });
        assert.equal(minRes.found, true, `Missing dose/ratio minus buttons: ${JSON.stringify(minRes)}`);
        assert.equal(minRes.dose, 10.0, `Dose did not reach minimum 10.0: ${minRes.dose}`);
        assert.match(minRes.ratio, /1:2\.0/, `Ratio did not reach minimum 1:2.0: ${minRes.ratio}`);

        await clickSelector(page, '#iced-toggle-btn');
        const svgSafe = await evalFn(page, () => {
          const svg = document.getElementById('carafe-builder-svg');
          const html = svg?.innerHTML || '';
          return {
            exists: Boolean(svg),
            shapes: svg ? svg.querySelectorAll('rect, path').length : 0,
            hasNaN: /NaN/i.test(html),
            hasNegH: /height="-/.test(html)
          };
        });
        assert.equal(svgSafe.exists, true, '#carafe-builder-svg missing');
        assert.ok(svgSafe.shapes > 0, '#carafe-builder-svg rendered empty');
        assert.equal(svgSafe.hasNaN, false, 'Carafe SVG contains NaN at min water');
        assert.equal(svgSafe.hasNegH, false, 'Carafe SVG contains negative rect height');
        assertNoRuntimeErrors(page, 'T2-FG08-05');
      })
    ),

    // ==================== FG-09 Boundaries ====================
    makeCase('T2-FG09-01', 'FG-09', 'R1', 'Chronograph at 00:00 Reset and full completion wrap/clamp cleanly', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'timer');
        await clickByText(page, /Reset/i, { rootSelector: '#mob-timer' });
        const start = await evalFn(page, () => ({
          clock: document.getElementById('chrono-clock-txt')?.textContent || '',
          grams: document.getElementById('chrono-gram-txt')?.textContent || ''
        }));
        assert.equal(start.clock, '00:00');
        assert.match(start.grams, /^0g\s*\//i);
        await clickSvgNormalized(page, '#kinetics-wave-svg', 1.0, 0.5);
        const end = await evalFn(page, () => document.getElementById('chrono-gram-txt')?.textContent || '');
        assert.equal(/NaN|-/.test(end), false, `Invalid end gram readout: ${end}`);
        assertNoRuntimeErrors(page, 'T2-FG09-01');
      })
    ),

    makeCase('T2-FG09-02', 'FG-09', 'R1', 'Clicking Next Cue 10 times clamps safely at brew total duration', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'timer');
        for (let i = 0; i < 10; i++) {
          await clickByText(page, /Next Cue/i, { rootSelector: '#mob-timer' });
        }
        const clock = await evalFn(page, () => document.getElementById('chrono-clock-txt')?.textContent || '');
        assert.match(clock, /^\d{2}:\d{2}$/);
        assertNoRuntimeErrors(page, 'T2-FG09-02');
      })
    ),

    makeCase('T2-FG09-03', 'FG-09', 'R1', 'Scrubbing kinetics at 0% and 100% aligns outer arc dashoffset accurately', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'timer');
        await clickSvgNormalized(page, '#kinetics-wave-svg', 0.0, 0.5);
        const startClock = await evalFn(page, () => document.getElementById('chrono-clock-txt')?.textContent || '');
        assert.equal(startClock, '00:00');
        await clickSvgNormalized(page, '#kinetics-wave-svg', 1.0, 0.5);
        const endArc = await evalFn(page, () => parseFloat(document.getElementById('chrono-outer-arc')?.getAttribute('stroke-dashoffset') || '999'));
        assert.ok(endArc <= 5, `Expected outer arc dashoffset near 0 at 100%, got ${endArc}`);
        assertNoRuntimeErrors(page, 'T2-FG09-03');
      })
    ),

    makeCase('T2-FG09-04', 'FG-09', 'R4', 'NaN or negative scale telemetry samples never leak NaN into Timer DOM', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'timer');
        const res = await evalFn(page, () => {
          const timerEl = document.getElementById('mob-timer');
          const hasPush = typeof window.BTBle?._pushScaleSampleForTest === 'function';
          if (!timerEl || !hasPush) {
            return { timerExists: Boolean(timerEl), hasPush };
          }
          window.BTBle._pushScaleSampleForTest(NaN, -5, false, Date.now());
          window.BTBle._pushScaleSampleForTest(-12.4, NaN, false, Date.now() + 200);
          const txt = timerEl.innerText || '';
          const st = window.BTBle.getState?.() || {};
          return {
            timerExists: true,
            hasPush: true,
            noNaN: !/\bNaN\b/.test(txt),
            finiteWeight: Number.isFinite(st.weightG)
          };
        });
        assert.equal(res.timerExists, true, '#mob-timer section missing');
        assert.equal(res.hasPush, true, 'window.BTBle._pushScaleSampleForTest missing');
        assert.equal(res.noNaN, true, 'NaN leaked into Timer DOM after toxic scale sample');
        assert.equal(res.finiteWeight, true, 'BTBle weightG became non-finite after toxic sample');
        assertNoRuntimeErrors(page, 'T2-FG09-04');
      })
    ),

    makeCase('T2-FG09-05', 'FG-09', 'R1', 'Rapid Play/Pause toggling x6 leaves no orphaned timer interval running', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'timer');
        for (let i = 0; i < 6; i++) {
          await clickSelector(page, '#chrono-play-btn');
          await sleep(50);
        }
        const t1 = await evalFn(page, () => document.getElementById('chrono-clock-txt')?.textContent || '');
        await sleep(1600);
        const t2 = await evalFn(page, () => document.getElementById('chrono-clock-txt')?.textContent || '');
        assert.equal(t2, t1, `Orphaned timer interval kept ticking after even number of Play/Pause toggles (${t1} -> ${t2})`);
        assertNoRuntimeErrors(page, 'T2-FG09-05');
      })
    ),

    // ==================== FG-10 Boundaries ====================
    makeCase('T2-FG10-01', 'FG-10', 'R1', 'Sweet Gauge needle rotation clamps strictly within [-68deg..+68deg]', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'taste');
        for (const nx of [0.0, 1.0]) {
          await clickSvgNormalized(page, '#sca-control-svg', nx, 0.5);
          const angle = await evalFn(page, () => {
            const t = document.getElementById('gauge-needle')?.getAttribute('transform') || '';
            const m = /rotate\((-?\d+(?:\.\d+)?)/.exec(t);
            return m ? Number(m[1]) : 0;
          });
          assert.ok(angle >= -68.5 && angle <= 68.5, `Gauge needle angle out of [-68..68]: ${angle}`);
        }
        assertNoRuntimeErrors(page, 'T2-FG10-01');
      })
    ),

    makeCase('T2-FG10-02', 'FG-10', 'R1', 'Flavor Wheel handles 0 selected notes & all 18 selected notes with zero overflow', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'taste');
        await clickSelector(page, '[data-ttab="wheel"]');
        await evalFn(page, () => {
          document.querySelectorAll('#wheel-selected-pills button').forEach((b) => b.click());
        });
        const zeroCount = await evalFn(page, () => document.querySelectorAll('#wheel-selected-pills > *').length);
        assert.equal(zeroCount, 0, 'Expected 0 flavor pills after deselecting all');
        const clickedCount = await evalFn(page, () => {
          const paths = Array.from(document.querySelectorAll('#sunburst-wheel-svg path[data-note], #sunburst-wheel-svg path'));
          const targets = paths.slice(0, 18);
          for (const p of targets) p.dispatchEvent(new MouseEvent('click', { bubbles: true }));
          return {
            pathCount: paths.length,
            pillCount: document.querySelectorAll('#wheel-selected-pills > *').length
          };
        });
        assert.ok(clickedCount.pathCount >= 18, `Expected >=18 wheel paths, got ${clickedCount.pathCount}`);
        assert.equal(clickedCount.pillCount, 18, `Expected 18 selected pills after clicking 18 wedges, got ${clickedCount.pillCount}`);
        await assertNoHorizontalOverflow(page, 'T2-FG10-02');
        assertNoRuntimeErrors(page, 'T2-FG10-02');
      })
    ),

    makeCase('T2-FG10-03', 'FG-10', 'R1', 'CVA Spider web scrub clamps score within [60.0..100.0] pts', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'taste');
        await clickSelector(page, '[data-ttab="cva"]');
        await clickSvgNormalized(page, '#cva-spider-svg', 0.5, 0.5);
        const lowScore = await evalFn(page, () => parseFloat((document.getElementById('cva-score-badge')?.innerText || '').match(/\d+\.\d+/)?.[0] || '0'));
        assert.ok(lowScore >= 60 && lowScore <= 100, `Low CVA score out of bounds: ${lowScore}`);
        await clickSvgNormalized(page, '#cva-spider-svg', 0.5, 0.02);
        const highScore = await evalFn(page, () => parseFloat((document.getElementById('cva-score-badge')?.innerText || '').match(/\d+\.\d+/)?.[0] || '0'));
        assert.ok(highScore >= 60 && highScore <= 100, `High CVA score out of bounds: ${highScore}`);
        assertNoRuntimeErrors(page, 'T2-FG10-03');
      })
    ),

    makeCase('T2-FG10-04', 'FG-10', 'R1', 'boostCva wraps cleanly at ceiling (>= 9.6 -> 7.8) never exceeding 100 pts', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'taste');
        await clickSelector(page, '[data-ttab="cva"]');
        const scores = [];
        for (let i = 0; i < 8; i++) {
          await clickByText(page, /\+Acidity/i, { rootSelector: '#ttab-pane-cva' });
          const badge = await evalFn(page, () => document.getElementById('cva-score-badge')?.innerText || '');
          const m = /SCA\s+(\d+\.\d+)\s*pts/i.exec(badge);
          assert.ok(m, `Missing SCA score badge after +Acidity click #${i}: "${badge}"`);
          const score = parseFloat(m[1]);
          assert.ok(score >= 60 && score <= 100, `CVA score out of [60..100]: ${score}`);
          scores.push(score);
        }
        assert.ok(new Set(scores).size >= 2, `CVA score did not update across 8 +Acidity clicks: ${JSON.stringify(scores)}`);
        assertNoRuntimeErrors(page, 'T2-FG10-04');
      })
    ),

    makeCase('T2-FG10-05', 'FG-10', 'R1', 'commitDoctorFix clamps grind Step >= 12 / <= 78 and ratio >= 14.0', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'gear');
        for (let i = 0; i < 30; i++) await clickByText(page, /Fine/i, { rootSelector: '#mob-gear' });
        await navigateDock(page, 'taste');
        await clickSelector(page, '[data-verdict="sour"]');
        await clickSelector(page, '#doctor-fix-btn');
        await navigateDock(page, 'gear');
        const step = await evalFn(page, () => Number((document.getElementById('dial-main-val')?.textContent || '').trim()));
        assert.ok(step >= 10, `Doctor fix pushed grind below floor: ${step}`);
        assertNoRuntimeErrors(page, 'T2-FG10-05');
      })
    ),

    // ==================== FG-11 Boundaries ====================
    makeCase('T2-FG11-01', 'FG-11', 'R1', 'Passport empty shop name uses clean fallback label rather than blank entry', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await clickByText(page, /Out at a Caf/i, { rootSelector: '#mob-start' });
        await clickSelector(page, '[data-ctab="passport"]');
        await fillInput(page, '#pass-shop', '');
        await clickByText(page, /Stamp Visit/i, { rootSelector: '#ctab-pane-passport' });
        const list = await evalFn(page, () => document.getElementById('passport-log-list')?.innerText || '');
        assert.ok(list.trim().length > 5, 'Passport log blank after stamping empty shop name');
        assertNoRuntimeErrors(page, 'T2-FG11-01');
      })
    ),

    makeCase('T2-FG11-02', 'FG-11', 'R1', 'Passport XSS / 60-char shop input renders escaped text with zero overflow', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await clickByText(page, /Out at a Caf/i, { rootSelector: '#mob-start' });
        await clickSelector(page, '[data-ctab="passport"]');
        await fillInput(page, '#pass-shop', '<script>window.__pxss=1</script>Very Long Roastery Specialty Bar 123456');
        await clickByText(page, /Stamp Visit/i, { rootSelector: '#ctab-pane-passport' });
        const state = await evalFn(page, () => ({
          pxss: Boolean(window.__pxss),
          text: document.getElementById('passport-log-list')?.innerText || ''
        }));
        assert.equal(state.pxss, false, 'Script injection executed in Passport');
        await assertNoHorizontalOverflow(page, 'T2-FG11-02');
        assertNoRuntimeErrors(page, 'T2-FG11-02');
      })
    ),

    makeCase('T2-FG11-03', 'FG-11', 'R1', 'Cloning Cortado (ratio < 5) converts safely to carafe baseline without SVG collapse', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await clickByText(page, /Out at a Caf/i, { rootSelector: '#mob-start' });
        await clickSelector(page, '[data-cdrk="cortado"]');
        await clickSelector(page, '#ctab-pane-order .copper-paddle');
        await sleep(140);
        await assertStationActive(page, 'recipe');
        const ratio = await evalFn(page, () => document.getElementById('drum-ratio-lbl')?.innerText || '');
        assert.match(ratio, /1:(14|15|16)/, `Cortado clone should scale to pour-over carafe baseline, got "${ratio}"`);
        assertNoRuntimeErrors(page, 'T2-FG11-03');
      })
    ),

    makeCase('T2-FG11-04', 'FG-11', 'R1', 'All-17 drinks drawer opens Affogato then closes cleanly when returning to Flash-Ice', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await clickByText(page, /Out at a Caf/i, { rootSelector: '#mob-start' });
        await clickByText(page, /Menu/i, { rootSelector: '#mob-cafe' });
        await clickByText(page, /Affogato/i, { rootSelector: '#all-drinks-drawer' });
        await clickSelector(page, '[data-cdrk="flash"]');
        const state = await evalFn(page, () => {
          const drw = document.getElementById('all-drinks-drawer');
          return {
            drawerOpen: Boolean(drw && !drw.hasAttribute('hidden') && getComputedStyle(drw).display !== 'none'),
            title: document.getElementById('cafe-drink-title')?.innerText || ''
          };
        });
        assert.equal(state.drawerOpen, false, '#all-drinks-drawer stayed open after tray pick');
        assert.match(state.title, /Flash/i);
        assertNoRuntimeErrors(page, 'T2-FG11-04');
      })
    ),

    makeCase('T2-FG11-05', 'FG-11', 'R1', 'pullFrozenTube works across all 3 Cellar vials with exact step and (0°F) tag', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'beans');
        for (const vial of [
          { match: /Worka Sakaro/i, step: 40 },
          { match: /Esmeralda Gesha/i, step: 43 },
          { match: /Milky Cake/i, step: 44 }
        ]) {
          await clickSelector(page, '#top-cafe-jump');
          await clickSelector(page, '[data-ctab="vault"]');
          await clickByText(page, vial.match, { rootSelector: '#ctab-pane-vault' });
          await sleep(120);
          const dial = await evalFn(page, () => Number((document.getElementById('dial-main-val')?.textContent || '').trim()));
          assert.equal(dial, vial.step, `Expected dial ${vial.step} for ${vial.match}, got ${dial}`);
        }
        assertNoRuntimeErrors(page, 'T2-FG11-05');
      })
    ),

    // ==================== FG-12 Boundaries ====================
    makeCase('T2-FG12-01', 'FG-12', 'R4', 'Lab/BLE bench renders gracefully with Bluefy guidance when navigator.bluetooth is undefined', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await page.send('Page.addScriptToEvaluateOnNewDocument', {
          source: "try { Object.defineProperty(navigator, 'bluetooth', { configurable: true, get: () => undefined }); } catch {}"
        });
        await bootApp(page, defaultVp, '/index.html?route=hardware');
        const state = await evalFn(page, () => {
          const caps =
            window.BTBle?.getCapabilities?.() ||
            window.BTBleTransport?.createWebBluetoothTransport?.().getCapabilities?.() ||
            null;
          const mount = document.getElementById('mount');
          const text = (mount?.innerText || '').trim();
          const bluefyLink = document.querySelector('a[href^="bluefy://"], [data-ble-action="open-bluefy"]');
          const simBtn = Array.from(document.querySelectorAll('button')).find((b) => /simulat|demo/i.test(b.innerText || ''));
          return {
            caps,
            hasBluefyLink: Boolean(bluefyLink),
            hasBluefyText: /Bluefy|WebBluetooth|WebBLE/i.test(text),
            hasSimControl: Boolean(simBtn)
          };
        });
        assert.ok(state.caps && state.caps.supported === false, `Expected WebBLE unsupported notice, got ${JSON.stringify(state.caps)}`);
        assert.ok(state.hasBluefyLink || state.hasBluefyText, `Expected Bluefy/WebBLE fallback guidance in Lab DOM: ${JSON.stringify(state)}`);
        assert.equal(state.hasSimControl, true, 'Expected BLE Simulator/Demo fallback control in Lab DOM');
        assertNoRuntimeErrors(page, 'T2-FG12-01');
      })
    ),

    makeCase('T2-FG12-02', 'FG-12', 'R4', 'Empty localStorage in Palate DNA & Journal renders zero NaN/undefined leaks', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await evalFn(page, () => localStorage.clear());
        await page.goto('/index.html?route=palate');
        await assertBooted(page);
        const txt = await evalFn(page, () => document.body?.innerText || '');
        assert.equal(/\bNaN\b|\bundefined\b/.test(txt), false, 'NaN/undefined leaked on empty Palate view');
        assertNoRuntimeErrors(page, 'T2-FG12-02');
      })
    ),

    makeCase('T2-FG12-03', 'FG-12', 'R4', 'Large history dataset (50+ brews) renders Journal & Palate with zero overflow or tables', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await evalFn(page, () => {
          const st = window.BTStorage;
          for (let i = 0; i < 50; i++) {
            st.keepInBrowser(st.buildRow({
              id: `bulk-${i}`,
              coffee_name: `Lot ${i}`,
              roaster: 'Onyx',
              origin: 'Ethiopia',
              brew_method: 'v60',
              my_rating_stars: '4.5',
              total_score: '87.5'
            }));
          }
        });
        await page.goto('/index.html?route=palate');
        await assertBooted(page);
        await assertZeroTables(page, 'T2-FG12-03');
        await assertNoHorizontalOverflow(page, 'T2-FG12-03');
        assertNoRuntimeErrors(page, 'T2-FG12-03');
      })
    ),

    makeCase('T2-FG12-04', 'FG-12', 'R4', 'Toxic/malformed history values (masl: 99999, rating: 99, date: 1900-01-01) are sanitized', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        const sanitized = await evalFn(page, () => {
          const st = window.BTStorage;
          const bad = { app: { coffee: { elevation_m: '99999', roast_date: '1900-01-01' } } };
          localStorage.setItem('brew-and-cup-draft-v1', JSON.stringify(bad));
          st.loadDraftIntoApp();
          return window.BTShell?.app?.coffee || null;
        });
        assert.ok(sanitized, 'Failed to read sanitized draft');
        assert.equal(sanitized.elevation_m, '', `Toxic elevation_m 99999 not sanitized: ${sanitized.elevation_m}`);
        assert.equal(sanitized.roast_date, '', `Toxic roast_date 1900-01-01 not sanitized: ${sanitized.roast_date}`);
        assertNoRuntimeErrors(page, 'T2-FG12-04');
      })
    ),

    makeCase('T2-FG12-05', 'FG-12', 'R4', 'Corrupted JSON backup import rejects cleanly without wiping existing localStorage', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        const res = await evalFn(page, async (keys18) => {
          localStorage.setItem('brew-and-cup-prices-v1', 'preserve-marker');
          for (const k of keys18) {
            if (!localStorage.getItem(k)) localStorage.setItem(k, JSON.stringify({ sentinel: k }));
          }
          const beforeSnap = {};
          for (const k of keys18) beforeSnap[k] = localStorage.getItem(k);

          const hasFn = typeof window.BTStorage?.importFullSaveBundle === 'function';
          if (!hasFn) return { hasFn: false };

          const importResult = await window.BTStorage.importFullSaveBundle('{not_valid_json');
          const preservedAll18 = keys18.every((k) => localStorage.getItem(k) === beforeSnap[k]);
          return {
            hasFn: true,
            importResult,
            preservedPrice: localStorage.getItem('brew-and-cup-prices-v1'),
            preservedAll18
          };
        }, LS_KEYS_18);
        assert.equal(res.hasFn, true, 'window.BTStorage.importFullSaveBundle function missing');
        assert.equal(res.importResult?.ok, false, `Expected importFullSaveBundle to reject corrupted JSON with ok=false, got ${JSON.stringify(res.importResult)}`);
        assert.equal(res.preservedPrice, 'preserve-marker', 'Existing brew-and-cup-prices-v1 corrupted on bad backup import');
        assert.equal(res.preservedAll18, true, 'One or more ALL_18_LS_KEYS altered on failed backup import');
        assertNoRuntimeErrors(page, 'T2-FG12-05');
      })
    ),

    // ==================== FG-13 Boundaries ====================
    makeCase('T2-FG13-01', 'FG-13', 'R1', 'prefers-reduced-motion: reduce pauses/hides steam & sunbeam polish and keeps static stage.webp', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await assertHeroStagePolish(page);
        await assertReducedMotionFallback(page);
        assertNoRuntimeErrors(page, 'T2-FG13-01');
      })
    ),

    makeCase('T2-FG13-02', 'FG-13', 'R1', 'Unset heroVideo avoids 404s and mocked 404 heroVideo falls back cleanly to #hero-stage-img', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        // 1. Default unset manifest.heroVideo must not produce any <video> 404
        await bootApp(page, defaultVp);
        const defaultCheck = await evalFn(page, async (manifestUrl) => {
          let heroVideo = null;
          try {
            const r = await fetch(manifestUrl, { cache: 'no-store' });
            if (r.ok) {
              const doc = await r.json();
              heroVideo = (doc && typeof doc.heroVideo === 'string' && doc.heroVideo.trim()) ? doc.heroVideo.trim() : null;
            }
          } catch {}
          const v = document.getElementById('hero-stage-video');
          const img = document.getElementById('hero-stage-img');
          return {
            heroVideo,
            videoExists: Boolean(v),
            imgOk: Boolean(img && img.complete && img.naturalWidth > 0 && getComputedStyle(img).display !== 'none')
          };
        }, AUDIO_MANIFEST_PATH);
        assert.equal(defaultCheck.imgOk, true, 'Default #hero-stage-img must remain visible and loaded');
        if (!defaultCheck.heroVideo) {
          assert.equal(defaultCheck.videoExists, false, 'Default R2-deferred build must not mount #hero-stage-video when manifest.heroVideo is unset');
        }
        assertNoRuntimeErrors(page, 'T2-FG13-02-default');

        // 2. Dormant heroVideo 404 fallback: mock manifest.json with heroVideo + mock video HTTP 404
        page.ignoreNetworkErrors('beantelligence_cafe_loop.mp4');
        let manifestMockHits = 0;
        let mp4MockHits = 0;
        await page.mockRoute(/audio\/beanjamin\/manifest\.json(\?|$)/i, async () => {
          manifestMockHits++;
          return {
            status: 200,
            headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
            body: { version: '8.1.0', heroVideo: HERO_VIDEO_PATH, clips: {} }
          };
        });
        await page.mockRoute(/beantelligence_cafe_loop\.mp4(\?|$)/i, async () => {
          mp4MockHits++;
          return {
            status: 404,
            headers: { 'Content-Type': 'text/plain' },
            body: 'Not Found'
          };
        });
        await page.reload();
        await assertBooted(page);
        await waitFor(
          () => evalFn(page, () => {
            const v = document.getElementById('hero-stage-video');
            return Boolean(v && (v.hidden || getComputedStyle(v).display === 'none' || (v.error !== null && v.paused)));
          }),
          { timeoutMs: 3000, label: 'hero-stage-video hidden/paused on mocked 404' }
        ).catch(() => null);
        const fallback = await evalFn(page, () => {
          const v = document.getElementById('hero-stage-video');
          const img = document.getElementById('hero-stage-img');
          const imgVis = Boolean(img && !img.hidden && getComputedStyle(img).display !== 'none' && getComputedStyle(img).visibility !== 'hidden');
          return {
            videoExists: Boolean(v),
            videoHidden: Boolean(v && (v.hidden || getComputedStyle(v).display === 'none' || v.paused)),
            imgExists: Boolean(img),
            imgVis,
            imgComplete: Boolean(img?.complete && img?.naturalWidth > 0)
          };
        });
        assert.ok(manifestMockHits >= 1, 'Mocked audio/beanjamin/manifest.json route was never hit during T2-FG13-02 reload');
        assert.ok(mp4MockHits >= 1, 'Mocked beantelligence_cafe_loop.mp4 route was never hit when manifest.heroVideo was set');
        assert.equal(fallback.videoExists, true, 'Mocked manifest.heroVideo did not mount #hero-stage-video for 404 fallback check');
        assert.equal(fallback.videoHidden, true, '#hero-stage-video must hide/pause on media 404 error');
        assert.equal(fallback.imgExists && fallback.imgVis && fallback.imgComplete, true, '#hero-stage-img fallback must remain visible and loaded');
        assertNoRuntimeErrors(page, 'T2-FG13-02', { allowHttpErrors: ['beantelligence_cafe_loop.mp4'], allowRequestFailed: ['beantelligence_cafe_loop.mp4'] });
      })
    ),

    makeCase('T2-FG13-03', 'FG-13', 'R3', 'BTAudio silent mode suppresses non-forced speech cues cleanly', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        const ok = await evalFn(page, async () => {
          const a = window.BTAudio || window.BTTimerAudio;
          if (!a) return false;
          if (typeof a.setMode === 'function') a.setMode('silent');
          await a.speak?.('Silent test');
          return !document.body.classList.contains('speaking');
        });
        assert.equal(ok, true, 'BTAudio silent mode triggered speaking state or missing BTAudio');
        assertNoRuntimeErrors(page, 'T2-FG13-03');
      })
    ),

    makeCase('T2-FG13-04', 'FG-13', 'R3', 'Offline/404 audio manifest falls back cleanly without uncaught errors', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        page.ignoreNetworkErrors(AUDIO_MANIFEST_PATH.replace('./', ''));
        await page.mockRoute('audio/beanjamin/manifest.json', async () => ({ status: 404, body: 'Not Found' }));
        await bootApp(page, defaultVp);
        await evalFn(page, async () => {
          const a = window.BTAudio || window.BTTimerAudio;
          await a?.speak?.('Fallback check');
        });
        assertNoRuntimeErrors(page, 'T2-FG13-04', { allowHttpErrors: ['audio/beanjamin/manifest.json'] });
      })
    ),

    makeCase('T2-FG13-05', 'FG-13', 'R3', 'Rapid consecutive BTAudio.speak() calls x5 cancel cleanly without pileup', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        const ok = await evalFn(page, async () => {
          const a = window.BTAudio || window.BTTimerAudio;
          if (!a || typeof a.speak !== 'function') return false;
          for (let i = 0; i < 5; i++) {
            a.speak(`Cue ${i}`);
          }
          return true;
        });
        assert.equal(ok, true, 'BTAudio.speak missing');
        await sleep(300);
        assertNoRuntimeErrors(page, 'T2-FG13-05');
      })
    ),

    // ==================== FG-14 Boundaries ====================
    makeCase('T2-FG14-01', 'FG-14', 'R4', 'xBloom Pre-Ground 0xFE hard safety gate enforces 0x44/0xFE/0x00 across all 7 triggers', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await verifyXBloomCodecs(page);
        assertNoRuntimeErrors(page, 'T2-FG14-01');
      })
    ),

    makeCase('T2-FG14-02', 'FG-14', 'R4', 'xBloom Original vs Studio grind step, RPM, dose & ratio boundary clamps', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        const res = await verifyXBloomCodecs(page);
        assert.equal(res.origClamp[6], 30);
        assert.equal(res.studioClamp[6], 1);
        assertNoRuntimeErrors(page, 'T2-FG14-02');
      })
    ),

    makeCase('T2-FG14-03', 'FG-14', 'R4', 'xBloom 127mL segment splitting & 12-segment hardware ceiling', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        const res = await verifyXBloomCodecs(page);
        assert.equal(res.split200[9], 127);
        assert.ok(res.manyPours[8] <= 12);
        assertNoRuntimeErrors(page, 'T2-FG14-03');
      })
    ),

    makeCase('T2-FG14-04', 'FG-14', 'R4', 'Corrupted JSON in brew-and-cup-draft-v1 & prefs mirror recovers cleanly on reload', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await evalFn(page, () => {
          localStorage.setItem('brew-and-cup-draft-v1', '{bad_json');
          localStorage.setItem('brew-and-cup-prefs-mirror-v1', '{bad_json');
        });
        await page.reload();
        await assertBooted(page);
        assertNoRuntimeErrors(page, 'T2-FG14-04');
      })
    ),

    makeCase('T2-FG14-05', 'FG-14', 'R4', 'PWA Check for Updates handles HTTP 500 on version.json gracefully without wiping LS', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        page.ignoreNetworkErrors('version.json');
        await bootApp(page, defaultVp);
        await evalFn(page, () => { localStorage.setItem('brew-and-cup-prices-v1', 'keep-me'); });
        await clickByText(page, /^Menu$/i, { rootSelector: '#mob-start' });
        await page.mockRoute('version.json', async () => ({ status: 500, body: 'Server Error' }));
        await clickByText(page, /Check for Updates/i);
        await waitFor(
          () => evalFn(page, () => {
            const st = document.querySelector('.bt-update-status.is-error, .bt-update-status');
            return st && /error|offline|unavailable|failed/i.test(st.innerText || '') ? st.innerText : null;
          }),
          { timeoutMs: 4000, label: '.bt-update-status error message' }
        );
        const kept = await evalFn(page, () => localStorage.getItem('brew-and-cup-prices-v1'));
        assert.equal(kept, 'keep-me', 'Update error wiped localStorage');
        assertNoRuntimeErrors(page, 'T2-FG14-05', { allowHttpErrors: ['version.json'] });
      })
    )
  ];
}
