// Page builders. Each returns a page record: { path, type, seo, h1, body, crumbs, jsonld, robots, scripts, search }.
import { site, entities } from '../content/site.mjs';
import { services, serviceBySlug as S } from '../content/services.mjs';
import { solutions, solutionBySlug as SOL } from '../content/solutions.mjs';
import { industries, industryBySlug as IND } from '../content/industries.mjs';
import { insights, insightBySlug } from '../content/insights.mjs';
import { tools, toolBySlug as T, diagnostic, wcChecklist, erpAssessment } from '../content/tools.mjs';
import { people, personBySlug as P } from '../content/people.mjs';
import { ORG_ID } from './layout.mjs';
import { esc, abs, icon, ext, arrowLink, card, ctaBand, foundationNotice, techNotice, photo, portrait } from './ui.mjs';

const HOME = { name: 'Home', path: '/' };
const published = (arr) => arr.filter((x) => (x.status || 'published') === 'published');
const leaders = published(people);
const posts = published(insights).sort((a, b) => b.date.localeCompare(a.date));
const fmtDate = (d) => new Date(d + 'T00:00:00Z').toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const svcName = (slug) => S[slug].navName || S[slug].name;

function pageHead({ eyebrow, h1, lede, actions = '', aside = '', cls = '' }) {
  return `<section class="page-head ${cls}"><div class="wrap page-head-grid"><div class="page-head-text">${eyebrow ? `<p class="eyebrow">${eyebrow}</p>` : ''}<h1>${esc(h1)}</h1>${lede ? `<p class="lede">${esc(lede)}</p>` : ''}${actions ? `<div class="actions">${actions}</div>` : ''}</div>${aside ? `<div class="page-head-aside">${aside}</div>` : ''}</div></section>`;
}
const section = (inner, cls = '', id = '') => `<section class="section ${cls}"${id ? ` id="${id}"` : ''}><div class="wrap">${inner}</div></section>`;
const secHead = (eyebrow, h2, text = '', id = '') => `<div class="sec-head">${eyebrow ? `<p class="eyebrow">${eyebrow}</p>` : ''}<h2${id ? ` id="${id}"` : ''}>${esc(h2)}</h2>${text ? `<p>${esc(text)}</p>` : ''}</div>`;
const list = (items, cls = 'ticks') => `<ul class="${cls}">${items.map((i) => `<li>${icon('check', 'icon icon-sm')}<span>${esc(i)}</span></li>`).join('')}</ul>`;
const illustrative = '<span class="tag tag-illustrative">Illustrative example</span>';

function relatedLinks(title, items) {
  if (!items.length) return '';
  return `<div class="related"><h3>${esc(title)}</h3><ul>${items.map((i) => `<li>${arrowLink(i.href, esc(i.label))}</li>`).join('')}</ul></div>`;
}
const svcLinks = (slugs) => slugs.map((s) => ({ href: `/services/${s}/`, label: svcName(s) }));
const solLinks = (slugs) => slugs.map((s) => ({ href: `/solutions/${s}/`, label: SOL[s].name }));
const indLinks = (slugs) => slugs.map((s) => ({ href: `/industries/${s}/`, label: IND[s].name }));
const toolLinks = (slugs) => slugs.map((s) => ({ href: `/tools/${s}/`, label: T[s].name }));

function leadBlock(slug) {
  const leads = leaders.filter((p) => p.services?.includes(slug));
  const p = leads[0] || leaders[0];
  if (!p) return '';
  return `<aside class="lead-card"><div class="lead-portrait">${portrait(p, 'sm')}</div><div><p class="eyebrow">Who leads this work</p><p class="lead-name"><a href="/leadership/#${p.slug}">${esc(p.name)}</a></p><p class="lead-title">${esc(p.title)}</p><p>${esc(p.summary)}</p></div></aside>`;
}

// -------------------------------------------------- HOME
export function home() {
  const starts = [
    { t: 'Improving cash flow and margins', sol: 'profitability-working-capital', ex: '13-week cash-flow model', svc: 'finance-accounts' },
    { t: 'Starting or expanding a business', sol: 'business-launch-desk', ex: 'Launch budget and 12-month cash plan', svc: 'business-strategy' },
    { t: 'Building a team', sol: 'family-business-professionalisation', ex: 'Hiring scorecard and role cards', svc: 'human-resource-management' },
    { t: 'Improving day-to-day operations', sol: 'fractional-coo-founders-office', ex: 'Operating procedure library', svc: 'business-operations' },
    { t: 'Strengthening controls', sol: 'business-health-check', ex: 'Internal control matrix', svc: 'assurance-specialised-advisory' },
    { t: 'Running a nonprofit or CSR programme', sol: 'csr-programme-management', ex: 'Restricted-fund tracker', svc: 'npo-services-management' },
  ];
  const featured = solutions.filter((s) => s.featured);
  const examples = [
    { ind: 'manufacturing-distribution', label: 'Distributor', q: 'Cash tied up in stock', a: 'Stock ageing review, reorder levels reset for fast movers, and a weekly stock and collections meeting.', sol: 'profitability-working-capital' },
    { ind: 'd2c-ecommerce', label: 'D2C brand', q: 'Weak margins after returns', a: 'Contribution per order by product, region and payment method, then targeted changes to returns and cash-on-delivery rules.', sol: 'ecommerce-finance-operations' },
    { ind: 'family-businesses', label: 'Family business', q: 'Unclear responsibilities', a: 'A role charter, a delegation of authority matrix and one monthly business review.', sol: 'family-business-professionalisation' },
    { ind: 'nonprofits-csr', label: 'Nonprofit', q: 'Inconsistent restricted-fund reporting', a: 'One restricted-fund tracker reconciled to the books, feeding every donor report.', sol: 'csr-programme-management' },
  ];
  const leader = leaders.find((p) => p.featured) || leaders[0];
  const body = `
<section class="hero">
  <div class="wrap hero-grid">
    <div class="hero-text">
      <p class="eyebrow hero-eyebrow">Smarkitals Strategist LLP · Part of Smarkitals Group</p>
      <h1 class="hero-title">Business advisory and managed operations for growing companies.</h1>
      <p class="lede">Smarkitals Strategist helps you improve cash flow, strengthen processes, build your team and take new business initiatives from plan to execution.</p>
      <div class="actions"><a class="btn btn-accent btn-lg" href="/contact/" data-cta="hero">Discuss your business needs</a><a class="btn btn-ghost-light btn-lg" href="/services/">Explore services</a></div>
      <p class="hero-for">For founders, MSME owners, family businesses, manufacturers, distributors, D2C brands, professional firms, nonprofits and CSR teams.</p>
    </div>
    <div class="hero-art" aria-hidden="true">
      <svg viewBox="0 0 480 520" width="480" height="520" class="hero-svg">
        <g class="ha-grid" stroke="currentColor" stroke-width="1" fill="none" opacity=".18">${Array.from({ length: 11 }, (_, i) => `<path d="M0 ${40 + i * 44}h480"/>`).join('')}${Array.from({ length: 7 }, (_, i) => `<path d="M${40 + i * 70} 0v520"/>`).join('')}</g>
        <path class="ha-line" d="M30 430 C110 420 130 360 180 350 S260 380 300 300 S380 170 450 120" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linecap="round"/>
        <g class="ha-bars" fill="currentColor" opacity=".55">${[70, 110, 95, 150, 135, 190].map((h, i) => `<rect x="${50 + i * 66}" y="${490 - h}" width="22" height="${h}" rx="2"/>`).join('')}</g>
        <g class="ha-card" transform="translate(250 40)"><rect width="200" height="112" rx="6" fill="var(--ivory)"/><text x="18" y="34" font-size="12" fill="var(--navy)" font-family="inherit" letter-spacing=".08em">CASH RUNWAY</text><text x="18" y="78" font-size="38" fill="var(--navy)" font-family="var(--serif)">13 wks</text><rect x="18" y="90" width="120" height="4" fill="var(--accent)"/></g>
        <circle class="ha-dot" cx="450" cy="120" r="7" fill="var(--accent)"/>
      </svg>
    </div>
  </div>
</section>

<section class="section section-start" aria-labelledby="start-h">
  <div class="wrap">
    ${secHead('Start here', 'What are you working on?', 'Choose a starting point to see the engagement we usually recommend and an example of what you receive.', 'start-h')}
    <div class="start-tabs" data-tabs>
      <div class="start-list" role="tablist" aria-label="Starting points">${starts.map((s, i) => `<button role="tab" type="button" id="st-${i}" aria-controls="sp-${i}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}"><span class="num">0${i + 1}</span>${esc(s.t)}</button>`).join('')}</div>
      <div class="start-panels">${starts
        .map((s, i) => `<div class="start-panel" role="tabpanel" id="sp-${i}" aria-labelledby="st-${i}"${i ? ' hidden' : ''}><p class="eyebrow">Recommended engagement</p><h3><a href="/solutions/${s.sol}/">${esc(SOL[s.sol].name)}</a></h3><p>${esc(SOL[s.sol].short)}</p><dl class="facts"><div><dt>Example deliverable</dt><dd>${esc(s.ex)}</dd></div><div><dt>Format</dt><dd>${esc(SOL[s.sol].model)} · ${esc(SOL[s.sol].duration)}</dd></div><div><dt>Main capability</dt><dd><a href="/services/${s.svc}/">${esc(svcName(s.svc))}</a></dd></div></dl>${arrowLink(`/solutions/${s.sol}/`, `Learn about ${esc(SOL[s.sol].name)}`)}</div>`)
        .join('')}</div>
    </div>
    <p class="start-diag">Prefer to answer a few questions? ${arrowLink('/tools/business-diagnostic/', 'Take the 3-question business diagnostic')}</p>
  </div>
</section>

<section class="section section-dark" aria-labelledby="feat-h">
  <div class="wrap">
    ${secHead('Featured engagements', 'Four ways clients most often start', '', 'feat-h')}
    <div class="feat-grid">${featured
      .map((s) => `<article class="feat reveal"><p class="eyebrow">${esc(s.model)} · ${esc(s.duration)}</p><h3><a href="/solutions/${s.slug}/">${esc(s.name)}</a></h3><p>${esc(s.short)}</p><dl><dt>Who it is for</dt><dd>${esc(s.forWhom)}</dd><dt>What you receive</dt><dd>${esc(s.receive)}</dd></dl></article>`)
      .join('')}</div>
  </div>
</section>

<section class="section" aria-labelledby="dom-h">
  <div class="wrap">
    ${secHead('Service domains', 'Nine practices, one accountable team', 'Most engagements draw on two or three of these. You work with one engagement lead who brings in the right specialists.', 'dom-h')}
    <ol class="domain-list">${services
      .map((s, i) => `<li class="reveal"><a href="/services/${s.slug}/"><span class="num">${String(i + 1).padStart(2, '0')}</span>${icon(s.icon)}<span class="d-text"><strong>${esc(s.name)}</strong><span>${esc(s.short)}</span></span>${icon('arrow', 'icon icon-sm d-arrow')}</a></li>`)
      .join('')}</ol>
  </div>
</section>

<section class="section section-tint" aria-labelledby="ind-h">
  <div class="wrap">
    ${secHead('Industry examples', 'Practical problems we help solve', 'Illustrative scenarios based on situations common in each sector.', 'ind-h')}
    <div class="ex-grid">${examples
      .map((e) => `<article class="ex reveal"><p class="eyebrow">${esc(e.label)}</p><h3>${esc(e.q)}</h3><p>${esc(e.a)}</p><p class="ex-links"><a href="/industries/${e.ind}/">${esc(IND[e.ind].name)}</a> · <a href="/solutions/${e.sol}/">${esc(SOL[e.sol].name)}</a></p></article>`)
      .join('')}</div>
    <p class="center-link">${arrowLink('/industries/', 'All industries')}</p>
  </div>
</section>

<section class="section" aria-labelledby="how-h" id="how-we-work">
  <div class="wrap">
    ${secHead('How we work', 'From diagnosis to implementation and review', '', 'how-h')}
    ${processStrip()}
    <div class="models">${engagementModels()}</div>
  </div>
</section>

<section class="section section-split" aria-label="Leadership and resources">
  <div class="wrap split">
    ${leader ? `<article class="leader-feature reveal"><div class="lf-portrait">${portrait(leader)}</div><div><p class="eyebrow">Leadership</p><h2>${esc(leader.name)}</h2><p class="lead-title">${esc(leader.title)}, ${esc(leader.entity)}</p><p>${esc(leader.summary)}</p>${arrowLink('/leadership/', 'Meet the leadership')}</div></article>` : ''}
    <div class="resource-stack">
      <article class="resource reveal"><p class="eyebrow">Free tool</p><h3><a href="/tools/d2c-order-profitability-calculator/">D2C Order Profitability Calculator</a></h3><p>See what each order really earns after discount, shipping, platform fees and returns. No email needed.</p></article>
      <article class="resource reveal"><p class="eyebrow">Checklist</p><h3><a href="/tools/working-capital-checklist/">Working Capital Checklist</a></h3><p>Twelve practices that keep cash moving, with an action for every gap.</p></article>
      ${posts[0] ? `<article class="resource reveal"><p class="eyebrow">${esc(posts[0].kind)}</p><h3><a href="/insights/${posts[0].slug}/">${esc(posts[0].title)}</a></h3><p>${esc(posts[0].summary)}</p></article>` : ''}
    </div>
  </div>
</section>
${ctaBand()}`;
  return {
    path: '/', type: 'home', h1: 'Business advisory and managed operations for growing companies.',
    seo: {
      title: 'Business Advisory & Managed Services | Smarkitals Strategist',
      description: 'Smarkitals Strategist LLP helps founders and growing businesses with finance, strategy, operations, risk advisory, HR and recruitment, and managed services.',
      intent: 'Brand + broad commercial: business advisory and consulting for growing businesses',
      phrase: 'Smarkitals Strategist; business advisory and consulting for growing businesses',
      secondary: ['management consulting for MSMEs', 'managed services for small businesses'],
    },
    crumbs: [HOME], ogKey: 'home', body,
    search: { kind: 'Page', keywords: ['home', 'smarkitals', 'strategist'] },
  };
}

