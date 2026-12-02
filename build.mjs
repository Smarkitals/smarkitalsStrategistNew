// Static site build: node build.mjs  → dist/
// Produces every public page as pre-rendered HTML, plus sitemap, robots, search index,
// metadata inventory CSV, URL migration CSV and host redirect configs.
import fs from 'node:fs';
import path from 'node:path';
import { site } from './src/content/site.mjs';
import { legacy, extraRedirects } from './src/content/redirects.mjs';
import { allPages } from './src/lib/pages.mjs';
import { renderPage } from './src/lib/layout.mjs';
import { abs, ROOT } from './src/lib/ui.mjs';

const DIST = path.join(ROOT, 'dist');
const STAGING = process.env.STAGING === '1'; // staging builds are noindex everywhere
const buildId = Date.now().toString(36);
const today = new Date().toISOString().slice(0, 10);

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });

const copyDir = (src, dst) => {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dst, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, e.name), d = path.join(dst, e.name);
    e.isDirectory() ? copyDir(s, d) : fs.copyFileSync(s, d);
  }
};
copyDir(path.join(ROOT, 'src/assets'), path.join(DIST, 'assets'));
copyDir(path.join(ROOT, 'src/public'), DIST);

const pages = allPages();
const seen = new Map();
for (const p of pages) {
  p.buildId = buildId;
  if (STAGING) p.robots = 'noindex,nofollow';
  // Social image: per-page PNG if the OG renderer produced one, else the default.
  const og = `/assets/og/${p.ogKey}.png`;
  p.ogImage = fs.existsSync(path.join(ROOT, 'src', og)) ? og : site.defaultOgImage;
  if (seen.has(p.path)) throw new Error(`Duplicate path ${p.path}`);
  seen.set(p.path, p);
  const out = p.path.endsWith('.html') ? path.join(DIST, p.path) : path.join(DIST, p.path, 'index.html');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, renderPage(p));
}

const indexable = pages.filter((p) => !p.exclude && !(p.robots || '').startsWith('noindex'));

// sitemap.xml: canonical, indexable URLs only
fs.writeFileSync(
  path.join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${indexable
    .map((p) => `  <url><loc>${abs(p.path)}</loc><lastmod>${p.seo.updated || today}</lastmod></url>`)
    .join('\n')}\n</urlset>\n`
);

// robots.txt: search and thank-you stay crawlable so their noindex is seen.
fs.writeFileSync(
  path.join(DIST, 'robots.txt'),
  STAGING ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${site.origin}/sitemap.xml\n`
);

// Search index: published, indexable pages + tools + leadership
const strip = (h) => h.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
const searchIndex = pages
  .filter((p) => p.search && !p.exclude)
  .map((p) => ({ u: p.path, t: p.h1, n: p.seo.title.split(' | ')[0], k: p.search.kind, d: p.seo.description, w: (p.search.keywords || []).join('|'), x: strip(p.body).slice(0, 1200).toLowerCase() }));
fs.writeFileSync(path.join(DIST, 'search-index.json'), JSON.stringify(searchIndex));

