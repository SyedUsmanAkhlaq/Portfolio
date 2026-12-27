/*
 * Page behaviour. Everything here is optional: with JS off the page is complete,
 * and with reduced motion on the screens simply appear.
 *
 *  1. The opening: picking an app (fan.js moves the prints) also tints the
 *     opening and updates the caption link.
 *  2. Screens rise into place once as they enter the viewport.
 *  3. The nav marks the section being read.
 *  4. A live Lahore clock and the footer year.
 */
(function () {
  'use strict';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* 1 ─ Opening: pick an app ───────────────────────────────────────── */
  var opening = $('#opening');
  var picks = $$('.other button', opening);
  var roleEl = $('[data-pick-role]', opening);
  var nameEl = $('[data-pick-name]', opening);
  var linkEl = $('[data-pick-link]', opening);

  function applyPick(button) {
    if (!button) return;
    opening.style.setProperty('--tint', button.dataset.tint);
    roleEl.textContent = button.dataset.role;
    nameEl.textContent = button.dataset.name;
    linkEl.setAttribute('href', button.dataset.href);
  }
  // fan.js dispatches this when a print comes forward, from a thumbnail or a click on the print itself
  opening.addEventListener('fanchange', function (e) { applyPick(picks[e.detail.index]); });

  /* 2 ─ Screens rise in once ───────────────────────────────────────── */
  var targets = $$('[data-reveal]');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
    targets.forEach(function (el) { io.observe(el); });
  } else {
    targets.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* 3 ─ Nav: mark the section in view ──────────────────────────────── */
  var ids = ['work', 'more', 'experience', 'skills', 'contact'];
  var sections = ids.map(function (id) { return document.getElementById(id); }).filter(Boolean);
  function mark(id) {
    $$('.bar a[href^="#"]').forEach(function (a) {
      if (a.getAttribute('href') === '#' + id) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
  }
  if ('IntersectionObserver' in window && sections.length) {
    var seen = {};
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { seen[e.target.id] = e.isIntersecting; });
      var current = null;
      sections.forEach(function (s) { if (seen[s.id]) current = s.id; });
      mark(current);
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* 4 ─ Lahore clock, footer year ──────────────────────────────────── */
  var clock = $('[data-clock]');
  function tick() {
    if (!clock) return;
    try {
      clock.textContent = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Karachi' }).format(new Date());
    } catch (err) { /* keep the placeholder */ }
  }
  tick();
  setInterval(tick, 20000);
  var year = $('[data-year]');
  if (year) year.textContent = new Date().getFullYear();

  window.__ready = true;
}());
