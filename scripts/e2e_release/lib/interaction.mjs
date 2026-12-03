// CDP Interaction, Touch/Viewport Emulation, SVG Coordinate Geometry & PNG Capture Helpers

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ALL_VIEWPORTS } from './contracts.mjs';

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
  const spec = typeof vp === 'string' ? ALL_VIEWPORTS.find((x) => x.key === vp) : vp;
  assert.ok(spec, `Unknown viewport: ${vp}`);
  await page.send('Emulation.setDeviceMetricsOverride', {
    width: spec.width,
    height: spec.height,
    deviceScaleFactor: spec.deviceScaleFactor,
    mobile: Boolean(spec.mobile)
  });
  await page.send(
    'Emulation.setTouchEmulationEnabled',
    spec.mobile ? { enabled: true, maxTouchPoints: 5 } : { enabled: false }
  );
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

export async function getRect(page, selector) {
  const rect = await evalFn(page, (sel) => {
    const el = document.querySelector(sel);
    if (!el) return null;
    for (let cur = el; cur && cur.nodeType === 1; cur = cur.parentElement) {
      if (cur.hasAttribute('hidden')) return { hidden: true, reason: 'hidden-attr' };
      const st = getComputedStyle(cur);
      if (st.display === 'none' || st.visibility === 'hidden') return { hidden: true, reason: st.display };
    }
    el.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return { hidden: true, reason: `zero-box(${r.width}x${r.height})` };
    return {
      left: r.left,
      top: r.top,
      right: r.right,
      bottom: r.bottom,
      width: r.width,
      height: r.height,
      cx: r.left + r.width / 2,
      cy: r.top + r.height / 2
    };
  }, selector);
  assert.ok(rect && !rect.hidden, `Visible element not found for selector "${selector}"${rect?.reason ? ` (${rect.reason})` : ''}`);
  return rect;
}

export async function getSvgPoint(page, svgSelector, normX, normY) {
  const r = await getRect(page, svgSelector);
  const clampedX = Math.max(0, Math.min(1, Number(normX)));
  const clampedY = Math.max(0, Math.min(1, Number(normY)));
  return {
    x: r.left + r.width * clampedX,
    y: r.top + r.height * clampedY,
    rect: r
  };
}

export async function dispatchClickAt(page, x, y) {
  await page.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
  await page.send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
  await page.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
  await sleep(120);
}

export async function tapAt(page, x, y, { touch } = {}) {
  const useTouch = touch != null ? Boolean(touch) : Boolean(page._vp?.mobile);
  if (useTouch) {
    await page.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: Math.round(x), y: Math.round(y), id: 1 }]
    });
    await sleep(30);
    await page.send('Input.dispatchTouchEvent', {
      type: 'touchEnd',
      touchPoints: []
    });
    await sleep(120);
    return;
  }
  await dispatchClickAt(page, x, y);
}

export async function dragPointer(page, x1, y1, x2, y2, { steps = 12, touch } = {}) {
  const useTouch = touch != null ? Boolean(touch) : Boolean(page._vp?.mobile);
  const n = Math.max(2, Number(steps) || 12);
  if (useTouch) {
    await page.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: Math.round(x1), y: Math.round(y1), id: 1 }]
    });
    for (let i = 1; i <= n; i++) {
      const t = i / n;
      const xi = Math.round(x1 + (x2 - x1) * t);
      const yi = Math.round(y1 + (y2 - y1) * t);
      await page.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [{ x: xi, y: yi, id: 1 }]
      });
      await sleep(16);
    }
    await page.send('Input.dispatchTouchEvent', {
      type: 'touchEnd',
      touchPoints: []
    });
    await sleep(140);
    return;
  }
  await page.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: x1, y: y1 });
  await page.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: x1, y: y1, button: 'left', clickCount: 1 });
  for (let i = 1; i <= n; i++) {
    const t = i / n;
    const xi = x1 + (x2 - x1) * t;
    const yi = y1 + (y2 - y1) * t;
    await page.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: xi, y: yi, button: 'left' });
    await sleep(16);
  }
  await page.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: x2, y: y2, button: 'left', clickCount: 1 });
  await sleep(140);
}

export async function scrubSvgNormalized(page, svgSelector, fromNorm, toNorm, opts = {}) {
  const p1 = await getSvgPoint(page, svgSelector, fromNorm.x ?? fromNorm[0] ?? 0.5, fromNorm.y ?? fromNorm[1] ?? 0.5);
  const p2 = await getSvgPoint(page, svgSelector, toNorm.x ?? toNorm[0] ?? 0.5, toNorm.y ?? toNorm[1] ?? 0.5);
  await dragPointer(page, p1.x, p1.y, p2.x, p2.y, opts);
  // Some SVG handlers respond to click as well as drag; emit click at destination if requested
  if (opts.clickEnd !== false) {
    await dispatchClickAt(page, p2.x, p2.y);
  }
  return { from: p1, to: p2 };
}

export async function clickSvgNormalized(page, svgSelector, normX, normY) {
  const pt = await getSvgPoint(page, svgSelector, normX, normY);
  await dispatchClickAt(page, pt.x, pt.y);
  return pt;
}

export async function clickSelector(page, selector) {
  const rect = await getRect(page, selector);
  await dispatchClickAt(page, rect.cx, rect.cy);
  return rect;
}

export async function clickByText(
  page,
  textOrPattern,
  { rootSelector = 'body', tagSelector = 'button, a, [role="tab"], [role="button"], label, summary', exact = false } = {}
) {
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
      const els = [];
      if (root.matches && root.matches(tagSel)) els.push(root);
      for (const child of root.querySelectorAll(tagSel)) {
        if (!els.includes(child)) els.push(child);
      }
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
      const r = node.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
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
  await sleep(100);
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

export async function maybeScreenshot(runner, page, name) {
  if (!runner?.opts?.screenshots || !runner?.opts?.screenshotsDir) return null;
  const safeName = String(name).replace(/[^a-zA-Z0-9_.-]+/g, '_');
  const filePath = path.join(runner.opts.screenshotsDir, safeName.endsWith('.png') ? safeName : `${safeName}.png`);
  return capturePng(page, filePath);
}
