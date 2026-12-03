#!/usr/bin/env node
// BeanTelligence v8.0 Zero-Dependency Headless Edge CDP E2E Test Runner & 4-Tier Suite
// Node v26+ ESM built-ins only. Zero external npm dependencies.

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import { VIEWPORTS } from './e2e_tiers/contracts.mjs';
import { runSmokeSuite } from './e2e_tiers/smoke.mjs';
import { getTier1Tests } from './e2e_tiers/tier1_feature_coverage.mjs';
import { getTier2Tests } from './e2e_tiers/tier2_boundary_cases.mjs';
import { getTier3Tests } from './e2e_tiers/tier3_pairwise.mjs';
import { getTier4Tests } from './e2e_tiers/tier4_realworld_continuity.mjs';
import { getTier5Tests } from './e2e_tiers/tier5_adversarial.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const MIME_MAP = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.wav': 'audio/wav',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8'
};

function parseCliArgs(argv) {
  const opts = {
    smoke: false,
    tier: 'all',
    viewport: 'all',
    screenshotsDir: path.join(os.tmpdir(), `bt_e2e_shots_${Date.now()}`),
    report: null,
    filter: null,
    noScreenshots: false,
    includeCliGates: false,
    includeTier5: false,
    url: null,
    www: false
  };
  for (const arg of argv) {
    if (arg === '--smoke') opts.smoke = true;
    else if (arg === '--no-screenshots') opts.noScreenshots = true;
    else if (arg === '--include-cli-gates' || arg === '--include-ps-gates') opts.includeCliGates = true;
    else if (arg === '--include-tier5') opts.includeTier5 = true;
    else if (arg === '--www') opts.www = true;
    else if (arg.startsWith('--tier=')) opts.tier = arg.slice('--tier='.length).toLowerCase();
    else if (arg.startsWith('--viewport=')) opts.viewport = arg.slice('--viewport='.length);
    else if (arg.startsWith('--screenshots-dir=')) opts.screenshotsDir = path.resolve(arg.slice('--screenshots-dir='.length));
    else if (arg.startsWith('--report=')) opts.report = path.resolve(arg.slice('--report='.length));
    else if (arg.startsWith('--filter=')) opts.filter = new RegExp(arg.slice('--filter='.length), 'i');
    else if (arg.startsWith('--url=')) opts.url = arg.slice('--url='.length).replace(/\/+$/, '');
    else if (arg === '--help' || arg === '-h') {
      console.log(`BeanTelligence v8.0 E2E Runner (Node ${process.version})
Flags:
  --smoke                       Run infrastructure/CDP/4-viewport/storage smoke check
  --tier=1|2|3|4|5|all|all,5    Run opaque-box v8.0 tiers (default: all -> 282 cases; 5 -> Tier-5 hardening)
  --include-tier5               Also include Tier-5 adversarial tests alongside selected tiers
  --viewport=all|390x844,...    Target viewports (390x844,360x740,844x390,1280x800)
  --screenshots-dir=<dir>       Directory for PNG captures (default: OS temp)
  --report=<json>               Write structured JSON report to path
  --filter=<regex>              Filter test IDs or names by regex
  --no-screenshots              Disable PNG captures
  --include-cli-gates           Execute PowerShell build_app / verify_nextgen gates
  --url=<http://...>            Use an existing external server URL
  --www                         Serve mobile/www/ instead of repo root`);
      process.exit(0);
    }
  }
  return opts;
}

function resolveViewports(vpArg) {
  if (!vpArg || vpArg === 'all') return VIEWPORTS;
  const req = vpArg.split(',').map((s) => s.trim()).filter(Boolean);
  const out = req.map((k) => {
    const hit = VIEWPORTS.find((v) => v.key === k);
    if (!hit) throw new Error(`Invalid viewport "${k}". Allowed: ${VIEWPORTS.map((v) => v.key).join(', ')}`);
    return hit;
  });
  return out;
}

