/* =========================================================
   مطعم حمادة — script.js (Vanilla JS, no libraries)
   ========================================================= */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* -------------------------------------------------------
     1) INTRO — cinematic logo reveal (Web Animations API)
     ------------------------------------------------------- */
  var intro = $('#intro');
  var introDone = false;
  var afterIntro = [];
  function onIntroDone(fn) { introDone ? fn() : afterIntro.push(fn); }

  function finishIntro(fast) {
    if (introDone) return;
    introDone = true;
    try { sessionStorage.setItem('hamada-intro-seen', '1'); } catch (e) {}
    var cleanup = function () {
      root.classList.remove('intro-on');
      if (intro && intro.parentNode) intro.parentNode.removeChild(intro);
      afterIntro.forEach(function (fn) { fn(); });
      afterIntro = [];
    };
    if (!intro || fast || !intro.animate) { cleanup(); return; }
    var stage = $('#introStage');
    stage.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.06)', opacity: 0 }], { duration: 650, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'forwards' });
    var a = intro.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 650, delay: 120, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'forwards' });
    a.onfinish = cleanup;
  }

  function playIntro() {
    if (!root.classList.contains('intro-on') || !intro) { introDone = true; return; }
    $('#introSkip').addEventListener('click', function () { finishIntro(false); });

    var layer = function (n) { return $('.intro-layer[data-layer="' + n + '"]', intro); };
    var all = $$('.intro-layer', intro);

    if (reduceMotion || !Element.prototype.animate) {
      all.forEach(function (el) { el.style.opacity = 1; });
      setTimeout(function () { finishIntro(reduceMotion); }, 900);
      return;
    }

    var EASE = 'cubic-bezier(.16,1,.3,1)';      // smooth expo-out
    var EASE_SOFT = 'cubic-bezier(.22,1,.36,1)';
    function anim(el, frames, delay, dur, ease) {
      if (!el) return;
      el.animate(frames, { delay: delay, duration: dur, easing: ease || EASE, fill: 'both' });
    }

    // 0.0 – 0.4s : background fade-in
    intro.animate([{ backgroundColor: '#fffdf4' }, { backgroundColor: '#fffae7' }], { duration: 400, fill: 'both' });

    // 0.3 – 1.5s : decorative elements, each with its own entrance
    anim(layer('leaves'), [
      { opacity: 0, transform: 'translateY(-150%) rotate(-40deg) scale(.85)' },
      { opacity: 1, offset: .35 },
      { opacity: 1, transform: 'translateY(0) rotate(0) scale(1)' }], 300, 1050);
    anim(layer('sun'), [
      { opacity: 0, transform: 'scale(.25) rotate(-110deg)' },
      { opacity: 1, offset: .4 },
      { opacity: 1, transform: 'scale(1) rotate(0)' }], 430, 1000);
    anim(layer('citrus'), [
      { opacity: 0, transform: 'translateY(150%) rotate(80deg)' },
      { opacity: 1, offset: .35 },
      { opacity: 1, transform: 'translateY(0) rotate(0)' }], 540, 1050);
    var plant = layer('plant');
    if (plant) plant.style.transformOrigin = '50% 100%';
    anim(plant, [
      { opacity: 0, transform: 'translateY(55%) scaleY(.35)' },
      { opacity: 1, offset: .3 },
      { opacity: 1, transform: 'translateY(0) scaleY(1)' }], 680, 950);

    // 0.6 – 2.0s : Arabic "حمادة" written right → left by one continuous "pen"
    var stage = $('#introStage');
    var pen = $('#introPen');
    var PEN_START = 650, PEN_END = 1950;           // ms
    var X_RIGHT = 64.6, X_LEFT = 8.0;               // % of logo width (right edge → left edge of the word)
    var penAt = function (xPct) { return PEN_START + (X_RIGHT - xPct) / (X_RIGHT - X_LEFT) * (PEN_END - PEN_START); };
    ['ar-hma', 'ar-dal', 'ar-ha'].forEach(function (n) {
      var el = layer(n); if (!el) return;
      var x0 = parseFloat(el.style.left), x1 = x0 + parseFloat(el.style.width);
      var start = penAt(x1), end = penAt(x0);
      el.animate([
        { opacity: 1, clipPath: 'inset(-5% -5% -5% 106%)', transform: 'translateX(1.5%) translateY(4%)', filter: 'blur(3px)' },
        { opacity: 1, clipPath: 'inset(-5% -5% -5% 0%)', transform: 'translateX(0) translateY(0)', filter: 'blur(0px)' }
      ], { delay: start, duration: Math.max(260, end - start) + 180, easing: 'cubic-bezier(.45,.05,.35,1)', fill: 'both' });
    });
    if (pen) {
      var w = stage.getBoundingClientRect().width;
      var travel = -(X_RIGHT - X_LEFT) / 100 * w;
      pen.animate([
        { opacity: 0, transform: 'translateX(0)' },
        { opacity: 1, offset: .08 },
        { opacity: .9, offset: .9 },
        { opacity: 0, transform: 'translateX(' + travel + 'px)' }
      ], { delay: PEN_START, duration: PEN_END - PEN_START + 120, easing: 'linear', fill: 'both' });
    }
    anim(layer('ar-reg'), [{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(1)' }], 2000, 500);

    // 1.2 – 2.2s : English "hamada" letter by letter, left → right
    for (var i = 1; i <= 6; i++) {
      anim(layer('en-' + i), [
        { opacity: 0, transform: 'translateY(38%) scale(.72)' },
        { opacity: 1, transform: 'translateY(0) scale(1)' }], 1200 + (i - 1) * 85, 620, EASE_SOFT);
    }
    anim(layer('en-reg'), [{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(1)' }], 1900, 500);

    // 2.2 – 2.9s : final assembly — settle + light sweep
    stage.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.025)', offset: .45 }, { transform: 'scale(1)' }],
      { delay: 2150, duration: 800, easing: 'cubic-bezier(.45,0,.2,1)', fill: 'both' });
    var sweep = $('#introSweep');
    if (sweep) sweep.animate([
      { opacity: 0, backgroundPosition: '120% 0' },
      { opacity: 1, offset: .2 },
      { opacity: 1, offset: .8 },
      { opacity: 0, backgroundPosition: '-20% 0' }
    ], { delay: 2250, duration: 750, easing: 'ease-in-out', fill: 'both' });

    // 2.9 – 3.3s : hold, then reveal the website
    setTimeout(function () { finishIntro(false); }, 3300);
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
      title.textContent = pin.dataset.name;
      dir.href = pin.dataset.dir;
      dir.setAttribute('aria-label', 'الاتجاهات إلى فرع ' + pin.dataset.name);
      card.style.animation = 'none'; card.offsetHeight; card.style.animation = '';
      place(pin);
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

  /* ---------------- boot ---------------- */
  var y = $('#year'); if (y) y.textContent = new Date().getFullYear();
  initHeader(); initMenu(); initMap(); initOrder(); initGallery();
  onIntroDone(initReveal);       // reveal animations start after the intro, not under it
  playIntro();
  if (!root.classList.contains('intro-on')) { introDone = true; afterIntro.forEach(function (f) { f(); }); afterIntro = []; }
})();
