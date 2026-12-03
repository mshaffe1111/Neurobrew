/* ==========================================================================
   BeanTelligence v6.0 — 03-tactile-primitives.js
   Zero-Form Direct-Manipulation Tactile Coffee Instruments:
   - BTPrecisionKeypad (56pt Bottom-Anchored Keypad, Zero OS Keyboard/Spinners)
   - BTDrumWheel & BTLinkedDrumTrio (Dose <-> Water <-> Ratio w/ Padlock Anchor)
   - BTRoastArc (240 deg Roast Wheel + X-Ray Continuous Agtron & Roast Delta)
   - BTGrinderDial (48-Grinder Collar Dial + Particle Texture + Micron X-Ray)
   - BTThermalBar (Slurry-Compensated Kettle Scrubber + Altitude Boil Cap)
   - BTTastePad2D (2D Sensory Field + Sweet-Spot Halo + Dual-Pin R2/BLE Fusion)
   - BTBeanSweep (0.25-Step 5-Bean Rating Sweep, Gradient-Stop Fractional Fill)
   ========================================================================== */

let _tactileUidSeq = 0;
function _tUid(prefix) {
  return (prefix || 'btt') + '_' + (++_tactileUidSeq);
}

function _prefersReducedMotion() {
  try {
    return !!(typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  } catch (e) {
    return false;
  }
}

function _hapticTick() {
  try { if (window.BTHaptics && window.BTHaptics.tick) window.BTHaptics.tick(); } catch (e) {}
}

function _hapticSnap() {
  try { if (window.BTHaptics && window.BTHaptics.snap) window.BTHaptics.snap(); } catch (e) {}
}

function _hapticSweetSpot() {
  try {
    if (window.BTHaptics && window.BTHaptics.sweetSpotLock) window.BTHaptics.sweetSpotLock();
    else _hapticSnap();
  } catch (e) {}
}

function _clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function _quantize(v, step, lo, hi) {
  const s = step > 0 ? step : 1;
  const q = Math.round(v / s) * s;
  const dec = (String(s).split('.')[1] || '').length;
  const rounded = dec > 0 ? +q.toFixed(Math.min(4, dec)) : Math.round(q);
  return _clamp(rounded, lo, hi);
}

/* ==================== 0. 1-TAP "? HOW THIS WORKS" EXPLAINER & R2 TEMP COACH (#157) ==================== */
function BTExplainerPill(cfg) {
  cfg = cfg || {};
  let openState = false;
  const panelId = _tUid('bt_exp');

  const card = h('div', {
    class: 'bt-explainer-card',
    id: panelId,
    role: 'region',
    'aria-label': (cfg.title || 'Control') + ' guide',
    hidden: true
  },
    cfg.title ? h('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:8px;font-weight:700;font-size:0.84rem' },
      h('span', null, BTIcons.el('info-circle', { size: 15 }), ' ', cfg.title),
      h('button', {
        type: 'button',
        class: 'bt-chip',
        style: 'min-height:44px;padding:4px 10px;font-size:0.72rem',
        text: 'Got it',
        onclick: function() { setOpen(false); }
      })
    ) : null,
    h('div', { class: 'bt-explainer-row' }, h('b', { text: 'What it does: ' }), h('span', { text: cfg.what || '' })),
    h('div', { class: 'bt-explainer-row' }, h('b', { text: 'How to use in 1 touch: ' }), h('span', { text: cfg.how || '' })),
    h('div', { class: 'bt-explainer-row' }, h('b', { text: 'Pro sensor tip: ' }), h('span', { text: cfg.tip || '' }))
  );

  const btn = h('button', {
    type: 'button',
    class: 'bt-explainer-btn',
    'aria-expanded': 'false',
    'aria-controls': panelId,
    'aria-label': 'How ' + (cfg.title || 'this control') + ' works',
    onclick: function() {
      _hapticTick();
      setOpen(!openState);
    }
  },
    BTIcons.el('info-circle', { size: 15 }),
    h('span', { text: cfg.label || '? How This Works' })
  );

  function setOpen(next) {
    openState = !!next;
    card.hidden = !openState;
    btn.setAttribute('aria-expanded', String(openState));
  }

  return { btn: btn, panel: card, setOpen: setOpen };
}

function BTR2ReadinessBadge(cfg) {
  cfg = cfg || {};
  let tempC = isFinite(+cfg.sampleTempC) ? +cfg.sampleTempC : null;
  if (tempC == null) {
    try {
      if (typeof window !== 'undefined' && window.BTBle && typeof window.BTBle.getState === 'function') {
        const st = window.BTBle.getState() || {};
        const r2 = (st.slots && st.slots.refractometer) || st;
        if (isFinite(+r2.tempC) && +r2.tempC > 0) tempC = +r2.tempC;
      }
    } catch (e) {}
  }

  const guide = BTExplainerPill({
    label: 'Meter Best-Reading Guide',
    title: 'Refractometer Spoon-Chill & Sample Guide',
    what: 'Ideal sample temperature is 20–28 °C (68–82 °F), close to room temperature. Piping-hot drops (>32–60 °C) evaporate fast and drift high on %TDS.',
    how: 'Stir 3–5 mL in a room-temp metal spoon for 15–20s (cools 75 °C \u2192 ~24 °C cleanly), zero the meter with distilled water, place 3–4 drops, and wait 5–10s.',
    tip: 'For espresso or French press, pass the sample through a syringe filter first so natural coffee oils and fine particles do not scatter the reading.'
  });

  const isIdeal = tempC != null && tempC >= 18 && tempC <= 29;
  const isWarm = tempC != null && tempC > 29;
  const statusText = tempC == null
    ? 'Refractometer Target: Cool sample in metal spoon to 20–28 °C (68–82 °F)'
    : isIdeal
    ? ('Sample Temp Ideal (' + tempC.toFixed(1) + ' °C)')
    : isWarm
    ? ('Sample Too Warm (' + tempC.toFixed(1) + ' °C) — Cool in Metal Spoon to 20–28 °C First')
    : ('Sample Cool (' + tempC.toFixed(1) + ' °C) — Let warm 5–10s toward 20–28 °C');

  const bar = h('div', { class: 'bt-r2-temp-bar' + (isIdeal ? ' is-ideal' : (isWarm ? ' is-warm' : '')) },
    h('span', { style: 'display:inline-flex;align-items:center;gap:6px' },
      BTIcons.el('refract-prism', { size: 15 }),
      h('span', { text: statusText })
    ),
    guide.btn
  );

  return h('div', { class: 'bt-explainer-wrap' }, bar, guide.panel);
}

/* ==================== 1. BTPrecisionKeypad (56pt Zero-OS-Keyboard Sheet) ==================== */
const BTPrecisionKeypad = (function() {
  let keyHandler = null;
  let activeClose = null;
  let prevFocusEl = null;
  let prevAppInert = false;

  const BUILTIN_UNITS = {
    'g':      { label: 'g',      toDisplay: function(v) { return v; },                  fromDisplay: function(v) { return v; },                  dec: 1, step: 0.5 },
    'oz':     { label: 'oz',     toDisplay: function(v) { return v / 28.349523125; },   fromDisplay: function(v) { return v * 28.349523125; },   dec: 2, step: 0.05 },
    'tbsp':   { label: 'tbsp',   toDisplay: function(v) { return v / 5.3; },            fromDisplay: function(v) { return v * 5.3; },            dec: 1, step: 0.5 },
    'mL':     { label: 'mL',     toDisplay: function(v) { return v; },                  fromDisplay: function(v) { return v; },                  dec: 0, step: 5 },
    'fl oz':  { label: 'fl oz',  toDisplay: function(v) { return v / 29.57352956; },    fromDisplay: function(v) { return v * 29.57352956; },    dec: 1, step: 0.5 },
    'cups':   { label: 'cups',   toDisplay: function(v) { return v / 236.588; },        fromDisplay: function(v) { return v * 236.588; },        dec: 2, step: 0.25 },
    'C':      { label: '°C',     toDisplay: function(v) { return v; },                  fromDisplay: function(v) { return v; },                  dec: 1, step: 0.5 },
    '°C':     { label: '°C',     toDisplay: function(v) { return v; },                  fromDisplay: function(v) { return v; },                  dec: 1, step: 0.5 },
    'F':      { label: '°F',     toDisplay: function(v) { return v * 9 / 5 + 32; },     fromDisplay: function(v) { return (v - 32) * 5 / 9; },   dec: 0, step: 1 },
    '°F':     { label: '°F',     toDisplay: function(v) { return v * 9 / 5 + 32; },     fromDisplay: function(v) { return (v - 32) * 5 / 9; },   dec: 0, step: 1 },
    'm':      { label: 'm',      toDisplay: function(v) { return v; },                  fromDisplay: function(v) { return v; },                  dec: 0, step: 50 },
    'masl':   { label: 'masl',   toDisplay: function(v) { return v; },                  fromDisplay: function(v) { return v; },                  dec: 0, step: 50 },
    'ft':     { label: 'ft',     toDisplay: function(v) { return v * 3.28084; },        fromDisplay: function(v) { return v / 3.28084; },        dec: 0, step: 100 },
    '% TDS':  { label: '% TDS',  toDisplay: function(v) { return v; },                  fromDisplay: function(v) { return v; },                  dec: 2, step: 0.05 },
    'Brix':   { label: '°Bx',    toDisplay: function(v) { return v / 0.85; },           fromDisplay: function(v) { return v * 0.85; },           dec: 2, step: 0.05 }
  };

  function normalizeUnits(unitStr, unitsList, decimals, baseStep) {
    const baseKey = unitStr || '';
    const dStep = typeof baseStep === 'number' && baseStep > 0 ? baseStep : 1;
    if (!Array.isArray(unitsList) || !unitsList.length) {
      return [{
        key: baseKey,
        label: baseKey,
        toDisplay: function(v) { return v; },
        fromDisplay: function(v) { return v; },
        dec: typeof decimals === 'number' ? decimals : 1,
        step: dStep,
        isBase: true
      }];
    }
    return unitsList.map(function(u, idx) {
      if (typeof u === 'string') {
        const b = BUILTIN_UNITS[u];
        const isBase = idx === 0 && (u === baseKey || (b && b.label === baseKey));
        if (b) return { key: u, label: b.label, toDisplay: b.toDisplay, fromDisplay: b.fromDisplay, dec: isBase ? (typeof decimals === 'number' ? decimals : b.dec) : b.dec, step: isBase ? dStep : b.step, isBase: isBase };
        return { key: u, label: u, toDisplay: function(v) { return v; }, fromDisplay: function(v) { return v; }, dec: typeof decimals === 'number' ? decimals : 1, step: dStep, isBase: idx === 0 };
      }
      return {
        key: u.key || u.label || '',
        label: u.label || u.key || '',
        toDisplay: u.toDisplay || function(v) { return v; },
        fromDisplay: u.fromDisplay || function(v) { return v; },
        dec: typeof u.dec === 'number' ? u.dec : (typeof decimals === 'number' ? decimals : 1),
        step: typeof u.step === 'number' && u.step > 0 ? u.step : dStep,
        isBase: !!u.isBase
      };
    });
  }

  function isOpen() {
    const host = $('keypad-host');
    return !!(host && host.classList.contains('is-open') && !host.hidden);
  }

  function close() {
    if (keyHandler && typeof window !== 'undefined') {
      window.removeEventListener('keydown', keyHandler, true);
      keyHandler = null;
    }
    const host = $('keypad-host');
    if (host) {
      host.classList.remove('is-open');
      host.hidden = true;
      host.textContent = '';
    }
    const shell = $('app-shell');
    if (shell) {
      const sheetEl = $('sheet');
      const sheetStillOpen = !!(sheetEl && sheetEl.classList.contains('is-open') && !sheetEl.hidden);
      shell.inert = prevAppInert || sheetStillOpen;
    }
    prevAppInert = false;
    const toFocus = prevFocusEl;
    prevFocusEl = null;
    if (toFocus && toFocus.isConnected && typeof toFocus.focus === 'function') {
      try { toFocus.focus({ preventScroll: true }); } catch (e) {}
    }
    if (typeof activeClose === 'function') {
      const fn = activeClose;
      activeClose = null;
      try { fn(); } catch (e) {}
    }
  }

  function open(cfg) {
    cfg = cfg || {};
    close();
    const host = $('keypad-host');
    if (!host) return;

    prevFocusEl = (typeof document !== 'undefined' && document.activeElement) ? document.activeElement : null;
    const shell = $('app-shell');
    prevAppInert = !!(shell && shell.inert);
    if (shell) shell.inert = true;

    const min = typeof cfg.min === 'number' ? cfg.min : 0;
    const max = typeof cfg.max === 'number' ? cfg.max : 9999;
    const step = typeof cfg.step === 'number' && cfg.step > 0 ? cfg.step : 1;
    const defaultDec = typeof cfg.decimals === 'number' ? cfg.decimals : (String(step).split('.')[1] || '').length;
    const unitDefs = normalizeUnits(cfg.unit || '', cfg.units, defaultDec, step);
    let unitIdx = 0;
    if (cfg.initialUnit) {
      const want = String(cfg.initialUnit).toLowerCase();
      const found = unitDefs.findIndex(function(u) {
        return String(u.key || '').toLowerCase() === want || String(u.label || '').toLowerCase() === want;
      });
      if (found >= 0) unitIdx = found;
    }
    const origBaseVal = _clamp(isFinite(+cfg.value) ? +cfg.value : min, min, max);
    let baseVal = origBaseVal;
    let buffer = '';
    let freshBuffer = true;
    activeClose = cfg.onClose || null;

    function fmtCurrent() {
      if (!freshBuffer && buffer !== '') return buffer;
      const u = unitDefs[unitIdx];
      const dv = u.toDisplay(baseVal);
      return dv.toFixed(u.dec);
    }

    function syncBufferToBase() {
      if (freshBuffer || buffer === '' || buffer === '.') return;
      const parsed = parseFloat(buffer);
      if (isFinite(parsed)) {
        baseVal = _clamp(unitDefs[unitIdx].fromDisplay(parsed), min, max);
      }
    }

    function activeStepLabel() {
      const u = unitDefs[unitIdx];
      const s = u.step > 0 ? u.step : step;
      const sDec = (String(s).split('.')[1] || '').length;
      return s < 1 ? s.toFixed(Math.min(2, sDec)) : String(s);
    }

    const valSpan = h('span', { class: 'bt-keypad-val', text: fmtCurrent() });
    const unitSpan = h('span', { class: 'mono', style: 'font-size:1rem;color:var(--ink-muted);font-weight:700', text: unitDefs[unitIdx].label });
    const rangeHint = h('span', { class: 'mono', style: 'font-size:0.75rem;color:var(--ink-muted)' });
    let decStepBtn = null;
    let incStepBtn = null;

    function paintDisplay() {
      const u = unitDefs[unitIdx];
      valSpan.textContent = fmtCurrent();
      unitSpan.textContent = u.label;
      const dMin = Math.min(u.toDisplay(min), u.toDisplay(max));
      const dMax = Math.max(u.toDisplay(min), u.toDisplay(max));
      rangeHint.textContent = dMin.toFixed(u.dec) + ' – ' + dMax.toFixed(u.dec) + ' ' + u.label;
      const sTxt = activeStepLabel();
      if (decStepBtn) {
        decStepBtn.textContent = '−' + sTxt;
        decStepBtn.setAttribute('aria-label', 'Decrease by ' + sTxt + (u.label ? ' ' + u.label : ''));
      }
      if (incStepBtn) {
        incStepBtn.textContent = '+' + sTxt;
        incStepBtn.setAttribute('aria-label', 'Increase by ' + sTxt + (u.label ? ' ' + u.label : ''));
      }
    }

    function pushDigit(ch) {
      _hapticTick();
      if (freshBuffer) {
        buffer = ch === '.' ? '0.' : ch;
        freshBuffer = false;
      } else {
        if (ch === '.' && buffer.indexOf('.') >= 0) return;
        if (buffer.length >= 8) return;
        buffer = (buffer === '0' && ch !== '.') ? ch : (buffer + ch);
      }
      paintDisplay();
    }

    function backspace() {
      _hapticTick();
      if (freshBuffer) {
        buffer = fmtCurrent();
        freshBuffer = false;
      }
      buffer = buffer.slice(0, -1);
      if (!buffer) {
        freshBuffer = true;
      }
      paintDisplay();
    }

    function stepBy(delta) {
      syncBufferToBase();
      freshBuffer = true;
      buffer = '';
      const u = unitDefs[unitIdx];
      const dStep = u.step > 0 ? u.step : step;
      if (u.isBase || unitDefs.length === 1) {
        baseVal = _quantize(baseVal + delta * dStep, step, min, max);
      } else {
        const curDisp = u.toDisplay(baseVal);
        const nextDisp = Math.round((curDisp + delta * dStep) / dStep) * dStep;
        baseVal = _clamp(u.fromDisplay(nextDisp), min, max);
      }
      _hapticTick();
      paintDisplay();
      if (typeof cfg.onInput === 'function') cfg.onInput(baseVal);
    }

    function commit() {
      syncBufferToBase();
      const u = unitDefs[unitIdx];
      const finalVal = (u.isBase || unitDefs.length === 1)
        ? _quantize(baseVal, step, min, max)
        : _clamp(Math.round(baseVal * 1000) / 1000, min, max);
      _hapticSnap();
      if (typeof cfg.onCommit === 'function') cfg.onCommit(finalVal, unitDefs[unitIdx].key);
      close();
    }

    const unitsBar = unitDefs.length > 1
      ? h('div', { class: 'bt-keypad-units', role: 'group', 'aria-label': 'Unit selector' },
          unitDefs.map(function(u, idx) {
            return h('button', {
              type: 'button',
              class: 'bt-chip',
              'aria-pressed': String(idx === unitIdx),
              text: u.label,
              onclick: function() {
                syncBufferToBase();
                unitIdx = idx;
                freshBuffer = true;
                buffer = '';
                _hapticTick();
                const all = unitsBar.querySelectorAll('button');
                for (let k = 0; k < all.length; k++) all[k].setAttribute('aria-pressed', String(k === unitIdx));
                paintDisplay();
              }
            });
          })
        )
      : null;

    function keyBtn(label, cls, onClick, ariaLbl) {
      return h('button', {
        type: 'button',
        class: 'bt-keypad-key' + (cls ? ' ' + cls : ''),
        'aria-label': ariaLbl || String(label),
        onclick: onClick
      }, label);
    }

    const stepTxt = activeStepLabel();
    decStepBtn = keyBtn('−' + stepTxt, 'is-step', function() { stepBy(-1); }, 'Decrease by ' + stepTxt);
    incStepBtn = keyBtn('+' + stepTxt, 'is-step', function() { stepBy(1); }, 'Increase by ' + stepTxt);
    const doneBtn = keyBtn('Done', 'is-commit', commit);

    const grid = h('div', { class: 'bt-keypad-grid' },
      keyBtn('7', '', function() { pushDigit('7'); }),
      keyBtn('8', '', function() { pushDigit('8'); }),
      keyBtn('9', '', function() { pushDigit('9'); }),
      decStepBtn,

      keyBtn('4', '', function() { pushDigit('4'); }),
      keyBtn('5', '', function() { pushDigit('5'); }),
      keyBtn('6', '', function() { pushDigit('6'); }),
      incStepBtn,

      keyBtn('1', '', function() { pushDigit('1'); }),
      keyBtn('2', '', function() { pushDigit('2'); }),
      keyBtn('3', '', function() { pushDigit('3'); }),
      keyBtn(cfg.recValue != null ? 'Reset' : 'Clear', 'is-step', function() {
        _hapticTick();
        freshBuffer = true;
        buffer = '';
        if (cfg.recValue != null && isFinite(+cfg.recValue)) baseVal = _clamp(+cfg.recValue, min, max);
        else baseVal = origBaseVal;
        paintDisplay();
      }, cfg.recValue != null ? 'Reset to recommended value' : 'Clear input to original value'),

      keyBtn('.', '', function() { pushDigit('.'); }),
      keyBtn('0', '', function() { pushDigit('0'); }),
      keyBtn(BTIcons.el('backspace', { size: 20 }), '', backspace, 'Backspace'),
      doneBtn
    );

    const closeBtn = h('button', {
      type: 'button',
      class: 'bt-icon-btn',
      'aria-label': 'Close keypad',
      onclick: close
    }, BTIcons.el('close-x', { size: 18 }));

    const sheet = h('div', {
      class: 'bt-keypad-sheet',
      role: 'dialog',
      'aria-modal': 'true',
      tabindex: '-1',
      'aria-label': (cfg.label || 'Value') + ' numeric keypad'
    },
      h('div', { class: 'bt-keypad-top' },
        h('strong', { text: cfg.label || 'Set Value' }),
        rangeHint,
        closeBtn
      ),
      h('div', { class: 'bt-keypad-display' }, valSpan, unitSpan),
      unitsBar,
      grid
    );

    paintDisplay();
    host.appendChild(h('div', { class: 'bt-keypad-backdrop', onclick: close }));
    host.appendChild(sheet);
    host.hidden = false;
    host.classList.add('is-open');

    try { doneBtn.focus({ preventScroll: true }); } catch (e) {
      try { sheet.focus({ preventScroll: true }); } catch (e2) {}
    }

    if (typeof window !== 'undefined') {
      keyHandler = function(e) {
        if (e.key === 'Tab') {
          const focusables = sheet.querySelectorAll('button:not([disabled]), [tabindex]:not([tabindex="-1"])');
          if (focusables.length) {
            const first = focusables[0];
            const last = focusables[focusables.length - 1];
            if (e.shiftKey && (document.activeElement === first || !sheet.contains(document.activeElement))) {
              e.preventDefault();
              last.focus();
            } else if (!e.shiftKey && (document.activeElement === last || !sheet.contains(document.activeElement))) {
              e.preventDefault();
              first.focus();
            }
          }
          return;
        }
        if (e.key >= '0' && e.key <= '9') { e.preventDefault(); pushDigit(e.key); }
        else if (e.key === '.') { e.preventDefault(); pushDigit('.'); }
        else if (e.key === 'Backspace') { e.preventDefault(); backspace(); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); stepBy(1); }
        else if (e.key === 'ArrowDown') { e.preventDefault(); stepBy(-1); }
        else if (e.key === 'Enter') { e.preventDefault(); commit(); }
        else if (e.key === 'Escape') { e.preventDefault(); close(); }
      };
      window.addEventListener('keydown', keyHandler, true);
    }
  }

  return { open, close, isOpen };
})();

