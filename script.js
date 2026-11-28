/* =========================================================
   مطعم حمادة — script.js (Vanilla JS, no libraries)
   ========================================================= */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* -------------------------------------------------------
     1) Wait for the logo intro (#hamada-intro) to finish,
        so the hero reveal animations play after it, not under it
     ------------------------------------------------------- */
  function onIntroDone(fn) {
    var done = false;
    var run = function () { if (!done) { done = true; fn(); } };
    var intro = document.getElementById('hamada-intro');
    if (!intro) { run(); return; }
    if ('MutationObserver' in window) {
      new MutationObserver(function () {
        if (intro.classList.contains('hm-done') || !document.body.contains(intro)) run();
      }).observe(intro, { attributes: true, attributeFilter: ['class'] });
    }
    setTimeout(run, 6000);               // safety net
  }

  /* -------------------------------------------------------
     2) SCROLL REVEAL (IntersectionObserver, plays once)
     ------------------------------------------------------- */
  function initReveal() {
    var items = $$('[data-reveal]');
    // stagger children of [data-stagger] groups
    $$('[data-stagger]').forEach(function (g) {
      $$('[data-reveal]', g).forEach(function (el, i) { el.style.setProperty('--d', Math.min(i, 8) * 90 + 'ms'); });
    });
    if (reduceMotion || !('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target;
        el.classList.add('is-in');
        io.unobserve(el);                    // never replays → no annoying flicker
        setTimeout(function () { el.classList.add('is-done'); }, 1600);
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -6% 0px' });
    items.forEach(function (el) { io.observe(el); });

    // the map gets its own trigger (roads draw + pins drop one by one)
    var map = $('#map');
    if (map) {
      var mio = new IntersectionObserver(function (en) {
        if (en[0].isIntersecting) { map.classList.add('is-in'); mio.disconnect(); }
      }, { threshold: 0.25 });
      mio.observe(map);
    }
  }

  /* -------------------------------------------------------
     3) HEADER, NAV, FAB
     ------------------------------------------------------- */
  function initHeader() {
    var header = $('.site-header');
    var fab = $('.fab-call');
    var hero = $('#hero');
    var onScroll = function () {
      var y = window.scrollY;
      header.classList.toggle('is-scrolled', y > 30);
      if (fab) fab.classList.toggle('is-visible', y > (hero ? hero.offsetHeight * .6 : 400));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    var burger = $('#burger'), nav = $('#nav');
    var close = function () { nav.classList.remove('is-open'); burger.setAttribute('aria-expanded', 'false'); burger.setAttribute('aria-label', 'فتح القائمة'); };
    burger.addEventListener('click', function () {
      var open = !nav.classList.contains('is-open');
      nav.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'إغلاق القائمة' : 'فتح القائمة');
    });
    $$('a', nav).forEach(function (a) { a.addEventListener('click', close); });
    document.addEventListener('click', function (e) { if (nav.classList.contains('is-open') && !nav.contains(e.target) && !burger.contains(e.target)) close(); });

    // active section highlight
    if ('IntersectionObserver' in window) {
      var links = $$('.nav a');
      var sio = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          links.forEach(function (l) { l.classList.toggle('is-active', l.getAttribute('href') === '#' + e.target.id); });
        });
      }, { rootMargin: '-45% 0px -50% 0px' });
      $$('main section[id]').forEach(function (s) { sio.observe(s); });
    }
  }

  /* -------------------------------------------------------
     4) MENU TABS
     ------------------------------------------------------- */
  function initMenu() {
    var tabs = $$('.menu-tab');
    var select = function (tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        $('#' + t.getAttribute('aria-controls')).classList.toggle('is-active', on);
      });
      if (focus) tab.focus();
      tab.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduceMotion ? 'auto' : 'smooth' });
    };
    // previous / next buttons under each category
    $$('[data-goto]').forEach(function (b) {
      b.addEventListener('click', function () {
        select($('#tab-' + b.dataset.goto));
        var bar = $('#menuTabs');
        var y = bar.parentNode.getBoundingClientRect().top + window.scrollY - 90;
        window.scrollTo({ top: y, behavior: reduceMotion ? 'auto' : 'smooth' });
      });
    });
    // swipe between categories on phones (RTL: finger to the right = next)
    var panels = $('.menu-panels'), sx = 0, sy = 0;
    if (panels) {
      panels.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
      panels.addEventListener('touchend', function (e) {
        var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
        if (Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 1.6) return;
        var cur = tabs.findIndex(function (t) { return t.getAttribute('aria-selected') === 'true'; });
        var nxt = dx > 0 ? cur + 1 : cur - 1;
        if (nxt >= 0 && nxt < tabs.length) select(tabs[nxt]);
      }, { passive: true });
    }
    // fade hint while more categories are hidden in the bar
    var bar = $('#menuTabs');
    if (bar) {
      var hint = function () { bar.classList.toggle('has-more', bar.scrollWidth - bar.clientWidth - Math.abs(bar.scrollLeft) > 6); };
      bar.addEventListener('scroll', hint, { passive: true }); window.addEventListener('resize', hint); hint();
    }
    tabs.forEach(function (t, i) {
      t.tabIndex = i === 0 ? 0 : -1;
      t.addEventListener('click', function () { select(t); });
      t.addEventListener('keydown', function (e) {
        var k = e.key, n = null;
        if (k === 'ArrowLeft') n = tabs[(i + 1) % tabs.length];          // RTL: left = next
        if (k === 'ArrowRight') n = tabs[(i - 1 + tabs.length) % tabs.length];
        if (n) { e.preventDefault(); select(n, true); }
      });
    });
  }

  /* -------------------------------------------------------
     5) BRANCHES MAP
     ------------------------------------------------------- */
  function initMap() {
    var canvas = $('.map__canvas'); if (!canvas) return;
    var card = $('#mapCard'), title = $('#mapCardTitle'), dir = $('#mapCardDir');
    var area = $('#mapCardArea'), hours = $('#mapCardHours'), hoursRow = $('#mapCardHoursRow');
    var scroller = $('#mapScroll');
    // on phones the map is wider than the screen: start centred
    var centre = function () { if (scroller && scroller.scrollWidth > scroller.clientWidth) scroller.scrollLeft = (scroller.scrollWidth - scroller.clientWidth) / 2; };
    centre(); window.addEventListener('load', centre);
    var pins = $$('.pin'), chips = $$('.branch-chip');
    var current = -1;

    function place(pin) {
      card.hidden = false;
      // use the pin's own map coordinates (independent of hover/drop animations)
      var c = { width: canvas.clientWidth, height: canvas.clientHeight };
      var cw = card.offsetWidth, ch = card.offsetHeight;
      var px = parseFloat(pin.style.getPropertyValue('--x')) / 100 * c.width;
      var py = parseFloat(pin.style.getPropertyValue('--y')) / 100 * c.height - pin.offsetHeight;
      var p = { height: pin.offsetHeight };
      var left = Math.min(Math.max(px - cw / 2, 10), c.width - cw - 10);
      var top = py - ch - 14;                                        // above the pin
      if (top < 10) top = py + p.height + 26;                        // or below it
      top = Math.min(top, c.height - ch - 10);
      card.style.left = left + 'px';
      card.style.top = top + 'px';
    }
    function open(i) {
      var pin = pins[i]; if (!pin) return;
      current = i;
      pins.forEach(function (p, k) { p.classList.toggle('is-active', k === i); p.setAttribute('aria-pressed', String(k === i)); });
      chips.forEach(function (c, k) { c.classList.toggle('is-active', k === i); });
      title.textContent = 'فرع ' + pin.dataset.name;
      area.textContent = pin.dataset.name + '، عمّان';
      hours.textContent = pin.dataset.hours || '';
      hoursRow.hidden = !pin.dataset.hours;
      dir.href = pin.dataset.dir;
      dir.setAttribute('aria-label', 'الاتجاهات إلى فرع ' + pin.dataset.name);
      card.style.animation = 'none'; card.offsetHeight; card.style.animation = '';
      place(pin);
      // keep the opened card in view when the map scrolls sideways (mobile)
      if (scroller && scroller.scrollWidth > scroller.clientWidth) {
        var target = parseFloat(card.style.left) + card.offsetWidth / 2 - scroller.clientWidth / 2;
        scroller.scrollTo({ left: Math.max(0, target), behavior: reduceMotion ? 'auto' : 'smooth' });
      }
    }
    function close() {
      card.hidden = true; current = -1;
      pins.forEach(function (p) { p.classList.remove('is-active'); p.setAttribute('aria-pressed', 'false'); });
      chips.forEach(function (c) { c.classList.remove('is-active'); });
    }
    pins.forEach(function (p, i) { p.addEventListener('click', function (e) { e.stopPropagation(); current === i ? close() : open(i); }); });
    chips.forEach(function (c) {
      c.addEventListener('click', function () {
        var i = +c.dataset.branch; open(i);
        var r = canvas.getBoundingClientRect();
        if (r.top < 0 || r.bottom > window.innerHeight) canvas.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
      });
    });
    $('.map-card__close', card).addEventListener('click', close);
    canvas.addEventListener('click', function (e) { if (!card.contains(e.target) && !e.target.closest('.pin')) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && current > -1) close(); });
    window.addEventListener('resize', function () { if (current > -1) place(pins[current]); });
  }

  /* -------------------------------------------------------
     6) ORDER SHEET (like Google Maps "Order" button)
     ------------------------------------------------------- */
  function initOrder() {
    var sheet = $('#orderSheet'); if (!sheet) return;
    var lastFocus = null;
    var open = function () {
      lastFocus = document.activeElement;
      sheet.hidden = false; sheet.classList.remove('is-closing');
      document.body.style.overflow = 'hidden';
      setTimeout(function () { var f = $('.order-opt', sheet); f && f.focus(); }, 60);
    };
    var close = function () {
      if (sheet.hidden) return;
      sheet.classList.add('is-closing');
      setTimeout(function () { sheet.hidden = true; sheet.classList.remove('is-closing'); document.body.style.overflow = ''; lastFocus && lastFocus.focus(); }, reduceMotion ? 0 : 340);
    };
    $$('[data-open-order]').forEach(function (b) { b.addEventListener('click', open); });
    $$('[data-close-order]', sheet).forEach(function (b) { b.addEventListener('click', close); });
    $$('.order-opt', sheet).forEach(function (a) { a.addEventListener('click', function () { setTimeout(close, 300); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  }

  /* -------------------------------------------------------
     7) GALLERY — tap to pause on touch screens
     ------------------------------------------------------- */
  function initGallery() {
    var m = $('.marquee'); if (!m) return;
    m.addEventListener('touchstart', function () { m.classList.add('is-paused'); }, { passive: true });
    m.addEventListener('touchend', function () { setTimeout(function () { m.classList.remove('is-paused'); }, 1800); }, { passive: true });
  }

  /* -------------------------------------------------------
     8) HERO — slow parallax on the Amman background
     ------------------------------------------------------- */
  function initHeroBg() {
    var bg = $('#heroBg'), hero = $('#hero'); if (!bg || reduceMotion) return;
    var ticking = false;
    var run = function () {
      ticking = false;
      var y = window.scrollY; if (y > hero.offsetHeight) return;
      bg.style.transform = 'translate3d(0,' + (y * 0.25).toFixed(1) + 'px,0) scale(1.04)';
    };
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(run); } }, { passive: true });
    run();
  }

  /* ---------------- boot ---------------- */
  var y = $('#year'); if (y) y.textContent = new Date().getFullYear();
  initHeader(); initMenu(); initMap(); initOrder(); initGallery(); initHeroBg();
  onIntroDone(initReveal);       // reveal animations start after the logo intro
})();
