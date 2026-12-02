// Interactive tools. Logic lives in src/assets/js/tools.js; data below is embedded as JSON on each page.
export const tools = [
  {
    slug: 'business-diagnostic',
    name: 'Guided Business Diagnostic',
    kind: 'Diagnostic',
    short: 'Answer three questions and see the engagement, capabilities and example deliverable that fit your situation.',
    seo: {
      title: 'Business Diagnostic: Find the Right Engagement | Smarkitals',
      description: 'Answer three quick questions about your business type, priority and bottleneck to see a recommended engagement and an example deliverable. No email needed.',
      intent: 'Navigational/commercial: visitor unsure which service fits their problem',
      phrase: 'business diagnostic tool',
      secondary: ['which consulting service do I need'],
    },
    keywords: ['diagnostic', 'quiz', 'assessment', 'which service', 'recommend', 'where to start', 'help me choose'],
  },
  {
    slug: 'd2c-order-profitability-calculator',
    name: 'D2C Order Profitability Calculator',
    kind: 'Calculator',
    short: 'Estimate contribution per order after discount, product cost, shipping, platform fees and returns.',
    seo: {
      title: 'E-commerce Order Profitability Calculator | Smarkitals',
      description: 'Free D2C calculator: estimate contribution per order after discount, product cost, shipping, platform fees and expected returns. See the full breakdown, no sign-up.',
      intent: 'Transactional/tool: D2C founder wanting to calculate per-order margin',
      phrase: 'e-commerce order profitability calculator',
      secondary: ['contribution per order calculator', 'D2C unit economics calculator'],
    },
    keywords: ['calculator', 'order profitability', 'contribution per order', 'd2c', 'ecommerce', 'unit economics', 'margin calculator', 'returns'],
  },
  {
    slug: 'working-capital-checklist',
    name: 'Working Capital Checklist',
    kind: 'Checklist',
    short: 'Twelve practices across receivables, inventory, payables and cash planning, with actions for every gap.',
    seo: {
      title: 'Working Capital Checklist & CCC Calculator | Smarkitals',
      description: 'A 12-point working capital checklist for MSMEs: receivables, inventory, payables and cash planning, plus a cash conversion cycle calculator.',
      intent: 'Informational/tool: owner or finance lead assessing working capital practices',
      phrase: 'working capital checklist',
      secondary: ['cash conversion cycle calculator', 'working capital management checklist'],
    },
    keywords: ['working capital', 'checklist', 'cash conversion cycle', 'receivable days', 'inventory days', 'payable days', 'cash stuck in stock', 'debtors', 'collections'],
  },
  {
    slug: 'erp-readiness-assessment',
    name: 'ERP Readiness Assessment',
    kind: 'Assessment',
    short: 'Twelve questions across processes, data, controls, people and reporting to see how ready you are for ERP.',
    seo: {
      title: 'ERP Readiness Assessment | Smarkitals Strategist',
      description: 'Check your readiness for ERP in five minutes: score your processes, master data, controls, people and reporting, and see the gaps to close before implementation.',
      intent: 'Informational/tool: business evaluating whether it is ready to implement ERP',
      phrase: 'ERP readiness assessment',
      secondary: ['ERP readiness checklist', 'are we ready for ERP'],
    },
    keywords: ['erp', 'erp readiness', 'readiness', 'assessment', 'software', 'implementation', 'sap', 'odoo', 'process'],
  },
];

export const toolBySlug = Object.fromEntries(tools.map((t) => [t.slug, t]));