/* ==================== 2. BTNumberStepper (Clean Native Input + +/- Steppers) ==================== */
function BTNumberStepper(cfg) {
  cfg = cfg || {};
  const min = typeof cfg.min === 'number' ? cfg.min : 0;
  const max = typeof cfg.max === 'number' ? cfg.max : 9999;
  const step = typeof cfg.step === 'number' && cfg.step > 0 ? cfg.step : 1;
  const dec = typeof cfg.decimals === 'number' ? cfg.decimals : (String(step).split('.')[1] || '').length;
  let val = _quantize(isFinite(+cfg.value) ? +cfg.value : min, step, min, max);
  const inp = h('input', {
    type: 'number',
    class: 'bt-stepper-input',
    min: String(min),
    max: String(max),
    step: String(step),
    value: val.toFixed(dec),
    'aria-label': cfg.label || 'Value',
    onchange: function() {
      const parsed = parseFloat(inp.value);
      if (isFinite(parsed)) {
        val = _quantize(parsed, step, min, max);
        inp.value = val.toFixed(dec);
        if (typeof cfg.onChange === 'function') cfg.onChange(val);
      }
    }
  });
  function nudge(dir) {
    _hapticTick();
    val = _quantize(val + dir * step, step, min, max);
    inp.value = val.toFixed(dec);
    if (typeof cfg.onChange === 'function') cfg.onChange(val);
  }
  const wrap = h('div', { class: 'bt-stepper-row' },
    h('button', { type: 'button', class: 'bt-stepper-btn', 'aria-label': 'Decrease ' + (cfg.label || 'value'), onclick: function() { nudge(-1); } }, '-'),
    inp,
    h('button', { type: 'button', class: 'bt-stepper-btn', 'aria-label': 'Increase ' + (cfg.label || 'value'), onclick: function() { nudge(1); } }, '+'),
    cfg.unit ? h('span', { class: 'mono', style: 'font-size:0.85rem;color:var(--ink-muted)', text: cfg.unit }) : null
  );
  wrap.getValue = function() { return val; };
  wrap.setValue = function(v) { val = _quantize(+v || min, step, min, max); inp.value = val.toFixed(dec); };
  return wrap;
}

/* ==================== 9. BTGoldenSipClock (270 deg Horological Thermal Chronograph) ==================== */
function _horoPolar(cx, cy, rad, deg) {
  const a = (deg * Math.PI) / 180;
  return [+(cx + rad * Math.cos(a)).toFixed(2), +(cy + rad * Math.sin(a)).toFixed(2)];
}

function _horoArc(cx, cy, rad, d0, d1) {
  if (Math.abs(d1 - d0) < 0.05) return '';
  const p0 = _horoPolar(cx, cy, rad, d0);
  const p1 = _horoPolar(cx, cy, rad, d1);
  const large = Math.abs(d1 - d0) > 180 ? 1 : 0;
  const sweep = d1 >= d0 ? 1 : 0;
  return 'M ' + p0[0] + ' ' + p0[1] + ' A ' + rad + ' ' + rad + ' 0 ' + large + ' ' + sweep + ' ' + p1[0] + ' ' + p1[1];
}

function _fmtMmSs(sec) {
  const s = Math.max(0, Math.round(+sec || 0));
  const mm = Math.floor(s / 60);
  const ss = s % 60;
  return (mm < 10 ? '0' + mm : String(mm)) + ':' + (ss < 10 ? '0' + ss : String(ss));
}

function _evalGoldenSipForTemp(tempC, secsHint) {
  const tc = _clamp(isFinite(+tempC) ? +tempC : 74.0, 36.0, 88.0);
  const tf = Math.round((tc * 9) / 5 + 32);
  const isSci = (typeof BTScienceLens !== 'undefined' && BTScienceLens && typeof BTScienceLens.level === 'function')
    ? (BTScienceLens.level() === 'scientist')
    : false;

  let zone = 'clarity';
  let kicker = 'CLARITY & FRUIT PEAK';
  let title = 'Clarity & Fruit Peak (42–54 °C) — Bright Fruit & Florals Open';
  let sub = 'Crisp fruit brightness and delicate floral notes shine clearly as the cup cools toward warm tea temperature.';
  let liquidColor = '#A85626';

  if (tc > 62.5) {
    zone = 'hot';
    kicker = tc >= 66 ? 'TOO HOT · COOLING DOWN' : 'ALMOST AT 60 °C SWEET SIP';
    title = tc >= 66
      ? 'Hot Cup (>65 °C) — Heat Masks Natural Sweetness'
      : 'Almost Ready (63–65 °C) — Sweet Sip Opening Soon';
    sub = isSci
      ? 'Above 65 °C thermal TRPV1 nociceptors mute sweet perception. Let cool into 62–55 °C while enjoying rising aroma.'
      : 'Above 65 °C heat masks sweetness and emphasizes bitterness — let cool to 62–55 °C (144–131 °F) for peak flavor.';
    liquidColor = '#7D2818';
  } else if (tc >= 54.5) {
    zone = 'golden';
    kicker = '60 °C SWEET SIP READY!';
    title = '60 °C Sweet Sip Window (55–62 °C · 131–144 °F)';
    sub = isSci
      ? 'TRPM5 sweet-taste channels unlock peak caramel & retronasal sweetness right now!'
      : 'Natural caramel & fruit sweetness peak right now — take a slow, full sip!';
    liquidColor = '#B86220';
  } else if (tc < 42.0) {
    zone = 'cool';
    kicker = 'COOL FINISH CHECK';
    title = 'Room-Warm Finish Check (<42 °C)';
    sub = 'Any hidden roast harshness or dryness shows clearly as the cup finishes cooling.';
    liquidColor = '#8F4C24';
  }

  const estSecs = secsHint != null && isFinite(+secsHint)
    ? Math.max(0, Math.round(+secsHint))
    : (tc > 60.5 ? Math.round((tc - 60.5) * 14) : 0);

  return {
    tempC: +tc.toFixed(1),
    tempF: tf,
    zone: zone,
    inGoldenSip: zone === 'golden',
    kicker: kicker,
    title: title,
    sub: sub,
    liquidColor: liquidColor,
    secsToGolden: estSecs
  };
}

