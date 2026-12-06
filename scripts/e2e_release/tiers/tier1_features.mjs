// Tier 1 — Feature Coverage (70 Isolated Tests: T1-FG01-01 .. T1-FG14-05)
// Derived strictly from Explorer 2 Opaque-Box Test Matrix & PROJECT.md § Feature Inventory.

import assert from 'node:assert/strict';
import {
  ALL_VIEWPORTS,
  EMOJI_REGEX,
  EXTRA_LS_KEYS,
  GOUACHE_SPRITES_15,
  LS_KEYS_18,
  STATIONS_6
} from '../lib/contracts.mjs';
import {
  clickByText,
  clickSelector,
  clickSvgNormalized,
  evalFn,
  fillInput,
  getRect,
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
  assertZeroSelects,
  assertZeroTables,
  navigateDock
} from '../lib/assertions.mjs';
import {
  assertAudioManifestAndClips,
  assertHeroStagePolish,
  installXBloomGattMock,
  verifyBTAudioModes,
  verifyPwaManifestAndSw,
  verifyXBloomCodecs
} from '../lib/media_ble_storage.mjs';

function makeCase(id, feature, requirement, name, run) {
  return { id, tier: 1, feature, requirement, name, run };
}

async function bootApp(page, vp, route = '/index.html') {
  await setViewport(page, vp);
  await page.goto(route);
  await assertBooted(page);
}

