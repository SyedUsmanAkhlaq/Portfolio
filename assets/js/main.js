/*
 * Page behaviour: text reveals, nav, marquee, hover effects, and the single
 * animation loop that also drives the WebGL scene (scene.js).
 *
 * Everything here is progressive: with JS off, or with reduced motion on, the
 * page is complete and readable without any of it.
 */
import { createScene } from './scene.js';

const doc = document.documentElement;
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
const mobile = matchMedia('(max-width: 760px)').matches || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

/* ─── Split headings into masked words ───────────────────────────────── */
function splitWords(el) {
  const label = el.getAttribute('aria-label') || el.textContent.replace(/\s+/g, ' ').trim();
  el.setAttribute('aria-label', label);
  let n = 0;
  const walk = (node) => {
    Array.from(node.childNodes).forEach((child) => {
      if (child.nodeType === 3) {
        const frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
          const w = document.createElement('span');
          w.className = 'w';
          w.setAttribute('aria-hidden', 'true');
          const wi = document.createElement('span');
          wi.className = 'wi';
          wi.style.setProperty('--i', n++);
          wi.textContent = part;
          w.appendChild(wi);
          frag.appendChild(w);
        });
        child.replaceWith(frag);
      } else if (child.nodeType === 1 && child.tagName !== 'BR') {
        walk(child);
      }
    });
  };
  walk(el);
  el.classList.add('is-split');
}
$$('.split').forEach(splitWords);

/* ─── Reveal on scroll ───────────────────────────────────────────────── */
$$('[data-reveal-list]').forEach((ul) => $$('li', ul).forEach((li, i) => li.style.setProperty('--i', i)));
const revealTargets = $$('[data-reveal], [data-reveal-list], .split');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-in');
      io.unobserve(e.target);
    });
  }, { threshold: 0.18, rootMargin: '0px 0px -6% 0px' });
  revealTargets.forEach((el) => io.observe(el));
} else {
  revealTargets.forEach((el) => el.classList.add('is-in'));
}

/* ─── Nav: sliding indicator + active section ────────────────────────── */
const navLinks = $$('.nav__pill a');
const ind = $('.nav__ind');
let activeLink = null;
function moveIndicator() {
  if (!activeLink) { ind.classList.remove('is-on'); return; }
  ind.style.setProperty('--x', activeLink.offsetLeft + 'px');
  ind.style.setProperty('--w', activeLink.offsetWidth + 'px');
  ind.classList.add('is-on');
}
function setActive(id) {
  const next = navLinks.find((a) => a.dataset.nav === id) || null;
  if (next === activeLink) return;
  activeLink = next;
  navLinks.forEach((a) => a.classList.toggle('is-active', a === next));
  moveIndicator();
}
if ('IntersectionObserver' in window) {
  const sectionIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) setActive(e.target.dataset.section);
      else if (activeLink && activeLink.dataset.nav === e.target.dataset.section && e.boundingClientRect.top > 0) setActive(null);
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('[data-section]').forEach((s) => sectionIO.observe(s));
}
addEventListener('resize', moveIndicator);

/* ─── Small things ───────────────────────────────────────────────────── */
const clockEl = $('[data-clock]');
if (clockEl) {
  const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Karachi', hour: '2-digit', minute: '2-digit', hour12: false });
  const tick = () => { clockEl.textContent = fmt.format(new Date()); };
  tick();
  setInterval(tick, 15000);
}
const yearEl = $('[data-year]');
if (yearEl) yearEl.textContent = new Date().getFullYear();

/* ─── Marquee (speed follows scroll velocity) ────────────────────────── */
const rows = $$('.marquee__row').map((row) => {
  const track = $('.marquee__track', row);
  const dir = Number(row.dataset.dir) || -1;
  return { row, track, dir, pos: 0, w: 0 };
});
function sizeMarquee() {
  rows.forEach((r) => {
    $$('.marquee__track', r.row).slice(1).forEach((t) => t.remove());
    r.w = r.track.getBoundingClientRect().width;
    const copies = Math.ceil(innerWidth / Math.max(r.w, 1)) + 1;
    for (let i = 0; i < copies; i++) r.row.appendChild(r.track.cloneNode(true));
  });
}
if (document.fonts && document.fonts.ready) document.fonts.ready.then(sizeMarquee); else sizeMarquee();
addEventListener('resize', sizeMarquee);

/* ─── Skill cards: light that follows the pointer ────────────────────── */
const bento = $('[data-spotlight]');
if (bento && finePointer) {
  const cards = $$('.skill', bento);
  let pending = null;
  bento.addEventListener('pointermove', (e) => {
    pending = e;
    if (bento._raf) return;
    bento._raf = requestAnimationFrame(() => {
      bento._raf = 0;
      cards.forEach((c) => {
        const r = c.getBoundingClientRect();
        c.style.setProperty('--mx', pending.clientX - r.left + 'px');
        c.style.setProperty('--my', pending.clientY - r.top + 'px');
      });
    });
  });
}

