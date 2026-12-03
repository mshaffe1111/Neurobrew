// Opaque-Box CDP Helpers, Locators, Layout & Visual Invariant Assertions
// Zero external dependencies — uses Node v26 built-ins + CDP session methods.

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  VIEWPORTS, STATIONS_6, V8_TABS_5, TRAIL_STEPS_6, BANNED_LEGACY_WIDGETS, EMOJI_REGEX, THEME_TOKENS
} from './contracts.mjs';

export function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

export async function waitFor(fn, { timeoutMs = 6000, intervalMs = 80, label = 'condition' } = {}) {
  const start = Date.now();
  let lastErr = null;
  while (Date.now() - start < timeoutMs) {
    try {
      const val = await fn();
      if (val) return val;
    } catch (e) {
      lastErr = e;
    }
    await sleep(intervalMs);
  }
  throw new Error(`Timed out after ${timeoutMs}ms waiting for ${label}${lastErr ? ': ' + lastErr.message : ''}`);
}

export async function setViewport(page, vp) {
  const spec = typeof vp === 'string' ? VIEWPORTS.find((x) => x.key === vp) : vp;
  assert.ok(spec, `Unknown viewport: ${vp}`);
  await page.send('Emulation.setDeviceMetricsOverride', {
    width: spec.width,
    height: spec.height,
    deviceScaleFactor: spec.deviceScaleFactor,
    mobile: spec.mobile
  });
  page._vp = spec;
  await sleep(120);
  return spec;
}

export async function evalJs(page, expr) {
  const res = await page.send('Runtime.evaluate', {
    expression: expr,
    returnByValue: true,
    awaitPromise: true
  });
  if (res.exceptionDetails) {
    const msg = res.exceptionDetails.exception?.description || res.exceptionDetails.text || 'Runtime.evaluate exception';
    throw new Error(`Page eval error: ${msg}`);
  }
  return res.result?.value;
}

export async function evalFn(page, fn, ...args) {
  const serialized = JSON.stringify(args);
  const expr = `(${fn.toString()})(...${serialized})`;
  return evalJs(page, expr);
}

export async function assertBooted(page) {
  const state = await evalFn(page, () => ({
    booted: Boolean(window.__btBooted),
    readyState: document.readyState,
    mountHtmlLen: (document.getElementById('mount')?.innerHTML || '').length,
    swCtrl: Boolean(navigator.serviceWorker && navigator.serviceWorker.controller),
    hasCore: typeof window.BTCoreV6,
    hasStorage: typeof window.BTStorage
  }));
  assert.equal(state.booted, true, `App did not set window.__btBooted = true (state: ${JSON.stringify(state)})`);
  assert.ok(state.mountHtmlLen > 0, '#mount rendered empty');
  return state;
}

export function assertNoRuntimeErrors(page, contextLabel = 'page') {
  assert.equal(
    page.exceptions.length,
    0,
    `${contextLabel}: Uncaught page exception(s): ${page.exceptions.map((e) => e.message).join(' | ')}`
  );
  assert.equal(
    page.consoleErrors.length,
    0,
    `${contextLabel}: Console error(s): ${page.consoleErrors.join(' | ')}`
  );
}

export async function capturePng(page, filePath) {
  if (!filePath) return null;
  const { data } = await page.send('Page.captureScreenshot', { format: 'png' });
  const buf = Buffer.from(data, 'base64');
  assert.ok(buf.length > 1000, `Screenshot too small (${buf.length} bytes) at ${filePath}`);
  assert.equal(buf[0], 0x89, 'Invalid PNG signature byte 0');
  assert.equal(buf[1], 0x50, 'Invalid PNG signature byte 1');
  assert.equal(buf[2], 0x4e, 'Invalid PNG signature byte 2');
  assert.equal(buf[3], 0x47, 'Invalid PNG signature byte 3');
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, buf);
  return { path: filePath, bytes: buf.length };
}

export async function dispatchClickAt(page, x, y) {
  await page.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
  await page.send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
  await page.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
  await sleep(120);
}

export async function clickSelector(page, selector) {
  const rect = await evalFn(page, (sel) => {
    const el = document.querySelector(sel);
    if (!el) return null;
    el.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
    const r = el.getBoundingClientRect();
    const st = getComputedStyle(el);
    if (st.display === 'none' || st.visibility === 'hidden' || r.width <= 0 || r.height <= 0) return { hidden: true };
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height };
  }, selector);
  assert.ok(rect && !rect.hidden, `Visible element not found for selector: ${selector}`);
  await dispatchClickAt(page, rect.x, rect.y);
  return rect;
}

export async function clickByText(page, textOrPattern, { rootSelector = 'body', tagSelector = 'button, a, [role="tab"], [role="button"], label, summary', exact = false } = {}) {
  const isRegex = textOrPattern instanceof RegExp;
  const patSrc = isRegex ? textOrPattern.source : String(textOrPattern);
  const patFlags = isRegex ? textOrPattern.flags : '';
  const hit = await evalFn(page, (rootSel, tagSel, src, flags, useRegex, exactMatch) => {
    const isVisNode = (node) => {
      for (let cur = node; cur && cur.nodeType === 1; cur = cur.parentElement) {
        if (cur.hasAttribute('hidden')) return false;
        const st = getComputedStyle(cur);
        if (st.display === 'none' || st.visibility === 'hidden') return false;
      }
      const r = node.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    };
    const parts = String(rootSel || 'body').split(',').map((s) => s.trim()).filter(Boolean);
    const candidateRoots = [];
    for (const p of parts) {
      for (const rNode of document.querySelectorAll(p)) {
        if (isVisNode(rNode) && !candidateRoots.includes(rNode)) candidateRoots.push(rNode);
      }
    }
    const roots = candidateRoots.length ? candidateRoots : [document.body];
    const re = useRegex ? new RegExp(src, flags) : null;
    const norm = (s) => String(s || '').replace(/\s+/g, ' ').trim();
    for (const root of roots) {
      const els = Array.from(root.querySelectorAll(tagSel));
      for (const el of els) {
        if (!isVisNode(el) || el.disabled) continue;
        const label = norm(el.getAttribute('aria-label') || el.innerText || el.textContent);
        const matched = useRegex
          ? re.test(label)
          : (exactMatch ? label.toLowerCase() === src.toLowerCase() : label.toLowerCase().includes(src.toLowerCase()));
        if (matched) {
          el.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
          const r2 = el.getBoundingClientRect();
          return { x: r2.left + r2.width / 2, y: r2.top + r2.height / 2, label };
        }
      }
    }
    return null;
  }, rootSelector, tagSelector, patSrc, patFlags, isRegex, exact);
  assert.ok(hit, `Visible interactive element matching ${textOrPattern} not found in ${rootSelector}`);
  await dispatchClickAt(page, hit.x, hit.y);
  return hit;
}

