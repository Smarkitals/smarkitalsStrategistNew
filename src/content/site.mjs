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
    { display: '+91 97739 46072', tel: '+919773946072' }, // updated 2 December 2026
  ],
  whatsapp: '',
  address: {
    street: 'H-209, Sector 63',
    locality: 'Noida',
    district: 'Gautam Buddha Nagar',
    region: 'Uttar Pradesh',
    postalCode: '201301',
    country: 'IN',
  }, // updated 2 December 2026
  linkedin: 'https://www.linkedin.com/company/smarkitals-strategist-llp/',
  bookingUrl: '', // Add an approved scheduling link (e.g. Calendly / Zoho Bookings) to show "Book a call"
  inquiryEndpoint: '/api/inquiry',
  turnstileSiteKey: process.env.TURNSTILE_SITE_KEY || '', // optional Cloudflare Turnstile
  gaId: process.env.GA_ID || '', // optional GA4 measurement ID
  googleAdsId: process.env.GOOGLE_ADS_ID ?? 'AW-11405559033', // Google Ads tag carried over from the previous site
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
