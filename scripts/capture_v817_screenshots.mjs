#!/usr/bin/env node
// BeanTelligence v8.1.7 Deterministic Screenshot, Safe-Area Overlap & Regression Harness
// Zero external dependencies. Uses headless Microsoft Edge CDP serving mobile/www/ (plus root index.html boot check).

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { startStaticServer } from './e2e_release/lib/preview_server.mjs';
import { createRunner, launchEdgeCdp } from './e2e_release/lib/edge_cdp.mjs';
import { capturePng, clickByText, clickSelector, evalFn, setViewport, sleep } from './e2e_release/lib/interaction.mjs';
import { assertBooted, navigateDock } from './e2e_release/lib/assertions.mjs';
import { runStaticAndAudioChecks } from './verify_v817_static_audio.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const DEFAULT_OUT_DIR = 'C:\\Users\\mshaf\\.gemini\\antigravity\\brain\\85ea52b6-86d2-4cbe-bf67-8b756862741a\\scratch\\screenshots';

const VP_PIXEL_11_XL = {
  key: '412x915',
  label: 'Pixel 11 Pro XL (targetSdk 35)',
  width: 412,
  height: 915,
  deviceScaleFactor: 2,
  mobile: true,
  insets: { top: 52, bottom: 24, left: 0, right: 0 }
};

const VP_NARROW_390 = {
  key: '390x844',
  label: 'Narrow Mobile Portrait',
  width: 390,
  height: 844,
  deviceScaleFactor: 2,
  mobile: true,
  insets: null
};

function parseCliArgs(argv) {
  const opts = {
    outDir: DEFAULT_OUT_DIR,
    baseline: false,
    skipStatic: false
  };
  for (const arg of argv) {
    if (arg.startsWith('--out-dir=')) {
      opts.outDir = path.resolve(arg.slice('--out-dir='.length));
    } else if (arg === '--baseline') {
      opts.baseline = true;
    } else if (arg === '--skip-static') {
      opts.skipStatic = true;
    } else if (arg === '--help' || arg === '-h') {
      console.log(`BeanTelligence v8.1.7 Screenshot & Safe-Area Harness
Usage:
  node scripts/capture_v817_screenshots.mjs [--out-dir=<path>] [--baseline] [--skip-static]`);
      process.exit(0);
    }
  }
  return opts;
}

async function applyTargetSdk35Insets(page, insets) {
  if (!insets) return;
  await evalFn(page, (ins) => {
    const root = document.documentElement;
    if (!root) return;
    root.style.setProperty('--bt-native-top', `${ins.top}px`);
    root.style.setProperty('--bt-native-bottom', `${ins.bottom}px`);
    root.style.setProperty('--bt-native-left', `${ins.left}px`);
    root.style.setProperty('--bt-native-right', `${ins.right}px`);
    window.dispatchEvent(new CustomEvent('bt-native-insets', { detail: ins }));
  }, insets);
  await sleep(120);
}

async function installInsetPreloadScript(page, insets) {
  if (!insets) return;
  await page.send('Page.addScriptToEvaluateOnNewDocument', {
    source: `
      (function() {
        const apply = () => {
          const root = document.documentElement;
          if (!root) return;
          root.style.setProperty('--bt-native-top', '${insets.top}px');
          root.style.setProperty('--bt-native-bottom', '${insets.bottom}px');
          root.style.setProperty('--bt-native-left', '${insets.left}px');
          root.style.setProperty('--bt-native-right', '${insets.right}px');
        };
        apply();
        document.addEventListener('DOMContentLoaded', apply);
      })();
    `
  });
}

