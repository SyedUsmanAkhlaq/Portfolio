/*
 * The WebGL layer: one fixed canvas behind the whole page.
 *
 *   1. A full-screen shader: dot grid + expanding "signal" rings, tinted per project.
 *   2. Drifting particles with scroll parallax.
 *   3. Three floating panels that show the app store screenshots. They do not live
 *      in one place. Every frame we read where the active [data-stage] element is on
 *      screen and fly the panels there, so the 3D scene and the HTML layout stay in
 *      sync on any screen size without hard-coded positions.
 *
 * main.js owns the loop and calls update() once per frame.
 */
import * as THREE from './vendor/three.bundle.js';

const FOV = 30;
const CAM_Z = 12;
const CARD_ASPECT = 520 / 1127; // the store screenshots are all this shape
const CARD_H = 2;
const CARD_W = CARD_H * CARD_ASPECT;
const CARD_R = 0.1; // corner radius
const TRIO_W = 2.9; // bounding box of the fanned panels at scale 1, in world units
const TRIO_H = 2.4;

// Where each of the three panels sits inside the fan
const FAN = [
  { x: -0.97, y: -0.06, z: -0.3, ry: 0.3, s: 1.0, depth: 0.7 },
  { x: 0.0, y: 0.05, z: 0.6, ry: 0.0, s: 1.1, depth: 1.0 },
  { x: 0.97, y: -0.06, z: -0.3, ry: -0.3, s: 1.0, depth: 0.7 },
];

const { damp, clamp } = THREE.MathUtils;
const easeOut = (t) => 1 - Math.pow(1 - t, 3);

/* ─── Geometry helpers ───────────────────────────────────────────────── */

function roundedRect(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + h - r);
  s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  s.lineTo(x + r, y + h);
  s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + r);
  s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}

// ShapeGeometry's UVs are raw shape coordinates; remap them to 0..1 so a texture fits the face
function faceGeometry(w, h, r) {
  const g = new THREE.ShapeGeometry(roundedRect(w, h, r), 10);
  const uv = g.attributes.uv, pos = g.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / w + 0.5, pos.getY(i) / h + 0.5);
  return g;
}

function radialTexture(stops) {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  stops.forEach(([o, a]) => grad.addColorStop(o, `rgba(255,255,255,${a})`));
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

function sheenTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 256, 256);
  grad.addColorStop(0.35, 'rgba(255,255,255,0)');
  grad.addColorStop(0.5, 'rgba(255,255,255,1)');
  grad.addColorStop(0.65, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

/* ─── Shaders ────────────────────────────────────────────────────────── */

const BACKDROP_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

// Dot grid that lights up as rings of "signal" travel out from the active stage.
const BACKDROP_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform vec2 uRes;      // css px
  uniform vec2 uCenter;   // 0..1, y up
  uniform vec2 uMouse;    // 0..1, y up
  uniform vec3 uTint;
  uniform float uTime;
  uniform float uRing;    // ring strength

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
               mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
  }
  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 3; i++) { v += a * noise(p); p = p * 2.03 + vec2(17.3, 9.1); a *= 0.5; }
    return v;
  }

  void main() {
    vec2 asp = vec2(uRes.x / uRes.y, 1.0);
    vec2 uv = vUv * asp;
    vec2 c = uCenter * asp;
    float d = distance(uv, c);

    vec3 col = vec3(0.027, 0.031, 0.043);

    // slow clouds + a pool of light behind the active stage
    float n = fbm(uv * 1.3 + vec2(uTime * 0.018, -uTime * 0.012));
    float pool = smoothstep(1.15, 0.0, d);
    col += uTint * (0.07 * pool * pool + 0.04 * n * pool + 0.012 * n);

    // dot grid, 28 css px
    vec2 cell = vUv * uRes / 28.0;
    float dotm = smoothstep(0.10, 0.045, length(fract(cell) - 0.5));

    // rings travelling outward
    float t = uTime * 0.32;
    float ph = fract(d * 1.35 - t);
    float band = smoothstep(0.0, 0.03, ph) * smoothstep(0.34, 0.0, ph);
    float fade = exp(-d * 1.25);
    float wave = band * fade * uRing;

    // pointer lights nearby dots
    float m = smoothstep(0.32, 0.0, distance(uv, uMouse * asp));

    float lit = 0.06 + wave * 0.95 + m * 0.5;
    col += uTint * dotm * lit;

    // thin ring lines
    float ln = smoothstep(0.0035, 0.0, abs(fract(d * 1.35 - t) - 0.035)) * fade * uRing * 0.22;
    col += uTint * ln;

    // vignette
    col *= smoothstep(1.5, 0.35, distance(vUv, vec2(0.5)) * 1.55);
    gl_FragColor = vec4(col, 1.0);
  }
