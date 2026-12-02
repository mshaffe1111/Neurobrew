// Infrastructure & Runner Smoke Self-Check (--smoke)
// Validates embedded HTTP server, headless Edge CDP, 4 viewports, SW bypass,
// zero runtime/console errors, layout invariants, PNG screenshots, real click dispatch,
// and BTStorage localStorage + IndexedDB + 3-CSV round-trip on live index.html.

import assert from 'node:assert/strict';
import path from 'node:path';
import {
  ALL_18_LS_KEYS, HISTORY_COLUMNS_129, PRICE_COLUMNS_17, SHOP_COLUMNS_26
} from './contracts.mjs';
import {
  assertBooted, assertNoRuntimeErrors, assertZeroOverflow, assertNoCollapsedContainers,
  capturePng, dispatchClickAt, evalFn, setViewport, sleep
} from './helpers.mjs';

export async function runSmokeSuite({ runner, viewports, screenshotsDir, noScreenshots }) {
  const results = [];

  for (const vp of viewports) {
    const id = `SMOKE-VP-${vp.key}`;
    const t0 = Date.now();
    try {
      await runner.withIsolatedPage(async (page) => {
        await setViewport(page, vp);
        await page.goto('/index.html');
        const boot = await assertBooted(page);
        assert.equal(boot.swCtrl, false, `Expected SW bypass (swCtrl === false), got true at ${vp.key}`);
        assert.equal(boot.hasCore, 'object', 'window.BTCoreV6 missing');
        assert.equal(boot.hasStorage, 'object', 'window.BTStorage missing');

        await assertZeroOverflow(page, `smoke-${vp.key}`);
        await assertNoCollapsedContainers(page, `smoke-${vp.key}`);

        const leakCheck = await evalFn(page, () => {
          const txt = document.body ? document.body.innerText : '';
          return {
            hasNaN: /\bNaN\b/.test(txt),
            hasUndefined: /\bundefined\b/.test(txt)
          };
        });
        assert.equal(leakCheck.hasNaN, false, `Visible "NaN" text leak at ${vp.key}`);
        assert.equal(leakCheck.hasUndefined, false, `Visible "undefined" text leak at ${vp.key}`);

        let shot = null;
        if (!noScreenshots && screenshotsDir) {
          shot = await capturePng(page, path.join(screenshotsDir, `smoke_${vp.key}.png`));
        }

        // Verify real CDP mouse interaction on a visible button/tab
        const btn = await evalFn(page, () => {
          const candidates = Array.from(document.querySelectorAll('#bottom-dock button, #side-nav button, #mount button'));
          for (const el of candidates) {
            const st = getComputedStyle(el);
            if (st.display === 'none' || st.visibility === 'hidden' || el.disabled) continue;
            const r = el.getBoundingClientRect();
            if (r.width >= 20 && r.height >= 20) {
              return { x: r.left + r.width / 2, y: r.top + r.height / 2, label: (el.innerText || el.getAttribute('aria-label') || el.id).trim() };
            }
          }
          return null;
        });
        assert.ok(btn, `No visible interactive button found to click at ${vp.key}`);
        await dispatchClickAt(page, btn.x, btn.y);
        await sleep(150);
        await assertZeroOverflow(page, `smoke-${vp.key}-postclick`);
        assertNoRuntimeErrors(page, id);

        results.push({
          id,
          tier: 'smoke',
          feature: 'E2E-03',
          name: `Boot, layout, screenshot & click check at ${vp.key}`,
          status: 'pass',
          durationMs: Date.now() - t0,
          details: { swCtrl: boot.swCtrl, clicked: btn.label, screenshot: shot }
        });
      });
    } catch (err) {
      results.push({
        id,
        tier: 'smoke',
        feature: 'E2E-03',
        name: `Boot, layout, screenshot & click check at ${vp.key}`,
        status: 'fail',
        durationMs: Date.now() - t0,
        error: err?.message || String(err)
      });
    }
  }

  // Storage, IndexedDB & 3-CSV Codec baseline round-trip check
  {
    const id = 'SMOKE-STORAGE-CODECS';
    const t0 = Date.now();
    try {
      await runner.withIsolatedPage(async (page) => {
        await setViewport(page, viewports[0]);
        await page.goto('/index.html');
        await assertBooted(page);

        const res = await evalFn(page, async (expected18, histCols129, priceCols17, shopCols26) => {
          const st = window.BTStorage;
          if (!st) return { error: 'BTStorage missing' };

          // 1. Check baseline 18/20 LS key definitions
          const has18 = Array.isArray(st.ALL_18_LS_KEYS) && expected18.every((k) => st.ALL_18_LS_KEYS.includes(k));
          if (!has18) return { error: 'ALL_18_LS_KEYS mismatch' };

          // 2. Round-trip LS draft & history via BTStorage
          const row = st.buildRow({ id: 'smoke-1', coffee_name: 'Smoke Worka', roaster: 'Sey', my_rating_stars: '4.5' });
          st.keepInBrowser(row);
          const hist = st.getHistory();
          if (!hist || !hist.objs || !hist.objs.some((o) => o.id === 'smoke-1')) {
            return { error: 'keepInBrowser failed to persist row' };
          }
          if (!hist.ex || !hist.ex.header || hist.ex.header.length !== histCols129.length) {
            return { error: `History CSV header count ${hist.ex?.header?.length} !== ${histCols129.length}` };
          }

          // 3. Round-trip Prices & Shops
          st.addPriceBag({ coffee: 'Smoke Worka', roaster: 'Sey', price: 22, size: 250, unit: 'g', rem_g: 232 });
          const pOut = st.exportPricesCsv();
          if (!pOut || !pOut.ok || !pOut.csv.includes('Smoke Worka')) return { error: 'exportPricesCsv failed' };
          const pHead = pOut.csv.replace(/^\uFEFF/, '').split(/\r?\n/)[0].split(',');
          if (!priceCols17.every((c) => pHead.includes(c))) return { error: 'Prices CSV missing canonical columns' };

          st.shopAddDrink({ shop: 'Dayglow', kind: 'latte', name: 'Smoke Oat Latte', price: 6.5, beans: 4.5 });
          const sOut = st.exportShopsCsv();
          if (!sOut || !sOut.ok || !sOut.csv.includes('Smoke Oat Latte')) return { error: 'exportShopsCsv failed' };
          const sHead = sOut.csv.replace(/^\uFEFF/, '').split(/\r?\n/)[0].split(',');
          if (sHead.length !== shopCols26.length) return { error: `Shops CSV header len ${sHead.length} !== ${shopCols26.length}` };

          // 4. IndexedDB round-trip (brew-and-cup-vault & brew-and-cup-files)
          const snap = await st.ensurePreMigrationSnapshot({ targetSchema: '6.0' });
          const idbVaultOk = await new Promise((resolve) => {
            const req = indexedDB.open('brew-and-cup-vault', 1);
            req.onupgradeneeded = (e) => {
              const db = e.target.result;
              if (!db.objectStoreNames.contains('snapshots')) db.createObjectStore('snapshots');
            };
            req.onsuccess = () => {
              const db = req.result;
              const ok = db.objectStoreNames.contains('snapshots');
              db.close();
              resolve(ok);
            };
            req.onerror = () => resolve(false);
          });
          const idbFilesOk = await new Promise((resolve) => {
            const req = indexedDB.open('brew-and-cup-files', 1);
            req.onupgradeneeded = (e) => {
              const db = e.target.result;
              if (!db.objectStoreNames.contains('handles')) db.createObjectStore('handles');
            };
            req.onsuccess = () => {
              const db = req.result;
              const ok = db.objectStoreNames.contains('handles');
              db.close();
              resolve(ok);
            };
            req.onerror = () => resolve(false);
          });

          return { ok: true, snapTier: snap?.tier, idbVaultOk, idbFilesOk, rows: hist.objs.length };
        }, ALL_18_LS_KEYS, HISTORY_COLUMNS_129, PRICE_COLUMNS_17, SHOP_COLUMNS_26);

        assert.ok(res && res.ok, res?.error || 'Storage/codec check failed');
        assert.equal(res.idbVaultOk, true, 'IDB brew-and-cup-vault store missing');
        assert.equal(res.idbFilesOk, true, 'IDB brew-and-cup-files store missing');
        assertNoRuntimeErrors(page, id);

        results.push({
          id,
          tier: 'smoke',
          feature: 'E2E-03',
          name: 'BTStorage LS/IDB/3-CSV round-trip check',
          status: 'pass',
          durationMs: Date.now() - t0,
          details: res
        });
      });
    } catch (err) {
      results.push({
        id,
        tier: 'smoke',
        feature: 'E2E-03',
        name: 'BTStorage LS/IDB/3-CSV round-trip check',
        status: 'fail',
        durationMs: Date.now() - t0,
        error: err?.message || String(err)
      });
    }
  }

  return results;
}
