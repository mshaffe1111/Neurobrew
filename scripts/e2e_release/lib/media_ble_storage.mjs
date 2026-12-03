// Media (<video> & Gemini TTS / BTAudio), xBloom BLE 0xFFE1/0xFFE2 GATT Mock,
// BTStorage (ALL_18_LS_KEYS + IDB + 3-CSV), and PWA (manifest/sw/version.json) Helpers

import assert from 'node:assert/strict';
import {
  AUDIO_MANIFEST_PATH,
  EXTRA_LS_KEYS,
  HERO_STAGE_IMG_PATH,
  HERO_VIDEO_PATH,
  HISTORY_COLUMNS_129,
  IDB_STORES,
  LS_KEYS_18,
  PRICE_COLUMNS_17,
  SHOP_COLUMNS_26
} from './contracts.mjs';
import { evalFn, sleep } from './interaction.mjs';

export async function assertHeroStagePolish(page, { dwellMs = 400, checkPolishMotion = true } = {}) {
  const initial = await evalFn(page, async (manifestUrl) => {
    let manifestHeroVideo = null;
    try {
      const mRes = await fetch(manifestUrl, { cache: 'no-store' });
      if (mRes.ok) {
        const doc = await mRes.json();
        if (doc && typeof doc.heroVideo === 'string' && doc.heroVideo.trim()) {
          manifestHeroVideo = doc.heroVideo.trim();
        }
      }
    } catch {}

    // If any <video> is still fetching initial source (networkState === 2), allow brief settle so <source> 404 -> networkState 3 is caught
    const loadingDeadline = Date.now() + 1000;
    while (
      Date.now() < loadingDeadline &&
      Array.from(document.querySelectorAll('video')).some((vel) => vel.networkState === 2 && vel.readyState === 0)
    ) {
      await new Promise((r) => setTimeout(r, 25));
    }

    const videoErrors = [];
    for (const vel of document.querySelectorAll('video')) {
      const sourceSrcs = Array.from(vel.querySelectorAll('source'))
        .map((s) => s.getAttribute('src') || '')
        .filter(Boolean);
      const hasAnySource = Boolean(vel.getAttribute('src')) || vel.querySelectorAll('source').length > 0;
      const noSourceFailure = vel.networkState === 3 && hasAnySource;
      if (vel.error !== null || noSourceFailure) {
        videoErrors.push({
          id: vel.id || '',
          src: vel.currentSrc || vel.getAttribute('src') || sourceSrcs[0] || '',
          code: vel.error ? vel.error.code : 'NETWORK_NO_SOURCE',
          networkState: vel.networkState,
          message: vel.error ? (vel.error.message || '') : 'All <source> candidates failed (networkState=3)'
        });
      }
    }

    const img = document.getElementById('hero-stage-img');
    const imgRect = img ? img.getBoundingClientRect() : null;
    const imgCs = img ? getComputedStyle(img) : null;
    const imgState = img ? {
      exists: true,
      hidden: Boolean(img.hidden),
      display: imgCs.display,
      visibility: imgCs.visibility,
      src: img.currentSrc || img.getAttribute('src') || '',
      attrSrc: img.getAttribute('src') || '',
      complete: Boolean(img.complete),
      naturalWidth: img.naturalWidth || 0,
      naturalHeight: img.naturalHeight || 0,
      rectW: imgRect ? imgRect.width : 0,
      rectH: imgRect ? imgRect.height : 0
    } : { exists: false };

    const v = document.getElementById('hero-stage-video');
    const vCs = v ? getComputedStyle(v) : null;
    const vSourceSrcs = v
      ? Array.from(v.querySelectorAll('source')).map((s) => s.getAttribute('src') || '').filter(Boolean)
      : [];
    const videoState = v ? {
      exists: true,
      src: v.getAttribute('src') || v.currentSrc || '',
      sourceSrcs: vSourceSrcs,
      networkState: v.networkState,
      poster: v.getAttribute('poster') || '',
      loop: v.loop,
      muted: v.muted,
      playsInline: v.playsInline,
      autoplay: v.autoplay,
      paused: v.paused,
      readyState: v.readyState,
      videoWidth: v.videoWidth,
      videoHeight: v.videoHeight,
      duration: v.duration,
      currentTime: v.currentTime,
      error: v.error
        ? `${v.error.code}:${v.error.message || ''}`
        : (v.networkState === 3 && (Boolean(v.getAttribute('src')) || v.querySelectorAll('source').length > 0) ? 'NETWORK_NO_SOURCE' : null),
      display: vCs.display,
      hidden: v.hidden
    } : { exists: false };

    const heroBox = document.querySelector('.bt-bar-hero');
    const sunbeam = document.querySelector('.bt-bar-sunbeam');
    const steam = document.querySelector('.bt-bar-steam');
    const sunbeamCs = sunbeam ? getComputedStyle(sunbeam) : null;
    const steamCs = steam ? getComputedStyle(steam) : null;
    const wisps = Array.from(document.querySelectorAll('.bt-bar-steam .bt-steam-wisp')).map((w) => {
      const cs = getComputedStyle(w);
      return {
        display: cs.display,
        visibility: cs.visibility,
        animationName: cs.animationName,
        animationPlayState: cs.animationPlayState
      };
    });

    return {
      manifestHeroVideo,
      videoErrors,
      img: imgState,
      video: videoState,
      polish: {
        reducedMotion: Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches),
        mascotMotion: document.documentElement.getAttribute('data-mascot-motion') || 'on',
        heroBoxHeight: heroBox ? heroBox.getBoundingClientRect().height : 0,
        sunbeamExists: Boolean(sunbeam),
        sunbeamDisplay: sunbeamCs ? sunbeamCs.display : null,
        sunbeamVisibility: sunbeamCs ? sunbeamCs.visibility : null,
        sunbeamAnimName: sunbeamCs ? sunbeamCs.animationName : null,
        sunbeamPlayState: sunbeamCs ? sunbeamCs.animationPlayState : null,
        steamExists: Boolean(steam),
        steamDisplay: steamCs ? steamCs.display : null,
        steamVisibility: steamCs ? steamCs.visibility : null,
        wisps
      }
    };
  }, AUDIO_MANIFEST_PATH);

  assert.equal(
    initial.videoErrors.length,
    0,
    `Broken/erroring <video> element(s) detected: ${JSON.stringify(initial.videoErrors)}`
  );

  // Crisp ./icons/gouache/stage.webp must always be rendered & loaded in #hero-stage-img
  assert.equal(initial.img.exists, true, 'Missing <img id="hero-stage-img">');
  assert.equal(initial.img.hidden, false, '#hero-stage-img must not be hidden');
  assert.notEqual(initial.img.display, 'none', '#hero-stage-img must not be display:none');
  assert.notEqual(initial.img.visibility, 'hidden', '#hero-stage-img must not be visibility:hidden');
  assert.ok(
    initial.img.src.includes('icons/gouache/stage.webp') || initial.img.attrSrc.includes('stage.webp'),
    `#hero-stage-img src must reference ${HERO_STAGE_IMG_PATH}, got: ${initial.img.src}`
  );
  assert.equal(initial.img.complete, true, '#hero-stage-img did not finish loading');
  assert.ok(initial.img.naturalWidth > 0 && initial.img.naturalHeight > 0, `Invalid #hero-stage-img natural dimensions: ${initial.img.naturalWidth}x${initial.img.naturalHeight}`);
  assert.ok(initial.img.rectW > 0 && initial.img.rectH > 0, `Collapsed #hero-stage-img rect: ${initial.img.rectW}x${initial.img.rectH}`);

  // Subtle CSS steam & sunbeam polish in normal motion mode
  if (checkPolishMotion && !initial.polish.reducedMotion) {
    assert.notEqual(initial.polish.mascotMotion, 'off', 'data-mascot-motion must not be "off" in normal motion mode');
    assert.ok(initial.polish.heroBoxHeight > 0, '.bt-bar-hero height collapsed');
    assert.equal(initial.polish.sunbeamExists, true, 'Missing .bt-bar-sunbeam hero light polish');
    assert.notEqual(initial.polish.sunbeamDisplay, 'none', '.bt-bar-sunbeam must be visible in normal motion mode');
    assert.notEqual(initial.polish.sunbeamVisibility, 'hidden', '.bt-bar-sunbeam must not be visibility:hidden in normal motion mode');
    assert.notEqual(initial.polish.sunbeamAnimName, 'none', '.bt-bar-sunbeam animationName must be active in normal motion mode');
    assert.equal(initial.polish.sunbeamPlayState, 'running', `.bt-bar-sunbeam animationPlayState expected running, got ${initial.polish.sunbeamPlayState}`);
    assert.equal(initial.polish.steamExists, true, 'Missing .bt-bar-steam hero steam polish');
    assert.notEqual(initial.polish.steamDisplay, 'none', '.bt-bar-steam must be visible in normal motion mode');
    assert.notEqual(initial.polish.steamVisibility, 'hidden', '.bt-bar-steam must not be visibility:hidden in normal motion mode');
    assert.ok(initial.polish.wisps.length >= 3, `Expected >= 3 .bt-steam-wisp elements, got ${initial.polish.wisps.length}`);
    for (let i = 0; i < initial.polish.wisps.length; i++) {
      const w = initial.polish.wisps[i];
      assert.notEqual(w.display, 'none', `.bt-steam-wisp[${i}] must not be display:none in normal motion mode`);
      assert.notEqual(w.visibility, 'hidden', `.bt-steam-wisp[${i}] must not be visibility:hidden in normal motion mode`);
      assert.notEqual(w.animationName, 'none', `.bt-steam-wisp[${i}] animationName must be active in normal motion mode`);
      assert.equal(w.animationPlayState, 'running', `.bt-steam-wisp[${i}] animationPlayState expected running, got ${w.animationPlayState}`);
    }
  }

  // Video branch: strict playback check ONLY if manifest.heroVideo is set or an active sourced <video> is mounted
  const hasVideoSource = Boolean(initial.video.src || (initial.video.sourceSrcs && initial.video.sourceSrcs.length > 0));
  const videoActive = Boolean(initial.manifestHeroVideo) || (
    initial.video.exists &&
    hasVideoSource &&
    !initial.video.hidden &&
    initial.video.display !== 'none'
  );

  let after = null;
  if (videoActive) {
    assert.equal(initial.video.exists, true, 'manifest.heroVideo is set but <video id="hero-stage-video"> is missing');
    assert.ok(initial.video.poster.includes('stage.webp'), `Video poster must end in stage.webp, got: ${initial.video.poster}`);
    assert.equal(initial.video.loop, true, 'Hero video loop attribute must be true');
    assert.equal(initial.video.muted, true, 'Hero video must be muted for autoplay');
    assert.equal(initial.video.playsInline, true, 'Hero video playsInline must be true');
    assert.equal(initial.video.error, null, `Hero video reported media error: ${initial.video.error}`);
    assert.notEqual(initial.video.display, 'none', 'Hero video is display:none');
    assert.equal(initial.video.hidden, false, 'Hero video is hidden');
    assert.ok(initial.video.readyState >= 2, `Hero video readyState=${initial.video.readyState} (< 2)`);
    assert.ok(initial.video.videoWidth > 0 && initial.video.videoHeight > 0, `Hero video dimensions invalid: ${initial.video.videoWidth}x${initial.video.videoHeight}`);

    await sleep(dwellMs);
    after = await evalFn(page, () => {
      const v = document.getElementById('hero-stage-video');
      return v ? { currentTime: v.currentTime, paused: v.paused, error: v.error ? v.error.code : null } : null;
    });
    assert.ok(after, 'Hero video vanished during playback check');
    assert.equal(after.error, null, `Hero video error during playback: ${after.error}`);
    assert.equal(after.paused, false, 'Hero video paused unexpectedly during playback');
    const progressed = after.currentTime !== initial.video.currentTime || after.currentTime > 0;
    assert.ok(progressed, `Hero video currentTime did not advance (before=${initial.video.currentTime}, after=${after.currentTime})`);
  } else if (initial.video.exists) {
    // R2 deferred: if a dormant #hero-stage-video node exists, it must have no source and no error
    assert.equal(initial.video.error, null, `Dormant #hero-stage-video reported error: ${initial.video.error}`);
    assert.ok(
      !hasVideoSource && (initial.video.hidden || initial.video.display === 'none' || initial.video.paused),
      `Unexpected sourced/active #hero-stage-video when manifest.heroVideo is unset: ${JSON.stringify(initial.video)}`
    );
  }

  return { initial, after };
}