function serializeHint(hint) {
  const useRegex = hint instanceof RegExp;
  return {
    src: useRegex ? hint.source : String(hint),
    flags: useRegex ? hint.flags : '',
    useRegex
  };
}

export async function fillInput(page, selectorOrHint, value, { clear = true } = {}) {
  const h = serializeHint(selectorOrHint);
  const info = await evalFn(page, (src, flags, useRegex) => {
    const clean = (s) => String(s || '').replace(/\s+/g, ' ').trim();
    const re = useRegex ? new RegExp(src, flags) : null;
    const isVis = (node) => {
      for (let cur = node; cur && cur.nodeType === 1; cur = cur.parentElement) {
        if (cur.hasAttribute('hidden')) return false;
        const st = getComputedStyle(cur);
        if (st.display === 'none' || st.visibility === 'hidden') return false;
      }
      return true;
    };
    let el = null;
    if (!useRegex) {
      try { el = document.querySelector(src); } catch {}
      if (el && !isVis(el)) el = null;
    }
    if (!el) {
      const inputs = Array.from(document.querySelectorAll('input, textarea'));
      const target = clean(src).toLowerCase();
      for (const inp of inputs) {
        if (!isVis(inp)) continue;
        const lbl = inp.id ? document.querySelector(`label[for="${inp.id}"]`) : inp.closest('label');
        const rawTxt = clean([
          inp.getAttribute('aria-label'),
          inp.getAttribute('placeholder'),
          inp.getAttribute('name'),
          lbl?.textContent
        ].filter(Boolean).join(' '));
        const matched = useRegex ? re.test(rawTxt) : rawTxt.toLowerCase().includes(target);
        if (matched) { el = inp; break; }
      }
    }
    if (!el) return null;
    el.scrollIntoView({ block: 'center', behavior: 'instant' });
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, tag: el.tagName, id: el.id || '', val: el.value };
  }, h.src, h.flags, h.useRegex);
  assert.ok(info, `Input matching "${selectorOrHint}" not found`);
  await dispatchClickAt(page, info.x, info.y);
  if (clear) {
    await evalFn(page, (src, flags, useRegex) => {
      const clean = (s) => String(s || '').replace(/\s+/g, ' ').trim();
      const re = useRegex ? new RegExp(src, flags) : null;
      const isVis = (node) => {
        for (let cur = node; cur && cur.nodeType === 1; cur = cur.parentElement) {
          if (cur.hasAttribute('hidden')) return false;
          const st = getComputedStyle(cur);
          if (st.display === 'none' || st.visibility === 'hidden') return false;
        }
        return true;
      };
      let el = null;
      if (!useRegex) {
        try { el = document.querySelector(src); } catch {}
        if (el && !isVis(el)) el = null;
      }
      if (!el) {
        const target = clean(src).toLowerCase();
        for (const inp of document.querySelectorAll('input, textarea')) {
          if (!isVis(inp)) continue;
          const lbl = inp.id ? document.querySelector(`label[for="${inp.id}"]`) : inp.closest('label');
          const rawTxt = clean([
            inp.getAttribute('aria-label'),
            inp.getAttribute('placeholder'),
            inp.getAttribute('name'),
            lbl?.textContent
          ].filter(Boolean).join(' '));
          const matched = useRegex ? re.test(rawTxt) : rawTxt.toLowerCase().includes(target);
          if (matched) { el = inp; break; }
        }
      }
      if (el) {
        el.focus();
        el.value = '';
        el.dispatchEvent(new Event('input', { bubbles: true }));
      }
    }, h.src, h.flags, h.useRegex);
  }
  if (value !== '') {
    await page.send('Input.insertText', { text: String(value) });
    await evalFn(page, (src, flags, useRegex) => {
      const clean = (s) => String(s || '').replace(/\s+/g, ' ').trim();
      const re = useRegex ? new RegExp(src, flags) : null;
      const isVis = (node) => {
        for (let cur = node; cur && cur.nodeType === 1; cur = cur.parentElement) {
          if (cur.hasAttribute('hidden')) return false;
          const st = getComputedStyle(cur);
          if (st.display === 'none' || st.visibility === 'hidden') return false;
        }
        return true;
      };
      let el = null;
      if (!useRegex) {
        try { el = document.querySelector(src); } catch {}
        if (el && !isVis(el)) el = null;
      }
      if (!el) {
        const target = clean(src).toLowerCase();
        for (const inp of document.querySelectorAll('input, textarea')) {
          if (!isVis(inp)) continue;
          const lbl = inp.id ? document.querySelector(`label[for="${inp.id}"]`) : inp.closest('label');
          const rawTxt = clean([
            inp.getAttribute('aria-label'),
            inp.getAttribute('placeholder'),
            inp.getAttribute('name'),
            lbl?.textContent
          ].filter(Boolean).join(' '));
          const matched = useRegex ? re.test(rawTxt) : rawTxt.toLowerCase().includes(target);
          if (matched) { el = inp; break; }
        }
      }
      if (!el && document.activeElement && (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA')) {
        el = document.activeElement;
      }
      if (el) {
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
      }
    }, h.src, h.flags, h.useRegex);
  }
  await sleep(80);
}

