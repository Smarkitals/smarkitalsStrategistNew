import { site, entities } from '../content/site.mjs';
import { services } from '../content/services.mjs';
import { solutions } from '../content/solutions.mjs';
import { industries } from '../content/industries.mjs';
import { esc, abs, icon, ext, breadcrumbs, wordmark } from './ui.mjs';

export const ORG_ID = `${site.origin}/#organization`;
export const WEBSITE_ID = `${site.origin}/#website`;

export function orgSchema() {
  return {
    '@type': 'Organization',
    '@id': ORG_ID,
    name: site.legalName,
    alternateName: site.name,
    url: site.origin + '/',
    logo: { '@type': 'ImageObject', url: abs('/assets/brand/logo-512.png'), width: 512, height: 512 },
    email: site.email,
    telephone: site.phones[0]?.tel,
    address: {
      '@type': 'PostalAddress',
      streetAddress: site.address.street,
      addressLocality: site.address.locality,
      addressRegion: site.address.region,
      postalCode: site.address.postalCode,
      addressCountry: site.address.country,
    },
    parentOrganization: { '@type': 'Organization', name: entities.group.name, url: entities.group.url },
    sameAs: [site.linkedin].filter(Boolean),
  };
}

function navHTML(current) {
  const isActive = (p) => (current === p || (p !== '/' && current.startsWith(p)) ? ' aria-current="page"' : '');
  const mega = `<div class="mega" id="mega-services" data-dropdown>
    <div class="mega-grid">
      <div class="mega-col mega-services"><p class="mega-h">Service domains</p><ul>${services
        .map((s) => `<li><a href="/services/${s.slug}/">${icon(s.icon, 'icon icon-sm')}<span><strong>${esc(s.navName || s.name)}</strong></span></a></li>`)
        .join('')}</ul><a class="link-arrow" href="/services/">All services${icon('arrow', 'icon icon-sm')}</a></div>
      <div class="mega-col mega-featured"><p class="mega-h">Featured engagements</p><ul>${solutions
        .filter((s) => s.featured)
        .map((s) => `<li><a href="/solutions/${s.slug}/"><strong>${esc(s.name)}</strong><span>${esc(s.model)} · ${esc(s.duration)}</span></a></li>`)
        .join('')}</ul><a class="mega-diag" href="/tools/business-diagnostic/"><strong>Not sure where to start?</strong><span>Take the 3-question diagnostic</span></a></div>
    </div></div>`;
  return `<nav class="nav" id="site-nav" aria-label="Main">
  <ul class="nav-list">
    <li class="nav-item has-drop"><a class="nav-link" href="/services/"${isActive('/services/')}>Services</a><button class="drop-toggle" type="button" aria-expanded="false" aria-controls="mega-services"><span class="sr-only">Show service domains</span><svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="m3 4.5 3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></button>${mega}</li>
    <li class="nav-item has-drop"><a class="nav-link" href="/solutions/"${isActive('/solutions/')}>Solutions</a><button class="drop-toggle" type="button" aria-expanded="false" aria-controls="drop-solutions"><span class="sr-only">Show solutions</span><svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="m3 4.5 3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></button>
      <div class="drop" id="drop-solutions" data-dropdown><ul>${solutions.map((s) => `<li><a href="/solutions/${s.slug}/">${esc(s.name)}</a></li>`).join('')}</ul></div></li>
    <li class="nav-item has-drop"><a class="nav-link" href="/industries/"${isActive('/industries/')}>Industries</a><button class="drop-toggle" type="button" aria-expanded="false" aria-controls="drop-industries"><span class="sr-only">Show industries</span><svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="m3 4.5 3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></button>
      <div class="drop" id="drop-industries" data-dropdown><ul>${industries.map((s) => `<li><a href="/industries/${s.slug}/">${esc(s.name)}</a></li>`).join('')}</ul></div></li>
    <li class="nav-item has-drop"><a class="nav-link" href="/insights/"${isActive('/insights/')}>Insights</a><button class="drop-toggle" type="button" aria-expanded="false" aria-controls="drop-insights"><span class="sr-only">Show insights and tools</span><svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="m3 4.5 3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></button>
      <div class="drop" id="drop-insights" data-dropdown><ul><li><a href="/insights/">Articles &amp; guides</a></li><li><a href="/tools/">Tools &amp; calculators</a></li><li><a href="/tools/business-diagnostic/">Business diagnostic</a></li><li><a href="/tools/d2c-order-profitability-calculator/">D2C profitability calculator</a></li></ul></div></li>
    <li class="nav-item has-drop"><a class="nav-link" href="/about/"${isActive('/about/')}>About</a><button class="drop-toggle" type="button" aria-expanded="false" aria-controls="drop-about"><span class="sr-only">Show about pages</span><svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="m3 4.5 3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></button>
      <div class="drop" id="drop-about" data-dropdown><ul><li><a href="/about/">About Strategist</a></li><li><a href="/leadership/">Leadership</a></li><li>${ext(entities.group.url, 'Smarkitals Group', '', 'smarkitalsgroup.com')}</li></ul></div></li>
  </ul>
  <div class="nav-mobile-extra"><a class="btn btn-primary btn-block" href="/contact/" data-cta="nav-mobile">Get in touch</a><a class="btn btn-ghost btn-block" href="/book/" data-cta="nav-mobile-book">Book an appointment</a><p class="nav-contact"><a href="mailto:${site.email}">${site.email}</a></p></div>
</nav>`;
}