function findEdgeExecutable() {
  const candidates = [
    process.env.BT_EDGE_PATH,
    process.env['ProgramFiles(x86)'] && path.join(process.env['ProgramFiles(x86)'], 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
    process.env.ProgramFiles && path.join(process.env.ProgramFiles, 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
    process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'Microsoft', 'Edge', 'Application', 'msedge.exe')
  ].filter(Boolean);
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error(`Microsoft Edge (msedge.exe) not found in: ${candidates.join('; ')}`);
}

function isAllowedStaticPath(normRel, serveWww) {
  if (!normRel || normRel === '.') return false;
  if (serveWww) {
    return normRel === 'index.html' || normRel === 'styles.css' ||
      normRel === 'bt-core.js' || normRel === 'bt-platform.js' || normRel === 'bt-ui.js' ||
      normRel === 'manifest.webmanifest' || normRel === 'sw.js' || normRel === 'version.json' ||
      normRel.startsWith('icons/') || normRel.startsWith('assets/') || normRel.startsWith('audio/') || normRel.startsWith('video/');
  }
  return normRel === 'index.html' || normRel === 'version.json' ||
    normRel === 'manifest.webmanifest' || normRel === 'sw.js' ||
    normRel.startsWith('icons/') || normRel.startsWith('mobile/www/') || normRel.startsWith('audio/') || normRel.startsWith('video/');
}

function startStaticServer({ rootDir, serveWww }) {
  const docRoot = serveWww ? path.join(rootDir, 'mobile', 'www') : rootDir;
  const absDocRoot = path.resolve(docRoot);
  const rootWithSep = absDocRoot.endsWith(path.sep) ? absDocRoot : absDocRoot + path.sep;
  const fileCache = new Map();

  const server = http.createServer((req, res) => {
    try {
      const reqUrl = new URL(req.url || '/', 'http://127.0.0.1');
      const rawPath = reqUrl.pathname || '/';
      if (/(\.\.|%2e%2e|%5c|\\|\0)/i.test(rawPath)) {
        res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
        res.end('Forbidden');
        return;
      }

      let pathname;
      try {
        pathname = decodeURIComponent(rawPath);
      } catch {
        res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
        res.end('Bad Request');
        return;
      }

      if (pathname === '/') pathname = '/index.html';
      if (pathname.includes('\\') || pathname.includes('\0') || pathname.split('/').some((seg) => seg === '..' || seg === '.')) {
        res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
        res.end('Forbidden');
        return;
      }

      const rel = pathname.replace(/^\/+/, '');
      const absPath = path.resolve(absDocRoot, rel);
      if (absPath !== absDocRoot && !absPath.startsWith(rootWithSep)) {
        res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
        res.end('Path traversal blocked');
        return;
      }

      const normRel = path.relative(absDocRoot, absPath).replace(/\\/g, '/');
      if (normRel.startsWith('..') || path.isAbsolute(normRel) || !isAllowedStaticPath(normRel, serveWww)) {
        res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
        res.end('Forbidden');
        return;
      }

      if (!fs.existsSync(absPath) || fs.statSync(absPath).isDirectory()) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
        res.end('Not found');
        return;
      }

      const stat = fs.statSync(absPath);
      const cached = fileCache.get(absPath);
      let buf;
      if (cached && cached.mtimeMs === stat.mtimeMs && cached.size === stat.size) {
        buf = cached.buf;
      } else {
        buf = fs.readFileSync(absPath);
        fileCache.set(absPath, { mtimeMs: stat.mtimeMs, size: stat.size, buf });
      }

      const ext = path.extname(absPath).toLowerCase();
      res.writeHead(200, {
        'Content-Type': MIME_MAP[ext] || 'application/octet-stream',
        'Content-Length': buf.length,
        'Cache-Control': 'no-store, no-cache, must-revalidate',
        'Pragma': 'no-cache'
      });
      res.end(buf);
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(err?.message || 'Server error');
    }
  });

  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({
        server,
        baseUrl: `http://127.0.0.1:${addr.port}`,
        close: async () => {
          server.closeAllConnections?.();
          await new Promise((r) => server.close(() => r()));
        }
      });
    });
  });
}

