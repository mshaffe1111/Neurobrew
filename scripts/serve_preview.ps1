<#
  serve_preview.ps1 - BeanTelligence v6.0 Zero-Node Multi-Threaded Local HTTP Preview Server
  Uses inline C# (.NET TcpListener + ThreadPool per-socket dispatch + atomic FileShare.ReadWrite byte cache) on 127.0.0.1:8145.
  Zero Node.js, Python, or admin URLACL required. Resilient to Chromium speculative preconnect sockets, resets, and concurrent bursts.
  http://localhost:8145 is a Chromium Secure Context (Web Bluetooth, WakeLock, Clipboard, FileSystemFileHandle & SW enabled).

  Usage:
    powershell -NoProfile -ExecutionPolicy Bypass -File scripts\serve_preview.ps1
    powershell -NoProfile -ExecutionPolicy Bypass -File scripts\serve_preview.ps1 -Port 8145 -Watch
#>
param(
  [int]$Port = 8145,
  [string]$RootDir = '',
  [switch]$Watch,
  [int]$MaxRequests = 0
)
$ErrorActionPreference = 'Stop'
$workspaceRoot = Split-Path -Parent $PSScriptRoot
if (-not $RootDir) { $RootDir = $workspaceRoot }
$rootFull = [System.IO.Path]::GetFullPath($RootDir).TrimEnd('\', '/')
$buildScript = Join-Path $PSScriptRoot 'build_app.ps1'
$srcWatchDir = Join-Path $workspaceRoot 'src\v6'

if (-not ('BtPreviewServerV6' -as [type])) {
  Add-Type -Language CSharp -TypeDefinition @'
using System;
using System.Collections.Concurrent;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Text;
using System.Threading;

public sealed class BtPreviewServerV6 : IDisposable {
  private sealed class CachedAsset {
    public long Ticks;
    public long Length;
    public byte[] Bytes;
    public string ETag;
    public string LastModified;
  }

  private const int MaxCacheEntries = 64;
  private const long MaxCacheFileBytes = 16 * 1024 * 1024;
  private readonly string _rootTrimmed;
  private readonly string _rootWithSep;
  private readonly int _port;
  private readonly int _maxRequests;
  private readonly ConcurrentDictionary<string, CachedAsset> _cache =
    new ConcurrentDictionary<string, CachedAsset>(StringComparer.OrdinalIgnoreCase);
  private readonly ManualResetEventSlim _doneEvent = new ManualResetEventSlim(false);
  private TcpListener _listener;
  private Thread _acceptThread;
  private volatile bool _running;
  private int _servedCount;

  public int ServedCount { get { return _servedCount; } }
  public bool IsRunning { get { return _running; } }

  public BtPreviewServerV6(string rootDir, int port, int maxRequests) {
    _rootTrimmed = Path.GetFullPath(rootDir).TrimEnd('\\', '/');
    _rootWithSep = _rootTrimmed + Path.DirectorySeparatorChar;
    _port = port;
    _maxRequests = maxRequests;
  }

  public void Start() {
    if (_running) return;
    _listener = new TcpListener(IPAddress.Loopback, _port);
    _listener.Server.SetSocketOption(SocketOptionLevel.Socket, SocketOptionName.ReuseAddress, false);
    _listener.Start(128);
    _running = true;
    _acceptThread = new Thread(AcceptLoop);
    _acceptThread.IsBackground = true;
    _acceptThread.Name = "BtPreviewAcceptLoop";
    _acceptThread.Start();
  }

  public bool WaitDone(int millisecondsTimeout) {
    return _doneEvent.Wait(millisecondsTimeout);
  }

  public void Stop() {
    _running = false;
    try { if (_listener != null) _listener.Stop(); } catch { }
    _doneEvent.Set();
  }

  public void Dispose() {
    Stop();
    try { _doneEvent.Dispose(); } catch { }
  }

  private void AcceptLoop() {
    while (_running) {
      TcpClient client = null;
      try {
        client = _listener.AcceptTcpClient();
      } catch {
        if (!_running) break;
        Thread.Sleep(5);
        continue;
      }
      if (client != null) {
        try {
          if (!ThreadPool.QueueUserWorkItem(HandleClient, client)) {
            HandleClient(client);
          }
        } catch {
          try { client.Close(); } catch { }
        }
      }
    }
  }

  private void HandleClient(object state) {
    var client = state as TcpClient;
    if (client == null) return;
    try {
      client.NoDelay = true;
      client.ReceiveTimeout = 2500;
      client.SendTimeout = 5000;
      using (NetworkStream ns = client.GetStream()) {
        ns.ReadTimeout = 2500;
        ns.WriteTimeout = 5000;
        if (ProcessHttpExchange(ns)) {
          int done = Interlocked.Increment(ref _servedCount);
          if (_maxRequests > 0 && done >= _maxRequests) {
            _doneEvent.Set();
          }
        }
      }
    } catch {
      // Chromium speculative preconnect idle timeouts, client resets, and broken pipes are harmlessly ignored.
    } finally {
      try { client.Close(); } catch { }
    }
  }

  public bool ProcessHttpExchange(Stream stream) {
    string hostHeader;
    string rangeHeader;
    string reqLine = ReadRequestHead(stream, out hostHeader, out rangeHeader);
    if (string.IsNullOrEmpty(reqLine)) return false;

    string[] parts = reqLine.Split(' ');
    string method = parts.Length >= 1 ? parts[0].Trim().ToUpperInvariant() : "GET";
    string rawUrl = parts.Length >= 2 ? parts[1].Trim() : "/";

    if (!IsAllowedLocalHost(hostHeader)) {
      WriteResponse(stream, 403, "Forbidden", "text/plain; charset=utf-8", Encoding.UTF8.GetBytes("403 Forbidden: invalid Host"), 0, -1, method == "HEAD", null, null, null);
      return true;
    }

    int qIdx = rawUrl.IndexOf('?');
    string cleanPath = qIdx >= 0 ? rawUrl.Substring(0, qIdx) : rawUrl;
    int hIdx = cleanPath.IndexOf('#');
    if (hIdx >= 0) cleanPath = cleanPath.Substring(0, hIdx);
    try { cleanPath = Uri.UnescapeDataString(cleanPath); } catch { }
    if (string.IsNullOrEmpty(cleanPath) || cleanPath == "/") cleanPath = "/index.html";

    string rel = cleanPath.TrimStart('/', '\\').Replace('/', Path.DirectorySeparatorChar);
    string candidate;
    try {
      candidate = Path.GetFullPath(Path.Combine(_rootWithSep, rel));
    } catch {
      WriteResponse(stream, 400, "Bad Request", "text/plain; charset=utf-8", Encoding.UTF8.GetBytes("400 Bad Request"), 0, -1, method == "HEAD", null, null, null);
      return true;
    }

    if (!candidate.StartsWith(_rootWithSep, StringComparison.OrdinalIgnoreCase) &&
        !string.Equals(candidate, _rootTrimmed, StringComparison.OrdinalIgnoreCase)) {
      WriteResponse(stream, 403, "Forbidden", "text/plain; charset=utf-8", Encoding.UTF8.GetBytes("403 Forbidden"), 0, -1, method == "HEAD", null, null, null);
      return true;
    }

    if (method != "GET" && method != "HEAD") {
      WriteResponse(stream, 405, "Method Not Allowed", "text/plain; charset=utf-8", Encoding.UTF8.GetBytes("405 Method Not Allowed"), 0, -1, method == "HEAD", null, null, null);
      return true;
    }

    if (Directory.Exists(candidate)) {
      candidate = Path.Combine(candidate, "index.html");
    }

    if (!IsAllowedPreviewAsset(candidate)) {
      WriteResponse(stream, 403, "Forbidden", "text/plain; charset=utf-8", Encoding.UTF8.GetBytes("403 Forbidden"), 0, -1, method == "HEAD", null, null, null);
      return true;
    }

    CachedAsset asset = TryReadAsset(candidate);
    if (asset == null || asset.Bytes == null) {
      WriteResponse(stream, 404, "Not Found", "text/plain; charset=utf-8", Encoding.UTF8.GetBytes("404 Not Found: " + cleanPath), 0, -1, method == "HEAD", null, null, null);
      return true;
    }

    string mime = GetMimeType(Path.GetExtension(candidate));
    int totalLen = asset.Bytes.Length;
    if (!string.IsNullOrEmpty(rangeHeader)) {
      int rStart, rEnd;
      int parseStatus = TryParseRange(rangeHeader, totalLen, out rStart, out rEnd);
      if (parseStatus == -1) {
        WriteResponse(stream, 416, "Range Not Satisfiable", "text/plain; charset=utf-8", null, 0, 0, true, asset.ETag, asset.LastModified, "bytes */" + totalLen);
        return true;
      }
      if (parseStatus == 1) {
        int sliceLen = rEnd - rStart + 1;
        string contentRange = "bytes " + rStart + "-" + rEnd + "/" + totalLen;
        WriteResponse(stream, 206, "Partial Content", mime, asset.Bytes, rStart, sliceLen, method == "HEAD", asset.ETag, asset.LastModified, contentRange);
        return true;
      }
    }

    WriteResponse(stream, 200, "OK", mime, asset.Bytes, 0, totalLen, method == "HEAD", asset.ETag, asset.LastModified, null);
    return true;
  }

  private static int TryParseRange(string rangeHeader, int totalLen, out int start, out int end) {
    start = 0;
    end = totalLen - 1;
    if (string.IsNullOrWhiteSpace(rangeHeader)) return 0;
    string rh = rangeHeader.Trim();
    if (!rh.StartsWith("bytes=", StringComparison.OrdinalIgnoreCase)) return 0;
    string spec = rh.Substring(6).Trim();
    if (string.IsNullOrEmpty(spec) || spec.IndexOf(',') >= 0) return -1;
    int dash = spec.IndexOf('-');
    if (dash < 0) return -1;
    if (totalLen <= 0) return -1;
    string sPart = spec.Substring(0, dash).Trim();
    string ePart = spec.Substring(dash + 1).Trim();
    if (sPart.Length == 0) {
      int suffixLen;
      if (!int.TryParse(ePart, out suffixLen) || suffixLen <= 0) return -1;
      start = Math.Max(0, totalLen - suffixLen);
      end = totalLen - 1;
      return 1;
    }
    if (!int.TryParse(sPart, out start) || start < 0 || start >= totalLen) return -1;
    if (ePart.Length == 0) {
      end = totalLen - 1;
    } else {
      if (!int.TryParse(ePart, out end) || end < start) return -1;
      if (end >= totalLen) end = totalLen - 1;
    }
    return 1;
  }

  private static bool IsAllowedLocalHost(string hostHeader) {
    if (string.IsNullOrWhiteSpace(hostHeader)) return true;
    string h = hostHeader.Trim().ToLowerInvariant();
    if (h.StartsWith("[::1]")) {
      return h == "[::1]" || h.StartsWith("[::1]:");
    }
    int colon = h.IndexOf(':');
    string name = colon >= 0 ? h.Substring(0, colon) : h;
    return name == "localhost" || name == "127.0.0.1";
  }

  private bool IsAllowedPreviewAsset(string fullPath) {
    if (string.IsNullOrEmpty(fullPath)) return false;
    if (!fullPath.StartsWith(_rootWithSep, StringComparison.OrdinalIgnoreCase)) return false;
    string rel = fullPath.Substring(_rootWithSep.Length).Replace('\\', '/');
    if (string.IsNullOrEmpty(rel)) return false;
    string[] segs = rel.Split('/');
    for (int i = 0; i < segs.Length; i++) {
      if (segs[i].StartsWith(".", StringComparison.Ordinal)) return false;
    }
    string top = segs[0].ToLowerInvariant();
    if (top == "index.html" || top == "sw.js" || top == "manifest.webmanifest" || top == "version.json") return segs.Length == 1;
    if (top == "icons" || top == "audio" || top == "video") return true;
    if (top == "mobile" && segs.Length >= 2 && string.Equals(segs[1], "www", StringComparison.OrdinalIgnoreCase)) return true;
    return false;
  }

  private static string ReadRequestHead(Stream stream, out string hostHeader, out string rangeHeader) {
    hostHeader = null;
    rangeHeader = null;
    byte[] buf = new byte[8192];
    int total = 0;
    while (total < buf.Length) {
      int n = stream.Read(buf, total, buf.Length - total);
      if (n <= 0) break;
      total += n;
      if (HasHeaderTerminator(buf, total)) break;
    }
    if (total <= 0) return null;
    string headText = Encoding.ASCII.GetString(buf, 0, total);
    string[] lines = headText.Split(new[] { "\r\n", "\n" }, StringSplitOptions.None);
    if (lines.Length == 0 || string.IsNullOrEmpty(lines[0])) return null;
    for (int i = 1; i < lines.Length; i++) {
      if (string.IsNullOrEmpty(lines[i])) break;
      if (lines[i].StartsWith("Host:", StringComparison.OrdinalIgnoreCase)) {
        hostHeader = lines[i].Substring(5).Trim();
      } else if (lines[i].StartsWith("Range:", StringComparison.OrdinalIgnoreCase)) {
        rangeHeader = lines[i].Substring(6).Trim();
      }
    }
    return lines[0];
  }

  private static bool HasHeaderTerminator(byte[] buf, int len) {
    for (int i = 0; i + 1 < len; i++) {
      if (buf[i] == (byte)'\n' && buf[i + 1] == (byte)'\n') return true;
      if (i + 3 < len && buf[i] == (byte)'\r' && buf[i + 1] == (byte)'\n' &&
          buf[i + 2] == (byte)'\r' && buf[i + 3] == (byte)'\n') return true;
    }
    return false;
  }

  private CachedAsset TryReadAsset(string fullPath) {
    for (int attempt = 0; attempt < 3; attempt++) {
      try {
        var fi = new FileInfo(fullPath);
        if (!fi.Exists) return null;
        if ((fi.Attributes & FileAttributes.ReparsePoint) != 0) return null;
        long ticks = fi.LastWriteTimeUtc.Ticks;
        long len = fi.Length;
        string etag = "\"" + len.ToString("x") + "-" + ticks.ToString("x") + "\"";
        string lastMod = fi.LastWriteTimeUtc.ToString("R");
        CachedAsset cached;
        if (_cache.TryGetValue(fullPath, out cached) && cached != null &&
            cached.Ticks == ticks && cached.Length == len && cached.Bytes != null) {
          return cached;
        }
        using (var fs = new FileStream(fullPath, FileMode.Open, FileAccess.Read, FileShare.ReadWrite | FileShare.Delete)) {
          if (fs.Length > 64 * 1024 * 1024) return null;
          int byteLen = (int)fs.Length;
          byte[] data = new byte[byteLen];
          int read = 0;
          while (read < byteLen) {
            int r = fs.Read(data, read, byteLen - read);
            if (r <= 0) break;
            read += r;
          }
          if (read != byteLen) {
            byte[] trimmed = new byte[read];
            Buffer.BlockCopy(data, 0, trimmed, 0, read);
            data = trimmed;
          }
          var entry = new CachedAsset { Ticks = ticks, Length = data.Length, Bytes = data, ETag = etag, LastModified = lastMod };
          if (data.Length <= MaxCacheFileBytes) {
            if (_cache.Count >= MaxCacheEntries) _cache.Clear();
            _cache[fullPath] = entry;
          }
          return entry;
        }
      } catch (IOException) {
        Thread.Sleep(15);
      } catch {
        return null;
      }
    }
    return null;
  }

  private static void WriteResponse(Stream stream, int code, string statusText, string mime, byte[] body, int offset, int sliceLen, bool headOnly, string etag, string lastModified, string contentRange) {
    int len = (body != null && sliceLen >= 0) ? sliceLen : (body != null ? body.Length : 0);
    var sb = new StringBuilder(320);
    sb.Append("HTTP/1.1 ").Append(code).Append(' ').Append(statusText).Append("\r\n");
    sb.Append("Content-Type: ").Append(mime).Append("\r\n");
    sb.Append("Accept-Ranges: bytes\r\n");
    if (!string.IsNullOrEmpty(contentRange)) sb.Append("Content-Range: ").Append(contentRange).Append("\r\n");
    sb.Append("Content-Length: ").Append(len).Append("\r\n");
    sb.Append("Cache-Control: no-store, no-cache, must-revalidate\r\n");
    if (!string.IsNullOrEmpty(etag)) sb.Append("ETag: ").Append(etag).Append("\r\n");
    if (!string.IsNullOrEmpty(lastModified)) sb.Append("Last-Modified: ").Append(lastModified).Append("\r\n");
    sb.Append("X-Content-Type-Options: nosniff\r\n");
    sb.Append("Connection: close\r\n\r\n");
    byte[] hdrBytes = Encoding.ASCII.GetBytes(sb.ToString());
    stream.Write(hdrBytes, 0, hdrBytes.Length);
    if (!headOnly && body != null && len > 0) {
      stream.Write(body, offset, len);
    }
    stream.Flush();
  }

  public static string GetMimeType(string ext) {
    switch ((ext ?? "").ToLowerInvariant()) {
      case ".html":
      case ".htm":         return "text/html; charset=utf-8";
      case ".webmanifest": return "application/manifest+json; charset=utf-8";
      case ".json":        return "application/json; charset=utf-8";
      case ".js":
      case ".mjs":         return "text/javascript; charset=utf-8";
      case ".css":         return "text/css; charset=utf-8";
      case ".svg":         return "image/svg+xml";
      case ".png":         return "image/png";
      case ".jpg":
      case ".jpeg":        return "image/jpeg";
      case ".webp":        return "image/webp";
      case ".mp4":         return "video/mp4";
      case ".webm":        return "video/webm";
      case ".wav":         return "audio/wav";
      case ".mp3":         return "audio/mpeg";
      case ".ogg":         return "audio/ogg";
      case ".ico":         return "image/x-icon";
      case ".woff2":       return "font/woff2";
      case ".csv":         return "text/csv; charset=utf-8";
      case ".txt":
      case ".btbackup":    return "text/plain; charset=utf-8";
      default:             return "application/octet-stream";
    }
  }
}
'@
}

$watcher = $null
$script:NeedsRebuild = $false
$script:LastChangeUtc = [DateTime]::MinValue

if ($Watch -and (Test-Path -LiteralPath $srcWatchDir)) {
  $watcher = New-Object System.IO.FileSystemWatcher($srcWatchDir)
  $watcher.IncludeSubdirectories = $true
  $watcher.NotifyFilter = [System.IO.NotifyFilters]'FileName, LastWrite, Size'
  $watcher.EnableRaisingEvents = $true
  $onFsEvent = {
    $script:NeedsRebuild = $true
    $script:LastChangeUtc = [DateTime]::UtcNow
  }
  Register-ObjectEvent -InputObject $watcher -EventName Changed -Action $onFsEvent | Out-Null
  Register-ObjectEvent -InputObject $watcher -EventName Created -Action $onFsEvent | Out-Null
  Register-ObjectEvent -InputObject $watcher -EventName Renamed -Action $onFsEvent | Out-Null
}

$server = New-Object BtPreviewServerV6($rootFull, $Port, $MaxRequests)
try {
  $server.Start()
  Write-Output ("BeanTelligence v6 Preview Server listening at http://localhost:" + $Port + "/ (Root: " + $rootFull + $(if ($Watch) { ', Watch: ON' } else { '' }) + ")")
  while (-not $server.WaitDone(60)) {
    if ($Watch -and $script:NeedsRebuild -and (([DateTime]::UtcNow - $script:LastChangeUtc).TotalMilliseconds -ge 100)) {
      $script:NeedsRebuild = $false
      try {
        & powershell -NoProfile -ExecutionPolicy Bypass -File $buildScript | Write-Host -ForegroundColor Cyan
      } catch {
        Write-Warning ("Incremental rebuild error: " + $_.Exception.Message)
      }
    }
  }
} finally {
  $server.Dispose()
  if ($watcher) { $watcher.Dispose() }
}