function headerHTML(current) {
  return `<header class="site-header" data-header>
  <div class="wrap header-inner">
    <a class="brand" href="/" aria-label="Smarkitals Strategist home">${wordmark()}</a>
    ${navHTML(current)}
    <div class="header-actions">
      <a class="icon-btn" href="/search/" data-search-open aria-label="Search the site">${icon('search')}</a>
      <a class="header-book" href="/book/" data-cta="header-book">Book a call</a>
      <a class="btn btn-primary header-cta" href="/contact/" data-cta="header">Get in touch</a>
      <button class="icon-btn menu-btn" type="button" aria-expanded="false" aria-controls="site-nav" data-menu-toggle><span class="sr-only">Menu</span><span class="burger" aria-hidden="true"></span></button>
    </div>
  </div>
</header>`;
}

function footerHTML() {
  const y = new Date().getFullYear();
  return `<footer class="site-footer">
  <div class="wrap footer-grid">
    <div class="footer-brand">
      ${wordmark('wm-light', 'Smarkitals Strategist')}
      <p>${esc(site.legalName)} is the business advisory, management consulting and managed services practice of Smarkitals Group.</p>
      <address>
        ${esc(site.address.street)}, ${esc(site.address.locality)}, ${esc(site.address.district)}, ${esc(site.address.region)} ${esc(site.address.postalCode)}, India<br>
        <a href="mailto:${site.email}">${site.email}</a><br>
        ${site.phones.map((p) => `<a href="tel:${p.tel}">${p.display}</a>`).join(' · ')}
      </address>
    </div>
    <div><p class="footer-h">Services</p><ul>${services.map((s) => `<li><a href="/services/${s.slug}/">${esc(s.navName || s.name)}</a></li>`).join('')}</ul></div>
    <div><p class="footer-h">Engagements</p><ul>${solutions.slice(0, 6).map((s) => `<li><a href="/solutions/${s.slug}/">${esc(s.name)}</a></li>`).join('')}<li><a href="/solutions/">All solutions</a></li></ul>
      <p class="footer-h">Industries</p><ul>${industries.map((s) => `<li><a href="/industries/${s.slug}/">${esc(s.name)}</a></li>`).join('')}</ul></div>
    <div><p class="footer-h">Firm</p><ul><li><a href="/about/">About</a></li><li><a href="/leadership/">Leadership</a></li><li><a href="/insights/">Insights</a></li><li><a href="/tools/">Tools</a></li><li><a href="/contact/">Contact</a></li><li><a href="/book/">Book an appointment</a></li></ul>
      <p class="footer-h">Smarkitals Group</p><ul class="footer-ext">
        <li>${ext(entities.group.url, 'Smarkitals Group', '', 'smarkitalsgroup.com')}</li>
        <li>${ext(entities.tech.url, 'Smarkitals Technologies', '', 'smarkitalstech.com')}</li>
        <li>${ext(entities.foundation.url, 'Mel Milap Foundation', '', 'melmilapfoundation.com')}</li>
        <li>${ext(site.linkedin, 'LinkedIn', '', 'linkedin.com')}</li></ul></div>
  </div>
  <div class="wrap footer-base"><p>© ${y} ${esc(site.legalName)}. All rights reserved.</p><p><a href="/privacy/">Privacy</a> · <a href="/terms/">Terms</a> · <a href="/sitemap.xml">Sitemap</a></p></div>
</footer>`;
}

