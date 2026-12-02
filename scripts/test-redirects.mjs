// Verify every row of docs/url-migration-map.csv against a live host.
// BASE defaults to production. Each old URL must answer 301 in ONE hop to the mapped URL,
// and the destination must answer 200.
//   node scripts/test-redirects.mjs
//   BASE_WWW=https://www.smarkitals.in BASE=https://smarkitals.in node scripts/test-redirects.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const rows = fs.readFileSync(path.join(ROOT, 'docs/url-migration-map.csv'), 'utf8').trim().split('\n').slice(1)
  .map((l) => l.match(/"((?:[^"]|"")*)"/g).map((c) => c.slice(1, -1).replace(/""/g, '"')))
  .filter((r) => r[0].startsWith('http') && !r[0].includes('*'));
let fail = 0;
for (const [oldUrl, , , newUrl] of rows) {
  const r = await fetch(oldUrl, { redirect: 'manual' });
  const loc = r.headers.get('location');
  const target = loc && new URL(loc, oldUrl).href;
  const ok = (r.status === 301 || r.status === 308) && target === newUrl;
  const dest = await fetch(newUrl, { redirect: 'manual' });
  const good = ok && dest.status === 200;
  if (!good) fail++;
  console.log(`${good ? 'PASS' : 'FAIL'}  ${oldUrl} → ${r.status} ${target || '-'}  (dest ${dest.status})`);
}
for (const u of ['http://smarkitals.in/', 'http://www.smarkitals.in/', 'https://www.smarkitals.in/']) {
  const r = await fetch(u, { redirect: 'manual' });
  const ok = [301, 308].includes(r.status) && r.headers.get('location')?.startsWith('https://smarkitals.in/');
  if (!ok) fail++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${u} → ${r.status} ${r.headers.get('location')}`);
}
const nf = await fetch('https://smarkitals.in/this-page-does-not-exist-' + Date.now() + '/');
console.log(`${nf.status === 404 ? 'PASS' : 'FAIL'}  missing page returns ${nf.status}`);
if (nf.status !== 404) fail++;
console.log(fail ? `\n${fail} failure(s)` : '\nAll redirects pass.');
process.exit(fail ? 1 : 0);
