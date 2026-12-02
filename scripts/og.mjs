// Render 1200×630 social images (and the 512px logo PNG) with headless Chrome.
// Run after a build: node scripts/og.mjs  (then build again so pages pick them up)
// Set CHROME=/path/to/chrome if it is not in the default macOS location.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import os from 'node:os';
import { execFileSync } from 'node:child_process';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
if (!fs.existsSync(CHROME)) { console.error('Chrome not found; set CHROME=…'); process.exit(1); }
const jobs = JSON.parse(fs.readFileSync(path.join(ROOT, '.og-jobs.json'), 'utf8'));
const OUT = path.join(ROOT, 'src/assets/og');
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(path.join(ROOT, 'src/assets/brand'), { recursive: true });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'og-'));
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const KIND = { home: 'Business advisory & managed operations', service: 'Service domain', solution: 'Engagement', industry: 'Industry', insight: 'Insight', tool: 'Free tool', hub: 'Smarkitals Strategist', page: 'Smarkitals Strategist', contact: 'Contact', utility: 'Smarkitals Strategist', policy: 'Smarkitals Strategist' };
const logoLight = 'data:image/png;base64,' + fs.readFileSync(path.join(ROOT, 'src/assets/brand/logo-light-hires.png')).toString('base64');
const page = (j) => `<!doctype html><meta charset="utf-8"><style>
html,body{margin:0;width:1200px;height:630px;background:#08334d;color:#f7f3ea;font-family:-apple-system,"Segoe UI",sans-serif;overflow:hidden}
.w{position:absolute;inset:0;padding:72px 80px;display:flex;flex-direction:column}
.k{font-size:22px;letter-spacing:.16em;text-transform:uppercase;color:#f4c303;font-weight:600}
h1{font-family:"Iowan Old Style","Palatino Linotype",Georgia,serif;font-weight:500;font-size:${j.title.length > 60 ? 54 : 66}px;line-height:1.12;margin:28px 0 0;max-width:980px}
.b{margin-top:auto;display:flex;align-items:center;gap:18px;font-size:26px}.b b{font-family:Georgia,serif;font-weight:600}.b span{color:#f4c303;letter-spacing:.3em;font-size:16px;text-transform:uppercase;font-weight:700}
.g{position:absolute;right:-40px;bottom:-30px;opacity:.16}</style>
<div class="w"><div class="k">${esc(KIND[j.kind] || '')}</div><h1>${esc(j.title)}</h1><div class="b"><img src="${logoLight}" height="64" alt=""></div></div>
<svg class="g" width="520" height="360" viewBox="0 0 520 360"><path d="M10 330 120 280l70 20 90-90 70 30 90-120 70-40" fill="none" stroke="#f4c303" stroke-width="4"/></svg>`;
const shot = (html, out, w, h) => {
  const f = path.join(tmp, 'p.html');
  fs.writeFileSync(f, html);
  execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1', `--window-size=${w},${h}`, `--screenshot=${out}`, 'file://' + f], { stdio: 'ignore' });
};
for (const j of jobs) shot(page(j), path.join(OUT, `${j.key}.png`), 1200, 630);
fs.copyFileSync(path.join(OUT, 'home.png'), path.join(OUT, 'default.png'));
console.log(`Rendered ${jobs.length} social images`);
