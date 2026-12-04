// POST /api/inquiry — Vercel Node serverless function (also used by scripts/serve.mjs locally).
// Delivery targets (set in the hosting dashboard; never commit values):
//   INQUIRY_WEBHOOK_URL   CRM / automation webhook (Zoho, HubSpot, Make, n8n…) — receives JSON
//   RESEND_API_KEY        optional email delivery via Resend
//   INQUIRY_TO            Strategist inbox, e.g. info@smarkitals.in
//   INQUIRY_FROM          verified sender, e.g. "Smarkitals Website <web@smarkitals.in>"
//   TECH_INQUIRY_TO       optional inbox for technology inquiries (Smarkitals Technologies)
//   FOUNDATION_INQUIRY_TO optional inbox for Foundation inquiries (Mel Milap Foundation)
//   TURNSTILE_SECRET      optional Cloudflare Turnstile secret
//   INQUIRY_DRY_RUN=1     local development only; ignored in production
// Responds { ok: true, reference } ONLY when at least one delivery target confirmed receipt.

const MAX = { kind: 20, name: 120, email: 160, phone: 20, organisation: 160, interest: 80, message: 2000, source: 80, meeting: 30, mode: 20, date: 10, slot: 20, alternative: 200 };
const BOOKING = { meetings: ['intro-30', 'discovery-45', 'proposal-60'], modes: ['video', 'phone', 'in-person'], slots: ['10:00–11:00', '11:30–12:30', '14:00–15:00', '15:30–16:30', '17:00–18:00'] };

function clean(body) {
  const out = {};
  for (const k of Object.keys(MAX)) out[k] = String(body?.[k] ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, MAX[k]);
  return out;
}

function validate(d) {
  if (d.name.length < 2) return 'Please enter your name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email)) return 'Please enter a valid email address.';
  if (d.phone && !/^[+()\d\s-]{7,20}$/.test(d.phone)) return 'Please enter a valid phone number.';
  if (d.organisation.length < 2) return 'Please enter your organisation.';
  if (!/^(service|solution|route|general):[a-z0-9-]+$/.test(d.interest)) return 'Please choose a service of interest.';
  if (d.message.length < 20) return 'Please tell us a little more about your needs.';
  if (d.kind === 'booking') {
    if (!BOOKING.meetings.includes(d.meeting)) return 'Please choose a meeting type.';
    if (!BOOKING.modes.includes(d.mode)) return 'Please choose how you would like to meet.';
    if (!BOOKING.slots.includes(d.slot)) return 'Please choose a preferred time.';
    if (d.mode === 'phone' && !d.phone) return 'Please add a phone number so we can call you.';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d.date)) return 'Please choose a preferred date.';
    const day = new Date(d.date + 'T12:00:00+05:30');
    const now = Date.now();
    if (isNaN(day) || day.getTime() < now || day.getTime() > now + 43 * 864e5) return 'Please choose a date within the next six weeks.';
    if (day.getUTCDay() === 0) return 'We do not schedule appointments on Sundays.';
  } else { d.kind = 'inquiry'; for (const k of ['meeting', 'mode', 'date', 'slot', 'alternative']) d[k] = ''; }
  return null;
}

async function verifyTurnstile(token, ip) {
  if (!process.env.TURNSTILE_SECRET) return true;
  if (!token) return false;
  const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body: new URLSearchParams({ secret: process.env.TURNSTILE_SECRET, response: token, remoteip: ip || '' }),
  });
  const j = await r.json().catch(() => ({}));
  return j.success === true;
}

function routeTo(interest) {
  if (interest === 'route:technology' && process.env.TECH_INQUIRY_TO) return { team: 'technologies', to: process.env.TECH_INQUIRY_TO };
  if (interest === 'route:foundation' && process.env.FOUNDATION_INQUIRY_TO) return { team: 'foundation', to: process.env.FOUNDATION_INQUIRY_TO };
  return { team: 'strategist', to: process.env.INQUIRY_TO };
}