class EdgeCdpClient {
  constructor(ws) {
    this.ws = ws;
    this.nextId = 1;
    this.pending = new Map();
    this.eventListeners = new Map(); // sessionId -> Set(fn)
    this.globalListeners = new Set();

    ws.addEventListener('message', (ev) => {
      let msg;
      try { msg = JSON.parse(String(ev.data)); } catch { return; }
      if (msg.id) {
        const entry = this.pending.get(msg.id);
        if (entry) {
          this.pending.delete(msg.id);
          clearTimeout(entry.timer);
          if (msg.error) entry.reject(new Error(`CDP ${entry.method}: ${msg.error.message} (${msg.error.code})`));
          else entry.resolve(msg.result || {});
        }
        return;
      }
      if (msg.method) {
        if (msg.sessionId) {
          const set = this.eventListeners.get(msg.sessionId);
          if (set) for (const fn of set) fn(msg.method, msg.params || {});
        }
        for (const fn of this.globalListeners) fn(msg.method, msg.params || {}, msg.sessionId);
      }
    });

    ws.addEventListener('close', () => {
      for (const [id, entry] of this.pending) {
        clearTimeout(entry.timer);
        entry.reject(new Error(`CDP socket closed while waiting for ${entry.method}`));
        this.pending.delete(id);
      }
    });
  }

  send(method, params = {}, sessionId = undefined, timeoutMs = 15000) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        reject(new Error(`CDP timeout (${timeoutMs}ms) on ${method}`));
      }, timeoutMs);
      this.pending.set(id, { resolve, reject, method, timer });
      const payload = sessionId ? { id, method, params, sessionId } : { id, method, params };
      this.ws.send(JSON.stringify(payload));
    });
  }

  onSessionEvent(sessionId, fn) {
    let set = this.eventListeners.get(sessionId);
    if (!set) {
      set = new Set();
      this.eventListeners.set(sessionId, set);
    }
    set.add(fn);
    return () => {
      set.delete(fn);
      if (set.size === 0) this.eventListeners.delete(sessionId);
    };
  }
}

