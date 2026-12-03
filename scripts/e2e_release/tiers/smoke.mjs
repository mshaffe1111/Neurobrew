// Smoke Self-Check Suite (--tier=smoke)
// Validates preview server MIME + HEAD + Range 206/416 + 403 security,
// headless Edge CDP across 4 viewports + PNG capture, SVG pointer geometry helper,
// and BTStorage + BTBleCodecs baseline.

import assert from 'node:assert/strict';
import {
  ALL_VIEWPORTS,
  AUDIO_MANIFEST_PATH
} from '../lib/contracts.mjs';
import {
  evalFn,
  maybeScreenshot,
  scrubSvgNormalized,
  setViewport,
  sleep,
  tapAt
} from '../lib/interaction.mjs';
import {
  assertBooted,
  assertNoHorizontalOverflow,
  assertNoRuntimeErrors,
  assertZeroCollapsed
} from '../lib/assertions.mjs';
import {
  verifyStorageAndCsvBaseline,
  verifyXBloomCodecs
} from '../lib/media_ble_storage.mjs';

export function getSmokeTests(ctx) {
  const cases = [];

  cases.push({
    id: 'SMOKE-SERVER-ASSETS',
    tier: 'smoke',
    feature: 'E2E-01',
    requirement: 'Harness',
    name: 'Preview server MIME types, HEAD, Range 206/416, and 403 security guard',
    async run(runner) {
      const base = runner.baseUrl;

      // 1. Core HTML/JSON/Manifest/WAV GET + MIME checks
      const indexRes = await fetch(`${base}/index.html`);
      assert.equal(indexRes.status, 200, `GET /index.html expected 200, got ${indexRes.status}`);
      assert.match(indexRes.headers.get('content-type') || '', /text\/html/i);

      const verRes = await fetch(`${base}/version.json`);
      assert.equal(verRes.status, 200, `GET /version.json expected 200, got ${verRes.status}`);
      assert.match(verRes.headers.get('content-type') || '', /application\/json/i);

      const manRes = await fetch(`${base}/manifest.webmanifest`);
      assert.equal(manRes.status, 200, `GET /manifest.webmanifest expected 200, got ${manRes.status}`);
      assert.match(manRes.headers.get('content-type') || '', /manifest\+json/i);

      const audManRes = await fetch(`${base}/${AUDIO_MANIFEST_PATH.replace(/^\.\//, '')}`);
      assert.equal(audManRes.status, 200, `GET audio manifest expected 200, got ${audManRes.status}`);
      const audMan = await audManRes.json();
      const firstClip = Object.values(audMan.clips || {})[0];
      assert.ok(firstClip, 'Audio manifest has no clips');
      const clipPath = firstClip.replace(/^\.\//, '');

      // 2. HEAD + Range 206 + Range 416 on audio clip
      const headRes = await fetch(`${base}/${clipPath}`, { method: 'HEAD' });
      assert.equal(headRes.status, 200, `HEAD ${clipPath} expected 200`);
      assert.equal(headRes.headers.get('accept-ranges'), 'bytes');
      const headBody = Buffer.from(await headRes.arrayBuffer());
      assert.equal(headBody.length, 0, 'HEAD response body must be empty');

      const rangeRes = await fetch(`${base}/${clipPath}`, {
        headers: { Range: 'bytes=0-43' }
      });
      assert.equal(rangeRes.status, 206, `Range 0-43 expected 206, got ${rangeRes.status}`);
      assert.match(rangeRes.headers.get('content-range') || '', /^bytes 0-43\/\d+/);
      const rangeBuf = Buffer.from(await rangeRes.arrayBuffer());
      assert.equal(rangeBuf.length, 44);
      assert.equal(rangeBuf.subarray(0, 4).toString('ascii'), 'RIFF', 'WAV header must start with RIFF');
      assert.equal(rangeBuf.subarray(8, 12).toString('ascii'), 'WAVE', 'WAV header must contain WAVE');

      const badRangeRes = await fetch(`${base}/${clipPath}`, {
        headers: { Range: 'bytes=99999999-' }
      });
      assert.equal(badRangeRes.status, 416, `Out-of-bounds Range expected 416, got ${badRangeRes.status}`);

      // 3. Built-in server 403 block on sensitive paths (only strictly enforced when using built-in server)
      if (!runner.opts?.externalBaseUrl) {
        for (const blocked of ['/src/v6/core/01-schema-codecs.js', '/scripts/e2e_release/run.mjs', '/.git/HEAD', '/../package.json']) {
          const r = await fetch(`${base}${blocked}`);
          assert.equal(r.status, 403, `Expected 403 Forbidden for ${blocked}, got ${r.status}`);
        }
      }

      return { clipTested: clipPath, rangeStatus: 206 };
    }
  });

  for (const vp of ctx.viewports) {
    cases.push({
      id: `SMOKE-VP-${vp.key}`,
      tier: 'smoke',
      feature: 'E2E-02',
      requirement: 'Harness',
      name: `Edge CDP boot, layout, PNG screenshot & interaction at ${vp.key}`,
      async run(runner) {
        return runner.withIsolatedPage(async (page) => {
          await setViewport(page, vp);
          await page.goto('/index.html');
          const boot = await assertBooted(page);
          assert.equal(boot.swCtrl, false, `Expected SW bypass (swCtrl === false), got true at ${vp.key}`);
          assert.equal(boot.hasCore, 'object', 'window.BTCoreV6 missing');
          assert.equal(boot.hasStorage, 'object', 'window.BTStorage missing');

          await assertNoHorizontalOverflow(page, `smoke-${vp.key}`);
          await assertZeroCollapsed(page, `smoke-${vp.key}`);

          const leakCheck = await evalFn(page, () => {
            const txt = document.body ? document.body.innerText : '';
            return {
              hasNaN: /\bNaN\b/.test(txt),
              hasUndefined: /\bundefined\b/.test(txt)
            };
          });
          assert.equal(leakCheck.hasNaN, false, `Visible "NaN" text leak at ${vp.key}`);
          assert.equal(leakCheck.hasUndefined, false, `Visible "undefined" text leak at ${vp.key}`);

          const shot = await maybeScreenshot(runner, page, `smoke_${vp.key}.png`);

          const btn = await evalFn(page, () => {
            const candidates = Array.from(document.querySelectorAll('button, [data-dock], [role="tab"]'));
            for (const el of candidates) {
              let hidden = false;
              for (let cur = el; cur && cur.nodeType === 1; cur = cur.parentElement) {
                if (cur.hasAttribute('hidden')) { hidden = true; break; }
                const st = getComputedStyle(cur);
                if (st.display === 'none' || st.visibility === 'hidden') { hidden = true; break; }
              }
              if (hidden || el.disabled) continue;
              const r = el.getBoundingClientRect();
              if (r.width >= 20 && r.height >= 20 && r.right <= window.innerWidth + 1) {
                return {
                  x: r.left + r.width / 2,
                  y: r.top + r.height / 2,
                  label: (el.innerText || el.getAttribute('aria-label') || el.id || el.dataset?.dock || 'btn').trim()
                };
              }
            }
            return null;
          });
          assert.ok(btn, `No visible interactive button found to click at ${vp.key}`);
          await tapAt(page, btn.x, btn.y);
          await sleep(150);
          await assertNoHorizontalOverflow(page, `smoke-${vp.key}-postclick`);
          assertNoRuntimeErrors(page, `SMOKE-VP-${vp.key}`);

          return { swCtrl: boot.swCtrl, clicked: btn.label, screenshot: shot };
        });
      }
    });
  }

  cases.push({
    id: 'SMOKE-SVG-POINTER',
    tier: 'smoke',
    feature: 'E2E-03',
    requirement: 'Harness',
    name: 'SVG getBoundingClientRect() normalized drag/scrub coordinate accuracy under CSS scale',
    async run(runner) {
      return runner.withIsolatedPage(async (page) => {
        const vp = ctx.viewports.find((v) => v.width >= 800) || ALL_VIEWPORTS[0];
        await setViewport(page, vp);
        await page.goto('about:blank', { skipWaitBoot: true });
        await evalFn(page, () => {
          document.body.innerHTML = `
            <div style="transform:scale(1.5);transform-origin:top left;width:240px;padding:16px;">
              <svg id="smoke-scrub-svg" viewBox="0 0 200 40" style="width:200px;height:40px;display:block;touch-action:none;">
                <rect x="0" y="0" width="200" height="40" fill="#eee"/>
              </svg>
            </div>
          `;
          window.__smokeEvents = [];
          const svg = document.getElementById('smoke-scrub-svg');
          const record = (ev) => {
            const pt = ev.changedTouches ? ev.changedTouches[0] : ev;
            const r = svg.getBoundingClientRect();
            const normX = (pt.clientX - r.left) / r.width;
            window.__smokeEvents.push({ type: ev.type, normX: +normX.toFixed(3) });
          };
          svg.addEventListener('pointerdown', record);
          svg.addEventListener('pointerup', record);
          svg.addEventListener('mousedown', record);
          svg.addEventListener('click', record);
          svg.addEventListener('touchend', record);
        });
        await scrubSvgNormalized(page, '#smoke-scrub-svg', { x: 0.2, y: 0.5 }, { x: 0.8, y: 0.5 });
        const events = await evalFn(page, () => window.__smokeEvents);
        assert.ok(events.length >= 2, `Expected >=2 pointer events on scaled SVG, got ${events.length}`);
        const last = events[events.length - 1];
        assert.ok(last.normX >= 0.72 && last.normX <= 0.88, `Expected scaled SVG normX near 0.80, got ${last.normX}`);
        assertNoRuntimeErrors(page, 'SMOKE-SVG-POINTER');
        return { events };
      });
    }
  });

  cases.push({
    id: 'SMOKE-STORAGE-CODECS',
    tier: 'smoke',
    feature: 'E2E-04',
    requirement: 'Harness',
    name: 'BTStorage LS/IDB/3-CSV round-trip & BTBleCodecs safety gate baseline',
    async run(runner) {
      return runner.withIsolatedPage(async (page) => {
        await setViewport(page, ctx.viewports[0]);
        await page.goto('/index.html');
        await assertBooted(page);
        const storageRes = await verifyStorageAndCsvBaseline(page);
        const codecRes = await verifyXBloomCodecs(page);
        assertNoRuntimeErrors(page, 'SMOKE-STORAGE-CODECS');
        return { storage: storageRes, wholeOpcode: codecRes.whole[2], preGroundByte: codecRes.triggers[0][6] };
      });
    }
  });

  return cases;
}
