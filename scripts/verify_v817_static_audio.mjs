#!/usr/bin/env node
// BeanTelligence v8.1.7 Static °C / Audio Asset & Timer Audio Cue Smoke Verifier
// Zero external dependencies (Node ESM built-ins + headless Edge CDP).

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { startStaticServer } from './e2e_release/lib/preview_server.mjs';
import { createRunner, launchEdgeCdp } from './e2e_release/lib/edge_cdp.mjs';
import { clickSelector, evalFn, setViewport, sleep } from './e2e_release/lib/interaction.mjs';
import { assertBooted, navigateDock } from './e2e_release/lib/assertions.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

function listFilesRecursive(dir, exts) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...listFilesRecursive(full, exts));
    } else if (!exts || exts.some((e) => entry.name.toLowerCase().endsWith(e))) {
      out.push(full);
    }
  }
  return out.sort();
}

export function scanUserVisibleCelsius(repoRoot = REPO_ROOT) {
  const targets = [
    ...listFilesRecursive(path.join(repoRoot, 'src', 'v6', 'ui'), ['.js']),
    ...listFilesRecursive(path.join(repoRoot, 'src', 'v6', 'html'), ['.html']),
    path.join(repoRoot, 'src', 'v6', 'core', '04-machines-innovations.js'),
    path.join(repoRoot, 'src', 'v6', 'core', '05-encyclopedia-db.js')
  ].filter((p) => fs.existsSync(p));

  const celsiusPattern = /(?:°|\\u00[bB]0|\\x[bB]0|&deg;)\s*C\b/;
  const hits = [];

  for (const absPath of targets) {
    const relPath = path.relative(repoRoot, absPath).replace(/\\/g, '/');
    const lines = fs.readFileSync(absPath, 'utf8').split(/\r?\n/);
    let inBlockComment = false;
    for (let i = 0; i < lines.length; i++) {
      const raw = lines[i];
      const trimmed = raw.trim();

      if (inBlockComment) {
        if (trimmed.includes('*/')) inBlockComment = false;
        continue;
      }
      if (trimmed.startsWith('/*')) {
        if (!trimmed.includes('*/')) inBlockComment = true;
        continue;
      }
      if (trimmed.startsWith('//') || trimmed.startsWith('<!--')) continue;

      // Strip trailing inline // comment if outside quotes (simple heuristic)
      const codeOnly = raw.replace(/\/\*[\s\S]*?\*\//g, '');
      if (celsiusPattern.test(codeOnly)) {
        hits.push({
          file: relPath,
          line: i + 1,
          snippet: trimmed.slice(0, 140)
        });
      }
    }
  }

  return {
    scannedFiles: targets.length,
    hitCount: hits.length,
    hits
  };
}

export function verifyBeanjaminAudioCounts(repoRoot = REPO_ROOT) {
  const dirs = [
    { key: 'audio/beanjamin', dir: path.join(repoRoot, 'audio', 'beanjamin') },
    { key: 'mobile/www/audio/beanjamin', dir: path.join(repoRoot, 'mobile', 'www', 'audio', 'beanjamin') }
  ];

  const results = [];
  const errors = [];

  for (const item of dirs) {
    if (!fs.existsSync(item.dir)) {
      errors.push(`Missing directory: ${item.key}`);
      results.push({ key: item.key, exists: false, mp3Count: 0, wavCount: 0, manifestOk: false });
      continue;
    }
    const files = fs.readdirSync(item.dir);
    const mp3Count = files.filter((f) => f.toLowerCase().endsWith('.mp3')).length;
    const wavCount = files.filter((f) => f.toLowerCase().endsWith('.wav')).length;
    const manifestPath = path.join(item.dir, 'manifest.json');
    let manifestOk = false;
    let manifestClipCount = 0;
    let manifestWavRefs = 0;

    if (fs.existsSync(manifestPath)) {
      try {
        const man = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
        const clips = Object.values(man.clips || {});
        manifestClipCount = clips.length;
        manifestWavRefs = clips.filter((v) => /\.wav(\?|$)/i.test(String(v))).length;
        manifestOk = manifestClipCount === 100 && manifestWavRefs === 0;
      } catch {
        manifestOk = false;
      }
    }

    if (mp3Count !== 100) errors.push(`${item.key}: expected 100 .mp3 files, found ${mp3Count}`);
    if (wavCount !== 0) errors.push(`${item.key}: expected 0 .wav files, found ${wavCount}`);
    if (!manifestOk) errors.push(`${item.key}/manifest.json: expected 100 mp3 clip entries & 0 wav refs (clips=${manifestClipCount}, wavRefs=${manifestWavRefs})`);

    results.push({
      key: item.key,
      exists: true,
      mp3Count,
      wavCount,
      manifestOk,
      manifestClipCount,
      manifestWavRefs
    });
  }

  return {
    ok: errors.length === 0,
    errors,
    dirs: results
  };
}

export async function runTimerAudioCueSmoke(runner) {
  return runner.withIsolatedPage(async (page) => {
    await setViewport(page, {
      key: '412x915',
      width: 412,
      height: 915,
      deviceScaleFactor: 2,
      mobile: true
    });

    // Install instrumentation BEFORE page load to catch Web Audio, speechSynthesis, BTAudio & HTMLAudioElement calls
    await page.send('Page.addScriptToEvaluateOnNewDocument', {
      source: `
        (function() {
          window.__btAudioSmoke = {
            oscillatorCalls: [],
            speechCalls: [],
            nativeSpeakCueCalls: [],
            htmlAudioPlays: [],
            btAudioPlayClipCalls: [],
            btAudioHearCalls: [],
            btAudioSpeakCalls: [],
            btAudioSpeakCueCalls: []
          };

          const wrapCtx = (CtorName) => {
            const Orig = window[CtorName];
            if (!Orig) return;
            window[CtorName] = function() {
              const ctx = new Orig(...arguments);
              const origCreateOsc = ctx.createOscillator ? ctx.createOscillator.bind(ctx) : null;
              if (origCreateOsc) {
                ctx.createOscillator = function() {
                  const osc = origCreateOsc();
                  const origStart = osc.start ? osc.start.bind(osc) : null;
                  if (origStart) {
                    osc.start = function() {
                      window.__btAudioSmoke.oscillatorCalls.push({
                        freq: osc.frequency ? osc.frequency.value : null,
                        type: osc.type || '',
                        ts: Date.now()
                      });
                      return origStart(...arguments);
                    };
                  }
                  return osc;
                };
              }
              return ctx;
            };
            window[CtorName].prototype = Orig.prototype;
          };
          wrapCtx('AudioContext');
          wrapCtx('webkitAudioContext');

          if (window.speechSynthesis && typeof window.speechSynthesis.speak === 'function') {
            const origSpeak = window.speechSynthesis.speak.bind(window.speechSynthesis);
            window.speechSynthesis.speak = function(utt) {
              window.__btAudioSmoke.speechCalls.push({
                text: utt && utt.text ? String(utt.text) : '',
                ts: Date.now()
              });
              try { return origSpeak(utt); } catch (_) { return undefined; }
            };
          }

          if (typeof HTMLAudioElement !== 'undefined' && HTMLAudioElement.prototype.play) {
            const origPlay = HTMLAudioElement.prototype.play;
            HTMLAudioElement.prototype.play = function() {
              window.__btAudioSmoke.htmlAudioPlays.push({
                src: this.currentSrc || this.src || '',
                ts: Date.now()
              });
              return origPlay.apply(this, arguments);
            };
          }
        })();
      `
    });

    await page.goto('/index.html');
    await assertBooted(page);

    // Wrap BTAudio methods & optional Capacitor XBloomNative bridge after boot
    await evalFn(page, () => {
      const log = window.__btAudioSmoke;
      if (window.BTAudio) {
        for (const [fnName, bucket] of [
          ['playClip', 'btAudioPlayClipCalls'],
          ['hearBeanjamin', 'btAudioHearCalls'],
          ['speak', 'btAudioSpeakCalls'],
          ['speakCue', 'btAudioSpeakCueCalls']
        ]) {
          if (typeof window.BTAudio[fnName] === 'function') {
            const orig = window.BTAudio[fnName].bind(window.BTAudio);
            window.BTAudio[fnName] = function () {
              log[bucket].push({ args: Array.from(arguments).map((x) => (typeof x === 'object' ? JSON.stringify(x) : String(x))), ts: Date.now() });
              return orig.apply(this, arguments);
            };
          }
        }
      }
      if (window.Capacitor?.Plugins?.XBloomNative && typeof window.Capacitor.Plugins.XBloomNative.speakCue === 'function') {
        const origNative = window.Capacitor.Plugins.XBloomNative.speakCue.bind(window.Capacitor.Plugins.XBloomNative);
        window.Capacitor.Plugins.XBloomNative.speakCue = function (opts) {
          log.nativeSpeakCueCalls.push({ opts, ts: Date.now() });
          return origNative(opts);
        };
      }
    });

    await navigateDock(page, 'timer');
    await sleep(200);

    // Reset counters collected prior to entering/starting timer
    await evalFn(page, () => {
      const s = window.__btAudioSmoke;
      for (const k of Object.keys(s)) s[k].length = 0;
    });

    // Check timer Beanjamin visibility on Step 4
    const mascotCheck = await evalFn(page, () => {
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
      const sels = '[data-beanjamin], .bt-beanjamin, .bt-timer-orb-coach, #studio-mascot-img';
      const visibleEls = Array.from(document.querySelectorAll(sels)).filter(isVis).map((el) => ({
        tag: el.tagName,
        id: el.id || '',
        cls: String(el.className || '').slice(0, 60)
      }));
      return {
        visibleCount: visibleEls.length,
        visibleEls,
        hasOrbCoachSlot: Boolean(document.querySelector('.bt-timer-orb-coach')),
        hasAudioModeToggle: Boolean(document.getElementById('bt-timer-audio-cycle-pill'))
      };
    });

    // Click Start / Play on timer, wait briefly, then trigger Next Step transition
    const startSel = await evalFn(page, () => {
      for (const s of ['#bt-timer-start-pause-btn', '#bt-timer-sticky-start', '#chrono-play-btn']) {
        const el = document.querySelector(s);
        if (el && !el.disabled && getComputedStyle(el).display !== 'none') return s;
      }
      return null;
    });
    if (startSel) {
      await clickSelector(page, startSel);
      await sleep(350);
    }

    const nextSel = await evalFn(page, () => {
      for (const s of ['#bt-timer-next-step-btn', '#chrono-next-btn']) {
        const el = document.querySelector(s);
        if (el && !el.disabled && getComputedStyle(el).display !== 'none') return s;
      }
      return null;
    });
    if (nextSel) {
      await clickSelector(page, nextSel);
      await sleep(500);
    }

    const audioLog = await evalFn(page, () => window.__btAudioSmoke);
    const mp3PlaysDuringTimer = [
      ...audioLog.htmlAudioPlays.filter((p) => /\.mp3|beanjamin/i.test(p.src)),
      ...audioLog.btAudioPlayClipCalls,
      ...audioLog.btAudioHearCalls
    ];
    const cueHooksFired =
      audioLog.oscillatorCalls.length +
      audioLog.speechCalls.length +
      audioLog.nativeSpeakCueCalls.length +
      audioLog.btAudioSpeakCueCalls.length +
      audioLog.btAudioSpeakCalls.length;

    return {
      ok: mascotCheck.visibleCount === 0 && !mascotCheck.hasOrbCoachSlot && mp3PlaysDuringTimer.length === 0 && cueHooksFired > 0,
      mascotCheck,
      mp3PlaysDuringTimerCount: mp3PlaysDuringTimer.length,
      mp3PlaysDuringTimer,
      cueHooksFired,
      oscillatorCalls: audioLog.oscillatorCalls.length,
      speechCalls: audioLog.speechCalls.length,
      nativeSpeakCueCalls: audioLog.nativeSpeakCueCalls.length,
      btAudioSpeakCueCalls: audioLog.btAudioSpeakCueCalls.length,
      btAudioSpeakCalls: audioLog.btAudioSpeakCalls.length,
      sampleSpeech: audioLog.speechCalls.slice(0, 3),
      sampleSpeakCue: audioLog.btAudioSpeakCueCalls.slice(0, 3)
    };
  });
}

export async function runStaticAndAudioChecks({ repoRoot = REPO_ROOT, skipEdge = false, existingRunner = null } = {}) {
  const celsiusScan = scanUserVisibleCelsius(repoRoot);
  const audioCounts = verifyBeanjaminAudioCounts(repoRoot);
  let timerAudioSmoke = null;

  if (!skipEdge) {
    if (existingRunner) {
      timerAudioSmoke = await runTimerAudioCueSmoke(existingRunner);
    } else {
      let srv = null;
      let edge = null;
      try {
        srv = await startStaticServer({ rootDir: repoRoot, serveWww: true });
        edge = await launchEdgeCdp();
        const edgeRef = { current: edge };
        const runner = createRunner({
          edgeRef,
          recycleEdge: async () => edge,
          baseUrl: srv.baseUrl,
          repoRoot,
          opts: {}
        });
        timerAudioSmoke = await runTimerAudioCueSmoke(runner);
      } finally {
        if (edge) await edge.close().catch(() => {});
        if (srv) await srv.close().catch(() => {});
      }
    }
  }

  return {
    celsiusScan,
    audioCounts,
    timerAudioSmoke,
    ok: celsiusScan.hitCount === 0 && audioCounts.ok && (!timerAudioSmoke || timerAudioSmoke.ok)
  };
}

// CLI entrypoint
if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const args = new Set(process.argv.slice(2));
  const baseline = args.has('--baseline');
  const skipEdge = args.has('--static-only');

  runStaticAndAudioChecks({ repoRoot: REPO_ROOT, skipEdge })
    .then((res) => {
      console.log('\n=== BeanTelligence v8.1.7 Static & Audio Verification ===');
      console.log(`Static °C scan: ${res.celsiusScan.scannedFiles} files scanned, ${res.celsiusScan.hitCount} user-visible °C hits`);
      if (res.celsiusScan.hitCount > 0) {
        for (const h of res.celsiusScan.hits.slice(0, 25)) {
          console.log(`  [°C] ${h.file}:${h.line} -> ${h.snippet}`);
        }
        if (res.celsiusScan.hitCount > 25) {
          console.log(`  ... and ${res.celsiusScan.hitCount - 25} more hits`);
        }
      }

      console.log('\nAudio asset verification:');
      for (const d of res.audioCounts.dirs) {
        console.log(`  ${d.key}: mp3=${d.mp3Count}, wav=${d.wavCount}, manifestClips=${d.manifestClipCount}, manifestOk=${d.manifestOk}`);
      }

      if (res.timerAudioSmoke) {
        console.log('\nTimer audio cue smoke check:');
        console.log(`  ok=${res.timerAudioSmoke.ok}, visibleMascots=${res.timerAudioSmoke.mascotCheck.visibleCount}, hasOrbCoachSlot=${res.timerAudioSmoke.mascotCheck.hasOrbCoachSlot}, mp3PlaysDuringTimer=${res.timerAudioSmoke.mp3PlaysDuringTimerCount}, cueHooksFired=${res.timerAudioSmoke.cueHooksFired} (osc=${res.timerAudioSmoke.oscillatorCalls}, speech=${res.timerAudioSmoke.speechCalls}, native=${res.timerAudioSmoke.nativeSpeakCueCalls}, btSpeakCue=${res.timerAudioSmoke.btAudioSpeakCueCalls}, btSpeak=${res.timerAudioSmoke.btAudioSpeakCalls})`);
      }

      if (!baseline && !res.ok) {
        process.exitCode = 1;
      }
    })
    .catch((err) => {
      console.error('[verify_v817_static_audio Fatal]', err);
      process.exitCode = 1;
    });
}