`;

const PARTICLE_VERT = /* glsl */ `
  attribute vec3 aPos;
  attribute float aSeed;
  uniform float uTime;
  uniform float uScroll;
  uniform float uSize;
  uniform vec2 uView;
  varying float vAlpha;
  void main() {
    vec3 p = vec3(aPos.x * uView.x * 1.25, aPos.y * uView.y * 1.25, aPos.z * 4.0);
    float par = 0.1 + (aPos.z * 0.5 + 0.5) * 0.55;
    float h = uView.y * 2.5;
    p.y = mod(p.y + uTime * 0.04 * (0.3 + aSeed) + uScroll * par + h * 0.5, h) - h * 0.5;
    p.x += sin(uTime * 0.2 + aSeed * 20.0) * 0.18;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * (0.45 + aSeed) * (9.0 / -mv.z);
    vAlpha = (0.2 + 0.8 * aSeed) * (0.55 + 0.45 * sin(uTime * (0.5 + aSeed * 2.0) + aSeed * 40.0));
  }
`;
const PARTICLE_FRAG = /* glsl */ `
  precision highp float;
  uniform vec3 uColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(uColor, a * a * vAlpha * 0.9);
  }
`;

/* ─── Scene ──────────────────────────────────────────────────────────── */

export function createScene({ canvas, stageEls, imageBase, reduced, mobile }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;

  let dprCap = mobile ? 1.5 : 1.75;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 60);
  camera.position.set(0, 0, CAM_Z);

  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new THREE.RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.75;

  let W = 1, H = 1, upp = 0.01; // upp: world units per css pixel at z = 0

  /* Backdrop */
  const backdropMat = new THREE.ShaderMaterial({
    vertexShader: BACKDROP_VERT,
    fragmentShader: BACKDROP_FRAG,
    depthTest: false, depthWrite: false,
    uniforms: {
      uRes: { value: [1, 1] }, uCenter: { value: [0.7, 0.5] }, uMouse: { value: [-1, -1] },
      uTint: { value: new THREE.Color('#f5a524') }, uTime: { value: 0 }, uRing: { value: 1 },
    },
  });
  const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), backdropMat);
  backdrop.frustumCulled = false;
  backdrop.renderOrder = -10;
  scene.add(backdrop);

  /* Particles */
  const COUNT = mobile ? 260 : 700;
  const pGeo = new THREE.BufferGeometry();
  const aPos = new Float32Array(COUNT * 3), aSeed = new Float32Array(COUNT);
  for (let i = 0; i < COUNT; i++) {
    aPos[i * 3] = Math.random() * 2 - 1;
    aPos[i * 3 + 1] = Math.random() * 2 - 1;
    aPos[i * 3 + 2] = Math.random() * 2 - 1;
    aSeed[i] = Math.random();
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(COUNT * 3), 3)); // required by Points
  pGeo.setAttribute('aPos', new THREE.BufferAttribute(aPos, 3));
  pGeo.setAttribute('aSeed', new THREE.BufferAttribute(aSeed, 1));
  const pMat = new THREE.ShaderMaterial({
    vertexShader: PARTICLE_VERT, fragmentShader: PARTICLE_FRAG,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 }, uScroll: { value: 0 }, uSize: { value: 5 },
      uView: { value: [4, 3] }, uColor: { value: new THREE.Color('#f5a524') },
    },
  });
  const particles = new THREE.Points(pGeo, pMat);
  particles.frustumCulled = false;
  particles.renderOrder = -4;
  scene.add(particles);

  /* Glow behind the panels */
  const glowMat = new THREE.MeshBasicMaterial({
    map: radialTexture([[0, 0.9], [0.35, 0.35], [1, 0]]), color: '#f5a524',
    transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
  });
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), glowMat);
  glow.position.z = -2;
  glow.renderOrder = -5;
  scene.add(glow);

  /* Panels */
  const rig = new THREE.Group();
  scene.add(rig);

  const bodyGeo = new THREE.ExtrudeGeometry(roundedRect(CARD_W + 0.05, CARD_H + 0.05, CARD_R + 0.02), {
    depth: 0.03, bevelEnabled: true, bevelThickness: 0.014, bevelSize: 0.012, bevelSegments: 4, curveSegments: 10,
  });
  bodyGeo.translate(0, 0, -0.015);
  const faceGeo = faceGeometry(CARD_W, CARD_H, CARD_R);
  const sheenTex = sheenTexture();
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x14161b, metalness: 0.92, roughness: 0.26 });

  const loader = new THREE.TextureLoader();
  const textures = new Map(); // key -> { tex, ready, waiting }
  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  function getTexture(key) {
    let rec = textures.get(key);
    if (rec) return rec;
    rec = { tex: null, ready: false };
    rec.promise = new Promise((resolve) => {
      loader.load(`${imageBase}${key}.webp`, (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = maxAniso;
        rec.tex = tex; rec.ready = true; resolve(tex);
      }, undefined, () => resolve(null));
    });
    textures.set(key, rec);
    return rec;
  }

  const cards = FAN.map((cfg, i) => {
    const holder = new THREE.Group();
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    const faceMat = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
    const face = new THREE.Mesh(faceGeo, faceMat);
    face.position.z = 0.0295 + 0.014;
    const sheenMat = new THREE.MeshBasicMaterial({
      map: sheenTex, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
    });
    const sheen = new THREE.Mesh(faceGeo, sheenMat);
    sheen.position.z = face.position.z + 0.002;
    holder.add(body, face, sheen);
    holder.visible = false;
    rig.add(holder);
    return {
      cfg, i, holder, faceMat, sheenMat, key: null, appear: 0, vis: 0, flip: null, wantKey: null,
      px: cfg.x, py: cfg.y, // damped copies for parallax
    };
  });

  /* Stages: the HTML elements the panels fly to */
  const stages = stageEls.map((el) => ({
    el,
    id: el.dataset.stage,
    cards: el.dataset.cards && el.dataset.cards !== 'none' ? el.dataset.cards.split(/\s+/) : null,
    tint: new THREE.Color(el.dataset.tint || '#f5a524'),
    pad: 0,
    rect: null,
  }));

  const readyCbs = [];

  /* State */
  const state = {
    active: null, ready: false, readyAt: 0,
    rigX: 0, rigY: 0, rigS: 0.001,
    center: [0.7, 0.5], mouse: [-1, -1],
    tilt: 0, px: 0, py: 0, away: 1,
    scrollProgress: 0,
  };
  const tint = new THREE.Color('#f5a524');

  /* Quality governor: if frames run long, drop resolution once or twice */
  const gov = { n: 0, sum: 0, steps: 0 };

  function resize() {
    W = canvas.clientWidth || window.innerWidth;
    H = canvas.clientHeight || window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap));
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
    const halfH = Math.tan((FOV * Math.PI) / 360) * CAM_Z;
    upp = (halfH * 2) / H;
    backdropMat.uniforms.uRes.value = [W, H];
    pMat.uniforms.uView.value = [halfH * camera.aspect, halfH];
    pMat.uniforms.uSize.value = (mobile ? 5.5 : 6.5) * renderer.getPixelRatio();
  }
  resize();

  function setActive(next) {
    if (state.active === next) return;
    state.active = next;
    if (!next || !next.cards) return;
    cards.forEach((c, i) => {
      const key = next.cards[i];
      if (!key) return;
      getTexture(key);
      if (c.key === key && !c.flip) return;
      c.wantKey = key;
      // Panels that are not visible swap silently; visible ones flip edge-on and back
      if (c.vis < 0.2 || reduced || !c.holder.visible) {
        applyKey(c, key);
      } else if (!c.flip || c.flip.key !== key) {
        c.flip = { t: 0, delay: i * 0.09, key, swapped: false };
      }
    });
  }

  function applyKey(c, key) {
    const rec = getTexture(key);
    const apply = () => { if (c.wantKey === key) { c.faceMat.map = rec.tex; c.faceMat.needsUpdate = true; c.key = key; } };
    if (rec.ready) apply(); else rec.promise.then(apply);
  }

  function pickActive() {
    let best = null, bestD = Infinity;
    for (let i = 0; i < stages.length; i++) {
      const s = stages[i];
      const r = s.el.getBoundingClientRect();
      s.rect = r;
      if (r.bottom < -H * 0.25 || r.top > H * 1.25) continue;
      const d = Math.abs(r.top + r.height / 2 - H * 0.5);
      if (d < bestD) { bestD = d; best = s; }
    }
    return best;
  }

  /* One frame. s = { dt, time, scrollY, vel, px, py (pointer -1..1), mx, my (pointer 0..1, y down) } */
  function update(s) {
    const { dt, time } = s;
    const k = reduced ? 1000 : 1; // reduced motion: snap, never glide

    const next = pickActive();
    setActive(next);
    const act = state.active;

    // ── tint + ring centre follow the active stage
    if (act) {
      tint.lerp(act.tint, 1 - Math.exp(-3.2 * dt * k));
      const r = act.rect;
      const cx = (r.left + r.width / 2) / W, cy = 1 - (r.top + r.height / 2) / H;
      state.center[0] = damp(state.center[0], cx, 3.5 * k, dt);
      state.center[1] = damp(state.center[1], cy, 3.5 * k, dt);
    }
    state.mouse[0] = damp(state.mouse[0], s.mx, 8 * k, dt);
    state.mouse[1] = damp(state.mouse[1], 1 - s.my, 8 * k, dt);
    state.px = damp(state.px, s.px, 4 * k, dt);
    state.py = damp(state.py, s.py, 4 * k, dt);
    state.tilt = damp(state.tilt, clamp(s.vel * 0.00012, -0.3, 0.3), 5 * k, dt);

    backdropMat.uniforms.uTint.value.copy(tint);
    backdropMat.uniforms.uCenter.value = state.center;
    backdropMat.uniforms.uMouse.value = s.hasPointer ? state.mouse : [-1, -1];
    backdropMat.uniforms.uTime.value = reduced ? 4.0 : time;
    pMat.uniforms.uTime.value = reduced ? 4.0 : time;
    pMat.uniforms.uScroll.value = s.scrollY * upp;
    pMat.uniforms.uColor.value.copy(tint);
    glowMat.color.copy(tint);

    // ── where the rig should be
    let targetS = 0.001, away = 1;
    let tx = state.rigX, ty = state.rigY;
    if (act && act.cards) {
      const r = act.rect;
      const pad = parseFloat(act.el.dataset.pad || '0');
      const availH = Math.max(40, r.height - pad);
      const fit = Math.min((r.width * upp) / TRIO_W, (availH * upp) / TRIO_H);
      targetS = fit * (act.id === 'hero' && W > 960 ? 1.14 : 1);
      // captions under the panels line up with the fan, whatever its size
      const trioPx = (fit * TRIO_W) / upp;
      if (Math.abs(trioPx - (act.trioPx || 0)) > 1.5) { act.trioPx = trioPx; act.el.style.setProperty('--trio', trioPx.toFixed(0) + 'px'); }
      tx = (r.left + r.width / 2 - W / 2) * upp;
      ty = -(r.top + (r.height - pad) / 2 - H / 2) * upp;
      away = 0;
    } else if (act) {
      // A stage with no panels (the SKYWIREme mockup, contact): the panels recede
      const r = act.rect;
      tx = (r.left + r.width / 2 - W / 2) * upp;
      ty = -(r.top + r.height / 2 - H / 2) * upp;
    }
    if (!state.ready) targetS = 0.001;

    const first = state.rigS <= 0.0011 && targetS > 0.01;
    if (first) { state.rigX = tx; state.rigY = ty; }
    state.rigX = damp(state.rigX, tx, 5.5 * k, dt);
    state.rigY = damp(state.rigY, ty, 5.5 * k, dt);
    state.rigS = damp(state.rigS, targetS, 4.5 * k, dt);
    state.away = damp(state.away, away, 4 * k, dt);

    rig.position.set(state.rigX, state.rigY, 0);
    rig.scale.setScalar(Math.max(state.rigS, 0.0001));
    rig.rotation.y = state.px * 0.2 + state.away * 0.9;
    rig.rotation.x = -state.py * 0.1 + state.tilt;
    rig.visible = state.rigS > 0.02;

    glow.position.x = state.rigX;
    glow.position.y = state.rigY;
    glow.scale.setScalar(Math.max(state.rigS * 0.95, 0.001));
    glowMat.opacity = 0.5 * (1 - state.away) * clamp(state.rigS * 2, 0, 1);

    // ── panels
    for (let i = 0; i < cards.length; i++) {
      const c = cards[i], cfg = c.cfg;
      const wantAppear = state.ready && (reduced || time - state.readyAt > 0.12 * i + 0.15) ? 1 : 0;
      c.appear = damp(c.appear, wantAppear, 3.2 * k, dt);
      c.vis = c.appear * (1 - state.away);
      c.holder.visible = c.appear > 0.01;

      // parallax: nearer panels follow the pointer more
      c.px = damp(c.px, cfg.x + state.px * 0.18 * cfg.depth, 4 * k, dt);
      c.py = damp(c.py, cfg.y - state.py * 0.1 * cfg.depth, 4 * k, dt);
      const bob = reduced ? 0 : Math.sin(time * 0.9 + i * 2.1) * 0.05;
      const e = easeOut(clamp(c.appear, 0, 1));
      c.holder.position.set(c.px, c.py + bob + (1 - e) * -0.6, cfg.z);
      c.holder.scale.setScalar(cfg.s * (0.5 + 0.5 * e));
      let ry = cfg.ry + (reduced ? 0 : Math.sin(time * 0.5 + i) * 0.03);
      c.holder.rotation.z = reduced ? 0 : Math.sin(time * 0.7 + i * 1.3) * 0.018;

      // texture flip: edge-on, swap, back
      if (c.flip) {
        const f = c.flip;
        f.delay -= dt;
        if (f.delay <= 0) {
          const rec = getTexture(f.key);
          const holdAtEdge = f.t >= 0.5 && !rec.ready; // wait for the image rather than flip to blank
          if (!holdAtEdge) f.t += dt / 0.8;
          if (f.t >= 0.5 && !f.swapped && rec.ready) { c.wantKey = f.key; applyKey(c, f.key); f.swapped = true; }
          ry += Math.sin(clamp(f.t, 0, 1) * Math.PI) * (Math.PI / 2) * (i === 1 ? -1 : 1);
          if (f.t >= 1) c.flip = null;
        }
      }
      c.holder.rotation.y = ry;

      // sheen sweeps across the face as the rig turns
      c.sheenMat.opacity = 0.16 * c.vis;
      sheenTex.offset.x = state.px * 0.35 + (reduced ? 0 : Math.sin(time * 0.4 + i) * 0.1) - 0.1;
      sheenTex.offset.y = -state.py * 0.2;
    }

    // governor
    if (!reduced && time > 3 && gov.steps < 2) {
      gov.n++; gov.sum += dt;
      if (gov.n >= 90) {
        if (gov.sum / gov.n > 1 / 38) {
          dprCap = Math.max(1, dprCap - 0.5);
          gov.steps++;
          resize();
        }
        gov.n = 0; gov.sum = 0;
      }
    }

    renderer.render(scene, camera);
  }

  return {
    update,
    resize,
    start() {
      // Hero panels first; everything else loads once the page has settled
      const hero = stages.find((s) => s.id === 'hero');
      const heroKeys = hero && hero.cards ? hero.cards : [];
      Promise.all(heroKeys.map((k) => getTexture(k).promise)).then(() => {
        heroKeys.forEach((k, i) => { cards[i].wantKey = k; applyKey(cards[i], k); });
        // wait one frame for the first texture upload, then reveal
        requestAnimationFrame(() => { state.ready = true; state.readyAt = performance.now() / 1000; readyCbs.forEach((fn) => fn()); });
        const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 600));
        idle(() => stages.forEach((s) => s.cards && s.cards.forEach(getTexture)));
      });
    },
    onReady(fn) { readyCbs.push(fn); },
    isReady: () => state.ready,
    now: () => performance.now() / 1000,
    dispose() {
      renderer.dispose();
    },
    renderer,
  };
}
