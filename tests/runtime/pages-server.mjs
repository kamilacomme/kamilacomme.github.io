/** Local server that answers like GitHub Pages (step 4.8b, decision A of Kamila 20-12): the same files as tests/runtime/server.mjs,
 * with the content types, gzip and cache headers that kamilacomme.github.io really sends (read with curl on 20-12, list below).
 * For speed measurements (Lighthouse, scripts/cases/tools/speed-check.mjs) and other measuring servers (glue-sets uses pagesHandler).
 *   node tests/runtime/pages-server.mjs            (PORT=8000 by default; npm run test:serve:pages)
 * tests/runtime/server.mjs stays byte for byte as it is: its sha256 is written in the frozen references of the old site
 * (tests/qa/references/<profile>/capture-manifest.json, checked by tests/verify-lab.cjs), so this is a separate file.
 *
 * What GitHub Pages sent on 20-12 (curl -I, Accept-Encoding: gzip, deflate, br) and what is copied here:
 *   content-type   .html text/html; charset=utf-8 · .css text/css; charset=utf-8 · .js application/javascript; charset=utf-8 ·
 *                  .json application/json; charset=utf-8 · .svg image/svg+xml · .webp image/webp · .jpg image/jpeg ·
 *                  .png image/png · .mp4 video/mp4 · .webm video/webm
 *   gzip           html, css, js, json, svg (zlib level 6; Pages' own gzip gives sizes 0.1–7 % apart, no zlib setting matches:
 *                  404.html 2 390 there, 2 394 here; old Jane page 20 677 there, 20 593 here); not images or videos;
 *                  no br even when asked; without Accept-Encoding: gzip the file goes as it is
 *   cache          cache-control: max-age=600 · expires: now + 600 s · last-modified: time of the file ·
 *                  etag "<time hex>-<size hex>" (W/ before it when gzipped) · If-None-Match / If-Modified-Since → 304
 *   always         vary: Accept-Encoding · access-control-allow-origin: * · accept-ranges: bytes
 *   Range          206 with content-range, the bytes as they are (video seeking)
 *   folder         /cases → 301 to /cases/ (the same short page) ; missing file → 404 with the body of /404.html (gzipped)
 * Not checked on the real site, set by the usual types (no such file there yet): .woff2 font/woff2 without gzip, .ico image/x-icon,
 * other types application/octet-stream. Not copied: HTTP/2, TLS and strict-transport-security (no meaning over http), the CDN.
 * Listens on 0.0.0.0 on purpose, like server.mjs: Kamila opens the pages from her phone on the home Wi-Fi. */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.png': 'image/png', '.mp4': 'video/mp4', '.webm': 'video/webm', '.woff2': 'font/woff2', '.ico': 'image/x-icon',
};
const GZIP = new Set(['.html', '.css', '.js', '.json', '.svg']);
const MAX_AGE = 600;
const cache = new Map();   // file → { mtimeMs, body } of the gzipped bytes, made once per version of the file

function gzipped(file, stat) {
  const c = cache.get(file);
  if (c && c.mtimeMs === stat.mtimeMs && c.size === stat.size) return c.body;
  const body = zlib.gzipSync(fs.readFileSync(file), { level: 6 });
  cache.set(file, { mtimeMs: stat.mtimeMs, size: stat.size, body });
  return body;
}