function BTGoldenSipClock(cfg) {
  cfg = cfg || {};
  const uid = _tUid('bt_gsc');
  const CX = 160, CY = 146;
  const START_DEG = 135, SPAN_DEG = 270; /* 135 deg (84 C) -> 405 deg (38 C) */
  const T_MAX = 84.0, T_MIN = 38.0;
  const T_AMB = isFinite(+cfg.ambientTempC) ? +cfg.ambientTempC : 22.0;
  let kCoolPerSec = (isFinite(+cfg.kPerSec) && +cfg.kPerSec > 0) ? +cfg.kPerSec : ((isFinite(+cfg.kMin) && +cfg.kMin > 0) ? (+cfg.kMin / 60) : 0.0022);

  const startTempDefault = isFinite(+cfg.tempC) ? +cfg.tempC : 76.0;
  let liveState = {
    tempC: startTempDefault,
    secsToGolden: cfg.secsToGolden != null ? +cfg.secsToGolden : (cfg.etaSec != null ? +cfg.etaSec : null),
    countdownMmSs: cfg.countdownMmSs || '',
    zoneLabel: cfg.zoneLabel || '',
    stageDetail: cfg.stageDetail || '',
    lidTip: cfg.lidTip || '',
    vesselLabel: cfg.vesselLabel || ''
  };
  let scrubTempC = null;
  let clockRunning = cfg.autoStart !== false;
  let internalOriginMs = Date.now();
  let internalStartTempC = startTempDefault;
  let lastExternalUpdateMs = 0;

  function degForTemp(tC) {
    const u = _clamp((T_MAX - tC) / (T_MAX - T_MIN), 0, 1);
    return START_DEG + u * SPAN_DEG;
  }

  function tempForDeg(degNorm) {
    const u = _clamp((degNorm - START_DEG) / SPAN_DEG, 0, 1);
    return +(T_MAX - u * (T_MAX - T_MIN)).toFixed(1);
  }

  const defs = h('defs', null,
    h('linearGradient', { id: uid + '_hot', x1: '0', y1: '1', x2: '1', y2: '0' },
      h('stop', { offset: '0%', 'stop-color': '#C63527' }),
      h('stop', { offset: '100%', 'stop-color': '#E5892E' })
    ),
    h('linearGradient', { id: uid + '_gold', x1: '0', y1: '0', x2: '1', y2: '0' },
      h('stop', { offset: '0%', 'stop-color': '#F0B436' }),
      h('stop', { offset: '55%', 'stop-color': '#32B679' }),
      h('stop', { offset: '100%', 'stop-color': '#1F9E65' })
    ),
    h('linearGradient', { id: uid + '_clar', x1: '0', y1: '0', x2: '1', y2: '1' },
      h('stop', { offset: '0%', 'stop-color': '#26A669' }),
      h('stop', { offset: '100%', 'stop-color': '#2B83B8' })
    ),
    h('radialGradient', { id: uid + '_plate', cx: '0.5', cy: '0.46', r: '0.54' },
      h('stop', { offset: '0%', 'stop-color': 'var(--surface)' }),
      h('stop', { offset: '100%', 'stop-color': 'var(--well)' })
    )
  );

  /* 60 Precision Bezel Ticks + 12 Major Copper Intervals */
  const bezelTicks = h('g', { 'aria-hidden': 'true' });
  for (let i = 0; i <= 60; i++) {
    const deg = START_DEG + (i / 60) * SPAN_DEG;
    const isMajor = i % 5 === 0;
    const p1 = _horoPolar(CX, CY, isMajor ? 120 : 125.5, deg);
    const p2 = _horoPolar(CX, CY, 131.5, deg);
    bezelTicks.appendChild(h('line', {
      x1: p1[0], y1: p1[1], x2: p2[0], y2: p2[1],
      stroke: isMajor ? 'var(--accent)' : 'var(--edge)',
      'stroke-width': isMajor ? 2.2 : 1.05,
      'stroke-linecap': 'round',
      opacity: isMajor ? '0.95' : '0.52'
    }));
  }

  /* Perimeter Calibration Numerals (°C) */
  [84, 74, 65, 62, 55, 48, 40].forEach(function(tMark) {
    const pt = _horoPolar(CX, CY, 142.5, degForTemp(tMark));
    const isGoldMark = tMark === 62 || tMark === 55;
    bezelTicks.appendChild(h('text', {
      x: pt[0],
      y: +(pt[1] + 3).toFixed(1),
      'text-anchor': 'middle',
      fill: isGoldMark ? 'var(--good)' : 'var(--ink-muted)',
      'font-size': isGoldMark ? 9.2 : 8.4,
      'font-weight': isGoldMark ? 800 : 600,
      text: tMark + '°'
    }));
  });

  /* Sculpted Multi-Stop Thermal Arcs (r = 109) */
  const R_ARC = 109;
  const d84 = degForTemp(84), d65 = degForTemp(65), d62 = degForTemp(62), d55 = degForTemp(55), d42 = degForTemp(42), d38 = degForTemp(38);
  const zoneArcs = h('g', { 'aria-hidden': 'true' },
    h('path', { d: _horoArc(CX, CY, R_ARC, d84, d38), fill: 'none', stroke: 'var(--track)', 'stroke-width': 10, 'stroke-linecap': 'round' }),
    /* 84 -> 65 C: Amber-Ruby Aroma Only */
    h('path', { d: _horoArc(CX, CY, R_ARC, d84, d65), fill: 'none', stroke: 'url(#' + uid + '_hot)', 'stroke-width': 9.5, 'stroke-linecap': 'round' }),
    /* 65 -> 62 C: Warm Gold Bridge */
    h('path', { d: _horoArc(CX, CY, R_ARC, d65, d62), fill: 'none', stroke: '#E8A338', 'stroke-width': 9.5 }),
    /* 62 -> 55 C: Highlighted Glowing Emerald-Gold GOLDEN SIP Sweet Zone */
    h('path', { class: 'bt-gs-sweet-halo', d: _horoArc(CX, CY, R_ARC, d62, d55), fill: 'none', stroke: '#26A669', 'stroke-width': 20, 'stroke-linecap': 'round' }),
    h('path', { d: _horoArc(CX, CY, R_ARC, d62, d55), fill: 'none', stroke: 'url(#' + uid + '_gold)', 'stroke-width': 13, 'stroke-linecap': 'round' }),
    /* 55 -> 42 C: Teal Clarity Peak */
    h('path', { d: _horoArc(CX, CY, R_ARC, d55, d42), fill: 'none', stroke: 'url(#' + uid + '_clar)', 'stroke-width': 9.5 }),
    /* 42 -> 38 C: Cool Tail */
    h('path', { d: _horoArc(CX, CY, R_ARC, d42, d38), fill: 'none', stroke: '#4A7B9D', 'stroke-width': 9.5, 'stroke-linecap': 'round' }),
    /* Crown Label for 60 C Sweet Sip Window */
    h('text', {
      x: _horoPolar(CX, CY, 91, (d62 + d55) / 2)[0],
      y: _horoPolar(CX, CY, 91, (d62 + d55) / 2)[1],
      'text-anchor': 'middle',
      fill: 'var(--good)',
      'font-size': 7.5,
      'font-weight': 800,
      'letter-spacing': '0.05em',
      text: '60°C SWEET SIP'
    })
  );

  /* Gliding Comet Trail + Counterweighted Horological Needle */
  const cometWake = h('path', {
    d: '',
    fill: 'none',
    stroke: 'var(--accent)',
    'stroke-width': 5,
    'stroke-linecap': 'round',
    opacity: '0.45'
  });

  const needleGroup = h('g', { transform: 'rotate(200 ' + CX + ' ' + CY + ')' },
    h('line', { x1: CX - 16, y1: CY, x2: CX + 105, y2: CY, stroke: 'var(--accent)', 'stroke-width': 2.5, 'stroke-linecap': 'round' }),
    h('circle', { cx: CX - 14, cy: CY, r: 3.5, fill: 'var(--accent)' }),
    h('circle', { cx: CX + 109, cy: CY, r: 7.5, fill: 'var(--accent)', opacity: '0.24' }),
    h('circle', { cx: CX + 109, cy: CY, r: 4.5, fill: '#FFFDF9', stroke: 'var(--accent)', 'stroke-width': 2.4 })
  );

  /* Center Medallion & Animated Steaming Porcelain Cup Cutaway */
  const liquidPath = h('path', {
    d: 'M 139 140 Q 160 143.5 181 140 L 178.5 159 C 177.2 164.5 169.5 168 160 168 C 150.5 168 142.8 164.5 141.5 159 Z',
    fill: '#9C451C'
  });

  const wisp1 = h('path', {
    class: 'bt-gs-steam-anim is-w1',
    d: 'M 150 130 C 147 122 153 116 150 107',
    fill: 'none',
    stroke: 'var(--accent)',
    'stroke-width': 2,
    'stroke-linecap': 'round'
  });
  const wisp2 = h('path', {
    class: 'bt-gs-steam-anim is-w2',
    d: 'M 160 128 C 157 118 164 112 160 101',
    fill: 'none',
    stroke: 'var(--gold)',
    'stroke-width': 2.2,
    'stroke-linecap': 'round'
  });
  const wisp3 = h('path', {
    class: 'bt-gs-steam-anim is-w3',
    d: 'M 170 130 C 167 122 173 116 170 107',
    fill: 'none',
    stroke: 'var(--accent)',
    'stroke-width': 2,
    'stroke-linecap': 'round'
  });

  const centerCupCutaway = h('g', { 'aria-hidden': 'true' },
    h('circle', { cx: CX, cy: CY, r: 66, fill: 'url(#' + uid + '_plate)', stroke: 'var(--line)', 'stroke-width': 1.2 }),
    h('circle', { cx: CX, cy: CY, r: 60, fill: 'none', stroke: 'var(--line-soft)', 'stroke-width': 1, 'stroke-dasharray': '2 3' }),
    wisp1, wisp2, wisp3,
    /* Porcelain Cup Handle & Cutaway Body */
    h('path', { d: 'M 183 139 C 194 139 194 156 182 156', fill: 'none', stroke: 'var(--ink)', 'stroke-width': 2.4, 'stroke-linecap': 'round' }),
    h('path', {
      d: 'M 135 133 L 139 161 C 140.5 167.5 148.5 171.5 160 171.5 C 171.5 171.5 179.5 167.5 181 161 L 185 133 Z',
      fill: 'var(--surface)',
      stroke: 'var(--ink)',
      'stroke-width': 2.1,
      'stroke-linejoin': 'round'
    }),
    liquidPath,
    /* Crema Meniscus Highlight */
    h('path', { d: 'M 140 140 Q 160 143 180 140', fill: 'none', stroke: '#FAD398', 'stroke-width': 1.6, 'stroke-linecap': 'round' }),
    /* Saucer */
    h('line', { x1: 130, y1: 175.5, x2: 190, y2: 175.5, stroke: 'var(--edge)', 'stroke-width': 2.2, 'stroke-linecap': 'round' }),
    /* Center Pin Cap */
    h('circle', { cx: CX, cy: CY, r: 4.5, fill: 'var(--surface)', stroke: 'var(--accent)', 'stroke-width': 2 })
  );

  /* Tabular Sub-Register Window (6 o'clock Live Cooling Countdown Aperture) */
  const regMicroHeader = h('text', {
    x: CX, y: 202.5,
    'text-anchor': 'middle',
    fill: 'var(--ink-muted)',
    'font-size': 6.9,
    'font-weight': 800,
    'letter-spacing': '0.08em',
    text: 'COOLING TIMER'
  });
  const regCountdown = h('text', {
    x: CX, y: 219.5,
    'text-anchor': 'middle',
    fill: 'var(--ink)',
    'font-family': 'var(--font-mono)',
    'font-size': 17.5,
    'font-weight': 800,
    text: '02:00'
  });
  const regTempText = h('text', {
    x: CX, y: 235.5,
    'text-anchor': 'middle',
    fill: 'var(--ink-secondary)',
    'font-family': 'var(--font-mono)',
    'font-size': 10.6,
    'font-weight': 700,
    text: '76.0 °C · 169 °F'
  });
  const regZoneKicker = h('text', {
    x: CX, y: 260,
    'text-anchor': 'middle',
    fill: 'var(--accent)',
    'font-size': 9.0,
    'font-weight': 800,
    'letter-spacing': '0.06em',
    text: 'TOO HOT · COOLING DOWN'
  });

  const subRegister = h('g', null,
    h('rect', { x: 86, y: 192, width: 148, height: 50, rx: 10, fill: 'var(--surface)', stroke: 'var(--line)', 'stroke-width': 1.3 }),
    regMicroHeader,
    regCountdown,
    regTempText,
    regZoneKicker
  );

  const svgEl = h('svg', {
    class: 'bt-gs-svg',
    viewBox: '0 0 320 274',
    role: 'slider',
    tabindex: '0',
    'aria-label': 'Cup Cooling Countdown Timer: counts down live toward 60 degrees Celsius Peak Sweetness; drag bezel to preview temperatures',
    'aria-valuemin': T_MIN,
    'aria-valuemax': T_MAX
  },
    defs,
    bezelTicks,
    zoneArcs,
    cometWake,
    centerCupCutaway,
    needleGroup,
    subRegister
  );

  const stageTitleEl = h('div', { class: 'bt-gs-stage-title' });
  const stageSubEl = h('div', { class: 'bt-gs-stage-sub' });
  const lidAlertEl = h('div', { class: 'bt-r2-temp-bar is-warm', hidden: true });

  /* Live ~78 C Hot -> 60 C Sweet Sip Thermometer Readout Strip */
  const thermoNowEl = h('span', { class: 'mono', style: 'color:var(--ink);font-weight:800', text: '~76 °C Hot' });
  const thermoDotEl = h('span', { class: 'bt-gs-thermo-dot', style: 'left:18%' });
  const thermoGoalEl = h('span', { class: 'mono', style: 'color:var(--good);font-weight:800', text: '\u2192 60 °C Sweet Sip' });
  const thermoStripEl = h('div', { class: 'bt-gs-thermo-bar', 'aria-label': 'Cup cooling thermometer progress' },
    thermoNowEl,
    h('span', { class: 'bt-gs-thermo-track', 'aria-hidden': 'true' }, thermoDotEl),
    thermoGoalEl
  );

  /* Subtle Sweet Sip Badge (respects <= 1 Beanjamin per viewport rule!) */
  const zenBadge = h('span', { class: 'bt-gs-zen-badge', hidden: true, title: '60 °C Sweet Sip Ready!' });
  if (!cfg.hideZenMascot && typeof Beanjamin !== 'undefined' && Beanjamin && typeof Beanjamin.svg === 'function') {
    zenBadge.innerHTML = Beanjamin.svg('zen', { view: 'avatar', anim: true, label: 'Beanjamin Zen Sweet Sip' });
  } else {
    zenBadge.appendChild(BTIcons.el('spark-star', { size: 22 }));
  }

  const resetScrubBtn = h('button', {
    type: 'button',
    class: 'bt-chip',
    hidden: true,
    text: 'Back to Live Countdown',
    onclick: function() {
      scrubTempC = null;
      _hapticSnap();
      paint();
    }
  });

  const pauseCoolingBtnIco = h('span', { style: 'display:inline-flex;align-items:center' }, BTIcons.el(clockRunning ? 'pause' : 'play', { size: 13 }));
  const pauseCoolingBtnText = h('span', { text: clockRunning ? 'Pause' : 'Start' });
  function syncPauseBtnUi() {
    pauseCoolingBtnIco.textContent = '';
    pauseCoolingBtnIco.appendChild(BTIcons.el(clockRunning ? 'pause' : 'play', { size: 13 }));
    pauseCoolingBtnText.textContent = clockRunning ? 'Pause' : 'Resume';
  }
  const pauseCoolingBtn = h('button', {
    type: 'button',
    class: 'bt-chip',
    style: 'min-height:36px;padding:4px 11px;font-size:12px',
    onclick: function() {
      clockRunning = !clockRunning;
      if (clockRunning) {
        internalOriginMs = Date.now();
        internalStartTempC = liveState.tempC > 40 ? liveState.tempC : 78.0;
        ensureInternalTicker();
      }
      syncPauseBtnUi();
      _hapticTick();
      paint();
    }
  }, pauseCoolingBtnIco, pauseCoolingBtnText);

  const startResetBtn = h('button', {
    type: 'button',
    class: 'bt-chip is-on',
    style: 'min-height:36px;padding:4px 12px;font-size:12px',
    onclick: function() {
      scrubTempC = null;
      clockRunning = true;
      internalStartTempC = isFinite(+cfg.resetTempC) ? +cfg.resetTempC : 78.0;
      internalOriginMs = Date.now();
      liveState.tempC = internalStartTempC;
      liveState.secsToGolden = Math.max(10, Math.round(Math.log(Math.max(1.01, (internalStartTempC - T_AMB) / (60.5 - T_AMB))) / Math.max(0.0001, kCoolPerSec)));
      liveState.countdownMmSs = _fmtMmSs(liveState.secsToGolden);
      liveState.zoneLabel = '';
      liveState.stageDetail = '';
      syncPauseBtnUi();
      _hapticSnap();
      if (typeof cfg.onReset === 'function') {
        try { cfg.onReset(); } catch (e) {}
      }
      ensureInternalTicker();
      paint();
    }
  }, BTIcons.el('rotate-ccw', { size: 13 }), h('span', { text: 'Start / Reset Cooling Clock' }));

  const gsExplainer = BTExplainerPill({
    title: 'Cup Cooling Countdown Timer (60 °C Sweet Sip)',
    what: 'Counts down in real time from freshly brewed (~78 °C / 172 °F) into the 62–55 °C (144–131 °F) Sweet Sip window where natural sweetness opens up.',
    how: 'Tap Start / Reset Cooling Clock right after pouring, or drag around the dial ring to preview how flavor changes as your coffee cools.',
    tip: 'Insulated travel mugs trap >65 °C heat for 20+ min — pop the lid off right after brewing to reach 60 °C 3× faster!'
  });

  const root = h('div', { class: 'bt-gs-clock', 'data-bt-cooling-clock': '1' },
    h('div', { class: 'bt-control-topbar' },
      h('div', { style: 'display:flex;align-items:center;gap:8px;font-weight:700;font-size:0.92rem' },
        BTIcons.el('thermometer', { size: 18 }),
        h('span', { text: cfg.title || 'Cup Cooling Timer · Sweetest at 60 °C (140 °F)' })
      ),
      h('div', { style: 'display:flex;align-items:center;gap:6px;flex-wrap:wrap' }, resetScrubBtn, gsExplainer.btn)
    ),
    gsExplainer.panel,
    thermoStripEl,
    h('div', { class: 'bt-gs-dial-stage' }, svgEl),
    h('div', { class: 'bt-gs-ctrl-row' }, startResetBtn, pauseCoolingBtn),
    h('div', { class: 'bt-gs-subdeck' },
      zenBadge,
      h('div', { class: 'bt-gs-stage-copy' }, stageTitleEl, stageSubEl)
    ),
    lidAlertEl
  );

  /* Self-disposing 1-second live Newton cooling ticker when standalone or manually reset */
  let internalTickId = 0;
  function stepInternalNewton() {
    if (typeof document === 'undefined') return;
    if (root.parentNode == null || root.isConnected === false) {
      if (internalTickId) { clearInterval(internalTickId); internalTickId = 0; }
      return;
    }
    if (!clockRunning || scrubTempC != null) return;
    const now = Date.now();
    if ((now - lastExternalUpdateMs) < 1600) return;

    const dtSec = Math.max(0, (now - internalOriginMs) / 1000);
    const nextT = T_AMB + (internalStartTempC - T_AMB) * Math.exp(-kCoolPerSec * dtSec);
    liveState.tempC = +_clamp(nextT, T_MIN, T_MAX).toFixed(1);
    if (liveState.tempC > 60.5) {
      liveState.secsToGolden = Math.max(0, Math.round(Math.log(Math.max(1.01, (liveState.tempC - T_AMB) / (60.5 - T_AMB))) / Math.max(0.0001, kCoolPerSec)));
    } else {
      liveState.secsToGolden = 0;
    }
    liveState.countdownMmSs = _fmtMmSs(liveState.secsToGolden);
    paint();
  }

  function ensureInternalTicker() {
    if (internalTickId || typeof setInterval !== 'function') return;
    /* Guard headless/unit environments where document.body isn't ticking forever */
    internalTickId = setInterval(stepInternalNewton, 1000);
  }
  if (typeof window !== 'undefined' && typeof document !== 'undefined' && document.body) {
    ensureInternalTicker();
  }

  /* Cache last painted strings to ensure zero DOM thrash on 60fps/1Hz updates */
  let lastCountdownStr = '';
  let lastTempStr = '';
  let lastKickerStr = '';

  function paint() {
    const isScrub = scrubTempC != null;
    const effTemp = isScrub ? scrubTempC : liveState.tempC;
    const ev = _evalGoldenSipForTemp(effTemp, isScrub ? null : liveState.secsToGolden);
    const deg = degForTemp(ev.tempC);

    root.classList.toggle('is-golden', ev.inGoldenSip);
    root.classList.toggle('is-scrubbing', isScrub);
    resetScrubBtn.hidden = !isScrub;
    zenBadge.hidden = !ev.inGoldenSip;

    needleGroup.setAttribute('transform', 'rotate(' + deg.toFixed(2) + ' ' + CX + ' ' + CY + ')');
    cometWake.setAttribute('d', _horoArc(CX, CY, R_ARC, Math.max(START_DEG, deg - 24), deg));
    cometWake.setAttribute('stroke', ev.inGoldenSip ? 'var(--good)' : 'var(--accent)');
    liquidPath.setAttribute('fill', ev.liquidColor);

    /* Update ~78 C Hot -> 60 C Sweet Sip thermometer strip */
    const progPct = Math.round(_clamp((82 - ev.tempC) / (82 - 44), 0.03, 0.97) * 100);
    thermoDotEl.style.left = progPct + '%';
    thermoNowEl.textContent = '~' + Math.round(ev.tempC) + ' °C (' + ev.tempF + ' °F) ' + (ev.zone === 'hot' ? 'Hot' : (ev.inGoldenSip ? 'Sweet!' : 'Warm'));
    thermoGoalEl.textContent = ev.inGoldenSip ? 'At 60 °C Peak!' : '\u2192 60 °C Sweet Sip';

    /* Physically calm steam wisps as cup cools (84 C -> vigorous 0.92, 42 C -> gentle 0.10) */
    const steamAmt = _clamp((ev.tempC - 39) / 39, 0.08, 0.94);
    const sw = (1.1 + steamAmt * 1.25).toFixed(2);
    [wisp1, wisp2, wisp3].forEach(function(w, idx) {
      const factor = idx === 1 ? 1.0 : 0.82;
      w.setAttribute('opacity', (steamAmt * factor).toFixed(2));
      w.setAttribute('stroke-width', sw);
    });

    const mmSs = (!isScrub && liveState.countdownMmSs)
      ? liveState.countdownMmSs
      : _fmtMmSs(ev.secsToGolden);
    const nextCd = isScrub
      ? ('PREVIEW ' + ev.tempC.toFixed(1) + '°')
      : (ev.inGoldenSip ? '00:00 · SIP!' : (ev.secsToGolden > 0 ? mmSs : '60°C READY'));
    if (nextCd !== lastCountdownStr) {
      lastCountdownStr = nextCd;
      regCountdown.textContent = nextCd;
      regCountdown.setAttribute('fill', ev.inGoldenSip ? 'var(--good)' : 'var(--ink)');
    }

    const nextTmp = ev.tempC.toFixed(1) + ' °C · ' + ev.tempF + ' °F';
    if (nextTmp !== lastTempStr) {
      lastTempStr = nextTmp;
      regTempText.textContent = nextTmp;
    }

    const nextKick = isScrub ? ('PREVIEW · ' + ev.kicker) : (!clockRunning ? ('PAUSED · ' + ev.kicker) : ev.kicker);
    if (nextKick !== lastKickerStr) {
      lastKickerStr = nextKick;
      regZoneKicker.textContent = nextKick;
      regZoneKicker.setAttribute('fill', ev.inGoldenSip ? 'var(--good)' : (ev.zone === 'hot' ? 'var(--accent)' : 'var(--science)'));
    }

    stageTitleEl.textContent = (!isScrub && liveState.zoneLabel) ? liveState.zoneLabel : ev.title;
    stageSubEl.textContent = (!isScrub && liveState.stageDetail) ? liveState.stageDetail : ev.sub;

    if (liveState.lidTip) {
      lidAlertEl.hidden = false;
      lidAlertEl.textContent = liveState.lidTip;
    } else {
      lidAlertEl.hidden = true;
    }

    svgEl.setAttribute('aria-valuenow', String(ev.tempC));
    svgEl.setAttribute('aria-valuetext', ev.tempC.toFixed(1) + ' °C (' + ev.tempF + ' °F) — ' + ev.title);
  }

  function scrubAtClient(e) {
    const rect = svgEl.getBoundingClientRect();
    const sx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 320;
    const sy = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 274;
    let rawDeg = (Math.atan2(sy - CY, sx - CX) * 180) / Math.PI;
    if (rawDeg < 90) rawDeg += 360; /* Map [-180..90) into [180..450) continuous with [135..405] */
    if (rawDeg < 115 || rawDeg > 425) return;
    const clampedDeg = _clamp(rawDeg, START_DEG, START_DEG + SPAN_DEG);
    const nextT = tempForDeg(clampedDeg);
    const prevZone = _evalGoldenSipForTemp(scrubTempC != null ? scrubTempC : liveState.tempC).zone;
    const nextZone = _evalGoldenSipForTemp(nextT).zone;
    scrubTempC = nextT;
    if (prevZone !== nextZone) {
      if (nextZone === 'golden') _hapticSweetSpot(); else _hapticTick();
    }
    paint();
    if (typeof cfg.onScrub === 'function') cfg.onScrub(scrubTempC);
  }

  let scrubbing = false;
  svgEl.addEventListener('pointerdown', function(e) {
    if (e.button && e.button !== 0) return;
    scrubbing = true;
    try { svgEl.setPointerCapture(e.pointerId); } catch (err) {}
    scrubAtClient(e);
  });
  svgEl.addEventListener('pointermove', function(e) {
    if (scrubbing) scrubAtClient(e);
  });
  ['pointerup', 'pointercancel'].forEach(function(evName) {
    svgEl.addEventListener(evName, function() { scrubbing = false; });
  });

  svgEl.addEventListener('keydown', function(e) {
    const cur = scrubTempC != null ? scrubTempC : liveState.tempC;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault(); scrubTempC = _clamp(+(cur - 1.0).toFixed(1), T_MIN, T_MAX); _hapticTick(); paint();
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault(); scrubTempC = _clamp(+(cur + 1.0).toFixed(1), T_MIN, T_MAX); _hapticTick(); paint();
    } else if (e.key === 'Escape') {
      scrubTempC = null; paint();
    }
  });

  root.update = function(next) {
    if (!next || typeof next !== 'object') return;
    lastExternalUpdateMs = Date.now();
    if (next.kPerSec != null && isFinite(+next.kPerSec) && +next.kPerSec > 0) kCoolPerSec = +next.kPerSec;
    else if (next.kMin != null && isFinite(+next.kMin) && +next.kMin > 0) kCoolPerSec = +next.kMin / 60;
    if (!clockRunning && !next.force) {
      if (typeof next.lidTip === 'string') liveState.lidTip = next.lidTip;
      paint();
      return;
    }
    if (next.tempC != null && isFinite(+next.tempC)) {
      liveState.tempC = +next.tempC;
      internalStartTempC = +next.tempC;
      internalOriginMs = Date.now();
    }
    if (next.secsToGolden != null && isFinite(+next.secsToGolden)) liveState.secsToGolden = +next.secsToGolden;
    else if (next.secondsToGoldenSip != null && isFinite(+next.secondsToGoldenSip)) liveState.secsToGolden = +next.secondsToGoldenSip;
    else if (next.etaSec != null && isFinite(+next.etaSec)) liveState.secsToGolden = +next.etaSec;
    if (typeof next.countdownMmSs === 'string') liveState.countdownMmSs = next.countdownMmSs;
    if (typeof next.zoneLabel === 'string') liveState.zoneLabel = next.zoneLabel;
    else if (typeof next.stageLabel === 'string') liveState.zoneLabel = next.stageLabel;
    if (typeof next.stageDetail === 'string') liveState.stageDetail = next.stageDetail;
    if (typeof next.lidTip === 'string') liveState.lidTip = next.lidTip;
    paint();
  };
  root.resetClock = function(startTC) {
    scrubTempC = null;
    clockRunning = true;
    internalStartTempC = isFinite(+startTC) ? +startTC : 78.0;
    internalOriginMs = Date.now();
    liveState.tempC = internalStartTempC;
    liveState.secsToGolden = Math.max(10, Math.round(Math.log(Math.max(1.01, (internalStartTempC - T_AMB) / (60.5 - T_AMB))) / Math.max(0.0001, kCoolPerSec)));
    liveState.countdownMmSs = _fmtMmSs(liveState.secsToGolden);
    syncPauseBtnUi();
    ensureInternalTicker();
    paint();
  };
  root.clearScrub = function() { scrubTempC = null; paint(); };
  root.dispose = root.destroy = function() {
    clockRunning = false;
    if (internalTickId) {
      clearInterval(internalTickId);
      internalTickId = 0;
    }
  };
  root.getState = function() {
    const effT = scrubTempC != null ? scrubTempC : liveState.tempC;
    return Object.assign({ scrubbing: scrubTempC != null, running: clockRunning }, _evalGoldenSipForTemp(effT, liveState.secsToGolden));
  };

  paint();
  return root;
}

