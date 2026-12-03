// Opaque-Box Behavioral, Layout, Scaling, Mascot & Anti-Goal Assertions for BeanTelligence v8.1

import assert from 'node:assert/strict';
import { dockSelectorFor, EMOJI_REGEX, findStation } from './contracts.mjs';
import { evalFn, clickSelector, sleep } from './interaction.mjs';

export async function assertBooted(page) {
  const state = await evalFn(page, () => ({
    booted: Boolean(window.__btBooted),
    readyState: document.readyState,
    mountHtmlLen: (document.getElementById('mount')?.innerHTML || document.body?.innerHTML || '').length,
    swCtrl: Boolean(navigator.serviceWorker && navigator.serviceWorker.controller),
    hasCore: typeof window.BTCoreV6,
    hasStorage: typeof window.BTStorage
  }));
  assert.equal(state.booted, true, `App did not set window.__btBooted = true (state: ${JSON.stringify(state)})`);
  assert.ok(state.mountHtmlLen > 0, 'App root rendered empty');
  return state;
}

function matchesAnyPattern(value, patterns = []) {
  const str = String(value || '');
  return patterns.some((pat) => (pat instanceof RegExp ? pat.test(str) : str.includes(String(pat))));
}

export function assertNoRuntimeErrors(
  page,
  contextLabel = 'page',
  { allowHttpErrors = [], allowRequestFailed = [], allowConsoleErrors = [] } = {}
) {
  assert.equal(
    page.exceptions.length,
    0,
    `${contextLabel}: Uncaught page exception(s): ${page.exceptions.map((e) => e.message).join(' | ')}`
  );
  const badConsole = page.consoleErrors.filter((c) => !matchesAnyPattern(c, allowConsoleErrors));
  assert.equal(
    badConsole.length,
    0,
    `${contextLabel}: Console error(s): ${badConsole.join(' | ')}`
  );
  const badReqFail = (page.requestFailed || []).filter((r) => !matchesAnyPattern(r.url, allowRequestFailed));
  assert.equal(
    badReqFail.length,
    0,
    `${contextLabel}: Network request(s) failed: ${badReqFail.map((r) => `${r.url} (${r.errorText})`).join(' | ')}`
  );
  const badHttp = (page.httpErrors || []).filter((h) => !matchesAnyPattern(h.url, allowHttpErrors));
  assert.equal(
    badHttp.length,
    0,
    `${contextLabel}: HTTP >= 400 response(s): ${badHttp.map((h) => `${h.status} ${h.url}`).join(' | ')}`
  );
}

export async function assertNoHorizontalOverflow(page, label = 'viewport') {
  const metrics = await evalFn(page, () => {
    const doc = document.documentElement;
    const body = document.body;
    return {
      innerWidth: window.innerWidth,
      clientWidth: doc ? doc.clientWidth : window.innerWidth,
      docScrollWidth: doc ? doc.scrollWidth : 0,
      bodyScrollWidth: body ? body.scrollWidth : 0
    };
  });
  const limit = metrics.innerWidth + 1;
  assert.ok(
    metrics.docScrollWidth <= limit && metrics.bodyScrollWidth <= limit,
    `${label}: Horizontal overflow detected (docScroll=${metrics.docScrollWidth}, bodyScroll=${metrics.bodyScrollWidth}, innerWidth=${metrics.innerWidth})`
  );
  return metrics;
}