async function launchEdgeCdp() {
  const edgePath = findEdgeExecutable();
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bt_edge_cdp_'));
  const args = [
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    '--remote-debugging-port=0',
    '--remote-allow-origins=*',
    `--user-data-dir=${userDataDir}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-extensions',
    '--disable-background-networking',
    '--disable-sync',
    '--mute-audio',
    'about:blank'
  ];

  const proc = spawn(edgePath, args, { stdio: ['ignore', 'ignore', 'pipe'] });
  const wsUrl = await new Promise((resolve, reject) => {
    let stderrBuf = '';
    const timer = setTimeout(() => reject(new Error(`Timed out waiting for Edge DevTools WS URL. stderr=${stderrBuf}`)), 15000);
    proc.stderr.on('data', (chunk) => {
      stderrBuf += chunk.toString('utf8');
      const m = /DevTools listening on (ws:\/\/[^\s]+)/.exec(stderrBuf);
      if (m) {
        clearTimeout(timer);
        resolve(m[1]);
      }
    });
    proc.once('exit', (code) => {
      clearTimeout(timer);
      reject(new Error(`Edge exited early (${code}). stderr=${stderrBuf}`));
    });
  });

  const ws = new WebSocket(wsUrl);
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('WebSocket open timeout')), 8000);
    ws.addEventListener('open', () => { clearTimeout(timer); resolve(); }, { once: true });
    ws.addEventListener('error', (e) => { clearTimeout(timer); reject(new Error(`WebSocket error: ${e?.message || e}`)); }, { once: true });
  });

  const client = new EdgeCdpClient(ws);

  const closeAll = async () => {
    const exitPromise = proc.exitCode !== null
      ? Promise.resolve()
      : new Promise((resolve) => proc.once('exit', () => resolve()));
    try {
      await Promise.race([
        client.send('Browser.close', {}, undefined, 2000),
        new Promise((r) => setTimeout(r, 2000))
      ]);
    } catch {}
    try { ws.close(); } catch {}
    await Promise.race([exitPromise, new Promise((r) => setTimeout(r, 1200))]);
    if (proc.pid && proc.exitCode === null) {
      try {
        spawnSync('taskkill', ['/PID', String(proc.pid), '/T', '/F'], { stdio: 'ignore' });
      } catch {}
      await new Promise((r) => setTimeout(r, 250));
    } else {
      await new Promise((r) => setTimeout(r, 150));
    }
    try {
      fs.rmSync(userDataDir, { recursive: true, force: true, maxRetries: 6, retryDelay: 200 });
    } catch {}
  };

  return { client, close: closeAll, edgePath, userDataDir };
}

function createRunner({ edgeRef, recycleEdge, baseUrl, repoRoot, opts }) {
  let contextCount = 0;
  return {
    baseUrl,
    repoRoot,
    opts,
    async withIsolatedPage(fn, pageOpts = {}) {
      const needRecycle = !edgeRef.current
        || !edgeRef.current.client?.ws
        || edgeRef.current.client.ws.readyState !== WebSocket.OPEN
        || contextCount >= 75;
      if (needRecycle) {
        await recycleEdge();
        contextCount = 0;
      }
      contextCount++;
      const client = edgeRef.current.client;
      const { browserContextId } = await client.send('Target.createBrowserContext', { disposeOnDetach: true });
      const { targetId } = await client.send('Target.createTarget', { url: 'about:blank', browserContextId });
      const { sessionId } = await client.send('Target.attachToTarget', { targetId, flatten: true });

      const exceptions = [];
      const consoleErrors = [];
      const fetchMocks = [];
      let fetchEnabled = false;
      let loadWaiters = [];

      const page = {
        targetId,
        sessionId,
        browserContextId,
        baseUrl,
        exceptions,
        consoleErrors,
        send: (method, params = {}) => client.send(method, params, sessionId),
        clearErrors: () => {
          exceptions.length = 0;
          consoleErrors.length = 0;
        },
        setBypassServiceWorker: async (bypass) => {
          await client.send('Network.setBypassServiceWorker', { bypass: Boolean(bypass) }, sessionId);
        },
        mockRoute: async (urlSubstrOrRegex, handler) => {
          if (!fetchEnabled) {
            await client.send('Fetch.enable', { patterns: [{ urlPattern: '*', requestStage: 'Request' }] }, sessionId);
            fetchEnabled = true;
          }
          fetchMocks.push({ match: urlSubstrOrRegex, handler });
        },
        clearRouteMocks: async () => {
          fetchMocks.length = 0;
          if (fetchEnabled) {
            await client.send('Fetch.disable', {}, sessionId);
            fetchEnabled = false;
          }
        },
        goto: async (relOrAbsUrl, { waitReady = true } = {}) => {
          const fullUrl = /^https?:\/\//i.test(relOrAbsUrl)
            ? relOrAbsUrl
            : `${baseUrl}${relOrAbsUrl.startsWith('/') ? '' : '/'}${relOrAbsUrl}`;
          const loaded = new Promise((resolve) => {
            loadWaiters.push(resolve);
          });
          await client.send('Page.navigate', { url: fullUrl }, sessionId, 30000);
          if (waitReady) {
            await Promise.race([loaded, new Promise((r) => setTimeout(r, 8000))]);
            // Wait up to 4s for window.__btBooted if on app page
            await client.send('Runtime.evaluate', {
              expression: `new Promise((res) => {
                if (window.__btBooted) return res(true);
                const t0 = Date.now();
                const iv = setInterval(() => {
                  if (window.__btBooted || Date.now() - t0 > 4000) { clearInterval(iv); res(Boolean(window.__btBooted)); }
                }, 40);
              })`,
              awaitPromise: true,
              returnByValue: true
            }, sessionId);
          }
        },
        reload: async () => {
          const loaded = new Promise((resolve) => {
            loadWaiters.push(resolve);
          });
          await client.send('Page.reload', { ignoreCache: true }, sessionId, 30000);
          await Promise.race([loaded, new Promise((r) => setTimeout(r, 8000))]);
          await client.send('Runtime.evaluate', {
            expression: `new Promise((res) => {
              if (window.__btBooted) return res(true);
              const t0 = Date.now();
              const iv = setInterval(() => {
                if (window.__btBooted || Date.now() - t0 > 4000) { clearInterval(iv); res(Boolean(window.__btBooted)); }
              }, 40);
            })`,
            awaitPromise: true,
            returnByValue: true
          }, sessionId);
        }
      };

      const unsub = client.onSessionEvent(sessionId, async (method, params) => {
        if (method === 'Page.loadEventFired') {
          const w = loadWaiters;
          loadWaiters = [];
          for (const resolve of w) resolve();
        } else if (method === 'Runtime.exceptionThrown') {
          const det = params.exceptionDetails || {};
          exceptions.push({
            message: det.exception?.description || det.text || 'Uncaught exception',
            line: det.lineNumber
          });
        } else if (method === 'Runtime.consoleAPICalled' && params.type === 'error') {
          const txt = (params.args || []).map((a) => a.value ?? a.description ?? a.type).join(' ');
          consoleErrors.push(txt || 'console.error');
        } else if (method === 'Fetch.requestPaused') {
          const reqUrl = params.request?.url || '';
          const mock = fetchMocks.find((m) =>
            m.match instanceof RegExp ? m.match.test(reqUrl) : reqUrl.includes(String(m.match))
          );
          if (!mock) {
            try { await client.send('Fetch.continueRequest', { requestId: params.requestId }, sessionId); } catch {}
            return;
          }
          try {
            const out = await mock.handler(params.request, params);
            if (out?.fail) {
              await client.send('Fetch.failRequest', { requestId: params.requestId, errorReason: out.errorReason || 'Failed' }, sessionId);
            } else {
              const bodyStr = typeof out?.body === 'string' ? out.body : JSON.stringify(out?.body ?? {});
              const headers = Object.entries(out?.headers || { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
                .map(([name, value]) => ({ name, value: String(value) }));
              await client.send('Fetch.fulfillRequest', {
                requestId: params.requestId,
                responseCode: out?.status || 200,
                responseHeaders: headers,
                body: Buffer.from(bodyStr, 'utf8').toString('base64')
              }, sessionId);
            }
          } catch {
            try { await client.send('Fetch.continueRequest', { requestId: params.requestId }, sessionId); } catch {}
          }
        }
      });

      try {
        await client.send('Network.enable', {}, sessionId);
        await client.send('Network.setBypassServiceWorker', { bypass: pageOpts.bypassSW !== false }, sessionId);
        await client.send('Page.enable', {}, sessionId);
        await client.send('Runtime.enable', {}, sessionId);
        await client.send('DOM.enable', {}, sessionId);
        return await fn(page);
      } finally {
        unsub();
        try { await client.send('Target.closeTarget', { targetId }); } catch {}
        try { await client.send('Target.disposeBrowserContext', { browserContextId }); } catch {}
      }
    }
  };
}

async function runCaseList(cases, runner, filter) {
  const selected = filter
    ? cases.filter((c) => filter.test(c.id) || filter.test(c.name) || filter.test(c.feature))
    : cases;
  const results = [];
  for (const tc of selected) {
    const t0 = Date.now();
    try {
      const details = await tc.run(runner);
      results.push({
        id: tc.id,
        tier: tc.tier,
        feature: tc.feature,
        name: tc.name,
        status: 'pass',
        durationMs: Date.now() - t0,
        ...(details ? { details } : {})
      });
    } catch (err) {
      results.push({
        id: tc.id,
        tier: tc.tier,
        feature: tc.feature,
        name: tc.name,
        status: 'fail',
        durationMs: Date.now() - t0,
        error: err?.message || String(err)
      });
    }
  }
  return results;
}

async function main() {
  const opts = parseCliArgs(process.argv.slice(2));
  const viewports = resolveViewports(opts.viewport);

  let srv = null;
  const edgeRef = { current: null };
  const recycleEdge = async () => {
    const prev = edgeRef.current;
    edgeRef.current = null;
    if (prev) await prev.close();
    edgeRef.current = await launchEdgeCdp();
    return edgeRef.current;
  };
  const startedAt = new Date().toISOString();
  let cleanupDone = false;
  const cleanup = async () => {
    if (cleanupDone) return;
    cleanupDone = true;
    if (edgeRef.current) await edgeRef.current.close();
    if (srv) await srv.close();
  };
  const onSigInt = () => { cleanup().finally(() => process.exit(130)); };
  const onSigTerm = () => { cleanup().finally(() => process.exit(143)); };
  process.once('SIGINT', onSigInt);
  process.once('SIGTERM', onSigTerm);

  try {
    const baseUrl = opts.url || (srv = await startStaticServer({ rootDir: REPO_ROOT, serveWww: opts.www })).baseUrl;
    await recycleEdge();
    const runner = createRunner({ edgeRef, recycleEdge, baseUrl, repoRoot: REPO_ROOT, opts });

    let results = [];
    if (opts.smoke) {
      results = await runSmokeSuite({
        runner,
        viewports,
        screenshotsDir: opts.screenshotsDir,
        noScreenshots: opts.noScreenshots
      });
      if (opts.filter) {
        results = results.filter((r) => opts.filter.test(r.id) || opts.filter.test(r.name));
      }
    } else {
      const ctx = {
        runner,
        viewports,
        screenshotsDir: opts.screenshotsDir,
        noScreenshots: opts.noScreenshots,
        includeCliGates: opts.includeCliGates,
        repoRoot: REPO_ROOT
      };
      const tierTokens = new Set(opts.tier.split(',').map((s) => s.trim()).filter(Boolean));
      const allBase = tierTokens.has('all');
      const allCases = [];
      if (tierTokens.has('1') || allBase) allCases.push(...getTier1Tests(ctx));
      if (tierTokens.has('2') || allBase) allCases.push(...getTier2Tests(ctx));
      if (tierTokens.has('3') || allBase) allCases.push(...getTier3Tests(ctx));
      if (tierTokens.has('4') || allBase) allCases.push(...getTier4Tests(ctx));
      if (tierTokens.has('5') || opts.includeTier5) allCases.push(...getTier5Tests(ctx));
      if (allCases.length === 0) {
        throw new Error(`Invalid --tier=${opts.tier}. Use 1, 2, 3, 4, 5, all, or all,5.`);
      }
      results = await runCaseList(allCases, runner, opts.filter);
    }

    const passed = results.filter((r) => r.status === 'pass').length;
    const failed = results.filter((r) => r.status === 'fail').length;
    const summary = {
      mode: opts.smoke ? 'smoke' : `tier:${opts.tier}`,
      baseUrl,
      edgePath: edgeRef.current?.edgePath || '',
      startedAt,
      finishedAt: new Date().toISOString(),
      total: results.length,
      passed,
      failed,
      results
    };

    if (opts.report) {
      fs.mkdirSync(path.dirname(opts.report), { recursive: true });
      fs.writeFileSync(opts.report, JSON.stringify(summary, null, 2));
    }

    console.log(`\n[BeanTelligence E2E] mode=${summary.mode} total=${summary.total} passed=${passed} failed=${failed}`);
    for (const r of results) {
      if (r.status === 'fail') {
        console.log(`  FAIL ${r.id} (${r.feature}): ${r.name}\n       -> ${r.error}`);
      }
    }
    if (opts.report) console.log(`[Report] ${opts.report}`);

    process.exitCode = failed === 0 && results.length > 0 ? 0 : 1;
  } finally {
    process.removeListener('SIGINT', onSigInt);
    process.removeListener('SIGTERM', onSigTerm);
    await cleanup();
  }
}

main().catch((err) => {
  console.error('[BeanTelligence E2E Fatal]', err);
  process.exit(1);
});
