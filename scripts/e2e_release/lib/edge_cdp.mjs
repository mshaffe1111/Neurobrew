// Headless Microsoft Edge CDP Lifecycle, Isolated BrowserContexts & 4-Stream Error Tracking
// Zero-dependency Node v26 native WebSocket CDP client.

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn, spawnSync } from 'node:child_process';

const MAX_CONTEXTS_PER_EDGE = 40;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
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

function killEdgeByUserDataDir(userDataDir, parentPid = 0) {
  if (process.platform !== 'win32' || !userDataDir) return;
  const base = path.basename(userDataDir);
  if (!base.startsWith('bt_edge_release_')) return;
  const escaped = userDataDir.replace(/'/g, "''");
  const pidNum = Number.isInteger(parentPid) && parentPid > 0 ? parentPid : 0;
  const pidCheck = pidNum > 0
    ? ` -or ([int]$p.ParentProcessId -eq ${pidNum} -and $cl.Contains('--type='))`
    : '';
  const psScript = `foreach ($p in ([wmisearcher]"SELECT ProcessId, ParentProcessId, CommandLine FROM Win32_Process WHERE Name='msedge.exe'").Get()) { $cl = [string]$p.CommandLine; if ($cl.Contains('${escaped}')${pidCheck}) { try { [System.Diagnostics.Process]::GetProcessById([int]$p.ProcessId).Kill() } catch {} } }`;
  const encoded = Buffer.from(psScript, 'utf16le').toString('base64');
  try {
    spawnSync('powershell', ['-NoProfile', '-NonInteractive', '-EncodedCommand', encoded], {
      stdio: 'ignore',
      windowsHide: true,
      timeout: 5000
    });
  } catch {}
}

async function removeDirWithRetry(userDataDir, parentPid = 0) {
  if (!userDataDir || !fs.existsSync(userDataDir)) return true;
  for (let attempt = 0; attempt < 25; attempt++) {
    if (!fs.existsSync(userDataDir)) return true;
    try {
      fs.rmSync(userDataDir, { recursive: true, force: true });
      if (!fs.existsSync(userDataDir)) return true;
    } catch {
      if (process.platform === 'win32' && (attempt === 0 || attempt === 3 || attempt === 8)) {
        killEdgeByUserDataDir(userDataDir, parentPid);
      }
    }
    const delay = Math.min(400, 120 + attempt * 35);
    await sleep(delay);
  }
  if (process.platform === 'win32' && fs.existsSync(userDataDir)) {
    killEdgeByUserDataDir(userDataDir, parentPid);
    await sleep(250);
    try {
      fs.rmSync(userDataDir, { recursive: true, force: true });
    } catch {}
  }
  return !fs.existsSync(userDataDir);
}

export function findEdgeExecutable() {
  const candidates = [
    process.env.BT_EDGE_PATH,
    process.env['ProgramFiles(x86)'] && path.join(process.env['ProgramFiles(x86)'], 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
    process.env.ProgramFiles && path.join(process.env.ProgramFiles, 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
    process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'Microsoft', 'Edge', 'Application', 'msedge.exe')
  ].filter(Boolean);

  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }

  try {
    const res = spawnSync('where.exe', ['msedge'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    if (res.status === 0 && res.stdout) {
      const first = res.stdout.split(/\r?\n/).map((s) => s.trim()).find((s) => s && fs.existsSync(s));
      if (first) return first;
    }
  } catch {}

  throw new Error(`Microsoft Edge (msedge.exe) not found in: ${candidates.join('; ')}`);
}

export class EdgeCdpClient {
  constructor(ws) {
    this.ws = ws;
    this.nextId = 1;
    this.pending = new Map();
    this.eventListeners = new Map();
    this.globalListeners = new Set();

    ws.addEventListener('message', (ev) => {
      let msg;
      try { msg = JSON.parse(String(ev.data)); } catch { return; }
      if (msg.id) {
        const entry = this.pending.get(msg.id);
        if (entry) {
          this.pending.delete(msg.id);
          clearTimeout(entry.timer);
          if (msg.error) {
            entry.reject(new Error(`CDP ${entry.method}: ${msg.error.message} (${msg.error.code})`));
          } else {
            entry.resolve(msg.result || {});
          }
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
      this.dispose('CDP socket closed while waiting');
    });
  }

  dispose(reason = 'Edge CDP closed') {
    for (const [id, entry] of this.pending) {
      clearTimeout(entry.timer);
      try {
        entry.reject(new Error(`${reason} (${entry.method})`));
      } catch {}
      this.pending.delete(id);
    }
    this.eventListeners.clear();
    this.globalListeners.clear();
  }

  send(method, params = {}, sessionId = undefined, timeoutMs = 15000) {
    if (this.ws.readyState !== WebSocket.OPEN) {
      return Promise.reject(new Error(`CDP socket not open when calling ${method}`));
    }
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

export async function launchEdgeCdp() {
  const edgePath = findEdgeExecutable();
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bt_edge_release_'));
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
    '--disable-component-update',
    '--disable-default-apps',
    '--disable-domain-reliability',
    '--no-service-autorun',
    '--mute-audio',
    '--autoplay-policy=no-user-gesture-required',
    'about:blank'
  ];

  const proc = spawn(edgePath, args, { stdio: ['ignore', 'ignore', 'pipe'] });
  let wsUrl;
  try {
    wsUrl = await new Promise((resolve, reject) => {
      let stderrBuf = '';
      let settled = false;
      const cleanupListeners = () => {
        proc.stderr?.off('data', onStderrData);
        proc.off('exit', onEarlyExit);
      };
      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        cleanupListeners();
        reject(new Error(`Timed out waiting for Edge DevTools WS URL. stderr=${stderrBuf}`));
      }, 15000);
      timer.unref?.();
      const onStderrData = (chunk) => {
        stderrBuf += chunk.toString('utf8');
        const m = /DevTools listening on (ws:\/\/[^\s]+)/.exec(stderrBuf);
        if (m && !settled) {
          settled = true;
          clearTimeout(timer);
          cleanupListeners();
          resolve(m[1]);
        }
      };
      const onEarlyExit = (code) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        cleanupListeners();
        reject(new Error(`Edge exited early (${code}). stderr=${stderrBuf}`));
      };
      proc.stderr.on('data', onStderrData);
      proc.once('exit', onEarlyExit);
    });
  } catch (err) {
    try {
      if (proc.pid && proc.exitCode === null) {
        spawnSync('taskkill', ['/PID', String(proc.pid), '/T', '/F'], { stdio: 'ignore', windowsHide: true });
      }
    } catch {}
    killEdgeByUserDataDir(userDataDir, proc.pid);
    try { proc.stderr?.removeAllListeners(); proc.stderr?.destroy(); proc.stderr?.unref?.(); } catch {}
    try { proc.removeAllListeners(); proc.unref?.(); } catch {}
    await removeDirWithRetry(userDataDir, proc.pid);
    throw err;
  }

  const ws = new WebSocket(wsUrl);
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('WebSocket open timeout')), 8000);
    timer.unref?.();
    ws.addEventListener('open', () => { clearTimeout(timer); resolve(); }, { once: true });
    ws.addEventListener('error', (e) => { clearTimeout(timer); reject(new Error(`WebSocket error: ${e?.message || e}`)); }, { once: true });
  });

  const client = new EdgeCdpClient(ws);

  const closeAll = async () => {
    const exitPromise = proc.exitCode !== null
      ? Promise.resolve()
      : new Promise((resolve) => proc.once('exit', () => resolve()));
    const stderrClosePromise = (proc.stderr && !proc.stderr.destroyed && !proc.stderr.closed)
      ? new Promise((resolve) => proc.stderr.once('close', () => resolve()))
      : Promise.resolve();
    try {
      await raceTimeout(client.send('Browser.close', {}, undefined, 2000), 2000);
    } catch {}
    client.dispose('Edge CDP closed');
    try { ws.close(); } catch {}
    await raceTimeout(exitPromise, 1200);
    if (proc.pid && proc.exitCode === null) {
      try {
        spawnSync('taskkill', ['/PID', String(proc.pid), '/T', '/F'], { stdio: 'ignore', windowsHide: true });
      } catch {}
      await sleep(250);
    }
    await raceTimeout(stderrClosePromise, 300);
    try { proc.stderr?.removeAllListeners(); proc.stderr?.destroy(); proc.stderr?.unref?.(); } catch {}
    try { proc.removeAllListeners(); proc.unref?.(); } catch {}
    await removeDirWithRetry(userDataDir, proc.pid);
  };

  return { client, ws, proc, close: closeAll, edgePath, userDataDir };
}

