# Content and integration approvals needed before launch

Items are marked `CONFIRM` in the source where they appear.

## Entity and contact details (`src/content/site.mjs`)
- [x] Office address updated 2 December 2026: H-209, Sector 63, Noida, Gautam Buddha Nagar, Uttar Pradesh 201301
- [ ] Legal name "Smarkitals Strategist LLP", and whether the registered office (for the privacy policy) is the same address
- [ ] The primary inbox: `info@smarkitals.in` or `info@smarkitals.com`
- [x] Phone updated 2 December 2026: +91 97739 46072 (the only number published)
- [ ] Whether to show a WhatsApp number
- [ ] Booking link, if there is one (for example Calendly or Zoho Bookings)
- [ ] The LinkedIn company URL

## Leadership (`src/content/people.mjs`)
- [ ] Sanket Kulshrestha: title "Co-Founder & Managing Partner", the bio, the prior employers (Samvardhana Motherson Group, Reliance Brands Ltd., Deloitte) and the "Founder & CEO, Smarkitals Technologies" line
- [ ] Manish Kulshrestha: approval to publish the **Founder Emeritus** profile on this site, the title wording, "more than 35 years" and the former organisations. If not approved, set `status: 'draft'`.
- [ ] Portraits (4:5, at least 800×1000) at `src/assets/img/leadership/<slug>.jpg`
- [ ] Personal LinkedIn URLs
- [ ] Practice leads: names, titles, responsibilities, portraits and bios. They stay as `draft` records until approved.

## Claims and professional boundaries
- [ ] Review the boundary notes on Finance, Tax, HR, Assurance, Family Office and NPO pages. These cover what Strategist prepares or coordinates and what is reserved for Chartered Accountants, advocates or SEBI-registered advisers. They must match your actual delivery arrangements and engagement letters.
- [ ] Indicative durations and the revenue band on solution pages (for example "₹5 crore to ₹250 crore", "3–4 weeks")
- [ ] The response time promised on the contact page ("within two working days")
- [ ] Booking page (`/book/`): meeting types (30/45/60 min), Monday–Saturday 10:00–18:00 IST time windows, in-person meetings (location not published; shared when confirming), confirmation "within one working day". These are set in `BOOKING` in `src/lib/pages.mjs` and `api/inquiry.js`.
- [ ] All walkthroughs and industry examples are labelled *Illustrative example*. Replace them with approved real case studies (starting situation, scope, deliverables, approved outcomes, written client permission) when available.
- [ ] Testimonials and client references: none are published. Add them only with written permission.

## Policies
- [ ] The privacy policy and terms are **drafts written for this site** and need legal review (DPDP Act 2023 wording, jurisdiction, retention). Set the "Last updated" dates.

## Brand and imagery
- [x] Logo supplied on 2 December 2026 (`brand-source/smarkitals-strategist-logo-original.png`). `scripts/brand.py` generates the header/footer logos, favicon and app icon. A vector (SVG) master would give sharper edges at large sizes.
- [ ] Favicon and app icon: a "Ki" monogram with the yellow dot, cut from the logo. Confirm it, or supply an approved icon.
- [ ] Photography for `about-team` and the five `industry-<slug>` slots: licensed or original business, workplace and industrial photos (JPEG, 1200×900, plus an 800px version)
- [x] Palette now matches the logo: navy #08334D, yellow #F4C303 (decorative and on navy only), dark gold #7A5C00 for text on ivory, ivory #F7F3EA. Edit in `:root` in `site.css`.

## Integrations
- [ ] Inquiry delivery: a CRM webhook and/or Resend credentials, plus the destination inbox
- [ ] Technology and Foundation routing inboxes, or confirmation that both should go to the Strategist inbox and be forwarded manually
- [ ] GA4 property ID and a cookie or consent position
- [ ] Search Console access (DNS)

## Future practices (`src/content/practices-draft.mjs`), kept in draft
Quality & Operational Excellence · Workplace & Facilities Management · Corporate Learning · Export Readiness · Sustainability & Supplier Readiness. Publish each one once its scope, delivery team and practice lead are approved.