export async function selectOption(page, selectorOrHint, valueOrLabel) {
  const h = serializeHint(selectorOrHint);
  const v = serializeHint(valueOrLabel);
  const ok = await evalFn(page, (hSrc, hFlags, hUseRe, vSrc, vFlags, vUseRe) => {
    const clean = (s) => String(s || '').replace(/\s+/g, ' ').trim();
    const hRe = hUseRe ? new RegExp(hSrc, hFlags) : null;
    const vRe = vUseRe ? new RegExp(vSrc, vFlags) : null;
    const isVis = (node) => {
      for (let cur = node; cur && cur.nodeType === 1; cur = cur.parentElement) {
        if (cur.hasAttribute('hidden') || cur.inert || cur.hasAttribute('inert')) return false;
        const st = getComputedStyle(cur);
        if (st.display === 'none' || st.visibility === 'hidden') return false;
      }
      return true;
    };
    const vTarget = clean(vSrc).toLowerCase();
    const pickTwoPass = (nodes) => {
      if (vUseRe) {
        return nodes.find((b) => {
          const titleTxt = clean(b.querySelector('.bt-stamp-opt-lbl, .bt-drawer-option-title')?.textContent);
          const fullTxt = clean(b.innerText || b.getAttribute('aria-label') || b.dataset?.value || b.getAttribute('data-stamp-val') || '');
          const dataVal = clean(b.dataset?.value || b.getAttribute('data-stamp-val') || '');
          return (titleTxt && vRe.test(titleTxt)) || vRe.test(fullTxt) || (dataVal && vRe.test(dataVal));
        }) || null;
      }
      // Pass 1: Exact match on label/title, full text, aria-label, or data value
      const exact = nodes.find((b) => {
        const cands = [
          clean(b.querySelector('.bt-stamp-opt-lbl, .bt-drawer-option-title')?.textContent),
          clean(b.innerText),
          clean(b.getAttribute('aria-label')),
          clean(b.dataset?.value || b.getAttribute('data-stamp-val'))
        ].filter(Boolean);
        return cands.some((c) => c.toLowerCase() === vTarget);
      });
      if (exact) return exact;
      // Pass 2: Substring fallback only if Pass 1 finds nothing
      return nodes.find((b) => {
        const t = clean(b.innerText || b.getAttribute('aria-label') || b.dataset?.value || b.getAttribute('data-stamp-val') || '');
        return t.toLowerCase().includes(vTarget);
      }) || null;
    };

    let sel = null;
    let tactileTarget = null;
    if (!hUseRe) {
      try { sel = document.querySelector(hSrc); } catch {}
      if (sel && !isVis(sel)) sel = null;
      if (sel && sel.tagName !== 'SELECT') {
        tactileTarget = sel;
        sel = null;
      }
    }
    if (!sel && !tactileTarget) {
      const hTarget = clean(hSrc).toLowerCase();
      for (const s of document.querySelectorAll('select')) {
        if (!isVis(s)) continue;
        const lbl = s.id ? document.querySelector(`label[for="${s.id}"]`) : s.closest('label');
        const rawTxt = clean([s.getAttribute('aria-label'), s.getAttribute('name'), lbl?.textContent].filter(Boolean).join(' '));
        const matched = hUseRe ? hRe.test(rawTxt) : rawTxt.toLowerCase().includes(hTarget);
        if (matched) { sel = s; break; }
      }
    }
    if (!sel) {
      // Fallback for BTTactile drawer pickers and stamp selectors (zero native <select>)
      const hTarget = clean(hSrc).toLowerCase();
      const matchHint = (txt) => (hUseRe ? hRe.test(txt) : txt.toLowerCase().includes(hTarget));

      const tryDrawerTarget = (node) => {
        const isTrig = node.matches('.bt-drawer-trigger, .bt-drawer-picker-trigger, [data-tactile-picker], button[aria-haspopup="listbox"]');
        const wrap = node.closest('.bt-drawer-picker, .bt-field, .field') || (node.matches('.bt-drawer-picker') ? node : node.parentElement);
        const trig = isTrig
          ? node
          : node.querySelector('.bt-drawer-trigger, .bt-drawer-picker-trigger, [data-tactile-picker], button[aria-haspopup="listbox"]');
        if (!trig || !isVis(trig)) return null;
        const openInline = wrap?.querySelector('.bt-drawer-inline-panel:not([hidden])');
        if (!openInline || trig.getAttribute('aria-expanded') !== 'true') {
          trig.click();
        }
        const pickerRoot = trig.closest('.bt-drawer-picker') || wrap;
        const allPickers = Array.from(document.querySelectorAll('.bt-drawer-picker'));
        const pickerIdx = pickerRoot ? allPickers.indexOf(pickerRoot) : -1;
        return {
          found: true,
          matched: false,
          needsDrawerPick: true,
          pickerId: pickerRoot?.id || '',
          pickerIdx
        };
      };

      const tryStampGroup = (grp) => {
        const btns = Array.from(grp.querySelectorAll('button, [role="radio"]')).filter(isVis);
        const btn = pickTwoPass(btns);
        if (btn) {
          btn.click();
          return { found: true, matched: true, tactile: 'stamp', text: clean(btn.innerText) };
        }
        return { found: true, matched: false, available: btns.slice(0, 10).map((b) => clean(b.innerText)) };
      };

      // 0) If a CSS selector resolved directly to a non-SELECT tactile control, route to it directly
      if (tactileTarget) {
        if (tactileTarget.matches('.bt-drawer-picker, .bt-drawer-trigger, .bt-drawer-picker-trigger, [data-tactile-picker], button[aria-haspopup="listbox"]')) {
          const res = tryDrawerTarget(tactileTarget);
          if (res) return res;
        }
        if (tactileTarget.matches('.bt-stamp-selector, .bt-stamp-group, [role="radiogroup"], .bt-tactile-group')) {
          return tryStampGroup(tactileTarget);
        }
        const nestedDrawer = tactileTarget.querySelector('.bt-drawer-picker, .bt-drawer-trigger, .bt-drawer-picker-trigger, [data-tactile-picker], button[aria-haspopup="listbox"]');
        if (nestedDrawer && isVis(nestedDrawer)) {
          const res = tryDrawerTarget(nestedDrawer);
          if (res) return res;
        }
        const nestedStamp = tactileTarget.querySelector('.bt-stamp-selector, .bt-stamp-group, [role="radiogroup"], .bt-tactile-group');
        if (nestedStamp && isVis(nestedStamp)) {
          return tryStampGroup(nestedStamp);
        }
        if (tactileTarget.querySelector('button, [role="radio"]')) {
          return tryStampGroup(tactileTarget);
        }
      }

      // 1) Try stamp/pill groups by hint
      const groups = Array.from(document.querySelectorAll('.bt-stamp-selector, .bt-stamp-group, [role="radiogroup"], .bt-tactile-group')).filter(isVis);
      for (const grp of groups) {
        const grpTxt = clean([grp.getAttribute('aria-label'), grp.id, grp.previousElementSibling?.textContent].filter(Boolean).join(' '));
        if (!matchHint(grpTxt)) continue;
        const res = tryStampGroup(grp);
        if (res.matched) return res;
      }

      // 2) Try drawer picker triggers by hint
      const triggers = Array.from(document.querySelectorAll('.bt-drawer-trigger, .bt-drawer-picker-trigger, [data-tactile-picker], button[aria-haspopup="listbox"]')).filter(isVis);
      for (const trig of triggers) {
        const wrap = trig.closest('.bt-drawer-picker, .bt-field, .field') || trig.parentElement;
        const trigTxt = clean([
          trig.id, wrap?.id, trig.getAttribute('aria-label'), trig.innerText,
          wrap?.querySelector('label, .bt-label, .bt-drawer-label')?.textContent
        ].filter(Boolean).join(' '));
        if (!matchHint(trigTxt)) continue;
        const res = tryDrawerTarget(trig);
        if (res) return res;
      }
      return { found: false };
    }
    const allOpts = Array.from(sel.options);
    let opt = null;
    if (vUseRe) {
      opt = allOpts.find((o) => vRe.test(clean(o.value)) || vRe.test(clean(o.textContent)));
    } else {
      opt = allOpts.find((o) => clean(o.value).toLowerCase() === vTarget || clean(o.textContent).toLowerCase() === vTarget)
        || allOpts.find((o) => clean(o.textContent).toLowerCase().includes(vTarget));
    }
    if (!opt) return { found: true, matched: false, available: allOpts.slice(0, 10).map((o) => o.value) };
    sel.value = opt.value;
    sel.dispatchEvent(new Event('input', { bubbles: true }));
    sel.dispatchEvent(new Event('change', { bubbles: true }));
    return { found: true, matched: true, value: sel.value, text: opt.textContent };
  }, h.src, h.flags, h.useRegex, v.src, v.flags, v.useRegex);
  if (ok?.needsDrawerPick) {
    await sleep(140);
    const picked = await evalFn(page, (vSrc, vFlags, vUseRe, pickerId, pickerIdx) => {
      const clean = (s) => String(s || '').replace(/\s+/g, ' ').trim();
      const vRe = vUseRe ? new RegExp(vSrc, vFlags) : null;
      const vTarget = clean(vSrc).toLowerCase();
      const isVis = (node) => {
        for (let cur = node; cur && cur.nodeType === 1; cur = cur.parentElement) {
          if (cur.hasAttribute('hidden') || cur.inert || cur.hasAttribute('inert')) return false;
          const st = getComputedStyle(cur);
          if (st.display === 'none' || st.visibility === 'hidden') return false;
        }
        return true;
      };
      const isOptionBtn = (b) => isVis(b)
        && !b.classList.contains('bt-drawer-trigger')
        && !b.classList.contains('bt-drawer-picker-trigger')
        && !b.classList.contains('bt-sheet-close');

      let opts = [];
      const pickerEl = (pickerId ? document.getElementById(pickerId) : null)
        || (typeof pickerIdx === 'number' && pickerIdx >= 0 ? document.querySelectorAll('.bt-drawer-picker')[pickerIdx] : null);
      const inlinePanel = pickerEl ? pickerEl.querySelector('.bt-drawer-inline-panel:not([hidden])') : null;
      if (inlinePanel && isVis(inlinePanel)) {
        opts = Array.from(inlinePanel.querySelectorAll('.bt-drawer-option, .bt-drawer-option-row, [role="option"], button')).filter(isOptionBtn);
      }
      if (!opts.length) {
        opts = Array.from(document.querySelectorAll(
          '#sheet .bt-drawer-inline-panel:not([hidden]) .bt-drawer-option-row, ' +
          '#sheet .bt-drawer-sheet-wrap .bt-drawer-option-row, ' +
          '#sheet .bt-drawer-option, ' +
          '.bt-drawer-option, .bt-drawer-option-row, .bt-drawer-panel button'
        )).filter(isOptionBtn);
      }

      let hit = null;
      if (vUseRe) {
        hit = opts.find((b) => {
          const titleTxt = clean(b.querySelector('.bt-drawer-option-title')?.textContent);
          const fullTxt = clean(b.innerText || b.getAttribute('aria-label') || b.dataset?.value || '');
          return (titleTxt && vRe.test(titleTxt)) || vRe.test(fullTxt);
        }) || null;
      } else {
        hit = opts.find((b) => {
          const cands = [
            clean(b.querySelector('.bt-drawer-option-title')?.textContent),
            clean(b.innerText),
            clean(b.getAttribute('aria-label')),
            clean(b.dataset?.value)
          ].filter(Boolean);
          return cands.some((c) => c.toLowerCase() === vTarget);
        }) || opts.find((b) => {
          const t = clean(b.innerText || b.getAttribute('aria-label') || b.dataset?.value || '');
          return t.toLowerCase().includes(vTarget);
        }) || null;
      }
      if (!hit) return { matched: false, available: opts.slice(0, 10).map((b) => clean(b.innerText)) };
      hit.click();
      return { matched: true, text: clean(hit.innerText) };
    }, v.src, v.flags, v.useRegex, ok.pickerId || '', ok.pickerIdx ?? -1);
    assert.ok(picked?.matched, `Option "${valueOrLabel}" not found in tactile picker "${selectorOrHint}" (sample: ${JSON.stringify(picked?.available)})`);
    await sleep(120);
    return picked;
  }
  assert.ok(ok?.found, `Select/tactile control "${selectorOrHint}" not found`);
  assert.ok(ok?.matched, `Option "${valueOrLabel}" not found in "${selectorOrHint}" (sample: ${JSON.stringify(ok.available)})`);
  await sleep(100);
  return ok;
}

