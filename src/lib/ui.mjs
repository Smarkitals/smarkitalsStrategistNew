// Shared template helpers and components.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { site, entities } from '../content/site.mjs';

export const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const abs = (p) => site.origin + p;
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

const ICONS = {
  ledger: '<path d="M5 4h11l3 3v13H5z"/><path d="M9 9h6M9 13h6M9 17h3"/>',
  structure: '<rect x="9" y="3" width="6" height="5"/><rect x="3" y="16" width="6" height="5"/><rect x="15" y="16" width="6" height="5"/><path d="M12 8v4M6 16v-4h12v4"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
  growth: '<path d="M3 20h18"/><path d="m4 15 5-5 4 3 7-7"/><path d="M15 6h5v5"/>',
  people: '<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M15 14.5c3 0 6 1.7 6 5.5"/>',
  gears: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>',
  shield: '<path d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
  home: '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/>',
  hands: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  external: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v6H4V6h6"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  check: '<path d="m5 12 5 5 9-10"/>',
};
export const icon = (name, cls = 'icon') =>
  `<svg class="${cls}" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[name] || ''}</svg>`;

export const ext = (url, label, cls = '', track = '') =>
  `<a href="${esc(url)}" class="${cls}" rel="noopener" target="_blank" data-outbound="${esc(track || new URL(url).hostname)}">${label}${icon('external', 'icon icon-xs')}<span class="sr-only"> (opens in a new tab)</span></a>`;

export const arrowLink = (href, label, cls = 'link-arrow') => `<a class="${cls}" href="${href}">${label}${icon('arrow', 'icon icon-sm')}</a>`;

export function breadcrumbs(crumbs) {
  if (!crumbs || crumbs.length < 2) return '';
  return `<nav class="crumbs" aria-label="Breadcrumb"><ol>${crumbs
    .map((c, i) => (i === crumbs.length - 1 ? `<li><span aria-current="page">${esc(c.name)}</span></li>` : `<li><a href="${c.path}">${esc(c.name)}</a></li>`))
    .join('')}</ol></nav>`;
}

// Image slots: real photography is used automatically once an approved file is placed at
// src/assets/img/photos/<slot>.jpg (and optional <slot>-800.jpg). Otherwise an abstract panel renders.
export function photo(slot, alt, { w = 1200, h = 900, cls = '', variant = 'grid' } = {}) {
  const file = path.join(ROOT, 'src/assets/img/photos', `${slot}.jpg`);
  if (fs.existsSync(file)) {
    const small = fs.existsSync(path.join(ROOT, 'src/assets/img/photos', `${slot}-800.jpg`));
    const srcset = small ? ` srcset="/assets/img/photos/${slot}-800.jpg 800w, /assets/img/photos/${slot}.jpg ${w}w" sizes="(max-width: 800px) 100vw, 50vw"` : '';
    return `<figure class="photo ${cls}"><img src="/assets/img/photos/${slot}.jpg"${srcset} width="${w}" height="${h}" alt="${esc(alt)}" loading="lazy" decoding="async"></figure>`;
  }
  return `<figure class="photo photo-placeholder ${cls} v-${variant}" style="aspect-ratio:${w}/${h}" data-photo-slot="${slot}" aria-hidden="true">${artPanel(variant)}</figure>`;
}

export function artPanel(variant) {
  if (variant === 'flow')
    return `<svg viewBox="0 0 400 300" width="400" height="300" preserveAspectRatio="xMidYMid slice"><g fill="none" stroke="currentColor" stroke-width="1"><circle cx="70" cy="150" r="34"/><circle cx="200" cy="150" r="34"/><circle cx="330" cy="150" r="34"/><path d="M104 150h62M234 150h62"/><path d="M40 230h320" opacity=".4"/><path d="M40 70h320" opacity=".4"/></g></svg>`;
  return `<svg viewBox="0 0 400 300" width="400" height="300" preserveAspectRatio="xMidYMid slice"><g fill="none" stroke="currentColor" stroke-width="1">${Array.from({ length: 9 }, (_, i) => `<path d="M0 ${30 + i * 30}h400" opacity=".25"/>`).join('')}<path d="M20 240 80 210l50 12 60-60 50 20 60-80 60-30" stroke-width="2"/><circle cx="360" cy="62" r="5" fill="currentColor"/></g></svg>`;
}

