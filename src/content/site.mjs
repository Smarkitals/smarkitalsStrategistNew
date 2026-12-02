// Global site configuration. Every value here is editable without touching templates.
// Items marked CONFIRM are carried forward from the current site and must be re-approved before launch.
export const site = {
  origin: 'https://smarkitals.in', // canonical host: HTTPS, apex, trailing-slash URLs
  name: 'Smarkitals Strategist',
  legalName: 'Smarkitals Strategist LLP',
  tagline: 'Business advisory and managed operations for growing companies.',
  locale: 'en_IN',
  email: 'info@smarkitals.in', // CONFIRM: privacy policy on the old site used info@smarkitals.com
  phones: [
    { display: '+91 98918 94129', tel: '+919891894129' }, // CONFIRM
    { display: '+91 76782 55626', tel: '+917678255626' }, // CONFIRM
  ],
  whatsapp: '', // CONFIRM: old contact page used wa.me/919310624966; left blank until approved
  address: {
    street: 'Unit A-908, Royal Garden, Shalimar City',
    locality: 'Ghaziabad',
    region: 'Uttar Pradesh',
    postalCode: '201005',
    country: 'IN',
  }, // CONFIRM
  linkedin: 'https://www.linkedin.com/company/smarkitals-strategist-llp/',
  bookingUrl: '', // Add an approved scheduling link (e.g. Calendly / Zoho Bookings) to show "Book a call"
  inquiryEndpoint: '/api/inquiry',
  turnstileSiteKey: process.env.TURNSTILE_SITE_KEY || '', // optional Cloudflare Turnstile
  gaId: process.env.GA_ID || '', // optional GA4 measurement ID; no analytics script ships without it
  gscVerification: process.env.GSC_VERIFICATION || '', // optional Search Console HTML-tag token
  defaultOgImage: '/assets/og/default.png',
  logo: '/assets/brand/logo.png', // approved logo; master in brand-source/
};

// Sister entities. Strategist owns advisory content; link out for everything else.
export const entities = {
  group: {
    name: 'Smarkitals Group',
    url: 'https://smarkitalsgroup.com/',
    role: 'The umbrella group: company overview, group story and cross-group capabilities.',
  },
  tech: {
    name: 'Smarkitals Technologies India Pvt. Ltd.',
    short: 'Smarkitals Technologies',
    url: 'https://smarkitalstech.com/',
    role: 'SaaS, software development, technology implementation and digital product delivery.',
  },
  foundation: {
    name: 'Mel Milap Foundation',
    url: 'https://www.melmilapfoundation.com/',
    role: 'The social impact initiative of Smarkitals Group: its own programmes, volunteering and ways to support its work.',
  },
};
