/*
 * Page behaviour outside the opening (opening.js) and the beans (beans.js).
 * Everything here is optional: with JS off the page is complete.
 *
 *  1. The bar takes the color of the section under it, and marks it in the nav.
 *  2. The request demo: one tap, through the backend and back.
 *  3. SkillResy: the pinned phone changes screen with the step being read.
 *  4. Short loops that belong to one app: reUNITEme's rings, the 340B feed.
 *  5. Toolbox: highlight what went into a project.
 *  6. Copy the email address, Lahore clock, footer year.
 *
 * Scroll-linked movement is CSS (see "Motion" in site.css), not here.
 */
(function () {
  'use strict';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var observes = 'IntersectionObserver' in window;

  /* 1 ─ The bar ────────────────────────────────────────────────────── */
  var bar = $('.bar');
  var themeMeta = $('meta[name="theme-color"]');
  var fields = $$('.opening, .halves, .work__head, .project, .purelogics, .more, .experience, .toolbox, .contact');
  var links = $$('.bar a[href^="#"]').filter(function (a) { return a.getAttribute('href') !== '#top'; });
  var targets = links.map(function (a) { return $(a.getAttribute('href')); });
  var under = null, marked = -1, queued = false;

  function paint() {
    if (!under) return;
    var css = getComputedStyle(under);
    var bg = css.getPropertyValue('--bg').trim(), fg = css.getPropertyValue('--fg').trim();
    bar.style.setProperty('--bar-bg', bg || 'var(--paper)');
    bar.style.setProperty('--bar-fg', fg || 'var(--ink)');
    if (themeMeta) themeMeta.setAttribute('content', bg.charAt(0) === '#' ? bg : '#eef1f6');
  }
  function look() {
    queued = false;
    // A little below the bar, so a section reached from the nav already owns it
    var line = bar.offsetHeight + 24, now = null;
    fields.forEach(function (el) { if (el.getBoundingClientRect().top <= line) now = el; });
    now = now || fields[0];
    if (now !== under) { under = now; paint(); }

    var middle = window.innerHeight * 0.45, current = -1;
    targets.forEach(function (el, i) { if (el && el.getBoundingClientRect().top <= middle) current = i; });
    if (current !== marked) {
      marked = current;
      links.forEach(function (a, i) {
        if (i === current) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
      });
    }
  }
  function queue() { if (!queued) { queued = true; requestAnimationFrame(look); } }
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  window.addEventListener('fieldchange', paint);
  look();

  /* 2 ─ One tap, out and back ──────────────────────────────────────── */
  var trip = $('[data-trip]');
  if (trip) {
    var hops = $$('.hop', trip), rail = $('.hops', trip), run = 0;
    var wait = function (ms) { return new Promise(function (ok) { setTimeout(ok, reduced ? Math.min(ms, 60) : ms); }); };
    var go = async function () {
      var mine = ++run;
      trip.classList.add('is-reset');
      trip.dataset.s = 'idle';
      hops.forEach(function (h) { h.classList.remove('is-on'); });
      rail.classList.remove('is-back');
      void trip.offsetWidth;                       // drop the old run without animating it away
      trip.classList.remove('is-reset');
      trip.dataset.s = 'busy';
      await wait(180);
      for (var i = 0; i < hops.length; i++) {
        if (mine !== run) return;                  // someone pressed again: that run owns the wire
        hops[i].classList.add('is-on');
        await wait(620);
      }
      if (mine !== run) return;
      rail.classList.add('is-back');
      await wait(window.matchMedia('(max-width: 900px)').matches ? 200 : 900);   // stacked, there is no return line
      if (mine === run) trip.dataset.s = 'done';
    };
    $$('[data-trip-run]', trip).forEach(function (b) { b.addEventListener('click', go); });
    if (observes) {
      var once = new IntersectionObserver(function (entries) {
        if (!entries.some(function (e) { return e.isIntersecting; })) return;
        once.disconnect();
        if (!run) setTimeout(function () { if (!run) go(); }, reduced ? 0 : 350);
      }, { threshold: 0.6 });
      once.observe($('.trip__phone', trip));
    }
  }

  /* 3 ─ SkillResy: step and screen ─────────────────────────────────── */
  var story = $('[data-story]');
  if (story) {
    var steps = $$('.step', story), screens = $$('.screens img', story), turn = $('.story__stage .turn', story);
    var setStep = function (at) {
      steps.forEach(function (s, i) { s.classList.toggle('is-on', i === at); });
      // The last step has no screen of its own: it turns the phone over
      var screen = Math.min(at, screens.length - 1);
      screens.forEach(function (img, i) {
        img.classList.toggle('is-on', i === screen);
        img.classList.toggle('is-past', i < screen);
      });
      turn.classList.toggle('is-turned', at >= screens.length);
    };
    setStep(0);
    if (observes) {
      var reader = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) setStep(steps.indexOf(e.target)); });
      }, { rootMargin: '-49% 0px -49% 0px' });
      steps.forEach(function (s) { reader.observe(s); });
    }
  }

  /* 4 ─ Loops with an owner: three rounds each time they come into view ── */
  function whileSeen(el, cls, threshold) {
    if (!el || !observes || reduced) return;
    new IntersectionObserver(function (entries) {
      el.classList.toggle(cls, entries[entries.length - 1].isIntersecting);
    }, { threshold: threshold }).observe(el.closest('.shot, .feed, .chain') || el);
  }
  whileSeen($('.rings'), 'is-ringing', 0.55);
  whileSeen($('[data-feed]'), 'is-moving', 0.7);

  /* 5 ─ Toolbox ────────────────────────────────────────────────────── */
  // Only what each project's own section on this page already names, plus the language under it
  var USED = {
    skillresy: ['Flutter', 'Dart', 'Python', 'Django', 'Django REST Framework', 'PostgreSQL', 'WebSockets', 'live transcription', 'Stripe API', 'Stripe subscriptions', 'Stripe Tax', 'App Store and Play releases'],
    reuniteme: ['Flutter', 'Dart', 'Python', 'Django', 'Django REST Framework', 'WebSockets', 'AES-256', 'biometrics', 'HIPAA', 'text-to-speech', 'App Store and Play releases']
  };
  var box = $('.toolbox');
  $$('.tools dd', box).forEach(function (dd) {
    var names = dd.textContent.replace(/\.$/, '').split(/,\s*(?![^()]*\))/);   // commas, but not the ones inside brackets
    dd.textContent = '';
    names.forEach(function (name, i) {
      var tool = document.createElement('span');
      tool.className = 'tool';
      tool.textContent = name;
      dd.append(tool, i < names.length - 1 ? ', ' : '.');
    });
  });
  var lenses = $$('[data-lens] button', box);
  lenses.forEach(function (b) {
    b.addEventListener('click', function () {
      var app = b.getAttribute('aria-pressed') === 'true' ? '' : b.dataset.app;
      box.dataset.lit = app;
      lenses.forEach(function (o) { o.setAttribute('aria-pressed', String(o.dataset.app === app)); });
      $$('.tool', box).forEach(function (t) { t.classList.toggle('is-lit', !!app && USED[app].indexOf(t.textContent) > -1); });
    });
  });

  /* 6 ─ Small things ───────────────────────────────────────────────── */
  var copy = $('[data-copy]');
  if (copy) {
    if (!navigator.clipboard) copy.parentElement.remove();
    else {
      var label = $('span', copy), rest = label.textContent, back;
      copy.addEventListener('click', function () {
        navigator.clipboard.writeText(copy.dataset.copy).then(function () {
          label.textContent = 'Copied';
        }, function () {
          label.textContent = 'Could not copy';
        }).then(function () {
          clearTimeout(back);
          back = setTimeout(function () { label.textContent = rest; }, 1800);
        });
      });
    }
  }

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
