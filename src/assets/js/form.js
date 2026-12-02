/* Inquiry form: prefill from previous page, accessible validation, routing notes,
   and success shown ONLY after the endpoint confirms delivery. */
(function () {
  'use strict';
  var f = document.querySelector('[data-inquiry]');
  if (!f) return;
  var track = function (e, p) { window.smkTrack && window.smkTrack(e, p); };
  var params = new URLSearchParams(location.search);
  var sel = f.elements.interest, status = f.querySelector('[data-status]'), btn = f.querySelector('[data-submit]');
  var note = f.querySelector('[data-route-note]');
  var started = false;

  // Carry the selected service or solution from the previous page.
  var pre = params.get('service') ? 'service:' + params.get('service') : params.get('solution') ? 'solution:' + params.get('solution') : '';
  if (pre && [].some.call(sel.options, function (o) { return o.value === pre; })) sel.value = pre;
  f.elements.source.value = (params.get('source') || document.referrer.replace(location.origin, '').split('?')[0] || 'direct').slice(0, 80);
  f.elements.ts.value = String(Date.now());
  if (params.get('error')) { status.className = 'form-status bad'; status.textContent = 'Your previous inquiry could not be delivered. Please try again, or email info@smarkitals.in.'; }

  function routeNote() {
    var v = sel.value;
    if (v === 'route:technology') note.innerHTML = 'Software, SaaS and technology implementation are delivered by <strong>Smarkitals Technologies</strong>. You can contact them directly at <a href="https://smarkitalstech.com/" target="_blank" rel="noopener" data-outbound="smarkitalstech.com">smarkitalstech.com</a>, or send this form and we will pass your inquiry on with your consent.';
    else if (v === 'route:foundation') note.innerHTML = '<strong>Mel Milap Foundation</strong> runs its own programmes. To partner, volunteer or support its work, please use its official website: <a href="https://www.melmilapfoundation.com/" target="_blank" rel="noopener" data-outbound="melmilapfoundation.com">melmilapfoundation.com</a>. For paid NPO advisory or CSR programme support from Strategist, choose “NPO Services &amp; Management” or “CSR Programme Management” instead.';
    else note.innerHTML = '';
  }
  sel.addEventListener('change', routeNote); routeNote();
  f.addEventListener('focusin', function () { if (!started) { started = true; track('inquiry_start', { service: sel.value || 'none' }); } });

  var rules = {
    name: function (v) { return v.trim().length >= 2 || 'Please enter your name.'; },
    email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'Please enter a valid email address, like name@company.com.'; },
    phone: function (v) { return !v.trim() || /^[+()\d\s-]{7,20}$/.test(v.trim()) || 'Please enter a valid phone number, or leave it blank.'; },
    organisation: function (v) { return v.trim().length >= 2 || 'Please enter your organisation\'s name.'; },
    interest: function (v) { return !!v || 'Please choose what you are interested in.'; },
    message: function (v) { return v.trim().length >= 20 || 'Please tell us a little more (at least 20 characters).'; },
    consent: function (_, el) { return el.checked || 'Please confirm we may contact you about this inquiry.'; },
    // Booking-only fields (ignored on the contact form, where they do not exist)
    date: function (v) {
      if (!v) return 'Please choose a preferred date.';
      var dt = new Date(v + 'T12:00:00');
      if (isNaN(dt) || v < minDate || v > maxDate) return 'Please choose a date between tomorrow and six weeks from today.';
      return dt.getDay() !== 0 || 'We do not schedule appointments on Sundays. Please choose Monday to Saturday.';
    },
    slot: function (v) { return !!v || 'Please choose a preferred time.'; }
  };
  var isBooking = f.dataset.kind === 'booking';
  if (isBooking) rules.phone = function (v) {
    var mode = (f.elements.mode && f.elements.mode.value) || '';
    if (mode === 'phone' && !v.trim()) return 'Please add a phone number so we can call you.';
    return !v.trim() || /^[+()\d\s-]{7,20}$/.test(v.trim()) || 'Please enter a valid phone number.';
  };
  Object.keys(rules).forEach(function (n) { if (!f.elements[n]) delete rules[n]; });
  // Booking date window: tomorrow to +42 days (local date, ISO format)
  var iso = function (d) { return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
  var minDate = iso(new Date(Date.now() + 864e5)), maxDate = iso(new Date(Date.now() + 42 * 864e5));
  var dateEl = f.querySelector('[data-booking-date]');
  if (dateEl) { dateEl.min = minDate; dateEl.max = maxDate; }
  var errId = { name: 'f-name-err', email: 'f-email-err', phone: 'f-phone-err', organisation: 'f-org-err', interest: 'f-interest-err', message: 'f-msg-err', consent: 'f-consent-err', date: 'f-date-err', slot: 'f-slot-err' };
  // Radio groups report validity on their container; focus goes to the first option.
  var target = function (n) { var el = f.elements[n]; return el.length !== undefined && !el.tagName ? el[0] : el; };
  var flagEl = function (n) { var el = f.elements[n]; return el.length !== undefined && !el.tagName ? el[0].closest('[role=radiogroup]') : el; };
  function check(name) {
    var el = f.elements[name], res = rules[name](el.value, el), err = document.getElementById(errId[name]);
    var bad = res !== true;
    flagEl(name).setAttribute('aria-invalid', String(bad));
    err.hidden = !bad; err.textContent = bad ? res : '';
    return !bad;
  }
  Object.keys(rules).forEach(function (n) { target(n).addEventListener(n === 'slot' ? 'change' : 'blur', function () { if (flagEl(n).getAttribute('aria-invalid')) check(n); }); });
  if (f.elements.slot) f.addEventListener('change', function (e) { if (e.target.name === 'slot' && flagEl('slot').getAttribute('aria-invalid')) check('slot'); });

  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var firstBad = null;
    Object.keys(rules).forEach(function (n) { if (!check(n) && !firstBad) firstBad = target(n); });
    if (firstBad) { status.className = 'form-status bad'; status.textContent = 'Please correct the highlighted fields.'; firstBad.focus(); return; }
    var data = {};
    new FormData(f).forEach(function (v, k) { data[k] = v; });
    btn.disabled = true; btn.textContent = 'Sending…';
    status.className = 'form-status'; status.textContent = isBooking ? 'Sending your appointment request…' : 'Sending your inquiry…';
    var ctrl = 'AbortController' in window ? new AbortController() : null;
    var timer = setTimeout(function () { ctrl && ctrl.abort(); }, 15000);
    fetch(f.action, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data), signal: ctrl && ctrl.signal })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (res) {
        clearTimeout(timer);
        if (res.ok && res.j && res.j.ok === true) {
          var kind = data.interest.split(':')[0], slug = data.interest.split(':')[1] || '';
          var ref = res.j.reference ? ' Your reference is <strong>' + String(res.j.reference).replace(/[^A-Z0-9-]/gi, '') + '</strong>.' : '';
          track(isBooking ? 'booking_request' : 'inquiry_submit', { kind: isBooking ? data.meeting : kind, service: slug, source: data.source.slice(0, 40) });
          f.innerHTML = isBooking
            ? '<div class="form-success" tabindex="-1"><h2>Your appointment request has been received.</h2><p>We have noted your preference for <strong>' + new Date(data.date + 'T12:00:00').toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' }) + ', ' + data.slot.replace(/[<>]/g, '') + ' IST</strong>. This slot is not yet confirmed: we will confirm it, or offer the nearest alternative, by email within one working day.' + ref + '</p><p><a class="link-arrow" href="/insights/">Read our latest insights while you wait</a></p></div>'
            : '<div class="form-success" tabindex="-1"><h2>Thank you. Your inquiry has been received.</h2><p>An engagement lead will reply within two working days.' + ref + '</p><p><a class="link-arrow" href="/insights/">Read our latest insights</a></p></div>';
          f.querySelector('.form-success').focus();
        } else { fail(res.j && res.j.error); }
      })
      .catch(function () { clearTimeout(timer); fail(); });
  });
  function fail(msg) {
    btn.disabled = false; btn.textContent = isBooking ? 'Request appointment' : 'Send inquiry';
    status.className = 'form-status bad';
    status.innerHTML = (msg ? String(msg).replace(/[<>]/g, '') + ' ' : (isBooking ? 'We could not deliver your request. ' : 'We could not deliver your inquiry. ')) + 'Please try again, or email <a href="mailto:info@smarkitals.in">info@smarkitals.in</a>.';
    track(isBooking ? 'booking_error' : 'inquiry_error', {});
  }
})();