// Metadata inventory CSV
const csv = (rows) => rows.map((r) => r.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\n') + '\n';
fs.mkdirSync(path.join(ROOT, 'docs'), { recursive: true });
fs.writeFileSync(
  path.join(ROOT, 'docs/metadata-inventory.csv'),
  csv([
    ['url', 'page_type', 'primary_search_intent', 'target_phrase', 'secondary_phrases', 'title_tag', 'title_length', 'meta_description', 'description_length', 'h1', 'canonical', 'robots', 'og_title', 'og_description', 'social_image', 'social_image_alt', 'in_sitemap'],
    ...pages.map((p) => {
      const robots = p.robots || 'index,follow';
      return [abs(p.path), p.type, p.seo.intent, p.seo.phrase, (p.seo.secondary || []).join('; '), p.seo.title, p.seo.title.length, p.seo.description, p.seo.description.length, p.h1, robots.startsWith('noindex') ? '(none: noindex)' : abs(p.path), robots, p.seo.og?.title || p.seo.title, p.seo.og?.description || p.seo.description, abs(p.ogImage), p.seo.og?.alt || `${p.h1} – Smarkitals Strategist`, indexable.includes(p) ? 'yes' : 'no'];
    }),
  ])
);

// URL migration map + redirect configs (single hop, 301, both hosts)
const rows = [['old_url', 'old_title', 'old_h1', 'new_url', 'status', 'action', 'notes']];
for (const r of legacy) {
  rows.push([`https://www.smarkitals.in${r.old}`, r.title, r.h1, abs(r.to), 301, r.action, r.note]);
  if (r.old !== '/') rows.push([`https://smarkitals.in${r.old}`, r.title, r.h1, abs(r.to), 301, r.action, 'apex variant']);
}
for (const r of extraRedirects) rows.push([`https://smarkitals.in${r.old}`, '', '', abs(r.to), 301, 'defensive', 'no known traffic']);
rows.push(['http://smarkitals.in/*, http://www.smarkitals.in/*, https://www.smarkitals.in/*', '', '', 'https://smarkitals.in/*', 301, 'host/protocol', 'one hop to canonical host']);
fs.writeFileSync(path.join(ROOT, 'docs/url-migration-map.csv'), csv(rows));

// Expand each legacy path into its slash and no-slash forms (skipping any that would loop).
const all = [...legacy.filter((r) => r.old !== '/'), ...extraRedirects]
  .flatMap((r) => { const b = r.old.replace(/\/$/, ''); return [b, b + '/'].filter((o) => o !== r.to).map((o) => ({ ...r, old: o })); })
  .filter((r, i, arr) => arr.findIndex((x) => x.old === r.old) === i);
const vercel = {
  $schema: 'https://openapi.vercel.sh/vercel.json',
  framework: null, // plain static build; overrides the previous project's Next.js preset
  installCommand: 'echo "no dependencies"',
  buildCommand: 'node build.mjs',
  outputDirectory: 'dist',
  cleanUrls: false,
  trailingSlash: true,
  redirects: [
    // www host → apex in ONE hop, mapping legacy paths directly to their new homes
    ...all.map((r) => ({ source: r.old, has: [{ type: 'host', value: 'www.smarkitals.in' }], destination: abs(r.to), statusCode: 301 })),
    { source: '/', has: [{ type: 'host', value: 'www.smarkitals.in' }], destination: abs('/'), statusCode: 301 },
    { source: '/:path*', has: [{ type: 'host', value: 'www.smarkitals.in' }], destination: `${site.origin}/:path*`, statusCode: 301 },
    ...all.map((r) => ({ source: r.old, destination: r.to, statusCode: 301 })),
  ],
  headers: [
    { source: '/(.*)', headers: [{ key: 'X-Content-Type-Options', value: 'nosniff' }, { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' }, { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' }, { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' }] },
    { source: '/assets/(.*)', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
    { source: '/search/', headers: [{ key: 'X-Robots-Tag', value: 'noindex, follow' }] },
    { source: '/contact/thank-you/', headers: [{ key: 'X-Robots-Tag', value: 'noindex, follow' }] },
    { source: '/search-index.json', headers: [{ key: 'X-Robots-Tag', value: 'noindex' }] },
  ],
};
fs.writeFileSync(path.join(ROOT, 'vercel.json'), JSON.stringify(vercel, null, 2) + '\n');
// Netlify / Cloudflare Pages equivalent
fs.writeFileSync(
  path.join(DIST, '_redirects'),
  [
    ...all.map((r) => `https://www.smarkitals.in${r.old}  ${abs(r.to)}  301!`),
    `https://www.smarkitals.in/*  ${site.origin}/:splat  301!`,
    `http://smarkitals.in/*  ${site.origin}/:splat  301!`,
    ...all.map((r) => `${r.old}  ${r.to}  301`),
  ].join('\n') + '\n'
);

// OG render jobs for scripts/og.mjs
fs.writeFileSync(path.join(ROOT, '.og-jobs.json'), JSON.stringify([...new Map(pages.map((p) => [p.ogKey, { key: p.ogKey, title: p.h1, kind: p.type }])).values()]));

console.log(`Built ${pages.length} pages (${indexable.length} indexable) → dist/${STAGING ? '  [STAGING: noindex]' : ''}`);
