/*
 * The opening. The headline says "I build the app, and the backend behind it",
 * and the cards act that out: each has the app on the front and its backend on
 * the back. fan.js moves the cards; this file turns them over, tints the page,
 * and plays through the four apps until someone takes over.
 *
 * It plays only while it is on screen, stops for good on the first click, waits
 * while the pointer or the keyboard is on it, and never starts by itself with
 * reduced motion. The pause button is always there.
 */
(function () {
  'use strict';

  var opening = document.getElementById('opening');
  if (!opening) return;
  var $ = function (sel) { return opening.querySelector(sel); };
  var $$ = function (sel) { return Array.prototype.slice.call(opening.querySelectorAll(sel)); };

  var FRONT = 2800;   // ms on the app before the card turns over
  var BACK = 4400;    // ms on the backend, longer because it is read
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  var stage = $('.opening__stage');
  var fan = $('.fan');
  var cards = $$('.card');
  var picks = $$('.other button');
  var fills = picks.map(function (b) { return b.querySelector('.dwell'); });
  var flips = $$('[data-flip]');
  var play = $('[data-play]');
  var caption = $('.pick-caption');

  var index = 0;
  var side = 'app';
  var auto = !reduce.matches;
  var elapsed = -700;           // let the cards land before the clock starts
  var visible = false, hovering = false, focused = false;
  var raf = 0, last = 0;

  /* ─ What is showing ─────────────────────────────────────────────── */
  function show(nextSide) {
    side = nextSide;
    opening.dataset.side = side;
    cards.forEach(function (card, i) {
      var turned = i === index && side === 'back';
      card.classList.toggle('is-turned', turned);
      card.querySelector('.back').setAttribute('aria-hidden', String(!turned));
      card.querySelector('.phone').setAttribute('aria-hidden', String(turned));
    });
    flips.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.flip === side)); });
  }

  function describe(button) {
    opening.style.setProperty('--tint', button.dataset.tint);
    opening.style.setProperty('--accent', button.dataset.accent);
    $('[data-pick-role]').textContent = button.dataset.role;
    $('[data-pick-name]').textContent = button.dataset.name;
    $('[data-pick-link]').setAttribute('href', button.dataset.href);
    // main.js colors the bar from the section under it, so tell it the tint moved
    window.dispatchEvent(new Event('fieldchange'));
  }

  // fan.js fires this whenever another card comes forward, whoever asked for it
  opening.addEventListener('fanchange', function (e) {
    index = e.detail.index;
    describe(picks[index]);
    show('app');
    progress();
  });

  /* ─ The clock ───────────────────────────────────────────────────── */
  function progress() {
    var k = Math.max(0, Math.min(1, elapsed / (FRONT + BACK)));
    fills.forEach(function (el, i) {
      el.style.transform = auto && i === index ? 'scaleX(' + k.toFixed(4) + ')' : '';
    });
  }
  function frame(now) {
    raf = 0;
    if (!auto || !visible || document.hidden) return;
    var dt = Math.min(64, now - last);
    last = now;
    if (!hovering && !focused) {
      elapsed += dt;
      if (elapsed >= FRONT && side === 'app') show('back');
      if (elapsed >= FRONT + BACK) { elapsed = 0; fan.select((index + 1) % cards.length); }
      progress();
    }
    raf = requestAnimationFrame(frame);
  }
  function wake() {
    if (raf || !auto || !visible || document.hidden) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }
  function setAuto(on) {
    auto = on;
    opening.classList.toggle('is-paused', !on);
    play.setAttribute('aria-label', on ? 'Pause the slideshow' : 'Play the slideshow');
    // Only announce changes someone asked for
    caption.setAttribute('aria-live', on ? 'off' : 'polite');
    if (on) elapsed = side === 'back' ? FRONT : 0;
    progress();
    wake();
  }

  /* ─ Taking over ─────────────────────────────────────────────────── */
  // Capture, so the clock is off before fan.js handles the same click
  $('.other').addEventListener('click', function () { setAuto(false); }, true);
  flips.forEach(function (b) {
    b.addEventListener('click', function () { setAuto(false); show(b.dataset.flip); });
  });
  fan.addEventListener('click', function (e) {
    var hit = cards.findIndex(function (c) { return c.contains(e.target); });
    setAuto(false);
    if (hit === index) show(side === 'app' ? 'back' : 'app');   // the others are fan.js's
  }, true);
  play.addEventListener('click', function () { setAuto(!auto); });

  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    fan.addEventListener('pointerenter', function () { hovering = true; });
    fan.addEventListener('pointerleave', function () { hovering = false; });
  }
  stage.addEventListener('focusin', function (e) { focused = e.target.matches(':focus-visible') && e.target !== play; });
  stage.addEventListener('focusout', function () { focused = false; });
  document.addEventListener('visibilitychange', wake);
  new IntersectionObserver(function (entries) {
    visible = entries[entries.length - 1].isIntersecting;
    wake();
  }, { threshold: 0.35 }).observe(stage);

  /* ─ The fan leans toward the pointer, on a spring ────────────────── */
  if (!reduce.matches && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    var to = { x: 0, y: 0 }, at = { x: 0, y: 0 }, v = { x: 0, y: 0 }, tilting = 0, then = 0;
    var spring = function (now) {
      var dt = Math.min(0.032, (now - then) / 1000), moving = false;
      then = now;
      ['x', 'y'].forEach(function (a) {
        v[a] += ((to[a] - at[a]) * 120 - v[a] * 17) * dt;
        at[a] += v[a] * dt;
        if (Math.abs(to[a] - at[a]) > 0.01 || Math.abs(v[a]) > 0.01) moving = true;
      });
      fan.style.transform = 'perspective(1400px) rotateX(' + at.y.toFixed(3) + 'deg) rotateY(' + at.x.toFixed(3) + 'deg)';
      tilting = moving ? requestAnimationFrame(spring) : 0;
    };
    var lean = function (x, y) {
      to.x = x; to.y = y;
      if (!tilting) { then = performance.now(); tilting = requestAnimationFrame(spring); }
    };
    opening.addEventListener('pointermove', function (e) {
      var r = opening.getBoundingClientRect();
      lean(((e.clientX - r.left) / r.width - 0.5) * 11, -((e.clientY - r.top) / r.height - 0.5) * 7);
    });
    opening.addEventListener('pointerleave', function () { lean(0, 0); });
  }

  show('app');
  setAuto(auto);
  elapsed = -700;
  progress();
}());