export async function assertZeroOverflow(page, label = 'viewport') {
  const expectedWidth = page._vp?.width || null;
  const isMobileVp = Boolean(page._vp?.mobile);
  const m = await evalFn(page, (expW) => {
    const iw = window.innerWidth;
    const cw = document.documentElement.clientWidth;
    const sw = document.documentElement.scrollWidth;
    const bw = document.body ? document.body.scrollWidth : 0;
    const mount = document.getElementById('mount');
    const mountSw = mount ? mount.scrollWidth : 0;
    const mountCw = mount ? mount.clientWidth : cw;
    const mountOverflowX = mount ? getComputedStyle(mount).overflowX : '';
    const mountScrollableX = mountOverflowX === 'auto' || mountOverflowX === 'scroll';

    const hasHiddenAncestor = (el) => {
      for (let cur = el; cur && cur.nodeType === 1; cur = cur.parentElement) {
        if (cur.hasAttribute('hidden') || cur.getAttribute('aria-hidden') === 'true') return true;
        const st = getComputedStyle(cur);
        if (st.display === 'none' || st.visibility === 'hidden') return true;
      }
      return false;
    };

    const insideHorizontalScroller = (el) => {
      for (let cur = el.parentElement; cur && cur.nodeType === 1 && cur !== document.documentElement; cur = cur.parentElement) {
        const ox = getComputedStyle(cur).overflowX;
        if (ox === 'auto' || ox === 'scroll') {
          const cr = cur.getBoundingClientRect();
          if (cr.right <= cw + 1 && cr.left >= -1) return true;
        }
      }
      return false;
    };

    const overflowEls = [];
    if (document.body) {
      for (const el of document.body.querySelectorAll('*')) {
        if (el.id === 'bt-svg-defs' || el.closest('#bt-svg-defs')) continue;
        if (hasHiddenAncestor(el)) continue;
        const r = el.getBoundingClientRect();
        if (r.width <= 0 || r.height <= 0) continue;
        if (insideHorizontalScroller(el)) continue;
        if (r.right > cw + 1 || r.left < -1) {
          overflowEls.push(
            `${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}(left=${Math.round(r.left)},right=${Math.round(r.right)},cw=${cw})`
          );
          if (overflowEls.length >= 10) break;
        }
      }
    }

    return { expW, iw, cw, sw, bw, mountSw, mountCw, mountScrollableX, overflowEls };
  }, expectedWidth);

  if (expectedWidth) {
    assert.ok(
      m.iw <= expectedWidth + 1 && m.cw <= expectedWidth + 1,
      `${label}: mobile shrink-to-fit / viewport width overflow (innerWidth=${m.iw}, clientWidth=${m.cw}, expected=${expectedWidth})`
    );
  }
  if (isMobileVp || !expectedWidth) {
    assert.ok(m.iw <= m.cw + 1, `${label}: innerWidth (${m.iw}) > clientWidth (${m.cw})`);
  }
  assert.ok(m.sw <= m.cw + 1, `${label}: horizontal overflow detected (scrollWidth=${m.sw} > clientWidth=${m.cw})`);
  assert.ok(m.bw <= m.cw + 1, `${label}: body scrollWidth overflow (bodyScrollWidth=${m.bw} > clientWidth=${m.cw})`);
  if (!m.mountScrollableX) {
    assert.ok(
      m.mountSw <= Math.max(m.cw, m.mountCw) + 1,
      `${label}: #mount scrollWidth overflow (mountScrollWidth=${m.mountSw} > clientWidth=${m.cw})`
    );
  }
  assert.equal(
    m.overflowEls.length,
    0,
    `${label}: descendant element(s) overflow viewport (${m.overflowEls.join(', ')})`
  );
  return m;
}

