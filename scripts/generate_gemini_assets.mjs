#!/usr/bin/env node
/**
 * BeanTelligence v8.0 — Gemini Image & Pixar Mascot Voice Generator
 *
 * Generates custom Gemini icon/pose sheets OR creates/reuses the custom
 * prompted "Beanjamin Mascot" voice (/v1beta/voices) and batch-records all
 * BTBeanjaminCatalog spoken explanations & cues into audio/beanjamin/*.wav
 * + mobile/www/audio/beanjamin/*.wav (updating audio/beanjamin/manifest.json).
 *
 * Usage:
 *   node scripts/generate_gemini_assets.mjs --tts-only
 *   node scripts/generate_gemini_assets.mjs --mode=voice
 *   node scripts/generate_gemini_assets.mjs --mode=all
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const V8_ICONS_DIR = path.join(REPO_ROOT, 'icons', 'v8');
const PROTECTED_PATH = path.join(V8_ICONS_DIR, 'PROTECTED.json');
const BEANJAMIN_AUDIO_DIR = path.join(REPO_ROOT, 'audio', 'beanjamin');
const MOBILE_AUDIO_DIR = path.join(REPO_ROOT, 'mobile', 'www', 'audio', 'beanjamin');
const SHELL_SRC_PATH = path.join(REPO_ROOT, 'src', 'v6', 'ui', '02-shell-router-state.js');

const args = process.argv.slice(2);
const force = args.includes('--force');
const ttsOnly = args.includes('--tts-only');
const limitArg = args.find((a) => a.startsWith('--limit='));
const limitCount = limitArg ? parseInt(limitArg.split('=')[1], 10) : 0;
const modeArg = args.find((a) => a.startsWith('--mode='));
const mode = ttsOnly ? 'tts' : (modeArg ? modeArg.split('=')[1].toLowerCase() : 'voice');

const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '';
if (!apiKey) {
  console.error('[generate_gemini_assets] Missing GEMINI_API_KEY / GOOGLE_API_KEY environment variable.');
  console.error('Set GEMINI_API_KEY to batch-record Gemini 3.8 Flash TTS audio/beanjamin/*.wav clips.');
  process.exit(1);
}

const STYLES = {
  celebrate: 'ecstatic, cheering, joyful celebration',
  wince:     'comedically disgusted, dramatic wince and playful groan',
  concise:   'gentle, cozy, calm early-morning warmth',
  detective: 'curious, upbeat detective having a cheerful aha moment',
  sidekick:  'cheerful, lively, and friendly'
};

function resolveSituationalStyle(clipId, entry) {
  if (entry && entry.style) return entry.style;
  const k = String(clipId || '').trim().toLowerCase();
  if (['celebrate', 'finish', 'golden_sip', 'verdict_love', 'review', 'palate'].includes(k)) return STYLES.celebrate;
  if (['wince', 'verdict_nope'].includes(k)) return STYLES.wince;
  if (['adjust', 'recipe', 'tools', 'grinder', 'grind', 'ratio', 'verdict_meh'].includes(k)) return STYLES.detective;
  return STYLES.sidekick;
}

function loadCatalogPrompts() {
  try {
    const src = fs.readFileSync(SHELL_SRC_PATH, 'utf8');
    const m = src.match(/const\s+BTBeanjaminCatalog\s*=\s*(\{[\s\S]*?\n\s*\};)/);
    if (m) {
      const objLiteral = m[1].replace(/;$/, '');
      const catalog = vm.runInNewContext('(' + objLiteral + ')');
      if (catalog && typeof catalog === 'object') {
        const entries = {};
        for (const [k, v] of Object.entries(catalog)) {
          if (v && (v.script || v.say || v.why)) {
            entries[k] = {
              text: v.script || [v.title, v.say, v.why].filter(Boolean).join('. '),
              style: resolveSituationalStyle(k, v)
            };
          }
        }
        if (Object.keys(entries).length > 0) return entries;
      }
    }
  } catch (e) {
    console.warn('[generate_gemini_assets] Falling back to built-in prompt table:', e.message);
  }
  return {
    bloom: { text: 'Time to bloom! Give the grounds a gentle swirl and let that carbon dioxide escape.', style: STYLES.sidekick },
    pour: { text: 'Steady concentric spirals now. Keep the kettle low and let sweetness win.', style: STYLES.sidekick },
    second_pour: { text: 'Second pour coming up. Smooth and steady — avoid blasting the filter walls.', style: STYLES.sidekick },
    final_pour: { text: 'Final pour! Top off to your target weight and let gravity finish the extraction.', style: STYLES.sidekick },
    swirl: { text: 'Quick gentle swirl to level that coffee bed flat as a pancake.', style: STYLES.sidekick },
    drawdown: { text: 'Hands off the kettle — let that drawdown finish clean and bright.', style: STYLES.sidekick },
    finish: { text: 'Time! Grab your favorite mug and take a celebratory sip.', style: STYLES.celebrate },
    golden_sip: { text: 'Sixty degrees Celsius — welcome to your Golden Sip tasting window.', style: STYLES.celebrate },
    preview: { text: 'Hey, I am Beanjamin! Your Alton-Brown-meets-barista kettle coach is warmed up and ready to pour.', style: STYLES.sidekick },
    verdict_love: { text: 'Boom! Dialed right into the sweet spot — saving this winning formula to your Cellar!', style: STYLES.celebrate },
    verdict_meh: { text: 'Decent morning driver, yet we can squeeze way more sparkle out of this bag with one tiny lever tweak.', style: STYLES.detective },
    verdict_nope: { text: 'Oof — even my ceramic mug winced at that sip! Tap Fix Next Cup and I will rescue tomorrow morning.', style: STYLES.wince }
  };
}

function isProtected() {
  if (!fs.existsSync(PROTECTED_PATH)) return false;
  try {
    const doc = JSON.parse(fs.readFileSync(PROTECTED_PATH, 'utf8'));
    return Boolean(doc && (doc.protected || doc.doNotOverwrite));
  } catch {
    return true;
  }
}

async function sleepMs(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function ensureBeanjaminVoiceId() {
  try {
    const listRes = await fetch('https://generativelanguage.googleapis.com/v1beta/voices?type=prompted&language_code=en-US', {
      method: 'GET',
      headers: { 'x-goog-api-key': apiKey }
    });
    if (listRes.ok) {
      const listDoc = await listRes.json();
      const voices = listDoc?.voices || [];
      const existing = voices.find((v) => v && v.display_name === 'Beanjamin Mascot' && v.id);
      if (existing && existing.id) {
        console.log(`[generate_gemini_assets] Reusing Beanjamin Mascot voice -> ${existing.id}`);
        return existing.id;
      }
    }
    const createRes = await fetch('https://generativelanguage.googleapis.com/v1beta/voices', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey
      },
      body: JSON.stringify({
        store: true,
        voice: {
          model: 'gemini-3.8-flash-tts',
          type: 'prompted',
          display_name: 'Beanjamin Mascot',
          gender: 'male',
          language_code: 'en-US',
          prompted: {
            input: 'An upbeat, animated male specialty barista in his early 30s with a bright, agile, expressive high-tenor character voice, crisp diction, and joyful comedic warmth.'
          }
        }
      })
    });
    if (createRes.ok) {
      const createdVoice = await createRes.json();
      if (createdVoice?.sample_audio?.data) {
        const sampleBuf = Buffer.from(createdVoice.sample_audio.data, 'base64');
        fs.mkdirSync(BEANJAMIN_AUDIO_DIR, { recursive: true });
        fs.mkdirSync(MOBILE_AUDIO_DIR, { recursive: true });
        fs.writeFileSync(path.join(BEANJAMIN_AUDIO_DIR, 'voice_design_sample.wav'), sampleBuf);
        fs.writeFileSync(path.join(MOBILE_AUDIO_DIR, 'voice_design_sample.wav'), sampleBuf);
        console.log('[generate_gemini_assets] Saved voice_design_sample.wav');
      }
      if (createdVoice?.id) {
        console.log(`[generate_gemini_assets] Created Beanjamin Mascot voice -> ${createdVoice.id}`);
        return createdVoice.id;
      }
    } else {
      console.warn(`[generate_gemini_assets] /v1beta/voices HTTP ${createRes.status}: ${await createRes.text()}`);
    }
  } catch (err) {
    console.warn('[generate_gemini_assets] /v1beta/voices fallback to Puck:', err.message);
  }
  return 'Puck';
}

const TTS_MODELS = ['gemini-3.8-flash-tts', 'gemini-3.8-flash-lite-tts'];
let activeModelIdx = 0;

async function generateBeanjaminTtsClip(clipId, text, styleStr, voiceId) {
  let lastErr = null;
  for (let attempt = 1; attempt <= 10; attempt++) {
    const modelName = TTS_MODELS[activeModelIdx];
    const res = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey
      },
      body: JSON.stringify({
        model: modelName,
        input: [{
          type: 'user_input',
          content: [{
            type: 'text',
            text: String(text),
            annotations: [{
              type: 'speech_metadata',
              style: styleStr || STYLES.sidekick
            }]
          }]
        }],
        response_format: { type: 'audio' },
        generation_config: { speech_config: [{ voice: voiceId || 'Puck' }] }
      })
    });
    if (res.status === 429 || res.status === 503) {
      const errBody = await res.text();
      if (/requests per day/i.test(errBody)) {
        if (activeModelIdx + 1 < TTS_MODELS.length) {
          activeModelIdx++;
          console.log(`[generate_gemini_assets] Daily quota hit on ${modelName}; switching to ${TTS_MODELS[activeModelIdx]}...`);
          continue;
        }
        const qErr = new Error(`DAILY_QUOTA_EXHAUSTED: ${errBody}`);
        qErr.dailyQuota = true;
        throw qErr;
      }
      const mWait = errBody.match(/retry in (\d+)s/i);
      const waitSec = Math.max(mWait ? parseInt(mWait[1], 10) + 3 : 22, 12);
      console.log(`[generate_gemini_assets] Rate limit on "${clipId}" (${modelName}, attempt ${attempt}/10) — waiting ${waitSec}s...`);
      await sleepMs(waitSec * 1000);
      lastErr = new Error(`HTTP ${res.status}: ${errBody}`);
      continue;
    }
    if (!res.ok) {
      throw new Error(`Gemini 3.8 TTS API HTTP ${res.status} for "${clipId}": ${await res.text()}`);
    }
    const doc = await res.json();
    const steps = Array.isArray(doc?.steps) ? doc.steps : [];
    const modelAudios = steps
      .filter((s) => s && s.type === 'model_output')
      .flatMap((s) => (Array.isArray(s.content) ? s.content : []))
      .filter((c) => c && c.type === 'audio' && c.data);
    const b64 = (modelAudios.length ? modelAudios[modelAudios.length - 1].data : null) || doc?.output_audio?.data;
    if (!b64) throw new Error(`Gemini 3.8 TTS returned no audio for "${clipId}"`);
    const safeId = String(clipId).replace(/[^a-z0-9_-]/gi, '_');
    const buf = Buffer.from(b64, 'base64');
    fs.mkdirSync(BEANJAMIN_AUDIO_DIR, { recursive: true });
    fs.mkdirSync(MOBILE_AUDIO_DIR, { recursive: true });
    fs.writeFileSync(path.join(BEANJAMIN_AUDIO_DIR, `${safeId}.wav`), buf);
    fs.writeFileSync(path.join(MOBILE_AUDIO_DIR, `${safeId}.wav`), buf);
    return `./audio/beanjamin/${safeId}.wav`;
  }
  throw lastErr || new Error(`Exhausted retries for "${clipId}"`);
}

async function main() {
  if (mode === 'icons' || mode === 'poses' || mode === 'all') {
    if (isProtected() && !force) {
      console.log('[generate_gemini_assets] icons/v8/PROTECTED.json is active — skipping artwork overwrite (pass --force to regenerate).');
    } else {
      execFileSync('python', [path.join(__dirname, 'slice_gemini_assets.py'), '--force'], { stdio: 'inherit' });
    }
  }

  if (mode === 'voice' || mode === 'tts' || mode === 'all') {
    const prompts = loadCatalogPrompts();
    const voiceId = await ensureBeanjaminVoiceId();
    const manifest = {
      version: '8.0.0',
      generatedAt: new Date().toISOString(),
      model: 'gemini-3.8-flash-lite-tts',
      voiceId,
      clips: {}
    };
    const allKeys = Object.keys(prompts);
    const keys = limitCount > 0 ? allKeys.slice(0, limitCount) : allKeys;
    console.log(`[generate_gemini_assets] Recording ${keys.length}/${allKeys.length} BTBeanjaminCatalog clips via gemini-3.8-flash-lite-tts (voice=${voiceId})...`);
    function saveManifestNow() {
      const manifestJson = JSON.stringify(manifest, null, 2) + '\n';
      fs.mkdirSync(BEANJAMIN_AUDIO_DIR, { recursive: true });
      fs.mkdirSync(MOBILE_AUDIO_DIR, { recursive: true });
      fs.writeFileSync(path.join(BEANJAMIN_AUDIO_DIR, 'manifest.json'), manifestJson, 'utf8');
      fs.writeFileSync(path.join(MOBILE_AUDIO_DIR, 'manifest.json'), manifestJson, 'utf8');
    }
    let generatedCount = 0;
    for (const k of keys) {
      const safeId = String(k).replace(/[^a-z0-9_-]/gi, '_');
      const existingWav = path.join(BEANJAMIN_AUDIO_DIR, `${safeId}.wav`);
      if (!force && fs.existsSync(existingWav) && fs.statSync(existingWav).size > 1000) {
        if (!fs.existsSync(path.join(MOBILE_AUDIO_DIR, `${safeId}.wav`))) {
          fs.mkdirSync(MOBILE_AUDIO_DIR, { recursive: true });
          fs.copyFileSync(existingWav, path.join(MOBILE_AUDIO_DIR, `${safeId}.wav`));
        }
        manifest.clips[k] = `./audio/beanjamin/${safeId}.wav`;
        continue;
      }
      if (generatedCount > 0 && keys.length > 2) {
        await sleepMs(4500);
      }
      try {
        manifest.clips[k] = await generateBeanjaminTtsClip(k, prompts[k].text, prompts[k].style, voiceId);
      } catch (err) {
        if (err && err.dailyQuota) {
          console.log(`[generate_gemini_assets] Daily Free-Tier TTS quota reached after recording ${generatedCount} new clips (${Object.keys(manifest.clips).length} total on disk). Saved manifest cleanly.`);
          break;
        }
        throw err;
      }
      generatedCount++;
      saveManifestNow();
      console.log(`[generate_gemini_assets] Recorded "${k}" (${Object.keys(manifest.clips).length}/${keys.length})`);
    }
    saveManifestNow();
    console.log(`[generate_gemini_assets] Wrote ${Object.keys(manifest.clips).length} WAV clips + manifest.json (voiceId=${voiceId}) -> ${BEANJAMIN_AUDIO_DIR} & ${MOBILE_AUDIO_DIR}`);
  }
}

main().catch((err) => {
  console.error('[generate_gemini_assets] Error:', err);
  process.exit(1);
});
