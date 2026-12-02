// Old-to-new URL map. Audited 2026-12-02 from https://www.smarkitals.in (current canonical host is www;
// the apex 308-redirects to www). No sitemap.xml or robots.txt existed; six URLs were linked publicly.
// Each old path redirects in ONE hop, from both hosts, with HTTP 301, to its closest new equivalent.
export const legacy = [
  { old: '/', title: 'Business & Financial Strategy Consulting | MSME & Corporate Advisory | Smarkitals Strategist LLP', h1: 'Strategic Financial Advisory for Growth-Focused Businesses', to: '/', action: 'keep (host change only)', note: 'www → apex' },
  { old: '/about', title: 'About Us - Smarkitals Strategist LLP', h1: 'About Smarkitals Strategist LLP', to: '/about/', action: '301', note: 'Leadership content moves to /leadership/' },
  { old: '/services', title: 'Services - Smarkitals Strategist LLP', h1: 'Our Services', to: '/services/', action: '301', note: 'Five old service areas map into nine domains' },
  { old: '/why-choose-us', title: 'Why Choose Us - Smarkitals Strategist LLP', h1: 'Why Choose Smarkitals Strategist', to: '/about/', action: '301', note: 'Differentiators and engagement models now on /about/ (#how-we-work). Statistics (500+ clients, 98%) not carried forward pending evidence.' },
  { old: '/contact', title: 'Financial & Business Advisory for MSMEs | Smarkitals Strategist LLP', h1: 'GST, ITR & Business Advisory for MSMEs', to: '/contact/', action: '301', note: 'Old form fields carried forward plus organisation and service' },
  { old: '/privacy-policy', title: 'Privacy Policy | Smarkitals', h1: 'Privacy Policy', to: '/privacy/', action: '301', note: 'Policy text needs legal review before launch' },
];

// Defensive redirects for likely-shared variants (no evidence of traffic; cheap to keep).
export const extraRedirects = [
  { old: '/index.html', to: '/' },
  { old: '/home', to: '/' },
  { old: '/about-us', to: '/about/' },
  { old: '/contact-us', to: '/contact/' },
  { old: '/privacy-policy/', to: '/privacy/' },
  { old: '/terms-and-conditions', to: '/terms/' },
  { old: '/team', to: '/leadership/' },
  { old: '/blog', to: '/insights/' },
];