export async function assertNoCollapsedContainers(page, label = 'screen') {
  const collapsed = await evalFn(page, () => {
    const isVis = (node) => {
      for (let cur = node; cur && cur.nodeType === 1; cur = cur.parentElement) {
        if (cur.hasAttribute('hidden') || cur.getAttribute('aria-hidden') === 'true') return false;
        const st = getComputedStyle(cur);
        if (st.display === 'none' || st.visibility === 'hidden') return false;
      }
      return true;
    };
    const bad = [];
    const sels = '#mount > *, #mount button, #mount a, #mount input:not([type="hidden"]), #mount select, #mount textarea, #mount [role="button"], #mount [role="tab"], #mount svg, #bottom-dock button, #bottom-dock a, #studio-top-bar button, .bt-bar-hero-topbar button, main section, main article, .bt-card, .bt-step-card, svg.bt-chart';
    for (const el of document.querySelectorAll(sels)) {
      if (el.id === 'bt-svg-defs' || el.closest('#bt-svg-defs')) continue;
      if (!isVis(el)) continue;
      const r = el.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) {
        bad.push(`${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}${el.className ? '.' + String(el.className).split(/\s+/)[0] : ''}`);
      }
    }
    return bad;
  });
  assert.equal(collapsed.length, 0, `${label}: 0px collapsed visible container(s): ${collapsed.join(', ')}`);
}