export function createRunner({ edgeRef, recycleEdge, baseUrl, repoRoot, opts }) {
  let contextCount = 0;

  const runner = {
    baseUrl,
    repoRoot,
    opts,
    lastActivePage: null,
    isEdgeAlive() {
      return Boolean(
        edgeRef.current &&
        edgeRef.current.client?.ws &&
        edgeRef.current.client.ws.readyState === WebSocket.OPEN
      );
    },
    async ensureEdgeHealthy() {
      if (!runner.isEdgeAlive() || contextCount >= MAX_CONTEXTS_PER_EDGE) {
        await recycleEdge();
        contextCount = 0;
      }
    },
    async withIsolatedPage(fn, pageOpts = {}) {
      await runner.ensureEdgeHealthy();
      contextCount++;

      const client = edgeRef.current.client;
      const { browserContextId } = await client.send('Target.createBrowserContext', { disposeOnDetach: true });
      const { targetId } = await client.send('Target.createTarget', { url: 'about:blank', browserContextId });
      const { sessionId } = await client.send('Target.attachToTarget', { targetId, flatten: true });

      const exceptions = [];
      const consoleErrors = [];
      const requestFailed = [];
      const httpErrors = [];
      const ignoredNetworkPatterns = [];
      const inflightRequests = new Map();
      const fetchMocks = [];
      let fetchEnabled = false;
      let loadWaiters = [];

      const isIgnoredUrl = (url) => ignoredNetworkPatterns.some((pat) => (
        pat instanceof RegExp ? pat.test(url) : String(url || '').includes(String(pat))
      ));

      let closed = false;
      const closePage = async () => {
        if (closed) return;
        closed = true;
        unsub();
        const waiters = loadWaiters;
        loadWaiters = [];
        for (const resolve of waiters) resolve();
        fetchMocks.length = 0;
        inflightRequests.clear();
        try { await raceTimeout(client.send('Target.closeTarget', { targetId }, undefined, 3000), 3000); } catch {}
        try { await raceTimeout(client.send('Target.disposeBrowserContext', { browserContextId }, undefined, 3000), 3000); } catch {}
      };

      const page = {
        targetId,
        sessionId,
        browserContextId,
        baseUrl,
        exceptions,
        consoleErrors,
        requestFailed,
        httpErrors,
        _vp: null,
        send: (method, params = {}, timeoutMs = 15000) => client.send(method, params, sessionId, timeoutMs),
        isAlive: () => !closed && client.ws.readyState === WebSocket.OPEN,
        close: closePage,
        ignoreNetworkErrors: (pattern) => {
          ignoredNetworkPatterns.push(pattern);
        },
        clearErrors: () => {
          exceptions.length = 0;
          consoleErrors.length = 0;
          requestFailed.length = 0;
          httpErrors.length = 0;
        },
        setBypassServiceWorker: async (bypass) => {
          await client.send('Network.setBypassServiceWorker', { bypass: Boolean(bypass) }, sessionId);
        },
        setReducedMotion: async (enabled) => {
          await client.send('Emulation.setEmulatedMedia', {
            features: [{ name: 'prefers-reduced-motion', value: enabled ? 'reduce' : 'no-preference' }]
          }, sessionId);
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
        goto: async (relOrAbsUrl, { waitReady = true, skipWaitBoot = false } = {}) => {
          const fullUrl = /^(https?:\/\/|about:|data:)/i.test(relOrAbsUrl)
            ? relOrAbsUrl
            : `${baseUrl}${relOrAbsUrl.startsWith('/') ? '' : '/'}${relOrAbsUrl}`;
          const loaded = new Promise((resolve) => {
            loadWaiters.push(resolve);
          });
          await client.send('Page.navigate', { url: fullUrl }, sessionId, 30000);
          if (waitReady) {
            await raceTimeout(loaded, 8000);
            if (!skipWaitBoot) {
              await client.send('Runtime.evaluate', {
                expression: `new Promise((res) => {
                  if (window.__btBooted) return res(true);
                  const t0 = Date.now();
                  const iv = setInterval(() => {
                    if (window.__btBooted || Date.now() - t0 > 4500) { clearInterval(iv); res(Boolean(window.__btBooted)); }
                  }, 40);
                })`,
                awaitPromise: true,
                returnByValue: true
              }, sessionId);
            }
          }
        },
        reload: async ({ waitReady = true, skipWaitBoot = false } = {}) => {
          const loaded = new Promise((resolve) => {
            loadWaiters.push(resolve);
          });
          await client.send('Page.reload', { ignoreCache: true }, sessionId, 30000);
          if (waitReady) {
            await raceTimeout(loaded, 8000);
            if (!skipWaitBoot) {
              await client.send('Runtime.evaluate', {
                expression: `new Promise((res) => {
                  if (window.__btBooted) return res(true);
                  const t0 = Date.now();
                  const iv = setInterval(() => {
                    if (window.__btBooted || Date.now() - t0 > 4500) { clearInterval(iv); res(Boolean(window.__btBooted)); }
                  }, 40);
                })`,
                awaitPromise: true,
                returnByValue: true
              }, sessionId);
            }
          }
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
            line: det.lineNumber,
            url: det.url || ''
          });
        } else if (method === 'Runtime.consoleAPICalled' && params.type === 'error') {
          const txt = (params.args || []).map((a) => a.value ?? a.description ?? a.type).join(' ');
          if (!isIgnoredUrl(txt)) {
            consoleErrors.push(txt || 'console.error');
          }
        } else if (method === 'Network.requestWillBeSent') {
          inflightRequests.set(params.requestId, {
            url: params.request?.url || '',
            type: params.type || 'Other'
          });
        } else if (method === 'Network.loadingFailed') {
          const meta = inflightRequests.get(params.requestId) || { url: '', type: params.type || 'Other' };
          inflightRequests.delete(params.requestId);
          if (!params.canceled && !isIgnoredUrl(meta.url)) {
            requestFailed.push({
              url: meta.url,
              type: meta.type,
              errorText: params.errorText || 'net::FAILED',
              canceled: Boolean(params.canceled)
            });
          }
        } else if (method === 'Network.responseReceived') {
          const resp = params.response || {};
          inflightRequests.delete(params.requestId);
          if (resp.status >= 400 && !isIgnoredUrl(resp.url)) {
            httpErrors.push({
              url: resp.url,
              status: resp.status,
              statusText: resp.statusText || '',
              type: params.type || 'Other'
            });
          }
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
              const bodyRaw = out?.body;
              const bodyBuf = Buffer.isBuffer(bodyRaw)
                ? bodyRaw
                : Buffer.from(typeof bodyRaw === 'string' ? bodyRaw : JSON.stringify(bodyRaw ?? {}), 'utf8');
              const headers = Object.entries(out?.headers || { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
                .map(([name, value]) => ({ name, value: String(value) }));
              await client.send('Fetch.fulfillRequest', {
                requestId: params.requestId,
                responseCode: out?.status || 200,
                responseHeaders: headers,
                body: bodyBuf.toString('base64')
              }, sessionId);
            }
          } catch {
            try { await client.send('Fetch.continueRequest', { requestId: params.requestId }, sessionId); } catch {}
          }
        }
      });

      runner.lastActivePage = page;
      try {
        await client.send('Network.enable', {}, sessionId);
        await client.send('Network.setBypassServiceWorker', { bypass: pageOpts.bypassSW !== false }, sessionId);
        await client.send('Page.enable', {}, sessionId);
        await client.send('Runtime.enable', {}, sessionId);
        await client.send('DOM.enable', {}, sessionId);
        await client.send('Emulation.setEmulatedMedia', {
          features: [{ name: 'prefers-reduced-motion', value: pageOpts.reducedMotion ? 'reduce' : 'no-preference' }]
        }, sessionId);
        return await fn(page);
      } finally {
        if (runner.lastActivePage === page) runner.lastActivePage = null;
        await closePage();
      }
    }
  };

  return runner;
}