/* ==================== 10. BTChronoDial (Clean 60-Tick Dual-Comet Horological Chronograph — #173) ==================== */
function _cleanChronoLabel(raw, idx) {
  const s = String(raw || '').trim();
  const low = s.toLowerCase();
  if (!s || /sw[e]{2}t[\s-]+p[u]lse/i.test(s) || low === 'pulse 1') return 'Main Pour';
  if (low === 'pulse 2') return 'Final Pour';
  if (low === 'bloom') return 'Wet Grounds (Bloom)';
  return s || ('Step ' + (idx + 1));
}

function _normalizeChronoPhases(rawPhases, totalS, mode) {
  const tot = Math.max(5, +totalS || 180);
  const palette = ['#F5B041', '#E8844A', '#26A669', '#4BA3C7', '#B67856'];

  if (Array.isArray(rawPhases) && rawPhases.length > 0) {
    const out = [];
    for (let i = 0; i < rawPhases.length; i++) {
      const p = rawPhases[i] || {};
      const s0 = p.startS != null ? +p.startS : (p.t != null ? +p.t : (i / rawPhases.length) * tot);
      const nextP = rawPhases[i + 1];
      const s1 = p.endS != null ? +p.endS : (nextP && nextP.t != null ? +nextP.t : tot);
      out.push({
        label: _cleanChronoLabel(p.label || p.title, i),
        startS: Math.max(0, s0),
        endS: Math.max(s0 + 1, s1),
        waterG: p.waterG != null ? +p.waterG : null,
        color: p.color || palette[i % palette.length]
      });
    }
    return out;
  }

  if (mode === 'salami') {
    const third = tot / 3;
    return [
      { label: 'Glass #1 · Early Acids', startS: 0,         endS: third,     color: '#F5B041' },
      { label: 'Glass #2 · Mid Sugars',  startS: third,     endS: third * 2, color: '#E8844A' },
      { label: 'Glass #3 · Late Finish', startS: third * 2, endS: tot,       color: '#9C5C3E' }
    ];
  }
  if (mode === 'cupping') {
    return [
      { label: 'Fragrance & Steep',  startS: 0,   endS: Math.min(240, tot * 0.25), color: '#F5B041' },
      { label: '4:00 Break Crust',   startS: Math.min(240, tot * 0.25), endS: Math.min(480, tot * 0.5), color: '#E8844A' },
      { label: 'Round 1 · 70 °C',    startS: Math.min(480, tot * 0.5),  endS: Math.min(720, tot * 0.75), color: '#26A669' },
      { label: 'Golden Sip · 55 °C', startS: Math.min(720, tot * 0.75), endS: tot, color: '#4BA3C7' }
    ];
  }
  return [
    { label: 'Wet Grounds (Bloom)', startS: 0,          endS: tot * 0.24, color: '#F5B041' },
    { label: 'Main Pour',           startS: tot * 0.24, endS: tot * 0.54, color: '#E8844A' },
    { label: 'Final Pour',          startS: tot * 0.54, endS: tot * 0.78, color: '#26A669' },
    { label: 'Drawdown',            startS: tot * 0.78, endS: tot,        color: '#4BA3C7' }
  ];
}

function _compactChronoFlowLabel(raw) {
  const s = String(raw || '').trim();
  if (!s || s.length <= 15) return s;
  if (s.indexOf('·') >= 0) {
    const parts = s.split('·');
    const left = parts[0].trim();
    const right = (parts[1] || '').trim();
    if (/^(?:sim\s+)?0(?:\.0)?\s*g\/s$/i.test(left) && right) {
      if (/overtime/i.test(right) || /drain/i.test(right)) return '0.0 g/s · Drain';
      if (/stop/i.test(right) || /done/i.test(right)) return '0.0 g/s · Done';
      if (/bloom/i.test(right) || /rest/i.test(right)) return '0.0 g/s · Rest';
      return right.length <= 15 ? right : right.slice(0, 14).trim();
    }
    if (left.length <= 15) return left;
  }
  return s.slice(0, 15).trim();
}

