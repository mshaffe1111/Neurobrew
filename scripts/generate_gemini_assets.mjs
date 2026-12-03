#!/usr/bin/env node
/**
 * BeanTelligence v8.1 — Gemini Omni 1.2 Flash Video Loop & Gemini 3.8 TTS Generator
 *
 * Generates:
 *   1. Seamless 6s 720p looping video via `gemini-omni-1.2-flash` + ffmpeg (`--mode=video`)
 *   2. Custom prompted "Beanjamin Mascot" voice clips via Gemini 3.8 TTS (`--mode=voice`)
 *   3. Both (`--mode=all`)
 *
 * Usage:
 *   node scripts/generate_gemini_assets.mjs --mode=video
 *   node scripts/generate_gemini_assets.mjs --mode=voice
 *   node scripts/generate_gemini_assets.mjs --mode=all --auth=auto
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
const VIDEO_DIR = path.join(REPO_ROOT, 'video');
const MOBILE_VIDEO_DIR = path.join(REPO_ROOT, 'mobile', 'www', 'video');
const HERO_VIDEO_REL = './video/beantelligence_cafe_loop.mp4';
const HERO_VIDEO_OUT = path.join(VIDEO_DIR, 'beantelligence_cafe_loop.mp4');
const HERO_VIDEO_MOBILE_OUT = path.join(MOBILE_VIDEO_DIR, 'beantelligence_cafe_loop.mp4');

const SHELL_SRC_PATH = path.join(REPO_ROOT, 'src', 'v6', 'ui', '02-shell-router-state.js');
const CELLAR_SRC_PATH = path.join(REPO_ROOT, 'src', 'v6', 'ui', '07-tab-cellar-journal.js');

const DEFAULT_SOURCE_FRAME = 'C:\\Users\\mshaf\\.gemini\\antigravity\\brain\\c0881944-a649-4db3-a717-06d25e8b061b\\sunlit_cafe_cute_bean_mascot_v2_1796253802863.jpg';
const DEFAULT_FFMPEG_EXE = 'C:\\Users\\mshaf\\AppData\\Local\\Programs\\Python\\Python312\\Lib\\site-packages\\imageio_ffmpeg\\binaries\\ffmpeg-win-x86_64-v9.0.2.exe';
const DEFAULT_SHOTS_DIR = 'C:\\Users\\mshaf\\.gemini\\antigravity\\brain\\54f432c1-ea3a-46df-a1ad-11e6983ed303\\scratch\\screenshots';
const FALLBACK_SHOTS_DIR = 'C:\\Users\\mshaf\\.gemini\\antigravity\\brain\\1567f6d7-cacf-4ab7-88e8-c032d2771007\\scratch\\.agents\\teamwork\\sub_orch_m4\\worker_m4_1';
const SCRATCH_TMP_DIR = 'C:\\Users\\mshaf\\.gemini\\antigravity\\scratch\\teamwork_tmp\\aa560ef2-297b-4d8d-b956-3e3b852f9a2d';

const HERO_VIDEO_PROMPT =
  "Use this image as both the starting frame and the final frame in a single unbroken scene with no scene cuts. " +
  "Gentle ambient morning cafe motion: subtle wisps of steam curl upward from the cream ceramic mug, warm sunlit dust motes drift slowly in the window beam, " +
  "and the cute roasted coffee-bean mascot in a forest-sage apron blinks softly and sways gently in place while holding the mug steady. " +
  "Preserve the mascot's exact face with no blush ovals and no eyelashes. " +
  "No dialogue, no extra sound effects, no on-screen text, no camera cuts.";

const args = process.argv.slice(2);
const force = args.includes('--force');
const ttsOnly = args.includes('--tts-only');
const videoOnly = args.includes('--video-only');
const limitArg = args.find((a) => a.startsWith('--limit='));
const limitCount = limitArg ? parseInt(limitArg.split('=')[1], 10) : 0;
const modeArg = args.find((a) => a.startsWith('--mode='));
const authArg = args.find((a) => a.startsWith('--auth='));
const authPref = authArg ? authArg.split('=')[1].toLowerCase() : 'auto';
const mode = ttsOnly ? 'tts' : (videoOnly ? 'video' : (modeArg ? modeArg.split('=')[1].toLowerCase() : 'voice'));

const credential = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || process.env.GEMINI_ACCESS_TOKEN || '';
if (!credential) {
  console.error('[generate_gemini_assets] Missing GEMINI_API_KEY / GOOGLE_API_KEY / GEMINI_ACCESS_TOKEN environment variable.');
  process.exit(1);
}
if (!['auto', 'key', 'bearer'].includes(authPref)) {
  console.error(`[generate_gemini_assets] Invalid --auth=${authPref} (expected auto|key|bearer).`);
  process.exit(1);
}

let activeAuthMode = authPref === 'bearer' ? 'bearer' : 'key';

function getAuthHeaders(extra = {}, forceMode = null) {
  const modeToUse = forceMode || activeAuthMode;
  const h = { ...extra };
  if (modeToUse === 'bearer') {
    h['Authorization'] = `Bearer ${credential}`;
  } else {
    h['x-goog-api-key'] = credential;
  }
  return h;
}

async function resolveWorkingAuthMode() {
  if (authPref === 'key' || authPref === 'bearer') {
    activeAuthMode = authPref;
    console.log(`[generate_gemini_assets] Auth mode fixed: ${activeAuthMode}`);
    return activeAuthMode;
  }
  const probeUrl = 'https://generativelanguage.googleapis.com/v1beta/voices?type=prompted&language_code=en-US';
  const rKey = await fetch(probeUrl, { method: 'GET', headers: getAuthHeaders({}, 'key') });
  if (rKey.ok) {
    activeAuthMode = 'key';
    console.log('[generate_gemini_assets] Auth preflight passed via x-goog-api-key.');
    return activeAuthMode;
  }
  if (rKey.status === 401 || rKey.status === 403) {
    const rBearer = await fetch(probeUrl, { method: 'GET', headers: getAuthHeaders({}, 'bearer') });
    if (rBearer.ok) {
      activeAuthMode = 'bearer';
      console.log('[generate_gemini_assets] Auth preflight passed via Authorization: Bearer fallback.');
      return activeAuthMode;
    }
    throw new Error(`Auth preflight failed: x-goog-api-key HTTP ${rKey.status}, Bearer HTTP ${rBearer.status}`);
  }
  // Non-auth status (e.g. 429/503) — default to key
  console.warn(`[generate_gemini_assets] Auth probe returned HTTP ${rKey.status}; continuing with ${activeAuthMode}.`);
  return activeAuthMode;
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
  if (['celebrate', 'finish', 'golden_sip', 'verdict_love', 'review', 'palate', 'academy'].includes(k)) return STYLES.celebrate;
  if (['wince', 'verdict_nope'].includes(k)) return STYLES.wince;
  if (['adjust', 'recipe', 'tools', 'grinder', 'grind', 'ratio', 'verdict_meh', 'quick_fix_sour', 'quick_fix_bitter'].includes(k)) return STYLES.detective;
  return STYLES.sidekick;
}

function loadCatalogPrompts() {
  const entries = {};
  const catalogEntries = {};
  const m4Entries = {};
  const conciseEntries = {};

  // 1. Extract all 91 BTBeanjaminCatalog entries + 9 CONCISE_CUES from 02-shell-router-state.js
  let shellSrc = '';
  try {
    shellSrc = fs.readFileSync(SHELL_SRC_PATH, 'utf8');
    const m = shellSrc.match(/const\s+BTBeanjaminCatalog\s*=\s*(\{[\s\S]*?\n\s*\};)/);
    if (m) {
      const objLiteral = m[1].replace(/;$/, '');
      const catalog = vm.runInNewContext('(' + objLiteral + ')');
      if (catalog && typeof catalog === 'object') {
        for (const [k, v] of Object.entries(catalog)) {
          const nk = String(k).trim().toLowerCase();
          if (v && (v.script || v.say || v.why)) {
            catalogEntries[nk] = {
              text: v.script || [v.title, v.say, v.why].filter(Boolean).join('. '),
              say: v.say || '',
              style: resolveSituationalStyle(nk, v)
            };
          }
        }
      }
    }

    const mc = shellSrc.match(/const\s+CONCISE_CUES\s*=\s*(\{[\s\S]*?\n\s*\};)/);
    if (mc) {
      const cObjLiteral = mc[1].replace(/;$/, '');
      const conciseMap = vm.runInNewContext('(' + cObjLiteral + ')');
      if (conciseMap && typeof conciseMap === 'object') {
        for (const [k, text] of Object.entries(conciseMap)) {
          const nk = String(k).trim().toLowerCase() + '_concise';
          if (text) {
            conciseEntries[nk] = { text: String(text), style: STYLES.concise };
          }
        }
      }
    }
  } catch (e) {
    console.warn('[generate_gemini_assets] Error parsing 02-shell-router-state.js:', e.message);
  }

  // 2. Extract all 10 m4Entries from 07-tab-cellar-journal.js
  try {
    const cellarSrc = fs.readFileSync(CELLAR_SRC_PATH, 'utf8');
    const m4 = cellarSrc.match(/var\s+m4Entries\s*=\s*(\{[\s\S]*?\n\s*\};)/);
    if (m4) {
      const objLiteral = m4[1].replace(/;$/, '');
      const m4Map = vm.runInNewContext('(' + objLiteral + ')');
      if (m4Map && typeof m4Map === 'object') {
        for (const [k, v] of Object.entries(m4Map)) {
          const nk = String(k).trim().toLowerCase();
          if (v && (v.script || v.say || v.why)) {
            m4Entries[nk] = {
              text: v.script || [v.title, v.say, v.why].filter(Boolean).join('. '),
              say: v.say || '',
              style: resolveSituationalStyle(nk, v)
            };
          }
        }
      }
    }
  } catch (e) {
    console.warn('[generate_gemini_assets] Error parsing 07-tab-cellar-journal.js:', e.message);
  }

  // 3. Priority order: Bar, Quick-Fix, Academy, Cafe Myths, Concise Cues, Station Concise, m4Entries, remaining Catalog
  const extraClips = {
    bar_welcome: {
      text: 'Morning! Brewing your Tropical Weather, or out at a cafe today?',
      style: STYLES.sidekick
    },
    bar_welcome_concise: {
      text: 'Morning. Home brew or cafe?',
      style: STYLES.concise
    },
    quick_fix_sour: {
      text: 'Sour means water rushed through! Nudged grind finer for your next brew.',
      style: STYLES.detective
    },
    quick_fix_bitter: {
      text: 'Bitter means water worked too hard! Opened grind coarser for cleaner sweetness.',
      style: STYLES.detective
    },
    academy: {
      text: 'SCA cupping table, coffee myth-busters and backup vault!',
      style: STYLES.celebrate
    },
    academy_concise: {
      text: 'Five-bowl cupping table, myth-busters, and backup vault.',
      style: STYLES.concise
    },
    cafe_myth_freeze: {
      text: 'True! Brittle minus eighteen degrees Celsius beans shatter into tighter unimodal particles with about eighteen percent fewer bitter fines — never thaw before grinding!',
      style: STYLES.detective
    },
    cafe_myth_boil: {
      text: 'Boiling 212 Fahrenheit water cannot burn beans roasted at 410 Fahrenheit, though dropping late pours to 199 Fahrenheit blocks dry wood tannins!',
      style: STYLES.detective
    }
  };
  for (const [k, v] of Object.entries(extraClips)) entries[k] = v;
  for (const [k, v] of Object.entries(conciseEntries)) {
    if (!entries[k]) entries[k] = v;
  }

  const stationKeys = ['menu', 'beans', 'gear', 'recipe', 'timer', 'review', 'adjust', 'coffees', 'shop', 'tools', 'palate', 'hardware', 'learn', 'backup', 'academy'];
  for (const sk of stationKeys) {
    const ck = `${sk}_concise`;
    if (!entries[ck] && catalogEntries[sk] && catalogEntries[sk].say) {
      entries[ck] = { text: catalogEntries[sk].say, style: STYLES.concise };
    }
  }
  for (const [k, v] of Object.entries(m4Entries)) {
    if (!entries[k]) entries[k] = v;
  }
  for (const [k, v] of Object.entries(catalogEntries)) {
    if (!entries[k]) entries[k] = v;
  }

  return entries;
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

function resolveFfmpegBin() {
  if (process.env.FFMPEG_PATH && fs.existsSync(process.env.FFMPEG_PATH)) return process.env.FFMPEG_PATH;
  if (fs.existsSync(DEFAULT_FFMPEG_EXE)) return DEFAULT_FFMPEG_EXE;
  return 'ffmpeg';
}

function findVideoItemInInteraction(doc) {
  const steps = Array.isArray(doc?.steps) ? doc.steps : [];
  for (const s of steps) {
    if (!s || s.type !== 'model_output') continue;
    const contents = Array.isArray(s.content) ? s.content : [];
    for (const c of contents) {
      if (c && c.type === 'video' && (c.uri || c.data || c.file_uri)) return c;
    }
  }
  const outputs = Array.isArray(doc?.outputs) ? doc.outputs : [];
  for (const o of outputs) {
    if (o && o.type === 'video' && (o.uri || o.data || o.file_uri)) return o;
  }
  if (doc?.output_video && (doc.output_video.uri || doc.output_video.data)) return doc.output_video;
  return null;
}

async function downloadFileUri(uri, outPath) {
  let downloadUrl = uri;
  if (uri.startsWith('files/')) {
    // Poll file status until ACTIVE if needed
    for (let i = 0; i < 30; i++) {
      const metaRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/${uri}`, {
        method: 'GET',
        headers: getAuthHeaders()
      });
      if (metaRes.ok) {
        const meta = await metaRes.json();
        if (!meta.state || meta.state === 'ACTIVE') break;
        if (meta.state === 'FAILED') throw new Error(`Remote file failed: ${JSON.stringify(meta)}`);
      }
      await sleepMs(2000);
    }
    downloadUrl = `https://generativelanguage.googleapis.com/v1beta/${uri}:download?alt=media`;
  } else if (/^https?:\/\//i.test(uri) && !/alt=media/i.test(uri)) {
    downloadUrl += (uri.includes('?') ? '&' : '?') + 'alt=media';
  }
  const dlRes = await fetch(downloadUrl, { method: 'GET', headers: getAuthHeaders() });
  if (!dlRes.ok) {
    throw new Error(`Failed to download generated video (${dlRes.status}): ${await dlRes.text()}`);
  }
  const ab = await dlRes.arrayBuffer();
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, Buffer.from(ab));
}

async function generateLoopVideo() {
  if (!force && fs.existsSync(HERO_VIDEO_OUT) && fs.statSync(HERO_VIDEO_OUT).size > 50000) {
    console.log(`[generate_gemini_assets] Hero video already exists (${fs.statSync(HERO_VIDEO_OUT).size} bytes). Pass --force to regenerate.`);
    fs.mkdirSync(MOBILE_VIDEO_DIR, { recursive: true });
    fs.copyFileSync(HERO_VIDEO_OUT, HERO_VIDEO_MOBILE_OUT);
    return HERO_VIDEO_OUT;
  }

  const srcFramePath = process.env.BT_VIDEO_SOURCE_FRAME || DEFAULT_SOURCE_FRAME;
  if (!fs.existsSync(srcFramePath)) {
    throw new Error(`Source frame not found: ${srcFramePath}`);
  }
  const b64 = fs.readFileSync(srcFramePath).toString('base64');
  console.log(`[generate_gemini_assets] Requesting 6s 720p 16:9 seamless loop via gemini-omni-1.2-flash...`);

  const createRes = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
    method: 'POST',
    headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({
      model: 'gemini-omni-1.2-flash',
      input: [
        { type: 'image', data: b64, mime_type: 'image/jpeg' },
        { type: 'image', data: b64, mime_type: 'image/jpeg' },
        { type: 'text', text: HERO_VIDEO_PROMPT }
      ],
      response_format: {
        type: 'video',
        aspect_ratio: '16:9',
        resolution: '720p',
        duration: '6s',
        delivery: 'uri'
      }
    })
  });

  if (!createRes.ok) {
    throw new Error(`gemini-omni-1.2-flash HTTP ${createRes.status}: ${await createRes.text()}`);
  }
  let doc = await createRes.json();

  if (doc?.id && (doc.status === 'queued' || doc.status === 'in_progress')) {
    console.log(`[generate_gemini_assets] Polling video interaction ${doc.id}...`);
    const started = Date.now();
    while (doc.status === 'queued' || doc.status === 'in_progress') {
      if (Date.now() - started > 600000) throw new Error(`Timed out waiting for interaction ${doc.id}`);
      await sleepMs(5000);
      const pollRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/interactions/${doc.id}`, {
        method: 'GET',
        headers: getAuthHeaders()
      });
      if (!pollRes.ok) throw new Error(`Poll HTTP ${pollRes.status}: ${await pollRes.text()}`);
      doc = await pollRes.json();
      console.log(`[generate_gemini_assets] Interaction ${doc.id} status=${doc.status}`);
    }
  }

  if (doc?.status && doc.status !== 'completed') {
    throw new Error(`Video generation ended with status=${doc.status}: ${JSON.stringify(doc).slice(0, 500)}`);
  }

  const videoItem = findVideoItemInInteraction(doc);
  if (!videoItem) {
    throw new Error(`No video output in interaction response: ${JSON.stringify(doc).slice(0, 800)}`);
  }

  fs.mkdirSync(SCRATCH_TMP_DIR, { recursive: true });
  const rawMp4 = path.join(SCRATCH_TMP_DIR, 'raw_loop.mp4');
  if (videoItem.data) {
    fs.writeFileSync(rawMp4, Buffer.from(videoItem.data, 'base64'));
  } else {
    await downloadFileUri(videoItem.uri || videoItem.file_uri, rawMp4);
  }
  console.log(`[generate_gemini_assets] Downloaded raw loop (${fs.statSync(rawMp4).size} bytes). Transcoding via ffmpeg...`);

  const ffmpeg = resolveFfmpegBin();
  fs.mkdirSync(VIDEO_DIR, { recursive: true });
  fs.mkdirSync(MOBILE_VIDEO_DIR, { recursive: true });

  execFileSync(ffmpeg, [
    '-y', '-i', rawMp4,
    '-an',
    '-c:v', 'libx264',
    '-pix_fmt', 'yuv420p',
    '-profile:v', 'main',
    '-level', '4.0',
    '-preset', 'slow',
    '-crf', '24',
    '-movflags', '+faststart',
    HERO_VIDEO_OUT
  ], { stdio: 'inherit' });

  fs.copyFileSync(HERO_VIDEO_OUT, HERO_VIDEO_MOBILE_OUT);
  console.log(`[generate_gemini_assets] Wrote optimized loop (${fs.statSync(HERO_VIDEO_OUT).size} bytes) -> ${HERO_VIDEO_OUT} & ${HERO_VIDEO_MOBILE_OUT}`);

  // Extract start (0.0s), mid (3.0s), and end (-0.1s) PNG frames for visual verification
  let shotsDir = DEFAULT_SHOTS_DIR;
  try {
    fs.mkdirSync(shotsDir, { recursive: true });
  } catch {
    shotsDir = FALLBACK_SHOTS_DIR;
    fs.mkdirSync(shotsDir, { recursive: true });
  }
  const startPng = path.join(shotsDir, 'm4_loop_start.png');
  const midPng = path.join(shotsDir, 'm4_loop_mid.png');
  const endPng = path.join(shotsDir, 'm4_loop_end.png');
  execFileSync(ffmpeg, ['-y', '-i', HERO_VIDEO_OUT, '-ss', '0', '-frames:v', '1', startPng], { stdio: 'inherit' });
  execFileSync(ffmpeg, ['-y', '-i', HERO_VIDEO_OUT, '-ss', '3', '-frames:v', '1', midPng], { stdio: 'inherit' });
  execFileSync(ffmpeg, ['-y', '-sseof', '-0.1', '-i', HERO_VIDEO_OUT, '-frames:v', '1', endPng], { stdio: 'inherit' });
  console.log(`[generate_gemini_assets] Extracted verification frames to ${shotsDir}`);

  try {
    fs.rmSync(SCRATCH_TMP_DIR, { recursive: true, force: true });
  } catch {}
  return HERO_VIDEO_OUT;
}

async function ensureBeanjaminVoiceId() {
  const existingManifestPath = path.join(BEANJAMIN_AUDIO_DIR, 'manifest.json');
  let pinnedVoiceId = '';
  try {
    if (fs.existsSync(existingManifestPath)) {
      const m = JSON.parse(fs.readFileSync(existingManifestPath, 'utf8'));
      if (m && typeof m.voiceId === 'string' && m.voiceId.trim()) {
        pinnedVoiceId = m.voiceId.trim();
      }
    }
  } catch {}

  try {
    const listRes = await fetch('https://generativelanguage.googleapis.com/v1beta/voices?type=prompted&language_code=en-US', {
      method: 'GET',
      headers: getAuthHeaders()
    });
    if (listRes.ok) {
      const listDoc = await listRes.json();
      const voices = listDoc?.voices || [];
      if (pinnedVoiceId && voices.some((v) => v && v.id === pinnedVoiceId)) {
        console.log(`[generate_gemini_assets] Reusing pinned Beanjamin Mascot voice -> ${pinnedVoiceId}`);
        return pinnedVoiceId;
      }
      const existing = voices.find((v) => v && v.display_name === 'Beanjamin Mascot' && v.id);
      if (existing && existing.id) {
        console.log(`[generate_gemini_assets] Reusing Beanjamin Mascot voice -> ${existing.id}`);
        return existing.id;
      }
    }
    const createRes = await fetch('https://generativelanguage.googleapis.com/v1beta/voices', {
      method: 'POST',
      headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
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
      }
      if (createdVoice?.id) {
        console.log(`[generate_gemini_assets] Created Beanjamin Mascot voice -> ${createdVoice.id}`);
        return createdVoice.id;
      }
    } else {
      console.warn(`[generate_gemini_assets] /v1beta/voices HTTP ${createRes.status}: ${await createRes.text()}`);
    }
  } catch (err) {
    console.warn('[generate_gemini_assets] /v1beta/voices fallback:', err.message);
  }
  return pinnedVoiceId || 'Puck';
}

const TTS_MODELS = [
  'gemini-3.8-flash-tts',
  'gemini-3.8-flash-lite-tts',
  'gemini-3.1-flash-tts-preview',
  'gemini-2.5-flash-preview-tts',
  'gemini-2.5-pro-preview-tts'
];
let activeModelIdx = 0;

function wrapPcmAsWav(pcmBuf, sampleRate = 24000, channels = 1, bitsPerSample = 16) {
  const byteRate = sampleRate * channels * (bitsPerSample / 8);
  const blockAlign = channels * (bitsPerSample / 8);
  const header = Buffer.alloc(44);
  header.write('RIFF', 0, 'ascii');
  header.writeUInt32LE(36 + pcmBuf.length, 4);
  header.write('WAVE', 8, 'ascii');
  header.write('fmt ', 12, 'ascii');
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write('data', 36, 'ascii');
  header.writeUInt32LE(pcmBuf.length, 40);
  return Buffer.concat([header, pcmBuf]);
}

async function generateBeanjaminTtsClip(clipId, text, styleStr, voiceId) {
  let lastErr = null;
  for (let attempt = 1; attempt <= 12; attempt++) {
    const modelName = TTS_MODELS[activeModelIdx];
    const is38 = /^gemini-3\.8-/i.test(modelName);
    const contentItem = is38
      ? {
          type: 'text',
          text: String(text),
          annotations: [{
            type: 'speech_metadata',
            style: styleStr || STYLES.sidekick
          }]
        }
      : {
          type: 'text',
          text: (/^gemini-3\.1-/i.test(modelName)
            ? `[${styleStr || STYLES.sidekick}] ${String(text)}`
            : `Say in a ${styleStr || STYLES.sidekick} tone: ${String(text)}`)
        };
    const res = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
      method: 'POST',
      headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({
        model: modelName,
        input: [{
          type: 'user_input',
          content: [contentItem]
        }],
        response_format: { type: 'audio' },
        generation_config: { speech_config: [{ voice: is38 ? (voiceId || 'Puck') : 'Puck' }] }
      })
    });
    if (res.status === 429 || res.status === 503) {
      const errBody = await res.text();
      if (/requests per day|quota.*exceeded|limit:\s*0/i.test(errBody)) {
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
      console.log(`[generate_gemini_assets] Rate limit on "${clipId}" (${modelName}, attempt ${attempt}/12) — waiting ${waitSec}s...`);
      await sleepMs(waitSec * 1000);
      lastErr = new Error(`HTTP ${res.status}: ${errBody}`);
      continue;
    }
    if (!res.ok) {
      throw new Error(`Gemini TTS API HTTP ${res.status} for "${clipId}": ${await res.text()}`);
    }
    const doc = await res.json();
    const steps = Array.isArray(doc?.steps) ? doc.steps : [];
    const modelAudios = steps
      .filter((s) => s && s.type === 'model_output')
      .flatMap((s) => (Array.isArray(s.content) ? s.content : []))
      .filter((c) => c && c.type === 'audio' && c.data);
    const audioItem = modelAudios.length ? modelAudios[modelAudios.length - 1] : doc?.output_audio;
    const b64 = audioItem?.data;
    if (!b64) throw new Error(`Gemini TTS returned no audio for "${clipId}"`);
    const safeId = String(clipId).replace(/[^a-z0-9_-]/gi, '_');
    let buf = Buffer.from(b64, 'base64');
    const isWav = buf.length >= 12 && buf.slice(0, 4).toString('ascii') === 'RIFF' && buf.slice(8, 12).toString('ascii') === 'WAVE';
    if (!isWav) {
      const mt = String(audioItem?.mime_type || '');
      const rm = mt.match(/rate=(\d+)/i);
      const cm = mt.match(/channels=(\d+)/i);
      const rate = rm ? parseInt(rm[1], 10) : 24000;
      const ch = cm ? parseInt(cm[1], 10) : 1;
      buf = wrapPcmAsWav(buf, rate, ch, 16);
    }
    fs.mkdirSync(BEANJAMIN_AUDIO_DIR, { recursive: true });
    fs.mkdirSync(MOBILE_AUDIO_DIR, { recursive: true });
    fs.writeFileSync(path.join(BEANJAMIN_AUDIO_DIR, `${safeId}.wav`), buf);
    fs.writeFileSync(path.join(MOBILE_AUDIO_DIR, `${safeId}.wav`), buf);
    return { relPath: `./audio/beanjamin/${safeId}.wav`, model: modelName };
  }
  throw lastErr || new Error(`Exhausted retries for "${clipId}"`);
}

async function main() {
  await resolveWorkingAuthMode();

  if (mode === 'icons' || mode === 'poses' || mode === 'all') {
    if (isProtected() && !force) {
      console.log('[generate_gemini_assets] icons/v8/PROTECTED.json is active — skipping artwork overwrite.');
    }
  }

  if (mode === 'video' || mode === 'all') {
    await generateLoopVideo();
  }

  if (mode === 'voice' || mode === 'tts' || mode === 'all') {
    const prompts = loadCatalogPrompts();
    const voiceId = await ensureBeanjaminVoiceId();
    const prevManifestPath = path.join(BEANJAMIN_AUDIO_DIR, 'manifest.json');
    let prevModel = TTS_MODELS[0];
    try {
      if (fs.existsSync(prevManifestPath)) {
        const pm = JSON.parse(fs.readFileSync(prevManifestPath, 'utf8'));
        if (pm && typeof pm.model === 'string' && pm.model) prevModel = pm.model;
      }
    } catch {}

    const manifest = {
      version: '8.1.0',
      generatedAt: new Date().toISOString(),
      model: prevModel,
      voiceId,
      ...(fs.existsSync(HERO_VIDEO_OUT) ? { heroVideo: HERO_VIDEO_REL } : {}),
      clips: {}
    };

    const allKeys = Object.keys(prompts);
    const keys = limitCount > 0 ? allKeys.slice(0, limitCount) : allKeys;
    console.log(`[generate_gemini_assets] Processing ${keys.length}/${allKeys.length} Beanjamin voice clips (voice=${voiceId})...`);

    function saveManifestNow() {
      if (fs.existsSync(HERO_VIDEO_OUT)) manifest.heroVideo = HERO_VIDEO_REL;
      const manifestJson = JSON.stringify(manifest, null, 2) + '\n';
      fs.mkdirSync(BEANJAMIN_AUDIO_DIR, { recursive: true });
      fs.mkdirSync(MOBILE_AUDIO_DIR, { recursive: true });
      fs.writeFileSync(path.join(BEANJAMIN_AUDIO_DIR, 'manifest.json'), manifestJson, 'utf8');
      fs.writeFileSync(path.join(MOBILE_AUDIO_DIR, 'manifest.json'), manifestJson, 'utf8');
    }

    let generatedCount = 0;
    let quotaExhausted = false;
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
      if (quotaExhausted) continue;
      if (generatedCount > 0 && keys.length > 2) {
        await sleepMs(4500);
      }
      try {
        const res = await generateBeanjaminTtsClip(k, prompts[k].text, prompts[k].style, voiceId);
        manifest.clips[k] = res.relPath;
        manifest.model = res.model;
      } catch (err) {
        if (err && err.dailyQuota) {
          quotaExhausted = true;
          console.log(`[generate_gemini_assets] Daily TTS quota reached after ${generatedCount} new clips; continuing to index existing WAVs on disk.`);
          continue;
        }
        throw err;
      }
      generatedCount++;
      saveManifestNow();
      console.log(`[generate_gemini_assets] Recorded "${k}" (${Object.keys(manifest.clips).length}/${keys.length}) via ${manifest.model}`);
    }
    saveManifestNow();
    console.log(`[generate_gemini_assets] Done: ${Object.keys(manifest.clips).length} WAV clips (${generatedCount} newly generated) + manifest.json (voiceId=${voiceId}, model=${manifest.model})`);
  }
}

main().catch((err) => {
  console.error('[generate_gemini_assets] Error:', err);
  process.exit(1);
});
