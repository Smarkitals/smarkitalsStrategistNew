# Audit of the current smarkitals.in (2 December 2026)

Method: public crawl of the homepage, its navigation and footer links, plus raw `<head>` fetches with curl. **No Search Console, analytics or backlink data was available.** Get access before launch to confirm which URLs carry impressions, clicks, links or inquiries (see "Still needed" below).

## Hosts and technical state

| Check | Finding |
|---|---|
| Canonical host today | `https://www.smarkitals.in` (apex 308 → www; http 308 → https) |
| New canonical host | `https://smarkitals.in/` (apex, trailing-slash URLs), as specified. **This is a host change.** Every www URL must 301 to apex in one hop (configured in `vercel.json`). |
| Platform | Next.js on Vercel (`/_next/image`, 308 redirects) |
| sitemap.xml | 404: none exists |
| robots.txt | 404: none exists |
| Canonical tags | None found on any page |
| 404 handling | Real 404 with `noindex` |
| Downloadable files | None found |
| Forms | `/contact`: Full Name*, Email*, Phone*, Message, with consent text. Its submit endpoint is not visible in the HTML (client-side). |

## Public URL inventory

| URL | Title | Meta description (abridged) | H1 | New URL |
|---|---|---|---|---|
| `/` | Business & Financial Strategy Consulting \| MSME & Corporate Advisory \| Smarkitals Strategist LLP | Financial advisory, business strategy consulting, risk management… | Strategic Financial Advisory for Growth-Focused Businesses | `/` |
| `/about` | About Us - Smarkitals Strategist LLP | Financial and management consulting firm under the Smarkitals Group of Companies… | About Smarkitals Strategist LLP | `/about/` (leadership moves to `/leadership/`) |
| `/services` | Services - Smarkitals Strategist LLP | Company incorporation, GST and tax advisory, licensing, accounting outsourcing, internal audits, SOP design… | Our Services | `/services/` |
| `/why-choose-us` | Why Choose Us - Smarkitals Strategist LLP | Why Smarkitals Strategist LLP is trusted by entrepreneurs… | Why Choose Smarkitals Strategist | `/about/` (engagement models at `#how-we-work`) |
| `/contact` | Financial & Business Advisory for MSMEs \| Smarkitals Strategist LLP | Professional financial, compliance and business consulting support… | GST, ITR & Business Advisory for MSMEs | `/contact/` |
| `/privacy-policy` | Privacy Policy \| Smarkitals | How we collect, use, store and protect your information | Privacy Policy | `/privacy/` |

No URL was retired: every old page has a direct replacement. See `url-migration-map.csv` for each one-hop redirect, including the www and apex variants.

## Old services and where they now live

| Old service | New home |
|---|---|
| Business & Financial Advisory / Financial Strategy & Planning | Finance & Accounts; Profitability & Working Capital |
| Corporate Strategy & Performance Consulting | Business Strategy; Fractional COO & Founder's Office |
| Risk, Audit & Governance / Risk & Governance Advisory | Assurance & Specialised Advisory |
| Policy & Regulatory Affairs | Taxation & Business Structuring (compliance). **Confirm whether a broader regulatory practice is intended.** |
| Startup & SME / MSME Advisory | Business Launch Desk; Business Strategy |
| GST, ITR (contact page H1) | Taxation & Business Structuring |

## Content carried forward, and content intentionally not carried forward

Carried forward, subject to confirmation in `CONTENT-APPROVALS.md`: the legal name, the address, `info@smarkitals.in`, the two footer phone numbers, the LinkedIn company page, the leaders' names and prior employers, and "35+ years" (attributed to Manish Kulshrestha only).

Not carried forward until evidence is supplied:
- The statistics "500+ Clients Served", "50+ Expert Team Members" and "98% Client Satisfaction".
- Superlatives such as "India's Trusted…", "a leading…", "world-class…" and "countless businesses".
- The three anonymised "Impact Snapshots". They have been replaced by scenarios clearly labelled *Illustrative example*. Real case studies can be added once approved.

## Inconsistencies found

1. Email: the footer uses `info@smarkitals.in`; the privacy policy uses `info@smarkitals.com`.
2. Phones: the footer uses +91-9891894129 and +91-7678255626; the contact page's Call and WhatsApp buttons use 9310624966.
3. Copyright says 2025, while the privacy policy was updated on 31 January 2026.
4. Sanket Kulshrestha's title on the current site is "Co-Founder & Managing Partner"; Manish Kulshrestha's is "Group Founder & Chief Strategist – Smarkitals Group | Partner – Smarkitals Strategist LLP". The brief asks for a "Founder Emeritus" profile.

## Still needed (cannot be done without access)

- Search Console: a 16-month Performance export by page and query, and the Links report. These confirm which URLs and queries to protect.
- Analytics: landing pages and conversions from the last 12 months.
- The current form's destination (the inbox or CRM it posts to), so the new endpoint routes to the same place.
- Backlinks to any URL not linked from the navigation, such as old campaign pages. Add any that turn up to `src/content/redirects.mjs`.