function BTChronoDial(cfg) {
  cfg = cfg || {};
  const uid = _tUid('bt_chr');
  const CX = 160, CY = 160;
  const isCockpit = cfg.skin === 'cockpit' || cfg.theme === 'cockpit' || !!cfg.cockpit;
  const customSize = (typeof cfg.size === 'number' && cfg.size >= 128 && cfg.size <= 460) ? Math.round(cfg.size) : 0;
  const isCompact = !!cfg.compact || (customSize > 0 && customSize <= 264);
  const mode = String(cfg.mode || 'brew').toLowerCase(); /* 'brew' | 'salami' | 'cupping' */
  const showTenths = cfg.showTenths !== false;

  const initFlow = cfg.flowRateGs != null ? +cfg.flowRateGs : (cfg.flowGs != null ? +cfg.flowGs : 0);
  const initFlowLbl = typeof cfg.flowLabel === 'string' && cfg.flowLabel
    ? cfg.flowLabel
    : (typeof cfg.tachLabel === 'string' ? cfg.tachLabel : '');

  let st = {
    elapsedS: Math.max(0, +cfg.elapsedS || 0),
    totalTargetS: Math.max(5, +cfg.totalTargetS || +cfg.targetS || (mode === 'salami' ? 165 : (mode === 'cupping' ? 960 : 180))),
    liveWeightG: cfg.liveWeightG != null ? +cfg.liveWeightG : null,
    targetWaterG: Math.max(10, +cfg.targetWaterG || +cfg.waterG || 250),
    ghostWeightG: cfg.ghostWeightG != null ? +cfg.ghostWeightG : null,
    flowGs: Math.max(0, isFinite(initFlow) ? initFlow : 0),
    flowExplicit: cfg.flowRateGs != null || cfg.flowGs != null,
    maxFlowGs: Math.max(2, +cfg.maxFlowGs || (cfg.isEspresso ? 4.0 : 8.0)),
    pressureBar: Math.max(0, +cfg.pressureBar || 0),
    phaseLabel: cfg.phaseLabel || '',
    subLabel: cfg.subLabel || '',
    tachLabel: initFlowLbl,
    tempCue: typeof cfg.tempCue === 'string' ? cfg.tempCue : '',
    waves: Object.assign({ thetaA: 0, thetaS: 0, thetaB: 0 }, cfg.waves || cfg.waveState || {})
  };

  let phases = _normalizeChronoPhases(cfg.phases || cfg.steps, st.totalTargetS, mode);
  const rawInitPhases = cfg.phases || cfg.steps || null;

  const inkMain = isCockpit ? '#F5EDE4' : 'var(--ink)';
  const inkSub = isCockpit ? '#C8B6A6' : 'var(--ink-secondary)';
  const trackStroke = isCockpit ? 'rgba(255,255,255,0.10)' : 'var(--track)';
  const tickMinor = isCockpit ? 'rgba(245,237,228,0.34)' : 'var(--edge)';
  const tickMajor = isCockpit ? '#F0A35E' : 'var(--accent)';
  const ghostCol = isCockpit ? '#7CE8FF' : 'var(--science)';
  const overtimeCol = isCockpit ? '#FBBF24' : 'var(--chrono-overtime, #D98B26)';
  const timeStopA = isCockpit ? '#FAD398' : 'var(--chrono-time-a, #D67A38)';
  const timeStopB = isCockpit ? '#E8844A' : 'var(--accent)';
  const weightStopA = isCockpit ? '#7CF2BE' : 'var(--chrono-weight-a, #2A7B56)';
  const weightStopB = isCockpit ? '#21A166' : 'var(--primary)';

  const defs = h('defs', null,
    h('radialGradient', { id: uid + '_face', cx: '0.5', cy: '0.45', r: '0.55' },
      h('stop', { offset: '0%', 'stop-color': isCockpit ? '#241C18' : 'var(--surface)' }),
      h('stop', { offset: '100%', 'stop-color': isCockpit ? '#120E0C' : 'var(--well)' })
    ),
    h('linearGradient', { id: uid + '_tcomet', x1: '0', y1: '0', x2: '1', y2: '1' },
      h('stop', { offset: '0%', 'stop-color': timeStopA }),
      h('stop', { offset: '100%', 'stop-color': timeStopB })
    ),
    h('linearGradient', { id: uid + '_wcomet', x1: '0', y1: '0', x2: '1', y2: '1' },
      h('stop', { offset: '0%', 'stop-color': weightStopA }),
      h('stop', { offset: '100%', 'stop-color': weightStopB })
    )
  );

  /* 1. Outer 60-Tick Horological Seconds / Tachymeter Bezel */
  const bezelGroup = h('g', { 'aria-hidden': 'true' },
    h('circle', { cx: CX, cy: CY, r: 154, fill: 'url(#' + uid + '_face)', stroke: isCockpit ? 'rgba(240,163,94,0.28)' : 'var(--line)', 'stroke-width': 1.5 })
  );
  for (let i = 0; i < 60; i++) {
    const deg = -90 + i * 6;
    const isMaj = i % 5 === 0;
    const p1 = _horoPolar(CX, CY, isMaj ? 141 : 146, deg);
    const p2 = _horoPolar(CX, CY, 151.5, deg);
    bezelGroup.appendChild(h('line', {
      x1: p1[0], y1: p1[1], x2: p2[0], y2: p2[1],
      stroke: isMaj ? tickMajor : tickMinor,
      'stroke-width': isMaj ? 2.1 : 1.0,
      'stroke-linecap': 'round'
    }));
  }

  /* 2. Perimeter Phase-Arc Sectors (r = 133) */
  const R_SECTOR = 133;
  let sectorNodes = [];
  const sectorGroup = h('g', { 'aria-hidden': 'true' });
  function rebuildPhaseSectors() {
    sectorGroup.textContent = '';
    sectorNodes = [];
    const totSec = Math.max(1, st.totalTargetS);
    phases.forEach(function(ph) {
      const d0 = -90 + (Math.min(ph.startS, totSec) / totSec) * 360 + 1.4;
      const d1 = -90 + (Math.min(ph.endS, totSec) / totSec) * 360 - 1.4;
      if (d1 > d0) {
        const pathNode = h('path', {
          d: _horoArc(CX, CY, R_SECTOR, d0, d1),
          fill: 'none',
          stroke: ph.color,
          'stroke-width': 5,
          'stroke-linecap': 'round',
          opacity: '0.36'
        });
        sectorGroup.appendChild(pathNode);
        sectorNodes.push({ meta: ph, node: pathNode, active: false });
      }
    });
  }
  rebuildPhaseSectors();

  /* 3. Outer Time Comet Sweep + Amber Overtime Ring (r = 120) */
  const R_TIME = 120;
  const C_TIME = +(2 * Math.PI * R_TIME).toFixed(2);
  const timeArc = h('circle', {
    cx: CX, cy: CY, r: R_TIME,
    fill: 'none',
    stroke: 'url(#' + uid + '_tcomet)',
    'stroke-width': 7.5,
    'stroke-linecap': 'round',
    'stroke-dasharray': String(C_TIME),
    'stroke-dashoffset': String(C_TIME),
    transform: 'rotate(-90 ' + CX + ' ' + CY + ')'
  });
  const overtimeArc = h('circle', {
    cx: CX, cy: CY, r: R_TIME,
    fill: 'none',
    stroke: overtimeCol,
    'stroke-width': 8.2,
    'stroke-linecap': 'round',
    'stroke-dasharray': String(C_TIME),
    'stroke-dashoffset': String(C_TIME),
    transform: 'rotate(-90 ' + CX + ' ' + CY + ')',
    hidden: true
  });
  const timeCometOrb = h('g', { transform: 'rotate(0 ' + CX + ' ' + CY + ')' },
    h('circle', { cx: CX, cy: CY - R_TIME, r: 8.5, fill: timeStopB, opacity: '0.26' }),
    h('circle', { cx: CX, cy: CY - R_TIME, r: 4.5, fill: '#FFFDF9', stroke: timeStopB, 'stroke-width': 2.2 })
  );

  /* 4. Inner Live Weight / Stage Comet + Glowing Ghost-Pacer Target Dot (r = 104) */
  const R_WEIGHT = 104;
  const C_WEIGHT = +(2 * Math.PI * R_WEIGHT).toFixed(2);
  const weightArc = h('circle', {
    cx: CX, cy: CY, r: R_WEIGHT,
    fill: 'none',
    stroke: 'url(#' + uid + '_wcomet)',
    'stroke-width': 7,
    'stroke-linecap': 'round',
    'stroke-dasharray': String(C_WEIGHT),
    'stroke-dashoffset': String(C_WEIGHT),
    transform: 'rotate(-90 ' + CX + ' ' + CY + ')'
  });
  const ghostPacerOrb = h('g', { transform: 'rotate(0 ' + CX + ' ' + CY + ')' },
    h('circle', { cx: CX, cy: CY - R_WEIGHT, r: 7.5, fill: 'none', stroke: ghostCol, 'stroke-width': 1.7, 'stroke-dasharray': '2 2' }),
    h('polygon', { points: CX + ',' + (CY - R_WEIGHT - 4.8) + ' ' + (CX + 4.8) + ',' + (CY - R_WEIGHT) + ' ' + CX + ',' + (CY - R_WEIGHT + 4.8) + ' ' + (CX - 4.8) + ',' + (CY - R_WEIGHT), fill: ghostCol })
  );
  const weightCometOrb = h('g', { transform: 'rotate(0 ' + CX + ' ' + CY + ')' },
    h('circle', { cx: CX, cy: CY - R_WEIGHT, r: 8, fill: weightStopB, opacity: '0.26' }),
    h('circle', { cx: CX, cy: CY - R_WEIGHT, r: 4.3, fill: '#FFFDF9', stroke: weightStopB, 'stroke-width': 2.2 })
  );

  /* 5. Animated 3-Wave Liquid Crema Ring (Acids / Sugars / Bitters, r = 89) */
  const R_WAVE = 89;
  const WAVE_SPAN_DEG = 108;
  const WAVE_ARC_LEN = +((WAVE_SPAN_DEG / 360) * 2 * Math.PI * R_WAVE).toFixed(2);
  function makeWaveSector(startD, color) {
    const bg = h('path', { d: _horoArc(CX, CY, R_WAVE, startD, startD + WAVE_SPAN_DEG), fill: 'none', stroke: trackStroke, 'stroke-width': 4.2, 'stroke-linecap': 'round' });
    const fg = h('path', {
      d: _horoArc(CX, CY, R_WAVE, startD, startD + WAVE_SPAN_DEG),
      fill: 'none',
      stroke: color,
      'stroke-width': 4.4,
      'stroke-linecap': 'round',
      'stroke-dasharray': WAVE_ARC_LEN + ' ' + (WAVE_ARC_LEN + 20),
      'stroke-dashoffset': String(WAVE_ARC_LEN)
    });
    return { bg: bg, fg: fg };
  }
  const waveA = makeWaveSector(-84, isCockpit ? '#F5B041' : 'var(--wave-acid, #D98B26)');
  const waveS = makeWaveSector(36, isCockpit ? '#E8844A' : 'var(--wave-sweet, #B84A14)');
  const waveB = makeWaveSector(156, isCockpit ? '#F07167' : 'var(--wave-bitter, #9E211D)');

  /* 6. 6 o'clock Sub-Dial Flow Rate (g/s) Tachometer (cx = 160, cy = 208, r = 26) */
  const TCX = 160, TCY = 208, TR = 26;
  const tachSweet = h('path', {
    d: _horoArc(TCX, TCY, TR, -145, -35),
    fill: 'none',
    stroke: isCockpit ? '#26A669' : 'var(--good)',
    'stroke-width': 4,
    'stroke-linecap': 'round',
    opacity: '0.45'
  });
  const tachTrack = h('path', {
    d: _horoArc(TCX, TCY, TR, -195, 15),
    fill: 'none',
    stroke: trackStroke,
    'stroke-width': 3.5,
    'stroke-linecap': 'round'
  });
  const tachLiveArc = h('path', {
    d: '',
    fill: 'none',
    stroke: ghostCol,
    'stroke-width': 4.2,
    'stroke-linecap': 'round'
  });
  const tachNeedle = h('g', { transform: 'rotate(-195 ' + TCX + ' ' + TCY + ')' },
    h('line', { x1: TCX, y1: TCY, x2: TCX + TR - 3, y2: TCY, stroke: ghostCol, 'stroke-width': 2.1, 'stroke-linecap': 'round' }),
    h('circle', { cx: TCX, cy: TCY, r: 2.8, fill: ghostCol })
  );
  const tachText = h('text', {
    x: TCX, y: TCY + 16,
    'text-anchor': 'middle',
    fill: inkSub,
    'font-family': 'var(--font-mono)',
    'font-size': 11.8,
    'font-weight': 800,
    text: '0.0 g/s'
  });

  /* 7. Mechanical 60s Sweep Second Hand (outer bezel sweep only, zero overlap with center readout) */
  const sweepSecHand = h('g', { transform: 'rotate(0 ' + CX + ' ' + CY + ')', opacity: '0.55' },
    h('line', { x1: CX, y1: CY - 84, x2: CX, y2: CY - 137, stroke: tickMajor, 'stroke-width': 1.3, 'stroke-linecap': 'round' })
  );

  /* 8. Center Chronograph Typography Register (00:00.0 — Enlarged High-Contrast Readout) */
  /* v7.4 Declining Temp Step Cue (e.g. '\u2193 89 °C') — sits just above the phase kicker, hidden when empty */
  const tempCueEl = h('text', {
    class: 'bt-chrono-temp-cue',
    x: CX, y: 86,
    'text-anchor': 'middle',
    fill: ghostCol,
    'font-family': 'var(--font-mono)',
    'font-size': 9.8,
    'font-weight': 800,
    text: ''
  });
  const phaseKickerEl = h('text', {
    x: CX, y: 100,
    'text-anchor': 'middle',
    fill: tickMajor,
    'font-size': 11.2,
    'font-weight': 800,
    'letter-spacing': '0.05em',
    text: 'READY'
  });
  const digitsMainEl = h('text', {
    x: CX, y: 139,
    'text-anchor': 'middle',
    fill: inkMain,
    'font-family': 'var(--font-mono)',
    'font-size': 37,
    'font-weight': 800,
    'letter-spacing': '-0.02em',
    text: showTenths ? '00:00.0' : '00:00'
  });
  const subReadoutEl = h('text', {
    x: CX, y: 163,
    'text-anchor': 'middle',
    fill: inkSub,
    'font-family': 'var(--font-mono)',
    'font-size': 14.0,
    'font-weight': 700,
    text: '0.0 / ' + st.targetWaterG + ' g'
  });

  const svgEl = h('svg', {
    class: 'bt-chrono-svg',
    viewBox: '0 0 320 320',
    role: 'img',
    'aria-label': 'BeanTelligence 60-Tick Dual-Comet Horological Brew Chronograph'
  },
    defs,
    bezelGroup,
    sectorGroup,
    h('circle', { cx: CX, cy: CY, r: R_TIME, fill: 'none', stroke: trackStroke, 'stroke-width': 7.5 }),
    timeArc,
    overtimeArc,
    h('circle', { cx: CX, cy: CY, r: R_WEIGHT, fill: 'none', stroke: trackStroke, 'stroke-width': 7 }),
    weightArc,
    ghostPacerOrb,
    weightCometOrb,
    timeCometOrb,
    waveA.bg, waveA.fg,
    waveS.bg, waveS.fg,
    waveB.bg, waveB.fg,
    tachTrack, tachSweet, tachLiveArc, tachNeedle, tachText,
    sweepSecHand,
    tempCueEl,
    phaseKickerEl,
    digitsMainEl,
    subReadoutEl
  );

  const legendEl = h('div', { class: 'bt-chrono-legend' },
    h('span', { class: 'bt-chrono-leg-item' }, h('i', { class: 'bt-chrono-swatch', style: 'background:var(--accent)' }), 'Time'),
    h('span', { class: 'bt-chrono-leg-item' }, h('i', { class: 'bt-chrono-swatch', style: 'background:var(--primary)' }), mode === 'brew' ? 'Weight' : 'Stage'),
    h('span', { class: 'bt-chrono-leg-item' }, h('i', { class: 'bt-chrono-swatch is-ghost' }), 'Pacer'),
    h('span', { class: 'bt-chrono-leg-item' }, h('i', { class: 'bt-chrono-swatch', style: 'background:var(--wave-acid, #D98B26)' }), '3-Wave')
  );

  const stageProps = { class: 'bt-chrono-stage' };
  const effStagePx = customSize > 0 ? customSize : (isCompact ? 250 : 0);
  if (effStagePx > 0) {
    stageProps.style = { width: 'min(' + effStagePx + 'px, 100%)', maxWidth: effStagePx + 'px', height: effStagePx + 'px' };
  }

  const root = h('div', {
    class: 'bt-chrono' + (isCockpit ? ' is-cockpit' : '') + (isCompact ? ' is-compact' : '')
  },
    h('div', stageProps, svgEl),
    cfg.hideLegend ? null : legendEl
  );

  /* Cached primitive strings for zero-DOM-thrash 60fps updates */
  let cDigits = '';
  let cPhase = '';
  let cSub = '';
  let cTach = '';
  let cTempCue = null;

  function formatChronoTime(sec) {
    const s = Math.max(0, +sec || 0);
    const whole = Math.floor(s);
    const mm = Math.floor(whole / 60);
    const ss = whole % 60;
    const base = (mm < 10 ? '0' + mm : String(mm)) + ':' + (ss < 10 ? '0' + ss : String(ss));
    if (!showTenths) return base;
    const tenth = Math.floor((s - whole) * 10) % 10;
    return base + '.' + tenth;
  }

  function computeGhostFrac(elS) {
    if (st.ghostWeightG != null && isFinite(st.ghostWeightG) && st.targetWaterG > 0) {
      return _clamp(st.ghostWeightG / st.targetWaterG, 0, 1);
    }
    if (mode !== 'brew') {
      for (let i = 0; i < phases.length; i++) {
        const p = phases[i];
        if (elS >= p.startS && elS <= p.endS) {
          return _clamp((elS - p.startS) / Math.max(1, p.endS - p.startS), 0, 1);
        }
      }
      return _clamp(elS / st.totalTargetS, 0, 1);
    }
    const pourEndS = Math.max(10, st.totalTargetS * 0.74);
    return _clamp(elS / pourEndS, 0, 1);
  }

  /* Derive target flow rate from active pour phase when no live scale rate or label was supplied */
  function deriveAutoFlow(elS) {
    if (mode !== 'brew' || elS <= 0) return { gs: 0, label: '0.0 g/s' };
    if (elS > st.totalTargetS) return { gs: 0, label: 'Draining' };
    let prevW = 0;
    for (let i = 0; i < phases.length; i++) {
      const p = phases[i];
      const endW = p.waterG != null && isFinite(p.waterG) ? +p.waterG : ((i + 1) / phases.length) * st.targetWaterG;
      if (elS >= p.startS && (elS < p.endS || i === phases.length - 1)) {
        const dW = Math.max(0, endW - prevW);
        const dur = Math.max(1, p.endS - p.startS);
        const lowLbl = String(p.label || '').toLowerCase();
        if (lowLbl.indexOf('drawdown') >= 0 || lowLbl.indexOf('drain') >= 0 || lowLbl.indexOf('swirl') >= 0 || lowLbl.indexOf('steep') >= 0 || lowLbl.indexOf('wait') >= 0) {
          return { gs: 0, label: lowLbl.indexOf('bloom') >= 0 ? 'Bloom Rest' : 'Draining' };
        }
        if (dW > 2) {
          /* Active pouring portion of step (~first 70% of step window if bloom, else full step) */
          const isBloom = i === 0 && dur >= 25;
          const pourWin = isBloom ? Math.min(15, dur * 0.45) : dur;
          if (isBloom && (elS - p.startS) > pourWin) {
            return { gs: 0, label: 'Bloom Rest' };
          }
          const rate = _clamp(dW / Math.max(4, pourWin), 0.5, st.maxFlowGs);
          return { gs: rate, label: rate.toFixed(1) + ' g/s target' };
        }
        return { gs: 0, label: i === 0 ? 'Bloom Rest' : 'Draining' };
      }
      prevW = Math.max(prevW, endW);
    }
    return { gs: 0, label: 'Draining' };
  }

  function paint() {
    const tot = Math.max(1, st.totalTargetS);
    const isOvertime = st.elapsedS > (tot + 0.05);
    const overSec = isOvertime ? (st.elapsedS - tot) : 0;
    const tFrac = _clamp(st.elapsedS / tot, 0, 1);
    const ghostFrac = computeGhostFrac(st.elapsedS);
    const hasLiveW = st.liveWeightG != null && isFinite(st.liveWeightG);
    const wVal = hasLiveW ? Math.max(0, st.liveWeightG) : (mode === 'brew' ? ghostFrac * st.targetWaterG : 0);
    const wFrac = mode === 'brew'
      ? _clamp(wVal / Math.max(1, st.targetWaterG), 0, 1)
      : ghostFrac;

    root.classList.toggle('is-overtime', isOvertime);
    timeArc.setAttribute('stroke-dashoffset', (C_TIME * (1 - tFrac)).toFixed(2));

    if (isOvertime) {
      overtimeArc.hidden = false;
      const overLapFrac = _clamp((overSec % 60) / 60, 0.04, 1);
      overtimeArc.setAttribute('stroke-dashoffset', (C_TIME * (1 - overLapFrac)).toFixed(2));
      timeCometOrb.setAttribute('transform', 'rotate(' + (overLapFrac * 360).toFixed(2) + ' ' + CX + ' ' + CY + ')');
    } else {
      overtimeArc.hidden = true;
      timeCometOrb.setAttribute('transform', 'rotate(' + (tFrac * 360).toFixed(2) + ' ' + CX + ' ' + CY + ')');
    }

    sweepSecHand.setAttribute('transform', 'rotate(' + (((st.elapsedS % 60) / 60) * 360).toFixed(2) + ' ' + CX + ' ' + CY + ')');

    weightArc.setAttribute('stroke-dashoffset', (C_WEIGHT * (1 - wFrac)).toFixed(2));
    weightCometOrb.setAttribute('transform', 'rotate(' + (wFrac * 360).toFixed(2) + ' ' + CX + ' ' + CY + ')');
    ghostPacerOrb.setAttribute('transform', 'rotate(' + (ghostFrac * 360).toFixed(2) + ' ' + CX + ' ' + CY + ')');

    let activePhaseTitle = st.phaseLabel ? _cleanChronoLabel(st.phaseLabel, 0) : '';
    for (let i = 0; i < sectorNodes.length; i++) {
      const sn = sectorNodes[i];
      const isNow = st.elapsedS >= sn.meta.startS && (st.elapsedS < sn.meta.endS || (i === sectorNodes.length - 1 && st.elapsedS >= sn.meta.startS));
      if (isNow && !activePhaseTitle) activePhaseTitle = sn.meta.label;
      if (sn.active !== isNow) {
        sn.active = isNow;
        sn.node.setAttribute('opacity', isNow ? '1' : '0.28');
        sn.node.setAttribute('stroke-width', isNow ? '6.5' : '4.5');
      }
    }

    const thA = _clamp(+(st.waves.thetaA || 0), 0, 1);
    const thS = _clamp(+(st.waves.thetaS || 0), 0, 1);
    const thB = _clamp(+(st.waves.thetaB || 0), 0, 1);
    waveA.fg.setAttribute('stroke-dashoffset', (WAVE_ARC_LEN * (1 - thA)).toFixed(2));
    waveS.fg.setAttribute('stroke-dashoffset', (WAVE_ARC_LEN * (1 - thS)).toFixed(2));
    waveB.fg.setAttribute('stroke-dashoffset', (WAVE_ARC_LEN * (1 - thB)).toFixed(2));

    /* Resolve flow rate & tachometer readout (never stuck at dead 0.0 g/s mid-pour!) */
    let effFlowGs = st.flowGs;
    let effFlowLabel = st.tachLabel;
    if (effFlowGs <= 0 && !effFlowLabel && st.elapsedS > 0 && mode === 'brew') {
      const autoF = deriveAutoFlow(st.elapsedS);
      effFlowGs = autoF.gs;
      effFlowLabel = autoF.label;
    }

    const flowFrac = _clamp(effFlowGs / st.maxFlowGs, 0, 1);
    const tachDeg = -195 + flowFrac * 210;
    tachNeedle.setAttribute('transform', 'rotate(' + tachDeg.toFixed(1) + ' ' + TCX + ' ' + TCY + ')');
    tachLiveArc.setAttribute('d', flowFrac > 0.015 ? _horoArc(TCX, TCY, TR, -195, tachDeg) : '');

    /* Never clamp elapsedS to totalTargetS — allow full overtime count-up! */
    const nextDigits = formatChronoTime(st.elapsedS);
    if (nextDigits !== cDigits) {
      cDigits = nextDigits;
      digitsMainEl.textContent = nextDigits;
      digitsMainEl.setAttribute('font-size', nextDigits.length >= 8 ? '30' : '37');
    }

    let rawPhaseTxt = activePhaseTitle || 'CHRONOGRAPH';
    if (isOvertime && !/\+|overtime/i.test(rawPhaseTxt)) {
      rawPhaseTxt = 'OVERTIME +' + _fmtMmSs(overSec);
    }
    const nextPhase = String(rawPhaseTxt).replace(/\s*\([^)]*\)/g, '').trim().slice(0, 18).toUpperCase();
    if (nextPhase !== cPhase) {
      cPhase = nextPhase;
      phaseKickerEl.textContent = nextPhase;
      phaseKickerEl.setAttribute('fill', isOvertime ? overtimeCol : tickMajor);
    }

    const nextSub = st.subLabel || (mode === 'brew'
      ? (wVal.toFixed(1) + ' / ' + st.targetWaterG + ' g')
      : ('Stage ' + Math.round(wFrac * 100) + '% · Target ' + _fmtMmSs(tot)));
    if (nextSub !== cSub) {
      cSub = nextSub;
      subReadoutEl.textContent = nextSub;
    }

    const rawTach = effFlowLabel || (st.pressureBar > 0
      ? (effFlowGs.toFixed(1) + ' g/s · ' + st.pressureBar.toFixed(1) + 'b')
      : (mode === 'brew' ? (effFlowGs.toFixed(1) + ' g/s') : ('Pace ' + Math.round(tFrac * 100) + '%')));
    const nextTach = _compactChronoFlowLabel(rawTach);
    if (nextTach !== cTach) {
      cTach = nextTach;
      tachText.textContent = nextTach;
      tachText.setAttribute('font-size', nextTach.length > 13 ? '9.6' : (nextTach.length > 9 ? '10.6' : '11.8'));
    }

    const nextTempCue = isOvertime ? '' : String(st.tempCue || '').slice(0, 16);
    if (nextTempCue !== cTempCue) {
      cTempCue = nextTempCue;
      tempCueEl.textContent = nextTempCue;
      tempCueEl.setAttribute('display', nextTempCue ? 'inline' : 'none');
      root.classList.toggle('has-temp-cue', !!nextTempCue);
    }
  }

  root.update = function(live) {
    if (!live || typeof live !== 'object') return;
    if (live.elapsedS != null && isFinite(+live.elapsedS)) st.elapsedS = Math.max(0, +live.elapsedS);
    const nextTot = live.totalTargetS != null ? +live.totalTargetS : (live.targetS != null ? +live.targetS : null);
    let needSectorRebuild = false;
    if (nextTot != null && nextTot > 0 && Math.abs(nextTot - st.totalTargetS) >= 0.5) {
      st.totalTargetS = nextTot;
      needSectorRebuild = true;
    }
    if (Array.isArray(live.phases) || Array.isArray(live.steps)) {
      phases = _normalizeChronoPhases(live.phases || live.steps, st.totalTargetS, mode);
      needSectorRebuild = true;
    } else if (needSectorRebuild) {
      phases = _normalizeChronoPhases(rawInitPhases, st.totalTargetS, mode);
    }
    if (needSectorRebuild) rebuildPhaseSectors();
    if (live.liveWeightG !== undefined) st.liveWeightG = live.liveWeightG != null ? +live.liveWeightG : null;
    if (live.targetWaterG != null && +live.targetWaterG > 0) st.targetWaterG = +live.targetWaterG;
    if (live.ghostWeightG !== undefined) st.ghostWeightG = live.ghostWeightG != null ? +live.ghostWeightG : null;
    const nextFlow = live.flowRateGs != null ? +live.flowRateGs : (live.flowGs != null ? +live.flowGs : (live.pourRateGs != null ? +live.pourRateGs : null));
    if (nextFlow != null && isFinite(nextFlow)) {
      st.flowGs = Math.max(0, nextFlow);
      st.flowExplicit = true;
    }
    if (live.pressureBar != null && isFinite(+live.pressureBar)) st.pressureBar = Math.max(0, +live.pressureBar);
    if (typeof live.phaseLabel === 'string') st.phaseLabel = live.phaseLabel;
    if (typeof live.subLabel === 'string') st.subLabel = live.subLabel;
    if (typeof live.flowLabel === 'string') st.tachLabel = live.flowLabel;
    else if (typeof live.tachLabel === 'string') st.tachLabel = live.tachLabel;
    if (typeof live.tempCue === 'string') st.tempCue = live.tempCue;
    const wObj = live.waves || live.waveState;
    if (wObj && typeof wObj === 'object') {
      if (wObj.thetaA != null) st.waves.thetaA = +wObj.thetaA;
      if (wObj.thetaS != null) st.waves.thetaS = +wObj.thetaS;
      if (wObj.thetaB != null) st.waves.thetaB = +wObj.thetaB;
    }
    paint();
  };
  root.getState = function() {
    return Object.assign({ isOvertime: st.elapsedS > (st.totalTargetS + 0.05) }, st);
  };

  paint();
  return root;
}