export async function assertHeroVideoPlaying(page, opts = {}) {
  return assertHeroStagePolish(page, opts);
}

export async function assertReducedMotionFallback(page) {
  await page.setReducedMotion(true);
  await page.reload();
  await sleep(250);
  const state = await evalFn(page, async () => {
    const loadingDeadline = Date.now() + 1000;
    while (
      Date.now() < loadingDeadline &&
      Array.from(document.querySelectorAll('video')).some((vel) => vel.networkState === 2 && vel.readyState === 0)
    ) {
      await new Promise((r) => setTimeout(r, 25));
    }

    const v = document.getElementById('hero-stage-video');
    const img = document.getElementById('hero-stage-img');
    const imgRect = img ? img.getBoundingClientRect() : null;
    const imgVisible = Boolean(
      img &&
      !img.hidden &&
      getComputedStyle(img).display !== 'none' &&
      getComputedStyle(img).visibility !== 'hidden' &&
      imgRect && imgRect.width > 0 && imgRect.height > 0
    );
    const videoErrors = [];
    for (const vel of document.querySelectorAll('video')) {
      const hasAnySource = Boolean(vel.getAttribute('src')) || vel.querySelectorAll('source').length > 0;
      const noSourceFailure = vel.networkState === 3 && hasAnySource;
      if (vel.error !== null || noSourceFailure) {
        videoErrors.push({
          id: vel.id || '',
          code: vel.error ? vel.error.code : 'NETWORK_NO_SOURCE',
          networkState: vel.networkState
        });
      }
    }
    const videoAbsentOrDormant = !v || (
      v.error === null &&
      v.networkState !== 3 &&
      (v.hidden || getComputedStyle(v).display === 'none' || v.paused)
    );
    const polishEls = Array.from(document.querySelectorAll('.bt-bar-sunbeam, .bt-bar-steam, .bt-steam-wisp')).map((el) => {
      const cs = getComputedStyle(el);
      const disabled = cs.display === 'none' || cs.animationName === 'none' || cs.animationPlayState === 'paused';
      return {
        cls: String(el.className || ''),
        display: cs.display,
        animationName: cs.animationName,
        animationPlayState: cs.animationPlayState,
        disabled
      };
    });
    return {
      reducedMatched: Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches),
      mascotMotion: document.documentElement.getAttribute('data-mascot-motion') || 'on',
      videoErrors,
      videoExists: Boolean(v),
      videoAbsentOrDormant,
      videoDisplay: v ? getComputedStyle(v).display : null,
      imgExists: Boolean(img),
      imgVisible,
      imgComplete: Boolean(img?.complete),
      imgNaturalWidth: img?.naturalWidth || 0,
      imgSrc: img?.currentSrc || img?.getAttribute('src') || '',
      polishEls,
      polishDisabled: polishEls.every((p) => p.disabled)
    };
  });
  assert.equal(state.reducedMatched, true, 'prefers-reduced-motion: reduce media query did not match');
  assert.equal(state.videoErrors.length, 0, `<video> reported error under reduced motion: ${JSON.stringify(state.videoErrors)}`);
  assert.equal(state.videoAbsentOrDormant, true, `Expected #hero-stage-video absent or hidden/paused with error===null under prefers-reduced-motion: reduce, got ${JSON.stringify(state)}`);
  if (state.mascotMotion !== 'off') {
    assert.ok(
      state.polishEls.length > 0,
      'Expected .bt-bar-sunbeam/.bt-bar-steam/.bt-steam-wisp polish elements in DOM when data-mascot-motion !== "off"'
    );
  }
  assert.equal(state.polishDisabled, true, `CSS steam/sunbeam polish must be paused or hidden under prefers-reduced-motion: reduce, got ${JSON.stringify(state.polishEls)}`);
  assert.equal(state.imgExists, true, 'Static fallback #hero-stage-img missing under reduced motion');
  assert.equal(state.imgVisible, true, 'Static fallback #hero-stage-img hidden under reduced motion');
  assert.ok(state.imgSrc.includes('stage.webp'), `Static fallback #hero-stage-img src unexpected: ${state.imgSrc}`);
  assert.ok(state.imgComplete && state.imgNaturalWidth > 0, `Static fallback #hero-stage-img failed to load: ${JSON.stringify(state)}`);
  return state;
}

