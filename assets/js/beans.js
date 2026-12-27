/*
 * Beantown Pals pays kids in Beans, so a handful drop into its section and pile
 * up at the bottom. Move the pointer through them, or tap, and they scatter.
 *
 * A small circle simulation on one canvas. It runs only while something is
 * moving and the section is on screen, then sleeps. With reduced motion the
 * pile is worked out in advance and drawn once, already settled.
 */
(function () {
  'use strict';

  var canvas = document.querySelector('[data-beans]');
  if (!canvas || !canvas.getContext || !('IntersectionObserver' in window)) return;
  var ctx = canvas.getContext('2d');
  var field = canvas.parentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var COLORS = ['#c2371f', '#ee4a31', '#7a3b1d', '#fff4d6', '#1f8a5b'];
  var GRAVITY = 2400, BOUNCE = 0.34, STEP = 1 / 120;

  var W = 0, H = 0, beans = [], raf = 0, last = 0, spare = 0, quiet = 0, visible = false, started = false;

  // A fixed seed, so the pile looks the same on every visit
  var seed = 7;
  function rand() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }

  function size() {
    var r = field.getBoundingClientRect();
    var ratio = Math.min(1.5, window.devicePixelRatio || 1);
    W = r.width; H = r.height;
    canvas.width = Math.round(W * ratio); canvas.height = Math.round(H * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  function fill() {
    var n = Math.round(Math.max(16, Math.min(44, W / 32)));
    var base = W < 700 ? 13 : 19;
    beans = [];
    for (var i = 0; i < n; i++) {
      beans.push({
        r: base * (0.8 + rand() * 0.5),
        x: W * (0.04 + 0.92 * rand()),
        y: -40 - rand() * H * 0.9,
        vx: (rand() - 0.5) * 120, vy: 0,
        a: rand() * 6.28, va: (rand() - 0.5) * 6,
        c: COLORS[i % COLORS.length]
      });
    }
  }

  function step(dt) {
    var i, j, b, o, energy = 0;
    for (i = 0; i < beans.length; i++) {
      b = beans[i];
      b.vy += GRAVITY * dt;
      b.vx *= 0.999;
      b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt;
      if (b.y > H - b.r) {
        b.y = H - b.r;
        b.vy = b.vy > 90 ? -b.vy * BOUNCE : 0;
        b.vx *= 0.96; b.va = b.vx / b.r;
      }
      if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx) * BOUNCE; }
      if (b.x > W - b.r) { b.x = W - b.r; b.vx = -Math.abs(b.vx) * BOUNCE; }
    }
    // Push overlapping beans apart and trade the speed they met with
    for (i = 0; i < beans.length; i++) for (j = i + 1; j < beans.length; j++) {
      b = beans[i]; o = beans[j];
      var dx = o.x - b.x, dy = o.y - b.y, min = (b.r + o.r) * 0.94, d2 = dx * dx + dy * dy;
      if (d2 >= min * min || d2 === 0) continue;
      var d = Math.sqrt(d2), nx = dx / d, ny = dy / d, push = (min - d) / 2;
      b.x -= nx * push; b.y -= ny * push; o.x += nx * push; o.y += ny * push;
      var rel = (o.vx - b.vx) * nx + (o.vy - b.vy) * ny;
      if (rel < 0) {
        var k = -rel * (1 + BOUNCE) / 2;
        b.vx -= nx * k; b.vy -= ny * k; o.vx += nx * k; o.vy += ny * k;
      }
    }
    for (i = 0; i < beans.length; i++) energy = Math.max(energy, Math.abs(beans[i].vx) + Math.abs(beans[i].vy));
    return energy;
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    beans.forEach(function (b) {
      if (b.y < -40) return;
      var r = b.r;
      ctx.save();
      ctx.translate(b.x, b.y); ctx.rotate(b.a);
      ctx.beginPath();                       // a bean: long, with a dent on one side
      ctx.moveTo(-r * 1.15, -r * 0.1);
      ctx.bezierCurveTo(-r * 1.15, -r * 1.05, -r * 0.35, -r * 0.95, 0, -r * 0.55);
      ctx.bezierCurveTo(r * 0.35, -r * 0.95, r * 1.15, -r * 1.05, r * 1.15, -r * 0.1);
      ctx.bezierCurveTo(r * 1.15, r * 0.85, r * 0.55, r * 0.95, 0, r * 0.95);
      ctx.bezierCurveTo(-r * 0.55, r * 0.95, -r * 1.15, r * 0.85, -r * 1.15, -r * 0.1);
      ctx.fillStyle = b.c; ctx.fill();
      ctx.restore();
    });
  }

  function frame(now) {
    raf = 0;
    if (!visible || document.hidden) return;
    spare = Math.min(0.05, spare + (now - last) / 1000);
    last = now;
    var energy = 0;
    while (spare >= STEP) { energy = step(STEP); spare -= STEP; }
    draw();
    quiet = energy < 46 ? quiet + 1 : 0;     // resting beans still jitter by one gravity step
    if (quiet < 40) raf = requestAnimationFrame(frame);
  }
  function wake() {
    if (raf || !started || !visible || reduce || document.hidden) return;
    quiet = 0; last = performance.now();
    raf = requestAnimationFrame(frame);
  }

  function settle() { for (var i = 0; i < 900; i++) step(STEP); draw(); }

  function kick(e, force) {
    var r = field.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, hit = false;
    if (y < H - 260) return;
    beans.forEach(function (b) {
      var dx = b.x - x, dy = b.y - y, d = Math.hypot(dx, dy) || 1, reach = force > 1 ? 130 : 60;
      if (d > reach) return;
      hit = true;
      var p = (1 - d / reach) * 520 * force;
      b.vx += dx / d * p; b.vy -= Math.abs(p) * 0.75 + 40; b.va += (dx > 0 ? 1 : -1) * 6;
    });
    if (hit) wake();
  }

  new IntersectionObserver(function (entries) {
    visible = entries[entries.length - 1].isIntersecting;
    if (visible && !started) {
      started = true;
      size(); fill();
      if (reduce) { settle(); return; }
    }
    wake();
  }, { rootMargin: '0px 0px -30% 0px' }).observe(field);

  document.addEventListener('visibilitychange', wake);
  if (!reduce) {
    field.addEventListener('pointermove', function (e) { if (started && e.pointerType === 'mouse') kick(e, 0.5); });
    field.addEventListener('pointerdown', function (e) { if (started) kick(e, 1.5); });
  }
  new ResizeObserver(function () {
    if (!started) return;
    var oldW = W, oldH = H, r = field.getBoundingClientRect();
    if (Math.abs(r.width - oldW) < 1 && Math.abs(r.height - oldH) < 1) return;
    size();
    beans.forEach(function (b) { b.x = Math.min(W - b.r, b.x * W / oldW); b.y += H - oldH; });
    if (reduce) settle(); else { draw(); wake(); }
  }).observe(field);
}());