export async function assertProportionalScaling(page, vp, label = 'scaling') {
  await assertNoHorizontalOverflow(page, label);
  const width = typeof vp === 'object' ? vp.width : page._vp?.width || 390;
  const height = typeof vp === 'object' ? vp.height : page._vp?.height || 844;
  const metrics = await evalFn(page, () => {
    const isVis = (el) => {
      if (!el) return false;
      for (let cur = el; cur && cur.nodeType === 1; cur = cur.parentElement) {
        if (cur.hasAttribute('hidden')) return false;
        const st = getComputedStyle(cur);
        if (st.display === 'none' || st.visibility === 'hidden') return false;
      }
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    };
    const box = (el) => {
      if (!isVis(el)) return null;
      const r = el.getBoundingClientRect();
      return {
        id: el.id || '',
        cls: String(el.className || ''),
        width: Math.round(r.width),
        height: Math.round(r.height),
        left: Math.round(r.left),
        right: Math.round(r.right),
        top: Math.round(r.top),
        bottom: Math.round(r.bottom)
      };
    };

    const phoneViewport = box(document.querySelector('.phone-viewport'));
    const appShell = box(document.querySelector('#app-shell'));
    const shell = phoneViewport || appShell;

    const mobSection = Array.from(document.querySelectorAll('#mob-start, #mob-beans, #mob-gear, #mob-recipe, #mob-timer, #mob-taste, #mob-cafe'))
      .map(box)
      .find(Boolean) || null;
    const mountChild = Array.from(document.querySelectorAll('#mount > section, #mount > div'))
      .map(box)
      .find(Boolean) || null;
    const mount = box(document.querySelector('#mount'));
    const contentCol = mobSection || mountChild || mount;

    return {
      innerWidth: window.innerWidth,
      innerHeight: window.innerHeight,
      phoneViewport,
      appShell,
      shell,
      mount,
      mobSection,
      contentCol
    };
  });

  assert.ok(metrics.shell, `${label}: No visible shell container (.phone-viewport / #app-shell) found`);
  assert.ok(metrics.contentCol, `${label}: No visible content column (#mob-* / #mount) found`);

  if (width > 540) {
    // Above mobile portrait, BOTH the shell (.phone-viewport) AND the actual rendered content column
    // must scale proportionally rather than sitting trapped in a <=540px boxed column inside a wide wrapper.
    const shellCov = metrics.shell.width / width;
    const colCov = metrics.contentCol.width / width;
    const minColRatio = metrics.contentCol.id === 'mob-start' ? 0.65 : 0.60;

    assert.ok(
      metrics.shell.width > 540 && shellCov >= 0.65,
      `${label} (${width}x${height}): Primary shell did not scale proportionally beyond 540px box (shell=${JSON.stringify(metrics.shell)}, cov=${shellCov.toFixed(2)})`
    );
    assert.ok(
      metrics.contentCol.width > 540 && colCov >= minColRatio,
      `${label} (${width}x${height}): Active content column trapped narrow inside wrapper (content=${JSON.stringify(metrics.contentCol)}, cov=${colCov.toFixed(2)}, min=${minColRatio})`
    );
    if (metrics.mount) {
      const mountCov = metrics.mount.width / width;
      assert.ok(
        metrics.mount.width > 540 && mountCov >= 0.60,
        `${label} (${width}x${height}): #mount column did not scale proportionally (mount=${JSON.stringify(metrics.mount)}, cov=${mountCov.toFixed(2)})`
      );
    }
  } else {
    assert.ok(
      metrics.shell.width >= width - 24 && metrics.contentCol.width >= width - 36,
      `${label} (${width}x${height}): Shell/content narrower than mobile viewport (shell=${metrics.shell.width}, content=${metrics.contentCol.width})`
    );
  }
  return metrics;
}

export async function assertNoClippedControls(page, label = 'controls') {
  const clipped = await evalFn(page, () => {
    const out = [];
    const vw = window.innerWidth;
    const els = document.querySelectorAll('button, [role="button"], [role="tab"], input, a[href], [data-dock]');
    for (const el of els) {
      let hidden = false;
      for (let cur = el; cur && cur.nodeType === 1; cur = cur.parentElement) {
        if (cur.hasAttribute('hidden')) { hidden = true; break; }
        const st = getComputedStyle(cur);
        if (st.display === 'none' || st.visibility === 'hidden') { hidden = true; break; }
      }
      if (hidden) continue;
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      if (r.right > vw + 2 || r.left < -2) {
        out.push({
          tag: el.tagName,
          id: el.id || '',
          text: (el.innerText || el.getAttribute('aria-label') || '').trim().slice(0, 40),
          left: Math.round(r.left),
          right: Math.round(r.right),
          vw
        });
      }
    }
    return out;
  });
  assert.equal(
    clipped.length,
    0,
    `${label}: Clipped controls outside viewport: ${JSON.stringify(clipped.slice(0, 6))}`
  );
}

