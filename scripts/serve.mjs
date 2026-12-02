// Local preview server: node scripts/serve.mjs [port]
// Mirrors production: trailing-slash URLs, real 404 status, 301s from the migration map, /api/inquiry.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import handler from '../api/inquiry.js';
import { legacy, extraRedirects } from '../src/content/redirects.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist');
const PORT = Number(process.argv[2] || process.env.PORT || 4390);
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.xml': 'application/xml', '.txt': 'text/plain', '.webp': 'image/webp' };
const redirects = new Map();
for (const r of [...legacy.filter((x) => x.old !== '/'), ...extraRedirects]) {
  const b = r.old.replace(/\/$/, '');
  for (const o of [b, b + '/']) if (o !== r.to && !redirects.has(o)) redirects.set(o, r.to);
}
process.env.INQUIRY_DRY_RUN ??= '1';

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  let p = decodeURIComponent(url.pathname);
  if (p === '/api/inquiry') {
    let raw = '';
    for await (const c of req) raw += c;
    const ct = req.headers['content-type'] || '';
    req.body = ct.includes('json') ? JSON.parse(raw || '{}') : Object.fromEntries(new URLSearchParams(raw));
    const shim = { headers: {}, statusCode: 200, setHeader(k, v) { this.headers[k] = v; }, status(c) { this.statusCode = c; return this; }, json(o) { res.writeHead(this.statusCode, { ...this.headers, 'Content-Type': 'application/json' }); res.end(JSON.stringify(o)); }, end() { res.writeHead(this.statusCode, this.headers); res.end(); } };
    return handler(req, shim);
  }
  if (redirects.has(p)) { res.writeHead(301, { Location: redirects.get(p) }); return res.end(); }
  let file = path.join(ROOT, p);
  if (!file.startsWith(ROOT)) { res.writeHead(400); return res.end(); }
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) {
    if (!p.endsWith('/')) { res.writeHead(308, { Location: p + '/' + url.search }); return res.end(); }
    file = path.join(file, 'index.html');
  }
  if (!fs.existsSync(file)) {
    res.writeHead(404, { 'Content-Type': TYPES['.html'] });
    return res.end(fs.readFileSync(path.join(ROOT, '404.html')));
  }
  const headers = { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' };
  if (p === '/search/' || p === '/contact/thank-you/') headers['X-Robots-Tag'] = 'noindex, follow';
  res.writeHead(200, headers);
  fs.createReadStream(file).pipe(res);
}).listen(PORT, () => console.log(`Serving dist/ on http://localhost:${PORT}  (inquiry dry-run: ${process.env.INQUIRY_DRY_RUN === '1'})`));