export async function assertTouchTargets(page, minPx = 44, label = 'mobile') {
  const small = await evalFn(page, (min) => {
    const isVis = (node) => {
      for (let cur = node; cur && cur.nodeType === 1; cur = cur.parentElement) {
        if (cur.hasAttribute('hidden')) return false;
        const st = getComputedStyle(cur);
        if (st.display === 'none' || st.visibility === 'hidden') return false;
      }
      return true;
    };
    const out = [];
    const navButtons = document.querySelectorAll('#bottom-dock button, #bottom-dock a, nav[aria-label*="Tab"] button, .bt-primary-cta, button.bt-cta');
    for (const el of navButtons) {
      if (!isVis(el)) continue;
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      if (r.height < min || r.width < min) {
        out.push(`${(el.innerText || el.getAttribute('aria-label') || el.id || el.tagName).trim().slice(0, 24)} (${Math.round(r.width)}x${Math.round(r.height)})`);
      }
    }
    return out;
  }, minPx);
  assert.equal(small.length, 0, `${label}: Interactive target(s) below ${minPx}px: ${small.join(', ')}`);
}

export async function assertTypography(page, { minBodyPx = 14, minLabelPx = 12 } = {}) {
  const typo = await evalFn(page, () => {
    const bodyPx = parseFloat(getComputedStyle(document.body).fontSize) || 0;
    const tinyLabels = [];
    for (const el of document.querySelectorAll('svg text, .bt-chart-label, .bt-axis-label, .bt-flavor-label')) {
      const st = getComputedStyle(el);
      if (st.display === 'none' || st.visibility === 'hidden') continue;
      const fs = parseFloat(st.fontSize) || 0;
      if (fs > 0 && fs < 12) tinyLabels.push(`${el.textContent?.trim().slice(0, 20)} (${fs}px)`);
    }
    return { bodyPx, tinyLabels };
  });
  assert.ok(typo.bodyPx >= minBodyPx, `Body font size ${typo.bodyPx}px < ${minBodyPx}px`);
  assert.equal(typo.tinyLabels.length, 0, `Labels below ${minLabelPx}px: ${typo.tinyLabels.join(', ')}`);
}

export async function assertNoEmojisInDom(page) {
  const hits = await evalFn(page, () => {
    const text = document.body ? document.body.innerText : '';
    const m = text.match(/[\u2600-\u27BF]|[\uD83C-\uDBFF][\uDC00-\uDFFF]|\uFE0F/g);
    return m ? Array.from(new Set(m)).slice(0, 10) : [];
  });
  assert.equal(hits.length, 0, `Raw Unicode emoji(s) found in rendered DOM: ${JSON.stringify(hits)}`);
}

export async function assertZeroAlphaHalos(page) {
  const issues = await evalFn(page, async () => {
    const bad = [];
    const imgs = Array.from(document.querySelectorAll('img'));
    for (const img of imgs) {
      const st = getComputedStyle(img);
      if (st.display === 'none' || st.visibility === 'hidden') continue;
      if (!img.complete || img.naturalWidth === 0) {
        bad.push(`broken image: ${img.src}`);
        continue;
      }
      if (/\.png(\?|$)/i.test(img.src) || img.src.startsWith('data:image/png')) {
        try {
          const c = document.createElement('canvas');
          c.width = img.naturalWidth;
          c.height = img.naturalHeight;
          const ctx = c.getContext('2d');
          ctx.drawImage(img, 0, 0);
          const corners = [
            ctx.getImageData(0, 0, 1, 1).data[3],
            ctx.getImageData(c.width - 1, 0, 1, 1).data[3],
            ctx.getImageData(0, c.height - 1, 1, 1).data[3],
            ctx.getImageData(c.width - 1, c.height - 1, 1, 1).data[3]
          ];
          if (corners.some((a) => a > 0)) {
            bad.push(`opaque matte border alpha=${JSON.stringify(corners)} on ${img.src.slice(0, 60)}`);
          }
        } catch (err) {
          bad.push(`canvas pixel read failed on ${img.src.slice(0, 80)}: ${err?.message || String(err)}`);
        }
      }
    }
    return bad;
  });
  assert.equal(issues.length, 0, `Alpha halo / broken image issues: ${issues.join('; ')}`);
}

export async function assertNoBannedLegacyWidgets(page) {
  const found = await evalFn(page, (banned) => {
    const hits = [];
    for (const token of banned) {
      if (typeof window[token] !== 'undefined') hits.push(`global:${token}`);
      if (document.getElementById(token)) hits.push(`#${token}`);
      if (document.querySelector(`.${token}`)) hits.push(`.${token}`);
    }
    return hits;
  }, BANNED_LEGACY_WIDGETS);
  assert.equal(found.length, 0, `Banned legacy v7.6 widget(s)/chrome still present: ${found.join(', ')}`);
}