function processStrip() {
  const steps = [
    { n: 'Diagnose', t: 'We listen, review your numbers and processes, and agree what the real problem is.', d: '1–3 weeks' },
    { n: 'Design', t: 'We agree the solution, the deliverables, owners and how success will be measured.', d: '1–4 weeks' },
    { n: 'Implement', t: 'We work alongside your team to put changes into daily practice, not just on paper.', d: '4–12 weeks' },
    { n: 'Review', t: 'We measure results, adjust and hand over, or continue as your managed operations partner.', d: 'Monthly' },
  ];
  return `<ol class="process">${steps.map((s, i) => `<li class="reveal"><span class="p-num">${i + 1}</span><h3>${s.n}</h3><p>${s.t}</p><span class="p-dur">${s.d}</span></li>`).join('')}</ol>`;
}
function engagementModels() {
  return [
    { h: 'Assessment', t: 'A fixed-fee review with findings and an action plan. Best when you need clarity on where to start.', e: 'Business Health Check', href: '/solutions/business-health-check/' },
    { h: 'Defined project', t: 'A scoped piece of work with agreed deliverables and a timeline. Best for a specific change.', e: 'Process Redesign & ERP Readiness', href: '/solutions/process-redesign-erp-readiness/' },
    { h: 'Ongoing managed services', t: 'A monthly retainer where we run an agreed function with you. Best when you need capacity and continuity.', e: 'Managed Back Office', href: '/solutions/managed-back-office/' },
  ]
    .map((m) => `<div class="model reveal"><h3>${m.h}</h3><p>${m.t}</p><p class="model-eg">For example: <a href="${m.href}">${m.e}</a></p></div>`)
    .join('');
}

// -------------------------------------------------- ABOUT
export function about() {
  const body = `
${pageHead({ eyebrow: 'About Strategist', h1: 'An advisory firm that stays for the execution', lede: 'Smarkitals Strategist LLP is the business advisory, management consulting and managed services practice of Smarkitals Group. We help growing businesses diagnose what is holding them back, design practical solutions and put them into daily operation.', aside: photo('about-team', 'The Smarkitals Strategist team in a client working session', { w: 1200, h: 900 }) })}
${section(`<div class="prose-grid"><div>${secHead('Our story', 'Built for businesses that have outgrown informal systems')}</div><div class="prose">
<p>Most of our clients are successful. They have grown through hard work, good relationships and the founder's judgement. Growth, though, brings complexity that informal systems cannot handle: more products, more people, more locations, more lenders and investors asking questions.</p>
<p>Smarkitals Strategist was set up to help these businesses build the finance, operations, people and governance foundations they need, without the distance of a report-only consultancy. We diagnose with evidence, agree practical solutions with the people who will run them, and stay through implementation. Where clients need it, we continue as a managed services partner running functions such as accounts, back office and HR operations.</p>
</div></div>`)}
${section(`${secHead('Our operating approach', 'How we work with clients')}<div class="principles">${[
    ['Evidence before opinion', 'We start with your numbers, documents and processes, and we show you the evidence behind every recommendation.'],
    ['Practical over perfect', 'Solutions are sized for your business. A 25-person company does not need a large-company policy manual.'],
    ['Implementation is part of the job', 'We measure success by what changes in your business, not by the length of the report.'],
    ['One accountable lead', 'You work with one engagement lead who brings in specialists from across our practices as needed.'],
    ['Clear boundaries', 'We are explicit about what we do, and where qualified professionals such as Chartered Accountants, lawyers or registered investment advisers must be involved.'],
    ['Confidentiality', 'Client information is shared only with the people working on the engagement and is protected by the engagement letter.'],
  ].map(([h, t]) => `<div class="principle reveal"><h3>${h}</h3><p>${t}</p></div>`).join('')}</div>`, 'section-tint')}
${section(`${secHead('Engagement models', 'Three ways to work with us', '', '')}${processStrip()}<div class="models">${engagementModels()}</div>`, '', 'how-we-work')}
${section(`${secHead('Smarkitals Group', 'Our place within Smarkitals Group', 'Strategist is one of three distinct entities. Each has its own team, website and responsibilities.')}
<div class="entity-grid">
  <div class="entity entity-current"><p class="eyebrow">You are here</p><h3>${esc(site.legalName)}</h3><p>Business advisory, management consulting and managed operations and outsourced services: finance, strategy, operations, HR, assurance, family office support and NPO advisory.</p></div>
  <div class="entity"><p class="eyebrow">Technology</p><h3>${esc(entities.tech.name)}</h3><p>${esc(entities.tech.role)}</p>${ext(entities.tech.url, 'Visit smarkitalstech.com', 'link-arrow', 'smarkitalstech.com')}</div>
  <div class="entity"><p class="eyebrow">Social impact</p><h3>${esc(entities.foundation.name)}</h3><p>${esc(entities.foundation.role)}</p>${ext(entities.foundation.url, 'Visit melmilapfoundation.com', 'link-arrow', 'melmilapfoundation.com')}</div>
</div>
<div class="prose joint"><h3>How joint engagements work</h3>
<p>Some client needs span advisory and technology. In those cases, each entity leads the part it is responsible for and the client knows who is accountable for what. For example, in an ERP programme, <strong>Strategist leads process and controls redesign</strong>, requirements and user adoption, while <strong>Smarkitals Technologies leads ERP architecture, configuration, integration and implementation</strong>. Each entity contracts for its own scope.</p>
<p>Strategist provides <strong>paid advisory and CSR programme support</strong> to nonprofits and companies. <strong>Mel Milap Foundation runs its own social impact work</strong>. If you would like to partner with or support the Foundation, please contact it through its official website.</p>
<p>For the broader group story and company overview, visit ${ext(entities.group.url, 'Smarkitals Group', '', 'smarkitalsgroup.com')}.</p></div>`)}
${ctaBand()}`;
  return {
    path: '/about/', type: 'page', h1: 'An advisory firm that stays for the execution',
    seo: { title: 'About Smarkitals Strategist LLP | Business Advisory Firm', description: 'The business advisory, consulting and managed services practice of Smarkitals Group. How we work, our engagement models and our place in the group.', intent: 'Navigational/brand: learning who Smarkitals Strategist is and how it works', phrase: 'about Smarkitals Strategist', secondary: ['Smarkitals Group advisory'] },
    crumbs: [HOME, { name: 'About', path: '/about/' }], ogKey: 'about', body,
    search: { kind: 'Page', keywords: ['about', 'approach', 'group', 'smarkitals group', 'technologies', 'foundation', 'engagement model', 'why choose us'] },
  };
}

