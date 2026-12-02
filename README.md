# smarkitals.in: Smarkitals Strategist LLP website

A statically generated website for Smarkitals Strategist LLP. Every public page is pre-rendered HTML, with its content, navigation and links already in the initial response. There are no runtime dependencies and no npm packages. Node 18 or later is enough.

| Item | Where |
|---|---|
| Page copy and content model | `src/content/*.mjs` |
| Templates | `src/lib/layout.mjs`, `src/lib/pages.mjs`, `src/lib/ui.mjs` |
| Styles and scripts | `src/assets/css/site.css`, `src/assets/js/{site,tools,form}.js` |
| Inquiry endpoint | `api/inquiry.js` (Vercel serverless function) |
| Metadata inventory and keyword map | `docs/metadata-inventory.csv` (generated on each build) |
| URL migration map | `docs/url-migration-map.csv` (generated) and `src/content/redirects.mjs` (source) |
| Audit, approvals, launch checklist | `docs/AUDIT.md`, `docs/CONTENT-APPROVALS.md`, `docs/LAUNCH-CHECKLIST.md` |

## Brand assets

The approved logo master is `brand-source/smarkitals-strategist-logo-original.png`. Run `python3 scripts/brand.py` (needs Pillow) to regenerate `src/assets/brand/` (logo, logo-light, logo-512, icon-512, apple-touch-icon) and `src/public/` (favicon.ico, favicon-48.png). Then run `npm run og`.

## Booking

`/book/` sends an appointment *request* (call type, mode, date, IST time window) through the same `/api/inquiry` endpoint, tagged `kind: booking`, with emails titled "Appointment request". The page tells visitors that the slot is confirmed by email. If you set `bookingUrl` in `site.mjs` to an approved scheduler (Calendly, Zoho Bookings), the page also offers live self-booking. GA4 event: `booking_request`.

## Commands

```bash
npm run build          # dist/ + sitemap, robots, search index, CSVs, vercel.json
npm run build:staging  # same, but every page noindex,nofollow and robots.txt disallows all
npm run og             # re-render 1200×630 social images with local Chrome, then rebuild
npm run serve          # local preview on :4390 with redirects, 404s and a dry-run inquiry endpoint
npm run check          # SEO/HTML checks: titles, descriptions, H1s, canonicals, JSON-LD, links, sitemap
npm run test:redirects # after launch: tests every 301 in the migration map against the live host
```

## Content model

Each content file exports plain records. Editing a record updates the page, navigation, footer, search index, sitemap and metadata CSV together.

- **`site.mjs`**: entity name, contact details, social links, booking link, analytics and Search Console tokens, and the sister-entity URLs.
- **`services.mjs`**: the nine domains. Fields: `slug`, `name`, `seo{title, description, intent, phrase, secondary, og?}`, `keywords` (search synonyms), `h1`, `lede`, `audience`, `triggers`, `scope[]`, `deliverables[]`, `process[]`, `note` (professional boundaries), `solutions`, `industries`, `tools`, `faqs`.
- **`solutions.mjs`**: engagements. Adds `problem`, `ideal`, `phases[]`, `leads`, `walkthrough` (always rendered as an *Illustrative example*), `jointEngagement` and `featured`.
- **`industries.mjs`**, **`insights.mjs`** (`status: 'published' | 'draft'`), **`tools.mjs`** (tool metadata, diagnostic rules, checklist and ERP questions).
- **`people.mjs`**: leadership. Only `status: 'published'` records are built. Place a portrait at `src/assets/img/leadership/<slug>.jpg` (4:5, at least 800×1000) and it replaces the monogram placeholder automatically.
- **`practices-draft.mjs`**: future practices kept as drafts. They are never built, listed in search or added to the sitemap.
- **Social metadata**: give any record `seo.og = { title, description, image, alt }` to set social cards separately from search metadata.
- **Photography**: put approved photos at `src/assets/img/photos/<slot>.jpg`, with an optional `<slot>-800.jpg` for responsive `srcset`. The slots in use are `about-team` and `industry-<industry-slug>`. Until a photo is added, an abstract panel renders at the same dimensions, so the layout doesn't shift.

## Deploying (Vercel recommended; the current site already runs on Vercel)

1. Push this folder to a Git repository and import it in Vercel. The build command and output directory come from `vercel.json`, which the build regenerates.
2. **Staging:** set the Preview environment's build command to `npm run build:staging`. Vercel previews also send `X-Robots-Tag: noindex` by default. Add password protection to previews.
3. **Domains:** add `smarkitals.in` as the primary domain. Add `www.smarkitals.in` to the **same project as a normal domain, not as a "redirect" domain**. The host-conditioned rules in `vercel.json` then send every www URL, including each legacy path, to its final apex URL in one 301 hop. If Vercel's domain-level redirect is used instead, legacy www URLs would take two hops.
4. **Environment variables** (Production). Set at least one delivery target. Until one is set, the endpoint returns 503 and the form shows an error with the email address. It never shows a false success.
   - `INQUIRY_WEBHOOK_URL`: the approved CRM or automation webhook, which receives JSON
   - `RESEND_API_KEY`, `INQUIRY_TO` (the Strategist inbox) and `INQUIRY_FROM` (a verified sender): email delivery
   - `TECH_INQUIRY_TO`, `FOUNDATION_INQUIRY_TO`: optional routing for technology and Foundation inquiries
   - `TURNSTILE_SITE_KEY` + `TURNSTILE_SECRET`: optional Cloudflare Turnstile. The honeypot and minimum fill time are always on.
   - `GA_ID`: optional GA4 ID. No analytics script ships without it. Events contain no names, emails, phone numbers or message text.
   - `GSC_VERIFICATION`: optional Search Console meta-tag token. DNS verification is preferred.
5. Run `npm run check` locally before every production deploy.

Other hosts: the build also writes `dist/_redirects` for Netlify and Cloudflare Pages. On those hosts, `api/inquiry.js` must be ported to the host's function format; the handler takes a `(req, res)` pair.

## Search Console and monitoring after launch

1. Verify the **Domain property** `smarkitals.in` through a DNS TXT record. It covers both www and apex.
2. Submit `https://smarkitals.in/sitemap.xml` under Sitemaps.
3. Use URL Inspection on the homepage, one service, one solution and one tool, then request indexing.
4. Weekly for the first eight weeks:
   - Pages report: watch "Page with redirect" for the old URLs (expected) and investigate anything under "Not found (404)".
   - Performance report: compare clicks and impressions against the pre-launch baseline, and filter by page for the old URLs' replacements.
   - Core Web Vitals report (mobile first).
   - Run `npm run test:redirects`.
5. Conversions: in GA4, mark `inquiry_submit` as a key event. Other events: `inquiry_start`, `inquiry_error`, `diagnostic_start`, `diagnostic_complete`, `calculator_use`, `resource_complete`, `search`, `cta_click` and `outbound_click` (by domain).