export async function assertAudioManifestAndClips(page, { sampleLimit = 0 } = {}) {
  const result = await evalFn(page, async (manifestUrl, limit) => {
    const res = await fetch(manifestUrl, { cache: 'no-store' });
    if (!res.ok) return { error: `Manifest HTTP ${res.status}` };
    const manifest = await res.json();
    const clipsObj = manifest?.clips || {};
    const allEntries = Object.entries(clipsObj);
    const entries = (typeof limit === 'number' && Number.isFinite(limit) && limit > 0)
      ? allEntries.slice(0, limit)
      : allEntries;
    if (entries.length === 0) return { error: 'Manifest contains 0 clips' };

    const bad = [];
    const verified = [];
    for (const [key, url] of entries) {
      if (typeof url !== 'string' || !url.trim()) {
        bad.push({ key, url, status: 0, ct: '', bytes: 0, riff: '', reason: 'empty-url' });
        continue;
      }
      const r = await fetch(url, { cache: 'no-store' });
      const ct = r.headers.get('content-type') || '';
      const buf = new Uint8Array(await r.arrayBuffer());
      const riff = buf.length >= 12
        ? String.fromCharCode(buf[0], buf[1], buf[2], buf[3], buf[8], buf[9], buf[10], buf[11])
        : '';
      const isWav = /\.wav(\?|#|$)/i.test(url) || /audio\/(x-)?wav/i.test(ct);
      const validPayload = isWav ? riff === 'RIFFWAVE' : (/audio\//i.test(ct) || riff === 'RIFFWAVE');
      if (!r.ok || buf.length < 44 || !validPayload) {
        bad.push({ key, url, status: r.status, ct, bytes: buf.length, riff });
      } else {
        verified.push({ key, url, bytes: buf.length, riff });
      }
    }
    return {
      ok: bad.length === 0,
      version: manifest.version || null,
      model: manifest.model || null,
      totalClips: Object.keys(clipsObj).length,
      verifiedCount: verified.length,
      bad
    };
  }, AUDIO_MANIFEST_PATH, sampleLimit);

  assert.ok(result && !result.error, result?.error || 'Audio manifest check failed');
  assert.equal(result.ok, true, `Invalid/missing audio clips: ${JSON.stringify(result.bad)}`);
  return result;
}

export async function verifyBTAudioModes(page) {
  const out = await evalFn(page, async () => {
    const audio = window.BTAudio || window.BTTimerAudio;
    if (!audio) return { error: 'window.BTAudio missing' };
    const calls = [];
    const origSpeak = audio.speak ? audio.speak.bind(audio) : null;
    if (typeof audio.setMode === 'function') audio.setMode('voice');
    if (typeof audio.speakCue === 'function') {
      await audio.speakCue('beans');
      calls.push('speakCue:voice');
    } else if (origSpeak) {
      await origSpeak('Dialing in your beans.', { cue: 'beans' });
      calls.push('speak:voice');
    }
    if (typeof audio.setMode === 'function') audio.setMode('concise');
    if (typeof audio.speakCue === 'function') {
      await audio.speakCue('bloom');
      calls.push('speakCue:concise');
    } else if (origSpeak) {
      await origSpeak('Bloom', { mode: 'concise' });
      calls.push('speak:concise');
    }
    if (typeof audio.setMode === 'function') audio.setMode('silent');
    if (typeof audio.speak === 'function') {
      await audio.speak('Should be silent');
      calls.push('speak:silent');
    }
    if (typeof audio.setMode === 'function') audio.setMode('voice');
    return {
      ok: true,
      calls,
      hasSpeak: typeof audio.speak === 'function',
      hasSpeakCue: typeof audio.speakCue === 'function',
      hasSetMode: typeof audio.setMode === 'function'
    };
  });
  assert.ok(out && out.ok, out?.error || 'BTAudio verification failed');
  assert.equal(Boolean(out.hasSpeak || out.hasSpeakCue), true, 'window.BTAudio must implement speak() or speakCue()');
  assert.ok(Array.isArray(out.calls) && out.calls.length >= 2, `Expected >= 2 BTAudio voice/concise calls, got ${JSON.stringify(out.calls)}`);
  return out;
}

export async function installXBloomGattMock(page, { forceDropAll = false } = {}) {
  return evalFn(page, (dropAll) => {
    window.__xbMockTxCmds = [];
    window.__xbMockCrcBad = 0;
    window.__xbForceDropAll = Boolean(dropAll);
    window.__xbGattConnectCalls = 0;
    const Codecs = window.BTBleCodecs;
    if (!Codecs) throw new Error('window.BTBleCodecs missing');

    const makeNotify = (cmd, payload) => {
      const total = 12 + payload.length;
      const head = new Uint8Array(10 + payload.length);
      const dv = new DataView(head.buffer);
      head[0] = 0x58; head[1] = 0x02; head[2] = 0x07;
      dv.setUint16(3, cmd, true);
      dv.setUint32(5, total, true);
      head[9] = 0xC1;
      head.set(payload, 10);
      const crc = Codecs.checksums.crc16Kermit(head);
      const out = new Uint8Array(total);
      out.set(head, 0);
      out[total - 2] = crc[0];
      out[total - 1] = crc[1];
      return out;
    };

    const notifyListeners = [];
    const emitNotify = (u8) => {
      const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
      notifyListeners.forEach((fn) => fn({ target: { value: dv } }));
    };

    let rxReassembly = new Uint8Array(0);
    const ffe1Char = {
      uuid: '0000ffe1-0000-1000-8000-00805f9b34fb',
      properties: { read: false, write: true, writeWithoutResponse: true, notify: false, indicate: false },
      writeValueWithResponse: async () => { throw new Error('FFE1 rejects Write Request (must use writeValueWithoutResponse)'); },
      writeValueWithoutResponse: async (buf) => {
        const part = Codecs.toU8(buf);
        if (part.length > 20) {
          throw new Error('InvalidModificationError: GATT Error: invalid attribute length (>20B ATT MTU)');
        }
        const merged = new Uint8Array(rxReassembly.length + part.length);
        merged.set(rxReassembly, 0);
        merged.set(part, rxReassembly.length);
        rxReassembly = merged;
        if (rxReassembly.length < 9) return;
        const declaredLen = new DataView(rxReassembly.buffer, rxReassembly.byteOffset, rxReassembly.byteLength).getUint32(5, true);
        if (rxReassembly.length < declaredLen) return;
        const u8 = rxReassembly.slice(0, declaredLen);
        rxReassembly = rxReassembly.slice(declaredLen);

        const crc = Codecs.checksums.crc16Kermit(u8.subarray(0, u8.length - 2));
        if (u8[u8.length - 2] !== crc[0] || u8[u8.length - 1] !== crc[1]) {
          window.__xbMockCrcBad++;
          return;
        }
        const cmd = u8[3] | (u8[4] << 8);
        window.__xbMockTxCmds.push(cmd);
        setTimeout(() => {
          emitNotify(makeNotify(cmd, new Uint8Array(16)));
          if (cmd === 8100) {
            const infoPl = new Uint8Array(63);
            const enc = new TextEncoder();
            infoPl.set(enc.encode('XB889900'), 0);
            infoPl.set(enc.encode('Studio'), 13);
            infoPl.set(enc.encode('V12.0D.500'), 19);
            infoPl[33] = 1;
            infoPl[37] = 72;
            const infoFrame = makeNotify(40521, infoPl);
            for (let off = 0; off < infoFrame.length; off += 20) {
              emitNotify(infoFrame.subarray(off, Math.min(infoFrame.length, off + 20)));
            }
          }
        }, 20);
      }
    };

    const ffe2Char = {
      uuid: '0000ffe2-0000-1000-8000-00805f9b34fb',
      properties: { read: true, write: false, writeWithoutResponse: false, notify: true, indicate: false },
      addEventListener: (ev, fn) => { if (ev === 'characteristicvaluechanged') notifyListeners.push(fn); },
      removeEventListener: () => {},
      startNotifications: async () => ffe2Char,
      stopNotifications: async () => {}
    };

    const ffe3HungChar = {
      uuid: '0000ffe3-0000-1000-8000-00805f9b34fb',
      properties: { read: true, write: false, writeWithoutResponse: false, notify: true, indicate: false },
      addEventListener: () => {},
      removeEventListener: () => {},
      startNotifications: () => new Promise(() => {})
    };

    const otaTrapChar = {
      uuid: '12a24d2e-fe14-488e-93d2-173cffe10000',
      properties: { writeWithoutResponse: true },
      writeValueWithoutResponse: async () => { throw new Error('FATAL: wrote brew command to OTA flasher characteristic!'); }
    };

    const otaSvc = {
      uuid: '12a24d2e-fe14-488e-93d2-173cffe00000',
      getCharacteristics: async () => [otaTrapChar]
    };

    const cmdSvc = {
      uuid: '0000e0ff-0000-1000-8000-00805f9b34fb',
      getCharacteristics: async () => [ffe2Char, ffe1Char, ffe3HungChar],
      getCharacteristic: async (cu) => String(cu).includes('ffe1') ? ffe1Char : (String(cu).includes('ffe3') ? ffe3HungChar : ffe2Char)
    };

    const mockDev = {
      id: 'xbloom-mock-hw-1',
      name: 'XBLOOM 889900',
      addEventListener: () => {},
      removeEventListener: () => {},
      gatt: {
        connected: true,
        connect: async () => {
          window.__xbGattConnectCalls++;
          return {
            connected: true,
            getPrimaryServices: async () => {
              if (window.__xbForceDropAll || window.__xbGattConnectCalls === 1) {
                throw new Error('NetworkError: GATT Server is disconnected.');
              }
              return [otaSvc, cmdSvc];
            },
            getPrimaryService: async (u) => {
              if (window.__xbForceDropAll || window.__xbGattConnectCalls === 1) {
                throw new Error('NetworkError: GATT Server is disconnected.');
              }
              if (String(u).includes('e0ff')) return cmdSvc;
              throw new Error('NotFoundError');
            }
          };
        },
        disconnect: () => {}
      }
    };

    Object.defineProperty(navigator, 'bluetooth', {
      configurable: true,
      value: {
        requestDevice: async () => mockDev,
        getDevices: async () => [mockDev]
      }
    });
    return true;
  }, forceDropAll);
}

export async function verifyXBloomCodecs(page) {
  const res = await evalFn(page, () => {
    const codecs = window.BTBleCodecs;
    if (!codecs?.commands?.encodeXBloomRecipePayload) {
      return { error: 'BTBleCodecs.commands.encodeXBloomRecipePayload missing' };
    }
    const enc = codecs.commands.encodeXBloomRecipePayload;

    const whole = Array.from(enc({
      model: 'studio',
      wholeBean: true,
      grindStep: 42,
      rpm: 70,
      doseG: 15,
      ratio: 17,
      pours: [{ volumeMl: 45, temp: 93, pattern: 'spiral', flowRateMls: 3.3, pauseS: 35, agitation: 'after' }]
    }));

    // All 7 pre-ground safety gate triggers
    const triggers = [
      Array.from(enc({ model: 'studio', wholeBean: true, grindStep: 42, doseG: 15, ratio: 16 }, { preGround: true })),
      Array.from(enc({ model: 'studio', preGround: true, grindStep: 42, doseG: 15, ratio: 16 })),
      Array.from(enc({ model: 'studio', useExternalGrinder: true, grindStep: 42, doseG: 15, ratio: 16 })),
      Array.from(enc({ model: 'studio', grindMode: 'preground', grindStep: 42, doseG: 15, ratio: 16 })),
      Array.from(enc({ model: 'studio', grindStep: 0, doseG: 15, ratio: 16 })),
      Array.from(enc({ model: 'studio', grindStep: 0xFE, doseG: 15, ratio: 16 })),
      Array.from(enc({ model: 'studio', grindStep: null, doseG: 15, ratio: 16 }))
    ];

    const origClamp = Array.from(enc({ model: 'xbloom-original', wholeBean: true, grindStep: 99, doseG: 40, ratio: 30 }));
    const studioClamp = Array.from(enc({ model: 'studio', wholeBean: true, grindStep: -5, doseG: 2, ratio: 2 }));
    const split200 = Array.from(enc({
      model: 'studio',
      wholeBean: true,
      grindStep: 42,
      doseG: 15,
      ratio: 16,
      pours: [{ volumeMl: 200, temp: 93 }]
    }));
    const manyPours = Array.from(enc({
      model: 'studio',
      wholeBean: true,
      grindStep: 42,
      doseG: 15,
      ratio: 16,
      pours: Array.from({ length: 15 }, () => ({ volumeMl: 20, temp: 93 }))
    }));

    return { whole, triggers, origClamp, studioClamp, split200, manyPours };
  });

  assert.ok(res && !res.error, res?.error || 'Codec check failed');
  assert.equal(res.whole[0], 0x58);
  assert.equal(res.whole[1], 0x42);
  assert.equal(res.whole[2], 0x41);
  assert.equal(res.whole[4], 15);
  assert.equal(res.whole[5], 170);
  assert.equal(res.whole[6], 42);
  assert.equal(res.whole[7], 70);

  for (let i = 0; i < res.triggers.length; i++) {
    const f = res.triggers[i];
    assert.equal(f[2], 0x44, `Pre-ground trigger #${i} opcode expected 0x44, got 0x${f[2].toString(16)}`);
    assert.equal(f[6], 0xFE, `Pre-ground trigger #${i} grindByte expected 0xFE, got 0x${f[6].toString(16)}`);
    assert.equal(f[7], 0x00, `Pre-ground trigger #${i} rpmByte expected 0x00, got 0x${f[7].toString(16)}`);
  }

  assert.equal(res.origClamp[6], 30, 'Original grind upper clamp 30');
  assert.equal(res.origClamp[7], 85, 'Original rpm fixed 85');
  assert.equal(res.origClamp[4], 25, 'Dose upper clamp 25');
  assert.equal(res.origClamp[5], 250, 'Ratio upper clamp 250');

  assert.equal(res.studioClamp[6], 1, 'Studio grind lower clamp 1');
  assert.equal(res.studioClamp[4], 8, 'Dose lower clamp 8');
  assert.equal(res.studioClamp[5], 80, 'Ratio lower clamp 80');

  assert.ok(res.split200[8] >= 2, '200mL pour must split into >= 2 segments (127mL cap)');
  assert.equal(res.split200[9], 127, 'First split segment must be 127mL');
  assert.equal(res.split200[15], 73, 'Second split segment must be 73mL');
  assert.ok(res.manyPours[8] <= 12, `Segment ceiling <= 12 violated: ${res.manyPours[8]}`);
  assert.ok(res.manyPours[3] <= 5 + 12 * 6, `Payload length ceiling violated: ${res.manyPours[3]}`);
  return res;
}

export async function verifyStorageAndCsvBaseline(page) {
  const res = await evalFn(page, async (expected18, extraKeys, histCols129, priceCols17, shopCols26) => {
    const st = window.BTStorage;
    if (!st) return { error: 'BTStorage missing' };

    const has18 = Array.isArray(st.ALL_18_LS_KEYS) && expected18.every((k) => st.ALL_18_LS_KEYS.includes(k));
    if (!has18) return { error: 'ALL_18_LS_KEYS mismatch' };

    const row = st.buildRow({ id: 'smoke-v81-1', coffee_name: 'Smoke Worka', roaster: 'Sey', my_rating_stars: '4.5' });
    st.keepInBrowser(row);
    const hist = st.getHistory();
    if (!hist || !hist.objs || !hist.objs.some((o) => o.id === 'smoke-v81-1')) {
      return { error: 'keepInBrowser failed to persist row' };
    }
    if (!hist.ex || !hist.ex.header || hist.ex.header.length !== histCols129.length) {
      return { error: `History CSV header count ${hist.ex?.header?.length} !== ${histCols129.length}` };
    }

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

    const snap = await st.ensurePreMigrationSnapshot({ targetSchema: '6.0' });
    const openDbStore = (dbName, storeName) => new Promise((resolve) => {
      const req = indexedDB.open(dbName, 1);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(storeName)) db.createObjectStore(storeName);
      };
      req.onsuccess = () => {
        const db = req.result;
        const ok = db.objectStoreNames.contains(storeName);
        db.close();
        resolve(ok);
      };
      req.onerror = () => resolve(false);
    });
    const idbVaultOk = await openDbStore('brew-and-cup-vault', 'snapshots');
    const idbFilesOk = await openDbStore('brew-and-cup-files', 'handles');

    return {
      ok: true,
      snapTier: snap?.tier,
      idbVaultOk,
      idbFilesOk,
      rows: hist.objs.length,
      extraKeySample: extraKeys.length
    };
  }, LS_KEYS_18, EXTRA_LS_KEYS, HISTORY_COLUMNS_129, PRICE_COLUMNS_17, SHOP_COLUMNS_26);

  assert.ok(res && res.ok, res?.error || 'Storage/codec check failed');
  assert.equal(res.idbVaultOk, true, 'IDB brew-and-cup-vault store missing');
  assert.equal(res.idbFilesOk, true, 'IDB brew-and-cup-files store missing');
  return res;
}

