/*
 * Product mockup choreography. Only SKYWIREme has one: it has no store listing,
 * so there are no real screenshots to show. The other three products use the
 * store screenshots in the WebGL scene (scene.js).
 *
 * A demo is a script of beats (wait, move the cursor, press, change state).
 * It plays only while it is on screen. With reduced motion it shows its poster
 * frame: the payoff, with the result left on screen.
 */
(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var STOP = {};

  // ─── Fit each fixed-size stage to its column ───────────────────────
  function fit(frame) {
    var stage = frame.querySelector('.stage');
    var W = +frame.dataset.w, H = +frame.dataset.h;
    var min = +(frame.dataset.minScale || 0);
    var avail = frame.clientWidth;
    // A window demo gets its own compact design in a phone column, not a squeeze
    var compact = !!frame.dataset.cw && avail < W * 0.8;
    stage.classList.toggle('is-compact', compact);
    if (compact) { W = +frame.dataset.cw; H = +frame.dataset.ch; min = 0; }
    var s = Math.min(1, avail / W);
    if (min && s < min) s = min; // below this, crop the sides instead of shrinking type further
    stage.style.width = W + 'px';
    stage.style.height = H + 'px';
    var left = (avail - W * s) / 2; // centred; negative means both sides are cropped
    stage.style.transform = 'translate(' + left + 'px, 0) scale(' + s + ')';
    stage.dataset.scale = s;
    frame.style.height = Math.round(H * s) + 'px';
  }
  var frames = Array.prototype.slice.call(document.querySelectorAll('.stage-frame'));
  frames.forEach(fit);
  if ('ResizeObserver' in window) {
    var ro = new ResizeObserver(function (entries) { entries.forEach(function (e) { fit(e.target); }); });
    frames.forEach(function (f) { ro.observe(f); });
  } else {
    window.addEventListener('resize', function () { frames.forEach(fit); });
  }

  // ─── Helpers ───────────────────────────────────────────────────────
  function $(root, sel) { return root.querySelector(sel); }
  function $$(root, sel) { return Array.prototype.slice.call(root.querySelectorAll(sel)); }

  // Centre of an element in the stage's own (unscaled) coordinates
  function centre(stage, el) {
    var s = +stage.dataset.scale || 1;
    var a = el.getBoundingClientRect(), b = stage.getBoundingClientRect();
    return { x: (a.left - b.left + a.width / 2) / s, y: (a.top - b.top + a.height / 2) / s };
  }

  // Run a number from a to b, writing it with fmt; resolves when done
  function tween(t, ms, from, to, each) {
    return new Promise(function (resolve, reject) {
      var start = performance.now();
      function frame(now) {
        if (t.gen !== t.stage._gen) return reject(STOP);
        var k = Math.min(1, (now - start) / ms);
        each(from + (to - from) * k, k);
        if (k < 1) requestAnimationFrame(frame); else resolve();
      }
      requestAnimationFrame(frame);
    });
  }

  function toolkit(stage) {
    var gen = stage._gen;
    var cursor = $(stage, '.cursor');
    var t = {
      stage: stage,
      gen: gen,
      wait: function (ms) {
        return new Promise(function (resolve, reject) {
          setTimeout(function () { stage._gen === gen ? resolve() : reject(STOP); }, ms);
        });
      },
      // Cursor: glide to a target, offset a little so the tip lands inside it
      point: function (el, dx, dy) {
        var p = centre(stage, el);
        cursor.style.setProperty('--x', (p.x + (dx || 0) - 3) + 'px');
        cursor.style.setProperty('--y', (p.y + (dy || 0) - 3) + 'px');
        return t.wait(950);
      },
      click: function (el) {
        cursor.classList.add('is-down');
        el.classList.add('is-down');
        return t.wait(140).then(function () {
          cursor.classList.remove('is-down');
          el.classList.remove('is-down');
        });
      },
      tween: function (ms, a, b, each) { return tween(t, ms, a, b, each); }
    };
    return t;
  }

  // Move the cursor somewhere without animating (for resets)
  function park(stage, x, y) {
    var c = $(stage, '.cursor');
    if (!c) return;
    c.style.transition = 'none';
    c.style.setProperty('--x', x + 'px');
    c.style.setProperty('--y', y + 'px');
    void c.offsetWidth;
    c.style.transition = '';
  }

  // Apply a reset without letting its transitions play
  function instantly(stage, fn) {
    stage.classList.add('no-anim');
    fn();
    void stage.offsetWidth;
    stage.classList.remove('no-anim');
  }
  var css = document.createElement('style');
  css.textContent = '.stage.no-anim, .stage.no-anim * { transition: none !important; }';
  document.head.appendChild(css);

  // ─── SKYWIREme broadcast ───────────────────────────────────────────
  var TOTAL = 248;
  function setMeter(m, v) {
    $(m, '[data-count]').textContent = Math.round(v);
    $(m, '.bc-meter__bar b').style.setProperty('--p', v / TOTAL);
  }
  var broadcast = {
    reset: function (st) {
      st.dataset.s = '';
      $(st, '[data-target="voice"]').classList.remove('is-on');
      $$(st, '.bc-meter').forEach(function (m) { setMeter(m, 0); });
      $(st, '[data-ch="voice"]').classList.add('is-off');
      $(st, '[data-ack]').textContent = '0';
      $(st, '.bc-status').style.opacity = '';
      park(st, 640, 470);
    },
    poster: function (st) {
      st.dataset.s = 'sent';
      $(st, '[data-target="voice"]').classList.add('is-on');
      $(st, '[data-ch="voice"]').classList.remove('is-off');
      $$(st, '.bc-meter').forEach(function (m) { setMeter(m, TOTAL); });
      $(st, '[data-ack]').textContent = '191';
      var send = $(st, '[data-target="send"]');
      var p = centre(st, send);
      park(st, p.x + 90, p.y + 22);
    },
    run: async function (st, t) {
      var voice = $(st, '[data-target="voice"]');
      var send = $(st, '[data-target="send"]');
      var meters = { text: $(st, '[data-ch="text"]'), voice: $(st, '[data-ch="voice"]'), email: $(st, '[data-ch="email"]') };
      await t.wait(700);
      await t.point(voice, 8, 2);
      await t.click(voice);
      voice.classList.add('is-on');
      meters.voice.classList.remove('is-off');
      await t.wait(450);
      await t.point(send, 20, 4);
      await t.click(send);
      st.dataset.s = 'sent';
      // Channels deliver at their own pace
      t.tween(1100, 0, TOTAL, function (v) { setMeter(meters.text, v); }).catch(function () {});
      t.tween(1700, 0, TOTAL, function (v) { setMeter(meters.email, v); }).catch(function () {});
      var p = centre(st, send);
      $(st, '.cursor').style.setProperty('--x', (p.x + 90) + 'px');
      $(st, '.cursor').style.setProperty('--y', (p.y + 22) + 'px');
      var ack = $(st, '[data-ack]');
      t.tween(4200, 0, 1, function (v, k) { ack.textContent = Math.round(191 * (1 - Math.pow(1 - k, 3))); }).catch(function () {});
      await t.tween(2600, 0, TOTAL, function (v) { setMeter(meters.voice, v); });
      await t.wait(3200);
      // The alert closes; the composer is ready for the next one
      $(st, '.bc-status').style.transition = 'opacity .4s';
      $(st, '.bc-status').style.opacity = '0';
      await t.wait(450);
      instantly(st, function () {
        st.dataset.s = '';
        voice.classList.remove('is-on');
        meters.voice.classList.add('is-off');
        Object.keys(meters).forEach(function (k) { setMeter(meters[k], 0); });
        ack.textContent = '0';
      });
      $(st, '.bc-status').style.opacity = '';
      await t.wait(900);
    }
  };

  var DEMOS = { broadcast: broadcast };

  // ─── Playback: loop while visible ──────────────────────────────────
  var stages = $$(document, '.stage[data-demo]');
  stages.forEach(function (st) {
    var d = DEMOS[st.dataset.demo];
    st._gen = 0;
    if (d.init) d.init(st);
    instantly(st, function () { d.reset(st); d.poster(st); });
  });

  async function loop(st) {
    var d = DEMOS[st.dataset.demo];
    var gen = ++st._gen;
    st._playing = true;
    instantly(st, function () { d.reset(st); });
    try {
      while (st._gen === gen) {
        await d.run(st, toolkit(st));
      }
    } catch (e) {
      if (e !== STOP) throw e;
    }
  }
  function stop(st) {
    st._gen++;
    st._playing = false;
  }

  if (!reduced && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var st = e.target.querySelector('.stage');
        if (e.isIntersecting) { if (!st._playing) loop(st); }
        else if (st._playing) stop(st);
      });
    }, { threshold: 0.35 });
    frames.forEach(function (f) { io.observe(f); });
  }

  // Re-fit after fonts load (text metrics change target positions)
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { frames.forEach(fit); });

})();