export async function assertZeroCollapsed(page, label = 'collapsed') {
  const collapsed = await evalFn(page, async () => {
    const loadingDeadline = Date.now() + 1000;
    while (
      Date.now() < loadingDeadline &&
      Array.from(document.querySelectorAll('video')).some((vel) => vel.networkState === 2 && vel.readyState === 0)
    ) {
      await new Promise((r) => setTimeout(r, 25));
    }

    const bad = [];
    const reducedMotion = Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const els = document.querySelectorAll('main, section, nav, button, img, svg, video');
    for (const el of els) {
      const tag = el.tagName.toUpperCase();
      // Intentional 0x0 global SVG <symbol> defs block
      if (tag === 'SVG' && el.id === 'bt-svg-defs') continue;

      // Any <video> element with a media error or failed <source> ALWAYS fails (even if hidden/collapsed)
      if (tag === 'VIDEO') {
        const hasAnySource = Boolean(el.getAttribute('src')) || el.querySelectorAll('source').length > 0;
        const noSourceFailure = el.networkState === 3 && hasAnySource;
        if (el.error !== null || noSourceFailure) {
          const er = el.getBoundingClientRect();
          bad.push({
            tag,
            id: el.id || '',
            cls: String(el.className || '').slice(0, 40),
            videoError: el.error ? el.error.code : 'NETWORK_NO_SOURCE',
            networkState: el.networkState,
            w: er.width,
            h: er.height
          });
          continue;
        }
      }

      let skip = false;
      for (let cur = el; cur && cur.nodeType === 1; cur = cur.parentElement) {
        if (cur.hasAttribute('hidden')) { skip = true; break; }
        const st = getComputedStyle(cur);
        if (st.display === 'none' || st.visibility === 'hidden') { skip = true; break; }
      }
      if (skip) continue;

      // Explicit carve-out ONLY for #hero-stage-img when #hero-stage-video is actively visible & playing
      if (tag === 'IMG' && el.id === 'hero-stage-img') {
        const vid = document.getElementById('hero-stage-video');
        if (vid && vid.error === null && getComputedStyle(vid).display !== 'none' && !vid.hidden && vid.videoWidth > 0 && !vid.paused) continue;
      }
      // Explicit carve-out ONLY for dormant/un-sourced #hero-stage-video with error === null & networkState !== 3 while #hero-stage-img is loaded
      if (tag === 'VIDEO' && el.id === 'hero-stage-video') {
        const img = document.getElementById('hero-stage-img');
        const imgOk = Boolean(img && img.complete && img.naturalWidth > 0 && getComputedStyle(img).display !== 'none');
        const hasAnySrc = Boolean(el.getAttribute('src') || el.currentSrc || el.querySelector('source[src]'));
        if (el.error === null && el.networkState !== 3 && (reducedMotion || !hasAnySrc) && imgOk) continue;
      }

      const r = el.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) {
        bad.push({ tag, id: el.id || '', cls: String(el.className || '').slice(0, 40), w: r.width, h: r.height });
      }
    }
    return bad;
  });
  assert.equal(
    collapsed.length,
    0,
    `${label}: Collapsed 0px elements found: ${JSON.stringify(collapsed.slice(0, 6))}`
  );
}

export async function assertZeroSelects(page, label = 'selects') {
  const count = await evalFn(page, () => document.querySelectorAll('select').length);
  assert.equal(count, 0, `${label}: Found ${count} native <select> element(s) — forbidden by R1`);
}

export async function assertZeroTables(page, label = 'tables') {
  const count = await evalFn(page, () => document.querySelectorAll('table').length);
  assert.equal(count, 0, `${label}: Found ${count} <table> element(s) — spreadsheet tables forbidden by R1`);
}

