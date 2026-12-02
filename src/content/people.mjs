// Leadership records. status: 'published' | 'draft'. Only published records are built.
// Portraits: drop an approved image at src/assets/img/leadership/<slug>.jpg (min 800x1000, 4:5)
// and the build uses it automatically; otherwise a monogram placeholder renders.
export const people = [
  {
    slug: 'sanket-kulshrestha',
    status: 'published',
    name: 'Sanket Kulshrestha',
    title: 'Co-Founder & Managing Partner', // CONFIRM: carried forward from current smarkitals.in
    entity: 'Smarkitals Strategist LLP',
    otherRoles: ['Founder & CEO, Smarkitals Technologies India Pvt. Ltd.'],
    featured: true,
    focus: ['Business advisory', 'Operations and execution', 'Founder\'s Office', 'Process and ERP readiness'],
    summary: 'Leads Strategist\'s advisory and managed operations practice, with a focus on turning plans into working processes, teams and reporting.',
    bio: [
      'Sanket Kulshrestha is Co-Founder and Managing Partner of Smarkitals Strategist LLP. He leads the firm\'s client engagements across business advisory, operations and managed services, and is responsible for how Strategist diagnoses problems, designs solutions and stays with clients through implementation.',
      'His work centres on execution: operating reviews that produce decisions, processes that people actually follow, and management reporting that founders use every week. He works closely with founders and family business owners on Founder\'s Office and fractional COO engagements, and on process redesign ahead of technology change.',
      'Before founding Smarkitals, Sanket worked with organisations including Samvardhana Motherson Group, Reliance Brands Ltd. and Deloitte. He is also Founder & CEO of Smarkitals Technologies India Pvt. Ltd., which allows Strategist clients to bring process and technology work together when an engagement needs both.',
    ],
    services: ['business-operations', 'business-strategy', 'finance-accounts', 'marketing-sales'],
    linkedin: '', // CONFIRM: add approved personal LinkedIn URL
  },
  {
    slug: 'manish-kulshrestha',
    status: 'published', // CONFIRM: publish only if the Founder Emeritus profile is approved for this site
    name: 'Manish Kulshrestha',
    title: 'Founder Emeritus', // CONFIRM: current site shows "Group Founder & Chief Strategist – Smarkitals Group | Partner – Smarkitals Strategist LLP"
    entity: 'Smarkitals Group',
    otherRoles: [],
    featured: false,
    focus: ['Corporate strategy', 'Finance and governance', 'Mentoring leadership teams'],
    summary: 'Founded the Smarkitals Group and shaped its advisory approach, drawing on more than 35 years in finance and general management.',
    bio: [
      'Manish Kulshrestha founded the Smarkitals Group and shaped the practical, finance-led approach to advisory that Strategist follows today.',
      'His career spans more than 35 years in finance, strategy and general management, including roles with Apeejay Stya Group, Ananta Raj Industries, Aggarwal Packers & Movers and Fusion Buildtech. As Founder Emeritus he remains a source of counsel for the leadership team.',
    ],
    services: ['business-strategy', 'assurance-specialised-advisory'],
    linkedin: '',
  },
  // Practice leads: add records here with status 'draft' until name, title, portrait and bio are approved.
  {
    slug: 'practice-lead-finance',
    status: 'draft',
    name: '[Name pending]',
    title: 'Practice Lead, Finance & Accounts',
    entity: 'Smarkitals Strategist LLP',
    summary: 'Placeholder for the approved Finance & Accounts practice lead.',
    bio: [],
    services: ['finance-accounts'],
  },
];

export const personBySlug = Object.fromEntries(people.map((p) => [p.slug, p]));
