/* Interactive tools: diagnostic, D2C calculator, working capital checklist, ERP readiness.
   All computation is client-side; nothing typed here is sent anywhere. */
(function () {
  'use strict';
  var d = document;
  var track = function (e, p) { window.smkTrack && window.smkTrack(e, p); };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
  var arrow = '<svg class="icon icon-sm" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

  /* ======================= Guided Business Diagnostic ======================= */
  var diag = d.querySelector('[data-diagnostic]');
  if (diag) {
    var D = JSON.parse(diag.querySelector('[data-diag-data]').textContent);
    var form = diag.querySelector('form'), result = diag.querySelector('[data-result]');
    var steps = [].slice.call(diag.querySelectorAll('[data-step]'));
    var inds = [].slice.call(diag.querySelectorAll('[data-step-ind]'));
    var state = {};
    var started = false;
    function show(n) {
      steps.forEach(function (s) { s.hidden = +s.dataset.step !== n; });
      result.hidden = n !== 4;
      inds.forEach(function (li) { var i = +li.dataset.stepInd; li.classList.toggle('done', i < n); if (i === n) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current'); });
      var target = n === 4 ? result : steps[n - 1].querySelector('legend');
      if (target) { target.tabIndex = -1; target.focus({ preventScroll: true }); }
      diag.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    }
    form.addEventListener('change', function (e) {
      var t = e.target;
      if (!started) { started = true; track('diagnostic_start', {}); }
      if (t.name === 'type') { state.type = t.value; show(2); }
      else if (t.name === 'priority') {
        state.priority = t.value;
        var p = D.priorities.find(function (x) { return x.id === t.value; });
        diag.querySelector('[data-bottlenecks]').innerHTML = p.bottlenecks.map(function (b) {
          return '<label class="opt"><input type="radio" name="bottleneck" value="' + b.id + '"><span>' + esc(b.label) + '</span></label>';
        }).join('');
        show(3);
      } else if (t.name === 'bottleneck') { state.bottleneck = t.value; renderResult(); show(4); }
    });
    diag.addEventListener('click', function (e) {
      if (e.target.matches('[data-back]')) { var cur = +e.target.closest('[data-step]').dataset.step; show(cur - 1); }
      if (e.target.matches('[data-restart]')) { form.reset(); state = {}; show(1); }
    });
    function recommend() {
      var p = D.priorities.find(function (x) { return x.id === state.priority; });
      var b = p.bottlenecks.find(function (x) { return x.id === state.bottleneck; });
      var sol = b.solution;
      D.overrides.forEach(function (o) {
        if (o.type === state.type && o.priority === state.priority && (!o.bottleneck || o.bottleneck === state.bottleneck)) sol = o.solution;
      });
      return { slug: sol, p: p, b: b };
    }
    function renderResult() {
      var r = recommend(), s = D.solutions[r.slug];
      var type = D.types.find(function (x) { return x.id === state.type; });
      var ind = type.industry ? D.industries[type.industry] : null;
      var qs = '?solution=' + r.slug + '&source=diagnostic';
      result.innerHTML =
        '<p class="eyebrow">Recommended engagement</p><h2>' + esc(s.name) + '</h2>' +
        '<p class="big-p">' + esc(s.short) + '</p>' +
        '<p>You told us you are a <strong>' + esc(type.label.toLowerCase()) + '</strong>, your priority is to <strong>' + esc(r.p.label.toLowerCase()) + '</strong>, and the main obstacle is <strong>' + esc(r.b.label.toLowerCase()) + '</strong>.</p>' +
        '<div class="result-grid"><div><h3>Capabilities involved</h3><ul>' + s.services.map(function (x) { return '<li><a href="/services/' + x.slug + '/">' + esc(x.name) + '</a></li>'; }).join('') + '</ul>' +
        '<h3>Example deliverables</h3><ul>' + s.deliverables.map(function (x) { return '<li><strong>' + esc(x.name) + ':</strong> ' + esc(x.desc) + '</li>'; }).join('') + '</ul></div>' +
        '<div class="result-box"><p class="eyebrow">Engagement format</p><p><strong>' + esc(s.model) + '</strong><br>' + esc(s.duration) + '</p>' +
        (ind ? '<p><a href="/industries/' + type.industry + '/">How we work with ' + esc(ind) + '</a></p>' : '') +
        '<p><a class="link-arrow" href="/solutions/' + r.slug + '/">Read about ' + esc(s.name) + arrow + '</a></p></div></div>' +
        '<div class="actions"><a class="btn btn-primary btn-lg" href="/contact/' + qs + '" data-cta="diagnostic-result" data-solution="' + r.slug + '">Discuss this with us</a><button type="button" class="btn btn-ghost" data-restart>Start again</button></div>' +
        '<p class="small muted">Your answers stay in your browser. We only hear from you if you choose to get in touch.</p>';
      track('diagnostic_complete', { solution: r.slug, kind: state.type });
    }
  }

  /* ======================= D2C Order Profitability Calculator ======================= */
  var calc = d.querySelector('[data-calculator]');
  if (calc) {
    var cf = calc.querySelector('form');
    var defaults = {};
    [].forEach.call(cf.elements, function (el) { if (el.name) defaults[el.name] = el.value; });
    var out = calc.querySelector('[data-calc-out]');
    var used = false;
    var limits = { aov: [1, 1e7], discount: [0, 90], cogs: [0, 1e7], shipping: [0, 1e6], feePct: [0, 60], feeFixed: [0, 1e6], returnRate: [0, 80], returnCost: [0, 1e6], cac: [0, 1e7] };
    function read() {
      var v = {}, ok = true;
      Object.keys(limits).forEach(function (k) {
        var el = cf.elements[k], err = d.getElementById(k + '-err'), raw = el.value.trim(), n = Number(raw), msg = '';
        if (raw === '' || isNaN(n)) msg = 'Enter a number.';
        else if (n < limits[k][0] || n > limits[k][1]) msg = 'Enter a value between ' + limits[k][0] + ' and ' + limits[k][1].toLocaleString('en-IN') + '.';
        err.hidden = !msg; err.textContent = msg; el.setAttribute('aria-invalid', msg ? 'true' : 'false');
        if (msg) ok = false; v[k] = n;
      });
      if (ok && v.cogs > v.aov * (1 - v.discount / 100) * 3) {
        var e2 = d.getElementById('cogs-err'); e2.hidden = false; e2.textContent = 'Product cost is more than three times net realisation. Please check the figure.';
      }
      return ok ? v : null;
    }
    function compute() {
      var v = read();
      if (!v) { out.querySelector('[data-out=verdict]').textContent = 'Fix the highlighted fields to see the result.'; return; }
      var r = v.returnRate / 100;
      var net = v.aov * (1 - v.discount / 100);
      var disc = v.aov - net;
      var fees = net * v.feePct / 100 + v.feeFixed;
      var delivered = net - fees - v.cogs - v.shipping;
      var expReturnLoss = r * (net - fees - v.cogs); // margin forgone on returned orders
      var expReturnCost = r * v.returnCost;
      var contribution = (1 - r) * (net - fees - v.cogs) - v.shipping - expReturnCost;
      var afterMkt = contribution - v.cac;
      var shown = v.cac > 0 ? afterMkt : contribution;
      var big = out.querySelector('[data-out=contribution]');
      big.textContent = inr.format(shown);
      big.classList.toggle('neg', shown < 0);
      big.classList.remove('flash'); void big.offsetWidth; big.classList.add('flash');
      out.querySelector('.eyebrow').textContent = v.cac > 0 ? 'Expected contribution per order, after marketing' : 'Expected contribution per order placed';
      out.querySelector('[data-out=margin]').textContent = net > 0 ? (shown / net * 100).toFixed(1) + '% of net realisation · ' + inr.format(delivered) + ' on a delivered order' : '';
      var rows = [
        ['Order value', v.aov], ['Less discount', -disc], ['Net realisation', net, 1],
        ['Less platform and payment fees', -fees], ['Less product cost', -v.cogs], ['Less forward shipping and packaging', -v.shipping],
        ['Contribution on a delivered order', delivered, 1],
        ['Less margin lost on returns (' + v.returnRate + '% of orders)', -expReturnLoss], ['Less expected return handling cost', -expReturnCost],
        ['Expected contribution per order', contribution, 1]
      ];
      if (v.cac > 0) rows.push(['Less marketing cost per order', -v.cac], ['After marketing', afterMkt, 1]);
      out.querySelector('[data-out=rows]').innerHTML = rows.map(function (x) { return '<tr' + (x[2] ? ' class="sub"' : '') + '><td>' + esc(x[0]) + '</td><td>' + inr.format(x[1]) + '</td></tr>'; }).join('');
      var verdict;
      if (shown < 0) verdict = 'Each order loses money on these assumptions. Returns, fees and shipping are the usual levers: try lowering the return rate or raising the free-shipping threshold to see which matters most.';
      else if (shown / net < 0.15) verdict = 'Contribution is thin. Small changes in returns or discounting will swing profitability, so track this by product and channel.';
      else verdict = 'Healthy contribution on these assumptions. Check it holds by channel, category and payment method, where averages often hide loss-making segments.';
      out.querySelector('[data-out=verdict]').textContent = verdict;
      if (!used) { used = true; track('calculator_use', { tool: 'd2c-order-profitability' }); }
    }
    var t; cf.addEventListener('input', function () { clearTimeout(t); t = setTimeout(compute, 150); });
    cf.addEventListener('submit', function (e) { e.preventDefault(); compute(); });
    calc.querySelector('[data-reset]').addEventListener('click', function () { Object.keys(defaults).forEach(function (k) { cf.elements[k].value = defaults[k]; }); used = true; compute(); });
    used = true; compute(); used = false;
  }

  /* ======================= Working Capital Checklist ======================= */
  var cl = d.querySelector('[data-checklist]');
  if (cl) {
    var C = JSON.parse(cl.querySelector('[data-cl-data]').textContent);
    var cform = cl.querySelector('form'), cres = cl.querySelector('[data-cl-result]'), msg = cl.querySelector('[data-cl-msg]');
    cform.addEventListener('submit', function (e) {
      e.preventDefault();
      var total = 0, max = 0, gaps = [], groups = [], missing = 0;
      C.forEach(function (g, gi) {
        var gs = 0;
        g.items.forEach(function (it, ii) {
          var sel = cform.querySelector('input[name="q-' + gi + '-' + ii + '"]:checked');
          if (!sel) { missing++; return; }
          var v = +sel.value; gs += v; total += v;
          if (v < 1) gaps.push({ group: g.group, action: it.action, partial: v > 0 });
        });
        max += g.items.length; groups.push({ name: g.group, pct: Math.round(gs / g.items.length * 100) });
      });
      if (missing) { msg.textContent = 'Please answer all ' + max + ' questions (' + missing + ' remaining).'; return; }
      msg.textContent = '';
      var pct = Math.round(total / max * 100);
      var band = pct >= 80 ? ['Strong', 'Your working capital practices are well established. Focus on the remaining gaps and on tracking the cash conversion cycle monthly.']
        : pct >= 50 ? ['Developing', 'Several important practices are in place, but gaps are likely tying up cash. The actions below are ordered by area.']
        : ['At risk', 'Cash is probably tied up in stock and receivables without a clear view of how much. Start with the cash forecast and the receivables review.'];
      cres.innerHTML = '<p class="eyebrow">Your result</p><h2>' + pct + '% · ' + band[0] + '</h2><p>' + band[1] + '</p>' +
        '<div class="score-bars">' + groups.map(function (g) { return '<div class="score-bar"><span>' + esc(g.name) + '</span><div class="score-track"><div class="score-fill ' + (g.pct < 50 ? 'low' : g.pct < 80 ? 'mid' : '') + '" data-w="' + g.pct + '"></div></div><span>' + g.pct + '%</span></div>'; }).join('') + '</div>' +
        (gaps.length ? '<h3>Actions for your gaps</h3><ol class="gap-list">' + gaps.map(function (g) { return '<li><strong>' + esc(g.group) + (g.partial ? ' (partly in place)' : '') + ':</strong> ' + esc(g.action) + '</li>'; }).join('') + '</ol>' : '<p>No gaps found. Keep reviewing these practices quarterly.</p>') +
        '<div class="actions"><a class="btn btn-primary" href="/contact/?solution=profitability-working-capital&source=wc-checklist" data-cta="wc-result">Talk to us about working capital</a><a class="btn btn-ghost" href="/solutions/profitability-working-capital/">See the engagement</a></div>';
      cres.hidden = false; cres.focus();
      requestAnimationFrame(function () { cres.querySelectorAll('.score-fill').forEach(function (f) { f.style.width = f.dataset.w + '%'; }); });
      track('resource_complete', { tool: 'working-capital-checklist', result: band[0] });
    });
    var ccc = d.querySelector('[data-ccc]');
    if (ccc) {
      var cout = ccc.querySelector('[data-ccc-out]');
      var get = function (id) { var n = Number(d.getElementById(id).value); return isFinite(n) && n >= 0 ? n : NaN; };
      var calcC = function () {
        var rev = get('c-rev'), cogs = get('c-cogs'), ar = get('c-ar'), inv = get('c-inv'), ap = get('c-ap');
        if ([rev, cogs, ar, inv, ap].some(isNaN) || rev <= 0 || cogs <= 0) { cout.innerHTML = '<p class="err">Enter positive figures for revenue and cost of goods sold, and zero or more for the balances.</p>'; return; }
        var dso = ar / rev * 365, dio = inv / cogs * 365, dpo = ap / cogs * 365, cyc = dso + dio - dpo, perDay = cogs / 365;
        cout.innerHTML = [['Receivable days', dso], ['Inventory days', dio], ['Payable days', dpo], ['Cash conversion cycle', cyc]].map(function (x) { return '<div><strong>' + Math.round(x[1]) + '</strong><span>' + x[0] + '</span></div>'; }).join('') +
          '<p class="small" style="grid-column:1/-1">Each day removed from the cycle releases about <strong>' + inr.format(perDay) + '</strong> of cash.</p>';
      };
      ccc.addEventListener('input', calcC); calcC();
    }
  }

  /* ======================= ERP Readiness ======================= */
  var erp = d.querySelector('[data-erp]');
  if (erp) {
    var E = JSON.parse(erp.querySelector('[data-erp-data]').textContent);
    var eform = erp.querySelector('form'), eres = erp.querySelector('[data-cl-result]'), emsg = erp.querySelector('[data-cl-msg]');
    var advice = {
      Processes: 'Document and standardise order-to-cash, procure-to-pay and inventory processes, and agree one way of working across locations.',
      Data: 'Clean item, customer and vendor masters, remove duplicates and agree a coding structure before migration.',
      Controls: 'Define segregation of duties and stock count routines so the ERP enforces controls rather than bypassing them.',
      People: 'Appoint a senior project owner with protected time and named process owners who can make design decisions.',
      Reporting: 'Define the MIS, costing method and cost centres you need, and list the spreadsheets the ERP must replace.'
    };
    eform.addEventListener('submit', function (e) {
      e.preventDefault();
      var dims = {}, missing = 0, n = 0;
      E.forEach(function (g) { dims[g.dim] = { s: 0, m: g.items.length * 2 }; g.items.forEach(function () { n++; var sel = eform.querySelector('input[name="e-' + n + '"]:checked'); if (!sel) missing++; else dims[g.dim].s += +sel.value; }); });
      if (missing) { emsg.textContent = 'Please answer all questions (' + missing + ' remaining).'; return; }
      emsg.textContent = '';
      var tot = 0, max = 0, list = Object.keys(dims).map(function (k) { tot += dims[k].s; max += dims[k].m; return { k: k, pct: Math.round(dims[k].s / dims[k].m * 100) }; });
      var pct = Math.round(tot / max * 100);
      var weak = list.filter(function (x) { return x.pct < 60; }).sort(function (a, b) { return a.pct - b.pct; });
      var band = pct >= 75 && !weak.length ? ['Ready to select and implement', 'Your foundations are in place. Use a written requirements document for vendor selection and keep process owners involved through configuration.']
        : pct >= 45 ? ['Prepare before you implement', 'You have a base to build on, but the gaps below are likely to cause delays or rework if they are discovered during implementation.']
        : ['Foundations first', 'Implementing now would mean designing processes and cleaning data in the middle of the project. A focused readiness phase will save time and cost.'];
      eres.innerHTML = '<p class="eyebrow">Your readiness</p><h2>' + pct + '% · ' + band[0] + '</h2><p>' + band[1] + '</p>' +
        '<div class="score-bars">' + list.map(function (g) { return '<div class="score-bar"><span>' + esc(g.k) + '</span><div class="score-track"><div class="score-fill ' + (g.pct < 50 ? 'low' : g.pct < 75 ? 'mid' : '') + '" data-w="' + g.pct + '"></div></div><span>' + g.pct + '%</span></div>'; }).join('') + '</div>' +
        (weak.length ? '<h3>Close these gaps first</h3><ol class="gap-list">' + weak.map(function (w) { return '<li><strong>' + esc(w.k) + ':</strong> ' + esc(advice[w.k]) + '</li>'; }).join('') + '</ol>' : '') +
        '<p>Strategist leads readiness work: processes, controls, costing and requirements. When you are ready to implement, Smarkitals Technologies can lead ERP architecture and configuration.</p>' +
        '<div class="actions"><a class="btn btn-primary" href="/contact/?solution=process-redesign-erp-readiness&source=erp-assessment" data-cta="erp-result">Discuss ERP readiness</a><a class="btn btn-ghost" href="/solutions/process-redesign-erp-readiness/">See the engagement</a></div>';
      eres.hidden = false; eres.focus();
      requestAnimationFrame(function () { eres.querySelectorAll('.score-fill').forEach(function (f) { f.style.width = f.dataset.w + '%'; }); });
      track('resource_complete', { tool: 'erp-readiness', result: band[0] });
    });
  }
})();
