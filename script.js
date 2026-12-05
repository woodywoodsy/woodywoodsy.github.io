/* 우디우시 WOODY_WOODSY */
(function () {
  'use strict';

  /* ── header state ─────────────────────────────────────── */
  var head = document.getElementById('siteHead');
  var onScroll = function () {
    head.classList.toggle('is-stuck', window.scrollY > 12);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ── mobile nav ───────────────────────────────────────── */
  var toggle = document.getElementById('navToggle');
  var nav = document.getElementById('nav');

  function closeNav() {
    nav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', '메뉴 열기');
  }

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeNav();
    });
    window.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeNav();
    });
  }

  /* ── reveal on scroll ─────────────────────────────────── */
  var reveals = document.querySelectorAll('.reveal');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!('IntersectionObserver' in window) || reduce) {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  }

  /* ── collection categories ────────────────────────────── */
  var cats = document.getElementById('cats');
  var catItems = Array.prototype.slice.call(document.querySelectorAll('.collection-item'));
  var workCards = Array.prototype.slice.call(document.querySelectorAll('.work-card'));
  var catStatus = document.getElementById('catsStatus');

  function markFirstVisible() {
    var first = true;
    catItems.forEach(function (item) {
      item.classList.toggle('is-first', !item.hidden && first);
      if (!item.hidden) first = false;
    });
  }

  /* the index grid mirrors the filter. On a two-column phone grid an odd
     number of visible cards leaves one card alone on the last row, so it is
     centred instead of hanging on the left edge. */
  function syncWorkCards(key) {
    var shown = 0;
    var last = null;
    workCards.forEach(function (card) {
      var on = key === 'all' || card.getAttribute('data-category') === key;
      card.hidden = !on;
      if (on) { shown++; last = card; }
    });
    workCards.forEach(function (card) {
      card.classList.toggle('is-lone', card === last && shown % 2 === 1);
    });
  }

  function filterCollection(key, label) {
    catItems.forEach(function (item) {
      var on = key === 'all' || item.getAttribute('data-category') === key;
      item.hidden = !on;
      if (on) item.classList.add('is-visible');
    });
    markFirstVisible();
    syncWorkCards(key);

    var buttons = cats.querySelectorAll('.cat');
    Array.prototype.forEach.call(buttons, function (btn) {
      var on = btn.getAttribute('data-filter') === key;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });

    if (catStatus) catStatus.textContent = label + ' 작품을 보고 있습니다.';
  }

  if (cats && catItems.length) {
    markFirstVisible();
    syncWorkCards('all');
    cats.addEventListener('click', function (e) {
      var btn = e.target.closest('.cat');
      if (!btn) return;
      var key = btn.getAttribute('data-filter');
      var label = btn.getAttribute('data-label') || (btn.textContent || '').trim();
      filterCollection(key, label);
    });
  }

  /* ── lightbox ────────────────────────────────────────── */
  var lb = document.getElementById('lightbox');
  var lbImg = document.getElementById('lbImg');
  var lbCap = document.getElementById('lbCap');
  var lbClose = document.getElementById('lbClose');
  var lbPrev = document.getElementById('lbPrev');
  var lbNext = document.getElementById('lbNext');

  var groups = {};
  document.querySelectorAll('[data-lightbox]').forEach(function (btn) {
    var key = btn.getAttribute('data-lightbox');
    (groups[key] = groups[key] || []).push(btn);
    btn.addEventListener('click', function () {
      openLightbox(key, Number(btn.getAttribute('data-index')) || 0);
    });
  });

  var currentKey = null;
  var currentIndex = 0;

  function items(key) {
    return (groups[key] || []).map(function (btn) {
      var img = btn.querySelector('img');
      return { src: img.getAttribute('src'), alt: img.getAttribute('alt') || '' };
    });
  }

  function render() {
    var list = items(currentKey);
    if (!list.length) return;
    var item = list[currentIndex];
    lbImg.setAttribute('src', item.src);
    lbImg.setAttribute('alt', item.alt);
    lbCap.textContent = item.alt;
    var many = list.length > 1;
    lbPrev.hidden = !many;
    lbNext.hidden = !many;
  }

  function openLightbox(key, index) {
    currentKey = key;
    currentIndex = index;
    render();
    lb.hidden = false;
    document.body.classList.add('lb-open');
    lbClose.focus();
    document.addEventListener('keydown', onKey);
  }

  function closeLightbox() {
    lb.hidden = true;
    document.body.classList.remove('lb-open');
    document.removeEventListener('keydown', onKey);
  }

  function step(dir) {
    var list = items(currentKey);
    if (!list.length) return;
    currentIndex = (currentIndex + dir + list.length) % list.length;
    render();
  }

  function onKey(e) {
    if (e.key === 'Escape') closeLightbox();
    else if (e.key === 'ArrowRight') step(1);
    else if (e.key === 'ArrowLeft') step(-1);
  }

  if (lb) {
    lbClose.addEventListener('click', closeLightbox);
    lbPrev.addEventListener('click', function () { step(-1); });
    lbNext.addEventListener('click', function () { step(1); });
    lb.addEventListener('click', function (e) {
      if (e.target === lb) closeLightbox();
    });

    /* swipe on touch devices */
    var startX = null;
    lb.addEventListener('touchstart', function (e) {
      startX = e.touches[0].clientX;
    }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      if (startX === null) return;
      var dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
      startX = null;
    }, { passive: true });
  }

  /* ── year ─────────────────────────────────────────────── */
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