export async function verifyPwaManifestAndSw(page) {
  const res = await evalFn(page, async (audioManifestUrl) => {
    const mRes = await fetch('./manifest.webmanifest', { cache: 'no-store' });
    if (!mRes.ok) return { error: `manifest.webmanifest HTTP ${mRes.status}` };
    const manifest = await mRes.json();

    const swRes = await fetch('./sw.js', { cache: 'no-store' });
    if (!swRes.ok) return { error: `sw.js HTTP ${swRes.status}` };
    const swText = await swRes.text();

    const vRes = await fetch('./version.json', { cache: 'no-store' });
    if (!vRes.ok) return { error: `version.json HTTP ${vRes.status}` };
    const versionJson = await vRes.json();

    const aRes = await fetch(audioManifestUrl, { cache: 'no-store' });
    if (!aRes.ok) return { error: `audio manifest HTTP ${aRes.status}` };
    const audioManifest = await aRes.json();
    const hasHeroVideo = Boolean(
      audioManifest &&
      typeof audioManifest.heroVideo === 'string' &&
      audioManifest.heroVideo.trim()
    );

    return {
      ok: true,
      manifestDisplay: manifest.display,
      manifestStartUrl: manifest.start_url,
      manifestIconsCount: Array.isArray(manifest.icons) ? manifest.icons.length : 0,
      hasHeroVideo,
      swHasLegacyV8: swText.includes('icons/v8/'),
      swHasGouache: swText.includes('icons/gouache/'),
      swHasStageWebp: swText.includes('stage.webp'),
      swHasVideo: swText.includes('beantelligence_cafe_loop.mp4'),
      swHasAudio: swText.includes('audio/beanjamin/'),
      versionJson
    };
  }, AUDIO_MANIFEST_PATH);

  assert.ok(res && res.ok, res?.error || 'PWA check failed');
  assert.equal(res.manifestDisplay, 'standalone', 'manifest display must be standalone');
  assert.ok(res.manifestIconsCount >= 4, 'manifest.webmanifest icons missing');
  assert.equal(res.swHasLegacyV8, false, 'sw.js still contains legacy icons/v8/ precache paths');
  assert.equal(res.swHasGouache, true, 'sw.js missing icons/gouache/ precache paths');
  assert.equal(res.swHasStageWebp, true, 'sw.js missing stage.webp precache path');
  if (res.hasHeroVideo) {
    assert.equal(res.swHasVideo, true, 'sw.js missing heroVideo video/beantelligence_cafe_loop.mp4 precache path');
  } else {
    assert.equal(res.swHasVideo, false, 'sw.js must not precache deferred video/beantelligence_cafe_loop.mp4 when manifest.heroVideo is unset');
  }
  assert.equal(res.swHasAudio, true, 'sw.js missing audio/beanjamin/ precache paths');
  assert.ok(res.versionJson && res.versionJson.build, 'version.json missing build field');
  return res;
}

export { HERO_STAGE_IMG_PATH, HERO_VIDEO_PATH, IDB_STORES };
