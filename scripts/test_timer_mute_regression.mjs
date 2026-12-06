#!/usr/bin/env node
// Regression test: Brew Timer Mute ('silent') mode must emit 0 Web Audio oscillators,
// 0 speechSynthesis/native TTS calls, and 0 Beanjamin MP3 plays across full timer lifecycle.

import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { startStaticServer } from './e2e_release/lib/preview_server.mjs';
import { createRunner, launchEdgeCdp } from './e2e_release/lib/edge_cdp.mjs';
import { clickSelector, evalFn, setViewport, sleep } from './e2e_release/lib/interaction.mjs';
import { assertBooted, navigateDock } from './e2e_release/lib/assertions.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

async function main() {
  const srv = await startStaticServer({ rootDir: REPO_ROOT, serveWww: true });
  const edge = await launchEdgeCdp();
  try {
    const runner = createRunner({
      edgeRef: { current: edge },
      recycleEdge: async () => edge,
      baseUrl: srv.baseUrl,
      repoRoot: REPO_ROOT,
      opts: {}
    });

    const result = await runner.withIsolatedPage(async (page) => {
      await setViewport(page, { key: '412x915', width: 412, height: 915, deviceScaleFactor: 2, mobile: true });
      await page.send('Page.addScriptToEvaluateOnNewDocument', {
        source: `
          (function() {
            window.__btTimeOffsetMs = 0;
            const OrigDateNow = Date.now.bind(Date);
            Date.now = function() { return OrigDateNow() + (window.__btTimeOffsetMs || 0); };
            window.__btMuteReg = { osc: [], speech: [], mp3: [] };

            const OrigAC = window.AudioContext || window.webkitAudioContext;
            if (OrigAC) {
              const PatchedAC = function() {
                const ctx = new OrigAC(...arguments);
                const origOsc = ctx.createOscillator.bind(ctx);
                ctx.createOscillator = function() {
                  const o = origOsc();
                  const origSet = o.frequency.setValueAtTime.bind(o.frequency);
                  let setHz = null;
                  o.frequency.setValueAtTime = function(v, t) { setHz = v; return origSet(v, t); };
                  const origStart = o.start.bind(o);
                  o.start = function() {
                    window.__btMuteReg.osc.push({ hz: setHz, type: o.type, t: window.__btTimeOffsetMs });
                    return origStart(...arguments);
                  };
                  return o;
                };
                return ctx;
              };
              PatchedAC.prototype = OrigAC.prototype;
              window.AudioContext = PatchedAC;
              window.webkitAudioContext = PatchedAC;
            }

            if (window.speechSynthesis && typeof window.speechSynthesis.speak === 'function') {
              const origSpeak = window.speechSynthesis.speak.bind(window.speechSynthesis);
              window.speechSynthesis.speak = function(utt) {
                const txt = utt && utt.text ? String(utt.text) : '';
                if (txt.trim()) window.__btMuteReg.speech.push({ text: txt, t: window.__btTimeOffsetMs });
                try { return origSpeak(utt); } catch (_) { return undefined; }
              };
            }

            if (typeof HTMLAudioElement !== 'undefined' && HTMLAudioElement.prototype.play) {
              const origPlay = HTMLAudioElement.prototype.play;
              HTMLAudioElement.prototype.play = function() {
                window.__btMuteReg.mp3.push({ src: this.currentSrc || this.src || '', t: window.__btTimeOffsetMs });
                return origPlay.apply(this, arguments);
              };
            }
          })();
        `
      });

      await page.goto('/index.html');
      await assertBooted(page);
      await navigateDock(page, 'timer');
      await sleep(150);

      for (let i = 0; i < 6; i++) {
        const mode = await evalFn(page, () => window.BTAudio && window.BTAudio.mode());
        if (mode === 'silent') break;
        await clickSelector(page, '#bt-timer-audio-cycle-pill');
        await sleep(80);
      }

      const modeCheck = await evalFn(page, () => ({
        btAudioMode: window.BTAudio ? window.BTAudio.mode() : null
      }));
      assert.equal(modeCheck.btAudioMode, 'silent', 'Expected timer audio mode to cycle to silent');

      await evalFn(page, () => {
        window.__btMuteReg.osc.length = 0;
        window.__btMuteReg.speech.length = 0;
        window.__btMuteReg.mp3.length = 0;
      });

      await clickSelector(page, '#bt-timer-start-pause-btn');
      await sleep(150);
      await evalFn(page, () => { window.__btTimeOffsetMs = 190000; });
      await sleep(250);
      await evalFn(page, () => {
        const sb = document.querySelector('#bt-timer-stop-btn');
        if (sb) sb.click();
      });
      await sleep(150);

      return evalFn(page, () => window.__btMuteReg);
    });

    assert.equal(result.osc.length, 0, `Mute mode leaked ${result.osc.length} Web Audio oscillator(s): ${JSON.stringify(result.osc)}`);
    assert.equal(result.speech.length, 0, `Mute mode leaked ${result.speech.length} speech call(s): ${JSON.stringify(result.speech)}`);
    assert.equal(result.mp3.length, 0, `Mute mode leaked ${result.mp3.length} audio file play(s): ${JSON.stringify(result.mp3)}`);
    console.log('[PASS] Timer Mute mode stayed 100% silent (osc=0, speech=0, mp3=0).');
  } finally {
    await edge.close().catch(() => {});
    await srv.close().catch(() => {});
  }
}

main().catch((err) => {
  console.error('[FAIL] test_timer_mute_regression:', err.message || err);
  process.exitCode = 1;
});