// -------------------------------------------------- LEADERSHIP
export function leadership() {
  const body = `
${pageHead({ eyebrow: 'About · Leadership', h1: 'Leadership', lede: 'The people who lead Smarkitals Strategist\'s advisory, consulting and managed services work, and what each of them is responsible for.' })}
${section(leaders
    .map((p) => `<article class="profile reveal" id="${p.slug}"><div class="profile-portrait">${portrait(p)}</div><div class="profile-body"><p class="eyebrow">${esc(p.entity)}</p><h2>${esc(p.name)}</h2><p class="lead-title">${esc(p.title)}</p>${p.otherRoles?.length ? `<p class="other-roles">Also: ${p.otherRoles.map(esc).join('; ')}</p>` : ''}<div class="prose">${p.bio.map((b) => `<p>${esc(b)}</p>`).join('')}</div>${p.focus ? `<p class="focus"><strong>Focus areas:</strong> ${p.focus.map(esc).join(' · ')}</p>` : ''}<p class="profile-links"><strong>Related services:</strong> ${p.services.map((s) => `<a href="/services/${s}/">${esc(svcName(s))}</a>`).join(' · ')}</p>${p.linkedin ? `<p>${ext(p.linkedin, 'LinkedIn profile', 'link-arrow', 'linkedin.com')}</p>` : ''}</div></article>`)
    .join(''))}
${section(`<div class="prose narrow"><h2>Practice leads</h2><p>Each service domain is supported by specialists in finance, operations, HR, assurance and nonprofit management. Practice lead profiles will be added here as they are confirmed. In every engagement, you will know who your engagement lead is from the first conversation.</p></div>`, 'section-tint')}
${ctaBand()}`;
  return {
    path: '/leadership/', type: 'page', h1: 'Leadership',
    seo: { title: 'Leadership | Smarkitals Strategist LLP', description: 'Meet the leaders and practice leads behind Smarkitals Strategist LLP\'s business advisory, consulting and managed services.', intent: 'Navigational/trust: researching who leads the firm', phrase: 'Smarkitals Strategist leadership', secondary: ['Sanket Kulshrestha', 'Manish Kulshrestha'] },
    crumbs: [HOME, { name: 'About', path: '/about/' }, { name: 'Leadership', path: '/leadership/' }], ogKey: 'leadership', body,
    jsonld: leaders.map((p) => ({ '@type': 'Person', '@id': abs(`/leadership/#${p.slug}`), name: p.name, jobTitle: p.title, worksFor: p.entity === site.legalName ? { '@id': ORG_ID } : { '@type': 'Organization', name: p.entity }, url: abs(`/leadership/#${p.slug}`), ...(p.linkedin ? { sameAs: [p.linkedin] } : {}) })),
    search: { kind: 'Leadership', keywords: ['leadership', 'team', 'partners', 'founder', ...leaders.map((p) => p.name.toLowerCase())] },
  };
}

// -------------------------------------------------- SERVICES
export function servicesIndex() {
  const body = `
${pageHead({ eyebrow: 'Services', h1: 'Business advisory and managed services across nine domains', lede: 'From the books to the boardroom: each domain can be engaged as an assessment, a defined project or an ongoing managed service. Most clients use two or three together.', actions: `<a class="btn btn-primary" href="/tools/business-diagnostic/">Find the right engagement</a>` })}
${section(`<div class="svc-grid">${services
    .map((s, i) => `<article class="svc reveal"><div class="svc-top"><span class="num">${String(i + 1).padStart(2, '0')}</span>${icon(s.icon)}</div><h2><a href="/services/${s.slug}/">${esc(s.name)}</a></h2><p>${esc(s.short)}</p><p class="svc-del"><strong>Typical deliverable:</strong> ${esc(s.deliverables[0].name)}</p></article>`)
    .join('')}</div>`)}
${section(`${secHead('Engagements', 'Prefer to start from the problem?', 'Our solutions package the right services for common situations.')}<div class="chip-list">${solutions.map((s) => `<a class="chip" href="/solutions/${s.slug}/">${esc(s.name)}</a>`).join('')}</div>`, 'section-tint')}
${ctaBand()}`;
  return {
    path: '/services/', type: 'hub', h1: 'Business advisory and managed services across nine domains',
    seo: { title: 'Business Consulting & Managed Services | Smarkitals Strategist', description: 'Explore nine service domains: finance and accounts, tax and structuring, strategy, sales, HR, operations, internal audit, family office support and NPO advisory.', intent: 'Commercial investigation: comparing the range of consulting services offered', phrase: 'business consulting services', secondary: ['management consulting services India'] },
    crumbs: [HOME, { name: 'Services', path: '/services/' }], ogKey: 'services', body,
    search: { kind: 'Page', keywords: ['services', 'all services', 'consulting services'] },
  };
}

