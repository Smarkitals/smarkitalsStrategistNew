# Launch checklist

Status key: ✅ verified locally on 2 December 2026 · ⏳ needs the staging or production host · 🔒 needs an approval or credentials

## Before launch
- ✅ `npm run check`: 45 HTML files and 42 sitemap URLs. No errors: unique titles and descriptions, one H1 per page, self-referencing canonicals, valid JSON-LD with Organization on every page, no broken internal links, explicit image dimensions, and noindex pages kept out of the sitemap.
- ✅ Local redirects: `/about`, `/why-choose-us`, `/privacy-policy`, `/contact` and `/services` each return a single 301. Missing pages return a real 404 with the helpful 404 page.
- ✅ `/search/` and `/contact/thank-you/` send `noindex` in both the meta tag and `X-Robots-Tag`, and stay crawlable in robots.txt so the directive is seen.
- ✅ Diagnostic: the rules give the expected engagement (for example, D2C + cash + stock → E-commerce Finance & Operations), and the result appears before any contact request.
- ✅ Calculator: the example gives ₹424 expected contribution per order, which matches a hand calculation. Out-of-range inputs show inline errors.
- ✅ Search: "outsourced accounts", "cash stuck in stock" and "process audit" return grouped results. An unmatched query shows suggestions.
- ✅ Inquiry form: the service is prefilled from `?service=`, errors are accessible, the Foundation and Technology routing notes appear, and success shows only on `{ok:true}`. With no delivery configured, the endpoint returns 503 and the UI shows an error with the email address. A submission made in under 3 seconds is rejected. Analytics events contain no personal data.
- ✅ Mobile (375px): the menu drawer and accordions work, and Escape closes menus. Tested at desktop 1366px, with the mega-menu opening on hover, click and keyboard.
- ✅ Lab performance (local, uncompressed, mobile viewport, `/services/finance-accounts/`): 3 requests, 88 KB, LCP 244 ms, CLS 0. There are no web fonts. Text never waits for animation, and `prefers-reduced-motion` disables motion.
- ⏳ Run PageSpeed Insights (mobile) on `/`, `/services/finance-accounts/`, `/solutions/business-health-check/` and `/tools/d2c-order-profitability-calculator/` on staging, and record LCP, INP and CLS here.
- ⏳ Rich Results Test and the Schema.org validator on the home, service, insight and leadership templates
- ⏳ Social previews: check one service URL with the LinkedIn Post Inspector and a WhatsApp share
- ⏳ Tablet (768px) review, and a keyboard-only pass on staging
- 🔒 Every item in `CONTENT-APPROVALS.md`
- 🔒 Production environment variables set, and a real test inquiry received in the inbox or CRM

## Launch day
1. Attach `smarkitals.in` and `www.smarkitals.in` to the new Vercel project, with www as a normal domain (not a redirect domain).
2. Deploy to production with `npm run build`, **not** the staging build.
3. Run `curl -sI https://smarkitals.in/ | grep -i robots`. It should print nothing; there must be no noindex in production.
4. Run `npm run test:redirects`. Every row should pass in one hop, and a missing page should return 404.
5. Submit the sitemap in Search Console and inspect the key URLs.
6. Submit a real inquiry and confirm it arrives.

## After launch
Follow the monitoring steps in the README for eight weeks: the Pages report, 404s, Performance compared with the baseline, Core Web Vitals and `inquiry_submit` conversions.
