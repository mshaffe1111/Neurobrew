#!/usr/bin/env node
// BeanTelligence v8.1 Standalone Node v26 + Headless Edge CDP E2E Test Runner
// Zero external npm dependencies.

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

import { ALL_VIEWPORTS, VIEWPORTS } from './lib/contracts.mjs';
import { startStaticServer } from './lib/preview_server.mjs';
import { createRunner, launchEdgeCdp } from './lib/edge_cdp.mjs';
import { capturePng } from './lib/interaction.mjs';
import { getSmokeTests } from './tiers/smoke.mjs';
import { getTier1Tests } from './tiers/tier1_features.mjs';
import { getTier2Tests } from './tiers/tier2_boundaries.mjs';
import { getTier3Tests } from './tiers/tier3_pairwise.mjs';
import { getTier4Tests } from './tiers/tier4_scenarios.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../..');

function printHelp() {
  console.log(`BeanTelligence v8.1 E2E Release Runner (Node ${process.version})

Usage:
  node scripts/e2e_release/run.mjs [options]

Options:
  --tier=all|1|2|3|4|smoke     Tiers to execute (comma-separated allowed; default: all -> Tiers 1-4 = 166 tests)
  --viewport=all|<list>        Target viewports (default: all -> 390x844,844x390,1280x800,1440x900; also accepts 360x740)
  --screenshots                Enable PNG screenshot captures (default dir: OS temp)
  --screenshots-dir=<dir>      Directory for PNG screenshots (implies --screenshots)
  --no-screenshots             Disable PNG screenshot captures
  --out=<path>                 Write structured JSON report to <path> (also --report=<path>)
  --base-url=<url>             Target an external preview server URL (also --url=<url>)
  --filter=<regex>             Filter test cases by id, name, feature, or requirement
  --timeout-ms=<ms>            Per-test hard timeout in ms (default: 45000)
  --www                        Serve mobile/www/ instead of repository root
  --help, -h                   Show this help message and exit 0

Exit codes:
  0  All executed tests passed (total > 0 && failed === 0)
  1  One or more tests failed, or 0 tests matched
  2  Fatal startup, CLI, server, or Edge browser launch error`);
}

function parseCliArgs(argv) {
  const opts = {
    tier: 'all',
    viewport: 'all',
    screenshots: false,
    noScreenshots: false,
    screenshotsDir: null,
    out: null,
    baseUrl: null,
    externalBaseUrl: false,
    filter: null,
    timeoutMs: 45000,
    www: false,
    help: false
  };

  for (const arg of argv) {
    if (arg === '--help' || arg === '-h') {
      opts.help = true;
    } else if (arg === '--screenshots') {
      opts.screenshots = true;
    } else if (arg === '--no-screenshots') {
      opts.noScreenshots = true;
      opts.screenshots = false;
    } else if (arg === '--www') {
      opts.www = true;
    } else if (arg.startsWith('--tier=')) {
      opts.tier = arg.slice('--tier='.length).toLowerCase().trim();
    } else if (arg.startsWith('--viewport=')) {
      opts.viewport = arg.slice('--viewport='.length).trim();
    } else if (arg.startsWith('--screenshots-dir=')) {
      opts.screenshotsDir = path.resolve(arg.slice('--screenshots-dir='.length));
      opts.screenshots = true;
    } else if (arg.startsWith('--out=')) {
      opts.out = path.resolve(arg.slice('--out='.length));
    } else if (arg.startsWith('--report=')) {
      opts.out = path.resolve(arg.slice('--report='.length));
    } else if (arg.startsWith('--base-url=')) {
      opts.baseUrl = arg.slice('--base-url='.length).replace(/\/+$/, '');
      opts.externalBaseUrl = true;
    } else if (arg.startsWith('--url=')) {
      opts.baseUrl = arg.slice('--url='.length).replace(/\/+$/, '');
      opts.externalBaseUrl = true;
    } else if (arg.startsWith('--filter=')) {
      opts.filter = new RegExp(arg.slice('--filter='.length), 'i');
    } else if (arg.startsWith('--timeout-ms=')) {
      const n = Number(arg.slice('--timeout-ms='.length));
      if (!Number.isFinite(n) || n <= 0) {
        throw new Error(`Invalid --timeout-ms value: ${arg}`);
      }
      opts.timeoutMs = Math.round(n);
    } else {
      throw new Error(`Unknown CLI flag: ${arg}. Run with --help for usage.`);
    }
  }

  if (opts.noScreenshots) {
    opts.screenshots = false;
  } else if (opts.screenshots && !opts.screenshotsDir) {
    opts.screenshotsDir = path.join(os.tmpdir(), `bt_e2e_release_shots_${Date.now()}`);
  }

  if (opts.baseUrl) {
    const parsed = new URL(opts.baseUrl);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      throw new Error(`Invalid --base-url protocol: ${parsed.protocol}`);
    }
  }

  return opts;
}