export async function assertV8ShellPresent(page) {
  const snap = await evalFn(page, () => {
    const dock = document.getElementById('bottom-dock') || document.querySelector('nav[aria-label*="Primary"]');
    const dockBtns = dock ? Array.from(dock.querySelectorAll('button, a')).filter((el) => getComputedStyle(el).display !== 'none') : [];
    const tabLabels = dockBtns.map((el) => (el.innerText || el.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim());
    const studioBar = document.getElementById('studio-top-bar');
    const barHeroTop = document.querySelector('.bt-bar-hero-topbar');
    const hasOldLens = Boolean(document.getElementById('top-lens-seg'));
    const hasOldAside = Boolean(document.getElementById('studio-aside'));
    const hasOldCtaShelf = Boolean(document.getElementById('cta-shelf'));
    const hasOldDetailPane = Boolean(document.getElementById('detail-pane'));
    const topText = ((studioBar || barHeroTop)?.innerText || '').replace(/\s+/g, ' ').trim();
    const activeLensBtn = document.querySelector('#studio-top-bar [data-mlens][aria-pressed="true"]');
    const lvl = window.BTScienceLens && typeof window.BTScienceLens.level === 'function' ? window.BTScienceLens.level() : '';
    const diffBadge = activeLensBtn
      ? activeLensBtn.innerText.trim()
      : (lvl === 'starter' || lvl === 'simple' || lvl === 'beginner' ? 'Beginner' : (lvl === 'scientist' || lvl === 'lab' || lvl === 'expert' ? 'Expert' : 'Moderate'));
    return {
      tabCount: dockBtns.length,
      tabLabels,
      hasOldLens,
      hasOldAside,
      hasOldCtaShelf,
      hasOldDetailPane,
      topText,
      diffBadge
    };
  });

  assert.equal(snap.hasOldLens, false, 'v8.1 top bar must NOT contain #top-lens-seg (Start|Comfy|Sci)');
  assert.equal(snap.hasOldAside, false, 'v8.1 shell must NOT contain #studio-aside clutter');
  assert.equal(snap.hasOldCtaShelf, false, 'v8.1 shell must NOT contain #cta-shelf');
  assert.equal(snap.hasOldDetailPane, false, 'v8.1 shell must NOT contain #detail-pane');
  assert.equal(snap.tabCount, 6, `Expected 6 bottom stations (Bar | Beans | Gear | Pour | Timer | Taste), got ${snap.tabCount}: ${JSON.stringify(snap.tabLabels)}`);
  for (const t of STATIONS_6) {
    const matched = snap.tabLabels.some((lbl) => t.labels.some((exp) => lbl.toLowerCase().includes(exp.toLowerCase())));
    assert.ok(matched, `Missing v8.1 bottom station "${t.labels.join(' / ')}" in ${JSON.stringify(snap.tabLabels)}`);
  }
  assert.ok(snap.diffBadge, `Top bar / lens missing Difficulty/Lens indicator; topText="${snap.topText}"`);
  return snap;
}

export async function navigateV8Tab(page, tabKey) {
  await assertV8ShellPresent(page);
  const k = String(tabKey || '').toLowerCase();
  const dockKey = k === 'brew' ? 'beans' : k;
  const stationSpec = STATIONS_6.find((t) => t.key === dockKey);
  if (stationSpec) {
    await clickByText(page, new RegExp(stationSpec.labels.map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'i'), {
      rootSelector: '#bottom-dock, nav[aria-label*="Primary"]',
      tagSelector: 'button, a, [role="tab"]'
    });
    await sleep(150);
    return;
  }
  const tabSpec = V8_TABS_5.find((t) => t.key === k);
  assert.ok(tabSpec, `Unknown tabKey: ${tabKey}`);
  await evalFn(page, (tk) => {
    if (window.BTShell && typeof window.BTShell.switchTab === 'function') {
      window.BTShell.switchTab(tk);
    }
  }, k);
  await sleep(150);
}

export async function assertBrewStep(page, stepNum) {
  const stepSpec = TRAIL_STEPS_6.find((s) => s.num === stepNum);
  assert.ok(stepSpec, `Invalid brew step: ${stepNum}`);
  const info = await evalFn(page, (num, label) => {
    const body = (document.body.innerText || '').replace(/\s+/g, ' ');
    const activeTrail = document.querySelector('[aria-current="step"], .bt-trail-step.is-active, .bt-step-active, [data-step-active="true"]');
    const activeText = activeTrail ? activeTrail.innerText.replace(/\s+/g, ' ').trim() : '';
    const hasHeading = new RegExp(`(?:^|\\s)${num}\\.\\s*${label}|${label}`, 'i').test(activeText || body);
    return { activeText, hasHeading, bodySample: body.slice(0, 240) };
  }, stepSpec.num, stepSpec.label);
  assert.ok(info.hasHeading, `Expected Brew Step ${stepNum} (${stepSpec.label}); active="${info.activeText}" sample="${info.bodySample}"`);
  return info;
}

export async function seedLocalStorage(page, entries) {
  await evalFn(page, (map) => {
    localStorage.clear();
    for (const [k, v] of Object.entries(map)) {
      localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
    }
  }, entries);
}

export async function readLocalStorage(page, keys) {
  return evalFn(page, (ks) => {
    const out = {};
    for (const k of ks) out[k] = localStorage.getItem(k);
    return out;
  }, keys);
}

export function hexToRgb(hex) {
  const h = hex.replace('#', '');
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16)
  ];
}

export function parseCssRgb(str) {
  const m = /rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(String(str || ''));
  return m ? [+m[1], +m[2], +m[3]] : null;
}