export function servicePage(s) {
  const relSol = s.solutions.map((x) => SOL[x]);
  const body = `
${pageHead({ eyebrow: `Service domain · ${esc(s.name)}`, h1: s.h1, lede: s.lede, actions: `<a class="btn btn-primary" href="/contact/?service=${s.slug}" data-cta="service-head" data-service="${s.slug}">Discuss ${esc(s.navName || s.name)}</a><a class="btn btn-ghost" href="#deliverables">See deliverables</a>`, aside: `<div class="head-facts"><p class="eyebrow">At a glance</p><dl><div><dt>Engage as</dt><dd>Assessment, defined project or managed service</dd></div><div><dt>Typical deliverable</dt><dd>${esc(s.deliverables[0].name)}</dd></div><div><dt>Related engagement</dt><dd><a href="/solutions/${relSol[0].slug}/">${esc(relSol[0].name)}</a></dd></div></dl></div>` })}
${section(`<div class="two-col"><div>${secHead('Who it is for', `Who we help with ${s.name.toLowerCase()}`)}${list(s.audience)}</div><div>${secHead('Common triggers', 'When clients call us')}${list(s.triggers, 'dashes')}</div></div>`)}
${section(`${secHead('Scope', `What our ${s.name.toLowerCase()} services cover`)}<div class="scope-grid">${s.scope.map((g) => `<div class="scope reveal"><h3>${esc(g.h)}</h3><ul>${g.items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul></div>`).join('')}</div>${s.note ? `<aside class="notice"><p class="eyebrow">Scope and professional boundaries</p><p>${esc(s.note)}</p></aside>` : ''}`, 'section-tint')}
${section(`${secHead('Deliverables', 'What you receive', 'Concrete outputs you keep and use after the engagement.', 'deliverables-h')}<div class="deliv-grid">${s.deliverables.map((d) => `<div class="deliv reveal"><h3>${esc(d.name)}</h3><p>${esc(d.desc)}</p></div>`).join('')}</div>`, '', 'deliverables')}
${section(`${secHead('Engagement process', 'How the work runs')}<ol class="process">${s.process.map((p, i) => `<li class="reveal"><span class="p-num">${i + 1}</span><h3>${esc(p.step)}</h3><p>${esc(p.text)}</p></li>`).join('')}</ol>`, 'section-tint')}
${section(`<div class="two-col"><div>${secHead('Engagements', 'Related solutions')}<div class="mini-cards">${relSol.map((x) => card({ href: `/solutions/${x.slug}/`, eyebrow: `${esc(x.model)} · ${esc(x.duration)}`, title: x.name, text: x.short })).join('')}</div></div><div>${leadBlock(s.slug)}${relatedLinks('Industries', indLinks(s.industries))}${relatedLinks('Tools', toolLinks(s.tools))}</div></div>`)}
${s.foundationNote ? section(foundationNotice()) : ''}
${s.faqs?.length ? section(`${secHead('Questions', 'Frequently asked questions')}<div class="faq">${s.faqs.map((f) => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('')}</div>`, 'section-tint') : ''}
${ctaBand({ title: `Talk to us about ${s.navName || s.name}`, href: `/contact/?service=${s.slug}` })}`;
  return {
    path: `/services/${s.slug}/`, type: 'service', h1: s.h1, seo: s.seo,
    crumbs: [HOME, { name: 'Services', path: '/services/' }, { name: s.navName || s.name, path: `/services/${s.slug}/` }], ogKey: `service-${s.slug}`, body,
    jsonld: [{ '@type': 'Service', '@id': abs(`/services/${s.slug}/#service`), name: s.name, serviceType: s.seo.phrase, description: s.seo.description, provider: { '@id': ORG_ID }, areaServed: { '@type': 'Country', name: 'India' }, url: abs(`/services/${s.slug}/`) }],
    search: { kind: 'Service', keywords: s.keywords, text: s.short },
  };
}

// -------------------------------------------------- SOLUTIONS
export function solutionsIndex() {
  const body = `
${pageHead({ eyebrow: 'Solutions', h1: 'Engagements built around the problem you are facing', lede: 'Each solution combines the services a common situation needs, with a defined scope, deliverables and structure. Start from the problem and we will tailor the rest.', actions: `<a class="btn btn-primary" href="/tools/business-diagnostic/">Take the 3-question diagnostic</a>` })}
${section(`<div class="sol-grid">${solutions
    .map((s) => `<article class="sol reveal"><p class="eyebrow">${esc(s.model)} · ${esc(s.duration)}</p><h2><a href="/solutions/${s.slug}/">${esc(s.name)}</a></h2><p class="sol-problem">${esc(s.short)}</p><p class="sol-for"><strong>For:</strong> ${esc(s.forWhom)}</p></article>`)
    .join('')}</div>`)}
${ctaBand()}`;
  return {
    path: '/solutions/', type: 'hub', h1: 'Engagements built around the problem you are facing',
    seo: { title: 'Consulting Engagements & Solutions | Smarkitals Strategist', description: 'Health checks, managed back office, launch support, fractional COO, working capital, family business, CSR, ERP readiness and e-commerce finance.', intent: 'Commercial investigation: finding an engagement that matches a specific business problem', phrase: 'business consulting engagements', secondary: ['business advisory packages'] },
    crumbs: [HOME, { name: 'Solutions', path: '/solutions/' }], ogKey: 'solutions', body,
    search: { kind: 'Page', keywords: ['solutions', 'engagements', 'packages'] },
  };
}

export function solutionPage(s) {
  const body = `
${pageHead({ eyebrow: `Solution · ${esc(s.model)}`, h1: s.h1, lede: s.short, actions: `<a class="btn btn-primary" href="/contact/?solution=${s.slug}" data-cta="solution-head" data-solution="${s.slug}">Discuss this engagement</a>`, aside: `<div class="head-facts"><p class="eyebrow">Engagement structure</p><dl><div><dt>Format</dt><dd>${esc(s.model)}</dd></div><div><dt>Typical duration</dt><dd>${esc(s.duration)}</dd></div><div><dt>Example deliverable</dt><dd>${esc(s.example)}</dd></div></dl></div>` })}
${section(`<div class="two-col"><div>${secHead('The starting problem', 'Where clients usually are')}<p class="big-p">${esc(s.problem)}</p></div><div>${secHead('Ideal client', 'Who this suits')}${list(s.ideal)}</div></div>`)}
${section(`<div class="two-col"><div>${secHead('Scope', 'What the engagement covers')}${list(s.scope)}</div><div>${secHead('Deliverables', 'What you receive')}<div class="deliv-stack">${s.deliverables.map((d) => `<div class="deliv"><h3>${esc(d.name)}</h3><p>${esc(d.desc)}</p></div>`).join('')}</div></div></div>`, 'section-tint')}
${section(`${secHead('Walkthrough', 'How the engagement is structured')}<ol class="timeline">${s.phases.map((p) => `<li class="reveal"><span class="t-time">${esc(p.time)}</span><h3>${esc(p.name)}</h3><p>${esc(p.text)}</p></li>`).join('')}</ol><p class="who-leads"><strong>Who leads it:</strong> ${esc(s.leads)}</p>`)}
${s.jointEngagement ? section(techNotice(s.slug === 'process-redesign-erp-readiness' ? 'Strategist leads process mapping, controls design, costing and reporting requirements and user adoption. When you are ready to implement, <strong>Smarkitals Technologies</strong> can lead ERP architecture, configuration, integration and implementation. Each entity is accountable for its own scope, and you can engage either one independently.' : 'Strategist leads reconciliation, costing and reporting. Where you need data integrations, automated dashboards or custom software, <strong>Smarkitals Technologies</strong> can build and maintain them under its own scope.')) : ''}
${s.walkthrough ? section(`<article class="case">${illustrative}<h2>${esc(s.walkthrough.title)}</h2><div class="case-grid"><div><h3>Starting situation</h3><p>${esc(s.walkthrough.start)}</p></div><div><h3>What we did</h3><p>${esc(s.walkthrough.work)}</p></div><div><h3>What changed</h3><p>${esc(s.walkthrough.result)}</p></div></div><p class="small muted">This is a composite scenario for illustration. It is not a description of a specific client engagement.</p></article>`, 'section-tint') : ''}
${s.foundationNote ? section(foundationNotice()) : ''}
${section(`<div class="three-col">${relatedLinks('Services involved', svcLinks(s.services))}${relatedLinks('Industries', indLinks(s.industries))}${relatedLinks('Next step', [{ href: `/contact/?solution=${s.slug}`, label: `Enquire about ${s.name}` }, { href: '/tools/business-diagnostic/', label: 'Take the business diagnostic' }])}</div>`)}
${ctaBand({ title: `Is ${s.name} right for you?`, text: 'Tell us about your situation. We will confirm whether this engagement fits, or suggest a better starting point.', href: `/contact/?solution=${s.slug}`, label: 'Discuss this engagement' })}`;
  return {
    path: `/solutions/${s.slug}/`, type: 'solution', h1: s.h1, seo: s.seo,
    crumbs: [HOME, { name: 'Solutions', path: '/solutions/' }, { name: s.name, path: `/solutions/${s.slug}/` }], ogKey: `solution-${s.slug}`, body,
    jsonld: [{ '@type': 'Service', '@id': abs(`/solutions/${s.slug}/#service`), name: s.name, serviceType: s.seo.phrase, description: s.seo.description, provider: { '@id': ORG_ID }, areaServed: { '@type': 'Country', name: 'India' }, url: abs(`/solutions/${s.slug}/`) }],
    search: { kind: 'Solution', keywords: s.keywords, text: s.short },
  };
}

// -------------------------------------------------- INDUSTRIES
export function industriesIndex() {
  const body = `
${pageHead({ eyebrow: 'Industries', h1: 'Industry experience where it changes the advice', lede: 'The fundamentals of finance, operations and people apply everywhere. The problems, the numbers that matter and the fixes differ by sector. These are the sectors we work with most.' })}
${section(`<div class="ind-grid">${industries.map((s) => `<article class="ind reveal"><h2><a href="/industries/${s.slug}/">${esc(s.name)}</a></h2><p>${esc(s.short)}</p><ul class="ind-probs">${s.problems.slice(0, 3).map((p) => `<li>${esc(p.title)}</li>`).join('')}</ul></article>`).join('')}</div>`)}
${ctaBand()}`;
  return {
    path: '/industries/', type: 'hub', h1: 'Industry experience where it changes the advice',
    seo: { title: 'Industries We Serve | Smarkitals Strategist', description: 'Advisory for manufacturers and distributors, D2C and e-commerce brands, family businesses, founder-led service firms, nonprofits and CSR teams.', intent: 'Commercial investigation: checking sector experience', phrase: 'industries served business consulting', secondary: [] },
    crumbs: [HOME, { name: 'Industries', path: '/industries/' }], ogKey: 'industries', body,
    search: { kind: 'Page', keywords: ['industries', 'sectors'] },
  };
}

export function industryPage(s) {
  const body = `
${pageHead({ eyebrow: `Industry · ${esc(s.name)}`, h1: s.h1, lede: s.lede, actions: `<a class="btn btn-primary" href="/contact/?industry=${s.slug}" data-cta="industry-head">Discuss your business</a>`, aside: photo(`industry-${s.slug}`, `${s.name} client environment`, { w: 1200, h: 900, variant: 'grid' }) })}
${section(`<div class="prose narrow"><h2>The context</h2><p>${esc(s.context)}</p></div>`)}
${section(`${secHead('Common problems', `Where ${s.name.toLowerCase()} clients ask for help`)}<div class="prob-grid">${s.problems.map((p) => `<article class="prob reveal"><h3>${esc(p.title)}</h3><p>${esc(p.body)}</p><p class="prob-links">${arrowLink(`/solutions/${p.solution}/`, esc(SOL[p.solution].name))}<a class="small" href="/services/${p.service}/">${esc(svcName(p.service))}</a></p></article>`).join('')}</div>`, 'section-tint')}
${section(`<article class="case">${illustrative}<h2>${esc(s.example.title)}</h2><p class="big-p">${esc(s.example.text)}</p></article>`)}
${s.foundationNote ? section(foundationNotice()) : ''}
${section(`<div class="three-col">${relatedLinks('Relevant services', svcLinks(s.services))}${relatedLinks('Relevant solutions', solLinks(s.solutions))}${relatedLinks('Tools', toolLinks(s.tools))}</div>`, 'section-tint')}
${ctaBand({ href: `/contact/?industry=${s.slug}` })}`;
  return {
    path: `/industries/${s.slug}/`, type: 'industry', h1: s.h1, seo: s.seo,
    crumbs: [HOME, { name: 'Industries', path: '/industries/' }, { name: s.name, path: `/industries/${s.slug}/` }], ogKey: `industry-${s.slug}`, body,
    search: { kind: 'Industry', keywords: s.keywords, text: s.short },
  };
}

// -------------------------------------------------- INSIGHTS
export function insightsIndex() {
  const body = `
${pageHead({ eyebrow: 'Insights', h1: 'Practical guides for owners and finance teams', lede: 'Articles, guides and checklists on cash, margins, operations and governance, written for people who run businesses and nonprofits.', actions: `<a class="btn btn-ghost" href="/tools/">Browse tools &amp; calculators</a>` })}
${section(`<div class="post-grid">${posts.map((p) => `<article class="post reveal"><p class="eyebrow">${esc(p.kind)} · <time datetime="${p.date}">${fmtDate(p.date)}</time></p><h2><a href="/insights/${p.slug}/">${esc(p.title)}</a></h2><p>${esc(p.summary)}</p><p class="small muted">${p.readMins} min read</p></article>`).join('')}</div>`)}
${section(`${secHead('Tools', 'Put the ideas to work')}<div class="tool-row">${tools.map((t) => card({ href: `/tools/${t.slug}/`, eyebrow: t.kind, title: t.name, text: t.short })).join('')}</div>`, 'section-tint')}
${ctaBand()}`;
  return {
    path: '/insights/', type: 'hub', h1: 'Practical guides for owners and finance teams',
    seo: { title: 'Insights: Guides on Cash, Margins & Operations | Smarkitals Strategist', description: 'Practical articles, guides and checklists on cash-flow forecasting, working capital, D2C unit economics, operations and nonprofit reporting.', intent: 'Informational hub: browsing practical business guides', phrase: 'business finance and operations guides', secondary: [] },
    crumbs: [HOME, { name: 'Insights', path: '/insights/' }], ogKey: 'insights', body,
    search: { kind: 'Page', keywords: ['insights', 'blog', 'articles', 'guides', 'resources'] },
  };
}

export function insightPage(a) {
  const author = P[a.author];
  const body = `
<article class="article">
  <header class="article-head wrap narrow-wrap"><p class="eyebrow">${esc(a.kind)} · <time datetime="${a.date}">${fmtDate(a.date)}</time> · ${a.readMins} min read</p><h1>${esc(a.title)}</h1><p class="lede">${esc(a.summary)}</p>${author ? `<p class="byline">By <a href="/leadership/#${author.slug}">${esc(author.name)}</a>, ${esc(author.title)}</p>` : ''}</header>
  <div class="wrap narrow-wrap prose article-body">${a.body}</div>
</article>
${section(`<div class="three-col">${relatedLinks('Related tools', toolLinks(a.tools))}${relatedLinks('Related services', svcLinks(a.services))}${relatedLinks('Engagements', solLinks(a.solutions))}</div>`, 'section-tint')}
${ctaBand({ href: `/contact/?service=${a.services[0]}` })}`;
  return {
    path: `/insights/${a.slug}/`, type: 'insight', h1: a.title, seo: a.seo,
    crumbs: [HOME, { name: 'Insights', path: '/insights/' }, { name: a.title, path: `/insights/${a.slug}/` }], ogKey: `insight-${a.slug}`, body,
    jsonld: [{ '@type': 'Article', headline: a.title, description: a.seo.description, datePublished: a.date, dateModified: a.updated || a.date, author: author ? { '@type': 'Person', '@id': abs(`/leadership/#${author.slug}`), name: author.name, url: abs(`/leadership/#${author.slug}`) } : undefined, publisher: { '@id': ORG_ID }, mainEntityOfPage: abs(`/insights/${a.slug}/`), image: abs(`/assets/og/insight-${a.slug}.png`), inLanguage: 'en-IN' }],
    search: { kind: 'Insight', keywords: a.keywords, text: a.summary },
  };
}

// -------------------------------------------------- TOOLS
export function toolsIndex() {
  const body = `
${pageHead({ eyebrow: 'Tools', h1: 'Free tools, calculators and assessments', lede: 'Work through a problem on your own before you talk to anyone. None of these tools asks for your email.' })}
${section(`<div class="tool-grid">${tools.map((t) => `<article class="tool-card reveal"><p class="eyebrow">${esc(t.kind)}</p><h2><a href="/tools/${t.slug}/">${esc(t.name)}</a></h2><p>${esc(t.short)}</p></article>`).join('')}</div>`)}
${ctaBand()}`;
  return {
    path: '/tools/', type: 'hub', h1: 'Free tools, calculators and assessments',
    seo: { title: 'Free Business Tools & Calculators | Smarkitals Strategist', description: 'Free tools for growing businesses: a guided business diagnostic, D2C order profitability calculator, working capital checklist and ERP readiness assessment.', intent: 'Informational hub: looking for free business calculators and self-assessments', phrase: 'free business tools and calculators', secondary: [] },
    crumbs: [HOME, { name: 'Insights', path: '/insights/' }, { name: 'Tools', path: '/tools/' }], ogKey: 'tools', body,
    search: { kind: 'Page', keywords: ['tools', 'calculators', 'templates', 'assessments'] },
  };
}

function toolShell(t, inner, explainer, related) {
  return {
    path: `/tools/${t.slug}/`, type: 'tool', h1: t.name, seo: t.seo,
    crumbs: [HOME, { name: 'Tools', path: '/tools/' }, { name: t.name, path: `/tools/${t.slug}/` }], ogKey: `tool-${t.slug}`,
    scripts: ['/assets/js/tools.js'],
    jsonld: [{ '@type': 'WebApplication', name: t.name, applicationCategory: 'BusinessApplication', operatingSystem: 'Any', url: abs(`/tools/${t.slug}/`), offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' }, provider: { '@id': ORG_ID } }],
    search: { kind: 'Tool', keywords: t.keywords, text: t.short },
    body: `${pageHead({ eyebrow: `Free ${t.kind.toLowerCase()}`, h1: t.name, lede: t.short })}
${section(inner, 'tool-section')}
${explainer ? section(`<div class="prose narrow">${explainer}</div>`, 'section-tint') : ''}
${section(`<div class="three-col">${related}</div>`)}
${ctaBand()}`,
  };
}

export function diagnosticPage() {
  const t = T['business-diagnostic'];
  const data = {
    types: diagnostic.types,
    priorities: diagnostic.priorities,
    overrides: diagnostic.overrides,
    solutions: Object.fromEntries(solutions.map((s) => [s.slug, { name: s.name, short: s.short, model: s.model, duration: s.duration, example: s.example, deliverables: s.deliverables.slice(0, 2), services: s.services.map((x) => ({ slug: x, name: svcName(x) })) }])),
    industries: Object.fromEntries(industries.map((i) => [i.slug, i.name])),
  };
  const inner = `<div class="diag" data-diagnostic>
  <script type="application/json" data-diag-data>${JSON.stringify(data).replace(/</g, '\\u003c')}</script>
  <ol class="diag-progress" aria-label="Progress"><li data-step-ind="1" aria-current="step">Business type</li><li data-step-ind="2">Priority</li><li data-step-ind="3">Bottleneck</li><li data-step-ind="4">Recommendation</li></ol>
  <form class="diag-form" novalidate>
    <fieldset data-step="1"><legend><span class="q-num">1 of 3</span> What kind of organisation are you?</legend><div class="opt-grid">${diagnostic.types.map((o) => `<label class="opt"><input type="radio" name="type" value="${o.id}"><span>${esc(o.label)}</span></label>`).join('')}</div></fieldset>
    <fieldset data-step="2" hidden><legend><span class="q-num">2 of 3</span> What is your main priority right now?</legend><div class="opt-grid">${diagnostic.priorities.map((o) => `<label class="opt"><input type="radio" name="priority" value="${o.id}"><span>${esc(o.label)}</span></label>`).join('')}</div><button type="button" class="btn btn-text" data-back>Back</button></fieldset>
    <fieldset data-step="3" hidden><legend><span class="q-num">3 of 3</span> What is getting in the way?</legend><div class="opt-grid" data-bottlenecks></div><button type="button" class="btn btn-text" data-back>Back</button></fieldset>
  </form>
  <div class="diag-result" data-result hidden tabindex="-1" aria-live="polite"></div>
  <noscript><p class="notice">The diagnostic needs JavaScript. You can <a href="/solutions/">browse all solutions</a> or <a href="/contact/">contact us</a> directly.</p></noscript>
</div>`;
  const explainer = `<h2>How the diagnostic works</h2><p>Your three answers are matched against the situations we see most often. The recommendation shows the engagement that usually fits, the capabilities it draws on and an example of what you would receive. It is a starting point for a conversation, not a substitute for one: a short call lets us confirm the scope.</p><p>Your answers stay in your browser. We only learn about them if you choose to send an inquiry afterwards.</p>`;
  return toolShell(t, inner, explainer, relatedLinks('All solutions', solLinks(solutions.filter((s) => s.featured).map((s) => s.slug))) + relatedLinks('Service domains', svcLinks(['finance-accounts', 'business-operations', 'assurance-specialised-advisory'])) + relatedLinks('Other tools', toolLinks(['d2c-order-profitability-calculator', 'working-capital-checklist'])));
}

export function calculatorPage() {
  const t = T['d2c-order-profitability-calculator'];
  const f = (id, label, val, { unit = '₹', min = 0, max = 1000000, step = 1, help = '' } = {}) =>
    `<div class="field"><label for="${id}">${label}</label><div class="input-unit ${unit === '%' ? 'unit-suffix' : ''}"><span class="unit" aria-hidden="true">${unit}</span><input id="${id}" name="${id}" type="number" inputmode="decimal" value="${val}" min="${min}" max="${max}" step="${step}" required aria-describedby="${id}-help ${id}-err"></div><p class="help" id="${id}-help">${help}</p><p class="err" id="${id}-err" hidden></p></div>`;
  const inner = `<div class="calc" data-calculator>
  <form class="calc-form" novalidate aria-label="Order assumptions">
    <fieldset><legend>Order</legend>
      ${f('aov', 'Average order value', 1500, { help: 'Selling price before discount, excluding GST.' })}
      ${f('discount', 'Average discount', 10, { unit: '%', max: 90, step: 0.1, help: 'Coupons and markdowns as a % of order value.' })}
      ${f('cogs', 'Product cost per order', 450, { help: 'Landed cost of the items in an average order.' })}
    </fieldset>
    <fieldset><legend>Fulfilment and fees</legend>
      ${f('shipping', 'Forward shipping and packaging per order', 110, { help: 'Courier charge plus packaging material.' })}
      ${f('feePct', 'Platform and payment fees', 18, { unit: '%', max: 60, step: 0.1, help: 'Marketplace commission and gateway charges as a % of net realisation.' })}
      ${f('feeFixed', 'Fixed fee per order', 0, { help: 'Any flat per-order fee (closing fee, pick-and-pack).' })}
    </fieldset>
    <fieldset><legend>Returns and marketing</legend>
      ${f('returnRate', 'Return and RTO rate', 15, { unit: '%', max: 80, step: 0.1, help: 'Share of shipped orders that come back (customer returns plus return-to-origin).' })}
      ${f('returnCost', 'Cost per returned order', 160, { help: 'Reverse shipping, handling and average write-off for damaged items.' })}
      ${f('cac', 'Marketing cost per order (optional)', 0, { help: 'Ad spend divided by orders. Leave at 0 to see contribution before marketing.' })}
    </fieldset>
  </form>
  <div class="calc-out" aria-live="polite" data-calc-out>
    <p class="eyebrow">Expected contribution per order placed</p>
    <p class="calc-big" data-out="contribution">₹0</p>
    <p class="calc-sub" data-out="margin"></p>
    <table class="breakdown"><caption class="sr-only">Calculation breakdown per order</caption><tbody data-out="rows"></tbody></table>
    <p class="calc-verdict" data-out="verdict"></p>
    <div class="calc-actions"><button type="button" class="btn btn-text" data-reset>Reset example values</button>${arrowLink('/contact/?solution=ecommerce-finance-operations&source=calculator', 'Get order-level profitability for your brand')}</div>
  </div>
</div>`;
  const explainer = `<h2>Assumptions and method</h2>
<ul><li><strong>Net realisation</strong> = order value × (1 − discount).</li><li><strong>Platform fees</strong> = net realisation × fee % + fixed fee. Fees are assumed to be refunded on returned orders; if your platform keeps them, add the retained amount to the cost per return.</li><li><strong>Delivered-order contribution</strong> = net realisation − fees − product cost − forward shipping and packaging.</li><li><strong>Expected contribution per order placed</strong> = (1 − return rate) × (net realisation − fees − product cost) − forward shipping and packaging − return rate × cost per return − marketing cost per order. Product on returned orders is assumed to be restocked; damage write-offs belong in cost per return.</li><li>All amounts exclude GST. Results are estimates for planning, not accounting figures.</li></ul>
<p>Want to understand the logic in more depth? Read <a href="/insights/contribution-per-order-d2c/">Contribution per order: the number every D2C founder should know</a>.</p>`;
  return toolShell(t, inner, explainer, relatedLinks('Related engagement', solLinks(['ecommerce-finance-operations', 'profitability-working-capital'])) + relatedLinks('Related service', svcLinks(['finance-accounts'])) + relatedLinks('Industry', indLinks(['d2c-ecommerce'])));
}

export function wcPage() {
  const t = T['working-capital-checklist'];
  const inner = `<div class="checklist" data-checklist>
  <script type="application/json" data-cl-data>${JSON.stringify(wcChecklist).replace(/</g, '\\u003c')}</script>
  <form class="cl-form" novalidate>${wcChecklist
    .map((g, gi) => `<fieldset class="cl-group"><legend>${esc(g.group)}</legend>${g.items.map((it, ii) => `<div class="cl-item"><p id="q-${gi}-${ii}">${esc(it.q)}</p><div class="seg" role="radiogroup" aria-labelledby="q-${gi}-${ii}"><label><input type="radio" name="q-${gi}-${ii}" value="1"><span>Yes</span></label><label><input type="radio" name="q-${gi}-${ii}" value="0.5"><span>Partly</span></label><label><input type="radio" name="q-${gi}-${ii}" value="0"><span>No</span></label></div></div>`).join('')}</fieldset>`)
    .join('')}
  <div class="cl-submit"><button class="btn btn-primary" type="submit">See my results</button><p class="help" data-cl-msg></p></div></form>
  <div class="cl-result" data-cl-result hidden tabindex="-1" aria-live="polite"></div>
</div>
<div class="ccc" data-ccc>
  <h2>Cash conversion cycle calculator</h2>
  <p>Enter figures from your latest balance sheet and the last 12 months' profit and loss.</p>
  <div class="ccc-grid">
    <div class="field"><label for="c-rev">Annual revenue (₹)</label><input id="c-rev" type="number" min="1" value="120000000" inputmode="decimal"></div>
    <div class="field"><label for="c-cogs">Annual cost of goods sold (₹)</label><input id="c-cogs" type="number" min="1" value="90000000" inputmode="decimal"></div>
    <div class="field"><label for="c-ar">Trade receivables (₹)</label><input id="c-ar" type="number" min="0" value="22000000" inputmode="decimal"></div>
    <div class="field"><label for="c-inv">Inventory (₹)</label><input id="c-inv" type="number" min="0" value="18000000" inputmode="decimal"></div>
    <div class="field"><label for="c-ap">Trade payables (₹)</label><input id="c-ap" type="number" min="0" value="9000000" inputmode="decimal"></div>
  </div>
  <div class="ccc-out" aria-live="polite" data-ccc-out></div>
</div>`;
  const explainer = `<h2>Why working capital matters</h2><p>Working capital is the cash a business needs to fund the gap between paying suppliers and getting paid by customers. The <strong>cash conversion cycle</strong> measures that gap in days: inventory days plus receivable days minus payable days. Every day you take out of the cycle releases cash equal to roughly one day of cost of sales, without borrowing.</p><p>This checklist covers the twelve practices that most influence the cycle in Indian MSMEs. For each gap it suggests a specific action. Treat “Partly” honestly: a practice that depends on one person remembering is only partly in place.</p><p>For a deeper look at inventory, read <a href="/insights/cash-stuck-in-stock-inventory-days/">How much cash is stuck in your stock?</a>, and for cash planning, <a href="/insights/13-week-cash-flow-forecast-guide/">How to build a 13-week cash-flow forecast</a>.</p>`;
  return toolShell(t, inner, explainer, relatedLinks('Related engagement', solLinks(['profitability-working-capital', 'managed-back-office'])) + relatedLinks('Related services', svcLinks(['finance-accounts', 'business-operations'])) + relatedLinks('Industry', indLinks(['manufacturing-distribution'])));
}

export function erpPage() {
  const t = T['erp-readiness-assessment'];
  let n = 0;
  const inner = `<div class="checklist erp" data-erp>
  <script type="application/json" data-erp-data>${JSON.stringify(erpAssessment).replace(/</g, '\\u003c')}</script>
  <form class="cl-form" novalidate>${erpAssessment
    .map((g) => `<fieldset class="cl-group"><legend>${esc(g.dim)}</legend>${g.items.map((q) => { n++; return `<div class="cl-item"><p id="e-${n}">${esc(q)}</p><div class="seg" role="radiogroup" aria-labelledby="e-${n}"><label><input type="radio" name="e-${n}" value="2" data-dim="${esc(g.dim)}"><span>Yes</span></label><label><input type="radio" name="e-${n}" value="1" data-dim="${esc(g.dim)}"><span>Partly</span></label><label><input type="radio" name="e-${n}" value="0" data-dim="${esc(g.dim)}"><span>Not yet</span></label></div></div>`; }).join('')}</fieldset>`)
    .join('')}
  <div class="cl-submit"><button class="btn btn-primary" type="submit">See my readiness</button><p class="help" data-cl-msg></p></div></form>
  <div class="cl-result" data-cl-result hidden tabindex="-1" aria-live="polite"></div>
</div>`;
  const explainer = `<h2>Why readiness comes before software</h2><p>Most ERP problems are not software problems. They come from processes that differ between teams, master data with duplicates and inconsistent codes, approval rules nobody wrote down and reports nobody defined. When these are discovered during implementation, timelines slip and costs rise.</p><p>This assessment scores five dimensions: processes, data, controls, people and reporting. A low score in any one is a reason to pause and prepare, not a reason to abandon the project.</p><h3>Who does what</h3><p>Smarkitals Strategist helps you prepare: process redesign, controls, costing and reporting requirements, and data clean-up plans. When you are ready to implement, <a href="${entities.tech.url}" rel="noopener" target="_blank" data-outbound="smarkitalstech.com">Smarkitals Technologies</a> can lead ERP architecture, configuration and integration.</p>`;
  return toolShell(t, inner, explainer, relatedLinks('Related engagement', solLinks(['process-redesign-erp-readiness'])) + relatedLinks('Related services', svcLinks(['business-operations', 'assurance-specialised-advisory'])) + relatedLinks('Industry', indLinks(['manufacturing-distribution'])));
}

// -------------------------------------------------- CONTACT
export function contact() {
  const opt = (v, l) => `<option value="${v}">${esc(l)}</option>`;
  const body = `
${pageHead({ eyebrow: 'Contact', h1: 'Discuss your business needs', lede: 'Tell us briefly what you are working on. An engagement lead will reply within two working days to arrange a conversation.' })}
<section class="section"><div class="wrap contact-grid">
  <form class="inquiry" id="inquiry" action="${site.inquiryEndpoint}" method="post" novalidate data-inquiry>
    <div class="field"><label for="f-name">Full name <span class="req" aria-hidden="true">*</span></label><input id="f-name" name="name" autocomplete="name" required maxlength="120" aria-describedby="f-name-err"><p class="err" id="f-name-err" hidden></p></div>
    <div class="field"><label for="f-email">Work email <span class="req" aria-hidden="true">*</span></label><input id="f-email" name="email" type="email" autocomplete="email" required maxlength="160" aria-describedby="f-email-err"><p class="err" id="f-email-err" hidden></p></div>
    <div class="field"><label for="f-phone">Phone <span class="opt-label">(optional)</span></label><input id="f-phone" name="phone" type="tel" autocomplete="tel" maxlength="20" aria-describedby="f-phone-err"><p class="err" id="f-phone-err" hidden></p></div>
    <div class="field"><label for="f-org">Organisation <span class="req" aria-hidden="true">*</span></label><input id="f-org" name="organisation" autocomplete="organization" required maxlength="160" aria-describedby="f-org-err"><p class="err" id="f-org-err" hidden></p></div>
    <div class="field field-wide"><label for="f-interest">Service of interest <span class="req" aria-hidden="true">*</span></label>
      <select id="f-interest" name="interest" required aria-describedby="f-interest-err f-route">
        <option value="">Choose one</option>
        <optgroup label="Service domains">${services.map((s) => opt(`service:${s.slug}`, s.name)).join('')}</optgroup>
        <optgroup label="Engagements">${solutions.map((s) => opt(`solution:${s.slug}`, s.name)).join('')}</optgroup>
        <optgroup label="Other">${opt('general:not-sure', 'Not sure yet')}${opt('route:technology', 'Software, SaaS or technology implementation')}${opt('route:foundation', 'Mel Milap Foundation: partnering, volunteering or support')}</optgroup>
      </select><p class="err" id="f-interest-err" hidden></p>
      <div class="route-note" id="f-route" data-route-note aria-live="polite"></div></div>
    <div class="field field-wide"><label for="f-msg">What are you working on? <span class="req" aria-hidden="true">*</span></label><textarea id="f-msg" name="message" rows="5" required minlength="20" maxlength="2000" aria-describedby="f-msg-help f-msg-err"></textarea><p class="help" id="f-msg-help">A few sentences is enough: the situation, what you have tried and any timing.</p><p class="err" id="f-msg-err" hidden></p></div>
    <div class="hp" aria-hidden="true"><label for="f-website">Leave this field empty</label><input id="f-website" name="website" tabindex="-1" autocomplete="off"></div>
    <input type="hidden" name="source" value="">
    <input type="hidden" name="ts" value="">
    ${site.turnstileSiteKey ? `<div class="cf-turnstile" data-sitekey="${site.turnstileSiteKey}"></div><script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>` : ''}
    <div class="field field-wide consent"><label class="check"><input type="checkbox" name="consent" value="yes" required aria-describedby="f-consent-err"><span>I agree that Smarkitals Strategist LLP may contact me about this inquiry, as described in the <a href="/privacy/">privacy policy</a>.</span></label><p class="err" id="f-consent-err" hidden></p></div>
    <div class="field-wide form-actions"><button class="btn btn-primary btn-lg" type="submit" data-submit>Send inquiry</button><p class="form-status" role="status" aria-live="polite" data-status></p></div>
  </form>
  <aside class="contact-aside">
    <div class="contact-block"><h2>Contact details</h2><p><a href="mailto:${site.email}">${site.email}</a></p><p>${site.phones.map((p) => `<a href="tel:${p.tel}">${p.display}</a>`).join('<br>')}</p><address>${esc(site.legalName)}<br>${esc(site.address.street)}, ${esc(site.address.locality)}<br>${esc(site.address.district)}, ${esc(site.address.region)} ${esc(site.address.postalCode)}<br>India</address>${site.bookingUrl ? `<p>${ext(site.bookingUrl, 'Book a call', 'btn btn-ghost', 'booking')}</p>` : ''}</div>
    <div class="contact-block"><h2>Prefer to book a time?</h2><p>Choose a call type, date and time slot and we will confirm by email.</p><p><a class="btn btn-ghost" href="/book/" data-cta="contact-book">Book an appointment</a></p></div>
    <div class="contact-block"><h2>What happens next</h2><ol class="next-steps"><li>We read your note and assign an engagement lead.</li><li>We arrange a 30–45 minute call to understand the situation.</li><li>If there is a fit, we send a written proposal with scope, deliverables, timeline and fees.</li></ol></div>
    <div class="contact-block"><h2>Looking for another Smarkitals entity?</h2><p><strong>Software, SaaS or technology implementation:</strong> ${ext(entities.tech.url, 'Smarkitals Technologies', '', 'smarkitalstech.com')}</p><p><strong>Partnering, volunteering or supporting social impact work:</strong> ${ext(entities.foundation.url, 'Mel Milap Foundation', '', 'melmilapfoundation.com')}</p><p><strong>Group overview:</strong> ${ext(entities.group.url, 'Smarkitals Group', '', 'smarkitalsgroup.com')}</p></div>
  </aside>
</div></section>`;
  return {
    path: '/contact/', type: 'contact', h1: 'Discuss your business needs',
    seo: { title: 'Contact Smarkitals Strategist | Discuss Your Business Needs', description: 'Contact Smarkitals Strategist LLP about business advisory, outsourced finance, operations, HR, internal audit or NPO services. We reply within two working days.', intent: 'Navigational/transactional: ready to contact the firm', phrase: 'contact Smarkitals Strategist', secondary: ['Smarkitals phone number', 'Smarkitals email'] },
    crumbs: [HOME, { name: 'Contact', path: '/contact/' }], ogKey: 'contact', body, scripts: ['/assets/js/form.js'],
    search: { kind: 'Page', keywords: ['contact', 'phone', 'email', 'address', 'call', 'enquiry', 'inquiry', 'get in touch', 'book'] },
  };
}

export function thankYou() {
  return {
    path: '/contact/thank-you/', type: 'utility', h1: 'Thank you. Your inquiry has been received.', robots: 'noindex,follow',
    seo: { title: 'Inquiry received | Smarkitals Strategist', description: 'Your inquiry has been received.', intent: 'Utility (noindex)', phrase: '' },
    crumbs: [HOME, { name: 'Contact', path: '/contact/' }, { name: 'Thank you', path: '/contact/thank-you/' }], ogKey: 'contact', exclude: true,
    body: `${pageHead({ h1: 'Thank you. Your inquiry has been received.', lede: 'An engagement lead will reply within two working days. If your matter is urgent, please call us.' })}${section(`<div class="three-col">${relatedLinks('While you wait', [{ href: '/insights/', label: 'Read our latest insights' }, { href: '/tools/', label: 'Try a free tool' }, { href: '/leadership/', label: 'Meet the leadership' }])}</div>`)}`,
  };
}

export function searchPage() {
  return {
    path: '/search/', type: 'utility', h1: 'Search', robots: 'noindex,follow', exclude: true,
    seo: { title: 'Search | Smarkitals Strategist', description: 'Search services, solutions, industries, insights, tools and leadership.', intent: 'Utility (noindex)', phrase: '' },
    crumbs: [HOME, { name: 'Search', path: '/search/' }], ogKey: 'home',
    body: `${pageHead({ h1: 'Search', lede: 'Search services, solutions, industries, insights, tools and leadership.' })}
<section class="section"><div class="wrap narrow-wrap" data-search-page>
<form class="search-form search-form-page" action="/search/" method="get" role="search"><label class="sr-only" for="search-page-input">Search the site</label>${icon('search')}<input id="search-page-input" name="q" type="search" placeholder="Try “process audit” or “outsourced accounts”" data-search-input><button class="btn btn-primary" type="submit">Search</button></form>
<div class="search-results" data-search-results aria-live="polite"></div>
<noscript><p>Search needs JavaScript. Browse <a href="/services/">services</a>, <a href="/solutions/">solutions</a>, <a href="/industries/">industries</a> or <a href="/insights/">insights</a>.</p></noscript>
</div></section>`,
  };
}

export function notFound() {
  return {
    path: '/404.html', type: 'utility', h1: 'We could not find that page', robots: 'noindex,follow', exclude: true, noCanonical: true,
    seo: { title: 'Page not found | Smarkitals Strategist', description: 'The page you were looking for could not be found.', intent: 'Utility (404)', phrase: '' },
    crumbs: [], ogKey: 'home',
    body: `${pageHead({ eyebrow: 'Error 404', h1: 'We could not find that page', lede: 'The page may have moved when we rebuilt the site. Try searching, or use one of the links below.' })}
<section class="section"><div class="wrap narrow-wrap"><form class="search-form search-form-page" action="/search/" method="get" role="search"><label class="sr-only" for="nf-q">Search the site</label>${icon('search')}<input id="nf-q" name="q" type="search" placeholder="Search services, solutions and insights"><button class="btn btn-primary" type="submit">Search</button></form>
<div class="three-col nf-links">${relatedLinks('Services', [{ href: '/services/', label: 'All services' }, ...svcLinks(['finance-accounts', 'business-operations'])])}${relatedLinks('Popular', [{ href: '/solutions/business-health-check/', label: 'Business Health Check' }, { href: '/tools/', label: 'Free tools' }, { href: '/insights/', label: 'Insights' }])}${relatedLinks('Contact', [{ href: '/contact/', label: 'Get in touch' }, { href: '/about/', label: 'About Strategist' }])}</div></div></section>`,
  };
}

// -------------------------------------------------- POLICIES (DRAFT TEXT: legal review required)
export function privacy() {
  const body = `${pageHead({ eyebrow: 'Policy', h1: 'Privacy policy', lede: `How ${site.legalName} collects, uses and protects personal information.` })}
<section class="section"><div class="wrap narrow-wrap prose">
<p class="small muted">Last updated: [date of approval]. This policy replaces the version published on 31 January 2026.</p>
<h2>1. Who we are</h2><p>${esc(site.legalName)} (“Strategist”, “we”, “us”) provides business advisory, consulting and managed services. Our office is at ${esc(site.address.street)}, ${esc(site.address.locality)}, ${esc(site.address.district)}, ${esc(site.address.region)} ${esc(site.address.postalCode)}, India.</p>
<h2>2. Information we collect</h2><p>When you submit our inquiry form we collect your name, work email, phone number (if provided), organisation, the service you are interested in and your message. When you use the website we may collect technical information such as browser type, pages visited and approximate location, through cookies or similar technologies if analytics is enabled.</p><p>The diagnostic, calculators and checklists on this website run in your browser. We do not receive the answers or figures you enter unless you choose to send them to us.</p>
<h2>3. How we use information</h2><ul><li>To respond to your inquiry and arrange conversations you request</li><li>To prepare proposals and deliver services under an engagement</li><li>To understand, in aggregate, how the website is used so we can improve it</li><li>To meet legal and regulatory obligations</li></ul><p>We do not sell personal information. We do not include names, email addresses, phone numbers or message text in website analytics.</p>
<h2>4. Sharing</h2><p>We share information only with team members working on your inquiry, with service providers who host our website, email and customer records under confidentiality obligations, and where required by law. If your inquiry concerns Smarkitals Technologies or Mel Milap Foundation, we will tell you before forwarding it.</p>
<h2>5. Retention</h2><p>Inquiry information is kept for as long as needed to respond and for a reasonable period afterwards, unless an engagement begins, in which case the engagement letter governs retention.</p>
<h2>6. Security</h2><p>We use reasonable technical and organisational measures to protect personal information. No method of transmission over the internet is completely secure.</p>
<h2>7. Your rights</h2><p>Subject to applicable law, including the Digital Personal Data Protection Act, 2023, you may request access to, correction of or erasure of your personal information, and withdraw consent. Write to us at the address below.</p>
<h2>8. Cookies and advertising measurement</h2><p>We use the Google tag (gtag.js) to measure the effectiveness of our Google Ads campaigns, for example whether a visit from an advertisement leads to an inquiry. Google may set cookies for this purpose. We do not send your name, email address, phone number or message to Google. You can manage advertising personalisation in your Google account settings and block cookies in your browser.</p>
<h2>9. Third-party websites</h2><p>This website links to other websites, including those of Smarkitals Group, Smarkitals Technologies and Mel Milap Foundation. Their privacy practices are governed by their own policies.</p>
<h2>10. Contact</h2><p>Questions or requests: <a href="mailto:${site.email}">${site.email}</a>, or write to ${esc(site.legalName)} at the address above.</p>
</div></section>`;
  return { path: '/privacy/', type: 'policy', h1: 'Privacy policy', seo: { title: 'Privacy Policy | Smarkitals Strategist LLP', description: 'How Smarkitals Strategist LLP collects, uses, shares and protects personal information submitted through this website.', intent: 'Navigational: policy', phrase: 'Smarkitals privacy policy' }, crumbs: [HOME, { name: 'Privacy', path: '/privacy/' }], ogKey: 'home', body, search: { kind: 'Page', keywords: ['privacy', 'data', 'policy', 'cookies'] } };
}

export function terms() {
  const body = `${pageHead({ eyebrow: 'Policy', h1: 'Terms of use', lede: 'The terms that apply when you use this website.' })}
<section class="section"><div class="wrap narrow-wrap prose">
<p class="small muted">Last updated: [date of approval].</p>
<h2>1. About these terms</h2><p>This website is operated by ${esc(site.legalName)}. By using it you agree to these terms.</p>
<h2>2. Information, not advice</h2><p>Articles, tools, calculators and examples on this website are general information. They are not professional advice for your circumstances and do not create a client relationship. Services are provided only under a signed engagement letter.</p>
<h2>3. Illustrative examples</h2><p>Scenarios labelled “Illustrative example” are composites created to explain how an engagement works. They do not describe a specific client.</p>
<h2>4. Tools and calculators</h2><p>Tool results are estimates based on the figures and assumptions you enter. Please verify them before relying on them for decisions.</p>
<h2>5. Professional boundaries</h2><p>Strategist does not provide statutory audit, legal representation or investment advice. Where such services are needed, they are provided by appropriately qualified and registered professionals.</p>
<h2>6. Intellectual property</h2><p>Content on this website belongs to ${esc(site.legalName)} or its licensors. You may share links and quote brief extracts with attribution.</p>
<h2>7. Links</h2><p>We are not responsible for the content of external websites, including those of other Smarkitals Group entities, which are operated under their own terms.</p>
<h2>8. Liability</h2><p>To the extent permitted by law, we are not liable for loss arising from use of this website or reliance on its content.</p>
<h2>9. Governing law</h2><p>These terms are governed by the laws of India. Courts at [jurisdiction to be confirmed] have jurisdiction.</p>
<h2>10. Contact</h2><p><a href="mailto:${site.email}">${site.email}</a></p>
</div></section>`;
  return { path: '/terms/', type: 'policy', h1: 'Terms of use', seo: { title: 'Terms of Use | Smarkitals Strategist LLP', description: 'Terms that apply to your use of the Smarkitals Strategist LLP website, its articles, tools and calculators.', intent: 'Navigational: policy', phrase: 'Smarkitals terms of use' }, crumbs: [HOME, { name: 'Terms', path: '/terms/' }], ogKey: 'home', body, search: { kind: 'Page', keywords: ['terms', 'conditions', 'legal'] } };
}


// -------------------------------------------------- BOOK AN APPOINTMENT
export const BOOKING = {
  meetings: [
    { id: 'intro-30', label: 'Introductory call', length: '30 minutes', text: 'A first conversation to understand your situation and whether we are the right fit.' },
    { id: 'discovery-45', label: 'Discovery session', length: '45 minutes', text: 'A structured discussion of a specific problem with an engagement lead, so we can propose a scope.' },
    { id: 'proposal-60', label: 'Proposal walkthrough', length: '60 minutes', text: 'For clients who have received a proposal and want to review scope, deliverables and timelines.' },
  ],
  modes: [
    { id: 'video', label: 'Video call' },
    { id: 'phone', label: 'Phone call' },
    { id: 'in-person', label: 'In person' },
  ],
  slots: ['10:00–11:00', '11:30–12:30', '14:00–15:00', '15:30–16:30', '17:00–18:00'],
};

export function book() {
  const opt = (v, l) => `<option value="${v}">${esc(l)}</option>`;
  const body = `
${pageHead({ eyebrow: 'Book an appointment', h1: 'Book a consultation with an engagement lead', lede: 'Choose the type of conversation, how you would like to meet and a time that suits you. We confirm every appointment by email within one working day.' })}
<section class="section"><div class="wrap book-grid">
  <form class="inquiry booking" id="booking" action="${site.inquiryEndpoint}" method="post" novalidate data-inquiry data-kind="booking">
    <input type="hidden" name="kind" value="booking">
    <fieldset class="field-wide book-step"><legend><span class="q-num">Step 1</span> What would you like to discuss?</legend>
      <div class="opt-grid opt-grid-3">${BOOKING.meetings.map((m, i) => `<label class="opt opt-card"><input type="radio" name="meeting" value="${m.id}"${i === 0 ? ' checked' : ''}><span><strong>${esc(m.label)}</strong><em>${esc(m.length)}</em><small>${esc(m.text)}</small></span></label>`).join('')}</div>
      <div class="field"><label for="f-interest">Topic <span class="req" aria-hidden="true">*</span></label>
      <select id="f-interest" name="interest" required aria-describedby="f-interest-err f-route">
        <option value="">Choose one</option>
        <optgroup label="Service domains">${services.map((s) => opt(`service:${s.slug}`, s.name)).join('')}</optgroup>
        <optgroup label="Engagements">${solutions.map((s) => opt(`solution:${s.slug}`, s.name)).join('')}</optgroup>
        <optgroup label="Other">${opt('general:not-sure', 'Not sure yet')}${opt('route:technology', 'Software, SaaS or technology implementation')}${opt('route:foundation', 'Mel Milap Foundation: partnering, volunteering or support')}</optgroup>
      </select><p class="err" id="f-interest-err" hidden></p><div class="route-note" id="f-route" data-route-note aria-live="polite"></div></div>
    </fieldset>
    <fieldset class="field-wide book-step"><legend><span class="q-num">Step 2</span> How and when?</legend>
      <div class="seg seg-wide" role="radiogroup" aria-label="Meeting mode">${BOOKING.modes.map((m, i) => `<label><input type="radio" name="mode" value="${m.id}"${i === 0 ? ' checked' : ''}><span>${esc(m.label)}</span></label>`).join('')}</div>
      <div class="book-when">
        <div class="field"><label for="f-date">Preferred date <span class="req" aria-hidden="true">*</span></label><input id="f-date" name="date" type="date" required aria-describedby="f-date-help f-date-err" data-booking-date><p class="help" id="f-date-help">Monday to Saturday, up to six weeks ahead.</p><p class="err" id="f-date-err" hidden></p></div>
        <div class="field"><span class="label" id="f-slot-label">Preferred time (IST) <span class="req" aria-hidden="true">*</span></span><div class="slot-grid" role="radiogroup" aria-labelledby="f-slot-label" aria-describedby="f-slot-err">${BOOKING.slots.map((t, i) => `<label class="slot"><input type="radio" name="slot" value="${t}"><span>${t}</span></label>`).join('')}</div><p class="err" id="f-slot-err" hidden></p></div>
      </div>
      <div class="field"><label for="f-alt">Alternative times <span class="opt-label">(optional)</span></label><input id="f-alt" name="alternative" maxlength="200" placeholder="For example: any weekday morning next week"></div>
    </fieldset>
    <fieldset class="field-wide book-step"><legend><span class="q-num">Step 3</span> Your details</legend>
      <div class="book-details">
        <div class="field"><label for="f-name">Full name <span class="req" aria-hidden="true">*</span></label><input id="f-name" name="name" autocomplete="name" required maxlength="120" aria-describedby="f-name-err"><p class="err" id="f-name-err" hidden></p></div>
        <div class="field"><label for="f-email">Work email <span class="req" aria-hidden="true">*</span></label><input id="f-email" name="email" type="email" autocomplete="email" required maxlength="160" aria-describedby="f-email-err"><p class="err" id="f-email-err" hidden></p></div>
        <div class="field"><label for="f-phone">Phone <span class="opt-label">(required for phone calls)</span></label><input id="f-phone" name="phone" type="tel" autocomplete="tel" maxlength="20" aria-describedby="f-phone-err"><p class="err" id="f-phone-err" hidden></p></div>
        <div class="field"><label for="f-org">Organisation <span class="req" aria-hidden="true">*</span></label><input id="f-org" name="organisation" autocomplete="organization" required maxlength="160" aria-describedby="f-org-err"><p class="err" id="f-org-err" hidden></p></div>
      </div>
      <div class="field"><label for="f-msg">What would you like to cover? <span class="req" aria-hidden="true">*</span></label><textarea id="f-msg" name="message" rows="4" required minlength="20" maxlength="2000" aria-describedby="f-msg-err"></textarea><p class="err" id="f-msg-err" hidden></p></div>
    </fieldset>
    <div class="hp" aria-hidden="true"><label for="f-website">Leave this field empty</label><input id="f-website" name="website" tabindex="-1" autocomplete="off"></div>
    <input type="hidden" name="source" value=""><input type="hidden" name="ts" value="">
    ${site.turnstileSiteKey ? `<div class="cf-turnstile" data-sitekey="${site.turnstileSiteKey}"></div><script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>` : ''}
    <div class="field field-wide consent"><label class="check"><input type="checkbox" name="consent" value="yes" required aria-describedby="f-consent-err"><span>I agree that Smarkitals Strategist LLP may contact me to confirm this appointment, as described in the <a href="/privacy/">privacy policy</a>.</span></label><p class="err" id="f-consent-err" hidden></p></div>
    <div class="field-wide form-actions"><button class="btn btn-primary btn-lg" type="submit" data-submit>Request appointment</button><p class="form-status" role="status" aria-live="polite" data-status></p></div>
  </form>
  <aside class="contact-aside">
    ${site.bookingUrl ? `<div class="contact-block"><h2>Prefer to pick a live slot?</h2><p>See real-time availability and book instantly in our scheduling calendar.</p><p>${ext(site.bookingUrl, 'Open the booking calendar', 'btn btn-ghost', 'booking')}</p></div>` : ''}
    <div class="contact-block"><h2>How booking works</h2><ol class="next-steps"><li>Send your preferred date and time.</li><li>We confirm the slot, or offer the nearest alternative, by email within one working day.</li><li>You receive a calendar invitation with the video link, dial-in or meeting details.</li></ol></div>
    <div class="contact-block"><h2>Before the call</h2><p>No preparation is required. If it is convenient, have your latest monthly figures or the document you want to discuss to hand.</p><p>Initial conversations are free and carry no obligation.</p></div>
    <div class="contact-block"><h2>Office hours</h2><p>Monday to Saturday, 10:00 to 18:00 IST</p><p><a href="mailto:${site.email}">${site.email}</a><br>${site.phones.map((p) => `<a href="tel:${p.tel}">${p.display}</a>`).join('<br>')}</p></div>
  </aside>
</div></section>`;
  return {
    path: '/book/', type: 'contact', h1: 'Book a consultation with an engagement lead',
    seo: { title: 'Book a Consultation | Smarkitals Strategist', description: 'Request a free introductory call, discovery session or proposal walkthrough with a Smarkitals Strategist engagement lead, by video, phone or in person.', intent: 'Transactional: ready to schedule a consultation', phrase: 'book a business consultation', secondary: ['business consultant appointment', 'schedule a call with a consultant'] },
    crumbs: [HOME, { name: 'Contact', path: '/contact/' }, { name: 'Book an appointment', path: '/book/' }], ogKey: 'book', body, scripts: ['/assets/js/form.js'],
    search: { kind: 'Page', keywords: ['book', 'booking', 'appointment', 'schedule', 'meeting', 'call', 'consultation', 'book a call', 'calendar'] },
  };
}

export const allPages = () => [
  home(), about(), leadership(), servicesIndex(), ...services.map(servicePage), solutionsIndex(), ...solutions.map(solutionPage),
  industriesIndex(), ...industries.map(industryPage), insightsIndex(), ...posts.map(insightPage), toolsIndex(), diagnosticPage(), calculatorPage(), wcPage(), erpPage(),
  contact(), book(), thankYou(), searchPage(), privacy(), terms(), notFound(),
];
