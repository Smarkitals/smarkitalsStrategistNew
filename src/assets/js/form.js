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
    consent: function (_, el) { return el.checked || 'Please confirm we may contact you about this inquiry.'; }
  };
  var errId = { name: 'f-name-err', email: 'f-email-err', phone: 'f-phone-err', organisation: 'f-org-err', interest: 'f-interest-err', message: 'f-msg-err', consent: 'f-consent-err' };
  function check(name) {
    var el = f.elements[name], res = rules[name](el.value, el), err = document.getElementById(errId[name]);
    var bad = res !== true;
    el.setAttribute('aria-invalid', String(bad));
    err.hidden = !bad; err.textContent = bad ? res : '';
    return !bad;
  }
  Object.keys(rules).forEach(function (n) { f.elements[n].addEventListener('blur', function () { if (f.elements[n].getAttribute('aria-invalid')) check(n); }); });

  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var firstBad = null;
    Object.keys(rules).forEach(function (n) { if (!check(n) && !firstBad) firstBad = f.elements[n]; });
    if (firstBad) { status.className = 'form-status bad'; status.textContent = 'Please correct the highlighted fields.'; firstBad.focus(); return; }
    var data = {};
    new FormData(f).forEach(function (v, k) { data[k] = v; });
    btn.disabled = true; btn.textContent = 'Sending…';
    status.className = 'form-status'; status.textContent = 'Sending your inquiry…';
    var ctrl = 'AbortController' in window ? new AbortController() : null;
    var timer = setTimeout(function () { ctrl && ctrl.abort(); }, 15000);
    fetch(f.action, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data), signal: ctrl && ctrl.signal })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (res) {
        clearTimeout(timer);
        if (res.ok && res.j && res.j.ok === true) {
          var kind = data.interest.split(':')[0], slug = data.interest.split(':')[1] || '';
          track('inquiry_submit', { kind: kind, service: slug, source: data.source.slice(0, 40) });
          f.innerHTML = '<div class="form-success" tabindex="-1"><h2>Thank you. Your inquiry has been received.</h2><p>An engagement lead will reply within two working days.' + (res.j.reference ? ' Your reference is <strong>' + String(res.j.reference).replace(/[^A-Z0-9-]/gi, '') + '</strong>.' : '') + '</p><p><a class="link-arrow" href="/insights/">Read our latest insights</a></p></div>';
          f.querySelector('.form-success').focus();
        } else { fail(res.j && res.j.error); }
      })
      .catch(function () { clearTimeout(timer); fail(); });
  });
  function fail(msg) {
    btn.disabled = false; btn.textContent = 'Send inquiry';
    status.className = 'form-status bad';
    status.innerHTML = (msg ? String(msg).replace(/[<>]/g, '') + ' ' : 'We could not deliver your inquiry. ') + 'Please try again, or email <a href="mailto:info@smarkitals.in">info@smarkitals.in</a>.';
    track('inquiry_error', {});
  }
})();