export function portrait(person, size = 'lg') {
  const file = path.join(ROOT, 'src/assets/img/leadership', `${person.slug}.jpg`);
  const [w, h] = size === 'lg' ? [640, 800] : [320, 400];
  if (fs.existsSync(file)) return `<img class="portrait" src="/assets/img/leadership/${person.slug}.jpg" width="${w}" height="${h}" alt="Portrait of ${esc(person.name)}" loading="lazy" decoding="async">`;
  const initials = person.name.split(' ').map((n) => n[0]).join('').slice(0, 2);
  return `<div class="portrait portrait-placeholder" style="aspect-ratio:4/5" role="img" aria-label="Portrait of ${esc(person.name)} to be added"><span>${esc(initials)}</span></div>`;
}

export function card({ href, eyebrow = '', title, text = '', meta = '', cls = '' }) {
  return `<article class="card ${cls}">${eyebrow ? `<p class="eyebrow">${eyebrow}</p>` : ''}<h3 class="card-title"><a href="${href}">${esc(title)}</a></h3>${text ? `<p>${esc(text)}</p>` : ''}${meta}</article>`;
}

export function ctaBand({ title = 'Tell us what you are working on', text = 'A short conversation is usually enough to tell whether an assessment, a defined project or ongoing support fits. There is no obligation.', href = '/contact/', label = 'Discuss your business needs' } = {}) {
  return `<section class="cta-band"><div class="wrap cta-inner"><div><h2>${esc(title)}</h2><p>${esc(text)}</p></div><div class="cta-actions"><a class="btn btn-accent" href="${href}" data-cta="band">${esc(label)}</a>${site.bookingUrl ? ext(site.bookingUrl, 'Book a call', 'btn btn-ghost-light', 'booking') : ''}</div></div></section>`;
}

export function foundationNotice() {
  return `<aside class="notice notice-foundation" aria-label="About Mel Milap Foundation"><p class="eyebrow">Looking for Mel Milap Foundation?</p><p>Smarkitals Strategist provides <strong>paid advisory and management services</strong> to nonprofits and CSR teams. <strong>${entities.foundation.name}</strong> is the social impact initiative of Smarkitals Group and runs its own programmes. To partner with, volunteer for or support the Foundation, visit its official website.</p><p>${ext(entities.foundation.url, 'Visit Mel Milap Foundation', 'link-arrow', 'melmilapfoundation.com')}</p></aside>`;
}

export function techNotice(text) {
  return `<aside class="notice notice-tech" aria-label="Joint engagement with Smarkitals Technologies"><p class="eyebrow">Joint engagement</p><p>${text}</p><p>${ext(entities.tech.url, 'About Smarkitals Technologies', 'link-arrow', 'smarkitalstech.com')}</p></aside>`;
}

export const wordmark = (cls = '') => `<span class="wordmark ${cls}"><svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true" focusable="false"><rect x="1" y="1" width="38" height="38" rx="3" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M27 13.5c-1.4-1.6-3.7-2.5-6.2-2.5-3.6 0-6.3 1.9-6.3 4.9 0 6.4 12.4 3.6 12.4 9.6 0 3-2.8 5-6.6 5-2.8 0-5.3-1-6.8-2.9" fill="none" stroke="var(--accent)" stroke-width="2.2" stroke-linecap="round"/></svg><span class="wm-text"><span class="wm-name">Smarkitals</span><span class="wm-sub">Strategist</span></span></span>`;
