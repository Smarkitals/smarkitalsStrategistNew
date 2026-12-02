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
const mark = `<svg viewBox="0 0 40 40" width="56" height="56"><rect x="1" y="1" width="38" height="38" rx="3" fill="none" stroke="#f7f3ea" stroke-width="1.5"/><path d="M27 13.5c-1.4-1.6-3.7-2.5-6.2-2.5-3.6 0-6.3 1.9-6.3 4.9 0 6.4 12.4 3.6 12.4 9.6 0 3-2.8 5-6.6 5-2.8 0-5.3-1-6.8-2.9" fill="none" stroke="#c0955a" stroke-width="2.2" stroke-linecap="round"/></svg>`;
const page = (j) => `<!doctype html><meta charset="utf-8"><style>
html,body{margin:0;width:1200px;height:630px;background:#0f1b2d;color:#f7f3ea;font-family:-apple-system,"Segoe UI",sans-serif;overflow:hidden}
.w{position:absolute;inset:0;padding:72px 80px;display:flex;flex-direction:column}
.k{font-size:22px;letter-spacing:.16em;text-transform:uppercase;color:#c0955a;font-weight:600}
h1{font-family:"Iowan Old Style","Palatino Linotype",Georgia,serif;font-weight:500;font-size:${j.title.length > 60 ? 54 : 66}px;line-height:1.12;margin:28px 0 0;max-width:980px}
.b{margin-top:auto;display:flex;align-items:center;gap:18px;font-size:26px}.b b{font-family:Georgia,serif;font-weight:600}.b span{color:#c0955a;letter-spacing:.3em;font-size:16px;text-transform:uppercase;font-weight:700}
.g{position:absolute;right:-40px;bottom:-30px;opacity:.16}</style>
<div class="w"><div class="k">${esc(KIND[j.kind] || '')}</div><h1>${esc(j.title)}</h1><div class="b">${mark}<div><b>Smarkitals</b><br><span>Strategist</span></div></div></div>
<svg class="g" width="520" height="360" viewBox="0 0 520 360"><path d="M10 330 120 280l70 20 90-90 70 30 90-120 70-40" fill="none" stroke="#c0955a" stroke-width="4"/></svg>`;
const shot = (html, out, w, h) => {
  const f = path.join(tmp, 'p.html');
  fs.writeFileSync(f, html);
  execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1', `--window-size=${w},${h}`, `--screenshot=${out}`, 'file://' + f], { stdio: 'ignore' });
};
for (const j of jobs) shot(page(j), path.join(OUT, `${j.key}.png`), 1200, 630);
fs.copyFileSync(path.join(OUT, 'home.png'), path.join(OUT, 'default.png'));
shot(`<!doctype html><style>html,body{margin:0;background:#0f1b2d;display:grid;place-items:center;width:512px;height:512px}</style>${mark.replace('width="56" height="56"', 'width="380" height="380"')}`, path.join(ROOT, 'src/assets/brand/logo-512.png'), 512, 512);
console.log(`Rendered ${jobs.length} social images + logo-512.png`);