/* ==================== 11. BTExtractionWavesLive (Real-Time 3-Curve Extraction Kinetics SVG) ==================== */
function _evalExtractionWaveProfile(tSec, targetSec, tempC, roastStr) {
  const tot = Math.max(15, +targetSec || 150);
  const u = Math.max(0, (+tSec || 0) / tot); /* normalized time: 0..1 = planned brew, >1 = overtime */
  const tc = _clamp(isFinite(+tempC) ? +tempC : 93, 75, 100);
  const rLow = String(roastStr || '').toLowerCase();
  const roastDarkBias = rLow.indexOf('dark') >= 0 ? 0.16 : (rLow.indexOf('light') >= 0 ? -0.10 : 0);
  const tempBias = (tc - 92) * 0.018;

  /* Wave 1: Bright Fruit Acids (fast early rise in Bloom & Pour 1, warm citrus gold #D98B26) */
  const w1Rise = 1 - Math.exp(-u / 0.105);
  const w1Tail = 0.24 + 0.76 * Math.exp(-Math.max(0, u - 0.17) / 0.44);
  const acid = _clamp(w1Rise * w1Tail * (1.0 - roastDarkBias * 0.35), 0.02, 0.98);

  /* Wave 2: Sweet Sugars & Body (mid-brew bell/plateau across 0.28..0.85, rich caramel copper #B84A14 / #1C4A36) */
  const w2Sig = 1 / (1 + Math.exp(-(u - 0.26) / 0.085));
  const w2Tail = u <= 0.68 ? 1.0 : Math.exp(-Math.pow((u - 0.68) / 0.56, 1.55));
  const sugar = _clamp(w2Sig * w2Tail * 0.94, 0.02, 0.96);

  /* Wave 3: Late Dry Bitters (stays low early, rises steeply near drawdown end & overtime, deep crimson #9E211D) */
  const onset = Math.max(0.52, 0.84 - roastDarkBias - tempBias);
  const w3Sig = 1 / (1 + Math.exp(-(u - onset) / 0.145));
  const bitter = _clamp(0.03 + 0.94 * w3Sig, 0.03, 0.98);

  return { acid: acid, sugar: sugar, bitter: bitter, u: u };
}

