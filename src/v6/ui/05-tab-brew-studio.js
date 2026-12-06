/* ==========================================================================
   BeanTelligence v6.2 — 05-tab-brew-studio.js
   Tab 1: Brew Studio Orchestrator
   - Morning Command Center ('door', screenDoor) + Dual-Draft Isolation
   - 5-Step Guided Home Trail:
       1. Coffee ('coffee' -> window.BTCoffeeEntry.renderStep1)
       2. Brewer, Filter & Grinder ('method', screenMethod — 4 Physics Families,
          23 Brewers, Top Bean Match, 19+ Sub-Modes, 68 Filters, 52+ Grinders)
       3. Scannable Numbers-First Recipe ('brew', screenBrew — 6 Hero Tiles,
          Tap-to-Tune BTSheet Drawers, Kettle Fill, Philips 5500 22-Drink Bezel,
          Fellow Aiden 1-Dot/3-Dot, xBloom Studio 4-Pour, Brew Twin, QR Share)
       4. Audible & Spoken Kitchen Chronograph ('timer' — BTTimerAudio Voice +
          3-2-1 Pips + 880/1318 Hz Chimes, 256px BTChronoDial, Ghost Pacer,
          Above-the-Fold Transport Controls, Wake Lock, BLE Scale Auto-Pilot)
       5. Taste & Perfect ('taste' -> window.BTTasteStep.renderStep5)
   Zero Unicode Emojis · Real \u2192 Arrows · >=16px Inputs · Zero Slang
   ========================================================================== */

(function () {
  'use strict';

  var SVG_NS = 'http://www.w3.org/2000/svg';
  var SVG_TAGS = {
    svg: 1, path: 1, circle: 1, rect: 1, line: 1, polyline: 1, polygon: 1,
    g: 1, defs: 1, linearGradient: 1, radialGradient: 1, stop: 1, text: 1, tspan: 1
  };

  /* ==================== 0. SAFE DOM, SHELL, ICON & HAPTIC BRIDGES ==================== */
  function getShell() {
    return (typeof BTShell !== 'undefined' && BTShell) ? BTShell
      : (typeof window !== 'undefined' && window.BTShell ? window.BTShell : null);
  }

  function escHtmlLocal(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function dom(tag, props) {
    var sh = getShell();
    if (sh && typeof sh.h === 'function') {
      return sh.h.apply(sh, arguments);
    }
    var isSvg = !!SVG_TAGS[tag];
    var el = isSvg ? document.createElementNS(SVG_NS, tag) : document.createElement(tag || 'div');
    if (props && typeof props === 'object') {
      Object.keys(props).forEach(function (k) {
        var v = props[k];
        if (v == null || v === false) return;
        if (k === 'class' || k === 'className') {
          if (isSvg) el.setAttribute('class', String(v));
          else el.className = String(v);
        } else if (k === 'text') {
          el.textContent = String(v);
        } else if (k === 'html' || k === 'innerHTML') {
          el.innerHTML = String(v);
        } else if (k === 'value' && !isSvg) {
          el.value = String(v);
        } else if (k.slice(0, 2) === 'on' && typeof v === 'function') {
          el.addEventListener(k.slice(2).toLowerCase(), v);
        } else if (v === true) {
          if (!isSvg && (k === 'disabled' || k === 'checked' || k === 'hidden' || k === 'selected')) el[k] = true;
          else el.setAttribute(k, '');
        } else {
          el.setAttribute(k, String(v));
        }
      });
    }
    function appendChildSafe(c) {
      if (c == null || c === false || c === true) return;
      if (Array.isArray(c)) { c.forEach(appendChildSafe); return; }
      if (c.nodeType) el.appendChild(c);
      else el.appendChild(document.createTextNode(String(c)));
    }
    for (var i = 2; i < arguments.length; i++) appendChildSafe(arguments[i]);
    return el;
  }

  function getApp() {
    var sh = getShell();
    if (sh && sh.app) return sh.app;
    if (typeof window !== 'undefined' && window.__btApp) return window.__btApp;
    if (typeof app !== 'undefined' && app) return app;
    var fb = { coffee: {}, brew: { method: 'v60', dose: 15, water: 250, ratio: 16.7, tempC: 95 }, prefs: { tempUnit: 'F', waterUnit: 'g', coffeeUnit: 'g', gear: {}, toolModes: {} } };
    if (typeof window !== 'undefined') window.__btApp = fb;
    return fb;
  }

  function getCupState() {
    var sh = getShell();
    if (sh && sh.state) return sh.state;
    if (typeof window !== 'undefined' && window.__btState) return window.__btState;
    if (typeof state !== 'undefined' && state) return state;
    return { quick: {}, words: {}, cva: {} };
  }

  function saveDraft() {
    try {
      var sh = getShell();
      if (sh && typeof sh.scheduleDraft === 'function') sh.scheduleDraft();
    } catch (_) {}
  }

  function rerender() {
    try {
      var sh = getShell();
      if (sh && typeof sh.render === 'function') sh.render();
    } catch (_) {}
  }

  function showToast(msg, opts) {
    try {
      var sh = getShell();
      if (sh && typeof sh.toast === 'function') return sh.toast(msg, opts);
    } catch (_) {}
    return null;
  }

  function haptic(kind) {
    try {
      var bh = (typeof window !== 'undefined' && window.BTHaptics) ? window.BTHaptics : null;
      if (bh && typeof bh[kind || 'tick'] === 'function') bh[kind || 'tick']();
      else if (bh && typeof bh.tick === 'function') bh.tick();
    } catch (_) {}
  }

  function ico(name, size) {
    try {
      var bti = (typeof BTIcons !== 'undefined' && BTIcons) ? BTIcons : (typeof window !== 'undefined' ? window.BTIcons : null);
      if (bti && typeof bti.el === 'function') return bti.el(name || 'brew', { size: size || 18 });
    } catch (_) {}
    return dom('span', { class: 'bt-ico', 'aria-hidden': 'true' });
  }

  function brewerIco(methodKey, size) {
    try {
      var bti = (typeof BTIcons !== 'undefined' && BTIcons) ? BTIcons : (typeof window !== 'undefined' ? window.BTIcons : null);
      if (bti && typeof bti.forBrewer === 'function') return bti.forBrewer(methodKey || 'v60', { size: size || 20 });
    } catch (_) {}
    return ico('brew', size || 20);
  }

  function getDifficultyMode() {
    var sh = getShell();
    try {
      if (sh && typeof sh.getDifficulty === 'function') {
        var d = String(sh.getDifficulty() || '').toLowerCase();
        if (d === 'beginner' || d === 'moderate' || d === 'expert') return d;
      }
    } catch (_) {}
    var a = getApp();
    var p = (a && a.prefs) || {};
    if (p.level === 'new' || p.scienceLens === 'starter') return 'beginner';
    if (p.level === 'expert' || p.scienceLens === 'scientist' || p.scienceLens === 'xray') return 'expert';
    return 'moderate';
  }

  function getExperienceLens() {
    var diff = getDifficultyMode();
    if (diff === 'beginner') return 'starter';
    if (diff === 'expert') return 'scientist';
    return 'comfy';
  }

  function toolMode(key) {
    var sh = getShell();
    if (sh && typeof sh.btToolMode === 'function') return sh.btToolMode(key);
    var a = getApp();
    var tm = (a.prefs && a.prefs.toolModes) || {};
    if (key === 'brewersFilter') return tm.brewersFilter === 'owned' ? 'owned' : 'all';
    return tm[key] || 'optional';
  }

  function setToolMode(key, val) {
    var sh = getShell();
    if (sh && typeof sh.btSetToolMode === 'function') return sh.btSetToolMode(key, val);
    var a = getApp();
    a.prefs = a.prefs || {};
    a.prefs.toolModes = a.prefs.toolModes || {};
    a.prefs.toolModes[key] = val;
    saveDraft();
    return val;
  }

  function openSheet(keyOrCfg, payload, opts) {
    var sh = getShell();
    if (sh && sh.BTSheet && typeof sh.BTSheet.open === 'function') {
      return sh.BTSheet.open(keyOrCfg, payload, opts);
    }
    if (sh && typeof sh.openSheet === 'function') {
      return sh.openSheet(keyOrCfg, payload, opts);
    }
  }

  function closeSheet() {
    var sh = getShell();
    if (sh && sh.BTSheet && typeof sh.BTSheet.close === 'function') sh.BTSheet.close();
  }

  function upsertStep2ToVault(a) {
    try {
      a = a || getApp();
      if (!a || !a.coffee || !String(a.coffee.name || '').trim()) return;
      /* v7.4: never create a pseudo 'A + B Blend' vault record — each component bag keeps its own vault entry */
      if (a.coffee.isBlend === true) return;
      syncCoffeeObjAliases(a.coffee);
      syncBrewUnitAliases(a.brew);
      if (typeof window !== 'undefined' && window.BTStorage && typeof window.BTStorage.upsertCoffeeVaultRecord === 'function') {
        window.BTStorage.upsertCoffeeVaultRecord(a.coffee, a.brew);
      }
    } catch (_) {}
  }

  function resetLegacyAdjust(a) {
    if (!a || typeof a !== 'object') return;
    a.adjust = { grind: 0, ratio: 0, agit: '', tempC: 0 };
  }

  function finalizeActiveBlendIfEditing(a) {
    try {
      if (a && a.coffee && a.coffee.isBlend === true && !a.coffee._blendSummaryOn &&
          typeof window !== 'undefined' && window.BTCoffeeEntry && typeof window.BTCoffeeEntry.finalizeBlend === 'function') {
        window.BTCoffeeEntry.finalizeBlend(a.coffee);
      }
    } catch (_) {}
  }

  function goBrewStep(stepKey, extra) {
    var a = getApp();
    if (stepKey !== 'timer') stopActiveTimerSession(false);
    if (stepKey !== 'coffee' && a && a.brewStep === 'coffee') {
      finalizeActiveBlendIfEditing(a);
    }
    if (stepKey === 'brew' && a && a.brewStep === 'method' && a.coffee && String(a.coffee.name || '').trim()) {
      upsertStep2ToVault(a);
    }
    a.activeTab = 'brew';
    a.brewStep = stepKey;
    a.screen = stepKey;
    if (extra && extra.focusFix) a.focusFix = true;
    var sh = getShell();
    if (sh && typeof sh.go === 'function') {
      sh.go(stepKey, extra);
      /* Guarantee app.brewStep stays synced even if go('brew') treated 'brew' as tab key */
      if (a.activeTab === 'brew' && a.brewStep !== stepKey) {
        a.brewStep = stepKey;
        rerender();
      }
    } else {
      rerender();
    }
    saveDraft();
  }

  function navGoRoute(routeKey) {
    var sh = getShell();
    if (sh && typeof sh.go === 'function') {
      sh.go(routeKey);
      return;
    }
    if (sh && typeof sh.switchTab === 'function') {
      sh.switchTab(routeKey);
      return;
    }
    rerender();
  }

  function copyTextSafe(txt) {
    var s = String(txt == null ? '' : txt);
    try {
      if (typeof window !== 'undefined' && window.BTPlatform && typeof window.BTPlatform.copyText === 'function') {
        window.BTPlatform.copyText(s);
        return true;
      }
    } catch (_) {}
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(s).catch(function () {});
        return true;
      }
    } catch (_) {}
    try {
      if (typeof document !== 'undefined' && document.body) {
        var ta = document.createElement('textarea');
        ta.value = s;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        return true;
      }
    } catch (_) {}
    return false;
  }

  function readBleHardwareSummary() {
    var out = { scale: false, kettle: false, refract: false, pressure: false, omni: false, count: 0, labels: [] };
    try {
      var ble = (typeof window !== 'undefined' && window.BTBle) ? window.BTBle : null;
      if (!ble || typeof ble.getState !== 'function') return out;
      var st = ble.getState() || {};
      var sl = st.slots || {};
      out.scale = !!((sl.scale && sl.scale.connected) || st.scaleConnected);
      out.kettle = !!((sl.kettle && sl.kettle.connected) || st.kettleConnected);
      out.refract = !!((sl.refractometer && sl.refractometer.connected) || (sl.refract && sl.refract.connected) || st.refractometerConnected || st.refractConnected);
      out.pressure = !!((sl.pressure && sl.pressure.connected) || st.pressureConnected);
      out.omni = !!((sl.omni && sl.omni.connected) || st.omniConnected);
      if (out.scale) out.labels.push('Scale');
      if (out.kettle) out.labels.push('Kettle');
      if (out.refract) out.labels.push('R2');
      if (out.pressure) out.labels.push('Pressure');
      if (out.omni) out.labels.push('Omni');
      out.count = out.labels.length;
    } catch (_) {}
    return out;
  }

  var _step2CatalogOpen = true;

  function computeKettleWarmPlan(a, rec) {
    var mKey = (rec && rec.method && rec.method.key) || 'v60';
    var brewWaterG = Math.max(15, Math.round((rec && (rec.hotPourG != null ? rec.hotPourG : rec.waterG)) || 250));
    var skipRinse = !!(a && a.brew && a.brew.skipKettleRinse);

    if (mKey === 'philips5500') {
      return {
        kind: 'espresso-tank',
        brewWaterG: brewWaterG,
        rinseAndWarmG: 0,
        evapAndHeelG: 0,
        totalKettleG: brewWaterG,
        skipRinse: false,
        showSkipRinse: false,
        headline: 'Philips 5500 Water Tank Ready',
        breakdown: 'Check rear water reservoir & bean hopper · machine auto-rinses on wake'
      };
    }
    if (mKey === 'espresso' || mKey === 'lever_espresso') {
      return {
        kind: 'espresso-tank',
        brewWaterG: brewWaterG,
        rinseAndWarmG: 0,
        evapAndHeelG: 0,
        totalKettleG: brewWaterG,
        skipRinse: false,
        showSkipRinse: false,
        headline: 'Check Espresso Tank >= 350 mL',
        breakdown: 'Includes portafilter pre-warm flush & group thermal stability'
      };
    }
    var tgtTempDispK = rec
      ? ((rec.tempF != null ? rec.tempF : Math.round((rec.tempC || 93) * 9 / 5 + 32)) + ' \u00B0F')
      : '';
    if (mKey === 'aiden' || mKey === 'xbloom') {
      var tankG = brewWaterG + 40;
      return {
        kind: 'smart-tank',
        brewWaterG: brewWaterG,
        rinseAndWarmG: 0,
        evapAndHeelG: 40,
        totalKettleG: tankG,
        skipRinse: false,
        showSkipRinse: false,
        headline: 'Fill Tank: ' + tankG + ' g' + (tgtTempDispK ? (' (Brews @ ' + tgtTempDispK + ')') : ''),
        breakdown: brewWaterG + ' g brew water + 40 g tank heel reserve'
      };
    }
    if (mKey === 'cold' || mKey === 'cold_drip') {
      return {
        kind: 'cold',
        brewWaterG: brewWaterG,
        rinseAndWarmG: 0,
        evapAndHeelG: 0,
        totalKettleG: brewWaterG,
        skipRinse: false,
        showSkipRinse: false,
        headline: 'Use ' + brewWaterG + ' g Filtered Cold Water',
        breakdown: 'No kettle heating needed · cold steep extraction'
      };
    }

    var filterStr = String((a && a.brew && a.brew.filter) || '');
    var isChemex = mKey === 'chemex' || /chemex|thick/i.test(filterStr);
    var usesPaper = !!(rec && rec.usesPaper);
    var rinseAndWarmG = isChemex
      ? (skipRinse ? 60 : 145)
      : usesPaper
      ? (skipRinse ? 40 : 100)
      : (skipRinse ? 0 : 75);
    var evapAndHeelG = Math.round(brewWaterG * 0.055 + 22);
    var totalKettleG = brewWaterG + rinseAndWarmG + evapAndHeelG;
    var rinseLabel = isChemex
      ? (skipRinse ? 'carafe pre-warm' : 'thick paper rinse/warm')
      : usesPaper
      ? (skipRinse ? 'vessel warm' : 'rinse/warm')
      : (skipRinse ? 'no preheat' : 'vessel warm');

    return {
      kind: 'kettle',
      brewWaterG: brewWaterG,
      rinseAndWarmG: rinseAndWarmG,
      evapAndHeelG: evapAndHeelG,
      totalKettleG: totalKettleG,
      skipRinse: skipRinse,
      showSkipRinse: true,
      headline: 'Heat ' + totalKettleG + ' g in Kettle' + (tgtTempDispK ? (' to ' + tgtTempDispK) : ''),
      breakdown: brewWaterG + ' g brew + ' + rinseAndWarmG + ' g ' + rinseLabel + ' + ' + evapAndHeelG + ' g steam & reserve'
    };
  }

  function makePrintIcon(size) {
    var sz = size || 15;
    return dom('svg', {
      viewBox: '0 0 24 24',
      width: String(sz),
      height: String(sz),
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '2',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      'aria-hidden': 'true'
    },
      dom('path', { d: 'M6 9V4h12v5' }),
      dom('path', { d: 'M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2' }),
      dom('rect', { x: '6', y: '14', width: '12', height: '6', rx: '1' })
    );
  }

  function buildKettleWarmBanner(a, rec, pillId, extraRightNode, onToggled) {
    var plan = computeKettleWarmPlan(a, rec);
    var targetEl = dom('strong', {
      id: pillId,
      class: 'bt-kettle-warm-target bt-num',
      title: 'Total water to heat in your kettle (includes filter rinse/pre-warm & safe kettle heel — pour only the recipe brew water onto the coffee)',
      text: plan.headline
    });
    var subEl = dom('span', {
      class: 'bt-kettle-warm-sub bt-num',
      text: plan.breakdown
    });

    var segBrewEl = dom('span', {
      class: 'bt-kettle-seg-brew',
      style: 'display:block;height:100%;min-width:0;background:var(--accent,#9a4212);transition:width 0.2s ease'
    });
    var segRinseEl = dom('span', {
      class: 'bt-kettle-seg-rinse',
      style: 'display:block;height:100%;min-width:0;background:var(--science,#2563eb);transition:width 0.2s ease'
    });
    var segSteamEl = dom('span', {
      class: 'bt-kettle-seg-steam',
      style: 'display:block;height:100%;min-width:0;background:var(--gold,#d98b26);transition:width 0.2s ease'
    });
    var barTrackEl = dom('div', {
      class: 'bt-kettle-bar',
      role: 'img',
      'aria-label': 'Kettle water breakdown',
      style: 'display:flex;width:100%;height:7px;border-radius:999px;overflow:hidden;gap:2px;background:var(--bg-subtle,rgba(0,0,0,0.08))'
    }, segBrewEl, segRinseEl, segSteamEl);

    var legBrewTxt = dom('span', null);
    var legRinseWrap = dom('span', { style: 'display:inline-flex;align-items:center;gap:4px' },
      dom('span', { style: 'width:7px;height:7px;border-radius:50%;background:var(--science,#2563eb);display:inline-block;flex-shrink:0' }),
      dom('span', null)
    );
    var legSteamTxt = dom('span', null);
    var barLegendEl = dom('div', {
      class: 'bt-kettle-bar-legend bt-num',
      style: 'display:flex;flex-wrap:wrap;gap:6px 12px;font-size:0.75rem;font-weight:700;color:var(--ink-secondary);line-height:1.25'
    },
      dom('span', { style: 'display:inline-flex;align-items:center;gap:4px' },
        dom('span', { style: 'width:7px;height:7px;border-radius:50%;background:var(--accent,#9a4212);display:inline-block;flex-shrink:0' }),
        legBrewTxt
      ),
      legRinseWrap,
      dom('span', { style: 'display:inline-flex;align-items:center;gap:4px' },
        dom('span', { style: 'width:7px;height:7px;border-radius:50%;background:var(--gold,#d98b26);display:inline-block;flex-shrink:0' }),
        legSteamTxt
      )
    );
    var barWrapEl = dom('div', {
      class: 'bt-kettle-bar-wrap',
      style: 'flex:1 0 100%;display:flex;flex-direction:column;gap:5px;min-width:0;margin-top:2px'
    }, barTrackEl, barLegendEl);

    var skipBtn = null;
    function paintBanner() {
      var curPlan = computeKettleWarmPlan(a, rec);
      targetEl.textContent = curPlan.headline;
      subEl.textContent = curPlan.breakdown;
      if (skipBtn) {
        skipBtn.className = 'bt-chip-v6 bt-kettle-skip-btn' + (curPlan.skipRinse ? ' is-active' : '');
        skipBtn.setAttribute('aria-pressed', String(!!curPlan.skipRinse));
        skipBtn.textContent = curPlan.skipRinse ? 'Rinse Skipped' : 'Skip Rinse';
      }
      var showGauge = (curPlan.kind === 'kettle' || curPlan.kind === 'smart-tank') && curPlan.totalKettleG > 0 && (curPlan.rinseAndWarmG > 0 || curPlan.evapAndHeelG > 0);
      barWrapEl.hidden = !showGauge;
      barWrapEl.style.display = showGauge ? 'flex' : 'none';
      if (showGauge) {
        var tot = Math.max(1, curPlan.totalKettleG);
        var bPct = (curPlan.brewWaterG / tot) * 100;
        var rPct = (curPlan.rinseAndWarmG / tot) * 100;
        var sPct = Math.max(0, 100 - bPct - rPct);
        segBrewEl.style.width = bPct.toFixed(1) + '%';
        segRinseEl.style.width = rPct.toFixed(1) + '%';
        segRinseEl.style.display = curPlan.rinseAndWarmG > 0 ? 'block' : 'none';
        segSteamEl.style.width = sPct.toFixed(1) + '%';
        segSteamEl.style.display = curPlan.evapAndHeelG > 0 ? 'block' : 'none';
        legBrewTxt.textContent = 'Brew Water ' + curPlan.brewWaterG + ' g';
        if (curPlan.rinseAndWarmG > 0) {
          legRinseWrap.style.display = 'inline-flex';
          legRinseWrap.lastChild.textContent = (rec && rec.usesPaper && !curPlan.skipRinse ? 'Paper Rinse ' : 'Vessel Warm ') + curPlan.rinseAndWarmG + ' g';
        } else {
          legRinseWrap.style.display = 'none';
        }
        legSteamTxt.textContent = (curPlan.kind === 'smart-tank' ? 'Tank Reserve ' : 'Steam & Preheat ') + curPlan.evapAndHeelG + ' g';
      }
    }

    if (plan.showSkipRinse) {
      skipBtn = dom('button', {
        type: 'button',
        class: 'bt-chip-v6 bt-kettle-skip-btn' + (plan.skipRinse ? ' is-active' : ''),
        'aria-pressed': String(!!plan.skipRinse),
        title: 'Toggle paper/vessel rinse water in Kettle Warm Target',
        text: plan.skipRinse ? 'Rinse Skipped' : 'Skip Rinse',
        onclick: function (ev) {
          if (ev && typeof ev.stopPropagation === 'function') ev.stopPropagation();
          a.brew = a.brew || {};
          a.brew.skipKettleRinse = !a.brew.skipKettleRinse;
          haptic('tick');
          saveDraft();
          paintBanner();
          if (typeof onToggled === 'function') onToggled();
        }
      });
    }

    paintBanner();

    return dom('div', { class: 'bt-kettle-warm-card is-' + plan.kind },
      dom('div', { class: 'bt-kettle-warm-lhs' },
        dom('span', { class: 'bt-kettle-warm-ico' }, ico(plan.kind === 'cold' ? 'droplet' : 'kettle-gooseneck', 18)),
        dom('div', { class: 'bt-kettle-warm-copy' },
          targetEl,
          subEl
        )
      ),
      (skipBtn || extraRightNode) ? dom('div', { class: 'bt-kettle-warm-rhs' },
        skipBtn,
        extraRightNode || null
      ) : null,
      barWrapEl
    );
  }

  function _isHalfCafCoffee(coffee) {
    if (!coffee || typeof coffee !== 'object') return false;
    var dStr = String(coffee.decaf == null ? '' : coffee.decaf).trim().toLowerCase();
    var dpStr = String(coffee.decaf_process == null ? '' : coffee.decaf_process).trim().toLowerCase();
    var nameStr = String(coffee.name || '').toLowerCase();
    return dStr === 'half-caf' || dStr === 'halfcaf' || dpStr === 'half-caf' || dpStr === 'halfcaf' || /\bhalf[\s-]?caf\b/i.test(nameStr);
  }

  function _isDecafCoffee(coffee) {
    if (!coffee || typeof coffee !== 'object') return false;
    if (_isHalfCafCoffee(coffee)) return false;
    var dStr = String(coffee.decaf == null ? '' : coffee.decaf).trim().toLowerCase();
    var decafFlag = coffee.decaf === true || coffee.isDecaf === true ||
      (!!dStr && dStr !== 'no' && dStr !== 'false' && dStr !== '0' && dStr !== 'none' && dStr !== 'unknown' && dStr !== 'na' && dStr !== 'n/a' && dStr !== 'regular' && dStr !== 'caf');
    var dpStr = String(coffee.decaf_process == null ? '' : coffee.decaf_process).trim().toLowerCase();
    var hasDecafProc = !!dpStr && dpStr !== 'no' && dpStr !== 'false' && dpStr !== '0' && dpStr !== 'none' && dpStr !== 'unknown' && dpStr !== 'na' && dpStr !== 'n/a';
    var procStr = String(coffee.process || '').toLowerCase();
    var nameStr = String(coffee.name || '').toLowerCase();
    return decafFlag || hasDecafProc || /\bdecaf\b/i.test(procStr + ' ' + nameStr);
  }

  function computePourAgitationCue(stage, stageIdx, totalStages, ctx) {
    ctx = ctx || {};
    var a = ctx.a || {};
    var coffee = ctx.coffee || a.coffee || {};
    var rec = ctx.rec || {};
    var steps = ctx.steps || rec.steps || [];
    var mObj = rec.method || {};
    var methodKey = String(ctx.methodKey || mObj.key || 'v60').toLowerCase();
    var styleId = String(ctx.styleId || (a.brew && a.brew.style) || '').toLowerCase();
    var titleStr = String((stage && stage.title) || '').toLowerCase();
    var proc = String(coffee.process || '').toLowerCase();
    var roast = String(coffee.roast || '').toLowerCase();
    var cName = String(coffee.name || '').toLowerCase();
    var isDecaf = _isDecafCoffee(coffee);

    if (mObj.outRatio || methodKey === 'espresso' || methodKey === 'lever_espresso') {
      if (stageIdx === 0) {
        return {
          tone: 'gentle',
          shortChip: 'Low-Pressure Soak · Anti-Channel',
          badge: 'Gentle Pre-Infusion · Even Puck Wetting',
          height: 'Group Head',
          pattern: 'Low-Pressure Soak',
          disturbance: 'Zero Puck Disturbance',
          scienceWhy: 'Even low-pressure saturation expels trapped air before 9-bar ramp so water cannot carve fast channels.',
          guide: 'Ramp gently to saturate the full puck evenly before full pressure so water cannot channel.',
          spoken: 'Gentle pre-infusion wetting to prevent puck channeling.'
        };
      }
      return {
        tone: 'spiral',
        shortChip: 'Steady Flow · Watch Blonding',
        badge: 'Steady Pressure · Hold Flow Even',
        height: 'Group Head',
        pattern: 'Steady Puck Flow',
        disturbance: 'Hold Pressure Smooth',
        scienceWhy: 'Constant puck resistance preserves sweet mid-extraction and avoids late bitter channeling streaks.',
        guide: 'Maintain steady pressure and stop cleanly before pale blonding or channeling streaks appear.',
        spoken: 'Steady extraction flow. Watch for even blonding.'
      };
    }

    var finesRisk = isDecaf
      || /natural|anaerobic|honey|carbonic|co-?ferment|experimental/i.test(proc)
      || /dark|med-dark|medium-dark/i.test(roast)
      || /osmotic|single-pour|low-agit|gentle/i.test(styleId);

    var startG = stage && stage.startG != null ? +stage.startG : 0;
    var targetG = stage && stage.targetG != null ? +stage.targetG : 0;
    var deltaG = targetG - startG;

    /* Stage 1 / Bloom */
    if (stageIdx === 0 || /bloom|wet/i.test(titleStr)) {
      if (finesRisk) {
        return {
          tone: 'gentle',
          shortChip: 'Close & Gentle · Leave Still',
          badge: 'Close · Leave Still (~3 cm)',
          height: '~3 cm',
          pattern: 'Center-Out Wetting',
          disturbance: 'Leave Still',
          scienceWhy: 'High-fines coffees clog paper pores if swirled aggressively; low spout height wets dry pockets cleanly.',
          guide: 'Wet evenly at ~3 cm without swirling; avoid hard jetting dry pockets to prevent fines migration & channels.',
          spoken: 'Pour close at 3 centimeters and leave bed still.'
        };
      }
      return {
        tone: 'swirl',
        shortChip: 'Gentle Swirl (~3 cm)',
        badge: 'Close Saturation + Gentle Swirl (~3 cm)',
        height: '~3 cm',
        pattern: 'Center-Out Wetting',
        disturbance: '1 Gentle Swirl',
        scienceWhy: 'Low pour height prevents dry clumps while 1 light swirl equalizes CO2 degassing across the bed.',
        guide: 'Wet evenly at ~3 cm with 1 gentle swirl; avoid hard jetting dry pockets to prevent channels.',
        spoken: 'Pour close at 3 centimeters with one gentle swirl.'
      };
    }

    /* Pure Drawdown / Rest Stage (no active pour mass added) */
    if (deltaG <= 1 && /drain|drawdown|flat|steep|rest/i.test(titleStr)) {
      return {
        tone: 'gentle',
        shortChip: 'Close & Gentle · No Agitation',
        badge: 'Leave Still · Zero Agitation',
        height: 'Kettle Off',
        pattern: 'Passive Drawdown',
        disturbance: 'Zero Agitation',
        scienceWhy: 'Leaving the slurry undisturbed lets fines settle cleanly on top of the bed instead of choking the filter.',
        guide: 'Keep spout off and do not stir so fines stay suspended and the bed drains flat without channels.',
        spoken: 'Do not agitate. Let the bed drain flat.'
      };
    }

    /* Final Pour (either last stage, or penultimate stage followed by pure drawdown) */
    var lastSt = steps[totalStages - 1];
    var lastIsDrain = totalStages >= 3 && lastSt && ((+lastSt.targetG || 0) - (+lastSt.startG || 0) <= 1) && /drain|drawdown|flat/i.test(String(lastSt.title || ''));
    var isFinalPour = (stageIdx === totalStages - 1)
      || (lastIsDrain && stageIdx === totalStages - 2)
      || /final|finish|last/i.test(titleStr);

    if (isFinalPour) {
      return {
        tone: 'gentle',
        shortChip: 'Close & Gentle · No Agitation',
        badge: 'Close Center Pour · Zero Agitation (~2 cm)',
        height: '~2 cm',
        pattern: 'Calm Center Stream',
        disturbance: 'Zero Agitation',
        scienceWhy: 'Gentle center flow maintains thermal mass without knocking high-and-dry bitter walls into the cup.',
        guide: 'Finish gentle down the center so fines stay suspended and bed drains flat without channels.',
        spoken: 'Pour close down the center at 2 centimeters with zero agitation.'
      };
    }

    /* Main / Mid Pours */
    if (finesRisk) {
      return {
        tone: 'gentle',
        shortChip: 'Close & Gentle · No Agitation',
        badge: 'Pour Close & Calm · DO NOT Agitate (~2\u20133 cm)',
        height: '~2\u20133 cm',
        pattern: 'Tight Center Spiral',
        disturbance: 'No Stir / No Swirl',
        scienceWhy: 'Low-impact stream minimizes vertical turbulence so fragile fines do not migrate and stall drawdown.',
        guide: 'Keep spout low over center; stirring or high pour drives fines migration & channeling.',
        spoken: 'Pour close and calm at 2 to 3 centimeters. Do not agitate.'
      };
    }

    return {
      tone: 'spiral',
      shortChip: 'Controlled Spiral (~5\u20136 cm)',
      badge: 'Steady Spiral · Controlled Agitation (~5\u20136 cm)',
      height: '~5\u20136 cm',
      pattern: 'Concentric Spiral',
      disturbance: 'Controlled Turbulence',
      scienceWhy: 'Moderate stream momentum lifts sweetness evenly across the bed without blasting filter paper walls.',
      guide: 'Medium-flow concentric spiral lifts even sweetness without blasting filter walls.',
      spoken: 'Steady concentric spiral at 5 to 6 centimeters for even agitation.'
    };
  }

  /* ==================== 1. AUDIO & VOICE KITCHEN COACH BRIDGE ==================== */
  var _fbAudioCtx = null;
  var AudioCoach = (function () {
    function ext() {
      return (typeof window !== 'undefined' && window.BTTimerAudio) ? window.BTTimerAudio : null;
    }

    function mode() {
      var btA = (typeof window !== 'undefined' && window.BTAudio && typeof window.BTAudio.mode === 'function') ? window.BTAudio : null;
      if (btA) {
        var bm = String(btA.mode() || 'voice').toLowerCase();
        if (bm === 'concise') return 'concise';
        if (bm === 'silent' || bm === 'off' || bm === 'mute') return 'silent';
        if (bm === 'chimes' || bm === 'chime' || bm === 'beep') return 'chimes';
        return 'voice';
      }
      var e = ext();
      if (e && typeof e.mode === 'function') {
        var m = String(e.mode() || 'voice').toLowerCase();
        if (m === 'concise') return 'concise';
        if (m === 'off' || m === 'silent' || m === 'mute') return 'silent';
        if (m === 'chime' || m === 'chimes' || m === 'beep') return 'chimes';
        return 'voice';
      }
      var a = getApp();
      var p = (a && a.prefs) || {};
      var raw = String(p.timerAudioMode || p.sound || 'voice').toLowerCase();
      if (p.soundOff === true || raw === 'off' || raw === 'silent') return 'silent';
      if (raw === 'concise') return 'concise';
      if (raw === 'chime' || raw === 'chimes') return 'chimes';
      return 'voice';
    }

    function setMode(m) {
      var rawM = String(m || 'voice').toLowerCase();
      var norm = (rawM === 'silent' || rawM === 'off') ? 'silent'
        : (rawM === 'chimes' || rawM === 'chime') ? 'chimes'
        : (rawM === 'concise') ? 'concise'
        : 'voice';
      var a = getApp();
      a.prefs = a.prefs || {};
      a.prefs.timerAudioMode = norm;
      a.prefs.sound = norm === 'silent' ? 'off' : norm === 'chimes' ? 'chime' : norm;
      a.prefs.soundOff = norm === 'silent';
      var btA = (typeof window !== 'undefined' && window.BTAudio && typeof window.BTAudio.setMode === 'function') ? window.BTAudio : null;
      if (btA) {
        try { btA.setMode(norm); } catch (_) {}
      }
      var e = ext();
      if (e && e !== btA && typeof e.setMode === 'function') {
        try { e.setMode(norm); } catch (_) {}
      }
      saveDraft();
      return norm;
    }

    function ensureCtx() {
      try {
        var Ctor = (typeof window !== 'undefined') && (window.AudioContext || window.webkitAudioContext);
        if (!Ctor) return null;
        if (!_fbAudioCtx || _fbAudioCtx.state === 'closed') _fbAudioCtx = new Ctor();
        if (_fbAudioCtx.state === 'suspended' && typeof _fbAudioCtx.resume === 'function') {
          _fbAudioCtx.resume().catch(function () {});
        }
        return _fbAudioCtx;
      } catch (_) {
        return null;
      }
    }

    function unlock() {
      var e = ext();
      if (e && typeof e.unlock === 'function') {
        try { e.unlock(); } catch (_) {}
      }
      ensureCtx();
      try {
        if (typeof window !== 'undefined' && window.BTPlatform && typeof window.BTPlatform.primeAudio === 'function') {
          window.BTPlatform.primeAudio();
        }
        if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.speechSynthesis.getVoices === 'function') {
          window.speechSynthesis.getVoices();
        }
      } catch (_) {}
    }

    function playToneFallback(freqs, durS, gainPeak, type, staggerS) {
      if (mode() === 'silent') return;
      var ctx = ensureCtx();
      if (!ctx) return;
      try {
        var tBase = ctx.currentTime;
        freqs.forEach(function (hz, idx) {
          var t0 = tBase + idx * (staggerS || 0);
          var osc = ctx.createOscillator();
          var g = ctx.createGain();
          osc.type = type || 'sine';
          osc.frequency.setValueAtTime(hz, t0);
          g.gain.setValueAtTime(0.0001, t0);
          g.gain.linearRampToValueAtTime(gainPeak || 0.14, t0 + 0.012);
          g.gain.exponentialRampToValueAtTime(0.0001, t0 + (durS || 0.22));
          osc.connect(g);
          g.connect(ctx.destination);
          osc.onended = function () { try { osc.disconnect(); g.disconnect(); } catch (_) {} };
          osc.start(t0);
          osc.stop(t0 + (durS || 0.22) + 0.02);
        });
      } catch (_) {}
    }

    function playPrePourWarning() {
      if (mode() === 'silent') return;
      var e = ext();
      if (e && typeof e.playPrePourWarning === 'function') {
        try { e.playPrePourWarning(); return; } catch (_) {}
      }
      playToneFallback([392.00, 493.88], 0.14, 0.16, 'triangle', 0.11);
    }

    function playCountdownPip(secLeft) {
      if (mode() === 'silent') return;
      if (Math.round(+secLeft || 0) === 3) {
        playPrePourWarning();
        return;
      }
      var e = ext();
      if (e && typeof e.playCountdownPip === 'function') {
        try { e.playCountdownPip(secLeft); return; } catch (_) {}
      }
      var hz = secLeft <= 1 ? 698.46 : 587.33;
      playToneFallback([hz], 0.11, 0.12, 'triangle', 0);
    }

    function playStepChime() {
      if (mode() === 'silent') return;
      var e = ext();
      if (e && typeof e.playStepChime === 'function') {
        try { e.playStepChime(); return; } catch (_) {}
      }
      playToneFallback([523.25, 659.25, 783.99], 0.34, 0.14, 'sine', 0.02);
    }

    function playMidPourTick() {
      if (mode() === 'silent') return;
      var e = ext();
      if (e && typeof e.playMidPourTick === 'function') {
        try { e.playMidPourTick(); return; } catch (_) {}
      }
      playToneFallback([880.0], 0.08, 0.11, 'sine', 0);
    }

    function playProgressChime(pct) {
      if (mode() === 'silent') return;
      var e = ext();
      if (e && typeof e.playProgressChime === 'function') {
        try { e.playProgressChime(pct); return; } catch (_) {}
      }
      var f = (+pct >= 75) ? 783.99 : ((+pct >= 50) ? 659.25 : 587.33);
      playToneFallback([f, f * 1.25], 0.14, 0.12, 'sine', 0.05);
    }

    function playTargetWeightPip() {
      if (mode() === 'silent') return;
      var e = ext();
      if (e && typeof e.playTargetWeightPip === 'function') {
        try { e.playTargetWeightPip(); return; } catch (_) {}
      }
      playToneFallback([1046.50, 1318.51], 0.11, 0.14, 'sine', 0.11);
    }

    function playFinishChord() {
      if (mode() === 'silent') return;
      var e = ext();
      if (e && typeof e.playFinishChord === 'function') {
        try { e.playFinishChord(); return; } catch (_) {}
      }
      playToneFallback([523.25, 659.25, 783.99, 1046.50], 0.36, 0.14, 'sine', 0.085);
    }

    function stopSpeech() {
      var e = ext();
      if (e && typeof e.stopSpeech === 'function') {
        try { e.stopSpeech(); } catch (_) {}
      } else {
        try {
          var cap = (typeof window !== 'undefined') ? window.Capacitor : null;
          var nativePlugin = cap && cap.Plugins && cap.Plugins.XBloomNative;
          if (nativePlugin && typeof nativePlugin.stopSpeech === 'function') {
            Promise.resolve(nativePlugin.stopSpeech()).catch(function () {});
          }
        } catch (_) {}
        try {
          if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.speechSynthesis.cancel === 'function') {
            window.speechSynthesis.cancel();
          }
        } catch (_) {}
      }
    }

    function speak(text, opts) {
      var mNow = mode();
      if ((mNow !== 'voice' && mNow !== 'concise') || !text) return;
      var callOpts = Object.assign({}, opts || {}, { concise: mNow === 'concise' });
      /* Live Brew Timer Spoken Pour & Gram Pacer: use native Android TTS / speechSynthesis cleanly — NEVER play Beanjamin MP3s! */
      if (callOpts.timerPacer) {
        var btPacer = (typeof window !== 'undefined' && window.BTAudio) ? window.BTAudio : null;
        if (btPacer && typeof btPacer.speak === 'function') {
          try {
            btPacer.speak(String(text), Object.assign({}, callOpts, { timerPacer: true, clipId: null }));
            return;
          } catch (_) {}
        }
        stopSpeech();
        try {
          var cap = (typeof window !== 'undefined') ? window.Capacitor : null;
          var nativePlugin = cap && cap.Plugins && cap.Plugins.XBloomNative;
          if (nativePlugin && typeof nativePlugin.speakCue === 'function') {
            Promise.resolve(nativePlugin.speakCue({
              text: String(text),
              queueMode: callOpts.queueMode || 'flush',
              rate: (opts && opts.rate) || 1.0,
              pitch: 1.0
            })).catch(function () {});
            return;
          }
        } catch (_) {}
        try {
          if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function') {
            window.speechSynthesis.cancel();
            var pacerUtt = new window.SpeechSynthesisUtterance(String(text));
            pacerUtt.rate = (opts && opts.rate) || 1.04;
            pacerUtt.pitch = 1.0;
            window.speechSynthesis.speak(pacerUtt);
          }
        } catch (_) {}
        return;
      }
      var btA = (typeof window !== 'undefined' && window.BTAudio) ? window.BTAudio : null;
      if (btA) {
        try {
          if (callOpts.clipId && typeof btA.speakCue === 'function') {
            btA.speakCue(callOpts.clipId, Object.assign({ text: text }, callOpts));
            return;
          }
          if (typeof btA.speak === 'function') {
            btA.speak(text, callOpts);
            return;
          }
        } catch (_) {}
      }
      var e = ext();
      if (e && typeof e.speak === 'function') {
        try { e.speak(text, callOpts); return; } catch (_) {}
      }
      var allowOsFallback = !!(btA && typeof btA.allowDeviceFallback === 'function' && btA.allowDeviceFallback());
      if (!allowOsFallback) return;
      try {
        if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function') {
          window.speechSynthesis.cancel();
          var utt = new window.SpeechSynthesisUtterance(String(text));
          utt.rate = (opts && opts.rate) || 1.03;
          utt.pitch = 1.0;
          window.speechSynthesis.speak(utt);
        }
      } catch (_) {}
    }

    function testSound(opts) {
      unlock();
      if (mode() === 'silent') setMode('voice');
      if (opts && opts.timerPacer) {
        playStepChime();
        var mTimer = mode();
        if (mTimer === 'voice' || mTimer === 'concise') {
          speak('Hands-free timer audio ready. Pour steadily to target grams.', { timerPacer: true, skipChime: true });
        }
        return;
      }
      var e = ext();
      if (e && typeof e.testSound === 'function') {
        try { e.testSound(); return; } catch (_) {}
      }
      playStepChime();
      var mNow = mode();
      if (mNow === 'voice' || mNow === 'concise') {
        speak('BeanTelligence voice timer ready. Pour steadily to target grams.');
      }
    }

    return {
      mode: mode,
      setMode: setMode,
      unlock: unlock,
      playPrePourWarning: playPrePourWarning,
      playCountdownPip: playCountdownPip,
      playStepChime: playStepChime,
      playMidPourTick: playMidPourTick,
      playProgressChime: playProgressChime,
      playTargetWeightPip: playTargetWeightPip,
      playFinishChord: playFinishChord,
      stop: stopSpeech,
      stopSpeech: stopSpeech,
      speak: speak,
      testSound: testSound
    };
  })();

  /* ==================== 2. CATALOGS: 4 BREWER FAMILIES, SUB-MODES, FILTERS, GRINDERS ==================== */
  var FAMILY_DEFS_4 = [
    {
      id: 'pourover',
      title: 'Pour-Over & Drip',
      sub: 'Clean gravity percolation for bright aromatics and sparkling clarity',
      keys: ['v60', 'origami', 'kalita', 'orea', 'pulsar', 'chemex', 'nel', 'drip', 'aiden', 'xbloom']
    },
    {
      id: 'immersion',
      title: 'Immersion & Steep-Release',
      sub: 'Forgiving full-contact steeping for sweet, round, repeatable body',
      keys: ['aeropress', 'switch', 'clever', 'press', 'siphon', 'cupping']
    },
    {
      id: 'espresso',
      title: 'Espresso & Stovetop',
      sub: 'Pressurized packed-bed extraction for rich crema and milk drinks',
      keys: ['espresso', 'lever_espresso', 'moka', 'philips5500']
    },
    {
      id: 'specialty_cold',
      title: 'Specialty, Convenience & Cold',
      sub: 'Traditional decoction, gravity phin, pods, instant & cold extraction',
      keys: ['turkish', 'phin', 'cold', 'cold_drip', 'pod', 'instant', 'french_cold']
    }
  ];

  var FALLBACK_METHODS_23 = [
    { key: 'v60',            label: 'Hario V60',          short: 'V60',            d50AnchorUm: 550, ratio: 16.5, rWater: 2.10, dose: 15, water: 250, blurb: '60 deg spiral cone · high floral clarity' },
    { key: 'origami',        label: 'Origami Dripper',    short: 'Origami',        d50AnchorUm: 530, ratio: 16.0, rWater: 2.08, dose: 15, water: 240, blurb: '20-flute cone or wave filter versatility' },
    { key: 'kalita',         label: 'Kalita Wave',        short: 'Kalita Wave',    d50AnchorUm: 640, ratio: 16.5, rWater: 2.15, dose: 18, water: 300, blurb: 'Flat-bed 3-hole sweet even plug flow' },
    { key: 'orea',           label: 'Orea V3 / V4',       short: 'Orea',           d50AnchorUm: 580, ratio: 16.5, rWater: 2.05, dose: 15, water: 250, blurb: 'Fast open-bottom wave or zero-bypass flat' },
    { key: 'pulsar',         label: 'NextLevel Pulsar',   short: 'Pulsar',         d50AnchorUm: 620, ratio: 17.5, rWater: 2.10, dose: 20, water: 350, blurb: 'Zero-bypass dispersion screen + steep valve' },
    { key: 'chemex',         label: 'Chemex',             short: 'Chemex',         d50AnchorUm: 760, ratio: 16.5, rWater: 2.25, dose: 30, water: 500, blurb: 'Thick bonded paper · ultra-clean tea body' },
    { key: 'nel',            label: 'Cloth Nel Drip',     short: 'Nel Drip',       d50AnchorUm: 680, ratio: 13.5, rWater: 2.20, dose: 20, water: 270, blurb: 'Cotton flannel · silky lipids, zero grit' },
    { key: 'drip',           label: 'SCA Batch Brewer',   short: 'Batch Drip',     d50AnchorUm: 700, ratio: 17.0, rWater: 2.15, dose: 60, water: 1000, blurb: 'Automated multi-cup pulse showerhead' },
    { key: 'aiden',          label: 'Fellow Aiden',       short: 'Fellow Aiden',   d50AnchorUm: 540, ratio: 16.5, rWater: 2.10, dose: 18, water: 300, blurb: '1-Dot Single Cone / 3-Dot Batch PID pulses' },
    { key: 'xbloom',         label: 'xBloom Studio',      short: 'xBloom',         d50AnchorUm: 600, ratio: 16.0, rWater: 2.10, dose: 15, water: 240, blurb: '48mm RPM grinder + kinematic 4-pour spout' },
    { key: 'aeropress',      label: 'AeroPress',          short: 'AeroPress',      d50AnchorUm: 500, ratio: 15.5, rWater: 1.65, dose: 15, water: 232, blurb: 'Immersion + gentle forearm press' },
    { key: 'switch',         label: 'Hario Switch',       short: 'Switch',         d50AnchorUm: 640, ratio: 15.5, rWater: 2.20, dose: 16, water: 250, blurb: 'Ball-valve hybrid flush & full immersion' },
    { key: 'clever',         label: 'Clever Dripper',     short: 'Clever',         d50AnchorUm: 660, ratio: 15.5, rWater: 2.20, dose: 18, water: 280, blurb: 'Water-first stall-free steep & release' },
    { key: 'press',          label: 'French Press',       short: 'French Press',   d50AnchorUm: 850, ratio: 15.0, rWater: 2.40, dose: 20, water: 300, blurb: 'Crust-break & settled full-body immersion' },
    { key: 'siphon',         label: 'Vacuum Siphon',      short: 'Siphon',         d50AnchorUm: 580, ratio: 15.5, rWater: 2.00, dose: 20, water: 310, blurb: 'Isothermal globe steep + vacuum drawdown' },
    { key: 'espresso',       label: 'Espresso',           short: 'Espresso',       d50AnchorUm: 235, ratio: 2.2,  rWater: 1.00, dose: 18, water: 40,  outRatio: true, blurb: '9-Bar Classic, 6-Bar Turbo, Soup & Blooming' },
    { key: 'lever_espresso', label: 'Lever Espresso',     short: 'Lever Espresso', d50AnchorUm: 230, ratio: 2.2,  rWater: 1.00, dose: 18, water: 40,  outRatio: true, blurb: 'Pre-infusion soak + declining lever pressure' },
    { key: 'moka',           label: 'Stovetop Moka Pot',  short: 'Moka Pot',       d50AnchorUm: 380, ratio: 7.5,  rWater: 1.35, dose: 18, water: 135, blurb: 'Preheated boiler + cool tap quench before sputter' },
    { key: 'philips5500',    label: 'Philips 5500',       short: 'Philips 5500',   d50AnchorUm: 320, ratio: 3.8,  rWater: 1.15, dose: 9.3,water: 120, machine: true, blurb: '22-drink LatteGo console · SAS ceramic burrs' },
    { key: 'turkish',        label: 'Turkish Cezve',      short: 'Turkish Cezve',  d50AnchorUm: 170, ratio: 9.5,  rWater: 1.35, dose: 8,  water: 76,  blurb: 'Fine powder <94 C kaymak foam rise' },
    { key: 'phin',           label: 'Vietnamese Phin',    short: 'Phin',           d50AnchorUm: 560, ratio: 4.5,  rWater: 1.80, dose: 20, water: 90,  blurb: 'Gravity damper · Ca Phe Sua Da or Black' },
    { key: 'cold',           label: 'Cold Brew Steep',    short: 'Cold Brew',      d50AnchorUm: 980, ratio: 11.0, rWater: 2.30, dose: 50, water: 550, blurb: '4 C 18h smooth low-bitter immersion' },
    { key: 'cold_drip',      label: 'Kyoto Cold Drip',    short: 'Kyoto Cold Drip',d50AnchorUm: 680, ratio: 10.0, rWater: 2.05, dose: 40, water: 400, blurb: 'Ice-water 45 drops/min wine-like clarity' },
    { key: 'pod',            label: 'Pod / Capsule',      short: 'Pod / Capsule',  d50AnchorUm: 310, ratio: 7.5,  rWater: 1.30, dose: 6,  water: 45,  blurb: 'Single-serve capsule extraction & bypass guard' },
    { key: 'instant',        label: 'Specialty Instant',  short: 'Specialty Instant', d50AnchorUm: 400, ratio: 45.0, rWater: 0.0, dose: 4.5, water: 200, blurb: 'Freeze-dried specialty crystals — zero grit, pure dissolve' }
  ];

  var SUBMODES_BY_METHOD = {
    v60: [
      { id: 'standard',    label: 'Classic Spiral',      ratio: 16.5 },
      { id: 'kasuya-46',   label: 'Kasuya 4:6',          ratio: 15.0, d50Mult: 1.18 },
      { id: 'single-pour', label: 'Laminar Single Pour', ratio: 16.5, d50Mult: 0.95 },
      { id: 'osmotic',     label: 'Osmotic Flow',        ratio: 15.5, d50Mult: 1.08 },
      { id: 'flash-iced',  label: 'Flash-Iced (38% Ice)',ratio: 16.0, iced: true }
    ],
    origami: [
      { id: 'origami-cone',label: 'Cone Paper (Fast Air)', ratio: 16.0, filterId: 'cone-fast-abaca' },
      { id: 'origami-wave',label: 'Wave Paper (Flat Bed)', ratio: 16.5, filterId: 'wave-bleached' },
      { id: 'flash-iced',  label: 'Flash-Iced',            ratio: 16.0, iced: true }
    ],
    kalita: [
      { id: 'wave-185',    label: 'Wave 185 (15–26 g)',  ratio: 16.5 },
      { id: 'wave-155',    label: 'Wave 155 (10–16 g)',  ratio: 16.0, d50Mult: 0.93 },
      { id: 'flash-iced',  label: 'Flash-Iced',          ratio: 16.0, iced: true }
    ],
    orea: [
      { id: 'orea-wave',       label: 'Pleated Wave',          ratio: 16.5, filterId: 'wave-bleached' },
      { id: 'orea-negotiated', label: 'Negotiated Zero-Bypass',ratio: 17.5, filterId: 'orea-flat-negotiated' },
      { id: 'flash-iced',      label: 'Flash-Iced',            ratio: 16.0, iced: true }
    ],
    pulsar: [
      { id: 'pulsar-valve',   label: 'Closed-Bloom Hybrid Valve', ratio: 17.5 },
      { id: 'tricolate-open', label: 'Open Zero-Bypass',          ratio: 18.5 }
    ],
    chemex: [
      { id: 'standard',   label: 'Classic Hourglass Pour', ratio: 16.5 },
      { id: 'flash-iced', label: 'Flash-Iced Carafe',      ratio: 16.0, iced: true }
    ],
    nel: [
      { id: 'nel-specialty', label: 'Modern Specialty (1:13.5)', ratio: 13.5 },
      { id: 'nel-kissaten',  label: 'Kissaten Demitasse (1:10.5)', ratio: 10.5 },
      { id: 'nel-clean',     label: 'Light Clarity (1:15.0)',    ratio: 15.0 }
    ],
    drip: [
      { id: 'standard',   label: 'SCA Golden Cup Batch', ratio: 17.0 },
      { id: 'flash-iced', label: 'Iced Carafe Brew',     ratio: 16.0, iced: true }
    ],
    aiden: [
      { id: 'aiden_declining',  label: 'Declining Temp Pulses', ratio: 16.5 },
      { id: 'aiden_samo_bloom', label: '140\u00B0F Samo Cool-Bloom', ratio: 16.5 },
      { id: 'aiden_balanced',   label: 'Isothermal Sweet',      ratio: 16.0 },
      { id: 'aiden_flash_iced', label: 'Flash-Iced Over Ice',   ratio: 16.0, iced: true }
    ],
    xbloom: [
      { id: 'xb_clarity_3p',     label: '3-Pour High Clarity', ratio: 16.0 },
      { id: 'xb_hyperflow_body', label: '4-Pour Sweet Body',   ratio: 15.5 },
      { id: 'xb_iced',           label: 'Over-Ice Concentrate',ratio: 15.5, iced: true },
      { id: 'xb_samo_declining', label: 'Samo Declining Bloom', ratio: 16.0 },
      { id: 'xb_kasuya_46',      label: 'Kasuya 4:6 Sweet',    ratio: 15.5 }
    ],
    aeropress: [
      { id: 'ap-standard',    label: 'Standard Upright',       ratio: 15.5 },
      { id: 'ap-concentrate', label: 'Adler 185\u00B0F Bypass', ratio: 5.5, tempC: 85, d50Mult: 0.78 },
      { id: 'ap-inverted',    label: 'Inverted Full Steep',    ratio: 15.0 },
      { id: 'ap-prismo',      label: 'Prismo / Fellow Valve',  ratio: 4.5, filterId: 'metal-mesh-fine', d50Mult: 0.76 },
      { id: 'ap-gagne',       label: 'Gagne 9-Min Steep',      ratio: 16.0, d50Mult: 1.06 }
    ],
    switch: [
      { id: 'standard',     label: 'Flush + Closed Steep', ratio: 15.5 },
      { id: 'switch-steep', label: 'Full Closed Steep',    ratio: 16.0 },
      { id: 'flash-iced',   label: 'Hybrid Flash-Iced',    ratio: 15.5, iced: true }
    ],
    clever: [
      { id: 'clever-water-first', label: 'Water-First Stall-Free', ratio: 15.5 },
      { id: 'clever-classic',     label: 'Coffee-First Classic',   ratio: 15.5 }
    ],
    press: [
      { id: 'standard',   label: '4:00 Crust-Break & Settle', ratio: 15.0 },
      { id: 'press-cup',  label: 'Single-Bowl Cupping Style', ratio: 18.18, d50Mult: 0.78 }
    ],
    siphon: [
      { id: 'standard', label: '198\u00B0F Globe + Bamboo Fold', ratio: 15.5 }
    ],
    espresso: [
      { id: 'esp-9bar',      label: '9-Bar Classic (1:2.2)',  ratio: 2.2, d50Um: 235 },
      { id: 'esp-turbo',     label: '6-Bar Turbo (1:2.8)',    ratio: 2.8, d50Um: 310 },
      { id: 'esp-soup',      label: 'Soup / Filter 2.0',      ratio: 3.5, d50Um: 480 },
      { id: 'esp-bloom',     label: '30s Blooming Espresso',  ratio: 2.6, d50Um: 260 },
      { id: 'esp-ristretto', label: 'Ristretto (1:1.5)',      ratio: 1.5, d50Um: 215 }
    ],
    lever_espresso: [
      { id: 'lever-londinium', label: 'Londinium Declining', ratio: 2.2, d50Um: 230 },
      { id: 'lever-6bar',      label: 'Modern 6-Bar Light',  ratio: 2.6, d50Um: 285 },
      { id: 'lever-turbo',     label: 'Lever Turbo (17s)',   ratio: 2.8, d50Um: 310 },
      { id: 'lever-soup',      label: 'Lever Soup',          ratio: 3.5, d50Um: 460 }
    ],
    moka: [
      { id: 'standard', label: 'Preheated Base + Tap Quench', ratio: 7.5 }
    ],
    turkish: [
      { id: 'standard', label: '<201\u00B0F Kaymak Rise + 60s Settle', ratio: 9.5 }
    ],
    phin: [
      { id: 'phin-suada', label: 'Ca Phe Sua Da (1:4.5)',  ratio: 4.5 },
      { id: 'phin-black', label: 'Specialty Black (1:6.0)',ratio: 6.0 }
    ],
    cold: [
      { id: 'cold-rtd-4c',   label: '39\u00B0F Fridge (18h)',   ratio: 11.0, tempC: 4 },
      { id: 'cold-room-20c', label: '68\u00B0F Counter (14h)', ratio: 11.0, tempC: 20 },
      { id: 'cold-conc',     label: '1:5.5 Concentrate',   ratio: 5.5,  tempC: 4 }
    ],
    cold_drip: [
      { id: 'standard', label: '45 Drops/Min Ice Tower', ratio: 10.0, tempC: 3 }
    ],
    pod: [
      { id: 'standard', label: 'Balanced Lungo (1:7.5)', ratio: 7.5, tempC: 91 },
      { id: 'pod-ristretto', label: 'Short Espresso Pod', ratio: 4.8, tempC: 92 }
    ],
    instant: [
      { id: 'standard', label: 'Specialty Dissolve (190\u00B0F)', ratio: 45.0, tempC: 88 },
      { id: 'instant-iced', label: 'Iced Flash Instant', ratio: 40.0, tempC: 18, iced: true }
    ]
  };

  function getAllMethods23() {
    var mp = (typeof window !== 'undefined' && Array.isArray(window.METHOD_PHYSICS_V6) && window.METHOD_PHYSICS_V6.length)
      ? window.METHOD_PHYSICS_V6
      : FALLBACK_METHODS_23;
    return mp;
  }

  function getMethodObj(key) {
    var k = String(key || 'v60').trim().toLowerCase();
    var methodAliases = {
      'philips_5500': 'philips5500',
      'philips-5500': 'philips5500',
      'ep5500': 'philips5500',
      'ep5547': 'philips5500',
      'lattego': 'philips5500',
      'fellow_aiden': 'aiden',
      'fellow-aiden': 'aiden',
      'xbloom_studio': 'xbloom',
      'xbloom-studio': 'xbloom',
      'lever-espresso': 'lever_espresso',
      'cold-drip': 'cold_drip',
      'french-cold': 'cold',
      'french_cold': 'cold',
      'cupping': 'press'
    };
    if (methodAliases[k]) k = methodAliases[k];
    var list = getAllMethods23();
    return list.find(function (m) { return m.key === k; }) || list[0];
  }

  function getSubModesFor(methodKey) {
    var mObj = getMethodObj(methodKey);
    var builtIn = SUBMODES_BY_METHOD[mObj.key] || [];
    var fromCore = Array.isArray(mObj.subModes) ? mObj.subModes : [];
    if (!fromCore.length) return builtIn;
    var seen = {};
    var merged = [];
    fromCore.concat(builtIn).forEach(function (sm) {
      if (!sm || !sm.id || seen[sm.id]) return;
      seen[sm.id] = 1;
      merged.push(sm);
    });
    return merged;
  }

  function getAllGrindersList() {
    if (typeof window !== 'undefined' && Array.isArray(window.GRINDERS_ALL_V6) && window.GRINDERS_ALL_V6.length) {
      return window.GRINDERS_ALL_V6;
    }
    if (typeof window !== 'undefined' && Array.isArray(window.GRINDERS) && window.GRINDERS.length) {
      var ext = Array.isArray(window.FLAGSHIP_GRINDERS_EXT) ? window.FLAGSHIP_GRINDERS_EXT : [];
      return window.GRINDERS.concat(ext);
    }
    return [
      { key: 'comandante-c40', short: 'Comandante C40 MK4', name: 'Comandante C40 MK4', group: 'Hand Grinders', unit: 'click' },
      { key: '1zpresso-k-ultra', short: '1Zpresso K-Ultra', name: '1Zpresso K-Ultra', group: 'Hand Grinders', unit: 'click' },
      { key: '1zpresso-zp6', short: '1Zpresso ZP6 Special', name: '1Zpresso ZP6 Special', group: 'Hand Grinders', unit: 'click' },
      { key: 'kingrinder-k6', short: 'KINGrinder K6', name: 'KINGrinder K6', group: 'Hand Grinders', unit: 'click' },
      { key: 'fellow-ode-gen2', short: 'Fellow Ode Gen 2', name: 'Fellow Ode Gen 2', group: 'Flat-Burr Electric', unit: 'step' },
      { key: 'baratza-encore-esp', short: 'Baratza Encore ESP', name: 'Baratza Encore ESP', group: 'Conical Electric', unit: 'setting' },
      { key: 'baratza-encore', short: 'Baratza Encore', name: 'Baratza Encore', group: 'Conical Electric', unit: 'setting' },
      { key: 'df64-gen2', short: 'DF64 Gen 2', name: 'Turin DF64 Gen 2', group: 'Flat-Burr Electric', unit: 'mark' },
      { key: 'niche-zero', short: 'Niche Zero', name: 'Niche Zero', group: 'Conical Electric', unit: 'mark' },
      { key: 'preground-grocery-drip', short: 'Pre-Ground: Grocery Drip', name: 'Pre-Ground — Grocery Drip (~460 µm)', group: 'Pre-Ground Coffee', kind: 'preground' },
      { key: 'preground-grocery-espresso', short: 'Pre-Ground: Fine Brick/Moka', name: 'Pre-Ground — Fine Brick (~230 µm)', group: 'Pre-Ground Coffee', kind: 'preground' },
      { key: 'preground-cafe', short: 'Pre-Ground: Cafe EK43', name: 'Pre-Ground — Cafe Ground for My Brewer', group: 'Pre-Ground Coffee', kind: 'preground' }
    ];
  }

  function normalizeGrinderKey(raw) {
    var k = String(raw || '').trim().toLowerCase().replace(/_/g, '-');
    var aliases = {
      'c40': 'comandante-c40',
      'comandante-red': 'comandante-red-clix',
      '1zpresso-kultra': '1zpresso-k-ultra',
      '1zpresso-jultra': '1zpresso-j-ultra',
      'baratza-esp': 'baratza-encore-esp',
      'timemore-078': 'timemore-sculptor-078',
      'timemore-078s': 'timemore-sculptor-078s'
    };
    return aliases[k] || k || 'comandante-c40';
  }

  function getActiveGrinderKey(a) {
    var gearRaw = a && a.prefs && a.prefs.gear && (a.prefs.gear.grinderKey || a.prefs.gear.grinder);
    var raw = gearRaw || (a.brew && a.brew.grinderKey) || 'comandante-c40';
    return normalizeGrinderKey(raw);
  }

  function getActiveGrinderObj(a) {
    var key = getActiveGrinderKey(a);
    var list = getAllGrindersList();
    return list.find(function (g) { return g.key === key; }) || list[0];
  }

  function getCompatibleFilters(methodKey) {
    var m = getMethodObj(methodKey).key;
    if (typeof window !== 'undefined' && typeof window.filtersFor === 'function') {
      try {
        var res = window.filtersFor('', m);
        if (res && Array.isArray(res.fits) && res.fits.length) return res.fits;
      } catch (_) {}
    }
    if (typeof window !== 'undefined' && Array.isArray(window.FILTERS)) {
      var hits = window.FILTERS.filter(function (f) { return Array.isArray(f.fits) && f.fits.indexOf(m) >= 0; });
      if (hits.length) return hits;
    }
    return [
      { name: 'Standard Paper Filter', id: 'cone-bleached', group: 'Paper', flowClass: 'medium', material: 'paper' },
      { name: 'Fast Abaca Paper', id: 'cone-fast-abaca', group: 'Cafec', flowClass: 'fast', material: 'paper' },
      { name: 'Reusable Metal Mesh', id: 'metal-mesh-fine', group: 'Metal', flowClass: 'fast', material: 'metal' }
    ];
  }

  var EVERYDAY_WATER_GROUPS = [
    {
      groupKey: 'tap',
      label: 'Regular Tap',
      subLabel: 'Soft / Typical / Hard',
      defaultKey: 'tap_regular',
      options: [
        { key: 'tap_soft',    label: 'Soft Tap (Coastal / Mountain)', short: 'Soft Tap',    gh: 32,  kh: 20,  tds: 55,  category: 'everyday', groupKey: 'tap', waterType: 'tap_soft',    note: 'Low-buffer mountain/coastal tap — bright fruit & florals shine (-2 \u00B0F balance guard).' },
        { key: 'tap_regular', label: 'Regular Tap (Typical)',         short: 'Regular Tap', gh: 95,  kh: 65,  tds: 145, category: 'everyday', groupKey: 'tap', waterType: 'tap_regular', note: 'Balanced everyday municipal tap — gently rounds sharp acidity.' },
        { key: 'tap_hard',    label: 'Hard Tap (Mineral / Scale)',    short: 'Hard Tap',    gh: 210, kh: 145, tds: 310, category: 'everyday', groupKey: 'tap', waterType: 'tap_hard',    note: 'High carbonate buffer softens bright fruit (+2 \u00B0F boost active; filtered or spring recommended for light roasts).' }
      ]
    },
    {
      groupKey: 'filtered',
      label: 'Filtered Pitcher/Fridge',
      subLabel: 'Brita / Fridge / RO',
      defaultKey: 'filtered_pitcher',
      options: [
        { key: 'filtered_pitcher', label: 'Filtered Tap (Brita / Fridge / Carbon)', short: 'Brita / Fridge', gh: 70, kh: 45, tds: 105, category: 'everyday', groupKey: 'filtered', waterType: 'filtered_pitcher', note: 'Removes chlorine taste & softens hardness right into the specialty sweet spot.' },
        { key: 'distilled-ro',     label: 'ZeroWater / RO / Distilled',             short: 'ZeroWater / RO', gh: 0,  kh: 0,  tds: 1,   category: 'everyday', groupKey: 'filtered', waterType: 'ro_zero',          note: '0 ppm ultra-pure base — bright/tart alone (-2 \u00B0F guard); ideal for DIY mineral drops or 2-bottle blends.' }
      ]
    },
    {
      groupKey: 'bottled',
      label: 'Bottled Spring / Purified',
      subLabel: 'Spring / Purified',
      defaultKey: 'bottled_spring',
      options: [
        { key: 'bottled_spring',   label: 'Bottled Spring (Generic)',     short: 'Bottled Spring',   gh: 68, kh: 48, tds: 115, category: 'everyday', groupKey: 'bottled', waterType: 'bottled_spring',   note: 'Clean balanced spring minerals right out of the bottle.' },
        { key: 'bottled_purified', label: 'Bottled Purified / Drinking',  short: 'Bottled Purified', gh: 22, kh: 15, tds: 35,  category: 'everyday', groupKey: 'bottled', waterType: 'bottled_purified', note: 'Crisp scale-free purified water with light mineral polish.' }
      ]
    }
  ];

  var WATER_KEY_ALIASES = {
    'tap-regular': 'tap_regular',
    'local-tap-med': 'tap_regular',
    'regular-tap': 'tap_regular',
    'tap': 'tap_regular',
    'tap-soft': 'tap_soft',
    'tap-hard': 'tap_hard',
    'hard-tap': 'tap_hard',
    'filtered': 'filtered_pitcher',
    'filtered-pitcher': 'filtered_pitcher',
    'brita': 'filtered_pitcher',
    'filtered-fridge': 'filtered_pitcher',
    'filtered_fridge': 'filtered_pitcher',
    'ro-distilled': 'distilled-ro',
    'distilled_ro': 'distilled-ro',
    'zerowater': 'distilled-ro',
    'bottled': 'bottled_spring',
    'bottled-spring': 'bottled_spring',
    'bottled-purified': 'bottled_purified',
    'crystal-geyser-ca': 'crystal-geyser-shasta'
  };

  function getWaterPresets() {
    var groupByKey = Object.create(null);
    EVERYDAY_WATER_GROUPS.forEach(function (grp) {
      grp.options.forEach(function (o) { groupByKey[o.key] = grp.groupKey; });
    });
    var seen = Object.create(null);
    var merged = [];
    function addW(w) {
      if (!w || (!w.key && !w.id)) return;
      var k = String(w.key || w.id).trim();
      if (!k || seen[k]) return;
      seen[k] = 1;
      var gk = groupByKey[k] || w.groupKey || (w.everydayGroup ? w.everydayGroup : 'brand_diy');
      merged.push(Object.assign({}, w, { key: k, groupKey: gk }));
    }
    var wList = (typeof window !== 'undefined' && Array.isArray(window.WATER_PROFILES_V6) && window.WATER_PROFILES_V6.length >= 20)
      ? window.WATER_PROFILES_V6
      : null;
    if (wList) {
      wList.forEach(addW);
    } else {
      EVERYDAY_WATER_GROUPS.forEach(function (grp) {
        grp.options.forEach(addW);
      });
    }
    var uni = (typeof window !== 'undefined' && window.WATER_PRESETS_UNIFIED) || null;
    if (Array.isArray(uni)) uni.forEach(addW);
    [
      { key: 'sca-target', label: 'SCA Balanced Target', short: 'SCA Balanced', gh: 68, kh: 40, kind: 'diy', note: 'Classic SCA specialty midpoint (68 Hardness / 40 Buffer ppm).' },
      { key: 'lotus-juicy', label: 'Lotus Juicy', short: 'Lotus Juicy', gh: 55, kh: 22, kind: 'diy', note: 'Lotus water drops Juicy profile (55 GH / 22 KH ppm) for sweet bright acidity.' },
      { key: 'third-wave-classic', label: 'Third Wave Water Classic', short: 'Third Wave Classic', gh: 110, kh: 40, kind: 'diy', note: 'Remineralized packet in 1 US Gallon distilled water.' },
      { key: 'diy-light-gallon', label: 'DIY Gallon: Light Roast Clarity', short: 'DIY Light Gallon', gh: 70, kh: 32, kind: 'diy', note: '1 US Gal Distilled + level 1/8 tsp Epsom Salt + generous pinch Baking Soda.' },
      { key: 'diy-espresso-gallon', label: 'DIY Gallon: Zero-Scale Espresso', short: 'DIY Espresso', gh: 75, kh: 48, kind: 'diy', note: 'Pure MgSO4 + NaHCO3 in RO water — zero calcium boiler scale.' },
      { key: 'crystal-geyser-shasta', label: 'Crystal Geyser (Mt. Shasta, CA)', short: 'Crystal Geyser CA', gh: 52, kh: 45, kind: 'bottled', note: 'Ready to brew right out of the Mt. Shasta / Olancha bottle.' },
      { key: 'volvic', label: 'Volvic Natural Spring', short: 'Volvic', gh: 62, kh: 58, kind: 'bottled', note: 'Classic volcanic spring benchmark for medium roasts & espresso.' },
      { key: 'poland-spring', label: 'Poland Spring (Maine)', short: 'Poland Spring', gh: 20, kh: 16, kind: 'bottled', note: 'Soft Maine spring — vivid floral/citrus clarity.' }
    ].forEach(addW);
    return merged;
  }

  function _hasExplicitMineralNum(rawVal, allowZero) {
    if (rawVal === null || rawVal === undefined) return false;
    var s = String(rawVal).trim();
    if (s === '') return false;
    var n = +s;
    if (!isFinite(n)) return false;
    return n > 0 || !!allowZero;
  }

  function resolveActiveWaterObj(a) {
    var presets = getWaterPresets();
    var rawK = String((a && a.brew && (a.brew.waterProfileKey || a.brew.waterProfile)) || (a && a.prefs && a.prefs.gear && a.prefs.gear.waterProfileKey) || (a && a.prefs && a.prefs.waterProfileKey) || 'tap_regular').trim();
    var normK = WATER_KEY_ALIASES[rawK.toLowerCase()] || rawK;
    if (normK === 'custom_gh_kh' || normK === 'custom') {
      var rawGh = (a && a.brew && a.brew.waterGH != null) ? a.brew.waterGH : (a && a.prefs && a.prefs.gear ? a.prefs.gear.waterGH : null);
      var rawKh = (a && a.brew && a.brew.waterAlk != null) ? a.brew.waterAlk : (a && a.prefs && a.prefs.gear ? a.prefs.gear.waterAlk : null);
      var cGh = _hasExplicitMineralNum(rawGh, true) ? +rawGh : 68;
      var cKh = _hasExplicitMineralNum(rawKh, true) ? +rawKh : 40;
      return {
        key: 'custom_gh_kh',
        label: 'Custom Water (' + Math.round(cGh) + ' GH / ' + Math.round(cKh) + ' KH)',
        short: 'Custom ' + Math.round(cGh) + '/' + Math.round(cKh),
        gh: cGh,
        kh: cKh,
        groupKey: 'brand_diy',
        waterType: 'custom',
        note: 'Custom mineral hardness (' + Math.round(cGh) + ' ppm) & acid buffer (' + Math.round(cKh) + ' ppm).'
      };
    }
    var found = presets.find(function (w) { return w.key === normK || w.id === normK || w.key === rawK; })
      || presets.find(function (w) { return w.key === 'tap_regular'; })
      || presets[0];
    var grpKey = found.groupKey || '';
    if (!grpKey) {
      EVERYDAY_WATER_GROUPS.forEach(function (g) {
        if (g.options.some(function (o) { return o.key === found.key; })) grpKey = g.groupKey;
      });
    }
    if (!grpKey) grpKey = 'brand_diy';
    return Object.assign({}, found, { groupKey: grpKey });
  }

  function getActiveWaterConfig(a) {
    var w = resolveActiveWaterObj(a);
    var allowZero = (w.key === 'distilled-ro' || w.key === 'custom_gh_kh' || (a && a.brew && (a.brew.waterProfileKey === 'custom' || a.brew.waterProfileKey === 'custom_gh_kh')));
    var rawGh = a && a.brew ? a.brew.waterGH : null;
    var rawKh = a && a.brew ? a.brew.waterAlk : null;
    var gh = (w.key === 'custom_gh_kh' && _hasExplicitMineralNum(rawGh, allowZero))
      ? +rawGh
      : (w.gh != null && isFinite(+w.gh) ? +w.gh : (_hasExplicitMineralNum(rawGh, allowZero) ? +rawGh : 68));
    var kh = (w.key === 'custom_gh_kh' && _hasExplicitMineralNum(rawKh, allowZero))
      ? +rawKh
      : (w.kh != null && isFinite(+w.kh) ? +w.kh : (_hasExplicitMineralNum(rawKh, allowZero) ? +rawKh : 40));
    return {
      presetKey: w.key,
      key: w.key,
      gh: gh,
      kh: kh,
      ghPpm: gh,
      khPpm: kh,
      waterType: w.waterType || w.kind || w.groupKey || 'tap',
      label: w.label || w.short || w.key
    };
  }

  function applyBrewWaterSelection(a, wObj, opts) {
    if (!a || !wObj) return;
    opts = opts || {};
    var gh = wObj.gh != null && isFinite(+wObj.gh) ? Math.max(0, Math.round(+wObj.gh)) : 68;
    var kh = wObj.kh != null && isFinite(+wObj.kh) ? Math.max(0, Math.round(+wObj.kh)) : 40;
    var wType = wObj.waterType || wObj.kind || wObj.groupKey || 'tap';
    a.brew = a.brew || {};
    a.prefs = a.prefs || {};
    a.prefs.gear = a.prefs.gear || {};
    a.brew.waterProfileKey = wObj.key;
    a.brew.waterProfile = wObj.key;
    a.prefs.waterProfileKey = wObj.key;
    a.prefs.gear.waterType = wType;
    a.prefs.gear.waterProfileKey = wObj.key;
    a.brew.waterType = wType;
    a.brew.water_type = wType;
    a.brew.waterGH = gh;
    a.brew.water_gh = gh;
    a.brew.waterAlk = kh;
    a.brew.water_alk = kh;
    a.brew.waterLabel = wObj.label || wObj.short || wObj.key;
    if (!opts.skipSynth && !isRecipeLockedFor(a, a.brew.method)) {
      synthesizeScienceIntoApp(a, a.brew.method, { keepFilter: true, preserveBatch: true, force: true });
    }
    saveDraft();
  }

  function formatWaterChemPlain(gh, kh) {
    var g = gh != null && isFinite(+gh) ? Math.round(+gh) : 68;
    var k = kh != null && isFinite(+kh) ? Math.round(+kh) : 40;
    return 'Hardness ' + g + ' GH · Acid Buffer ' + k + ' KH';
  }

  function buildEverydayWaterPicker(a, opts) {
    opts = opts || {};
    var curWater = resolveActiveWaterObj(a);
    var curCfg = getActiveWaterConfig(a);
    var presets = getWaterPresets();
    var everydayKeys = Object.create(null);
    EVERYDAY_WATER_GROUPS.forEach(function (g) {
      g.options.forEach(function (o) { everydayKeys[o.key] = 1; });
    });
    var namedAndDiy = presets.filter(function (w) {
      var k = w.key || w.id;
      return k && !everydayKeys[k] && w.category !== 'everyday';
    });
    var activeGroupKey = curWater.groupKey || 'tap';
    var activeGroupObj = EVERYDAY_WATER_GROUPS.find(function (g) { return g.groupKey === activeGroupKey; }) || null;

    function selectWaterAndRefresh(wObj) {
      applyBrewWaterSelection(a, wObj);
      haptic('tick');
      if (typeof opts.onPicked === 'function') {
        opts.onPicked(wObj);
      } else {
        rerender();
      }
    }

    var cards4 = EVERYDAY_WATER_GROUPS.map(function (grp) {
      var isOn = activeGroupKey === grp.groupKey;
      return dom('button', {
        type: 'button',
        class: 'bt-water-choice-btn' + (isOn ? ' is-active' : ''),
        'data-water-group': grp.groupKey,
        'aria-pressed': String(isOn),
        onclick: function () {
          var alreadyInGrp = grp.options.find(function (o) { return o.key === curWater.key; });
          var pick = alreadyInGrp || grp.options.find(function (o) { return o.key === grp.defaultKey; }) || grp.options[0];
          selectWaterAndRefresh(pick);
        }
      },
        dom('span', { class: 'bt-water-choice-title', text: grp.label }),
        dom('span', { class: 'bt-water-choice-sub', text: grp.subLabel })
      );
    });

    var isBrandActive = activeGroupKey === 'brand_diy';
    cards4.push(dom('button', {
      type: 'button',
      class: 'bt-water-choice-btn' + (isBrandActive ? ' is-active' : ''),
      'data-water-group': 'brand_diy',
      'aria-pressed': String(isBrandActive),
      onclick: function () {
        if (!opts.inSheet) {
          haptic('tick');
          openSheet('water-quick-pick', {}, { title: 'Select Brew Water Profile', detent: 'full' });
        } else {
          var firstNamed = namedAndDiy[0] || presets[0];
          if (firstNamed) selectWaterAndRefresh(firstNamed);
        }
      }
    },
      dom('span', { class: 'bt-water-choice-title', text: 'Named Brands / DIY' }),
      dom('span', { class: 'bt-water-choice-sub', text: isBrandActive ? (curWater.short || curWater.label) : (namedAndDiy.length + ' Brands, Cities & DIY') })
    ));

    var subPills = null;
    if (activeGroupObj && Array.isArray(activeGroupObj.options)) {
      subPills = dom('div', { class: 'bt-pill-wrap', role: 'radiogroup', 'aria-label': activeGroupObj.label + ' Water Options' },
        activeGroupObj.options.map(function (opt) {
          var on = curWater.key === opt.key;
          return dom('button', {
            type: 'button',
            class: 'bt-chip-v6' + (on ? ' bt-chip-primary is-active' : ' bt-chip-soft'),
            style: 'min-height:38px;padding:5px 11px;font-size:0.77rem',
            'data-water-key': opt.key,
            'aria-pressed': String(on),
            onclick: function () { selectWaterAndRefresh(opt); }
          },
            ico('droplet', 13),
            dom('span', { text: (opt.short || opt.label) + ' (' + opt.gh + ' GH · ' + opt.kh + ' KH)' })
          );
        })
      );
    }

    var noteTxt = curWater.note || curWater.noteHuman || 'Balanced mineral hardness extracts sweet sugars while acid buffer keeps brightness smooth.';

    return dom('div', { class: 'bt-water-everyday-block', 'data-bt-everyday-water': '1' },
      dom('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap' },
        dom('span', { style: 'font-size:0.75rem;font-weight:800;color:var(--ink)', text: 'Brew Water (1-Tap Everyday or Brand/DIY)' }),
        !opts.inSheet ? dom('button', {
          type: 'button',
          class: 'bt-link-btn',
          style: 'font-size:0.75rem;font-weight:800',
          text: 'All ' + presets.length + ' Profiles & Custom \u2192',
          onclick: function () { openSheet('water-quick-pick', {}, { title: 'Select Brew Water Profile', detent: 'full' }); }
        }) : null
      ),
      dom('div', { class: 'bt-water-everyday-grid', role: 'group', 'aria-label': 'Everyday Brew Water Categories' }, cards4),
      subPills,
      dom('div', { class: 'bt-water-chem-note' },
        dom('div', { style: 'min-width:0' },
          dom('b', { style: 'color:var(--ink)', text: (curWater.label || curCfg.label) + ' — ' }),
          dom('span', {
            class: 'bt-num bt-water-chem-summary',
            title: 'GH (Total Hardness) binds sweet & fruity coffee flavors; KH (Carbonate Buffer) softens sharp sourness — too much KH makes coffee taste flat or chalky.',
            text: formatWaterChemPlain(curCfg.gh, curCfg.kh)
          }),
          dom('div', { style: 'font-size:0.75rem;color:var(--ink-secondary);margin-top:2px', text: noteTxt }),
          dom('div', {
            class: 'bt-barista-hint',
            style: 'font-size:0.75rem;color:var(--ink-muted);margin-top:3px;line-height:1.32',
            text: 'Tip: GH (hardness) pulls out sweet fruit flavors · KH (buffer) smooths sharp acidity (too high = flat cup).'
          })
        )
      )
    );
  }

  /* ==================== 3. BEAN MATCHING, DEGASSING & SCIENCE SYNTHESIS ==================== */
  function roastColorFor(roast) {
    var r = String(roast || '').toLowerCase();
    if (r.indexOf('ultra') >= 0) return 'var(--roast-1, #C88A4B)';
    if (r === 'light') return 'var(--roast-2, #AD6D34)';
    if (r.indexOf('med-light') >= 0 || r.indexOf('medium-light') >= 0) return 'var(--roast-3, #8B5022)';
    if (r.indexOf('med-dark') >= 0 || r.indexOf('medium-dark') >= 0) return 'var(--roast-5, #47250F)';
    if (r.indexOf('dark') >= 0) return 'var(--roast-6, #2B1609)';
    return 'var(--roast-4, #693917)';
  }

  function computeDegassingBadge(coffee) {
    var c = coffee || {};
    if (c.is_frozen === 'yes' || c.is_frozen === true) {
      return { text: 'Frozen 0\u00B0F · Peak Locked (12.3x)', cls: 'is-sci', days: 7 };
    }
    if (c.dateUnsure === 'yes' || c.dateUnsure === true || !c.roast_date) {
      return { text: 'Rested Baseline · 35s Bloom', cls: 'is-muted', days: 10 };
    }
    var ageObj = (typeof window !== 'undefined' && typeof window.effectiveBeanAge === 'function')
      ? window.effectiveBeanAge(c)
      : null;
    var d = ageObj && ageObj.effectiveDays != null ? Math.round(ageObj.effectiveDays) : null;
    if (d == null) {
      var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(c.roast_date || '').trim());
      if (m) {
        var t0 = Date.UTC(+m[1], +m[2] - 1, +m[3]);
        var now = new Date();
        var t1 = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
        d = Math.max(0, Math.round((t1 - t0) / 86400000));
      }
    }
    if (d == null) return { text: 'Rested Baseline', cls: 'is-muted', days: 10 };
    var isLight = /ultra|light/i.test(String(c.roast || ''));
    var peakStart = isLight ? 5 : 3;
    var peakEnd = isLight ? 28 : 21;
    if (d < peakStart) return { text: 'Day ' + d + ' · Degassing (+Bloom)', cls: 'is-gold', days: d };
    if (d <= peakEnd) return { text: 'Day ' + d + ' · Peak Window', cls: 'is-good', days: d };
    return { text: 'Day ' + d + ' · Gentle Bloom', cls: 'is-muted', days: d };
  }

  function scoreBrewerForBean(mObj, coffee) {
    var c = coffee || {};
    var roast = String(c.roast || 'medium-light').toLowerCase();
    var proc = String(c.process || 'washed').toLowerCase();
    var varietal = String(c.varietal || '') + ' ' + String(c.name || '');
    var isLight = roast.indexOf('ultra') >= 0 || roast === 'light';
    var isMedLight = roast.indexOf('medium-light') >= 0 || roast === 'med-light';
    var isDark = roast.indexOf('dark') >= 0;
    var isFerment = /anaerobic|thermal|carbonic|koji|infused|natural/.test(proc);
    var isFloral = /gesha|geisha|sl28|ethiopia/i.test(varietal + ' ' + String(c.origin || ''));
    var k = mObj.key;
    var score = 50;

    if (isLight || isMedLight) {
      if (k === 'v60' || k === 'origami' || k === 'orea') score += 28;
      if (k === 'aiden' || k === 'xbloom' || k === 'pulsar' || k === 'kalita') score += 22;
      if (k === 'switch' || k === 'aeropress') score += 18;
      if (isFloral && (k === 'v60' || k === 'origami' || k === 'chemex')) score += 10;
      if (k === 'moka') score -= 12;
    } else if (isDark) {
      if (k === 'espresso' || k === 'moka' || k === 'philips5500' || k === 'press') score += 28;
      if (k === 'nel' || k === 'aeropress' || k === 'cold' || k === 'clever') score += 20;
      if (k === 'chemex') score -= 10;
    } else {
      if (k === 'kalita' || k === 'aeropress' || k === 'switch' || k === 'v60' || k === 'espresso' || k === 'clever') score += 24;
      if (k === 'philips5500' || k === 'aiden') score += 18;
    }
    if (isFerment && (k === 'origami' || k === 'orea' || k === 'switch' || k === 'aeropress')) score += 8;
    return score;
  }

  function getTopBeanMatchSet(coffee) {
    var methods = getAllMethods23().slice();
    methods.sort(function (a, b) { return scoreBrewerForBean(b, coffee) - scoreBrewerForBean(a, coffee); });
    var set = {};
    for (var i = 0; i < Math.min(3, methods.length); i++) {
      set[methods[i].key] = i + 1;
    }
    return set;
  }

  function isRecipeLockedFor(a, methodKey) {
    if (a && a.recipeLocked && (!a.lockedMethod || a.lockedMethod === methodKey)) return true;
    return false;
  }

  function _normVaultKeyPart(s) {
    return String(s == null ? '' : s).trim().toLowerCase().replace(/\s+/g, ' ');
  }

  function _isCleanCoffeeVal(v) {
    var s = String(v == null ? '' : v).trim();
    if (!s) return false;
    return !/^(unknown|unsure|not sure|don't know|dont know|n\/a|none)$/i.test(s);
  }

  function syncCoffeeObjAliases(c) {
    if (!c || typeof c !== 'object') return c;
    var sh = getShell();
    if (sh && typeof sh.syncCoffeeAliases === 'function') {
      return sh.syncCoffeeAliases(c);
    }
    if (c.bag_notes == null || c.bag_notes === '') {
      var fb = c.notes || c.bagNotes || (Array.isArray(c.flavors) ? c.flavors.join(', ') : c.flavors) || '';
      if (fb && c.bag_notes == null) c.bag_notes = String(fb);
    }
    c.notes = c.bag_notes != null ? String(c.bag_notes) : '';
    if (c.id && !c.coffee_id) c.coffee_id = c.id;
    else if (c.coffee_id && !c.id) c.id = c.coffee_id;
    if (c.farm_or_station && !c.farm) c.farm = c.farm_or_station;
    else if (c.farm && !c.farm_or_station) c.farm_or_station = c.farm;
    if (c.bag_weight_g !== '' && c.bag_weight_g != null) c.bagWeightG = c.bag_weight_g;
    else if (c.bagWeightG !== '' && c.bagWeightG != null) c.bag_weight_g = c.bagWeightG;
    if (c.price !== '' && c.price != null) c.bagPrice = c.price;
    else if (c.bagPrice !== '' && c.bagPrice != null) c.price = c.bagPrice;
    if (_isCleanCoffeeVal(c.bag_notes)) c.notesUnsure = '';
    return c;
  }

  function syncBrewUnitAliases(b) {
    if (!b || typeof b !== 'object') return b;
    if (!(b.grindUm > 0) && +b.grind_um > 0) b.grindUm = +b.grind_um;
    if (!(b.grind_um > 0) && +b.grindUm > 0) b.grind_um = +b.grindUm;
    if (!(b.tempC > 0) && +b.tempF > 0) b.tempC = Math.round(((+b.tempF - 32) * 5 / 9) * 2) / 2;
    if (!(b.tempF > 0) && +b.tempC > 0) b.tempF = Math.round(+b.tempC * 9 / 5 + 32);
    if (!(b.ratio > 0) && +b.dose > 0 && +b.water > 0) {
      b.ratio = Math.round((+b.water / +b.dose) * 10) / 10;
    }
    return b;
  }

  function getHistoryObjsSafe() {
    try {
      if (typeof window !== 'undefined' && window.BTStorage && typeof window.BTStorage.getHistory === 'function') {
        var h = window.BTStorage.getHistory();
        if (h && Array.isArray(h.objs)) return h.objs;
      }
    } catch (_) {}
    return [];
  }

  function findVaultCoffeeMatch(coffeeOrRec) {
    if (!coffeeOrRec || typeof coffeeOrRec !== 'object') return null;
    try {
      if (typeof window === 'undefined' || !window.BTStorage || typeof window.BTStorage.getCoffeesVaultList !== 'function') return null;
      var list = window.BTStorage.getCoffeesVaultList();
      if (!Array.isArray(list) || !list.length) return null;
      var cid = String(coffeeOrRec.coffee_id || coffeeOrRec.id || '').trim();
      var cname = _normVaultKeyPart(coffeeOrRec.name || coffeeOrRec.coffee_name || coffeeOrRec.coffee || '');
      var croast = _normVaultKeyPart(coffeeOrRec.roaster || '');
      if (cid) {
        var byId = list.find(function (v) { return v && (String(v.coffee_id || '').trim() === cid || String(v.id || '').trim() === cid); });
        if (byId) return byId;
      }
      if (cname) {
        var byName = list.find(function (v) {
          return v && _normVaultKeyPart(v.name || v.coffee_name || v.coffee || '') === cname &&
            (!croast || !_normVaultKeyPart(v.roaster) || _normVaultKeyPart(v.roaster) === croast);
        });
        if (byName) return byName;
      }
    } catch (_) {}
    return null;
  }

  var _RICH_COFFEE_KEYS = [
    'id', 'coffee_id', 'name', 'roaster', 'roaster_location', 'origin', 'region',
    'farm', 'farm_or_station', 'producer', 'harvest_year', 'varietal', 'species', 'blend',
    'process', 'process_sub', 'process_details', 'decaf', 'decaf_process', 'roast',
    'roast_date', 'is_frozen', 'frozen_date', 'freeze_days_offset', 'recommended_rest_days',
    'elevation_m', 'elevText', 'density', 'bag_notes', 'notes', 'personal_note',
    'bag_weight_g', 'bagWeightG', 'remaining_g', 'price', 'bagPrice', 'currency',
    'agtron', 'bean_agtron', 'ground_agtron', 'agtron_scale', 'roast_delta',
    'psd_d10_um', 'psd_d50_um', 'psd_d90_um', 'psd_span'
  ];

  function mergeRichCoffeeFields(target, src, onlyMissing) {
    if (!target || typeof target !== 'object' || !src || typeof src !== 'object') return target;
    _RICH_COFFEE_KEYS.forEach(function (k) {
      var val = src[k];
      if (val == null || val === '') return;
      if (typeof val === 'string' && !_isCleanCoffeeVal(val) && k !== 'name' && k !== 'roaster') return;
      var cur = target[k];
      var curEmpty = cur == null || cur === '' || (typeof cur === 'string' && !_isCleanCoffeeVal(cur));
      if (!onlyMissing || curEmpty) {
        target[k] = val;
      }
    });
    if ((!target.bag_notes || !_isCleanCoffeeVal(target.bag_notes)) && (src.bagNotes || src.flavors || src.tasting_notes)) {
      var altNotes = src.bagNotes || src.tasting_notes || (Array.isArray(src.flavors) ? src.flavors.join(', ') : src.flavors);
      if (_isCleanCoffeeVal(altNotes)) target.bag_notes = String(altNotes);
    }
    if (src.roasterGuide && typeof src.roasterGuide === 'object' && (!onlyMissing || !target.roasterGuide)) {
      try { target.roasterGuide = JSON.parse(JSON.stringify(src.roasterGuide)); } catch (_) { target.roasterGuide = Object.assign({}, src.roasterGuide); }
    }
    if (!target.elevation_m && src.openBag && +src.openBag.elevation_m > 0) target.elevation_m = String(src.openBag.elevation_m);
    if (!target.bag_weight_g && src.openBag && +src.openBag.total_g > 0) target.bag_weight_g = src.openBag.total_g;
    if (!target.remaining_g && src.openBag && src.openBag.rem_g != null) target.remaining_g = src.openBag.rem_g;
    if (!target.price && src.openBag && +src.openBag.price > 0) target.price = src.openBag.price;
    if (!target.currency && src.openBag && src.openBag.currency) target.currency = src.openBag.currency;
    if (_isCleanCoffeeVal(target.bag_notes)) target.notesUnsure = '';
    if (_isCleanCoffeeVal(target.origin)) { target.originUnsure = ''; target.origin_unknown = ''; }
    if (_isCleanCoffeeVal(target.roast)) { target.roastUnsure = ''; target.roast_unknown = ''; }
    if (_isCleanCoffeeVal(target.process)) { target.processUnsure = ''; target.process_unknown = ''; }
    if (_isCleanCoffeeVal(target.roaster)) target.roasterUnsure = '';
    if (_isCleanCoffeeVal(target.roast_date)) target.dateUnsure = '';
    if (_isCleanCoffeeVal(target.varietal)) target.varietalUnsure = '';
    if (+target.elevation_m > 0 || _isCleanCoffeeVal(target.elevText)) { target.elevUnsure = ''; target.elev_unknown = ''; }
    syncCoffeeObjAliases(target);
    return target;
  }

  function applySavedBrewSnapshot(a, brewSnap, isLocked, onlyMissing) {
    if (!a || !a.brew || !brewSnap || typeof brewSnap !== 'object') return;
    var b = a.brew;
    var canSet = function (curVal) {
      if (!onlyMissing) return true;
      return curVal == null || curVal === '' || curVal === 0;
    };
    if ((brewSnap.method || brewSnap.methodKey) && canSet(b.method)) b.method = getMethodObj(brewSnap.method || brewSnap.methodKey).key;
    if (brewSnap.style && canSet(b.style)) b.style = brewSnap.style;
    if (brewSnap.filter && canSet(b.filter)) b.filter = brewSnap.filter;
    if (brewSnap.filterId && canSet(b.filterId)) b.filterId = brewSnap.filterId;
    var dVal = +brewSnap.dose > 0 ? +brewSnap.dose : (+brewSnap.doseG > 0 ? +brewSnap.doseG : 0);
    if (dVal > 0 && canSet(b.dose)) b.dose = dVal;
    var wVal = +brewSnap.water > 0 ? +brewSnap.water : (+brewSnap.waterG > 0 ? +brewSnap.waterG : 0);
    if (wVal > 0 && canSet(b.water)) b.water = wVal;
    if (+brewSnap.ratio > 0 && canSet(b.ratio)) b.ratio = +brewSnap.ratio;
    var tCVal = +brewSnap.tempC > 0 ? +brewSnap.tempC : (+brewSnap.kettleTempC > 0 ? +brewSnap.kettleTempC : 0);
    if (tCVal > 0 && canSet(b.tempC)) b.tempC = tCVal;
    if (+brewSnap.tempF > 0 && canSet(b.tempF)) b.tempF = +brewSnap.tempF;
    var gUmVal = +brewSnap.grindUm > 0 ? +brewSnap.grindUm : (+brewSnap.grind_um > 0 ? +brewSnap.grind_um : (+brewSnap.d50Um > 0 ? +brewSnap.d50Um : 0));
    if (gUmVal > 0 && canSet(b.grindUm)) b.grindUm = gUmVal;
    var gSetStr = brewSnap.grind_setting || brewSnap.grindSetting || (brewSnap.grinderSetting && brewSnap.grinderSetting.shortDisplay) || '';
    var hasGearGrinder = !!(a.prefs && a.prefs.gear && (a.prefs.gear.grinderKey || a.prefs.gear.grinder));
    if (gSetStr && canSet(b.grind_setting) && !hasGearGrinder) b.grind_setting = gSetStr;
    if (brewSnap.grinderKey && canSet(b.grinderKey) && !hasGearGrinder) b.grinderKey = normalizeGrinderKey(brewSnap.grinderKey);
    if (brewSnap.grinderName && canSet(b.grinderName) && !hasGearGrinder) b.grinderName = brewSnap.grinderName;
    if (brewSnap.agitation && canSet(b.agitation)) b.agitation = brewSnap.agitation;
    if (brewSnap.technique && canSet(b.technique)) b.technique = brewSnap.technique;
    if (brewSnap.waterType && canSet(b.waterType)) b.waterType = brewSnap.waterType;
    if (brewSnap.pourNotes && canSet(b.pourNotes)) b.pourNotes = brewSnap.pourNotes;
    if (brewSnap.machineProfile && typeof brewSnap.machineProfile === 'object' && canSet(b.machineProfile)) {
      try { b.machineProfile = JSON.parse(JSON.stringify(brewSnap.machineProfile)); } catch (_) { b.machineProfile = brewSnap.machineProfile; }
    }
    if (brewSnap.dialAdaptation && typeof brewSnap.dialAdaptation === 'object' && !b.dialAdaptation) {
      b.dialAdaptation = brewSnap.dialAdaptation;
    }
    syncBrewUnitAliases(b);
    if (b.dose > 0 && b.water > 0 && b.grindUm > 0) {
      b._savedDialedMethod = b.method || '';
    }
    if (isLocked === true) {
      a.recipeLocked = true;
      a.lockedMethod = b.method || '';
    } else if (isLocked === false) {
      a.recipeLocked = false;
      a.lockedMethod = '';
    }
  }

  function hydrateFromVaultRecord(a, rec, opts) {
    opts = opts || {};
    if (!a || !rec) return a;
    var vaultMatch = findVaultCoffeeMatch(rec);
    var selectedRes = null;
    if (typeof window !== 'undefined' && window.BTStorage && typeof window.BTStorage.selectSavedCoffee === 'function') {
      try {
        selectedRes = window.BTStorage.selectSavedCoffee(rec, { seedRecipe: opts.seedRecipe !== false, silent: true });
      } catch (_) {}
    }
    a.coffee = a.coffee || {};
    mergeRichCoffeeFields(a.coffee, vaultMatch, false);
    mergeRichCoffeeFields(a.coffee, rec, true);

    var lockedRow = rec.lockedBrew || (vaultMatch && vaultMatch.lockedBrew) || null;
    var explicitLocked = !!(
      (lockedRow && (String(lockedRow.dial_locked || '').toLowerCase() === 'yes' || lockedRow.dial_locked === '1')) ||
      (vaultMatch && (String(vaultMatch.dial_locked || '').toLowerCase() === 'yes' || vaultMatch.dial_locked === '1')) ||
      (String(rec.dial_locked || '').toLowerCase() === 'yes' || rec.dial_locked === '1')
    );

    var alreadyHydratedBrew = !!(selectedRes && a.brew && a.brew.dose > 0 && a.brew.water > 0 && (+a.brew.grindUm > 0 || +a.brew.grind_um > 0));
    var snap = (rec.pendingNextRecipe && typeof rec.pendingNextRecipe === 'object' && !explicitLocked)
      ? rec.pendingNextRecipe
      : ((vaultMatch && vaultMatch.pendingNextRecipe && !explicitLocked)
        ? vaultMatch.pendingNextRecipe
        : ((vaultMatch && vaultMatch.lastBrew) || rec.lastBrew || null));
    if (snap && opts.seedRecipe !== false) {
      applySavedBrewSnapshot(a, snap, explicitLocked, alreadyHydratedBrew || !!(a.brew && a.brew.dialAdaptation));
    } else {
      syncBrewUnitAliases(a.brew);
      if (explicitLocked) {
        a.recipeLocked = true;
        a.lockedMethod = (a.brew && a.brew.method) || '';
      } else {
        a.recipeLocked = false;
        a.lockedMethod = '';
      }
      if (a.brew && a.brew.dose > 0 && a.brew.water > 0 && a.brew.grindUm > 0) {
        a.brew._savedDialedMethod = a.brew.method || '';
      }
    }
    if ((!a.brew.dialAdaptation || a.brew.dialAdaptation.adapted === false) && rec.dialAdaptation && rec.dialAdaptation.adapted !== false) {
      a.brew.dialAdaptation = rec.dialAdaptation;
    } else if ((!a.brew.dialAdaptation || a.brew.dialAdaptation.adapted === false) && vaultMatch && vaultMatch.dialAdaptation && vaultMatch.dialAdaptation.adapted !== false) {
      a.brew.dialAdaptation = vaultMatch.dialAdaptation;
    }
    a.freshCoffeeMode = false;
    return a;
  }

  function formatCoffeeAttrSummary(coffee) {
    if (!coffee || typeof coffee !== 'object') return '';
    var parts = [];
    var rawNotes = _isCleanCoffeeVal(coffee.bag_notes) ? String(coffee.bag_notes).trim()
      : (_isCleanCoffeeVal(coffee.notes) ? String(coffee.notes).trim()
        : (_isCleanCoffeeVal(coffee.bagNotes) ? String(coffee.bagNotes).trim() : ''));
    if (rawNotes) parts.push('Notes: ' + rawNotes);
    var rawProc = _isCleanCoffeeVal(coffee.process_sub) ? String(coffee.process_sub).trim()
      : (_isCleanCoffeeVal(coffee.process) ? String(coffee.process).trim() : '');
    if (rawProc) {
      var procPretty = rawProc.replace(/[_-]+/g, ' ').replace(/\b\w/g, function (ch) { return ch.toUpperCase(); });
      parts.push(procPretty);
    } else if (_isCleanCoffeeVal(coffee.roast)) {
      var roastPretty = String(coffee.roast).trim().replace(/[_-]+/g, ' ').replace(/\b\w/g, function (ch) { return ch.toUpperCase(); });
      parts.push(roastPretty + ' Roast');
    }
    var origTxt = _isCleanCoffeeVal(coffee.origin) ? String(coffee.origin).trim() : '';
    var regTxt = _isCleanCoffeeVal(coffee.region) ? String(coffee.region).trim() : '';
    var elevNum = isFinite(+coffee.elevation_m) && +coffee.elevation_m > 0 ? Math.round(+coffee.elevation_m) : 0;
    var elevStr = elevNum ? (elevNum.toLocaleString('en-US') + 'm') : (_isCleanCoffeeVal(coffee.elevText) ? String(coffee.elevText).trim() : '');
    var geoParts = [];
    if (origTxt) geoParts.push(origTxt);
    if (regTxt && origTxt.toLowerCase().indexOf(regTxt.toLowerCase()) < 0) geoParts.push(regTxt);
    var geoStr = geoParts.join(', ');
    var rawElevDigits = elevNum ? String(elevNum) : '';
    var geoAlreadyHasElev = !!(elevStr && geoStr && (
      geoStr.toLowerCase().indexOf(elevStr.toLowerCase()) >= 0 ||
      (rawElevDigits && new RegExp('\\b' + rawElevDigits.replace(/(\d)(?=(\d{3})+$)/g, '$1,?') + '\\s*(?:m|masl)\\b', 'i').test(geoStr))
    ));
    if (elevStr && !geoAlreadyHasElev) geoStr = geoStr ? (geoStr + ' ' + elevStr) : elevStr;
    if (geoStr) parts.push(geoStr);
    if (_isCleanCoffeeVal(coffee.varietal)) parts.push(String(coffee.varietal).trim());
    return parts.join(' \u00B7 ');
  }

  function localizeDialBannerTempText(txt) {
    if (!txt) return '';
    var s = String(txt).replace(/([+\-\u2212])\s*(\d+(?:\.\d+)?)\s*(?:\u00B0\s*C|\bC\b)(?=$|[\s,.;:)\/!?\u00B7])/g, function (_m, sign, num) {
      return sign + Math.round(parseFloat(num) * 9 / 5) + '\u00B0F';
    });
    if (typeof window !== 'undefined' && typeof window.localizeTempText === 'function') {
      return window.localizeTempText(s, 'F');
    }
    return s;
  }

  function formatDialAdaptationBanner(da) {
    if (!da || typeof da !== 'object' || da.locked || da.adapted === false || da.source === 'first_principles') return '';
    if (da.summaryBanner && typeof da.summaryBanner === 'string') return localizeDialBannerTempText(da.summaryBanner);
    if (da.summary && typeof da.summary === 'string') return localizeDialBannerTempText(da.summary);
    var tryStr = da.fromTry ? ('Try #' + da.fromTry) : 'last brew';
    var cues = [];
    if (da.stars != null && +da.stars > 0) cues.push((+da.stars) + '/5');
    if (da.tdsPct != null && +da.tdsPct > 0) cues.push((+da.tdsPct).toFixed(2) + '% TDS');
    if (da.symptom || da.dial_symptom) cues.push(String(da.symptom || da.dial_symptom));
    var cueStr = cues.length ? (' (' + cues.join(' \u00B7 ') + ')') : '';
    var moveStr = '';
    if (da.prevClicks != null && da.nextClicks != null && da.prevClicks !== da.nextClicks) {
      moveStr = ': ' + da.prevClicks + ' \u2192 ' + da.nextClicks + ' clicks';
    } else if (da.prevUm != null && da.nextUm != null && da.prevUm !== da.nextUm) {
      moveStr = ': ' + da.prevUm + ' \u2192 ' + da.nextUm + ' \u00B5m';
    } else if (da.headline || da.dial_change || da.reason) {
      moveStr = ': ' + (da.headline || da.dial_change || da.reason);
    }
    return localizeDialBannerTempText('Adjusted from ' + tryStr + cueStr + moveStr);
  }

  function plainKitchenGrindWords(um) {
    var u = +um || 550;
    if (u <= 190) return 'Powder-fine, like flour (Turkish)';
    if (u <= 290) return 'Fine, like powdered sugar (Espresso)';
    if (u <= 430) return 'Fine-medium, like fine caster sugar';
    if (u <= 600) return 'Medium-fine, like table salt';
    if (u <= 740) return 'Medium, like kosher salt / rough sand';
    if (u <= 900) return 'Medium-coarse, like coarse sea salt';
    return 'Coarse, like cracked pepper / sea salt';
  }

  function mapGrinderClicks(um, grinderKey, methodKey, a) {
    var gKey = normalizeGrinderKey(grinderKey);
    var UNIT_BY_KEY = {
      'xbloom-studio': 'Step',
      'xbloom-original': 'xBloom Step',
      'comandante-c40': 'C40 Clicks',
      '1zpresso-zp6': 'ZP6 Clicks',
      'fellow-ode-gen2': 'Ode Dial',
      'niche-zero': 'Niche Mark',
      'mahlkonig-ek43': 'EK43 Dial'
    };
    var gObjU = (typeof window !== 'undefined' && typeof window.grinderFor === 'function') ? window.grinderFor(gKey) : null;
    var unitStr = UNIT_BY_KEY[gKey] || (gObjU && gObjU.unit ? (gObjU.unit.charAt(0).toUpperCase() + gObjU.unit.slice(1)) : 'Clicks');
    var core = (typeof window !== 'undefined' && window.BTCoreV6) ? window.BTCoreV6 : null;
    var calib = (a && a.prefs && (a.prefs.pocketMicronCalib || a.prefs.calib)) || null;
    if (core && core.psd && typeof core.psd.mapMicronsToGrinder === 'function') {
      try {
        var res = core.psd.mapMicronsToGrinder(um, gKey, calib, methodKey);
        if (res && typeof res === 'object') {
          var shortTxt = res.shortDisplay || res.display || res.label || (res.clicks != null ? (res.clicks + ' clicks') : '');
          return {
            short: shortTxt || (Math.round(um / 28) + ' clicks'),
            full: res.display || res.label || shortTxt,
            clicks: res.clicks != null ? +res.clicks : (res.setting != null ? +res.setting : 20),
            unit: unitStr,
            stepUm: res.stepUm || 25,
            warning: res.warning || res.caution || '',
            incompatible: !!res.incompatible,
            clamped: (res.clamped && (gKey === 'xbloom-studio' || gKey === 'xbloom-original')) ? String(res.clamped) : ''
          };
        }
      } catch (_) {}
    }
    var clicksFallback = Math.max(1, Math.round((+um || 550) / 27.5));
    return {
      short: clicksFallback + ' clicks',
      full: clicksFallback + ' clicks',
      clicks: clicksFallback,
      unit: unitStr,
      stepUm: 27.5,
      warning: '',
      incompatible: false
    };
  }

  function cleanStepLabelNoSlang(raw, idx) {
    var s = String(raw || '').trim();
    return s
      .replace(/^step\s*\d+\s*:\s*/i, '')
      .replace(/->/g, '\u2192')
      .replace(/degassing\s+bloom/ig, 'Wet Grounds (Bloom)')
      .replace(/sweet(?:ness)?\s*pulse\s*\d*/ig, 'Main Spiral Pour')
      .replace(/(?:final\s*)?balance\s*pulse/ig, 'Final Center-Out Pour')
      .replace(/@\s*(\d+(?:\.\d+)?)\s*\u00B0?\s*C\b/ig, function (_m, cNum) {
        return '@ ' + Math.round(parseFloat(cNum) * 9 / 5 + 32) + '\u00B0F';
      })
      .replace(/@\s*(\d+(?:\.\d+)?)\s*F\b/g, '@ $1\u00B0F')
      || ('Step ' + (idx + 1));
  }

  function ensureBrewState(a) {
    a.coffee = a.coffee || {};
    a.brew = a.brew || {};
    a.prefs = a.prefs || {};
    syncCoffeeObjAliases(a.coffee);
    syncBrewUnitAliases(a.brew);
    if (!a.prefs.tempUnit) a.prefs.tempUnit = 'F';
    if (!a.prefs.coffeeUnit) a.prefs.coffeeUnit = 'g';
    if (!a.prefs.waterUnit) a.prefs.waterUnit = 'g';
    if (!a.brew.method) a.brew.method = 'xbloom';
    if (!a.brew.grinderKey && a.brew.method === 'xbloom') {
      a.brew.grinderKey = 'xbloom-studio';
      a.brew.grinder = 'xbloom-studio';
    }
    var mObj = getMethodObj(a.brew.method);
    if (!(a.brew.dose > 0) || !(a.brew.water > 0) || !(a.brew.ratio > 0) || !(a.brew.tempC > 0) || !(a.brew.grindUm > 0)) {
      synthesizeScienceIntoApp(a, mObj.key, { preserveExisting: true });
    }
    if (mObj.key === 'xbloom' && !a.brew.xbloomProfile && !a._hydratingXb) {
      a._hydratingXb = true;
      try {
        synthesizeScienceIntoApp(a, 'xbloom', { force: true, preserveBatch: true });
      } finally {
        delete a._hydratingXb;
      }
    }
    return a;
  }

  /* Fixes Bug 05:1786 — Synthesizes fresh bean-adapted science recipe on brewer/bean/submode change */
  function synthesizeScienceIntoApp(a, methodKey, opts) {
    opts = opts || {};
    a.coffee = a.coffee || {};
    a.brew = a.brew || {};
    syncCoffeeObjAliases(a.coffee);
    syncBrewUnitAliases(a.brew);
    var mKey = String(methodKey || a.brew.method || 'v60').toLowerCase();
    var mObj = getMethodObj(mKey);
    a.brew.method = mObj.key;

    var hasCompleteSaved = !!(a.brew.dose > 0 && a.brew.water > 0 && a.brew.ratio > 0 && a.brew.tempC > 0 && a.brew.grindUm > 0);
    var isLocked = isRecipeLockedFor(a, mObj.key);
    var isSavedDialed = !!(a.brew._savedDialedMethod && a.brew._savedDialedMethod === mObj.key);
    if (!opts.force && hasCompleteSaved && (isLocked || isSavedDialed || opts.preserveExisting)) {
      return runCurrentSynthesis(a);
    }

    var subModes = getSubModesFor(mObj.key);
    var existingStyleValid = !!(a.brew.style && subModes.some(function (s) { return s.id === a.brew.style; }));
    var activeStyle = ((opts.preserveExisting || isLocked || isSavedDialed) && existingStyleValid)
      ? a.brew.style
      : (a.brew.style || (subModes[0] && subModes[0].id) || 'standard');
    var smObj = subModes.find(function (s) { return s.id === activeStyle; }) || subModes[0] || null;
    if (!smObj && subModes.length) {
      activeStyle = subModes[0].id;
      smObj = subModes[0];
    }
    a.brew.style = activeStyle;
    if (smObj && smObj.filterId && !opts.keepFilter && !((opts.preserveExisting || isLocked) && (a.brew.filterId || a.brew.filter))) {
      a.brew.filterId = smObj.filterId;
    }

    var gKey = getActiveGrinderKey(a);
    var curCoffeeSig = [
      a.coffee.id || '', a.coffee.name || '', a.coffee.roaster || '',
      a.coffee.roast || '', a.coffee.process || '', a.coffee.roast_date || '', a.coffee.is_frozen || ''
    ].join('|');
    var inputChanged = !!(
      (a.brew._lastSynthCoffeeSig && a.brew._lastSynthCoffeeSig !== curCoffeeSig) ||
      (a.brew._lastSynthMethod && a.brew._lastSynthMethod !== mObj.key) ||
      (a.brew._lastSynthGrinder && a.brew._lastSynthGrinder !== gKey)
    );
    var isManuallyEdited = !!(a.brew._manualDialMethod || a.brew._userCustomPours || (a.brew.customizedNote && opts.preserveBatch));
    if (!isLocked && !opts.preserveExisting && (opts.force || inputChanged)) {
      delete a.brew.xbloomProfile;
      delete a.brew.aidenCustom;
      if (!a.brew._userCustomPours) delete a.brew.customPours;
      if (!isManuallyEdited) {
        a.brew.dialAdaptation = null;
        a.brew._savedDialedMethod = '';
      }
    }
    var altM = a.brew.altitudeM != null ? +a.brew.altitudeM : ((a.prefs && a.prefs.gear && a.prefs.gear.altitudeFt) ? (+a.prefs.gear.altitudeFt * 0.3048) : 0);
    var waterCfg = getActiveWaterConfig(a);
    var gearTh = getGearThermal(a);
    var keepBatch = !!(opts.preserveExisting || opts.preserveBatch || (!opts.force && (isLocked || isSavedDialed)));
    var preserveParams = !!(opts.preserveExisting || (!opts.force && (isLocked || isSavedDialed)));
    var core = (typeof window !== 'undefined' && window.BTCoreV6) ? window.BTCoreV6 : null;
    var histObjs = getHistoryObjsSafe();

    var customRwSyn = (+a.brew.retentionRw >= 1.0 && +a.brew.retentionRw <= 3.2)
      ? +a.brew.retentionRw
      : ((a.prefs && +a.prefs.retentionRw >= 1.0 && +a.prefs.retentionRw <= 3.2) ? +a.prefs.retentionRw : undefined);
    var ignoreHist = !!opts.ignoreHistory;
    if (opts.force && !opts.preserveExisting) {
      delete a.brew.aidenCustom;
      delete a.brew.xbloomProfile;
      if (!a.brew._userCustomPours) delete a.brew.customPours;
      if (!isLocked) {
        a.brew.dialAdaptation = null;
        a.brew._savedDialedMethod = '';
      }
      delete a.brew.hotWaterG;
      delete a.brew.iceG;
      resetLegacyAdjust(a);
    }
    var syn = null;
    var curXbSyn = (mObj.key === 'xbloom' && a.brew && a.brew.xbloomProfile) ? a.brew.xbloomProfile : null;
    var manualXbModeSyn = curXbSyn && curXbSyn.manualXbMode ? curXbSyn.manualXbMode : '';
    var isXbExtOrPgSyn = mObj.key === 'xbloom' && (
      /^preground/.test(gKey) ||
      (gKey && gKey !== 'xbloom-studio' && gKey !== 'xbloom-original' && gKey !== 'other')
    );
    var isXbManualPgSyn = mObj.key === 'xbloom' && (manualXbModeSyn ? manualXbModeSyn !== 'built_in' : (!isXbExtOrPgSyn && !!(curXbSyn && curXbSyn.manualPreGround)));
    var explicitXbModelSyn = (mObj.key === 'xbloom' && curXbSyn && curXbSyn.manualModel && curXbSyn.model) ? curXbSyn.model : null;
    var isNonDefaultSm = !!(smObj && subModes.indexOf(smObj) > 0);
    if (core && typeof core.synthesizeRecipe === 'function') {
      try {
        syn = core.synthesizeRecipe({
          bean: a.coffee,
          coffee: a.coffee,
          history: ignoreHist ? [] : histObjs,
          method: mObj.key,
          methodKey: mObj.key,
          style: activeStyle,
          grinderKey: gKey,
          preGround: mObj.key === 'xbloom'
            ? (manualXbModeSyn ? (manualXbModeSyn !== 'built_in' ? true : undefined) : ((isXbExtOrPgSyn || isXbManualPgSyn) ? true : undefined))
            : undefined,
          xbModel: mObj.key === 'xbloom'
            ? (explicitXbModelSyn
              || (gKey === 'xbloom-original' ? 'original'
                : gKey === 'xbloom-studio' ? 'studio'
                : (a.brew.grinder === 'xbloom-original' ? 'original'
                  : a.brew.grinder === 'xbloom-studio' ? 'studio'
                  : (curXbSyn && curXbSyn.model))))
            : undefined,
          filterId: a.brew.filterId || mObj.defaultFilterId,
          altitudeM: altM,
          water: waterCfg,
          ratio: (keepBatch && a.brew.ratio > 0) ? +a.brew.ratio : (ignoreHist && smObj && smObj.ratio ? smObj.ratio : undefined),
          doseG: (keepBatch && a.brew.dose > 0) ? +a.brew.dose : undefined,
          waterG: (keepBatch && a.brew.water > 0) ? +a.brew.water : undefined,
          tempC: (preserveParams && a.brew.tempC > 0) ? +a.brew.tempC : (ignoreHist && isNonDefaultSm && smObj.tempC != null ? smObj.tempC : undefined),
          d50Um: (preserveParams && a.brew.grindUm > 0) ? +a.brew.grindUm : (ignoreHist && isNonDefaultSm && smObj.d50Um ? smObj.d50Um : undefined),
          preserveRecipeParams: preserveParams ? true : undefined,
          skipHistoryAdapt: ignoreHist ? true : undefined,
          ignoreLock: !!opts.ignoreLock,
          rWater: customRwSyn,
          paragonSphere: !!a.brew.paragonSphere,
          aimTarget: a.brew.aimTarget || undefined,
          palateTargets: getPalateTargetsSafe(a),
          crossBagHistory: ignoreHist ? [] : histObjs,
          brewerMaterial: gearTh.brewerMaterial,
          preheat: gearTh.preheat,
          calib: a.prefs && (a.prefs.pocketMicronCalib || a.prefs.calib),
          immersionBasis: (a.prefs && a.prefs.immersionBasis) || 'liang'
        });
      } catch (_) {}
    }

    if (syn && typeof syn === 'object') {
      var synDose = +(syn.doseG || syn.dose || mObj.dose || 15);
      var synRatio = +(syn.ratio || (smObj && smObj.ratio) || mObj.ratio || 16.5);
      var synWater = +(syn.totalWaterG || syn.waterG || syn.water || Math.round(synDose * synRatio));
      var synTempC = syn.kettleTempC != null ? +syn.kettleTempC : (syn.tempC != null ? +syn.tempC : 94);
      var synUm = +(syn.d50Um || syn.grindUm || mObj.d50AnchorUm || 550);
      a.brew.dose = (keepBatch && a.brew.dose > 0) ? +a.brew.dose : synDose;
      a.brew.ratio = (keepBatch && a.brew.ratio > 0) ? +a.brew.ratio : synRatio;
      a.brew.water = (keepBatch && a.brew.water > 0) ? +a.brew.water : synWater;
      var isIcedSyn = /iced|flash/i.test(activeStyle) || (syn.iceG != null && +syn.iceG > 0);
      if (isIcedSyn && +syn.iceG > 0) {
        a.brew.iceG = Math.round(+syn.iceG);
        a.brew.hotWaterG = Math.round(syn.hotWaterG > 0 ? +syn.hotWaterG : Math.max(1, synWater - a.brew.iceG));
        if (Math.abs(synWater - (+a.brew.water || 0)) >= 1) {
          a.brew.water = Math.round(synWater);
          a.brew.ratio = Math.round((a.brew.water / Math.max(0.5, a.brew.dose)) * 10) / 10;
        }
      } else {
        a.brew.iceG = 0;
        a.brew.hotWaterG = Math.round(syn.hotWaterG > 0 ? +syn.hotWaterG : a.brew.water);
        if (keepBatch && synWater > 0 && Math.abs(synWater - (+a.brew.water || 0)) >= 1 && !preserveParams) {
          a.brew.water = Math.round(synWater);
          a.brew.ratio = Math.round((a.brew.water / Math.max(0.5, a.brew.dose)) * 10) / 10;
        }
      }
      syncBrewUnitAliases(a.brew);
      a.brew.tempC = (preserveParams && a.brew.tempC > 0) ? +a.brew.tempC : synTempC;
      a.brew.tempF = Math.round(a.brew.tempC * 9 / 5 + 32);
      a.brew.baseSynthTempC = a.brew.tempC;
      a.brew.baseSynthUm = (preserveParams && a.brew.grindUm > 0) ? +a.brew.grindUm : synUm;
      var prevXbSyn = curXbSyn || {};
      var xbMismatch2016 = !!(a.brew.xbloomProfile && syn.xbloomProfile && (
        (a.brew.xbloomProfile.model && a.brew.xbloomProfile.model !== syn.xbloomProfile.model) ||
        (!!a.brew.xbloomProfile.preGround !== !!syn.xbloomProfile.preGround) ||
        (!!a.brew.xbloomProfile.grinderOn !== !!syn.xbloomProfile.grinderOn)
      ));
      if (syn.xbloomProfile && (!preserveParams || !a.brew.xbloomProfile || xbMismatch2016)) {
        var nextXbSyn = JSON.parse(JSON.stringify(syn.xbloomProfile));
        if (prevXbSyn.manualXbMode) {
          nextXbSyn.manualXbMode = prevXbSyn.manualXbMode;
          nextXbSyn.xbMode = prevXbSyn.manualXbMode;
          nextXbSyn.useExternalGrinder = prevXbSyn.manualXbMode === 'external';
          nextXbSyn.manualPreGround = prevXbSyn.manualXbMode !== 'built_in';
        } else if (isXbExtOrPgSyn && !/^preground/.test(gKey)) {
          nextXbSyn.xbMode = 'external';
          nextXbSyn.useExternalGrinder = true;
        }
        if (prevXbSyn.manualModel && prevXbSyn.model) {
          nextXbSyn.manualModel = true;
          nextXbSyn.model = prevXbSyn.model;
        }
        a.brew.xbloomProfile = nextXbSyn;
      }
      a.brew.grindUm = a.brew.baseSynthUm;
      a.brew.grind_um = a.brew.grindUm;
      if (syn.agitation && !preserveParams) a.brew.agitation = syn.agitation;
      if (!preserveParams) {
        a.brew.appliedRecipeTags = Array.isArray(syn.appliedRecipeTags) ? syn.appliedRecipeTags.slice() : [];
        a.brew.palateTargetsApplied = syn.palateTargetsApplied || null;
        a.brew.crossBagTransfer = syn.crossBagTransfer || null;
        a.brew.waterBeanPairing = syn.waterBeanPairing || null;
        a.brew.pourArchitecture = syn.pourArchitecture || '';
        a.brew.tempProfile = syn.tempProfile || null;
        a.brew.thermalComp = syn.thermalComp || null;
        a.brew.brewerMaterial = gearTh.brewerMaterial;
        a.brew.preheat = gearTh.preheat;
      }
      if (syn.dialAdaptation && !ignoreHist) {
        a.brew.dialAdaptation = syn.dialAdaptation;
        a.brew._savedDialedMethod = mObj.key;
      } else if (ignoreHist && opts.force) {
        a.brew.dialAdaptation = null;
      } else if (opts.force && (!a.brew.dialAdaptation || a.brew._savedDialedMethod !== mObj.key)) {
        a.brew.dialAdaptation = null;
      }
    } else {
      a.brew.appliedRecipeTags = [];
      a.brew.palateTargetsApplied = null;
      a.brew.crossBagTransfer = null;
      a.brew.waterBeanPairing = null;
      a.brew.pourArchitecture = '';
      a.brew.tempProfile = null;
      a.brew.thermalComp = null;
      var rFallback = (keepBatch && a.brew.ratio > 0) ? +a.brew.ratio : ((smObj && smObj.ratio) || mObj.ratio || 16.5);
      var dFallback = (keepBatch && a.brew.dose > 0) ? +a.brew.dose : (mObj.dose || (mObj.outRatio ? 18 : 15));
      var roastStr = String((a.coffee && a.coffee.roast) || 'medium-light').toLowerCase();
      var wKh = waterCfg.kh != null ? +waterCfg.kh : 40;
      var khTempShift = (mObj.key === 'cold' || mObj.key === 'cold_drip' || mObj.key === 'moka' || mObj.key === 'turkish') ? 0 : (wKh > 85 ? 1.0 : (wKh < 18 ? -1.0 : 0));
      var tFallback = mObj.key === 'cold' ? 4 : mObj.key === 'cold_drip' ? 3 : (roastStr.indexOf('dark') >= 0 ? 89.5 : roastStr.indexOf('light') >= 0 ? 98.5 : 95.5) + khTempShift;
      a.brew.dose = dFallback;
      a.brew.ratio = rFallback;
      a.brew.water = (keepBatch && a.brew.water > 0) ? +a.brew.water : (mObj.outRatio ? Math.round(dFallback * rFallback * 2) / 2 : Math.round(dFallback * rFallback));
      a.brew.tempC = (preserveParams && a.brew.tempC > 0) ? +a.brew.tempC : ((smObj && smObj.tempC != null) ? smObj.tempC : tFallback);
      a.brew.tempF = Math.round(a.brew.tempC * 9 / 5 + 32);
      a.brew.grindUm = (preserveParams && a.brew.grindUm > 0) ? +a.brew.grindUm : ((smObj && smObj.d50Um) || mObj.d50AnchorUm || 550);
      a.brew.grind_um = a.brew.grindUm;
      a.brew.baseSynthTempC = a.brew.tempC;
      a.brew.baseSynthUm = a.brew.grindUm;
    }

    if (opts.force && (!a.brew.dialAdaptation || ignoreHist || a.brew._savedDialedMethod !== mObj.key)) {
      a.brew._savedDialedMethod = '';
    }
    var gm = mapGrinderClicks(a.brew.grindUm, gKey, mObj.key, a);
    a.brew.grind_setting = gm.short;
    if (opts.force && !opts.preserveExisting && !opts.preserveBatch) {
      a.brew._manualDialMethod = '';
      a.brew._manualDialVariant = '';
      if (!isLocked) a.brew.grindStep = 0;
    }
    if (!opts.preserveExisting && !opts.preserveBatch) a.brew.customizedNote = '';
    a.brew._lastSynthCoffeeSig = curCoffeeSig;
    a.brew._lastSynthMethod = mObj.key;
    a.brew._lastSynthGrinder = gKey;
    return runCurrentSynthesis(a);
  }

  /* ==================== v7.4 2-COFFEE BLEND, GEAR THERMAL & PALATE HELPERS ==================== */
  var _BLEND_COMP_KEYS = ['id', 'coffee_id', 'name', 'roaster', 'roast', 'agtron', 'bean_agtron', 'process', 'origin',
    'elevation_m', 'varietal', 'decaf', 'species', 'remaining_g', 'bag_weight_g'];

  function _r1(v) { return Math.round((+v || 0) * 10) / 10; }

  function fmtBlendG(v) {
    var n = _r1(v);
    return (Math.abs(n - Math.round(n)) < 0.05) ? String(Math.round(n)) : n.toFixed(1);
  }

  function snapshotCoffeeAsComponent(c) {
    var o = {};
    if (!c || typeof c !== 'object') return o;
    _BLEND_COMP_KEYS.forEach(function (k) {
      if (c[k] != null && c[k] !== '') o[k] = c[k];
    });
    o.coffeeId = String(c.coffeeId || c.coffee_id || c.id || '');
    if (o.agtron == null && c.bean_agtron != null) o.agtron = c.bean_agtron;
    return o;
  }

  function compAsCoffee(comp) {
    var o = Object.assign({}, comp || {});
    if (!o.id && o.coffeeId) o.id = o.coffeeId;
    if (!o.coffee_id && o.coffeeId) o.coffee_id = o.coffeeId;
    return o;
  }

  function isBlendActive(a) {
    var c = a && a.coffee;
    return !!(c && c.isBlend === true && Array.isArray(c.blendComponents) && c.blendComponents.length >= 2 &&
      c.blendComponents[0] && c.blendComponents[1]);
  }

  function blendHasBagB(a) {
    return isBlendActive(a) && !!String((a.coffee.blendComponents[1] || {}).name || '').trim();
  }

  /* Keeps N >= 2 blend components summing exactly to a.brew.dose */
  function syncBlendWeightsToDose(a) {
    if (!isBlendActive(a)) return null;
    var comps = a.coffee.blendComponents;
    var dose = +(a.brew && a.brew.dose) > 0 ? +a.brew.dose : 15;
    var sumPct = comps.reduce(function (s, x) { return s + (+x.ratioPct > 0 ? +x.ratioPct : 0); }, 0);
    var hasValidPcts = comps.every(function (x) { return +x.ratioPct > 0; }) && Math.abs(sumPct - 100) <= 0.5;
    var sumW = comps.reduce(function (s, x) { return s + (+x.weightG > 0 ? +x.weightG : 0); }, 0);
    var hasValidWeights = comps.every(function (x) { return +x.weightG > 0; }) && Math.abs(sumW - dose) <= 0.051;

    if (hasValidPcts) {
      var weightsMatchPcts = hasValidWeights && comps.every(function (x) {
        var expW = dose * ((+x.ratioPct || 0) / sumPct);
        return Math.abs((+x.weightG || 0) - expW) <= Math.max(0.11, dose * 0.006);
      });
      if (weightsMatchPcts) {
        return { A: comps[0], B: comps[1], components: comps, dose: dose };
      }
      var accWFromPct = 0;
      for (var pi = 0; pi < comps.length; pi++) {
        if (pi === comps.length - 1) {
          comps[pi].weightG = Math.max(0, _r1(dose - accWFromPct));
        } else {
          var remAvail = Math.max(0, _r1(dose - accWFromPct));
          var wFromPct = Math.min(remAvail, Math.max(0, _r1(dose * ((+comps[pi].ratioPct || 0) / sumPct))));
          comps[pi].weightG = wFromPct;
          accWFromPct = _r1(accWFromPct + wFromPct);
        }
      }
      return { A: comps[0], B: comps[1], components: comps, dose: dose };
    }

    if (!(sumW > 0)) {
      comps.forEach(function (x) {
        var frac = sumPct > 0 ? ((+x.ratioPct || 0) / sumPct) : (1 / comps.length);
        x.weightG = Math.max(0, _r1(dose * frac));
      });
      sumW = comps.reduce(function (s, x) { return s + (+x.weightG || 0); }, 0);
    }
    var accW = 0;
    var accPct = 0;
    for (var i = 0; i < comps.length; i++) {
      if (i === comps.length - 1) {
        comps[i].weightG = Math.max(0, _r1(dose - accW));
        comps[i].ratioPct = Math.max(1, 100 - accPct);
      } else {
        var scaledW = Math.max(0, _r1(dose * ((+comps[i].weightG || 0) / Math.max(0.1, sumW))));
        var pct = Math.max(1, Math.round((scaledW / Math.max(0.1, dose)) * 100));
        comps[i].weightG = scaledW;
        comps[i].ratioPct = pct;
        accW = _r1(accW + scaledW);
        accPct += pct;
      }
    }
    return { A: comps[0], B: comps[1], components: comps, dose: dose };
  }

  function computeLocalBlendBreakdown(a, doseG) {
    var sp = syncBlendWeightsToDose(a);
    if (!sp) return null;
    var agA = +(sp.A.agtron || sp.A.bean_agtron) || 0;
    var agB = +(sp.B.agtron || sp.B.bean_agtron) || 0;
    var wA = sp.A.weightG / Math.max(0.1, sp.dose);
    var decafFrac = wA * (_isDecafCoffee(sp.A) ? 1 : 0) + (1 - wA) * (_isDecafCoffee(sp.B) ? 1 : 0);
    return {
      isBlend: true,
      doseA_g: sp.A.weightG,
      doseB_g: sp.B.weightG,
      pctA: sp.A.ratioPct,
      pctB: sp.B.ratioPct,
      effAgtron: (agA > 0 && agB > 0) ? Math.round(wA * agA + (1 - wA) * agB) : null,
      decafFrac: Math.round(decafFrac * 100) / 100,
      nameA: sp.A.name || 'Coffee A',
      nameB: sp.B.name || 'Coffee B',
      coffeeIdA: sp.A.coffeeId || '',
      coffeeIdB: sp.B.coffeeId || ''
    };
  }

  var _METHOD_DEFAULT_MATERIAL = {
    v60: 'plastic', origami: 'ceramic', kalita: 'metal', orea: 'glass', chemex: 'glass', pulsar: 'plastic',
    switch: 'glass', clever: 'plastic', aeropress: 'plastic', press: 'glass', siphon: 'glass', moka: 'metal'
  };

  function getGearThermal(a) {
    var out = null;
    try {
      var sh = getShell();
      if (sh && typeof sh.getGearThermal === 'function') out = sh.getGearThermal();
    } catch (_) {}
    var g = (a && a.prefs && a.prefs.gear) || {};
    var mKey = String((a && a.brew && a.brew.method) || 'v60').toLowerCase();
    var mat = String((out && out.brewerMaterial) || g.brewerMaterial || _METHOD_DEFAULT_MATERIAL[mKey] || 'plastic').toLowerCase();
    var pre = String((out && out.preheat) || g.preheat || 'boiling_rinse').toLowerCase();
    if (pre === 'cold' || pre === 'dry' || pre === 'cold_dry' || pre === 'cold-dry') pre = 'none';
    if (['plastic', 'ceramic', 'glass', 'metal'].indexOf(mat) < 0) mat = 'plastic';
    if (['boiling_rinse', 'warm_rinse', 'none'].indexOf(pre) < 0) pre = 'boiling_rinse';
    return { brewerMaterial: mat, preheat: pre };
  }

  function getPalateTargetsSafe(a) {
    var pt = a && a.prefs && a.prefs.palateTargets;
    return (pt && typeof pt === 'object') ? pt : undefined;
  }

  function estimateCaffeineMg(syn, doseG, coffee, blendBd) {
    var cand = syn ? (syn.caffeineMg != null ? syn.caffeineMg : (syn.estCaffeineMg != null ? syn.estCaffeineMg
      : (syn.caffeine_mg != null ? syn.caffeine_mg : (syn.sim && syn.sim.caffeineMg != null ? syn.sim.caffeineMg : null)))) : null;
    if (cand != null && isFinite(+cand) && +cand >= 0) return Math.round(+cand);
    var decafFrac = (blendBd && blendBd.decafFrac != null) ? +blendBd.decafFrac : (_isDecafCoffee(coffee) ? 1 : (_isHalfCafCoffee(coffee) ? 0.5 : 0));
    var sp = String((coffee && coffee.species) || 'arabica').toLowerCase();
    var regRate = sp === 'robusta' ? 16.5 : (sp === 'laurina' ? 4.2 : (sp === 'eugenioides' ? 1.8 : 8.2));
    return Math.round((+doseG || 15) * (regRate * (1 - decafFrac) + 0.4 * decafFrac));
  }

  function rerenderKeepScroll() {
    var y = 0;
    try { y = (typeof window !== 'undefined') ? (window.scrollY || window.pageYOffset || 0) : 0; } catch (_) {}
    rerender();
    try { if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') window.scrollTo(0, y); } catch (_) {}
  }

  /* Writes exact Coffee A / Coffee B grams, keeps the brew ratio, rescales water, and re-synthesizes temp + grind for the new blend */
  function applyBlendGrams(a, gA, gB) {
    if (!isBlendActive(a)) return;
    var mObj = getMethodObj(a.brew.method);
    gA = Math.max(0.5, _r1(gA));
    gB = Math.max(0.5, _r1(gB));
    var comps = a.coffee.blendComponents;
    var ratio = +a.brew.ratio > 0 ? +a.brew.ratio : ((+a.brew.water / Math.max(1, +a.brew.dose)) || 16.5);
    var total = _r1(gA + gB);
    comps[0].weightG = gA;
    comps[1].weightG = _r1(total - gA);
    comps[0].ratioPct = Math.round((gA / total) * 100);
    comps[1].ratioPct = 100 - comps[0].ratioPct;
    a.brew.dose = total;
    a.brew.ratio = ratio;
    a.brew.water = mObj.outRatio ? Math.round(total * ratio * 2) / 2 : Math.round(total * ratio);
    syncBrewUnitAliases(a.brew);
    if (!isRecipeLockedFor(a, mObj.key)) {
      synthesizeScienceIntoApp(a, mObj.key, { force: true, preserveBatch: true });
    }
    saveDraft();
  }

  function openBlendBagBPicker(a) {
    var ce = (typeof window !== 'undefined') ? window.BTCoffeeEntry : null;
    a._openBlendBagBPicker = true;
    goBrewStep('coffee');
    if (ce && typeof ce.openPickBagB === 'function') {
      try {
        a._openBlendBagBPicker = false;
        ce.openPickBagB();
      } catch (_) { a._openBlendBagBPicker = true; }
    }
  }

  /* Door / Step 3 entry: flips blend mode on (via 04 contract when present) and opens Step 1 Coffee B picker */
  function startBlendFlow(a) {
    a.coffee = a.coffee || {};
    a.brew = a.brew || {};
    var ce = (typeof window !== 'undefined') ? window.BTCoffeeEntry : null;
    if (ce && typeof ce.setBlendMode === 'function') {
      try { ce.setBlendMode(true, { silent: true }); } catch (_) {}
    }
    var comps = a.coffee.blendComponents;
    if (!Array.isArray(comps) || comps.length < 2 || !comps[0] || !String(comps[0].name || '').trim()) {
      var dose = +a.brew.dose > 0 ? +a.brew.dose : 15;
      var compA = snapshotCoffeeAsComponent(a.coffee);
      compA.weightG = _r1(dose / 2);
      compA.ratioPct = 50;
      var prevB = (Array.isArray(comps) && comps[1]) ? comps[1] : { name: '', coffeeId: '' };
      prevB.weightG = _r1(dose - compA.weightG);
      prevB.ratioPct = 50;
      a.coffee.blendComponents = [compA, prevB];
    }
    a.coffee.isBlend = true;
    saveDraft();
    if (blendHasBagB(a)) {
      a._focusBlendSplit = true;
      synthesizeScienceIntoApp(a, a.brew.method, { force: true, preserveBatch: true });
      goBrewStep('brew');
      return;
    }
    openBlendBagBPicker(a);
  }

  function exitBlendMode(a) {
    var ce = (typeof window !== 'undefined') ? window.BTCoffeeEntry : null;
    if (ce && typeof ce.setBlendMode === 'function') {
      try { ce.setBlendMode(false, { silent: true }); } catch (_) {}
    }
    if (a.coffee && a.coffee.isBlend) {
      var A = Array.isArray(a.coffee.blendComponents) ? a.coffee.blendComponents[0] : null;
      a.coffee.isBlend = false;
      if (A && String(A.name || '').trim()) {
        ['name', 'roaster', 'roast', 'process', 'origin', 'decaf', 'varietal', 'species', 'elevation_m', 'agtron'].forEach(function (k) {
          if (A[k] != null && A[k] !== '') a.coffee[k] = A[k];
        });
        if (A.coffeeId) { a.coffee.id = A.coffeeId; a.coffee.coffee_id = A.coffeeId; }
      }
    }
    synthesizeScienceIntoApp(a, a.brew.method, { force: true, preserveBatch: true });
    saveDraft();
  }

  function resetCustomXBloomPoursForRebalance(a) {
    if (a && a.brew) {
      delete a.brew.customPours;
      delete a.brew.hotWaterG;
      delete a.brew.iceG;
      delete a.brew._step3SelPour;
      if (a.brew.xbloomProfile) {
        a.brew.xbloomProfile.customPours = false;
        a.brew.xbloomProfile.pours = null;
      }
    }
  }

  function runCurrentSynthesis(a) {
    ensureBrewState(a);
    syncCoffeeObjAliases(a.coffee);
    syncBrewUnitAliases(a.brew);
    var mObj = getMethodObj(a.brew.method);
    var gKey = getActiveGrinderKey(a);
    var gObj = getActiveGrinderObj(a);
    var waterCfg = getActiveWaterConfig(a);
    var core = (typeof window !== 'undefined' && window.BTCoreV6) ? window.BTCoreV6 : null;
    var histObjs = getHistoryObjsSafe();
    var gearTh = getGearThermal(a);
    var blendOn = isBlendActive(a);
    if (blendOn) syncBlendWeightsToDose(a);
    var styleId = a.brew.style || 'standard';
    var isIced = /iced|flash/i.test(styleId);
    var totalWaterG = +a.brew.water || 250;
    var iceG = 0;
    var hotPourG = totalWaterG;
    var bypassG = 0;
    var doseG = +a.brew.dose || 15;
    var ratio = +a.brew.ratio || (totalWaterG / Math.max(1, doseG));
    var tempC = a.brew.tempC != null ? +a.brew.tempC : 94;
    var um = +a.brew.grindUm || mObj.d50AnchorUm || 550;

    /* Pre-Ground Rescue Compensation */
    var pregroundInfo = null;
    if (typeof window !== 'undefined' && window.PREGROUND_PROFILES && window.PREGROUND_PROFILES[gKey]) {
      var pgProf = window.PREGROUND_PROFILES[gKey];
      if (pgProf.fixedUm) um = pgProf.fixedUm;
      if (typeof pgProf.forMethod === 'function') pregroundInfo = pgProf.forMethod(mObj.key);
    }

    var customRwRun = (+a.brew.retentionRw >= 1.0 && +a.brew.retentionRw <= 3.2)
      ? +a.brew.retentionRw
      : ((a.prefs && +a.prefs.retentionRw >= 1.0 && +a.prefs.retentionRw <= 3.2) ? +a.prefs.retentionRw : undefined);
    var syn = null;
    var curXbRun = (mObj.key === 'xbloom' && a.brew && a.brew.xbloomProfile) ? a.brew.xbloomProfile : null;
    var manualXbModeRun = curXbRun && curXbRun.manualXbMode ? curXbRun.manualXbMode : '';
    var isXbExtOrPgRun = mObj.key === 'xbloom' && (
      /^preground/.test(gKey) ||
      (gKey && gKey !== 'xbloom-studio' && gKey !== 'xbloom-original' && gKey !== 'other')
    );
    var isXbManualPgRun = mObj.key === 'xbloom' && (manualXbModeRun ? manualXbModeRun !== 'built_in' : (!isXbExtOrPgRun && !!(curXbRun && curXbRun.manualPreGround)));
    var explicitXbModelRun = (mObj.key === 'xbloom' && curXbRun && curXbRun.manualModel && curXbRun.model) ? curXbRun.model : null;
    if (core && typeof core.synthesizeRecipe === 'function') {
      try {
        syn = core.synthesizeRecipe({
          bean: a.coffee,
          coffee: a.coffee,
          history: histObjs,
          method: mObj.key,
          methodKey: mObj.key,
          subMode: styleId,
          style: styleId,
          doseG: doseG,
          waterG: totalWaterG,
          hotWaterG: (isIced && +a.brew.hotWaterG > 0 && +a.brew.iceG > 0 && Math.abs((+a.brew.hotWaterG + +a.brew.iceG) - totalWaterG) <= 2) ? Math.round(+a.brew.hotWaterG) : undefined,
          iceG: (isIced && +a.brew.hotWaterG > 0 && +a.brew.iceG > 0 && Math.abs((+a.brew.hotWaterG + +a.brew.iceG) - totalWaterG) <= 2) ? Math.round(+a.brew.iceG) : undefined,
          ratio: ratio,
          tempC: tempC,
          d50Um: um,
          agitation: a.brew.agitation || undefined,
          preserveRecipeParams: true,
          skipHistoryAdapt: true,
          grinderKey: gKey,
          preGround: mObj.key === 'xbloom'
            ? (manualXbModeRun ? (manualXbModeRun !== 'built_in' ? true : undefined) : ((isXbExtOrPgRun || isXbManualPgRun) ? true : undefined))
            : undefined,
          xbModel: mObj.key === 'xbloom'
            ? (explicitXbModelRun
              || (gKey === 'xbloom-original' ? 'original'
                : gKey === 'xbloom-studio' ? 'studio'
                : (a.brew.grinder === 'xbloom-original' ? 'original'
                  : a.brew.grinder === 'xbloom-studio' ? 'studio'
                  : (curXbRun && curXbRun.model))))
            : undefined,
          filterId: a.brew.filterId || mObj.defaultFilterId,
          water: waterCfg,
          rWater: customRwRun,
          paragonSphere: !!a.brew.paragonSphere,
          aimTarget: a.brew.aimTarget || undefined,
          palateTargets: getPalateTargetsSafe(a),
          crossBagHistory: histObjs,
          brewerMaterial: gearTh.brewerMaterial,
          preheat: gearTh.preheat,
          calib: a.prefs && (a.prefs.pocketMicronCalib || a.prefs.calib),
          immersionBasis: (a.prefs && a.prefs.immersionBasis) || 'liang'
        });
      } catch (_) {}
    }
    if (syn && syn.hotWaterG > 0) {
      hotPourG = Math.round(syn.hotWaterG);
      iceG = syn.iceG != null ? Math.round(syn.iceG) : iceG;
      bypassG = syn.bypassG != null ? Math.round(syn.bypassG) : 0;
      if (syn.totalWaterG > 0) totalWaterG = Math.round(syn.totalWaterG);
      var hasCustomPoursRun = (mObj.key === 'xbloom' && a.brew && a.brew.xbloomProfile && a.brew.xbloomProfile.customPours && Array.isArray(a.brew.xbloomProfile.pours) && a.brew.xbloomProfile.pours.length) ||
        (mObj.key !== 'xbloom' && a.brew && Array.isArray(a.brew.customPours) && a.brew.customPours.length && a.brew._customPoursMethod === mObj.key);
      if (!hasCustomPoursRun) {
        if (isIced && Math.abs(totalWaterG - (+a.brew.water || 0)) >= 1) {
          a.brew.water = totalWaterG;
          ratio = Math.round((totalWaterG / Math.max(0.5, doseG)) * 10) / 10;
          a.brew.ratio = ratio;
          syncBrewUnitAliases(a.brew);
        }
        a.brew.iceG = isIced ? iceG : 0;
        a.brew.hotWaterG = hotPourG;
      }
    }

    var gMapped = mapGrinderClicks(um, gKey, mObj.key, a);
    var isXbKeyRun = (gKey === 'xbloom-studio' || gKey === 'xbloom-original');
    if (gMapped && !gMapped.incompatible && !gMapped.clamped) {
      a.brew.grind_setting = gMapped.short || gMapped.full || (Math.round(um) + ' \u00B5m');
      a.brew.grindClicks = gMapped.clicks != null ? gMapped.clicks : 0;
      a.brew.grindStep = (isXbKeyRun && gMapped.clicks != null && gMapped.clicks >= 1 && gMapped.clicks <= 80) ? Math.round(gMapped.clicks) : 0;
    } else if (gMapped && (gMapped.incompatible || gMapped.clamped)) {
      var umCleanRun = Math.round(um) + ' \u00B5m';
      a.brew.grindClicks = 0;
      a.brew.grindStep = 0;
      a.brew.grind_setting = gMapped.incompatible ? umCleanRun : (gMapped.short || umCleanRun);
    } else {
      a.brew.grindStep = 0;
      a.brew.grind_setting = Math.round(um) + ' \u00B5m';
    }
    a.brew.grinderKey = gKey;
    a.brew.grinderName = gObj ? (gObj.short || gObj.name) : '';
    var curBagKeyXb = String((a.coffee && (a.coffee.id || a.coffee.name)) || '');
    var xbRunMismatch = !!(a.brew.xbloomProfile && syn && syn.xbloomProfile && (
      (a.brew.xbloomProfile.model && syn.xbloomProfile.model && a.brew.xbloomProfile.model !== syn.xbloomProfile.model) ||
      (!!a.brew.xbloomProfile.preGround !== !!syn.xbloomProfile.preGround) ||
      (!!a.brew.xbloomProfile.grinderOn !== !!syn.xbloomProfile.grinderOn)
    ));
    if (syn && syn.xbloomProfile && (!a.brew.xbloomProfile || xbRunMismatch)) {
      var prevXbRun = a.brew.xbloomProfile || {};
      var nextXbRun = JSON.parse(JSON.stringify(syn.xbloomProfile));
      if (prevXbRun.manualXbMode) {
        nextXbRun.manualXbMode = prevXbRun.manualXbMode;
        nextXbRun.xbMode = prevXbRun.manualXbMode;
        nextXbRun.useExternalGrinder = prevXbRun.manualXbMode === 'external';
        nextXbRun.manualPreGround = prevXbRun.manualXbMode !== 'built_in';
      } else if (isXbExtOrPgRun && !/^preground/.test(gKey)) {
        nextXbRun.xbMode = 'external';
        nextXbRun.useExternalGrinder = true;
      } else if (isXbManualPgRun) {
        nextXbRun.manualPreGround = true;
      }
      if (prevXbRun.manualModel && prevXbRun.model) {
        nextXbRun.manualModel = true;
        nextXbRun.model = prevXbRun.model;
      }
      if (prevXbRun.vessel) {
        nextXbRun.vessel = prevXbRun.vessel;
        nextXbRun.agitationLockedOff = prevXbRun.vessel === 'third_party';
      }
      if (prevXbRun.customPours && Array.isArray(prevXbRun.pours) && prevXbRun.pours.length && (!prevXbRun._bagKey || prevXbRun._bagKey === curBagKeyXb)) {
        nextXbRun.customPours = true;
        nextXbRun._bagKey = curBagKeyXb;
        nextXbRun.pours = prevXbRun.pours.map(function (p) {
          var cp = Object.assign({}, p);
          if (nextXbRun.agitationLockedOff) cp.agitation = false;
          return cp;
        });
      }
      a.brew.xbloomProfile = nextXbRun;
    }

    var totalSecs = (syn && (syn.totalSecs || (syn.sim && syn.sim.brewTimeS))) ? Math.round(syn.totalSecs || syn.sim.brewTimeS)
      : (mObj.outRatio ? 28 : mObj.key === 'aeropress' ? 135 : mObj.key === 'press' ? 510 : mObj.key === 'cold' ? 64800 : 165);
    if (+a.brew.pullCarafeAtSec >= 20 && mObj.key !== 'cold' && mObj.key !== 'cold_drip') {
      totalSecs = Math.round(+a.brew.pullCarafeAtSec);
    }
    var predTds = (syn && (syn.expectedTds || (syn.sim && syn.sim.tdsPct))) ? +(syn.expectedTds || syn.sim.tdsPct).toFixed(2) : (mObj.outRatio ? 9.6 : 1.38);
    var predEy = (syn && (syn.expectedEy || (syn.sim && syn.sim.eyPct))) ? +(syn.expectedEy || syn.sim.eyPct).toFixed(1) : 20.3;

    var yieldMl = mObj.outRatio ? Math.round(totalWaterG)
      : (customRwRun != null)
      ? Math.max(20, Math.round(totalWaterG - doseG * customRwRun))
      : (typeof window !== 'undefined' && typeof window.expectedYield === 'function')
      ? Math.round(window.expectedYield(mObj.key, totalWaterG, doseG, { own: a.prefs && a.prefs.yieldCal }))
      : Math.max(20, Math.round(totalWaterG - doseG * (mObj.rWater || 2.1)));

    var usesPaper = (typeof window !== 'undefined' && typeof window.usesPaper === 'function')
      ? window.usesPaper(mObj.key)
      : (['v60', 'origami', 'kalita', 'orea', 'pulsar', 'chemex', 'drip', 'aiden', 'xbloom', 'switch', 'clever', 'aeropress'].indexOf(mObj.key) >= 0);
    var kettlePlanUni = computeKettleWarmPlan(a, { method: mObj, hotPourG: hotPourG, waterG: totalWaterG, usesPaper: usesPaper });
    var kettleG = kettlePlanUni.totalKettleG;

    var xbCustomSynSteps = null;
    if (mObj.key === 'xbloom' && a.brew && a.brew.xbloomProfile && a.brew.xbloomProfile.customPours && Array.isArray(a.brew.xbloomProfile.pours) && a.brew.xbloomProfile.pours.length) {
      var xbC = a.brew.xbloomProfile;
      if (xbC._bagKey != null && xbC._bagKey !== '' && xbC._bagKey !== curBagKeyXb) {
        xbC.customPours = false;
      } else {
        var xbSumMl = xbC.pours.reduce(function (s, p) { return s + Math.max(0, Math.round(+p.volumeMl || 0)); }, 0);
        if (xbSumMl > 0) {
          hotPourG = xbSumMl;
          totalWaterG = xbSumMl + (iceG || 0) + (bypassG || 0);
          a.brew.water = totalWaterG;
          a.brew.hotWaterG = hotPourG;
          a.brew.iceG = isIced ? (iceG || 0) : 0;
          ratio = Math.round((totalWaterG / Math.max(0.5, doseG)) * 10) / 10;
          a.brew.ratio = ratio;
          syncBrewUnitAliases(a.brew);
          if (xbC.pours[0] && (xbC.pours[0].temp === 'BP' || xbC.pours[0].temp === 'bp' || xbC.pours[0].temp === 'RT' || xbC.pours[0].temp === 'rt' || (+xbC.pours[0].temp > 0 && isFinite(+xbC.pours[0].temp)))) {
            var p0t = xbC.pours[0].temp;
            tempC = (p0t === 'BP' || p0t === 'bp') ? 100 : ((p0t === 'RT' || p0t === 'rt') ? 22 : Math.round(+p0t * 2) / 2);
            a.brew.tempC = tempC;
            a.brew.tempF = Math.round(tempC * 9 / 5 + 32);
          }
          yieldMl = (customRwRun != null)
            ? Math.max(20, Math.round(totalWaterG - doseG * customRwRun))
            : (typeof window !== 'undefined' && typeof window.expectedYield === 'function')
            ? Math.round(window.expectedYield(mObj.key, totalWaterG, doseG, { own: a.prefs && a.prefs.yieldCal }))
            : Math.max(20, Math.round(totalWaterG - doseG * (mObj.rWater || 2.1)));
          kettlePlanUni = computeKettleWarmPlan(a, { method: mObj, hotPourG: hotPourG, waterG: totalWaterG, usesPaper: usesPaper });
          kettleG = kettlePlanUni.totalKettleG;

          var xbCurT = 0;
          var xbCumMl = 0;
          xbCustomSynSteps = [];
          if (iceG > 0) {
            xbCustomSynSteps.push({
              t: 0, pourStartS: 0, pourEndS: 0, fromG: 0, targetG: 0, targetFlowGs: 0,
              title: 'Prepare Server Ice (' + iceG + ' g)',
              human: 'Place ' + iceG + ' g ice cubes in the xBloom carafe below the dripper before starting.'
            });
          }
          xbC.pours.forEach(function (xp, xIdx) {
            var pVol = Math.max(1, Math.round(+xp.volumeMl || 30));
            var pFlow = +xp.flowRateMls > 0 ? +xp.flowRateMls : (xIdx === 0 ? 3.3 : (xIdx === 1 ? 3.2 : 3.0));
            var pDur = Math.max(5, Math.round(pVol / pFlow));
            var pStart = xbCurT;
            var pEnd = pStart + pDur;
            var pPause = Math.max(0, Math.round(+xp.pauseS || 0));
            var hEnd = pEnd + pPause;
            var pFrom = xbCumMl;
            xbCumMl += pVol;
            var pTemp = (xp.temp === 'BP' || xp.temp === 'bp')
              ? 100
              : ((xp.temp === 'RT' || xp.temp === 'rt')
                ? 22
                : ((+xp.temp > 0 && isFinite(+xp.temp)) ? Math.round(+xp.temp * 2) / 2 : Math.round(tempC * 2) / 2));
            var normPTemp = (xp.temp !== 'BP' && xp.temp !== 'bp' && xp.temp !== 'RT' && xp.temp !== 'rt' && Math.abs(pTemp - tempC) <= 0.6) ? tempC : pTemp;
            var pPat = (xp.pattern === 'center' || xp.pattern === 'circular' || xp.pattern === 'spiral') ? xp.pattern : 'spiral';
            var pShake = !!xp.agitation && !xbC.agitationLockedOff && xp.agitation !== 'none';
            var pTempStr = Math.round(normPTemp * 9 / 5 + 32) + '\u00B0F';
            xbCustomSynSteps.push({
              t: pStart,
              pourStartS: pStart,
              pourEndS: pEnd,
              fromG: pFrom,
              targetG: xbCumMl,
              targetFlowGs: Math.round(pFlow * 10) / 10,
              targetTempC: normPTemp,
              title: (xIdx === 0 ? 'Bloom' : ('Pour ' + (xIdx + 1))) + ' \u00B7 ' + pVol + ' mL @ ' + pTempStr,
              human: (xIdx === 0 ? 'Bloom ' : 'Pour ') + pVol + ' mL (' + pPat + ' @ ' + pTempStr + ', ' + (Math.round(pFlow * 10) / 10) + ' mL/s' + (pShake ? ', shake active' : '') + ') to ' + xbCumMl + ' g' + (pPause > 0 ? ', then pause ' + pPause + 's.' : '.'),
              scientist: 'xBloom pour (' + pPat + ', ' + (Math.round(pFlow * 10) / 10) + ' mL/s) at ' + pTempStr + (pShake ? ' + shaker agitation' : '') + '.'
            });
            xbCurT = hEnd;
          });
          var xbTotalS = xbCurT + 28;
          if (+a.brew.pullCarafeAtSec >= 20) xbTotalS = Math.round(+a.brew.pullCarafeAtSec);
          totalSecs = xbTotalS;
          xbCustomSynSteps.push({
            t: xbCurT,
            pourStartS: xbCurT,
            pourEndS: xbTotalS,
            fromG: xbCumMl,
            targetG: xbCumMl,
            targetFlowGs: 0,
            title: 'Drawdown & Serve',
            human: 'Allow final drawdown to finish (~' + fmtClock(xbTotalS, false) + ')' + (iceG > 0 ? ' over ' + iceG + ' g ice and swirl.' : ' and swirl carafe gently before serving.'),
            scientist: 'Final gravitational drainage completes extraction equilibrium.'
          });
          xbC.pourWaterMl = hotPourG;
          xbC.waterG = hotPourG;
          xbC.hotWaterG = hotPourG;
          xbC.sumVolumeMl = hotPourG;
          xbC.totalWaterG = totalWaterG;
          xbC.ratio = ratio;
          xbC.totalSecs = totalSecs;
          if (syn && syn.xbloomProfile) {
            syn.xbloomProfile = Object.assign({}, syn.xbloomProfile, {
              pours: xbC.pours,
              pourWaterMl: hotPourG,
              waterG: hotPourG,
              hotWaterG: hotPourG,
              sumVolumeMl: hotPourG,
              totalWaterG: totalWaterG,
              ratio: ratio,
              totalSecs: totalSecs
            });
          }
        }
      }
    }

    var customManualSynSteps = null;
    if (!xbCustomSynSteps && mObj.key !== 'xbloom' && a.brew && Array.isArray(a.brew.customPours) && a.brew.customPours.length && a.brew._customPoursBagKey === curBagKeyXb && a.brew._customPoursMethod === mObj.key) {
      var cmPours = a.brew.customPours;
      var cmSumMl = cmPours.reduce(function (s, p) { return s + Math.max(0, Math.round(+p.volumeMl || 0)); }, 0);
      if (cmSumMl > 0) {
        hotPourG = cmSumMl;
        totalWaterG = cmSumMl + (iceG || 0) + (bypassG || 0);
        a.brew.water = totalWaterG;
        a.brew.hotWaterG = hotPourG;
        a.brew.iceG = isIced ? (iceG || 0) : 0;
        ratio = Math.round((totalWaterG / Math.max(0.5, doseG)) * 10) / 10;
        a.brew.ratio = ratio;
        syncBrewUnitAliases(a.brew);
        if (cmPours[0] && +cmPours[0].temp > 0) {
          tempC = Math.round(+cmPours[0].temp * 2) / 2;
          a.brew.tempC = tempC;
          a.brew.tempF = Math.round(tempC * 9 / 5 + 32);
        }
        var cmCurT = 0;
        var cmCumMl = 0;
        customManualSynSteps = [];
        if (iceG > 0) {
          customManualSynSteps.push({
            t: 0, pourStartS: 0, pourEndS: 0, fromG: 0, targetG: 0, targetFlowGs: 0,
            title: 'Prepare Server Ice (' + iceG + ' g)',
            human: 'Place ' + iceG + ' g crystal ice in the carafe below your dripper before brewing.'
          });
        }
        cmPours.forEach(function (cp, cIdx) {
          var pVol = Math.max(10, Math.round(+cp.volumeMl || 45));
          var pFlow = +cp.flowRateMls > 0 ? +cp.flowRateMls : 3.2;
          var pDur = Math.max(6, Math.round(pVol / pFlow));
          var pStart = cmCurT;
          var pEnd = pStart + pDur;
          var pPause = Math.max(0, Math.round(+cp.pauseS || 0));
          var pFrom = cmCumMl;
          cmCumMl += pVol;
          var pTemp = (+cp.temp > 0 && isFinite(+cp.temp)) ? Math.round(+cp.temp * 2) / 2 : Math.round(tempC * 2) / 2;
          var normCpTemp = Math.abs(pTemp - tempC) <= 0.6 ? tempC : pTemp;
          var pPat = cp.pattern || 'spiral';
          var pAgit = cp.agitationLabel || (cp.agitation ? 'Swirl' : 'Still');
          var cpTempStr = Math.round(normCpTemp * 9 / 5 + 32) + '\u00B0F';
          customManualSynSteps.push({
            t: pStart, pourStartS: pStart, pourEndS: pEnd,
            fromG: pFrom, targetG: cmCumMl, targetFlowGs: Math.round(pFlow * 10) / 10, targetTempC: normCpTemp,
            title: (cp.name || (cIdx === 0 ? 'Bloom' : ('Pour ' + (cIdx + 1)))) + ' \u00B7 ' + pVol + ' mL @ ' + cpTempStr,
            human: (cIdx === 0 ? 'Bloom ' : 'Pour ') + pVol + ' mL (' + pPat + ', ' + pAgit + ' @ ' + cpTempStr + ') to ' + cmCumMl + ' g' + (pPause > 0 ? ', then pause ' + pPause + 's.' : '.')
          });
          cmCurT = pEnd + pPause;
        });
        totalSecs = Math.max(cmCurT + 25, 45);
        if (+a.brew.pullCarafeAtSec >= 20 && mObj.key !== 'cold' && mObj.key !== 'cold_drip') totalSecs = Math.round(+a.brew.pullCarafeAtSec);
        customManualSynSteps.push({
          t: cmCurT, pourStartS: cmCurT, pourEndS: totalSecs,
          fromG: cmCumMl, targetG: cmCumMl, targetFlowGs: 0,
          title: 'Drawdown & Serve',
          human: 'Allow final drawdown to complete (~' + fmtClock(totalSecs, false) + ')' + (iceG > 0 ? ' over ' + iceG + ' g ice.' : ' before serving.')
        });
      }
    }

    var unifiedBaseTempF = Math.round(tempC * 9 / 5 + 32);
    function unifyStepTempString(str, stepTempC) {
      if (!str) return '';
      var hasExplicitStep = stepTempC != null && isFinite(+stepTempC) && +stepTempC > 0;
      var stepMatchesBase = !hasExplicitStep || Math.abs(+stepTempC - tempC) <= 0.6;
      return String(str)
        .replace(/(@\s*|at\s+)(\d+(?:\.\d+)?)\s*\u00B0?\s*C\b/ig, function (_m, pre, cStr) {
          var cNum = parseFloat(cStr);
          var fVal = Math.abs(cNum - tempC) <= 0.6 ? unifiedBaseTempF : Math.round(cNum * 9 / 5 + 32);
          return pre + fVal + '\u00B0F';
        })
        .replace(/(@\s*|at\s+)(\d+(?:\.\d+)?)\s*\u00B0\s*F\b/ig, function (_m, pre, fStr) {
          var fNum = parseFloat(fStr);
          if (stepMatchesBase && Math.abs(fNum - unifiedBaseTempF) <= 1) return pre + unifiedBaseTempF + '\u00B0F';
          return pre + Math.round(fNum) + '\u00B0F';
        });
    }
    var stepsSrc = xbCustomSynSteps || customManualSynSteps || (syn && Array.isArray(syn.steps) && syn.steps.length ? syn.steps : null);
    var rawSteps = [];
    if (stepsSrc && stepsSrc.length) {
      rawSteps = stepsSrc.map(function (st, idx) {
        var prevSt = idx > 0 ? stepsSrc[idx - 1] : null;
        var nextSt = stepsSrc[idx + 1];
        var t0 = st.t != null ? +st.t : 0;
        var t1 = nextSt && nextSt.t != null ? +nextSt.t : Math.max(t0 + 15, totalSecs);
        var rawTargetTempC = (st.targetTempC != null && isFinite(+st.targetTempC) && +st.targetTempC > 0) ? +st.targetTempC : null;
        var normTargetTempC = rawTargetTempC != null ? (Math.abs(rawTargetTempC - tempC) <= 0.6 ? tempC : rawTargetTempC) : null;
        var cleanTitle = unifyStepTempString(cleanStepLabelNoSlang(st.title || st.label, idx), normTargetTempC);
        var tgt = st.targetG != null ? Math.round(+st.targetG) : hotPourG;
        var sG = st.fromG != null ? Math.round(+st.fromG) : (prevSt && prevSt.targetG != null ? Math.round(+prevSt.targetG) : 0);
        var hum = unifyStepTempString(String(st.human || '').replace(/->/g, '\u2192').replace(/sweet\s*pulse/ig, 'main pour').replace(/(\d+)\s*-\s*(\d+)/g, '$1\u2013$2'), normTargetTempC);
        var spoken = tgt > 0 && idx < stepsSrc.length - 1
          ? (cleanTitle.split('\u2192')[0].trim() + '. Pour steadily to ' + tgt + ' grams.')
          : (cleanTitle.split('\u2192')[0].trim() + '. ' + hum.split('.')[0] + '.');
        return {
          t: t0,
          endS: Math.max(t0 + 5, t1),
          pourStartS: st.pourStartS != null ? +st.pourStartS : t0,
          pourEndS: st.pourEndS != null ? +st.pourEndS : Math.max(t0 + 5, t1),
          startG: sG,
          endG: tgt,
          targetG: tgt,
          targetFlowGs: st.targetFlowGs != null ? +st.targetFlowGs : null,
          targetTempC: normTargetTempC,
          title: cleanTitle,
          human: hum || ('Target ' + tgt + ' g' + (isIced && idx === 0 ? ' (' + iceG + ' g ice in server below)' : '.')),
          say: spoken,
          scientist: st.scientist || '',
          epistemicTier: st.epistemicTier || 'verified_science'
        };
      });
    } else {
      rawSteps = [
        { t: 0, endS: totalSecs, pourStartS: 0, pourEndS: Math.min(totalSecs, 35), startG: 0, endG: hotPourG, targetG: hotPourG, title: mObj.label + ' Brew', human: 'Pour ' + hotPourG + ' g cleanly for ' + fmtClock(totalSecs, false) + '.', say: 'Pour steadily to ' + hotPourG + ' grams.' }
      ];
    }

    var synAdapt = (syn && syn.dialAdaptation && (syn.dialAdaptation.adapted || syn.dialAdaptation.locked)) ? syn.dialAdaptation : null;
    var brewAdapt = (a.brew && a.brew.dialAdaptation && (a.brew.dialAdaptation.adapted !== false || a.brew.dialAdaptation.locked)) ? a.brew.dialAdaptation : null;
    var blendBd = null;
    if (blendOn) {
      blendBd = (syn && syn.blendBreakdown && syn.blendBreakdown.isBlend) ? syn.blendBreakdown : computeLocalBlendBreakdown(a, doseG);
    }
    var tempProfile = (syn && syn.tempProfile && syn.tempProfile.type) ? syn.tempProfile : null;
    if (!tempProfile) {
      var tailSt = rawSteps.filter(function (s) { return s.targetTempC > 0; }).pop();
      if (tailSt && tailSt.targetTempC < tempC - 0.4) {
        tempProfile = { type: 'step-down', startTempC: tempC, tailTempC: tailSt.targetTempC };
      }
    }
    var mergedTags = [];
    var seenTags = Object.create(null);
    var extraLabTags = [];
    if (+a.brew.pullCarafeAtSec >= 20 && mObj.key !== 'cold' && mObj.key !== 'cold_drip') extraLabTags.push('Sweet-Spot Cut @ ' + fmtClock(Math.round(+a.brew.pullCarafeAtSec), false));
    if (a.brew.paragonSphere) extraLabTags.push('Paragon Sphere');
    if (a.brew.aimTarget && (a.brew.aimTarget.tds || a.brew.aimTarget.ey)) extraLabTags.push('Lab Aim Target');
    if (customRwRun != null) extraLabTags.push('Rw ' + customRwRun.toFixed(1) + ' g/g');
    ((a.brew && Array.isArray(a.brew.appliedRecipeTags) ? a.brew.appliedRecipeTags : []).concat((syn && Array.isArray(syn.appliedRecipeTags)) ? syn.appliedRecipeTags : []).concat(extraLabTags)).forEach(function (t) {
      var k = String(t || '').trim();
      if (!k || seenTags[k]) return;
      seenTags[k] = 1;
      mergedTags.push(k);
    });
    return {
      method: mObj,
      grinder: gObj,
      grinderKey: gKey,
      grindMap: gMapped,
      plainGrind: plainKitchenGrindWords(um),
      doseG: doseG,
      waterG: totalWaterG,
      totalWaterG: totalWaterG,
      hotWaterG: hotPourG,
      hotPourG: hotPourG,
      iceG: iceG,
      bypassG: bypassG,
      isIced: isIced,
      aidenProfile: (syn && syn.aidenProfile) || null,
      xbloomProfile: (syn && syn.xbloomProfile) || null,
      philipsProfile: (syn && syn.philipsProfile) || null,
      ratio: ratio,
      tempC: tempC,
      tempF: Math.round(tempC * 9 / 5 + 32),
      d50Um: um,
      totalSecs: totalSecs,
      predTds: predTds,
      predEy: predEy,
      yieldMl: yieldMl,
      kettleG: kettleG,
      usesPaper: usesPaper,
      pregroundInfo: pregroundInfo,
      dialAdaptation: synAdapt || brewAdapt || null,
      explanations: (syn && syn.explanations) || [],
      isBlend: !!blendOn,
      blendBreakdown: blendBd,
      appliedRecipeTags: mergedTags,
      tempProfile: tempProfile,
      waterBeanPairing: (syn && syn.waterBeanPairing) || (a.brew && a.brew.waterBeanPairing) || null,
      pourArchitecture: (syn && syn.pourArchitecture) || (a.brew && a.brew.pourArchitecture) || 'method-native',
      palateTargetsApplied: (syn && syn.palateTargetsApplied) || (a.brew && a.brew.palateTargetsApplied) || null,
      crossBagTransfer: (syn && syn.crossBagTransfer) || (a.brew && a.brew.crossBagTransfer) || null,
      thermalComp: (syn && syn.thermalComp && syn.thermalComp.boostC > 0) ? syn.thermalComp : ((a.brew && a.brew.thermalComp) || null),
      caffeineMg: estimateCaffeineMg(syn, doseG, a.coffee, blendBd),
      brewerMaterial: gearTh.brewerMaterial,
      preheat: gearTh.preheat,
      waterKh: waterCfg && waterCfg.kh != null ? +waterCfg.kh : null,
      steps: rawSteps
    };
  }

  function resolveCoffeeRemainingInfo(coffee, doseG, fallbackVaultRec) {
    if (!coffee || typeof coffee !== 'object') return null;
    var vm = fallbackVaultRec || findVaultCoffeeMatch(coffee);
    var rawRem = null;
    if (vm && vm.openBag && vm.openBag.rem_g != null && isFinite(+vm.openBag.rem_g)) rawRem = +vm.openBag.rem_g;
    else if (vm && vm.remaining_g != null && vm.remaining_g !== '' && isFinite(+vm.remaining_g)) rawRem = +vm.remaining_g;
    else if (coffee.remaining_g != null && coffee.remaining_g !== '' && isFinite(+coffee.remaining_g)) rawRem = +coffee.remaining_g;
    else if (coffee.openBag && coffee.openBag.rem_g != null && isFinite(+coffee.openBag.rem_g)) rawRem = +coffee.openBag.rem_g;
    else if (coffee.rem_g != null && coffee.rem_g !== '' && isFinite(+coffee.rem_g)) rawRem = +coffee.rem_g;
    else if (coffee.bag_weight_g != null && coffee.bag_weight_g !== '' && isFinite(+coffee.bag_weight_g)) rawRem = +coffee.bag_weight_g;
    else if (coffee.bagWeightG != null && coffee.bagWeightG !== '' && isFinite(+coffee.bagWeightG)) rawRem = +coffee.bagWeightG;
    else if (vm && vm.bag_weight_g != null && vm.bag_weight_g !== '' && isFinite(+vm.bag_weight_g)) rawRem = +vm.bag_weight_g;
    if (rawRem == null || !isFinite(rawRem) || rawRem < 0) return null;
    var dG = Math.max(1, +doseG || 15);
    var remG = Math.max(0, Math.round(rawRem * 10) / 10);
    var cups = Math.floor(remG / dG);
    var isEmpty = remG <= 0.4;
    var isWarn = !isEmpty && remG < dG * 2;
    return { remG: remG, cups: cups, isEmpty: isEmpty, isWarn: isWarn };
  }

  /* ==================== v7.4 STEP 3: RECIPE INTELLIGENCE CHIPS + UNDER-RECIPE BLEND SPLITTER ==================== */
  function fmtTempForPrefs(_a, tC) {
    return Math.round(+tC * 9 / 5 + 32) + ' \u00B0F';
  }

  function buildRecipeIntelTagList(a, rec) {
    var out = [];
    var seen = {};
    function push(label, title, tone) {
      var key = String(label || '').toLowerCase().replace(/\s+/g, ' ').trim();
      if (!key || seen[key]) return;
      seen[key] = 1;
      out.push({ label: label, title: title, tone: tone || '' });
    }
    var tp = rec && rec.tempProfile;
    var hasStepDown = !!(tp && tp.type === 'step-down' && +tp.startTempC > 0 && +tp.tailTempC > 0);
    if (hasStepDown) {
      push(fmtTempForPrefs(a, tp.startTempC) + ' \u2192 ' + fmtTempForPrefs(a, tp.tailTempC) + ' Step-Down Pour',
        'Blooms hot to unlock sweetness and aroma, then cools the final pour on dark or heavily fermented coffees so late bitter/astringent compounds stay behind.',
        'is-temp');
    }
    var matLbl = { ceramic: 'Ceramic', glass: 'Glass', metal: 'Metal', plastic: 'Plastic' }[(rec && rec.brewerMaterial) || 'plastic'] || 'Brewer';
    var hasKhTag = false;
    var hasWarmTag = false;
    ((rec && rec.appliedRecipeTags) || []).forEach(function (raw) {
      var s = String(raw || '').trim();
      if (!s) return;
      if (/step-?down/i.test(s)) {
        if (!hasStepDown) push(s, 'Blooms hot for sweetness, then runs the final pour cooler on dark or heavily fermented coffees to keep the finish smooth and clean.', 'is-temp');
        return;
      }
      if (/2-?pour|fines\s*guard|low-?agitation/i.test(s)) {
        push('Low-Agitation 2-Pour', 'Fragile high-fines coffees (Ethiopian landrace, decaf) clog the filter when stirred hard \u2014 one bloom plus one gentle center pour keeps the drawdown clean.', 'is-good');
        return;
      }
      if (/warm-?up|brewer\s*warm|thermal/i.test(s)) {
        hasWarmTag = true;
        var mDegC = s.match(/\+?\s*(\d+(?:\.\d+)?)\s*\u00B0?\s*C\b/i);
        var mDegF = s.match(/\+?\s*(\d+(?:\.\d+)?)\s*\u00B0?\s*F\b/i);
        var warmLbl = mDegF
          ? ('+' + Math.round(parseFloat(mDegF[1])) + ' \u00B0F ' + matLbl + ' Warmup')
          : (mDegC ? ('+' + Math.round(parseFloat(mDegC[1]) * 9 / 5) + ' \u00B0F ' + matLbl + ' Warmup') : s);
        push(warmLbl,
          'Thick ' + matLbl.toLowerCase() + ' brewer walls soak up heat from the slurry (more when not pre-rinsed), so the kettle runs slightly hotter to keep extraction steady.',
          'is-temp');
        return;
      }
      if (/palate/i.test(s)) {
        push(s, 'Your Palate DNA targets (brightness, strength, texture) gently nudged this first try toward the cup style you prefer.', 'is-good');
        return;
      }
      if (/cross-?bag|transfer|winner/i.test(s)) {
        push(s, 'Borrowed from your highest-rated brews of similar coffees (same process or roast level) so Try #1 starts closer to your proven favorites.', 'is-good');
        return;
      }
      if (/low-?kh|acid\s*guard/i.test(s)) {
        hasKhTag = true;
        push(s, 'Very soft water has almost no acid buffer \u2014 recipe softens extraction so bright light roasts do not taste sharp.', 'is-warn');
        return;
      }
      if (/kh|water|buffer|dilut/i.test(s)) {
        hasKhTag = true;
        push(s, 'Your water\'s carbonate buffer (KH) was matched to this coffee\'s natural acidity.', 'is-warn');
        return;
      }
      if (/blend/i.test(s)) return;
      push(s, 'Recipe intelligence applied by the BeanTelligence physics engine for this coffee and gear.', '');
    });
    if (!hasKhTag && rec && rec.waterKh != null && !(rec.method && (rec.method.key === 'cold' || rec.method.key === 'cold_drip'))) {
      if (rec.waterKh >= 75) {
        push('High-KH Water Match', 'Hard, high-alkalinity water (' + Math.round(rec.waterKh) + ' ppm KH) mutes fruit acidity \u2014 for bright washed coffees try ~30% RO / distilled dilution.', 'is-warn');
      } else if (rec.waterKh <= 20) {
        push('Low-KH Acid Guard', 'Very soft water (' + Math.round(rec.waterKh) + ' ppm KH) has little acid buffer \u2014 bright light roasts can taste sharp; recipe stays gentle.', 'is-warn');
      }
    }
    if (!hasWarmTag && rec && rec.preheat === 'none' && (rec.brewerMaterial === 'ceramic' || rec.brewerMaterial === 'glass' || rec.brewerMaterial === 'metal') &&
      !(rec.method && rec.method.outRatio)) {
      push(matLbl + ' \u00B7 Cold Brewer Start', 'You start with a cold, dry ' + matLbl.toLowerCase() + ' brewer \u2014 a quick hot rinse keeps the slurry from losing 4\u20137 \u00B0F.', 'is-temp');
    }
    if (rec && rec.isBlend && rec.blendBreakdown) {
      var bd = rec.blendBreakdown;
      push('Blend ' + Math.round(+bd.pctA || 50) + '/' + Math.round(+bd.pctB || 50) + (bd.effAgtron ? (' \u00B7 Agtron ' + Math.round(bd.effAgtron)) : ''),
        'Two coffees weighted by grams: roast level, bean density, process, and decaf share are blended proportionally into one recipe.',
        'is-blend');
    }
    return out;
  }

  function buildStep3SmartTags(a, rec) {
    var tags = buildRecipeIntelTagList(a, rec);
    if (!tags.length) return null;
    return dom('div', {
      id: 'bt-step3-smart-tags',
      class: 'bt-step3-smart-tags',
      role: 'list',
      'aria-label': 'Recipe Intelligence'
    }, tags.map(function (t) {
      return dom('span', {
        class: 'bt-recipe-intel-pill' + (t.tone ? ' ' + t.tone : ''),
        role: 'listitem',
        tabindex: '0',
        title: t.title,
        'aria-label': t.label + ': ' + t.title,
        text: t.label
      });
    }));
  }

  function buildStep3BlendSplitCard(a, rec) {
    if (!isBlendActive(a)) {
      return dom('div', { id: 'bt-step3-blend-split-card', class: 'bt-blend-split-card is-collapsed no-print' },
        dom('button', {
          type: 'button',
          id: 'bt-step3-blend-add-btn',
          class: 'bt-blend-add-pill',
          title: 'Mix two bags into one brew \u2014 split the grams here and the recipe recalculates live',
          onclick: function () { haptic('tick'); startBlendFlow(a); }
        }, dom('span', { text: '+ Combine With a 2nd Coffee' }))
      );
    }

    var sp = syncBlendWeightsToDose(a);
    var A = sp.A;
    var B = sp.B;
    var total = sp.dose;
    var mObj = rec.method || getMethodObj(a.brew.method);
    var stepG = mObj.outRatio ? 0.5 : 1;
    var maxDose = mObj.outRatio ? 26 : 95;
    var mode = a.brew.blendSplitMode === 'add' ? 'add' : 'split';
    var pctA = Math.round((A.weightG / Math.max(0.1, total)) * 100);
    var pctB = 100 - pctA;
    var bagBReady = !!String(B.name || '').trim();

    function nudge(which, dir) {
      var gA = +A.weightG;
      var gB = +B.weightG;
      var d = dir * stepG;
      if (mode === 'split') {
        if (which === 'A') { gA += d; gB -= d; } else { gB += d; gA -= d; }
      } else if (which === 'A') {
        gA += d;
      } else {
        gB += d;
      }
      if (gA < 1 || gB < 1 || gA + gB > maxDose) { haptic('tick'); return; }
      applyBlendGrams(a, gA, gB);
      haptic('tick');
      rerenderKeepScroll();
    }

    function applyPreset(p) {
      var gA = _r1(total * p / 100);
      applyBlendGrams(a, gA, _r1(total - gA));
      haptic('snap');
      rerenderKeepScroll();
    }

    function compBox(comp, which, pct) {
      var nm = String(comp.name || '').trim();
      var rem = nm ? resolveCoffeeRemainingInfo(compAsCoffee(comp), comp.weightG, findVaultCoffeeMatch(compAsCoffee(comp))) : null;
      var isShort = !!(rem && (rem.isEmpty || rem.remG < comp.weightG));
      var stockTxt = rem
        ? (rem.isEmpty ? 'Bag empty (0 g left)' : (Math.round(rem.remG) + ' g left' + (isShort ? ' \u00B7 not enough' : '')))
        : (nm ? 'Stock not tracked' : 'No bag picked yet');
      var lowWhich = which.toLowerCase();
      return dom('div', { class: 'bt-blend-comp-box is-' + lowWhich, 'data-blend-comp': which },
        dom('div', { class: 'bt-blend-comp-head', style: 'display:flex;flex-direction:column;gap:2px;min-width:0' },
          dom('span', { class: 'bt-kicker', text: 'Coffee ' + which + ' \u00B7 ' + pct + '%' }),
          dom('b', {
            class: 'bt-blend-comp-name',
            style: 'font-size:0.86rem;line-height:1.25;overflow-wrap:anywhere;min-width:0',
            text: nm || (which === 'B' ? 'Pick Bag B' : 'Coffee A')
          })
        ),
        dom('div', { class: 'bt-blend-step-btns', role: 'group', 'aria-label': 'Coffee ' + which + ' grams' },
          dom('button', {
            type: 'button',
            class: 'bt-chip-v6 bt-blend-step-btn',
            'data-blend-step': which + '-minus',
            'aria-label': 'Less Coffee ' + which + ' (' + stepG + ' g)',
            onclick: function () { nudge(which, -1); }
          }, '\u2212'),
          dom('b', { class: 'bt-num bt-blend-comp-grams', id: 'bt-blend-grams-' + lowWhich, text: fmtBlendG(comp.weightG) + ' g' }),
          dom('button', {
            type: 'button',
            class: 'bt-chip-v6 bt-blend-step-btn',
            'data-blend-step': which + '-plus',
            'aria-label': 'More Coffee ' + which + ' (' + stepG + ' g)',
            onclick: function () { nudge(which, 1); }
          }, '+')
        ),
        dom('span', {
          class: 'bt-blend-comp-stock' + (isShort ? ' is-warn' : ''),
          style: 'font-size:0.75rem;font-weight:700;color:' + (isShort ? 'var(--warn)' : 'var(--ink-secondary)'),
          text: stockTxt
        })
      );
    }

    var tempTxt = fmtTempForPrefs(a, rec.tempC);
    var isBegBlend = getDifficultyMode() === 'beginner';
    var liveTxt = 'Total ' + fmtBlendG(total) + ' g \u00B7 Water ' + Math.round(rec.waterG) + ' g \u00B7 Grind ' + rec.grindMap.short +
      ' \u00B7 ' + tempTxt + ' \u00B7 ~' + rec.caffeineMg + ' mg caffeine' +
      (isBegBlend ? '' : (' \u00B7 ' + rec.predTds + '% TDS / ' + rec.predEy + '% EY'));

    return dom('section', {
      id: 'bt-step3-blend-split-card',
      class: 'bt-blend-split-card is-active no-print',
      'aria-label': '2-Coffee Blend Weight Split'
    },
      dom('div', { class: 'bt-blend-split-head', style: 'display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center;justify-content:space-between;min-width:0' },
        dom('div', { style: 'min-width:0;display:flex;flex-direction:column;gap:1px' },
          dom('span', { class: 'bt-kicker', text: '2-Coffee Blend \u00B7 Weight Split' }),
          dom('b', { class: 'bt-num', style: 'font-size:0.9rem', text: fmtBlendG(A.weightG) + ' g A + ' + fmtBlendG(B.weightG) + ' g B = ' + fmtBlendG(total) + ' g' })
        ),
        dom('div', { class: 'bt-seg-bar', role: 'group', 'aria-label': 'Blend adjust mode' },
          [['split', 'Split Total'], ['add', 'Add Extra Grams']].map(function (m) {
            var on = mode === m[0];
            return dom('button', {
              type: 'button',
              'data-blend-mode': m[0],
              'aria-pressed': String(on),
              title: m[0] === 'split'
                ? 'Keep total dose fixed: adding to one coffee takes the same grams from the other'
                : 'Add or remove grams of one coffee only: total dose and water grow or shrink',
              onclick: function () {
                a.brew.blendSplitMode = m[0];
                haptic('tick');
                saveDraft();
                rerenderKeepScroll();
              }
            }, dom('span', { text: m[1] }));
          })
        )
      ),
      dom('div', {
        class: 'bt-blend-pct-bar',
        role: 'img',
        'aria-label': 'Coffee A ' + pctA + ' percent, Coffee B ' + pctB + ' percent'
      },
        dom('span', { class: 'bt-blend-pct-seg-a', style: 'width:' + pctA + '%', text: pctA >= 18 ? (pctA + '% A') : '' }),
        dom('span', { class: 'bt-blend-pct-seg-b', style: 'width:' + pctB + '%', text: pctB >= 18 ? (pctB + '% B') : '' })
      ),
      dom('div', { class: 'bt-blend-split-row' },
        compBox(A, 'A', pctA),
        compBox(B, 'B', pctB)
      ),
      dom('div', { class: 'bt-blend-presets-row', role: 'group', 'aria-label': 'Quick blend ratio presets' },
        [70, 60, 50, 30].map(function (p) {
          var on = Math.abs(pctA - p) <= 1;
          return dom('button', {
            type: 'button',
            class: 'bt-blend-preset-btn' + (on ? ' is-active' : ''),
            'data-blend-preset': p + '-' + (100 - p),
            'aria-pressed': String(on),
            onclick: function () { applyPreset(p); }
          }, dom('span', { text: p + '/' + (100 - p) }));
        })
      ),
      dom('div', {
        id: 'bt-blend-live-readout',
        class: 'bt-num',
        'aria-live': 'polite',
        style: 'font-size:0.75rem;font-weight:700;color:var(--ink-secondary);line-height:1.4;overflow-wrap:anywhere',
        text: liveTxt
      }),
      dom('div', { class: 'bt-pill-wrap', style: 'gap:6px;align-items:center' },
        dom('button', {
          type: 'button',
          id: 'bt-blend-pick-b-btn',
          class: 'bt-chip-v6 ' + (bagBReady ? 'bt-chip-soft' : 'bt-chip-accent is-active'),
          style: 'min-height:44px',
          onclick: function () { haptic('tick'); openBlendBagBPicker(a); }
        }, ico('cellar', 14), dom('span', { text: bagBReady ? 'Pick Different Bag B' : 'Pick Bag B' })),
        dom('button', {
          type: 'button',
          id: 'bt-blend-back-single-btn',
          class: 'bt-chip-v6 bt-chip-soft',
          style: 'min-height:44px',
          onclick: function () {
            haptic('tick');
            exitBlendMode(a);
            showToast('Back to single bag \u2014 your Coffee B choice is kept for next time.');
            rerenderKeepScroll();
          }
        }, dom('span', { text: 'Back to Single Bag' }))
      )
    );
  }

  function computeStep3LivePreview(a, rec) {
    rec = rec || runCurrentSynthesis(a);
    var isEsp = !!(rec && rec.method && rec.method.outRatio);
    var tdsVal = +(rec && rec.predTds) || (isEsp ? 9.6 : 1.38);
    var eyVal = +(rec && rec.predEy) || 20.3;
    var secs = Math.max(12, +(rec && rec.totalSecs) || (isEsp ? 28 : 165));
    var pourMass = isEsp ? (+(rec && rec.yieldMl) || +(rec && rec.waterG) || 36) : (+(rec && rec.hotPourG) || +(rec && rec.waterG) || 250);
    var flowVal = +(rec && rec.sim && rec.sim.flowRateGs != null ? rec.sim.flowRateGs : (pourMass / secs)).toFixed(1);
    var loEy = isEsp ? 18.0 : 18.5;
    var hiEy = isEsp ? 22.0 : 21.5;
    var zoneTone = eyVal < loEy ? 'under' : (eyVal > hiEy ? 'over' : 'sweet');
    var zoneLabel = zoneTone === 'under'
      ? 'Under-Extracted / Bright'
      : (zoneTone === 'over' ? 'Over-Extracted / Rich' : 'Sweet Spot');
    return {
      tds: tdsVal.toFixed(2),
      ey: eyVal.toFixed(1),
      flowGs: flowVal.toFixed(1),
      zoneLabel: zoneLabel,
      zoneTone: zoneTone
    };
  }

  function buildLiveSimPreviewBar(id, cls, a, rec) {
    var tdsValEl = dom('b', { class: 'bt-num' });
    var eyValEl = dom('b', { class: 'bt-num' });
    var flowValEl = dom('b', { class: 'bt-num' });
    var zoneValEl = dom('b');
    var zoneCell = dom('div', {
      title: 'Predicted taste balance: Sweet Spot (~18.5-21.5% EY) balances bright fruit, caramel sweetness, and low bitterness'
    }, dom('span', { style: 'font-size:0.67rem;font-weight:700', text: 'Flavor Balance Zone' }), zoneValEl);
    var bar = dom('div', {
      id: id,
      class: cls,
      'aria-live': 'polite'
    },
      dom('div', {
        title: 'Total Dissolved Solids (%TDS): how strong or concentrated your cup feels (1.25-1.55% is classic filter strength; 8-12% for espresso)'
      }, dom('span', { style: 'font-size:0.67rem;font-weight:700;color:var(--ink-muted)', text: 'Strength (%TDS)' }), tdsValEl),
      dom('div', {
        title: 'Extraction Yield (%EY): percentage of dry coffee dissolved into water (18.5-21.5% is the sweet spot; lower tastes sour, higher tastes bitter)'
      }, dom('span', { style: 'font-size:0.67rem;font-weight:700;color:var(--ink-muted)', text: 'Extraction (%EY)' }), eyValEl),
      dom('div', {
        title: 'Average water pour and drawdown pace in grams per second'
      }, dom('span', { style: 'font-size:0.67rem;font-weight:700;color:var(--ink-muted)', text: 'Avg Flow Rate' }), flowValEl),
      zoneCell
    );
    bar.updateSim = function (nextA, nextRec) {
      var pv = computeStep3LivePreview(nextA || a, nextRec);
      tdsValEl.textContent = pv.tds + '%';
      eyValEl.textContent = pv.ey + '%';
      flowValEl.textContent = pv.flowGs + ' g/s';
      zoneValEl.textContent = pv.zoneLabel;
      zoneCell.className = 'is-' + pv.zoneTone;
    };
    bar.updateSim(a, rec);
    return bar;
  }

  function rescaleAidenGrindForWater(a, waterG, styleId) {
    if (!a || !a.brew || isRecipeLockedFor(a, 'aiden')) return;
    var wG = Math.max(150, +waterG || +a.brew.water || 300);
    var isIced = /iced|flash/i.test(styleId || a.brew.style || '');
    var hotW = isIced ? Math.max(150, wG - Math.round(wG * 0.38)) : wG;
    var core = (typeof window !== 'undefined' && window.BTCoreV6) ? window.BTCoreV6 : null;
    var gKey = getActiveGrinderKey(a);
    var nextUm = 0;
    if (core && typeof core.synthesizeRecipe === 'function') {
      try {
        var synReq = {
          bean: a.coffee,
          coffee: a.coffee,
          history: [],
          method: 'aiden',
          methodKey: 'aiden',
          style: styleId || a.brew.style || 'aiden_declining',
          grinderKey: gKey,
          filterId: a.brew.filterId || getMethodObj('aiden').defaultFilterId,
          water: getActiveWaterConfig(a),
          waterG: wG,
          ratio: +a.brew.ratio > 0 ? +a.brew.ratio : undefined,
          tempC: +a.brew.tempC || 93,
          skipHistoryAdapt: true
        };
        if (+a.brew.dose > 0 && Math.abs((+a.brew.dose * (+a.brew.ratio || 16.5)) - wG) <= 8) {
          synReq.doseG = +a.brew.dose;
        }
        var syn = core.synthesizeRecipe(synReq);
        if (syn && +syn.d50Um > 0) nextUm = +syn.d50Um;
      } catch (_) {}
    }
    if (nextUm <= 0 && core && typeof core.filterV6For === 'function') {
      try {
        var fV6 = core.filterV6For(a.brew.filterId || getMethodObj('aiden').defaultFilterId);
        var fDef = core.filterV6For(getMethodObj('aiden').defaultFilterId);
        var baseUm = +a.brew.grindUm || 620;
        var scaleMult = (fV6 && fDef && +fV6.umMult > 0 && +fDef.umMult > 0) ? (+fV6.umMult / +fDef.umMult) : 1;
        nextUm = Math.round(baseUm * scaleMult);
      } catch (_) {}
    }
    if (nextUm > 0) {
      var qUm = Math.max(200, Math.min(1150, Math.round(nextUm / 5) * 5));
      a.brew.grindUm = qUm;
      a.brew.grind_um = qUm;
      a.brew.baseSynthUm = qUm;
      a.brew.grind_setting = mapGrinderClicks(qUm, gKey, 'aiden', a).short;
    }
  }

  function fmtClock(secs, withTenths) {
    var s = Math.max(0, +secs || 0);
    if (!withTenths && s >= 3600) {
      var h = Math.floor(s / 3600);
      var remM = Math.round((s % 3600) / 60);
      return remM > 0 ? (h + 'h ' + remM + 'm') : (h + 'h 00m');
    }
    var w = Math.floor(s);
    var m = Math.floor(w / 60);
    var r = w % 60;
    var base = (m < 10 ? '0' + m : String(m)) + ':' + (r < 10 ? '0' + r : String(r));
    if (!withTenths) return base;
    return base + '.' + (Math.floor((s - w) * 10) % 10);
  }

  function buildStickyCtaBar(cfg) {
    if (!cfg) return null;
    var bar = dom('div', { class: 'bt-brew-sticky-bar bt-sticky-cta-wrap no-print' });
    if (cfg.secondaryLabel && typeof cfg.onSecondary === 'function') {
      bar.appendChild(dom('button', {
        type: 'button',
        class: 'bt-secondary-cta no-print',
        onclick: cfg.onSecondary
      }, cfg.secondaryIcon ? ico(cfg.secondaryIcon, 16) : null, dom('span', { text: cfg.secondaryLabel })));
    }
    var cleanLbl = String(cfg.label || '').replace(/\s*(?:->|\u2192)\s*$/, '');
    bar.appendChild(dom('button', {
      type: 'button',
      class: 'bt-cta-btn' + (cfg.copper ? ' bt-cta-copper' : ''),
      id: cfg.id || '',
      onclick: cfg.onClick
    },
      dom('span', { class: 'bt-cta-copy' },
        dom('span', { text: cleanLbl }),
        cfg.sub ? dom('span', { class: 'bt-cta-sub', text: cfg.sub }) : null
      ),
      ico(cfg.icon || 'chevron-right', 19)
    ));
    return bar;
  }

  /* ==================== 4. SHARE / IMPORT BT6: & bt1: PASSPORT CODEC ==================== */
  var _B64_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

  function _btoaSafe(bin) {
    if (typeof btoa === 'function') return btoa(bin);
    var out = '';
    for (var i = 0; i < bin.length; i += 3) {
      var b0 = bin.charCodeAt(i) & 255;
      var has1 = (i + 1) < bin.length;
      var has2 = (i + 2) < bin.length;
      var b1 = has1 ? (bin.charCodeAt(i + 1) & 255) : 0;
      var b2 = has2 ? (bin.charCodeAt(i + 2) & 255) : 0;
      var n = (b0 << 16) | (b1 << 8) | b2;
      out += _B64_CHARS.charAt((n >> 18) & 63)
           + _B64_CHARS.charAt((n >> 12) & 63)
           + (has1 ? _B64_CHARS.charAt((n >> 6) & 63) : '=')
           + (has2 ? _B64_CHARS.charAt(n & 63) : '=');
    }
    return out;
  }

  function _atobSafe(b64) {
    if (typeof atob === 'function') return atob(b64);
    var s = String(b64 || '').replace(/[^A-Za-z0-9+/]/g, '');
    var out = '';
    for (var i = 0; i < s.length; i += 4) {
      var c0 = _B64_CHARS.indexOf(s.charAt(i));
      var c1 = _B64_CHARS.indexOf(s.charAt(i + 1));
      var c2 = (i + 2) < s.length ? _B64_CHARS.indexOf(s.charAt(i + 2)) : -1;
      var c3 = (i + 3) < s.length ? _B64_CHARS.indexOf(s.charAt(i + 3)) : -1;
      var n = (c0 << 18) | (c1 << 12) | ((c2 >= 0 ? c2 : 0) << 6) | (c3 >= 0 ? c3 : 0);
      out += String.fromCharCode((n >> 16) & 255);
      if (c2 >= 0) out += String.fromCharCode((n >> 8) & 255);
      if (c3 >= 0) out += String.fromCharCode(n & 255);
    }
    return out;
  }

  function toB64Url(str) {
    var utf8 = unescape(encodeURIComponent(str));
    return _btoaSafe(utf8).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function fromB64Url(b64) {
    var clean = String(b64 || '').replace(/-/g, '+').replace(/_/g, '/');
    while (clean.length % 4) clean += '=';
    return decodeURIComponent(escape(_atobSafe(clean)));
  }

  function buildBt6ShareBundle(a, rec) {
    a = ensureBrewState(a || getApp());
    rec = rec || runCurrentSynthesis(a);
    var c = a.coffee || {};
    var payload = {
      v: 6,
      n: String(c.name || 'Specialty Coffee').slice(0, 96),
      r: String(c.roaster || '').slice(0, 64),
      o: String(c.origin || '').slice(0, 48),
      p: String(c.process || 'washed').slice(0, 18),
      rl: String(c.roast || 'medium-light').slice(0, 16),
      m: rec.method.key,
      st: a.brew.style || 'standard',
      d: rec.doseG,
      w: rec.waterG,
      ra: rec.ratio,
      tc: rec.tempC,
      um: rec.d50Um,
      gk: rec.grinderKey,
      gs: rec.grindMap.short
    };
    var b64 = '';
    try { b64 = toB64Url(JSON.stringify(payload)); } catch (_) {}
    var bt6Code = 'BT6:' + b64;
    var bt1Res = (typeof window !== 'undefined' && window.BTInnovate && typeof window.BTInnovate.encodeBrewPassport === 'function')
      ? window.BTInnovate.encodeBrewPassport({
          bean: c,
          recipe: {
            methodKey: rec.method.key,
            doseG: rec.doseG,
            waterG: rec.waterG,
            d50Um: rec.d50Um,
            tempC: rec.tempC,
            grinderKey: rec.grinderKey
          }
        })
      : null;

    var shareUrl = '';
    try {
      if (typeof location !== 'undefined' && location.origin && location.origin !== 'null') {
        shareUrl = location.origin + location.pathname + '#bt6=' + b64;
      }
    } catch (_) {}

    var qrTarget = shareUrl || bt6Code;
    var qrSvg = '';
    if (typeof window !== 'undefined' && typeof window.encodeQrSvg === 'function') {
      try { qrSvg = window.encodeQrSvg(qrTarget, { margin: 2 }); } catch (_) {}
    }

    return {
      code: bt6Code,
      bt6Code: bt6Code,
      bt1Uri: bt1Res ? bt1Res.uri : '',
      shareUrl: shareUrl,
      qrSvg: qrSvg,
      summary: (payload.r ? payload.r + ' — ' : '') + payload.n + ' · ' + rec.method.label + ' ' + rec.doseG + 'g : ' + rec.waterG + 'g (1:' + rec.ratio + ') @ ' + rec.tempF + ' \u00B0F · ' + rec.grindMap.short
    };
  }

  function decodeAnySharedBrew(rawInput, a) {
    a = ensureBrewState(a || getApp());
    var txt = String(rawInput || '').trim();
    if (!txt) return { ok: false, why: 'Paste a BT6: recipe code, bt1: passport, or shared URL.' };

    var rxGrinderKey = getActiveGrinderKey(a);
    var rxGrinderObj = getActiveGrinderObj(a);

    /* 1. BT6: or #bt6= URL hash */
    var mBt6 = /(?:BT6:|#bt6=|[?&]bt6=)([A-Za-z0-9\-_]{8,})/i.exec(txt);
    if (mBt6) {
      try {
        var obj = JSON.parse(fromB64Url(mBt6[1]));
        var senderGk = normalizeGrinderKey(obj.gk || 'comandante-c40');
        var rawUm = +obj.um || 550;
        /* Darcy-D32 Burr-Span Compensation across grinders */
        var srcArch = (typeof window !== 'undefined' && typeof window.burrArchetypeFor === 'function') ? window.burrArchetypeFor(senderGk) : { spanNom: 1.15 };
        var dstArch = (typeof window !== 'undefined' && typeof window.burrArchetypeFor === 'function') ? window.burrArchetypeFor(rxGrinderKey) : { spanNom: 1.25 };
        var spanDiff = (dstArch.spanNom || 1.25) - (srcArch.spanNom || 1.15);
        var locUm = Math.round((rawUm * (1 + 0.09 * spanDiff)) / 5) * 5;
        var mKey = getMethodObj(obj.m || 'v60').key;
        var mapped = mapGrinderClicks(locUm, rxGrinderKey, mKey, a);
        return {
          ok: true,
          coffee: { name: obj.n || 'Shared Coffee', roaster: obj.r || '', origin: obj.o || '', process: obj.p || 'washed', roast: obj.rl || 'medium-light' },
          methodKey: mKey,
          style: obj.st || 'standard',
          doseG: +obj.d || 15,
          waterG: +obj.w || 250,
          ratio: +obj.ra || Math.round(((+obj.w || 250) / Math.max(1, +obj.d || 15)) * 10) / 10,
          tempC: +obj.tc || 94,
          senderGrinder: senderGk,
          senderSetting: obj.gs || (rawUm + ' µm'),
          senderUm: rawUm,
          localizedUm: locUm,
          rxGrinderLabel: rxGrinderObj.short || rxGrinderObj.name,
          rxGrindSetting: mapped.short,
          rxGrindFull: mapped.full,
          spanNote: Math.abs(spanDiff) >= 0.08
            ? (getExperienceLens() === 'scientist'
                ? ('Darcy-D32 burr-span compensated (' + rawUm + ' \u2192 ' + locUm + ' µm) for your ' + (rxGrinderObj.short || rxGrinderObj.name) + '.')
                : ('Auto-matched to your ' + (rxGrinderObj.short || rxGrinderObj.name) + ' burr profile (' + rawUm + ' \u2192 ' + locUm + ' µm).'))
            : ('Direct micron match (' + locUm + ' µm) on your ' + (rxGrinderObj.short || rxGrinderObj.name) + '.')
        };
      } catch (_) {
        return { ok: false, why: 'Could not decode BT6: code — check that the full code was pasted.' };
      }
    }

    /* 2. bt1: / bp1: / #bp1= / #bt1= / decodeAndLocalizePassport */
    if (typeof window !== 'undefined' && window.BTInnovate && typeof window.BTInnovate.decodeAndLocalizePassport === 'function') {
      var normPassportTxt = txt
        .replace(/(?:^|[#?&])bp1=/i, 'bt1:')
        .replace(/\bbp1:/i, 'bt1:')
        .replace(/(?:^|[#?&])bt1=/i, 'bt1:')
        .replace(/\bbt1:/i, 'bt1:');
      var dp = window.BTInnovate.decodeAndLocalizePassport(normPassportTxt, Object.assign({ grinderKey: rxGrinderKey }, a.prefs || {}));
      if (dp && dp.ok && dp.localizedRecipe) {
        var lr = dp.localizedRecipe;
        var gm = mapGrinderClicks(lr.d50Um, rxGrinderKey, lr.methodKey, a);
        return {
          ok: true,
          coffee: dp.bean || {},
          methodKey: getMethodObj(lr.methodKey).key,
          style: 'standard',
          doseG: lr.doseG,
          waterG: lr.waterG,
          ratio: lr.ratio,
          tempC: lr.tempC,
          senderGrinder: (dp.senderRecipe && dp.senderRecipe.grinderKey) || 'sender grinder',
          senderSetting: ((dp.senderRecipe && dp.senderRecipe.d50Um) || lr.d50Um) + ' µm',
          senderUm: (dp.senderRecipe && dp.senderRecipe.d50Um) || lr.d50Um,
          localizedUm: lr.d50Um,
          rxGrinderLabel: rxGrinderObj.short || rxGrinderObj.name,
          rxGrindSetting: gm.short,
          rxGrindFull: gm.full,
          spanNote: lr.boilCapNote || lr.waterNote || ('Auto-translated to ' + (rxGrinderObj.short || rxGrinderObj.name) + '.')
        };
      }
    }

    /* 3. Legacy BT-code: V1 via shareRead */
    if (typeof window !== 'undefined' && typeof window.shareRead === 'function') {
      try {
        var sr = window.shareRead(txt);
        if (sr && sr.ok && (sr.coffee || sr.brew)) {
          var b = sr.brew || {};
          var mk = getMethodObj(b.method || 'v60').key;
          var estUm = +b.grindUm || getMethodObj(mk).d50AnchorUm || 550;
          var gm2 = mapGrinderClicks(estUm, rxGrinderKey, mk, a);
          return {
            ok: true,
            coffee: sr.coffee || { name: 'Shared Coffee' },
            methodKey: mk,
            style: b.style || 'standard',
            doseG: +b.dose || 15,
            waterG: +b.water || 250,
            ratio: +b.ratio || 16.5,
            tempC: b.tempF ? Math.round(((+b.tempF - 32) * 5 / 9) * 2) / 2 : (+b.tempC || 94),
            senderGrinder: b.grinderName || 'sender grinder',
            senderSetting: b.grind_setting || (estUm + ' µm'),
            senderUm: estUm,
            localizedUm: estUm,
            rxGrinderLabel: rxGrinderObj.short || rxGrinderObj.name,
            rxGrindSetting: gm2.short,
            rxGrindFull: gm2.full,
            spanNote: 'Translated to your ' + (rxGrinderObj.short || rxGrinderObj.name) + '.'
          };
        }
      } catch (_) {}
    }

    return { ok: false, why: 'Unrecognized share code. Paste a BT6: code, bt1: passport, BT-code: V1, or shared link.' };
  }

  /* ==================== 5. FRONT DOOR MORNING COMMAND CENTER ('door') ==================== */
  var _freshConfirmTimer = null;
  var _freshArmed = false;

  function readActiveShopDraftInfo(a) {
    var sd = (a && a.shopDraft) || null;
    if (!sd || typeof sd !== 'object') {
      try {
        if (typeof window !== 'undefined' && window.BTStorage && typeof window.BTStorage.getShopDraft === 'function') {
          sd = window.BTStorage.getShopDraft();
        }
      } catch (_) {}
    }
    if (!sd || typeof sd !== 'object') return null;
    var shopName = String(sd.shopName || sd.shop || sd.place || '').trim();
    var drinkName = String(sd.drinkLabel || sd.drink || sd.kind || '').trim();
    var rawStep = String(sd.step == null ? '' : sd.step).trim().toLowerCase();
    var stepMap = { shop: 1, sdrink: 2, drink: 2, staste: 3, taste: 3, sperfect: 4, perfect: 4 };
    var parsedStep = stepMap[rawStep] || (+rawStep > 0 ? Math.round(+rawStep) : (drinkName ? 2 : 1));
    var stepNum = Math.max(1, Math.min(4, isFinite(parsedStep) ? parsedStep : 1));
    if (!shopName && !drinkName && !(stepNum > 1)) return null;
    return {
      shopName: shopName || 'Coffee Shop',
      drinkName: drinkName || 'Cafe Drink',
      step: stepNum
    };
  }

  function getSavedVaultCoffees() {
    try {
      if (typeof window !== 'undefined' && window.BTStorage && typeof window.BTStorage.buildUnifiedCoffeesIndex === 'function') {
        var list = window.BTStorage.buildUnifiedCoffeesIndex();
        if (Array.isArray(list)) return list;
      }
    } catch (_) {}
    return [];
  }

  function startFreshCoffeeFlow(a, goToStep1) {
    a = a || getApp();
    clearTimeout(_freshConfirmTimer);
    _freshArmed = false;
    stopActiveTimerSession(true);
    _timerSession.brewSig = '';
    try {
      if (typeof window !== 'undefined' && window.BTTasteStep && typeof window.BTTasteStep.resetSession === 'function') {
        window.BTTasteStep.resetSession();
      }
    } catch (_) {}
    var sh = getShell();
    if (sh && typeof sh.freshAll === 'function') {
      sh.freshAll({ freshCoffeeMode: true, targetBrewStep: 'coffee' });
    } else if (a) {
      a.coffee = {};
      a.attempt = 0;
      a.recipeLocked = false;
      a.dialNote = null;
      a.cupBrew = null;
      a.freshCoffeeMode = true;
      if (a.brew) {
        a.brew.actualSecs = null;
        a.brew.actualFromTimer = false;
      }
      saveDraft();
      if (goToStep1) goBrewStep('coffee');
      else rerender();
    }
  }

  function _parseTastingRowEpoch(r) {
    if (!r || typeof r !== 'object') return 0;
    var candidates = [r.saved_at, r.ts, r.timestamp, r.updated_at, r.cupping_date, r.date];
    for (var i = 0; i < candidates.length; i++) {
      var v = candidates[i];
      if (v == null || v === '') continue;
      if (typeof v === 'number' && isFinite(v)) return v > 1e11 ? v : v * 1000;
      var s = String(v).trim();
      if (/^\d{10,13}$/.test(s)) {
        var n = +s;
        return n > 1e11 ? n : n * 1000;
      }
      var p = Date.parse(s);
      if (isFinite(p)) return p;
    }
    return 0;
  }

  function findLatestTastingForCoffee(coffee) {
    if (!coffee || typeof coffee !== 'object') return null;
    var hist = getHistoryObjsSafe();
    if (!Array.isArray(hist) || !hist.length) return null;
    var cid = String(coffee.coffee_id || coffee.id || '').trim();
    var cname = _normVaultKeyPart(coffee.name || coffee.coffee_name || coffee.coffee || '');
    var croast = _normVaultKeyPart(coffee.roaster || '');
    var bestRow = null;
    var bestTs = -1;
    var bestIdx = -1;
    for (var i = 0; i < hist.length; i++) {
      var r = hist[i];
      if (!r || typeof r !== 'object') continue;
      var rCid = String(r.coffee_id || '').trim();
      var matched = !!(cid && rCid && cid === rCid);
      if (!matched) {
        var rName = _normVaultKeyPart(r.coffee_name || r.coffee || r.name || '');
        var rRoast = _normVaultKeyPart(r.roaster || '');
        matched = !!(cname && rName === cname && (!croast || !rRoast || rRoast === croast));
      }
      if (!matched) continue;
      var rTs = _parseTastingRowEpoch(r);
      if (!bestRow || rTs > bestTs || (rTs === bestTs && i > bestIdx)) {
        bestRow = r;
        bestTs = rTs;
        bestIdx = i;
      }
    }
    return bestRow;
  }

  function resolveLastCupCoffeeName(lastTastingRow, fallbackCoffeeName) {
    var raw = (lastTastingRow && (lastTastingRow.coffee_name || lastTastingRow.coffee || lastTastingRow.name)) || fallbackCoffeeName || '';
    var clean = String(raw).trim();
    return clean || 'This Coffee';
  }

  function openLastCupTastingDetail(lastTastingRow) {
    haptic('tick');
    var cj = (typeof window !== 'undefined')
      ? (window.BTCellarJournal && typeof window.BTCellarJournal.openDetail === 'function'
          ? window.BTCellarJournal
          : (window.BTCellarTab && typeof window.BTCellarTab.openDetail === 'function' ? window.BTCellarTab : null))
      : null;
    if (cj && lastTastingRow) {
      cj.openDetail(lastTastingRow);
    } else {
      navGoRoute('cellar');
    }
  }

  function buildLastCupNavBtn(lastTastingRow, fallbackCoffeeName, opts) {
    if (!lastTastingRow) return null;
    opts = opts || {};
    var cLabel = resolveLastCupCoffeeName(lastTastingRow, fallbackCoffeeName);
    var rNum = parseFloat(lastTastingRow.my_rating_stars);
    var metaTxt = (rNum > 0) ? (' (' + rNum.toFixed(1) + '/5) \u2192') : ' \u2192';
    var fullTitle = 'Open most recent tasting passport for ' + cLabel + (rNum > 0 ? (' (' + rNum.toFixed(1) + ' stars)') : '');
    var cls = opts.className || 'bt-secondary-cta bt-last-cup-btn';
    var styleStr = opts.style != null ? opts.style : 'min-height:46px;padding:8px 13px;max-width:100%;min-width:0;overflow:hidden';
    return dom('button', {
      type: 'button',
      id: opts.id || undefined,
      class: cls,
      style: styleStr,
      title: fullTitle,
      'aria-label': 'Last Cup: ' + cLabel + (rNum > 0 ? (' rated ' + rNum.toFixed(1) + ' stars') : ''),
      onclick: function () { openLastCupTastingDetail(lastTastingRow); }
    },
      opts.hideIcon ? null : ico('spark-star', opts.iconSize || 15),
      dom('span', {
        class: 'bt-last-cup-label',
        style: 'min-width:0;flex:1 1 auto;text-align:left;line-height:1.3;overflow-wrap:anywhere'
      },
        dom('span', { class: 'bt-last-cup-prefix', text: 'Last Cup: ' }),
        dom('span', { class: 'bt-last-cup-name', text: cLabel }),
        dom('span', { class: 'bt-last-cup-meta', style: 'white-space:nowrap', text: metaTxt })
      )
    );
  }

  /* ==================== 6. STEP 2: BREWER, FILTER & GRINDER STUDIO ('method') ==================== */
  function getOwnedBrewersList(a) {
    var owned = (a.prefs && Array.isArray(a.prefs.ownedBrewers) && a.prefs.ownedBrewers.length)
      ? a.prefs.ownedBrewers
      : (a.prefs && a.prefs.gear && Array.isArray(a.prefs.gear.ownedBrewers) && a.prefs.gear.ownedBrewers.length)
      ? a.prefs.gear.ownedBrewers
      : ['v60', 'origami', 'aeropress', 'switch', 'press', 'espresso', 'philips5500', 'aiden'];
    return owned;
  }

  function isGrinderIncompatibleForMethod(grinderObj, methodObj, mapped) {
    if (mapped && mapped.incompatible) return true;
    var gKey = String((grinderObj && grinderObj.key) || '').toLowerCase();
    var mKey = String((methodObj && methodObj.key) || '').toLowerCase();
    var isFineMethod = mKey === 'espresso' || mKey === 'lever_espresso' || mKey === 'turkish';
    var isFilterOnlyGrinder = /ode-gen1|ode-gen2|fellow-ode|zp6|baratza-encore(?!-esp)/.test(gKey) || !!(grinderObj && grinderObj.filterOnly);
    return isFineMethod && isFilterOnlyGrinder;
  }

  function renderStep2Method(stageEl, a) {
    ensureBrewState(a);
    var sh = getShell();
    var diff = getDifficultyMode();
    var lens = getExperienceLens();
    var allMethods = getAllMethods23();
    var ownedList = getOwnedBrewersList(a);
    var hasCustomOwned = !!(a.prefs && Array.isArray(a.prefs.ownedBrewers) && a.prefs.ownedBrewers.length > 0 && a.prefs.ownedBrewers.join(',') !== 'v60,aeropress,switch,espresso');
    var filterMode = a._userToggledBrewersFilter
      ? toolMode('brewersFilter')
      : (hasCustomOwned ? 'owned' : toolMode('brewersFilter'));
    var curMethodObj = getMethodObj(a.brew.method);
    var topMatchSet = getTopBeanMatchSet(a.coffee);
    var curGrinder = getActiveGrinderObj(a);
    var allGrinders = getAllGrindersList();
    var bleStep2 = readBleHardwareSummary();
    var cName = (a.coffee && a.coffee.name) ? (a.coffee.roaster ? a.coffee.roaster + ' ' + a.coffee.name : a.coffee.name) : 'your active coffee';

    var VIRTUAL_FAMILY_TILES = {
      cupping: {
        key: 'cupping', canonicalKey: 'press', defaultStyle: 'press-cup',
        label: 'SCA Cupping Bowl', short: 'Cupping Bowl', d50AnchorUm: 660, ratio: 18.2,
        blurb: '1:18.18 crust-break sensory evaluation bowl'
      },
      french_cold: {
        key: 'french_cold', canonicalKey: 'cold', defaultStyle: 'cold-room-20c',
        label: 'French Press Cold', short: 'French Cold', d50AnchorUm: 950, ratio: 11.0,
        blurb: 'Overnight plunger carafe cold immersion'
      }
    };

    function selectBrewerMethod(m) {
      var canonKey = m.canonicalKey || m.key;
      var nextVariant = m.canonicalKey ? m.key : '';
      var sameCanon = (a.brew.method === canonKey) && ((a.brew.methodVariant || '') === nextVariant);
      var hasManualDial = !!(
        a.brew._manualDialMethod === canonKey &&
        (a.brew._manualDialVariant || '') === nextVariant &&
        +a.brew.grindUm > 0
      );
      var hasActiveDial = sameCanon && !!(
        hasManualDial ||
        isRecipeLockedFor(a, canonKey) ||
        (a.brew.dialAdaptation && a.brew.dialAdaptation.adapted) ||
        (a.coffee && a.coffee.pendingNextRecipe && (!a.coffee.pendingNextRecipe.methodKey || String(a.coffee.pendingNextRecipe.methodKey).toLowerCase() === canonKey))
      );
      if (canonKey !== 'xbloom' && a.brew._userSelectedGrinder) {
        var curGk = getActiveGrinderKey(a);
        if (curGk === 'xbloom-studio' || curGk === 'xbloom-original' ||
            a.brew.grinderKey === 'xbloom-studio' || a.brew.grinderKey === 'xbloom-original' ||
            a.brew.grinder === 'xbloom-studio' || a.brew.grinder === 'xbloom-original') {
          var candExt = normalizeGrinderKey(a.brew._lastExternalGrinder || (a.prefs && a.prefs.gear && a.prefs.gear._lastExternalGrinder) || 'comandante-c40');
          if (!candExt || candExt === 'xbloom-studio' || candExt === 'xbloom-original' || candExt === 'other') {
            candExt = 'comandante-c40';
          }
          a.brew.grinderKey = candExt;
          a.brew.grinder = candExt;
          a.prefs = a.prefs || {};
          a.prefs.gear = a.prefs.gear || {};
          a.prefs.gear.grinderKey = candExt;
          if (a.prefs.gear.grinder) a.prefs.gear.grinder = candExt;
          var gObjRestored = getActiveGrinderObj(a);
          a.brew.grinderName = (gObjRestored && (gObjRestored.name || gObjRestored.short)) || candExt;
          a.prefs.gear.grinderName = a.brew.grinderName;
        }
      }
      a.brew.method = canonKey;
      a.brew.methodVariant = m.canonicalKey ? m.key : '';
      if (!sameCanon) {
        a.cupBrew = null;
        a.brew.actualSecs = null;
        a.brew.actualFromTimer = false;
        a.brew.measuredBeverageG = null;
        a.brew.yieldOut = null;
        a.brew.grindStep = 0;
        a.brew.grindClicks = 0;
        a.brew.style = m.defaultStyle || '';
        var compatF = getCompatibleFilters(canonKey);
        if (compatF.length) {
          var defFid = m.defaultFilterId || (getMethodObj(canonKey) || {}).defaultFilterId || '';
          var mShortLow = String((m.short || m.label || canonKey) || '').toLowerCase();
          var defHit = (defFid && (
            compatF.find(function (f) { return f.id === defFid && String(f.group || f.name || '').toLowerCase().indexOf(mShortLow) >= 0; }) ||
            compatF.find(function (f) { return f.id === defFid; })
          )) || compatF[0];
          a.brew.filter = defHit.name;
          a.brew.filterId = defHit.id;
        }
        if (a.brew) {
          a.brew.dialAdaptation = null;
          a.brew._savedDialedMethod = '';
          a.brew._manualDialMethod = '';
          a.brew._manualDialVariant = '';
        }
      } else if (!hasActiveDial && !a.brew.style) {
        a.brew.style = m.defaultStyle || '';
      }
      /* Fix 05:1786 — preserve active closed-loop/locked/manual dial on same-brewer tap; synthesize fresh/history-adapted recipe otherwise */
      if (hasActiveDial) {
        synthesizeScienceIntoApp(a, canonKey, { preserveExisting: true, preserveBatch: true, keepFilter: true });
      } else {
        synthesizeScienceIntoApp(a, canonKey, { force: !isRecipeLockedFor(a, canonKey) });
      }
      if (a.brew && !hasActiveDial) {
        var gkSyncM = getActiveGrinderKey(a);
        var gmSyncM = mapGrinderClicks(+a.brew.grindUm || 580, gkSyncM, canonKey, a);
        var isXbSyncM = (gkSyncM === 'xbloom-studio' || gkSyncM === 'xbloom-original');
        a.brew.grindClicks = (gmSyncM && !gmSyncM.incompatible && !gmSyncM.clamped && gmSyncM.clicks != null) ? gmSyncM.clicks : 0;
        a.brew.grindStep = (isXbSyncM && a.brew.grindClicks >= 1 && a.brew.grindClicks <= 80) ? Math.round(a.brew.grindClicks) : 0;
        a.brew.grind_setting = (gmSyncM && !gmSyncM.incompatible && gmSyncM.short) ? gmSyncM.short : (Math.round(+a.brew.grindUm || 580) + ' \u00B5m');
      }
      haptic('snap');
      saveDraft();
      rerender();
    }

    var helpBtn = function (fk, lbl) {
      return (sh && typeof sh.buildFieldHelpButton === 'function')
        ? sh.buildFieldHelpButton(fk, { label: lbl || 'Guide' })
        : null;
    };

    var shared04 = (typeof window !== 'undefined' && window.BTBrewCellarShared) ? window.BTBrewCellarShared : null;
    var tac = (typeof window !== 'undefined' && window.BTTactile) ? window.BTTactile : null;
    var gouache = (typeof window !== 'undefined' && window.BTGouache) ? window.BTGouache : null;
    var saySt = (shared04 && typeof shared04.sayStudio === 'function') ? shared04.sayStudio : function () {};
    var svgEl = (shared04 && typeof shared04.svgEl === 'function') ? shared04.svgEl : function (tag, attrs) {
      var el = document.createElementNS('http://www.w3.org/2000/svg', tag);
      if (attrs) Object.keys(attrs).forEach(function (k) { if (attrs[k] != null) el.setAttribute(k, String(attrs[k])); });
      return el;
    };
    var bindScrub = (shared04 && typeof shared04.bindPointerScrub === 'function') ? shared04.bindPointerScrub : function () {};

    a._m2GearUi = a._m2GearUi || { moreOpen: false, tab: 'filter', grinderCycleIdx: 0 };
    var gUi = a._m2GearUi;

    function applyGrinderKeySelection(rawKey) {
      a.brew._userSelectedGrinder = true;
      var prevGk = getActiveGrinderKey(a);
      if (prevGk && !/^preground/.test(prevGk) && prevGk !== 'xbloom-studio' && prevGk !== 'xbloom-original' && prevGk !== 'other' && !a.brew._lastExternalGrinder) {
        a.brew._lastExternalGrinder = prevGk;
      }
      var gk = normalizeGrinderKey(rawKey);
      a.prefs.gear = a.prefs.gear || {};
      if (gk && !/^preground/.test(gk) && gk !== 'xbloom-studio' && gk !== 'xbloom-original' && gk !== 'other') {
        a.brew._lastExternalGrinder = gk;
        a.prefs.gear._lastExternalGrinder = gk;
      } else if (a.brew._lastExternalGrinder) {
        a.prefs.gear._lastExternalGrinder = a.brew._lastExternalGrinder;
      }
      a.brew.grinderKey = gk;
      a.brew.grinder = gk;
      a.prefs.gear.grinderKey = gk;
      var gObjNext = getActiveGrinderObj(a);
      a.brew.grinderName = gObjNext.name || gObjNext.short || gk;
      a.prefs.gear.grinderName = a.brew.grinderName;
      var isXbSwitch = (gk === 'xbloom-original' || gk === 'xbloom-studio' || (curMethodObj && curMethodObj.key === 'xbloom'));
      var isNonXbGrinder = (gk !== 'xbloom-studio' && gk !== 'xbloom-original');
      var isEspMethodNow = !!(curMethodObj && (curMethodObj.key === 'espresso' || curMethodObj.key === 'lever_espresso'));
      var wasForcedEspStep14 = !!(isNonXbGrinder && isEspMethodNow && !a.brew._manualDialMethod && /^Step\s+14$/i.test(String(a.brew.grind_setting || '')));
      if (isNonXbGrinder && a.brew) {
        a.brew.grindStep = 0;
        a.brew.grindClicks = 0;
        if (wasForcedEspStep14 && !isRecipeLockedFor(a, curMethodObj.key)) {
          a.brew.grindUm = 0;
          a.brew.grind_um = 0;
        }
      }
      if (isXbSwitch && a.brew) delete a.brew.xbloomProfile;
      synthesizeScienceIntoApp(a, curMethodObj.key, {
        keepFilter: true,
        preserveBatch: !isXbSwitch || !!(a.brew && a.brew.customizedNote),
        force: true
      });
      if (isNonXbGrinder && a.brew) {
        a.brew.grindStep = 0;
        var gmSw = mapGrinderClicks(+a.brew.grindUm || 235, gk, curMethodObj.key, a);
        a.brew.grindClicks = (gmSw && !gmSw.incompatible && !gmSw.clamped && gmSw.clicks != null) ? gmSw.clicks : 0;
        a.brew.grind_setting = (gmSw && !gmSw.incompatible && !gmSw.clamped && gmSw.short) ? gmSw.short : (Math.round(+a.brew.grindUm || 235) + ' \u00B5m');
      }
      haptic('tick');
      saveDraft();
      rerender();
    }

    var recPreview = runCurrentSynthesis(a);
    var grinderIncompat = isGrinderIncompatibleForMethod(curGrinder, curMethodObj, recPreview.grindMap);
    var allPlusVirtualCount = allMethods.length + Object.keys(VIRTUAL_FAMILY_TILES).length;
    var remainingBrewerCount = Math.max(1, allPlusVirtualCount - 4);

    /* ==================== 1. 5-SLOT HONEY-OAK BREWER SHELF ==================== */
    function makeBrewerShelfArt(gKey, alt) {
      if (gouache && typeof gouache.el === 'function') {
        return gouache.el(gKey, { alt: alt, width: 54, height: 64, eager: true, style: 'width:54px;height:64px;object-fit:contain;' });
      }
      return brewerIco(gKey === 'brwXbloom' ? 'xbloom' : gKey === 'brwV60' ? 'v60' : gKey === 'brwAero' ? 'aeropress' : 'espresso', 48);
    }

    var moreShelfIcon = svgEl('svg', { width: '44', height: '56', viewBox: '0 0 52 62', 'aria-hidden': 'true' }, [
      svgEl('rect', { x: '6', y: '12', width: '40', height: '42', rx: '10', fill: '#F3EAD9', stroke: '#3A2210', 'stroke-width': '2.3' }),
      svgEl('path', { d: 'M16 27 H36 M16 35 H36 M16 43 H28', stroke: '#1F6E50', 'stroke-width': '2.6', 'stroke-linecap': 'round' })
    ]);

    var shelfDefs4 = [
      { key: 'xbloom',    lbl: 'xBloom',    gKey: 'brwXbloom',   alt: 'xBloom Studio' },
      { key: 'v60',       lbl: 'V60',       gKey: 'brwV60',      alt: 'Hario V60' },
      { key: 'aeropress', lbl: 'AeroPress', gKey: 'brwAero',     alt: 'AeroPress' },
      { key: 'espresso',  lbl: 'Espresso',  gKey: 'brwEspresso', alt: 'Espresso 9-Bar' }
    ];

    var oakShelf = dom('div', { class: 'bt-m2-shelf-stage', id: 'oak-brewer-shelf' },
      dom('div', { class: 'bt-m2-shelf-util-row' },
        dom('div', { style: 'display:inline-flex;gap:5px;flex-wrap:wrap;align-items:center' },
          dom('button', {
            type: 'button',
            id: 'bt-step2-edit-gear-btn',
            class: 'brass-pill',
            style: 'border-radius:999px;padding:4px 10px;font-size:11.5px;min-height:34px',
            onclick: function () { openSheet('workflow-tools', {}, { detent: 'full', title: 'My Gear & Setup' }); }
          }, dom('span', { text: 'My Setup' })),
          dom('button', {
            type: 'button',
            id: 'bt-step2-pair-ble-btn',
            class: 'ink-stamp',
            style: 'border-radius:999px;padding:4px 10px;font-size:11.5px;min-height:34px',
            onclick: function () { openSheet('ble-devices', null, { detent: 'full', title: 'Bluetooth Scales, R2, Omni & Smart Gear' }); }
          }, dom('span', { text: bleStep2.count > 0 ? ('BLE (' + bleStep2.count + ')') : 'Pair BLE' }))
        ),
        dom('button', {
          type: 'button',
          id: 'bt-step2-open-cupping-btn',
          class: 'ink-stamp',
          style: 'border-radius:999px;padding:4px 10px;font-size:11.5px;min-height:34px',
          onclick: function () { haptic('snap'); navGoRoute('sca'); }
        }, dom('span', { text: '5-Bowl Cupping \u2192' }))
      ),
      dom('div', { class: 'bt-m2-shelf-grid', role: 'radiogroup', 'aria-label': 'Counter Brewers' },
        shelfDefs4.map(function (sd) {
          var isOn = !a.brew.methodVariant && curMethodObj.key === sd.key;
          return dom('button', {
            type: 'button',
            class: 'shelf-bag',
            'data-brw': sd.key,
            'data-brewer-key': sd.key,
            'aria-selected': String(isOn),
            onclick: function () {
              var mObj = allMethods.find(function (m) { return m.key === sd.key; }) || { key: sd.key, label: sd.alt };
              gUi.moreOpen = false;
              selectBrewerMethod(mObj);
              saySt(mObj.label + ' set on the counter! Burr dial tuned for ' + cName + '.', { speak: true });
            }
          }, makeBrewerShelfArt(sd.gKey, sd.alt), dom('span', { text: sd.lbl }));
        }),
        dom('button', {
          type: 'button',
          class: 'shelf-bag',
          id: 'bt-step2-catalog-toggle-btn',
          'data-brw': 'more',
          'aria-selected': String(!!gUi.moreOpen),
          'aria-expanded': String(!!gUi.moreOpen),
          onclick: function () {
            gUi.moreOpen = !gUi.moreOpen;
            haptic('tick');
            rerender();
          }
        }, moreShelfIcon, dom('span', { text: '+' + remainingBrewerCount + ' More' }))
      )
    );
    stageEl.appendChild(oakShelf);
    stageEl.appendChild(dom('div', { class: 'oak-ledge bt-m2-oak-ledge' }));

    /* Expandable All-Brewers Drawer (#more-brewers-drawer) grouped by FAMILY_DEFS_4 + Sub-modes + Thermal Pill */
    var thermalInfo = getGearThermal(a);
    var moreDrawer = dom('div', { id: 'more-brewers-drawer', class: 'bt-m2-drawer-wrap', hidden: !gUi.moreOpen });
    if (gUi.moreOpen) {
      var placed = {};
      var famBlocks = [];
      FAMILY_DEFS_4.forEach(function (fam) {
        var items = [];
        fam.keys.forEach(function (k) {
          var found = allMethods.find(function (m) { return m.key === k; }) || VIRTUAL_FAMILY_TILES[k];
          if (found && !placed[found.key]) { placed[found.key] = 1; items.push(found); }
        });
        if (fam.id === 'pourover') {
          allMethods.forEach(function (m) {
            if (!placed[m.key] && m.type === 'flow' && m.key !== 'phin' && m.key !== 'cold_drip') { placed[m.key] = 1; items.push(m); }
          });
        }
        if (fam.id === 'specialty_cold') {
          allMethods.forEach(function (m) { if (!placed[m.key]) { placed[m.key] = 1; items.push(m); } });
        }
        if (!items.length) return;
        famBlocks.push(dom('div', { style: 'margin-bottom:8px' },
          dom('div', { style: 'font-size:11.5px;font-weight:700;color:var(--ink-sec);margin-bottom:4px', text: fam.title }),
          dom('div', { class: 'bt-m2-stamp-grid-3' },
            items.map(function (m) {
              var isSel = a.brew.methodVariant ? a.brew.methodVariant === m.key : (!m.canonicalKey && m.key === curMethodObj.key);
              var isOwned = ownedList.indexOf(m.key) >= 0 || ownedList.indexOf(m.canonicalKey || m.key) >= 0;
              var isMatch = !!topMatchSet[m.key];
              var lbl = (m.short || m.label) + (isMatch ? ' *' : '');
              return dom('button', {
                type: 'button',
                class: 'ink-stamp',
                'data-brewer-key': m.key,
                'aria-selected': String(isSel),
                'aria-pressed': String(isSel),
                title: (isOwned ? 'Owned · ' : '') + (m.label || m.short),
                text: lbl,
                onclick: function () {
                  gUi.moreOpen = false;
                  selectBrewerMethod(m);
                  saySt((m.label || m.short) + ' selected on the counter.', { speak: true });
                }
              });
            })
          )
        ));
      });

      var subModesList = getSubModesFor(curMethodObj.key);
      var curStyleId = a.brew.style || (subModesList[0] && subModesList[0].id) || '';
      var subModeRow = subModesList.length ? dom('div', { style: 'margin-top:6px' },
        dom('div', { style: 'font-size:11.5px;font-weight:700;color:var(--ink-sec);margin-bottom:4px', text: curMethodObj.short + ' Style / Sub-Mode' }),
        dom('div', { class: 'bt-m2-stamp-grid-3' },
          subModesList.slice(0, 6).map(function (sm) {
            var active = curStyleId === sm.id;
            return dom('button', {
              type: 'button',
              class: 'ink-stamp',
              'aria-selected': String(active),
              'aria-pressed': String(active),
              text: sm.label,
              onclick: function () {
                a.brew.style = sm.id;
                if (sm.filterId) a.brew.filterId = sm.filterId;
                synthesizeScienceIntoApp(a, curMethodObj.key, { force: !isRecipeLockedFor(a, curMethodObj.key), keepFilter: !!sm.filterId });
                haptic('snap');
                saveDraft();
                rerender();
              }
            });
          })
        )
      ) : null;

      var thermalMats = ['plastic', 'ceramic', 'glass', 'metal'];
      var preheatModes = ['boiling_rinse', 'warm_rinse', 'none'];
      var thermalBar = dom('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;margin-top:8px;padding-top:7px;border-top:1px dashed var(--kraft-stitch)' },
        dom('span', { style: 'font-size:11.5px;font-weight:700;color:var(--ink-sec)', text: 'Thermal Mass & Preheat' }),
        dom('div', { style: 'display:inline-flex;gap:5px;flex-wrap:wrap' },
          dom('button', {
            type: 'button',
            class: 'brass-pill',
            style: 'border-radius:999px;padding:4px 10px;font-size:11.5px;min-height:34px',
            text: thermalInfo.brewerMaterial.toUpperCase() + ' \u21BB',
            onclick: function () {
              a.prefs.gear = a.prefs.gear || {};
              a.prefs.gear.brewerMaterial = thermalMats[(thermalMats.indexOf(thermalInfo.brewerMaterial) + 1) % thermalMats.length];
              synthesizeScienceIntoApp(a, curMethodObj.key, { keepFilter: true, preserveBatch: true, force: true });
              saveDraft();
              rerender();
            }
          }),
          dom('button', {
            type: 'button',
            class: 'ink-stamp',
            style: 'border-radius:999px;padding:4px 10px;font-size:11.5px;min-height:34px',
            text: thermalInfo.preheat === 'none' ? 'Dry / No Rinse' : (thermalInfo.preheat === 'warm_rinse' ? 'Warm Rinse' : 'Boiling Rinse'),
            onclick: function () {
              a.prefs.gear = a.prefs.gear || {};
              a.prefs.gear.preheat = preheatModes[(preheatModes.indexOf(thermalInfo.preheat) + 1) % preheatModes.length];
              synthesizeScienceIntoApp(a, curMethodObj.key, { keepFilter: true, preserveBatch: true, force: true });
              saveDraft();
              rerender();
            }
          })
        )
      );

      moreDrawer.appendChild(dom('div', { class: 'kraft-tag bt-m2-drawer-card' },
        dom('div', { style: 'display:flex;justify-content:space-between;align-items:center' },
          dom('span', { class: 'font-roaster', style: 'font-size:16px;font-weight:700', text: 'All ' + allPlusVirtualCount + ' Brewers Across 4 Families' }),
          dom('button', {
            type: 'button',
            class: 'ink-stamp',
            style: 'padding:3px 9px;font-size:11px',
            text: 'Close',
            onclick: function () { gUi.moreOpen = false; rerender(); }
          })
        ),
        famBlocks,
        subModeRow,
        thermalBar
      ));
    }
    stageEl.appendChild(moreDrawer);

    /* ==================== 2. TURNED BRASS & PORCELAIN 60-TICK GRINDER DIAL ==================== */
    var FLAGSHIP_CYCLE_MODELS = [
      { key: 'xbloom-studio', name: 'xBloom 48mm' },
      { key: 'comandante-c40', name: 'Comandante C40' },
      { key: '1zpresso-zp6', name: '1Zpresso ZP6' },
      { key: 'fellow-ode-gen2', name: 'Fellow Ode Gen 2' },
      { key: 'niche-zero', name: 'Niche Zero' },
      { key: 'mahlkonig-ek43', name: 'Mahlkonig EK43' }
    ];

    var mPhysDial = (typeof window !== 'undefined' && window.BTCoreV6 && typeof window.BTCoreV6.methodPhysicsFor === 'function')
      ? (function () { try { return window.BTCoreV6.methodPhysicsFor(curMethodObj.key); } catch (_) { return null; } })()
      : null;
    var isEspDial = curMethodObj.key === 'espresso' || curMethodObj.key === 'lever_espresso';
    var isEspSoupDial = isEspDial && (a.brew.style === 'esp-soup' || a.brew.style === 'lever-soup');
    var isXbDialGrinder = (curGrinder.key === 'xbloom-studio' || curGrinder.key === 'xbloom-original');
    var dialMinUm = (mPhysDial && Array.isArray(mPhysDial.um) && mPhysDial.um.length >= 2)
      ? Math.min(+mPhysDial.um[0], curMethodObj.key === 'turkish' ? 55 : (isEspDial ? 130 : (curGrinder.key === 'xbloom-studio' ? 275 : +mPhysDial.um[0])))
      : (curMethodObj.key === 'turkish' ? 55 : (isEspDial ? 130 : 275));
    var dialMaxUm = isEspDial
      ? (isEspSoupDial ? 600 : 420)
      : (isXbDialGrinder
          ? 1050
          : ((mPhysDial && Array.isArray(mPhysDial.um) && mPhysDial.um.length >= 2)
              ? Math.max(+mPhysDial.um[1], curMethodObj.key === 'cold' ? 1450 : +mPhysDial.um[1])
              : 1450));
    var curUm = Math.max(55, Math.min(1450, Math.round(+a.brew.grindUm || +recPreview.d50Um || 580)));
    var curXbRpm = (a.brew && a.brew.xbloomProfile && a.brew.xbloomProfile.rpm) ? a.brew.xbloomProfile.rpm : (a.brew.xbRpm || 70);
    function umFromRealGrinderStep(gKeyArg, stepVal) {
      if (typeof window !== 'undefined' && typeof window.micronsForGrinderSetting === 'function') {
        var inv = window.micronsForGrinderSetting(gKeyArg, stepVal);
        if (inv && isFinite(+inv) && +inv > 40) return Math.round(+inv);
      }
      return curUm;
    }

    var brewerFamLbl = dom('div', {
      id: 'brewer-family-lbl',
      style: 'font-size:11px;font-weight:700;color:#523A28;text-transform:uppercase;letter-spacing:0.04em',
      text: (curMethodObj.cat || 'Percolation') + ' \u00B7 ' + curMethodObj.label + ' (' + thermalInfo.brewerMaterial + ')'
    });
    var grinderModelBtn = dom('button', {
      type: 'button',
      class: 'brass-pill',
      id: 'grinder-model-btn',
      style: 'border-radius:999px;padding:4px 10px;font-size:11.5px;white-space:nowrap;min-height:36px',
      text: (curGrinder.short || curGrinder.name) + ' \u21BB',
      onclick: function () {
        var curKey = getActiveGrinderKey(a);
        var idx = FLAGSHIP_CYCLE_MODELS.findIndex(function (gm) { return gm.key === curKey; });
        var next = FLAGSHIP_CYCLE_MODELS[(idx + 1) % FLAGSHIP_CYCLE_MODELS.length];
        applyGrinderKeySelection(next.key);
        saySt('Switched burr model to ' + next.name + '!', { speak: true });
      }
    });

    var grinderTicksLayer = svgEl('g', { id: 'grinder-ticks-layer' });
    for (var ti = 0; ti < 60; ti++) {
      var ang = (ti * 6 - 90) * Math.PI / 180;
      var maj = ti % 5 === 0;
      var r1 = maj ? 56 : 61;
      var r2 = 68;
      grinderTicksLayer.appendChild(svgEl('line', {
        x1: (165 + r1 * Math.cos(ang)).toFixed(1),
        y1: (87 + r1 * Math.sin(ang)).toFixed(1),
        x2: (165 + r2 * Math.cos(ang)).toFixed(1),
        y2: (87 + r2 * Math.sin(ang)).toFixed(1),
        stroke: maj ? '#5A3A14' : '#9B7540',
        'stroke-width': maj ? '2' : '1.1',
        'stroke-linecap': 'round'
      }));
    }

    var grinderPointer = svgEl('g', { id: 'grinder-pointer', transform: 'rotate(-12 165 87)' }, [
      svgEl('polygon', { points: '165,28 158,43 172,43', fill: '#C84B31', stroke: '#2B1B10', 'stroke-width': '1.8' }),
      svgEl('circle', { cx: '165', cy: '39', r: '2.4', fill: '#FFF3C8' })
    ]);
    var dialUnitLbl = svgEl('text', { id: 'dial-unit-lbl', x: '165', y: '68', 'text-anchor': 'middle', fill: '#6E523B', 'font-size': '10.5', 'font-weight': '700' });
    var dialMainVal = svgEl('text', { id: 'dial-main-val', x: '165', y: '91', 'text-anchor': 'middle', fill: '#2B1B10', 'font-size': '25', 'font-weight': '700', class: 'font-roaster tnum' });
    var dialMicronVal = svgEl('text', { id: 'dial-micron-val', x: '165', y: '106', 'text-anchor': 'middle', fill: '#1F6E50', 'font-size': '9.0', 'font-weight': '700', class: 'tnum' });

    var fineLugGroup = svgEl('g', { style: 'cursor:pointer', role: 'button', 'aria-label': '\u2212 Fine' }, [
      svgEl('rect', { x: '8', y: '70', width: '56', height: '33', rx: '10', fill: 'url(#m2BrassRim)', stroke: '#3A220D', 'stroke-width': '1.8' }),
      svgEl('text', { x: '36', y: '91', 'text-anchor': 'middle', fill: '#26170A', 'font-size': '12', 'font-weight': '700', text: '\u2212 Fine' })
    ]);
    var coarseLugGroup = svgEl('g', { style: 'cursor:pointer', role: 'button', 'aria-label': 'Coarse +' }, [
      svgEl('rect', { x: '266', y: '70', width: '56', height: '33', rx: '10', fill: 'url(#m2BrassRim)', stroke: '#3A220D', 'stroke-width': '1.8' }),
      svgEl('text', { x: '294', y: '91', 'text-anchor': 'middle', fill: '#26170A', 'font-size': '12', 'font-weight': '700', text: 'Coarse +' })
    ]);

    var brassGrinderSvg = svgEl('svg', { id: 'brass-grinder-svg', class: 'bt-m2-scrub-svg', viewBox: '0 0 330 180', width: '100%' }, [
      svgEl('defs', {}, [
        svgEl('linearGradient', { id: 'm2WalnutBase', x1: '0', y1: '0', x2: '0', y2: '1' }, [
          svgEl('stop', { offset: '0%', 'stop-color': '#7B4B24' }),
          svgEl('stop', { offset: '55%', 'stop-color': '#583316' }),
          svgEl('stop', { offset: '100%', 'stop-color': '#3B200B' })
        ]),
        svgEl('linearGradient', { id: 'm2BrassRim', x1: '0.2', y1: '0', x2: '0.8', y2: '1' }, [
          svgEl('stop', { offset: '0%', 'stop-color': '#FFF3C8' }),
          svgEl('stop', { offset: '45%', 'stop-color': '#D5A64E' }),
          svgEl('stop', { offset: '82%', 'stop-color': '#9A6D22' }),
          svgEl('stop', { offset: '100%', 'stop-color': '#6B4710' })
        ]),
        svgEl('radialGradient', { id: 'm2PorcelainFace', cx: '42%', cy: '35%', r: '65%' }, [
          svgEl('stop', { offset: '0%', 'stop-color': '#FFFDF7' }),
          svgEl('stop', { offset: '78%', 'stop-color': '#F1E7D2' }),
          svgEl('stop', { offset: '100%', 'stop-color': '#DFCFAF' })
        ])
      ]),
      svgEl('polygon', { points: '88,144 242,144 254,168 76,168', fill: 'url(#m2WalnutBase)', stroke: '#2B1B10', 'stroke-width': '2.2' }),
      svgEl('rect', { x: '68', y: '166', width: '194', height: '11', rx: '4', fill: '#4A2A12', stroke: '#2B1B10', 'stroke-width': '2.2' }),
      svgEl('line', { x1: '112', y1: '146', x2: '106', y2: '166', stroke: 'rgba(35,18,6,0.45)', 'stroke-width': '2' }),
      svgEl('line', { x1: '218', y1: '146', x2: '224', y2: '166', stroke: 'rgba(35,18,6,0.45)', 'stroke-width': '2' }),
      fineLugGroup,
      coarseLugGroup,
      svgEl('circle', { cx: '165', cy: '87', r: '80', fill: 'url(#m2BrassRim)', stroke: '#2B1B10', 'stroke-width': '2.4' }),
      svgEl('circle', { cx: '165', cy: '87', r: '71', fill: 'url(#m2PorcelainFace)', stroke: '#7A5522', 'stroke-width': '1.6' }),
      grinderTicksLayer,
      svgEl('circle', { cx: '165', cy: '87', r: '53', fill: 'url(#m2BrassRim)', stroke: '#3B230B', 'stroke-width': '2' }),
      svgEl('circle', { cx: '165', cy: '87', r: '47', fill: 'url(#m2PorcelainFace)', stroke: '#8B6429', 'stroke-width': '1.4' }),
      grinderPointer,
      dialUnitLbl,
      dialMainVal,
      dialMicronVal
    ]);

    function paintGrinderDial(umVal, persist) {
      curUm = Math.max(dialMinUm, Math.min(dialMaxUm, Math.round(umVal)));
      var umSpan = Math.max(40, dialMaxUm - dialMinUm);
      var deg = -135 + ((curUm - dialMinUm) / umSpan) * 270;
      grinderPointer.setAttribute('transform', 'rotate(' + deg.toFixed(1) + ' 165 87)');
      var gmNow = mapGrinderClicks(curUm, curGrinder.key, curMethodObj.key, a);
      if (gmNow && !gmNow.incompatible && gmNow.short) {
        var shortTxt = String(gmNow.short || '').trim();
        var unitTxt = gmNow.unit || 'Setting';
        var valTxt = shortTxt.replace(/^(?:Setting|Step|Dial|Mark|Ring)\s+/i, '').replace(/\s*clicks?$/i, '').trim() || String(gmNow.clicks != null ? gmNow.clicks : curUm);
        if (/^Setting\s+/i.test(shortTxt)) unitTxt = 'Setting';
        else if (/^Step\s+/i.test(shortTxt)) unitTxt = 'Step';
        else if (/^Dial\s+/i.test(shortTxt)) unitTxt = 'Dial';
        else if (/^Mark\s+/i.test(shortTxt)) unitTxt = 'Mark';
        else if (/^Ring\s+/i.test(shortTxt)) unitTxt = 'Ring';
        else if (/clicks?$/i.test(shortTxt)) unitTxt = 'Clicks';
        dialUnitLbl.textContent = unitTxt;
        dialMainVal.textContent = valTxt.length > 9 ? shortTxt.slice(0, 9) : valTxt;
        dialMainVal.setAttribute('font-size', valTxt.length > 5 ? '17' : '24');
      } else {
        dialUnitLbl.textContent = gmNow && gmNow.incompatible ? 'Outside Range' : 'Microns';
        dialMainVal.textContent = String(curUm);
        dialMainVal.setAttribute('font-size', '22');
      }
      dialMicronVal.textContent = curUm + ' \u00B5m' + (curGrinder.key === 'xbloom-studio' ? (' \u00B7 ' + curXbRpm + ' RPM') : '');
      if (persist) {
        a.brew.grindUm = curUm;
        a.brew.grind_um = curUm;
        a.brew._manualDialMethod = curMethodObj.key;
        a.brew._manualDialVariant = a.brew.methodVariant || '';
        var realClicks = (gmNow && !gmNow.incompatible && !gmNow.clamped && gmNow.clicks != null) ? gmNow.clicks : 0;
        a.brew.grindClicks = realClicks;
        a.brew.grindStep = (isXbDialGrinder && realClicks >= 1 && realClicks <= 80) ? Math.round(realClicks) : 0;
        a.brew.grind_setting = (gmNow && !gmNow.incompatible && (gmNow.short || gmNow.full)) ? (gmNow.short || gmNow.full) : (curUm + ' \u00B5m');
        if (a.brew.xbloomProfile && isXbDialGrinder && a.brew.grindStep > 0) {
          a.brew.xbloomProfile.grindStep = a.brew.grindStep;
          a.brew.xbloomProfile.d50Um = curUm;
        }
        a.brew.customizedNote = 'Burr Dial ' + a.brew.grind_setting + ' (~' + curUm + ' \u00B5m)';
        synthesizeScienceIntoApp(a, curMethodObj.key, { preserveExisting: true, preserveBatch: true, keepFilter: true });
        saveDraft();
      }
    }
    paintGrinderDial(curUm, false);

    function dialNudgeStepUm() {
      var gmN = mapGrinderClicks(curUm, curGrinder.key, curMethodObj.key, a);
      var base = (gmN && !gmN.incompatible && gmN.stepUm > 0) ? Math.round(+gmN.stepUm) : (curMethodObj.key === 'turkish' ? 5 : (isEspDial ? 10 : 18));
      if (isXbDialGrinder && !isEspDial) return Math.max(18, base * 2);
      return Math.max(4, base);
    }

    fineLugGroup.addEventListener('pointerdown', function (ev) { if (ev.stopPropagation) ev.stopPropagation(); });
    fineLugGroup.addEventListener('click', function (ev) {
      if (ev.stopPropagation) ev.stopPropagation();
      haptic('tick');
      paintGrinderDial(curUm - dialNudgeStepUm(), true);
    });
    coarseLugGroup.addEventListener('pointerdown', function (ev) { if (ev.stopPropagation) ev.stopPropagation(); });
    coarseLugGroup.addEventListener('click', function (ev) {
      if (ev.stopPropagation) ev.stopPropagation();
      haptic('tick');
      paintGrinderDial(curUm + dialNudgeStepUm(), true);
    });

    bindScrub(brassGrinderSvg, function (nx, ny) {
      var x = nx * 330 - 165;
      var y = ny * 180 - 87;
      if (Math.hypot(x, y) > 92) return;
      var deg = Math.atan2(y, x) * 180 / Math.PI + 90;
      if (deg > 180) deg -= 360;
      deg = Math.max(-135, Math.min(135, deg));
      var uVal = Math.round(dialMinUm + ((deg + 135) / 270) * (dialMaxUm - dialMinUm));
      paintGrinderDial(uVal, false);
    }, function (nx, ny) {
      var x = nx * 330 - 165;
      var y = ny * 180 - 87;
      if (Math.hypot(x, y) <= 92) {
        var deg = Math.atan2(y, x) * 180 / Math.PI + 90;
        if (deg > 180) deg -= 360;
        deg = Math.max(-135, Math.min(135, deg));
        var uVal = Math.round(dialMinUm + ((deg + 135) / 270) * (dialMaxUm - dialMinUm));
        paintGrinderDial(uVal, true);
        haptic('tick');
      }
    });

    var grinderPicker = (tac && typeof tac.renderDrawerPicker === 'function')
      ? tac.renderDrawerPicker({
          id: 'bt-step2-grinder-picker',
          title: 'All ' + allGrinders.length + ' Coffee Grinders',
          ariaLabel: 'Active Coffee Grinder or Pre-Ground Mode',
          placeholder: curGrinder.short || curGrinder.name,
          searchable: true,
          value: curGrinder.key,
          options: allGrinders.map(function (g) {
            return { value: g.key, label: g.short || g.name, group: g.group || 'Grinders' };
          }),
          onChange: function (val) { applyGrinderKeySelection(val); }
        })
      : null;

    stageEl.appendChild(dom('div', { class: 'kraft-tag', id: 'bt-step2-my-gear-card', style: 'padding:9px 12px' },
      dom('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:2px' },
        dom('div', null,
          brewerFamLbl,
          dom('div', { class: 'font-roaster', style: 'font-size:17.5px;font-weight:700;line-height:1.1', text: 'Rotary Burr Dial' })
        ),
        grinderModelBtn
      ),
      brassGrinderSvg,
      grinderPicker ? dom('div', { style: 'margin-top:6px' }, grinderPicker) : null,
      grinderIncompat ? dom('div', {
        id: 'bt-step2-grinder-incompatible-alert',
        class: 'bt-witty-callout',
        role: 'alert',
        style: 'margin-top:6px',
        text: 'Filter-only grinder incompatible with ' + curMethodObj.label + ': ' + (curGrinder.short || curGrinder.name) + ' cannot grind fine enough for espresso. Switch grinder or choose a filter brewer.'
      }) : null
    ));

    /* ==================== 3. 2-TAB GEAR KRAFT TAG (Paper & xBloom BLE | Water Minerals SCA) ==================== */
    var compatFilters = getCompatibleFilters(curMethodObj.key);
    var curFilterName = a.brew.filter || (compatFilters[0] && compatFilters[0].name) || 'Standard Filter';
    var curFilterObj = compatFilters.find(function (f) { return f.name === curFilterName; }) || compatFilters[0] || {};
    var filterSpeedTxt = /sibarist/i.test(String(curFilterObj.name || ''))
      ? 'Ultra-Fast (\u221216s)'
      : (curFilterObj.flowClass === 'fast' ? 'Fast Drawdown (-8s)' : (curFilterObj.material === 'metal' ? 'Full Oils (+Body)' : 'Balanced Drawdown'));

    function applyFilterSelection(fName) {
      var hit = compatFilters.find(function (f) { return f.name === fName; });
      a.brew.filter = fName;
      if (hit && hit.id) a.brew.filterId = hit.id;
      synthesizeScienceIntoApp(a, curMethodObj.key, { keepFilter: true, preserveBatch: true, force: !isRecipeLockedFor(a, curMethodObj.key) });
      haptic('tick');
      saveDraft();
      saySt(fName + ' filter fitted onto ' + curMethodObj.short + '.', { speak: true });
      rerender();
    }

    var sibaristHit = compatFilters.find(function (f) { return /sibarist/i.test(f.name || ''); });
    var filterQuick6 = compatFilters.slice(0, 6);
    if (sibaristHit && filterQuick6.indexOf(sibaristHit) < 0) {
      filterQuick6 = compatFilters.slice(0, 5).concat([sibaristHit]);
    }
    var filterPicker = (tac && typeof tac.renderDrawerPicker === 'function')
      ? tac.renderDrawerPicker({
          id: 'bt-step2-filter-picker',
          title: 'Compatible Filters (' + compatFilters.length + ')',
          ariaLabel: 'Paper or Metal Filter Medium',
          placeholder: curFilterName,
          searchable: compatFilters.length > 8,
          value: curFilterName,
          options: compatFilters.map(function (f) {
            return { value: f.name, label: f.name, sub: f.flowClass ? (f.flowClass + ' flow') : '' };
          }),
          onChange: function (val) { applyFilterSelection(val); }
        })
      : null;

    var bleRpmTxt = dom('div', { id: 'ble-rpm-txt', style: 'color:#DECBB0', text: 'Auto-Grind ON \u00B7 ' + curXbRpm + ' RPM \u00B7 Pre-Rinse' });
    var rpmCycleBtn = dom('button', {
      type: 'button',
      class: 'brass-pill',
      style: 'border-radius:9px;padding:5px 9px;font-size:12px;flex-shrink:0;min-height:36px',
      text: 'RPM \u21BB',
      onclick: function () {
        var rpms = [60, 70, 80, 100, 120];
        var nextRpm = rpms[(rpms.indexOf(curXbRpm) + 1) % rpms.length];
        curXbRpm = nextRpm;
        a.brew.xbRpm = nextRpm;
        if (a.brew.xbloomProfile) a.brew.xbloomProfile.rpm = nextRpm;
        bleRpmTxt.textContent = 'Auto-Grind ON \u00B7 ' + nextRpm + ' RPM \u00B7 Pre-Rinse';
        paintGrinderDial(curUm, false);
        saveDraft();
        saySt('xBloom burr speed set to ' + nextRpm + ' RPM! Lower RPM yields cleaner florals.', { speak: true });
      }
    });

    /* Tab B: Water Minerals (SCA) Diamond */
    var curWaterObj = resolveActiveWaterObj(a);
    var curWaterCfg = getActiveWaterConfig(a);
    var allWaterPresets = getWaterPresets();
    var wGh = Math.max(0, Math.min(140, Math.round(curWaterCfg.gh || 65)));
    var wKh = Math.max(0, Math.min(100, Math.round(curWaterCfg.kh || 35)));
    var wPinX = Math.max(24, Math.min(286, Math.round(24 + ((wKh - 10) / 75) * 262)));
    var wPinY = Math.max(14, Math.min(76, Math.round(14 + ((115 - wGh) / 95) * 62)));
    var waterReadout = dom('span', { id: 'water-readout', style: 'color:var(--jade)', text: (curWaterObj.short || curWaterObj.label) + ' \u00B7 GH ' + wGh + ' \u00B7 KH ' + wKh + ' ppm' });
    var waterPin = svgEl('circle', { id: 'water-pin', cx: String(wPinX), cy: String(wPinY), r: '7', fill: '#F2D28B', stroke: '#3A1D0D', 'stroke-width': '2.2' });
    var waterScaSvg = svgEl('svg', { id: 'water-sca-svg', class: 'bt-m2-scrub-svg', viewBox: '0 0 310 92', width: '100%', style: 'margin-bottom:7px' }, [
      svgEl('rect', { width: '310', height: '92', rx: '10', fill: '#E4EDE6', stroke: 'rgba(45,66,53,0.28)', 'stroke-width': '1.4' }),
      svgEl('polygon', { points: '95,68 152,16 228,22 185,72', fill: 'rgba(31,110,80,0.22)', stroke: '#1F6E50', 'stroke-width': '2', 'stroke-dasharray': '4 2' }),
      svgEl('text', { x: '174', y: '29', 'text-anchor': 'middle', fill: '#1F6E50', 'font-size': '9.5', 'font-weight': '700', text: 'SCA SWEET ZONE' }),
      waterPin,
      svgEl('text', { x: '10', y: '85', fill: '#5A4230', 'font-size': '10.5', 'font-weight': '700', text: 'Soft / Sharp (Low KH)' }),
      svgEl('text', { x: '300', y: '85', 'text-anchor': 'end', fill: '#5A4230', 'font-size': '10.5', 'font-weight': '700', text: 'Chalky / Flat (High KH)' })
    ]);

    function updateWaterDiamond(nx, ny, commit) {
      var x = Math.max(24, Math.min(286, Math.round(nx * 310)));
      var y = Math.max(14, Math.min(76, Math.round(ny * 92)));
      var kh = Math.max(5, Math.round(10 + ((x - 24) / 262) * 75));
      var gh = Math.max(10, Math.round(115 - ((y - 14) / 62) * 95));
      waterPin.setAttribute('cx', String(x));
      waterPin.setAttribute('cy', String(y));
      var zone = (kh >= 22 && kh <= 50 && gh >= 45 && gh <= 85) ? 'SCA Sweet Zone' : (kh < 22 ? 'Bright / High Acid' : 'Heavy Buffer');
      waterReadout.textContent = zone + ' \u00B7 GH ' + gh + ' \u00B7 KH ' + kh + ' ppm';
      if (commit) {
        applyBrewWaterSelection(a, { key: 'custom_gh_kh', label: 'Custom (' + gh + ' GH / ' + kh + ' KH)', short: 'Custom ' + gh + '/' + kh, gh: gh, kh: kh, waterType: 'custom' });
        haptic('tick');
      }
    }
    bindScrub(waterScaSvg, function (nx, ny) { updateWaterDiamond(nx, ny, false); }, function (nx, ny) { updateWaterDiamond(nx, ny, true); });

    var waterPresets4 = [
      { key: 'sca-target', label: 'SCA Balanced', short: 'SCA Balanced', gh: 68, kh: 40 },
      { key: 'lotus-juicy', label: 'Lotus Juicy', short: 'Lotus Juicy', gh: 55, kh: 22 },
      { key: 'third-wave-classic', label: 'Third Wave', short: 'Third Wave', gh: 110, kh: 40 },
      { key: 'tap_soft', label: 'Soft Glacial', short: 'Soft Glacial', gh: 32, kh: 20 }
    ];
    var waterPicker = (tac && typeof tac.renderDrawerPicker === 'function')
      ? tac.renderDrawerPicker({
          id: 'bt-step2-water-picker',
          title: 'All ' + allWaterPresets.length + ' Water Profiles',
          ariaLabel: 'Select Brew Water Mineral Profile',
          placeholder: curWaterObj.short || curWaterObj.label,
          searchable: true,
          value: curWaterObj.key,
          options: allWaterPresets.map(function (w) {
            return { value: w.key, label: w.short || w.label, sub: 'GH ' + (w.gh != null ? w.gh : 68) + ' / KH ' + (w.kh != null ? w.kh : 40) + ' ppm' };
          }),
          onChange: function (val) {
            var hitW = allWaterPresets.find(function (w) { return w.key === val; });
            if (hitW) {
              applyBrewWaterSelection(a, hitW);
              haptic('tick');
              rerender();
            }
          }
        })
      : null;

    var gearTabBtns = [];
    var gearPaneFilter = dom('div', { id: 'gtab-pane-filter', hidden: gUi.tab !== 'filter' },
      dom('div', { style: 'display:flex;justify-content:space-between;font-size:12px;font-weight:700;color:var(--ink-sec);margin-bottom:5px' },
        dom('span', { text: 'Filter weave (' + compatFilters.length + ' compatible)' }),
        dom('span', { id: 'filter-speed-lbl', style: 'color:var(--jade)', text: filterSpeedTxt })
      ),
      dom('div', { class: 'bt-m2-stamp-grid-3', style: 'margin-bottom:8px' },
        filterQuick6.map(function (f) {
          var on = curFilterName === f.name;
          return dom('button', {
            type: 'button',
            class: 'ink-stamp',
            'data-fsw': f.name,
            'aria-selected': String(on),
            text: f.name,
            onclick: function () { applyFilterSelection(f.name); }
          });
        })
      ),
      filterPicker ? dom('div', { style: 'margin-bottom:8px' }, filterPicker) : null,
      dom('div', { class: 'walnut-deck bt-m2-gear-ble-plaque' },
        dom('div', { class: 'tnum', style: 'font-size:12px;min-width:0' },
          dom('div', { id: 'ble-lamp-txt', style: 'color:#7CE0B3;font-weight:700', text: (bleStep2.xbloomConnected ? '\u25CF xBloom BLE Connected' : '\u25CF xBloom 0xFFE1 Ready') }),
          bleRpmTxt
        ),
        rpmCycleBtn
      )
    );

    var gearPaneWater = dom('div', { id: 'gtab-pane-water', hidden: gUi.tab !== 'water' },
      dom('div', { class: 'tnum', style: 'display:flex;justify-content:space-between;font-size:12px;font-weight:700;margin-bottom:4px' },
        dom('span', { text: 'Drag SCA mineral map' }),
        waterReadout
      ),
      waterScaSvg,
      dom('div', { class: 'bt-m2-water-presets-4', style: 'margin-bottom:7px' },
        waterPresets4.map(function (wp) {
          var on = curWaterObj.key === wp.key;
          return dom('button', {
            type: 'button',
            class: 'ink-stamp',
            'aria-selected': String(on),
            text: wp.label,
            onclick: function () {
              var foundW = allWaterPresets.find(function (w) { return w.key === wp.key; }) || wp;
              applyBrewWaterSelection(a, foundW);
              haptic('tick');
              saySt(wp.label + ' water profile selected! ' + wp.kh + ' ppm KH protects bright florals.', { speak: true });
              rerender();
            }
          });
        })
      ),
      waterPicker
    );

    function switchGearTab(tab) {
      gUi.tab = tab;
      gearPaneFilter.hidden = (tab !== 'filter');
      gearPaneWater.hidden = (tab !== 'water');
      gearTabBtns.forEach(function (b) { b.setAttribute('aria-selected', String(b.getAttribute('data-gtab') === tab)); });
      haptic('tick');
    }

    stageEl.appendChild(dom('div', { class: 'bt-m2-hangtag-wrap', id: 'bt-step2-filter-water-card' },
      dom('div', { class: 'bt-m2-diecut-tabs', role: 'tablist', 'aria-label': 'Filter and Water Tabs' },
        [
          ['filter', 'Paper & xBloom BLE'],
          ['water', 'Water Minerals (SCA)']
        ].map(function (gt) {
          var b = dom('button', {
            type: 'button',
            role: 'tab',
            class: 'diecut-tab',
            'data-gtab': gt[0],
            'aria-selected': String(gUi.tab === gt[0]),
            text: gt[1],
            onclick: function () { switchGearTab(gt[0]); }
          });
          gearTabBtns.push(b);
          return b;
        })
      ),
      dom('div', { class: 'kraft-tag bt-m2-hangtag-card' },
        dom('div', { class: 'kraft-stitched bt-m2-hangtag-inner' },
          gearPaneFilter,
          gearPaneWater
        )
      )
    ));

    /* ==================== 4. PRIMARY CTA ==================== */
    stageEl.appendChild(dom('div', { id: 'bt-method-build-recipe-cta', style: 'margin-top:auto;padding-top:2px' },
      dom('button', {
        type: 'button',
        class: 'copper-paddle',
        style: 'width:100%;padding:12px 14px;font-size:14.5px',
        text: 'See My Brew Recipe \u2192',
        onclick: function () {
          haptic('snap');
          goBrewStep('brew');
        }
      })
    ));
  }

  /* ==================== 7. SMART MACHINE CONSOLES (PHILIPS 5500, AIDEN, XBLOOM) ==================== */
  function openScienceWhySheet(whyKey) {
    var fk = String(whyKey || 'all').toLowerCase();
    var titles = {
      all:   'Why These Numbers? · Full Brew Science',
      temp:  'Why This Water Temp? · Thermal Physics',
      grind: 'Why This Grind Setting? · Burr & Bed Flow',
      ratio: 'Why This Brew Ratio? · Strength & Yield',
      dose:  'Why This Coffee Dose? · Bed Depth & Batch',
      time:  'Why This Target Time? · Degassing & Pours',
      water: 'Why This Brew Water? · Mineral Chemistry'
    };
    haptic('tick');
    openSheet('recipe-science-why', { focus: fk }, { title: titles[fk] || titles.all, detent: 'full' });
  }

  function makeWhyPill(whyKey, labelTxt, opts) {
    opts = opts || {};
    var fk = String(whyKey || 'all').toLowerCase();
    return dom('button', {
      type: 'button',
      class: 'bt-spec-why-pill no-print' + (opts.dark ? ' is-dark-surface' : ''),
      'data-science-why': fk,
      'aria-label': 'Show brew science for ' + fk,
      onclick: function (ev) {
        if (ev && typeof ev.stopPropagation === 'function') ev.stopPropagation();
        if (ev && typeof ev.preventDefault === 'function') ev.preventDefault();
        openScienceWhySheet(fk);
      }
    }, dom('span', { text: labelTxt || '? Why' }));
  }

  var PHILIPS_FRONT_7_SET = {
    espresso: 1,
    coffee: 1,
    americano: 1,
    cappuccino: 1,
    latte: 1,
    icedcoffee: 1,
    icedlatte: 1
  };

  var PHILIPS_22_ROSTER = [
    { v: 'espresso',       label: 'Espresso',          panel: 'front', coffee: [25, 40, 70],   milk: null,            water: null,            order: 'coffee', extraOk: true,  twoXOk: true,  iced: false },
    { v: 'coffee',         label: 'Coffee',            panel: 'front', coffee: [80, 120, 200], milk: null,            water: null,            order: 'coffee', extraOk: true,  twoXOk: true,  iced: false },
    { v: 'americano',      label: 'Americano',         panel: 'front', coffee: [30, 40, 50],   milk: null,            water: [70, 110, 190],  order: 'coffee', extraOk: true,  twoXOk: false, iced: false },
    { v: 'cappuccino',     label: 'Cappuccino',        panel: 'front', coffee: [30, 40, 60],   milk: [80, 120, 160],  water: null,            order: 'milk',   extraOk: true,  twoXOk: false, iced: false },
    { v: 'latte',          label: 'Latte Macchiato',   panel: 'front', coffee: [30, 40, 60],   milk: [140, 200, 260], water: null,            order: 'milk',   extraOk: true,  twoXOk: false, iced: false },
    { v: 'icedcoffee',     label: 'Iced Coffee',       panel: 'front', coffee: [80, 120, 160], milk: null,            water: null,            order: 'coffee', extraOk: true,  twoXOk: false, iced: true, iceG: 120 },
    { v: 'icedlatte',      label: 'Iced Latte',        panel: 'front', coffee: [30, 40, 55],   milk: [100, 140, 180], water: null,            order: 'milk',   extraOk: true,  twoXOk: false, iced: true, iceG: 150 },
    { v: 'ristretto',      label: 'Ristretto',         panel: 'more',  coffee: [15, 25, 35],   milk: null,            water: null,            order: 'coffee', extraOk: false, twoXOk: true,  iced: false },
    { v: 'lungo',          label: 'Espresso Lungo',    panel: 'more',  coffee: [55, 80, 110],  milk: null,            water: null,            order: 'coffee', extraOk: true,  twoXOk: true,  iced: false },
    { v: 'crema',          label: 'Caffe Crema',       panel: 'more',  coffee: [90, 130, 190], milk: null,            water: null,            order: 'coffee', extraOk: true,  twoXOk: true,  iced: false },
    { v: 'travelmug',      label: 'Travel Mug',        panel: 'more',  coffee: [240, 240, 360],milk: null,            water: null,            order: 'coffee', extraOk: true,  twoXOk: false, iced: false },
    { v: 'caffelatte',     label: 'Caffe Latte',       panel: 'more',  coffee: [30, 45, 65],   milk: [130, 180, 240], water: null,            order: 'coffee', extraOk: true,  twoXOk: false, iced: false },
    { v: 'flatwhite',      label: 'Flat White',        panel: 'more',  coffee: [40, 55, 70],   milk: [75, 100, 135],  water: null,            order: 'milk',   extraOk: true,  twoXOk: false, iced: false },
    { v: 'aulait',         label: 'Cafe au Lait',      panel: 'more',  coffee: [80, 110, 140], milk: [80, 110, 150],  water: null,            order: 'coffee', extraOk: true,  twoXOk: false, iced: false },
    { v: 'icedespresso',   label: 'Iced Espresso',     panel: 'more',  coffee: [25, 40, 55],   milk: null,            water: null,            order: 'coffee', extraOk: true,  twoXOk: false, iced: true, iceG: 80 },
    { v: 'icedamericano',  label: 'Iced Americano',    panel: 'more',  coffee: [30, 40, 50],   milk: null,            water: [70, 100, 140],  order: 'coffee', extraOk: true,  twoXOk: false, iced: true, iceG: 130 },
    { v: 'icedcrema',      label: 'Iced Caffe Crema',  panel: 'more',  coffee: [80, 110, 150], milk: null,            water: null,            order: 'coffee', extraOk: true,  twoXOk: false, iced: true, iceG: 120 },
    { v: 'icedcappuccino', label: 'Iced Cappuccino',   panel: 'more',  coffee: [30, 40, 55],   milk: [70, 95, 130],   water: null,            order: 'milk',   extraOk: true,  twoXOk: false, iced: true, iceG: 140 },
    { v: 'icedcaffelatte', label: 'Iced Caffe Latte',  panel: 'more',  coffee: [30, 40, 55],   milk: [110, 150, 190], water: null,            order: 'coffee', extraOk: true,  twoXOk: false, iced: true, iceG: 150 },
    { v: 'icedaulait',     label: 'Iced Cafe au Lait', panel: 'more',  coffee: [75, 100, 130], milk: [75, 100, 130],  water: null,            order: 'coffee', extraOk: true,  twoXOk: false, iced: true, iceG: 150 },
    { v: 'hotwater',       label: 'Hot Water',         panel: 'more',  coffee: null,           milk: null,            water: [100, 180, 280], order: 'water',  extraOk: false, twoXOk: false, iced: false },
    { v: 'froth',          label: 'Milk Foam',         panel: 'more',  coffee: null,           milk: [80, 120, 180],  water: null,            order: 'milk',   extraOk: false, twoXOk: false, iced: false }
  ];

  var SAS_DOSE = { 1: 7.0, 2: 8.2, 3: 9.3, 4: 10.4, 5: 11.2 };
  var PHILIPS_TEMP_STEPS_3 = [
    { step: 1, label: 'Low 190 \u00B0F',  tempC: 88, tempF: 190 },
    { step: 2, label: 'Med 196 \u00B0F',  tempC: 91, tempF: 196 },
    { step: 3, label: 'High 199 \u00B0F', tempC: 93, tempF: 199 }
  ];

  function getPhilipsRoster() {
    var inn = (typeof window !== 'undefined' && window.BTInnovate) ? window.BTInnovate : null;
    if (inn && Array.isArray(inn.PHILIPS_DRINKS) && inn.PHILIPS_DRINKS.length >= 22) {
      return inn.PHILIPS_DRINKS.map(function (d) {
        var vk = d.v || d.key;
        var fb = PHILIPS_22_ROSTER.find(function (x) { return x.v === vk; }) || {};
        return Object.assign({}, fb, d, {
          v: vk,
          label: d.label || d.name || fb.label,
          panel: PHILIPS_FRONT_7_SET[vk] ? 'front' : 'more',
          water: vk === 'travelmug' ? [0, 0] : d.water,
          waterBarsMl: vk === 'travelmug' ? null : d.waterBarsMl,
          extraOk: d.supportsExtra != null ? !!d.supportsExtra : !!fb.extraOk,
          twoXOk: d.twoXOk != null ? !!d.twoXOk : !!fb.twoXOk,
          iced: d.iced != null ? !!d.iced : !!fb.iced
        });
      });
    }
    return PHILIPS_22_ROSTER.slice();
  }

  function interpBarMl(arr, bar) {
    if (!Array.isArray(arr) || !arr.length) return 0;
    if (arr.length >= 5) return Math.round(+arr[Math.max(0, Math.min(4, bar - 1))] || 0);
    var lo = +arr[0] || 30, mid = +arr[1] || lo, hi = +arr[2] || mid;
    var b = Math.max(1, Math.min(5, Math.round(+bar || 3)));
    return b <= 3 ? Math.round(lo + ((b - 1) / 2) * (mid - lo)) : Math.round(mid + ((b - 3) / 2) * (hi - mid));
  }

  /* Mutates a.brew.machine IN-PLACE so captured ph references never detach across computePhilipsSnap / repaint */
  function ensurePhilipsObj(a) {
    a.brew = a.brew || {};
    a.prefs = a.prefs || {};
    a.prefs.philipsProfiles = a.prefs.philipsProfiles || {};
    if (!a.brew.machine || typeof a.brew.machine !== 'object') {
      a.brew.machine = {};
    }
    var ph = a.brew.machine;
    var rawDrink = ph.drink || ph.drinkKey || 'cappuccino';
    ph.profile = ph.profile || 'blue';
    ph.panelTab = (ph.panelTab === 'front' || ph.panelTab === 'more' || ph.panelTab === 'all') ? ph.panelTab : 'front';
    ph.drink = rawDrink;
    ph.drinkKey = rawDrink;
    ph.strength = ph.strength != null ? Math.max(1, Math.min(5, Math.round(+ph.strength))) : 4;
    ph.scoopMode = !!ph.scoopMode;
    ph.extra = !!ph.extra;
    ph.twoX = !!ph.twoX;
    ph.coffeeBar = ph.coffeeBar != null ? Math.max(1, Math.min(5, Math.round(+ph.coffeeBar))) : 3;
    ph.waterBar = ph.waterBar != null ? Math.max(1, Math.min(5, Math.round(+ph.waterBar))) : 3;
    ph.milkBar = ph.milkBar != null ? Math.max(1, Math.min(5, Math.round(+ph.milkBar))) : 3;
    ph.travelSizeMl = ph.travelSizeMl === 360 ? 360 : 240;
    ph.milkType = ph.milkType || 'whole';
    ph.globalTemp = (ph.globalTemp === 1 || ph.globalTemp === 2 || ph.globalTemp === 3) ? +ph.globalTemp : 2;
    ph.hopperStep = ph.hopperStep != null ? Math.max(1, Math.min(12, Math.round(+ph.hopperStep))) : 4;
    ph.sasRemaining = ph.sasRemaining != null ? +ph.sasRemaining : 0;
    ph.aquaCleanCupsUsed = ph.aquaCleanCupsUsed != null ? +ph.aquaCleanCupsUsed : 140;

    var roster = getPhilipsRoster();
    var d = roster.find(function (x) { return x.v === ph.drink; }) || roster[0];
    ph.drink = d.v;
    ph.drinkKey = d.v;
    if (!d.coffee) { ph.scoopMode = false; ph.extra = false; ph.twoX = false; }
    if (ph.scoopMode) { ph.extra = false; ph.twoX = false; }
    if (!d.twoXOk) ph.twoX = false;
    var extraAllowed = !!(d.extraOk && !ph.scoopMode && !ph.twoX);
    if (!extraAllowed) ph.extra = false;
    if (ph.extra) { ph.strength = 5; ph.twoX = false; }
    return { ph: ph, drink: d, extraAllowed: extraAllowed, twoXAllowed: !!(d.twoXOk && !ph.scoopMode && !ph.extra) };
  }

  function computePhilipsSnap(a) {
    var ctx = ensurePhilipsObj(a);
    var ph = ctx.ph, d = ctx.drink;
    var inn = (typeof window !== 'undefined' && window.BTInnovate) ? window.BTInnovate : null;
    var calMemo = (a.prefs.philipsProfiles[ph.profile] && a.prefs.philipsProfiles[ph.profile][d.v]) || {};
    var snap = (inn && typeof inn.snapshotMachine === 'function')
      ? inn.snapshotMachine('philips5500', Object.assign({}, ph, {
          drinkId: d.v,
          profileId: ph.profile,
          aromaLevel: ph.strength,
          coffeeLevel: ph.coffeeBar,
          waterLevel: ph.waterBar,
          milkLevel: ph.milkBar,
          tempLevel: ph.globalTemp,
          grinderStep: ph.hopperStep
        }), a.coffee)
      : null;
    var mult = ph.twoX ? 2 : 1;
    var singleDose = snap && snap.doseG != null ? (snap.doseG / mult) : (!d.coffee ? 0 : ph.scoopMode ? 8.5 : (SAS_DOSE[ph.strength] || 9.3) + (ph.extra ? 7.4 : 0));
    var doseG = Math.round(singleDose * mult * 10) / 10;
    var cMl = calMemo.coffeeMl != null ? (calMemo.coffeeMl * mult) : (snap ? snap.coffeeMl : ((d.v === 'travelmug' ? (ph.travelSizeMl + (ph.extra ? 20 : 0)) : (d.coffee ? interpBarMl(d.coffeeBarsMl || d.coffee, ph.coffeeBar) : 0) + (ph.extra ? 25 : 0)) * mult));
    var wMl = calMemo.waterMl != null ? (calMemo.waterMl * mult) : (snap ? snap.waterMl : ((d.v === 'travelmug' ? 0 : (d.water ? interpBarMl(d.waterBarsMl || d.water, ph.waterBar) : 0)) * mult));
    var mMl = calMemo.milkMl != null ? (calMemo.milkMl * mult) : (snap ? snap.milkMl : ((d.milk ? interpBarMl(d.milkBarsMl || d.milk, ph.milkBar) : 0) * mult));
    var brewWaterMl = cMl + wMl;
    var totalMl = brewWaterMl + mMl;
    var tempC = snap ? snap.tempC : (d.iced ? 78 : (ph.globalTemp === 1 ? 88 : ph.globalTemp === 2 ? 91 : 93));
    var grindUm = snap && snap.grindUm > 0 ? snap.grindUm : (230 + (ph.hopperStep - 1) * 20);

    a.brew.dose = doseG;
    a.brew.water = brewWaterMl || totalMl || 120;
    a.brew.milkMl = mMl;
    a.brew.ratio = doseG > 0 ? Math.round((brewWaterMl / doseG) * 10) / 10 : 0;
    a.brew.tempC = tempC;
    a.brew.tempF = Math.round(tempC * 9 / 5 + 32);
    a.brew.grindUm = grindUm;
    a.brew.grind_um = grindUm;
    a.brew.grind_setting = 'Ceramic ' + ph.hopperStep + '/12';

    return {
      drink: d,
      doseG: doseG,
      coffeeMl: cMl,
      waterMl: wMl,
      milkMl: mMl,
      totalMl: totalMl,
      tempC: tempC,
      tempF: Math.round(tempC * 9 / 5 + 32),
      grindUm: grindUm,
      timeS: snap && snap.timeS ? snap.timeS : (d.iced ? 42 : 30)
    };
  }

  function buildPhilips5500ConsoleCard(a, onChangeUpdate) {
    var sh = (typeof getShell === 'function') ? getShell() : ((typeof window !== 'undefined' && window.BTShell) ? window.BTShell : null);
    var wrap = dom('section', { class: 'bt-ph5500-console', id: 'bt-philips5500-mirror' });

    function repaint() {
      wrap.textContent = '';
      var ctx = ensurePhilipsObj(a);
      var ph = ctx.ph, d = ctx.drink;
      var roster = getPhilipsRoster();
      var snap = computePhilipsSnap(a);
      var profStore = (a.prefs.philipsProfiles[ph.profile] = a.prefs.philipsProfiles[ph.profile] || {});
      var drinkCal = (profStore[d.v] = profStore[d.v] || {});

      /* 1. Bezel Top: Profiles + SilentBrew · QuickStart + AquaClean Status */
      var aqPct = Math.max(0, Math.min(100, Math.round(((5000 - (ph.aquaCleanCupsUsed || 140)) / 5000) * 100)));
      wrap.appendChild(dom('div', { class: 'bt-ph-bezel-top' },
        dom('div', { class: 'bt-card-title-wrap' },
          brewerIco('philips5500', 22),
          dom('div', null,
            dom('div', { style: 'display:flex;align-items:center;gap:8px;flex-wrap:wrap' },
              dom('h3', { style: 'font-size:1.05rem', text: 'Philips 5500 LatteGo Bezel Console' }),
              (sh && typeof sh.buildFieldHelpButton === 'function') ? sh.buildFieldHelpButton('philips_console', { label: 'Philips Guide?' }) : null
            ),
            dom('span', { style: 'font-size:0.75rem;color:#C8B7A6', text: 'SilentBrew · QuickStart · 7 Front + 15 More Drinks · AquaClean ' + aqPct + '%' })
          )
        ),
        dom('div', { class: 'bt-ph-profile-bar', role: 'radiogroup', 'aria-label': 'Philips User Profile' },
          [
            ['blue', 'Blue', '#38BDF8'],
            ['green', 'Green', '#34D399'],
            ['yellow', 'Yellow', '#FBBF24'],
            ['pink', 'Pink', '#F472B6'],
            ['guest', 'Guest', '#D0C0B2']
          ].map(function (pf) {
            return dom('button', {
              type: 'button',
              class: 'bt-ph-profile-btn',
              'data-ph-profile': pf[0],
              style: '--ph-ring-col:' + pf[2],
              'aria-pressed': String(ph.profile === pf[0]),
              onclick: function () { ph.profile = pf[0]; haptic('tick'); saveDraft(); repaint(); if (onChangeUpdate) onChangeUpdate(); }
            }, dom('span', { class: 'bt-ph-ring-dot', style: '--ph-ring-col:' + pf[2] }), dom('span', { text: pf[1] }));
          })
        )
      ));

      /* 2. Top 3 Bean-Matched Drinks (distinct unclipped 1-line reasons) */
      var PHILIPS_DRINK_WHY = {
        espresso:       'Concentrated crema & syrupy sweetness at Aroma Bar 4.',
        coffee:         'Smooth everyday mug balance with clean aromatic finish.',
        americano:      'Hot-water bypass opens up floral & bright fruit clarity.',
        cappuccino:     'Rich espresso cuts cleanly through airy LatteGo foam.',
        latte:          'Layered steamed milk softens roast notes into caramel.',
        flatwhite:      'Velvety double-shot body under silky LatteGo microfoam.',
        caffelatte:     'Creamy milk-forward sweetness with gentle coffee snap.',
        ristretto:      'Short, sweet early cut avoids late dry bitterness.',
        lungo:          'Longer pull unlocks toasted cocoa and nutty depth.',
        crema:          'Full European cup with plush golden crema cap.',
        aulait:         'Equal coffee and warm milk for mellow morning comfort.',
        travelmug:      'Full travel-tumbler pour calibrated for steady warmth.',
        icedcoffee:     '169 \u00B0F cool pulse locks sweetness over ice without bite.',
        icedlatte:      'Chilled milk + cool-pulse shot keeps caramel notes crisp.',
        icedamericano:  'Crisp bypass over ice highlights sparkling citrus notes.',
        icedespresso:   'Concentrated chilled shot with bright aromatic lift.',
        icedcappuccino: 'Velvety foam crown over brisk iced espresso.',
        icedcaffelatte: 'Refreshing milk-forward iced cup with smooth finish.',
        icedcrema:      'Smooth chilled long coffee with soft aromatic body.',
        icedaulait:     'Balanced iced coffee & milk with zero harshness.'
      };
      var topRecs = [];
      if (typeof window !== 'undefined' && window.BTInnovate && typeof window.BTInnovate.philipsRecs === 'function') {
        try { topRecs = window.BTInnovate.philipsRecs(a.coffee, 'any').slice(0, 3); } catch (_) {}
      }
      if (!topRecs.length) {
        var isLight = /ultra|light/i.test(String((a.coffee && a.coffee.roast) || ''));
        topRecs = isLight
          ? [{ v: 'americano', label: 'Americano' }, { v: 'flatwhite', label: 'Flat White' }, { v: 'icedlatte', label: 'Iced Latte' }]
          : [{ v: 'cappuccino', label: 'Cappuccino' }, { v: 'espresso', label: 'Espresso' }, { v: 'flatwhite', label: 'Flat White' }];
      }
      var usedReasons = Object.create(null);
      wrap.appendChild(dom('div', null,
        dom('div', { style: 'font-size:0.7rem;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;color:#FAD398;margin-bottom:5px', text: 'Top 3 Bean-Matched Drinks' }),
        dom('div', { class: 'bt-ph-recs-row' },
          topRecs.map(function (rc) {
            var dk = rc.v || (rc.drink && rc.drink.v) || 'espresso';
            var dlbl = rc.label || (rc.drink && rc.drink.label) || dk;
            var rawWhy = String(rc.why || rc.reason || '').trim();
            var dwhy = (!rawWhy || usedReasons[rawWhy] || rawWhy.length > 68)
              ? (PHILIPS_DRINK_WHY[dk] || 'Tailored to your bean roast & solubility.')
              : rawWhy;
            usedReasons[rawWhy || dwhy] = 1;
            usedReasons[dwhy] = 1;
            return dom('button', {
              type: 'button',
              class: 'bt-ph-rec-card',
              'data-ph-rec-drink': dk,
              onclick: function () {
                ph.drink = dk;
                ph.drinkKey = dk;
                var hit = roster.find(function (x) { return x.v === dk; });
                if (hit) ph.panelTab = hit.panel;
                haptic('snap'); saveDraft(); repaint(); if (onChangeUpdate) onChangeUpdate();
              }
            },
              dom('b', { style: 'font-size:0.8rem;color:#FFFDF9', text: dlbl + ' \u2192' }),
              dom('span', { class: 'bt-ph-rec-why', text: dwhy })
            );
          })
        )
      ));

      /* 3. Panel Switcher: 7 Front Direct Drinks | More Drinks (15) | All 22 + 2x Toggle */
      wrap.appendChild(dom('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap' },
        dom('div', { class: 'bt-pill-row' },
          [
            ['front', 'Front Direct (7)'],
            ['more', 'More Drinks (15)'],
            ['all', 'All 22 Drinks']
          ].map(function (tb) {
            return dom('button', {
              type: 'button',
              class: 'bt-ph-interlock-btn',
              'data-ph-panel': tb[0],
              'aria-pressed': String(ph.panelTab === tb[0]),
              text: tb[1],
              onclick: function () { ph.panelTab = tb[0]; haptic('tick'); saveDraft(); repaint(); }
            });
          })
        ),
        dom('button', {
          type: 'button',
          class: 'bt-ph-interlock-btn',
          disabled: !ctx.twoXAllowed,
          'aria-pressed': String(ph.twoX),
          text: ph.twoX ? '2x Twin Cup ON' : '1x / 2x Cup',
          onclick: function () {
            if (!ctx.twoXAllowed) return;
            ph.twoX = !ph.twoX; haptic('tick'); saveDraft(); repaint(); if (onChangeUpdate) onChangeUpdate();
          }
        })
      ));

      var shownDrinks = roster.filter(function (dr) { return ph.panelTab === 'all' || dr.panel === ph.panelTab; });
      wrap.appendChild(dom('div', { class: 'bt-ph-drink-grid', role: 'radiogroup', 'aria-label': 'Philips 5500 Drinks' },
        shownDrinks.map(function (dr) {
          var isDrActive = ph.drink === dr.v;
          return dom('button', {
            type: 'button',
            class: 'bt-ph-drink-tile' + (isDrActive ? ' is-active' : ''),
            'data-ph-drink': dr.v,
            'aria-pressed': String(isDrActive),
            onclick: function () {
              ph.drink = dr.v;
              ph.drinkKey = dr.v;
              haptic('snap');
              saveDraft();
              repaint();
              if (onChangeUpdate) onChangeUpdate();
            }
          },
            ico(dr.iced ? 'cryo-snowflake' : dr.milk ? 'lattego-carafe' : 'cafe-cup', 18),
            dom('span', { text: dr.label })
          );
        })
      ));

      /* 3B. 3-Step Global Menu Temperature (Low 190 °F · Med 196 °F · High 199 °F, or Auto Cool Pulse ~169 °F on Iced) */
      wrap.appendChild(dom('div', { class: 'bt-ph-temp-box', 'data-ph-temp-selector': '1' },
        dom('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap' },
          dom('div', { style: 'display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap' },
            dom('b', { style: 'font-size:0.75rem;text-transform:uppercase;letter-spacing:0.05em;color:#FAD398', text: 'Menu Temp (Low 190 \u00B0F · Med 196 \u00B0F · High 199 \u00B0F)' }),
            makeWhyPill('temp', '? Why', { dark: true })
          ),
          d.iced
            ? dom('span', { class: 'bt-ph-iced-badge', text: 'Auto Cool Pulse (~169 \u00B0F)' })
            : dom('span', { class: 'bt-num', style: 'font-size:0.75rem;color:#E8DDD2;font-weight:700', text: 'Active: ' + snap.tempF + ' \u00B0F' })
        ),
        dom('div', { class: 'bt-ph-temp-grid', role: 'radiogroup', 'aria-label': 'Philips 5500 Menu Temperature' },
          PHILIPS_TEMP_STEPS_3.map(function (ts) {
            var activeT = !d.iced && ph.globalTemp === ts.step;
            return dom('button', {
              type: 'button',
              class: 'bt-ph-interlock-btn',
              'data-ph-temp-step': String(ts.step),
              disabled: !!d.iced,
              style: d.iced ? 'opacity:0.5' : '',
              'aria-pressed': String(activeT),
              text: ts.label,
              onclick: function () {
                if (d.iced) return;
                ph.globalTemp = ts.step;
                haptic('tick');
                saveDraft();
                repaint();
                if (onChangeUpdate) onChangeUpdate();
              }
            });
          })
        )
      ));

      /* 4. Visual 5-Step LED Columns (Aroma Bean / Coffee Volume / Water / Milk) */
      function makeLedCol(title, val, isMilk, rangeArr, onPick, extraTop, extraBot) {
        var stack = dom('div', { class: 'bt-ph-led-stack' });
        for (var b = 1; b <= 5; b++) {
          (function (bn) {
            var lit = val > 0 && bn <= val;
            var rightTxt = rangeArr ? ('~' + interpBarMl(rangeArr, bn) + ' mL') : ('~' + SAS_DOSE[bn] + ' g');
            stack.appendChild(dom('button', {
              type: 'button',
              class: 'bt-ph-led-seg' + (isMilk ? ' is-milk' : '') + (lit ? ' is-lit' : ''),
              'aria-pressed': String(val === bn),
              onclick: function () { onPick(bn); }
            }, dom('span', { text: 'Bar ' + bn }), dom('span', { text: rightTxt })));
          })(b);
        }
        return dom('div', { class: 'bt-ph-slider-col' },
          dom('div', { style: 'font-size:0.75rem;font-weight:800;text-transform:uppercase;color:#D6C7B9', text: title }),
          extraTop,
          stack,
          extraBot
        );
      }

      var deck = dom('div', { class: 'bt-ph-sliders-deck' });
      if (d.coffee) {
        deck.appendChild(makeLedCol(
          'Aroma Bean (1–5)',
          ph.scoopMode ? 0 : ph.strength,
          false,
          null,
          function (b) { ph.scoopMode = false; if (b < 5) ph.extra = false; ph.strength = b; haptic('tick'); saveDraft(); repaint(); if (onChangeUpdate) onChangeUpdate(); },
          dom('button', {
            type: 'button',
            class: 'bt-ph-interlock-btn',
            disabled: !ctx.extraAllowed,
            'aria-pressed': String(ph.extra),
            text: ph.extra ? 'ExtraShot ON (+25mL)' : '+ ExtraShot (Bar 5+)',
            onclick: function () { if (!ctx.extraAllowed) return; ph.extra = !ph.extra; if (ph.extra) ph.strength = 5; haptic('snap'); saveDraft(); repaint(); if (onChangeUpdate) onChangeUpdate(); }
          }),
          dom('button', {
            type: 'button',
            class: 'bt-ph-interlock-btn',
            'aria-pressed': String(ph.scoopMode),
            text: ph.scoopMode ? 'Pre-Ground Scoop ON' : 'Pre-Ground Scoop',
            onclick: function () { ph.scoopMode = !ph.scoopMode; haptic('tick'); saveDraft(); repaint(); if (onChangeUpdate) onChangeUpdate(); }
          })
        ));
      }

      if (d.v === 'travelmug') {
        deck.appendChild(dom('div', { class: 'bt-ph-slider-col' },
          dom('div', { style: 'font-size:0.75rem;font-weight:800;text-transform:uppercase;color:#D6C7B9', text: 'Travel Mug Volume' }),
          [240, 360].map(function (sz) {
            return dom('button', {
              type: 'button',
              class: 'bt-ph-led-seg' + (ph.travelSizeMl === sz ? ' is-lit' : ''),
              'aria-pressed': String(ph.travelSizeMl === sz),
              onclick: function () { ph.travelSizeMl = sz; haptic('tick'); saveDraft(); repaint(); if (onChangeUpdate) onChangeUpdate(); }
            }, dom('span', { text: sz === 240 ? '8 oz Mug' : '12 oz Mug' }), dom('span', { text: sz + ' mL' }));
          })
        ));
      } else if (d.coffee) {
        deck.appendChild(makeLedCol(
          'Coffee Volume (1–5)',
          ph.coffeeBar,
          false,
          d.coffeeBarsMl || d.coffee,
          function (b) { ph.coffeeBar = b; delete drinkCal.coffeeMl; haptic('tick'); saveDraft(); repaint(); if (onChangeUpdate) onChangeUpdate(); },
          null,
          null
        ));
      }

      if (d.water) {
        deck.appendChild(makeLedCol(
          'Hot Water (1–5)',
          ph.waterBar,
          false,
          d.waterBarsMl || d.water,
          function (b) { ph.waterBar = b; delete drinkCal.waterMl; haptic('tick'); saveDraft(); repaint(); if (onChangeUpdate) onChangeUpdate(); },
          null,
          null
        ));
      }

      if (d.milk) {
        deck.appendChild(makeLedCol(
          'LatteGo Milk (1–5)',
          ph.milkBar,
          true,
          d.milkBarsMl || d.milk,
          function (b) { ph.milkBar = b; delete drinkCal.milkMl; haptic('tick'); saveDraft(); repaint(); if (onChangeUpdate) onChangeUpdate(); },
          null,
          null
        ));
      }
      wrap.appendChild(deck);

      /* 5. LatteGo 3.09x Lactose-Free Foam Hint & Venturi Iced Notice */
      if (d.milk) {
        wrap.appendChild(dom('div', { class: 'bt-ph-hopper-lock', style: 'background:rgba(92,212,156,0.09);border-color:rgba(92,212,156,0.34)' },
          dom('div', { style: 'font-size:0.78rem;font-weight:800;color:#8DF0C0', text: 'LatteGo Foam Science: Lactose-Free 3.09x Natural Sweetness' }),
          dom('p', {
            style: 'font-size:0.75rem;color:#E8DDD2;margin:0;line-height:1.38',
            text: 'Chilled 39 \u00B0F lactose-free dairy splits lactose into glucose + galactose for 3.09x natural sweetness with 0 g added syrup and dense LatteGo microfoam.' +
              (d.iced ? ' On Iced Milk drinks, Steam-Venturi dispenses warm froth onto ~150 g ice (or pour 39 \u00B0F milk over ice + pull Iced Espresso).' : '')
          })
        ));
      }

      /* 6. 4-Cup Size SVG Comparison + Volume Bar Calibration */
      var cupSizes4 = [
        { k: 'S', lbl: 'Espresso (80mL)', cap: 80 },
        { k: 'M', lbl: 'Mug (200mL)', cap: 200 },
        { k: 'L', lbl: 'Latte Glass (320mL)', cap: 320 },
        { k: 'XL', lbl: 'Travel (380mL)', cap: 380 }
      ];
      var bestCupIdx = cupSizes4.findIndex(function (c) { return c.cap >= snap.totalMl + (d.iced ? 90 : 15); });
      if (bestCupIdx < 0) bestCupIdx = 3;

      var calInput = dom('input', {
        type: 'number',
        class: 'bt-input-v62',
        style: 'max-width:128px;min-height:40px;background:rgba(255,255,255,0.09);color:#FFFDF9;border-color:rgba(247,240,232,0.24)',
        placeholder: String(snap.totalMl) + ' mL',
        'aria-label': 'Calibrate measured cup volume in mL'
      });

      wrap.appendChild(dom('div', { style: 'padding:11px 12px;border-radius:14px;background:rgba(255,255,255,0.05);display:flex;flex-direction:column;gap:8px' },
        dom('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap' },
          dom('b', { style: 'font-size:0.78rem;color:#FAD398', text: '4-Cup Vessel Fit & Volume Calibration (~' + snap.totalMl + ' mL)' }),
          dom('span', { class: 'bt-num', style: 'font-size:0.75rem;color:#D6C7B9', text: 'Use ' + cupSizes4[bestCupIdx].lbl })
        ),
        dom('div', { style: 'display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;align-items:end' },
          cupSizes4.map(function (cs, idx) {
            var activeCup = idx === bestCupIdx;
            var hPx = 26 + idx * 10;
            return dom('div', {
              style: 'padding:6px;border-radius:10px;text-align:center;border:1px solid ' + (activeCup ? '#FAD398' : 'rgba(255,255,255,0.12)') + ';background:' + (activeCup ? 'rgba(232,132,74,0.20)' : 'transparent')
            },
              dom('div', { style: 'width:26px;height:' + hPx + 'px;margin:0 auto 4px;border-radius:3px 3px 7px 7px;border:1.5px solid #EFE5DA;background:rgba(168,86,38,0.55)' }),
              dom('b', { style: 'display:block;font-size:0.75rem;color:#FFFDF9', text: cs.k }),
              dom('span', { style: 'font-size:0.75rem;color:#C8B7A6', text: cs.cap + 'mL' })
            );
          })
        ),
        dom('div', { style: 'display:flex;align-items:center;gap:8px;flex-wrap:wrap' },
          calInput,
          dom('button', {
            type: 'button',
            class: 'bt-ph-interlock-btn',
            text: 'Save Calibrated mL',
            onclick: function () {
              var v = parseFloat(calInput.value);
              if (v >= 15 && v <= 600) {
                var calMult = ph.twoX ? 2 : 1;
                var singleMeas = v / calMult;
                var extraSub = ph.extra ? 25 : 0;
                if (d.milk) {
                  var singleCoffee = snap.coffeeMl / calMult;
                  drinkCal.milkMl = Math.max(20, Math.round(singleMeas - singleCoffee));
                } else if (d.coffee && d.water) {
                  /* Americano / bypass drinks: calibrate bypass water without double-counting espresso shot */
                  var singleShot = snap.coffeeMl / calMult;
                  drinkCal.waterMl = Math.max(20, Math.round(singleMeas - singleShot));
                } else if (d.coffee) {
                  drinkCal.coffeeMl = Math.max(15, Math.round(singleMeas - extraSub));
                } else if (d.water) {
                  drinkCal.waterMl = Math.max(20, Math.round(singleMeas));
                }
                saveDraft();
                showToast('Calibrated ' + d.label + ' (' + ph.profile.toUpperCase() + ') to ' + Math.round(v) + ' mL!');
                repaint();
                if (onChangeUpdate) onChangeUpdate();
              }
            }
          })
        )
      ));

      /* 7. Ceramic Hopper 1–12 Safety Interlock + SAS 4-Shot Counter */
      var sasDots = dom('span', { class: 'bt-ph-sas-dots' });
      for (var s = 0; s < 4; s++) {
        sasDots.appendChild(dom('i', { class: 'bt-ph-sas-dot' + (s >= ph.sasRemaining ? ' is-filled' : '') }));
      }
      wrap.appendChild(dom('div', { class: 'bt-ph-hopper-lock' },
        dom('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap' },
          dom('div', { style: 'display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap' },
            dom('b', { class: 'bt-num', style: 'font-size:0.82rem;color:#FAD398', text: 'Ceramic Burr Step ' + ph.hopperStep + ' of 12 (~' + snap.grindUm + ' µm)' }),
            makeWhyPill('grind', '? Why', { dark: true })
          ),
          dom('div', { style: 'display:flex;gap:6px' },
            dom('button', {
              type: 'button', class: 'bt-ph-interlock-btn', disabled: ph.hopperStep <= 1, text: '-1 Finer',
              onclick: function () { ph.hopperStep = Math.max(1, ph.hopperStep - 1); ph.sasRemaining = 4; haptic('tick'); saveDraft(); repaint(); if (onChangeUpdate) onChangeUpdate(); }
            }),
            dom('button', {
              type: 'button', class: 'bt-ph-interlock-btn', disabled: ph.hopperStep >= 12, text: '+1 Coarser',
              onclick: function () { ph.hopperStep = Math.min(12, ph.hopperStep + 1); ph.sasRemaining = 4; haptic('tick'); saveDraft(); repaint(); if (onChangeUpdate) onChangeUpdate(); }
            })
          )
        ),
        dom('div', { class: 'bt-ph-safety-tag' },
          ico('alert-triangle', 14),
          dom('span', { text: 'ADJUST MAX 1 NOTCH ONLY WHILE CERAMIC GRINDER IS ACTIVELY SPINNING' })
        ),
        dom('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:0.75rem;color:#E8DDD2' },
          dom('span', { text: ph.sasRemaining > 0 ? ('SAS Adapting: ' + ph.sasRemaining + ' shot(s) left to settle dose') : 'SAS Torque Sensor Settled (4/4)' }),
          sasDots
        )
      ));
    }

    repaint();
    return wrap;
  }

  function buildFellowAidenConsoleCard(a, rec, onChangeUpdate) {
    var sh = (typeof getShell === 'function') ? getShell() : ((typeof window !== 'undefined' && window.BTShell) ? window.BTShell : null);
    var inn = (typeof window !== 'undefined' && window.BTInnovate) ? window.BTInnovate : null;
    var card = dom('section', { class: 'bt-card-v6', id: 'bt-aiden-console' });

    function repaint() {
      card.textContent = '';
      var recNow = (typeof runCurrentSynthesis === 'function') ? runCurrentSynthesis(a) : buildRecipe(a);
      var synAiden = (recNow && recNow.aidenProfile) || ((inn && typeof inn.synthesizeAidenProfile === 'function')
        ? inn.synthesizeAidenProfile(a.coffee, {
            doseG: +a.brew.dose || 15,
            ratio: a.brew.ratio,
            waterG: (recNow && recNow.totalWaterG) || a.brew.water,
            hotWaterG: (recNow && recNow.hotPourG > 0) ? recNow.hotPourG : undefined,
            iceG: (recNow && recNow.iceG != null) ? recNow.iceG : undefined,
            d50Um: +a.brew.grindUm || undefined,
            tempC: a.brew.tempC,
            subMode: a.brew.style
          }, null, { style: a.brew.style })
        : null);

      a.brew.aidenCustom = a.brew.aidenCustom || {};
      var ac = a.brew.aidenCustom;
      var waterMl = (synAiden && synAiden.waterMl) || (recNow && recNow.hotPourG) || +a.brew.water || 300;
      var isSingle = waterMl <= 450;
      /* Exact Round-2 Hardware Truth: 1-Dot Green (Single-Serve) vs 3-Dot Blue (Batch) */
      var basketBadgeText = isSingle
        ? '1-Dot Green · Single-Serve Cone (<=450 mL)'
        : '3-Dot Blue · Batch Flat Basket (>450 mL · 62 cm2)';

      var bloomRatio = ac.bloomRatio || (synAiden ? synAiden.bloomRatio : 2.5);
      var bloomTempC = ac.bloomTempC || (synAiden ? synAiden.bloomTemperature : (a.brew.style === 'aiden_samo_bloom' ? 60 : a.brew.tempC));
      var bloomSecs = ac.bloomSecs || (synAiden ? synAiden.bloomDuration : 38);
      var pulseIntervalS = ac.pulseIntervalS || (synAiden ? synAiden.activePulsesInterval : (isSingle ? 22 : 30));
      var pulseTemps = Array.isArray(ac.pulseTemps) && ac.pulseTemps.length
        ? ac.pulseTemps
        : (synAiden && Array.isArray(synAiden.activePulseTemperatures) ? synAiden.activePulseTemperatures.slice() : [95.0, 93.0, 91.0]);

      var knots = [bloomTempC].concat(pulseTemps);
      var W = 380, H = 160, L = 34, R = 358, T = 24, B = 136;
      var stepW = (R - L) / knots.length;
      function yTemp(tc) { return B - ((Math.max(58, Math.min(99, tc)) - 58) / 41) * (B - T); }

      var pathD = '';
      var circleNodes = [];
      knots.forEach(function (tc, idx) {
        var x0 = L + idx * stepW, x1 = x0 + stepW, cx = (x0 + x1) * 0.5, y = yTemp(tc);
        pathD += (idx === 0 ? 'M ' + x0.toFixed(1) + ' ' + y.toFixed(1) : ' L ' + x0.toFixed(1) + ' ' + y.toFixed(1)) + ' L ' + x1.toFixed(1) + ' ' + y.toFixed(1);
        circleNodes.push(
          dom('circle', { cx: cx.toFixed(1), cy: y.toFixed(1), r: '9', fill: '#E8844A', stroke: '#FFFDF9', 'stroke-width': '2.2' }),
          dom('text', { x: cx.toFixed(1), y: (y - 13).toFixed(1), 'text-anchor': 'middle', 'font-size': '9.5', 'font-weight': '800', fill: '#F6EFE6', text: (idx === 0 ? 'Bloom ' : 'P' + idx + ' ') + Math.round(tc * 9 / 5 + 32) + '\u00B0F' })
        );
      });

      var yGridNodes = [96, 80, 62].map(function (tRef) {
        var yr = yTemp(tRef);
        return dom('g', { 'aria-hidden': 'true' },
          dom('line', { x1: String(L), y1: yr.toFixed(1), x2: String(R), y2: yr.toFixed(1), stroke: 'rgba(246,239,230,0.16)', 'stroke-dasharray': '3 3', 'stroke-width': '1' }),
          dom('text', { x: String(L - 4), y: (yr + 3).toFixed(1), 'text-anchor': 'end', 'font-size': '8.5', 'font-weight': '700', fill: 'rgba(246,239,230,0.72)', text: Math.round(tRef * 9 / 5 + 32) + '°' })
        );
      });

      var svgEl = dom('svg', {
        class: 'bt-staircase-svg',
        viewBox: '0 0 ' + W + ' ' + H,
        role: 'img',
        'aria-label': 'Fellow Aiden Per-Pulse Temperature Staircase — tap any pulse column to adjust water temperature'
      },
        yGridNodes,
        dom('path', { d: pathD, fill: 'none', stroke: '#F0A35E', 'stroke-width': '3', 'stroke-linecap': 'round' }),
        circleNodes,
        dom('text', { x: String((L + R) * 0.5), y: String(H - 6), 'text-anchor': 'middle', 'font-size': '8.6', 'font-weight': '700', fill: 'rgba(246,239,230,0.78)', text: 'Tap any pulse bar up/down to set water temp (136\u2013210 \u00B0F)' })
      );

      svgEl.addEventListener('pointerdown', function (ev) {
        var rect = svgEl.getBoundingClientRect ? svgEl.getBoundingClientRect() : null;
        if (!rect || !rect.width || !rect.height) return;
        var svgX = ((ev.clientX - rect.left) / rect.width) * W;
        var svgY = ((ev.clientY - rect.top) / rect.height) * H;
        var plotFracX = Math.max(0, Math.min(0.9999, (svgX - L) / Math.max(1, R - L)));
        var idx = Math.min(knots.length - 1, Math.max(0, Math.floor(plotFracX * knots.length)));
        var uY = 1 - Math.max(0, Math.min(1, (svgY - T) / Math.max(1, B - T)));
        var qT = Math.round((58 + uY * 41) * 2) / 2;
        if (idx === 0) ac.bloomTempC = qT;
        else {
          ac.pulseTemps = pulseTemps.slice();
          ac.pulseTemps[idx - 1] = qT;
          if (idx === 1) {
            a.brew.tempC = qT;
            a.brew.tempF = Math.round(qT * 9 / 5 + 32);
          }
        }
        a.brew.customizedNote = 'Aiden Pulse Staircase';
        haptic('tick'); saveDraft(); repaint(); if (onChangeUpdate) onChangeUpdate();
      });

      card.appendChild(dom('div', { class: 'bt-card-hd' },
        dom('div', { class: 'bt-card-title-wrap' }, brewerIco('aiden', 20), dom('h3', { class: 'bt-card-title', text: 'Fellow Aiden Native Profile' })),
        dom('div', { style: 'display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap' },
          (sh && typeof sh.buildFieldHelpButton === 'function') ? sh.buildFieldHelpButton('aiden_profile', { label: 'Aiden Guide?' }) : null,
          makeWhyPill('all', '? Why Science'),
          dom('span', { class: isSingle ? 'bt-basket-badge-green' : 'bt-basket-badge-blue', text: basketBadgeText })
        )
      ));

      var fmtAidenT = function (cVal) { return Math.round(cVal * 9 / 5 + 32) + ' \u00B0F'; };
      card.appendChild(dom('div', { class: 'bt-recipe-6grid' },
        dom('div', { class: 'bt-spec-tile-v62', style: 'min-height:72px' },
          dom('span', { class: 'bt-spec-head-row' }, dom('span', { class: 'bt-spec-lbl', text: 'Bloom Ratio & Time' }), makeWhyPill('time', '? Why')),
          dom('b', { class: 'bt-spec-primary is-compact', text: '1:' + bloomRatio + ' · ' + bloomSecs + 's' }),
          dom('span', { class: 'bt-spec-sub', text: 'Bloom @ ' + fmtAidenT(bloomTempC) })
        ),
        dom('div', { class: 'bt-spec-tile-v62', style: 'min-height:72px' },
          dom('span', { class: 'bt-spec-head-row' }, dom('span', { class: 'bt-spec-lbl', text: 'Pulses & Interval' }), makeWhyPill('temp', '? Why')),
          dom('b', { class: 'bt-spec-primary is-compact', text: pulseTemps.length + ' Pulses · ' + pulseIntervalS + 's' }),
          dom('span', { class: 'bt-spec-sub', text: pulseTemps.map(function (t) { return fmtAidenT(t); }).join(' \u2192 ') })
        ),
        dom('div', { class: 'bt-spec-tile-v62', style: 'min-height:72px' },
          dom('span', { class: 'bt-spec-head-row' }, dom('span', { class: 'bt-spec-lbl', text: 'Showerhead Selector' }), makeWhyPill('grind', '? Why')),
          dom('b', { class: 'bt-spec-primary is-compact', text: isSingle ? '1-Dot Green' : '3-Dot Blue' }),
          dom('span', { class: 'bt-spec-sub', text: isSingle ? '#2 Cone filter' : 'Flat batch basket paper' })
        )
      ));

      if (synAiden && synAiden.overflowWarning) {
        card.appendChild(dom('div', { style: 'padding:8px 11px;border-radius:11px;background:var(--warn-bg);color:var(--warn);font-size:0.76rem;font-weight:700', text: synAiden.overflowWarning }));
      }

      card.appendChild(dom('div', null, svgEl));
      card.appendChild(dom('div', { class: 'bt-pill-row' },
        dom('button', {
          type: 'button', class: 'bt-chip-v6 bt-chip-soft',
          'aria-pressed': String(a.brew.style === 'aiden_samo_bloom' || bloomTempC === 60),
          text: fmtAidenT(60) + ' Samo Bloom',
          onclick: function () {
            ac.bloomTempC = 60;
            a.brew.style = 'aiden_samo_bloom';
            a.brew.customizedNote = fmtAidenT(60) + ' Samo Bloom';
            haptic('tick');
            saveDraft();
            repaint();
            if (onChangeUpdate) onChangeUpdate();
          }
        }),
        dom('button', {
          type: 'button', class: 'bt-chip-v6 bt-chip-soft',
          text: 'Copy Fellow Profile JSON',
          onclick: function () {
            var mergedAidenJson = Object.assign({}, (synAiden && synAiden.json) ? synAiden.json : { title: 'BT Aiden' }, {
              ratio: a.brew.ratio,
              bloomRatio: bloomRatio,
              bloomDuration: bloomSecs,
              bloomTemperature: bloomTempC,
              ssPulsesInterval: pulseIntervalS,
              batchPulsesInterval: pulseIntervalS,
              ssPulseTemperatures: pulseTemps.slice(),
              batchPulseTemperatures: pulseTemps.slice()
            });
            var jsonOut = JSON.stringify(mergedAidenJson, null, 2);
            copyTextSafe(jsonOut);
            showToast('Copied Fellow Aiden Profile JSON to clipboard!');
          }
        })
      ));
    }

    repaint();
    return card;
  }

  var _activeXBloomBleCleanup = null;

  function buildXBloomConsoleCard(a, rec, onChangeUpdate) {
    if (typeof _activeXBloomBleCleanup === 'function') {
      try { _activeXBloomBleCleanup(); } catch (e) {}
      _activeXBloomBleCleanup = null;
    }
    var sh = (typeof getShell === 'function') ? getShell() : ((typeof window !== 'undefined' && window.BTShell) ? window.BTShell : null);
    var inn = (typeof window !== 'undefined' && window.BTInnovate) ? window.BTInnovate : null;
    var card = dom('section', { class: 'bt-card-v6 bt-espresso-plaque bt-xbloom-cockpit-card', id: 'bt-xbloom-console' });
    var liveBadgeEl = dom('span', { class: 'bt-badge-v62 is-good', id: 'bt-xbloom-live-badge' });
    var connDotEl = dom('span', { style: 'width:9px;height:9px;border-radius:999px;display:inline-block;flex-shrink:0;background:#D48A3B' });
    var connHeadlineEl = dom('strong', { style: 'font-size:0.84rem;color:#FFF6EC;white-space:normal;overflow-wrap:anywhere', text: 'xBloom Bluetooth: Not Connected' });
    var connSubEl = dom('span', { class: 'bt-num', style: 'font-size:0.75rem;color:#E6CCB5;line-height:1.42;white-space:normal;overflow-wrap:anywhere', text: 'Tap Pair xBloom to connect and arm recipes over Bluetooth.' });
    var connDiagBoxEl = dom('div', {
      id: 'bt-xbloom-diag-box',
      style: 'display:none;flex-direction:column;gap:5px;width:100%;max-width:100%;box-sizing:border-box;padding:8px 10px;border-radius:9px;background:rgba(232,121,49,0.14);border:1px solid rgba(232,121,49,0.42);white-space:normal;overflow-wrap:anywhere'
    });
    var connDiagMsgEl = dom('span', {
      id: 'bt-xbloom-diag-msg',
      class: 'bt-num',
      style: 'font-size:0.75rem;color:#FFEAD5;line-height:1.42;font-weight:700;white-space:normal;overflow-wrap:anywhere'
    });
    var connDiagTraceEl = dom('span', {
      id: 'bt-xbloom-diag-trace',
      class: 'bt-num',
      style: 'display:none;font-size:0.72rem;color:#D8BEA6;line-height:1.36;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;white-space:normal;overflow-wrap:anywhere'
    });
    function copyXBloomDiagSnapshot() {
      var bleRefC = (typeof window !== 'undefined' && window.BTBle) ? window.BTBle : null;
      var stC = (bleRefC && typeof bleRefC.getState === 'function') ? (bleRefC.getState() || {}) : {};
      var capC = (bleRefC && typeof bleRefC.capabilities === 'function') ? (bleRefC.capabilities() || {}) : {};
      var bldId = (typeof _getLocalBuildId === 'function' && _getLocalBuildId()) || 'dev';
      var logTxt = [
        'BeanTelligence v8.1.7 (' + bldId + ') xBloom BLE Diagnostics',
        'platform=' + (capC.platformLabel || 'unknown') + ' supported=' + !!capC.supported + ' ua=' + (capC.userAgentSummary || 'unknown'),
        'connected=' + !!stC.xbloomConnected + ' connecting=' + !!stC.xbloomConnecting + ' phase=' + (stC.xbloomConnectPhase || 'idle'),
        'handshake=' + !!stC.xbloomHandshakeOk + ' writeReady=' + !!stC.xbloomWriteReady + ' notifyMode=' + (stC.xbloomNotifyMode || 'none') + ' stage=' + (stC.xbloomStage || 'idle') + ' activeGatt=' + (stC.xbloomActiveGattLabel || 'none') + ' writeMode=' + (stC.xbloomWriteMode || 'without-response') + ' attProbe=' + (stC.xbloomAttProbe || 'none'),
        'rxCount=' + (stC.xbloomRxCount || 0) + ' lastHex=' + (stC.lastRawHex || 'none'),
        'lastErrorCode=' + (stC.xbloomLastErrorCode || 'none'),
        'lastError=' + (stC.xbloomLastError || 'none'),
        'services=' + ((stC.xbloomDiagServices && stC.xbloomDiagServices.length) ? stC.xbloomDiagServices.join(' | ') : 'none'),
        'trace=' + ((stC.xbloomDiagLog && stC.xbloomDiagLog.length) ? stC.xbloomDiagLog.join(' -> ') : 'none')
      ].join('\n');
      var copiedOk = false;
      if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(logTxt).catch(function () {});
        copiedOk = true;
      }
      if (!copiedOk && typeof document !== 'undefined') {
        try {
          var ta = document.createElement('textarea');
          ta.value = logTxt;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
        } catch (_) {}
      }
      haptic('tick');
      showToast('Copied xBloom BLE log to clipboard.');
    }

    var _xbTroubleshootOpen = false;
    var troubleshootChevronEl = dom('span', { text: '\u25B8' });
    var troubleshootBodyWrapEl = dom('div', {
      id: 'bt-xbloom-troubleshoot-body',
      hidden: true,
      style: 'display:none;margin-top:6px'
    });
    var troubleshootToggleBtn = dom('button', {
      type: 'button',
      id: 'bt-xbloom-troubleshoot-toggle',
      style: 'display:flex;align-items:center;justify-content:space-between;width:100%;background:none;border:0;padding:0;cursor:pointer;font-size:0.74rem;font-weight:700;color:#E6CCB5;text-align:left',
      'aria-expanded': 'false',
      'aria-controls': 'bt-xbloom-troubleshoot-body',
      onclick: function () {
        _xbTroubleshootOpen = !_xbTroubleshootOpen;
        troubleshootToggleBtn.setAttribute('aria-expanded', String(_xbTroubleshootOpen));
        troubleshootChevronEl.textContent = _xbTroubleshootOpen ? '\u25BE' : '\u25B8';
        troubleshootBodyWrapEl.hidden = !_xbTroubleshootOpen;
        troubleshootBodyWrapEl.style.display = _xbTroubleshootOpen ? 'block' : 'none';
        troubleshootBodyWrapEl.textContent = '';
        if (_xbTroubleshootOpen) {
          troubleshootBodyWrapEl.appendChild(dom('p', {
            class: 'bt-num',
            style: 'font-size:0.74rem;color:#D8BEA6;line-height:1.42;margin:0;white-space:normal;overflow-wrap:anywhere',
            text: '1) Android Settings -> Apps -> xBloom -> Force stop (and close xBloom on any nearby phone/tablet). 2) Check your Notification Shade for any silent XBLOOM "Pairing request", and Forget XBLOOM under Connected devices if saved. 3) Power-cycle xBloom 10s, toggle phone Bluetooth OFF 5s / ON, wake machine on Home screen, and tap Pair xBloom.'
          }));
        }
        haptic('tick');
      }
    }, dom('span', { text: 'Pairing troubleshooting & Bluetooth help' }), troubleshootChevronEl);
    var troubleshootAccEl = dom('div', {
      id: 'bt-xbloom-troubleshoot-accordion',
      style: 'display:none;width:100%;box-sizing:border-box;padding:7px 10px;border-radius:9px;background:rgba(255,255,255,0.04);border:1px solid rgba(232,121,49,0.24)'
    }, troubleshootToggleBtn, troubleshootBodyWrapEl);
    var copyDiagBtnEl = dom('button', {
      type: 'button',
      id: 'bt-xbloom-copy-diag-btn',
      class: 'bt-chip-v6 bt-chip-soft',
      style: 'align-self:flex-start;min-height:34px;padding:0 10px;font-size:0.74rem',
      onclick: copyXBloomDiagSnapshot
    }, dom('span', { text: 'Copy BLE Log' }));
    connDiagBoxEl.appendChild(connDiagMsgEl);
    connDiagBoxEl.appendChild(connDiagTraceEl);
    connDiagBoxEl.appendChild(copyDiagBtnEl);

    var pairBtnWrapEl = dom('div', { style: 'display:flex;align-items:center;gap:6px;flex-wrap:wrap;width:100%' });
    var knownXbName = '';
    var topSendBtnTxtEl = dom('span', { text: 'Push Recipe' });
    var topStartBtnTxtEl = dom('span', { text: 'Start Brew' });
    var sendBtnTxtEl = dom('span', { text: 'Push Recipe to xBloom' });
    var startBtnTxtEl = dom('span', { text: 'Start xBloom Brew' });
    var inFlightRowEl = dom('div', { style: 'display:none;align-items:center;gap:8px;flex-wrap:wrap;width:100%;justify-content:flex-start;margin-top:4px;white-space:normal' });
    var pauseResumeTxtEl = dom('span', { text: 'Pause xBloom' });

    function formatXBloomStageLabel(rawStage, armed) {
      var s = String(rawStage || 'idle').toLowerCase();
      if (s === 'armed' || (armed && s === 'idle')) return 'Recipe Armed';
      if (s === 'grinding') return 'Grinding';
      if (s === 'pouring' || s === 'blooming') return 'Pouring';
      if (s === 'paused') return 'Paused';
      if (s === 'done') return 'Brew Ready';
      if (s === 'error') return 'Check Machine';
      return 'Idle / Ready';
    }

    function syncXBloomLiveStatus(stObj) {
      var bleRef = (typeof window !== 'undefined' && window.BTBle) ? window.BTBle : null;
      var st = stObj || ((bleRef && typeof bleRef.getState === 'function') ? (bleRef.getState() || {}) : {});
      var cap = (bleRef && typeof bleRef.capabilities === 'function') ? (bleRef.capabilities() || {}) : { supported: true };
      var hwConn = !!st.xbloomConnected;
      var conn = !!(hwConn || st.simulatorActive);
      var connecting = !conn && !!(st.xbloomConnecting || (st.machine && st.machine.connecting));
      var connectPhase = st.xbloomConnectPhase || (st.machine && st.machine.connectPhase) || '';
      var lastErr = st.xbloomLastError || (st.machine && st.machine.lastError) || '';
      var diagLog = Array.isArray(st.xbloomDiagLog) ? st.xbloomDiagLog : ((st.machine && Array.isArray(st.machine.diagLog)) ? st.machine.diagLog : []);
      var diagSvcs = Array.isArray(st.xbloomDiagServices) ? st.xbloomDiagServices : ((st.machine && Array.isArray(st.machine.diagServices)) ? st.machine.diagServices : []);
      var stageRaw = String(st.xbloomStage || (st.machine && st.machine.stage) || 'idle').toLowerCase();
      var armed = !!(st.xbloomRecipeArmed || (st.machine && st.machine.recipeArmed) || stageRaw === 'armed');
      var hsOk = !!(st.xbloomHandshakeOk || (st.machine && st.machine.handshakeOk) || st.simulatorActive);
      var stageNice = formatXBloomStageLabel(stageRaw, armed);

      if (conn) {
        var devName = st.xbloomName || (st.machine && st.machine.name) || (hwConn ? 'xBloom Studio' : 'xBloom Simulator');
        liveBadgeEl.textContent = (hwConn ? 'Connected' : 'Simulator') + ' \u00B7 ' + stageNice;
        liveBadgeEl.className = 'bt-badge-v62 ' + (stageRaw === 'error' ? 'is-warn' : 'is-good');
        liveBadgeEl.hidden = false;
        liveBadgeEl.style.display = 'inline-flex';

        connDotEl.style.background = stageRaw === 'error' ? '#E87931' : '#26B378';
        connDotEl.style.boxShadow = stageRaw === 'error' ? '0 0 8px rgba(232,121,49,0.75)' : '0 0 8px rgba(38,179,120,0.8)';
        connHeadlineEl.textContent = 'Connected: ' + devName + ' \u00B7 ' + stageNice;

        var metaBits = [];
        metaBits.push(hsOk ? 'Two-Way BLE Verified' : (st.xbloomWriteReady ? 'Direct BLE Command Link' : 'GATT Link Open'));
        if (st.xbloomWriteMode === 'with-response') metaBits.push('ATT Write-Ack');
        else if (st.xbloomWriteMode === 'blind-no-response') metaBits.push('Coalesced Burst Mode');
        if (st.xbloomFwVersion) metaBits.push('FW ' + st.xbloomFwVersion);
        if (st.xbloomWaterOk === true) metaBits.push('Tank OK');
        else if (st.xbloomWaterOk === false) metaBits.push('Tank Low');
        if (st.xbloomWaterMl != null && isFinite(+st.xbloomWaterMl) && +st.xbloomWaterMl > 0) {
          metaBits.push('Poured ' + Math.round(+st.xbloomWaterMl) + ' mL');
        }
        if (st.xbloomWeightG != null && isFinite(+st.xbloomWeightG)) {
          metaBits.push('Scale ' + (+st.xbloomWeightG).toFixed(1) + ' g');
        }
        if (st.xbloomActiveGattLabel) metaBits.push('GATT ' + st.xbloomActiveGattLabel);
        else if (diagSvcs.length) metaBits.push(diagSvcs[0]);
        if (st.xbloomErrorText) metaBits.push(st.xbloomErrorText);
        connSubEl.textContent = metaBits.join(' \u00B7 ');
        troubleshootAccEl.style.display = 'none';
        var connErrMsg = st.xbloomErrorText || lastErr;
        if (connErrMsg) {
          connDiagMsgEl.textContent = 'BLE Diagnostic: ' + connErrMsg;
          if (diagLog.length) {
            connDiagTraceEl.textContent = diagLog.slice(-4).join(' \u2192 ');
            connDiagTraceEl.style.display = 'block';
          } else {
            connDiagTraceEl.style.display = 'none';
          }
          connDiagBoxEl.style.display = 'flex';
        } else {
          connDiagBoxEl.style.display = 'none';
        }
      } else if (connecting) {
        liveBadgeEl.textContent = 'Connecting...';
        liveBadgeEl.className = 'bt-badge-v62 is-warn';
        liveBadgeEl.hidden = false;
        liveBadgeEl.style.display = 'inline-flex';

        connDotEl.style.background = '#3BC7F3';
        connDotEl.style.boxShadow = '0 0 8px rgba(59,199,243,0.85)';
        connHeadlineEl.textContent = 'Connecting to xBloom...';
        connSubEl.textContent = connectPhase || 'Step 1/4: Select XBLOOM in your browser Bluetooth popup and click Pair.';
        troubleshootAccEl.style.display = 'none';
        if (diagLog.length) {
          connDiagMsgEl.textContent = 'Live BLE Setup Trace:';
          connDiagTraceEl.textContent = diagLog.slice(-5).join(' \u2192 ');
          connDiagTraceEl.style.display = 'block';
          connDiagBoxEl.style.display = 'flex';
        } else {
          connDiagBoxEl.style.display = 'none';
        }
      } else {
        liveBadgeEl.textContent = 'Not Paired';
        liveBadgeEl.className = 'bt-badge-v62';
        liveBadgeEl.hidden = false;
        liveBadgeEl.style.display = 'inline-flex';

        connDotEl.style.background = lastErr ? '#E14B7B' : '#D48A3B';
        connDotEl.style.boxShadow = 'none';
        if (cap && cap.isIOS && !cap.isBluefy) {
          connHeadlineEl.textContent = 'xBloom Bluetooth: Open in Bluefy Required on iPhone/iPad';
          connSubEl.textContent = 'Apple Safari hides Web Bluetooth on iOS. Tap "Open in Bluefy" below (free iOS BLE browser) or connect from Chrome/Edge on Windows, Mac, or Android.';
          troubleshootAccEl.style.display = 'none';
        } else if (cap && cap.supported === false) {
          connHeadlineEl.textContent = 'xBloom Bluetooth: WebBLE Unavailable in This Browser';
          connSubEl.textContent = 'Open this page in Chrome, Edge, Brave, or Android Chrome over HTTPS (or Bluefy on iOS) for direct Bluetooth control.';
          troubleshootAccEl.style.display = 'none';
        } else {
          connHeadlineEl.textContent = 'xBloom Bluetooth: Not Connected';
          connSubEl.textContent = 'Tap Pair xBloom to connect and arm recipes over Bluetooth.';
          troubleshootAccEl.style.display = 'block';
        }
        if (lastErr) {
          connDiagMsgEl.textContent = 'Last BLE Attempt: ' + lastErr;
          if (diagLog.length) {
            connDiagTraceEl.textContent = diagLog.slice(-4).join(' \u2192 ');
            connDiagTraceEl.style.display = 'block';
          } else {
            connDiagTraceEl.style.display = 'none';
          }
          connDiagBoxEl.style.display = 'flex';
        } else {
          connDiagBoxEl.style.display = 'none';
        }
      }

      topSendBtnTxtEl.textContent = armed ? 'Update Recipe' : 'Push Recipe';
      topStartBtnTxtEl.textContent = (stageRaw === 'grinding' || stageRaw === 'pouring')
        ? 'Brewing...'
        : (armed ? 'Start Brew \u2192' : 'Start xBloom \u2192');
      sendBtnTxtEl.textContent = armed ? 'Push Updated Recipe' : 'Push Recipe to xBloom';
      startBtnTxtEl.textContent = (stageRaw === 'grinding' || stageRaw === 'pouring')
        ? 'Brewing on xBloom...'
        : (armed ? 'Start Armed Brew \u2192' : 'Push & Start Brew \u2192');

      var isBusyOrArmed = conn && (armed || stageRaw === 'grinding' || stageRaw === 'pouring' || stageRaw === 'blooming' || stageRaw === 'paused');
      inFlightRowEl.style.display = isBusyOrArmed ? 'flex' : 'none';
      pauseResumeTxtEl.textContent = stageRaw === 'paused' ? 'Resume xBloom' : 'Pause xBloom';

      if (pairBtnWrapEl._syncConnButtons) pairBtnWrapEl._syncConnButtons(conn, hwConn, cap, connecting);
    }

    var _xbStartPending = false;
    var _xbStartDidNav = false;
    var _xbPushPending = false;
    function setXBloomPushBusy(busy) {
      _xbPushPending = !!busy;
      if (typeof document !== 'undefined') {
        var bSend = document.getElementById('bt-xbloom-send-ble-btn');
        var bTopPush = document.getElementById('bt-xbloom-top-push-btn');
        if (bSend) bSend.disabled = _xbPushPending;
        if (bTopPush) bTopPush.disabled = _xbPushPending;
      }
    }
    function speakXBloomBeanjamin(clipId, fallbackTxt) {
      if (a && String(a.brewStep || '').toLowerCase() === 'timer') return;
      try {
        var aud = (typeof window !== 'undefined' && window.BTAudio) ? window.BTAudio : null;
        if (aud && typeof aud.speakCue === 'function') {
          aud.speakCue(clipId, { text: fallbackTxt || '', skipChime: true });
        }
      } catch (_) {}
    }

    function openTimerOnXBloomStart() {
      if (_xbStartDidNav) return;
      _xbStartDidNav = true;
      _xbStartPending = false;
      haptic('snap');
      showToast('xBloom brew started! Opening Live Timer...');
      if (typeof goBrewStep === 'function') {
        _timerSession.stopped = false;
        _timerSession.actualStoppedS = null;
        _timerSession.elapsedS = 0;
        _timerSession.running = true;
        _timerSession.startedAtMs = Date.now();
        syncTimerSaveToApp(a, true);
        goBrewStep('timer');
      }
    }

    function repaint() {
      card.textContent = '';
      var recNow = (typeof runCurrentSynthesis === 'function') ? runCurrentSynthesis(a) : buildRecipe(a);
      var curXbP = (a.brew && a.brew.xbloomProfile) || {};
      var activeXbG = getActiveGrinderKey(a);
      var activeXbExtOrPg = !!(
        /^preground/.test(activeXbG) ||
        (activeXbG && activeXbG !== 'xbloom-studio' && activeXbG !== 'xbloom-original' && activeXbG !== 'other')
      );
      if (activeXbExtOrPg && !/^preground/.test(activeXbG)) {
        a.brew._lastExternalGrinder = activeXbG;
      }
      var curXbModel = curXbP.model || curXbP.xbModel || (activeXbG === 'xbloom-original' ? 'original' : 'studio');
      var curXbVessel = curXbP.vessel || curXbP.xbVessel || 'omni2';
      var curXbMode = curXbP.manualXbMode
        || curXbP.xbMode
        || (curXbP.useExternalGrinder ? 'external'
          : ((!curXbP.manualPreGround && activeXbExtOrPg) ? (/^preground/.test(activeXbG) ? 'preground' : 'external')
            : ((curXbP.grinderOn === false || curXbP.preGround) ? 'preground' : 'built_in')));
      var curXbPreGround = curXbMode !== 'built_in';
      var recXb = (recNow && recNow.xbloomProfile && (!recNow.xbloomProfile.model || recNow.xbloomProfile.model === curXbModel)) ? recNow.xbloomProfile : null;
      var coreXb = recXb || ((inn && typeof inn.synthesizeXBloomProfile === 'function')
        ? inn.synthesizeXBloomProfile(a.coffee, {
            doseG: +a.brew.dose || 15,
            ratio: +a.brew.ratio || 16,
            waterG: (recNow && recNow.totalWaterG) || +a.brew.water,
            hotWaterG: (recNow && recNow.hotPourG > 0) ? recNow.hotPourG : undefined,
            iceG: (recNow && recNow.iceG != null) ? recNow.iceG : undefined,
            d50Um: +a.brew.grindUm || 580,
            tempC: +a.brew.tempC || 94,
            subMode: a.brew.style,
            xbModel: curXbModel,
            xbVessel: curXbVessel,
            preGround: curXbPreGround
          }, null, { style: a.brew.style, xbModel: curXbModel, xbVessel: curXbVessel, preGround: curXbPreGround })
        : ((recNow && recNow.xbloomProfile) || null));
      var totalMl = Math.max(60, Math.round((coreXb && (coreXb.pourWaterMl || coreXb.hotWaterG || coreXb.waterG)) || (recNow && recNow.hotPourG) || ((+a.brew.dose || 15) * (+a.brew.ratio || 16))));
      if (!a.brew.xbloomProfile && coreXb) a.brew.xbloomProfile = JSON.parse(JSON.stringify(coreXb));
      a.brew.xbloomProfile = a.brew.xbloomProfile || {
        model: curXbModel,
        xbMode: curXbMode,
        rpm: curXbPreGround ? 0 : (curXbModel === 'original' ? 85 : 70),
        vessel: curXbVessel,
        grinderOn: !curXbPreGround,
        wholeBean: !curXbPreGround,
        preGround: !!curXbPreGround,
        useExternalGrinder: curXbMode === 'external',
        opcode: curXbPreGround ? 0x44 : 0x41,
        grindStep: curXbPreGround ? 0xFE : undefined,
        pours: [
          { volumeMl: Math.round(totalMl * 0.20), temp: Math.round((+a.brew.tempC || 93.5) * 2) / 2, pattern: 'spiral', agitation: true, pauseS: 32 },
          { volumeMl: Math.round(totalMl * 0.28), temp: Math.round((+a.brew.tempC || 93.5) * 2) / 2, pattern: 'spiral', agitation: false, pauseS: 18 },
          { volumeMl: Math.round(totalMl * 0.28), temp: Math.max(85, Math.round(((+a.brew.tempC || 93.5) - 2) * 2) / 2), pattern: 'circular', agitation: false, pauseS: 16 },
          { volumeMl: totalMl - Math.round(totalMl * 0.20) - Math.round(totalMl * 0.28) * 2, temp: Math.max(84, Math.round(((+a.brew.tempC || 93.5) - 3) * 2) / 2), pattern: 'center', agitation: false, pauseS: 0 }
        ]
      };
      var xb = a.brew.xbloomProfile;
      xb.model = xb.model || curXbModel;
      xb.vessel = xb.vessel || curXbVessel;
      xb.xbMode = xb.xbMode || curXbMode;
      xb.grinderOn = xb.xbMode === 'built_in';
      xb.wholeBean = xb.grinderOn;
      xb.preGround = !xb.grinderOn;
      xb.useExternalGrinder = xb.xbMode === 'external';
      xb.opcode = xb.grinderOn ? 0x41 : 0x44;
      if (!xb.grinderOn) {
        xb.rpm = 0;
        xb.grindStep = 0xFE;
      } else if (xb.model === 'original') {
        xb.rpm = 85;
      } else if (!xb.rpm || xb.rpm < 60 || xb.rpm > 120) {
        xb.rpm = (coreXb && coreXb.rpm >= 60) ? coreXb.rpm : 70;
      }
      if (!Array.isArray(xb.pours) || xb.pours.length < 3 || typeof xb.pours[0] === 'number') {
        xb.pours = coreXb && Array.isArray(coreXb.pours) && coreXb.pours.length
          ? coreXb.pours.map(function (p) { return Object.assign({}, p); })
          : [
              { volumeMl: Math.round(totalMl * 0.20), temp: 94, pattern: 'spiral', agitation: true, pauseS: 32 },
              { volumeMl: Math.round(totalMl * 0.28), temp: 94, pattern: 'spiral', agitation: false, pauseS: 18 },
              { volumeMl: Math.round(totalMl * 0.28), temp: 92, pattern: 'circular', agitation: false, pauseS: 16 },
              { volumeMl: Math.round(totalMl * 0.24), temp: 90, pattern: 'center', agitation: false, pauseS: 0 }
            ];
      }
      xb.pours.forEach(function (p) { if (p && p.pattern === 'river') p.pattern = 'circular'; });
      xb.agitationLockedOff = xb.vessel === 'third_party';

      var isOrigXb = xb.model === 'original';
      var omniMap = mapGrinderClicks(a.brew.grindUm, isOrigXb ? 'xbloom-original' : 'xbloom-studio', 'xbloom', a);
      var extGKey = (activeXbG && activeXbG !== 'xbloom-studio' && activeXbG !== 'xbloom-original' && !/^preground/.test(activeXbG) && activeXbG !== 'other')
        ? activeXbG
        : (a.brew._lastExternalGrinder || '');
      var extMap = (xb.xbMode === 'external' && extGKey) ? mapGrinderClicks(a.brew.grindUm, extGKey, 'xbloom', a) : null;
      var tempUnit = (a.prefs && a.prefs.tempUnit === 'C') ? 'C' : 'F';
      var xbTempToC = function (tc, fallback) {
        if (tc === 'BP' || tc === 'bp') return 100;
        if (tc === 'RT' || tc === 'rt') return 22;
        var n = parseFloat(tc);
        return (isFinite(n) && n > 0) ? (Math.round(n * 2) / 2) : (fallback != null ? fallback : 93);
      };
      var quantizeStepTempC = function (cVal) {
        if (inn && typeof inn.quantizeXBloomTemp === 'function') {
          return inn.quantizeXBloomTemp(cVal);
        }
        if (cVal <= 30) return 'RT';
        if (cVal >= 95.5) return 'BP';
        return Math.max(40, Math.min(95, Math.round(cVal)));
      };
      var fmtXbTemp = function (tc) {
        var cVal = xbTempToC(tc, 93);
        if (tc === 'RT' || tc === 'rt') {
          return '72 \u00B0F (RT)';
        }
        return Math.round(cVal * 9 / 5 + 32) + ' \u00B0F';
      };
      syncXBloomLiveStatus();

      card.appendChild(dom('div', { class: 'bt-card-hd' },
        dom('div', { class: 'bt-card-title-wrap' },
          brewerIco('xbloom', 22),
          dom('div', { style: 'min-width:0;flex:1;max-width:100%' },
            dom('h3', { class: 'bt-card-title', text: (isOrigXb ? 'xBloom Original' : 'xBloom Studio') + ' \u00B7 1:1 Cockpit' }),
            dom('span', {
              class: 'bt-glow-pill bt-glow-pill--copper bt-num',
              text: xb.xbMode === 'built_in'
                ? ((isOrigXb ? 'Original' : 'Studio') + ' Step ' + omniMap.clicks + '/' + (isOrigXb ? 30 : 80) + ' \u00B7 ' + (isOrigXb ? '85 RPM Fixed' : (xb.rpm + ' RPM')))
                : (xb.xbMode === 'external'
                  ? ('External Grinder' + (extMap && extMap.short ? (' (' + extMap.short + ')') : '') + ' \u00B7 Burr OFF (0xFE)')
                  : 'Pre-Ground Bypass \u00B7 Burr OFF (0xFE)')
            })
          )
        ),
        dom('div', { style: 'display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap' },
          liveBadgeEl,
          (sh && typeof sh.buildFieldHelpButton === 'function') ? sh.buildFieldHelpButton('xbloom_cockpit', { label: 'Cockpit?' }) : null
        )
      ));

      /* 0. Always-Visible Live Bluetooth Connection & Handshake Status Bar */
      pairBtnWrapEl.textContent = '';
      var pairXbBtn = dom('button', {
        type: 'button',
        id: 'bt-xbloom-pair-ble-btn',
        class: 'bt-chip-v6 bt-chip-accent is-active',
        onclick: function () {
          var ble = (typeof window !== 'undefined' && window.BTBle) ? window.BTBle : null;
          if (!ble || typeof ble.connectXBloom !== 'function') {
            showToast('Web Bluetooth unavailable here \u2014 open in Chrome, Edge, or Bluefy on iOS.');
            return;
          }
          Promise.resolve(ble.connectXBloom()).then(function (stAfter) {
            haptic('snap');
            syncXBloomLiveStatus(stAfter);
            var nm = (stAfter && stAfter.xbloomName) || 'xBloom';
            speakXBloomBeanjamin('xbloom_connected', 'Connected to ' + nm);
            showToast('Connected to ' + nm + ' \u2014 ready to Push Recipe or Start Brew!');
          }).catch(function (err) {
            syncXBloomLiveStatus();
            var shortErr = (err && err.message && err.message.length > 95)
              ? 'Could not finish xBloom BLE setup \u2014 see diagnostic steps in cockpit card.'
              : ((err && err.message) ? err.message : 'Could not pair xBloom \u2014 close official xBloom app first.');
            showToast(shortErr);
          });
        }
      }, ico('ble-wave', 14), dom('span', { text: 'Pair xBloom' }));

      var scanAllXbBtn = dom('button', {
        type: 'button',
        id: 'bt-xbloom-scanall-ble-btn',
        class: 'bt-chip-v6 bt-chip-soft',
        title: 'Show all nearby Bluetooth devices if your xBloom uses a custom name',
        onclick: function () {
          var ble = (typeof window !== 'undefined' && window.BTBle) ? window.BTBle : null;
          if (!ble || typeof ble.connectXBloom !== 'function') return;
          Promise.resolve(ble.connectXBloom({ acceptAll: true })).then(function (stAfter) {
            haptic('snap');
            syncXBloomLiveStatus(stAfter);
            showToast('Connected to ' + ((stAfter && stAfter.xbloomName) || 'xBloom') + '!');
          }).catch(function (err) {
            syncXBloomLiveStatus();
            var shortScanErr = (err && err.message && err.message.length > 95)
              ? 'Could not finish xBloom BLE setup \u2014 see diagnostic steps in cockpit card.'
              : ((err && err.message) ? err.message : 'Scan cancelled.');
            showToast(shortScanErr);
          });
        }
      }, dom('span', { text: 'Scan All' }));

      var tareXbBtn = dom('button', {
        type: 'button',
        id: 'bt-xbloom-tare-ble-btn',
        class: 'bt-chip-v6 bt-chip-soft',
        onclick: function () {
          var ble = (typeof window !== 'undefined' && window.BTBle) ? window.BTBle : null;
          if (ble && typeof ble.tareXBloomScale === 'function') {
            Promise.resolve(ble.tareXBloomScale()).then(function () {
              haptic('tick');
              syncXBloomLiveStatus();
              speakXBloomBeanjamin('xbloom_tare', 'Tared xBloom scale.');
              showToast('Tared xBloom scale (0.0 g).');
            }).catch(function (err) {
              if (err && err.message) showToast(err.message);
            });
          }
        }
      }, dom('span', { text: 'Tare Scale' }));

      var discXbTxtEl = dom('span', { text: 'Disconnect' });
      var discXbBtn = dom('button', {
        type: 'button',
        id: 'bt-xbloom-disc-ble-btn',
        class: 'bt-chip-v6 bt-chip-soft',
        onclick: function () {
          var ble = (typeof window !== 'undefined' && window.BTBle) ? window.BTBle : null;
          if (!ble) return;
          var curS = (typeof ble.getState === 'function') ? (ble.getState() || {}) : {};
          var wasConnecting = !!curS.xbloomConnecting && !curS.xbloomConnected;
          var p = (curS.xbloomConnected || curS.xbloomConnecting) && typeof ble.disconnectXBloom === 'function'
            ? ble.disconnectXBloom()
            : (curS.simulatorActive && typeof ble.stopSimulator === 'function' ? ble.stopSimulator() : Promise.resolve());
          Promise.resolve(p).then(function () {
            haptic('tick');
            syncXBloomLiveStatus();
            showToast(wasConnecting ? 'Cancelled xBloom BLE attempt.' : 'Disconnected from xBloom.');
          });
        }
      }, discXbTxtEl);

      var topPushXbBtn = dom('button', {
        type: 'button',
        id: 'bt-xbloom-top-push-btn',
        class: 'bt-chip-v6 bt-chip-accent is-active',
        onclick: function () {
          var btmBtn = document.getElementById('bt-xbloom-send-ble-btn');
          if (btmBtn) btmBtn.click();
        }
      }, ico('ble-wave', 13), topSendBtnTxtEl);

      var topStartXbBtn = dom('button', {
        type: 'button',
        id: 'bt-xbloom-top-start-btn',
        class: 'bt-chip-v6 is-active',
        style: 'background:linear-gradient(180deg,#2CC988,#1E9A65);color:#091A12;border-color:#44E2A0;font-weight:800',
        onclick: function () {
          var btmStart = document.getElementById('bt-xbloom-start-ble-btn');
          if (btmStart) btmStart.click();
        }
      }, ico('play', 13), topStartBtnTxtEl);

      var bluefyXbBtn = dom('button', {
        type: 'button',
        id: 'bt-xbloom-bluefy-btn',
        class: 'bt-chip-v6 bt-chip-accent is-active',
        style: 'display:none',
        onclick: function () {
          var ble = (typeof window !== 'undefined' && window.BTBle) ? window.BTBle : null;
          if (ble && typeof ble.openInBluefy === 'function') {
            ble.openInBluefy();
          } else if (typeof window !== 'undefined' && window.location) {
            window.location.href = 'bluefy://open?url=' + encodeURIComponent(window.location.href);
          }
        }
      }, ico('ble-wave', 14), dom('span', { text: 'Open in Bluefy (iOS BLE)' }));

      var reconnectXbTxtEl = dom('span', { text: 'Reconnect xBloom' });
      var reconnectXbBtn = dom('button', {
        type: 'button',
        id: 'bt-xbloom-reconnect-ble-btn',
        class: 'bt-chip-v6 bt-chip-soft',
        style: 'display:none',
        title: 'Reconnect using your browser remembered Bluetooth permission without searching',
        onclick: function () {
          var ble = (typeof window !== 'undefined' && window.BTBle) ? window.BTBle : null;
          if (!ble) return;
          var fn = typeof ble.reconnectXBloom === 'function' ? ble.reconnectXBloom : ble.connectXBloom;
          if (typeof fn !== 'function') return;
          Promise.resolve(fn.call(ble)).then(function (stAfter) {
            haptic('snap');
            syncXBloomLiveStatus(stAfter);
            showToast('Connected to ' + ((stAfter && stAfter.xbloomName) || 'xBloom') + '!');
          }).catch(function (err) {
            syncXBloomLiveStatus();
            if (err && err.message) showToast(err.message);
          });
        }
      }, reconnectXbTxtEl);

      var alwaysCopyLogBtn = dom('button', {
        type: 'button',
        id: 'bt-xbloom-always-copy-log-btn',
        class: 'bt-chip-v6 bt-chip-soft',
        style: 'display:none',
        title: 'Copy live xBloom Bluetooth step & GATT UUID log to clipboard',
        onclick: copyXBloomDiagSnapshot
      }, dom('span', { text: 'Copy BLE Log' }));

      pairBtnWrapEl.appendChild(bluefyXbBtn);
      pairBtnWrapEl.appendChild(pairXbBtn);
      pairBtnWrapEl.appendChild(reconnectXbBtn);
      pairBtnWrapEl.appendChild(scanAllXbBtn);
      pairBtnWrapEl.appendChild(topPushXbBtn);
      pairBtnWrapEl.appendChild(topStartXbBtn);
      pairBtnWrapEl.appendChild(tareXbBtn);
      pairBtnWrapEl.appendChild(discXbBtn);
      pairBtnWrapEl.appendChild(alwaysCopyLogBtn);
      pairBtnWrapEl._syncConnButtons = function (isConn, _hwConn, capObj, isConnecting) {
        var iosNeedsBluefy = !!(capObj && capObj.isIOS && !capObj.isBluefy);
        var bleS = (typeof window !== 'undefined' && window.BTBle && typeof window.BTBle.getState === 'function')
          ? (window.BTBle.getState() || {})
          : {};
        var hasLog = Array.isArray(bleS.xbloomDiagLog) && bleS.xbloomDiagLog.length > 0;
        bluefyXbBtn.style.display = (!isConn && iosNeedsBluefy) ? 'inline-flex' : 'none';
        pairXbBtn.style.display = isConn ? 'none' : 'inline-flex';
        pairXbBtn.disabled = !!isConnecting;
        reconnectXbBtn.style.display = (!isConn && !!knownXbName) ? 'inline-flex' : 'none';
        reconnectXbBtn.disabled = !!isConnecting;
        if (knownXbName) reconnectXbTxtEl.textContent = 'Reconnect ' + knownXbName;
        scanAllXbBtn.style.display = isConn ? 'none' : 'inline-flex';
        scanAllXbBtn.disabled = !!isConnecting;
        topPushXbBtn.disabled = !!isConnecting;
        topStartXbBtn.disabled = !!isConnecting;
        tareXbBtn.style.display = isConn ? 'inline-flex' : 'none';
        discXbBtn.style.display = (isConn || isConnecting) ? 'inline-flex' : 'none';
        discXbTxtEl.textContent = isConnecting ? 'Cancel' : 'Disconnect';
        alwaysCopyLogBtn.style.display = hasLog ? 'inline-flex' : 'none';
        var btmSendEl = (typeof document !== 'undefined' && document.getElementById) ? document.getElementById('bt-xbloom-send-ble-btn') : null;
        var btmStartEl = (typeof document !== 'undefined' && document.getElementById) ? document.getElementById('bt-xbloom-start-ble-btn') : null;
        if (btmSendEl) btmSendEl.disabled = !!isConnecting || !!_xbPushPending;
        if (btmStartEl) btmStartEl.disabled = !!isConnecting || !!_xbStartPending;
      };

      var bleKnownProbe = (typeof window !== 'undefined' && window.BTBle) ? window.BTBle : null;
      if (bleKnownProbe && typeof bleKnownProbe.getKnownDevices === 'function' && !knownXbName) {
        Promise.resolve(bleKnownProbe.getKnownDevices()).then(function (kList) {
          if (!Array.isArray(kList)) return;
          for (var ki = 0; ki < kList.length; ki++) {
            var kd = kList[ki];
            if (kd && /xbloom|tbdx|j15|j20/i.test(kd.name || '')) {
              knownXbName = kd.name;
              syncXBloomLiveStatus();
              break;
            }
          }
        }).catch(function () {});
      }

      var buildCurrentXBloomBlePayload = function () {
        return {
          model: xb.model || 'studio',
          doseG: +a.brew.dose || 15,
          ratio: +xb.ratio || +a.brew.ratio || 16,
          preGround: !xb.grinderOn,
          wholeBean: !!xb.grinderOn,
          grinderOn: !!xb.grinderOn,
          useExternalGrinder: !!xb.useExternalGrinder,
          opcode: xb.grinderOn ? 0x41 : 0x44,
          grindStep: xb.grinderOn ? omniMap.clicks : 0xFE,
          grindRpm: xb.grinderOn ? (isOrigXb ? 85 : xb.rpm) : 0,
          rpm: xb.grinderOn ? (isOrigXb ? 85 : xb.rpm) : 0,
          agitationLockedOff: !!(xb.agitationLockedOff || xb.vessel === 'third_party'),
          vessel: xb.vessel || 'omni2',
          pours: xb.pours
        };
      };

      inFlightRowEl.textContent = '';
      inFlightRowEl.appendChild(dom('button', {
        type: 'button',
        id: 'bt-xbloom-pause-ble-btn',
        class: 'bt-chip-v6 bt-chip-soft',
        onclick: function () {
          var ble = (typeof window !== 'undefined' && window.BTBle) ? window.BTBle : null;
          if (!ble) return;
          var st = (typeof ble.getState === 'function') ? (ble.getState() || {}) : {};
          var isPaused = String(st.xbloomStage || '').toLowerCase() === 'paused';
          var fn = isPaused ? ble.resumeXBloomBrew : ble.pauseXBloomBrew;
          if (typeof fn === 'function') {
            Promise.resolve(fn.call(ble)).then(function () {
              haptic('tick');
              syncXBloomLiveStatus();
              speakXBloomBeanjamin(isPaused ? 'xbloom_resumed' : 'xbloom_paused', isPaused ? 'Resumed xBloom brew.' : 'Paused xBloom brew.');
              showToast(isPaused ? 'Resumed xBloom brew.' : 'Paused xBloom brew.');
            }).catch(function (err) {
              if (err && err.message) showToast(err.message);
            });
          }
        }
      }, ico('pause', 14), pauseResumeTxtEl));

      inFlightRowEl.appendChild(dom('button', {
        type: 'button',
        id: 'bt-xbloom-stop-ble-btn',
        class: 'bt-chip-v6 bt-chip-soft',
        style: 'border-color:rgba(225,75,123,0.45);color:#FFD6E0',
        onclick: function () {
          var ble = (typeof window !== 'undefined' && window.BTBle) ? window.BTBle : null;
          if (ble && typeof ble.stopXBloomBrew === 'function') {
            Promise.resolve(ble.stopXBloomBrew()).then(function () {
              haptic('tick');
              syncXBloomLiveStatus();
              speakXBloomBeanjamin('xbloom_stopped', 'Stopped xBloom brew.');
              showToast('Stopped xBloom brew.');
            }).catch(function (err) {
              if (err && err.message) showToast(err.message);
            });
          }
        }
      }, ico('stop-square', 14), dom('span', { text: 'Stop / Cancel xBloom' })));

      var curTotalMl = xb.pours.reduce(function (s, p) { return s + (+p.volumeMl || 0); }, 0);
      var primaryActionsWrapEl = dom('div', { style: 'display:flex;flex-direction:column;gap:8px;margin-top:2px' },
        dom('div', { style: 'display:flex;align-items:center;justify-content:flex-start;gap:8px;flex-wrap:wrap' },
          dom('button', {
            type: 'button',
            id: 'bt-xbloom-send-ble-btn',
            class: 'bt-tactile-btn bt-tactile-btn--copper',
            onclick: function () {
              if (_xbPushPending) return;
              var ble = (typeof window !== 'undefined' && window.BTBle) ? window.BTBle : null;
              var xbPayload = buildCurrentXBloomBlePayload();
              if (ble && typeof ble.sendXBloomRecipe === 'function') {
                setXBloomPushBusy(true);
                var curSt = (typeof ble.getState === 'function') ? (ble.getState() || {}) : {};
                if (curSt.xbloomConnecting) {
                  setXBloomPushBusy(false);
                  showToast('xBloom Bluetooth setup is still in progress \u2014 wait a moment.');
                  return;
                }
                var ensureConn = (!curSt.xbloomConnected && !curSt.simulatorActive)
                  ? (typeof ble.connectXBloom === 'function' ? ble.connectXBloom() : (typeof ble.connectMachine === 'function' ? ble.connectMachine() : Promise.resolve()))
                  : Promise.resolve(curSt);
                Promise.resolve(ensureConn).then(function () {
                  var postConnSt = (typeof ble.getState === 'function') ? (ble.getState() || {}) : {};
                  if (!postConnSt.xbloomConnected && !postConnSt.simulatorActive) {
                    throw new Error(postConnSt.xbloomLastError || 'xBloom Bluetooth link is blocked \u2014 recipe push aborted.');
                  }
                  return ble.sendXBloomRecipe(xbPayload, { preGround: !xb.grinderOn, wholeBean: !!xb.grinderOn });
                }).then(function (res) {
                  syncXBloomLiveStatus();
                  if (res && res.ok === false) {
                    showToast((ble.getState && ble.getState().lastStatusText) || 'xBloom did not acknowledge recipe \u2014 wake machine on Standby screen & close official xBloom app.');
                  } else {
                    haptic('snap');
                    speakXBloomBeanjamin('xbloom_beamed', 'Recipe beamed and armed on xBloom!');
                    showToast('Pushed & armed ' + xb.pours.length + '-pour recipe on ' + (isOrigXb ? 'xBloom Original' : 'xBloom Studio') + ' \u2014 tap Start xBloom Brew!');
                  }
                }).catch(function (err) {
                  syncXBloomLiveStatus();
                  showToast((err && err.message) ? err.message : ((isOrigXb ? 'xBloom Original' : 'xBloom Studio') + ' profile ready (' + Math.round(curTotalMl) + ' mL).'));
                }).finally(function () {
                  setXBloomPushBusy(false);
                });
              } else {
                showToast((isOrigXb ? 'xBloom Original ' : 'xBloom Studio ') + xb.pours.length + '-pour profile ready (' + Math.round(curTotalMl) + ' mL).');
              }
            }
          }, ico('ble-wave', 16), sendBtnTxtEl),
          dom('button', {
            type: 'button',
            id: 'bt-xbloom-start-ble-btn',
            class: 'bt-tactile-btn bt-tactile-btn--emerald',
            onclick: function () {
              if (_xbStartPending) return;
              var ble = (typeof window !== 'undefined' && window.BTBle) ? window.BTBle : null;
              var xbPayload = buildCurrentXBloomBlePayload();
              if (!ble || typeof ble.startXBloomBrew !== 'function') {
                showToast('Web Bluetooth unavailable here \u2014 open in Chrome, Edge, or Bluefy on iOS.');
                return;
              }
              _xbStartPending = true;
              _xbStartDidNav = false;
              var curSt = (typeof ble.getState === 'function') ? (ble.getState() || {}) : {};
              if (curSt.xbloomConnecting) {
                _xbStartPending = false;
                showToast('xBloom Bluetooth setup is still in progress \u2014 wait a moment.');
                return;
              }
              var ensureConn = (!curSt.xbloomConnected && !curSt.simulatorActive && typeof ble.connectXBloom === 'function')
                ? ble.connectXBloom()
                : Promise.resolve(curSt);
              Promise.resolve(ensureConn).then(function () {
                var postConnSt = (typeof ble.getState === 'function') ? (ble.getState() || {}) : {};
                if (!postConnSt.xbloomConnected && !postConnSt.simulatorActive) {
                  throw new Error(postConnSt.xbloomLastError || 'xBloom Bluetooth link is blocked \u2014 brew start aborted.');
                }
                return ble.startXBloomBrew(xbPayload, { preGround: !xb.grinderOn, wholeBean: !!xb.grinderOn });
              }).then(function (res) {
                if (card.isConnected) syncXBloomLiveStatus();
                if (!res || res.ok === false) {
                  _xbStartPending = false;
                  _xbStartDidNav = false;
                  showToast((res && res.reason) || (ble.getState && ble.getState().lastStatusText) || 'xBloom could not start \u2014 check water tank & Standby screen.');
                  return;
                }
                _xbStartPending = false;
                if (!_xbStartDidNav) {
                  openTimerOnXBloomStart();
                }
              }).catch(function (err) {
                _xbStartPending = false;
                _xbStartDidNav = false;
                if (card.isConnected) syncXBloomLiveStatus();
                showToast((err && err.message) ? err.message : 'xBloom start cancelled or refused.');
              });
            }
          }, ico('play', 16), startBtnTxtEl)
        ),
        inFlightRowEl
      );

      card.appendChild(dom('div', {
        id: 'bt-xbloom-conn-bar',
        style: 'display:flex;flex-direction:column;align-items:stretch;gap:8px;white-space:normal;width:100%;max-width:100%;box-sizing:border-box;padding:10px 12px;margin-bottom:8px;border-radius:12px;background:rgba(16,9,6,0.55);border:1px solid rgba(232,121,49,0.28)'
      },
        dom('div', { style: 'display:flex;flex-direction:column;gap:3px;min-width:0;width:100%;white-space:normal' },
          dom('div', { style: 'display:flex;align-items:center;gap:7px;min-width:0;white-space:normal' }, connDotEl, connHeadlineEl),
          connSubEl
        ),
        pairBtnWrapEl,
        primaryActionsWrapEl,
        connDiagBoxEl
      ));
      syncXBloomLiveStatus();

      /* 1. Model (Studio 1-80 | Original 1-30) + Grinder Mode (Built-In | External | Pre-Ground) */
      card.appendChild(dom('div', { class: 'bt-xb-control-grid' },
        dom('div', { class: 'bt-xb-ctrl-blk bt-xb-ctrl-blk--model bt-xb-ctrl-blk--full' },
          dom('span', { class: 'bt-kicker', text: 'xBloom Model' }),
          dom('div', { class: 'bt-seg-bar', role: 'group', 'aria-label': 'xBloom Machine Model' },
            [
              ['studio', 'Studio (1–80)'],
              ['original', 'Original (1–30)']
            ].map(function (md) {
              return dom('button', {
                type: 'button',
                'data-xb-model': md[0],
                'aria-pressed': String(xb.model === md[0]),
                text: md[1],
                onclick: function () {
                  xb.model = md[0];
                  xb.xbModel = md[0];
                  xb.manualModel = true;
                  if (xb.xbMode === 'built_in' || a.brew.grinder === 'xbloom-studio' || a.brew.grinder === 'xbloom-original') {
                    if (xb.xbMode === 'built_in') {
                      a.brew.grinder = md[0] === 'original' ? 'xbloom-original' : 'xbloom-studio';
                      a.brew.grinderKey = a.brew.grinder;
                      a.prefs.gear = a.prefs.gear || {};
                      a.prefs.gear.grinderKey = a.brew.grinderKey;
                      a.prefs.gear.grinder = a.brew.grinder;
                      var gMObj = getActiveGrinderObj(a);
                      a.brew.grinderName = (gMObj && (gMObj.name || gMObj.short)) || a.brew.grinderKey;
                      a.prefs.gear.grinderName = a.brew.grinderName;
                    }
                  }
                  if (xb.grinderOn) {
                    xb.grindStep = mapGrinderClicks(a.brew.grindUm, md[0] === 'original' ? 'xbloom-original' : 'xbloom-studio', 'xbloom', a).clicks;
                  }
                  xb.rpm = xb.grinderOn ? (md[0] === 'original' ? 85 : Math.max(60, Math.min(120, xb.rpm || 70))) : 0;
                  haptic('tick'); saveDraft(); repaint();
                  if (onChangeUpdate) onChangeUpdate();
                }
              });
            })
          )
        ),
        dom('div', { class: 'bt-xb-ctrl-blk bt-xb-ctrl-blk--full' },
          dom('span', { class: 'bt-kicker', text: 'Grinder Source' }),
          dom('div', { class: 'bt-seg-bar', role: 'group', 'aria-label': 'xBloom Grinder Source' },
            [
              ['built_in', 'Whole Bean \u00B7 Grinder ON'],
              ['external', 'External Grinder'],
              ['preground', 'Pre-Ground \u00B7 Grinder OFF']
            ].map(function (gm) {
              return dom('button', {
                type: 'button',
                'data-xb-mode': gm[0],
                'aria-pressed': String(xb.xbMode === gm[0]),
                text: gm[1],
                onclick: function () {
                  var mode = gm[0];
                  var curG = getActiveGrinderKey(a);
                  if (curG && curG !== 'xbloom-studio' && curG !== 'xbloom-original' && !/^preground/.test(curG) && curG !== 'other') {
                    a.brew._lastExternalGrinder = curG;
                    a.prefs.gear = a.prefs.gear || {};
                    a.prefs.gear._lastExternalGrinder = curG;
                  }
                  xb.xbMode = mode;
                  xb.manualXbMode = mode;
                  xb.manualPreGround = (mode !== 'built_in');
                  xb.grinderOn = (mode === 'built_in');
                  xb.wholeBean = xb.grinderOn;
                  xb.preGround = (mode !== 'built_in');
                  xb.useExternalGrinder = (mode === 'external');
                  xb.opcode = xb.grinderOn ? 0x41 : 0x44;
                  xb.rpm = xb.grinderOn ? (xb.model === 'original' ? 85 : (xb.rpm >= 60 ? xb.rpm : 70)) : 0;
                  if (mode === 'built_in') {
                    a.brew.grinder = xb.model === 'original' ? 'xbloom-original' : 'xbloom-studio';
                    a.brew.grinderKey = a.brew.grinder;
                    a.prefs.gear = a.prefs.gear || {};
                    a.prefs.gear.grinderKey = a.brew.grinderKey;
                    a.prefs.gear.grinder = a.brew.grinder;
                    var gBuiltObj = getActiveGrinderObj(a);
                    a.brew.grinderName = (gBuiltObj && (gBuiltObj.name || gBuiltObj.short)) || a.brew.grinderKey;
                    a.prefs.gear.grinderName = a.brew.grinderName;
                    xb.grindStep = mapGrinderClicks(a.brew.grindUm, xb.model === 'original' ? 'xbloom-original' : 'xbloom-studio', 'xbloom', a).clicks;
                  } else if (mode === 'external') {
                    xb.grindStep = 0xFE;
                    var extRestore = a.brew._lastExternalGrinder || (a.prefs && a.prefs.gear && a.prefs.gear._lastExternalGrinder) || 'comandante-c40';
                    if (curG === 'xbloom-studio' || curG === 'xbloom-original' || /^preground/.test(curG)) {
                      a.brew.grinder = extRestore;
                      a.brew.grinderKey = extRestore;
                      a.prefs.gear = a.prefs.gear || {};
                      a.prefs.gear.grinderKey = extRestore;
                      a.prefs.gear.grinder = extRestore;
                      var gExtObj = getActiveGrinderObj(a);
                      a.brew.grinderName = (gExtObj && (gExtObj.name || gExtObj.short)) || extRestore;
                      a.prefs.gear.grinderName = a.brew.grinderName;
                    }
                  } else {
                    xb.grindStep = 0xFE;
                  }
                  haptic('tick'); saveDraft(); repaint();
                  if (onChangeUpdate) onChangeUpdate();
                }
              });
            })
          )
        )
      ));

      /* 2. Dripper Vessel (Omni Dripper 2 | xPod | 3rd-Party) + RPM (60-120 Stepper) */
      card.appendChild(dom('div', { class: 'bt-xb-control-grid' },
        dom('div', { class: 'bt-xb-ctrl-blk' },
          dom('span', { class: 'bt-kicker', text: 'Dripper Vessel' }),
          dom('div', { class: 'bt-pill-row', role: 'group', 'aria-label': 'xBloom Dripper' },
            [
              ['omni2', 'Omni Dripper 2'],
              ['xpod', 'xPod'],
              ['third_party', '3rd-Party']
            ].map(function (dv) {
              return dom('button', {
                type: 'button',
                class: 'bt-chip-v6' + (xb.vessel === dv[0] ? ' is-active' : ' bt-chip-soft'),
                'data-xb-vessel': dv[0],
                'aria-pressed': String(xb.vessel === dv[0]),
                text: dv[1],
                onclick: function () {
                  xb.vessel = dv[0];
                  xb.agitationLockedOff = dv[0] === 'third_party';
                  if (xb.agitationLockedOff) xb.pours.forEach(function (pr) { pr.agitation = false; });
                  haptic('tick'); saveDraft(); repaint();
                  if (onChangeUpdate) onChangeUpdate();
                }
              });
            })
          )
        ),
        (!isOrigXb && xb.grinderOn) ? dom('div', { class: 'bt-xb-ctrl-blk' },
          dom('span', { class: 'bt-kicker', text: 'Burr Speed: ' + xb.rpm + ' RPM (60–120)' }),
          dom('div', { class: 'bt-pill-row', style: 'align-items:center' },
            dom('button', {
              type: 'button',
              class: 'bt-chip-v6 bt-chip-soft',
              'aria-label': 'Decrease RPM by 5',
              disabled: xb.rpm <= 60,
              text: '-5 RPM',
              onclick: function () {
                xb.rpm = Math.max(60, (xb.rpm || 70) - 5);
                haptic('tick'); saveDraft(); repaint();
                if (onChangeUpdate) onChangeUpdate();
              }
            }),
            [60, 70, 80, 90, 100, 120].map(function (rVal) {
              return dom('button', {
                type: 'button',
                class: 'bt-chip-v6' + (xb.rpm === rVal ? ' is-active' : ' bt-chip-soft'),
                'aria-pressed': String(xb.rpm === rVal),
                text: String(rVal),
                onclick: function () {
                  xb.rpm = rVal;
                  haptic('tick'); saveDraft(); repaint();
                  if (onChangeUpdate) onChangeUpdate();
                }
              });
            }),
            dom('button', {
              type: 'button',
              class: 'bt-chip-v6 bt-chip-soft',
              'aria-label': 'Increase RPM by 5',
              disabled: xb.rpm >= 120,
              text: '+5 RPM',
              onclick: function () {
                xb.rpm = Math.min(120, (xb.rpm || 70) + 5);
                haptic('tick'); saveDraft(); repaint();
                if (onChangeUpdate) onChangeUpdate();
              }
            })
          )
        ) : null
      ));

      /* 3. Tactile Pour Layers Note (spreadsheet #bt-xbloom-pour-table removed; use Carafe & Pour Sculptor above) */
      card.appendChild(dom('div', { class: 'bt-card-hd', style: 'margin:8px 0;padding:8px 12px;border-radius:10px;background:rgba(250,242,228,0.08);border:1px solid rgba(250,242,228,0.18)' },
        dom('span', { class: 'bt-kicker', style: 'color:#FAF2E4', text: xb.pours.length + ' Carafe Layers - ' + Math.round(curTotalMl) + ' mL total' }),
        dom('span', { style: 'font-size:0.75rem;color:#E6CCB5', text: 'Tap any layer in the Borosilicate Carafe above to sculpt volume, temp, stream & agitation' })
      ));
      /* 4. Collapsed Bluetooth Troubleshooting Accordion below all actions & machine settings */
      card.appendChild(troubleshootAccEl);
      syncXBloomLiveStatus();
    }

    repaint();

    var bleSubRef = (typeof window !== 'undefined' && window.BTBle) ? window.BTBle : null;
    var unsubFn = null;
    var onXbEvt = function (ev) {
      if (!card.isConnected) {
        if (_activeXBloomBleCleanup) { _activeXBloomBleCleanup(); _activeXBloomBleCleanup = null; }
        return;
      }
      var d = (ev && ev.detail) || {};
      var frames = Array.isArray(d.frames) ? d.frames : [];
      var stNow = (bleSubRef && typeof bleSubRef.getState === 'function') ? Object.assign({}, bleSubRef.getState() || {}) : {};
      stNow.xbloomConnected = true;
      if (d.stage || d.xbloomStage) stNow.xbloomStage = d.stage || d.xbloomStage;
      if (d.tempC > 0 || d.kettleTempC > 0) stNow.kettleTempC = d.tempC > 0 ? d.tempC : d.kettleTempC;
      if (frames.length) {
        var lastFr = frames[frames.length - 1];
        if (lastFr && lastFr.stage) stNow.xbloomStage = lastFr.stage;
        if (lastFr && lastFr.tempC > 0) stNow.kettleTempC = lastFr.tempC;
      }
      syncXBloomLiveStatus(stNow);
      var xbEvtStage = String((stNow && stNow.xbloomStage) || '').toLowerCase();
      if (_xbStartPending && !_xbStartDidNav && (xbEvtStage === 'grinding' || xbEvtStage === 'pouring')) {
        openTimerOnXBloomStart();
      }
    };
    if (bleSubRef && typeof bleSubRef.subscribe === 'function') {
      try {
        unsubFn = bleSubRef.subscribe(function (bst) {
          if (!card.isConnected) {
            if (_activeXBloomBleCleanup) { _activeXBloomBleCleanup(); _activeXBloomBleCleanup = null; }
            return;
          }
          syncXBloomLiveStatus(bst);
          var bstStage = String((bst && bst.xbloomStage) || '').toLowerCase();
          if (_xbStartPending && !_xbStartDidNav && (bstStage === 'grinding' || bstStage === 'pouring')) {
            openTimerOnXBloomStart();
          }
        });
      } catch (e) {}
    }
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('bt-ble-xbloom', onXbEvt);
    }
    _activeXBloomBleCleanup = function () {
      _xbStartPending = false;
      _xbStartDidNav = false;
      setXBloomPushBusy(false);
      if (unsubFn) { try { unsubFn(); } catch (e) {} unsubFn = null; }
      if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
        try { window.removeEventListener('bt-ble-xbloom', onXbEvt); } catch (e) {}
      }
    };

    return card;
  }

  /* ==================== 8. STEP 3: SCANNABLE NUMBERS-FIRST RECIPE ('brew') ==================== */
  function formatDosePrimary(doseG, coffeeUnit) {
    if (coffeeUnit === 'oz') return [(doseG / 28.349523125).toFixed(2), ' oz', doseG.toFixed(1) + ' g (~' + (doseG / 5.3).toFixed(1) + ' tbsp)'];
    if (coffeeUnit === 'tbsp') return [(doseG / 5.3).toFixed(1), ' tbsp', doseG.toFixed(1) + ' g dry beans'];
    return [doseG.toFixed(1), ' g', '~' + (doseG / 5.3).toFixed(1) + ' level tbsp'];
  }

  function formatWaterPrimary(rec, waterUnit) {
    if (rec.isIced) {
      return [rec.hotPourG + '+' + rec.iceG, ' g', rec.hotPourG + ' g hot pour over ' + rec.iceG + ' g ice'];
    }
    var w = rec.waterG;
    var subYield = rec.method.outRatio ? ('~' + Math.round(rec.doseG * 2.1 + w) + ' g group water') : ('~' + rec.yieldMl + ' mL in mug');
    if (waterUnit === 'floz' || waterUnit === 'fl oz') return [(w / 29.57352956).toFixed(1), ' fl oz', w + ' g · ' + subYield];
    if (waterUnit === 'cups') return [(w / 236.588).toFixed(2), ' cups', w + ' g · ' + subYield];
    return [String(Math.round(w)), ' g', subYield];
  }

  function renderStep3Recipe(stageEl, a) {
    ensureBrewState(a);
    var sh = getShell();
    var diff = getDifficultyMode();
    var lens = getExperienceLens();
    var rec = runCurrentSynthesis(a);
    var isPhilips = rec.method.key === 'philips5500';
    var phSnap = isPhilips ? computePhilipsSnap(a) : null;
    var tempUnit = 'F';
    if (a.prefs) a.prefs.tempUnit = 'F';
    var roasterGuide = (a.coffee && (a.coffee.roasterGuide || a.coffee.roasterBrewGuide || a.coffee.roaster_brew_guide)) || null;
    var _isSentinelTxt = function (s) {
      return !s || /^(unknown|n\/?a|none|don'?t know|--|\u2014)$/i.test(String(s).trim());
    };
    var cleanRoaster = (a.coffee && !_isSentinelTxt(a.coffee.roaster)) ? String(a.coffee.roaster).trim() : '';
    var cleanName = (a.coffee && !_isSentinelTxt(a.coffee.name)) ? String(a.coffee.name).trim() : '';
    var cTitle = cleanName
      ? ((cleanRoaster ? cleanRoaster + ' \u00B7 ' : '') + cleanName)
      : (cleanRoaster || ((rec.method.short || rec.method.label) + ' Brew Recipe'));

    /* 1. Prepare Context Strip & Banners (mounted cleanly below #bt-step3-studio-stage so Drum Trio + Carafe sit above the fold) */
    var step3Water = resolveActiveWaterObj(a);
    var step3TempUnitBtn = null;

    var step3CoffeeSummary = formatCoffeeAttrSummary(a.coffee);
    var step3RemInfo = resolveCoffeeRemainingInfo(a.coffee, rec.doseG, findVaultCoffeeMatch(a.coffee));
    var step3CupsTxt = (step3RemInfo && step3RemInfo.remG != null)
      ? (' \u00B7 ' + (step3RemInfo.isEmpty ? 'Bag Empty (0g)' : (Math.round(step3RemInfo.remG) + 'g (~' + step3RemInfo.cups + (step3RemInfo.cups === 1 ? ' cup left' : ' cups left') + ')')))
      : '';
    var step3LastTasting = findLatestTastingForCoffee(a.coffee);
    var step3LastCupBtn = buildLastCupNavBtn(step3LastTasting, a.coffee && a.coffee.name, {
      id: 'bt-step3-last-tasting-btn',
      className: 'bt-step-context-link bt-last-cup-btn no-print',
      style: 'align-self:flex-start;margin-top:1px;max-width:100%;font-size:0.75rem;padding:4px 9px',
      hideIcon: true
    });
    var step3ContextStripEl = dom('div', { class: 'bt-step-context-strip', style: 'align-items:flex-start' },
      dom('div', { style: 'min-width:0;display:flex;flex-direction:column;gap:4px;flex:1 1 180px' },
        dom('span', {
          class: 'bt-step-context-copy',
          style: 'flex:0 0 auto;min-width:0',
          text: (rec.grinder.short || rec.grinder.name) + ' · ' + (a.brew.filter || 'Standard Filter') + ' · ' + (step3Water.short || step3Water.label) + step3CupsTxt
        }),
        step3CoffeeSummary ? dom('span', {
          id: 'bt-step3-coffee-context',
          style: 'font-size:0.75rem;color:var(--ink-secondary);font-weight:600;line-height:1.3',
          text: step3CoffeeSummary
        }) : null,
        (step3RemInfo && (step3RemInfo.isEmpty || step3RemInfo.isWarn)) ? dom('span', {
          id: 'bt-step3-low-bag-pill',
          class: 'bt-low-bag-pill ' + (step3RemInfo.isEmpty ? 'is-empty' : 'is-warn'),
          style: 'align-self:flex-start',
          text: step3RemInfo.isEmpty
            ? 'Bag Empty (0g left)'
            : ('Low Bag · ~' + step3RemInfo.cups + (step3RemInfo.cups === 1 ? ' brew left' : ' brews left'))
        }) : null
      ),
      dom('div', { class: 'no-print', style: 'display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:flex-end;max-width:100%' },
        step3TempUnitBtn,
        step3LastCupBtn,
        dom('button', {
          type: 'button',
          class: 'bt-step-context-link no-print',
          style: 'align-self:flex-start;margin-top:1px;white-space:nowrap',
          onclick: function () { haptic('tick'); goBrewStep('method'); }
        }, dom('span', { text: 'Change Gear \u2192' }))
      )
    );

    /* Closed-Loop Dial Adaptation Banner (when unlocked brew adapted from prior rating/TDS/sensory feedback) */
    var dialAdapt = rec.dialAdaptation || (a.brew && a.brew.dialAdaptation) || null;
    var dialAdaptText = (!a.recipeLocked && dialAdapt) ? formatDialAdaptationBanner(dialAdapt) : '';
    var step3DialAdaptBannerEl = dialAdaptText ? dom('div', {
      id: 'bt-step3-dial-adaptation-banner',
      style: 'padding:8px 12px;border-radius:12px;background:var(--accent-soft, rgba(27,77,56,0.08));border:1px solid rgba(27,77,56,0.28);display:flex;flex-direction:column;gap:2px;font-size:0.78rem;line-height:1.35'
    },
      dom('b', { style: 'color:var(--accent)', text: dialAdaptText }),
      dialAdapt.reason && dialAdaptText.indexOf(localizeDialBannerTempText(dialAdapt.reason)) < 0 ? dom('span', { style: 'color:var(--ink-secondary)', text: localizeDialBannerTempText(dialAdapt.reason) }) : null
    ) : null;

    /* Customized / Locked Banner */
    var step3LockedBannerEl = (a.brew.customizedNote || a.recipeLocked) ? dom('div', {
      style: 'padding:8px 12px;border-radius:12px;background:var(--gold-soft, var(--warn-bg));border:1px solid rgba(217,139,38,0.35);display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:0.78rem;font-weight:700'
    },
      dom('span', { text: a.recipeLocked ? 'Gold-Seal Locked Recipe Active' : ('Tuned: ' + a.brew.customizedNote) }),
      dom('button', {
        type: 'button',
        class: 'bt-link-btn',
        style: 'font-weight:800;font-size:0.76rem',
        text: a.recipeLocked ? 'Unlock' : 'Reset Baseline',
        onclick: function () {
          a.recipeLocked = false;
          a.brew.tempComp = false;
          delete a.brew.aidenCustom;
          delete a.brew.xbloomProfile;
          delete a.brew.customPours;
          delete a.brew._preDeducted;
          resetLegacyAdjust(a);
          synthesizeScienceIntoApp(a, rec.method.key, { force: true });
          haptic('tick');
          saveDraft();
          rerender();
        }
      })
    ) : null;

    /* 2. THE 6 BIG SCANNABLE BREW TILES FIRST (2x3 mobile, 3x2 desktop) */
    var doseDisp = formatDosePrimary(isPhilips ? phSnap.doseG : rec.doseG, a.prefs.coffeeUnit);
    var waterDisp = isPhilips
      ? [String(phSnap.totalMl), ' mL', phSnap.drink.label + (phSnap.milkMl ? ' (' + phSnap.milkMl + 'mL milk)' : '')]
      : formatWaterPrimary(rec, a.prefs.waterUnit);

    var tempValShown = isPhilips
      ? (tempUnit === 'F' ? phSnap.tempF : phSnap.tempC)
      : (tempUnit === 'F' ? rec.tempF : rec.tempC);
    var tempAltShown = (rec.method.key === 'xbloom' || rec.method.key === 'aiden' || isPhilips)
      ? 'Machine water target'
      : 'Target kettle temp';

    var grindPrimary = isPhilips
      ? ('Notch ' + a.brew.machine.hopperStep + '/12')
      : rec.grindMap.short;
    var grindSecondary = isPhilips
      ? (diff === 'beginner' ? 'Built-in Ceramic Burr' : ('Ceramic Burr · ~' + phSnap.grindUm + ' µm'))
      : diff === 'beginner'
      ? rec.plainGrind
      : diff === 'expert'
      ? ((rec.grinder.short || rec.grinder.name) + ' · D50 ' + rec.d50Um + ' µm')
      : ((rec.grinder.short || rec.grinder.name) + ' · ' + rec.plainGrind.split(',')[0]);

    var timePrimary = fmtClock(isPhilips ? phSnap.timeS : rec.totalSecs, false);
    var timeSecondary = diff === 'expert'
      ? ('Est. ' + rec.predTds + '% TDS · ' + rec.predEy + '% Extraction (%EY)')
      : 'Sweet, balanced extraction';

    var strengthGl = Math.round(1000 / Math.max(1, rec.ratio));

    /* 1-Tap Batch Size & Station 3 Tactile Pour Sculptor (Mechanical Drum Trio + Borosilicate Carafe + Pour Sculptor + 0xFFE1 Launch Bar) */
    var mKeyS3 = String(rec.method.key || '').toLowerCase();
    var S = (typeof window !== 'undefined' && window.BTBrewCellarShared) ? window.BTBrewCellarShared : {};
    var isBeginnerStep3 = diff === 'beginner';
    var curBagKeyS3 = String((a.coffee && (a.coffee.id || a.coffee.name)) || '');
    var step3SubModes = getSubModesFor(rec.method.key);
    var stdStyleIdS3 = (step3SubModes[0] && step3SubModes[0].id) || 'standard';
    var icedModeS3 = step3SubModes.find(function (sm) { return sm.iced || /iced|flash/i.test(sm.id); });
    var POUR_PALETTE = [
      ['#F7CC6B', '#E4A847'],
      ['#EC936E', '#D5714E'],
      ['#E27A68', '#C45848'],
      ['#C785A8', '#9E6184'],
      ['#9884B8', '#756098']
    ];
    var POUR_NAMES = ['Bloom', 'Sweet Core', 'Juicy Body', 'Silk Pulse', 'Clean Finish'];
    var AGIT_MODES = [
      { id: 'before', label: 'Swirl' },
      { id: 'after',  label: 'Rao Spin' },
      { id: 'none',   label: 'Still' }
    ];
    var PAUSE_STEPS = [0, 15, 20, 25, 30, 35, 45];

    function tempUnitDisplay(tempCVal) {
      var c = Math.max(4, Math.min(100, Math.round((+tempCVal || 93) * 2) / 2));
      return Math.round(c * 9 / 5 + 32) + '\u00B0F';
    }

    function getEditablePoursList() {
      var roastDaysS3 = (S && typeof S.daysSinceIso === 'function' && a.coffee) ? S.daysSinceIso(a.coffee.roast_date) : null;
      var hasRoastDaysS3 = (roastDaysS3 != null && isFinite(roastDaysS3));
      var isFreshBloomS3 = !!(
        a.coffee && a.coffee.is_frozen !== 'yes' &&
        (hasRoastDaysS3 ? roastDaysS3 < 6 : (a.brew && a.brew.bloomPauseS === 45))
      );
      if (a.brew) {
        a.brew.bloomPauseS = isFreshBloomS3 ? 45 : 35;
      }
      var xbBaseTempC = Math.round((rec.tempC || 93) * 2) / 2;
      if (mKeyS3 === 'xbloom' && a.brew.xbloomProfile && Array.isArray(a.brew.xbloomProfile.pours) && a.brew.xbloomProfile.pours.length) {
        if (!a.brew.xbloomProfile.customPours && a.brew.xbloomProfile.pours[0]) {
          if (isFreshBloomS3) a.brew.xbloomProfile.pours[0].pauseS = 45;
          else if (a.brew.xbloomProfile.pours[0].pauseS === 45) a.brew.xbloomProfile.pours[0].pauseS = 35;
        }
        if (!a.brew.xbloomProfile.customPours) {
          a.brew.xbloomProfile.pours.forEach(function (xp0) {
            if (xp0 && +xp0.temp > 0 && Math.abs(+xp0.temp - xbBaseTempC) <= 0.6) xp0.temp = xbBaseTempC;
          });
        }
        return a.brew.xbloomProfile.pours;
      }
      if (mKeyS3 !== 'xbloom' && Array.isArray(a.brew.customPours) && a.brew.customPours.length && a.brew._customPoursBagKey === curBagKeyS3 && a.brew._customPoursMethod === rec.method.key) {
        if (!a.brew._userCustomPours && a.brew.customPours[0]) {
          if (isFreshBloomS3) a.brew.customPours[0].pauseS = 45;
          else if (a.brew.customPours[0].pauseS === 45) a.brew.customPours[0].pauseS = 35;
        }
        return a.brew.customPours;
      }
      var derived = [];
      var src = Array.isArray(rec.steps) ? rec.steps : [];
      src.forEach(function (st, idx) {
        var delta = Math.round((+st.targetG || 0) - (+st.startG || 0));
        if (delta <= 0) return;
        var nextSt = src[idx + 1];
        var nextT = nextSt && nextSt.t != null ? +nextSt.t : (+st.pourEndS || (+st.t + 25));
        var pauseEst = Math.max(0, Math.min(90, Math.round(nextT - (+st.pourEndS || nextT))));
        var isBloomLayer = (derived.length === 0 && !rec.method.outRatio && mKeyS3 !== 'aeropress' && mKeyS3 !== 'press');
        derived.push({
          name: (idx === 0 || /bloom/i.test(String(st.title || ''))) ? 'Bloom' : (POUR_NAMES[derived.length] || ('Pour ' + (derived.length + 1))),
          volumeMl: delta,
          temp: (+st.targetTempC > 0 && isFinite(+st.targetTempC)) ? Math.round(+st.targetTempC * 2) / 2 : Math.round((rec.tempC || 93) * 2) / 2,
          pattern: derived.length % 2 === 0 ? 'spiral' : 'center',
          agitation: derived.length === 0 ? 'before' : (derived.length === 1 ? 'after' : 'none'),
          agitationLabel: derived.length === 0 ? 'Swirl' : (derived.length === 1 ? 'Rao Spin' : 'Still'),
          pauseS: (isBloomLayer && isFreshBloomS3) ? 45 : (pauseEst || (derived.length === 0 ? 35 : 20)),
          flowRateMls: +st.targetFlowGs > 0 ? +st.targetFlowGs : 3.2
        });
      });
      if (!derived.length) {
        var hotTot = Math.max(30, Math.round(rec.hotPourG || rec.waterG || 250));
        if (rec.method.outRatio || mKeyS3 === 'espresso' || mKeyS3 === 'aeropress' || mKeyS3 === 'press') {
          derived = [
            { name: 'Pre-Infuse', volumeMl: Math.max(15, Math.round(hotTot * 0.25)), temp: Math.round((rec.tempC || 93) * 2) / 2, pattern: 'center', agitation: 'none', agitationLabel: 'Still', pauseS: 8, flowRateMls: 3.0 },
            { name: 'Main Body',  volumeMl: Math.max(15, hotTot - Math.max(15, Math.round(hotTot * 0.25))), temp: Math.round((rec.tempC || 93) * 2) / 2, pattern: 'spiral', agitation: 'before', agitationLabel: 'Swirl', pauseS: 15, flowRateMls: 3.2 }
          ];
        } else {
          var bl = Math.max(30, Math.min(80, Math.round((rec.doseG || 15) * 3)));
          var rem = Math.max(30, hotTot - bl);
          var p2 = Math.round(rem * 0.55);
          derived = [
            { name: 'Bloom',         volumeMl: bl, temp: Math.round((rec.tempC || 93) * 2) / 2, pattern: 'spiral', agitation: 'before', agitationLabel: 'Swirl', pauseS: isFreshBloomS3 ? 45 : 35, flowRateMls: 3.3 },
            { name: 'Sweet Core',    volumeMl: p2, temp: Math.max(85, Math.round(((rec.tempC || 93) - 1) * 2) / 2), pattern: 'spiral', agitation: 'after', agitationLabel: 'Rao Spin', pauseS: 25, flowRateMls: 3.2 },
            { name: 'Velvet Finish', volumeMl: Math.max(20, rem - p2), temp: Math.max(82, Math.round(((rec.tempC || 93) - 3) * 2) / 2), pattern: 'center', agitation: 'none', agitationLabel: 'Still', pauseS: 20, flowRateMls: 3.0 }
          ];
        }
      }
      return derived;
    }

    var livePours = getEditablePoursList();
    if (typeof a._step3SelPour !== 'number' && typeof a.brew._step3SelPour === 'number') {
      a._step3SelPour = a.brew._step3SelPour;
    }
    if (typeof a._step3SelPour !== 'number' || a._step3SelPour < 0 || a._step3SelPour >= livePours.length) {
      a._step3SelPour = 0;
    }
    a.brew._step3SelPour = a._step3SelPour;

    function commitPourState(shouldRerender, speakText) {
      if (mKeyS3 === 'xbloom') {
        a.brew.xbloomProfile = a.brew.xbloomProfile || {};
        a.brew.xbloomProfile.pours = livePours;
        a.brew.xbloomProfile.customPours = true;
        a.brew.xbloomProfile._bagKey = curBagKeyS3;
      } else {
        a.brew.customPours = livePours;
        a.brew._customPoursBagKey = curBagKeyS3;
        a.brew._customPoursMethod = rec.method.key;
      }
      var hotSum = livePours.reduce(function (s, pr) { return s + Math.max(0, Math.round(+pr.volumeMl || 0)); }, 0);
      if (hotSum > 0) {
        a.brew.hotWaterG = hotSum;
        a.brew.iceG = rec.isIced ? (rec.iceG || 0) : 0;
        a.brew.water = hotSum + a.brew.iceG + (rec.bypassG || 0);
        a.brew.ratio = Math.round((a.brew.water / Math.max(0.5, +a.brew.dose || 15)) * 10) / 10;
      }
      a.brew._step3SelPour = a._step3SelPour;
      if (livePours[0] && +livePours[0].temp > 0 && isFinite(+livePours[0].temp)) {
        a.brew.tempC = Math.round(+livePours[0].temp * 2) / 2;
        a.brew.tempF = Math.round(a.brew.tempC * 9 / 5 + 32);
      }
      syncBrewUnitAliases(a.brew);
      saveDraft();
      if (speakText && S.sayStudio) S.sayStudio(speakText, { speak: true, clipId: 'brew_recipe_updated' });
      if (shouldRerender) rerenderKeepScroll();
    }

    function rescaleLivePours(newTotalOrHotWater, opts) {
      var n = Math.max(1, livePours.length);
      var targetHot = (opts && opts.isHotTarget)
        ? Math.max(n, Math.round(newTotalOrHotWater))
        : Math.max(n, rec.isIced ? Math.max(1, Math.round(newTotalOrHotWater - (rec.iceG || 0))) : Math.round(newTotalOrHotWater));
      var minPour = Math.min(15, Math.max(1, Math.floor(targetHot / n)));
      var curSum = livePours.reduce(function (s, pr) { return s + Math.max(1, Math.round(+pr.volumeMl || 0)); }, 0) || 1;
      var acc = 0;
      livePours.forEach(function (pr, idx) {
        if (idx === n - 1) {
          pr.volumeMl = Math.max(minPour, targetHot - acc);
        } else {
          var maxAllowed = Math.max(minPour, targetHot - acc - (n - 1 - idx) * minPour);
          var raw = Math.round((Math.max(1, Math.round(+pr.volumeMl || 30)) / curSum) * targetHot);
          pr.volumeMl = Math.max(minPour, Math.min(maxAllowed, raw));
          acc += pr.volumeMl;
        }
      });
    }

    /* Drum Trio: Dose | Total Water | Ratio + Hot Carafe / Flash-Iced Toggle */
    var drumDoseValEl = dom('div', { class: 'bt-m2-drum-val', id: 'drum-dose-val', text: (isPhilips ? phSnap.doseG : rec.doseG).toFixed(1) + 'g' });
    var drumWaterValEl = dom('div', { class: 'bt-m2-drum-val', id: 'drum-water-val', text: Math.round(isPhilips ? phSnap.totalMl : rec.waterG) + 'mL' });
    var drumRatioValEl = dom('div', { class: 'bt-m2-drum-val', id: 'drum-ratio-lbl', text: '1:' + Number(rec.ratio || 16).toFixed(1) });
    var icedToggleBtn = dom('button', {
      type: 'button',
      id: 'iced-toggle-btn',
      class: 'bt-m2-drum-mode-btn' + (rec.isIced ? ' is-iced' : ''),
      'aria-pressed': String(!!rec.isIced),
      text: rec.isIced ? 'Flash-Iced' : 'Hot Carafe',
      onclick: function () {
        if (isPhilips) { openSheet('tune-recipe', { tab: 'batch' }, { title: 'Batch Settings', detent: 'full' }); return; }
        a.brew.style = rec.isIced ? stdStyleIdS3 : ((icedModeS3 && icedModeS3.id) || 'flash-iced');
        resetCustomXBloomPoursForRebalance(a);
        synthesizeScienceIntoApp(a, rec.method.key, { force: true, preserveBatch: true });
        haptic('snap');
        saveDraft();
        if (S.sayStudio) {
          var isNowIced = /iced|flash/i.test(a.brew.style);
          S.sayStudio(isNowIced
            ? ('Japanese Flash-Iced mode! Chill over crystal ice in the carafe.')
            : 'Classic Hot Carafe mode restored!', { speak: true, clipId: isNowIced ? 'brew_iced_mode' : 'brew_hot_mode' });
        }
        rerenderKeepScroll();
      }
    });

    function adjustDoseStep(delta) {
      var minD = (rec.method && rec.method.doseBounds && rec.method.doseBounds[0]) ? +rec.method.doseBounds[0] : 10;
      var maxD = (rec.method && rec.method.doseBounds && rec.method.doseBounds[1]) ? +rec.method.doseBounds[1] : 32;
      var nextD = Math.max(minD, Math.min(maxD, Math.round(((+a.brew.dose || 15) + delta) * 10) / 10));
      var rNow = +a.brew.ratio || rec.ratio || 16;
      var nextW = Math.round(nextD * rNow);
      a.brew.dose = nextD;
      a.brew.water = nextW;
      a.brew.customizedNote = 'Batch ' + nextD.toFixed(1) + 'g : ' + nextW + 'g (1:' + rNow.toFixed(1) + ')';
      if (rec.isIced) {
        var iceShareD = (rec.waterG > 0 && rec.iceG > 0) ? (rec.iceG / rec.waterG) : 0.375;
        var nextIceD = Math.max(1, Math.round(nextW * iceShareD));
        var nextHotD = Math.max(livePours.length, nextW - nextIceD);
        rec.iceG = nextIceD;
        a.brew.iceG = nextIceD;
        a.brew.hotWaterG = nextHotD;
        rescaleLivePours(nextHotD, { isHotTarget: true });
      } else {
        a.brew.iceG = 0;
        a.brew.hotWaterG = Math.max(livePours.length, nextW - (rec.bypassG || 0));
        rescaleLivePours(a.brew.hotWaterG, { isHotTarget: true });
      }
      if (mKeyS3 === 'aiden' && !isRecipeLockedFor(a, 'aiden')) rescaleAidenGrindForWater(a, nextW, a.brew.style);
      haptic('tick');
      commitPourState(true, 'Dose adjusted to ' + nextD.toFixed(1) + ' grams (' + nextW + ' mL total).');
    }

    function adjustRatioStep(delta) {
      var minR = rec.method && rec.method.outRatio ? 1.5 : 2.0;
      var maxR = rec.method && rec.method.outRatio ? 6.0 : 19.0;
      var nextR = Math.max(minR, Math.min(maxR, Math.round(((+a.brew.ratio || rec.ratio || 16) + delta) * 10) / 10));
      var nextW = Math.round((+a.brew.dose || 15) * nextR);
      a.brew.ratio = nextR;
      a.brew.water = nextW;
      a.brew.customizedNote = 'Ratio 1:' + nextR.toFixed(1) + ' (' + (+a.brew.dose || 15).toFixed(1) + 'g : ' + nextW + 'g)';
      if (rec.isIced) {
        var iceShareR = (rec.waterG > 0 && rec.iceG > 0) ? (rec.iceG / rec.waterG) : 0.375;
        var nextIceR = Math.max(1, Math.round(nextW * iceShareR));
        var nextHotR = Math.max(livePours.length, nextW - nextIceR);
        rec.iceG = nextIceR;
        a.brew.iceG = nextIceR;
        a.brew.hotWaterG = nextHotR;
        rescaleLivePours(nextHotR, { isHotTarget: true });
      } else {
        a.brew.iceG = 0;
        a.brew.hotWaterG = Math.max(livePours.length, nextW - (rec.bypassG || 0));
        rescaleLivePours(a.brew.hotWaterG, { isHotTarget: true });
      }
      if (mKeyS3 === 'aiden' && !isRecipeLockedFor(a, 'aiden')) rescaleAidenGrindForWater(a, nextW, a.brew.style);
      haptic('tick');
      commitPourState(true, 'Brew ratio set to 1:' + nextR.toFixed(1) + ' (' + nextW + ' mL total).');
    }

    var drumTrioEl = dom('div', { class: 'walnut-deck bt-m2-drum-trio', id: 'bt-step3-drum-trio' },
      dom('div', { class: 'bt-m2-drum-cell drum-wheel' },
        dom('span', { class: 'bt-m2-drum-lbl', text: 'Beans' }),
        drumDoseValEl,
        dom('div', { class: 'bt-m2-drum-btns' },
          dom('button', { type: 'button', class: 'bt-m2-drum-btn drum-step-btn', 'data-drum-step': 'dose-', 'aria-label': 'Decrease beans dose', text: '-', onclick: function () { adjustDoseStep(-0.5); } }),
          dom('button', { type: 'button', class: 'bt-m2-drum-btn drum-step-btn', 'data-drum-step': 'dose+', 'aria-label': 'Increase beans dose', text: '+', onclick: function () { adjustDoseStep(0.5); } })
        )
      ),
      dom('div', { class: 'bt-m2-drum-cell drum-wheel' },
        dom('span', { class: 'bt-m2-drum-lbl', text: rec.method.outRatio ? 'Yield' : 'Total Water' }),
        drumWaterValEl,
        icedToggleBtn
      ),
      dom('div', { class: 'bt-m2-drum-cell drum-wheel' },
        dom('span', { class: 'bt-m2-drum-lbl', text: 'Ratio' }),
        drumRatioValEl,
        dom('div', { class: 'bt-m2-drum-btns' },
          dom('button', { type: 'button', class: 'bt-m2-drum-btn drum-step-btn', 'data-drum-step': 'ratio-', 'aria-label': 'Decrease ratio', text: '-', onclick: function () { adjustRatioStep(-0.5); } }),
          dom('button', { type: 'button', class: 'bt-m2-drum-btn drum-step-btn', 'data-drum-step': 'ratio+', 'aria-label': 'Increase ratio', text: '+', onclick: function () { adjustRatioStep(0.5); } })
        )
      )
    );

    /* Interactive Borosilicate Glass Carafe SVG (#carafe-builder-svg) */
    var carafeSvgEl = S.svgEl ? S.svgEl('svg', { id: 'carafe-builder-svg', viewBox: '0 0 340 206', width: '340', height: '206', role: 'img', 'aria-label': 'Interactive Borosilicate Carafe Layers' }) : null;
    var sculptTitleEl = dom('b', { style: 'font-size:0.86rem;color:var(--ink)', id: 'sculpt-title' });
    var sculptSumEl = dom('span', { class: 'bt-num', style: 'font-size:0.74rem;color:var(--ink-secondary)', id: 'sculpt-summary' });
    var sculptMlLblEl = dom('span', { class: 'bt-num', style: 'font-size:0.78rem;font-weight:800', id: 'sculpt-ml-lbl' });
    var sculptTempLblEl = dom('span', { class: 'bt-num', style: 'font-size:0.78rem;font-weight:800', id: 'sculpt-temp-lbl' });
    var sculptPauseBtn = dom('button', {
      type: 'button',
      id: 'sculpt-pause-btn',
      class: 'ink-stamp',
      style: 'padding:6px 10px;font-size:0.76rem;min-height:36px',
      onclick: function () {
        var curP = livePours[a._step3SelPour];
        if (!curP) return;
        var curPause = Math.round(+curP.pauseS || 0);
        var nextIdx = (PAUSE_STEPS.indexOf(curPause) + 1) % PAUSE_STEPS.length;
        curP.pauseS = PAUSE_STEPS[nextIdx];
        haptic('tick');
        commitPourState(true, 'Drawdown pause for layer ' + (a._step3SelPour + 1) + ' set to ' + curP.pauseS + ' seconds.');
      }
    });
    var sculptMlSvg = S.svgEl ? S.svgEl('svg', { id: 'sculpt-ml-svg', viewBox: '0 0 144 26', width: '144', height: '26', style: 'width:100%;height:auto;cursor:ew-resize;touch-action:none' }) : null;
    var sculptTempSvg = S.svgEl ? S.svgEl('svg', { id: 'sculpt-temp-svg', viewBox: '0 0 144 26', width: '144', height: '26', style: 'width:100%;height:auto;cursor:ew-resize;touch-action:none' }) : null;
    var hexPreviewEl = dom('div', { class: 'lens-lab bt-num', id: 'lab-ble-packet', style: 'font-family:var(--font-mono);font-size:0.72rem;color:#E6CCB5;background:rgba(0,0,0,0.28);padding:5px 8px;border-radius:8px;word-break:break-all' });

    function compute0xFFE1HexPreview() {
      var codecs = (typeof window !== 'undefined' && window.BTBleCodecs) ? window.BTBleCodecs : null;
      var encFn = (codecs && codecs.commands && typeof codecs.commands.encodeXBloomRecipePayload === 'function')
        ? codecs.commands.encodeXBloomRecipePayload
        : (codecs && typeof codecs.encodeXBloomRecipePayload === 'function'
            ? codecs.encodeXBloomRecipePayload
            : (typeof window !== 'undefined' && window.BTBle && typeof window.BTBle.encodeXBloomRecipePayload === 'function'
                ? window.BTBle.encodeXBloomRecipePayload
                : null));
      var xb = a.brew.xbloomProfile || {};
      var isOrigXb = (xb.model || 'studio') === 'original';
      var activeGk = getActiveGrinderKey(a);
      var isExtOrPgGk = /^preground/.test(activeGk) || (activeGk && activeGk !== 'xbloom-studio' && activeGk !== 'xbloom-original' && activeGk !== 'other');
      var isWholeBean = (mKeyS3 === 'xbloom') && (xb.xbMode ? xb.xbMode === 'built_in' : (xb.grinderOn !== false && !xb.preGround && !xb.useExternalGrinder && !isExtOrPgGk));
      var omniMapS3 = mapGrinderClicks(a.brew.grindUm, isOrigXb ? 'xbloom-original' : 'xbloom-studio', 'xbloom', a);
      var prof = {
        model: xb.model || 'studio',
        doseG: +a.brew.dose || 15,
        ratio: +xb.ratio || +a.brew.ratio || 16,
        preGround: !isWholeBean,
        wholeBean: isWholeBean,
        grinderOn: isWholeBean,
        useExternalGrinder: !!(xb.useExternalGrinder || xb.xbMode === 'external'),
        opcode: isWholeBean ? 0x41 : 0x44,
        grindStep: isWholeBean ? omniMapS3.clicks : 0xFE,
        grindRpm: isWholeBean ? (isOrigXb ? 85 : (xb.rpm || 70)) : 0,
        rpm: isWholeBean ? (isOrigXb ? 85 : (xb.rpm || 70)) : 0,
        agitationLockedOff: !!(xb.agitationLockedOff || xb.vessel === 'third_party'),
        vessel: xb.vessel || 'omni2',
        pours: livePours
      };
      if (encFn) {
        try {
          var bytes = encFn(prof, { preGround: prof.preGround, wholeBean: prof.wholeBean });
          if (bytes && bytes.length) {
            var hx = Array.prototype.map.call(bytes, function (b) {
              var s = b.toString(16).toUpperCase();
              return s.length < 2 ? '0' + s : s;
            }).join(' ');
            return '0xFFE1 (' + bytes.length + 'B): ' + hx;
          }
        } catch (_) {}
      }
      return '0xFFE1: 58 42 ' + (prof.preGround ? '44' : '41') + ' \u00B7 ' + livePours.length + ' pours \u00B7 ' + Math.round(+a.brew.water || 250) + 'mL';
    }

    function renderCarafeSvgLive() {
      if (!carafeSvgEl) return;
      var liquidTop = 58, liquidBot = 194;
      var availH = liquidBot - liquidTop - (rec.isIced ? 28 : 0);
      var hotSum = livePours.reduce(function (s, pr) { return s + Math.max(1, Math.round(+pr.volumeMl || 0)); }, 0) || 1;
      var defs = '<defs><clipPath id="carafeClip"><path d="M 102 20 L 218 20 L 202 54 L 238 162 Q 243 196 208 198 L 112 198 Q 77 196 82 162 L 118 54 Z"/></clipPath>';
      livePours.forEach(function (pr, idx) {
        var pair = POUR_PALETTE[idx % POUR_PALETTE.length];
        defs += '<linearGradient id="pgrad' + idx + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="' + pair[0] + '"/><stop offset="100%" stop-color="' + pair[1] + '"/></linearGradient>';
      });
      defs += '</defs>';

      var bands = '', badges = '', curY = liquidTop;
      livePours.forEach(function (pr, idx) {
        var ml = Math.max(1, Math.round(+pr.volumeMl || 30));
        var h = Math.max(24, (ml / hotSum) * availH);
        var sel = idx === a._step3SelPour;
        var midY = curY + h / 2;
        var pName = pr.name || (idx === 0 ? 'Bloom' : (POUR_NAMES[idx] || ('Pour ' + (idx + 1))));
        var tTxt = tempUnitDisplay(pr.temp || rec.tempC || 93);
        bands += '<g data-pour-idx="' + idx + '" style="cursor:pointer">'
          + '<rect x="70" y="' + curY.toFixed(1) + '" width="180" height="' + (h + 1).toFixed(1) + '" fill="url(#pgrad' + idx + ')"/>'
          + '<line x1="72" y1="' + curY.toFixed(1) + '" x2="248" y2="' + curY.toFixed(1) + '" stroke="rgba(255,250,235,0.78)" stroke-width="1.6"/>'
          + '</g>';
        badges += '<g data-pour-idx="' + idx + '" style="cursor:pointer">'
          + '<rect x="76" y="' + (midY - 10.5).toFixed(1) + '" width="168" height="21" rx="10.5" fill="' + (sel ? '#FFFDF7' : 'rgba(248,242,230,0.94)') + '" stroke="' + (sel ? '#C84B31' : '#5A3B1E') + '" stroke-width="' + (sel ? '2.2' : '1.3') + '"/>'
          + '<text x="160" y="' + (midY + 3.8).toFixed(1) + '" text-anchor="middle" fill="#2B1B10" font-size="10.5" font-weight="700">'
          + (idx + 1) + '. ' + escHtmlLocal(pName) + ' \u00B7 ' + ml + 'mL \u00B7 ' + escHtmlLocal(tTxt) + '</text>'
          + '</g>';
        curY += h;
      });
      if (rec.isIced) {
        bands += '<g><rect x="72" y="' + curY.toFixed(1) + '" width="176" height="32" fill="#B9E2EC"/>'
          + '<rect x="104" y="' + (curY + 5).toFixed(1) + '" width="22" height="17" rx="4" fill="#F2FCFF" stroke="#4D8091" stroke-width="1.4" transform="rotate(-6 115 ' + (curY + 13) + ')"/>'
          + '<rect x="148" y="' + (curY + 6).toFixed(1) + '" width="24" height="17" rx="4" fill="#F2FCFF" stroke="#4D8091" stroke-width="1.4" transform="rotate(5 160 ' + (curY + 13) + ')"/>'
          + '<rect x="190" y="' + (curY + 5).toFixed(1) + '" width="22" height="17" rx="4" fill="#F2FCFF" stroke="#4D8091" stroke-width="1.4"/></g>';
        badges += '<g><rect x="104" y="' + (curY + 5).toFixed(1) + '" width="112" height="19" rx="9.5" fill="rgba(240,252,255,0.92)" stroke="#3B7182" stroke-width="1.3"/>'
          + '<text x="160" y="' + (curY + 18).toFixed(1) + '" text-anchor="middle" fill="#174959" font-size="10.5" font-weight="700">' + (rec.iceG || Math.round(rec.waterG * 0.35)) + 'g Carafe Ice</text></g>';
      }
      var spark = '<g>', spPts = [];
      livePours.forEach(function (pr, idx) {
        var sx = 16 + idx * (48 / Math.max(1, livePours.length - 1));
        var tc = Math.max(40, Math.min(100, +pr.temp || rec.tempC || 93));
        var sy = 156 - ((tc - 80) / 20) * 72;
        sy = Math.max(66, Math.min(156, sy));
        spPts.push(sx.toFixed(1) + ',' + sy.toFixed(1));
        spark += '<circle cx="' + sx.toFixed(1) + '" cy="' + sy.toFixed(1) + '" r="4" fill="#C84B31" stroke="#FFF8EC" stroke-width="1.4"/>';
      });
      spark = '<polyline points="' + spPts.join(' ') + '" fill="none" stroke="#C84B31" stroke-width="1.6" stroke-dasharray="3 2"/>' + spark + '<text x="40" y="176" text-anchor="middle" fill="#6E523B" font-size="10" font-weight="700">Temp Curve</text></g>';

      carafeSvgEl.innerHTML = defs
        + '<path d="M 202 44 L 258 44 Q 272 44 276 60 L 288 118" fill="none" stroke="#3B332E" stroke-width="11" stroke-linecap="round"/>'
        + '<path d="M 202 44 L 258 44 Q 272 44 276 60 L 288 118" fill="none" stroke="#574C45" stroke-width="5" stroke-linecap="round"/>'
        + '<path d="M 102 20 L 218 20 L 202 54 L 238 162 Q 243 196 208 198 L 112 198 Q 77 196 82 162 L 118 54 Z" fill="rgba(255,253,247,0.72)"/>'
        + '<g clip-path="url(#carafeClip)">' + bands + '</g>'
        + '<rect x="112" y="34" width="96" height="19" rx="6" fill="#433B36" stroke="#231B16" stroke-width="2"/>'
        + '<ellipse cx="160" cy="20" rx="58" ry="7.5" fill="rgba(255,255,255,0.65)" stroke="#2B1B10" stroke-width="2.2"/>'
        + '<path d="M 102 20 L 118 54 L 82 162 Q 77 196 112 198 L 208 198 Q 243 196 238 162 L 202 54 L 218 20" fill="none" stroke="#2B1B10" stroke-width="2.4" stroke-linejoin="round"/>'
        + '<path d="M 120 62 L 91 162" fill="none" stroke="rgba(255,255,255,0.65)" stroke-width="3.5" stroke-linecap="round"/>'
        + badges + spark;
    }

    function syncSculptReadouts() {
      var curP = livePours[a._step3SelPour] || livePours[0];
      if (!curP) return;
      var pName = curP.name || (a._step3SelPour === 0 ? 'Bloom' : (POUR_NAMES[a._step3SelPour] || ('Pour ' + (a._step3SelPour + 1))));
      var ml = Math.max(1, Math.round(+curP.volumeMl || 45));
      var tC = Math.max(4, Math.min(100, Math.round((+curP.temp || rec.tempC || 93) * 2) / 2));
      var patStr = String(curP.pattern || 'spiral');
      patStr = patStr.charAt(0).toUpperCase() + patStr.slice(1);
      var pSec = Math.max(0, Math.round(+curP.pauseS || 0));
      sculptTitleEl.textContent = 'Pour ' + (a._step3SelPour + 1) + ' · ' + pName;
      sculptSumEl.textContent = ml + 'mL · ' + tempUnitDisplay(tC) + ' · ' + patStr + ' · ' + pSec + 's';
      sculptMlLblEl.textContent = ml + ' mL';
      sculptTempLblEl.textContent = tempUnitDisplay(tC);
      sculptPauseBtn.textContent = 'Pause ' + pSec + 's \u21BB';
      var hotTot = livePours.reduce(function (s, pr) { return s + Math.max(0, Math.round(+pr.volumeMl || 0)); }, 0);
      drumWaterValEl.textContent = (hotTot + (rec.iceG || 0)) + 'mL';
      if (+a.brew.dose > 0) drumRatioValEl.textContent = '1:' + ((hotTot + (rec.iceG || 0)) / +a.brew.dose).toFixed(1);
      var lbt = (typeof document !== 'undefined') ? document.getElementById('launch-bar-title') : null;
      if (lbt) lbt.textContent = (rec.method.short || rec.method.label) + ' \u00B7 ' + livePours.length + ' Pours \u00B7 ' + (+a.brew.dose || rec.doseG).toFixed(1) + 'g : ' + (hotTot + (rec.iceG || 0)) + 'mL \u00B7 ' + fmtClock(rec.totalSecs, false);
      hexPreviewEl.textContent = compute0xFFE1HexPreview();

      if (sculptMlSvg) {
        var mlW = Math.max(10, Math.min(128, Math.round(((Math.max(25, ml) - 25) / 155) * 128)));
        sculptMlSvg.innerHTML = '<rect x="6" y="8" width="132" height="10" rx="5" fill="rgba(43,27,16,0.14)"/>'
          + '<rect x="6" y="8" width="' + mlW + '" height="10" rx="5" fill="#C84B31"/>'
          + '<circle cx="' + (6 + mlW) + '" cy="13" r="9" fill="#E8B968" stroke="#2B1B10" stroke-width="2"/>';
      }
      if (sculptTempSvg) {
        var tW = Math.max(10, Math.min(128, Math.round(((Math.max(85, tC) - 85) / 15) * 128)));
        sculptTempSvg.innerHTML = '<rect x="6" y="8" width="132" height="10" rx="5" fill="rgba(43,27,16,0.14)"/>'
          + '<rect x="6" y="8" width="' + tW + '" height="10" rx="5" fill="#D5714E"/>'
          + '<circle cx="' + (6 + tW) + '" cy="13" r="9" fill="#FFFDF7" stroke="#2B1B10" stroke-width="2"/>';
      }
    }

    if (carafeSvgEl) {
      carafeSvgEl.addEventListener('click', function (ev) {
        var g = ev.target && ev.target.closest ? ev.target.closest('[data-pour-idx]') : null;
        if (!g) return;
        var idx = parseInt(g.getAttribute('data-pour-idx'), 10);
        if (isNaN(idx) || !livePours[idx]) return;
        a._step3SelPour = idx;
        a.brew._step3SelPour = idx;
        saveDraft();
        renderCarafeSvgLive();
        syncSculptReadouts();
        haptic('tick');
        if (S.sayStudio) S.sayStudio('Sculpting Pour ' + (idx + 1) + ': ' + Math.round(+livePours[idx].volumeMl || 45) + 'mL at ' + tempUnitDisplay(livePours[idx].temp || 93) + '.', { speak: true, clipId: 'brew_sculpt_pour' });
      });
    }
    if (sculptMlSvg && S.bindPointerScrub) {
      S.bindPointerScrub(sculptMlSvg, function (nx) {
        var curP = livePours[a._step3SelPour];
        if (!curP) return;
        curP.volumeMl = Math.max(25, Math.min(180, Math.round(25 + nx * 155)));
        renderCarafeSvgLive();
        syncSculptReadouts();
      }, function () {
        var curP = livePours[a._step3SelPour];
        commitPourState(true, curP ? ('Layer ' + (a._step3SelPour + 1) + ' volume set to ' + curP.volumeMl + ' mL.') : '');
      });
    }
    if (sculptTempSvg && S.bindPointerScrub) {
      S.bindPointerScrub(sculptTempSvg, function (nx) {
        var curP = livePours[a._step3SelPour];
        if (!curP) return;
        curP.temp = Math.max(85, Math.min(100, Math.round((85 + nx * 15) * 2) / 2));
        renderCarafeSvgLive();
        syncSculptReadouts();
      }, function () {
        var curP = livePours[a._step3SelPour];
        commitPourState(true, curP ? ('Layer ' + (a._step3SelPour + 1) + ' temp set to ' + tempUnitDisplay(curP.temp) + '.') : '');
      });
    }
    renderCarafeSvgLive();
    syncSculptReadouts();

    var carafeCardEl = dom('div', { class: 'kraft-tag kraft-stitched bt-m2-carafe-wrap', id: 'bt-step3-carafe-card' },
      dom('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px;flex-wrap:wrap' },
        dom('span', { class: 'bt-kicker', text: 'Borosilicate Pour Layers (' + livePours.length + ')' }),
        dom('div', { style: 'display:flex;gap:6px;flex-wrap:wrap' },
          dom('button', {
            type: 'button',
            id: 'bt-step3-add-pour-btn',
            class: 'ink-stamp',
            style: 'padding:4px 9px;font-size:0.74rem;min-height:32px',
            text: '+ Pour',
            onclick: function () {
              if (livePours.length >= 5) {
                showToast('5 pours is the maximum sweet ceiling before bed stalling.');
                return;
              }
              var idx = livePours.length;
              var activeHotTargetAdd = livePours.reduce(function (s, pr) { return s + Math.max(1, Math.round(+pr.volumeMl || 0)); }, 0) || Math.round(rec.hotPourG || rec.waterG || 250);
              livePours.push({
                name: POUR_NAMES[idx] || ('Pour ' + (idx + 1)),
                volumeMl: 55,
                temp: Math.max(85, Math.round(((rec.tempC || 93) - 2) * 2) / 2),
                pattern: 'center',
                agitation: 'none',
                agitationLabel: 'Still',
                pauseS: 20,
                flowRateMls: 3.1
              });
              rescaleLivePours(activeHotTargetAdd, { isHotTarget: true });
              a._step3SelPour = livePours.length - 1;
              haptic('snap');
              commitPourState(true, 'Added Pour ' + livePours.length + ' inside your borosilicate carafe!');
            }
          }),
          dom('button', {
            type: 'button',
            id: 'bt-step3-split-pour-btn',
            class: 'ink-stamp',
            style: 'padding:4px 9px;font-size:0.74rem;min-height:32px',
            text: '- Split',
            onclick: function () {
              if (livePours.length <= 2) {
                showToast('Keep at least 2 stages for balanced extraction.');
                return;
              }
              var activeHotTargetSplit = livePours.reduce(function (s, pr) { return s + Math.max(1, Math.round(+pr.volumeMl || 0)); }, 0) || Math.round(rec.hotPourG || rec.waterG || 250);
              livePours.pop();
              rescaleLivePours(activeHotTargetSplit, { isHotTarget: true });
              a._step3SelPour = Math.min(a._step3SelPour, livePours.length - 1);
              haptic('tick');
              commitPourState(true, 'Merged into a crisp ' + livePours.length + '-pour structure!');
            }
          })
        )
      ),
      carafeSvgEl,
      dom('div', { style: 'border-top:1px dashed rgba(43,27,16,0.22);padding-top:10px;margin-top:8px;display:flex;flex-direction:column;gap:8px' },
        dom('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap' },
          sculptTitleEl,
          sculptSumEl
        ),
        dom('div', { class: 'bt-m2-sculpt-sliders' },
          dom('div', { class: 'bt-m2-slider-box' },
            dom('div', { style: 'display:flex;justify-content:space-between;gap:6px' },
              dom('span', { style: 'font-size:0.74rem;font-weight:700', text: 'Pour Volume' }),
              sculptMlLblEl
            ),
            sculptMlSvg
          ),
          dom('div', { class: 'bt-m2-slider-box' },
            dom('div', { style: 'display:flex;justify-content:space-between;gap:6px' },
              dom('span', { style: 'font-size:0.74rem;font-weight:700', text: 'Kettle Temp' }),
              sculptTempLblEl
            ),
            sculptTempSvg
          )
        ),
        dom('div', { style: 'display:flex;flex-wrap:wrap;gap:5px;align-items:center', role: 'group', 'aria-label': 'Pour Stream Pattern' },
          ['center', 'spiral', 'circular', 'pulse'].map(function (patKey) {
            var curP = livePours[a._step3SelPour] || {};
            var active = String(curP.pattern || 'spiral').toLowerCase() === patKey;
            var lbl = patKey.charAt(0).toUpperCase() + patStrTail(patKey);
            return dom('button', {
              type: 'button',
              class: 'ink-stamp',
              'data-pat': patKey,
              'aria-selected': String(active),
              style: 'padding:5px 9px;font-size:0.75rem;min-height:34px',
              text: lbl,
              onclick: function () {
                var p = livePours[a._step3SelPour];
                if (!p) return;
                p.pattern = patKey;
                haptic('tick');
                commitPourState(true, 'Stream set to ' + lbl + ' for Pour ' + (a._step3SelPour + 1) + '.');
              }
            });
          })
        ),
        dom('div', { style: 'display:flex;flex-wrap:wrap;gap:5px;align-items:center', role: 'group', 'aria-label': 'Agitation & Pause' },
          AGIT_MODES.map(function (ag) {
            var curP = livePours[a._step3SelPour] || {};
            var curAgit = curP.agitation === true ? 'before' : (curP.agitation === false || !curP.agitation ? 'none' : String(curP.agitation));
            var active = curAgit === ag.id;
            return dom('button', {
              type: 'button',
              class: 'ink-stamp',
              'data-agit': ag.id,
              'aria-selected': String(active),
              style: 'padding:5px 9px;font-size:0.75rem;min-height:34px',
              text: ag.label,
              onclick: function () {
                var p = livePours[a._step3SelPour];
                if (!p) return;
                p.agitation = ag.id === 'none' ? false : ag.id;
                p.agitationLabel = ag.label;
                haptic('tick');
                commitPourState(true, 'Agitation set to ' + ag.label + '.');
              }
            });
          }),
          sculptPauseBtn
        )
      )
    );
    function patStrTail(k) { return k.slice(1); }

    var launchBarEl = dom('div', { class: 'walnut-deck', id: 'bt-step3-launch-bar', style: 'padding:12px 14px;display:flex;flex-direction:column;gap:8px' },
      hexPreviewEl,
      dom('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap' },
        dom('span', { id: 'launch-bar-title', style: 'font-size:0.8rem;font-weight:700;color:#FAF2E4', text: ((rec.method.short || rec.method.label) + ' \u00B7 ' + livePours.length + ' Pours \u00B7 ' + rec.doseG.toFixed(1) + 'g : ' + Math.round(rec.waterG) + 'mL \u00B7 ' + fmtClock(rec.totalSecs, false)) }),
        dom('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;align-items:center' },
          dom('button', {
            type: 'button',
            class: 'bt-tactile-btn bt-tactile-btn--soft',
            style: 'min-height:38px;padding:0 12px;font-size:0.78rem',
            text: 'Fine-Tune Units',
            onclick: function () { openSheet('tune-recipe', { tab: 'batch' }, { title: 'Tune Dose, Water, Ratio & Units', detent: 'full' }); }
          }),
          dom('button', {
            type: 'button',
            id: 'bt-step3-push-brew-btn',
            class: 'bt-tactile-btn bt-tactile-btn--copper copper-paddle',
            style: 'min-height:40px;padding:0 14px;font-size:0.82rem',
            text: mKeyS3 === 'xbloom' ? 'Push & Brew \u2192' : 'Start Timer \u2192',
            onclick: function () {
              if (mKeyS3 === 'xbloom') {
                var bleS3 = (typeof window !== 'undefined' && window.BTBle) ? window.BTBle : null;
                var bleSt3 = (bleS3 && typeof bleS3.getState === 'function') ? (bleS3.getState() || {}) : {};
                if (bleSt3.xbloomConnected || bleSt3.simulatorActive) {
                  var xbBtn = document.getElementById('bt-xbloom-send-ble-btn');
                  if (xbBtn) xbBtn.click();
                }
              }
              AudioCoach.unlock();
              haptic('snap');
              a._autoStartTimerOnEnter = true;
              goBrewStep('timer');
            }
          })
        )
      )
    );

    var step3FieldHelpRow = (sh && typeof sh.buildFieldHelpButton === 'function')
      ? dom('div', { class: 'bt-pill-row no-print', id: 'bt-step3-field-help-row', style: 'align-items:center;gap:6px' },
          dom('span', { class: 'bt-kicker', style: 'margin-right:2px', text: 'Ask Beanjamin:' }),
          sh.buildFieldHelpButton('dose', { label: 'Dose?' }),
          sh.buildFieldHelpButton('ratio', { label: 'Ratio?' }),
          sh.buildFieldHelpButton('temp', { label: 'Temp?' }),
          sh.buildFieldHelpButton('grind', { label: 'Grind?' })
        )
      : null;

    var heroScienceBtn = dom('button', {
      type: 'button',
      class: 'bt-recipe-science-hero-btn no-print',
      id: 'bt-recipe-science-why-btn',
      'data-science-why': 'all',
      onclick: function () { openScienceWhySheet('all'); }
    },
      dom('span', { class: 'bt-recipe-science-hero-lhs' },
        ico('xray-loupe', 18),
        dom('span', { class: 'bt-recipe-science-hero-copy' },
          dom('b', { text: 'Why These Numbers? (Show the Science)' }),
          dom('span', { text: 'Step-by-step physics for your temp, grind, ratio, roast age & water' })
        )
      ),
      dom('span', { class: 'bt-recipe-science-hero-cta no-print', text: '6 Breakdowns \u2192' })
    );

    /* 3. Single-Row Action Pills (NO multi-line wrapping!) */
    var stylePills = getSubModesFor(rec.method.key).slice(0, 3);
    var actionStrip = dom('div', { class: 'bt-action-row-1line no-print', role: 'toolbar', 'aria-label': 'Recipe Quick Actions' },
      roasterGuide ? dom('button', {
        type: 'button',
        class: 'bt-chip-v6 bt-chip-accent is-active',
        onclick: function () {
          if (roasterGuide.dose_g > 0) a.brew.dose = +roasterGuide.dose_g;
          if (roasterGuide.water_g > 0) {
            a.brew.water = +roasterGuide.water_g;
            if (roasterGuide.ratio > 0) a.brew.ratio = +roasterGuide.ratio;
            else if (a.brew.dose > 0) a.brew.ratio = +(a.brew.water / a.brew.dose).toFixed(1);
          } else if (roasterGuide.ratio > 0) {
            a.brew.ratio = +roasterGuide.ratio;
            if (a.brew.dose > 0) a.brew.water = Math.round(a.brew.dose * a.brew.ratio);
          }
          if (roasterGuide.temp_c > 0) {
            a.brew.tempC = +roasterGuide.temp_c;
            a.brew.tempF = Math.round(a.brew.tempC * 9 / 5 + 32);
          } else if (roasterGuide.temp_f > 0) {
            a.brew.tempF = Math.round(+roasterGuide.temp_f);
            a.brew.tempC = Math.round(((+roasterGuide.temp_f - 32) * 5 / 9) * 2) / 2;
          }
          delete a.brew.aidenCustom;
          resetLegacyAdjust(a);
          a.brew.customizedNote = 'Roaster Guide (' + a.brew.dose + 'g : ' + a.brew.water + 'g @ ' + a.brew.tempF + ' \u00B0F)';
          haptic('celebrate');
          saveDraft();
          showToast('Applied Published Roaster Brew Guide!');
          rerender();
        }
      }, ico('spark-star', 15), dom('span', { text: 'Use Roaster Guide' })) : null,
      stylePills.map(function (sp) {
        var on = (a.brew.style || stylePills[0].id) === sp.id;
        return dom('button', {
          type: 'button',
          class: 'bt-chip-v6' + (on ? ' is-active' : ''),
          'aria-pressed': String(on),
          text: sp.label,
          onclick: function () {
            if (on) return;
            if (isRecipeLockedFor(a, rec.method.key)) {
              haptic('tick');
              showToast('Gold-Seal Recipe is locked — tap Unlock above before switching brew style.');
              return;
            }
            a.brew.style = sp.id;
            delete a.brew.aidenCustom;
            delete a.brew.xbloomProfile;
            resetLegacyAdjust(a);
            synthesizeScienceIntoApp(a, rec.method.key, { force: true, ignoreHistory: true });
            haptic('tick');
            saveDraft();
            rerender();
          }
        });
      }),
      dom('button', {
        type: 'button',
        class: 'bt-chip-v6 bt-chip-soft',
        'data-bt-step3-water-btn': '1',
        title: 'GH = mineral hardness (pulls sweet fruit flavors) · KH = acid buffer (softens sharp sourness). Tap to switch water profile.',
        onclick: function () { openSheet('water-quick-pick', {}, { title: 'Select Brew Water Profile', detent: 'full' }); }
      }, ico('droplet', 15), dom('span', {
        text: (function () {
          var wCur = resolveActiveWaterObj(a);
          var wCfg = getActiveWaterConfig(a);
          return 'Water: ' + (wCur.short || wCur.label) + ' (' + wCfg.gh + ' GH · ' + wCfg.kh + ' KH)';
        })()
      })),
      dom('button', {
        type: 'button',
        class: 'bt-chip-v6 bt-chip-soft',
        onclick: function () { openSheet('brew-twin', {}, { title: 'Brew Twin Cross-Brewer Translator', detent: 'half' }); }
      }, ico('brew-twin', 15), dom('span', { text: 'Brew Twin (Switch Brewer)' })),
      dom('button', {
        type: 'button',
        class: 'bt-chip-v6 bt-chip-soft',
        onclick: function () { openSheet('share-qr-passport', {}, { title: 'Share QR Recipe Passport', detent: 'full' }); }
      }, ico('qr-passport', 15), dom('span', { text: 'Share QR Passport' })),
      dom('button', {
        type: 'button',
        id: 'bt-step3-print-card-btn',
        class: 'bt-chip-v6 bt-chip-soft no-print',
        title: 'Print or Save PDF Brew Card',
        onclick: function () {
          haptic('tick');
          if (typeof window !== 'undefined' && typeof window.print === 'function') {
            window.print();
          } else {
            showToast('Use your browser Print menu to save as PDF.');
          }
        }
      }, makePrintIcon(15), dom('span', { text: 'Print / Save PDF Brew Card' }))
    );

    /* 4. Top-of-Card Kettle Warm Target (#bt-step3-kettle-fill-pill) + 1-Tap BLE Kettle Target Sync Pill (#bt-step3-kettle-ble-btn) */
    if (stageEl._kettleBleCleanup) {
      try { stageEl._kettleBleCleanup(); } catch (e) {}
      stageEl._kettleBleCleanup = null;
    }
    var kettleBleBtn = null;
    var isSelfHeatingMachine = /^(xbloom|aiden|philips5500|espresso|lever_espresso|drip|pod|cold|cold_drip)$/i.test(rec.method.key);
    if (!isSelfHeatingMachine) {
      var tempDisplay = rec.tempF + ' \u00B0F';
      var kettleBleTxtEl = dom('span', { text: 'Pair BLE Kettle' });
      kettleBleBtn = dom('button', {
        type: 'button',
        id: 'bt-step3-kettle-ble-btn',
        class: 'bt-chip-v6 bt-chip-soft no-print',
        style: 'min-height:34px;padding:0 10px;font-size:0.75rem;font-weight:800',
        onclick: function () {
          var ble = (typeof window !== 'undefined' && window.BTBle) ? window.BTBle : null;
          if (!ble) {
            openSheet('ble-devices', null, { detent: 'full', title: 'Bluetooth Scales, R2, Omni & Smart Gear' });
            return;
          }
          var pushTarget = function () {
            var fn = typeof ble.setKettleTargetTemp === 'function'
              ? ble.setKettleTargetTemp.bind(ble)
              : (typeof ble.setKettleTemp === 'function' ? ble.setKettleTemp.bind(ble) : null);
            if (!fn) return Promise.resolve(false);
            return Promise.resolve(fn(rec.tempC, true));
          };
          var curSt = (typeof ble.getState === 'function') ? (ble.getState() || {}) : {};
          if (curSt.kettleConnected || curSt.simulatorActive) {
            pushTarget().then(function () {
              haptic('snap');
              syncKettlePill();
              showToast('Sent ' + tempDisplay + ' target to Stagg EKG Kettle!');
            }).catch(function () {});
          } else if (typeof ble.connectKettle === 'function') {
            Promise.resolve(ble.connectKettle()).then(function () {
              return pushTarget();
            }).then(function () {
              haptic('snap');
              syncKettlePill();
              showToast('Sent ' + tempDisplay + ' target to Stagg EKG Kettle!');
            }).catch(function () {});
          } else {
            openSheet('ble-devices', null, { detent: 'full', title: 'Bluetooth Scales, R2, Omni & Smart Gear' });
          }
        }
      }, ico('ble-wave', 13), kettleBleTxtEl);

      function syncKettlePill(stArg) {
        var bleRef = (typeof window !== 'undefined' && window.BTBle) ? window.BTBle : null;
        var st = stArg || ((bleRef && typeof bleRef.getState === 'function') ? (bleRef.getState() || {}) : {});
        var kActive = !!(st.kettleConnected || st.simulatorActive);
        if (kActive) {
          var liveC = (st.kettleTempC != null && isFinite(+st.kettleTempC) && +st.kettleTempC > 0)
            ? Math.round(+st.kettleTempC)
            : Math.round(rec.tempC);
          var liveDispK = Math.round(liveC * 9 / 5 + 32) + '\u00B0F';
          kettleBleTxtEl.textContent = 'Kettle ' + liveDispK + ' \u00B7 Push Target';
          kettleBleBtn.className = 'bt-chip-v6 bt-chip-accent is-active no-print';
        } else {
          kettleBleTxtEl.textContent = 'Pair BLE Kettle';
          kettleBleBtn.className = 'bt-chip-v6 bt-chip-soft no-print';
        }
      }
      syncKettlePill();

      var bleKRef = (typeof window !== 'undefined' && window.BTBle) ? window.BTBle : null;
      var kUnsub = null;
      var onKettleEvt = function () {
        if (!kettleBleBtn.isConnected) {
          if (kUnsub) { try { kUnsub(); } catch (e) {} kUnsub = null; }
          if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
            try { window.removeEventListener('bt-ble-kettle', onKettleEvt); } catch (e) {}
          }
          return;
        }
        syncKettlePill();
      };
      if (bleKRef && typeof bleKRef.subscribe === 'function') {
        try {
          kUnsub = bleKRef.subscribe(function (bst) {
            if (!kettleBleBtn.isConnected) {
              if (kUnsub) { try { kUnsub(); } catch (e) {} kUnsub = null; }
              return;
            }
            syncKettlePill(bst);
          });
        } catch (e) {}
      }
      if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
        window.addEventListener('bt-ble-kettle', onKettleEvt);
      }
      stageEl._kettleBleCleanup = function () {
        if (kUnsub) { try { kUnsub(); } catch (e) {} kUnsub = null; }
        if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
          try { window.removeEventListener('bt-ble-kettle', onKettleEvt); } catch (e) {}
        }
      };
    }

    var kettleWarmHero = buildKettleWarmBanner(a, rec, 'bt-step3-kettle-fill-pill', kettleBleBtn, null);
    /* Expert displays %TDS / %EY live preview bar; Beginner hides all scientific extraction numbers */
    var step3LiveSimStrip = (diff === 'expert') ? buildLiveSimPreviewBar('bt-step3-live-sim-strip', 'bt-step3-sim-strip', a, rec) : null;
    var step3BlendCard = isPhilips ? null : buildStep3BlendSplitCard(a, rec);
    var step3SmartTags = isBeginnerStep3 ? null : buildStep3SmartTags(a, rec);

    /* Interactive Visual "Aha!" Cards from BTCoreV6 rec.explanations[] */
    var coreExplList = Array.isArray(rec.explanations) && rec.explanations.length
      ? rec.explanations.slice(0, 4)
      : [
          { factor: 'Thermal Match', summary: 'Water temp set to ' + fmtTempForPrefs(a, rec.tempC) + ' for this roast and process.' },
          { factor: 'Grind Flow', summary: rec.plainGrind + ' balances sweetness without clogging.' }
        ];
    var locStepTxt = function (txt) {
      if (typeof window !== 'undefined' && typeof window.localizeTempText === 'function') {
        return window.localizeTempText(txt, tempUnit);
      }
      return String(txt || '');
    };
    var hasRoastDateS3 = !!(a.coffee && (a.coffee.roast_date || a.coffee.is_frozen === 'yes'));
    var xbArchLine = (rec.method.key === 'xbloom' && a.brew && a.brew.xbloomProfile && a.brew.xbloomProfile.architectureLabel)
      ? (a.brew.xbloomProfile.architectureLabel + (a.brew.xbloomProfile.grindRpm ? (' \u00B7 ' + a.brew.xbloomProfile.grindRpm + ' RPM') : ''))
      : '';

    /* TOP HERO CARD: Active Coffee + Edit/Date Shortcuts + 6 Scannable Brew Numbers + Kettle Fill */
    var activeBannerEl = dom('section', { class: 'kraft-tag', id: 'bt-step3-active-banner', style: 'padding:12px;display:flex;flex-direction:column;gap:8px' },
      dom('div', { style: 'display:flex;align-items:flex-start;justify-content:space-between;gap:8px;flex-wrap:wrap' },
        dom('div', { style: 'min-width:0;flex:1 1 170px' },
          dom('div', { style: 'font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:0.05em;color:#7A4820', text: (rec.method.short || rec.method.label) + (xbArchLine ? (' \u00B7 ' + xbArchLine) : '') }),
          dom('div', { class: 'font-roaster', style: 'font-size:18px;font-weight:700;color:#2B1B10;line-height:1.18', text: cTitle }),
          step3CoffeeSummary ? dom('div', { style: 'font-size:12px;color:#5A4230;margin-top:2px;line-height:1.3', text: locStepTxt(step3CoffeeSummary) }) : null
        ),
        dom('div', { class: 'no-print', style: 'display:inline-flex;gap:5px;flex-wrap:wrap;align-items:center' },
          dom('button', {
            type: 'button',
            id: 'bt-step3-edit-coffee-btn',
            class: 'ink-stamp',
            style: 'min-height:34px;padding:4px 9px;font-size:11.5px',
            text: 'Edit Coffee',
            onclick: function () { haptic('tick'); goBrewStep('beans'); }
          }),
          !hasRoastDateS3 ? dom('button', {
            type: 'button',
            id: 'bt-step3-add-date-btn',
            class: 'brass-pill',
            style: 'min-height:34px;padding:4px 9px;font-size:11.5px;border-radius:10px',
            text: '+ Add Roast Date',
            onclick: function () { a._focusRoastDateOnBeans = true; haptic('tick'); goBrewStep('beans'); }
          }) : null,
          step3TempUnitBtn
        )
      ),
      dom('div', {
        id: 'bt-step3-6tiles',
        style: 'display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px'
      },
        dom('div', { style: 'background:rgba(43,27,16,0.92);color:#FAF2E4;border-radius:12px;padding:8px 6px;text-align:center' },
          dom('div', { style: 'font-size:10.5px;font-weight:700;text-transform:uppercase;color:#DFC49C', text: 'Coffee Dose' }),
          dom('div', { class: 'tnum', style: 'font-size:17px;font-weight:800;margin:2px 0', text: doseDisp[0] + doseDisp[1] }),
          dom('div', { style: 'display:inline-flex;gap:6px;margin-top:2px' },
            dom('button', { type: 'button', class: 'bt-m2-drum-btn', style: 'min-width:28px;min-height:26px;font-size:13px', 'aria-label': 'Decrease dose', text: '-', onclick: function () { adjustDoseStep(-0.5); } }),
            dom('button', { type: 'button', class: 'bt-m2-drum-btn', style: 'min-width:28px;min-height:26px;font-size:13px', 'aria-label': 'Increase dose', text: '+', onclick: function () { adjustDoseStep(0.5); } })
          )
        ),
        dom('div', { style: 'background:rgba(43,27,16,0.92);color:#FAF2E4;border-radius:12px;padding:8px 6px;text-align:center' },
          dom('div', { style: 'font-size:10.5px;font-weight:700;text-transform:uppercase;color:#DFC49C', text: rec.method.outRatio ? 'Yield' : 'Brew Water' }),
          dom('div', { class: 'tnum', style: 'font-size:17px;font-weight:800;margin:2px 0', text: waterDisp[0] + waterDisp[1] }),
          dom('div', { style: 'font-size:10.5px;color:#A8DEC4;font-weight:700', text: rec.isIced ? ('Hot + ' + (rec.iceG || 0) + 'g ice') : 'Hot Brew' })
        ),
        dom('div', { style: 'background:rgba(43,27,16,0.92);color:#FAF2E4;border-radius:12px;padding:8px 6px;text-align:center' },
          dom('div', { style: 'font-size:10.5px;font-weight:700;text-transform:uppercase;color:#DFC49C', text: 'Ratio' }),
          dom('div', { class: 'tnum', style: 'font-size:17px;font-weight:800;margin:2px 0', text: '1:' + Number(rec.ratio || 16).toFixed(1) }),
          dom('div', { style: 'display:inline-flex;gap:6px;margin-top:2px' },
            dom('button', { type: 'button', class: 'bt-m2-drum-btn', style: 'min-width:28px;min-height:26px;font-size:13px', 'aria-label': 'Stronger ratio', text: '-', onclick: function () { adjustRatioStep(-0.5); } }),
            dom('button', { type: 'button', class: 'bt-m2-drum-btn', style: 'min-width:28px;min-height:26px;font-size:13px', 'aria-label': 'Lighter ratio', text: '+', onclick: function () { adjustRatioStep(0.5); } })
          )
        ),
        dom('div', { style: 'background:rgba(200,75,49,0.14);border:1.5px solid rgba(200,75,49,0.42);border-radius:12px;padding:8px 6px;text-align:center' },
          dom('div', { style: 'font-size:10.5px;font-weight:800;text-transform:uppercase;color:#942F1B', text: 'Water Temp' }),
          dom('div', { class: 'tnum', style: 'font-size:19px;font-weight:800;color:#2B1B10;margin:2px 0', text: tempValShown + '\u00B0' + tempUnit }),
          dom('div', { style: 'font-size:10.5px;color:#5A4230;font-weight:600', text: rec.method.key === 'cold' ? 'Cold Steep' : 'Kettle Target' })
        ),
        dom('div', { style: 'background:rgba(31,110,80,0.12);border:1.5px solid rgba(31,110,80,0.38);border-radius:12px;padding:8px 6px;text-align:center;cursor:pointer', onclick: function () { openSheet('tune-recipe', { tab: 'grind' }, { title: 'Fine-Tune Grind Setting', detent: 'full' }); } },
          dom('div', { style: 'font-size:10.5px;font-weight:800;text-transform:uppercase;color:#14573B', text: 'Grind Size' }),
          dom('div', { class: 'tnum', style: 'font-size:16px;font-weight:800;color:#2B1B10;margin:2px 0;line-height:1.15', text: grindPrimary }),
          dom('div', { style: 'font-size:10.5px;color:#3F5A48;font-weight:600;line-height:1.25;overflow-wrap:anywhere', text: (rec.grinder.short || rec.grinder.name) })
        ),
        dom('div', { style: 'background:rgba(215,170,80,0.18);border:1.5px solid rgba(154,109,34,0.38);border-radius:12px;padding:8px 6px;text-align:center' },
          dom('div', { style: 'font-size:10.5px;font-weight:800;text-transform:uppercase;color:#6B4710', text: 'Target Time' }),
          dom('div', { class: 'tnum', style: 'font-size:18px;font-weight:800;color:#2B1B10;margin:2px 0', text: timePrimary }),
          dom('div', { style: 'font-size:10.5px;color:#5A4230;font-weight:600', text: rec.steps.length + ' brew steps' })
        )
      ),
      kettleWarmHero,
      dom('div', { class: 'no-print', style: 'display:flex;gap:7px;flex-wrap:wrap' },
        dom('button', {
          type: 'button',
          class: 'copper-paddle',
          style: 'flex:1 1 160px;min-height:44px;padding:9px 14px;border-radius:12px;font-size:14px',
          text: mKeyS3 === 'xbloom' ? 'Start Live Timer \u2192' : 'Start Guided Brew Timer \u2192',
          onclick: function () {
            AudioCoach.unlock();
            haptic('snap');
            a._autoStartTimerOnEnter = true;
            goBrewStep('timer');
          }
        }),
        dom('button', {
          type: 'button',
          class: 'brass-pill',
          style: 'min-height:44px;padding:9px 12px;border-radius:12px;font-size:13px',
          text: 'Fine-Tune',
          onclick: function () { haptic('tick'); openSheet('tune-recipe', { tab: 'grind' }, { title: 'Fine-Tune Recipe', detent: 'full' }); }
        }),
        dom('button', {
          type: 'button',
          class: 'ink-stamp',
          style: 'min-height:44px;padding:9px 11px;border-radius:12px;font-size:12.5px',
          text: 'Brewer',
          onclick: function () { haptic('tick'); goBrewStep('method'); }
        })
      )
    );

    stageEl.appendChild(activeBannerEl);
    if (step3DialAdaptBannerEl) stageEl.appendChild(step3DialAdaptBannerEl);
    if (step3LockedBannerEl) stageEl.appendChild(step3LockedBannerEl);

    /* 2. Smart Machine Native Console RIGHT BELOW THE RECIPE TILES (zero hunting!) */
    if (isPhilips) {
      stageEl.appendChild(buildPhilips5500ConsoleCard(a, function () { saveDraft(); rerender(); }));
      stageEl.appendChild(buildStickyCtaBar({
        id: 'bt-philips-finish-cta',
        copper: true,
        label: 'Log Philips Brew & Rate This Cup \u2192',
        sub: phSnap.drink.label + ' \u00B7 ' + phSnap.doseG + ' g \u00B7 ' + phSnap.totalMl + ' mL \u00B7 ' + phSnap.tempF + ' \u00B0F',
        secondaryLabel: 'Start Timer',
        secondaryIcon: 'clock',
        onSecondary: function () { AudioCoach.unlock(); goBrewStep('timer'); },
        onClick: function () {
          var finalSnap = computePhilipsSnap(a);
          var alreadyPre = !!(a.brew._preDeducted || (a.cupBrew && a.cupBrew._bagDeducted));
          if (!alreadyPre) a.attempt = (a.attempt || 0) + 1;
          a.cupBrew = {
            method: 'Philips 5500 LatteGo', key: 'philips5500', machine: true,
            coffeeId: (a.coffee && (a.coffee.id || a.coffee.coffee_id)) ? String(a.coffee.id || a.coffee.coffee_id) : '',
            coffeeName: (a.coffee && (a.coffee.name || a.coffee.coffee_name)) ? String(a.coffee.name || a.coffee.coffee_name) : '',
            coffeeRoaster: (a.coffee && a.coffee.roaster) ? String(a.coffee.roaster) : '',
            style: finalSnap.drink.v, dose: finalSnap.doseG, water: finalSnap.totalMl, ratio: a.brew.ratio,
            temp_c: finalSnap.tempC, temp_f: finalSnap.tempF, grind_um: finalSnap.grindUm, grind_setting: a.brew.grind_setting,
            time_s: finalSnap.timeS, actual_s: finalSnap.timeS, actualSecs: finalSnap.timeS, out_g: finalSnap.totalMl, yield_g: finalSnap.totalMl,
            attempt: a.attempt, _bagDeducted: alreadyPre
          };
          if (!alreadyPre && finalSnap.doseG > 0 && a.coffee && a.coffee.name && typeof window !== 'undefined' && window.BTStorage && typeof window.BTStorage.deductBagGrams === 'function') {
            try {
              var phUndo = window.BTStorage.deductBagGrams(a.coffee, finalSnap.doseG, { silent: true });
              if (typeof phUndo === 'function') {
                a.brew._preDeducted = true; a.cupBrew._bagDeducted = true;
                showToast('Logged Philips ' + finalSnap.drink.label + ' & deducted ' + finalSnap.doseG + ' g', {
                  actionLabel: 'Undo',
                  onAction: function () { a.brew._preDeducted = false; a.cupBrew._bagDeducted = false; return phUndo(); }
                });
              }
            } catch (_) {}
          }
          getCupState().brewFinishedAtMs = Date.now();
          if (a.brew.machine && a.brew.machine.sasRemaining > 0) a.brew.machine.sasRemaining--;
          saveDraft(); haptic('celebrate'); goBrewStep('review');
        }
      }));
      return;
    }

    /* 2. Exact Step-by-Step Pour Schedule RIGHT BELOW HERO (exact step + cumulative grams, temps in °F) */
    stageEl.appendChild(dom('section', { class: 'bt-card-v6', id: 'bt-step3-pour-schedule' },
      dom('div', { class: 'bt-card-hd' },
        dom('span', { class: 'bt-kicker', text: 'Step-by-Step Pour Plan (Exact Amounts & Timing)' }),
        dom('span', { style: 'font-size:0.75rem;color:var(--ink-muted)', text: rec.steps.length + ' steps \u00B7 ' + Math.round(rec.hotPourG || rec.waterG) + ' g brew water' })
      ),
      dom('div', { class: 'bt-pour-schedule' },
        rec.steps.map(function (s, sIdx) {
          var cue = computePourAgitationCue(s, sIdx, rec.steps.length, {
            a: a, rec: rec, coffee: a.coffee, methodKey: rec.method.key, styleId: a.brew.style, steps: rec.steps
          });
          var prevSG = s.startG != null ? Math.round(+s.startG) : (sIdx > 0 && rec.steps[sIdx - 1] ? Math.round(+rec.steps[sIdx - 1].targetG || 0) : 0);
          var cumSG = Math.round(+s.targetG || 0);
          var addSG = Math.max(0, cumSG - prevSG);
          var gramBadgeTxt = addSG > 0
            ? ('+' + addSG + ' g \u00B7 ' + cumSG + ' g total')
            : (cumSG + ' g total');
          return dom('div', { class: 'bt-pour-row', style: 'align-items:start' },
            dom('span', {
              class: 'bt-pour-time',
              style: 'align-self:start;padding:3px 6px;border-radius:8px;background:var(--surface);border:1px solid var(--line);text-align:center;line-height:1.2',
              text: fmtClock(s.t, false)
            }),
            dom('div', { style: 'min-width:0;display:flex;flex-direction:column;gap:4px' },
              dom('b', { style: 'font-size:0.86rem;display:block;color:var(--ink)', text: locStepTxt(s.title) }),
              dom('span', { style: 'font-size:0.78rem;color:var(--ink-secondary);line-height:1.36;display:block', text: locStepTxt(s.human) }),
              dom('div', { class: 'bt-agitation-row' },
                dom('div', { class: 'bt-pour-posture-meta', text: cue.stream + ' \u00B7 ' + cue.agit })
              )
            ),
            dom('span', { class: 'bt-pour-g bt-num', style: 'white-space:nowrap', text: gramBadgeTxt })
          );
        })
      )
    ));

    /* 3. Smart Machine Native Console RIGHT BELOW POUR PLAN */
    if (rec.method.key === 'aiden') {
      stageEl.appendChild(buildFellowAidenConsoleCard(a, rec, function () { saveDraft(); rerenderKeepScroll(); }));
    } else if (rec.method.key === 'xbloom') {
      stageEl.appendChild(buildXBloomConsoleCard(a, rec, function () { saveDraft(); rerenderKeepScroll(); }));
    }

    /* 4. Interactive Pour Sculptor (Customize Individual Pours, Temp Curve & Splits) */
    stageEl.appendChild(dom('section', { class: 'bt-m2-studio-stage bt-recipe-hero-plaque', id: 'bt-step3-studio-stage' },
      drumTrioEl,
      carafeCardEl,
      launchBarEl
    ));
    stageEl.appendChild(step3ContextStripEl);

    /* 5. Brew Science, Why These Numbers, Style Presets & Share Tools (100% preserved) */
    var ahaCardsRow = dom('div', { class: 'bt-aha-grid no-print', id: 'bt-step3-aha-cards' },
      coreExplList.map(function (ex) {
        if (!ex) return null;
        if (typeof ex === 'string') {
          return dom('div', { class: 'bt-aha-card' },
            dom('b', { class: 'bt-aha-title', text: 'Aha! Insight' }),
            dom('span', { class: 'bt-aha-body', text: locStepTxt(ex) })
          );
        }
        var headTxt = locStepTxt(String(ex.title || ex.factor || ex.key || 'Aha! Insight'));
        var rawBody = (diff === 'expert' && ex.scientist) ? ex.scientist : (ex.human || ex.plain || ex.summary || ex.reason || ex.detail || ex.text || ex.deltaLabel || '');
        var bodyTxt = typeof rawBody === 'string' ? locStepTxt(rawBody) : '';
        return dom('div', { class: 'bt-aha-card' },
          dom('b', { class: 'bt-aha-title', text: headTxt }),
          bodyTxt ? dom('span', { class: 'bt-aha-body', text: bodyTxt }) : null
        );
      })
    );

    stageEl.appendChild(dom('section', { class: 'bt-card-v6 bt-espresso-plaque bt-recipe-hero-plaque' },
      step3FieldHelpRow,
      step3LiveSimStrip,
      step3BlendCard,
      ahaCardsRow,
      step3SmartTags,
      heroScienceBtn,
      isBeginnerStep3 ? null : actionStrip
    ));
    if (a._focusBlendSplit) {
      a._focusBlendSplit = false;
      setTimeout(function () {
        try {
          var bc = document.getElementById('bt-step3-blend-split-card');
          if (bc && typeof bc.scrollIntoView === 'function') bc.scrollIntoView({ block: 'center', behavior: 'smooth' });
        } catch (_) {}
      }, 60);
    }
  }

  /* ==================== 9. STEP 4: AUDIBLE & SPOKEN KITCHEN CHRONOGRAPH ('timer') ==================== */
  var _activeStep4BleEvtCleanup = null;

  var _timerSession = {
    brewSig: '',
    running: false,
    stopped: false,
    actualStoppedS: null,
    elapsedS: 0,
    startedAtMs: 0,
    lastTs: 0,
    rafId: 0,
    bleUnsub: null,
    scaleConnected: false,
    realScaleConnected: false,
    scaleReconnecting: false,
    hadRealScaleWeight: false,
    pressureConnected: false,
    simOn: false,
    armedZero: false,
    zeroFrames: 0,
    liveWeightG: 0,
    prevSimG: 0,
    prevBleG: 0,
    prevBleTs: 0,
    emaFlowGs: 0,
    maxPourWeightG: 0,
    lockedYieldG: null,
    flowGs: 0,
    pressureBar: 0,
    waves: { thetaA: 0, thetaS: 0, thetaB: 0 },
    lastStepIdx: -1,
    lastPipKey: '',
    midSpoken: {},
    midPourTicked: {},
    progressChimes: {},
    spokenGramBuckets: {},
    pourReachedSpoken: {},
    drawdownBuckets: {},
    lastSpeechAtS: -99,
    lastSpokenCue: '',
    finishFired: false,
    /* v7.4 Live Mid-Brew Flow Coach state (+ QA/demo sim bias multiplier, 1 = on pace) */
    flowCoachStatus: '',
    flowCoachSinceS: 0,
    flowCoachShownStatus: '',
    flowCoachDismissed: {},
    simFlowBias: 1,
    lastAudioNote: 'Voice + 880 Hz Chimes ready \u2014 tap Test Sound or Start'
  };

  function computeTimerMeasuredBeverageG(rec) {
    if (!_timerSession.realScaleConnected && !_timerSession.hadRealScaleWeight) return null;
    if (_timerSession.lockedYieldG != null && _timerSession.lockedYieldG > 12) {
      return Math.round(_timerSession.lockedYieldG);
    }
    if (rec && rec.method && rec.method.outRatio && _timerSession.liveWeightG > 8) {
      return Math.round(_timerSession.liveWeightG);
    }
    if (rec && rec.method && rec.method.outRatio && _timerSession.maxPourWeightG > 8) {
      return Math.round(_timerSession.maxPourWeightG);
    }
    if (_timerSession.maxPourWeightG > 25) {
      return Math.max(12, Math.round(_timerSession.maxPourWeightG - ((rec && rec.doseG) || 15) * 2.0));
    }
    if (_timerSession.liveWeightG > 25) {
      return Math.max(12, Math.round(_timerSession.liveWeightG - ((rec && rec.doseG) || 15) * 2.0));
    }
    return null;
  }

  function requestTimerWakeLock(on) {
    try {
      var plat = (typeof window !== 'undefined' && window.BTPlatform) ? window.BTPlatform : null;
      if (!plat || !plat.keepAwake) return;
      if (on && typeof plat.keepAwake.request === 'function') plat.keepAwake.request('brew-timer');
      else if (!on && typeof plat.keepAwake.release === 'function') plat.keepAwake.release();
    } catch (_) {}
  }

  function isWakeLockActive() {
    try {
      var plat = (typeof window !== 'undefined' && window.BTPlatform) ? window.BTPlatform : null;
      if (plat && plat.keepAwake && typeof plat.keepAwake.isActive === 'function') return !!plat.keepAwake.isActive();
    } catch (_) {}
    return false;
  }

  var _rafSeq = 1;
  var _rafMap = {};

  function _raf(fn) {
    var id = ++_rafSeq;
    var fired = false;
    var entry = { rId: 0, tId: 0 };
    _rafMap[id] = entry;
    function runOnce(ts) {
      if (fired || !_rafMap[id]) return;
      fired = true;
      delete _rafMap[id];
      if (entry.rId && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(entry.rId);
      if (entry.tId && typeof clearTimeout === 'function') clearTimeout(entry.tId);
      var nowVal = (typeof ts === 'number' && isFinite(ts))
        ? ts
        : ((typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now());
      fn(nowVal);
    }
    if (typeof requestAnimationFrame === 'function') {
      entry.rId = requestAnimationFrame(runOnce);
    }
    if (typeof setTimeout === 'function') {
      entry.tId = setTimeout(function () {
        runOnce((typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now());
      }, 65);
    }
    return id;
  }

  function _caf(id) {
    var entry = _rafMap[id];
    if (entry) {
      delete _rafMap[id];
      if (entry.rId && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(entry.rId);
      if (entry.tId && typeof clearTimeout === 'function') clearTimeout(entry.tId);
      return;
    }
    if (typeof cancelAnimationFrame === 'function') { cancelAnimationFrame(id); return; }
    if (typeof clearTimeout === 'function') clearTimeout(id);
  }

  function syncTimerSaveToApp(a, forceFlush) {
    var targetApp = a || getApp();
    if (!targetApp) return;
    if (_timerSession.running) {
      var curEl = _timerSession.startedAtMs > 0
        ? Math.max(_timerSession.elapsedS || 0, (Date.now() - _timerSession.startedAtMs) / 1000)
        : (_timerSession.elapsedS || 0);
      targetApp.timerSave = {
        running: true,
        stopped: false,
        startedAtMs: _timerSession.startedAtMs || (Date.now() - Math.round(curEl * 1000)),
        elapsedS: Math.max(0, Math.round(curEl * 100) / 100),
        brewSig: _timerSession.brewSig || ''
      };
    } else if (!_timerSession.stopped && _timerSession.elapsedS > 0) {
      targetApp.timerSave = {
        running: false,
        stopped: false,
        startedAtMs: 0,
        elapsedS: Math.max(0, Math.round(_timerSession.elapsedS * 100) / 100),
        brewSig: _timerSession.brewSig || ''
      };
    } else {
      targetApp.timerSave = null;
    }
    var sh = getShell();
    if (forceFlush && sh && typeof sh.flushDraft === 'function') {
      if (sh.scheduleDraft) sh.scheduleDraft();
      sh.flushDraft();
    } else {
      saveDraft();
    }
  }

  function stopActiveTimerSession(resetClock) {
    if (_timerSession.running && _timerSession.startedAtMs > 0) {
      _timerSession.elapsedS = Math.max(_timerSession.elapsedS || 0, (Date.now() - _timerSession.startedAtMs) / 1000);
    }
    _timerSession.running = false;
    _timerSession.startedAtMs = 0;
    if (_timerSession.rafId) {
      _caf(_timerSession.rafId);
      _timerSession.rafId = 0;
    }
    if (_timerSession.bleUnsub) {
      try { _timerSession.bleUnsub(); } catch (_) {}
      _timerSession.bleUnsub = null;
    }
    if (_activeStep4BleEvtCleanup) {
      try { _activeStep4BleEvtCleanup(); } catch (_) {}
      _activeStep4BleEvtCleanup = null;
    }
    requestTimerWakeLock(false);
    AudioCoach.stopSpeech();
    if (resetClock) {
      _timerSession.stopped = false;
      _timerSession.actualStoppedS = null;
      _timerSession.elapsedS = 0;
      _timerSession.startedAtMs = 0;
      _timerSession.targetOffsetS = 0;
      _timerSession.scaleReconnecting = false;
      _timerSession.lastStepIdx = -1;
      _timerSession.lastPipKey = '';
      _timerSession.midSpoken = {};
      _timerSession.midPourTicked = {};
      _timerSession.progressChimes = {};
      _timerSession.spokenGramBuckets = {};
      _timerSession.pourReachedSpoken = {};
      _timerSession.drawdownBuckets = {};
      _timerSession.lastSpeechAtS = -99;
      _timerSession.lastSpokenCue = '';
      _timerSession.finishFired = false;
      _timerSession.liveWeightG = 0;
      _timerSession.prevSimG = 0;
      _timerSession.prevBleG = 0;
      _timerSession.prevBleTs = 0;
      _timerSession.emaFlowGs = 0;
      _timerSession.flowGs = 0;
      _timerSession.maxPourWeightG = 0;
      _timerSession.lockedYieldG = null;
      _timerSession.hadRealScaleWeight = false;
      _timerSession.waves = { thetaA: 0, thetaS: 0, thetaB: 0 };
      _timerSession.flowCoachStatus = '';
      _timerSession.flowCoachSinceS = 0;
      _timerSession.flowCoachShownStatus = '';
      _timerSession.flowCoachDismissed = {};
      if (_timerSession.simOn) {
        try {
          var ble = (typeof window !== 'undefined' && window.BTBle) ? window.BTBle : null;
          if (ble && typeof ble.stopScaleSimulation === 'function') ble.stopScaleSimulation();
          else if (ble && typeof ble.stopSimulator === 'function') ble.stopSimulator();
        } catch (_) {}
        _timerSession.simOn = false;
      }
      var curAppR = getApp();
      if (curAppR && curAppR.timerSave) {
        curAppR.timerSave = null;
        var shR = getShell();
        if (shR && typeof shR.flushDraft === 'function') {
          if (shR.scheduleDraft) shR.scheduleDraft();
          shR.flushDraft();
        } else {
          saveDraft();
        }
      }
    }
  }

  function computeGhostTargetAt(elapsedS, rec, bestLockedBrew) {
    var steps = rec.steps || [];
    if (!steps.length) return 0;
    var timeScale = 1.0;
    if (bestLockedBrew && +bestLockedBrew.time_s > 15 && rec.totalSecs > 15) {
      timeScale = Math.max(0.75, Math.min(1.3, (+bestLockedBrew.time_s) / rec.totalSecs));
    }
    var adjEl = elapsedS / timeScale;
    var prevG = 0;
    for (var i = 0; i < steps.length; i++) {
      var st = steps[i];
      var s0 = st.t || 0;
      var s1 = Math.max(s0 + 4, st.endS || (s0 + 30));
      var tgt = st.targetG != null ? +st.targetG : rec.hotPourG;
      if (adjEl <= s0) return prevG;
      if (adjEl < s1) {
        var pourWindow = (st.pourEndS != null && st.pourEndS > s0 + 2 && st.pourEndS < s1)
          ? (st.pourEndS - s0)
          : Math.max(4, (s1 - s0) * 0.65);
        var frac = Math.min(1, (adjEl - s0) / pourWindow);
        return +(prevG + (tgt - prevG) * frac).toFixed(1);
      }
      prevG = tgt;
    }
    return rec.hotPourG;
  }

  function computeTargetStepFlow(elS, curSt, curIdx, steps, rec, totalTargetS) {
    if (!curSt) return { rate: 0, label: '0.0 g/s · Draining' };
    if (elS >= totalTargetS) {
      return { rate: 0, label: '0.0 g/s · Overtime Draining' };
    }
    if (rec.method && rec.method.outRatio) {
      var espGs = Math.max(0.6, Math.min(3.5, rec.waterG / Math.max(12, totalTargetS)));
      return { rate: +espGs.toFixed(1), label: 'Aim ~' + espGs.toFixed(1) + ' g/s' };
    }
    var s0 = curSt.t || 0;
    var s1 = Math.max(s0 + 4, curSt.endS || totalTargetS);
    var prevG = curSt.startG != null
      ? +curSt.startG
      : (curIdx > 0 && steps[curIdx - 1] ? (+steps[curIdx - 1].targetG || 0) : 0);
    var tgtG = curSt.targetG != null ? +curSt.targetG : rec.hotPourG;
    var deltaG = Math.max(0, tgtG - prevG);
    if (deltaG <= 0.5) {
      var waitTag = /bloom/i.test(curSt.title || '') ? 'Bloom Rest' : (/steep|wait/i.test(curSt.title || '') ? 'Steeping' : 'Draining');
      return { rate: 0, label: '0.0 g/s · ' + waitTag };
    }
    var pourWin = (curSt.pourEndS != null && curSt.pourEndS > s0 + 2 && curSt.pourEndS < s1)
      ? (curSt.pourEndS - s0)
      : Math.max(5, (s1 - s0) * 0.65);
    if (elS <= s0 + pourWin) {
      var aim = curSt.targetFlowGs > 0 ? +curSt.targetFlowGs : Math.min(6.5, Math.max(1.8, deltaG / Math.max(4, pourWin)));
      return { rate: +aim.toFixed(1), label: 'Aim ~' + aim.toFixed(1) + ' g/s' };
    }
    return {
      rate: 0,
      label: curIdx === 0 ? '0.0 g/s · Bloom Rest' : '0.0 g/s · Draining'
    };
  }

  function recordFinishedCupBrew(a, rec, actualSecs, yieldOutG, fromTimer) {
    var secs = Math.max(1, Math.round(+actualSecs || rec.totalSecs));
    var pouredW = (_timerSession.realScaleConnected || _timerSession.hadRealScaleWeight) && _timerSession.maxPourWeightG > 25
      ? Math.round(_timerSession.maxPourWeightG * 10) / 10
      : rec.waterG;
    var finalYield = yieldOutG > 10 ? Math.round(yieldOutG * 10) / 10 : rec.yieldMl;
    var alreadyDeducted = !!(a.brew._preDeducted || (a.cupBrew && a.cupBrew._bagDeducted));
    a.brew.actualSecs = secs;
    a.brew.actualFromTimer = !!fromTimer;
    a.brew.yieldOut = finalYield;
    if (!alreadyDeducted) {
      a.attempt = (a.attempt || 0) + 1;
    }
    a.cupBrew = {
      method: rec.method.label,
      key: rec.method.key,
      coffeeId: (a.coffee && (a.coffee.id || a.coffee.coffee_id)) ? String(a.coffee.id || a.coffee.coffee_id) : '',
      coffeeName: (a.coffee && (a.coffee.name || a.coffee.coffee_name)) ? String(a.coffee.name || a.coffee.coffee_name) : '',
      coffeeRoaster: (a.coffee && a.coffee.roaster) ? String(a.coffee.roaster) : '',
      style: a.brew.style || 'standard',
      brew_style: a.brew.style || 'standard',
      dose: rec.doseG,
      water: pouredW,
      ratio: rec.ratio,
      temp_c: rec.tempC,
      temp_f: rec.tempF,
      grind_um: rec.d50Um,
      grind_setting: rec.grindMap.short,
      time_s: rec.totalSecs,
      actual_s: secs,
      actualSecs: secs,
      out_g: finalYield,
      yield_g: finalYield,
      agitation: (a.brew && a.brew.agitation) || 'standard',
      attempt: a.attempt,
      waves3: Object.assign({}, _timerSession.waves),
      _bagDeducted: alreadyDeducted,
      _blendDeducted: !!(a.cupBrew && a.cupBrew._blendDeducted)
    };
    if (rec.tempProfile) a.cupBrew.tempProfile = Object.assign({}, rec.tempProfile);
    if (rec.appliedRecipeTags && rec.appliedRecipeTags.length) a.cupBrew.appliedRecipeTags = rec.appliedRecipeTags.slice();
    a.cupBrew.brewerMaterial = rec.brewerMaterial || '';
    a.cupBrew.preheat = rec.preheat || '';
    var blendSp = isBlendActive(a) ? syncBlendWeightsToDose(a) : null;
    if (blendSp) {
      a.cupBrew.isBlend = true;
      try { a.cupBrew.blendComponents = JSON.parse(JSON.stringify(a.coffee.blendComponents)); } catch (_) {}
      if (rec.blendBreakdown) a.cupBrew.blendBreakdown = Object.assign({}, rec.blendBreakdown);
    }
    getCupState().brewFinishedAtMs = Date.now();
    var blendDeductDone = false;
    try {
      var bts = (typeof window !== 'undefined') ? window.BTStorage : null;
      if (!alreadyDeducted && blendSp && bts && typeof bts.deductBlendGrams === 'function' && rec.doseG > 0 &&
        String(blendSp.A.name || '').trim() && String(blendSp.B.name || '').trim()) {
        var bdD = rec.blendBreakdown || {};
        var gA = +bdD.doseA_g > 0 ? _r1(bdD.doseA_g) : _r1(blendSp.A.weightG);
        var gB = +bdD.doseB_g > 0 ? _r1(bdD.doseB_g) : _r1(blendSp.B.weightG);
        var resB = bts.deductBlendGrams(compAsCoffee(blendSp.A), gA, compAsCoffee(blendSp.B), gB, { silent: true });
        blendDeductDone = true;
        var undoB = resB && typeof resB.undo === 'function' ? resB.undo : (typeof resB === 'function' ? resB : null);
        if (undoB && (!resB || resB.ok !== false)) {
          a.brew._preDeducted = true;
          a.cupBrew._bagDeducted = true;
          a.cupBrew._blendDeducted = true;
          var remTxtB = (resB && resB.remA != null && resB.remB != null)
            ? (' \u00B7 left: A ' + Math.round(+resB.remA) + ' g / B ' + Math.round(+resB.remB) + ' g')
            : '';
          showToast('Logged blend (' + fmtClock(secs, false) + ') \u00B7 deducted ' + fmtBlendG(gA) + ' g A + ' + fmtBlendG(gB) + ' g B' + remTxtB, {
            actionLabel: 'Undo',
            onAction: function () { a.brew._preDeducted = false; a.cupBrew._bagDeducted = false; a.cupBrew._blendDeducted = false; return undoB(); }
          });
        } else if (resB && resB.empty) {
          a.brew._preDeducted = true;
          showToast('Logged blend (' + fmtClock(secs, false) + ') \u00B7 a bag is already at 0 g');
        }
      }
    } catch (_) {}
    try {
      if (!alreadyDeducted && !blendDeductDone && typeof window !== 'undefined' && window.BTStorage && typeof window.BTStorage.deductBagGrams === 'function' && rec.doseG > 0 && a.coffee && a.coffee.name) {
        var undoFn = window.BTStorage.deductBagGrams(a.coffee, rec.doseG, { silent: true });
        if (typeof undoFn === 'function') {
          a.brew._preDeducted = true;
          a.cupBrew._bagDeducted = true;
          showToast('Logged brew (' + fmtClock(secs, false) + ') & deducted ' + rec.doseG + ' g', {
            actionLabel: 'Undo',
            onAction: function () { a.brew._preDeducted = false; a.cupBrew._bagDeducted = false; return undoFn(); }
          });
        } else if (undoFn && undoFn.empty) {
          a.brew._preDeducted = true;
          showToast('Logged brew (' + fmtClock(secs, false) + ') · Bag already at 0 g');
        }
      }
    } catch (_) {}
    saveDraft();
  }

  function renderStep4Timer(stageEl, a) {
    if (_activeStep4BleEvtCleanup) {
      try { _activeStep4BleEvtCleanup(); } catch (e) {}
      _activeStep4BleEvtCleanup = null;
    }
    if (_timerSession.rafId) {
      _caf(_timerSession.rafId);
      _timerSession.rafId = 0;
    }
    ensureBrewState(a);
    var rec = runCurrentSynthesis(a);
    var timerTempUnit = (a && a.prefs && a.prefs.tempUnit === 'C') ? 'C' : 'F';
    var locTimerTxt = function (txt) {
      return (typeof window !== 'undefined' && typeof window.localizeTempText === 'function')
        ? window.localizeTempText(txt, timerTempUnit)
        : String(txt || '');
    };
    var curBrewSig = [
      (a.coffee && a.coffee.id) || '',
      (a.coffee && a.coffee.roaster) || '',
      (a.coffee && a.coffee.name) || '',
      rec.method.key || '',
      rec.doseG || '',
      rec.waterG || '',
      a.attempt || 0
    ].join('::');
    /* Never carry over a stopped/paused 'Resume' state into a fresh coffee, different brewer, new attempt, or explicit auto-start after stopped brew! */
    if ((!_timerSession.running && _timerSession.brewSig && _timerSession.brewSig !== curBrewSig) || (a && a._autoStartTimerOnEnter && _timerSession.stopped)) {
      stopActiveTimerSession(true);
    }
    var hydratedRunningFromSave = false;
    if (!_timerSession.running && !_timerSession.stopped && _timerSession.elapsedS === 0 && !_timerSession.brewSig && a && a.timerSave && typeof a.timerSave === 'object') {
      var tsSave = a.timerSave;
      if (!tsSave.brewSig || tsSave.brewSig === curBrewSig) {
        if (tsSave.running === true) {
          var wallSavedS = (+tsSave.startedAtMs > 0)
            ? Math.max(0, (Date.now() - (+tsSave.startedAtMs)) / 1000)
            : (+tsSave.elapsedS || 0);
          _timerSession.elapsedS = Math.max(+tsSave.elapsedS || 0, wallSavedS);
          _timerSession.startedAtMs = (+tsSave.startedAtMs > 0)
            ? +tsSave.startedAtMs
            : (Date.now() - Math.round(_timerSession.elapsedS * 1000));
          _timerSession.running = true;
          _timerSession.stopped = false;
          _timerSession.actualStoppedS = null;
          hydratedRunningFromSave = true;
        } else if (+tsSave.elapsedS > 0 && !tsSave.stopped) {
          _timerSession.elapsedS = +tsSave.elapsedS;
          _timerSession.startedAtMs = 0;
          _timerSession.running = false;
          _timerSession.stopped = false;
          _timerSession.actualStoppedS = null;
        }
      }
    }
    _timerSession.brewSig = curBrewSig;

    /* Immediately sync real BLE scale & espresso pressure state on mount so already-paired gear shows live at 0.0 g! */
    var initBle = (typeof window !== 'undefined' && window.BTBle && typeof window.BTBle.getState === 'function')
      ? (window.BTBle.getState() || {})
      : {};
    var initSim = !!initBle.simulatorActive;
    var initSc = (initBle.slots && initBle.slots.scale) || initBle.scale || {};
    var initRealHw = !initSim && !!(initSc.connected || initBle.scaleConnected);
    var initReconn = !initSim && !initRealHw && !!(initBle.scaleReconnecting || initSc.reconnecting);
    _timerSession.realScaleConnected = initRealHw;
    _timerSession.scaleReconnecting = initReconn;
    _timerSession.scaleConnected = initRealHw || initSim || initReconn;
    if (initRealHw) {
      var initW = typeof initBle.weightG === 'number' && isFinite(initBle.weightG)
        ? Math.max(0, initBle.weightG)
        : (typeof initSc.weightG === 'number' && isFinite(initSc.weightG) ? Math.max(0, initSc.weightG) : 0);
      _timerSession.liveWeightG = initW;
      _timerSession.prevBleG = initW;
      if (initW > 8) _timerSession.hadRealScaleWeight = true;
      if (Math.abs(initW) <= 0.5) {
        _timerSession.zeroFrames = Math.max(_timerSession.zeroFrames || 0, 2);
        _timerSession.armedZero = true;
      }
    }
    var initPr = (initBle.slots && initBle.slots.pressure) || initBle.pressure || {};
    _timerSession.pressureConnected = !!(initPr.connected || initBle.pressureConnected);
    var initPVal = typeof initBle.pressureBar === 'number' && isFinite(initBle.pressureBar)
      ? +initBle.pressureBar
      : (typeof initPr.bar === 'number' && isFinite(initPr.bar) ? +initPr.bar : 0);
    _timerSession.pressureBar = initPVal;
    var isColdSteepMethod = (rec.method.key === 'cold' || rec.method.key === 'cold_drip');
    var baseTargetS = isColdSteepMethod ? Math.max(60, rec.totalSecs || 64800) : Math.max(15, rec.totalSecs);
    var totalTargetS = baseTargetS + (+_timerSession.targetOffsetS || 0);
    var steps = rec.steps || [];
    var simRecipeOpts = {
      mode: 'brew',
      method: rec.method.key,
      isEspresso: !!rec.method.outRatio,
      doseG: rec.doseG,
      targetWaterG: rec.hotPourG,
      totalSecs: totalTargetS,
      steps: steps
    };

    /* Look up Ghost Pacer from best locked brew of this bag */
    var vaultList = getSavedVaultCoffees();
    var bagHit = (a.coffee && a.coffee.name)
      ? vaultList.find(function (v) { return String(v.name || '').toLowerCase() === String(a.coffee.name || '').toLowerCase(); })
      : null;
    var bestLockedBrew = bagHit ? (bagHit.lockedBrew || bagHit.bestBrew || null) : null;

    var container = dom('div', { class: 'bt-timer-stage-v62', id: 'bt-step4-timer' });
    var tac = (typeof window !== 'undefined' && window.BTTactile) ? window.BTTactile : null;
    var winW = (typeof window !== 'undefined' && window.innerWidth) ? window.innerWidth : 390;
    var winH = (typeof window !== 'undefined' && window.innerHeight) ? window.innerHeight : 844;

    a.prefs = a.prefs || {};
    if (!a.prefs.timerCollapsed || typeof a.prefs.timerCollapsed !== 'object') {
      a.prefs.timerCollapsed = {};
    }
    if (a.prefs.timerGramCalloutSec === undefined) {
      a.prefs.timerGramCalloutSec = 10;
    }
    var tcPref = a.prefs.timerCollapsed;
    var isAudioCollapsed = tcPref.audio !== undefined ? !!tcPref.audio : true;
    var isDialRingCollapsed = tcPref.dialRing !== undefined ? !!tcPref.dialRing : (winW < 640 || winH < 760);
    var isWavesCollapsed = tcPref.waves !== undefined ? !!tcPref.waves : true;
    var isActiveStepCollapsed = tcPref.activeStep !== undefined ? !!tcPref.activeStep : false;
    var isAllStepsCollapsed = tcPref.allSteps !== undefined ? !!tcPref.allSteps : (winW < 640);
    var gramCalloutSec = (a.prefs.timerGramCalloutSec === 0 || a.prefs.timerGramCalloutSec === '0' || a.prefs.timerGramCalloutSec === 'off')
      ? 0
      : (+a.prefs.timerGramCalloutSec === 15 ? 15 : 10);

    function persistTimerCollapse(key, nextVal) {
      a.prefs.timerCollapsed = a.prefs.timerCollapsed || {};
      a.prefs.timerCollapsed[key] = !!nextVal;
      saveDraft();
    }

    function gramVoiceBtnLabel(sec) {
      return sec > 0 ? ('Spoken ~Grams: Every ' + sec + 's') : 'Spoken ~Grams: Off';
    }

    function fmtSpokenClock(secWhole) {
      var w = Math.max(1, Math.round(secWhole));
      if (w < 60) return w + ' seconds';
      var m = Math.floor(w / 60);
      var r = w % 60;
      var mLbl = m === 1 ? '1 minute' : (m + ' minutes');
      return r === 0 ? mLbl : (mLbl + ' ' + r);
    }

    /* 1. Collapsible Sound, Voice & Scale Card (#bt-timer-audio-card) + Inline Audio Cycle Pill (#bt-timer-audio-cycle-pill) */
    var curAudioMode = AudioCoach.mode();
    var audioMetaMap = {
      voice:   { full: 'Voice: Witty + Chimes', short: 'Voice + Chimes', ico: 'voice-sound' },
      concise: { full: 'Voice: 6-AM + Chimes',  short: 'Voice + Chimes', ico: 'voice-sound' },
      chimes:  { full: 'Chimes Only',           short: 'Chimes Only',    ico: 'bell' },
      silent:  { full: 'Muted',                 short: 'Muted',          ico: 'volume-mute' }
    };
    var curAudioMeta = audioMetaMap[curAudioMode] || audioMetaMap.voice;
    var wakeBadgeTxt = dom('span', { text: isWakeLockActive() ? 'Wake ON' : 'Wake' });
    var audioNoteEl = dom('span', { class: 'bt-timer-audio-note', text: _timerSession.lastAudioNote || 'Ready' });

    function speakGramCoach(text, opts) {
      var mNow = AudioCoach.mode();
      if (gramCalloutSec <= 0 || (mNow !== 'voice' && mNow !== 'concise') || !text) return false;
      _timerSession.lastSpeechAtS = _timerSession.elapsedS;
      _timerSession.lastSpokenCue = text;
      _timerSession.lastAudioNote = text;
      if (audioNoteEl) audioNoteEl.textContent = text;
      /* Live Timer ALWAYS uses hands-free dynamic spoken gram/time pacer — never canned Beanjamin loops */
      AudioCoach.speak(text, Object.assign({}, opts || {}, { timerPacer: true, clipId: null }));
      return true;
    }

    var audioCycleTxtEl = dom('span', { text: curAudioMeta.full });
    var audioCycleBtn = dom('button', {
      type: 'button',
      id: 'bt-timer-audio-cycle-pill',
      class: 'bt-glow-pill bt-glow-pill--copper bt-timer-audio-cycle-pill',
      'data-audio-mode': curAudioMode,
      'aria-label': 'Cycle timer audio mode (' + curAudioMeta.full + ')',
      onclick: function (ev) {
        if (ev && typeof ev.stopPropagation === 'function') ev.stopPropagation();
        AudioCoach.unlock();
        var curNow = AudioCoach.mode();
        var nextMode = (curNow === 'voice' || curNow === 'concise') ? 'chimes' : (curNow === 'chimes' ? 'silent' : 'voice');
        AudioCoach.setMode(nextMode);
        curAudioMode = AudioCoach.mode();
        curAudioMeta = audioMetaMap[curAudioMode] || audioMetaMap.voice;
        audioCycleBtn.setAttribute('data-audio-mode', curAudioMode);
        audioCycleBtn.setAttribute('aria-label', 'Cycle timer audio mode (' + curAudioMeta.full + ')');
        audioCycleTxtEl.textContent = curAudioMeta.full;
        audioToggleLblEl.textContent = 'Sound & Scale';
        _timerSession.lastAudioNote = curAudioMeta.full + ' active';
        audioNoteEl.textContent = _timerSession.lastAudioNote;
        if (curAudioMode === 'silent') AudioCoach.stopSpeech();
        else AudioCoach.playStepChime();
        haptic('tick');
      }
    }, ico(curAudioMeta.ico, 14), audioCycleTxtEl);

    var gramVoiceTxtEl = dom('span', { text: gramVoiceBtnLabel(gramCalloutSec) });
    var gramVoiceBtn = dom('button', {
      type: 'button',
      class: 'bt-gram-voice-btn' + (gramCalloutSec > 0 && curAudioMode !== 'silent' ? ' is-active' : ''),
      id: 'bt-timer-gram-voice-btn',
      'aria-pressed': String(gramCalloutSec > 0 && curAudioMode !== 'silent'),
      title: 'Hands-free spoken approximate gram checkpoints (Every 10s / 15s / Off)',
      onclick: function (ev) {
        if (ev && typeof ev.stopPropagation === 'function') ev.stopPropagation();
        AudioCoach.unlock();
        var nextSec;
        if (AudioCoach.mode() === 'silent') {
          nextSec = gramCalloutSec > 0 ? gramCalloutSec : 10;
          AudioCoach.setMode('voice');
          curAudioMode = 'voice';
        } else {
          nextSec = gramCalloutSec === 10 ? 15 : (gramCalloutSec === 15 ? 0 : 10);
          var curAudioBeforeGram = AudioCoach.mode();
          if (nextSec > 0 && curAudioBeforeGram !== 'voice' && curAudioBeforeGram !== 'concise') {
            AudioCoach.setMode('voice');
            curAudioMode = 'voice';
          }
        }
        gramCalloutSec = nextSec;
        a.prefs.timerGramCalloutSec = nextSec;
        _timerSession.spokenGramBuckets = {};
        saveDraft();
        curAudioMeta = audioMetaMap[AudioCoach.mode()] || audioMetaMap.voice;
        audioToggleLblEl.textContent = 'Sound & Scale';
        if (nextSec > 0) {
          var nowApprox5 = Math.round(computeGhostTargetAt(_timerSession.elapsedS, rec, bestLockedBrew) / 5) * 5;
          speakGramCoach('Spoken grams every ' + nextSec + ' seconds.' + (_timerSession.elapsedS > 1 ? (' Currently around ' + nowApprox5 + ' grams.') : ''));
          showToast('Spoken ~Grams: Every ' + nextSec + 's');
        } else {
          _timerSession.lastAudioNote = 'Spoken ~Grams callouts Off';
          audioNoteEl.textContent = _timerSession.lastAudioNote;
          showToast('Spoken ~Grams: Off');
        }
        haptic('tick');
        syncTimerDom();
      }
    }, ico('voice-sound', 12), gramVoiceTxtEl);

    var showPressInit = !!(_timerSession.pressureConnected || _timerSession.pressureBar > 0.2);
    var pressurePillTxt = dom('span', { text: (+_timerSession.pressureBar || 0).toFixed(1) + ' bar' });
    var pressurePillEl = dom('span', {
      class: 'bt-flow-rate-pill',
      id: 'bt-timer-pressure-pill',
      hidden: !showPressInit,
      style: (showPressInit ? 'display:inline-flex;' : 'display:none;') + 'background:var(--science-bg);color:var(--science);border-color:var(--science-border)'
    }, ico('pressure-gauge', 12), pressurePillTxt);

    var flowPillTxt = dom('span', { text: 'Aim ~3.2 g/s' });
    var flowPillEl = dom('span', { class: 'bt-flow-rate-pill is-idle', id: 'bt-timer-flow-pill' }, ico('droplet', 12), flowPillTxt);

    var bleScaleTxt = dom('span', {
      text: _timerSession.realScaleConnected
        ? ('Scale Live ' + _timerSession.liveWeightG.toFixed(1) + ' g')
        : 'Pair Scale'
    });
    var bleScaleBtn = dom('button', {
      type: 'button',
      class: 'bt-demo-scale-btn' + (_timerSession.realScaleConnected ? ' is-active' : ''),
      id: 'bt-timer-ble-scale-btn',
      'aria-pressed': String(!!_timerSession.realScaleConnected),
      style: _timerSession.realScaleConnected ? 'background:var(--good-bg);color:var(--good);border-color:rgba(24,96,62,0.32);font-weight:800' : '',
      title: 'Pair Bluetooth scale or inspect live connected scale',
      onclick: function (ev) {
        if (ev && typeof ev.stopPropagation === 'function') ev.stopPropagation();
        AudioCoach.unlock();
        var bleRef = (typeof window !== 'undefined' && window.BTBle) ? window.BTBle : null;
        if (_timerSession.realScaleConnected) {
          haptic('tick');
          openSheet('ble-devices', null, { detent: 'full', title: 'Bluetooth Scales, R2, Omni & Smart Gear' });
          return;
        }
        if (bleRef && typeof bleRef.connectScale === 'function') {
          Promise.resolve(bleRef.connectScale()).then(function (stNow) {
            var cur = stNow || (typeof bleRef.getState === 'function' ? bleRef.getState() : {}) || {};
            var scSlot = (cur.slots && cur.slots.scale) || cur.scale || {};
            if (!cur.simulatorActive && (scSlot.connected || cur.scaleConnected)) {
              _timerSession.realScaleConnected = true;
              _timerSession.scaleConnected = true;
              _timerSession.simOn = false;
              var wCur = typeof cur.weightG === 'number' && isFinite(cur.weightG) ? Math.max(0, cur.weightG) : 0;
              _timerSession.liveWeightG = wCur;
              _timerSession.prevBleG = wCur;
              if (Math.abs(wCur) <= 0.5) {
                _timerSession.zeroFrames = 2;
                _timerSession.armedZero = true;
              }
              haptic('snap');
              syncTimerDom();
            }
          }).catch(function () {});
        } else {
          openSheet('ble-devices', null, { detent: 'full', title: 'Bluetooth Scales, R2, Omni & Smart Gear' });
        }
      }
    }, ico('ble-wave', 12), bleScaleTxt);

    var showTareInit = !!(_timerSession.realScaleConnected || _timerSession.simOn);
    var tareScaleBtn = dom('button', {
      type: 'button',
      class: 'bt-demo-scale-btn',
      id: 'bt-timer-tare-btn',
      hidden: !showTareInit,
      style: showTareInit ? 'display:inline-flex' : 'display:none',
      title: 'Tare scale to 0.0 g',
      onclick: function (ev) {
        if (ev && typeof ev.stopPropagation === 'function') ev.stopPropagation();
        AudioCoach.unlock();
        var bleRef = (typeof window !== 'undefined' && window.BTBle) ? window.BTBle : null;
        if (_timerSession.realScaleConnected && bleRef) {
          var tareFn = typeof bleRef.tareScale === 'function'
            ? bleRef.tareScale.bind(bleRef)
            : (typeof bleRef.tare === 'function' ? bleRef.tare.bind(bleRef) : null);
          if (tareFn) Promise.resolve(tareFn()).catch(function () {});
        } else if (_timerSession.simOn && bleRef) {
          if (typeof bleRef.tareScale === 'function') Promise.resolve(bleRef.tareScale()).catch(function () {});
          else if (typeof bleRef.tare === 'function') Promise.resolve(bleRef.tare()).catch(function () {});
        }
        _timerSession.liveWeightG = 0;
        _timerSession.prevSimG = 0;
        _timerSession.prevBleG = 0;
        _timerSession.flowGs = 0;
        _timerSession.emaFlowGs = 0;
        _timerSession.zeroFrames = 2;
        _timerSession.armedZero = true;
        haptic('tick');
        syncTimerDom();
      }
    }, ico('tare-zero', 12), dom('span', { text: 'Tare 0g' }));

    var demoScaleTxt = dom('span', { text: _timerSession.simOn ? 'Demo Scale ON' : 'Demo Scale' });
    var demoScaleBtn = dom('button', {
      type: 'button',
      class: 'bt-demo-scale-btn' + (_timerSession.simOn ? ' is-active' : ''),
      id: 'bt-timer-demo-scale-btn',
      hidden: !!_timerSession.realScaleConnected,
      style: _timerSession.realScaleConnected ? 'display:none' : 'display:inline-flex',
      'aria-pressed': String(!!_timerSession.simOn),
      title: 'Simulate live Bluetooth scale pour rate (g/s)',
      onclick: function (ev) {
        if (ev && typeof ev.stopPropagation === 'function') ev.stopPropagation();
        AudioCoach.unlock();
        var bleRef = (typeof window !== 'undefined' && window.BTBle) ? window.BTBle : null;
        _timerSession.simOn = !_timerSession.simOn;
        _timerSession.prevSimG = _timerSession.liveWeightG || 0;
        _timerSession.emaFlowGs = 0;
        if (_timerSession.simOn) {
          if (bleRef && typeof bleRef.startScaleSimulation === 'function') {
            bleRef.startScaleSimulation(simRecipeOpts);
          } else if (bleRef && typeof bleRef.startSimulator === 'function') {
            bleRef.startSimulator({ targetWaterG: rec.hotPourG });
          }
          if (!_timerSession.running && !_timerSession.stopped && _timerSession.elapsedS === 0) {
            toggleStartPause();
            return;
          }
        } else {
          _timerSession.flowGs = 0;
          _timerSession.emaFlowGs = 0;
          if (!_timerSession.realScaleConnected) {
            _timerSession.liveWeightG = 0;
            _timerSession.prevSimG = 0;
            _timerSession.maxPourWeightG = 0;
          }
          if (bleRef && typeof bleRef.stopScaleSimulation === 'function') bleRef.stopScaleSimulation();
          else if (bleRef && typeof bleRef.stopSimulator === 'function') bleRef.stopSimulator();
        }
        haptic('tick');
        syncTimerDom();
      }
    }, ico('ble-wave', 12), demoScaleTxt);

    var audioChevronEl = dom('span', { class: 'bt-collapse-chev', text: isAudioCollapsed ? '\u25BE' : '\u25B4' });
    var audioToggleLblEl = dom('span', {
      class: 'bt-timer-audio-sum-txt',
      text: 'Sound & Scale'
    });
    var audioToggleBtn = dom('button', {
      type: 'button',
      class: 'bt-timer-audio-toggle',
      id: 'bt-timer-audio-toggle',
      'data-timer-collapse': 'audio',
      'aria-expanded': String(!isAudioCollapsed),
      'aria-controls': 'bt-timer-audio-body',
      onclick: function () {
        isAudioCollapsed = !isAudioCollapsed;
        persistTimerCollapse('audio', isAudioCollapsed);
        audioBar.classList.toggle('is-collapsed', isAudioCollapsed);
        audioBodyEl.hidden = isAudioCollapsed;
        audioToggleBtn.setAttribute('aria-expanded', String(!isAudioCollapsed));
        audioChevronEl.textContent = isAudioCollapsed ? '\u25BE' : '\u25B4';
        haptic('tick');
      }
    }, ico(curAudioMeta.ico, 14), audioToggleLblEl, audioChevronEl);

    var audioBodyEl = dom('div', {
      class: 'bt-timer-audio-body',
      id: 'bt-timer-audio-body',
      hidden: isAudioCollapsed
    },
      dom('div', { class: 'bt-seg-bar', role: 'group', 'aria-label': 'Kitchen Timer Audio Mode' },
        [
          ['voice',   'Voice + Chimes', 'voice-sound'],
          ['chimes',  'Chimes Only',    'bell'],
          ['silent',  'Mute',           'volume-mute']
        ].map(function (m) {
          var active = (m[0] === 'voice') ? (curAudioMode === 'voice' || curAudioMode === 'concise') : (curAudioMode === m[0]);
          return dom('button', {
            type: 'button',
            'aria-pressed': String(active),
            onclick: function () {
              AudioCoach.unlock();
              AudioCoach.setMode(m[0]);
              if (m[0] === 'silent') AudioCoach.stopSpeech();
              else AudioCoach.playStepChime();
              _timerSession.lastAudioNote = m[1] + ' active';
              rerender();
            }
          }, ico(m[2], 14), dom('span', { text: m[1] }));
        })
      ),
      dom('div', { class: 'bt-timer-status-row', style: 'display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap' },
        dom('div', { class: 'bt-timer-status-lhs' },
          dom('span', { class: 'bt-badge-v62 ' + (_timerSession.running ? 'is-good' : 'is-muted') }, ico('sun-light', 11), wakeBadgeTxt),
          audioNoteEl
        ),
        dom('div', { style: 'display:inline-flex;gap:6px;flex-wrap:wrap;align-items:center' },
          bleScaleBtn,
          demoScaleBtn,
          dom('button', {
            type: 'button',
            class: 'bt-test-sound-btn',
            id: 'bt-timer-test-sound-btn',
            title: 'Test Sound',
            onclick: function () {
              AudioCoach.testSound({ timerPacer: true });
              _timerSession.lastAudioNote = 'Sound verified (chime + voice)';
              audioNoteEl.textContent = _timerSession.lastAudioNote;
              showToast('Timer audio verified \u2014 ready to pour!');
              syncTimerDom();
            }
          }, ico('voice-sound', 13), dom('span', { text: 'Test Sound' }))
        )
      )
    );

    /* Optional Water-vs-Time Target SVG Curve Toggle */
    var _showWaterCurve = false;
    var curveToggleBtn = dom('button', {
      type: 'button',
      id: 'bt-timer-curve-toggle-btn',
      class: 'bt-demo-scale-btn',
      'aria-pressed': 'false',
      text: 'Water Curve',
      onclick: function () {
        _showWaterCurve = !_showWaterCurve;
        curveCardEl.hidden = !_showWaterCurve;
        curveCardEl.style.display = _showWaterCurve ? 'flex' : 'none';
        curveToggleBtn.setAttribute('aria-pressed', String(_showWaterCurve));
        curveToggleBtn.classList.toggle('is-active', _showWaterCurve);
        haptic('tick');
      }
    });

    var curvePts = [];
    for (var ci = 0; ci <= 24; ci++) {
      var tSample = (ci / 24) * totalTargetS;
      var gSample = computeGhostTargetAt(tSample, rec, bestLockedBrew);
      var xC = 44 + (ci / 24) * 256;
      var yC = 116 - (gSample / Math.max(1, rec.hotPourG)) * 92;
      curvePts.push((ci === 0 ? 'M ' : 'L ') + xC.toFixed(1) + ' ' + yC.toFixed(1));
    }
    var curveMarkerDot = dom('circle', { cx: '44', cy: '116', r: '5', fill: '#F2C166', stroke: '#140D09', 'stroke-width': '2' });
    var curveCardEl = dom('section', {
      id: 'bt-timer-water-curve-card',
      class: 'bt-card-v6 bt-espresso-plaque',
      hidden: true,
      style: 'display:none;flex-direction:column;gap:6px;padding:10px 12px'
    },
      dom('div', { class: 'bt-card-hd' },
        dom('span', { class: 'bt-kicker', text: 'Water vs. Time Target Curve' }),
        dom('span', { class: 'bt-num', style: 'font-size:13px;color:var(--ink-secondary)', text: Math.round(rec.hotPourG) + ' g / ' + fmtClock(totalTargetS, false) })
      ),
      dom('svg', {
        id: 'bt-timer-water-curve-svg',
        viewBox: '0 0 320 150',
        style: 'width:100%;height:auto;max-height:165px',
        role: 'img',
        'aria-label': 'Target water grams poured versus elapsed brew seconds'
      },
        dom('line', { x1: '44', y1: '116', x2: '300', y2: '116', stroke: 'rgba(246,239,230,0.28)', 'stroke-width': '1' }),
        dom('line', { x1: '44', y1: '24', x2: '44', y2: '116', stroke: 'rgba(246,239,230,0.28)', 'stroke-width': '1' }),
        dom('path', { d: curvePts.join(' '), fill: 'none', stroke: '#E8924E', 'stroke-width': '3', 'stroke-linecap': 'round' }),
        curveMarkerDot,
        dom('text', { x: '44', y: '140', 'font-size': '15', 'font-weight': '700', fill: '#D5C3B0', text: '0s' }),
        dom('text', { x: '300', y: '140', 'text-anchor': 'end', 'font-size': '15', 'font-weight': '700', fill: '#D5C3B0', text: fmtClock(totalTargetS, false) }),
        dom('text', { x: '38', y: '28', 'text-anchor': 'end', 'font-size': '15', 'font-weight': '700', fill: '#F2C166', text: Math.round(rec.hotPourG) + 'g' }),
        dom('text', { x: '38', y: '116', 'text-anchor': 'end', 'font-size': '15', 'font-weight': '700', fill: '#D5C3B0', text: '0g' })
      )
    );

    var audioBar = dom('div', {
      class: 'bt-timer-audio-card bt-audio-bar' + (isAudioCollapsed ? ' is-collapsed' : ''),
      id: 'bt-timer-audio-card'
    },
      dom('div', { class: 'bt-timer-audio-head' },
        audioCycleBtn,
        audioToggleBtn,
        gramVoiceBtn,
        curveToggleBtn,
        dom('div', { class: 'bt-timer-audio-pills' },
          pressurePillEl,
          flowPillEl,
          tareScaleBtn
        )
      ),
      audioBodyEl
    );

    /* 0. Top Prepare & Kettle Warm Card (#bt-step4-kettle-fill-pill) */
    var step4KettleCard = buildKettleWarmBanner(a, rec, 'bt-step4-kettle-fill-pill', null, null);
    step4KettleCard.classList.add('is-step4-compact');

    /* 1B. Phase Progress + Next Cue Countdown Header Strip (#bt-timer-phase-strip) */
    function shortPhaseLabel(rawTitle, idx, total) {
      var t = String(rawTitle || '').trim();
      if (/bloom|wet/i.test(t)) return 'Bloom';
      if (/drain|drawdown|flat/i.test(t)) return 'Drawdown';
      if (/final|finish|last/i.test(t)) return 'Final';
      if (/main|spiral/i.test(t)) return 'Main Pour';
      var pourM = t.match(/^(pour\s*\d+)(?:\s*[\u00B7:]\s*(\d+)\s*m?l\b)?/i);
      if (pourM) {
        return pourM[2] ? (pourM[1] + ' \u00B7 ' + pourM[2] + 'g') : pourM[1];
      }
      var cut = t.split(/[:(\u00B7@]/)[0].trim();
      return cut || ('Step ' + (idx + 1));
    }
    var phasePillNodes = [];
    var phaseProgressBarEl = dom('div', {
      class: 'bt-phase-progress',
      role: 'list',
      'aria-label': 'Brew Phase Progress',
      style: 'display:flex;flex-direction:row;align-items:center;justify-content:center;flex-wrap:wrap;gap:4px 5px;min-width:0;padding:5px 8px'
    });
    steps.forEach(function (stP, pIdx) {
      if (pIdx > 0) {
        phaseProgressBarEl.appendChild(dom('span', {
          class: 'bt-phase-sep',
          'aria-hidden': 'true',
          style: 'font-size:0.75rem;color:var(--ink-muted);font-weight:700',
          text: '\u2192'
        }));
      }
      var pNode = dom('span', {
        class: 'bt-phase-pill' + (pIdx === 0 ? ' is-active' : ' is-upcoming'),
        role: 'listitem',
        style: 'display:inline-flex;align-items:center;padding:3px 9px;border-radius:999px;font-size:0.75rem;font-weight:800;line-height:1.25;border:1px solid var(--line);background:var(--bg-subtle);color:var(--ink-secondary);white-space:nowrap',
        text: shortPhaseLabel(stP.title, pIdx, steps.length) + (stP.targetTempC > 0 ? (' \u00B7 ' + fmtTempForPrefs(a, stP.targetTempC).replace(' ', '')) : '')
      });
      phasePillNodes.push(pNode);
      phaseProgressBarEl.appendChild(pNode);
    });
    var phaseTempCueEl = dom('span', {
      id: 'bt-timer-phase-temp-cue',
      class: 'bt-timer-temp-cue',
      hidden: true,
      title: 'Step-down temperature profile: the final pour runs cooler so light roasts finish sweet'
    });
    var phaseNextCueEl = dom('span', {
      id: 'bt-timer-next-cue-text',
      class: 'bt-num',
      style: 'font-size:0.77rem;font-weight:800;color:var(--ink);min-width:0'
    });
    var phaseNextFlowEl = dom('span', {
      id: 'bt-timer-next-cue-flow',
      class: 'bt-num',
      style: 'font-size:0.75rem;font-weight:700;color:var(--accent);white-space:nowrap'
    });
    var phaseStripEl = dom('div', {
      id: 'bt-timer-phase-strip',
      class: 'bt-next-cue-banner',
      style: 'display:flex;flex-direction:column;gap:6px;padding:8px 11px;border-radius:14px;background:var(--surface);border:1px solid var(--line);box-shadow:var(--shadow-card);min-width:0;max-width:100%;box-sizing:border-box'
    },
      phaseProgressBarEl,
      phaseTempCueEl,
      dom('div', {
        style: 'display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;min-width:0'
      }, phaseNextCueEl, phaseNextFlowEl)
    );

    /* 2. FULL-WIDTH STADIUM KITCHEN STOPWATCH (#bt-timer-giant-clock) + LIVE APPROX GRAMS PACER (#bt-timer-approx-grams-hero) + Collapsible BTChronoDial */
    var initElapsedS = _timerSession.stopped && _timerSession.actualStoppedS != null ? _timerSession.actualStoppedS : _timerSession.elapsedS;
    var giantClockMmssEl = dom('span', { class: 'bt-timer-giant-mmss' });
    var giantClockTenthsEl = dom('span', { class: 'bt-timer-giant-tenths' });
    function setGiantClockText(secVal, withTenths) {
      var fullTxt = fmtClock(secVal, withTenths);
      var dotPos = withTenths ? fullTxt.indexOf('.') : -1;
      if (dotPos > 0) {
        giantClockMmssEl.textContent = fullTxt.slice(0, dotPos);
        giantClockTenthsEl.textContent = fullTxt.slice(dotPos);
        giantClockTenthsEl.hidden = false;
      } else {
        giantClockMmssEl.textContent = fullTxt;
        giantClockTenthsEl.textContent = '';
        giantClockTenthsEl.hidden = true;
      }
    }
    setGiantClockText(initElapsedS, !_timerSession.stopped);
    var giantClockEl = dom('div', {
      class: 'bt-timer-giant-clock bt-num',
      id: 'bt-timer-giant-clock'
    }, giantClockMmssEl, giantClockTenthsEl);

    var giantPhaseEl = dom('div', {
      class: 'bt-timer-giant-phase',
      id: 'bt-timer-giant-phase',
      text: (steps[0] && steps[0].title) || 'Ready to Pour'
    });
    var giantWeightEl = dom('div', {
      class: 'bt-timer-giant-weight bt-num',
      id: 'bt-timer-giant-weight',
      text: '0 / ' + rec.hotPourG + ' g · ' + fmtClock(totalTargetS, false)
    });
    var giantFlowEl = dom('span', {
      class: 'bt-timer-giant-flow bt-num',
      id: 'bt-timer-giant-flow',
      text: 'Aim ~3.2 g/s'
    });
    var overtimeBadgeEl = dom('div', {
      class: 'bt-timer-overtime-badge',
      id: 'bt-timer-overtime-badge',
      hidden: true
    });

    var dialRingToggleBtn = dom('button', {
      type: 'button',
      class: 'bt-card-collapse-btn bt-timer-dial-ring-toggle',
      id: 'bt-timer-dial-ring-toggle',
      'data-timer-collapse': 'dialRing',
      'aria-expanded': String(!isDialRingCollapsed),
      'aria-controls': 'bt-timer-dial-wrap',
      text: 'Circular Dial Ring ' + (isDialRingCollapsed ? '\u25B8' : '\u25BE'),
      onclick: function (ev) {
        if (ev && typeof ev.stopPropagation === 'function') ev.stopPropagation();
        isDialRingCollapsed = !isDialRingCollapsed;
        persistTimerCollapse('dialRing', isDialRingCollapsed);
        dialCardEl.classList.toggle('is-dial-collapsed', isDialRingCollapsed);
        dialWrapEl.hidden = isDialRingCollapsed;
        dialRingToggleBtn.setAttribute('aria-expanded', String(!isDialRingCollapsed));
        dialRingToggleBtn.textContent = 'Circular Dial Ring ' + (isDialRingCollapsed ? '\u25B8' : '\u25BE');
        haptic('tick');
      }
    });

    var orbRadius = 99;
    var orbCircumference = 2 * Math.PI * orbRadius;
    var orbHaloProgCircle = dom('circle', {
      cx: '108', cy: '108', r: String(orbRadius),
      fill: 'none', stroke: 'url(#btOrbGrad)', 'stroke-width': '8',
      'stroke-linecap': 'round',
      'stroke-dasharray': orbCircumference.toFixed(1),
      'stroke-dashoffset': orbCircumference.toFixed(1),
      transform: 'rotate(-90 108 108)'
    });
    var orbLiquidEl = dom('div', { class: 'bt-orb-liquid is-empty', style: '--orb-fill:0%' },
      dom('div', { class: 'bt-orb-meniscus' })
    );

    var giantHeroEl = dom('div', { class: 'bt-timer-giant-hero bt-hero-stage bt-timer-orb-stage', id: 'bt-timer-giant-hero' },
      dom('div', { class: 'bt-timer-giant-topline' },
        giantPhaseEl,
        dialRingToggleBtn
      ),
      dom('div', { class: 'bt-timer-orb-showcase' },
        dom('div', { class: 'bt-glass-orb-wrap', id: 'bt-timer-kinetic-orb' },
          dom('svg', { class: 'bt-orb-halo-svg', viewBox: '0 0 216 216', 'aria-hidden': 'true' },
            dom('defs', null,
              dom('linearGradient', { id: 'btOrbGrad', x1: '0%', y1: '0%', x2: '100%', y2: '100%' },
                dom('stop', { offset: '0%', 'stop-color': '#E8924E' }),
                dom('stop', { offset: '55%', 'stop-color': '#F2C166' }),
                dom('stop', { offset: '100%', 'stop-color': '#2DB88A' })
              )
            ),
            dom('circle', { cx: '108', cy: '108', r: String(orbRadius), fill: 'none', stroke: 'rgba(246,239,230,0.12)', 'stroke-width': '8' }),
            orbHaloProgCircle
          ),
          dom('div', { class: 'bt-glass-orb' },
            orbLiquidEl,
            dom('div', { class: 'bt-orb-steam', 'aria-hidden': 'true' },
              dom('i'), dom('i'), dom('i')
            ),
            dom('div', { class: 'bt-orb-readout' },
              giantClockEl,
              dom('div', { class: 'bt-timer-giant-meta' },
                giantWeightEl,
                giantFlowEl
              )
            )
          )
        )
      ),
      overtimeBadgeEl
    );

    /* 2A. Prominent Full-Width Visual 'Approx Grams Right Now' Pacer Banner (#bt-timer-approx-grams-hero) */
    var seenTickPct = {};
    var gramTickEls = [];
    for (var ti = 0; ti < steps.length; ti++) {
      var stTickG = steps[ti] && steps[ti].targetG != null ? +steps[ti].targetG : 0;
      if (stTickG > 1 && stTickG < rec.hotPourG - 1 && rec.hotPourG > 0) {
        var tPct = Math.max(4, Math.min(96, Math.round((stTickG / rec.hotPourG) * 1000) / 10));
        var tKey = String(Math.round(tPct));
        if (!seenTickPct[tKey]) {
          seenTickPct[tKey] = 1;
          gramTickEls.push(dom('span', {
            class: 'bt-timer-grams-tick',
            style: 'left:' + tPct + '%',
            title: (steps[ti].title || ('Step ' + (ti + 1))) + ': ' + Math.round(stTickG) + ' g'
          }));
        }
      }
    }
    var approxGramsKickerTxt = dom('span', { text: 'APPROX GRAMS RIGHT NOW' });
    var approxGramsPctEl = dom('span', {
      class: 'bt-timer-approx-grams-pct bt-num',
      text: '0% · 0 / ' + Math.round(rec.hotPourG) + ' g'
    });
    var approxGramsMainEl = dom('div', {
      class: 'bt-timer-approx-grams-main bt-num',
      id: 'bt-timer-approx-grams-readout',
      text: 'BE AT ~0 g NOW'
    });
    var approxGramsSubEl = dom('div', {
      class: 'bt-timer-approx-grams-sub',
      id: 'bt-timer-approx-grams-sub',
      text: 'Pouring to ' + Math.round((steps[0] && steps[0].targetG) || rec.hotPourG) + ' g step target · ' + Math.round(rec.hotPourG) + ' g total'
    });
    var approxGramsFillEl = dom('div', {
      class: 'bt-timer-grams-fill',
      id: 'bt-timer-grams-fill',
      style: 'width:0%'
    });
    var approxGramsScalePinEl = dom('span', {
      class: 'bt-timer-grams-scale-pin',
      hidden: true,
      style: 'left:0%'
    });
    var approxGramsTrackEl = dom('div', {
      class: 'bt-timer-grams-track',
      id: 'bt-timer-grams-track',
      role: 'progressbar',
      'aria-label': 'Approximate grams poured progress',
      'aria-valuemin': '0',
      'aria-valuemax': String(Math.round(rec.hotPourG)),
      'aria-valuenow': '0'
    }, approxGramsFillEl, gramTickEls, approxGramsScalePinEl);

    var approxGramsHeroEl = dom('div', {
      class: 'bt-timer-approx-grams-hero is-pouring bt-num',
      id: 'bt-timer-approx-grams-hero'
    },
      dom('div', { class: 'bt-timer-approx-grams-top' },
        dom('span', { class: 'bt-timer-approx-grams-kicker' }, ico('droplet', 11), approxGramsKickerTxt),
        approxGramsPctEl
      ),
      approxGramsMainEl,
      approxGramsSubEl,
      approxGramsTrackEl
    );

    /* 2A-2. Live Pour Height, Agitation & Anti-Channeling Cue Banner (#bt-timer-agitation-cue) */
    var initCue0 = computePourAgitationCue(steps[0] || { title: 'Pour' }, 0, Math.max(1, steps.length), {
      a: a, rec: rec, coffee: a.coffee, methodKey: rec.method.key, styleId: a.brew.style, steps: steps
    });
    var agitCueChipEl = dom('span', {
      class: 'bt-agitation-pill is-' + initCue0.tone,
      id: 'bt-timer-agitation-chip',
      text: initCue0.badge
    });
    var agitCueGuideEl = dom('div', {
      class: 'bt-timer-agitation-guide',
      id: 'bt-timer-agitation-guide',
      text: initCue0.guide
    });
    var shTimer = (typeof getShell === 'function') ? getShell() : ((typeof window !== 'undefined' && window.BTShell) ? window.BTShell : null);
    var agitCueBannerEl = dom('div', {
      class: 'bt-timer-agitation-cue is-' + initCue0.tone,
      id: 'bt-timer-agitation-cue'
    },
      dom('div', { class: 'bt-timer-agitation-top' },
        dom('span', { class: 'bt-kicker', text: 'Pour Height & Anti-Channeling' }),
        dom('div', { style: 'display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap' },
          agitCueChipEl,
          (shTimer && typeof shTimer.buildFieldHelpButton === 'function') ? shTimer.buildFieldHelpButton('flow_rate', { label: 'Flow?' }) : null
        )
      ),
      agitCueGuideEl
    );

    /* 2A-3. v7.4 Calm Dismissible Live Mid-Brew Flow Coach (#bt-timer-flow-coach) — only with live/sim scale + real divergence */
    if (!_timerSession.flowCoachDismissed || typeof _timerSession.flowCoachDismissed !== 'object') _timerSession.flowCoachDismissed = {};
    var flowCoachTxtEl = dom('b', { class: 'bt-flow-coach-txt', style: 'font-size:0.8rem;line-height:1.3' });
    var flowCoachActEl = dom('span', { class: 'bt-flow-coach-act', style: 'font-size:0.75rem;line-height:1.35' });
    var flowCoachEl = dom('div', {
      id: 'bt-timer-flow-coach',
      class: 'bt-timer-flow-coach is-ok',
      role: 'status',
      'aria-live': 'polite',
      hidden: true,
      style: 'display:none'
    },
      ico('droplet', 15),
      dom('div', { class: 'bt-flow-coach-copy', style: 'min-width:0;flex:1 1 auto;display:flex;flex-direction:column;gap:2px;overflow-wrap:anywhere' },
        flowCoachTxtEl,
        flowCoachActEl
      ),
      dom('button', {
        type: 'button',
        class: 'bt-flow-coach-dismiss',
        'aria-label': 'Dismiss flow coach',
        title: 'Dismiss',
        onclick: function (ev) {
          if (ev && typeof ev.stopPropagation === 'function') ev.stopPropagation();
          var shownSt = _timerSession.flowCoachShownStatus || _timerSession.flowCoachStatus;
          if (shownSt) _timerSession.flowCoachDismissed[shownSt] = true;
          flowCoachEl.hidden = true;
          flowCoachEl.style.display = 'none';
          haptic('tick');
        }
      }, '\u00D7')
    );

    function localMidBrewFlowEval(p) {
      var exp = +p.expectedWeightG || 0;
      var act = +p.actualWeightG || 0;
      if (exp < 15) return { status: 'idle', pctDelta: 0 };
      var pct = (act - exp) / exp;
      var late = p.elapsedS > p.targetTotalS * 0.62;
      if (pct <= -0.25) {
        var bypass = Math.max(6, Math.min(60, Math.round(((exp - act) * 0.5) / 2) * 2));
        return {
          status: 'stalling',
          pctDelta: Math.round(pct * 100),
          coachBanner: late ? 'Slow drawdown detected' : ('Pour running behind \u2014 ' + Math.abs(Math.round(pct * 100)) + '% under pacer'),
          cueAction: late
            ? ('Pull dripper early or top up +' + bypass + ' g hot bypass water')
            : ('Pour a little faster toward ~' + Math.round(exp) + ' g'),
          recommendedBypassG: late ? bypass : 0,
          nextBrewGrindHint: late ? 'Next brew: grind 1\u20132 steps coarser' : ''
        };
      }
      if (pct >= 0.25) {
        return {
          status: 'channeling',
          pctDelta: Math.round(pct * 100),
          coachBanner: 'Running fast \u2014 ' + Math.round(pct * 100) + '% ahead of pacer',
          cueAction: 'Slow your pour, keep the spout low and steady to avoid channeling',
          recommendedBypassG: 0,
          nextBrewGrindHint: 'Next brew: grind 1 step finer if it tastes thin'
        };
      }
      return { status: 'ok', pctDelta: Math.round(pct * 100) };
    }

    function syncFlowCoach(elS, ghostG, hasLiveScale, isOvertime) {
      var res = null;
      var active = _timerSession.running && !_timerSession.stopped && hasLiveScale && elS >= 6 && !isOvertime;
      if (active) {
        var args = {
          elapsedS: elS,
          targetTotalS: totalTargetS,
          actualWeightG: +_timerSession.liveWeightG || 0,
          expectedWeightG: +ghostG || 0,
          flowGs: +_timerSession.flowGs || 0,
          methodKey: rec.method.key,
          hotPourG: rec.hotPourG
        };
        var coreF = (typeof window !== 'undefined' && window.BTCoreV6) ? window.BTCoreV6 : null;
        if (coreF && typeof coreF.evaluateMidBrewFlow === 'function') {
          try { res = coreF.evaluateMidBrewFlow(args); } catch (_) { res = null; }
        }
        if (!res || !res.status) res = localMidBrewFlowEval(args);
      }
      var st = (res && res.status) || 'idle';
      if (st !== _timerSession.flowCoachStatus) {
        _timerSession.flowCoachStatus = st;
        _timerSession.flowCoachSinceS = elS;
      }
      var diverged = st === 'stalling' || st === 'channeling';
      var show = active && diverged && (elS - (_timerSession.flowCoachSinceS || 0)) >= 1.5 && !_timerSession.flowCoachDismissed[st];
      if (!show) {
        if (!flowCoachEl.hidden) {
          flowCoachEl.hidden = true;
          flowCoachEl.style.display = 'none';
        }
        return;
      }
      _timerSession.flowCoachShownStatus = st;
      var cls = 'bt-timer-flow-coach is-' + st;
      if (flowCoachEl.className !== cls) flowCoachEl.className = cls;
      var head = String(res.coachBanner || (st === 'stalling' ? 'Slow drawdown detected' : 'Flow running fast'));
      var act = String(res.cueAction || '');
      if (/^[a-z0-9_\-]+$/i.test(act) && act.indexOf(' ') < 0) {
        /* Engine returned a machine cue code (e.g. 'pour_faster') — banner already carries the human instruction */
        var byG = Math.round(+res.recommendedBypassG || 0);
        act = /bypass|top_?up/i.test(act) && byG > 0
          ? ('Top up +' + byG + ' g hot bypass water')
          : (/pull|early/i.test(act) ? 'Pull dripper early' : '');
      }
      if (!act && +res.recommendedBypassG > 0 && st === 'stalling') act = 'Or top up +' + Math.round(+res.recommendedBypassG) + ' g hot bypass water';
      if (res.nextBrewGrindHint && act.indexOf(String(res.nextBrewGrindHint)) < 0) act = act ? (act + ' \u00B7 ' + res.nextBrewGrindHint) : String(res.nextBrewGrindHint);
      if (flowCoachTxtEl.textContent !== head) flowCoachTxtEl.textContent = head;
      if (flowCoachActEl.textContent !== act) flowCoachActEl.textContent = act;
      flowCoachEl.hidden = false;
      flowCoachEl.style.display = 'flex';
    }

    var dialPhases = steps.map(function (s) {
      return { label: s.title, startS: s.t, endS: s.endS, waterG: s.targetG };
    });
    var dialSizePx = winW < 640 ? 156 : 168;
    var chronoNode = (tac && typeof tac.BTChronoDial === 'function')
      ? tac.BTChronoDial({
          size: dialSizePx,
          compact: true,
          hideLegend: (winW < 640 || winH <= 920),
          mode: 'brew',
          isEspresso: !!rec.method.outRatio,
          elapsedS: initElapsedS,
          totalTargetS: totalTargetS,
          targetWaterG: rec.hotPourG,
          phases: dialPhases,
          waves: _timerSession.waves
        })
      : dom('div', { class: 'bt-num', style: 'font-size:2.85rem;font-weight:800;padding:16px 0', text: fmtClock(initElapsedS, true) });

    var dialWrapEl = dom('div', {
      class: 'bt-timer-dial-wrap',
      id: 'bt-timer-dial-wrap',
      hidden: isDialRingCollapsed
    }, chronoNode);

    /* 2B. Collapsible Live 3-Line Extraction Wave Graph (#bt-timer-waves-card) */
    var wavePhasePins = [];
    for (var wpi = 1; wpi < steps.length; wpi++) {
      var ws = steps[wpi];
      if (!ws || !(ws.t > 2)) continue;
      var wRaw = String(ws.title || '');
      var wLbl = wpi === 1 && /bloom|wet/i.test(String((steps[0] && steps[0].title) || ''))
        ? 'Bloom End'
        : (/drain|drawdown|flat|finish/i.test(wRaw)
            ? 'Drawdown'
            : (/main|spiral|core|pour/i.test(wRaw)
                ? ('Pour ' + wpi)
                : shortPhaseLabel(wRaw, wpi, steps.length)));
      wavePhasePins.push({ t: ws.t, startS: ws.t, label: wLbl });
    }
    var wavesNode = (tac && typeof tac.BTExtractionWavesLive === 'function')
      ? tac.BTExtractionWavesLive({
          title: '3-Wave Live Extraction',
          subtitle: 'Bright Acids dissolve first \u2192 Sweet Sugars peak in the shaded Sweet-Spot Window \u2192 Late Bitters climb in overtime.',
          scrubbable: true,
          phases: wavePhasePins,
          elapsedS: initElapsedS,
          totalTargetS: totalTargetS,
          tempC: rec.tempC,
          roast: (a.coffee && a.coffee.roast) || 'medium-light',
          isPaused: !_timerSession.running,
          stopped: !!_timerSession.stopped
        })
      : null;
    if (wavesNode && wavesNode.querySelectorAll) {
      var legSpans = wavesNode.querySelectorAll('.bt-ext-waves-leg-pill > span');
      if (legSpans[0]) legSpans[0].textContent = '1. Bright Acids';
      if (legSpans[1]) legSpans[1].textContent = '2. Sweet Sugars & Body';
      if (legSpans[2]) legSpans[2].textContent = '3. Late Bitters';
    }
    var wavesCard = wavesNode
      ? dom('div', { class: 'bt-timer-waves-card' + (isWavesCollapsed ? ' is-collapsed' : ''), id: 'bt-timer-waves-card' }, wavesNode)
      : null;
    if (wavesNode && wavesCard) {
      var waveHeadEl = wavesNode.querySelector ? wavesNode.querySelector('.bt-ext-waves-head') : null;
      var waveSubNode = wavesNode.querySelector ? wavesNode.querySelector('.bt-ext-waves-sub') : null;
      var waveSvgNode = wavesNode.querySelector ? wavesNode.querySelector('.bt-ext-waves-svg') : null;
      var waveLegNode = wavesNode.querySelector ? wavesNode.querySelector('.bt-ext-waves-legend') : null;
      var waveScrubNode = wavesNode.querySelector ? wavesNode.querySelector('.bt-ext-scrub-pill') : null;
      var waveBalNode = wavesNode.querySelector ? wavesNode.querySelector('.bt-ext-waves-balance-row') : null;
      var wavesToggleBtn = dom('button', {
        type: 'button',
        class: 'bt-card-collapse-btn',
        id: 'bt-timer-waves-toggle',
        'data-timer-collapse': 'waves',
        'aria-expanded': String(!isWavesCollapsed),
        text: isWavesCollapsed ? '\u25B8 Show' : '\u25BE Hide',
        onclick: function (ev) {
          if (ev && typeof ev.stopPropagation === 'function') ev.stopPropagation();
          toggleWavesCard();
        }
      });
      function syncWavesCollapseUi() {
        wavesCard.classList.toggle('is-collapsed', isWavesCollapsed);
        wavesToggleBtn.setAttribute('aria-expanded', String(!isWavesCollapsed));
        wavesToggleBtn.textContent = isWavesCollapsed ? '\u25B8 Show' : '\u25BE Hide';
        if (waveSubNode) waveSubNode.hidden = isWavesCollapsed;
        if (waveSvgNode && waveSvgNode.style) waveSvgNode.style.display = isWavesCollapsed ? 'none' : '';
        if (waveLegNode) waveLegNode.hidden = isWavesCollapsed;
        if (waveScrubNode) waveScrubNode.hidden = isWavesCollapsed;
        if (waveBalNode) waveBalNode.hidden = isWavesCollapsed;
      }
      function toggleWavesCard() {
        isWavesCollapsed = !isWavesCollapsed;
        persistTimerCollapse('waves', isWavesCollapsed);
        syncWavesCollapseUi();
        haptic('tick');
      }
      if (waveHeadEl) {
        waveHeadEl.style.cursor = 'pointer';
        waveHeadEl.addEventListener('click', function () { toggleWavesCard(); });
        if (waveLegNode && waveLegNode.parentNode === waveHeadEl) {
          waveHeadEl.insertBefore(wavesToggleBtn, waveLegNode);
          waveLegNode.style.flexBasis = '100%';
          waveLegNode.style.marginTop = '2px';
        } else {
          waveHeadEl.appendChild(wavesToggleBtn);
        }
      }
      syncWavesCollapseUi();
    }

    /* 3. Collapsible High-Contrast Current Step Guide (#bt-timer-active-step) */
    var stepKickerEl = dom('span', { class: 'bt-active-step-kicker' });
    var stepCollapsedSumEl = dom('span', { class: 'bt-active-step-collapsed-sum', hidden: !isActiveStepCollapsed });
    var stepTargetEl = dom('span', { class: 'bt-active-step-target' });
    var stepTitleEl = dom('div', { class: 'bt-active-step-title' });
    var stepSayEl = dom('div', { class: 'bt-active-step-say' });
    var stepNextNameEl = dom('span', null);
    var stepCountdownEl = dom('span', { class: 'bt-num', style: 'color:var(--accent)' });
    var stepTempCueEl = dom('span', {
      id: 'bt-timer-temp-cue',
      class: 'bt-timer-temp-cue',
      hidden: true,
      style: 'align-self:flex-start'
    });

    var activeStepBodyEl = dom('div', {
      class: 'bt-active-step-body',
      id: 'bt-timer-active-step-body',
      hidden: isActiveStepCollapsed
    },
      stepTempCueEl,
      stepTitleEl,
      stepSayEl,
      dom('div', { class: 'bt-active-step-upnext' }, stepNextNameEl, stepCountdownEl)
    );

    var activeStepToggleBtn = dom('button', {
      type: 'button',
      class: 'bt-card-collapse-btn',
      id: 'bt-timer-active-step-toggle',
      'data-timer-collapse': 'activeStep',
      'aria-expanded': String(!isActiveStepCollapsed),
      'aria-controls': 'bt-timer-active-step-body',
      text: isActiveStepCollapsed ? '\u25B8 Show' : '\u25BE Hide',
      onclick: function (ev) {
        if (ev && typeof ev.stopPropagation === 'function') ev.stopPropagation();
        toggleActiveStepCard();
      }
    });

    function toggleActiveStepCard() {
      isActiveStepCollapsed = !isActiveStepCollapsed;
      persistTimerCollapse('activeStep', isActiveStepCollapsed);
      activeStepCard.classList.toggle('is-collapsed', isActiveStepCollapsed);
      activeStepBodyEl.hidden = isActiveStepCollapsed;
      stepCollapsedSumEl.hidden = !isActiveStepCollapsed;
      activeStepToggleBtn.setAttribute('aria-expanded', String(!isActiveStepCollapsed));
      activeStepToggleBtn.textContent = isActiveStepCollapsed ? '\u25B8 Show' : '\u25BE Hide';
      haptic('tick');
    }

    var activeStepCard = dom('div', {
      class: 'bt-active-step-card' + (isActiveStepCollapsed ? ' is-collapsed' : ''),
      id: 'bt-timer-active-step'
    },
      dom('div', {
        class: 'bt-active-step-top',
        style: 'cursor:pointer',
        onclick: function () { toggleActiveStepCard(); }
      },
        dom('span', { style: 'display:inline-flex;align-items:center;gap:5px;min-width:0;overflow:hidden' }, stepKickerEl, stepCollapsedSumEl),
        dom('span', { style: 'display:inline-flex;align-items:center;gap:6px;flex-shrink:0' },
          stepTargetEl,
          (shTimer && typeof shTimer.buildFieldHelpButton === 'function') ? shTimer.buildFieldHelpButton('time', { label: 'Target Time?' }) : null,
          activeStepToggleBtn
        )
      ),
      activeStepBodyEl
    );

    /* 3B. Post-Stop Actual Brew Time Locked Bar (-5s / -1s / +1s / +5s + Resume) */
    var lockedTitleEl = dom('span', { class: 'bt-timer-locked-title', id: 'bt-timer-locked-readout' });
    var lockedDeltaEl = dom('span', { class: 'bt-badge-v62 is-good', id: 'bt-timer-locked-delta' });
    function nudgeStoppedTime(deltaSec) {
      if (!_timerSession.stopped) return;
      var curA = _timerSession.actualStoppedS != null ? _timerSession.actualStoppedS : Math.max(1, Math.round(_timerSession.elapsedS));
      var nextA = Math.max(1, curA + deltaSec);
      _timerSession.actualStoppedS = nextA;
      _timerSession.elapsedS = nextA;
      a.brew.actualSecs = nextA;
      a.brew.actualFromTimer = true;
      saveDraft();
      haptic('tick');
      paintDynamicStickyBar();
      syncTimerDom();
    }
    var lockedBannerEl = dom('div', {
      class: 'bt-timer-locked-banner',
      id: 'bt-timer-locked-bar',
      hidden: !_timerSession.stopped
    },
      dom('div', { class: 'bt-timer-locked-top' },
        dom('div', null,
          dom('div', { style: 'font-size:0.75rem;font-weight:800;text-transform:uppercase;letter-spacing:0.05em;color:var(--good)', text: 'Actual Brew Time Locked' }),
          lockedTitleEl
        ),
        lockedDeltaEl
      ),
      dom('div', { class: 'bt-timer-nudge-row', role: 'group', 'aria-label': 'Trim Locked Brew Time' },
        dom('div', { style: 'display:inline-flex;gap:5px;flex-wrap:wrap' },
          [-5, -1, 1, 5].map(function (dSec) {
            var lbl = (dSec > 0 ? '+' : '') + dSec + 's';
            return dom('button', {
              type: 'button',
              class: 'bt-timer-nudge-pill',
              'data-timer-trim': String(dSec),
              onclick: function () { nudgeStoppedTime(dSec); }
            }, dom('span', { text: lbl }));
          })
        ),
        dom('button', {
          type: 'button',
          class: 'bt-timer-nudge-pill',
          id: 'bt-timer-resume-from-stop-btn',
          hidden: !(_timerSession.stopped && _timerSession.elapsedS > 0),
          disabled: !(_timerSession.stopped && _timerSession.elapsedS > 0),
          style: 'color:var(--accent);border-color:var(--accent)',
          onclick: function () {
            if (!_timerSession.stopped) return;
            _timerSession.stopped = false;
            _timerSession.actualStoppedS = null;
            toggleStartPause();
          }
        }, ico('play', 12), dom('span', { text: 'Resume' }))
      )
    );

    /* 4. Unmistakable Above-the-Fold Transport Controls (Start/Pause, ■ Stop Brew (Done), Next Step ->, +10s, Reset) */
    var runBtnIcoWrap = dom('span', { style: 'display:inline-flex;align-items:center' }, ico(_timerSession.running ? 'pause' : 'play', 16));
    var runBtnText = dom('span', { text: _timerSession.running ? 'Pause' : (_timerSession.elapsedS > 0 ? 'Resume' : 'Start') });
    var runBtn = dom('button', {
      type: 'button',
      class: 'bt-tctrl-btn ' + (_timerSession.running ? 'is-paused' : 'is-run'),
      id: 'bt-timer-start-pause-btn',
      onclick: function () { toggleStartPause(); }
    }, runBtnIcoWrap, runBtnText);

    var stopBtn = dom('button', {
      type: 'button',
      class: 'bt-tctrl-btn is-stop-brew',
      id: 'bt-timer-stop-btn',
      onclick: function () { stopBrewDone(); }
    }, ico('stop-square', 16), dom('span', { text: 'Stop Brew (Done)' }));

    var transportWrap = dom('div', { class: 'bt-timer-transport-wrap' },
      dom('div', { class: 'bt-timer-transport-grid' },
        runBtn,
        stopBtn
      ),
      dom('div', { class: 'bt-timer-transport-subrow' },
        dom('button', {
          type: 'button',
          class: 'bt-tctrl-btn',
          id: 'bt-timer-next-step-btn',
          onclick: function () {
            AudioCoach.unlock();
            var curI = currentStepIndex(_timerSession.elapsedS);
            if (curI + 1 < steps.length) {
              _timerSession.stopped = false;
              _timerSession.actualStoppedS = null;
              _timerSession.elapsedS = steps[curI + 1].t;
              if (_timerSession.running) {
                _timerSession.startedAtMs = Date.now() - Math.round(_timerSession.elapsedS * 1000);
              }
              _timerSession.lastStepIdx = curI;
              triggerStepCuesIfNeeded(curI + 1);
              if (!_timerSession.running) toggleStartPause();
              else {
                syncTimerSaveToApp(a, true);
                syncTimerDom();
              }
            } else {
              stopBrewDone();
            }
          }
        }, dom('span', { text: 'Next Step \u2192' })),
        dom('button', {
          type: 'button',
          class: 'bt-tctrl-btn bt-num',
          id: 'bt-timer-plus10-btn',
          title: 'Add 10 seconds to drawdown target',
          onclick: function () {
            AudioCoach.unlock();
            _timerSession.targetOffsetS = (+_timerSession.targetOffsetS || 0) + 10;
            totalTargetS = baseTargetS + _timerSession.targetOffsetS;
            if (steps.length) steps[steps.length - 1].endS = totalTargetS;
            if (dialWidget && typeof dialWidget.update === 'function') {
              dialWidget.update({ totalTargetS: totalTargetS, steps: steps });
            }
            var plusMsg = 'Drawdown target +10s \u2192 ' + fmtClock(totalTargetS, false);
            showToast(plusMsg, { key: 'drawdown-target', duration: 1600 });
            syncTimerDom();
          }
        }, dom('span', { text: '+10s' })),
        dom('button', {
          type: 'button',
          class: 'bt-tctrl-btn',
          id: 'bt-timer-reset-btn',
          onclick: function () {
            stopActiveTimerSession(true);
            haptic('tick');
            rerender();
          }
        }, dom('span', { text: 'Reset' }))
      )
    );

    /* Above-the-fold order: Full-Width Giant Clock + Live Approx Grams Pacer + Collapsible Dial + Pause/Stop Brew first */
    var isMobileStage = winW < 640;
    var xbStep4Bar = null;
    if (rec.method.key === 'xbloom' && a.brew && a.brew.xbloomProfile) {
      var xbS4 = a.brew.xbloomProfile;
      var xbS4IsOrig = xbS4.model === 'original';
      var xbS4GrindMap = mapGrinderClicks(a.brew.grindUm, xbS4IsOrig ? 'xbloom-original' : 'xbloom-studio', 'xbloom', a);
      var xbS4Pours = Array.isArray(xbS4.pours) ? xbS4.pours : [];
      var xbPoursLine = xbS4Pours.map(function (p, i) {
        var cVal4 = (p.temp === 'BP' || p.temp === 'bp') ? 100 : ((p.temp === 'RT' || p.temp === 'rt') ? 22 : ((+p.temp > 0 && isFinite(+p.temp)) ? Math.round(+p.temp * 2) / 2 : 93));
        var dispC4 = (p.temp !== 'BP' && p.temp !== 'bp' && p.temp !== 'RT' && p.temp !== 'rt' && Math.abs(cVal4 - rec.tempC) <= 0.6) ? rec.tempC : cVal4;
        var tStr = Math.round(dispC4 * 9 / 5 + 32) + '\u00B0F';
        if (p.temp === 'RT' || p.temp === 'rt') tStr += ' (RT)';
        return (i === 0 ? 'Bloom ' : ('P' + (i + 1) + ' ')) + Math.round(+p.volumeMl || 0) + ' mL @ ' + tStr;
      }).join(' \u00B7 ');

      var buildStep4XBloomPayload = function () {
        var gOn4 = xbS4.grinderOn !== false && !xbS4.preGround;
        return {
          model: xbS4.model || 'studio',
          doseG: +a.brew.dose || 15,
          ratio: +xbS4.ratio || +a.brew.ratio || 16,
          preGround: !gOn4,
          wholeBean: gOn4,
          grinderOn: gOn4,
          useExternalGrinder: !!xbS4.useExternalGrinder,
          opcode: gOn4 ? 0x41 : 0x44,
          grindStep: gOn4 ? xbS4GrindMap.clicks : 0xFE,
          grindRpm: gOn4 ? (xbS4IsOrig ? 85 : (xbS4.rpm || 70)) : 0,
          rpm: gOn4 ? (xbS4IsOrig ? 85 : (xbS4.rpm || 70)) : 0,
          agitationLockedOff: !!(xbS4.agitationLockedOff || xbS4.vessel === 'third_party'),
          vessel: xbS4.vessel || 'omni2',
          pours: xbS4Pours
        };
      };

      var s4ConnDot = dom('span', { style: 'width:8px;height:8px;border-radius:999px;display:inline-block;flex-shrink:0;background:#D48A3B' });
      var s4ConnTxt = dom('span', { id: 'bt-timer-xbloom-status', class: 'bt-kicker', style: 'text-transform:none;letter-spacing:0.01em;font-size:0.8rem;color:#FFF6EC', text: 'xBloom Live Sync' });
      var s4TelemTxt = dom('span', { class: 'bt-num', style: 'font-size:11.5px;color:#E6CCB5', text: '' });
      var s4PairBtn = dom('button', {
        type: 'button',
        id: 'bt-timer-xbloom-pair-btn',
        class: 'bt-chip-v6 bt-chip-soft',
        onclick: function () {
          var ble = (typeof window !== 'undefined' && window.BTBle) ? window.BTBle : null;
          if (!ble || typeof ble.connectXBloom !== 'function') {
            showToast('Web Bluetooth unavailable here \u2014 open in Chrome, Edge, or Bluefy on iOS.');
            return;
          }
          Promise.resolve(ble.connectXBloom()).then(function (stA) {
            haptic('snap');
            syncStep4XbBar(stA);
            showToast('Connected to ' + ((stA && stA.xbloomName) || 'xBloom') + '!');
          }).catch(function (err) {
            syncStep4XbBar();
            var shortScanErr = (err && err.message && err.message.length > 95)
              ? 'Could not finish xBloom BLE setup \u2014 see diagnostic steps in cockpit card.'
              : ((err && err.message) ? err.message : 'Scan cancelled.');
            showToast(shortScanErr);
          });
        }
      }, ico('ble-wave', 13), dom('span', { text: 'Pair xBloom' }));

      var _s4PushPending = false;
      var _s4StartPending = false;
      var s4PushTxt = dom('span', { text: 'Push Recipe' });
      var s4PushBtn = dom('button', {
        type: 'button',
        id: 'bt-timer-xbloom-push-btn',
        class: 'bt-chip-v6 bt-chip-accent is-active',
        onclick: function () {
          if (_s4PushPending) return;
          var ble = (typeof window !== 'undefined' && window.BTBle) ? window.BTBle : null;
          var pl4 = buildStep4XBloomPayload();
          if (ble && typeof ble.sendXBloomRecipe === 'function') {
            _s4PushPending = true;
            s4PushBtn.disabled = true;
            Promise.resolve(ble.sendXBloomRecipe(pl4, { preGround: pl4.preGround, wholeBean: pl4.wholeBean })).then(function (res) {
              syncStep4XbBar();
              if (res && res.ok === false) {
                showToast((ble.getState && ble.getState().lastStatusText) || 'xBloom recipe push did not complete.');
              } else {
                haptic('snap');
                showToast('Recipe pushed & armed on xBloom!');
              }
            }).catch(function (err) {
              syncStep4XbBar();
              if (err && err.message) showToast(err.message);
            }).finally(function () {
              _s4PushPending = false;
              s4PushBtn.disabled = false;
            });
          } else {
            showToast('xBloom profile ready to push.');
          }
        }
      }, ico('ble-wave', 13), s4PushTxt);

      var s4StartTxt = dom('span', { text: 'Start xBloom + Timer' });
      var s4StartBtn = dom('button', {
        type: 'button',
        id: 'bt-timer-xbloom-start-btn',
        class: 'bt-chip-v6 is-active',
        style: 'background:linear-gradient(180deg,#2CC988,#1E9A65);color:#091A12;border-color:#44E2A0;font-weight:800',
        onclick: function () {
          if (_s4StartPending) return;
          var ble = (typeof window !== 'undefined' && window.BTBle) ? window.BTBle : null;
          var pl4 = buildStep4XBloomPayload();
          if (!ble || typeof ble.startXBloomBrew !== 'function') {
            showToast('Web Bluetooth unavailable here \u2014 open in Chrome, Edge, or Bluefy on iOS.');
            return;
          }
          _s4StartPending = true;
          s4StartBtn.disabled = true;
          AudioCoach.unlock();
          Promise.resolve(ble.startXBloomBrew(pl4, { preGround: pl4.preGround, wholeBean: pl4.wholeBean })).then(function (res) {
            syncStep4XbBar();
            if (!res || res.ok === false) {
              showToast((res && res.reason) || (ble.getState && ble.getState().lastStatusText) || 'xBloom did not start \u2014 check water & Standby screen.');
              return;
            }
            haptic('snap');
            if (!_timerSession.running) {
              _timerSession.stopped = false;
              _timerSession.actualStoppedS = null;
              toggleStartPause();
            }
            showToast('xBloom machine + brew timer started!');
          }).catch(function (err) {
            syncStep4XbBar();
            var shortScanErr = (err && err.message && err.message.length > 95)
              ? 'Could not finish xBloom BLE setup \u2014 see diagnostic steps in cockpit card.'
              : ((err && err.message) ? err.message : 'Scan cancelled.');
            showToast(shortScanErr);
          }).finally(function () {
            _s4StartPending = false;
            s4StartBtn.disabled = false;
          });
        }
      }, ico('play', 13), s4StartTxt);

      var s4PauseTxt = dom('span', { text: 'Pause xBloom' });
      var s4PauseBtn = dom('button', {
        type: 'button',
        id: 'bt-timer-xbloom-pause-btn',
        class: 'bt-chip-v6 bt-chip-soft',
        onclick: function () {
          var ble = (typeof window !== 'undefined' && window.BTBle) ? window.BTBle : null;
          if (!ble) return;
          var st = (typeof ble.getState === 'function') ? (ble.getState() || {}) : {};
          var pausedNow = String(st.xbloomStage || '').toLowerCase() === 'paused';
          var fn = pausedNow ? ble.resumeXBloomBrew : ble.pauseXBloomBrew;
          if (typeof fn === 'function') {
            Promise.resolve(fn.call(ble)).then(function () {
              haptic('tick');
              if (pausedNow && !_timerSession.running) toggleStartPause();
              else if (!pausedNow && _timerSession.running) toggleStartPause();
              syncStep4XbBar();
              showToast(pausedNow ? 'Resumed xBloom + timer.' : 'Paused xBloom + timer.');
            }).catch(function (err) {
              if (err && err.message) showToast(err.message);
            });
          }
        }
      }, s4PauseTxt);

      var s4StopBtn = dom('button', {
        type: 'button',
        id: 'bt-timer-xbloom-stop-btn',
        class: 'bt-chip-v6 bt-chip-soft',
        style: 'border-color:rgba(225,75,123,0.45);color:#FFD6E0',
        onclick: function () {
          var ble = (typeof window !== 'undefined' && window.BTBle) ? window.BTBle : null;
          if (ble && typeof ble.stopXBloomBrew === 'function') {
            Promise.resolve(ble.stopXBloomBrew()).then(function () {
              haptic('tick');
              syncStep4XbBar();
              showToast('Stopped xBloom brew.');
            }).catch(function (err) {
              if (err && err.message) showToast(err.message);
            });
          }
        }
      }, dom('span', { text: 'Stop xBloom' }));

      function syncStep4XbBar(stIn) {
        var ble = (typeof window !== 'undefined' && window.BTBle) ? window.BTBle : null;
        var st = stIn || ((ble && typeof ble.getState === 'function') ? (ble.getState() || {}) : {});
        var hwConn = !!st.xbloomConnected;
        var conn = !!(hwConn || st.simulatorActive);
        var stg = String(st.xbloomStage || (st.machine && st.machine.stage) || 'idle').toLowerCase();
        var armed = !!(st.xbloomRecipeArmed || (st.machine && st.machine.recipeArmed) || stg === 'armed');
        var modelLbl = xbS4IsOrig ? 'Original' : 'Studio';
        var rpmLbl = (xbS4.grinderOn !== false && !xbS4.preGround) ? (' \u00B7 ' + (xbS4IsOrig ? 85 : (xbS4.rpm || 70)) + ' RPM') : ' \u00B7 Grinder OFF';
        if (conn) {
          var nm = st.xbloomName || (hwConn ? ('xBloom ' + modelLbl) : 'xBloom Simulator');
          var stgNice = stg === 'grinding' ? 'Grinding' : stg === 'pouring' ? 'Pouring' : stg === 'paused' ? 'Paused' : stg === 'done' ? 'Brew Complete!' : (armed ? 'Recipe Armed' : 'Idle / Ready');
          s4ConnDot.style.background = stg === 'error' ? '#E87931' : '#26B378';
          s4ConnTxt.textContent = 'Connected: ' + nm + ' \u00B7 ' + stgNice + rpmLbl;
          var tBits = [];
          if (st.xbloomWaterMl != null && isFinite(+st.xbloomWaterMl) && +st.xbloomWaterMl > 0) tBits.push('Water ' + Math.round(+st.xbloomWaterMl) + ' mL');
          if (st.xbloomWeightG != null && isFinite(+st.xbloomWeightG)) tBits.push('Cup ' + (+st.xbloomWeightG).toFixed(1) + ' g');
          if (st.xbloomWaterOk === false) tBits.push('Tank Low');
          if (st.xbloomErrorText) tBits.push(st.xbloomErrorText);
          s4TelemTxt.textContent = tBits.join(' \u00B7 ');
          s4TelemTxt.style.display = tBits.length ? 'block' : 'none';
          s4PairBtn.style.display = 'none';
          s4PauseBtn.style.display = (stg === 'grinding' || stg === 'pouring' || stg === 'paused') ? 'inline-flex' : 'none';
          s4StopBtn.style.display = (armed || stg === 'grinding' || stg === 'pouring' || stg === 'paused') ? 'inline-flex' : 'none';
          s4PauseTxt.textContent = stg === 'paused' ? 'Resume xBloom' : 'Pause xBloom';
          s4PushTxt.textContent = armed ? 'Re-Push Recipe' : 'Push Recipe';
          s4StartTxt.textContent = (stg === 'grinding' || stg === 'pouring') ? 'Brewing...' : 'Start xBloom + Timer';
        } else if (st.xbloomConnecting) {
          s4ConnDot.style.background = '#3BC7F3';
          s4ConnTxt.textContent = 'Connecting to xBloom...';
          s4TelemTxt.textContent = st.xbloomConnectPhase || 'Select XBLOOM in browser Bluetooth popup...';
          s4TelemTxt.style.display = 'block';
          s4PairBtn.style.display = 'inline-flex';
          s4PauseBtn.style.display = 'none';
          s4StopBtn.style.display = 'none';
        } else {
          s4ConnDot.style.background = st.xbloomLastError ? '#E14B7B' : '#D48A3B';
          s4ConnTxt.textContent = 'xBloom Live Sync (' + modelLbl + rpmLbl + ') \u00B7 Not Connected';
          s4TelemTxt.textContent = st.xbloomLastError
            ? ('BLE: ' + st.xbloomLastError)
            : 'Close xBloom phone app & remove XBLOOM from OS BT Settings if paired there, then Pair or tap Start xBloom + Timer.';
          s4TelemTxt.style.display = 'block';
          s4PairBtn.style.display = 'inline-flex';
          s4PauseBtn.style.display = 'none';
          s4StopBtn.style.display = 'none';
          s4PushTxt.textContent = 'Push Recipe';
          s4StartTxt.textContent = 'Start xBloom + Timer';
        }
      }

      xbStep4Bar = dom('div', { class: 'bt-card-v6 bt-espresso-plaque', id: 'bt-timer-xbloom-sync', style: 'padding:10px 12px;display:flex;flex-direction:column;align-items:stretch;gap:7px;white-space:normal' },
        dom('div', { style: 'display:flex;align-items:center;gap:7px;min-width:0' }, s4ConnDot, s4ConnTxt),
        s4TelemTxt,
        dom('div', { style: 'display:flex;align-items:center;gap:6px;flex-wrap:wrap' },
          s4PairBtn,
          s4PushBtn,
          s4StartBtn,
          s4PauseBtn,
          s4StopBtn
        ),
        xbPoursLine ? dom('span', { class: 'bt-num', style: 'font-size:12px;color:#F8E9D6;line-height:1.35', text: xbPoursLine }) : null
      );
      syncStep4XbBar();

      var bleRefS4 = (typeof window !== 'undefined' && window.BTBle) ? window.BTBle : null;
      if (bleRefS4 && typeof bleRefS4.subscribe === 'function') {
        var unsubS4Xb = bleRefS4.subscribe(function (stLive4) {
          if (!xbStep4Bar.isConnected) {
            try { unsubS4Xb(); } catch (e) {}
            return;
          }
          syncStep4XbBar(stLive4);
        });
      }
    }

    var S4 = (typeof window !== 'undefined' && window.BTBrewCellarShared) ? window.BTBrewCellarShared : {};
    var timerOverviewCard = (!(S4.hasBottomDock && S4.hasBottomDock()) && shTimer && typeof shTimer.buildScreenOverviewCard === 'function')
      ? shTimer.buildScreenOverviewCard('timer', { compact: true, inlineMascot: false })
      : null;

    /* Station 4 Tactile Pocket Chronograph (#chrono-svg) + Live 3-Wave Kinetics (#kinetics-wave-svg) & Golden-Sip 140F Bar */
    var chronoSvgEl = S4.svgEl ? S4.svgEl('svg', { id: 'chrono-svg', viewBox: '0 0 330 212', width: '330', height: '212', style: 'display:block;width:100%;max-width:330px;height:auto;margin:0 auto', role: 'img', 'aria-label': 'Brass Pocket Chronograph Brew Timer' }) : null;
    if (chronoSvgEl) {
      var cTicks = '';
      for (var ci4 = 0; ci4 < 60; ci4++) {
        var ca4 = (ci4 * 6 - 90) * Math.PI / 180;
        var cmaj4 = ci4 % 5 === 0;
        var cx1 = 165 + (cmaj4 ? 81 : 84) * Math.cos(ca4), cy1 = 112 + (cmaj4 ? 81 : 84) * Math.sin(ca4);
        var cx2 = 165 + 87 * Math.cos(ca4), cy2 = 112 + 87 * Math.sin(ca4);
        cTicks += '<line x1="' + cx1.toFixed(1) + '" y1="' + cy1.toFixed(1) + '" x2="' + cx2.toFixed(1) + '" y2="' + cy2.toFixed(1) + '" stroke="#6B4A1E" stroke-width="' + (cmaj4 ? '1.8' : '1') + '"/>';
      }
      chronoSvgEl.innerHTML = '<defs><linearGradient id="brassRimChrono" x1="0.2" y1="0" x2="0.8" y2="1">'
        + '<stop offset="0%" stop-color="#FFF3C8"/><stop offset="45%" stop-color="#D5A64E"/>'
        + '<stop offset="82%" stop-color="#9A6D22"/><stop offset="100%" stop-color="#6B4710"/></linearGradient></defs>'
        + '<rect x="151" y="2" width="28" height="10" rx="4" fill="url(#brassRimChrono)" stroke="#3A220D" stroke-width="1.8"/>'
        + '<circle cx="165" cy="112" r="98" fill="url(#brassRimChrono)" stroke="#2B1B10" stroke-width="2.5"/>'
        + '<circle cx="165" cy="112" r="88" fill="#FAF4E6" stroke="#7A5522" stroke-width="1.6"/>'
        + '<g id="chrono-ticks">' + cTicks + '</g>'
        + '<circle cx="165" cy="112" r="78" fill="none" stroke="rgba(31,110,80,0.16)" stroke-width="7.5"/>'
        + '<circle id="chrono-outer-arc" cx="165" cy="112" r="78" fill="none" stroke="#1F6E50" stroke-width="7.5" stroke-linecap="round" transform="rotate(-90 165 112)" stroke-dasharray="490.1" stroke-dashoffset="490.1"/>'
        + '<circle cx="165" cy="112" r="67" fill="none" stroke="rgba(200,75,49,0.16)" stroke-width="6"/>'
        + '<circle id="chrono-inner-arc" cx="165" cy="112" r="67" fill="none" stroke="#C84B31" stroke-width="6" stroke-linecap="round" transform="rotate(-90 165 112)" stroke-dasharray="421.0" stroke-dashoffset="421.0"/>'
        + '<text x="165" y="87" text-anchor="middle" fill="#A6351C" font-size="9" font-weight="700" id="chrono-stage-lbl">STEP 1</text>'
        + '<text x="165" y="122" text-anchor="middle" fill="#2B1B10" font-size="36" font-weight="700" id="chrono-clock-txt">00:00</text>'
        + '<text x="165" y="144" text-anchor="middle" fill="#1F6E50" font-size="11.5" font-weight="700" id="chrono-gram-txt">0g / ' + Math.round(rec.hotPourG) + 'g</text>';
    }
    var chronoCueEl = dom('div', {
      id: 'chrono-cue-txt',
      style: 'background:rgba(255,252,244,0.72);border:1px solid rgba(90,62,38,0.28);border-radius:999px;padding:4px 12px;font-size:12px;font-weight:700;color:var(--ink-secondary);display:inline-block;margin:6px auto'
    });
    var chronoPlayBtn = dom('button', {
      type: 'button',
      id: 'chrono-play-btn',
      class: 'brass-pill',
      style: 'border-radius:11px;padding:8px 6px;font-size:12.5px;min-height:40px',
      text: _timerSession.running ? 'Pause' : (_timerSession.elapsedS > 0 ? 'Resume' : 'Start'),
      onclick: function () { toggleStartPause(); }
    });
    var chronoNextBtn = dom('button', {
      type: 'button',
      id: 'chrono-next-btn',
      class: 'ink-stamp',
      style: 'padding:8px 5px;font-size:12px;min-height:40px',
      text: 'Next Cue',
      onclick: function () {
        var btnN = document.getElementById('bt-timer-next-step-btn');
        if (btnN) btnN.click();
      }
    });
    var chronoResetBtn = dom('button', {
      type: 'button',
      id: 'chrono-reset-btn',
      class: 'ink-stamp',
      style: 'padding:8px 5px;font-size:12px;min-height:40px',
      text: 'Reset',
      onclick: function () {
        stopActiveTimerSession(true);
        haptic('tick');
        rerender();
      }
    });
    var chronoRateBtn = dom('button', {
      type: 'button',
      id: 'chrono-rate-btn',
      class: 'copper-paddle',
      style: 'padding:8px 6px;font-size:12.5px;min-height:40px',
      text: 'Rate Cup \u2192',
      onclick: function () { finishBrewAndNavigate(); }
    });
    var pocketChronoCard = dom('div', { class: 'kraft-tag', style: 'padding:10px 12px;text-align:center', id: 'bt-step4-chrono-card' },
      chronoSvgEl,
      chronoCueEl,
      dom('div', { class: 'bt-m2-chrono-paddles' },
        chronoPlayBtn,
        chronoNextBtn,
        chronoResetBtn,
        chronoRateBtn
      )
    );

    var kineticsPhaseLblEl = dom('span', { style: 'color:#982E17', id: 'kinetics-phase-lbl', text: 'Bright Fruit Acids' });
    var kineticsWaveSvgEl = S4.svgEl ? S4.svgEl('svg', { id: 'kinetics-wave-svg', viewBox: '0 0 310 88', width: '310', height: '88', style: 'display:block;width:100%;height:auto;cursor:ew-resize;touch-action:none;margin-bottom:8px', role: 'slider', 'aria-label': 'Scrub brew time along 3-wave extraction curve' }) : null;
    var sipTempLblEl = dom('span', { style: 'color:var(--jade)', id: 'sip-temp-lbl' });
    sipTempLblEl.textContent = 'Carafe 162\u00B0F \u2192 Peak Sweet @ 140\u00B0F (2m 40s)';
    var goldenSipSvg = S4.svgEl ? S4.svgEl('svg', { viewBox: '0 0 310 26', width: '310', height: '26', style: 'display:block;width:100%;height:auto', role: 'img', 'aria-label': 'Golden-Sip Cooling Curve 140 degrees sweet zone' }) : null;
    if (goldenSipSvg) {
      goldenSipSvg.innerHTML = '<defs><linearGradient id="sipGradChrono" x1="0" y1="0" x2="1" y2="0">'
        + '<stop offset="0%" stop-color="#C84B31"/><stop offset="52%" stop-color="#D79A2B"/>'
        + '<stop offset="78%" stop-color="#1F6E50"/><stop offset="100%" stop-color="#4A7A8C"/></linearGradient></defs>'
        + '<rect x="6" y="7" width="298" height="11" rx="5.5" fill="#E6D8C0" stroke="#4D3118" stroke-width="1.4"/>'
        + '<rect x="6" y="7" width="298" height="11" rx="5.5" fill="url(#sipGradChrono)" opacity="0.82"/>'
        + '<rect x="192" y="3" width="58" height="19" rx="5" fill="rgba(31,110,80,0.88)" stroke="#1F6E50" stroke-width="2"/>'
        + '<text x="221" y="16" text-anchor="middle" fill="#FFFDF7" font-size="9.2" font-weight="700">140\u00B0F SWEET</text>';
    }
    if (kineticsWaveSvgEl && S4.bindPointerScrub) {
      S4.bindPointerScrub(kineticsWaveSvgEl, function (nx) {
        var targetSeek = Math.round(nx * totalTargetS * 10) / 10;
        _timerSession.stopped = false;
        _timerSession.actualStoppedS = null;
        _timerSession.elapsedS = Math.max(0, Math.min(totalTargetS + 30, targetSeek));
        if (_timerSession.running) {
          _timerSession.startedAtMs = Date.now() - Math.round(_timerSession.elapsedS * 1000);
        }
        _timerSession.lastStepIdx = -1;
        syncTimerDom();
      }, function () {
        syncTimerSaveToApp(a, true);
      });
    }
    var kineticsGoldenCard = dom('div', { class: 'kraft-tag', style: 'padding:10px 11px', id: 'bt-step4-kinetics-card' },
      dom('div', { class: 'kraft-stitched', style: 'padding:8px 10px' },
        dom('div', { style: 'display:flex;justify-content:space-between;gap:8px;font-size:12px;font-weight:700;margin-bottom:4px;flex-wrap:wrap', class: 'bt-num' },
          dom('span', { text: 'Live 3-Wave Solute Kinetics' }),
          kineticsPhaseLblEl
        ),
        kineticsWaveSvgEl,
        dom('div', { style: 'display:flex;justify-content:space-between;gap:8px;font-size:11.5px;font-weight:700;margin-bottom:3px;flex-wrap:wrap', class: 'bt-num' },
          dom('span', { text: 'Golden-Sip Cooling Curve' }),
          sipTempLblEl
        ),
        goldenSipSvg
      )
    );

    function syncPocketChronoDom(elS, curIdx, curSt, shownWeight) {
      if (chronoSvgEl) {
        var clockEl = chronoSvgEl.querySelector('#chrono-clock-txt');
        var outerArc = chronoSvgEl.querySelector('#chrono-outer-arc');
        var innerArc = chronoSvgEl.querySelector('#chrono-inner-arc');
        var stageLbl = chronoSvgEl.querySelector('#chrono-stage-lbl');
        var gramTxt = chronoSvgEl.querySelector('#chrono-gram-txt');
        var outerPct = Math.max(0, Math.min(1, elS / Math.max(1, totalTargetS)));
        if (clockEl) clockEl.textContent = fmtClock(elS, false);
        if (outerArc) outerArc.setAttribute('stroke-dashoffset', (490.1 * (1 - outerPct)).toFixed(1));
        var stStart = +curSt.t || 0;
        var stEnd = Math.max(stStart + 5, +curSt.endS || totalTargetS);
        var innerPct = Math.max(0.08, Math.min(1, (elS - stStart) / (stEnd - stStart)));
        if (innerArc) innerArc.setAttribute('stroke-dashoffset', (421.0 * (1 - innerPct)).toFixed(1));
        if (stageLbl) {
          var sTitle = String(curSt.title || ('STEP ' + (curIdx + 1))).split('\u00B7')[0].trim().toUpperCase();
          sTitle = sTitle.replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\s+/g, ' ').trim();
          sTitle = sTitle
            .replace(/^ONE GENTLE CENTER(?:\s+POUR)?$/i, 'GENTLE CENTER')
            .replace(/^DRAIN\s*&\s*PULL\s+AT\b.*$/i, 'DRAIN & PULL')
            .replace(/^PREPARE SERVER ICE\b.*$/i, 'PREPARE ICE')
            .replace(/^MAIN SPIRAL POUR$/i, 'SPIRAL POUR')
            .replace(/^FINAL CENTER-OUT POUR$/i, 'FINAL POUR')
            .replace(/^DRAWDOWN\s*&\s*SERVE$/i, 'DRAWDOWN');
          var maxTitleLen = 14;
          if (sTitle.length > maxTitleLen) {
            var sWords = sTitle.split(' ');
            var sOut = '';
            for (var swi = 0; swi < sWords.length; swi++) {
              var sNext = sOut ? (sOut + ' ' + sWords[swi]) : sWords[swi];
              if (sNext.length <= maxTitleLen) sOut = sNext;
              else break;
            }
            sTitle = sOut || sWords[0].slice(0, maxTitleLen);
          }
          if (!sTitle) sTitle = 'STEP ' + (curIdx + 1);
          var stagePrefix = 'STEP ' + (curIdx + 1) + ' \u00B7 ';
          var stageFull = stagePrefix + sTitle;
          var stageFsNum = stageFull.length > 20 ? 8.0 : (stageFull.length > 16 ? 8.5 : 9.0);
          stageLbl.setAttribute('font-size', String(stageFsNum));
          stageLbl.textContent = stageFull;
          try {
            if (typeof stageLbl.getComputedTextLength === 'function') {
              var maxArcChordW = 96;
              var curLen = stageLbl.getComputedTextLength();
              if (curLen > maxArcChordW && curLen > 0) {
                var scaledFs = Math.max(5.8, Math.floor((stageFsNum * (maxArcChordW / curLen)) * 10) / 10);
                stageLbl.setAttribute('font-size', String(scaledFs));
                curLen = stageLbl.getComputedTextLength();
                while (curLen > maxArcChordW && sTitle.length > 4) {
                  if (sTitle.indexOf(' ') >= 0) {
                    sTitle = sTitle.replace(/\s+\S+$/, '').trim();
                  } else {
                    sTitle = sTitle.slice(0, -1).trim();
                  }
                  stageLbl.textContent = stagePrefix + sTitle;
                  curLen = stageLbl.getComputedTextLength();
                }
              }
            }
          } catch (_) {}
        }
        if (gramTxt) gramTxt.textContent = Math.round(shownWeight) + 'g / ' + Math.round(rec.hotPourG) + 'g';
      }
      chronoPlayBtn.textContent = _timerSession.running ? 'Pause' : (_timerSession.elapsedS > 0 ? 'Resume' : 'Start');
      var cueMeta = computePourAgitationCue(curSt, curIdx, Math.max(1, steps.length), {
        a: a, rec: rec, coffee: a.coffee, methodKey: rec.method.key, styleId: a.brew.style, steps: steps
      });
      chronoCueEl.textContent = (cueMeta.pattern || 'Spiral') + ' stream \u00B7 ' + (cueMeta.disturbance || 'Steady') + ' \u00B7 ' + fmtTempForPrefs(a, curSt.targetTempC || rec.tempC);

      if (kineticsWaveSvgEl) {
        var frac = Math.max(0, Math.min(1, elS / Math.max(1, totalTargetS)));
        var xCur = 14 + frac * 282;
        var acid = 'M 14 74 ', sweet = 'M 14 74 ', bitter = 'M 14 74 ';
        for (var ki = 0; ki <= 40; ki++) {
          var kt = ki / 40;
          var kx = 14 + kt * 282;
          var kya = 74 - Math.exp(-Math.pow((kt - 0.22) / 0.17, 2)) * 54;
          var kys = 74 - Math.exp(-Math.pow((kt - 0.56) / 0.23, 2)) * 56;
          var kyb = 74 - Math.pow(kt, 2.5) * 48;
          acid += 'L ' + kx.toFixed(1) + ' ' + kya.toFixed(1) + ' ';
          sweet += 'L ' + kx.toFixed(1) + ' ' + kys.toFixed(1) + ' ';
          bitter += 'L ' + kx.toFixed(1) + ' ' + kyb.toFixed(1) + ' ';
        }
        kineticsWaveSvgEl.innerHTML = '<rect width="310" height="88" rx="10" fill="rgba(255,252,244,0.65)"/>'
          + '<path d="' + acid + '" fill="none" stroke="#E06D4C" stroke-width="2.6"/>'
          + '<path d="' + sweet + '" fill="none" stroke="#1F6E50" stroke-width="2.8"/>'
          + '<path d="' + bitter + '" fill="none" stroke="#6E472B" stroke-width="2.4" stroke-dasharray="4 2"/>'
          + '<line x1="' + xCur.toFixed(1) + '" y1="8" x2="' + xCur.toFixed(1) + '" y2="75" stroke="#C84B31" stroke-width="2"/>'
          + '<circle cx="' + xCur.toFixed(1) + '" cy="12" r="4.5" fill="#F2D28B" stroke="#2B1B10" stroke-width="1.6"/>'
          + '<text x="18" y="84" fill="#C84B31" font-size="9.5" font-weight="700">1. Fruit Acids</text>'
          + '<text x="155" y="84" text-anchor="middle" fill="#1F6E50" font-size="9.5" font-weight="700">2. Syrupy Sugars</text>'
          + '<text x="294" y="84" text-anchor="end" fill="#6E472B" font-size="9.5" font-weight="700">3. Dry Tannins</text>';
        kineticsPhaseLblEl.textContent = frac < 0.30
          ? 'Bright Fruit Acids'
          : (frac <= 0.78 ? 'Peak Sugars Dissolving' : 'Drawdown & Tannin Guard');
      }
    }

    var dialCardEl = dom('section', {
      class: 'bt-timer-dial-card' + (isDialRingCollapsed ? ' is-dial-collapsed' : '')
    },
      giantHeroEl,
      dom('div', { class: 'bt-timer-dial-rhs' },
        transportWrap,
        xbStep4Bar,
        approxGramsHeroEl,
        phaseStripEl,
        audioBar,
        timerOverviewCard,
        lockedBannerEl,
        flowCoachEl,
        agitCueBannerEl,
        curveCardEl,
        step4KettleCard,
        dialWrapEl,
        isMobileStage ? wavesCard : null,
        activeStepCard
      )
    );
    container.appendChild(dialCardEl);
    container.appendChild(dom('section', { class: 'bt-m2-studio-stage', id: 'bt-step4-pocket-stage' },
      pocketChronoCard,
      kineticsGoldenCard
    ));
    if (!isMobileStage && wavesCard) {
      container.appendChild(wavesCard);
    }

    /* 5. Collapsible All Pour Steps Jump Card (#bt-timer-steps-card — collapsed by default on <640px mobile) */
    var stickyHost = dom('div', { id: 'bt-timer-sticky-host', style: 'width:100%;order:5' });

    var allStepsBodyEl = dom('div', {
      class: 'bt-pour-schedule',
      id: 'bt-timer-steps-body',
      hidden: isAllStepsCollapsed
    },
      steps.map(function (st, idx) {
        var stepCue = computePourAgitationCue(st, idx, steps.length, {
          a: a, rec: rec, coffee: a.coffee, methodKey: rec.method.key, styleId: a.brew.style, steps: steps
        });
        return dom('button', {
          type: 'button',
          class: 'bt-pour-row',
          style: 'text-align:left;width:100%',
          onclick: function () {
            AudioCoach.unlock();
            _timerSession.stopped = false;
            _timerSession.actualStoppedS = null;
            _timerSession.elapsedS = st.t;
            if (_timerSession.running) _timerSession.startedAtMs = Date.now() - Math.round(st.t * 1000);
            _timerSession.lastStepIdx = idx - 1;
            _timerSession.lastSpeechAtS = -99;
            triggerStepCuesIfNeeded(idx);
            syncTimerSaveToApp(a, true);
            syncTimerDom();
          }
        },
          dom('span', { class: 'bt-pour-time', text: fmtClock(st.t, false) }),
          dom('div', { style: 'min-width:0;display:flex;flex-direction:column;gap:3px' },
            dom('span', { style: 'font-size:0.82rem;font-weight:700;color:var(--ink)', text: st.title }),
            dom('span', { class: 'bt-agitation-pill is-' + stepCue.tone, text: stepCue.shortChip })
          ),
          dom('span', { class: 'bt-pour-gram', text: st.targetG + ' g' })
        );
      })
    );
    var allStepsToggleBtn = dom('button', {
      type: 'button',
      class: 'bt-card-collapse-btn',
      id: 'bt-timer-steps-toggle',
      'data-timer-collapse': 'allSteps',
      'aria-expanded': String(!isAllStepsCollapsed),
      'aria-controls': 'bt-timer-steps-body',
      text: isAllStepsCollapsed ? ('\u25B8 Show ' + steps.length + ' Steps') : '\u25BE Hide',
      onclick: function (ev) {
        if (ev && typeof ev.stopPropagation === 'function') ev.stopPropagation();
        toggleAllStepsCard();
      }
    });
    function toggleAllStepsCard() {
      isAllStepsCollapsed = !isAllStepsCollapsed;
      persistTimerCollapse('allSteps', isAllStepsCollapsed);
      allStepsCardEl.classList.toggle('is-collapsed', isAllStepsCollapsed);
      allStepsBodyEl.hidden = isAllStepsCollapsed;
      allStepsToggleBtn.setAttribute('aria-expanded', String(!isAllStepsCollapsed));
      allStepsToggleBtn.textContent = isAllStepsCollapsed ? ('\u25B8 Show ' + steps.length + ' Steps') : '\u25BE Hide';
      haptic('tick');
    }
    var allStepsCardEl = dom('section', {
      class: 'bt-card-v6 bt-timer-steps-card' + (isAllStepsCollapsed ? ' is-collapsed' : ''),
      id: 'bt-timer-steps-card',
      style: 'padding:10px 12px'
    },
      dom('div', {
        class: 'bt-card-hd',
        style: 'cursor:pointer;margin:0',
        onclick: function () { toggleAllStepsCard(); }
      },
        dom('span', { class: 'bt-kicker', text: 'All Pour Steps (' + steps.length + ') · Tap Phase to Jump' }),
        dom('span', { style: 'display:inline-flex;align-items:center;gap:6px;flex-shrink:0' },
          bestLockedBrew ? dom('span', { class: 'bt-badge-v62 is-sci', text: 'Ghost Pacer' }) : null,
          allStepsToggleBtn
        )
      ),
      allStepsBodyEl
    );
    container.appendChild(allStepsCardEl);

    /* 6. Bottom-Flow Primary Save & Move Bar (Always at the very bottom below all cards) */
    container.appendChild(stickyHost);

    stageEl.appendChild(container);

    /* --- Step & Physics Tick Helpers --- */
    function currentStepIndex(elS) {
      var idx = 0;
      for (var i = 0; i < steps.length; i++) {
        if (elS >= (steps[i].t || 0)) idx = i;
      }
      return idx;
    }

    function stepWavesKinetic(dt) {
      var core = (typeof window !== 'undefined' && window.BTCoreV6) ? window.BTCoreV6 : null;
      if (core && typeof core.computeExtractionWavePoint === 'function') {
        try {
          var wp = core.computeExtractionWavePoint(_timerSession.elapsedS, totalTargetS, {
            tempC: rec.tempC,
            roast: (a.coffee && a.coffee.roast) || 'medium-light',
            d50Um: rec.d50Um
          });
          if (wp) {
            _timerSession.waves = {
              thetaA: wp.thetaA != null ? wp.thetaA : wp.acids,
              thetaS: wp.thetaS != null ? wp.thetaS : wp.sweet,
              thetaB: wp.thetaB != null ? wp.thetaB : wp.bitters
            };
            return;
          }
        } catch (_) {}
      }
      var inn = (typeof window !== 'undefined' && window.BTInnovate) ? window.BTInnovate : null;
      if (inn && typeof inn.stepExtractionWaves === 'function') {
        try {
          var nw = inn.stepExtractionWaves({
            state: _timerSession.waves,
            dtS: dt,
            slurryTempC: rec.tempC - 2.0,
            d50Um: rec.d50Um,
            waterG: Math.max(15, _timerSession.liveWeightG || computeGhostTargetAt(_timerSession.elapsedS, rec, bestLockedBrew)),
            flowGs: _timerSession.flowGs,
            isSteep: false
          });
          if (nw) { _timerSession.waves = nw; return; }
        } catch (_) {}
      }
      var d50 = Math.max(120, rec.d50Um);
      var kA = 0.025 * Math.pow(580 / d50, 1.15);
      var kS = 0.012 * Math.pow(580 / d50, 1.55);
      var kB = 0.004 * Math.pow(580 / d50, 1.80);
      _timerSession.waves.thetaA = 1 - (1 - (_timerSession.waves.thetaA || 0)) * Math.exp(-kA * dt);
      _timerSession.waves.thetaS = 1 - (1 - (_timerSession.waves.thetaS || 0)) * Math.exp(-kS * dt);
      _timerSession.waves.thetaB = 1 - (1 - (_timerSession.waves.thetaB || 0)) * Math.exp(-kB * dt);
    }

    function triggerStepCuesIfNeeded(idx) {
      if (_timerSession.lastStepIdx === idx || !steps[idx]) return;
      _timerSession.lastStepIdx = idx;
      AudioCoach.playStepChime();
      var stCue = steps[idx];
      var prevCueG = stCue.startG != null ? +stCue.startG : (idx > 0 && steps[idx - 1] ? (+steps[idx - 1].targetG || 0) : 0);
      var tgtCueG = Math.round(stCue.targetG != null ? +stCue.targetG : rec.hotPourG);
      var deltaCueG = Math.max(0, tgtCueG - prevCueG);
      var tempSpeech = '';
      if (+stCue.targetTempC > 0 && +stCue.targetTempC < rec.tempC - 0.4) {
        tempSpeech = ' at ' + Math.round(+stCue.targetTempC * 9 / 5 + 32) + ' degrees';
      }
      var cleanTitleSp = String(stCue.title || ('Pour ' + (idx + 1))).split('\u00B7')[0].trim();
      var isBloomCue = idx === 0 || /bloom|wet/i.test(cleanTitleSp);
      var stepSpeech = deltaCueG > 1
        ? (isBloomCue
          ? ('Bloom: pour ' + deltaCueG + ' grams' + tempSpeech)
          : ('Pour ' + deltaCueG + ' grams to ' + tgtCueG + ' total' + tempSpeech))
        : (cleanTitleSp + '. Hold at ' + tgtCueG + ' grams and let it draw down.');
      if (gramCalloutSec > 0 && AudioCoach.mode() !== 'silent') {
        speakGramCoach(stepSpeech, { timerPacer: true, skipChime: true, queueMode: 'flush' });
      } else {
        AudioCoach.speak(stepSpeech, { timerPacer: true, skipChime: true, queueMode: 'flush' });
      }
      haptic('snap');
    }

    function evaluateSpokenGramCues(elS, activeIdx) {
      if (gramCalloutSec <= 0 || AudioCoach.mode() === 'silent' || elS >= totalTargetS - 2.5) return;
      var nearStepOrPip = false;
      for (var si = 0; si < steps.length; si++) {
        var stT = steps[si].t || 0;
        if (Math.abs(elS - stT) < 2.5 || (stT > elS && (stT - elS) <= 3.5)) {
          nearStepOrPip = true;
          break;
        }
      }
      var curStepObj = steps[activeIdx];
      if (!curStepObj || nearStepOrPip) return;

      var s0P = curStepObj.t || 0;
      var s1P = Math.max(s0P + 4, curStepObj.endS || totalTargetS);
      var prevGP = curStepObj.startG != null
        ? +curStepObj.startG
        : (activeIdx > 0 && steps[activeIdx - 1] ? (+steps[activeIdx - 1].targetG || 0) : 0);
      var tgtGP = curStepObj.targetG != null ? +curStepObj.targetG : rec.hotPourG;
      var deltaGP = Math.max(0, tgtGP - prevGP);
      var pourWinP = (curStepObj.pourEndS != null && curStepObj.pourEndS > s0P + 2 && curStepObj.pourEndS < s1P)
        ? (curStepObj.pourEndS - s0P)
        : Math.max(5, (s1P - s0P) * 0.65);
      var pourEndP = s0P + pourWinP;
      var liveFlowInfo = computeTargetStepFlow(elS, curStepObj, activeIdx, steps, rec, totalTargetS);
      var rawGhostP = computeGhostTargetAt(elS, rec, bestLockedBrew);
      var approx5G = Math.round(rawGhostP / 5) * 5;

      /* A. Pour window inside current step just reached curSt.targetG */
      if (deltaGP > 1 && (s1P - pourEndP) >= 3.5 && elS >= pourEndP && !_timerSession.pourReachedSpoken[activeIdx]) {
        _timerSession.pourReachedSpoken[activeIdx] = 1;
        var curBucketSkip = Math.floor(elS / gramCalloutSec);
        if (curBucketSkip >= 1) _timerSession.spokenGramBuckets[curBucketSkip] = 1;
        AudioCoach.playTargetWeightPip();
        speakGramCoach('About ' + Math.round(tgtGP) + ' grams reached \u2014 hold and let drain.');
        return;
      }

      if (elS - (_timerSession.lastSpeechAtS || -99) < 3.8) return;

      /* B. Final drawdown every 20s once all water has been poured */
      var allWaterIn = Math.round(rawGhostP) >= Math.max(1, Math.round(rec.hotPourG) - 1) && liveFlowInfo.rate <= 0;
      if (allWaterIn) {
        var ddBucket = Math.floor(elS / 20);
        if (ddBucket >= 1 && !_timerSession.drawdownBuckets[ddBucket]) {
          _timerSession.drawdownBuckets[ddBucket] = 1;
          var remDrawS = Math.max(5, Math.round((totalTargetS - elS) / 5) * 5);
          speakGramCoach('Draining at ' + Math.round(rec.hotPourG) + ' grams \u2014 ' + remDrawS + ' seconds to target.');
        }
        return;
      }

      /* C. Live periodic approx-gram callouts every 10s (or 15s) right on the checkpoint mark */
      var gBucket = Math.floor(elS / gramCalloutSec);
      if (gBucket >= 1 && !_timerSession.spokenGramBuckets[gBucket]) {
        _timerSession.spokenGramBuckets[gBucket] = 1;
        if ((elS - gBucket * gramCalloutSec) <= 2.4) {
          var spokenMark = fmtSpokenClock(gBucket * gramCalloutSec);
          if (liveFlowInfo.rate > 0) {
            speakGramCoach(spokenMark + ' \u2014 be around ' + approx5G + ' grams.');
          } else if (steps[activeIdx + 1]) {
            var waitRem = Math.max(3, Math.round(steps[activeIdx + 1].t - elS));
            speakGramCoach(spokenMark + ' \u2014 hold around ' + approx5G + ' grams, next pour in ' + waitRem + ' seconds.');
          }
        }
      }
    }

    function paintDynamicStickyBar() {
      stickyHost.textContent = '';
      if (_timerSession.elapsedS === 0 && !_timerSession.running && !_timerSession.stopped) {
        stickyHost.appendChild(buildStickyCtaBar({
          id: 'bt-timer-sticky-start',
          label: 'Start Pour & Audio Timer \u2192',
          sub: 'Voice + 3-2-1 Pips · Screen Wake Lock',
          secondaryLabel: 'Finish & Review Cup',
          onSecondary: finishBrewAndNavigate,
          onClick: function () { toggleStartPause(); }
        }));
      } else {
        var shownSecs = _timerSession.stopped && _timerSession.actualStoppedS != null
          ? _timerSession.actualStoppedS
          : Math.max(0, Math.round(_timerSession.elapsedS));
        stickyHost.appendChild(buildStickyCtaBar({
          id: 'bt-timer-finish-rate-cta',
          label: 'Finish & Review Cup \u2192',
          sub: (_timerSession.stopped ? ('Actual ' + fmtClock(shownSecs, false) + ' locked') : ('Live ' + fmtClock(shownSecs, false))) +
            ' (vs ' + fmtClock(totalTargetS, false) + ' target)' +
            (_timerSession.lockedYieldG ? (' · Yield ' + _timerSession.lockedYieldG.toFixed(1) + ' g') : ''),
          onClick: finishBrewAndNavigate
        }));
      }
    }

    function syncTimerDom() {
      var elS = _timerSession.stopped && _timerSession.actualStoppedS != null
        ? _timerSession.actualStoppedS
        : _timerSession.elapsedS;
      var isOvertime = elS > totalTargetS + 0.5;
      var overSec = isOvertime ? Math.round(elS - totalTargetS) : 0;
      var curIdx = currentStepIndex(elS);
      var curSt = steps[curIdx] || { title: 'Brewing', human: 'Pour steadily.', targetG: rec.hotPourG, t: 0, endS: totalTargetS };
      var nextSt = steps[curIdx + 1] || null;
      var ghostG = computeGhostTargetAt(elS, rec, bestLockedBrew);
      var isReconnectingScale = !!_timerSession.scaleReconnecting && !_timerSession.realScaleConnected && !_timerSession.simOn;
      var hasScale = _timerSession.realScaleConnected || _timerSession.simOn || isReconnectingScale;
      var shownWeight = hasScale ? _timerSession.liveWeightG : ghostG;
      var stepFlowInfo = computeTargetStepFlow(elS, curSt, curIdx, steps, rec, totalTargetS);
      var shownFlowGs = 0;
      var shownFlowLbl = '';

      if (_timerSession.stopped) {
        shownFlowGs = 0;
        shownFlowLbl = '0.0 g/s · Brew Stopped';
      } else if (isReconnectingScale) {
        shownFlowGs = 0;
        shownFlowLbl = 'Reconnecting... · ' + (_timerSession.liveWeightG || 0).toFixed(0) + ' g held';
      } else if (hasScale) {
        shownFlowGs = +Math.max(0, _timerSession.flowGs || 0).toFixed(1);
        var modeTag = (_timerSession.simOn && !_timerSession.realScaleConnected) ? 'Sim ' : '';
        if (shownFlowGs >= 0.15) {
          shownFlowLbl = modeTag + shownFlowGs.toFixed(1) + ' g/s' + (_timerSession.liveWeightG > 0 ? (' · ' + _timerSession.liveWeightG.toFixed(0) + ' g') : '');
        } else {
          shownFlowLbl = modeTag + '0.0 g/s · ' + (isOvertime ? 'Overtime Drain' : (elS > 1 ? 'Bloom Rest / Draining' : 'Ready'));
        }
      } else {
        shownFlowGs = stepFlowInfo.rate;
        shownFlowLbl = stepFlowInfo.label;
      }

      /* 1. Full-Width Stadium Kitchen Stopwatch (#bt-timer-giant-clock) + Phase Progress Strip */
      phasePillNodes.forEach(function (pEl, pIdx) {
        var isDoneP = _timerSession.stopped || pIdx < curIdx;
        var isActiveP = !_timerSession.stopped && pIdx === curIdx;
        pEl.className = 'bt-phase-pill' + (isDoneP ? ' is-done' : (isActiveP ? ' is-active' : ' is-upcoming'));
        if (isActiveP) {
          pEl.setAttribute('aria-current', 'step');
          pEl.style.background = 'var(--accent)';
          pEl.style.color = 'var(--accent-ink, #FFFDF9)';
          pEl.style.borderColor = 'var(--accent)';
        } else if (isDoneP) {
          pEl.removeAttribute('aria-current');
          pEl.style.background = 'var(--good-bg)';
          pEl.style.color = 'var(--good)';
          pEl.style.borderColor = 'rgba(24,96,62,0.3)';
        } else {
          pEl.removeAttribute('aria-current');
          pEl.style.background = 'var(--bg-subtle)';
          pEl.style.color = 'var(--ink-secondary)';
          pEl.style.borderColor = 'var(--line)';
        }
      });
      var remToNextCue = nextSt ? Math.max(0, Math.ceil(nextSt.t - elS)) : Math.max(0, Math.ceil(totalTargetS - elS));
      var curStepTgtG = curSt && curSt.targetG != null ? +curSt.targetG : 0;
      var nextStepTgtG = nextSt && nextSt.targetG != null ? +nextSt.targetG : Math.round(rec.hotPourG);
      var nextStepAddG = Math.max(0, Math.round(nextStepTgtG - curStepTgtG));
      if (_timerSession.stopped) {
        phaseNextCueEl.textContent = 'Brew complete \u00B7 ' + fmtClock(elS, false) + ' total';
      } else if (isOvertime) {
        phaseNextCueEl.textContent = 'Overtime +' + overSec + 's \u00B7 Tap Stop when bed drains flat';
      } else if (nextSt) {
        phaseNextCueEl.textContent = 'Next step in ' + remToNextCue + 's' + (nextStepAddG > 0 ? (' (+' + nextStepAddG + 'g)') : ' (Drawdown)');
      } else {
        phaseNextCueEl.textContent = 'Target drawdown in ' + remToNextCue + 's (' + Math.round(rec.hotPourG) + 'g)';
      }
      if (_timerSession.stopped) {
        phaseNextFlowEl.textContent = 'Target 0.0 g/s \u00B7 Stopped';
      } else if (isReconnectingScale) {
        phaseNextFlowEl.textContent = 'Target ' + stepFlowInfo.rate.toFixed(1) + ' g/s \u00B7 Scale Reconnecting...';
      } else if (hasScale) {
        phaseNextFlowEl.textContent = 'Target ' + stepFlowInfo.rate.toFixed(1) + ' g/s \u00B7 Live ' + shownFlowGs.toFixed(1) + ' g/s';
      } else {
        phaseNextFlowEl.textContent = 'Target ' + stepFlowInfo.rate.toFixed(1) + ' g/s';
      }

      setGiantClockText(elS, !_timerSession.stopped);
      giantClockEl.classList.toggle('is-overtime', isOvertime && !_timerSession.stopped);
      giantClockEl.classList.toggle('is-stopped', !!_timerSession.stopped);
      giantPhaseEl.style.whiteSpace = 'normal';
      giantPhaseEl.style.overflow = 'visible';
      giantPhaseEl.style.textOverflow = 'clip';
      giantPhaseEl.style.lineHeight = '1.25';
      giantPhaseEl.textContent = _timerSession.stopped
        ? ('Brew Stopped · Target ' + fmtClock(totalTargetS, false))
        : (isOvertime ? ('Overtime +' + fmtClock(overSec, false) + ' · Tap Stop When Drained') : ('Step ' + (curIdx + 1) + '/' + Math.max(1, steps.length) + ' · ' + locTimerTxt(curSt.title)));
      giantPhaseEl.classList.toggle('is-overtime', isOvertime && !_timerSession.stopped);
      giantWeightEl.textContent = Math.round(shownWeight) + ' / ' + Math.round(rec.hotPourG) + ' g · ' + fmtClock(totalTargetS, false);
      giantFlowEl.textContent = shownFlowLbl;
      giantFlowEl.className = 'bt-timer-giant-flow bt-num' + (shownFlowGs >= 0.15 ? ' is-flowing' : '');

      /* 2. Prominent Full-Width 'Approx Grams Right Now' Pacer Banner (#bt-timer-approx-grams-hero) */
      var ghostRoundG = Math.round(ghostG);
      var stepTgtG = Math.round(curSt.targetG != null ? +curSt.targetG : rec.hotPourG);
      var totalG = Math.max(1, Math.round(rec.hotPourG));
      var gramPct = Math.max(0, Math.min(100, (ghostG / totalG) * 100));
      var remToNext = nextSt ? Math.max(0, Math.ceil(nextSt.t - elS)) : Math.max(0, Math.ceil(totalTargetS - elS));
      var isPouringNow = !_timerSession.stopped && !isOvertime && stepFlowInfo.rate > 0;
      var isAllPoured = !_timerSession.stopped && !isPouringNow && ghostRoundG >= Math.max(1, totalG - 1);

      if (_timerSession.stopped) {
        approxGramsHeroEl.className = 'bt-timer-approx-grams-hero is-draining bt-num';
        approxGramsMainEl.textContent = _timerSession.lockedYieldG
          ? ('YIELD ' + Math.round(_timerSession.lockedYieldG) + ' g · ~' + totalG + ' g POURED')
          : ('ALL ~' + totalG + ' g POURED \u2014 DONE');
        approxGramsSubEl.textContent = 'Brew stopped at ' + fmtClock(elS, false) + ' · Target ' + fmtClock(totalTargetS, false);
      } else if (isPouringNow) {
        approxGramsHeroEl.className = 'bt-timer-approx-grams-hero is-pouring bt-num';
        approxGramsMainEl.textContent = 'BE AT ~' + ghostRoundG + ' g NOW';
        approxGramsSubEl.textContent = 'Pouring to ' + stepTgtG + ' g step target · ' + totalG + ' g total · Aim ~' + stepFlowInfo.rate.toFixed(1) + ' g/s';
      } else if (isAllPoured) {
        approxGramsHeroEl.className = 'bt-timer-approx-grams-hero is-draining bt-num';
        approxGramsMainEl.textContent = 'ALL ~' + totalG + ' g POURED \u2014 DRAINING';
        approxGramsSubEl.textContent = isOvertime
          ? ('Overtime +' + fmtClock(overSec, false) + ' \u2014 tap Stop Brew when bed drains flat')
          : ('Final Drawdown \u2014 target ' + fmtClock(totalTargetS, false) + ' in ' + fmtClock(remToNext, false));
      } else {
        approxGramsHeroEl.className = 'bt-timer-approx-grams-hero is-holding bt-num';
        approxGramsMainEl.textContent = 'HOLD AT ~' + ghostRoundG + ' g';
        var holdTag = /bloom/i.test(curSt.title || '')
          ? 'Bloom Rest'
          : (/steep|immersion/i.test(curSt.title || '') ? 'Steeping' : (curSt.title || 'Rest'));
        approxGramsSubEl.textContent = nextSt
          ? (holdTag + ' \u2014 next pour to ' + Math.round(nextSt.targetG || totalG) + ' g in ' + fmtClock(remToNext, false))
          : (holdTag + ' \u2014 draining toward ' + fmtClock(totalTargetS, false) + ' (' + fmtClock(remToNext, false) + ' left)');
      }

      if (hasScale) {
        var liveRoundG = Math.round(_timerSession.liveWeightG || 0);
        var diffScaleG = liveRoundG - ghostRoundG;
        var diffLbl = Math.abs(diffScaleG) <= 4 ? 'on pace' : (diffScaleG > 0 ? ('+' + diffScaleG + ' g') : (diffScaleG + ' g'));
        approxGramsKickerTxt.textContent = isReconnectingScale
          ? 'BLE SCALE RECONNECTING...'
          : ((_timerSession.realScaleConnected ? 'BLE SCALE' : 'DEMO SCALE') + ' VS PACER');
        approxGramsPctEl.textContent = isReconnectingScale
          ? ('Reconnecting... (' + liveRoundG + ' g held)')
          : ('Scale ' + liveRoundG + ' g vs ~' + ghostRoundG + ' g (' + diffLbl + ')');
        approxGramsScalePinEl.hidden = false;
        approxGramsScalePinEl.style.left = Math.max(0, Math.min(100, (liveRoundG / totalG) * 100)).toFixed(1) + '%';
      } else {
        approxGramsKickerTxt.textContent = 'APPROX GRAMS RIGHT NOW';
        approxGramsPctEl.textContent = Math.round(gramPct) + '% · ~' + ghostRoundG + ' / ' + totalG + ' g';
        approxGramsScalePinEl.hidden = true;
      }
      approxGramsFillEl.style.width = gramPct.toFixed(1) + '%';
      approxGramsTrackEl.setAttribute('aria-valuenow', String(ghostRoundG));
      var timeFrac = Math.max(0, Math.min(1, elS / Math.max(1, totalTargetS)));
      if (orbHaloProgCircle) {
        orbHaloProgCircle.setAttribute('stroke-dashoffset', (orbCircumference * (1 - timeFrac)).toFixed(1));
      }
      if (orbLiquidEl) {
        var orbFillPct = (gramPct <= 0 && elS <= 0) ? 0 : Math.max(6, Math.min(92, Math.round(gramPct * 0.86 + 6)));
        orbLiquidEl.style.setProperty('--orb-fill', orbFillPct + '%');
        orbLiquidEl.classList.toggle('is-empty', orbFillPct <= 0);
      }
      if (curveMarkerDot) {
        curveMarkerDot.setAttribute('cx', (44 + timeFrac * 256).toFixed(1));
        curveMarkerDot.setAttribute('cy', (116 - (gramPct / 100) * 92).toFixed(1));
      }

      if (chronoNode && typeof chronoNode.update === 'function') {
        chronoNode.update({
          elapsedS: elS,
          totalTargetS: totalTargetS,
          liveWeightG: shownWeight,
          targetWaterG: rec.hotPourG,
          ghostWeightG: ghostG,
          flowGs: shownFlowGs,
          flowRateGs: shownFlowGs,
          flowLabel: shownFlowLbl,
          tachLabel: shownFlowLbl,
          pressureBar: _timerSession.pressureBar,
          phaseLabel: isOvertime ? ('Overtime +' + fmtClock(overSec, false)) : locTimerTxt(curSt.title),
          tempCue: (!_timerSession.stopped && !isOvertime && curSt && +curSt.targetTempC > 0)
            ? ('\u2193 ' + fmtTempForPrefs(a, +curSt.targetTempC))
            : '',
          waves: _timerSession.waves
        });
      } else if (chronoNode) {
        chronoNode.textContent = fmtClock(elS, true);
      }

      if (wavesNode && typeof wavesNode.update === 'function') {
        wavesNode.update({
          elapsedS: elS,
          totalTargetS: totalTargetS,
          tempC: rec.tempC,
          roast: (a.coffee && a.coffee.roast) || 'medium-light',
          isPaused: !_timerSession.running,
          stopped: !!_timerSession.stopped
        });
      }
      if (wavesCard) {
        wavesCard.classList.toggle('is-overtime', isOvertime);
      }
      activeStepCard.classList.toggle('is-overtime', isOvertime);

      if (overSec > 0) {
        overtimeBadgeEl.hidden = false;
        overtimeBadgeEl.textContent = '+' + fmtClock(overSec, false) + ' slower than target';
      } else {
        overtimeBadgeEl.hidden = true;
      }

      lockedBannerEl.hidden = !_timerSession.stopped;
      if (_timerSession.stopped) {
        var lockedS = _timerSession.actualStoppedS != null ? _timerSession.actualStoppedS : Math.max(1, Math.round(elS));
        lockedTitleEl.textContent = 'Actual: ' + fmtClock(lockedS, false) + ' vs ' + fmtClock(totalTargetS, false) + ' target';
        var diffTarget = lockedS - totalTargetS;
        lockedDeltaEl.className = 'bt-badge-v62 ' + (Math.abs(diffTarget) <= 8 ? 'is-good' : 'is-gold');
        lockedDeltaEl.textContent = diffTarget === 0
          ? 'Exact Target'
          : (diffTarget > 0 ? ('+' + diffTarget + 's slower') : (diffTarget + 's faster'));
      }

      stepKickerEl.textContent = 'STEP ' + (curIdx + 1) + ' OF ' + Math.max(1, steps.length) +
        (_timerSession.stopped ? ' · STOPPED' : (isOvertime ? ' · OVERTIME DRAWDOWN' : ''));
      stepCollapsedSumEl.textContent = '· ' + (isOvertime && !_timerSession.stopped ? ('Overtime +' + fmtClock(overSec, false)) : locTimerTxt(curSt.title));
      stepTargetEl.textContent = 'Target ' + (curSt.targetG || rec.hotPourG) + ' g';
      stepTitleEl.textContent = isOvertime && !_timerSession.stopped
        ? 'Overtime Drawdown (+' + fmtClock(overSec, false) + ')'
        : locTimerTxt(curSt.title);
      stepSayEl.textContent = isOvertime && !_timerSession.stopped
        ? 'Past target time — tap Stop Brew (Done) the moment your bed finishes draining.'
        : locTimerTxt(curSt.human || curSt.say || '');

      var liveAgitCue = _timerSession.stopped
        ? { tone: 'gentle', badge: 'Brew Complete · Do Not Disturb Bed', guide: 'Tap Finish & Rate This Cup when ready.' }
        : (isOvertime
          ? { tone: 'gentle', badge: 'Drawdown · Zero Agitation', guide: 'Leave bed still to avoid pushing bitter fines through; stop timer when bed drains flat.' }
          : computePourAgitationCue(curSt, curIdx, Math.max(1, steps.length), {
              a: a, rec: rec, coffee: a.coffee, methodKey: rec.method.key, styleId: a.brew.style, steps: steps
            }));
      agitCueBannerEl.className = 'bt-timer-agitation-cue is-' + liveAgitCue.tone;
      agitCueChipEl.className = 'bt-agitation-pill is-' + liveAgitCue.tone;
      agitCueChipEl.textContent = liveAgitCue.badge;
      agitCueGuideEl.textContent = liveAgitCue.guide;

      /* v7.4 Declining Temp Step Badge (Active Step card + Phase strip) */
      var curTempC = (curSt && +curSt.targetTempC > 0) ? +curSt.targetTempC : null;
      var nextTempC = (nextSt && +nextSt.targetTempC > 0) ? +nextSt.targetTempC : null;
      var tpRec = rec.tempProfile && rec.tempProfile.type === 'step-down' ? rec.tempProfile : null;
      var stepTempTxt = '';
      var phaseTempTxt = '';
      if (!_timerSession.stopped && !isOvertime && curTempC) {
        stepTempTxt = (curTempC < rec.tempC - 0.4 ? 'Pour Cooler \u2192 ' : 'Pour at ') + fmtTempForPrefs(a, curTempC);
        phaseTempTxt = stepTempTxt;
      } else if (!_timerSession.stopped && !isOvertime && nextTempC && elS > 0) {
        stepTempTxt = 'Up next: Cool Kettle \u2192 ' + fmtTempForPrefs(a, nextTempC);
        phaseTempTxt = 'Next pour cooler \u2192 ' + fmtTempForPrefs(a, nextTempC) + ' in ' + remToNextCue + 's';
      } else if (!_timerSession.stopped && elS <= 0 && tpRec) {
        phaseTempTxt = 'Step-Down Pour: ' + fmtTempForPrefs(a, tpRec.startTempC) + ' \u2192 ' + fmtTempForPrefs(a, tpRec.tailTempC);
      }
      if (stepTempCueEl.textContent !== stepTempTxt) stepTempCueEl.textContent = stepTempTxt;
      stepTempCueEl.hidden = !stepTempTxt;
      stepTempCueEl.style.display = stepTempTxt ? '' : 'none';
      if (phaseTempCueEl.textContent !== phaseTempTxt) phaseTempCueEl.textContent = phaseTempTxt;
      phaseTempCueEl.hidden = !phaseTempTxt;
      phaseTempCueEl.style.display = phaseTempTxt ? '' : 'none';

      /* v7.4 Live Mid-Brew Flow Coach (only with connected/simulated scale) */
      syncFlowCoach(elS, ghostG, (_timerSession.realScaleConnected || _timerSession.simOn) && !isReconnectingScale, isOvertime);
      stepNextNameEl.textContent = nextSt ? ('Up next: ' + locTimerTxt(nextSt.title) + ' (' + nextSt.targetG + ' g)') : 'When bed is flat: tap Stop Brew (Done)';
      stepCountdownEl.textContent = _timerSession.stopped
        ? ('Locked at ' + fmtClock(elS, false))
        : (isOvertime ? ('+' + fmtClock(overSec, false) + ' overtime') : ((nextSt ? 'Next in ' : 'Target in ') + fmtClock(remToNext, false)));

      runBtnText.textContent = _timerSession.running ? 'Pause' : (elS > 0 ? 'Resume' : 'Start');
      runBtn.className = 'bt-tctrl-btn ' + (_timerSession.running ? 'is-paused' : 'is-run');
      runBtnIcoWrap.textContent = '';
      runBtnIcoWrap.appendChild(ico(_timerSession.running ? 'pause' : 'play', 16));
      syncPocketChronoDom(elS, curIdx, curSt, shownWeight);

      var activeVoiceGram = gramCalloutSec > 0 && AudioCoach.mode() !== 'silent';
      gramVoiceTxtEl.textContent = gramVoiceBtnLabel(gramCalloutSec);
      gramVoiceBtn.className = 'bt-gram-voice-btn' + (activeVoiceGram ? ' is-active' : '');
      gramVoiceBtn.setAttribute('aria-pressed', String(activeVoiceGram));

      flowPillTxt.textContent = shownFlowLbl;
      flowPillEl.className = 'bt-flow-rate-pill' + (shownFlowGs >= 0.15 ? '' : ' is-idle');

      var showPressureNow = !!(_timerSession.pressureConnected || _timerSession.pressureBar > 0.2);
      pressurePillEl.hidden = !showPressureNow;
      pressurePillEl.style.display = showPressureNow ? 'inline-flex' : 'none';
      if (showPressureNow) {
        pressurePillTxt.textContent = (+_timerSession.pressureBar || 0).toFixed(1) + ' bar';
      }

      bleScaleBtn.className = 'bt-demo-scale-btn' + ((_timerSession.realScaleConnected || isReconnectingScale) ? ' is-active' : '');
      bleScaleBtn.setAttribute('aria-pressed', String(!!(_timerSession.realScaleConnected || isReconnectingScale)));
      bleScaleBtn.style.cssText = _timerSession.realScaleConnected
        ? 'background:var(--good-bg);color:var(--good);border-color:rgba(24,96,62,0.32);font-weight:800'
        : (isReconnectingScale ? 'background:var(--warn-bg);color:var(--warn);border-color:rgba(217,139,38,0.38);font-weight:800' : '');
      bleScaleTxt.textContent = isReconnectingScale
        ? ('Reconnecting... (' + (_timerSession.liveWeightG || 0).toFixed(1) + ' g)')
        : (_timerSession.realScaleConnected
          ? ('Scale Live ' + (_timerSession.liveWeightG || 0).toFixed(1) + ' g')
          : 'Pair Scale');

      var showTareNow = !!(_timerSession.realScaleConnected || _timerSession.simOn);
      tareScaleBtn.hidden = !showTareNow;
      tareScaleBtn.style.display = showTareNow ? 'inline-flex' : 'none';

      demoScaleBtn.hidden = !!(_timerSession.realScaleConnected || isReconnectingScale);
      demoScaleBtn.style.display = (_timerSession.realScaleConnected || isReconnectingScale) ? 'none' : 'inline-flex';
      demoScaleBtn.className = 'bt-demo-scale-btn' + (_timerSession.simOn ? ' is-active' : '');
      demoScaleBtn.setAttribute('aria-pressed', String(!!_timerSession.simOn));
      demoScaleTxt.textContent = _timerSession.realScaleConnected
        ? (_timerSession.liveWeightG.toFixed(1) + ' g BLE')
        : (_timerSession.simOn ? ('Demo ' + shownWeight.toFixed(0) + ' g') : 'Demo Scale');
      var resumeFromStopEl = lockedBannerEl.querySelector('#bt-timer-resume-from-stop-btn');
      if (resumeFromStopEl) {
        var canResumeStop = !!(_timerSession.stopped && elS > 0);
        resumeFromStopEl.hidden = !canResumeStop;
        resumeFromStopEl.disabled = !canResumeStop;
      }
      wakeBadgeTxt.textContent = isWakeLockActive() ? 'Wake ON' : 'Wake';

      if ((_timerSession.running || _timerSession.stopped || elS > 0) && stickyHost && !stickyHost.querySelector('#bt-timer-finish-rate-cta')) {
        paintDynamicStickyBar();
      }
      var finishSubEl = stickyHost && stickyHost.querySelector ? stickyHost.querySelector('#bt-timer-finish-rate-cta .bt-cta-sub') : null;
      if (finishSubEl) {
        var liveRoundS = _timerSession.stopped && _timerSession.actualStoppedS != null
          ? _timerSession.actualStoppedS
          : Math.max(0, Math.round(elS));
        finishSubEl.textContent = (_timerSession.stopped ? ('Actual ' + fmtClock(liveRoundS, false) + ' locked') : ('Live ' + fmtClock(liveRoundS, false))) +
          ' (vs ' + fmtClock(totalTargetS, false) + ' target)' +
          (_timerSession.lockedYieldG ? (' · Yield ' + _timerSession.lockedYieldG.toFixed(1) + ' g') : '');
      }
    }

    function tickRaf(now) {
      if (!_timerSession.running) return;
      if (!container.isConnected) {
        /* Leaving Brew tab detaches the DOM container; stop ONLY the DOM rAF & detached listener so running + startedAtMs persist! */
        _timerSession.rafId = 0;
        if (_timerSession.bleUnsub) {
          try { _timerSession.bleUnsub(); } catch (_) {}
          _timerSession.bleUnsub = null;
        }
        return;
      }
      var dt = _timerSession.lastTs ? Math.min(0.25, Math.max(0.008, (now - _timerSession.lastTs) / 1000)) : 0.016;
      _timerSession.lastTs = now;
      if (_timerSession.startedAtMs > 0) {
        var wallElapsed = Math.max(0, (Date.now() - _timerSession.startedAtMs) / 1000);
        if (wallElapsed >= _timerSession.elapsedS) {
          dt = Math.max(0.008, Math.min(0.25, wallElapsed - _timerSession.elapsedS || dt));
          _timerSession.elapsedS = wallElapsed;
        } else {
          _timerSession.elapsedS += dt;
        }
      } else {
        _timerSession.elapsedS += dt;
      }

      if (_timerSession.simOn && !_timerSession.realScaleConnected) {
        var bleTick = (typeof window !== 'undefined' && window.BTBle) ? window.BTBle : null;
        var gNow = 0;
        var simHintRate = null;
        if (bleTick && typeof bleTick.sampleSimulatedScaleAt === 'function') {
          try {
            var sp = bleTick.sampleSimulatedScaleAt(_timerSession.elapsedS, simRecipeOpts);
            if (sp && isFinite(sp.weightG)) {
              gNow = sp.weightG;
              if (isFinite(sp.flowRateGs)) simHintRate = sp.flowRateGs;
            }
          } catch (_) {}
        }
        if (bleTick && typeof bleTick.stepScaleSimulation === 'function') {
          try { bleTick.stepScaleSimulation(_timerSession.elapsedS); } catch (_) {}
        }
        if (!(gNow > 0)) {
          gNow = computeGhostTargetAt(_timerSession.elapsedS, rec, bestLockedBrew);
        }
        var simBias = +_timerSession.simFlowBias;
        if (isFinite(simBias) && simBias > 0 && simBias !== 1) gNow = gNow * simBias;
        var rawRate = Math.max(0, (gNow - _timerSession.prevSimG) / Math.max(0.008, dt));
        var targetRate = simHintRate != null ? (0.5 * rawRate + 0.5 * simHintRate) : rawRate;
        _timerSession.emaFlowGs = _timerSession.emaFlowGs + 0.18 * (targetRate - _timerSession.emaFlowGs);
        _timerSession.flowGs = _timerSession.emaFlowGs < 0.06 ? 0 : Math.min(8.5, +_timerSession.emaFlowGs.toFixed(2));
        _timerSession.prevSimG = gNow;
        _timerSession.liveWeightG = gNow;
        if (gNow > _timerSession.maxPourWeightG) _timerSession.maxPourWeightG = gNow;
      }

      /* 1. 3-2-1 Countdown Pips before every step transition */
      for (var i = 1; i < steps.length; i++) {
        var stNext = steps[i];
        if (_timerSession.elapsedS < stNext.t) {
          var secRem = Math.ceil(stNext.t - _timerSession.elapsedS);
          if (secRem >= 1 && secRem <= 3) {
            var pKey = i + ':' + secRem;
            if (_timerSession.lastPipKey !== pKey) {
              _timerSession.lastPipKey = pKey;
              AudioCoach.playCountdownPip(secRem);
            }
          }
        }
      }

      /* 2. Step Start Harmonic Chime + Spoken Target-Gram Voice Instruction */
      var activeIdx = currentStepIndex(_timerSession.elapsedS);
      triggerStepCuesIfNeeded(activeIdx);

      /* 2B. 50% Mid-Pour Tick & 25/50/75% Chimes-Only Total Progress Chimes */
      var activeSt = steps[activeIdx];
      if (activeSt) {
        var st0Tick = activeSt.t || 0;
        var st1Tick = Math.max(st0Tick + 4, activeSt.endS || totalTargetS);
        var prevGTick = activeSt.startG != null ? +activeSt.startG : (activeIdx > 0 && steps[activeIdx - 1] ? (+steps[activeIdx - 1].targetG || 0) : 0);
        var tgtGTick = activeSt.targetG != null ? +activeSt.targetG : rec.hotPourG;
        var pourWinTick = (activeSt.pourEndS != null && activeSt.pourEndS > st0Tick + 2 && activeSt.pourEndS < st1Tick)
          ? (activeSt.pourEndS - st0Tick)
          : Math.max(4, (st1Tick - st0Tick) * 0.65);
        if ((tgtGTick - prevGTick) > 1 && _timerSession.elapsedS >= st0Tick + pourWinTick * 0.5 && !_timerSession.midPourTicked[activeIdx]) {
          _timerSession.midPourTicked[activeIdx] = 1;
          AudioCoach.playMidPourTick();
        }
      }
      if (AudioCoach.mode() === 'chimes') {
        var totPct = Math.round((computeGhostTargetAt(_timerSession.elapsedS, rec, bestLockedBrew) / Math.max(1, rec.hotPourG)) * 100);
        [25, 50, 75].forEach(function (ms) {
          if (totPct >= ms && !_timerSession.progressChimes[ms]) {
            _timerSession.progressChimes[ms] = 1;
            AudioCoach.playProgressChime(ms);
          }
        });
      }

      /* 3. Hands-Free Spoken Approx-Gram Checkpoints (Every 10s / 15s, Pour Target Reached, & 20s Drawdown) */
      evaluateSpokenGramCues(_timerSession.elapsedS, activeIdx);

      /* 3B. Fallback Mid-Step Voice Prompt only when Spoken ~Grams callouts are Off */
      if (gramCalloutSec <= 0 && activeSt) {
        var dur = (activeSt.endS || totalTargetS) - (activeSt.t || 0);
        var midAt = (activeSt.t || 0) + dur * 0.5;
        if (dur > 25 && _timerSession.elapsedS >= midAt && !_timerSession.midSpoken[activeIdx]) {
          _timerSession.midSpoken[activeIdx] = 1;
          var remMid = Math.max(5, Math.round((activeSt.endS || totalTargetS) - _timerSession.elapsedS));
          AudioCoach.speak(activeIdx === steps.length - 1
            ? ('Halfway through drawdown. ' + remMid + ' seconds remaining.')
            : ('You should be around ' + Math.round((+activeSt.startG || 0) + ((+activeSt.targetG || 0) - (+activeSt.startG || 0)) * 0.5) + ' grams, heading to ' + activeSt.targetG + ' grams.'), {
            timerPacer: true,
            skipChime: true
          });
        }
      }

      stepWavesKinetic(dt);

      /* 4. Gentle Target Cue at totalTargetS — NEVER auto-stop or clamp! Keep counting up into overtime */
      if (_timerSession.elapsedS >= totalTargetS && !_timerSession.finishFired) {
        _timerSession.finishFired = true;
        AudioCoach.playFinishChord();
        if (gramCalloutSec > 0 && AudioCoach.mode() !== 'silent') {
          speakGramCoach('Target time reached at ' + Math.round(rec.hotPourG) + ' grams. Tap Stop Brew as soon as your coffee bed finishes draining.', { timerPacer: true, skipChime: true });
        } else {
          AudioCoach.speak('Target time reached at ' + Math.round(rec.hotPourG) + ' grams. Tap Stop Brew as soon as your coffee bed finishes draining.', { timerPacer: true, skipChime: true });
        }
        haptic('celebrate');
        paintDynamicStickyBar();
      }

      syncTimerDom();
      _timerSession.rafId = _raf(tickRaf);
    }

    function stopBrewDone() {
      AudioCoach.unlock();
      if (_timerSession.rafId) {
        _caf(_timerSession.rafId);
        _timerSession.rafId = 0;
      }
      var rawS = _timerSession.elapsedS > 0 ? _timerSession.elapsedS : (_timerSession.actualStoppedS || 1);
      var actualStoppedS = Math.max(1, Math.round(rawS));
      _timerSession.running = false;
      _timerSession.stopped = true;
      _timerSession.actualStoppedS = actualStoppedS;
      _timerSession.elapsedS = actualStoppedS;
      _timerSession.flowGs = 0;
      _timerSession.emaFlowGs = 0;
      requestTimerWakeLock(false);
      AudioCoach.stopSpeech();
      a.brew.actualSecs = actualStoppedS;
      a.brew.actualFromTimer = true;
      var measStopG = computeTimerMeasuredBeverageG(rec);
      if (measStopG != null && measStopG > 10) {
        a.brew.measuredBeverageG = measStopG;
        a.brew.yieldOut = measStopG;
      }
      syncTimerSaveToApp(a, true);
      AudioCoach.playFinishChord();
      haptic('celebrate');
      paintDynamicStickyBar();
      syncTimerDom();
    }

    function toggleStartPause() {
      AudioCoach.unlock();
      if (_timerSession.stopped) {
        _timerSession.stopped = false;
        _timerSession.actualStoppedS = null;
      }
      _timerSession.running = !_timerSession.running;
      requestTimerWakeLock(_timerSession.running);
      if (_timerSession.running) {
        if (_timerSession.elapsedS === 0) {
          _timerSession.prevSimG = 0;
          _timerSession.emaFlowGs = 0;
          triggerStepCuesIfNeeded(0);
        }
        _timerSession.startedAtMs = Date.now() - Math.round((_timerSession.elapsedS || 0) * 1000);
        _timerSession.lastTs = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
        _timerSession.rafId = _raf(tickRaf);
      } else {
        if (_timerSession.startedAtMs > 0) {
          _timerSession.elapsedS = Math.max(_timerSession.elapsedS || 0, (Date.now() - _timerSession.startedAtMs) / 1000);
        }
        _timerSession.startedAtMs = 0;
        _timerSession.flowGs = 0;
        AudioCoach.stopSpeech();
        if (_timerSession.rafId) {
          _caf(_timerSession.rafId);
          _timerSession.rafId = 0;
        }
      }
      syncTimerSaveToApp(a, true);
      paintDynamicStickyBar();
      syncTimerDom();
    }

    function finishBrewAndNavigate() {
      var usedS = _timerSession.stopped
        ? _timerSession.actualStoppedS
        : (_timerSession.elapsedS > 0 ? Math.max(1, Math.round(_timerSession.elapsedS)) : rec.totalSecs);
      var measFinG = computeTimerMeasuredBeverageG(rec);
      var lockedY = (measFinG != null && measFinG > 10)
        ? measFinG
        : (_timerSession.lockedYieldG || null);
      if (measFinG != null && measFinG > 10) {
        a.brew.measuredBeverageG = measFinG;
      } else if (a.brew && !_timerSession.realScaleConnected && !_timerSession.hadRealScaleWeight) {
        a.brew.measuredBeverageG = null;
      }
      if (_activeStep4BleEvtCleanup) {
        try { _activeStep4BleEvtCleanup(); } catch (e) {}
        _activeStep4BleEvtCleanup = null;
      }
      stopActiveTimerSession(false);
      recordFinishedCupBrew(a, rec, usedS, lockedY, _timerSession.stopped || _timerSession.elapsedS > 0);
      stopActiveTimerSession(true);
      haptic('celebrate');
      goBrewStep('review');
    }

    /* Wire WebBLE Scale Live Weight / Post-Tare Auto-Start / Dripper-Lift Yield Lock / Physical Buttons / Pressure */
    if (_timerSession.bleUnsub) {
      try { _timerSession.bleUnsub(); } catch (_) {}
      _timerSession.bleUnsub = null;
    }
    var ble = (typeof window !== 'undefined' && window.BTBle) ? window.BTBle : null;
    if (ble && typeof ble.subscribe === 'function') {
      try {
        _timerSession.bleUnsub = ble.subscribe(function (st) {
          if (!st || !container.isConnected) return;
          var isSimPacket = !!st.simulatorActive;
          var prSlot = (st.slots && st.slots.pressure) || st.pressure || {};
          _timerSession.pressureConnected = !!(prSlot.connected || st.pressureConnected);
          var pr = typeof st.pressureBar === 'number' ? st.pressureBar : prSlot.bar;
          if (pr != null && isFinite(pr)) _timerSession.pressureBar = +pr;

          /* When Demo Live Scale is driven synchronously by tickRaf, ignore background simulator ticks while paused/stopped */
          if (isSimPacket && (_timerSession.stopped || !_timerSession.running)) return;
          var sc = (st.slots && st.slots.scale) || st.scale || st;
          var isRealHw = !isSimPacket && !!(sc.connected || st.scaleConnected);
          var isReconn = !isSimPacket && !isRealHw && !!(st.scaleReconnecting || sc.reconnecting);
          _timerSession.realScaleConnected = isRealHw;
          _timerSession.scaleReconnecting = isReconn;
          _timerSession.scaleConnected = isRealHw || isSimPacket || isReconn;
          if (isRealHw) _timerSession.simOn = false;

          var w = typeof st.weightG === 'number'
            ? st.weightG
            : (typeof sc.weightG === 'number' ? sc.weightG : null);
          if (w != null && isFinite(w)) {
            var cleanW = Math.max(0, w);
            if (isRealHw) {
              if (cleanW > 8) _timerSession.hadRealScaleWeight = true;
              var nowMs = Date.now();
              var dtBle = _timerSession.prevBleTs ? Math.max(0.04, Math.min(1.0, (nowMs - _timerSession.prevBleTs) / 1000)) : 0.1;
              var hwFl = typeof st.flowRateGs === 'number' ? st.flowRateGs : (typeof sc.flowGs === 'number' ? sc.flowGs : (typeof st.flowGs === 'number' ? st.flowGs : null));
              var derivFl = Math.max(0, (cleanW - _timerSession.prevBleG) / dtBle);
              var chosenFl = (hwFl != null && hwFl > 0.05) ? hwFl : derivFl;
              _timerSession.emaFlowGs = _timerSession.emaFlowGs + 0.18 * (chosenFl - _timerSession.emaFlowGs);
              _timerSession.flowGs = _timerSession.emaFlowGs < 0.06 ? 0 : +_timerSession.emaFlowGs.toFixed(2);
              _timerSession.prevBleG = cleanW;
              _timerSession.prevBleTs = nowMs;
              _timerSession.liveWeightG = cleanW;
            }

            /* Post-tare zero arming guard on real BLE scale */
            if (isRealHw && !_timerSession.running && !_timerSession.stopped && _timerSession.elapsedS === 0) {
              if (Math.abs(cleanW) <= 0.5) {
                _timerSession.zeroFrames++;
                if (_timerSession.zeroFrames >= 2) _timerSession.armedZero = true;
              } else if (_timerSession.armedZero && cleanW >= (rec.method.outRatio ? 0.5 : 1.5) && _timerSession.flowGs >= (rec.method.outRatio ? 0.3 : 0.7)) {
                toggleStartPause();
              }
            }
            if (_timerSession.running || isRealHw) {
              if (cleanW > _timerSession.maxPourWeightG) _timerSession.maxPourWeightG = cleanW;
            }
            if (_timerSession.running) {
              /* Dripper-Lift Yield Lock when cone is lifted off carafe */
              if (!rec.method.outRatio && _timerSession.maxPourWeightG >= rec.hotPourG * 0.8 && cleanW >= rec.hotPourG * 0.42 && cleanW <= _timerSession.maxPourWeightG - Math.max(18, rec.doseG * 1.4) && Math.abs(_timerSession.flowGs) <= 0.25) {
                _timerSession.lockedYieldG = cleanW;
              }
            }
            if (st.lockedYieldG > 10 || (st.autoPilot && st.autoPilot.lockedYieldG > 10)) {
              _timerSession.lockedYieldG = +(st.lockedYieldG || st.autoPilot.lockedYieldG);
            }
          }
          if (!isSimPacket) syncTimerDom();
        });
      } catch (_) {}
    }

    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      var onScaleBtnEvt = function (ev) {
        if (!container.isConnected) {
          if (_activeStep4BleEvtCleanup) {
            try { _activeStep4BleEvtCleanup(); } catch (e) {}
            _activeStep4BleEvtCleanup = null;
          }
          return;
        }
        var d = (ev && ev.detail) || {};
        var act = String(d.action || d.type || '').toLowerCase();
        if (act === 'timer_start' || act === 'start') {
          if (!_timerSession.running) {
            toggleStartPause();
          } else if (d.brand === 'decent' || d.brand === 'skale') {
            toggleStartPause();
          }
        } else if (act === 'timer_toggle' || act === 'toggle') {
          toggleStartPause();
        } else if (act === 'timer_stop' || act === 'stop' || act === 'pause' || act === 'timer_pause') {
          if (_timerSession.running) {
            toggleStartPause();
          }
        } else if (act === 'timer_reset' || act === 'reset') {
          stopActiveTimerSession(true);
          haptic('tick');
          rerender();
        } else if (act === 'tare') {
          _timerSession.liveWeightG = 0;
          _timerSession.prevBleG = 0;
          _timerSession.prevSimG = 0;
          _timerSession.flowGs = 0;
          _timerSession.emaFlowGs = 0;
          _timerSession.zeroFrames = 2;
          _timerSession.armedZero = true;
          haptic('tick');
          syncTimerDom();
        }
      };

      var onPressureEvt = function (ev) {
        if (!container.isConnected) {
          if (_activeStep4BleEvtCleanup) {
            try { _activeStep4BleEvtCleanup(); } catch (e) {}
            _activeStep4BleEvtCleanup = null;
          }
          return;
        }
        var d = (ev && ev.detail) || {};
        var pVal = d.pressureBar != null ? d.pressureBar : d.bar;
        if (pVal != null && isFinite(+pVal)) {
          _timerSession.pressureConnected = true;
          _timerSession.pressureBar = +pVal;
          syncTimerDom();
        }
      };

      var onVisChangeEvt = function () {
        if (!container.isConnected) {
          if (_activeStep4BleEvtCleanup) {
            try { _activeStep4BleEvtCleanup(); } catch (e) {}
            _activeStep4BleEvtCleanup = null;
          }
          return;
        }
        if (typeof document !== 'undefined' && document.visibilityState === 'visible' && _timerSession.running) {
          requestTimerWakeLock(true);
          syncTimerDom();
        }
      };
      window.addEventListener('bt-ble-scale-button', onScaleBtnEvt);
      window.addEventListener('bt-ble-pressure', onPressureEvt);
      if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
        document.addEventListener('visibilitychange', onVisChangeEvt);
      }
      _activeStep4BleEvtCleanup = function () {
        if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
          try { window.removeEventListener('bt-ble-scale-button', onScaleBtnEvt); } catch (e) {}
          try { window.removeEventListener('bt-ble-pressure', onPressureEvt); } catch (e) {}
        }
        if (typeof document !== 'undefined' && typeof document.removeEventListener === 'function') {
          try { document.removeEventListener('visibilitychange', onVisChangeEvt); } catch (e) {}
        }
      };
    }

    if (_timerSession.running && _timerSession.startedAtMs > 0) {
      _timerSession.elapsedS = Math.max(_timerSession.elapsedS || 0, (Date.now() - _timerSession.startedAtMs) / 1000);
    }
    if (hydratedRunningFromSave) {
      _timerSession.lastStepIdx = currentStepIndex(_timerSession.elapsedS);
    }
    paintDynamicStickyBar();
    syncTimerDom();
    if (a && a._autoStartTimerOnEnter) {
      delete a._autoStartTimerOnEnter;
      if (!_timerSession.running && !_timerSession.stopped) {
        toggleStartPause();
      }
    }
    if (_timerSession.running && !_timerSession.rafId) {
      _timerSession.lastTs = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
      _timerSession.rafId = _raf(tickRaf);
    }
  }

  /* ==================== 10. TAP-TO-TUNE & PASSPORT BTSHEETS ==================== */
  function registerBrewSheets() {
    var sh = getShell();
    if (!sh || typeof sh.registerSheet !== 'function') return;

    /* A. Tap-to-Tune Drawer ('tune-recipe': Batch & Units | Grind & Calibrate | Temp & Keep Extraction) */
    sh.registerSheet('tune-recipe', function (host, payload) {
      var a = ensureBrewState(getApp());
      var activeTab = (payload && payload.tab) || 'batch';
      var tac = (typeof window !== 'undefined' && window.BTTactile) ? window.BTTactile : null;

      function paintSheet() {
        host.textContent = '';
        var rec = runCurrentSynthesis(a);
        var isEsp = !!rec.method.outRatio;

        host.appendChild(dom('div', { class: 'bt-seg-bar', style: 'margin-bottom:10px' },
          [
            ['batch', 'Dose, Ratio & Units'],
            ['grind', 'Grind & 2-Pt Cal'],
            ['temp',  'Temp & Keep Extraction']
          ].map(function (tb) {
            return dom('button', {
              type: 'button',
              'aria-pressed': String(activeTab === tb[0]),
              text: tb[1],
              onclick: function () { activeTab = tb[0]; haptic('tick'); paintSheet(); }
            });
          })
        ));

        var tuneLiveSimBar = buildLiveSimPreviewBar('bt-tune-live-sim-bar', 'bt-tune-live-sim', a, rec);
        tuneLiveSimBar.style.marginBottom = '12px';
        host.appendChild(tuneLiveSimBar);

        if (activeTab === 'batch') {
          var presets = isEsp
            ? [[18, 27, 'Ristretto 1:1.5'], [18, 36, 'Classic 1:2.0'], [18, 50, 'Turbo 1:2.8']]
            : [[15, 250, '1 Mug · 250g'], [19, 320, 'Large · 320g'], [30, 500, '2 Mugs · 500g'], [45, 750, 'Carafe · 750g']];
          function fmtRatioSummaryText() {
            var dDisp = formatDosePrimary(a.brew.dose, a.prefs.coffeeUnit);
            var wDisp = formatWaterPrimary(Object.assign({}, rec, { waterG: a.brew.water, hotPourG: a.brew.water, isIced: false }), a.prefs.waterUnit);
            return '1:' + a.brew.ratio + ' (' + dDisp[0] + dDisp[1] + ' : ' + wDisp[0] + wDisp[1] + ')';
          }
          var ratioSummaryBtn = dom('button', {
            type: 'button',
            class: 'bt-num',
            style: 'display:block;font-size:1.25rem;font-weight:800;margin:2px auto 0;color:var(--accent)',
            text: fmtRatioSummaryText(),
            onclick: function () {
              if (tac && tac.BTPrecisionKeypad && typeof tac.BTPrecisionKeypad.open === 'function') {
                tac.BTPrecisionKeypad.open({
                  label: 'Coffee Dose',
                  value: a.brew.dose,
                  min: 5,
                  max: 140,
                  step: 0.1,
                  unit: 'g',
                  initialUnit: a.prefs.coffeeUnit || 'g',
                  units: ['g', 'oz', 'tbsp'],
                  onCommit: function (val) {
                    var prevW = +a.brew.water || 0;
                    a.brew.dose = val;
                    a.brew.water = Math.round(val * a.brew.ratio * (isEsp ? 2 : 1)) / (isEsp ? 2 : 1);
                    if (rec.method.key === 'aiden' && !isRecipeLockedFor(a, 'aiden') && ((prevW <= 450 && a.brew.water > 450) || (prevW > 450 && a.brew.water <= 450))) {
                      rescaleAidenGrindForWater(a, a.brew.water, a.brew.style);
                    }
                    if (rec.method.key === 'xbloom') resetCustomXBloomPoursForRebalance(a);
                    resetLegacyAdjust(a);
                    a.brew.customizedNote = val + 'g : ' + a.brew.water + 'g';
                    saveDraft(); rerender(); paintSheet();
                  }
                });
              }
            }
          });
          var drumTrioNode = (tac && typeof tac.BTLinkedDrumTrio === 'function') ? (function () {
            try {
              return tac.BTLinkedDrumTrio({
                methodKey: rec.method.key,
                dose: a.brew.dose,
                water: a.brew.water,
                ratio: a.brew.ratio,
                lockedKey: a.brew.lockedParam !== undefined ? a.brew.lockedParam : 'ratio',
                coffeeUnit: a.prefs.coffeeUnit || 'g',
                waterUnit: a.prefs.waterUnit || 'g',
                prewet: !a.brew.skipKettleRinse,
                computeKettleFill: function (wG, prewOn) {
                  var tmpBrew = Object.assign({}, a.brew, { skipKettleRinse: !prewOn });
                  return computeKettleWarmPlan({ brew: tmpBrew }, Object.assign({}, rec, { hotPourG: wG, waterG: wG })).totalKettleG;
                },
                isEspresso: isEsp,
                onChange: function (chg) {
                  if (!chg) return;
                  var prevW = +a.brew.water || 0;
                  if (chg.dose != null) a.brew.dose = +chg.dose;
                  if (chg.water != null) a.brew.water = +chg.water;
                  if (chg.ratio != null) a.brew.ratio = +chg.ratio;
                  if (chg.lockedKey !== undefined) a.brew.lockedParam = chg.lockedKey;
                  if (typeof chg.prewet === 'boolean') a.brew.skipKettleRinse = !chg.prewet;
                  if (rec.method.key === 'aiden' && !isRecipeLockedFor(a, 'aiden') && chg.water != null && ((prevW <= 450 && +chg.water > 450) || (prevW > 450 && +chg.water <= 450))) {
                    rescaleAidenGrindForWater(a, +chg.water, a.brew.style);
                  }
                  if (rec.method.key === 'xbloom' && (chg.dose != null || chg.water != null || chg.ratio != null)) resetCustomXBloomPoursForRebalance(a);
                  resetLegacyAdjust(a);
                  a.brew.customizedNote = a.brew.dose + 'g : ' + a.brew.water + 'g (1:' + a.brew.ratio + ')';
                  ratioSummaryBtn.textContent = fmtRatioSummaryText();
                  tuneLiveSimBar.updateSim(a, runCurrentSynthesis(a));
                  saveDraft();
                  rerender();
                }
              });
            } catch (_) { return null; }
          })() : null;

          host.appendChild(dom('div', { style: 'display:flex;flex-direction:column;gap:12px' },
            dom('label', { style: 'display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 11px;border-radius:12px;background:var(--well);border:1px solid var(--line-soft)' },
              dom('span', { style: 'font-size:0.84rem;font-weight:700;color:var(--ink)', text: 'Coffee Dose (g)' }),
              dom('input', {
                type: 'number',
                id: 'bt-tune-dose-input',
                min: '3',
                max: '200',
                step: '0.5',
                value: String(Math.round((+a.brew.dose || 15) * 10) / 10),
                'aria-label': 'Coffee Dose (g)',
                style: 'width:96px;min-height:40px;padding:4px 10px;border-radius:10px;border:1px solid var(--line);background:var(--surface);color:var(--ink);font-weight:800;font-size:1rem;text-align:right',
                onchange: function (e) {
                  var val = parseFloat(e.target.value);
                  if (!isFinite(val) || val < 3 || val > 200) return;
                  var coreRef = (typeof window !== 'undefined' && window.BTCoreV6) ? window.BTCoreV6 : null;
                  var prevW = +a.brew.water || 0;
                  var synDose = null;
                  if (coreRef && typeof coreRef.synthesizeRecipe === 'function') {
                    try {
                      synDose = coreRef.synthesizeRecipe({
                        bean: a.coffee,
                        coffee: a.coffee,
                        method: rec.method.key,
                        methodKey: rec.method.key,
                        subMode: a.brew.style,
                        doseG: val,
                        filterId: a.brew.filterId,
                        grinderKey: a.brew.grinderKey,
                        water: resolveActiveWaterObj(a),
                        preserveRecipeParams: false
                      });
                    } catch (_) {}
                  }
                  a.brew.dose = val;
                  if (synDose && +synDose.waterG > 0) {
                    a.brew.water = Math.round(+synDose.waterG);
                    a.brew.ratio = +(synDose.ratio || (a.brew.water / Math.max(1, val))).toFixed(isEsp ? 2 : 1);
                  } else {
                    a.brew.water = Math.round(val * (+a.brew.ratio || 16) * (isEsp ? 2 : 1)) / (isEsp ? 2 : 1);
                  }
                  if (rec.method.key === 'aiden' && !isRecipeLockedFor(a, 'aiden') && ((prevW <= 450 && a.brew.water > 450) || (prevW > 450 && a.brew.water <= 450))) {
                    rescaleAidenGrindForWater(a, a.brew.water, a.brew.style);
                  }
                  if (rec.method.key === 'xbloom') resetCustomXBloomPoursForRebalance(a);
                  resetLegacyAdjust(a);
                  a.brew.customizedNote = val + 'g : ' + a.brew.water + 'g (1:' + a.brew.ratio + ')';
                  ratioSummaryBtn.textContent = fmtRatioSummaryText();
                  tuneLiveSimBar.updateSim(a, runCurrentSynthesis(a));
                  saveDraft();
                  rerender();
                }
              })
            ),
            dom('div', { class: 'bt-pill-row' },
              presets.map(function (p) {
                return dom('button', {
                  type: 'button',
                  class: 'bt-chip-v6' + (Math.round(a.brew.water) === p[1] ? ' is-active' : ''),
                  text: p[2],
                  onclick: function () {
                    a.brew.dose = p[0];
                    a.brew.water = p[1];
                    a.brew.ratio = +(p[1] / p[0]).toFixed(isEsp ? 2 : 1);
                    if (rec.method.key === 'aiden' && !isRecipeLockedFor(a, 'aiden')) {
                      rescaleAidenGrindForWater(a, a.brew.water, a.brew.style);
                    }
                    if (rec.method.key === 'xbloom') resetCustomXBloomPoursForRebalance(a);
                    resetLegacyAdjust(a);
                    a.brew.customizedNote = p[0] + 'g : ' + p[1] + 'g (1:' + a.brew.ratio + ')';
                    haptic('snap'); saveDraft(); rerender(); paintSheet();
                  }
                });
              })
            ),
            /* Unit Converter Pills: g | oz | tbsp & g/mL | fl oz | cups */
            dom('div', { style: 'display:grid;grid-template-columns:1fr 1fr;gap:8px' },
              dom('div', { class: 'bt-seg-bar' },
                [['g', 'g'], ['oz', 'oz'], ['tbsp', 'tbsp']].map(function (u) {
                  return dom('button', {
                    type: 'button', 'aria-pressed': String((a.prefs.coffeeUnit || 'g') === u[0]), text: u[1],
                    onclick: function () {
                      a.prefs.coffeeUnit = u[0];
                      if (drumTrioNode && typeof drumTrioNode.setUnits === 'function') drumTrioNode.setUnits(u[0], null);
                      ratioSummaryBtn.textContent = fmtRatioSummaryText();
                      haptic('tick'); saveDraft(); rerender(); paintSheet();
                    }
                  });
                })
              ),
              dom('div', { class: 'bt-seg-bar' },
                [['g', 'g/mL'], ['floz', 'fl oz'], ['cups', 'cups']].map(function (u) {
                  return dom('button', {
                    type: 'button', 'aria-pressed': String((a.prefs.waterUnit || 'g') === u[0]), text: u[1],
                    onclick: function () {
                      a.prefs.waterUnit = u[0];
                      if (drumTrioNode && typeof drumTrioNode.setUnits === 'function') drumTrioNode.setUnits(null, u[0]);
                      ratioSummaryBtn.textContent = fmtRatioSummaryText();
                      haptic('tick'); saveDraft(); rerender(); paintSheet();
                    }
                  });
                })
              )
            ),
            /* Mount BTLinkedDrumTrio if available */
            drumTrioNode,
            /* Ratio Slider + Exact Stepper Row */
            dom('div', { class: 'bt-tune-stepper-row' },
              dom('button', {
                type: 'button', class: 'bt-nudge-btn', text: '-',
                onclick: function () {
                  var step = isEsp ? 0.1 : 0.5;
                  var prevW = +a.brew.water || 0;
                  a.brew.ratio = Math.max(isEsp ? 1.2 : 4.0, +(a.brew.ratio - step).toFixed(2));
                  a.brew.water = Math.round(a.brew.dose * a.brew.ratio * (isEsp ? 2 : 1)) / (isEsp ? 2 : 1);
                  if (rec.method.key === 'aiden' && !isRecipeLockedFor(a, 'aiden') && ((prevW <= 450 && a.brew.water > 450) || (prevW > 450 && a.brew.water <= 450))) {
                    rescaleAidenGrindForWater(a, a.brew.water, a.brew.style);
                  }
                  if (rec.method.key === 'xbloom') resetCustomXBloomPoursForRebalance(a);
                  a.brew.customizedNote = 'Ratio 1:' + a.brew.ratio;
                  haptic('tick'); saveDraft(); rerender(); paintSheet();
                }
              }),
              dom('div', { style: 'text-align:center' },
                dom('span', { class: 'bt-kicker', text: 'Brew Ratio · Tap for Keypad' }),
                ratioSummaryBtn
              ),
              dom('button', {
                type: 'button', class: 'bt-nudge-btn', text: '+',
                title: 'Higher ratio = lighter, brighter cup',
                onclick: function () {
                  var step = isEsp ? 0.1 : 0.5;
                  var prevW = +a.brew.water || 0;
                  a.brew.ratio = Math.min(isEsp ? 5.5 : 22.0, +(a.brew.ratio + step).toFixed(2));
                  a.brew.water = Math.round(a.brew.dose * a.brew.ratio * (isEsp ? 2 : 1)) / (isEsp ? 2 : 1);
                  if (rec.method.key === 'aiden' && !isRecipeLockedFor(a, 'aiden') && ((prevW <= 450 && a.brew.water > 450) || (prevW > 450 && a.brew.water <= 450))) {
                    rescaleAidenGrindForWater(a, a.brew.water, a.brew.style);
                  }
                  if (rec.method.key === 'xbloom') resetCustomXBloomPoursForRebalance(a);
                  a.brew.customizedNote = 'Ratio 1:' + a.brew.ratio;
                  haptic('tick'); saveDraft(); rerender(); paintSheet();
                }
              })
            ),
            dom('div', {
              class: 'bt-barista-hint',
              style: 'font-size:0.75rem;color:var(--ink-secondary);line-height:1.38;text-align:center',
              text: isEsp
                ? 'Lower ratio (1:1.5) = syrupy & intense · Higher ratio (1:2.5+) = brighter, juicier clarity.'
                : 'Lower ratio (1:15) = stronger & bolder cup · Higher ratio (1:17) = lighter, more tea-like clarity.'
            })
          ));
        } else if (activeTab === 'grind') {
          var stepUm = Math.max(8, rec.grindMap.stepUm || 24);
          var calS1 = dom('input', { type: 'number', class: 'bt-input-v62', placeholder: 'Dial 1 (e.g. 15)' });
          var calU1 = dom('input', { type: 'number', class: 'bt-input-v62', placeholder: 'D50 µm (e.g. 420)' });
          var calS2 = dom('input', { type: 'number', class: 'bt-input-v62', placeholder: 'Dial 2 (e.g. 25)' });
          var calU2 = dom('input', { type: 'number', class: 'bt-input-v62', placeholder: 'D50 µm (e.g. 700)' });

          host.appendChild(dom('div', { style: 'display:flex;flex-direction:column;gap:12px' },
            dom('div', { class: 'bt-tune-stepper-row' },
              dom('button', {
                type: 'button', class: 'bt-nudge-btn', text: '-1 Finer',
                style: 'font-size:0.78rem;padding:0 10px',
                title: '1 click finer — slows flow & pulls more sweetness (fixes sour/thin cups)',
                onclick: function () {
                  a.brew.grindUm = Math.max(80, Math.round(rec.d50Um - stepUm));
                  a.brew.grind_um = a.brew.grindUm;
                  var gmFiner = mapGrinderClicks(a.brew.grindUm, rec.grinderKey, rec.method.key, a);
                  a.brew.grindClicks = (gmFiner && !gmFiner.incompatible && gmFiner.clicks != null) ? gmFiner.clicks : 0;
                  a.brew.grindStep = ((rec.grinderKey === 'xbloom-studio' || rec.grinderKey === 'xbloom-original') && a.brew.grindClicks >= 1 && a.brew.grindClicks <= 80) ? Math.round(a.brew.grindClicks) : 0;
                  if (a.brew.xbloomProfile && a.brew.grindStep > 0) { a.brew.xbloomProfile.grindStep = a.brew.grindStep; a.brew.xbloomProfile.d50Um = a.brew.grindUm; }
                  a.brew._manualDialMethod = rec.method.key;
                  a.brew._manualDialVariant = a.brew.methodVariant || '';
                  a.brew.customizedNote = 'Grind finer (' + gmFiner.short + ')';
                  haptic('tick'); saveDraft(); rerender(); paintSheet();
                }
              }),
              dom('div', { style: 'text-align:center' },
                dom('span', { class: 'bt-kicker', text: rec.grinder.short || rec.grinder.name }),
                dom('b', { class: 'bt-num', style: 'display:block;font-size:1.22rem;margin-top:2px', text: rec.grindMap.short + ' (~' + rec.d50Um + ' µm)' }),
                dom('span', { style: 'font-size:0.75rem;color:var(--ink-secondary)', text: rec.plainGrind })
              ),
              dom('button', {
                type: 'button', class: 'bt-nudge-btn', text: '+1 Coarser',
                style: 'font-size:0.78rem;padding:0 10px',
                title: '1 click coarser — speeds flow & cuts bitterness (fixes dry/bitter cups)',
                onclick: function () {
                  a.brew.grindUm = Math.min(1250, Math.round(rec.d50Um + stepUm));
                  a.brew.grind_um = a.brew.grindUm;
                  var gmCoarser = mapGrinderClicks(a.brew.grindUm, rec.grinderKey, rec.method.key, a);
                  a.brew.grindClicks = (gmCoarser && !gmCoarser.incompatible && gmCoarser.clicks != null) ? gmCoarser.clicks : 0;
                  a.brew.grindStep = ((rec.grinderKey === 'xbloom-studio' || rec.grinderKey === 'xbloom-original') && a.brew.grindClicks >= 1 && a.brew.grindClicks <= 80) ? Math.round(a.brew.grindClicks) : 0;
                  if (a.brew.xbloomProfile && a.brew.grindStep > 0) { a.brew.xbloomProfile.grindStep = a.brew.grindStep; a.brew.xbloomProfile.d50Um = a.brew.grindUm; }
                  a.brew._manualDialMethod = rec.method.key;
                  a.brew._manualDialVariant = a.brew.methodVariant || '';
                  a.brew.customizedNote = 'Grind coarser (' + gmCoarser.short + ')';
                  haptic('tick'); saveDraft(); rerender(); paintSheet();
                }
              })
            ),
            dom('div', {
              class: 'bt-barista-hint',
              style: 'font-size:0.75rem;color:var(--ink-secondary);line-height:1.38;text-align:center',
              text: 'Finer (lower µm) pulls more sweetness & fixes sour/thin cups · Coarser (higher µm) speeds drawdown & fixes bitter/dry cups.'
            }),
            /* Cross-Grinder Quick Equivalents */
            dom('div', { class: 'bt-card-v6 bt-card-well', style: 'padding:11px 13px;gap:5px' },
              dom('span', { class: 'bt-kicker', text: 'Cross-Grinder Equivalents (~' + rec.d50Um + ' µm)' }),
              ['comandante-c40', '1zpresso-k-ultra', '1zpresso-zp6', 'fellow-ode-gen2', 'baratza-encore-esp', 'df64-gen2'].map(function (gk) {
                var eq = mapGrinderClicks(rec.d50Um, gk, rec.method.key, a);
                var gMeta = getAllGrindersList().find(function (x) { return x.key === gk; });
                return dom('div', { style: 'display:flex;justify-content:space-between;font-size:0.78rem;padding:2px 0' },
                  dom('span', { text: (gMeta && gMeta.short) || gk }),
                  dom('b', { class: 'bt-num', text: eq.short })
                );
              })
            ),
            /* 2-Point Burr Calibration Collapsible */
            dom('details', { class: 'bt-card-v6', style: 'padding:11px 13px' },
              dom('summary', { style: 'cursor:pointer;font-size:0.82rem;font-weight:700;color:var(--accent)', text: '2-Point Burr Calibration (Omni / Micron Lens)' }),
              dom('div', { style: 'display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px' }, calS1, calU1, calS2, calU2),
              dom('button', {
                type: 'button',
                class: 'bt-chip-v6 is-active',
                style: 'margin-top:8px;width:100%',
                text: 'Save 2-Point Burr Calibration',
                onclick: function () {
                  var inn = (typeof window !== 'undefined' && window.BTInnovate) ? window.BTInnovate : null;
                  if (inn && typeof inn.fitTwoPointBurrCalibration === 'function') {
                    var fit = inn.fitTwoPointBurrCalibration(rec.grinderKey, calS1.value, calU1.value, calS2.value, calU2.value);
                    if (fit && fit.ok) {
                      a.prefs.pocketMicronCalib = fit;
                      saveDraft();
                      showToast('Saved 2-Point Calibration (' + fit.slopeM + ' µm/step)!');
                      rerender(); paintSheet();
                    } else {
                      showToast((fit && fit.why) || 'Enter two valid dial settings & D50 microns.');
                    }
                  }
                }
              })
            )
          ));
        } else {
          var tUnit = 'F';
          a.prefs.tempUnit = 'F';
          var isColdMeth = (rec.method.key === 'cold' || rec.method.key === 'cold_drip');
          var altMTemp = a.brew.altitudeM != null ? +a.brew.altitudeM : ((a.prefs && a.prefs.gear && a.prefs.gear.altitudeFt) ? (+a.prefs.gear.altitudeFt * 0.3048) : 0);
          var localBoilC = Math.max(82, Math.min(100, +(100 - 0.00335 * Math.max(0, altMTemp)).toFixed(1)));
          var tempMinC = isColdMeth ? 2 : 75;
          var tempMaxC = isColdMeth ? 25 : localBoilC;
          var tempMinF = Math.round(tempMinC * 9 / 5 + 32);
          var tempMaxF = Math.floor(tempMaxC * 9 / 5 + 32);

          function nudgeWaterTemp(dir) {
            var prevTempC = +a.brew.tempC;
            if (!isFinite(prevTempC)) prevTempC = isColdMeth ? 4 : 93;
            var nextC, nextF;
            if (tUnit === 'F') {
              var curF = (+a.brew.tempF > 0 && Math.abs(Math.round(prevTempC * 9 / 5 + 32) - Math.round(+a.brew.tempF)) <= 1)
                ? Math.round(+a.brew.tempF)
                : Math.round(prevTempC * 9 / 5 + 32);
              nextF = Math.max(tempMinF, Math.min(tempMaxF, curF + dir));
              nextC = Math.max(tempMinC, Math.min(tempMaxC, +((nextF - 32) * 5 / 9).toFixed(2)));
            } else {
              nextC = Math.max(tempMinC, Math.min(tempMaxC, +(Math.round(prevTempC) + dir).toFixed(1)));
              nextF = Math.round(nextC * 9 / 5 + 32);
            }
            var appliedDeltaC = nextC - prevTempC;
            a.brew.tempC = nextC;
            a.brew.tempF = nextF;
            if (a.brew.tempComp && !isColdMeth && Math.abs(appliedDeltaC) >= 0.1) {
              /* Keep Extraction Steady: proportional strictly to actual applied deltaTempC (~8 um per 1 deg C) */
              var deltaUmApplied = Math.round(appliedDeltaC * 8);
              a.brew.grindUm = Math.max(120, Math.min(1250, Math.round((+a.brew.grindUm || 550) + deltaUmApplied)));
              a.brew.grind_um = a.brew.grindUm;
            }
            delete a.brew.aidenCustom;
            resetLegacyAdjust(a);
            a.brew.customizedNote = nextF + ' \u00B0F' + (a.brew.tempComp && !isColdMeth ? ' \u00B7 Keep Extraction Steady' : '');
            haptic('tick'); saveDraft(); rerender(); paintSheet();
          }

          host.appendChild(dom('div', { style: 'display:flex;flex-direction:column;gap:12px' },
            dom('div', { class: 'bt-tune-stepper-row' },
              dom('button', {
                type: 'button', class: 'bt-nudge-btn', text: '-1\u00B0F',
                onclick: function () { nudgeWaterTemp(-1); }
              }),
              dom('div', { style: 'text-align:center' },
                dom('span', { class: 'bt-kicker', text: isColdMeth ? 'Steep Water Temp (36\u201377 \u00B0F)' : ('Kettle Setpoint (Boil Cap ' + tempMaxF + ' \u00B0F)') }),
                dom('b', {
                  class: 'bt-num',
                  style: 'display:block;font-size:1.3rem;margin-top:2px',
                  text: rec.tempF + ' \u00B0F'
                })
              ),
              dom('button', {
                type: 'button', class: 'bt-nudge-btn', text: '+1\u00B0F',
                onclick: function () { nudgeWaterTemp(1); }
              })
            ),
            dom('div', {
              class: 'bt-barista-hint',
              style: 'font-size:0.75rem;color:var(--ink-secondary);line-height:1.38;text-align:center',
              text: 'Hotter water pulls more fruit & sweetness from light roasts · Cooler water tames bitterness in medium, dark & decaf roasts.'
            }),
            dom('button', {
              type: 'button',
              class: 'bt-chip-v6' + (a.brew.tempComp ? ' is-active' : ''),
              style: 'justify-content:space-between;width:100%',
              title: 'Automatically nudges grind finer when you lower temp (or coarser when you raise temp) so total extraction stays balanced',
              onclick: function () {
                a.brew.tempComp = !a.brew.tempComp;
                haptic('snap'); saveDraft(); rerender(); paintSheet();
              }
            },
              dom('span', { text: 'Keep Extraction Steady (auto-adjusts grind when changing temp)' }),
              dom('b', { text: a.brew.tempComp ? 'ON' : 'OFF' })
            )
          ));
        }

        host.appendChild(dom('button', {
          type: 'button',
          class: 'bt-cta-btn is-centered',
          style: 'margin-top:12px;width:100%',
          onclick: closeSheet
        }, dom('span', { text: 'Done' })));
      }

      paintSheet();
    });

    /* B. Import Shared Brew Sheet ('import-shared-brew') */
    sh.registerSheet('import-shared-brew', function (host, payload) {
      var a = ensureBrewState(getApp());
      var prefill = (payload && payload.raw) || '';
      try {
        if (!prefill && typeof location !== 'undefined' && /bt6=|bp1=|bt1:/i.test(location.hash)) {
          prefill = decodeURIComponent(location.hash);
        }
      } catch (_) {}

      var ta = dom('textarea', {
        class: 'bt-textarea-v62',
        placeholder: 'Paste a friend\'s BT6:... recipe code, bt1:... passport, or shared link here...',
        value: prefill,
        'aria-label': 'Shared brew recipe code'
      });
      var previewHost = dom('div');

      function updatePreview() {
        previewHost.textContent = '';
        var raw = ta.value.trim();
        if (!raw) return;
        var dec = decodeAnySharedBrew(raw, a);
        if (!dec.ok) {
          previewHost.appendChild(dom('div', {
            style: 'padding:10px 12px;border-radius:12px;background:var(--bad-bg);color:var(--bad);font-size:0.8rem;font-weight:600',
            text: dec.why
          }));
          return;
        }
        var mObj = getMethodObj(dec.methodKey);
        previewHost.appendChild(dom('div', { class: 'bt-card-v6 bt-card-well', style: 'gap:8px' },
          dom('div', { class: 'bt-card-hd' },
            dom('span', { class: 'bt-badge-v62 is-good', text: 'Ready to Import' }),
            dom('span', { class: 'bt-badge-v62 is-sci', text: getExperienceLens() === 'scientist' ? 'Darcy-D32 Translated' : 'Auto-Matched to Your Grinder' })
          ),
          dom('b', { style: 'font-size:1rem', text: (dec.coffee.roaster ? dec.coffee.roaster + ' — ' : '') + (dec.coffee.name || 'Shared Coffee') }),
          dom('div', { class: 'bt-num', style: 'font-size:0.86rem;font-weight:700', text: mObj.label + ' \u00B7 ' + dec.doseG + ' g : ' + dec.waterG + ' g (1:' + dec.ratio + ') \u00B7 ' + Math.round(dec.tempC * 9 / 5 + 32) + ' \u00B0F' }),
          dom('div', { style: 'padding:8px 10px;border-radius:10px;background:var(--surface);border:1px solid var(--line);font-size:0.8rem' },
            dom('div', null, 'Friend\'s Grind: ', dom('b', { class: 'bt-num', text: dec.senderSetting + ' (' + dec.senderGrinder + ')' })),
            dom('div', { class: 'bt-primary-ink', style: 'font-weight:800;margin-top:3px' },
              'Your ' + dec.rxGrinderLabel + ': ' + dec.rxGrindSetting + ' (~' + dec.localizedUm + ' µm)'
            ),
            dom('div', { style: 'font-size:0.75rem;color:var(--ink-secondary);margin-top:2px', text: dec.spanNote })
          ),
          dom('button', {
            type: 'button',
            class: 'bt-cta-btn is-centered',
            onclick: function () {
              var shRef = getShell();
              var freshC = (shRef && typeof shRef.newCoffee === 'function') ? shRef.newCoffee() : {};
              a.coffee = freshC;
              mergeRichCoffeeFields(a.coffee, dec.coffee, false);
              if (!a.coffee.name) a.coffee.name = 'Shared Coffee';
              if (!a.coffee.process) a.coffee.process = 'washed';
              if (!a.coffee.roast) a.coffee.roast = 'medium-light';
              syncCoffeeObjAliases(a.coffee);
              a.freshCoffeeMode = false;
              a.recipeLocked = false;
              a.lockedMethod = '';
              a.attempt = 0;
              a.dialNote = null;
              a.cupBrew = null;
              a.brew = a.brew || {};
              delete a.brew._preDeducted;
              delete a.brew.pendingNextRecipe;
              a.brew.actualSecs = null;
              a.brew.actualFromTimer = false;
              a.brew.yieldOut = null;
              a.brew.measuredBeverageG = null;
              a.brew.dialAdaptation = null;
              a.brew._savedDialedMethod = '';
              a.brew._manualDialMethod = '';
              a.brew._manualDialVariant = '';
              a.brew.grindStep = 0;
              a.brew.grindClicks = 0;
              a.brew.method = dec.methodKey;
              a.brew.style = dec.style || 'standard';
              a.brew.dose = dec.doseG;
              a.brew.water = dec.waterG;
              a.brew.ratio = dec.ratio;
              a.brew.tempC = dec.tempC;
              a.brew.tempF = Math.round(dec.tempC * 9 / 5 + 32);
              a.brew.grindUm = dec.localizedUm;
              a.brew.grind_um = dec.localizedUm;
              a.brew.grind_setting = dec.rxGrindSetting;
              a.brew.customizedNote = 'Shared Brew (' + dec.rxGrindSetting + ')';
              stopActiveTimerSession(true);
              _timerSession.brewSig = '';
              try {
                if (typeof window !== 'undefined' && window.BTTasteStep && typeof window.BTTasteStep.resetSession === 'function') {
                  window.BTTasteStep.resetSession();
                }
              } catch (_) {}
              haptic('celebrate');
              saveDraft();
              closeSheet();
              showToast('Imported recipe & translated grind to ' + dec.rxGrindSetting + '!');
              goBrewStep('brew');
            }
          }, dom('span', { text: 'Apply & Open Recipe \u2192' }))
        ));
      }

      ta.addEventListener('input', updatePreview);

      host.appendChild(dom('div', { style: 'display:flex;flex-direction:column;gap:11px' },
        dom('p', { class: 'bt-subcopy', text: 'Paste a friend\'s BT6: code, bt1: passport, or URL. Grind clicks are automatically translated to your active grinder (' + (getActiveGrinderObj(a).short || 'Comandante C40') + ').' }),
        ta,
        dom('div', { class: 'bt-pill-row' },
          dom('button', {
            type: 'button',
            class: 'bt-chip-v6 bt-chip-soft',
            onclick: function () {
              if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.readText === 'function') {
                navigator.clipboard.readText().then(function (clip) {
                  if (clip) { ta.value = clip; updatePreview(); }
                }).catch(function () {});
              }
            }
          }, ico('paste-card', 15), dom('span', { text: 'Paste from Clipboard' })),
          dom('button', {
            type: 'button',
            class: 'bt-chip-v6 bt-chip-soft',
            onclick: function () {
              var demoObj = { v: 6, n: 'Worka Chelbesa Washed', r: 'Sey Coffee', o: 'Ethiopia', p: 'washed', rl: 'ultra-light', m: 'origami', st: 'origami-cone', d: 15, w: 250, ra: 16.7, tc: 96, um: 535, gk: '1zpresso-zp6', gs: 'Dial 3.9 (39c)' };
              ta.value = 'BT6:' + toB64Url(JSON.stringify(demoObj));
              updatePreview();
            }
          }, dom('span', { text: 'Try Sample BT6: Code' }))
        ),
        previewHost
      ));
      updatePreview();
    });

    /* C. Share QR Passport Sheet ('share-qr-passport') */
    sh.registerSheet('share-qr-passport', function (host) {
      var a = ensureBrewState(getApp());
      var rec = runCurrentSynthesis(a);
      var bundle = buildBt6ShareBundle(a, rec);

      var qrBox = dom('div', { class: 'bt-qr-svg-box' });
      if (bundle.qrSvg) qrBox.innerHTML = bundle.qrSvg;
      else qrBox.appendChild(ico('qr-passport', 64));

      host.appendChild(dom('div', { class: 'bt-qr-card-frame' },
        dom('span', { class: 'bt-badge-v62 is-sci', text: getExperienceLens() === 'scientist' ? 'ISO Reed-Solomon QR · Darcy-D32 Ready' : 'Instant Recipe QR · Auto-Matches Any Grinder' }),
        qrBox,
        dom('b', {
          style: 'font-size:0.95rem;max-width:100%;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;text-overflow:ellipsis;word-break:break-word',
          text: bundle.summary
        }),
        dom('input', {
          type: 'text',
          class: 'bt-input-v62 bt-num',
          readOnly: true,
          value: bundle.bt6Code,
          'aria-label': 'BT6 shareable recipe code'
        }),
        dom('div', { class: 'bt-pill-wrap no-print', style: 'justify-content:center;width:100%' },
          dom('button', {
            type: 'button',
            class: 'bt-cta-btn is-centered',
            onclick: function () {
              copyTextSafe(bundle.bt6Code);
              haptic('snap');
              showToast('Copied BT6: Recipe Code to clipboard!');
            }
          }, ico('paste-card', 17), dom('span', { text: 'Copy BT6: Recipe Code' })),
          dom('button', {
            type: 'button',
            class: 'bt-secondary-cta',
            onclick: function () {
              haptic('tick');
              if (typeof window !== 'undefined' && typeof window.print === 'function') window.print();
            }
          }, makePrintIcon(16), dom('span', { text: 'Print / Save PDF' }))
        )
      ));
    });

    /* D. Brew Twin Translator Sheet ('brew-twin') */
    sh.registerSheet('brew-twin', function (host) {
      var a = ensureBrewState(getApp());
      var methods = getAllMethods23();
      var targetKey = a.brew.method === 'v60' ? 'aeropress' : 'v60';

      function paintTwin() {
        host.textContent = '';
        var core = (typeof window !== 'undefined' && window.BTCoreV6) ? window.BTCoreV6 : null;
        var tr = null;
        if (core && typeof core.translateAcrossBrewers === 'function') {
          try {
            tr = core.translateAcrossBrewers({
              method: a.brew.method,
              methodKey: a.brew.method,
              doseG: a.brew.dose,
              waterG: a.brew.water,
              ratio: a.brew.ratio,
              tempC: a.brew.tempC,
              grindUm: a.brew.grindUm,
              coffee: a.coffee
            }, targetKey, a.prefs && a.prefs.gear);
          } catch (_) {}
        }
        var tgtObj = getMethodObj(targetKey);
        var tgtIsCold = (targetKey === 'cold' || targetKey === 'cold_drip');
        var tgtDose = (tr && (tr.doseG || tr.dose)) || (tgtObj.outRatio ? 18 : a.brew.dose);
        var tgtRatio = (tr && tr.ratio) || tgtObj.ratio || 16;
        var tgtWater = (tr && (tr.waterG || tr.water)) || Math.round(tgtDose * tgtRatio);
        var tgtUm = (tr && (tr.grindUm || tr.d50Um)) || tgtObj.d50AnchorUm || 550;
        var rawTgtTemp = (tr && isFinite(+tr.tempC) && +tr.tempC > 0) ? +tr.tempC : (tgtIsCold ? 4 : (tgtObj.tempC || a.brew.tempC || 93));
        var tgtTemp = tgtIsCold ? Math.max(2, Math.min(25, rawTgtTemp)) : Math.max(75, Math.min(100, rawTgtTemp));
        var tgtTempF = Math.round(tgtTemp * 9 / 5 + 32);
        var twinTempLabel = tgtTempF + ' \u00B0F';
        var gDisp = mapGrinderClicks(tgtUm, getActiveGrinderKey(a), targetKey, a);

        host.appendChild(dom('div', { style: 'display:flex;flex-direction:column;gap:12px' },
          dom('p', { class: 'bt-subcopy', text: 'Switch brewers while preserving your cup strength and extraction balance:' }),
          dom('div', { class: 'bt-pill-wrap' },
            methods.filter(function (m) { return m.key !== a.brew.method; }).map(function (m) {
              return dom('button', {
                type: 'button',
                class: 'bt-chip-v6' + (targetKey === m.key ? ' is-active' : ''),
                'aria-pressed': String(targetKey === m.key),
                onclick: function () { targetKey = m.key; haptic('tick'); paintTwin(); }
              }, brewerIco(m.key, 16), dom('span', { text: m.short || m.label }));
            })
          ),
          dom('div', { class: 'bt-card-v6 bt-card-well', style: 'gap:6px' },
            dom('span', { class: 'bt-kicker', text: 'Translated ' + tgtObj.label + ' Recipe' }),
            dom('b', { class: 'bt-num', style: 'font-size:1.22rem', text: tgtDose + ' g : ' + tgtWater + ' g (1:' + tgtRatio + ') · ' + twinTempLabel }),
            dom('span', { class: 'bt-num', style: 'font-size:0.82rem;color:var(--ink-secondary)', text: gDisp.short + ' (~' + tgtUm + ' µm)' }),
            tr && tr.note ? dom('span', { style: 'font-size:0.76rem;color:var(--ink-secondary)', text: String(tr.note).replace(/->/g, '\u2192') }) : null
          ),
          dom('button', {
            type: 'button',
            class: 'bt-cta-btn is-centered',
            onclick: function () {
              a.brew.method = targetKey;
              a.brew.style = '';
              a.brew.methodVariant = '';
              a.brew.filter = '';
              a.brew.filterId = tgtObj.defaultFilterId || '';
              a.recipeLocked = false;
              a.lockedMethod = '';
              delete a.brew.aidenCustom;
              delete a.brew.xbloomProfile;
              resetLegacyAdjust(a);
              a.brew.dose = tgtDose;
              a.brew.water = tgtWater;
              a.brew.ratio = tgtRatio;
              a.brew.grindUm = tgtUm;
              a.brew.grind_um = tgtUm;
              a.brew.grind_setting = gDisp.short;
              a.brew.tempC = tgtTemp;
              a.brew.tempF = tgtTempF;
              if (targetKey === 'philips5500') {
                var ctxPh = ensurePhilipsObj(a);
                if (ctxPh && ctxPh.ph) {
                  ctxPh.ph.hopperStep = Math.max(1, Math.min(12, Math.round((tgtUm - 230) / 20) + 1));
                  ctxPh.ph.globalTemp = tgtTemp >= 92 ? 3 : (tgtTemp <= 89 ? 1 : 2);
                }
                computePhilipsSnap(a);
              }
              a.brew._savedDialedMethod = targetKey;
              a.brew.dialAdaptation = null;
              a.brew.customizedNote = 'Brew Twin \u2192 ' + tgtObj.short;
              haptic('celebrate');
              saveDraft();
              closeSheet();
              rerender();
            }
          }, dom('span', { text: 'Switch to ' + tgtObj.label + ' \u2192' }))
        ));
      }

      paintTwin();
    });

    /* E. Water Quick Picker ('water-quick-pick') */
    sh.registerSheet('water-quick-pick', function (host) {
      var a = ensureBrewState(getApp());
      function paintWaterSheet() {
        host.textContent = '';
        var presets = getWaterPresets();
        var curW = resolveActiveWaterObj(a);
        var curCfg = getActiveWaterConfig(a);
        var everydaySeen = Object.create(null);
        EVERYDAY_WATER_GROUPS.forEach(function (g) {
          g.options.forEach(function (o) { everydaySeen[o.key] = 1; });
        });
        var namedBrandsAndDiy = presets.filter(function (w) {
          var k = w.key || w.id;
          return k && !everydaySeen[k] && w.category !== 'everyday';
        });

        var ghIn = dom('input', {
          type: 'number',
          class: 'bt-input-v62 bt-num',
          value: String(Math.round(curCfg.gh)),
          min: '0',
          max: '500',
          'aria-label': 'Custom Water Hardness GH in ppm'
        });
        var khIn = dom('input', {
          type: 'number',
          class: 'bt-input-v62 bt-num',
          value: String(Math.round(curCfg.kh)),
          min: '0',
          max: '400',
          'aria-label': 'Custom Water Acid Buffer KH in ppm'
        });

        host.appendChild(dom('div', { style: 'display:flex;flex-direction:column;gap:12px' },
          buildEverydayWaterPicker(a, {
            inSheet: true,
            onPicked: function () {
              closeSheet();
              rerender();
            }
          }),
          dom('div', { style: 'display:flex;flex-direction:column;gap:6px' },
            dom('span', { class: 'bt-kicker', text: 'Named Bottled Brands, Cities & DIY (' + namedBrandsAndDiy.length + ')' }),
            namedBrandsAndDiy.map(function (w) {
              var wk = w.key || w.id;
              var on = curW.key === wk;
              return dom('button', {
                type: 'button',
                class: 'bt-chip-v6' + (on ? ' is-active' : ''),
                'data-water-key': wk,
                'aria-pressed': String(on),
                style: 'justify-content:space-between;width:100%;flex-wrap:wrap;text-align:left',
                onclick: function () {
                  applyBrewWaterSelection(a, w);
                  haptic('tick');
                  closeSheet();
                  rerender();
                }
              },
                dom('span', { style: 'font-weight:700', text: w.label || w.name || wk }),
                dom('span', { class: 'bt-num', style: 'font-size:0.75rem;color:var(--ink-secondary)', text: formatWaterChemPlain(w.gh, w.kh) })
              );
            })
          ),
          dom('div', { class: 'bt-card-v6 bt-card-well', style: 'padding:11px 12px;gap:7px' },
            dom('span', { class: 'bt-kicker', text: 'Custom Mineral Profile (Hardness GH · Acid Buffer KH)' }),
            dom('div', { class: 'bt-water-custom-grid' },
              dom('label', { style: 'display:flex;flex-direction:column;gap:3px;font-size:0.75rem;font-weight:700;color:var(--ink-secondary)' },
                dom('span', { text: 'Hardness (GH ppm)' }),
                ghIn
              ),
              dom('label', { style: 'display:flex;flex-direction:column;gap:3px;font-size:0.75rem;font-weight:700;color:var(--ink-secondary)' },
                dom('span', { text: 'Acid Buffer (KH ppm)' }),
                khIn
              ),
              dom('button', {
                type: 'button',
                class: 'bt-chip-v6 bt-chip-primary is-active',
                onclick: function () {
                  var cGh = Math.max(0, Math.min(500, Math.round(+ghIn.value || 68)));
                  var cKh = Math.max(0, Math.min(400, Math.round(+khIn.value || 40)));
                  applyBrewWaterSelection(a, {
                    key: 'custom_gh_kh',
                    label: 'Custom Water (' + cGh + ' GH · ' + cKh + ' KH)',
                    short: 'Custom ' + cGh + '/' + cKh,
                    gh: cGh,
                    kh: cKh,
                    waterType: 'custom'
                  });
                  haptic('snap');
                  closeSheet();
                  rerender();
                }
              }, dom('span', { text: 'Apply Custom' }))
            )
          )
        ));
      }
      paintWaterSheet();
    });

    /* F. Edit Owned Brewers ('edit-owned-brewers') */
    sh.registerSheet('edit-owned-brewers', function (host) {
      var a = ensureBrewState(getApp());
      function paintOwned() {
        host.textContent = '';
        var owned = getOwnedBrewersList(a).slice();
        host.appendChild(dom('div', { style: 'display:flex;flex-direction:column;gap:10px' },
          dom('p', { class: 'bt-subcopy', text: 'Tap the brewers on your kitchen counter:' }),
          dom('div', { class: 'bt-pill-wrap' },
            getAllMethods23().map(function (m) {
              var on = owned.indexOf(m.key) >= 0;
              return dom('button', {
                type: 'button',
                class: 'bt-chip-v6' + (on ? ' is-active' : ''),
                'aria-pressed': String(on),
                onclick: function () {
                  var idx = owned.indexOf(m.key);
                  if (idx >= 0 && owned.length > 1) owned.splice(idx, 1);
                  else if (idx < 0) owned.push(m.key);
                  a.prefs.ownedBrewers = owned;
                  if (a.prefs.gear) a.prefs.gear.ownedBrewers = owned.slice();
                  haptic('tick'); saveDraft(); rerender(); paintOwned();
                }
              }, brewerIco(m.key, 16), dom('span', { text: m.short || m.label }));
            })
          ),
          dom('button', { type: 'button', class: 'bt-cta-btn is-centered', onclick: closeSheet }, dom('span', { text: 'Done' }))
        ));
      }
      paintOwned();
    });

    /* G. Interactive Recipe Science Explainability Popup ('recipe-science-why' & 'why-recipe') */
    function renderRecipeScienceWhySheet(host, payload) {
      var a = ensureBrewState(getApp());
      var activeFocus = String((payload && (payload.focus || payload.param || payload.key)) || 'all').toLowerCase();
      var validKeys = { all: 1, temp: 1, grind: 1, ratio: 1, dose: 1, time: 1, water: 1 };
      if (!validKeys[activeFocus]) activeFocus = 'all';

      function safeNum(v, fb, dec) {
        var n = (v != null && v !== '' && isFinite(+v)) ? +v : fb;
        return typeof dec === 'number' ? +n.toFixed(dec) : n;
      }
      function fmtDelta(val, unit, dec) {
        var d = dec != null ? dec : 1;
        var v = safeNum(val, 0, d);
        if (Math.abs(v) < 0.04) return '+0.' + (d === 0 ? '' : '0') + (unit || '');
        return (v > 0 ? '+' : '\u2212') + Math.abs(v).toFixed(d) + (unit || '');
      }

      function paintScience() {
        host.textContent = '';
        var rec = runCurrentSynthesis(a);
        var isPhilips = rec.method.key === 'philips5500';
        var phSnap = isPhilips ? computePhilipsSnap(a) : null;
        var c = a.coffee || {};
        var waterCfg = getActiveWaterConfig(a);
        var ghPpm = Math.round(safeNum(waterCfg.gh, 68, 0));
        var khPpm = Math.round(safeNum(waterCfg.kh, 40, 0));
        var ghKhRatio = (ghPpm / Math.max(1, khPpm)).toFixed(1);

        var roastUnsure = (c.roastUnsure === 'yes' || c.roast_unknown === 'yes' || String(c.roast || '').toLowerCase() === 'unknown');
        var procUnsure = (c.processUnsure === 'yes' || c.process_unknown === 'yes' || String(c.process || '').toLowerCase() === 'unknown');
        var elevUnsure = (c.elevUnsure === 'yes' || c.elev_unknown === 'yes');
        var rawRoast = roastUnsure ? 'medium-light' : String(c.roast || 'medium-light').toLowerCase();
        var roastLabel = roastUnsure
          ? "Don't Know (Safe Medium-Light Baseline)"
          : (rawRoast.charAt(0).toUpperCase() + rawRoast.slice(1));
        var rawProc = procUnsure ? 'washed' : String(c.process || 'washed').toLowerCase();
        var procLabel = procUnsure
          ? "Don't Know (Clean Washed Baseline)"
          : (rawProc.charAt(0).toUpperCase() + rawProc.slice(1));

        var elevParsed = parseFloat(c.elevation_m || c.elevation_masl || String(c.elevText || '').replace(/[^\d.]/g, ''));
        var hasElev = !elevUnsure && isFinite(elevParsed) && elevParsed > 100;
        var elevLabel = elevUnsure
          ? "Don't Know (Mid-Altitude Baseline)"
          : (hasElev ? (Math.round(elevParsed) + ' m (' + (elevParsed >= 1900 ? 'Ultra-High Dense' : elevParsed >= 1550 ? 'High-Grown Dense' : elevParsed < 1150 ? 'Low-Grown Soft' : 'Mid-Altitude') + ')') : 'Mid-Altitude Standard (~1,450 m)');

        var localAltM = safeNum(a.brew.altitudeM != null ? a.brew.altitudeM : ((a.prefs && a.prefs.gear && a.prefs.gear.altitudeFt) ? (+a.prefs.gear.altitudeFt * 0.3048) : 0), 0, 0);
        var boilCapC = safeNum(100 - (localAltM / 295), 100, 1);

        var tempC = safeNum(isPhilips ? phSnap.tempC : rec.tempC, 93, 1);
        var tempF = Math.round(tempC * 9 / 5 + 32);
        var isCold = rec.method.key === 'cold' || rec.method.key === 'cold_drip';
        var d50Um = Math.round(safeNum(isPhilips ? phSnap.grindUm : rec.d50Um, 550, 0));
        var grinderLabel = isPhilips ? 'Philips 12-Step Flat Ceramic Burr' : (rec.grinder.name || rec.grinder.short || 'Active Grinder');
        var grindHeadline = isPhilips ? ('Notch ' + a.brew.machine.hopperStep + '/12') : (rec.grindMap.full || rec.grindMap.short);
        var doseG = safeNum(isPhilips ? phSnap.doseG : rec.doseG, 15, 1);
        var waterG = Math.round(safeNum(isPhilips ? phSnap.totalMl : rec.waterG, 250, 0));
        var ratioVal = safeNum(rec.ratio, +(waterG / Math.max(1, doseG)).toFixed(1), rec.method.outRatio ? 2 : 1);
        var predTds = safeNum(rec.predTds, rec.method.outRatio ? 9.4 : 1.38, 2);
        var predEy = safeNum(rec.predEy, 20.1, 1);
        var targetSecs = Math.round(safeNum(isPhilips ? phSnap.timeS : rec.totalSecs, 165, 0));
        var coreExps = Array.isArray(rec.explanations) ? rec.explanations : [];

        function makeLedgerRows(rows) {
          return dom('div', { class: 'bt-sci-ledger' },
            rows.map(function (r) {
              return dom('div', { class: 'bt-sci-ledger-row' + (r.total ? ' is-total' : '') },
                dom('div', { class: 'bt-sci-ledger-lhs' },
                  dom('span', { class: 'bt-sci-ledger-lbl', text: r.label }),
                  r.sub ? dom('span', { class: 'bt-sci-ledger-sub', text: r.sub }) : null
                ),
                dom('b', { class: 'bt-sci-ledger-val bt-num', text: r.val })
              );
            })
          );
        }

        function makeScienceCard(cfg) {
          return dom('section', { class: 'bt-sci-why-card', 'data-science-section': cfg.key },
            dom('div', { class: 'bt-sci-why-hd' },
              dom('div', { style: 'display:flex;align-items:center;gap:7px;min-width:0' },
                ico(cfg.icon, 18),
                dom('div', { style: 'min-width:0' },
                  dom('div', { class: 'bt-kicker', text: cfg.kicker }),
                  dom('h3', { class: 'bt-sci-why-title', text: cfg.title })
                )
              ),
              dom('span', { class: 'bt-sci-why-hero-pill bt-num', text: cfg.badge })
            ),
            dom('p', { class: 'bt-sci-why-plain', text: cfg.plain }),
            cfg.ledger,
            dom('div', { class: 'bt-sci-why-foot' },
              cfg.cite ? dom('span', { class: 'bt-sci-cite', text: cfg.cite }) : dom('span'),
              cfg.ctaLabel ? dom('button', {
                type: 'button',
                class: 'bt-sci-tune-jump-btn',
                onclick: cfg.onCta
              }, dom('span', { text: cfg.ctaLabel }), ico('chevron-right', 14)) : null
            )
          );
        }

        function findCoreExps(rx) {
          var hits = coreExps.filter(function (ex) {
            var k = String((ex && (ex.key || ex.id || ex.factor || ex.title)) || '').toLowerCase();
            return rx.test(k);
          });
          return hits.map(function (ex) {
            return {
              label: String(ex.factor || ex.title || 'Physics Factor'),
              sub: String(ex.human || ex.plain || ex.summary || ex.reason || ex.detail || ''),
              val: String(ex.deltaLabel || ex.delta || ex.value || ex.impact || 'Applied')
            };
          });
        }

        var cardsByKey = {
          temp: makeScienceCard({
            key: 'temp',
            icon: 'thermometer',
            kicker: 'Core Synthesis · Thermal Extraction',
            title: 'Water Temperature',
            badge: tempF + ' \u00B0F',
            plain: isCold
              ? ('Cold immersion at ' + tempF + ' \u00B0F preserves sweet aromatics while holding back harsh late bitters.')
              : ('Synthesized directly by the BeanTelligence physics engine at ' + tempF + ' \u00B0F for ' + roastLabel + ' (' + procLabel + ') on ' + rec.method.label + '.'),
            ledger: makeLedgerRows(findCoreExps(/temp|thermal|roast|elev|proc|warm/).concat([
              { label: 'Core Synthesized Water Target', sub: roastLabel + ' · ' + procLabel + ' · ' + elevLabel, val: tempF + ' \u00B0F', total: true }
            ])),
            cite: 'BTCoreV6 Physics Engine · Arrhenius Extraction Kinetics',
            ctaLabel: 'Tune Temp \u2192',
            onCta: function () { openSheet('tune-recipe', { tab: 'temp' }, { title: 'Water Temp', detent: 'half' }); }
          }),
          grind: makeScienceCard({
            key: 'grind',
            icon: 'grinder-burr',
            kicker: 'Core Synthesis · Darcy Permeability',
            title: 'Grind Setting',
            badge: grindHeadline + ' · ' + d50Um + ' µm',
            plain: 'Mapped directly from Core target D50 (' + d50Um + ' µm, ' + rec.plainGrind.toLowerCase() + ') to ' + grinderLabel + ' at ' + grindHeadline + '.',
            ledger: makeLedgerRows(findCoreExps(/grind|d50|particle|fines|filter|permeab/).concat([
              { label: 'Mapped to ' + grinderLabel, sub: rec.plainGrind, val: grindHeadline + ' (' + d50Um + ' µm)', total: true }
            ])),
            cite: 'BTCoreV6 Packed-Bed Hydrology',
            ctaLabel: 'Tune Grind \u2192',
            onCta: function () { openSheet('tune-recipe', { tab: 'grind' }, { title: 'Tune Grinder', detent: 'full' }); }
          }),
          ratio: makeScienceCard({
            key: 'ratio',
            icon: 'scale-gram',
            kicker: 'Core Synthesis · Strength & Yield',
            title: 'Brew Ratio',
            badge: '1:' + ratioVal + ' · Est. ' + predTds + '% TDS',
            plain: 'Balanced at 1:' + ratioVal + ' (' + doseG + 'g : ' + waterG + 'g) for an estimated ' + predTds + '% TDS and ' + predEy + '% Extraction Yield.',
            ledger: makeLedgerRows(findCoreExps(/ratio|strength|tds|palate/).concat([
              { label: 'Core Synthesized Ratio', sub: 'Target Strength ' + predTds + '% TDS · ' + predEy + '% EY', val: '1:' + ratioVal, total: true }
            ])),
            cite: 'SCA Golden Cup Mass Balance',
            ctaLabel: 'Tune Batch \u2192',
            onCta: function () { openSheet('tune-recipe', { tab: 'batch' }, { title: 'Tune Dose & Water', detent: 'full' }); }
          }),
          dose: makeScienceCard({
            key: 'dose',
            icon: 'coffee-bean',
            kicker: 'Core Synthesis · Bed Mass',
            title: 'Coffee Dose',
            badge: doseG + ' g',
            plain: 'Dry dose is ' + doseG + 'g to maintain ideal bed depth inside ' + rec.method.label + '.',
            ledger: makeLedgerRows([
              { label: 'Dry Coffee Dose', sub: 'Yields ~' + rec.yieldMl + ' mL brewed coffee', val: doseG + ' g', total: true }
            ]),
            ctaLabel: 'Tune Dose \u2192',
            onCta: function () { openSheet('tune-recipe', { tab: 'batch' }, { title: 'Tune Dose & Water', detent: 'full' }); }
          }),
          time: makeScienceCard({
            key: 'time',
            icon: 'clock',
            kicker: 'Core Synthesis · Contact Schedule',
            title: 'Target Brew Time',
            badge: fmtClock(targetSecs, false),
            plain: 'Target drawdown is ' + fmtClock(targetSecs, false) + ' across ' + (rec.steps ? rec.steps.length : 1) + ' Core-synthesized pour stages.',
            ledger: makeLedgerRows(findCoreExps(/bloom|time|degas|rest|flow/).concat([
              { label: 'Total Target Contact Time', sub: 'Symptom check in Step 6 Flowchart', val: fmtClock(targetSecs, false), total: true }
            ])),
            cite: 'Smrke Degassing & Drawdown Kinetics'
          }),
          water: makeScienceCard({
            key: 'water',
            icon: 'droplet',
            kicker: 'Core Synthesis · Water Chemistry',
            title: 'Brew Water Buffer',
            badge: ghPpm + ' GH · ' + khPpm + ' KH',
            plain: 'Water chemistry (' + ghPpm + ' ppm GH / ' + khPpm + ' ppm KH) was passed directly into Core synthesis.',
            ledger: makeLedgerRows(findCoreExps(/water|kh|gh|buffer|mineral/).concat([
              { label: 'Active Water Profile', sub: (resolveActiveWaterObj(a).label || 'Balanced Water'), val: ghPpm + ' GH / ' + khPpm + ' KH', total: true }
            ])),
            ctaLabel: 'Switch Water \u2192',
            onCta: function () { openSheet('water-quick-pick', {}, { title: 'Select Brew Water Profile', detent: 'full' }); }
          })
        };

        var filterTabs = [
          ['all',   'All 6'],
          ['temp',  'Temp'],
          ['grind', 'Grind'],
          ['ratio', 'Ratio'],
          ['dose',  'Dose'],
          ['time',  'Time'],
          ['water', 'Water']
        ];

        var orderKeys = activeFocus === 'all'
          ? ['temp', 'grind', 'ratio', 'dose', 'time', 'water']
          : [activeFocus];

        var beanSummaryName = (c.name && c.nameUnsure !== 'yes')
          ? ((c.roaster ? c.roaster + ' · ' : '') + c.name)
          : 'Active Coffee Profile';

        host.appendChild(dom('div', { class: 'bt-sci-why-sheet', id: 'bt-recipe-science-sheet' },
          dom('div', { class: 'bt-sci-context-bar' },
            dom('div', { style: 'min-width:0' },
              dom('b', { style: 'font-size:0.84rem;color:var(--ink);display:block', text: beanSummaryName + ' \u2192 ' + rec.method.label }),
              dom('span', { style: 'font-size:0.75rem;color:var(--ink-secondary)', text: roastLabel + ' · ' + procLabel + ' · ' + ghPpm + ' GH / ' + khPpm + ' KH' })
            ),
            dom('span', { class: 'bt-badge-v62 is-sci', text: 'Live Physics' })
          ),
          dom('div', { class: 'bt-pill-row', role: 'tablist', 'aria-label': 'Recipe Science Parameters' },
            filterTabs.map(function (ft) {
              var isOn = activeFocus === ft[0];
              return dom('button', {
                type: 'button',
                role: 'tab',
                class: 'bt-chip-v6' + (isOn ? ' bt-chip-primary is-active' : ' bt-chip-soft'),
                'aria-selected': String(isOn),
                'data-science-tab': ft[0],
                text: ft[1],
                onclick: function () {
                  activeFocus = ft[0];
                  haptic('tick');
                  paintScience();
                }
              });
            })
          ),
          orderKeys.map(function (k) { return cardsByKey[k]; }),
          activeFocus !== 'all' ? dom('button', {
            type: 'button',
            class: 'bt-chip-v6 bt-chip-soft',
            style: 'width:100%;justify-content:center;min-height:42px;font-weight:800',
            text: 'Show All 6 Recipe Science Breakdowns \u2192',
            onclick: function () { activeFocus = 'all'; haptic('tick'); paintScience(); }
          }) : dom('div', { class: 'bt-card-v6 bt-card-well', style: 'gap:6px' },
            dom('span', { class: 'bt-kicker', text: 'Pre-Brew Kitchen Checklist' }),
            dom('div', { style: 'font-size:0.8rem;line-height:1.48;color:var(--ink)' },
              dom('div', null, '1. Heat at least ', dom('b', { class: 'bt-num', text: rec.kettleG + ' g' }), ' water to ', dom('b', { class: 'bt-num', text: tempF + ' \u00B0F' }), '.'),
              rec.usesPaper ? dom('div', null, '2. Rinse paper filter with ~50 g hot water to warm brewer & discard rinse water.') : null,
              dom('div', null, '3. Weigh ', dom('b', { class: 'bt-num', text: doseG + ' g' }), ' beans, grind at ', dom('b', { class: 'bt-num', text: grindHeadline }), ', level bed, and tare scale to 0.0 g.')
            )
          )
        ));
      }

      paintScience();
    }

    sh.registerSheet('recipe-science-why', renderRecipeScienceWhySheet, { title: 'Why These Numbers? · Brew Science', detent: 'full' });
    sh.registerSheet('why-recipe', renderRecipeScienceWhySheet, { title: 'Why These Numbers? · Brew Science', detent: 'full' });

    /* H. Legacy 'live-cockpit' sheet alias -> routes cleanly to Step 4 Timer */
    sh.registerSheet('live-cockpit', function (host) {
      closeSheet();
      goBrewStep('timer');
      return dom('div');
    });
  }

  /* ==================== 11. TRAIL BAR & MASTER TAB ORCHESTRATOR ==================== */
  var TRAIL_STEPS_6 = [
    { key: 'coffee', num: '1', label: 'Beans' },
    { key: 'method', num: '2', label: 'Gear' },
    { key: 'brew',   num: '3', label: 'Recipe' },
    { key: 'timer',  num: '4', label: 'Timer' },
    { key: 'review', num: '5', label: 'Review' },
    { key: 'adjust', num: '6', label: 'Adjust' }
  ];

  function buildTrailBarSafe(step) {
    var sh = getShell();
    if (sh && typeof sh.buildBrewTrailBar === 'function') {
      try {
        var el = sh.buildBrewTrailBar(step);
        if (el && el.nodeType) return el;
      } catch (_) {}
    }
    var activeIdx = TRAIL_STEPS_6.findIndex(function (s) { return s.key === step; });
    return dom('nav', { class: 'bt-trail-bar bt-trail-bar-fallback', 'aria-label': '6-Step Brew Trail' },
      TRAIL_STEPS_6.map(function (st, idx) {
        var cls = 'bt-trail-step-pill' + (idx === activeIdx ? ' is-active' : (idx < activeIdx ? ' is-done' : ''));
        return dom('button', {
          type: 'button',
          class: cls,
          'aria-current': idx === activeIdx ? 'step' : false,
          onclick: function () { haptic('tick'); goBrewStep(st.key); }
        },
          dom('span', { class: 'bt-trail-step-num', text: st.num }),
          dom('span', { text: st.label })
        );
      })
    );
  }

  function resolveBrewStep(a, ctx) {
    var valid = { coffee: 1, method: 1, brew: 1, timer: 1, review: 1, adjust: 1 };
    var rt = String((ctx && ctx.route) || a.screen || '').toLowerCase();
    if (rt === 'coffee' || rt === 'beans' || rt === 'door') return 'coffee';
    if (rt === 'method' || rt === 'gear' || rt === 'brewer' || (ctx && ctx.sub === 'methods')) return 'method';
    if (rt === 'recipe' || rt === 'brew' || rt === 'change' || rt === 'ready' || rt === 'philips5500' || rt === 'aiden' || rt === 'xbloom' || rt === 'espresso') return 'brew';
    if (rt === 'timer') return 'timer';
    if (rt === 'review' || rt === 'taste' || rt === 'tasting' || rt === 'cup' || rt === 'cupping' || rt === 'flavor') return 'review';
    if (rt === 'adjust' || rt === 'perfect' || rt === 'dial' || rt === 'fix') return 'adjust';
    var bs = String(a.brewStep || '').toLowerCase();
    if (bs === 'beans') return 'coffee';
    if (bs === 'gear') return 'method';
    if (bs === 'recipe') return 'brew';
    if (bs === 'taste' || bs === 'rate') return 'review';
    if (bs === 'perfect' || bs === 'dial') return 'adjust';
    if (bs && valid[bs]) return bs;
    return 'coffee';
  }

  function renderBrewTab(mountEl, ctx) {
    var a = ensureBrewState(getApp());
    var step = resolveBrewStep(a, ctx);
    a.brewStep = step;

    if (step !== 'coffee') {
      finalizeActiveBlendIfEditing(a);
    }
    if (step !== 'timer') {
      if (_timerSession.running) stopActiveTimerSession(false);
      else if (_activeStep4BleEvtCleanup) {
        try { _activeStep4BleEvtCleanup(); } catch (e) {}
        _activeStep4BleEvtCleanup = null;
      }
    }

    var shellWrap = dom('div', { class: 'bt-brew-shell bt-m2-studio-stage', 'data-brew-step': step });
    var shared04 = (typeof window !== 'undefined' && window.BTBrewCellarShared) ? window.BTBrewCellarShared : null;
    if (!shared04 || !shared04.hasBottomDock || !shared04.hasBottomDock()) {
      shellWrap.appendChild(buildTrailBarSafe(step));
    }

    var mobIdMap = {
      coffee: 'mob-beans',
      method: 'mob-gear',
      brew: 'mob-recipe',
      timer: 'mob-timer',
      review: 'mob-taste',
      adjust: 'mob-taste'
    };
    var stageEl = dom('section', { id: mobIdMap[step] || 'mob-beans', class: 'bt-brew-stage' });
    shellWrap.appendChild(stageEl);
    mountEl.appendChild(shellWrap);

    if (step === 'coffee') {
      if (typeof window !== 'undefined' && window.BTCoffeeEntry && typeof window.BTCoffeeEntry.renderStep1 === 'function') {
        window.BTCoffeeEntry.renderStep1(stageEl);
      } else {
        stageEl.appendChild(dom('section', { class: 'bt-card-v6' },
          dom('div', { class: 'bt-kicker', text: 'Step 1 of 6 · Coffee Capture' }),
          dom('h1', { class: 'bt-screen-title', text: 'What coffee are we brewing?' }),
          dom('input', {
            type: 'text',
            class: 'bt-input-v62',
            placeholder: 'Coffee name (e.g. Ethiopia Worka)',
            value: (a.coffee && a.coffee.name) || '',
            oninput: function (e) { a.coffee.name = e.target.value; saveDraft(); }
          }),
          buildStickyCtaBar({
            label: 'Choose Brewer \u2192',
            sub: 'Continue to Step 2',
            onClick: function () { goBrewStep('method'); }
          })
        ));
      }
    } else if (step === 'method') {
      renderStep2Method(stageEl, a);
    } else if (step === 'brew') {
      renderStep3Recipe(stageEl, a);
    } else if (step === 'timer') {
      renderStep4Timer(stageEl, a);
    } else if (step === 'review') {
      a.focusFix = false;
      if (typeof window !== 'undefined' && window.BTTasteStep && typeof window.BTTasteStep.renderStep5 === 'function') {
        window.BTTasteStep.renderStep5(stageEl, { focusFix: false });
      } else {
        stageEl.appendChild(dom('section', { class: 'bt-card-v6' },
          dom('div', { class: 'bt-kicker', text: 'Step 5 of 6 · Review Cup' }),
          dom('h1', { class: 'bt-screen-title', text: 'Rate & review your cup' }),
          buildStickyCtaBar({
            label: 'Save & Go to Adjust \u2192',
            onClick: function () { goBrewStep('adjust'); }
          })
        ));
      }
    } else if (step === 'adjust') {
      a.focusFix = true;
      if (typeof window !== 'undefined' && window.BTTasteStep && typeof window.BTTasteStep.renderStep6 === 'function') {
        window.BTTasteStep.renderStep6(stageEl, { focusFix: true });
      } else if (typeof window !== 'undefined' && window.BTTasteStep && typeof window.BTTasteStep.renderStep5 === 'function') {
        window.BTTasteStep.renderStep5(stageEl, { focusFix: true });
      } else {
        stageEl.appendChild(dom('section', { class: 'bt-card-v6' },
          dom('div', { class: 'bt-kicker', text: 'Step 6 of 6 · Adjust Next Cup' }),
          dom('h1', { class: 'bt-screen-title', text: 'Fix Next Cup' }),
          buildStickyCtaBar({
            label: 'Back to Recipe \u2192',
            onClick: function () { goBrewStep('brew'); }
          })
        ));
      }
    }

    var trails = shellWrap.querySelectorAll('.bt-trail-bar');
    for (var t = 1; t < trails.length; t++) {
      if (trails[t].parentNode) trails[t].parentNode.removeChild(trails[t]);
    }

    return shellWrap;
  }

  /* ==================== 12. REGISTER TAB, ROUTES & PUBLIC EXPORTS ==================== */
  var shInit = getShell();
  if (shInit) {
    if (typeof shInit.registerTab === 'function') {
      shInit.registerTab('brew', renderBrewTab);
    }
    registerBrewSheets();
    if (typeof shInit.registerRoute === 'function') {
      ['door', 'coffee', 'beans', 'method', 'gear', 'brew', 'recipe', 'timer', 'review', 'taste', 'tasting', 'adjust', 'perfect'].forEach(function (rk) {
        shInit.registerRoute(rk, function () {
          var a = getApp();
          var prevStep = a.brewStep;
          if ((rk === 'brew' || rk === 'recipe') && prevStep === 'method' && a.coffee && String(a.coffee.name || '').trim()) {
            upsertStep2ToVault(a);
          }
          a.activeTab = 'brew';
          a.focusFix = (rk === 'adjust' || rk === 'perfect');
          a.brewStep = (rk === 'door' || rk === 'beans') ? 'coffee'
            : (rk === 'gear') ? 'method'
            : (rk === 'recipe') ? 'brew'
            : (rk === 'taste' || rk === 'tasting') ? 'review'
            : (rk === 'perfect') ? 'adjust'
            : rk;
          rerender();
        });
      });
      shInit.registerRoute('loadshared', function () {
        var a = getApp();
        a.activeTab = 'brew';
        a.brewStep = 'coffee';
        rerender();
        openSheet('import-shared-brew', {}, { title: 'Import Shared Brew & Translate Grind', detent: 'half' });
      });
      ['philips5500', 'aiden', 'xbloom', 'espresso'].forEach(function (mk) {
        shInit.registerRoute(mk, function () {
          var a = ensureBrewState(getApp());
          a.activeTab = 'brew';
          a.brew.method = mk;
          if (mk !== 'philips5500') synthesizeScienceIntoApp(a, mk, { force: true });
          a.brewStep = 'brew';
          saveDraft();
          rerender();
        });
      });
    }
    /* Repaint Brew Studio live whenever Science Lens changes */
    if (shInit.BTScienceLens && typeof shInit.BTScienceLens.subscribe === 'function') {
      shInit.BTScienceLens.subscribe(function () {
        var a = getApp();
        if (a && a.activeTab === 'brew') rerender();
      });
    }
  }

  if (typeof window !== 'undefined') {
    window.BTPhilips5500Mirror = {
      render: buildPhilips5500ConsoleCard,
      computeSnapshot: computePhilipsSnap,
      getRoster22: getPhilipsRoster
    };
    window.BTBrewStudio = {
      renderTab: renderBrewTab,
      goStep: goBrewStep,
      synthesizeForApp: synthesizeScienceIntoApp,
      runCurrentSynthesis: runCurrentSynthesis,
      buildXBloomConsoleCard: buildXBloomConsoleCard,
      applyWaterSelection: applyBrewWaterSelection,
      decodeSharedBrew: decodeAnySharedBrew,
      buildShareBundle: buildBt6ShareBundle,
      resetTimerSession: function () { stopActiveTimerSession(true); _timerSession.brewSig = ''; },
      isTimerRunning: function () { return !!_timerSession.running; },
      startFreshCoffee: function (goToStep1) { startFreshCoffeeFlow(getApp(), goToStep1 !== false); },
      timerSession: _timerSession,
      /* v7.4: QA/demo hook — multiplies demo-scale weight (e.g. 0.6 = stalling, 1.4 = channeling, 1 = on pace) */
      setSimFlowBias: function (f) { _timerSession.simFlowBias = (isFinite(+f) && +f > 0) ? +f : 1; return _timerSession.simFlowBias; },
      blend: {
        start: function () { startBlendFlow(getApp()); },
        exit: function () { exitBlendMode(getApp()); rerender(); },
        applyGrams: function (gA, gB) { applyBlendGrams(getApp(), gA, gB); rerender(); },
        isActive: function () { return isBlendActive(getApp()); }
      },
      currentRecipe: function () { return runCurrentSynthesis(getApp()); },
      audio: AudioCoach
    };
  }
})();