export async function assertNoLegacyV8Icons(page, label = 'legacy-v8-icons') {
  const hits = await evalFn(page, () => {
    const found = [];
    for (const img of document.querySelectorAll('img')) {
      const s = img.getAttribute('src') || '';
      if (s.includes('icons/v8')) found.push(`img:${s}`);
    }
    for (const link of document.querySelectorAll('link')) {
      const h = link.getAttribute('href') || '';
      if (h.includes('icons/v8')) found.push(`link:${h}`);
    }
    const htmlStr = document.documentElement ? document.documentElement.innerHTML : '';
    if (htmlStr.includes('icons/v8/')) {
      found.push('dom-html-contains:icons/v8/');
    }
    try {
      for (const sheet of Array.from(document.styleSheets || [])) {
        for (const rule of Array.from(sheet.cssRules || [])) {
          if (rule.cssText && rule.cssText.includes('icons/v8')) {
            found.push(`css:${rule.cssText.slice(0, 80)}`);
            break;
          }
        }
      }
    } catch {}
    return found;
  });
  assert.equal(hits.length, 0, `${label}: Legacy icons/v8 references found: ${JSON.stringify(hits)}`);
}

export async function assertNoEmojisInDom(page, label = 'emojis') {
  const texts = await evalFn(page, () => {
    const out = [];
    const isVis = (el) => {
      for (let cur = el; cur && cur.nodeType === 1; cur = cur.parentElement) {
        if (cur.hasAttribute('hidden')) return false;
        const st = getComputedStyle(cur);
        if (st.display === 'none' || st.visibility === 'hidden') return false;
      }
      return true;
    };
    const nodes = document.querySelectorAll(
      'button, label, span, a, h1, h2, h3, h4, p, div, li, td, th, summary, small, strong, em, text, tspan, [role="tab"], [role="button"], [data-dock], [aria-label], [title]'
    );
    for (const el of nodes) {
      if (!isVis(el)) continue;
      const tag = el.tagName.toUpperCase();
      // Check direct text nodes (and <text>/<tspan> text nodes) to pinpoint exact offender
      let directTxt = '';
      for (const child of el.childNodes) {
        if (child.nodeType === 3) directTxt += child.nodeValue;
      }
      const trimmed = directTxt.trim();
      if (trimmed) {
        out.push({
          tag,
          id: el.id || '',
          cls: String(el.className || '').slice(0, 40),
          attr: 'text',
          text: trimmed
        });
      }
      for (const attrName of ['aria-label', 'title']) {
        const attrVal = (el.getAttribute(attrName) || '').trim();
        if (attrVal) {
          out.push({
            tag,
            id: el.id || '',
            cls: String(el.className || '').slice(0, 40),
            attr: attrName,
            text: attrVal
          });
        }
      }
    }
    return out;
  });

  const offenders = texts.filter((t) => EMOJI_REGEX.test(t.text));
  assert.equal(
    offenders.length,
    0,
    `${label}: Found forbidden OS emoji codepoint(s) in UI: ${JSON.stringify(offenders.slice(0, 6))}`
  );
}

export async function assertNoSaasFormChrome(page, label = 'saas-chrome') {
  const offenders = await evalFn(page, () => {
    const bad = [];
    const isVis = (el) => {
      for (let cur = el; cur && cur.nodeType === 1; cur = cur.parentElement) {
        if (cur.hasAttribute('hidden')) return false;
        const st = getComputedStyle(cur);
        if (st.display === 'none' || st.visibility === 'hidden') return false;
      }
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    };
    const parseRgba = (raw) => {
      const m = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([\d.]+))?\s*\)/i.exec(String(raw || ''));
      if (!m) return null;
      return { r: Number(m[1]), g: Number(m[2]), b: Number(m[3]), a: m[4] == null ? 1 : Number(m[4]) };
    };
    const hasSolidFourSidedBorder = (st) => (
      parseFloat(st.borderTopWidth) > 0 && st.borderTopStyle !== 'none' &&
      parseFloat(st.borderLeftWidth) > 0 && st.borderLeftStyle !== 'none' &&
      parseFloat(st.borderRightWidth) > 0 && st.borderRightStyle !== 'none' &&
      parseFloat(st.borderBottomWidth) > 0 && st.borderBottomStyle !== 'none'
    );

    // 1. Check form inputs/textareas for pure white or off-white/light-cool SaaS form boxes
    for (const inp of document.querySelectorAll('input:not([type="hidden"]):not([type="file"]):not([type="checkbox"]):not([type="radio"]), textarea')) {
      if (!isVis(inp)) continue;
      const st = getComputedStyle(inp);
      const rgba = parseRgba(st.backgroundColor);
      const isWhiteOrOffWhiteCool = Boolean(rgba && rgba.a >= 0.85 && rgba.r >= 235 && rgba.g >= 238 && rgba.b >= 240);
      const isDottedInk = inp.classList.contains('dotted-ink-input') || inp.classList.contains('kraft-input');
      if (!isDottedInk && isWhiteOrOffWhiteCool && hasSolidFourSidedBorder(st)) {
        bad.push({ kind: 'input', tag: inp.tagName, id: inp.id || '', cls: String(inp.className || ''), bg: st.backgroundColor });
      }
    }

    // 2. Check plain solid white SaaS card containers inside #mount / .phone-viewport
    const scopeRoot = document.querySelector('#mount') || document.querySelector('.phone-viewport') || document.body;
    if (scopeRoot) {
      for (const card of scopeRoot.querySelectorAll('div, section, article, form, fieldset')) {
        if (!isVis(card)) continue;
        if (card.classList.contains('kraft-tag') || card.classList.contains('kraft-card')) continue;
        const st = getComputedStyle(card);
        const isPureWhiteSolid = st.backgroundColor === 'rgb(255, 255, 255)' && st.backgroundImage === 'none';
        const hasShadow = st.boxShadow && st.boxShadow !== 'none';
        if (isPureWhiteSolid && (hasSolidFourSidedBorder(st) || hasShadow)) {
          bad.push({ kind: 'card', tag: card.tagName, id: card.id || '', cls: String(card.className || ''), bg: st.backgroundColor });
        }
      }
    }
    return bad;
  });
  assert.equal(
    offenders.length,
    0,
    `${label}: Found SaaS/HTML white-box form chrome: ${JSON.stringify(offenders.slice(0, 6))}`
  );
}

