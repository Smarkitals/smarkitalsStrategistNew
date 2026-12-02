// Pre-launch SEO/HTML checks on dist/: node scripts/check.mjs
// Fails (exit 1) on errors; prints warnings for review.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist');
const ORIGIN = 'https://smarkitals.in';
const errors = [], warns = [];
const files = [];
(function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); e.isDirectory() ? walk(p) : p.endsWith('.html') && files.push(p); } })(DIST);

const urlOf = (f) => '/' + path.relative(DIST, f).replace(/index\.html$/, '').replace(/\\/g, '/');
const exists = (href) => {
  const p = href.split('#')[0].split('?')[0];
  if (!p) return true;
  const f = path.join(DIST, p);
  return fs.existsSync(f) && (fs.statSync(f).isFile() || fs.existsSync(path.join(f, 'index.html')));
};
const titles = new Map(), descs = new Map();
const sitemap = fs.readFileSync(path.join(DIST, 'sitemap.xml'), 'utf8');
const smUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

for (const f of files) {
  const html = fs.readFileSync(f, 'utf8');
  const u = urlOf(f);
  const get = (re) => (html.match(re) || [])[1];
  const title = get(/<title>([^<]*)<\/title>/);
  const desc = get(/<meta name="description" content="([^"]*)"/);
  const robots = get(/<meta name="robots" content="([^"]*)"/) || '';
  const canonical = get(/<link rel="canonical" href="([^"]*)"/);
  const noindex = robots.includes('noindex');
  const h1s = (html.match(/<h1[\s>]/g) || []).length;
  if (!title) errors.push(`${u}: missing <title>`);
  if (!desc) errors.push(`${u}: missing meta description`);
  if (h1s !== 1) errors.push(`${u}: ${h1s} <h1> elements (expected 1)`);
  if (!noindex) {
    if (canonical !== ORIGIN + u) errors.push(`${u}: canonical ${canonical} is not self-referencing`);
    if (!smUrls.includes(ORIGIN + u)) errors.push(`${u}: indexable page missing from sitemap`);
    if (titles.has(title)) errors.push(`${u}: duplicate title with ${titles.get(title)}`); else titles.set(title, u);
    if (descs.has(desc)) errors.push(`${u}: duplicate description with ${descs.get(desc)}`); else descs.set(desc, u);
    const tl = title.replace(/&amp;/g, '&').length, dl = desc.replace(/&amp;/g, '&').length;
    if (tl > 70) warns.push(`${u}: title ${tl} chars (may truncate)`);
    if (dl < 70 || dl > 165) warns.push(`${u}: description ${dl} chars`);
  } else if (smUrls.includes(ORIGIN + u)) errors.push(`${u}: noindex page listed in sitemap`);
  for (const k of ['og:title', 'og:description', 'og:image', 'og:url', 'og:image:alt']) if (!html.includes(`property="${k}"`)) errors.push(`${u}: missing ${k}`);
  const ogImg = get(/property="og:image" content="([^"]*)"/);
  if (ogImg && !fs.existsSync(path.join(DIST, ogImg.replace(ORIGIN, '')))) errors.push(`${u}: og:image file missing ${ogImg}`);
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try { const j = JSON.parse(m[1]); if (!j['@graph']?.some((n) => n['@type'] === 'Organization')) errors.push(`${u}: JSON-LD lacks Organization`); } catch (e) { errors.push(`${u}: invalid JSON-LD (${e.message})`); }
  }
  for (const m of html.matchAll(/<img\b[^>]*>/g)) {
    const tag = m[0];
    if (!/\balt="/.test(tag)) errors.push(`${u}: <img> without alt`);
    if (!/\bwidth="\d+"/.test(tag) || !/\bheight="\d+"/.test(tag)) errors.push(`${u}: <img> without explicit width/height`);
  }
  for (const m of html.matchAll(/href="(\/[^"]*)"/g)) if (!exists(m[1])) errors.push(`${u}: broken internal link ${m[1]}`);
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const dup = ids.filter((x, i) => ids.indexOf(x) !== i);
  if (dup.length) errors.push(`${u}: duplicate ids ${[...new Set(dup)].join(', ')}`);
}
for (const s of smUrls) if (!exists(s.replace(ORIGIN, ''))) errors.push(`sitemap: ${s} has no file`);
const robots = fs.readFileSync(path.join(DIST, 'robots.txt'), 'utf8');
if (!robots.includes(`Sitemap: ${ORIGIN}/sitemap.xml`) && !robots.includes('Disallow: /\n')) errors.push('robots.txt missing Sitemap line');

console.log(`Checked ${files.length} HTML files, ${smUrls.length} sitemap URLs.`);
warns.forEach((w) => console.log('WARN ', w));
errors.forEach((e) => console.log('ERROR', e));
console.log(errors.length ? `\n${errors.length} error(s).` : '\nNo errors.');
process.exit(errors.length ? 1 : 0);