/** A request handler that serves `root` like GitHub Pages. */
export function pagesHandler(root) {
  root = path.resolve(root);
  return (request, response) => {
    if (!['GET', 'HEAD'].includes(request.method)) { response.writeHead(405, { Allow: 'GET, HEAD' }).end(); return; }
    let url, pathname;
    try { url = new URL(request.url, 'http://127.0.0.1'); pathname = decodeURIComponent(url.pathname); } catch { response.writeHead(400).end(); return; }
    let file = path.resolve(root, '.' + pathname);
    if (file !== root && !file.startsWith(root + path.sep)) { response.writeHead(403).end(); return; }
    let stat, status = 200;
    try {
      stat = fs.statSync(file);
      if (stat.isDirectory()) {
        if (!pathname.endsWith('/')) {   // the same short page as Pages (nginx), 162 bytes
          const body = '<html>\r\n<head><title>301 Moved Permanently</title></head>\r\n<body>\r\n<center><h1>301 Moved Permanently</h1></center>\r\n<hr><center>nginx</center>\r\n</body>\r\n</html>\r\n';
          response.writeHead(301, { 'Content-Type': 'text/html', Location: pathname + '/' + url.search, 'Access-Control-Allow-Origin': '*', Expires: new Date(Date.now() + MAX_AGE * 1000).toUTCString(), 'Cache-Control': `max-age=${MAX_AGE}`, 'Accept-Ranges': 'bytes', Vary: 'Accept-Encoding', 'Content-Length': body.length });
          response.end(request.method === 'HEAD' ? undefined : body); return;
        }
        file = path.join(file, 'index.html'); stat = fs.statSync(file);
      }
      if (!stat.isFile()) throw new Error('not a file');
    } catch {
      file = path.join(root, '404.html'); status = 404;
      try { stat = fs.statSync(file); } catch { response.writeHead(404, { Vary: 'Accept-Encoding', 'Access-Control-Allow-Origin': '*' }).end(); return; }
    }
    const ext = path.extname(file).toLowerCase();
    const zip = GZIP.has(ext) && /\bgzip\b/.test(request.headers['accept-encoding'] || '') && !request.headers.range;
    const tag = `${zip ? 'W/' : ''}"${Math.floor(stat.mtimeMs / 1000).toString(16)}-${stat.size.toString(16)}"`;
    const headers = {
      'Content-Type': TYPES[ext] || 'application/octet-stream',
      'Access-Control-Allow-Origin': '*', ETag: tag, 'Accept-Ranges': 'bytes', Vary: 'Accept-Encoding',
    };
    if (status === 200) {
      Object.assign(headers, { 'Last-Modified': stat.mtime.toUTCString(), Expires: new Date(Date.now() + MAX_AGE * 1000).toUTCString(), 'Cache-Control': `max-age=${MAX_AGE}` });
      const inm = request.headers['if-none-match'], ims = request.headers['if-modified-since'];
      const same = (t) => t.replace(/^W\//, '');
      if (inm ? inm.split(',').some((t) => same(t.trim()) === same(tag)) : ims && Date.parse(ims) >= Math.floor(stat.mtimeMs / 1000) * 1000) {
        delete headers['Content-Type']; response.writeHead(304, headers).end(); return;
      }
    }
    if (zip) {
      const body = gzipped(file, stat);
      headers['Content-Encoding'] = 'gzip'; headers['Content-Length'] = body.length;
      response.writeHead(status, headers); response.end(request.method === 'HEAD' ? undefined : body); return;
    }
    let start = 0, end = stat.size - 1;
    if (request.headers.range && status === 200) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(request.headers.range);
      if (!match || (!match[1] && !match[2])) { response.writeHead(416, { 'Content-Range': `bytes */${stat.size}` }).end(); return; }
      if (!match[1]) start = Math.max(0, stat.size - Number(match[2]));
      else { start = Number(match[1]); if (match[2]) end = Math.min(end, Number(match[2])); }
      if (start > end || start >= stat.size) { response.writeHead(416, { 'Content-Range': `bytes */${stat.size}` }).end(); return; }
      status = 206; headers['Content-Range'] = `bytes ${start}-${end}/${stat.size}`;
    }
    headers['Content-Length'] = end - start + 1;
    response.writeHead(status, headers);
    if (request.method === 'HEAD') { response.end(); return; }
    fs.createReadStream(file, { start, end }).pipe(response);
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
  const port = Number(process.env.PORT || 8000);
  http.createServer(pagesHandler(root)).listen(port, '0.0.0.0', () => console.log(`Portfolio server as GitHub Pages: http://127.0.0.1:${port} (${root})`));
}