async function inspectScreenInvariants(page, {
  name,
  vp,
  checkTimerBeanjamin = false,
  checkNarrowControls = false,
  checkBrewStudio = false,
  checkPostbrew = false,
  checkBagInput = false,
  checkGearDial = false
}) {
  const data = await evalFn(page, (opts) => {
    const isVis = (el) => {
      if (!el) return false;
      for (let cur = el; cur && cur.nodeType === 1; cur = cur.parentElement) {
        if (cur.hasAttribute('hidden')) return false;
        const st = getComputedStyle(cur);
        if (st.display === 'none' || st.visibility === 'hidden' || Number(st.opacity) === 0) return false;
      }
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    };

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const docScrollWidth = document.documentElement ? document.documentElement.scrollWidth : vw;
    const bodyScrollWidth = document.body ? document.body.scrollWidth : vw;

    // 1. Top interactive controls check (#studio-top-bar, .bt-bar-hero-topbar, #top-chrome)
    // Only check elements that are at scrollY===0 or fixed/sticky so below-fold scroll doesn't yield false negative tops.
    const topBarHits = [];
    const topContainers = document.querySelectorAll('#studio-top-bar, .bt-bar-hero-topbar, #top-chrome');
    for (const cont of topContainers) {
      if (!isVis(cont)) continue;
      const contFixedOrTop = window.scrollY <= 1 || ['fixed', 'sticky'].includes(getComputedStyle(cont).position);
      if (!contFixedOrTop) continue;
      for (const el of cont.querySelectorAll('button, a, [role="button"], [role="tab"], input')) {
        if (!isVis(el)) continue;
        const r = el.getBoundingClientRect();
        topBarHits.push({
          container: cont.id || cont.className || 'topbar',
          id: el.id || '',
          text: (el.innerText || el.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim().slice(0, 32),
          top: Math.round(r.top * 10) / 10,
          bottom: Math.round(r.bottom * 10) / 10,
          left: Math.round(r.left * 10) / 10,
          right: Math.round(r.right * 10) / 10
        });
      }
    }

    // 2. Bottom dock clearance check
    const dockEl = document.getElementById('bottom-dock');
    let dockRect = null;
    const dockButtons = [];
    if (isVis(dockEl)) {
      const dr = dockEl.getBoundingClientRect();
      dockRect = {
        top: Math.round(dr.top * 10) / 10,
        bottom: Math.round(dr.bottom * 10) / 10,
        height: Math.round(dr.height * 10) / 10
      };
      for (const btn of dockEl.querySelectorAll('button, [data-dock]')) {
        if (!isVis(btn)) continue;
        const br = btn.getBoundingClientRect();
        dockButtons.push({
          dock: btn.dataset?.dock || btn.id || '',
          top: Math.round(br.top * 10) / 10,
          bottom: Math.round(br.bottom * 10) / 10
        });
      }
    }

    // 3. Narrow control hiding check (.bt-hide-narrow on #studio-top-bar)
    const hiddenNarrowControls = [];
    if (opts.checkNarrowControls) {
      const studioBar = document.getElementById('studio-top-bar');
      if (isVis(studioBar)) {
        for (const id of ['top-cafe-jump', 'studio-lamp-btn']) {
          const el = document.getElementById(id);
          if (el && !isVis(el)) {
            hiddenNarrowControls.push(id);
          }
        }
      }
      for (const el of document.querySelectorAll('.bt-hide-narrow')) {
        if (!el.closest('[hidden]') && !isVis(el)) {
          hiddenNarrowControls.push(el.id || String(el.className || 'bt-hide-narrow'));
        }
      }
    }

    // 4. Visible °C text check in body.innerText
    const bodyText = document.body ? (document.body.innerText || '') : '';
    const celsiusMatches = [];
    const rxC = /[^\n]{0,24}(?:°\s*C\b|℃)[^\n]{0,24}/g;
    let m;
    while ((m = rxC.exec(bodyText)) !== null) {
      celsiusMatches.push(m[0].replace(/\s+/g, ' ').trim());
      if (celsiusMatches.length >= 10) break;
    }

    // 5. Beanjamin visibility check on timer
    const timerBeanjamin = [];
    if (opts.checkTimerBeanjamin) {
      const sels = '[data-beanjamin], .bt-beanjamin, .bt-timer-orb-coach, #studio-mascot-img';
      for (const el of document.querySelectorAll(sels)) {
        if (isVis(el)) {
          const r = el.getBoundingClientRect();
          timerBeanjamin.push({
            tag: el.tagName,
            id: el.id || '',
            cls: String(el.className || '').slice(0, 60),
            w: Math.round(r.width),
            h: Math.round(r.height)
          });
        }
      }
    }

    // 6. Clipped controls outside viewport width (ignoring items inside intentional overflow-x: auto/scroll strips)
    const clippedControls = [];
    for (const el of document.querySelectorAll('button, [role="button"], [role="tab"], input, [data-dock]')) {
      if (!isVis(el)) continue;
      let inScrollStrip = false;
      for (let cur = el.parentElement; cur && cur.nodeType === 1; cur = cur.parentElement) {
        const ox = getComputedStyle(cur).overflowX;
        if (ox === 'auto' || ox === 'scroll') { inScrollStrip = true; break; }
      }
      if (inScrollStrip) continue;
      const r = el.getBoundingClientRect();
      if (r.right > vw + 2 || r.left < -2) {
        clippedControls.push({
          id: el.id || '',
          text: (el.innerText || el.getAttribute('aria-label') || '').trim().slice(0, 24),
          left: Math.round(r.left),
          right: Math.round(r.right),
          vw
        });
      }
    }

    const cs = getComputedStyle(document.documentElement);

    // 7. Screen-specific v8.1.7 visual regression checks
    const visualChecks = {
      timerOrder: null,
      brewStudioChecks: null,
      postbrewChecks: null,
      bagInputChecks: null,
      gearDialChecks: null
    };

    if (opts.checkTimerBeanjamin) {
      const heroEl = document.getElementById('bt-timer-giant-hero');
      const heroTop = heroEl && isVis(heroEl) ? Math.round(heroEl.getBoundingClientRect().top) : null;
      let kineticsTop = null;
      const waveSvg = document.getElementById('kinetics-wave-svg');
      if (waveSvg && isVis(waveSvg)) {
        const card = waveSvg.closest('section, .bt-card-v6, .kraft-tag, div') || waveSvg;
        kineticsTop = Math.round(card.getBoundingClientRect().top);
      }
      for (const el of document.querySelectorAll('#mob-timer section, #mob-timer .bt-card-v6, #mob-timer .kraft-tag')) {
        if (!isVis(el)) continue;
        const txt = el.innerText || '';
        if (/Golden-Sip Cooling Curve|Solute Kinetics/i.test(txt)) {
          const t = Math.round(el.getBoundingClientRect().top);
          if (kineticsTop === null || t < kineticsTop) kineticsTop = t;
        }
      }
      visualChecks.timerOrder = { heroTop, kineticsTop };
    }

    if (opts.checkBrewStudio) {
      const tilesRoot = document.getElementById('bt-step3-6tiles');
      let grindTileInfo = null;
      if (tilesRoot && isVis(tilesRoot)) {
        const tileDivs = Array.from(tilesRoot.children);
        const grindTile = tileDivs.find((d) => /Grind Size/i.test(d.innerText || ''));
        if (grindTile) {
          const tileChildren = Array.from(grindTile.querySelectorAll('div, span')).map((c) => ({
            text: (c.innerText || '').trim(),
            scrollW: c.scrollWidth,
            clientW: c.clientWidth,
            clipped: c.scrollWidth > c.clientWidth + 1
          }));
          const rawText = (grindTile.innerText || '').replace(/\s+/g, ' ').trim();
          const hasUnclosedParen = /\([^)]*$/.test(rawText);
          grindTileInfo = {
            found: true,
            rawText,
            tileClipped: grindTile.scrollWidth > grindTile.clientWidth + 1,
            anyChildClipped: tileChildren.some((c) => c.clipped),
            hasUnclosedParen,
            tileChildren
          };
        } else {
          grindTileInfo = { found: false };
        }
      }
      const studioStage = document.getElementById('mob-recipe') || document.getElementById('bt-step3-studio-stage') || document.getElementById('mount');
      const stageText = studioStage ? (studioStage.innerText || '') : '';
      const hasScienceBaseline = /Science-Synthesized Baseline/i.test(stageText);

      // Check Pair BLE Kettle visibility
      const kettleBtn = document.getElementById('bt-step3-kettle-ble-btn');
      const hasPairBleKettle = Boolean(kettleBtn && isVis(kettleBtn)) || /Pair BLE Kettle/i.test(stageText);

      // Check xBloom cockpit primary actions vs troubleshooting text
      let xbloomLayout = null;
      const xbCard = document.querySelector('#bt-xbloom-console, .bt-xbloom-cockpit-card');
      if (xbCard && isVis(xbCard)) {
        const actionIds = [
          'bt-xbloom-pair-ble-btn',
          'bt-xbloom-top-push-btn',
          'bt-xbloom-top-start-btn',
          'bt-xbloom-send-ble-btn',
          'bt-xbloom-start-ble-btn'
        ];
        const visibleActions = actionIds
          .map((id) => document.getElementById(id))
          .filter((el) => el && isVis(el))
          .map((el) => ({ id: el.id, top: Math.round(el.getBoundingClientRect().top), bottom: Math.round(el.getBoundingClientRect().bottom) }));
        const maxActionBottom = visibleActions.length ? Math.max(...visibleActions.map((a) => a.bottom)) : null;

        let troubleshootTop = null;
        let troubleshootVisible = false;
        for (const el of xbCard.querySelectorAll('span, p, div, details, summary')) {
          if (!isVis(el)) continue;
          const t = (el.textContent || '').trim();
          if (/Android Settings\s*->\s*Apps\s*->\s*xBloom|Force stop|Close the official xBloom|Notification Shade/i.test(t)) {
            troubleshootVisible = true;
            const top = Math.round(el.getBoundingClientRect().top);
            if (el.tagName === 'SPAN' || el.tagName === 'P') {
              troubleshootTop = troubleshootTop === null ? top : Math.min(troubleshootTop, top);
            } else if (troubleshootTop === null) {
              troubleshootTop = top;
            }
          }
        }
        xbloomLayout = {
          visibleActionsCount: visibleActions.length,
          visibleActions,
          maxActionBottom,
          troubleshootVisible,
          troubleshootTop
        };
      }

      visualChecks.brewStudioChecks = {
        isXbloom: Boolean(xbCard && isVis(xbCard)),
        grindTileInfo,
        hasScienceBaseline,
        hasPairBleKettle,
        xbloomLayout
      };
    }

    if (opts.checkPostbrew) {
      const starBtns = Array.from(document.querySelectorAll('#bean-rating-row button')).filter(isVis).map((b) => {
        const r = b.getBoundingClientRect();
        return {
          w: Math.round(r.width * 10) / 10,
          h: Math.round(r.height * 10) / 10,
          diff: Math.round(Math.abs(r.width - r.height) * 10) / 10
        };
      });
      const tasteRoot = document.getElementById('mob-taste') || document.getElementById('mount');
      const ctaAsciiArrows = [];
      if (tasteRoot) {
        for (const btn of tasteRoot.querySelectorAll('button')) {
          if (!isVis(btn)) continue;
          const txt = (btn.innerText || '').replace(/\s+/g, ' ').trim();
          if (/->/.test(txt) && /(Save|Lock|Doctor|Finish|Grade|Journal)/i.test(txt)) {
            ctaAsciiArrows.push({ id: btn.id || '', text: txt.slice(0, 80) });
          }
        }
      }
      visualChecks.postbrewChecks = {
        starCount: starBtns.length,
        starBtns,
        ctaAsciiArrows
      };
    }

    if (opts.checkBagInput) {
      const beansRoot = document.getElementById('mob-beans') || document.getElementById('mount');
      const idCard = document.getElementById('bt-step1-identity-card') || beansRoot;
      const inputChecks = [];
      if (idCard) {
        const canvas = document.createElement('canvas');
        const ctx2d = canvas.getContext('2d');
        for (const inp of idCard.querySelectorAll('input[type="text"], input:not([type])')) {
          if (!isVis(inp)) continue;
          const ph = inp.getAttribute('placeholder') || '';
          const aria = inp.getAttribute('aria-label') || '';
          const lbl = inp.id ? (document.querySelector(`label[for="${inp.id}"]`)?.innerText || '') : (inp.closest('label')?.innerText || '');
          const meta = `${ph} ${aria} ${lbl}`;
          if (!/roaster|onyx|coffee|ethiopia|bag/i.test(meta)) continue;
          const r = inp.getBoundingClientRect();
          const st = getComputedStyle(inp);
          let phFits = true;
          if (ctx2d && ph) {
            ctx2d.font = `${st.fontWeight || '400'} ${st.fontSize || '16px'} ${st.fontFamily || 'sans-serif'}`;
            const phW = ctx2d.measureText(ph).width;
            const availW = inp.clientWidth - parseFloat(st.paddingLeft || '0') - parseFloat(st.paddingRight || '0');
            phFits = phW <= availW + 2;
          }
          inputChecks.push({
            id: inp.id || '',
            placeholder: ph,
            width: Math.round(r.width),
            phFits
          });
        }
      }
      const degasSvg = document.getElementById('kraft-degas-svg');
      const hasDegasSvg = Boolean(degasSvg && isVis(degasSvg));
      const allBeansText = beansRoot ? (beansRoot.innerText || '') : '';
      const hasWeightControl = Boolean(
        beansRoot && (
          beansRoot.querySelector('input[name*="weight" i], input[id*="weight" i], input[aria-label*="weight" i], input[placeholder*="250" i]') ||
          /bag\s*weight|weight\s*\(g\)|250\s*g/i.test(allBeansText)
        )
      );
      const hasPriceControl = Boolean(
        beansRoot && (
          beansRoot.querySelector('input[name*="price" i], input[id*="price" i], input[aria-label*="price" i]') ||
          /bag\s*price|price\s*\(/i.test(allBeansText)
        )
      );
      const hasRoastDateControl = Boolean(
        beansRoot && (
          beansRoot.querySelector('input[type="date"], #bt-step1-roast-date-card, #bt-step1-pick-date-btn')
        )
      );
      visualChecks.bagInputChecks = {
        inputChecks,
        hasDegasSvg,
        hasWeightControl,
        hasPriceControl,
        hasRoastDateControl
      };
    }

    if (opts.checkGearDial) {
      const gearRoot = document.getElementById('mob-gear') || document.getElementById('mount');
      let mySetupBtn = document.getElementById('bt-step2-edit-gear-btn');
      if (!mySetupBtn && gearRoot) {
        mySetupBtn = Array.from(gearRoot.querySelectorAll('button')).find((b) => /My Setup/i.test(b.innerText || ''));
      }
      const xbloomTile = gearRoot
        ? (gearRoot.querySelector('[data-brw="xbloom"], [data-brewer-key="xbloom"], .shelf-bag[data-brw="xbloom"]') ||
          Array.from(gearRoot.querySelectorAll('.shelf-bag')).find((el) => /xBloom/i.test(el.innerText || '')))
        : null;
      const mySetupRect = mySetupBtn && isVis(mySetupBtn) ? mySetupBtn.getBoundingClientRect() : null;
      const xbloomTileRect = xbloomTile && isVis(xbloomTile) ? xbloomTile.getBoundingClientRect() : null;
      visualChecks.gearDialChecks = {
        hasMySetup: Boolean(mySetupRect),
        hasXbloomTile: Boolean(xbloomTileRect),
        mySetupBottom: mySetupRect ? Math.round(mySetupRect.bottom * 10) / 10 : null,
        xbloomTop: xbloomTileRect ? Math.round(xbloomTileRect.top * 10) / 10 : null
      };
    }

    return {
      vw,
      vh,
      docScrollWidth,
      bodyScrollWidth,
      safeTopCss: cs.getPropertyValue('--safe-top').trim(),
      safeBottomCss: cs.getPropertyValue('--safe-bottom').trim(),
      nativeTopVar: cs.getPropertyValue('--bt-native-top').trim(),
      nativeBottomVar: cs.getPropertyValue('--bt-native-bottom').trim(),
      topBarHits,
      dockRect,
      dockButtons,
      hiddenNarrowControls,
      celsiusMatches,
      timerBeanjamin,
      clippedControls,
      visualChecks
    };
  }, { checkTimerBeanjamin, checkNarrowControls, checkBrewStudio, checkPostbrew, checkBagInput, checkGearDial });

  const violations = [];
  if (data.docScrollWidth > data.vw + 1 || data.bodyScrollWidth > data.vw + 1) {
    violations.push(`Horizontal overflow: docScrollWidth=${data.docScrollWidth}, bodyScrollWidth=${data.bodyScrollWidth}, innerWidth=${data.vw}`);
  }
  if (vp.insets) {
    const minTopRequired = vp.insets.top;
    const topViolators = data.topBarHits.filter((h) => h.top < minTopRequired - 0.5);
    if (topViolators.length > 0) {
      violations.push(`Top inset overlap (< ${minTopRequired}px): ${JSON.stringify(topViolators.slice(0, 4))}`);
    }
    const maxBottomAllowed = data.vh - vp.insets.bottom;
    if (data.dockRect && data.dockRect.bottom > maxBottomAllowed + 0.5) {
      violations.push(`Bottom dock overlaps gesture bar: dock.bottom=${data.dockRect.bottom} > ${maxBottomAllowed}`);
    }
    const dockBtnViolators = data.dockButtons.filter((b) => b.bottom > maxBottomAllowed + 0.5);
    if (dockBtnViolators.length > 0) {
      violations.push(`Dock button(s) overlap gesture bar (> ${maxBottomAllowed}px): ${JSON.stringify(dockBtnViolators.slice(0, 4))}`);
    }
  }
  if (checkNarrowControls && data.hiddenNarrowControls.length > 0) {
    violations.push(`Controls hidden on narrow viewport: ${JSON.stringify(data.hiddenNarrowControls)}`);
  }
  if (data.celsiusMatches.length > 0) {
    violations.push(`Visible °C text in UI: ${JSON.stringify(data.celsiusMatches)}`);
  }
  if (checkTimerBeanjamin && data.timerBeanjamin.length > 0) {
    violations.push(`Beanjamin visible on timer: ${JSON.stringify(data.timerBeanjamin)}`);
  }
  if (data.clippedControls.length > 0) {
    violations.push(`Clipped controls outside viewport: ${JSON.stringify(data.clippedControls.slice(0, 4))}`);
  }
  if (page.exceptions.length > 0) {
    violations.push(`Runtime exceptions: ${page.exceptions.map((e) => e.message).join(' | ')}`);
  }

  const vc = data.visualChecks || {};
  if (vc.timerOrder) {
    if (vc.timerOrder.heroTop === null) {
      violations.push('Timer #bt-timer-giant-hero missing or hidden');
    } else if (vc.timerOrder.kineticsTop !== null && !(vc.timerOrder.heroTop < vc.timerOrder.kineticsTop)) {
      violations.push(`Timer #bt-timer-giant-hero (top=${vc.timerOrder.heroTop}) is NOT above Golden-Sip/Solute Kinetics card (top=${vc.timerOrder.kineticsTop})`);
    }
  }
  if (vc.brewStudioChecks) {
    const b = vc.brewStudioChecks;
    if (b.hasScienceBaseline) {
      violations.push('Brew Studio hero heading shows generic "Science-Synthesized Baseline" instead of active coffee name');
    }
    if (!b.grindTileInfo || !b.grindTileInfo.found) {
      violations.push('Brew Studio Grind Size tile missing in #bt-step3-6tiles');
    } else {
      if (b.grindTileInfo.tileClipped || b.grindTileInfo.anyChildClipped) {
        violations.push(`Brew Studio Grind Size tile horizontally clipped: ${JSON.stringify(b.grindTileInfo.tileChildren)}`);
      }
      if (b.grindTileInfo.hasUnclosedParen) {
        violations.push(`Brew Studio Grind Size label truncated mid-parenthesis: "${b.grindTileInfo.rawText}"`);
      }
    }
    if (b.isXbloom) {
      if (b.hasPairBleKettle) {
        violations.push('"Pair BLE Kettle" must not render when self-heating xBloom Studio is selected');
      }
      if (b.xbloomLayout) {
        if (b.xbloomLayout.visibleActionsCount === 0) {
          violations.push('xBloom primary action buttons (Pair/Push/Start) missing or hidden');
        }
        if (b.xbloomLayout.troubleshootVisible) {
          if (b.xbloomLayout.maxActionBottom !== null && b.xbloomLayout.troubleshootTop !== null && !(b.xbloomLayout.maxActionBottom < b.xbloomLayout.troubleshootTop)) {
            violations.push(`Primary xBloom actions (bottom=${b.xbloomLayout.maxActionBottom}) do not sit above troubleshooting text (top=${b.xbloomLayout.troubleshootTop})`);
          } else {
            violations.push('xBloom BLE troubleshooting text is expanded instead of collapsed behind primary actions');
          }
        }
      }
    }
  }
  if (vc.postbrewChecks) {
    const p = vc.postbrewChecks;
    if (p.starCount < 5) {
      violations.push(`Expected 5 star rating buttons on postbrew-score, found ${p.starCount}`);
    } else {
      const nonSquare = p.starBtns.filter((s) => s.diff > 4);
      if (nonSquare.length > 0) {
        violations.push(`Star rating button(s) not ~1:1 square (|w-h| > 4px): ${JSON.stringify(nonSquare)}`);
      }
    }
    if (p.ctaAsciiArrows.length > 0) {
      violations.push(`Post-brew CTA contains literal ASCII "->": ${JSON.stringify(p.ctaAsciiArrows)}`);
    }
  }
  if (vc.bagInputChecks) {
    const bag = vc.bagInputChecks;
    const narrowOrClipped = bag.inputChecks.filter((i) => i.width < 240 && !i.phFits);
    if (narrowOrClipped.length > 0) {
      violations.push(`Roaster/Coffee Name input(s) too narrow (<240px) with clipped placeholder: ${JSON.stringify(narrowOrClipped)}`);
    }
    if (!bag.hasDegasSvg) {
      violations.push('#kraft-degas-svg degas curve missing on bag-input');
    }
    if (!bag.hasWeightControl) {
      violations.push('Bag weight control missing on bag-input');
    }
    if (!bag.hasPriceControl) {
      violations.push('Bag price control missing on bag-input');
    }
    if (!bag.hasRoastDateControl) {
      violations.push('Roast date control missing on bag-input');
    }
  }
  if (vc.gearDialChecks) {
    const g = vc.gearDialChecks;
    if (!g.hasMySetup) {
      violations.push('"My Setup" utility pill button missing or hidden on #mob-gear');
    } else if (!g.hasXbloomTile) {
      violations.push('xBloom brewer tile missing or hidden on #mob-gear');
    } else if (!(g.mySetupBottom <= g.xbloomTop - 4)) {
      violations.push(`"My Setup" pill (bottom=${g.mySetupBottom}) touches/overlaps xBloom brewer card (top=${g.xbloomTop}); expected bottom <= top - 4`);
    }
  }

  return {
    screen: name,
    viewport: vp.key,
    insets: vp.insets || null,
    passed: violations.length === 0,
    violations,
    metrics: {
      vw: data.vw,
      vh: data.vh,
      docScrollWidth: data.docScrollWidth,
      minTopBarButtonTop: data.topBarHits.length ? Math.min(...data.topBarHits.map((h) => h.top)) : null,
      dockBottom: data.dockRect ? data.dockRect.bottom : null,
      maxDockBtnBottom: data.dockButtons.length ? Math.max(...data.dockButtons.map((b) => b.bottom)) : null,
      celsiusCount: data.celsiusMatches.length,
      timerBeanjaminCount: data.timerBeanjamin.length,
      hiddenNarrowCount: data.hiddenNarrowControls.length
    }
  };
}

async function seedCellarAndJournalData(page) {
  await evalFn(page, () => {
    const today = '2026-12-06';
    const roast = '2026-11-28';
    const sampleBag = [{
      kind: 'bag',
      coffee: 'Worka Sakaro',
      roaster: 'Sey',
      coffee_id: 'cf-worka-sakaro',
      sym: '$',
      price: 24,
      size: 250,
      unit: 'g',
      rem_g: 190,
      date: today,
      roast,
      rdate: roast,
      finished: '',
      origin: 'Ethiopia',
      process: 'Washed',
      rlevel: 'light'
    }];
    if (window.BTStorage && typeof window.BTStorage.savePrices === 'function') {
      window.BTStorage.savePrices(sampleBag);
    } else {
      localStorage.setItem('brew-and-cup-prices-v1', JSON.stringify(sampleBag));
    }
    if (window.BTStorage && typeof window.BTStorage.buildRow === 'function' && typeof window.BTStorage.keepInBrowser === 'function') {
      const a = window.BTShell?.getApp ? window.BTShell.getApp() : null;
      if (a) {
        a.coffee.name = 'Worka Sakaro';
        a.coffee.roaster = 'Sey';
        a.coffee.roast_date = roast;
        a.coffee.origin = 'Ethiopia';
        a.coffee.process = 'Washed';
        a.coffee.roast = 'light';
      }
      const row = window.BTStorage.buildRow({
        id: 'row-v817-seed-1',
        coffee_id: 'cf-worka-sakaro',
        cupping_date: today,
        coffee_name: 'Worka Sakaro',
        roaster: 'Sey',
        roast_date: roast,
        brew_method: 'v60',
        brew_dose_g: '15',
        brew_water_g: '250',
        brew_ratio: '16.7',
        brew_temp_f: '203',
        brew_grind_setting: '24 clicks',
        my_rating_stars: '4.5',
        general_notes: 'Jasmine, peach tea, clean honey finish.'
      });
      window.BTStorage.keepInBrowser(row);
    }
  });
}

async function runRootBootSmokeCheck(repoRoot) {
  let srv = null;
  let edge = null;
  try {
    srv = await startStaticServer({ rootDir: repoRoot, serveWww: false });
    edge = await launchEdgeCdp();
    const edgeRef = { current: edge };
    const runner = createRunner({ edgeRef, recycleEdge: async () => edge, baseUrl: srv.baseUrl, repoRoot, opts: {} });
    return await runner.withIsolatedPage(async (page) => {
      await setViewport(page, VP_PIXEL_11_XL);
      await page.goto('/index.html');
      const boot = await assertBooted(page);
      return {
        ok: Boolean(boot.booted) && page.exceptions.length === 0,
        boot,
        exceptions: page.exceptions
      };
    });
  } finally {
    if (edge) await edge.close().catch(() => {});
    if (srv) await srv.close().catch(() => {});
  }
}

async function captureScreen(runner, outDir, opts) {
  return runner.withIsolatedPage(async (page) => {
    await setViewport(page, opts.vp);
    if (opts.vp.insets) {
      await installInsetPreloadScript(page, opts.vp.insets);
    }
    await page.goto(opts.route || '/index.html');
    await assertBooted(page);
    if (opts.vp.insets) {
      await applyTargetSdk35Insets(page, opts.vp.insets);
    }
    if (opts.setup) {
      await opts.setup(page);
      if (opts.vp.insets) {
        await applyTargetSdk35Insets(page, opts.vp.insets);
      }
    }
    await sleep(220);
    const pngPath = path.join(outDir, opts.filename);
    const shot = await capturePng(page, pngPath);
    const check = await inspectScreenInvariants(page, {
      name: opts.filename,
      vp: opts.vp,
      checkTimerBeanjamin: Boolean(opts.checkTimerBeanjamin),
      checkNarrowControls: Boolean(opts.checkNarrowControls),
      checkBrewStudio: Boolean(opts.checkBrewStudio),
      checkPostbrew: Boolean(opts.checkPostbrew),
      checkBagInput: Boolean(opts.checkBagInput),
      checkGearDial: Boolean(opts.checkGearDial)
    });
    return { filename: opts.filename, path: shot.path, bytes: shot.bytes, ...check };
  });
}

async function main() {
  const opts = parseCliArgs(process.argv.slice(2));
  fs.mkdirSync(opts.outDir, { recursive: true });

  console.log(`\n=== BeanTelligence v8.1.7 Deterministic Screenshot & Safe-Area Suite ===`);
  console.log(`Output dir: ${opts.outDir}`);
  console.log(`Mode: ${opts.baseline ? 'BASELINE (log failures as observations)' : 'STRICT GATE'}`);

  // 1. Root index.html smoke boot check
  const rootBoot = await runRootBootSmokeCheck(REPO_ROOT);
  console.log(`\n[Root index.html boot] ok=${rootBoot.ok}, hasCore=${rootBoot.boot?.hasCore}, hasStorage=${rootBoot.boot?.hasStorage}`);

  // 2. Serve mobile/www/ over localhost HTTP + launch Edge CDP
  let srv = null;
  const edgeRef = { current: null };
  const recycleEdge = async () => {
    if (edgeRef.current) await edgeRef.current.close().catch(() => {});
    edgeRef.current = await launchEdgeCdp();
    return edgeRef.current;
  };

  try {
    srv = await startStaticServer({ rootDir: REPO_ROOT, serveWww: true });
    await recycleEdge();
    const runner = createRunner({ edgeRef, recycleEdge, baseUrl: srv.baseUrl, repoRoot: REPO_ROOT, opts });

    const screens = [
      {
        filename: 'bar-home.png',
        vp: VP_PIXEL_11_XL,
        setup: null
      },
      {
        filename: 'bar-home-390.png',
        vp: VP_NARROW_390,
        checkNarrowControls: true,
        setup: null
      },
      {
        filename: 'brew-studio.png',
        vp: VP_PIXEL_11_XL,
        checkBrewStudio: true,
        setup: async (page) => {
          await navigateDock(page, 'recipe');
        }
      },
      {
        filename: 'brew-studio-390.png',
        vp: VP_NARROW_390,
        checkNarrowControls: true,
        checkBrewStudio: true,
        setup: async (page) => {
          await navigateDock(page, 'recipe');
        }
      },
      {
        filename: 'gear-dial.png',
        vp: VP_PIXEL_11_XL,
        checkGearDial: true,
        setup: async (page) => {
          await navigateDock(page, 'gear');
        }
      },
      {
        filename: 'bag-input.png',
        vp: VP_PIXEL_11_XL,
        checkBagInput: true,
        setup: async (page) => {
          await navigateDock(page, 'beans');
          await evalFn(page, () => window.scrollTo(0, 0));
        }
      },
      {
        filename: 'cellar-edit.png',
        vp: VP_PIXEL_11_XL,
        setup: async (page) => {
          await seedCellarAndJournalData(page);
          await page.goto('/index.html?route=journal');
          await assertBooted(page);
          await applyTargetSdk35Insets(page, VP_PIXEL_11_XL.insets);
          await sleep(180);
          // Open inline Brew Edit panel so cupping_date / Brew Date editor & Edit UI is visible
          const openedEdit = await evalFn(page, () => {
            const btns = Array.from(document.querySelectorAll('#mount button'));
            const editBtn = btns.find((b) => /^Edit(\s+Brew)?$/i.test((b.innerText || '').trim()));
            if (editBtn) {
              editBtn.click();
              window.scrollTo(0, 0);
              return true;
            }
            return false;
          });
          if (openedEdit) await sleep(180);
        }
      },
      {
        filename: 'timer-guidance.png',
        vp: VP_PIXEL_11_XL,
        checkTimerBeanjamin: true,
        setup: async (page) => {
          await navigateDock(page, 'timer');
          const startSel = await evalFn(page, () => {
            for (const s of ['#bt-timer-start-pause-btn', '#bt-timer-sticky-start', '#chrono-play-btn']) {
              const el = document.querySelector(s);
              if (el && !el.disabled && getComputedStyle(el).display !== 'none') return s;
            }
            return null;
          });
          if (startSel) {
            await clickSelector(page, startSel);
            await sleep(450);
          }
        }
      },
      {
        filename: 'timer-guidance-390.png',
        vp: VP_NARROW_390,
        checkTimerBeanjamin: true,
        setup: async (page) => {
          await navigateDock(page, 'timer');
          const startSel = await evalFn(page, () => {
            for (const s of ['#bt-timer-start-pause-btn', '#bt-timer-sticky-start', '#chrono-play-btn']) {
              const el = document.querySelector(s);
              if (el && !el.disabled && getComputedStyle(el).display !== 'none') return s;
            }
            return null;
          });
          if (startSel) {
            await clickSelector(page, startSel);
            await sleep(450);
          }
        }
      },
      {
        filename: 'postbrew-score.png',
        vp: VP_PIXEL_11_XL,
        checkPostbrew: true,
        setup: async (page) => {
          await navigateDock(page, 'taste');
        }
      },
      {
        filename: 'xbloom-studio.png',
        vp: VP_PIXEL_11_XL,
        checkBrewStudio: true,
        setup: async (page) => {
          await navigateDock(page, 'gear');
          await clickSelector(page, '[data-brw="xbloom"]');
          await sleep(160);
          await navigateDock(page, 'recipe');
        }
      },
      {
        filename: 'settings-gear.png',
        vp: VP_PIXEL_11_XL,
        setup: async (page) => {
          await page.goto('/index.html?route=menu');
          await assertBooted(page);
          await applyTargetSdk35Insets(page, VP_PIXEL_11_XL.insets);
        }
      }
    ];

    const screenResults = [];
    for (const s of screens) {
      const res = await captureScreen(runner, opts.outDir, s);
      screenResults.push(res);
      const statusTag = res.passed ? 'PASS' : (opts.baseline ? 'OBS ' : 'FAIL');
      console.log(`  [${statusTag}] ${res.filename} (${res.viewport}, ${res.bytes}B) topMin=${res.metrics.minTopBarButtonTop ?? 'n/a'} dockBottom=${res.metrics.dockBottom ?? 'n/a'} °C=${res.metrics.celsiusCount}`);
      if (!res.passed) {
        for (const v of res.violations) {
          console.log(`         -> ${v}`);
        }
      }
    }

    // 3. Static & audio verification helper (including live Edge timer audio cue smoke)
    let staticAudio = null;
    if (!opts.skipStatic) {
      staticAudio = await runStaticAndAudioChecks({
        repoRoot: REPO_ROOT,
        skipEdge: false,
        existingRunner: runner
      });
      console.log(`\n[Static/Audio] °C hits=${staticAudio.celsiusScan.hitCount}, audioCountsOk=${staticAudio.audioCounts.ok}, timerAudioSmokeOk=${staticAudio.timerAudioSmoke?.ok}`);
    }

    const allScreensPassed = screenResults.every((r) => r.passed);
    const overallPassed = rootBoot.ok && allScreensPassed && (!staticAudio || staticAudio.ok);

    const report = {
      generatedAt: new Date().toISOString(),
      mode: opts.baseline ? 'baseline' : 'strict',
      outDir: opts.outDir,
      rootBoot,
      screens: screenResults,
      staticAudio: staticAudio ? {
        ok: staticAudio.ok,
        celsiusHitCount: staticAudio.celsiusScan.hitCount,
        celsiusSampleHits: staticAudio.celsiusScan.hits.slice(0, 40),
        audioCounts: staticAudio.audioCounts,
        timerAudioSmoke: staticAudio.timerAudioSmoke
      } : null,
      overallPassed
    };

    const reportPath = path.join(opts.outDir, 'capture_report.json');
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    console.log(`\nReport written: ${reportPath}`);

    if (!opts.baseline && !overallPassed) {
      process.exitCode = 1;
    }
  } finally {
    if (edgeRef.current) await edgeRef.current.close().catch(() => {});
    if (srv) await srv.close().catch(() => {});
  }
}

main().catch((err) => {
  console.error('[capture_v817_screenshots Fatal]', err);
  process.exit(1);
});
