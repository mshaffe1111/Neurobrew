// Ephemeral 127.0.0.1:0 Static Preview Server for BeanTelligence v8.1 E2E Suite
// Zero-dependency Node built-ins only. Supports full MIME map, HEAD, HTTP Range (206/416),
// strict path-traversal guard, and repo-root vs mobile/www allowlist enforcement.

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

export const MIME_MAP = {
  '.html': 'text/html; charset=utf-8',
  '.htm': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.wav': 'audio/wav',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.woff2': 'font/woff2',
  '.csv': 'text/csv; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8'
};

const MAX_CACHE_BYTES = 32 * 1024 * 1024;

export function isAllowedStaticPath(normRel, serveWww = false) {
  if (!normRel || normRel === '.') return false;
  const parts = normRel.split('/');
  if (parts.some((seg) => !seg || seg === '.' || seg === '..' || seg.startsWith('.'))) {
    return false;
  }
  if (serveWww) {
    return (
      normRel === 'index.html' ||
      normRel === 'styles.css' ||
      normRel === 'bt-core.js' ||
      normRel === 'bt-platform.js' ||
      normRel === 'bt-ui.js' ||
      normRel === 'version.json' ||
      normRel === 'manifest.webmanifest' ||
      normRel === 'sw.js' ||
      normRel.startsWith('icons/') ||
      normRel.startsWith('assets/') ||
      normRel.startsWith('audio/') ||
      normRel.startsWith('video/')
    );
  }
  return (
    normRel === 'index.html' ||
    normRel === 'version.json' ||
    normRel === 'manifest.webmanifest' ||
    normRel === 'sw.js' ||
    normRel.startsWith('icons/') ||
    normRel.startsWith('audio/') ||
    normRel.startsWith('video/') ||
    normRel.startsWith('mobile/www/')
  );
}

function parseRangeHeader(rangeHeader, totalSize) {
  if (!rangeHeader || typeof rangeHeader !== 'string') return null;
  const m = /^bytes=(\d*)-(\d*)$/i.exec(rangeHeader.trim());
  if (!m) return { invalid: true };
  const rawStart = m[1];
  const rawEnd = m[2];
  if (rawStart === '' && rawEnd === '') return { invalid: true };

  let start;
  let end;
  if (rawStart === '') {
    const suffixLen = Number(rawEnd);
    if (!Number.isInteger(suffixLen) || suffixLen <= 0) return { invalid: true };
    start = Math.max(0, totalSize - suffixLen);
    end = totalSize - 1;
  } else {
    start = Number(rawStart);
    end = rawEnd === '' ? totalSize - 1 : Number(rawEnd);
  }

  if (
    !Number.isInteger(start) ||
    !Number.isInteger(end) ||
    start < 0 ||
    end < start ||
    start >= totalSize
  ) {
    return { unsatisfiable: true };
  }
  end = Math.min(end, totalSize - 1);
  return { start, end };
}

export function startStaticServer({ rootDir, serveWww = false }) {
  const docRoot = serveWww ? path.join(rootDir, 'mobile', 'www') : rootDir;
  const absDocRoot = path.resolve(docRoot);
  const rootWithSep = absDocRoot.endsWith(path.sep) ? absDocRoot : absDocRoot + path.sep;
  const fileCache = new Map();

  const server = http.createServer((req, res) => {
    try {
      const method = String(req.method || 'GET').toUpperCase();
      if (method !== 'GET' && method !== 'HEAD') {
        res.writeHead(405, {
          'Content-Type': 'text/plain; charset=utf-8',
          'Allow': 'GET, HEAD',
          'Cache-Control': 'no-store'
        });
        res.end('Method Not Allowed');
        return;
      }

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
      if (
        pathname.includes('\\') ||
        pathname.includes('\0') ||
        pathname.split('/').some((seg) => seg === '..' || seg === '.')
      ) {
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

      if (!fs.existsSync(absPath)) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
        res.end('Not found');
        return;
      }

      const stat = fs.statSync(absPath);
      if (stat.isDirectory()) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
        res.end('Not found');
        return;
      }

      const ext = path.extname(absPath).toLowerCase();
      const contentType = MIME_MAP[ext] || 'application/octet-stream';
      const totalSize = stat.size;
      const commonHeaders = {
        'Content-Type': contentType,
        'Accept-Ranges': 'bytes',
        'Cache-Control': 'no-store, no-cache, must-revalidate',
        'Pragma': 'no-cache'
      };

      const rangeHeader = req.headers.range;
      if (rangeHeader) {
        if (totalSize === 0) {
          res.writeHead(416, { ...commonHeaders, 'Content-Range': 'bytes */0' });
          res.end();
          return;
        }
        const parsedRange = parseRangeHeader(rangeHeader, totalSize);
        if (parsedRange?.invalid || parsedRange?.unsatisfiable) {
          res.writeHead(416, { ...commonHeaders, 'Content-Range': `bytes */${totalSize}` });
          res.end();
          return;
        }
        const { start, end } = parsedRange;
        const chunkLen = end - start + 1;
        res.writeHead(206, {
          ...commonHeaders,
          'Content-Range': `bytes ${start}-${end}/${totalSize}`,
          'Content-Length': chunkLen
        });
        if (method === 'HEAD') {
          res.end();
          return;
        }
        if (totalSize <= MAX_CACHE_BYTES) {
          const buf = readCachedFile(fileCache, absPath, stat);
          res.end(buf.subarray(start, end + 1));
        } else {
          const stream = fs.createReadStream(absPath, { start, end });
          res.once('close', () => {
            if (!stream.destroyed) stream.destroy();
          });
          stream.once('error', () => {
            if (!res.headersSent) {
              res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
            }
            res.destroy();
          });
          stream.pipe(res);
        }
        return;
      }

      res.writeHead(200, {
        ...commonHeaders,
        'Content-Length': totalSize
      });
      if (method === 'HEAD') {
        res.end();
        return;
      }
      if (totalSize <= MAX_CACHE_BYTES) {
        const buf = readCachedFile(fileCache, absPath, stat);
        res.end(buf);
      } else {
        const stream = fs.createReadStream(absPath);
        res.once('close', () => {
          if (!stream.destroyed) stream.destroy();
        });
        stream.once('error', () => {
          if (!res.headersSent) {
            res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
          }
          res.destroy();
        });
        stream.pipe(res);
      }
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
        port: addr.port,
        close: () => new Promise((resolve) => {
          let done = false;
          let timer = null;
          const finish = () => {
            if (done) return;
            done = true;
            if (timer) clearTimeout(timer);
            resolve();
          };
          timer = setTimeout(finish, 1500);
          timer.unref?.();
          try {
            server.close(() => finish());
            server.closeIdleConnections?.();
            server.closeAllConnections?.();
          } catch {
            finish();
          }
        })
      });
    });
  });
}

function readCachedFile(fileCache, absPath, stat) {
  const cached = fileCache.get(absPath);
  if (cached && cached.mtimeMs === stat.mtimeMs && cached.size === stat.size) {
    return cached.buf;
  }
  const buf = fs.readFileSync(absPath);
  fileCache.set(absPath, { mtimeMs: stat.mtimeMs, size: stat.size, buf });
  return buf;
}