function BTExtractionWavesLive(cfg) {
  cfg = cfg || {};
  const uid = _tUid('bt_ewl');
  const W = 420, H = 152;
  const PAD_L = 10, PAD_R = 10, PAD_T = 14, PAD_B = 22;
  const PLOT_W = W - PAD_L - PAD_R;
  const PLOT_H = H - PAD_T - PAD_B;

  let st = {
    elapsedS: Math.max(0, +cfg.elapsedS || 0),
    totalTargetS: Math.max(15, +cfg.totalTargetS || +cfg.targetS || 150),
    tempC: isFinite(+cfg.tempC) ? +cfg.tempC : 93,
    roast: cfg.roast || 'light-medium',
    isPaused: !!cfg.isPaused,
    stopped: !!cfg.stopped,
    cutoffS: cfg.cutoffS != null && +cfg.cutoffS > 0 ? +cfg.cutoffS : null,
    phases: Array.isArray(cfg.phases) ? cfg.phases.slice() : [],
    scrubPreviewS: null
  };

  const COL_ACID   = 'var(--wave-acid, #D98B26)';
  const COL_SUGAR  = 'var(--wave-sweet, #B84A14)';
  const COL_BITTER = 'var(--wave-bitter, #9E211D)';

  const clipRect = h('rect', { x: PAD_L, y: PAD_T, width: 0, height: PLOT_H });
  const defs = h('defs', null,
    h('clipPath', { id: uid + '_plot' },
      h('rect', { x: PAD_L, y: PAD_T, width: PLOT_W, height: PLOT_H, rx: 10 })
    ),
    h('clipPath', { id: uid + '_past' }, clipRect),
    h('linearGradient', { id: uid + '_ga', x1: '0', y1: '0', x2: '0', y2: '1' },
      h('stop', { offset: '0%', 'stop-color': '#D98B26', 'stop-opacity': '0.34' }),
      h('stop', { offset: '65%', 'stop-color': '#D98B26', 'stop-opacity': '0.10' }),
      h('stop', { offset: '100%', 'stop-color': '#D98B26', 'stop-opacity': '0.01' })
    ),
    h('linearGradient', { id: uid + '_gs', x1: '0', y1: '0', x2: '0', y2: '1' },
      h('stop', { offset: '0%', 'stop-color': '#B84A14', 'stop-opacity': '0.32' }),
      h('stop', { offset: '65%', 'stop-color': '#B84A14', 'stop-opacity': '0.10' }),
      h('stop', { offset: '100%', 'stop-color': '#B84A14', 'stop-opacity': '0.02' })
    ),
    h('linearGradient', { id: uid + '_gb', x1: '0', y1: '0', x2: '0', y2: '1' },
      h('stop', { offset: '0%', 'stop-color': '#9E211D', 'stop-opacity': '0.32' }),
      h('stop', { offset: '65%', 'stop-color': '#9E211D', 'stop-opacity': '0.10' }),
      h('stop', { offset: '100%', 'stop-color': '#9E211D', 'stop-opacity': '0.01' })
    )
  );

  /* Background plot, Sweet-Spot Window band (~27%-80%), crisp horizontal gridlines & overtime zone */
  const sweetBand = h('rect', {
    class: 'bt-ext-waves-sweet-band',
    x: +(PAD_L + PLOT_W * 0.27).toFixed(1),
    y: PAD_T,
    width: +(PLOT_W * 0.53).toFixed(1),
    height: PLOT_H,
    fill: 'var(--wave-sweet-band, rgba(28, 74, 54, 0.11))',
    stroke: 'var(--wave-sweet-band-stroke, rgba(28, 74, 54, 0.28))',
    'stroke-width': 1,
    'stroke-dasharray': '3 3'
  });
  const sweetBandLbl = h('text', {
    class: 'bt-ext-waves-sweet-lbl',
    x: +(PAD_L + PLOT_W * 0.535).toFixed(1),
    y: PAD_T + 12,
    'text-anchor': 'middle',
    fill: 'var(--wave-sweet-band-ink, var(--good, #1C4A36))',
    'font-size': 8.8,
    'font-weight': 800,
    'letter-spacing': '0.03em',
    text: 'Sweet-Spot Window'
  });
  const overtimeBand = h('rect', {
    x: PAD_L + PLOT_W, y: PAD_T, width: 0, height: PLOT_H,
    fill: 'rgba(217, 139, 38, 0.15)',
    hidden: true
  });
  const gridY25 = +(PAD_T + PLOT_H * 0.25).toFixed(1);
  const gridY50 = +(PAD_T + PLOT_H * 0.50).toFixed(1);
  const gridY75 = +(PAD_T + PLOT_H * 0.75).toFixed(1);
  const gridLayer = h('g', { 'aria-hidden': 'true' },
    h('rect', { x: PAD_L, y: PAD_T, width: PLOT_W, height: PLOT_H, rx: 10, fill: 'var(--well)', stroke: 'var(--line-soft)', 'stroke-width': 1 }),
    h('g', { 'clip-path': 'url(#' + uid + '_plot)' },
      sweetBand,
      overtimeBand,
      h('line', { class: 'bt-ext-waves-gridline', x1: PAD_L, y1: gridY25, x2: PAD_L + PLOT_W, y2: gridY25, stroke: 'var(--wave-gridline, var(--line-hairline))', 'stroke-width': 0.9, 'stroke-dasharray': '3 3' }),
      h('line', { class: 'bt-ext-waves-gridline', x1: PAD_L, y1: gridY50, x2: PAD_L + PLOT_W, y2: gridY50, stroke: 'var(--wave-gridline, var(--line-hairline))', 'stroke-width': 1, 'stroke-dasharray': '3 3' }),
      h('line', { class: 'bt-ext-waves-gridline', x1: PAD_L, y1: gridY75, x2: PAD_L + PLOT_W, y2: gridY75, stroke: 'var(--wave-gridline, var(--line-hairline))', 'stroke-width': 0.9, 'stroke-dasharray': '3 3' }),
      sweetBandLbl,
      h('text', { class: 'bt-ext-waves-axis-lbl', x: PAD_L + 6, y: PAD_T + 11, fill: 'var(--ink-muted)', 'font-size': 7.6, 'font-weight': 700, opacity: '0.78', text: 'Peak' }),
      h('text', { class: 'bt-ext-waves-axis-lbl', x: PAD_L + 6, y: PAD_T + PLOT_H - 4, fill: 'var(--ink-muted)', 'font-size': 7.6, 'font-weight': 700, opacity: '0.72', text: 'Low' })
    )
  );

  /* Preview (ahead of playhead) dashed curves */
  const prevAcidPath   = h('path', { d: '', fill: 'none', stroke: COL_ACID,   'stroke-width': 1.75, 'stroke-dasharray': '4 3', opacity: '0.46' });
  const prevSugarPath  = h('path', { d: '', fill: 'none', stroke: COL_SUGAR,  'stroke-width': 1.85, 'stroke-dasharray': '4 3', opacity: '0.46' });
  const prevBitterPath = h('path', { d: '', fill: 'none', stroke: COL_BITTER, 'stroke-width': 1.75, 'stroke-dasharray': '4 3', opacity: '0.46' });

  /* Active illuminated curves + rich gradient area fills clipped up to live playhead */
  const areaAcidPath   = h('path', { d: '', fill: 'url(#' + uid + '_ga)' });
  const areaSugarPath  = h('path', { d: '', fill: 'url(#' + uid + '_gs)' });
  const areaBitterPath = h('path', { d: '', fill: 'url(#' + uid + '_gb)' });

  const liveAcidPath   = h('path', { 'data-wave': 'acids',   d: '', fill: 'none', stroke: COL_ACID,   'stroke-width': 2.75, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
  const liveSugarPath  = h('path', { 'data-wave': 'sugars',  d: '', fill: 'none', stroke: COL_SUGAR,  'stroke-width': 3.0,  'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
  const liveBitterPath = h('path', { 'data-wave': 'bitters', d: '', fill: 'none', stroke: COL_BITTER, 'stroke-width': 2.65, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });

  const activeGroup = h('g', { 'clip-path': 'url(#' + uid + '_plot)' },
    h('g', { 'clip-path': 'url(#' + uid + '_past)' },
      areaAcidPath, areaSugarPath, areaBitterPath,
      liveAcidPath, liveSugarPath, liveBitterPath
    )
  );

  /* Target time vertical reference line (visible especially in overtime!) */
  const phasePinsLayer = h('g', { class: 'bt-ext-phase-pins', 'clip-path': 'url(#' + uid + '_plot)', 'aria-hidden': 'true' });
  const targetMarkerLine = h('line', {
    x1: PAD_L + PLOT_W, y1: PAD_T, x2: PAD_L + PLOT_W, y2: PAD_T + PLOT_H,
    stroke: 'var(--gold, #D98B26)',
    'stroke-width': 1.5,
    'stroke-dasharray': '4 2.5',
    opacity: '0.82'
  });
  const axisTickY0 = PAD_T + PLOT_H;
  const axisTickY1 = PAD_T + PLOT_H + 4;
  const axisTicks = h('g', { 'aria-hidden': 'true' },
    h('line', { x1: PAD_L, y1: axisTickY0, x2: PAD_L, y2: axisTickY1, stroke: 'var(--line-soft)', 'stroke-width': 1 }),
    h('line', { x1: +(PAD_L + PLOT_W * 0.5).toFixed(1), y1: axisTickY0, x2: +(PAD_L + PLOT_W * 0.5).toFixed(1), y2: axisTickY1, stroke: 'var(--line-soft)', 'stroke-width': 1 }),
    h('line', { x1: PAD_L + PLOT_W, y1: axisTickY0, x2: PAD_L + PLOT_W, y2: axisTickY1, stroke: 'var(--line-soft)', 'stroke-width': 1 })
  );
  const axisStartTxt  = h('text', { class: 'bt-ext-waves-axis-lbl', x: PAD_L + 2, y: H - 5, fill: 'var(--ink-muted)', 'font-family': 'var(--font-mono)', 'font-size': 9.4, 'font-weight': 700, text: '00:00' });
  const axisMidTxt    = h('text', { class: 'bt-ext-waves-axis-lbl', x: PAD_L + PLOT_W * 0.5, y: H - 5, 'text-anchor': 'middle', fill: 'var(--ink-muted)', 'font-family': 'var(--font-mono)', 'font-size': 9.4, 'font-weight': 600, text: '01:15' });
  const axisTargetTxt = h('text', { class: 'bt-ext-waves-axis-lbl', x: PAD_L + PLOT_W - 2, y: H - 5, 'text-anchor': 'end', fill: 'var(--ink-secondary)', 'font-family': 'var(--font-mono)', 'font-size': 9.4, 'font-weight': 700, text: 'Target 02:30' });

  /* Moving Playhead Line + 3 Glowing Curve Dots */
  const playheadLine = h('line', {
    class: 'bt-ext-playhead',
    'data-wave-playhead': '1',
    x1: PAD_L, y1: PAD_T - 3, x2: PAD_L, y2: PAD_T + PLOT_H + 3,
    stroke: 'var(--ink)',
    'stroke-width': 1.9
  });
  const dotAcidGlow   = h('circle', { cx: PAD_L, cy: PAD_T + PLOT_H, r: 7.5, fill: '#D98B26', opacity: '0.26' });
  const dotAcid       = h('circle', { 'data-wave-dot': 'acids',   cx: PAD_L, cy: PAD_T + PLOT_H, r: 4.0, fill: '#D98B26', stroke: '#FFFDF9', 'stroke-width': 1.6 });
  const dotSugarGlow  = h('circle', { cx: PAD_L, cy: PAD_T + PLOT_H, r: 8.0, fill: '#B84A14', opacity: '0.28' });
  const dotSugar      = h('circle', { 'data-wave-dot': 'sugars',  cx: PAD_L, cy: PAD_T + PLOT_H, r: 4.2, fill: '#B84A14', stroke: '#FFFDF9', 'stroke-width': 1.6 });
  const dotBitterGlow = h('circle', { cx: PAD_L, cy: PAD_T + PLOT_H, r: 7.5, fill: '#9E211D', opacity: '0.26' });
  const dotBitter     = h('circle', { 'data-wave-dot': 'bitters', cx: PAD_L, cy: PAD_T + PLOT_H, r: 4.0, fill: '#9E211D', stroke: '#FFFDF9', 'stroke-width': 1.6 });

  const svgEl = h('svg', {
    class: 'bt-ext-waves-svg bt-chart-svg',
    style: { touchAction: 'pan-y' },
    viewBox: '0 0 ' + W + ' ' + H,
    role: 'img',
    'aria-label': 'Live 3-Wave Extraction Kinetics: Bright Fruit Acids, Sweet Sugars & Body, and Late Dry Bitters with shaded Sweet-Spot Window'
  },
    defs,
    gridLayer,
    h('g', { 'clip-path': 'url(#' + uid + '_plot)' }, prevAcidPath, prevSugarPath, prevBitterPath),
    activeGroup,
    phasePinsLayer,
    targetMarkerLine,
    axisTicks,
    axisStartTxt, axisMidTxt, axisTargetTxt,
    playheadLine,
    dotAcidGlow, dotSugarGlow, dotBitterGlow,
    dotAcid, dotSugar, dotBitter
  );

  const scrubPillEl = cfg.scrubbable ? h('div', {
    class: 'bt-ext-scrub-pill is-hint',
    'data-wave-scrub-pill': '1',
    'aria-live': 'polite',
    text: 'Scrub curve when paused to preview any second'
  }) : null;

  const phaseBadgeEl = h('span', {
    class: 'bt-ext-waves-phase-pill',
    'data-wave-phase': '1',
    style: 'display:inline-flex;align-items:center;padding:2px 7px;border-radius:999px;font-size:0.66rem;font-weight:800;letter-spacing:0.02em;background:var(--surface);border:1px solid var(--line-soft);color:var(--ink);white-space:nowrap',
    text: 'Ready'
  });
  const balanceReadoutEl = h('span', {
    class: 'bt-ext-waves-balance-pill bt-num',
    'data-wave-balance': '1',
    style: 'font-size:0.67rem;font-weight:700;color:var(--ink-secondary);line-height:1.25',
    text: ''
  });
  const balanceRow = h('div', {
    class: 'bt-ext-waves-balance-row',
    style: 'display:flex;align-items:center;justify-content:space-between;gap:6px 10px;flex-wrap:wrap;min-width:0'
  }, phaseBadgeEl, balanceReadoutEl);

  const statusTextEl = h('span', { text: '' });
  const statusPill = h('div', {
    class: 'bt-ext-waves-status',
    'data-wave-status': '1',
    'aria-live': 'polite'
  },
    BTIcons.el('flame-wave', { size: 15 }),
    statusTextEl
  );

  const legendRow = h('div', { class: 'bt-ext-waves-legend' },
    h('span', { class: 'bt-ext-waves-leg-pill', title: 'Fast-dissolving fruit & floral acids extract first during bloom and early pours' },
      h('i', { class: 'bt-ext-waves-dot', style: 'background:var(--wave-acid, #D98B26)' }),
      h('span', { text: '1. Bright Acids' })
    ),
    h('span', { class: 'bt-ext-waves-leg-pill', title: 'Caramel sugars & syrupy body build through the Sweet-Spot Window (27%-80% of brew)' },
      h('i', { class: 'bt-ext-waves-dot', style: 'background:var(--wave-sweet, #B84A14)' }),
      h('span', { text: '2. Sweet Sugars & Body' })
    ),
    h('span', { class: 'bt-ext-waves-leg-pill', title: 'Heavy bitter & drying compounds climb late in drawdown and during overtime' },
      h('i', { class: 'bt-ext-waves-dot', style: 'background:var(--wave-bitter, #9E211D)' }),
      h('span', { text: '3. Late Bitters' })
    )
  );

  const subCopy = (typeof cfg.subtitle === 'string')
    ? cfg.subtitle
    : 'Bright Acids dissolve first \u2192 Sweet Sugars peak in the shaded Sweet-Spot Window \u2192 Late Bitters rise if drawdown runs long.';
  const subEl = subCopy ? h('div', {
    class: 'bt-ext-waves-sub',
    style: 'font-size:0.69rem;line-height:1.3;color:var(--ink-secondary);font-weight:600',
    text: subCopy
  }) : null;

  const root = h('div', {
    class: 'bt-ext-waves-live',
    'data-bt-waves-live': '1'
  },
    h('div', { class: 'bt-ext-waves-head' },
      h('span', { class: 'bt-ext-waves-title' },
        BTIcons.el('flame-wave', { size: 14 }),
        h('span', { text: cfg.title || '3-Wave Live Extraction' })
      ),
      legendRow
    ),
    subEl,
    svgEl,
    scrubPillEl,
    balanceRow,
    statusPill
  );

  let cachedHorizonKey = '';
  let cachedStatus = '';
  let cachedBalanceKey = '';
  let cachedScrubTxt = '';

  function xForTime(t, horizonS) {
    return +(PAD_L + _clamp(t / Math.max(1, horizonS), 0, 1) * PLOT_W).toFixed(1);
  }
  function yForVal(v) {
    /* Leave comfortable headroom (14px) for Sweet-Spot Window label & top peaks */
    return +(PAD_T + 14 + (1 - _clamp(v, 0, 1)) * (PLOT_H - 18)).toFixed(1);
  }

  function rebuildCurves(horizonS) {
    const N = 64;
    const pA = [], pS = [], pB = [];
    for (let i = 0; i <= N; i++) {
      const t = (i / N) * horizonS;
      const ev = _evalExtractionWaveProfile(t, st.totalTargetS, st.tempC, st.roast);
      const x = xForTime(t, horizonS);
      pA.push((i === 0 ? 'M ' : 'L ') + x + ' ' + yForVal(ev.acid));
      pS.push((i === 0 ? 'M ' : 'L ') + x + ' ' + yForVal(ev.sugar));
      pB.push((i === 0 ? 'M ' : 'L ') + x + ' ' + yForVal(ev.bitter));
    }
    const dA = pA.join(' ');
    const dS = pS.join(' ');
    const dB = pB.join(' ');
    const baseY = +(PAD_T + PLOT_H).toFixed(1);
    const closeTail = ' L ' + (PAD_L + PLOT_W) + ' ' + baseY + ' L ' + PAD_L + ' ' + baseY + ' Z';

    prevAcidPath.setAttribute('d', dA);
    prevSugarPath.setAttribute('d', dS);
    prevBitterPath.setAttribute('d', dB);
    liveAcidPath.setAttribute('d', dA);
    liveSugarPath.setAttribute('d', dS);
    liveBitterPath.setAttribute('d', dB);
    areaAcidPath.setAttribute('d', dA + closeTail);
    areaSugarPath.setAttribute('d', dS + closeTail);
    areaBitterPath.setAttribute('d', dB + closeTail);

    const swX0 = xForTime(st.totalTargetS * 0.27, horizonS);
    const swX1 = xForTime(st.totalTargetS * 0.80, horizonS);
    const swW = Math.max(12, +(swX1 - swX0).toFixed(1));
    sweetBand.setAttribute('x', String(swX0));
    sweetBand.setAttribute('width', String(swW));
    sweetBandLbl.setAttribute('x', String(+(swX0 + swW * 0.5).toFixed(1)));
    sweetBandLbl.textContent = swW < 88 ? 'Sweet Spot' : 'Sweet-Spot Window';

    /* Render subtle vertical dashed pour-phase cue pins inside the plot */
    phasePinsLayer.textContent = '';
    if (Array.isArray(st.phases) && st.phases.length) {
      let lastPinX = -99;
      st.phases.forEach(function(ph) {
        const tPin = ph && ph.t != null ? +ph.t : (ph && ph.startS != null ? +ph.startS : NaN);
        if (!isFinite(tPin) || tPin <= 2 || tPin >= horizonS - 3) return;
        const pinX = xForTime(tPin, horizonS);
        if (pinX - lastPinX < 40) return;
        lastPinX = pinX;
        const rawLbl = String((ph && ph.label) || '').trim();
        const shortLbl = rawLbl.length > 11 ? (rawLbl.slice(0, 10) + '\u2026') : rawLbl;
        const nearRight = (PAD_L + PLOT_W - pinX) < 52;
        phasePinsLayer.appendChild(h('line', {
          class: 'bt-ext-phase-pin',
          x1: String(pinX), y1: String(PAD_T + 15),
          x2: String(pinX), y2: String(PAD_T + PLOT_H),
          stroke: 'var(--ink-muted)',
          'stroke-width': 1,
          'stroke-dasharray': '2.5 3',
          opacity: '0.58'
        }));
        if (shortLbl) {
          phasePinsLayer.appendChild(h('text', {
            class: 'bt-ext-phase-pin-lbl',
            x: String(nearRight ? +(pinX - 3).toFixed(1) : +(pinX + 3).toFixed(1)),
            y: String(PAD_T + PLOT_H - 13),
            'text-anchor': nearRight ? 'end' : 'start',
            fill: 'var(--ink-muted)',
            'font-size': 7.6,
            'font-weight': 700,
            text: shortLbl
          }));
        }
      });
    }

    const tgtX = xForTime(st.totalTargetS, horizonS);
    targetMarkerLine.setAttribute('x1', String(tgtX));
    targetMarkerLine.setAttribute('x2', String(tgtX));
    if (horizonS > st.totalTargetS + 0.5) {
      overtimeBand.hidden = false;
      overtimeBand.setAttribute('x', String(tgtX));
      overtimeBand.setAttribute('width', String(Math.max(0, PAD_L + PLOT_W - tgtX)));
      axisTargetTxt.textContent = 'Target ' + _fmtMmSs(st.totalTargetS) + ' \u2192 ' + _fmtMmSs(horizonS);
    } else {
      overtimeBand.hidden = true;
      axisTargetTxt.textContent = 'Target ' + _fmtMmSs(st.totalTargetS);
    }
    axisMidTxt.textContent = _fmtMmSs(horizonS * 0.5);
  }

  function buildStatusString(evNow, isOver) {
    const clockTxt = _fmtMmSs(st.elapsedS);
    const suffix = st.stopped ? ' (Stopped)' : (st.isPaused && st.elapsedS > 0 ? ' (Paused)' : '');
    if (st.elapsedS <= 0.05 && !st.stopped) {
      return clockTxt + ' · Ready: Bright Fruit Acids Dissolve First in Bloom';
    }
    if (isOver) {
      const overMmSs = _fmtMmSs(st.elapsedS - st.totalTargetS);
      return clockTxt + ' · Overtime (+' + overMmSs + '): Late Dry Bitters Rising — Stop When Bed Drains!' + suffix;
    }
    if (evNow.u < 0.27) {
      return clockTxt + ' · Dissolving Now: Bright Fruit Acids & Lively Florals (Bloom / Early Pour)' + suffix;
    }
    if (evNow.u <= 0.80) {
      return clockTxt + ' · Dissolving Now: Sweet Caramel Sugars & Body (Sweet-Spot Window)' + suffix;
    }
    return clockTxt + ' · Final Drawdown: Rounding Out Body — Stop Timer When Dripper Finishes!' + suffix;
  }

  function canScrubNow() {
    return !!cfg.scrubbable && (st.isPaused || st.stopped || st.elapsedS <= 0.05);
  }

  function scrubZoneShort(ev, isOver, tSec) {
    if (tSec <= 0.05) return 'Bloom Start';
    if (isOver) return 'Overtime · Bitters Rising';
    if (ev.u < 0.27) return 'Bright Acids';
    if (ev.u <= 0.80) return 'Sweet Core';
    return 'Final Drawdown';
  }

  function paint() {
    if (!canScrubNow() && st.scrubPreviewS != null) {
      st.scrubPreviewS = null;
    }
    const isScrubbing = st.scrubPreviewS != null && isFinite(st.scrubPreviewS);
    const activeS = isScrubbing ? st.scrubPreviewS : st.elapsedS;
    const isOver = activeS > (st.totalTargetS + 0.2);
    /* Smoothly quantize overtime horizon in 5s steps so curves don't jitter every 100ms */
    const maxS = Math.max(st.elapsedS, activeS);
    const horizonS = maxS > (st.totalTargetS + 0.2)
      ? Math.max(st.totalTargetS + 5, Math.ceil(maxS / 5) * 5)
      : st.totalTargetS;
    const phaseKey = Array.isArray(st.phases)
      ? st.phases.map(function(p) { return Math.round((p && (p.t != null ? p.t : p.startS)) || 0) + String((p && p.label) || '').slice(0, 4); }).join(',')
      : '';
    const hKey = horizonS + ':' + st.totalTargetS + ':' + Math.round(st.tempC) + ':' + st.roast + ':' + phaseKey;
    if (hKey !== cachedHorizonKey) {
      cachedHorizonKey = hKey;
      rebuildCurves(horizonS);
    }

    root.classList.toggle('is-overtime', isOver);
    root.classList.toggle('is-scrubbing', isScrubbing);
    if (cfg.scrubbable) {
      svgEl.style.cursor = canScrubNow() ? 'ew-resize' : 'default';
    }
    const px = xForTime(activeS, horizonS);
    clipRect.setAttribute('width', String(Math.max(2, px - PAD_L + 1)));
    playheadLine.setAttribute('x1', String(px));
    playheadLine.setAttribute('x2', String(px));

    const evNow = _evalExtractionWaveProfile(activeS, st.totalTargetS, st.tempC, st.roast);
    const ya = yForVal(evNow.acid);
    const ys = yForVal(evNow.sugar);
    const yb = yForVal(evNow.bitter);

    dotAcid.setAttribute('cx', String(px));       dotAcid.setAttribute('cy', String(ya));
    dotAcidGlow.setAttribute('cx', String(px));   dotAcidGlow.setAttribute('cy', String(ya));
    dotSugar.setAttribute('cx', String(px));      dotSugar.setAttribute('cy', String(ys));
    dotSugarGlow.setAttribute('cx', String(px));  dotSugarGlow.setAttribute('cy', String(ys));
    dotBitter.setAttribute('cx', String(px));     dotBitter.setAttribute('cy', String(yb));
    dotBitterGlow.setAttribute('cx', String(px)); dotBitterGlow.setAttribute('cy', String(yb));

    const sumWaves = Math.max(0.001, evNow.acid + evNow.sugar + evNow.bitter);
    const pctA = Math.round((evNow.acid / sumWaves) * 100);
    const pctS = Math.round((evNow.sugar / sumWaves) * 100);
    const pctB = Math.max(0, 100 - pctA - pctS);
    const phaseTxt = (activeS <= 0.05 && !st.stopped && !isScrubbing)
      ? 'Ready · Bloom Next'
      : isOver
      ? 'Overtime · Bitters Rising'
      : evNow.u < 0.27
      ? 'Phase 1 · Bright Acids'
      : evNow.u <= 0.80
      ? 'Phase 2 · Sweet-Spot Window'
      : 'Phase 3 · Final Drawdown';
    const balTxt = (activeS <= 0.05 && !st.stopped && !isScrubbing)
      ? ('Sweet Spot ' + _fmtMmSs(st.totalTargetS * 0.27) + '\u2013' + _fmtMmSs(st.totalTargetS * 0.80) + ' · Target ' + _fmtMmSs(st.totalTargetS))
      : ((isScrubbing ? 'Preview Mix: ' : 'Live Mix: ') + 'Acids ' + pctA + '% · Sugars ' + pctS + '% · Bitters ' + pctB + '%');
    const balKey = phaseTxt + '|' + balTxt + '|' + (isOver ? '1' : '0');
    if (balKey !== cachedBalanceKey) {
      cachedBalanceKey = balKey;
      phaseBadgeEl.textContent = phaseTxt;
      balanceReadoutEl.textContent = balTxt;
      if (isOver) {
        phaseBadgeEl.style.background = 'var(--warn-bg)';
        phaseBadgeEl.style.borderColor = 'var(--warn)';
        phaseBadgeEl.style.color = 'var(--warn)';
      } else if (activeS > 0.05 && evNow.u >= 0.27 && evNow.u <= 0.80) {
        phaseBadgeEl.style.background = 'var(--good-bg)';
        phaseBadgeEl.style.borderColor = 'rgba(24, 96, 62, 0.34)';
        phaseBadgeEl.style.color = 'var(--good)';
      } else {
        phaseBadgeEl.style.background = 'var(--surface)';
        phaseBadgeEl.style.borderColor = 'var(--line-soft)';
        phaseBadgeEl.style.color = 'var(--ink)';
      }
    }

    if (scrubPillEl) {
      let nextScrubTxt = '';
      let nextScrubCls = 'bt-ext-scrub-pill is-hint';
      if (isScrubbing) {
        nextScrubTxt = 'Preview at ' + _fmtMmSs(activeS) + ' \u00B7 ' + scrubZoneShort(evNow, isOver, activeS) + ' (Acids ' + pctA + '% \u00B7 Sugars ' + pctS + '% \u00B7 Bitters ' + pctB + '%)';
        nextScrubCls = 'bt-ext-scrub-pill is-active' + (isOver ? ' is-overtime' : '');
      } else if (!canScrubNow()) {
        nextScrubTxt = 'Live playback \u00B7 Pause timer to scrub & preview any second';
        nextScrubCls = 'bt-ext-scrub-pill is-live';
      } else {
        nextScrubTxt = 'Scrub curve when paused to preview any second';
        nextScrubCls = 'bt-ext-scrub-pill is-hint';
      }
      const sKey = nextScrubCls + '|' + nextScrubTxt;
      if (sKey !== cachedScrubTxt) {
        cachedScrubTxt = sKey;
        scrubPillEl.className = nextScrubCls;
        scrubPillEl.textContent = nextScrubTxt;
      }
    }

    const evLive = isScrubbing ? _evalExtractionWaveProfile(st.elapsedS, st.totalTargetS, st.tempC, st.roast) : evNow;
    const isLiveOver = st.elapsedS > (st.totalTargetS + 0.2);
    const nextStatus = buildStatusString(evLive, isLiveOver);
    if (nextStatus !== cachedStatus) {
      cachedStatus = nextStatus;
      statusTextEl.textContent = nextStatus;
      statusPill.classList.toggle('is-overtime', isLiveOver);
      statusPill.classList.toggle('is-sweet', !isLiveOver && evLive.u >= 0.27 && evLive.u <= 0.82 && st.elapsedS > 0);
    }
  }

  /* Optional interactive scrub if cfg.scrubbable === true (active when paused/ready, guarded during live timer tick) */
  if (cfg.scrubbable) {
    let dragging = false;
    function scrubClient(e, persistPreview) {
      if (!canScrubNow()) return;
      const rect = svgEl.getBoundingClientRect();
      if (!rect || !rect.width) return;
      const frac = _clamp(((e.clientX - rect.left) / Math.max(1, rect.width) * W - PAD_L) / PLOT_W, 0, 1);
      const horizonS = Math.max(st.totalTargetS, st.elapsedS);
      st.scrubPreviewS = +(frac * horizonS).toFixed(1);
      paint();
      if (persistPreview && typeof cfg.onScrub === 'function') cfg.onScrub(st.scrubPreviewS);
    }
    svgEl.style.cursor = canScrubNow() ? 'ew-resize' : 'default';
    svgEl.addEventListener('pointerdown', function(e) {
      if (e.button && e.button !== 0) return;
      if (!canScrubNow()) return;
      dragging = true;
      try { svgEl.setPointerCapture(e.pointerId); } catch (err) {}
      scrubClient(e, true);
    });
    svgEl.addEventListener('pointermove', function(e) {
      if (!canScrubNow()) return;
      if (dragging) {
        scrubClient(e, true);
      } else if (e.pointerType === 'mouse') {
        scrubClient(e, false);
      }
    });
    ['pointerup', 'pointercancel'].forEach(function(ev) {
      svgEl.addEventListener(ev, function() { dragging = false; });
    });
    svgEl.addEventListener('pointerleave', function(e) {
      if (!dragging && e.pointerType === 'mouse' && st.scrubPreviewS != null) {
        st.scrubPreviewS = null;
        paint();
      }
    });
  }

  root.update = function(next) {
    if (!next || typeof next !== 'object') return;
    if (next.elapsedS != null && isFinite(+next.elapsedS)) st.elapsedS = Math.max(0, +next.elapsedS);
    const totNext = next.totalTargetS != null ? +next.totalTargetS : (next.targetS != null ? +next.targetS : null);
    if (totNext != null && totNext > 0) st.totalTargetS = totNext;
    if (next.tempC != null && isFinite(+next.tempC)) st.tempC = +next.tempC;
    if (typeof next.roast === 'string' && next.roast) st.roast = next.roast;
    if (typeof next.isPaused === 'boolean') {
      st.isPaused = next.isPaused;
      if (!next.isPaused && !st.stopped && st.elapsedS > 0.05) st.scrubPreviewS = null;
    }
    if (typeof next.stopped === 'boolean') st.stopped = next.stopped;
    if (next.cutoffS !== undefined) st.cutoffS = next.cutoffS != null ? +next.cutoffS : null;
    if (Array.isArray(next.phases)) st.phases = next.phases.slice();
    paint();
  };

  root.getState = function() {
    const activeS = st.scrubPreviewS != null ? st.scrubPreviewS : st.elapsedS;
    const ev = _evalExtractionWaveProfile(activeS, st.totalTargetS, st.tempC, st.roast);
    const dom = ev.acid >= ev.sugar && ev.acid >= ev.bitter ? 'acids' : (ev.sugar >= ev.bitter ? 'sugars' : 'bitters');
    return {
      elapsedS: st.elapsedS,
      scrubPreviewS: st.scrubPreviewS,
      totalTargetS: st.totalTargetS,
      acidVal: +ev.acid.toFixed(3),
      sugarVal: +ev.sugar.toFixed(3),
      bitterVal: +ev.bitter.toFixed(3),
      dominantWave: dom,
      isOvertime: activeS > (st.totalTargetS + 0.2),
      statusText: cachedStatus
    };
  };

  paint();
  return root;
}

const BTLivingPrismCockpit = BTChronoDial;

BTChronoDial.create = function(c) { const el = BTChronoDial(c); return { el: el, update: el.update, getState: el.getState }; };
BTExtractionWavesLive.create = function(c) { const el = BTExtractionWavesLive(c); return { el: el, update: el.update, getState: el.getState }; };

/* ==================== 7. M1 TACTILE SELECT / TABLE REPLACEMENT PRIMITIVES ==================== */
function _btNormOpt(o) {
  if (o && typeof o === 'object') {
    return {
      value: o.value != null ? String(o.value) : String(o.key != null ? o.key : (o.label || '')),
      label: String(o.label != null ? o.label : (o.name != null ? o.name : (o.value != null ? o.value : ''))),
      sub: o.sub != null ? String(o.sub) : '',
      group: o.group != null ? String(o.group) : '',
      badge: o.badge != null ? String(o.badge) : '',
      disabled: !!o.disabled,
      raw: o
    };
  }
  const s = String(o == null ? '' : o);
  return { value: s, label: s, sub: '', group: '', badge: '', disabled: false, raw: o };
}

function renderStampSelector(cfg) {
  cfg = cfg || {};
  const opts = (Array.isArray(cfg.options) ? cfg.options : []).map(_btNormOpt);
  if (cfg.allowEmpty) {
    opts.unshift({ value: '', label: cfg.emptyLabel || 'Any', sub: '', group: '', badge: '', disabled: false, raw: null });
  }
  let curVal = cfg.value != null ? String(cfg.value) : (opts[0] ? opts[0].value : '');
  const cols = Math.max(1, Math.min(6, Math.round(Number(cfg.columns) || (opts.length <= 2 ? 2 : (opts.length === 4 ? 2 : 3)))));

  const root = h('div', {
    id: cfg.id || false,
    class: 'bt-stamp-selector' + (cfg.className ? ' ' + cfg.className : ''),
    role: 'group',
    'aria-label': cfg.ariaLabel || 'Options',
    style: 'display:grid;grid-template-columns:repeat(' + cols + ',minmax(0,1fr));gap:6px'
  });

  const btnNodes = [];
  function syncActive() {
    for (let i = 0; i < btnNodes.length; i++) {
      const b = btnNodes[i];
      const on = b.getAttribute('data-stamp-val') === curVal;
      b.setAttribute('aria-pressed', String(on));
      b.setAttribute('aria-selected', String(on));
      b.classList.toggle('is-active', on);
    }
  }

  opts.forEach(function(opt) {
    const on = opt.value === curVal;
    const btn = h('button', {
      type: 'button',
      class: 'ink-stamp bt-stamp-opt' + (on ? ' is-active' : ''),
      'data-stamp-val': opt.value,
      'aria-pressed': String(on),
      'aria-selected': String(on),
      disabled: opt.disabled ? true : false,
      style: 'min-height:44px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;text-align:center',
      onclick: function() {
        if (opt.disabled) return;
        curVal = opt.value;
        syncActive();
        try { if (typeof BTAudio !== 'undefined' && BTAudio && BTAudio.playUiClick) BTAudio.playUiClick(); } catch (e) {}
        _hapticTick();
        if (typeof cfg.onChange === 'function') cfg.onChange(opt.value, opt.raw || opt);
      }
    },
      h('span', { class: 'bt-stamp-opt-lbl', text: opt.label }),
      opt.sub ? h('span', { class: 'bt-stamp-opt-sub', text: opt.sub }) : null
    );
    btnNodes.push(btn);
    root.appendChild(btn);
  });

  root.getValue = function() { return curVal; };
  root.setValue = function(v, quiet) {
    curVal = v != null ? String(v) : '';
    syncActive();
    if (!quiet && typeof cfg.onChange === 'function') {
      const found = opts.find(function(o) { return o.value === curVal; });
      cfg.onChange(curVal, found ? (found.raw || found) : null);
    }
    return curVal;
  };
  return root;
}

function renderDrawerPicker(cfg) {
  cfg = cfg || {};
  const opts = (Array.isArray(cfg.options) ? cfg.options : []).map(_btNormOpt);
  let curVal = cfg.value != null ? String(cfg.value) : '';
  let inlineOpen = false;

  const root = h('div', {
    id: cfg.id || false,
    class: 'bt-drawer-picker' + (cfg.className ? ' ' + cfg.className : '')
  });

  const labelEl = h('span', { class: 'bt-drawer-trigger-lbl' });
  const badgeEl = h('span', { class: 'bt-drawer-trigger-badge', hidden: true });
  const chevEl = BTIcons && typeof BTIcons.el === 'function'
    ? BTIcons.el('chevron-down', { size: 16 })
    : h('span', { 'aria-hidden': 'true', text: 'v' });

  const triggerBtn = h('button', {
    type: 'button',
    class: 'kraft-tag bt-drawer-trigger',
    'aria-label': cfg.ariaLabel || cfg.title || 'Choose option',
    'aria-expanded': 'false',
    style: 'width:100%;min-height:44px;padding:8px 12px;display:flex;align-items:center;justify-content:space-between;gap:8px;text-align:left;cursor:pointer;border-radius:14px'
  },
    h('span', { style: 'min-width:0;flex:1;display:flex;align-items:center;gap:8px;flex-wrap:wrap' },
      labelEl,
      badgeEl
    ),
    chevEl
  );

  const inlinePanel = h('div', {
    class: 'kraft-tag bt-drawer-inline-panel',
    hidden: true
  });

  function syncTrigger() {
    const found = opts.find(function(o) { return o.value === curVal; });
    labelEl.textContent = found ? found.label : (cfg.placeholder || 'Choose...');
    if (found && found.badge) {
      badgeEl.hidden = false;
      badgeEl.textContent = found.badge;
    } else {
      badgeEl.hidden = true;
      badgeEl.textContent = '';
    }
  }
  syncTrigger();

  function buildPickerList(hostEl, closeFn) {
    hostEl.textContent = '';
    const showSearch = cfg.searchable != null ? !!cfg.searchable : opts.length >= 9;
    let query = '';
    const listWrap = h('div', {
      class: 'bt-drawer-options-list',
      role: 'listbox',
      'aria-label': cfg.ariaLabel || cfg.title || 'Options',
      style: cfg.maxHeight ? ('max-height:' + cfg.maxHeight + ';overflow-y:auto') : ''
    });

    function paintRows() {
      listWrap.textContent = '';
      const q = query.trim().toLowerCase();
      const filtered = q
        ? opts.filter(function(o) {
            return o.label.toLowerCase().indexOf(q) >= 0 ||
              o.sub.toLowerCase().indexOf(q) >= 0 ||
              o.group.toLowerCase().indexOf(q) >= 0;
          })
        : opts;
      if (!filtered.length) {
        listWrap.appendChild(h('div', {
          class: 'bt-drawer-empty',
          text: 'No matching options'
        }));
        return;
      }
      let lastGroup = null;
      filtered.forEach(function(opt) {
        if (opt.group && opt.group !== lastGroup) {
          lastGroup = opt.group;
          listWrap.appendChild(h('div', { class: 'bt-drawer-group-hdr', text: opt.group }));
        }
        const selected = opt.value === curVal;
        const rowBtn = h('button', {
          type: 'button',
          role: 'option',
          class: 'ink-stamp bt-drawer-option-row' + (selected ? ' is-active' : ''),
          'aria-selected': String(selected),
          disabled: opt.disabled ? true : false,
          onclick: function() {
            if (opt.disabled) return;
            curVal = opt.value;
            syncTrigger();
            try { if (typeof BTAudio !== 'undefined' && BTAudio && BTAudio.playUiClick) BTAudio.playUiClick(); } catch (e) {}
            _hapticTick();
            if (typeof closeFn === 'function') closeFn();
            if (typeof cfg.onChange === 'function') cfg.onChange(opt.value, opt.raw || opt);
          }
        },
          h('span', { class: 'bt-drawer-option-copy' },
            h('span', { class: 'bt-drawer-option-title', text: opt.label }),
            opt.sub ? h('span', { class: 'bt-drawer-option-sub', text: opt.sub }) : null
          ),
          opt.badge ? h('span', { class: 'bt-drawer-option-badge', text: opt.badge }) : null
        );
        listWrap.appendChild(rowBtn);
      });
    }

    if (showSearch) {
      const searchInput = h('input', {
        type: 'search',
        class: 'dotted-ink-input bt-drawer-search',
        placeholder: 'Search...',
        'aria-label': 'Filter ' + (cfg.ariaLabel || cfg.title || 'options'),
        oninput: function(e) {
          query = String(e.target.value || '');
          paintRows();
        }
      });
      hostEl.appendChild(h('div', { class: 'bt-drawer-search-wrap' }, searchInput));
    }
    paintRows();
    hostEl.appendChild(listWrap);
  }

  function closeInline() {
    inlineOpen = false;
    inlinePanel.hidden = true;
    triggerBtn.setAttribute('aria-expanded', 'false');
  }

  triggerBtn.addEventListener('click', function() {
    const insideSheet = !!(triggerBtn.closest && triggerBtn.closest('#sheet'));
    const useInline = !!(cfg.inline || insideSheet || typeof BTSheet === 'undefined' || !BTSheet || typeof BTSheet.open !== 'function');
    if (useInline) {
      inlineOpen = !inlineOpen;
      triggerBtn.setAttribute('aria-expanded', String(inlineOpen));
      if (inlineOpen) {
        buildPickerList(inlinePanel, closeInline);
        inlinePanel.hidden = false;
      } else {
        inlinePanel.hidden = true;
      }
      return;
    }
    triggerBtn.setAttribute('aria-expanded', 'true');
    BTSheet.open({
      title: cfg.title || cfg.ariaLabel || 'Choose Option',
      detent: 'half',
      render: function(bodyEl) {
        const sheetBox = h('div', { class: 'kraft-tag bt-drawer-sheet-wrap', style: 'padding:12px' });
        buildPickerList(sheetBox, function() {
          triggerBtn.setAttribute('aria-expanded', 'false');
          BTSheet.close();
        });
        bodyEl.appendChild(sheetBox);
        return function() { triggerBtn.setAttribute('aria-expanded', 'false'); };
      }
    });
  });

  root.append(triggerBtn, inlinePanel);
  root.getValue = function() { return curVal; };
  root.setValue = function(v, quiet) {
    curVal = v != null ? String(v) : '';
    syncTrigger();
    if (!quiet && typeof cfg.onChange === 'function') {
      const found = opts.find(function(o) { return o.value === curVal; });
      cfg.onChange(curVal, found ? (found.raw || found) : null);
    }
    return curVal;
  };
  return root;
}

function renderUnitPill(cfg) {
  cfg = cfg || {};
  const opts = (Array.isArray(cfg.options) && cfg.options.length ? cfg.options : ['g', 'oz']).map(_btNormOpt);
  let curVal = cfg.value != null ? String(cfg.value) : opts[0].value;

  if (cfg.mode === 'segment') {
    const seg = h('div', {
      id: cfg.id || false,
      class: 'bt-unit-pill-seg' + (cfg.className ? ' ' + cfg.className : ''),
      role: 'group',
      'aria-label': cfg.ariaLabel || 'Unit'
    });
    const btns = [];
    function syncSeg() {
      for (let i = 0; i < btns.length; i++) {
        const on = btns[i].getAttribute('data-unit-val') === curVal;
        btns[i].setAttribute('aria-pressed', String(on));
        btns[i].classList.toggle('is-active', on);
      }
    }
    opts.forEach(function(opt) {
      const on = opt.value === curVal;
      const b = h('button', {
        type: 'button',
        class: 'ink-stamp bt-unit-seg-btn' + (on ? ' is-active' : ''),
        'data-unit-val': opt.value,
        'aria-pressed': String(on),
        style: 'min-height:44px;min-width:44px;padding:6px 10px',
        text: opt.label,
        onclick: function() {
          curVal = opt.value;
          syncSeg();
          try { if (typeof BTAudio !== 'undefined' && BTAudio && BTAudio.playUiClick) BTAudio.playUiClick(); } catch (e) {}
          _hapticTick();
          if (typeof cfg.onChange === 'function') cfg.onChange(opt.value, opt.raw || opt);
        }
      });
      btns.push(b);
      seg.appendChild(b);
    });
    seg.getValue = function() { return curVal; };
    seg.setValue = function(v, quiet) {
      curVal = v != null ? String(v) : opts[0].value;
      syncSeg();
      if (!quiet && typeof cfg.onChange === 'function') {
        const found = opts.find(function(o) { return o.value === curVal; });
        cfg.onChange(curVal, found ? (found.raw || found) : null);
      }
      return curVal;
    };
    return seg;
  }

  const btn = h('button', {
    type: 'button',
    id: cfg.id || false,
    class: 'brass-pill bt-unit-pill' + (cfg.className ? ' ' + cfg.className : ''),
    'aria-label': cfg.ariaLabel || 'Cycle unit',
    style: 'min-height:44px;min-width:44px;border-radius:999px;padding:6px 12px;display:inline-flex;align-items:center;justify-content:center;gap:5px'
  });
  const txtEl = h('span', { class: 'tnum bt-unit-pill-val' });
  const rotEl = h('span', { 'aria-hidden': 'true', style: 'font-size:11px;opacity:0.75', text: '\u21BB' });
  btn.append(txtEl, rotEl);

  function syncCycle() {
    const found = opts.find(function(o) { return o.value === curVal; }) || opts[0];
    txtEl.textContent = found ? found.label : curVal;
    btn.setAttribute('data-unit-val', found ? found.value : curVal);
  }
  syncCycle();

  btn.addEventListener('click', function() {
    const idx = opts.findIndex(function(o) { return o.value === curVal; });
    const next = opts[(idx + 1) % opts.length];
    curVal = next.value;
    syncCycle();
    try { if (typeof BTAudio !== 'undefined' && BTAudio && BTAudio.playUiClick) BTAudio.playUiClick(); } catch (e) {}
    _hapticTick();
    if (typeof cfg.onChange === 'function') cfg.onChange(next.value, next.raw || next);
  });

  btn.getValue = function() { return curVal; };
  btn.setValue = function(v, quiet) {
    curVal = v != null ? String(v) : opts[0].value;
    syncCycle();
    if (!quiet && typeof cfg.onChange === 'function') {
      const found = opts.find(function(o) { return o.value === curVal; });
      cfg.onChange(curVal, found ? (found.raw || found) : null);
    }
    return curVal;
  };
  return btn;
}

function renderDataPlaque(cfg) {
  cfg = cfg || {};
  const cols = Array.isArray(cfg.columns) ? cfg.columns : [];
  const rows = Array.isArray(cfg.rows) ? cfg.rows : [];
  const gridCols = cols.length
    ? ('minmax(84px,1.25fr) ' + cols.map(function() { return 'minmax(0,1fr)'; }).join(' '))
    : '1fr';

  const card = h('section', {
    id: cfg.id || false,
    class: 'kraft-tag bt-data-plaque' + (cfg.className ? ' ' + cfg.className : '')
  });

  if (cfg.title || cfg.subtitle || cfg.badge) {
    card.appendChild(h('div', { class: 'bt-data-plaque-head' },
      h('div', { style: 'min-width:0' },
        cfg.title ? h('h3', { class: 'font-roaster bt-data-plaque-title', text: cfg.title }) : null,
        cfg.subtitle ? h('div', { class: 'bt-data-plaque-sub', text: cfg.subtitle }) : null
      ),
      cfg.badge ? h('span', { class: 'brass-pill bt-data-plaque-badge', text: cfg.badge }) : null
    ));
  }

  const stitched = h('div', { class: 'kraft-stitched bt-data-plaque-body' });

  if (cols.length) {
    const hdr = h('div', {
      class: 'bt-data-plaque-row is-header',
      style: 'grid-template-columns:' + gridCols
    },
      h('div', { class: 'bt-data-plaque-cell is-label', text: '' }),
      cols.map(function(c) {
        const align = c && c.align ? ('text-align:' + c.align) : 'text-align:right';
        return h('div', { class: 'bt-data-plaque-cell is-colhead', style: align, text: String((c && c.label) || '') });
      })
    );
    stitched.appendChild(hdr);
  }

  rows.forEach(function(row) {
    if (!row) return;
    const isClickable = typeof row.onClick === 'function';
    const rowEl = h(isClickable ? 'button' : 'div', {
      type: isClickable ? 'button' : false,
      class: 'bt-data-plaque-row' + (row.active ? ' is-active' : '') + (isClickable ? ' is-clickable' : ''),
      style: 'grid-template-columns:' + gridCols,
      onclick: isClickable ? row.onClick : false
    });
    const lblCell = h('div', { class: 'bt-data-plaque-cell is-label' },
      h('span', { text: String(row.label || '') }),
      row.delta ? h('span', { class: 'bt-data-plaque-delta tnum', text: String(row.delta) }) : null
    );
    rowEl.appendChild(lblCell);

    const cells = Array.isArray(row.cells) ? row.cells : [];
    cells.forEach(function(cellVal, cIdx) {
      const colMeta = cols[cIdx] || {};
      const align = colMeta.align ? ('text-align:' + colMeta.align) : 'text-align:right';
      const isWinner = row.winnerIdx === cIdx;
      const cellEl = h('div', {
        class: 'bt-data-plaque-cell tnum' + (isWinner ? ' is-winner' : ''),
        style: align
      });
      if (cellVal && cellVal.nodeType) cellEl.appendChild(cellVal);
      else cellEl.textContent = cellVal != null ? String(cellVal) : '';
      rowEl.appendChild(cellEl);
    });
    stitched.appendChild(rowEl);
  });

  card.appendChild(stitched);
  if (cfg.footer) {
    const footEl = h('div', { class: 'bt-data-plaque-footer' });
    if (cfg.footer.nodeType) footEl.appendChild(cfg.footer);
    else footEl.textContent = String(cfg.footer);
    card.appendChild(footEl);
  }
  return card;
}

const BTTactile = {
  BTNumberStepper: BTNumberStepper,
  BTPrecisionKeypad: BTPrecisionKeypad,
  BTGoldenSipClock: BTGoldenSipClock,
  BTChronoDial: BTChronoDial,
  BTLivingPrismCockpit: BTChronoDial,
  BTExtractionWavesLive: BTExtractionWavesLive,
  BTExplainerPill: BTExplainerPill,
  explainerPill: BTExplainerPill,
  BTR2ReadinessBadge: BTR2ReadinessBadge,
  r2ReadinessBadge: BTR2ReadinessBadge,
  renderStampSelector: renderStampSelector,
  renderDrawerPicker: renderDrawerPicker,
  renderUnitPill: renderUnitPill,
  renderDataPlaque: renderDataPlaque,
  bindHoldPeek: BTScienceLens.bindHoldPeek,
  BTBeanjaminVoice: typeof BTBeanjaminVoice !== 'undefined' ? BTBeanjaminVoice : undefined,
  BTBeanjaminCatalog: typeof BTBeanjaminCatalog !== 'undefined' ? BTBeanjaminCatalog : undefined,
  buildScreenOverviewCard: typeof buildScreenOverviewCard !== 'undefined' ? buildScreenOverviewCard : undefined,
  buildFieldHelpButton: typeof buildFieldHelpButton !== 'undefined' ? buildFieldHelpButton : undefined,
  openFieldHelpSheet: typeof openFieldHelpSheet !== 'undefined' ? openFieldHelpSheet : undefined
};

if (typeof BTShell !== 'undefined' && BTShell) {
  BTShell.explainerPill = BTExplainerPill;
  BTShell.r2ReadinessBadge = BTR2ReadinessBadge;
  BTShell.BTNumberStepper = BTNumberStepper;
  BTShell.BTGoldenSipClock = BTGoldenSipClock;
  BTShell.BTChronoDial = BTChronoDial;
  BTShell.BTLivingPrismCockpit = BTChronoDial;
  BTShell.BTExtractionWavesLive = BTExtractionWavesLive;
  BTShell.renderStampSelector = renderStampSelector;
  BTShell.renderDrawerPicker = renderDrawerPicker;
  BTShell.renderUnitPill = renderUnitPill;
  BTShell.renderDataPlaque = renderDataPlaque;
  BTShell.BTTactile = BTTactile;
}

if (typeof window !== 'undefined') {
  window.BTTactile = BTTactile;
  window.BTNumberStepper = BTNumberStepper;
  window.BTPrecisionKeypad = BTPrecisionKeypad;
  window.BTGoldenSipClock = BTGoldenSipClock;
  window.BTChronoDial = BTChronoDial;
  window.BTLivingPrismCockpit = BTChronoDial;
  window.BTExtractionWavesLive = BTExtractionWavesLive;
}