export function relativeLuminance([r, g, b]) {
  const f = (c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

export function contrastRatio(rgbA, rgbB) {
  const l1 = relativeLuminance(rgbA);
  const l2 = relativeLuminance(rgbB);
  const hi = Math.max(l1, l2), lo = Math.min(l1, l2);
  return (hi + 0.05) / (lo + 0.05);
}

export async function readVisibleBodyText(page) {
  return evalFn(page, () => (document.body ? document.body.innerText : '').replace(/\s+/g, ' ').trim());
}

export async function assertZeroNaNLeaks(page, label = 'screen') {
  const txt = await readVisibleBodyText(page);
  assert.equal(/\bNaN\b/.test(txt), false, `${label}: visible NaN detected`);
  assert.equal(/\bundefined\b/.test(txt), false, `${label}: visible undefined detected`);
}

export async function assertHudSymmetry(page, label = 'hud') {
  const delta = await evalFn(page, () => {
    const nav = document.getElementById('bottom-dock');
    if (!nav) return { missing: true };
    const btns = Array.from(nav.querySelectorAll('button, a')).filter((el) => getComputedStyle(el).display !== 'none');
    if (btns.length < 2) return { missing: true };
    const widths = btns.map((b) => b.getBoundingClientRect().width);
    const maxW = Math.max(...widths), minW = Math.min(...widths);
    const truncated = btns.filter((b) => b.scrollWidth > b.clientWidth + 1).map((b) => b.innerText.trim());
    return { deltaPx: Math.round((maxW - minW) * 10) / 10, truncated };
  });
  assert.ok(!delta.missing, `${label}: bottom navigation missing`);
  assert.ok(delta.deltaPx <= 2, `${label}: HUD tab symmetry delta ${delta.deltaPx}px > 2px`);
  assert.equal(delta.truncated.length, 0, `${label}: truncated nav label(s): ${delta.truncated.join(', ')}`);
}

export async function bootV8(page, vp = VIEWPORTS[0], seedLs = null) {
  await setViewport(page, vp);
  await page.goto('/index.html');
  await assertBooted(page);
  if (seedLs && Object.keys(seedLs).length > 0) {
    await seedLocalStorage(page, seedLs);
    await page.reload();
    await assertBooted(page);
  }
  await assertV8ShellPresent(page);
  return page;
}

export async function openMenuSection(page, itemLabelOrRegex) {
  await navigateV8Tab(page, 'menu');
  await clickByText(page, itemLabelOrRegex, { rootSelector: '#mount' });
  await sleep(150);
}

export async function setDifficulty(page, levelLabel) {
  await openMenuSection(page, /difficulty/i);
  await clickByText(page, new RegExp(`^${levelLabel}|\\b${levelLabel}\\b`, 'i'), { rootSelector: '#mount, #sheet' });
  await sleep(150);
}

export async function setCuppingOption(page, optionLabel) {
  await openMenuSection(page, /cupping option/i);
  await clickByText(page, optionLabel instanceof RegExp ? optionLabel : new RegExp(optionLabel, 'i'), { rootSelector: '#mount, #sheet' });
  await sleep(150);
}

export async function setTheme(page, modeLabel) {
  await navigateV8Tab(page, 'menu');
  await clickByText(page, modeLabel instanceof RegExp ? modeLabel : new RegExp(modeLabel, 'i'), { rootSelector: '#mount, #studio-top-bar, .bt-bar-hero-topbar' });
  await sleep(150);
}

export async function openBrewFlow(page) {
  await navigateV8Tab(page, 'brew');
  await assertBrewStep(page, 1);
}

export async function fillStep1Beans(page, bean = {}) {
  if (bean.name != null) await fillInput(page, 'coffee name', bean.name);
  if (bean.roaster != null) await fillInput(page, 'roaster', bean.roaster);
  if (bean.origin != null || bean.varietal != null || bean.elevation != null) {
    const needExpand = await evalFn(page, () => {
      const btn = document.querySelector('#bt-step1-more-details .bt-ce-disclosure-btn[aria-expanded="false"]');
      return !!btn;
    });
    if (needExpand) {
      await clickSelector(page, '#bt-step1-more-details .bt-ce-disclosure-btn');
      await sleep(80);
    }
  }
  if (bean.origin != null) await fillInput(page, 'origin', bean.origin);
  if (bean.varietal != null) await fillInput(page, 'varietal', bean.varietal);
  if (bean.elevation != null) await fillInput(page, 'elevation', String(bean.elevation));
  if (bean.roastDate != null) {
    const needDateOpen = await evalFn(page, () => {
      return !!document.querySelector('[data-bt-roast-picker-trigger="1"][aria-expanded="false"]');
    });
    if (needDateOpen) {
      await clickSelector(page, '[data-bt-roast-picker-trigger="1"]');
      await sleep(80);
    }
    await fillInput(page, 'roast date', bean.roastDate);
  }
  if (bean.roast != null) {
    const roastPat = /medium[- ]dark/i.test(String(bean.roast))
      ? /^(Med-?Dark|Medium-?Dark)$/i
      : (/medium[- ]light/i.test(String(bean.roast)) ? /^(Med-?Light|Medium-?Light)$/i : new RegExp(`^${bean.roast}$`, 'i'));
    try { await selectOption(page, 'roast', bean.roast); } catch { await clickByText(page, roastPat, { rootSelector: '#mount' }); }
  }
  if (bean.process != null) {
    try { await selectOption(page, 'process', bean.process); } catch { await clickByText(page, new RegExp(`^${bean.process}$`, 'i'), { rootSelector: '#mount' }); }
  }
  if (bean.decaf != null) {
    await clickByText(page, /decaf/i, { rootSelector: '#mount' });
  }
  await sleep(100);
}

export async function advanceBrewStep(page, targetStepNum) {
  const ctas = {
    2: /gear|next.*gear|choose gear/i,
    3: /build.*recipe|next.*recipe|view recipe/i,
    4: /start.*timer|guided timer/i,
    5: /done|finish.*review|review/i,
    6: /save.*adjust|go to adjust/i
  };
  await clickByText(page, ctas[targetStepNum] || /next|continue/i, { rootSelector: '#mount' });
  await sleep(180);
  await assertBrewStep(page, targetStepNum);
}

export async function selectStep2Gear(page, { brewer, grinder, subMode, filter, water } = {}) {
  if (brewer) {
    await clickByText(page, brewer instanceof RegExp ? brewer : new RegExp(brewer, 'i'), { rootSelector: '#mount' });
  }
  if (subMode) {
    try { await selectOption(page, /style|sub-mode|mode|profile/i, subMode); } catch { await clickByText(page, subMode instanceof RegExp ? subMode : new RegExp(subMode, 'i'), { rootSelector: '#mount' }); }
  }
  if (grinder) {
    await selectOption(page, 'grinder', grinder);
  }
  if (filter) {
    await selectOption(page, 'filter', filter);
  }
  if (water) {
    try {
      await selectOption(page, 'water', water);
    } catch {
      const waterPat = water instanceof RegExp ? water : new RegExp(water, 'i');
      try {
        await clickByText(page, waterPat, { rootSelector: '#mount' });
      } catch {
        await clickByText(page, /Named Brands\s*\/\s*DIY/i, { rootSelector: '#mount' });
        await sleep(120);
        await clickByText(page, waterPat, { rootSelector: '#sheet, #mount' });
      }
    }
  }
  await sleep(120);
}

export { THEME_TOKENS, EMOJI_REGEX, VIEWPORTS };