/* ─── Magnetic buttons ───────────────────────────────────────────────── */
if (finePointer && !reduced) {
  $$('[data-magnetic]').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      el.style.transform = `translate(${dx * 0.22}px, ${dy * 0.3}px)`;
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  });
}

/* ─── Timeline + scroll progress ─────────────────────────────────────── */
const timeline = $('[data-timeline]');
const jobs = timeline ? $$('.job', timeline) : [];
const progressEl = $('.progress');
let lastTl = -1, lastProg = -1;
function scrollBits(y, H) {
  const max = doc.scrollHeight - H;
  const p = max > 0 ? clamp(y / max, 0, 1) : 0;
  if (Math.abs(p - lastProg) > 0.0005) { progressEl.style.setProperty('--p', p.toFixed(4)); lastProg = p; }
  if (timeline) {
    const r = timeline.getBoundingClientRect();
    const line = H * 0.62;
    const tp = clamp((line - r.top) / r.height, 0, 1);
    if (Math.abs(tp - lastTl) > 0.002) { timeline.style.setProperty('--p', tp.toFixed(4)); lastTl = tp; }
    jobs.forEach((j) => j.classList.toggle('is-lit', j.getBoundingClientRect().top + 46 < line));
  }
}

/* ─── Pointer ────────────────────────────────────────────────────────── */
const ptr = { x: innerWidth / 2, y: innerHeight / 2, px: 0, py: 0, mx: 0.5, my: 0.5, has: false };
const glowEl = $('.cursor-glow');
const glowPos = { x: ptr.x, y: ptr.y };
addEventListener('pointermove', (e) => {
  ptr.x = e.clientX; ptr.y = e.clientY;
  ptr.mx = e.clientX / innerWidth; ptr.my = e.clientY / innerHeight;
  ptr.px = ptr.mx * 2 - 1; ptr.py = ptr.my * 2 - 1;
  if (!ptr.has) { ptr.has = true; if (finePointer) doc.classList.add('has-pointer'); }
  if (reduced) schedule();
}, { passive: true });

/* ─── WebGL scene ────────────────────────────────────────────────────── */
const canvas = $('#gl');
let scene = null;
try {
  scene = createScene({ canvas, stageEls: $$('[data-stage]'), imageBase: 'assets/img/apps/', reduced, mobile });
  scene.onReady(() => doc.classList.add('gl-ready'));
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); doc.classList.remove('gl-ready'); });
  canvas.addEventListener('webglcontextrestored', () => doc.classList.add('gl-ready'));
  scene.start();
} catch (err) {
  // No WebGL: the HTML screenshots and the CSS glow are the whole experience
  scene = null;
  console.warn('WebGL scene disabled:', err && err.message ? err.message : err);
}

/* ─── The loop ───────────────────────────────────────────────────────── */
let last = performance.now() / 1000, lastY = scrollY, vel = 0, raf = 0;

function frame(now) {
  raf = 0;
  const t = now / 1000;
  const dt = clamp(t - last, 0.0001, 0.05);
  last = t;
  const y = scrollY, H = innerHeight;
  vel = lerp(vel, (y - lastY) / dt, 1 - Math.exp(-9 * dt));
  lastY = y;
  if (Math.abs(vel) < 0.5) vel = 0;

  scrollBits(y, H);

  if (!reduced) {
    rows.forEach((r) => {
      if (!r.w) return;
      r.pos += (46 + Math.abs(vel) * 0.16) * dt;
      const x = r.pos % r.w;
      r.row.style.transform = `translate3d(${r.dir < 0 ? -x : x - r.w}px, 0, 0)`;
    });
    if (finePointer && ptr.has) {
      glowPos.x = lerp(glowPos.x, ptr.x, 1 - Math.exp(-8 * dt));
      glowPos.y = lerp(glowPos.y, ptr.y, 1 - Math.exp(-8 * dt));
      glowEl.style.transform = `translate3d(${glowPos.x}px, ${glowPos.y}px, 0)`;
    }
  }

  if (scene) {
    scene.update({ dt: reduced ? 1 : dt, time: t, scrollY: y, vel, px: ptr.px, py: ptr.py, mx: ptr.mx, my: ptr.my, hasPointer: ptr.has });
  }
  if (!reduced) raf = requestAnimationFrame(frame);
}

function schedule() { if (!raf) raf = requestAnimationFrame(frame); }

if (reduced) {
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', () => { if (scene) scene.resize(); schedule(); });
  if (scene) scene.onReady(schedule);
  schedule();
} else {
  addEventListener('resize', () => { if (scene) scene.resize(); });
  raf = requestAnimationFrame(frame);
}

window.__ready = true;