function searchDialog() {
  return `<dialog class="search-dialog" id="search-dialog" aria-label="Search the site">
  <form class="search-form" action="/search/" method="get" role="search">
    <label class="sr-only" for="search-dialog-input">Search services, solutions, industries and insights</label>
    ${icon('search')}
    <input id="search-dialog-input" name="q" type="search" placeholder="Try “outsourced accounts” or “cash stuck in stock”" autocomplete="off" data-search-input>
    <button type="button" class="search-close" data-search-close>Close<span class="sr-only"> search</span></button>
  </form>
  <div class="search-results" data-search-results aria-live="polite"></div>
</dialog>`;
}

export function renderPage(p) {
  const canonical = abs(p.path);
  const og = { title: p.seo.og?.title || p.seo.title, description: p.seo.og?.description || p.seo.description, image: p.seo.og?.image || p.ogImage || site.defaultOgImage, alt: p.seo.og?.alt || p.ogAlt || `${p.h1} – Smarkitals Strategist` };
  const robots = p.robots || 'index,follow';
  const graph = [orgSchema(), { '@type': 'WebSite', '@id': WEBSITE_ID, url: site.origin + '/', name: site.name, publisher: { '@id': ORG_ID }, inLanguage: 'en-IN' }];
  if (p.crumbs && p.crumbs.length > 1)
    graph.push({ '@type': 'BreadcrumbList', itemListElement: p.crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: abs(c.path) })) });
  if (p.jsonld) graph.push(...p.jsonld);
  const ld = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
  const tagIds = [site.gaId, site.googleAdsId].filter(Boolean);
  const ga = tagIds.length
    ? `<script async src="https://www.googletagmanager.com/gtag/js?id=${tagIds[0]}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());${tagIds.map((id) => `gtag('config','${id}');`).join('')}</script>`
    : '';
  return `<!doctype html>
<html lang="en-IN" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(p.seo.title)}</title>
<meta name="description" content="${esc(p.seo.description)}">
<meta name="robots" content="${robots}">
${robots.startsWith('noindex') ? '' : `<link rel="canonical" href="${canonical}">`}
<meta property="og:type" content="${p.type === 'insight' ? 'article' : 'website'}">
<meta property="og:site_name" content="${esc(site.name)}">
<meta property="og:locale" content="${site.locale}">
<meta property="og:title" content="${esc(og.title)}">
<meta property="og:description" content="${esc(og.description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${abs(og.image)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(og.alt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(og.title)}">
<meta name="twitter:description" content="${esc(og.description)}">
<meta name="twitter:image" content="${abs(og.image)}">
<meta name="twitter:image:alt" content="${esc(og.alt)}">
<meta name="theme-color" content="#08334d">
${site.gscVerification ? `<meta name="google-site-verification" content="${esc(site.gscVerification)}">` : ''}
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/favicon-48.png" type="image/png" sizes="48x48">
<link rel="apple-touch-icon" href="/assets/brand/apple-touch-icon.png">
<link rel="stylesheet" href="/assets/css/site.css?v=${p.buildId}">
<script>document.documentElement.className='js'</script>
<script type="application/ld+json">${ld}</script>
${ga}
</head>
<body class="page-${p.type}">
<a class="skip-link" href="#main">Skip to content</a>
${headerHTML(p.path)}
<main id="main" tabindex="-1">
${p.crumbs && p.crumbs.length > 1 && !p.hideCrumbs ? `<div class="wrap">${breadcrumbs(p.crumbs)}</div>` : ''}
${p.body}
</main>
${footerHTML()}
${searchDialog()}
<script src="/assets/js/site.js?v=${p.buildId}" defer></script>
${(p.scripts || []).map((s) => `<script src="${s}?v=${p.buildId}" defer></script>`).join('\n')}
</body>
</html>`;
}