function resolveViewports(vpArg) {
  if (!vpArg || vpArg === 'all') return VIEWPORTS;
  const req = vpArg.split(',').map((s) => s.trim()).filter(Boolean);
  if (req.length === 0) throw new Error('Empty --viewport list');
  return req.map((k) => {
    const hit = ALL_VIEWPORTS.find((v) => v.key === k);
    if (!hit) {
      throw new Error(`Invalid viewport "${k}". Allowed: ${ALL_VIEWPORTS.map((v) => v.key).join(', ')}`);
    }
    return hit;
  });
}

function buildSelectedCases(tierArg, ctx) {
  const tokens = new Set(tierArg.split(',').map((s) => s.trim()).filter(Boolean));
  const validTokens = new Set(['all', '1', '2', '3', '4', 'smoke']);
  for (const t of tokens) {
    if (!validTokens.has(t)) {
      throw new Error(`Invalid --tier="${tierArg}". Allowed: all, 1, 2, 3, 4, smoke.`);
    }
  }
  const allBase = tokens.has('all');
  const cases = [];
  if (tokens.has('smoke')) cases.push(...getSmokeTests(ctx));
  if (tokens.has('1') || allBase) cases.push(...getTier1Tests(ctx));
  if (tokens.has('2') || allBase) cases.push(...getTier2Tests(ctx));
  if (tokens.has('3') || allBase) cases.push(...getTier3Tests(ctx));
  if (tokens.has('4') || allBase) cases.push(...getTier4Tests(ctx));
  return cases;
}

function raceTimeout(promise, ms, fallbackValue = undefined) {
  let timer = null;
  const timeoutPromise = new Promise((resolve) => {
    timer = setTimeout(() => resolve(fallbackValue), ms);
    timer.unref?.();
  });
  return Promise.race([
    Promise.resolve(promise),
    timeoutPromise
  ]).finally(() => {
    if (timer) clearTimeout(timer);
  });
}

function runWithTimeout(promiseFactory, timeoutMs, id) {
  let timer = null;
  const timeoutPromise = new Promise((_, reject) => {
    timer = setTimeout(() => {
      reject(new Error(`Test ${id} timed out after ${timeoutMs}ms`));
    }, timeoutMs);
  });
  return Promise.race([
    Promise.resolve().then(promiseFactory),
    timeoutPromise
  ]).finally(() => {
    if (timer) clearTimeout(timer);
  });
}

async function runCaseList(cases, runner, opts, recycleEdge) {
  const selected = opts.filter
    ? cases.filter((c) => (
      opts.filter.test(c.id) ||
      opts.filter.test(c.name) ||
      opts.filter.test(c.feature || '') ||
      opts.filter.test(c.requirement || '')
    ))
    : cases;

  const results = [];
  for (const tc of selected) {
    const t0 = Date.now();
    try {
      const details = await runWithTimeout(() => tc.run(runner), opts.timeoutMs, tc.id);
      const dur = Date.now() - t0;
      console.log(`  PASS ${tc.id} (${tc.feature}) [${dur}ms]`);
      results.push({
        id: tc.id,
        tier: tc.tier,
        requirement: tc.requirement || '',
        feature: tc.feature,
        name: tc.name,
        status: 'pass',
        durationMs: dur,
        ...(details ? { details } : {})
      });
    } catch (err) {
      const dur = Date.now() - t0;
      const errMsg = err?.message || String(err);
      console.log(`  FAIL ${tc.id} (${tc.feature}) [${dur}ms] -> ${errMsg.split('\n')[0]}`);

      if (opts.screenshots && opts.screenshotsDir && runner.lastActivePage?.isAlive?.()) {
        try {
          await raceTimeout(
            capturePng(runner.lastActivePage, path.join(opts.screenshotsDir, `fail_${tc.id}.png`)).catch(() => {}),
            2500
          );
        } catch {}
      }

      if (runner.lastActivePage) {
        const dangling = runner.lastActivePage;
        runner.lastActivePage = null;
        const CLOSE_TIMEOUT = Symbol('close_timeout');
        const closeRes = await raceTimeout(
          Promise.resolve(dangling.close?.()).catch(() => CLOSE_TIMEOUT),
          3500,
          CLOSE_TIMEOUT
        );
        if (closeRes === CLOSE_TIMEOUT) {
          try { await recycleEdge(); } catch {}
        }
      }

      if (!runner.isEdgeAlive()) {
        try {
          await recycleEdge();
        } catch {}
      }

      results.push({
        id: tc.id,
        tier: tc.tier,
        requirement: tc.requirement || '',
        feature: tc.feature,
        name: tc.name,
        status: 'fail',
        durationMs: dur,
        error: errMsg
      });
    }
  }
  return results;
}