// ---------- Diagnostic rules ----------
export const diagnostic = {
  types: [
    { id: 'mfg', label: 'Manufacturer or distributor', industry: 'manufacturing-distribution' },
    { id: 'd2c', label: 'D2C or e-commerce brand', industry: 'd2c-ecommerce' },
    { id: 'family', label: 'Family-run business', industry: 'family-businesses' },
    { id: 'services', label: 'Services or professional firm', industry: 'founder-led-services' },
    { id: 'new', label: 'New venture or planned expansion', industry: null },
    { id: 'npo', label: 'Nonprofit or CSR team', industry: 'nonprofits-csr' },
  ],
  priorities: [
    { id: 'cash', label: 'Improve cash flow and margins', bottlenecks: [
      { id: 'stock', label: 'Cash tied up in stock', solution: 'profitability-working-capital' },
      { id: 'debtors', label: 'Customers pay late', solution: 'profitability-working-capital' },
      { id: 'margin', label: 'Unclear product or customer margins', solution: 'profitability-working-capital' },
      { id: 'visibility', label: 'No reliable monthly numbers', solution: 'managed-back-office' },
    ] },
    { id: 'launch', label: 'Start or expand a business', bottlenecks: [
      { id: 'feasible', label: 'Not sure the numbers work', solution: 'business-launch-desk' },
      { id: 'setup', label: 'Structure, registrations and set-up', solution: 'business-launch-desk' },
      { id: 'gtm', label: 'Finding the first customers', solution: 'business-launch-desk' },
    ] },
    { id: 'team', label: 'Build a team', bottlenecks: [
      { id: 'roles', label: 'Roles and responsibilities are unclear', solution: 'family-business-professionalisation' },
      { id: 'hiring', label: 'Hiring the right people', solution: 'fractional-coo-founders-office' },
      { id: 'hrops', label: 'HR admin and payroll take too much time', solution: 'managed-back-office' },
    ] },
    { id: 'ops', label: 'Improve day-to-day operations', bottlenecks: [
      { id: 'founder', label: 'Everything waits for the founder', solution: 'fractional-coo-founders-office' },
      { id: 'process', label: 'Processes are undocumented or inconsistent', solution: 'process-redesign-erp-readiness' },
      { id: 'erp', label: 'Planning a new ERP or software', solution: 'process-redesign-erp-readiness' },
      { id: 'backoffice', label: 'Back-office work keeps falling behind', solution: 'managed-back-office' },
    ] },
    { id: 'controls', label: 'Strengthen controls', bottlenecks: [
      { id: 'leakage', label: 'Suspected leakage or stock variances', solution: 'business-health-check' },
      { id: 'audit', label: 'Repeat audit observations', solution: 'business-health-check' },
      { id: 'investor', label: 'Preparing for investors or lenders', solution: 'business-health-check' },
    ] },
    { id: 'social', label: 'Run a nonprofit or CSR programme', bottlenecks: [
      { id: 'reporting', label: 'Donor or committee reporting', solution: 'csr-programme-management' },
      { id: 'partners', label: 'Selecting and monitoring partners', solution: 'csr-programme-management' },
      { id: 'governance', label: 'Governance and policies', solution: 'csr-programme-management' },
    ] },
  ],
  // Business-type overrides applied after the bottleneck rule: [type, priority] -> solution
  overrides: [
    { type: 'd2c', priority: 'cash', solution: 'ecommerce-finance-operations' },
    { type: 'family', priority: 'team', solution: 'family-business-professionalisation' },
    { type: 'family', priority: 'ops', bottleneck: 'founder', solution: 'family-business-professionalisation' },
    { type: 'npo', priority: 'cash', solution: 'csr-programme-management' },
  ],
};

// ---------- Working capital checklist ----------
export const wcChecklist = [
  { group: 'Receivables', items: [
    { q: 'We review a receivables ageing report at least every week.', action: 'Set up a weekly ageing review with the person responsible for collections and record the next action for each overdue invoice.' },
    { q: 'Every customer has an approved credit limit and credit period.', action: 'Define credit limits by customer category and block new dispatches when a customer exceeds them, with an approval route for exceptions.' },
    { q: 'Invoices are raised within two working days of delivery.', action: 'Measure the gap between delivery and invoice and set a billing cut-off; late invoices delay every rupee that follows.' },
  ] },
  { group: 'Inventory', items: [
    { q: 'We know our inventory days and track them monthly.', action: 'Calculate inventory days each month: closing stock ÷ cost of goods sold for the last 90 days × 90.' },
    { q: 'We review stock ageing and act on items not moved for 180 days.', action: 'Produce an ageing report by last movement date and decide, item by item, whether to return, liquidate, bundle or write down.' },
    { q: 'Reorder levels are based on actual consumption and lead times.', action: 'Reset reorder levels for your top 100 SKUs using average weekly usage and supplier lead time.' },
  ] },
  { group: 'Payables and procurement', items: [
    { q: 'Supplier credit terms are agreed in writing and paid on due date, not earlier.', action: 'Record agreed terms in your accounting software and run payments on fixed weekly cycles by due date.' },
    { q: 'Large purchases and schemes are approved against a stock and cash view.', action: 'Require purchase approvals above a threshold to show current stock, ageing and the cash forecast.' },
    { q: 'We compare purchase prices and terms across suppliers at least annually.', action: 'Run an annual supplier review for your top categories covering price, terms, quality and reliability.' },
  ] },
  { group: 'Cash planning', items: [
    { q: 'We maintain a weekly cash-flow forecast for at least the next 8–13 weeks.', action: 'Build a 13-week cash-flow forecast and refresh it every week with actuals.' },
    { q: 'We know our cash conversion cycle and its trend.', action: 'Track inventory days + receivable days − payable days monthly; use the calculator on this page to start.' },
    { q: 'Bank limits, stock statements and covenants are tracked with due dates.', action: 'Add every lender obligation to your compliance calendar with an owner and a reminder.' },
  ] },
];

// ---------- ERP readiness ----------
export const erpAssessment = [
  { dim: 'Processes', items: [
    'Core processes (order-to-cash, procure-to-pay, inventory) are documented.',
    'Branches, plants or teams follow the same process for the same task.',
    'Approval rules and limits are defined in writing.',
  ] },
  { dim: 'Data', items: [
    'Item, customer and vendor masters are clean, with no duplicates.',
    'Units of measure, item codes and categories follow a consistent structure.',
  ] },
  { dim: 'Controls', items: [
    'Stock is counted regularly and variances are investigated.',
    'Duties such as ordering, receiving and paying are separated.',
  ] },
  { dim: 'People', items: [
    'A senior leader will own the ERP project and has time for it.',
    'Each process has a named owner who can make design decisions.',
  ] },
  { dim: 'Reporting', items: [
    'We have defined the management reports we need from the ERP.',
    'Product costing method and cost centres are agreed.',
    'We know which current spreadsheets the ERP must replace.',
  ] },
];
