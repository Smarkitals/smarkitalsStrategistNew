/* Site-wide behaviour: navigation, tabs, reveals, search, analytics. ~6 KB, no dependencies. */
(function () {
  'use strict';
  var d = document, html = d.documentElement;
  if ('IntersectionObserver' in window) html.classList.add('io');

  /* ---------- Analytics: event names + non-personal parameters only ---------- */
  var SAFE = /^(service|solution|tool|kind|result|domain|source|cta|step|count|band)$/;
  window.smkTrack = function (event, params) {
    var clean = {};
    for (var k in params || {}) if (SAFE.test(k)) clean[k] = String(params[k]).slice(0, 80);
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(Object.assign({ event: event }, clean));
    if (typeof window.gtag === 'function') window.gtag('event', event, clean);
  };
  d.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a');
    if (!a) return;
    if (a.dataset.outbound) smkTrack('outbound_click', { domain: a.dataset.outbound });
    else if (a.dataset.cta) smkTrack('cta_click', { cta: a.dataset.cta, service: a.dataset.service || a.dataset.solution || '' });
  });

  /* ---------- Navigation ---------- */
  var nav = d.getElementById('site-nav');
  var menuBtn = d.querySelector('[data-menu-toggle]');
  var desktop = window.matchMedia('(min-width: 1061px)');
  function closeAll(except) {
    d.querySelectorAll('.nav-item.open').forEach(function (li) {
      if (li === except) return;
      li.classList.remove('open');
      var b = li.querySelector('.drop-toggle'); if (b) b.setAttribute('aria-expanded', 'false');
    });
  }
  d.querySelectorAll('.nav-item.has-drop').forEach(function (li) {
    var btn = li.querySelector('.drop-toggle'), t;
    btn.addEventListener('click', function () {
      var open = !li.classList.contains('open');
      closeAll(li);
      li.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', String(open));
    });
    li.addEventListener('mouseenter', function () { if (!desktop.matches) return; clearTimeout(t); closeAll(li); li.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); });
    li.addEventListener('mouseleave', function () { if (!desktop.matches) return; t = setTimeout(function () { li.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }, 160); });
    li.addEventListener('focusout', function (e) { if (desktop.matches && !li.contains(e.relatedTarget)) { li.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); } });
  });
  d.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var open = d.querySelector('.nav-item.open');
    if (open) { closeAll(); open.querySelector('.drop-toggle').focus(); }
    else if (nav && nav.classList.contains('open')) { toggleMenu(false); menuBtn.focus(); }
  });
  d.addEventListener('click', function (e) { if (desktop.matches && !e.target.closest('.nav-item')) closeAll(); });
  function toggleMenu(open) {
    nav.classList.toggle('open', open);
    d.body.classList.toggle('nav-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    if (open) { var f = nav.querySelector('a'); f && f.focus(); }
  }
  if (menuBtn) menuBtn.addEventListener('click', function () { toggleMenu(!nav.classList.contains('open')); });
  desktop.addEventListener && desktop.addEventListener('change', function () { toggleMenu(false); closeAll(); });

  /* ---------- Tabs (homepage "What are you working on?") ---------- */
  d.querySelectorAll('[data-tabs]').forEach(function (root) {
    var tabs = [].slice.call(root.querySelectorAll('[role=tab]'));
    function select(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
        d.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
      if (focus) tab.focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(t); });
      t.addEventListener('keydown', function (e) {
        var n = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
        if (e.key === 'Home') n = -i; if (e.key === 'End') n = tabs.length - 1 - i;
        if (n === undefined) return;
        e.preventDefault(); select(tabs[(i + n + tabs.length) % tabs.length], true);
      });
    });
  });

  /* ---------- Reveal on scroll ---------- */
  if (html.classList.contains('io')) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    d.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });
    setTimeout(function () { d.querySelectorAll('.reveal:not(.in)').forEach(function (el) { if (el.getBoundingClientRect().top < innerHeight) el.classList.add('in'); }); }, 1500);
  }

  /* ---------- Search ---------- */
  var SYN = {
    'outsourced accounts': 'bookkeeping accounting back office', 'cash stuck in stock': 'inventory working capital stock',
    'process audit': 'internal audit controls process', 'ngo': 'nonprofit npo', 'cfo': 'finance fractional cfo',
    'coo': 'operations fractional coo', 'gst': 'tax compliance', 'itr': 'income tax', 'hiring': 'recruitment hr',
    'debtors': 'receivables collections', 'erp': 'erp readiness process', 'csr': 'csr programme nonprofit',
    'payroll': 'hr payroll back office', 'sop': 'sops process operations', 'margin': 'profitability margins costing',
    'startup': 'launch new business', 'd2c': 'ecommerce d2c', 'amazon': 'marketplace ecommerce', 'audit': 'internal audit assurance'
  };
  var LABEL = { Service: 'Services', Solution: 'Solutions', Industry: 'Industries', Tool: 'Tools', Insight: 'Insights', Leadership: 'Leadership', Page: 'Pages' };
  var index = null, loading = null;
  function load() {
    if (index) return Promise.resolve(index);
    return loading || (loading = fetch('/search-index.json').then(function (r) { return r.json(); }).then(function (j) { return (index = j); }));
  }
  function norm(s) { return s.toLowerCase().replace(/[^a-z0-9\s-]/g, ' ').replace(/\s+/g, ' ').trim(); }
  function search(q) {
    q = norm(q); if (!q) return [];
    var expanded = q;
    Object.keys(SYN).forEach(function (k) { if (q.indexOf(k) > -1) expanded += ' ' + SYN[k]; });
    var terms = expanded.split(' ').filter(function (t) { return t.length > 1 && !/^(the|and|for|my|our|a|of|in|to|is|with|how)$/.test(t); });
    return index.map(function (r) {
      var t = r.t.toLowerCase(), n = r.n.toLowerCase(), w = r.w.toLowerCase(), dsc = r.d.toLowerCase(), s = 0;
      if (w.split('|').indexOf(q) > -1) s += 40;
      if (t.indexOf(q) > -1 || n.indexOf(q) > -1) s += 30;
      if (w.indexOf(q) > -1) s += 15;
      terms.forEach(function (term) {
        if (n.indexOf(term) > -1 || t.indexOf(term) > -1) s += 6;
        if (w.indexOf(term) > -1) s += 5;
        if (dsc.indexOf(term) > -1) s += 2;
        if (r.x.indexOf(term) > -1) s += 1;
      });
      return { r: r, s: s };
    }).filter(function (x) { return x.s >= 5; }).sort(function (a, b) { return b.s - a.s; }).slice(0, 18);
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function render(el, q) {
    if (!norm(q)) { el.innerHTML = ''; return; }
    var res = search(q);
    if (!res.length) {
      el.innerHTML = '<div class="sr-empty"><p>No results for “' + esc(q) + '”. Try a broader term, or start from one of these:</p><div class="chip-list">' +
        [['Outsourced accounts', '/services/finance-accounts/'], ['Cash stuck in stock', '/solutions/profitability-working-capital/'], ['Process audit', '/services/assurance-specialised-advisory/'], ['Business diagnostic', '/tools/business-diagnostic/'], ['All services', '/services/'], ['Contact us', '/contact/']]
          .map(function (c) { return '<a class="chip" href="' + c[1] + '">' + c[0] + '</a>'; }).join('') + '</div></div>';
      smkTrack('search', { result: 'none' });
      return;
    }
    var groups = {};
    res.forEach(function (x) { (groups[x.r.k] = groups[x.r.k] || []).push(x.r); });
    var order = []; res.forEach(function (x) { if (order.indexOf(x.r.k) < 0) order.push(x.r.k); });
    el.innerHTML = order.map(function (k) {
      return '<div class="sr-group"><h3>' + LABEL[k] + '</h3><ul>' + groups[k].map(function (r) {
        return '<li><a href="' + r.u + '"><strong>' + esc(r.n) + '</strong><span>' + esc(r.d) + '</span></a></li>';
      }).join('') + '</ul></div>';
    }).join('');
    smkTrack('search', { result: 'hit', count: res.length });
  }
  function bindInput(input, out) {
    var t;
    input.addEventListener('input', function () { clearTimeout(t); t = setTimeout(function () { load().then(function () { render(out, input.value); }); }, 120); });
    input.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowDown') return;
      var first = out.querySelector('a'); if (first) { e.preventDefault(); first.focus(); }
    });
  }
  var dlg = d.getElementById('search-dialog');
  if (dlg && typeof dlg.showModal === 'function') {
    var dIn = dlg.querySelector('[data-search-input]'), dOut = dlg.querySelector('[data-search-results]');
    bindInput(dIn, dOut);
    d.querySelectorAll('[data-search-open]').forEach(function (a) {
      a.addEventListener('click', function (e) { e.preventDefault(); dlg.showModal(); dIn.focus(); load(); });
    });
    dlg.querySelector('[data-search-close]').addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    d.addEventListener('keydown', function (e) {
      if ((e.key === '/' && !/input|textarea|select/i.test(e.target.tagName)) || ((e.metaKey || e.ctrlKey) && e.key === 'k')) { e.preventDefault(); dlg.showModal(); dIn.focus(); load(); }
    });
  }
  var page = d.querySelector('[data-search-page]');
  if (page) {
    var pIn = page.querySelector('[data-search-input]'), pOut = page.querySelector('[data-search-results]');
    bindInput(pIn, pOut);
    var q = new URLSearchParams(location.search).get('q') || '';
    pIn.value = q;
    if (q) load().then(function () { render(pOut, q); });
    pIn.focus();
  }
})();