export function getTier1Tests(ctx) {
  const defaultVp = ctx.viewports[0] || ALL_VIEWPORTS[0];
  const vp1280 = ALL_VIEWPORTS.find((v) => v.key === '1280x800');
  const vp1440 = ALL_VIEWPORTS.find((v) => v.key === '1440x900');

  return [
    // ==================== FG-01: Tactile Shell, Viewport & Proportional Scaling ====================
    makeCase('T1-FG01-01', 'FG-01', 'R1', 'Load app at 390x844 default route with millwork shell and zero overflow', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        const shell = await evalFn(page, () => {
          const el = document.querySelector('.phone-viewport, #app-shell');
          const bg = document.querySelector('.millwork-bg');
          const r = el?.getBoundingClientRect();
          return {
            exists: Boolean(el),
            hasMillwork: Boolean(bg),
            width: r ? Math.round(r.width) : 0,
            height: r ? Math.round(r.height) : 0
          };
        });
        assert.equal(shell.exists, true, 'Missing .phone-viewport / #app-shell');
        assert.ok(shell.width >= 360 && shell.width <= defaultVp.width + 2, `Unexpected shell width ${shell.width}`);
        await assertNoHorizontalOverflow(page, 'T1-FG01-01');
        assertNoRuntimeErrors(page, 'T1-FG01-01');
      })
    ),

    makeCase('T1-FG01-02', 'FG-01', 'R1', 'Verify above-fold 390x844 Start composition & unclipped dock', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        const comp = await evalFn(page, () => ({
          mobStart: Boolean(document.getElementById('mob-start')),
          heroImg: Boolean(document.getElementById('hero-stage-img')),
          walnutDeck: Boolean(document.querySelector('.walnut-deck')),
          coasters: document.querySelectorAll('.coaster-plaque').length,
          dockNav: Boolean(document.querySelector('nav[aria-label="BeanTelligence Counter Stations"]')),
          dockBtns: document.querySelectorAll('nav[aria-label="BeanTelligence Counter Stations"] [data-dock]').length
        }));
        assert.equal(comp.mobStart, true, '#mob-start missing');
        assert.equal(comp.heroImg, true, '#hero-stage-img missing');
        assert.equal(comp.walnutDeck, true, '.walnut-deck missing');
        assert.ok(comp.coasters >= 2, `Expected >=2 .coaster-plaque portals, got ${comp.coasters}`);
        assert.equal(comp.dockNav, true, '6-station dock nav missing');
        assert.equal(comp.dockBtns, 6, `Expected 6 dock buttons, got ${comp.dockBtns}`);
        await assertNoClippedControls(page, 'T1-FG01-02');
        assertNoRuntimeErrors(page, 'T1-FG01-02');
      })
    ),

    makeCase('T1-FG01-03', 'FG-01', 'R1', 'Load app at 1280x800 desktop viewport with proportional scaling', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, vp1280);
        await assertProportionalScaling(page, vp1280, 'T1-FG01-03');
        await assertNoClippedControls(page, 'T1-FG01-03');
        assertNoRuntimeErrors(page, 'T1-FG01-03');
      })
    ),

    makeCase('T1-FG01-04', 'FG-01', 'R1', 'Load app at 1440x900 widescreen viewport across Start & Gear', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, vp1440);
        await assertProportionalScaling(page, vp1440, 'T1-FG01-04-start');
        await navigateDock(page, 'gear');
        await assertProportionalScaling(page, vp1440, 'T1-FG01-04-gear');
        await assertNoClippedControls(page, 'T1-FG01-04-gear');
        assertNoRuntimeErrors(page, 'T1-FG01-04');
      })
    ),

    makeCase('T1-FG01-05', 'FG-01', 'R1', 'Click interactive SVG at 1280x800 scaled viewport preserving getBoundingClientRect() math', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, vp1280);
        await navigateDock(page, 'beans');
        await clickSelector(page, '[data-ktab="origin"]');
        await clickSvgNormalized(page, '#ridge-svg', 0.85, 0.5);
        const readout = await evalFn(page, () => document.getElementById('ridge-readout')?.innerText || '');
        const m = /(\d[\d,]*)\s*MASL/i.exec(readout);
        assert.ok(m, `Expected MASL readout after clicking #ridge-svg, got "${readout}"`);
        const masl = Number(m[1].replace(/,/g, ''));
        assert.ok(masl >= 2000, `Expected >= 2000 MASL at 85% width on scaled SVG, got ${masl} ("${readout}")`);
        assertNoRuntimeErrors(page, 'T1-FG01-05');
      })
    ),

    // ==================== FG-02: Sunlit Bar / Evening Lamp & 3-Stop Depth Lens ====================
    makeCase('T1-FG02-01', 'FG-02', 'R1', 'Verify default lamp (sunlit) & lens (barista) attributes on boot', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        const state = await evalFn(page, () => ({
          lamp: document.documentElement.getAttribute('data-lamp'),
          lens: document.documentElement.getAttribute('data-lens'),
          lampText: (document.getElementById('lamp-btn')?.innerText || '').trim(),
          baristaPressed: document.querySelector('[data-mlens="barista"]')?.getAttribute('aria-pressed')
        }));
        assert.equal(state.lamp, 'sunlit', `Expected html[data-lamp="sunlit"], got ${state.lamp}`);
        assert.equal(state.lens, 'barista', `Expected html[data-lens="barista"], got ${state.lens}`);
        assert.match(state.lampText, /Sunlit Bar/i, `Unexpected #lamp-btn text: ${state.lampText}`);
        assertNoRuntimeErrors(page, 'T1-FG02-01');
      })
    ),

    makeCase('T1-FG02-02', 'FG-02', 'R1', 'Toggle #lamp-btn twice between Sunlit Bar and Evening Lamp', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await clickSelector(page, '#lamp-btn');
        const evening = await evalFn(page, () => ({
          lamp: document.documentElement.getAttribute('data-lamp'),
          text: (document.getElementById('lamp-btn')?.innerText || '').trim(),
          matVar: getComputedStyle(document.documentElement).getPropertyValue('--studio-mat').trim()
        }));
        assert.equal(evening.lamp, 'evening', 'First click did not set data-lamp="evening"');
        assert.match(evening.text, /Evening Lamp/i, `Expected Evening Lamp label, got ${evening.text}`);

        await clickSelector(page, '#lamp-btn');
        const back = await evalFn(page, () => ({
          lamp: document.documentElement.getAttribute('data-lamp'),
          text: (document.getElementById('lamp-btn')?.innerText || '').trim()
        }));
        assert.equal(back.lamp, 'sunlit', 'Second click did not restore data-lamp="sunlit"');
        assert.match(back.text, /Sunlit Bar/i);
        assertNoRuntimeErrors(page, 'T1-FG02-02');
      })
    ),

    makeCase('T1-FG02-03', 'FG-02', 'R1', 'Navigate to Beans and select Lab lens revealing Agtron telemetry', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'beans');
        await clickSelector(page, '[data-mlens="lab"]');
        const state = await evalFn(page, () => {
          const ag = document.getElementById('lab-agtron-line');
          return {
            lens: document.documentElement.getAttribute('data-lens'),
            visible: Boolean(ag && ag.offsetParent !== null && getComputedStyle(ag).display !== 'none'),
            text: ag?.innerText || ''
          };
        });
        assert.equal(state.lens, 'lab', 'Expected data-lens="lab"');
        assert.equal(state.visible, true, '#lab-agtron-line must be visible in Lab lens');
        assert.match(state.text, /Agtron/i);
        assertNoRuntimeErrors(page, 'T1-FG02-03');
      })
    ),

    makeCase('T1-FG02-04', 'FG-02', 'R1', 'Switch lens from Lab to Simple hiding .lens-lab and updating guidance', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'beans');
        await clickSelector(page, '[data-mlens="lab"]');
        await clickSelector(page, '[data-mlens="simple"]');
        const state = await evalFn(page, () => {
          const ag = document.getElementById('lab-agtron-line');
          return {
            lens: document.documentElement.getAttribute('data-lens'),
            agVisible: Boolean(ag && ag.offsetParent !== null),
            voiceTxt: (document.getElementById('studio-voice-txt')?.innerText || '').trim()
          };
        });
        assert.equal(state.lens, 'simple', 'Expected data-lens="simple"');
        assert.equal(state.agVisible, false, '#lab-agtron-line must be hidden in Simple lens');
        assert.ok(state.voiceTxt.length > 0, '#studio-voice-txt empty in Simple lens');
        assertNoRuntimeErrors(page, 'T1-FG02-04');
      })
    ),

    makeCase('T1-FG02-05', 'FG-02', 'R1,R4', 'Switch lens to Lab on Pour screen showing live 0xFFE1 frame telemetry', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'recipe');
        await clickSelector(page, '[data-mlens="lab"]');
        const pkt = await evalFn(page, () => {
          const el = document.getElementById('lab-ble-packet');
          return {
            exists: Boolean(el),
            visible: Boolean(el && el.offsetParent !== null),
            text: el?.innerText || ''
          };
        });
        assert.equal(pkt.exists, true, '#lab-ble-packet missing');
        assert.equal(pkt.visible, true, '#lab-ble-packet must be visible in Lab lens');
        assert.match(pkt.text, /0xFFE1/i, `Expected 0xFFE1 hex summary, got "${pkt.text}"`);
        assertNoRuntimeErrors(page, 'T1-FG02-05');
      })
    ),

    // ==================== FG-03: 6-Station Bottom Dock, #studio-top-bar & ROUTE_MAP ====================
    makeCase('T1-FG03-01', 'FG-03', 'R1', 'Verify 6 bottom dock stations & labels in exact order', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        const dock = await evalFn(page, () =>
          Array.from(document.querySelectorAll('nav[aria-label="BeanTelligence Counter Stations"] [data-dock]')).map((b) => ({
            dock: b.dataset.dock,
            label: (b.innerText || b.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim(),
            current: b.getAttribute('aria-current')
          }))
        );
        assert.equal(dock.length, 6, `Expected 6 dock buttons, got ${dock.length}`);
        for (let i = 0; i < STATIONS_6.length; i++) {
          assert.ok(
            STATIONS_6[i].dockAliases.includes(dock[i].dock),
            `Dock[${i}] key mismatch: got "${dock[i].dock}", expected one of ${JSON.stringify(STATIONS_6[i].dockAliases)}`
          );
          assert.ok(dock[i].label.toLowerCase().includes(STATIONS_6[i].label.toLowerCase()), `Dock[${i}] label "${dock[i].label}" missing "${STATIONS_6[i].label}"`);
        }
        assert.equal(dock[0].current, 'page', 'Initial Bar dock button must have aria-current="page"');
        assertNoRuntimeErrors(page, 'T1-FG03-01');
      })
    ),

    makeCase('T1-FG03-02', 'FG-03', 'R1', 'Click each of the 6 dock buttons sequentially verifying #studio-top-bar and single active section', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        for (const st of STATIONS_6.slice(1)) {
          await navigateDock(page, st.dock);
          await assertStationActive(page, st.dock);
          const topBarHidden = await evalFn(page, () => {
            const tb = document.getElementById('studio-top-bar');
            return !tb || tb.hasAttribute('hidden') || getComputedStyle(tb).display === 'none';
          });
          assert.equal(topBarHidden, false, `#studio-top-bar must be visible on station ${st.dock}`);
        }
        assertNoRuntimeErrors(page, 'T1-FG03-02');
      })
    ),

    makeCase('T1-FG03-03', 'FG-03', 'R1', 'Click Home back button in #studio-top-bar returning to Home start screen', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'beans');
        await clickByText(page, /Home|Counter/i, { rootSelector: '#studio-top-bar' });
        await sleep(120);
        await assertStationActive(page, 'start');
        const topBarHidden = await evalFn(page, () => {
          const tb = document.getElementById('studio-top-bar');
          return !tb || tb.hasAttribute('hidden') || getComputedStyle(tb).display === 'none';
        });
        assert.equal(topBarHidden, true, '#studio-top-bar must hide on Bar start screen');
        assertNoRuntimeErrors(page, 'T1-FG03-03');
      })
    ),

    makeCase('T1-FG03-04', 'FG-03', 'R1', 'Click Café jump button (#top-cafe-jump) opening #mob-cafe cleanly', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'beans');
        await clickSelector(page, '#top-cafe-jump');
        await sleep(140);
        const state = await evalFn(page, () => {
          const cafe = document.getElementById('mob-cafe');
          const lbl = document.getElementById('studio-station-lbl')?.innerText || '';
          const activeHome = Array.from(document.querySelectorAll('[data-dock][aria-current="page"]')).map((b) => b.dataset.dock);
          return {
            cafeVisible: Boolean(cafe && !cafe.hasAttribute('hidden') && getComputedStyle(cafe).display !== 'none'),
            stationLbl: lbl,
            activeHome
          };
        });
        assert.equal(state.cafeVisible, true, '#mob-cafe must be visible after #top-cafe-jump');
        assert.match(state.stationLbl, /Caf[eé]/i);
        assert.equal(state.activeHome.length, 0, `No home dock button should be aria-current on Café view: ${JSON.stringify(state.activeHome)}`);
        assertNoRuntimeErrors(page, 'T1-FG03-04');
      })
    ),

    makeCase('T1-FG03-05', 'FG-03', 'R4', 'Open app via ROUTE_MAP deep links (?route=gear, taste, shop, hardware)', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp, '/index.html?route=gear');
        await assertStationActive(page, 'gear');
        await page.goto('/index.html?route=taste');
        await assertBooted(page);
        await assertStationActive(page, 'taste');
        await page.goto('/index.html?route=shop');
        await assertBooted(page);
        const cafeVis = await evalFn(page, () => {
          const c = document.getElementById('mob-cafe');
          return Boolean(c && !c.hasAttribute('hidden') && getComputedStyle(c).display !== 'none');
        });
        assert.equal(cafeVis, true, '?route=shop did not activate #mob-cafe');
        await page.goto('/index.html?route=hardware');
        await assertBooted(page);
        const hasBle = await evalFn(page, () => Boolean(document.querySelector('.bt-ble-bench, #bt-xbloom-console')));
        assert.equal(hasBle, true, '?route=hardware did not render BLE bench');
        assertNoRuntimeErrors(page, 'T1-FG03-05');
      })
    ),

    // ==================== FG-04: Station 0 (Bar) — Hero Stage, Bag Tray, Coasters & Cup Rescue ====================
    makeCase('T1-FG04-01', 'FG-04', 'R1', 'Inspect initial Bar Hero Stage & floating speech bubble', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        const hero = await evalFn(page, () => {
          const img = document.getElementById('hero-stage-img');
          const txt = (document.getElementById('start-voice-txt')?.innerText || '').trim();
          return {
            imgExists: Boolean(img),
            imgComplete: Boolean(img?.complete),
            imgW: img?.naturalWidth || 0,
            voiceLen: txt.length,
            voiceTxt: txt
          };
        });
        assert.equal(hero.imgExists, true, '#hero-stage-img missing');
        assert.ok(hero.imgComplete && hero.imgW > 0, '#hero-stage-img failed to load');
        assert.ok(hero.voiceLen > 5, `#start-voice-txt empty: "${hero.voiceTxt}"`);
        assertNoRuntimeErrors(page, 'T1-FG04-01');
      })
    ),

    makeCase('T1-FG04-02', 'FG-04', 'R1', 'Inspect Walnut Bag Tray & click Brew -> navigating directly to Pour', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        const tray = await evalFn(page, () => ({
          status: document.getElementById('tray-bag-status')?.innerText || '',
          title: document.getElementById('tray-bag-title')?.innerText || '',
          spec: document.getElementById('tray-bag-spec')?.innerText || ''
        }));
        assert.ok(tray.title.trim().length > 0, '#tray-bag-title is empty');
        assert.match(tray.spec, /Step\s+\d+/i, `#tray-bag-spec missing grind step: "${tray.spec}"`);
        await clickSelector(page, '#mob-start .copper-paddle');
        await sleep(140);
        await assertStationActive(page, 'recipe');
        assertNoRuntimeErrors(page, 'T1-FG04-02');
      })
    ),

    makeCase('T1-FG04-03', 'FG-04', 'R1', 'Click both illustrated Coaster Portals (Brew at Home & Out at a Café)', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await clickByText(page, /Brew at Home/i, { rootSelector: '#mob-start .coaster-plaque, #mob-start button' });
        await sleep(140);
        await assertStationActive(page, 'beans');
        await navigateDock(page, 'start');
        await clickByText(page, /Out at a Caf/i, { rootSelector: '#mob-start .coaster-plaque, #mob-start button' });
        await sleep(140);
        const cafeVis = await evalFn(page, () => {
          const c = document.getElementById('mob-cafe');
          return Boolean(c && !c.hasAttribute('hidden') && getComputedStyle(c).display !== 'none');
        });
        assert.equal(cafeVis, true, 'Out at a Café coaster did not open #mob-cafe');
        assertNoRuntimeErrors(page, 'T1-FG04-03');
      })
    ),

    makeCase('T1-FG04-04', 'FG-04', 'R1', 'Toggle Cup-Rescue strip & apply Too Sour (-3 grind step)', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        const beforeSpec = await evalFn(page, () => document.getElementById('tray-bag-spec')?.innerText || '');
        const mBefore = /(?:Step|Setting)\s+(\d+)/i.exec(beforeSpec);
        assert.ok(mBefore, `Missing Step/Setting N in #tray-bag-spec: "${beforeSpec}"`);
        const stepBefore = Number(mBefore[1]);

        await clickByText(page, /Fix Cup/i, { rootSelector: '#mob-start' });
        await sleep(120);
        const drawerVis = await evalFn(page, () => {
          const d = document.getElementById('start-rescue-drawer');
          return Boolean(d && !d.hasAttribute('hidden') && getComputedStyle(d).display !== 'none');
        });
        assert.equal(drawerVis, true, '#start-rescue-drawer did not open');

        await clickByText(page, /Too Sour/i, { rootSelector: '#start-rescue-drawer' });
        await sleep(120);
        const afterSpec = await evalFn(page, () => document.getElementById('tray-bag-spec')?.innerText || '');
        const mAfter = /(?:Step|Setting)\s+(\d+)/i.exec(afterSpec);
        assert.ok(mAfter, `Missing Step/Setting N after Too Sour: "${afterSpec}"`);
        assert.equal(Number(mAfter[1]), Math.max(1, stepBefore - 3), 'Too Sour did not decrement grind step by 3');
        assertNoRuntimeErrors(page, 'T1-FG04-04');
      })
    ),

    makeCase('T1-FG04-05', 'FG-04', 'R1', 'Click Too Bitter (+3) and Open SCA Map -> in Rescue drawer', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await clickByText(page, /Fix Cup/i, { rootSelector: '#mob-start' });
        const beforeSpec = await evalFn(page, () => document.getElementById('tray-bag-spec')?.innerText || '');
        const mBefore = /(?:Step|Setting)\s+(\d+)/i.exec(beforeSpec);
        assert.ok(mBefore, `Missing Step/Setting N in #tray-bag-spec: "${beforeSpec}"`);
        const stepBefore = Number(mBefore[1]);
        await clickByText(page, /Too Bitter/i, { rootSelector: '#start-rescue-drawer' });
        await sleep(100);
        const afterSpec = await evalFn(page, () => document.getElementById('tray-bag-spec')?.innerText || '');
        const mAfter = /(?:Step|Setting)\s+(\d+)/i.exec(afterSpec);
        assert.ok(mAfter, `Missing Step/Setting N after Too Bitter: "${afterSpec}"`);
        const stepAfter = Number(mAfter[1]);
        assert.equal(stepAfter, Math.min(80, stepBefore + 3), 'Too Bitter did not increment grind step by 3');

        await clickByText(page, /Open SCA Map/i, { rootSelector: '#start-rescue-drawer' });
        await sleep(140);
        await assertStationActive(page, 'taste');
        const scaVis = await evalFn(page, () => {
          const p = document.getElementById('ttab-pane-sca');
          return Boolean(p && !p.hasAttribute('hidden') && getComputedStyle(p).display !== 'none');
        });
        assert.equal(scaVis, true, '#ttab-pane-sca must be visible after Open SCA Map ->');
        assertNoRuntimeErrors(page, 'T1-FG04-05');
      })
    ),

    // ==================== FG-05: Gouache Sprites, Non-Blush Mascot & Anti-Slop Primitives ====================
    makeCase('T1-FG05-01', 'FG-05', 'R1', 'Verify all 15 icons/gouache/*.webp assets resolve HTTP 200 and decode cleanly', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        const loaded = await evalFn(page, async (sprites) => {
          const out = [];
          for (const file of sprites) {
            const url = `./icons/gouache/${file}`;
            const res = await fetch(url, { cache: 'no-store' });
            const buf = await res.arrayBuffer();
            out.push({ file, status: res.status, bytes: buf.byteLength, ct: res.headers.get('content-type') || '' });
          }
          return out;
        }, GOUACHE_SPRITES_15);
        for (const item of loaded) {
          assert.equal(item.status, 200, `Gouache sprite ${item.file} returned HTTP ${item.status}`);
          assert.ok(item.bytes > 100, `Gouache sprite ${item.file} empty`);
          assert.match(item.ct, /image\/webp/i, `Gouache sprite ${item.file} bad MIME ${item.ct}`);
        }
        await assertZeroAlphaHalos(page, { label: 'T1-FG05-01' });
        assertNoRuntimeErrors(page, 'T1-FG05-01');
      })
    ),

    makeCase('T1-FG05-02', 'FG-05', 'R1', 'Verify non-blush forest-sage apron mascot cutout across Bar & Studio top bar', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await assertMascotCompliance(page, 'T1-FG05-02-bar');
        await navigateDock(page, 'beans');
        await assertMascotCompliance(page, 'T1-FG05-02-studio');
        assertNoRuntimeErrors(page, 'T1-FG05-02');
      })
    ),

    makeCase('T1-FG05-03', 'FG-05', 'R1', 'Verify zero native <select> and zero <table> across all stations', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        for (const st of STATIONS_6) {
          await navigateDock(page, st.dock);
          await assertZeroSelects(page, `T1-FG05-03-${st.dock}`);
          await assertZeroTables(page, `T1-FG05-03-${st.dock}`);
        }
        await clickSelector(page, '#top-cafe-jump');
        await sleep(120);
        await assertZeroSelects(page, 'T1-FG05-03-cafe');
        await assertZeroTables(page, 'T1-FG05-03-cafe');
        assertNoRuntimeErrors(page, 'T1-FG05-03');
      })
    ),

    makeCase('T1-FG05-04', 'FG-05', 'R1', 'Verify zero icons/v8/*.png references and zero OS emoji clipart in UI', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        for (const st of STATIONS_6) {
          await navigateDock(page, st.dock);
          await assertNoLegacyV8Icons(page, `T1-FG05-04-${st.dock}`);
          await assertNoEmojisInDom(page, `T1-FG05-04-${st.dock}`);
        }
        assertNoRuntimeErrors(page, 'T1-FG05-04');
      })
    ),

    makeCase('T1-FG05-05', 'FG-05', 'R1', 'Verify tactile stamp/drawer/kraft primitives with zero SaaS white-box form cards', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'beans');
        const hasTactile = await evalFn(page, () => ({
          dottedInputs: document.querySelectorAll('.dotted-ink-input').length,
          inkStamps: document.querySelectorAll('.ink-stamp').length,
          kraftTag: Boolean(document.querySelector('.kraft-tag')),
          walnutDeck: Boolean(document.querySelector('.walnut-deck'))
        }));
        assert.ok(hasTactile.dottedInputs > 0, 'Expected calligraphic .dotted-ink-input fields on Beans');
        assert.ok(hasTactile.inkStamps > 0, 'Expected .ink-stamp tactile selectors');
        assert.equal(hasTactile.kraftTag, true, 'Expected .kraft-tag hang tag');
        await assertNoSaasFormChrome(page, 'T1-FG05-05');
        assertNoRuntimeErrors(page, 'T1-FG05-05');
      })
    ),

    // ==================== FG-06: Station 1 (Beans) — Shelf, Roast Arch & 3-Tab Kraft Hang-Tag ====================
    makeCase('T1-FG06-01', 'FG-06', 'R1', 'Select shelf bags Onyx, Dak, Frozen (Sey) updating tag roaster & coffee', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'beans');
        await clickSelector(page, '#bt-step1-samples-toggle');
        await clickSelector(page, '[data-sbag="dak"]');
        const dakState = await evalFn(page, () => ({
          sel: document.querySelector('[data-sbag="dak"]')?.getAttribute('aria-selected'),
          roaster: document.getElementById('tag-roaster')?.value || document.getElementById('tag-roaster')?.innerText || '',
          coffee: document.getElementById('tag-coffee')?.value || document.getElementById('tag-coffee')?.innerText || ''
        }));
        assert.equal(dakState.sel, 'true', 'Dak bag not selected');
        assert.match(dakState.roaster, /Dak/i);
        assert.match(dakState.coffee, /Milky Cake/i);

        await clickSelector(page, '[data-sbag="sey"]');
        const seyState = await evalFn(page, () => ({
          sel: document.querySelector('[data-sbag="sey"]')?.getAttribute('aria-selected'),
          dakSel: document.querySelector('[data-sbag="dak"]')?.getAttribute('aria-selected'),
          coffee: document.getElementById('tag-coffee')?.value || document.getElementById('tag-coffee')?.innerText || ''
        }));
        assert.equal(seyState.sel, 'true');
        assert.equal(seyState.dakSel, 'false');
        assert.match(seyState.coffee, /Worka Sakaro/i);
        assertNoRuntimeErrors(page, 'T1-FG06-01');
      })
    ),

    makeCase('T1-FG06-02', 'FG-06', 'R1', 'Select Blend & Scan shelf slots and scrub 2-bag Blend bar', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'beans');
        await clickSelector(page, '[data-sbag="blend"]');
        const blendVis = await evalFn(page, () => {
          const b = document.getElementById('blend-drawer');
          return Boolean(b && !b.hasAttribute('hidden') && getComputedStyle(b).display !== 'none');
        });
        assert.equal(blendVis, true, '#blend-drawer did not reveal');
        await scrubSvgNormalized(page, '#blend-bar-svg', { x: 0.3, y: 0.5 }, { x: 0.7, y: 0.5 });
        const pcts = await evalFn(page, () => ({
          a: document.getElementById('blend-txt-a')?.innerText || '',
          b: document.getElementById('blend-txt-b')?.innerText || ''
        }));
        const numA = parseInt(pcts.a.match(/\d+/)?.[0] || '0', 10);
        const numB = parseInt(pcts.b.match(/\d+/)?.[0] || '0', 10);
        assert.ok(numA >= 65 && numA <= 75, `Expected Bag A scrub near 70%, got ${pcts.a} (${numA}%)`);
        assert.equal(numA + numB, 100, `Blend percentages must sum to 100, got ${pcts.a} + ${pcts.b}`);

        await clickSelector(page, '[data-sbag="scan"]');
        const scanVis = await evalFn(page, () => {
          const s = document.getElementById('scan-drawer');
          return Boolean(s && !s.hasAttribute('hidden') && getComputedStyle(s).display !== 'none');
        });
        assert.equal(scanVis, true, '#scan-drawer did not reveal');
        assertNoRuntimeErrors(page, 'T1-FG06-02');
      })
    ),

    makeCase('T1-FG06-03', 'FG-06', 'R1', 'Click beans along 11-bean #roast-arch-svg updating needle, Agtron & target temp', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'beans');
        const beanCount = await evalFn(page, () => document.querySelectorAll('#arch-beans-layer g').length);
        assert.equal(beanCount, 11, `Expected 11 beans in #arch-beans-layer, got ${beanCount}`);
        await clickSelector(page, '#arch-beans-layer g:nth-child(9)');
        const arch = await evalFn(page, () => ({
          knob: document.getElementById('arch-knob-txt')?.textContent || '',
          readout: document.getElementById('roast-arch-readout')?.innerText || ''
        }));
        assert.match(arch.knob, /45\s*Ag/i, `Expected 45 Ag on stop 8/9, got "${arch.knob}"`);
        assert.match(arch.readout, /Full City|190°F/i, `Unexpected roast readout "${arch.readout}"`);
        assertNoRuntimeErrors(page, 'T1-FG06-03');
      })
    ),

    makeCase('T1-FG06-04', 'FG-06', 'R1', 'Exercise Kraft Tab 1 (Process & Notes) & Tab 2 (Origin & Ridge)', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'beans');
        await clickSelector(page, '[data-ktab="notes"]');
        await clickSelector(page, '[data-pstamp="Natural"]');
        const pSel = await evalFn(page, () => document.querySelector('[data-pstamp="Natural"]')?.getAttribute('aria-selected'));
        assert.equal(pSel, 'true', 'Natural process stamp not selected');
        await clickSelector(page, '.flavor-sticker');
        await clickSelector(page, '[data-ktab="origin"]');
        await clickSelector(page, '[data-ostamp]');
        await clickSelector(page, '[data-vstamp]');
        await clickSvgNormalized(page, '#ridge-svg', 0.75, 0.5);
        const ridgeTxt = await evalFn(page, () => document.getElementById('ridge-readout')?.innerText || '');
        assert.match(ridgeTxt, /MASL/i, `Expected MASL in #ridge-readout, got "${ridgeTxt}"`);
        assertNoRuntimeErrors(page, 'T1-FG06-04');
      })
    ),

    makeCase('T1-FG06-05', 'FG-06', 'R1', 'Exercise Kraft Tab 3 (Freshness & $) updating degas day & $/cup', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'beans');
        await clickSelector(page, '[data-ktab="fresh"]');
        await clickSvgNormalized(page, '#kraft-degas-svg', 0.1, 0.5);
        await clickByText(page, /1kg/i, { rootSelector: '#mob-beans' });
        const state = await evalFn(page, () => ({
          degas: document.getElementById('degas-lbl')?.innerText || '',
          cost: document.getElementById('seal-cost')?.innerText || '',
          sync: document.getElementById('bottom-sync-spec')?.innerText || ''
        }));
        assert.match(state.degas, /Day\s+\d+/i);
        assert.match(state.cost, /\$\d+\.\d{2}.*brews/i);
        assert.match(state.sync, /Bloom/i);
        assertNoRuntimeErrors(page, 'T1-FG06-05');
      })
    ),

    // ==================== FG-07: Station 2 (Gear) — Brewer Shelf, 60-Tick Brass Dial & Water ====================
    makeCase('T1-FG07-01', 'FG-07', 'R1,R4', 'Select brewers on Oak Shelf (xBloom, V60, AeroPress, Espresso)', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'gear');
        await clickSelector(page, '[data-brw="espresso"]');
        const state = await evalFn(page, () => ({
          sel: document.querySelector('[data-brw="espresso"]')?.getAttribute('aria-selected'),
          lbl: document.getElementById('brewer-family-lbl')?.innerText || '',
          dial: document.getElementById('dial-main-val')?.textContent || ''
        }));
        assert.equal(state.sel, 'true', 'Espresso shelf slot not selected');
        assert.match(state.lbl, /Espresso/i);
        const espDial = Number(state.dial.trim());
        assert.ok(espDial >= 5 && espDial <= 16, `Expected Espresso Setting [5..16], got "${state.dial}"`);
        assertNoRuntimeErrors(page, 'T1-FG07-01');
      })
    ),

    makeCase('T1-FG07-02', 'FG-07', 'R1', 'Open +19 More brewers drawer & pick Chemex', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'gear');
        await clickSelector(page, '[data-brw="more"]');
        const openVis = await evalFn(page, () => {
          const d = document.getElementById('more-brewers-drawer');
          return Boolean(d && !d.hasAttribute('hidden') && getComputedStyle(d).display !== 'none');
        });
        assert.equal(openVis, true, '#more-brewers-drawer did not open');
        await clickByText(page, /Chemex/i, { rootSelector: '#more-brewers-drawer' });
        const after = await evalFn(page, () => ({
          lbl: document.getElementById('brewer-family-lbl')?.innerText || '',
          dial: Number((document.getElementById('dial-main-val')?.textContent || '').trim())
        }));
        assert.match(after.lbl, /Chemex/i);
        assert.ok(after.dial >= 50 && after.dial <= 60, `Expected Chemex Setting [50..60], got ${after.dial}`);
        assertNoRuntimeErrors(page, 'T1-FG07-02');
      })
    ),

    makeCase('T1-FG07-03', 'FG-07', 'R1', 'Adjust 60-tick Brass Dial via lugs & cycle all 6 grinder models', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'gear');
        const ticks = await evalFn(page, () => document.querySelectorAll('#grinder-ticks-layer line, #grinder-ticks-layer path').length);
        assert.ok(ticks >= 60, `Expected >=60 ticks on #grinder-ticks-layer, got ${ticks}`);

        const initialDial = await evalFn(page, () => Number((document.getElementById('dial-main-val')?.textContent || '').trim()));
        await clickByText(page, /Coarse\s*\+/i, { rootSelector: '#mob-gear' });
        const steppedUp = await evalFn(page, () => Number((document.getElementById('dial-main-val')?.textContent || '').trim()));
        assert.equal(steppedUp, Math.min(80, initialDial + 2), 'Coarse + should step by +2');

        const seenUnits = new Set();
        for (let i = 0; i < 6; i++) {
          const u = await evalFn(page, () => document.getElementById('dial-unit-lbl')?.textContent || '');
          seenUnits.add(u.trim());
          await clickSelector(page, '#grinder-model-btn');
        }
        assert.ok(seenUnits.size >= 4, `Expected >=4 distinct grinder unit displays, saw: ${Array.from(seenUnits).join(', ')}`);
        assertNoRuntimeErrors(page, 'T1-FG07-03');
      })
    ),

    makeCase('T1-FG07-04', 'FG-07', 'R1,R4', 'Select Filter Swatch (Sibarist Fast) & cycle xBloom RPM', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'gear');
        await clickSelector(page, '[data-gtab="filter"]');
        await clickByText(page, /Sibarist/i, { rootSelector: '#mob-gear' });
        const speed = await evalFn(page, () => document.getElementById('filter-speed-lbl')?.innerText || '');
        assert.match(speed, /Ultra-Fast|−16s|-16s/i, `Unexpected filter speed label "${speed}"`);

        const rpmBefore = await evalFn(page, () => document.getElementById('ble-rpm-txt')?.innerText || '');
        await clickByText(page, /RPM/i, { rootSelector: '#mob-gear' });
        const rpmAfter = await evalFn(page, () => document.getElementById('ble-rpm-txt')?.innerText || '');
        assert.notEqual(rpmAfter, rpmBefore, 'xBloom RPM button did not cycle RPM value');
        assertNoRuntimeErrors(page, 'T1-FG07-04');
      })
    ),

    makeCase('T1-FG07-05', 'FG-07', 'R1', 'Switch to Water Minerals (SCA) tab, tap diamond & select Lotus Juicy preset', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'gear');
        await clickSelector(page, '[data-gtab="water"]');
        await clickSvgNormalized(page, '#water-sca-svg', 0.4, 0.5);
        await clickByText(page, /Lotus Juicy/i, { rootSelector: '#gtab-pane-water' });
        const readout = await evalFn(page, () => document.getElementById('water-readout')?.innerText || '');
        assert.match(readout, /Lotus Juicy.*GH\s*55.*KH\s*22/i, `Unexpected water readout "${readout}"`);
        assertNoRuntimeErrors(page, 'T1-FG07-05');
      })
    ),

    // ==================== FG-08: Station 3 (Pour) — Walnut Drums, Carafe & Pour Sculptor ====================
    makeCase('T1-FG08-01', 'FG-08', 'R1', 'Step Dose & Water Ratio Walnut Drums rescaling carafe volume', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'recipe');
        const before = await evalFn(page, () => ({
          dose: document.getElementById('drum-dose-val')?.innerText || '',
          water: document.getElementById('drum-water-val')?.innerText || ''
        }));
        const beforeDose = parseFloat(before.dose);
        const beforeWater = parseFloat(before.water);
        assert.ok(Number.isFinite(beforeDose) && Number.isFinite(beforeWater), `Invalid initial drums: ${JSON.stringify(before)}`);

        const clickedPlus = await evalFn(page, () => {
          const btns = Array.from(document.querySelectorAll('#mob-recipe .drum-step-btn'));
          const doseWheel = document.getElementById('drum-dose-val')?.closest('.drum-wheel');
          const plusDose =
            btns.find((b) => (b.getAttribute('onclick') || '').includes('dose') && (b.innerText || '').includes('+')) ||
            btns.find((b) => (b.dataset.drumStep || '').toLowerCase() === 'dose+') ||
            (doseWheel ? Array.from(doseWheel.querySelectorAll('button')).find((b) => (b.innerText || '').includes('+')) : null);
          if (!plusDose) return false;
          plusDose.click();
          return true;
        });
        assert.equal(clickedPlus, true, 'Dose + drum step button not found on #mob-recipe');
        await sleep(120);
        const after = await evalFn(page, () => ({
          dose: document.getElementById('drum-dose-val')?.innerText || '',
          water: document.getElementById('drum-water-val')?.innerText || ''
        }));
        const afterDose = parseFloat(after.dose);
        const afterWater = parseFloat(after.water);
        assert.ok(afterDose > beforeDose, `Dose drum did not increment (${before.dose} -> ${after.dose})`);
        assert.ok(afterWater > beforeWater, `Water drum did not rescale upward with dose (${before.water} -> ${after.water})`);
        assertNoRuntimeErrors(page, 'T1-FG08-01');
      })
    ),

    makeCase('T1-FG08-02', 'FG-08', 'R1', 'Toggle Hot Carafe <-> Flash-Iced displaying crystal ice cubes inside carafe', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'recipe');
        await clickSelector(page, '#iced-toggle-btn');
        const icedState = await evalFn(page, () => ({
          btnText: (document.getElementById('iced-toggle-btn')?.innerText || '').trim(),
          svgTxt: document.getElementById('carafe-builder-svg')?.textContent || ''
        }));
        assert.equal(EMOJI_REGEX.test(icedState.btnText), false, `#iced-toggle-btn must be emoji-free, got "${icedState.btnText}"`);
        assert.match(icedState.btnText, /Flash-Iced/i);
        assert.match(icedState.svgTxt, /Ice/i, 'Carafe SVG missing ice label in Flash-Iced mode');

        await clickSelector(page, '#iced-toggle-btn');
        const hotState = await evalFn(page, () => (document.getElementById('iced-toggle-btn')?.innerText || '').trim());
        assert.match(hotState, /Hot/i);
        assertNoRuntimeErrors(page, 'T1-FG08-02');
      })
    ),

    makeCase('T1-FG08-03', 'FG-08', 'R1', 'Add & remove pour layers (+ Pour / - Split) inside Glass Carafe', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'recipe');
        await clickByText(page, /\+\s*Pour/i, { rootSelector: '#mob-recipe' });
        const afterAdd = await evalFn(page, () => document.getElementById('launch-bar-title')?.innerText || '');
        assert.match(afterAdd, /4\s*Pours/i, `Expected 4 Pours after + Pour, got "${afterAdd}"`);
        await clickByText(page, /Split/i, { rootSelector: '#mob-recipe' });
        const afterSub = await evalFn(page, () => document.getElementById('launch-bar-title')?.innerText || '');
        assert.match(afterSub, /3\s*Pours/i, `Expected 3 Pours after - Split, got "${afterSub}"`);
        assertNoRuntimeErrors(page, 'T1-FG08-03');
      })
    ),

    makeCase('T1-FG08-04', 'FG-08', 'R1', 'Select pour layer & scrub Volume / Temp SVG scrubbers', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'recipe');
        await clickSvgNormalized(page, '#carafe-builder-svg', 0.5, 0.75);
        await scrubSvgNormalized(page, '#sculpt-ml-svg', { x: 0.3, y: 0.5 }, { x: 0.75, y: 0.5 });
        await scrubSvgNormalized(page, '#sculpt-temp-svg', { x: 0.3, y: 0.5 }, { x: 0.8, y: 0.5 });
        const sculpt = await evalFn(page, () => ({
          title: document.getElementById('sculpt-title')?.innerText || '',
          ml: document.getElementById('sculpt-ml-lbl')?.innerText || '',
          temp: document.getElementById('sculpt-temp-lbl')?.innerText || ''
        }));
        assert.ok(sculpt.title.length > 0, '#sculpt-title empty');
        assert.match(sculpt.ml, /\d+\s*mL/i);
        assert.match(sculpt.temp, /\d+°F/i);
        assertNoRuntimeErrors(page, 'T1-FG08-04');
      })
    ),

    makeCase('T1-FG08-05', 'FG-08', 'R1,R4', 'Select Stream Pattern, Agitation & Pause then Push & Brew -> Timer', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'recipe');
        await clickSelector(page, '[data-pat]');
        await clickSelector(page, '[data-agit]');
        await clickSelector(page, '#sculpt-pause-btn');
        await clickSelector(page, '#mob-recipe .copper-paddle');
        await sleep(150);
        await assertStationActive(page, 'timer');
        assertNoRuntimeErrors(page, 'T1-FG08-05');
      })
    ),

    // ==================== FG-09: Station 4 (Timer) — Pocket Chrono, 3-Wave Kinetics & BLE Sync ====================
    makeCase('T1-FG09-01', 'FG-09', 'R1', 'Verify Chronograph 60 ticks, arcs, MM:SS clock & target grams', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'timer');
        const chrono = await evalFn(page, () => ({
          ticks: document.querySelectorAll('#chrono-ticks line, #chrono-ticks path').length,
          outerArc: Boolean(document.getElementById('chrono-outer-arc')),
          innerArc: Boolean(document.getElementById('chrono-inner-arc')),
          clock: document.getElementById('chrono-clock-txt')?.textContent || '',
          grams: document.getElementById('chrono-gram-txt')?.textContent || ''
        }));
        assert.ok(chrono.ticks >= 60, `Expected >=60 ticks on #chrono-ticks, got ${chrono.ticks}`);
        assert.equal(chrono.outerArc, true);
        assert.equal(chrono.innerArc, true);
        assert.match(chrono.clock, /^\d{2}:\d{2}$/, `Expected MM:SS clock, got "${chrono.clock}"`);
        assert.match(chrono.grams, /\d+g\s*\/\s*\d+g/i, `Expected Xg / Yg counter, got "${chrono.grams}"`);
        assertNoRuntimeErrors(page, 'T1-FG09-01');
      })
    ),

    makeCase('T1-FG09-02', 'FG-09', 'R1', 'Exercise Chronograph Play, Pause, Next Cue & Reset', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'timer');
        await clickSelector(page, '#chrono-play-btn');
        await sleep(1250);
        const tPlay = await evalFn(page, () => document.getElementById('chrono-clock-txt')?.textContent || '');
        assert.notEqual(tPlay, '00:00', 'Chronograph clock did not advance after Play');

        await clickSelector(page, '#chrono-play-btn');
        const tPaused1 = await evalFn(page, () => document.getElementById('chrono-clock-txt')?.textContent || '');
        await sleep(1100);
        const tPaused2 = await evalFn(page, () => document.getElementById('chrono-clock-txt')?.textContent || '');
        assert.equal(tPaused2, tPaused1, 'Chronograph clock kept ticking after Pause');

        await clickByText(page, /Next Cue/i, { rootSelector: '#mob-timer' });
        await clickByText(page, /Reset/i, { rootSelector: '#mob-timer' });
        const afterReset = await evalFn(page, () => ({
          clock: document.getElementById('chrono-clock-txt')?.textContent || '',
          btn: document.getElementById('chrono-play-btn')?.innerText || ''
        }));
        assert.equal(afterReset.clock, '00:00', 'Reset did not zero clock');
        assert.match(afterReset.btn, /Start/i);
        assertNoRuntimeErrors(page, 'T1-FG09-02');
      })
    ),

    makeCase('T1-FG09-03', 'FG-09', 'R1', 'Scrub #kinetics-wave-svg timeline updating clock & arcs', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'timer');
        await clickSvgNormalized(page, '#kinetics-wave-svg', 0.6, 0.5);
        const clock = await evalFn(page, () => document.getElementById('chrono-clock-txt')?.textContent || '');
        assert.notEqual(clock, '00:00', `Scrubbing #kinetics-wave-svg at 60% left clock at ${clock}`);
        assertNoRuntimeErrors(page, 'T1-FG09-03');
      })
    ),

    makeCase('T1-FG09-04', 'FG-09', 'R1', 'Inspect Golden-Sip 140°F SWEET cooling bar & navigate Rate Cup ->', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'timer');
        const sip = await evalFn(page, () => document.getElementById('sip-temp-lbl')?.innerText || '');
        assert.match(sip, /140°F|SWEET/i, `Unexpected #sip-temp-lbl "${sip}"`);
        await clickSelector(page, '#mob-timer .copper-paddle');
        await sleep(140);
        await assertStationActive(page, 'taste');
        assertNoRuntimeErrors(page, 'T1-FG09-04');
      })
    ),

    makeCase('T1-FG09-05', 'FG-09', 'R4', 'Verify live BLE scale & #bt-timer-xbloom-sync telemetry hook on Timer', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'timer');
        const res = await evalFn(page, () => {
          const hasPush = typeof window.BTBle?._pushScaleSampleForTest === 'function';
          let snap = null;
          if (hasPush) {
            snap = window.BTBle._pushScaleSampleForTest(150.5, 4.2, false, Date.now());
          }
          const syncEl = document.getElementById('bt-timer-xbloom-sync');
          return {
            hasPush,
            weightG: snap?.weightG ?? window.BTBle?.getState?.()?.weightG ?? null,
            syncExists: Boolean(syncEl),
            gramTxt: document.getElementById('chrono-gram-txt')?.textContent || '',
            syncTxt: syncEl?.innerText || ''
          };
        });
        assert.equal(res.hasPush, true, 'window.BTBle._pushScaleSampleForTest missing');
        assert.equal(res.syncExists, true, '#bt-timer-xbloom-sync missing on Timer');
        assert.equal(res.weightG, 150.5, `Expected BTBle weightG=150.5 after sample push, got ${res.weightG}`);
        assertNoRuntimeErrors(page, 'T1-FG09-05');
      })
    ),

    // ==================== FG-10: Station 5 (Taste) — Cup Doctor, Gauge, SCA Map, Wheel & CVA ====================
    makeCase('T1-FG10-01', 'FG-10', 'R1', 'Rate 5-bean row & stamp all 5 Cup Doctor Verdicts', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'taste');
        await clickSelector(page, '#bean-rating-row button:nth-child(3)');
        for (const v of ['sour', 'hollow', 'sweet', 'bitter', 'dry']) {
          await clickSelector(page, `[data-verdict="${v}"]`);
          const st = await evalFn(page, (verdict) => ({
            pressed: document.querySelector(`[data-verdict="${verdict}"]`)?.getAttribute('aria-pressed') || document.querySelector(`[data-verdict="${verdict}"]`)?.getAttribute('aria-selected'),
            needleTransform: document.getElementById('gauge-needle')?.getAttribute('transform') || '',
            fixBtn: document.getElementById('doctor-fix-btn')?.innerText || ''
          }), v);
          assert.ok(st.pressed === 'true', `Verdict "${v}" not active`);
          assert.ok(st.fixBtn.trim().length > 0, `#doctor-fix-btn empty on verdict "${v}"`);
        }
        assertNoRuntimeErrors(page, 'T1-FG10-01');
      })
    ),

    makeCase('T1-FG10-02', 'FG-10', 'R1', 'Tap #sca-control-svg & commit Doctor Fix adjusting grind step', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'gear');
        const dialBefore = await evalFn(page, () => Number((document.getElementById('dial-main-val')?.textContent || '').trim()));
        await navigateDock(page, 'taste');
        await clickSvgNormalized(page, '#sca-control-svg', 0.25, 0.5);
        await clickSelector(page, '[data-verdict="sour"]');
        await clickSelector(page, '#doctor-fix-btn');
        await navigateDock(page, 'gear');
        const dialAfter = await evalFn(page, () => Number((document.getElementById('dial-main-val')?.textContent || '').trim()));
        assert.equal(dialAfter, Math.max(12, dialBefore - 3), 'Doctor sour fix did not adjust grind step by -3');
        assertNoRuntimeErrors(page, 'T1-FG10-02');
      })
    ),

    makeCase('T1-FG10-03', 'FG-10', 'R1', 'Switch to Flavor Wheel tab & toggle wedges updating #wheel-selected-pills', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'taste');
        await clickSelector(page, '[data-ttab="wheel"]');
        const wheelStats = await evalFn(page, () => ({
          paths: document.querySelectorAll('#sunburst-wheel-svg path').length,
          beforePills: document.querySelectorAll('#wheel-selected-pills > *').length
        }));
        assert.ok(wheelStats.paths >= 18, `Expected >=18 wedges/arcs in #sunburst-wheel-svg, got ${wheelStats.paths}`);
        await clickSelector(page, '#sunburst-wheel-svg path');
        let afterPills = await evalFn(page, () => document.querySelectorAll('#wheel-selected-pills > *').length);
        assert.notEqual(afterPills, wheelStats.beforePills, 'Clicking #sunburst-wheel-svg wedge did not toggle #wheel-selected-pills');
        if (afterPills === 0) {
          await clickSelector(page, '#sunburst-wheel-svg path:nth-child(2)');
          afterPills = await evalFn(page, () => document.querySelectorAll('#wheel-selected-pills > *').length);
        }
        assert.ok(afterPills >= 1, `Expected >=1 selected pill in #wheel-selected-pills, got ${afterPills}`);
        assertNoRuntimeErrors(page, 'T1-FG10-03');
      })
    ),

    makeCase('T1-FG10-04', 'FG-10', 'R1', 'Switch to CVA Spider tab, scrub octagon web & click boost buttons', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'taste');
        await clickSelector(page, '[data-ttab="cva"]');
        const beforeScore = await evalFn(page, () => document.getElementById('cva-score-badge')?.innerText || '');
        await clickSvgNormalized(page, '#cva-spider-svg', 0.5, 0.15);
        await clickByText(page, /\+Acidity/i, { rootSelector: '#ttab-pane-cva' });
        const afterScore = await evalFn(page, () => document.getElementById('cva-score-badge')?.innerText || '');
        assert.match(afterScore, /SCA\s+\d+\.\d+\s*pts/i, `Unexpected CVA score badge "${afterScore}" (was "${beforeScore}")`);
        assertNoRuntimeErrors(page, 'T1-FG10-04');
      })
    ),

    makeCase('T1-FG10-05', 'FG-10', 'R4', 'Verify DiFluid R2 refractometer bytes hook updates Taste / SCA cleanly', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await navigateDock(page, 'taste');
        const res = await evalFn(page, () => {
          const hasHook = typeof window.BTBle?._pushRefractometerBytesForTest === 'function';
          if (!hasHook) return { hasHook: false };
          // Valid 9-byte DiFluid R2 result packet: DF DF 03 00 03 02 [00 8A = 138 -> 1.38% TDS] [sum8 = 0x50]
          const pkt = new Uint8Array([0xDF, 0xDF, 0x03, 0x00, 0x03, 0x02, 0x00, 0x8A, 0x50]);
          const frames = window.BTBle._pushRefractometerBytesForTest(pkt);
          const bleState = window.BTBle.getState?.() || {};
          return {
            hasHook: true,
            framesLen: Array.isArray(frames) ? frames.length : 0,
            frameTds: frames?.[0]?.tds ?? null,
            lastTds: bleState.lastTds ?? null,
            scaExists: Boolean(document.getElementById('sca-control-svg'))
          };
        });
        assert.equal(res.hasHook, true, 'window.BTBle._pushRefractometerBytesForTest missing');
        assert.ok(res.framesLen >= 1, `Expected >=1 decoded DiFluid R2 frame, got ${res.framesLen}`);
        assert.equal(res.frameTds, 1.38, `Expected decoded R2 TDS 1.38, got ${res.frameTds}`);
        assert.equal(res.lastTds, 1.38, `Expected BTBle.getState().lastTds === 1.38, got ${res.lastTds}`);
        assert.equal(res.scaExists, true, '#sca-control-svg missing');
        assertNoRuntimeErrors(page, 'T1-FG10-05');
      })
    ),

    // ==================== FG-11: Station 6 (Out at a Café & -18°C Cellar) ====================
    makeCase('T1-FG11-01', 'FG-11', 'R1', 'Select 4 gouache café drinks & pick Espresso Tonic from +13 Menu drawer', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await clickByText(page, /Out at a Caf/i, { rootSelector: '#mob-start' });
        await clickSelector(page, '[data-cdrk="flash"]');
        const flashState = await evalFn(page, () => ({
          sel: document.querySelector('[data-cdrk="flash"]')?.getAttribute('aria-selected'),
          title: document.getElementById('cafe-drink-title')?.innerText || '',
          script: document.getElementById('cafe-order-script')?.innerText || ''
        }));
        assert.equal(flashState.sel, 'true', 'Flash-Ice tray drink not selected');
        assert.ok(flashState.script.length > 5, '#cafe-order-script empty');

        await clickByText(page, /Menu/i, { rootSelector: '#mob-cafe' });
        await clickByText(page, /Espresso Tonic/i, { rootSelector: '#all-drinks-drawer' });
        const tonicTitle = await evalFn(page, () => document.getElementById('cafe-drink-title')?.innerText || '');
        assert.match(tonicTitle, /Espresso Tonic/i);
        assertNoRuntimeErrors(page, 'T1-FG11-01');
      })
    ),

    makeCase('T1-FG11-02', 'FG-11', 'R1', 'Select Milk & Sweetness stamps on Café Order card', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await clickByText(page, /Out at a Caf/i, { rootSelector: '#mob-start' });
        await clickSelector(page, '[data-milk="Oat"]');
        await clickSelector(page, '[data-milk="Half-Sweet"]');
        const state = await evalFn(page, () => ({
          oat: document.querySelector('[data-milk="Oat"]')?.getAttribute('aria-selected'),
          half: document.querySelector('[data-milk="Half-Sweet"]')?.getAttribute('aria-selected')
        }));
        assert.equal(state.oat, 'true', 'Oat milk stamp not selected');
        assert.equal(state.half, 'true', 'Half-Sweet stamp not selected');
        assertNoRuntimeErrors(page, 'T1-FG11-02');
      })
    ),

    makeCase('T1-FG11-03', 'FG-11', 'R1', 'Clone Drink Into Home Carafe asserting emoji-free #iced-toggle-btn', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await clickByText(page, /Out at a Caf/i, { rootSelector: '#mob-start' });
        await clickSelector(page, '[data-cdrk="flash"]');
        await clickSelector(page, '#ctab-pane-order .copper-paddle');
        await sleep(150);
        await assertStationActive(page, 'recipe');
        const icedTxt = await evalFn(page, () => (document.getElementById('iced-toggle-btn')?.innerText || '').trim());
        assert.equal(EMOJI_REGEX.test(icedTxt), false, `#iced-toggle-btn contains forbidden OS emoji: "${icedTxt}"`);
        assert.match(icedTxt, /Flash-Iced/i, `Expected Flash-Iced after cloning flash drink, got "${icedTxt}"`);
        assertNoRuntimeErrors(page, 'T1-FG11-03');
      })
    ),

    makeCase('T1-FG11-04', 'FG-11', 'R1,R4', 'Switch to Passport & $ tab, stamp Heart Coffee & check savings SVG', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await clickByText(page, /Out at a Caf/i, { rootSelector: '#mob-start' });
        await clickSelector(page, '[data-ctab="passport"]');
        await fillInput(page, '#pass-shop', 'Heart Coffee');
        await clickByText(page, /Stamp Visit/i, { rootSelector: '#ctab-pane-passport' });
        const passport = await evalFn(page, () => ({
          list: document.getElementById('passport-log-list')?.innerText || '',
          hasSavingsSvg: Boolean(document.querySelector('#ctab-pane-passport svg'))
        }));
        assert.match(passport.list, /Heart Coffee/i, 'Stamped Heart Coffee not found in #passport-log-list');
        assert.equal(passport.hasSavingsSvg, true, 'Savings comparison SVG missing');
        assertNoRuntimeErrors(page, 'T1-FG11-04');
      })
    ),

    makeCase('T1-FG11-05', 'FG-11', 'R1,R3', 'Switch to 0°F Cellar tab, pull frozen Gesha tube & tap Myth-Busters', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await clickByText(page, /Out at a Caf/i, { rootSelector: '#mob-start' });
        await clickSelector(page, '[data-ctab="vault"]');
        await clickByText(page, /Myth/i, { rootSelector: '#ctab-pane-vault' });
        await clickByText(page, /Esmeralda Gesha/i, { rootSelector: '#ctab-pane-vault' });
        await sleep(150);
        await assertStationActive(page, 'gear');
        const dialVal = await evalFn(page, () => Number((document.getElementById('dial-main-val')?.textContent || '').trim()));
        assert.equal(dialVal, 43, `Expected Gesha Step 43, got ${dialVal}`);
        await navigateDock(page, 'beans');
        const coffeeTag = await evalFn(page, () => document.getElementById('tag-coffee')?.value || document.getElementById('tag-coffee')?.innerText || '');
        assert.match(coffeeTag, /0°F/i, `Expected (0°F) tag on pulled frozen tube, got "${coffeeTag}"`);
        assertNoRuntimeErrors(page, 'T1-FG11-05');
      })
    ),

    // ==================== FG-12: Lab/BLE Bench, Palate DNA & Academy/Vault Overhaul ====================
    makeCase('T1-FG12-01', 'FG-12', 'R1,R4', 'Open Lab/BLE Bench via ROUTE_MAP verifying tactile gouache UI & xBloom console', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp, '/index.html?route=hardware');
        await assertZeroSelects(page, 'T1-FG12-01');
        await assertZeroTables(page, 'T1-FG12-01');
        const hasBench = await evalFn(page, () => ({
          bench: Boolean(document.querySelector('.bt-ble-bench')),
          console: Boolean(document.getElementById('bt-xbloom-console')),
          pairBtn: Boolean(document.getElementById('bt-xbloom-pair-ble-btn'))
        }));
        assert.equal(hasBench.bench, true, '.bt-ble-bench missing');
        assert.equal(hasBench.console, true, '#bt-xbloom-console missing');
        assert.equal(hasBench.pairBtn, true, '#bt-xbloom-pair-ble-btn missing');
        assertNoRuntimeErrors(page, 'T1-FG12-01');
      })
    ),

    makeCase('T1-FG12-02', 'FG-12', 'R4', 'Run BLE Simulator / DiFluid Ecosystem Demo in Lab', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp, '/index.html?route=hardware');
        const demo = await evalFn(page, () => {
          const data = window.BTDiFluidApi?.getDemoDataset ? window.BTDiFluidApi.getDemoDataset() : null;
          const simOk = typeof window.BTBle?.startSimulator === 'function';
          return { hasData: Boolean(data), simOk, dataKeys: data ? Object.keys(data) : [] };
        });
        assert.equal(demo.hasData, true, 'BTDiFluidApi.getDemoDataset missing');
        assert.equal(demo.simOk, true, 'BTBle.startSimulator missing');
        assertNoRuntimeErrors(page, 'T1-FG12-02');
      })
    ),

    makeCase('T1-FG12-03', 'FG-12', 'R1', 'Open Palate DNA & Flavor Wheels view verifying tactile cards & zero overflow', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp, '/index.html?route=palate');
        const view = await evalFn(page, () => {
          const m = document.getElementById('mount');
          return { text: (m?.innerText || '').trim(), childCount: m ? m.children.length : 0 };
        });
        assert.ok(view.childCount > 0 && /Palate|Flavor|Roast|Origin|Fingerprint|DNA/i.test(view.text), `Palate DNA destination view did not render expected content: "${view.text.slice(0, 120)}"`);
        await assertZeroSelects(page, 'T1-FG12-03');
        await assertZeroTables(page, 'T1-FG12-03');
        await assertNoHorizontalOverflow(page, 'T1-FG12-03');
        assertNoRuntimeErrors(page, 'T1-FG12-03');
      })
    ),

    makeCase('T1-FG12-04', 'FG-12', 'R1', 'Open Academy / 52-Origin Atlas & 5-Bowl SCA Cupping view', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp, '/index.html?route=sca');
        const view = await evalFn(page, () => {
          const m = document.getElementById('mount');
          return { text: (m?.innerText || '').trim(), childCount: m ? m.children.length : 0 };
        });
        assert.ok(view.childCount > 0 && /Academy|SCA|Origin|Atlas|Cupping|Glossary/i.test(view.text), `Academy/SCA destination view did not render expected content: "${view.text.slice(0, 120)}"`);
        await assertZeroSelects(page, 'T1-FG12-04');
        await assertZeroTables(page, 'T1-FG12-04');
        await assertNoHorizontalOverflow(page, 'T1-FG12-04');
        assertNoRuntimeErrors(page, 'T1-FG12-04');
      })
    ),

    makeCase('T1-FG12-05', 'FG-12', 'R1,R4', 'Open Backup Vault & Coffees Cellar routes verifying zero <select>', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp, '/index.html?route=coffees');
        const coffeesView = await evalFn(page, () => (document.getElementById('mount')?.innerText || '').trim());
        assert.ok(/Coffee|Cellar|Bag|Roast|Freezer/i.test(coffeesView), `Coffees Cellar destination view missing content: "${coffeesView.slice(0, 120)}"`);
        await assertZeroSelects(page, 'T1-FG12-05-coffees');
        await assertZeroTables(page, 'T1-FG12-05-coffees');
        await page.goto('/index.html?route=menu');
        await assertBooted(page);
        const menuView = await evalFn(page, () => (document.getElementById('mount')?.innerText || '').trim());
        assert.ok(/Backup|Check for Updates|Menu/i.test(menuView), `Menu/Backup destination view missing content: "${menuView.slice(0, 120)}"`);
        await assertZeroSelects(page, 'T1-FG12-05-menu');
        await assertZeroTables(page, 'T1-FG12-05-menu');
        assertNoRuntimeErrors(page, 'T1-FG12-05');
      })
    ),

    // ==================== FG-13: Sunlit Hero Stage Polish, Reduced Motion & Real Gemini TTS / BTAudio ====================
    makeCase('T1-FG13-01', 'FG-13', 'R1', 'Verify Bar hero stage.webp, CSS steam/sunbeam polish & zero broken <video>', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await assertHeroStagePolish(page);
        assertNoRuntimeErrors(page, 'T1-FG13-01');
      })
    ),

    makeCase('T1-FG13-02', 'FG-13', 'R3', 'Verify audio/beanjamin/manifest.json & all bundled WAV clips HTTP 200 RIFF/WAVE', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await assertAudioManifestAndClips(page);
        assertNoRuntimeErrors(page, 'T1-FG13-02');
      })
    ),

    makeCase('T1-FG13-03', 'FG-13', 'R3', 'Trigger Hear button on Bar & Studio top bar animating body.speaking / .wbar', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await clickByText(page, /Hear/i, { rootSelector: '#mob-start' });
        await waitFor(
          () => evalFn(page, () => document.body.classList.contains('speaking')),
          { timeoutMs: 2500, label: 'body.speaking active after Hear click' }
        );
        await navigateDock(page, 'beans');
        await clickByText(page, /Hear/i, { rootSelector: '#studio-top-bar' });
        assertNoRuntimeErrors(page, 'T1-FG13-03');
      })
    ),

    makeCase('T1-FG13-04', 'FG-13', 'R3', 'Verify BTAudio speak & speakCue routing across voice & concise modes', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await verifyBTAudioModes(page);
        assertNoRuntimeErrors(page, 'T1-FG13-04');
      })
    ),

    makeCase('T1-FG13-05', 'FG-13', 'R3', 'Verify Station & Myth-Buster TTS cues across all 6 stations without errors', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        for (const st of STATIONS_6.slice(1)) {
          await navigateDock(page, st.dock);
          await sleep(80);
        }
        await clickSelector(page, '#top-cafe-jump');
        await clickSelector(page, '[data-ctab="vault"]');
        await clickByText(page, /Myth/i, { rootSelector: '#ctab-pane-vault' });
        assertNoRuntimeErrors(page, 'T1-FG13-05');
      })
    ),

    // ==================== FG-14: Persistence (BTStorage), xBloom 0xFFE1/0xFE & PWA/SW/Version ====================
    makeCase('T1-FG14-01', 'FG-14', 'R4', 'Verify BTStorage.ALL_18_LS_KEYS & Vault/Aroma keys exact preservation', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        const keys = await evalFn(page, () => window.BTStorage?.ALL_18_LS_KEYS || []);
        assert.equal(keys.length, 18, `Expected 18 ALL_18_LS_KEYS, got ${keys.length}`);
        for (const k of LS_KEYS_18) {
          assert.ok(keys.includes(k), `Missing protected LS key: ${k}`);
        }
        await evalFn(page, (extraKeys) => {
          const seedMap = {
            'brew-and-cup-coffees-v1': JSON.stringify([{ id: 'vault-seed-1', coffee_name: 'Vault Gesha', roaster: 'Sey' }]),
            'brew-and-cup-aroma-kit-v1': JSON.stringify({ vial_1: true, notes: 'Jasmine' }),
            'brew-and-cup-gemini-local-v1': JSON.stringify({ model: 'gemini-3.8-flash-tts' }),
            'brew-and-cup-beanjamin-voice-id-v1': 'Achird'
          };
          for (const k of extraKeys) {
            localStorage.setItem(k, seedMap[k] || JSON.stringify({ sentinel: k }));
          }
        }, EXTRA_LS_KEYS);
        await page.reload();
        await assertBooted(page);
        const preserved = await evalFn(page, (extraKeys) =>
          extraKeys.map((k) => [k, localStorage.getItem(k)]),
        EXTRA_LS_KEYS);
        for (const [k, v] of preserved) {
          assert.ok(v && v.length > 0, `Extra Vault/Aroma/Gemini LS key "${k}" lost across reload`);
        }
        assertNoRuntimeErrors(page, 'T1-FG14-01');
      })
    ),

    makeCase('T1-FG14-02', 'FG-14', 'R4', 'Verify BTBleCodecs whole-bean 0x41 & pre-ground 0x44/0xFE/0x00 encoding', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await verifyXBloomCodecs(page);
        assertNoRuntimeErrors(page, 'T1-FG14-02');
      })
    ),

    makeCase('T1-FG14-03', 'FG-14', 'R4', 'Exercise xBloom BLE console action buttons with mock 0xFFE1/0xFFE2 GATT', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await installXBloomGattMock(page, { forceDropAll: false });
        await navigateDock(page, 'recipe');
        await clickSelector(page, '#bt-xbloom-pair-ble-btn');
        await sleep(1100);
        await clickSelector(page, '#bt-xbloom-send-ble-btn');
        await sleep(600);
        await clickSelector(page, '#bt-xbloom-start-ble-btn');
        await sleep(600);
        const tx = await evalFn(page, () => window.__xbMockTxCmds.slice());
        assert.ok(tx.includes(8100), `Expected 8100 handshake in TX, got ${JSON.stringify(tx)}`);
        assert.ok(tx.includes(8001), `Expected 8001 recipe load in TX, got ${JSON.stringify(tx)}`);
        assert.ok(tx.includes(8002), `Expected 8002 execute in TX, got ${JSON.stringify(tx)}`);
        assertNoRuntimeErrors(page, 'T1-FG14-03');
      })
    ),

    makeCase('T1-FG14-04', 'FG-14', 'R4', 'Verify manifest.webmanifest & sw.js precache integrity (zero icons/v8/)', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await verifyPwaManifestAndSw(page);
        assertNoRuntimeErrors(page, 'T1-FG14-04');
      })
    ),

    makeCase('T1-FG14-05', 'FG-14', 'R4', 'Run Check for Updates when version.json matches build (no page reload)', async (runner) =>
      runner.withIsolatedPage(async (page) => {
        await bootApp(page, defaultVp);
        await evalFn(page, () => { window.__btNoReloadMarker = 'intact'; });
        await clickByText(page, /^Menu$/i, { rootSelector: '#mob-start' });
        await clickByText(page, /Check for Updates/i);
        await waitFor(
          () => evalFn(page, () => {
            const st = document.querySelector('.bt-update-status');
            return st && /UP TO DATE/i.test(st.innerText || '') ? st.innerText : null;
          }),
          { timeoutMs: 4000, label: '.bt-update-status UP TO DATE' }
        );
        const marker = await evalFn(page, () => window.__btNoReloadMarker);
        assert.equal(marker, 'intact', 'Page reloaded unexpectedly when already up to date');
        assertNoRuntimeErrors(page, 'T1-FG14-05');
      })
    )
  ];
}