export async function assertMascotCompliance(page, label = 'mascot') {
  const check = await evalFn(page, () => {
    const isVis = (el) => {
      if (!el) return false;
      for (let cur = el; cur && cur.nodeType === 1; cur = cur.parentElement) {
        if (cur.hasAttribute('hidden')) return false;
        const st = getComputedStyle(cur);
        if (st.display === 'none' || st.visibility === 'hidden' || Number(st.opacity) === 0) return false;
      }
      const stSelf = getComputedStyle(el);
      if (stSelf.position !== 'fixed' && el.offsetParent === null) return false;
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    };

    const allImgs = Array.from(document.querySelectorAll('.bean-cut-img, #hero-stage-img, img[src*="beanCut"], img[src*="stage.webp"]'));
    const visibleImgs = allImgs.filter(isVis);
    const loaded = visibleImgs.map((img) => ({
      id: img.id || '',
      src: img.getAttribute('src') || '',
      complete: img.complete,
      naturalWidth: img.naturalWidth
    }));
    const hasVisibleBeanCut = visibleImgs.some((img) => (img.getAttribute('src') || '').includes('beanCut.webp'));
    const hasVisibleStage = visibleImgs.some((img) => (img.getAttribute('src') || '').includes('stage.webp'));

    const studioBar = document.getElementById('studio-top-bar');
    const mobStart = document.getElementById('mob-start');
    const isStudioView = isVis(studioBar) || !isVis(mobStart);

    // Resolve color string (hex, rgb, named, or url(#gradId)) to check pink/rose/peach blush tones
    const parseColorRgb = (raw) => {
      const s = String(raw || '').trim().toLowerCase();
      if (!s || s === 'none' || s === 'transparent') return null;
      if (/(pink|rose|blush|peach|coral|salmon|mistyrose|magenta)/.test(s)) return { namedPink: true };
      const hex6 = /^#([0-9a-f]{6})$/.exec(s);
      if (hex6) {
        const n = parseInt(hex6[1], 16);
        return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
      }
      const hex3 = /^#([0-9a-f]{3})$/.exec(s);
      if (hex3) {
        return {
          r: parseInt(hex3[1][0] + hex3[1][0], 16),
          g: parseInt(hex3[1][1] + hex3[1][1], 16),
          b: parseInt(hex3[1][2] + hex3[1][2], 16)
        };
      }
      const rgb = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([\d.]+))?\s*\)/.exec(s);
      if (rgb) {
        if (rgb[4] != null && Number(rgb[4]) === 0) return null;
        return { r: Number(rgb[1]), g: Number(rgb[2]), b: Number(rgb[3]) };
      }
      return null;
    };

    const isPinkishTone = (raw, svgScope) => {
      const s = String(raw || '').trim();
      if (!s) return false;
      const urlM = /^url\(\s*#([^)]+)\s*\)$/i.exec(s);
      if (urlM) {
        const gradId = urlM[1].replace(/['"]/g, '');
        const grad = (svgScope && svgScope.querySelector(`[id="${CSS.escape(gradId)}"]`)) || document.getElementById(gradId);
        if (/blush|cheek|rose|pink/i.test(gradId)) return true;
        if (grad) {
          for (const stop of grad.querySelectorAll('stop')) {
            const sc = stop.getAttribute('stop-color') || getComputedStyle(stop).stopColor || '';
            if (isPinkishTone(sc, svgScope)) return true;
          }
        }
        return false;
      }
      const c = parseColorRgb(s);
      if (!c) return false;
      if (c.namedPink) return true;
      return c.r >= 215 && c.g <= 215 && c.b >= 125 && c.r > c.g + 30;
    };

    const chartIds = new Set([
      'bt-svg-defs', 'sunburst-wheel-svg', 'sca-control-svg', 'cva-spider-svg',
      'roast-arch-svg', 'ridge-svg', 'kraft-degas-svg', 'blend-bar-svg',
      'brass-grinder-svg', 'water-sca-svg', 'carafe-builder-svg', 'chrono-svg', 'kinetics-wave-svg'
    ]);

    const blushOffenders = [];
    for (const svg of document.querySelectorAll('svg')) {
      if (!isVis(svg)) continue;
      if (chartIds.has(svg.id) || svg.classList.contains('bt-chart-svg')) continue;
      const rect = svg.getBoundingClientRect();
      const idOrCls = `${svg.id || ''} ${svg.getAttribute('class') || ''} ${svg.getAttribute('aria-label') || ''}`.toLowerCase();
      const isSmallUiIcon = rect.width <= 30 && rect.height <= 30 && !/mascot|beanjamin|bean|character|face|avatar/.test(idOrCls);
      if (isSmallUiIcon) continue;

      for (const lash of svg.querySelectorAll('[class*="lash"], [id*="lash"], [class*="cheek"], [id*="cheek"], [class*="blush"], [id*="blush"]')) {
        blushOffenders.push({ svg: idOrCls || svg.id, attr: lash.id || lash.getAttribute('class') });
      }

      for (const shape of svg.querySelectorAll('ellipse, circle, path')) {
        const fillAttr = shape.getAttribute('fill') || '';
        const strokeAttr = shape.getAttribute('stroke') || '';
        const cs = getComputedStyle(shape);
        if (
          isPinkishTone(fillAttr, svg) ||
          isPinkishTone(strokeAttr, svg) ||
          isPinkishTone(cs.fill, svg) ||
          isPinkishTone(cs.stroke, svg)
        ) {
          blushOffenders.push({
            svg: idOrCls || svg.id,
            tag: shape.tagName,
            fill: fillAttr || cs.fill,
            stroke: strokeAttr || ''
          });
        }
      }

      const hasEyes = svg.querySelectorAll('circle, ellipse').length >= 2;
      const looksLikeCharacter = /mascot|beanjamin|bean|character|face|avatar|sprite/.test(idOrCls) || hasEyes;
      if (looksLikeCharacter) {
        for (const line of svg.querySelectorAll('line')) {
          blushOffenders.push({ svg: idOrCls || svg.id, tag: 'line', x1: line.getAttribute('x1'), y1: line.getAttribute('y1') });
        }
      }
    }
    return {
      isStudioView,
      loaded,
      hasVisibleBeanCut,
      hasVisibleStage,
      blushOffenders
    };
  });

  if (check.isStudioView) {
    assert.equal(check.hasVisibleBeanCut, true, `${label}: Studio view missing visible beanCut.webp mascot (found: ${JSON.stringify(check.loaded)})`);
  } else {
    assert.ok(check.hasVisibleBeanCut || check.hasVisibleStage, `${label}: Approved visible gouache mascot assets (beanCut.webp / stage.webp) missing`);
  }
  for (const img of check.loaded) {
    assert.ok(img.complete && img.naturalWidth > 0, `${label}: Mascot image failed to load: ${JSON.stringify(img)}`);
  }
  assert.equal(
    check.blushOffenders.length,
    0,
    `${label}: Mascot blush ovals or eyelashes detected: ${JSON.stringify(check.blushOffenders)}`
  );
  return check;
}

export async function assertZeroAlphaHalos(page, { fullBleedIds = ['hero-stage-img'], label = 'alpha-halos' } = {}) {
  const result = await evalFn(page, async (skipIds) => {
    const imgs = Array.from(document.querySelectorAll('img'));
    const broken = [];
    const halos = [];
    const checked = [];

    for (const img of imgs) {
      let hidden = false;
      for (let cur = img; cur && cur.nodeType === 1; cur = cur.parentElement) {
        if (cur.hasAttribute('hidden')) { hidden = true; break; }
        const st = getComputedStyle(cur);
        if (st.display === 'none' || st.visibility === 'hidden') { hidden = true; break; }
      }
      if (hidden) continue;
      const src = img.getAttribute('src') || '';
      if (!img.complete || img.naturalWidth <= 0) {
        broken.push({ id: img.id || '', src });
        continue;
      }
      if (skipIds.includes(img.id) || src.includes('stage.webp') || !/\.(webp|png)(\?|$)/i.test(src)) {
        continue;
      }
      try {
        const w = Math.min(256, img.naturalWidth);
        const h = Math.min(256, img.naturalHeight);
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        const corners = [
          ctx.getImageData(0, 0, 1, 1).data[3],
          ctx.getImageData(w - 1, 0, 1, 1).data[3],
          ctx.getImageData(0, h - 1, 1, 1).data[3],
          ctx.getImageData(w - 1, h - 1, 1, 1).data[3]
        ];
        const maxCornerAlpha = Math.max(...corners);
        checked.push({ id: img.id || '', src, maxCornerAlpha });
        if (maxCornerAlpha > 20) {
          halos.push({ id: img.id || '', src, corners });
        }
      } catch (e) {
        checked.push({ id: img.id || '', src, error: e.message });
      }
    }
    return { broken, halos, checkedCount: checked.length };
  }, fullBleedIds);

  assert.equal(result.broken.length, 0, `${label}: Broken images found: ${JSON.stringify(result.broken)}`);
  assert.equal(result.halos.length, 0, `${label}: Opaque corner matte/vignette halo detected on cutout sprites: ${JSON.stringify(result.halos)}`);
  return result;
}

export async function navigateDock(page, dockKey) {
  await clickSelector(page, dockSelectorFor(dockKey));
  await sleep(140);
}

export async function assertStationActive(page, dockKey) {
  const station = findStation(dockKey);
  assert.ok(station, `Unknown dockKey: ${dockKey}`);
  const sel = dockSelectorFor(dockKey);
  const state = await evalFn(page, (dockSel, secId) => {
    const dockBtn = document.querySelector(dockSel);
    const sec = document.getElementById(secId);
    const activeDocks = Array.from(document.querySelectorAll('[data-dock][aria-current="page"]')).map((b) => b.dataset.dock);
    return {
      dockCurrent: dockBtn?.getAttribute('aria-current') || null,
      activeDocks,
      sectionExists: Boolean(sec),
      sectionHidden: sec ? (sec.hasAttribute('hidden') || getComputedStyle(sec).display === 'none') : true
    };
  }, sel, station.sectionId);
  assert.equal(state.dockCurrent, 'page', `Dock "${dockKey}" (${sel}) does not have aria-current="page"`);
  assert.equal(state.activeDocks.length, 1, `Expected sole active dock "${dockKey}", got ${JSON.stringify(state.activeDocks)}`);
  assert.ok(station.dockAliases.includes(state.activeDocks[0]), `Expected active dock in ${JSON.stringify(station.dockAliases)}, got ${JSON.stringify(state.activeDocks)}`);
  assert.equal(state.sectionExists, true, `Section #${station.sectionId} missing`);
  assert.equal(state.sectionHidden, false, `Section #${station.sectionId} is hidden`);
  return state;
}