async function deliver(d, reference) {
  const route = routeTo(d.interest);
  const payload = { reference, receivedAt: new Date().toISOString(), team: route.team, ...d };
  const results = [];
  if (process.env.INQUIRY_WEBHOOK_URL) {
    // Accept: application/json makes Formspree answer with JSON (200 on success) instead of a redirect.
    const _subject = d.kind === 'booking' ? `Appointment request ${reference}: ${d.date} ${d.slot} – ${d.organisation}` : `Website inquiry ${reference}: ${d.interest} – ${d.organisation}`;
    const r = await fetch(process.env.INQUIRY_WEBHOOK_URL, { method: 'POST', redirect: 'manual', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ ...payload, _subject }) });
    results.push(r.ok);
  }
  if (process.env.RESEND_API_KEY && route.to && process.env.INQUIRY_FROM) {
    const booking = d.kind === 'booking' ? [`APPOINTMENT REQUEST (not yet confirmed)`, `Meeting: ${d.meeting}`, `Mode: ${d.mode}`, `Preferred: ${d.date} ${d.slot} IST`, `Alternative: ${d.alternative || '-'}`, ''] : [];
    const text = [...booking, `Reference: ${reference}`, `Team: ${route.team}`, `Name: ${d.name}`, `Email: ${d.email}`, `Phone: ${d.phone || '-'}`, `Organisation: ${d.organisation}`, `Interest: ${d.interest}`, `Source page: ${d.source || '-'}`, '', d.message].join('\n');
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: process.env.INQUIRY_FROM, to: [route.to], reply_to: d.email, subject: d.kind === 'booking' ? `Appointment request ${reference}: ${d.date} ${d.slot} – ${d.organisation}` : `Website inquiry ${reference}: ${d.interest} – ${d.organisation}`, text }),
    });
    results.push(r.ok);
  }
  return { attempted: results.length, delivered: results.some(Boolean) };
}

export default async function handler(req, res) {
  const wantsJson = /json/.test(req.headers['accept'] || '') || /json/.test(req.headers['content-type'] || '');
  const reply = (status, obj) => {
    if (wantsJson) return res.status(status).json(obj);
    // No-JS fallback: redirect, never claim success without delivery.
    res.setHeader('Location', obj.ok ? '/contact/thank-you/' : '/contact/?error=1');
    return res.status(303).end();
  };
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ ok: false, error: 'Method not allowed.' }); }

  const body = typeof req.body === 'string' ? Object.fromEntries(new URLSearchParams(req.body)) : req.body || {};
  // Spam checks: honeypot, minimum fill time, optional Turnstile.
  if (body.website) return reply(200, { ok: true, reference: 'R-0' }); // silently drop bots
  const ts = Number(body.ts);
  if (ts && Date.now() - ts < 3000) return reply(400, { ok: false, error: 'Please take a moment to review your inquiry and try again.' });
  if (!(await verifyTurnstile(body['cf-turnstile-response'], req.headers['x-forwarded-for']))) return reply(400, { ok: false, error: 'Spam check failed.' });
  if (body.consent !== 'yes') return reply(400, { ok: false, error: 'Please confirm we may contact you.' });

  const d = clean(body);
  const err = validate(d);
  if (err) return reply(400, { ok: false, error: err });

  const reference = 'SS-' + Date.now().toString(36).toUpperCase().slice(-6);
  const isProd = process.env.VERCEL_ENV === 'production' || process.env.NODE_ENV === 'production';
  if (process.env.INQUIRY_DRY_RUN === '1' && !isProd) {
    console.log('[dry-run inquiry]', { reference, kind: d.kind, interest: d.interest, source: d.source }); // no personal data in logs
    return reply(200, { ok: true, reference, dryRun: true });
  }
  try {
    const r = await deliver(d, reference);
    if (!r.attempted) return reply(503, { ok: false, error: 'The inquiry service is not configured yet.' });
    if (!r.delivered) return reply(502, { ok: false, error: 'We could not deliver your inquiry.' });
    return reply(200, { ok: true, reference });
  } catch (e) {
    console.error('inquiry delivery failed', e?.message);
    return reply(502, { ok: false, error: 'We could not deliver your inquiry.' });
  }
}