function buildSummaryReport({ opts, viewports, baseUrl, edgePath, startedAt, results }) {
  const passed = results.filter((r) => r.status === 'pass').length;
  const failed = results.filter((r) => r.status === 'fail').length;
  const byTier = {};
  for (const r of results) {
    const tk = String(r.tier);
    if (!byTier[tk]) byTier[tk] = { total: 0, passed: 0, failed: 0 };
    byTier[tk].total++;
    if (r.status === 'pass') byTier[tk].passed++;
    else byTier[tk].failed++;
  }

  return {
    suite: 'BeanTelligence E2E Release',
    nodeVersion: process.version,
    edgePath: edgePath || '',
    baseUrl: baseUrl || '',
    startedAt,
    finishedAt: new Date().toISOString(),
    durationMs: Date.now() - Date.parse(startedAt),
    options: {
      tier: opts.tier,
      viewports: viewports.map((v) => v.key),
      screenshotsDir: opts.screenshots ? opts.screenshotsDir : null,
      timeoutMs: opts.timeoutMs,
      www: opts.www
    },
    summary: {
      total: results.length,
      passed,
      failed,
      byTier
    },
    results
  };
}

async function main() {
  let opts;
  try {
    opts = parseCliArgs(process.argv.slice(2));
    if (opts.help) {
      printHelp();
      process.exitCode = 0;
      return;
    }
  } catch (err) {
    console.error(`[BeanTelligence E2E Startup Error] ${err?.message || err}`);
    process.exitCode = 2;
    return;
  }

  let viewports;
  try {
    viewports = resolveViewports(opts.viewport);
  } catch (err) {
    console.error(`[BeanTelligence E2E Startup Error] ${err?.message || err}`);
    process.exitCode = 2;
    return;
  }

  let srv = null;
  const edgeRef = { current: null };
  const recycleEdge = async () => {
    const prev = edgeRef.current;
    edgeRef.current = null;
    if (prev) await prev.close();
    edgeRef.current = await launchEdgeCdp();
    return edgeRef.current;
  };

  let cleanupDone = false;
  const cleanup = async () => {
    if (cleanupDone) return;
    cleanupDone = true;
    if (edgeRef.current) {
      const edge = edgeRef.current;
      edgeRef.current = null;
      try {
        await raceTimeout(edge.close(), 15000);
      } catch {}
    }
    if (srv) {
      const s = srv;
      srv = null;
      try {
        await raceTimeout(s.close(), 2500);
      } catch {}
    }
  };

  const onSigInt = () => { cleanup().finally(() => process.exit(130)); };
  const onSigTerm = () => { cleanup().finally(() => process.exit(143)); };
  process.once('SIGINT', onSigInt);
  process.once('SIGTERM', onSigTerm);

  const startedAt = new Date().toISOString();
  let baseUrl = opts.baseUrl || '';
  let edgePath = '';
  let results = [];
  let startupFailed = false;

  try {
    try {
      if (!baseUrl) {
        srv = await startStaticServer({ rootDir: REPO_ROOT, serveWww: opts.www });
        baseUrl = srv.baseUrl;
      }
      await recycleEdge();
      edgePath = edgeRef.current?.edgePath || '';
    } catch (err) {
      startupFailed = true;
      console.error(`[BeanTelligence E2E Startup Error] ${err?.message || err}`);
      process.exitCode = 2;
      return;
    }

    const runner = createRunner({ edgeRef, recycleEdge, baseUrl, repoRoot: REPO_ROOT, opts });
    const ctx = { runner, viewports, opts, repoRoot: REPO_ROOT };

    let cases;
    try {
      cases = buildSelectedCases(opts.tier, ctx);
    } catch (err) {
      startupFailed = true;
      console.error(`[BeanTelligence E2E Startup Error] ${err?.message || err}`);
      process.exitCode = 2;
      return;
    }

    console.log(`[BeanTelligence E2E] baseUrl=${baseUrl} tier=${opts.tier} viewports=${viewports.map((v) => v.key).join(',')} cases=${cases.length}`);
    results = await runCaseList(cases, runner, opts, recycleEdge);

    const passed = results.filter((r) => r.status === 'pass').length;
    const failed = results.filter((r) => r.status === 'fail').length;
    console.log(`\n[BeanTelligence E2E Summary] total=${results.length} passed=${passed} failed=${failed}`);
    process.exitCode = results.length > 0 && failed === 0 ? 0 : 1;
  } finally {
    process.removeListener('SIGINT', onSigInt);
    process.removeListener('SIGTERM', onSigTerm);
    if (!startupFailed && opts.out) {
      try {
        const report = buildSummaryReport({ opts, viewports, baseUrl, edgePath, startedAt, results });
        fs.mkdirSync(path.dirname(opts.out), { recursive: true });
        fs.writeFileSync(opts.out, JSON.stringify(report, null, 2));
        console.log(`[Report] ${opts.out}`);
      } catch (writeErr) {
        console.error(`[Report Write Error] ${writeErr?.message || writeErr}`);
        if (process.exitCode === 0) process.exitCode = 2;
      }
    }
    if (opts.screenshots && opts.screenshotsDir) {
      console.log(`[Screenshots] ${opts.screenshotsDir}`);
    }
    await cleanup();
    const forceExitTimer = setTimeout(() => {
      process.exit(process.exitCode ?? 0);
    }, 2000);
    forceExitTimer.unref?.();
  }
}

main().catch((err) => {
  console.error('[BeanTelligence E2E Fatal]', err);
  process.exit(2);
});
