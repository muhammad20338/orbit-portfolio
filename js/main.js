/* ==========================================================================
   ORBIT — 3D Portfolio Template · main script
   You normally don't need to edit this file: content lives in /config.js
   ========================================================================== */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import gsap from 'gsap';
import { SITE, THEME, FEATURES, CATEGORIES, PROJECTS, CLIENTS, ABOUT } from '../config.js';

const L = SITE.labels;

/* =============================================================
   HELPERS
============================================================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const damp = (a, b, lambda, dt) => lerp(a, b, 1 - Math.exp(-lambda * dt));
const mod = (n, m) => ((n % m) + m) % m;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const isVideo = (u) => /\.(mp4|webm|mov|m4v)(\?|#|$)/i.test(u);
const isTouch = matchMedia('(pointer: coarse)').matches;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const LOW_POWER = isTouch || (navigator.hardwareConcurrency || 8) <= 4;

function hash(str) { let h = 2166136261; for (const ch of str) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(seed) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const f = amt < 0 ? 0 : 255, p = Math.abs(amt);
  r = Math.round((f - r) * p + r); g = Math.round((f - g) * p + g); b = Math.round((f - b) * p + b);
  return `rgb(${r},${g},${b})`;
}
function loadImage(url) {
  return new Promise((res, rej) => { const im = new Image(); im.decoding = 'async'; im.onload = () => res(im); im.onerror = () => rej(new Error(url)); im.src = url; });
}

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#@*+-/';
function scramble(el, text = el.dataset.text || el.textContent, dur = 0.55) {
  el.dataset.text = text;
  if (el._scr) el._scr.kill();
  const o = { p: 0 };
  el._scr = gsap.to(o, {
    p: 1, duration: reduceMotion ? 0 : dur, ease: 'none',
    onUpdate() {
      const n = Math.floor(o.p * text.length);
      let s = text.slice(0, n);
      for (let i = n; i < text.length; i++) s += text[i] === ' ' ? ' ' : GLYPHS[(Math.random() * GLYPHS.length) | 0];
      el.textContent = s;
    },
    onComplete() { el.textContent = text; },
  });
}

/* =============================================================
   THEME & STATIC TEXT
============================================================= */
const root = document.documentElement.style;
[['--paper', THEME.paper], ['--ink', THEME.ink], ['--muted', THEME.muted], ['--accent', THEME.accent], ['--accent-ink', THEME.accentInk], ['--font', `'${THEME.font}'`]]
  .forEach(([k, v]) => v && root.setProperty(k, v));

$$('.logo-svg').forEach((el) => (el.innerHTML = SITE.logo));
$$('#nav a').forEach((a) => { a.textContent = L.nav[a.dataset.nav]; a.dataset.text = a.textContent; });
$('#loaderLabel').textContent = L.loading;
$('#copy').textContent = `${SITE.year} © ${SITE.wordmark}`;
$('#aboutHint').textContent = L.aboutHint;
$('#worksHint').textContent = L.scrollHint;
$('#clientsIntro').textContent = L.clientsIntro;
$('#clientsMode [data-mode="wave"]').textContent = L.wave;
$('#clientsMode [data-mode="index"]').textContent = L.index;
$('#emailLabel').textContent = L.emailLabel;
$('#phoneLabel').textContent = L.phoneLabel;
$('#toast').textContent = L.copied;
$('#worksH1').textContent = `${SITE.name}, ${SITE.tagline}`;
$('#darkLabel').textContent = FEATURES.darkMode?.label || 'DARK';
if (!FEATURES.darkMode?.enabled) $('#darkToggle').hidden = true;
if (!FEATURES.sound) $('#soundBtn').hidden = true;
if (!FEATURES.clocks) $('#clocks').hidden = true;
if (!SITE.phone) $('#phoneBlock').hidden = true;

/* =============================================================
   STATE
============================================================= */
const state = {
  page: null,
  cat: null,
  projectOpen: false,
  lastWorksHash: '#/',
  zg: 0,
  mouse: { x: 0, y: 0, px: innerWidth / 2, py: innerHeight / 2 },
  soundHintDismissed: !FEATURES.sound,
};
const vis = { works: 0, rings: 0, cards: 0, spread: 3 };
const works = { target: 0, cur: 0, prev: 0, vel: 0 };
const clientsScroll = { target: 0, cur: 0, wave: 1 };

/* =============================================================
   HUD — clocks & nav
============================================================= */
const clocksEl = $('#clocks');
function renderClocks() {
  if (!FEATURES.clocks) return;
  clocksEl.innerHTML = SITE.clocks.map(({ label, tz }) => {
    let parts = [];
    try { parts = new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: 'numeric', minute: '2-digit', hour12: true }).formatToParts(new Date()); } catch (e) { /* invalid tz */ }
    const get = (t) => parts.find((p) => p.type === t)?.value ?? '';
    return `<span>${esc(label)} <b>${get('hour')}:${get('minute')}</b> ${get('dayPeriod')}</span>`;
  }).join('');
}
renderClocks();
setInterval(renderClocks, 10000);

$$('#nav a').forEach((a) => a.addEventListener('mouseenter', () => { scramble(a, a.dataset.text, 0.4); Sound.blip(1500, 0.03, 0.025); }));

/* =============================================================
   SOUND (WebAudio — no audio files)
============================================================= */
const Sound = {
  ctx: null, on: false, master: null, noise: null,
  init() {
    if (this.ctx) return;
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    this.ctx = new C();
    this.master = this.ctx.createGain(); this.master.gain.value = 0; this.master.connect(this.ctx.destination);
    const f = this.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 480; f.Q.value = 3;
    const g = this.ctx.createGain(); g.gain.value = 0.045; f.connect(g); g.connect(this.master);
    [55, 82.41, 110, 164.81].forEach((fr, i) => {
      const o = this.ctx.createOscillator(); o.type = i % 2 ? 'sine' : 'sawtooth'; o.frequency.value = fr; o.detune.value = (i - 1.5) * 7;
      const og = this.ctx.createGain(); og.gain.value = i % 2 ? 0.55 : 0.16; o.connect(og); og.connect(f); o.start();
    });
    const lfo = this.ctx.createOscillator(); lfo.frequency.value = 0.06;
    const lg = this.ctx.createGain(); lg.gain.value = 240; lfo.connect(lg); lg.connect(f.frequency); lfo.start();
    const len = this.ctx.sampleRate * 1.2; const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    this.noise = buf;
  },
  set(on) {
    if (!FEATURES.sound) return;
    this.init(); if (!this.ctx) return;
    this.ctx.resume(); this.on = on;
    const t = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(t);
    this.master.gain.setTargetAtTime(on ? 1 : 0, t, 0.35);
    updateSoundUI();
    state.soundHintDismissed = true;
    if (on) this.blip(900, 0.08, 0.06);
  },
  blip(freq = 1200, dur = 0.05, vol = 0.05) {
    if (!this.on) return;
    const t = this.ctx.currentTime; const o = this.ctx.createOscillator(); const g = this.ctx.createGain();
    o.type = 'triangle'; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(freq * 0.5, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t + dur + 0.02);
  },
  whoosh() {
    if (!this.on) return;
    const t = this.ctx.currentTime; const s = this.ctx.createBufferSource(); s.buffer = this.noise;
    const bp = this.ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.4;
    bp.frequency.setValueAtTime(300, t); bp.frequency.exponentialRampToValueAtTime(2600, t + 0.5);
    const g = this.ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.09, t + 0.15); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.8);
    s.connect(bp); bp.connect(g); g.connect(this.master); s.start(t); s.stop(t + 1);
  },
};
function updateSoundUI() {
  const btn = $('#soundBtn');
  btn.classList.toggle('is-on', Sound.on); btn.setAttribute('aria-pressed', Sound.on);
  $('.sound__label', btn).textContent = Sound.on ? L.soundOn : L.soundOff;
}
updateSoundUI();
$('#soundBtn').addEventListener('click', () => Sound.set(!Sound.on));

/* =============================================================
   POSTER GENERATOR — used for projects without cover/images
============================================================= */
const SIZES = { social: [600, 750], thumbnails: [800, 450], music: [640, 640], corporate: [640, 800], logos: [640, 640] };
const sizeFor = (p) => SIZES[p.cat] || [600, 750];
const colorsFor = (p) => p.colors || ['#111111', '#ffffff', THEME.heroAccent];
function setFont(x, weight, size, stretch = 'expanded') {
  x.font = `${weight} ${stretch} ${Math.round(size)}px ${THEME.font}`;
  if (!x.font.includes(THEME.font)) x.font = `${weight} ${Math.round(size)}px ${THEME.font}`;
  if ('fontStretch' in x) { try { x.fontStretch = stretch; } catch (e) { /* noop */ } }
}
function fitTitle(x, words, maxW, startSize, maxLines = 4, maxH = Infinity) {
  for (let size = startSize; size > 10; size *= 0.92) {
    setFont(x, 900, size);
    const lines = []; let cur = '';
    for (const w of words) { const test = cur ? `${cur} ${w}` : w; if (!cur || x.measureText(test).width <= maxW) cur = test; else { lines.push(cur); cur = w; } }
    lines.push(cur);
    if (lines.length <= maxLines && lines.length * size * 0.92 <= maxH && lines.every((l) => x.measureText(l).width <= maxW)) return { lines, size };
  }
  return { lines: [words.join(' ')], size: 12 };
}
function drawPoster(p, v = 0, size) {
  const [w, h] = size || sizeFor(p);
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d');
  const r = rng(hash(p.slug) + v * 7919);
  const [bg, fg, ac] = colorsFor(p);
  const M = Math.max(w, h), pad = w * 0.06;

  const g = x.createLinearGradient(0, 0, w * (0.4 + r() * 0.6), h);
  g.addColorStop(0, bg); g.addColorStop(1, shade(bg, -0.4));
  x.fillStyle = g; x.fillRect(0, 0, w, h);

  if (p.cat === 'logos') {
    x.fillStyle = bg; x.fillRect(0, 0, w, h);
    const cx = w / 2, cy = h * 0.46, R = M * 0.2;
    x.save(); x.translate(cx, cy); x.rotate(-0.25 + v * 0.3);
    x.strokeStyle = ac; x.lineWidth = M * 0.018; x.beginPath(); x.ellipse(0, 0, R * 1.7, R * 0.55, 0, 0, Math.PI * 2); x.stroke(); x.restore();
    x.fillStyle = fg; x.beginPath(); x.arc(cx, cy, R, 0, Math.PI * 2); x.fill();
    x.fillStyle = bg; x.textAlign = 'center'; x.textBaseline = 'middle'; setFont(x, 900, R * 1.2);
    x.fillText(p.title[0], cx, cy + R * 0.06);
    x.fillStyle = fg; setFont(x, 800, M * 0.05); x.fillText(p.title.toUpperCase(), cx, h * 0.83);
    setFont(x, 500, M * 0.018); x.globalAlpha = 0.6; x.fillText(`LOGO SYSTEM · ${p.year}`, cx, h * 0.9);
    return c;
  }

  const style = (hash(p.slug) + v) % 4;
  x.save();
  if (style === 0) {
    for (let i = 0; i < 3; i++) {
      x.globalAlpha = 0.85; x.fillStyle = i % 2 ? ac : shade(ac, 0.35); x.shadowColor = ac; x.shadowBlur = M * 0.12;
      x.beginPath(); x.arc(r() * w, r() * h, (0.12 + r() * 0.28) * M, 0, Math.PI * 2); x.fill();
    }
  } else if (style === 1) {
    x.translate(w / 2, h / 2); x.rotate(-0.6 + r() * 1.2); x.fillStyle = ac;
    for (let i = -14; i < 14; i++) { x.globalAlpha = 0.18 + (mod(i, 3)) * 0.18; x.fillRect(i * M * 0.075, -M, M * 0.03, M * 2); }
  } else if (style === 2) {
    x.fillStyle = ac; const s = M / 20; const ox = w * (0.3 + r() * 0.4), oy = h * (0.2 + r() * 0.4);
    for (let yy = s / 2; yy < h; yy += s) for (let xx = s / 2; xx < w; xx += s) {
      const d = Math.hypot(xx - ox, yy - oy) / M; x.globalAlpha = clamp(1 - d * 1.5, 0, 1);
      x.beginPath(); x.arc(xx, yy, s * 0.24 * (1.4 - d), 0, Math.PI * 2); x.fill();
    }
  } else {
    x.strokeStyle = ac; x.lineWidth = M * 0.012; const cx = w * (0.3 + r() * 0.4), cy = h * (0.25 + r() * 0.4);
    for (let i = 1; i < 16; i++) { x.globalAlpha = 1 - i / 16; x.beginPath(); x.arc(cx, cy, i * M * 0.045, 0, Math.PI * 2); x.stroke(); }
  }
  x.restore();

  x.fillStyle = fg;
  for (let i = 0; i < (w * h) / 220; i++) { x.globalAlpha = r() * 0.07; x.fillRect(r() * w, r() * h, 1.5, 1.5); }
  x.globalAlpha = 1;

  if (p.cat === 'thumbnails') {
    x.save(); x.globalAlpha = 0.16; x.fillStyle = fg; setFont(x, 900, h * 0.95);
    x.textBaseline = 'middle'; x.fillText(v % 2 ? 'VS' : `#${(v % 9) + 1}`, w * 0.42, h * 0.52); x.restore();
  }

  x.fillStyle = fg; x.textBaseline = 'top'; setFont(x, 600, w * 0.026);
  x.fillText(p.client.toUpperCase(), pad, pad);
  x.textAlign = 'right'; x.fillText(String(p.year), w - pad, pad); x.textAlign = 'left';

  const big = p.cat === 'thumbnails' ? w * 0.1 : w * 0.15;
  const { lines, size: fs } = fitTitle(x, p.title.toUpperCase().split(' '), w - pad * 2, big, p.cat === 'thumbnails' ? 2 : 4, h * 0.52);
  const lh = fs * 0.92;
  let y0 = h - pad * 1.6 - lines.length * lh;
  if (v % 3 === 1) y0 = h * 0.42 - (lines.length * lh) / 2;
  setFont(x, 900, fs);
  lines.forEach((ln, i) => x.fillText(ln, pad, y0 + i * lh));

  setFont(x, 500, w * 0.02); x.globalAlpha = 0.75; x.textBaseline = 'bottom';
  x.fillText(`${SITE.name} — ${(CATEGORIES.find((cc) => cc.id === p.cat)?.label || '').toUpperCase()}`, pad, h - pad * 0.7);
  x.textAlign = 'right'; x.fillText(`0${(v % 9) + 1}`, w - pad, h - pad * 0.7);
  return c;
}

/* =============================================================
   COVERS — real images (downscaled for the GPU)
============================================================= */
const covers = new Map(); // slug -> { canvas, aspect }
const coverUrl = (p) => p.cover || (p.images || []).find((u) => !isVideo(u));
async function preloadCovers(onProgress) {
  const list = PROJECTS.filter(coverUrl);
  if (!list.length) { onProgress(1); return; }
  let done = 0;
  await Promise.all(list.map(async (p) => {
    const url = coverUrl(p);
    try {
      const im = await loadImage(url);
      const k = Math.min(1, (LOW_POWER ? 768 : 1024) / Math.max(im.naturalWidth, im.naturalHeight));
      const c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      covers.set(p.slug, { canvas: c, aspect: c.width / c.height });
    } catch (e) {
      console.warn(`[orbit] Could not load cover for "${p.slug}": ${url} — using a generated poster instead.`);
    }
    onProgress(++done / list.length);
  }));
}

/* =============================================================
   THREE.JS SCENE
============================================================= */
const canvas = $('#gl');
function createRenderer() {
  if (new URLSearchParams(location.search).has('nowebgl')) return null; // preview the fallback: index.html?nowebgl
  try {
    const r = new THREE.WebGLRenderer({ canvas, antialias: !LOW_POWER, alpha: true, powerPreference: 'high-performance' });
    if (!r.getContext()) throw new Error('no context');
    return r;
  } catch (e) {
    console.warn('[orbit] WebGL unavailable — showing the grid fallback.', e);
    return null;
  }
}
const renderer = createRenderer();
const GL = !!renderer;
if (!GL) document.documentElement.classList.add('no-webgl');
if (GL) {
  renderer.setPixelRatio(Math.min(devicePixelRatio, LOW_POWER ? 1.5 : 2));
  renderer.setSize(innerWidth, innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
}

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, 0.1, 100);
camera.position.set(0, 0, 12);

if (GL) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
}
const keyLight = new THREE.DirectionalLight(0xffffff, 1.6); keyLight.position.set(3, 5, 6); scene.add(keyLight);
const rim = new THREE.DirectionalLight(0xff6bd6, 1.1); rim.position.set(-5, -2, -4); scene.add(rim);

/* --- curved grid (inside of a cylinder) --- */
const grid = (() => {
  const R = 17, H = 44, pts = [], seg = 72;
  for (let i = 0; i < 30; i++) { const a = (i / 30) * Math.PI * 2; const x = Math.sin(a) * R, z = Math.cos(a) * R; pts.push(x, -H / 2, z, x, H / 2, z); }
  for (let y = -H / 2; y <= H / 2; y += 3.4) for (let s = 0; s < seg; s++) {
    const a0 = (s / seg) * Math.PI * 2, a1 = ((s + 1) / seg) * Math.PI * 2;
    pts.push(Math.sin(a0) * R, y, Math.cos(a0) * R, Math.sin(a1) * R, y, Math.cos(a1) * R);
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  const mat = new THREE.LineBasicMaterial({ color: new THREE.Color(THEME.ink), transparent: true, opacity: 0.07, depthWrite: false });
  const m = new THREE.LineSegments(geo, mat); m.renderOrder = -1; scene.add(m); return m;
})();

/* --- centre object: blob + orbit + satellites --- */
const hero = new THREE.Group(); scene.add(hero);
const heroMat = new THREE.MeshPhysicalMaterial({
  color: 0x141414, metalness: 0.35, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.12,
  iridescence: 0.25, iridescenceIOR: 1.6, envMapIntensity: 1.2,
});
const blobGeo = LOW_POWER ? new THREE.SphereGeometry(1.6, 72, 54) : new THREE.SphereGeometry(1.6, 128, 96);
const blobBase = blobGeo.attributes.position.array.slice();
const blob = new THREE.Mesh(blobGeo, heroMat); blob.scale.set(1, 1.22, 1); hero.add(blob);

const orbit = new THREE.Group(); orbit.rotation.set(1.15, 0.2, -0.35); hero.add(orbit);
const ring = new THREE.Mesh(new THREE.TorusGeometry(2.55, 0.022, 16, 220), heroMat); orbit.add(ring);
const satMat = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(THEME.heroAccent), roughness: 0.25, clearcoat: 1, emissive: new THREE.Color(THEME.heroAccent), emissiveIntensity: 0.2 });
const sats = [0.16, 0.1, 0.07].map((s, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(s, 32, 24), satMat); m.userData.phase = i * 2.1; orbit.add(m); return m; });

function updateBlob(t, amt) {
  const pos = blobGeo.attributes.position; const a = pos.array;
  for (let i = 0; i < a.length; i += 3) {
    const x = blobBase[i], y = blobBase[i + 1], z = blobBase[i + 2];
    const n = Math.sin(x * 1.5 + t * 0.9) * Math.sin(y * 1.8 + t * 1.1) * Math.sin(z * 1.4 + t * 0.7)
      + 0.45 * Math.sin(x * 2.8 - t * 1.3 + y * 2.1) * Math.cos(z * 2.2 + t * 0.6);
    const s = 1 + n * 0.11 * amt;
    a[i] = x * s; a[i + 1] = y * s; a[i + 2] = z * s;
  }
  pos.needsUpdate = true; blobGeo.computeVertexNormals();
}

const HERO_LOOK = {
  works: { color: '#141414', metalness: 0.35, roughness: 0.28, iridescence: 0.25, scale: 1, sat: THEME.heroAccent },
  about: { color: '#ffffff', metalness: 1, roughness: 0.05, iridescence: 1, scale: 1.0, sat: '#6fd3ff' },
  clients: { color: '#121212', metalness: 0.4, roughness: 0.3, iridescence: 0.15, scale: 1, sat: '#ffffff' },
  contact: { color: '#f4f4f4', metalness: 0.05, roughness: 0.16, iridescence: 0.5, scale: 0.86, sat: THEME.heroAccent },
};
function morphHero(page) {
  const H = HERO_LOOK[page] || HERO_LOOK.works; const c = new THREE.Color(H.color); const sc = new THREE.Color(H.sat);
  gsap.to(heroMat.color, { r: c.r, g: c.g, b: c.b, duration: 1.1, ease: 'power2.inOut' });
  gsap.to(heroMat, { metalness: H.metalness, roughness: H.roughness, iridescence: H.iridescence, duration: 1.1, ease: 'power2.inOut' });
  gsap.to(satMat.color, { r: sc.r, g: sc.g, b: sc.b, duration: 1.1 });
  gsap.to(hero.scale, { x: H.scale, y: H.scale, z: H.scale, duration: 1.4, ease: 'elastic.out(1, 0.6)' });
  gsap.to(grid.material, { opacity: page === 'clients' ? 0.1 : 0.07, duration: 1 });
}

/* --- floating rings (contact page) --- */
const ringsGroup = new THREE.Group(); scene.add(ringsGroup);
const ringMat = new THREE.MeshPhysicalMaterial({ color: 0xf6f6f6, metalness: 0.1, roughness: 0.12, clearcoat: 1, transparent: true, opacity: 0 });
const RING_POS = [[-4.4, -2.9, 1.5, 1.25], [4.3, 2.7, -1, 1.5], [-3.2, 1.6, -2.5, 0.75], [3.4, -1.3, 1.8, 0.7], [0.8, 3.9, -4, 0.9]];
const floatRings = RING_POS.map(([x, y, z, s], i) => {
  const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.13, 32, LOW_POWER ? 64 : 120), ringMat);
  m.position.set(x, y, z); m.scale.setScalar(s); m.userData = { base: new THREE.Vector3(x, y, z), phase: i * 1.3, rx: 0.9 + i * 0.4, ry: i * 0.7 };
  ringsGroup.add(m); return m;
});

/* --- project cards on a cylinder --- */
const CARD_R = 4.75, CARD_SP = 0.56, CARD_H = 1.42, MIN_CARDS = LOW_POWER ? 20 : 26;
const cardGroup = new THREE.Group(); scene.add(cardGroup);
const texCache = new Map();
let cards = [];

const cardVS = /* glsl */`
  uniform float uR; uniform float uVel; uniform float uHover;
  varying vec2 vUv;
  void main(){
    vUv = uv;
    vec3 p = position;
    float a = p.x / uR;
    p.x = sin(a) * uR;
    p.z = (cos(a) - 1.0) * uR;
    float ky = uv.y * 2.0 - 1.0;
    float kx = uv.x * 2.0 - 1.0;
    p.z += uVel * (1.0 - ky * ky) * 0.8;
    p.y += uVel * 0.3 * (1.0 - kx * kx);
    p.xy *= 1.0 + uHover * 0.07;
    p.z += uHover * 0.25;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }`;
const cardFS = /* glsl */`
  uniform sampler2D map; uniform float uOpacity; uniform vec2 uSize; uniform float uHover;
  varying vec2 vUv;
  float sdRound(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
  void main(){
    vec2 uv = vUv;
    if (!gl_FrontFacing) uv.x = 1.0 - uv.x;
    vec4 c = texture2D(map, uv);
    if (!gl_FrontFacing) c.rgb *= 0.55;
    c.rgb += uHover * 0.04;
    vec2 p = (vUv - 0.5) * uSize;
    float d = sdRound(p, uSize * 0.5, 0.035);
    float aa = fwidth(d);
    float m = 1.0 - smoothstep(-aa, aa, d);
    float alpha = m * uOpacity;
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(c.rgb, alpha);
  }`;
const cardGeoCache = new Map();
function cardGeo(w, h) {
  const k = `${w.toFixed(3)}x${h.toFixed(3)}`;
  if (!cardGeoCache.has(k)) cardGeoCache.set(k, new THREE.PlaneGeometry(w, h, 40, 10));
  return cardGeoCache.get(k);
}
function cardSource(p, v) {
  const cov = covers.get(p.slug);
  if (cov) return { key: `${p.slug}|cover`, canvas: cov.canvas, aspect: cov.aspect };
  const [tw, th] = sizeFor(p);
  return { key: `${p.slug}|${v}`, canvas: null, aspect: tw / th };
}
function getTexture(p, v, src) {
  if (!texCache.has(src.key)) {
    const t = new THREE.CanvasTexture(src.canvas || drawPoster(p, v));
    t.anisotropy = 4; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
    texCache.set(src.key, t);
  }
  return texCache.get(src.key);
}
function listFor(cat) {
  const l = cat === 'featured' ? PROJECTS.filter((p) => p.featured) : PROJECTS.filter((p) => p.cat === cat);
  return l.length ? l : PROJECTS;
}
function buildCards(cat) {
  cards.forEach((c) => { cardGroup.remove(c.mesh); c.mesh.material.dispose(); });
  cards = [];
  if (!PROJECTS.length) return;
  const list = listFor(cat); const N = Math.max(MIN_CARDS, list.length);
  for (let k = 0; k < N; k++) {
    const p = list[k % list.length]; const v = Math.floor(k / list.length);
    const src = cardSource(p, v);
    let h = CARD_H, w = src.aspect * h;
    if (src.aspect > 1.3) { w = 2.1; h = w / src.aspect; }
    const mat = new THREE.ShaderMaterial({
      vertexShader: cardVS, fragmentShader: cardFS, transparent: true, side: THREE.DoubleSide,
      uniforms: { map: { value: getTexture(p, v, src) }, uOpacity: { value: 0 }, uSize: { value: new THREE.Vector2(w, h) }, uR: { value: CARD_R }, uVel: { value: 0 }, uHover: { value: 0 } },
    });
    const mesh = new THREE.Mesh(cardGeo(w, h), mat);
    const rr = rng(k * 131 + 7);
    const card = { mesh, p, angle: k * 2.39996, baseY: k * CARD_SP - (N * CARD_SP) / 2, hover: 0, phase: rr() * 10, drift: new THREE.Vector3(rr() - 0.5, rr() - 0.5, rr() - 0.5) };
    mesh.userData.card = card;
    cardGroup.add(mesh); cards.push(card);
  }
}

let spin = 0;
function updateCards(t, dt) {
  const N = cards.length; if (!N) return;
  const total = N * CARD_SP; const zg = state.zg;
  spin += dt * 0.06 + works.vel * 0.55;
  const velU = clamp(works.vel * 9, -1.3, 1.3);
  const alphaMul = vis.cards * vis.works;
  cardGroup.visible = alphaMul > 0.001;
  if (!cardGroup.visible) return;
  for (const c of cards) {
    const y = mod(c.baseY + works.cur + total / 2, total) - total / 2;
    const a = c.angle + spin + y * 0.12;
    const R = CARD_R + vis.spread;
    let px = Math.sin(a) * R, pz = Math.cos(a) * R, py = y * (1 + vis.spread * 0.15);
    if (zg > 0) {
      px += Math.sin(t * 0.5 + c.phase) * 1.8 * zg * c.drift.x;
      py += Math.sin(t * 0.4 + c.phase * 1.3) * 1.8 * zg * c.drift.y;
      pz += Math.cos(t * 0.45 + c.phase) * 1.8 * zg * c.drift.z;
    }
    c.mesh.position.set(px, py, pz);
    c.mesh.rotation.set(Math.sin(t * 0.6 + c.phase) * 0.6 * zg, a, Math.sin(t * 0.5 + c.phase) * 0.5 * zg);
    const fade = 1 - clamp((Math.abs(y) - 3.6) / 1.9, 0, 1);
    c.hover = damp(c.hover, c === hovered ? 1 : 0, 10, dt);
    const u = c.mesh.material.uniforms;
    u.uOpacity.value = fade * alphaMul; u.uVel.value = velU; u.uHover.value = c.hover;
  }
}

/* =============================================================
   WORKS UI — filters, client logos, grid (fallback / a11y)
============================================================= */
const usedCats = CATEGORIES.filter((c) => c.id === 'featured' ? PROJECTS.some((p) => p.featured) : PROJECTS.some((p) => p.cat === c.id));
const filtersEl = $('#filters');
filtersEl.innerHTML = `<span class="marker" aria-hidden="true">▶</span>` + usedCats.map((c) => `<li><button data-cat="${esc(c.id)}">${esc(c.label.toUpperCase())}</button></li>`).join('');
const catHash = (id) => (id === usedCats[0]?.id ? '#/' : `#/${id}`);
$$('button', filtersEl).forEach((b) => {
  b.addEventListener('click', () => { location.hash = catHash(b.dataset.cat); });
  b.addEventListener('mouseenter', () => Sound.blip(1700, 0.03, 0.025));
});
function updateFilterUI() {
  $$('button', filtersEl).forEach((b) => { b.classList.toggle('is-on', b.dataset.cat === state.cat); b.setAttribute('aria-pressed', b.dataset.cat === state.cat); });
  const on = $(`button[data-cat="${state.cat}"]`, filtersEl);
  if (on) $('.marker', filtersEl).style.transform = `translateY(${on.parentElement.offsetTop}px)`;
}

const worksList = $('#worksList');
worksList.innerHTML = PROJECTS.map((p) => `<li data-cat="${esc(p.cat)}" data-featured="${p.featured ? 1 : 0}"><a href="#/project/${esc(p.slug)}"><span class="works-grid__img" data-slug="${esc(p.slug)}"></span><span class="works-grid__t">${esc(p.client)}: ${esc(p.title)}</span></a></li>`).join('');
function fillGridThumbs() {
  if (GL) return;
  $$('.works-grid__img', worksList).forEach((el) => {
    const p = PROJECTS.find((x) => x.slug === el.dataset.slug);
    const url = coverUrl(p) || drawPoster(p, 0).toDataURL('image/jpeg', 0.82);
    el.innerHTML = `<img src="${esc(url)}" alt="" loading="lazy">`;
  });
}
function filterGrid(cat) {
  $$('li', worksList).forEach((li) => { li.hidden = cat === 'featured' ? li.dataset.featured !== '1' : li.dataset.cat !== cat; });
}

const logoRow = $('#logoRow');
const LOGO_SLOTS = 3; let logoIdx = 0, logoSlot = 0;
function fitLogo(span) {
  const slot = span.parentElement; if (!slot) return;
  span.style.scale = Math.min(1, (slot.clientWidth - 4) / (span.scrollWidth || 1)).toFixed(3);
}
if (CLIENTS.length) {
  for (let i = 0; i < LOGO_SLOTS; i++) {
    const d = document.createElement('div'); d.className = 'wlogo';
    d.innerHTML = `<span class="s${i % 5}">${esc(CLIENTS[i % CLIENTS.length])}</span>`; logoRow.appendChild(d);
  }
  logoIdx = LOGO_SLOTS;
  if (CLIENTS.length > LOGO_SLOTS) setInterval(() => {
    if (state.page !== 'works' || document.hidden || reduceMotion) return;
    const slot = logoRow.children[logoSlot % LOGO_SLOTS]; logoSlot++;
    const old = slot.firstElementChild;
    const n = document.createElement('span'); n.className = `s${logoIdx % 5}`; n.textContent = CLIENTS[logoIdx % CLIENTS.length]; logoIdx++;
    slot.appendChild(n); fitLogo(n);
    gsap.fromTo(n, { yPercent: 120, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.7, ease: 'power3.out' });
    gsap.to(old, { yPercent: -120, autoAlpha: 0, duration: 0.6, ease: 'power3.in', onComplete: () => old.remove() });
  }, 1300);
} else {
  $('.works-clients').hidden = true;
}

function setCategory(cat, animate = true) {
  if (cat === state.cat && cards.length) return;
  state.cat = cat; updateFilterUI(); filterGrid(cat);
  if (!animate || !GL) { buildCards(cat); return; }
  Sound.whoosh();
  gsap.timeline()
    .to(vis, { cards: 0, spread: 2.5, duration: 0.45, ease: 'power2.in' })
    .add(() => { buildCards(cat); works.target = works.cur; })
    .to(vis, { cards: 1, spread: 0, duration: 1.1, ease: 'power3.out' });
}

/* =============================================================
   ABOUT
============================================================= */
const giant = $('#giant');
giant.innerHTML = '<span class="giant__in">' + [...SITE.wordmark].map((ch) => `<span class="ch">${esc(ch)}</span>`).join('') + '<sup>R</sup></span>';
function fitGiant() {
  const inner = giant.firstElementChild;
  giant.style.fontSize = '100px';
  const w = inner.getBoundingClientRect().width || inner.offsetWidth || 1;
  giant.style.fontSize = `${(100 * innerWidth * 0.95) / w}px`;
}
const aboutScroll = $('#aboutScroll');
$('#aboutBody').innerHTML = ABOUT.blocks.map((b, bi) =>
  `<div class="ab ab--${b.side === 'r' ? 'r' : 'l'}">${b.lines.map((l, i) => `<span class="ln" data-x="${(Math.sin(i * 0.85 + bi * 1.7) * (b.side === 'r' ? 1 : -1) * 48).toFixed(1)}">${esc(l)}</span>`).join('')}</div>`).join('');
const infoCols = [...ABOUT.columns, ...(SITE.socials?.length ? [{ title: '(SOCIALS)', socials: SITE.socials }] : [])];
$('#aboutInfo').innerHTML = infoCols.map((col) => `<div><h3>${esc(col.title)}</h3><ul>${
  col.socials ? col.socials.map((s) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}</a></li>`).join('')
    : col.items.map((it) => `<li>${esc(it)}</li>`).join('')}</ul></div>`).join('');
$('#aboutInfo').style.gridTemplateColumns = `repeat(${Math.min(infoCols.length, 4)}, 1fr)`;
const aboutLines = $$('.ab .ln');
let heroLift = 0, aboutSpin = 0, aboutPrevScroll = 0;
function updateAbout(dt) {
  const vh = innerHeight; const s = aboutScroll.scrollTop;
  aboutSpin += (s - aboutPrevScroll) * 0.004; aboutPrevScroll = s;
  gsap.set(giant, { y: -s * 0.35, opacity: clamp(1 - s / (vh * 0.8), 0, 1) });
  for (const el of aboutLines) {
    const r = el.getBoundingClientRect();
    if (r.bottom < -200 || r.top > vh + 200) continue;
    const d = (r.top + r.height / 2 - vh / 2) / (vh / 2);
    const ad = Math.abs(d);
    const blur = Math.max(0, ad - 0.6) * 16;
    const x = +el.dataset.x + d * d * (el.parentElement.classList.contains('ab--l') ? -30 : 30);
    el.style.transform = `translate3d(${x}px,0,0) scale(${1 - Math.max(0, ad - 0.7) * 0.15})`;
    el.style.filter = blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : 'none';
    el.style.textShadow = blur > 0.5 ? `${(blur * 0.7).toFixed(1)}px 0 rgba(255,110,0,.55), ${(-blur * 0.7).toFixed(1)}px 0 rgba(0,110,255,.55)` : 'none';
    el.style.opacity = clamp(1 - Math.max(0, ad - 0.78) * 3.2, 0, 1);
  }
  const infoTop = $('#aboutInfo').getBoundingClientRect().top;
  heroLift = damp(heroLift, infoTop < vh ? ((vh - infoTop) / vh) * 7 : 0, 6, dt);
}

/* =============================================================
   CLIENTS
============================================================= */
const clCols = [$('#clLeft'), $('#clRight')];
let clItems = [[], []]; let clLH = 50;
function buildClients(mode) {
  const names = mode === 'index' ? [...CLIENTS].sort((a, b) => a.localeCompare(b)) : CLIENTS;
  const half = Math.ceil(names.length / 2);
  const groups = innerWidth <= 860 ? [names, []] : [names.slice(0, half), names.slice(half)];
  clItems = groups.map((g, ci) => {
    clCols[ci].innerHTML = '';
    if (!g.length) return [];
    let list = g.slice();
    while (list.length * 52 < innerHeight + 200) list = list.concat(g);
    return list.map((n) => {
      const el = document.createElement('div'); el.className = 'cl-item'; el.textContent = n;
      el.addEventListener('mouseenter', () => Sound.blip(1100 + Math.random() * 600, 0.04, 0.03));
      clCols[ci].appendChild(el); return el;
    });
  });
  const first = clItems[0][0];
  if (first) clLH = parseFloat(getComputedStyle(first).fontSize) * 1.22;
}
function updateClients(t, dt) {
  clientsScroll.cur = damp(clientsScroll.cur, clientsScroll.target, 6, dt);
  const vh = innerHeight; const wave = clientsScroll.wave;
  clItems.forEach((items, ci) => {
    if (!items.length) return;
    const total = items.length * clLH; let best = null, bestD = 1e9;
    items.forEach((el, k) => {
      const y = mod(k * clLH - clientsScroll.cur + ci * clLH * 0.5, total) - clLH;
      const yc = y + clLH / 2; const yn = (yc - vh / 2) / (vh / 2);
      const x = wave * (95 * Math.cos(clamp(yn, -1.6, 1.6) * 1.2) + 26 * Math.sin(yn * 5 + t * 0.9 + ci * 2));
      const blur = Math.max(0, Math.abs(yn) - 0.8) * 26;
      el.style.transform = `translate3d(${ci ? -x : x}px, ${y}px, 0)`;
      el.style.filter = blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : 'none';
      const d = Math.abs(yc - vh / 2); if (d < bestD) { bestD = d; best = el; }
    });
    items.forEach((el) => el.classList.toggle('is-center', el === best));
  });
}
$$('#clientsMode button').forEach((b) => b.addEventListener('click', () => {
  const mode = b.dataset.mode;
  if (b.classList.contains('is-on')) return;
  $$('#clientsMode button').forEach((x) => x.classList.toggle('is-on', x === b));
  Sound.blip(800, 0.06, 0.05);
  gsap.timeline()
    .to(clCols, { autoAlpha: 0, y: -20, duration: 0.3, ease: 'power2.in' })
    .add(() => { buildClients(mode); clientsScroll.wave = mode === 'wave' ? 0 : 1; })
    .to(clientsScroll, { wave: mode === 'wave' ? 1 : 0, duration: 1.2, ease: 'power3.out' })
    .fromTo(clCols, { y: 20 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power3.out' }, '<');
}));

/* =============================================================
   CONTACT
============================================================= */
const toast = $('#toast');
function copyText(text) {
  navigator.clipboard?.writeText(text).catch(() => {});
  toast.classList.add('show'); Sound.blip(1300, 0.1, 0.05);
  clearTimeout(copyText._t); copyText._t = setTimeout(() => toast.classList.remove('show'), 1600);
}
[['#mailLink', SITE.email.toUpperCase(), `mailto:${SITE.email}`, SITE.email], ['#phoneLink', SITE.phone, `tel:${SITE.phone.replace(/[^\d+]/g, '')}`, SITE.phone]].forEach(([sel, text, href, copy]) => {
  const el = $(sel); if (!text) return;
  el.textContent = text; el.dataset.text = text; el.href = href;
  el.addEventListener('mouseenter', () => scramble(el, text, 0.5));
  el.addEventListener('click', (e) => { if (isTouch) return; e.preventDefault(); copyText(copy); }); // on phones: open mail/phone app
});

/* =============================================================
   PROJECT PANEL
============================================================= */
const projEl = $('#project'), projPanel = $('#projectPanel'), projMedia = $('#projMedia');
const posterCache = new Map();
let projVel = 0, projPrev = 0, projItems = [], closeTween = null, lastFocus = null;
function projectMedia(p) {
  if (p.images?.length) return p.images;
  if (posterCache.has(p.slug)) return posterCache.get(p.slug);
  const [tw, th] = sizeFor(p);
  const urls = [0, 1, 2, 3, 4, 5].map((v) => drawPoster(p, v, v % 2 === 0 ? [1400, 788] : [1400, Math.round((1400 * th) / tw)]).toDataURL('image/jpeg', 0.88));
  posterCache.set(p.slug, urls); return urls;
}
function openProject(slug) {
  const p = PROJECTS.find((x) => x.slug === slug);
  if (!p) { location.hash = '#/'; return; }
  const wasOpen = state.projectOpen; state.projectOpen = true;
  if (!wasOpen) lastFocus = document.activeElement;
  const cat = CATEGORIES.find((c) => c.id === p.cat);
  $('#projTitle').textContent = p.title.toUpperCase();
  $('#projDesc').textContent = p.desc || '';
  $('#projMeta').innerHTML = `<dt>${esc(L.meta.client)}</dt><dd>${esc(p.client.toUpperCase())}</dd><dt>${esc(L.meta.category)}</dt><dd>${esc((cat?.label || p.cat).toUpperCase())}</dd><dt>${esc(L.meta.year)}</dt><dd>${esc(p.year)}</dd>`;
  projMedia.innerHTML = projectMedia(p).map((u, i) => isVideo(u)
    ? `<video src="${esc(u)}" muted loop playsinline autoplay preload="metadata" aria-label="${esc(p.title)} — video ${i + 1}"></video>`
    : `<img src="${esc(u)}" alt="${esc(p.title)} — visual ${i + 1}" draggable="false" loading="${i < 2 ? 'eager' : 'lazy'}" decoding="async">`).join('');
  projItems = $$('img, video', projMedia); projMedia.scrollTop = 0; projPrev = 0;
  document.title = `${p.client.toUpperCase()}: ${p.title.toUpperCase()} — ${SITE.name}`;
  projEl.classList.add('open'); projEl.setAttribute('aria-hidden', 'false');
  Sound.whoosh();
  if (closeTween) { closeTween.kill(); closeTween = null; }
  gsap.to('.project__veil', { opacity: 1, duration: 0.6, overwrite: true });
  if (!wasOpen || +getComputedStyle(projPanel).opacity < 1) {
    gsap.fromTo(projPanel, { y: 80, scale: 0.94, autoAlpha: 0 }, { y: 0, scale: 1, autoAlpha: 1, duration: 0.9, ease: 'expo.out', overwrite: true });
  }
  gsap.fromTo(projItems, { y: 70, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.9, stagger: 0.08, ease: 'power3.out', delay: 0.15, overwrite: true });
  gsap.fromTo($$('.project__info > *:not(.project__close)'), { y: 20, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.7, stagger: 0.06, ease: 'power3.out', delay: 0.1, overwrite: true });
  setTimeout(() => $('.project__close').focus({ preventScroll: true }), 50);
}
function closeProject() {
  if (!state.projectOpen) return;
  state.projectOpen = false;
  $$('video', projMedia).forEach((v) => v.pause());
  gsap.to('.project__veil', { opacity: 0, duration: 0.5, overwrite: true });
  closeTween = gsap.to(projPanel, { y: 60, scale: 0.96, autoAlpha: 0, duration: 0.5, ease: 'power3.in', overwrite: true, onComplete: () => { closeTween = null; projEl.classList.remove('open'); projEl.setAttribute('aria-hidden', 'true'); } });
  lastFocus?.focus?.({ preventScroll: true });
}
$$('[data-close]', projEl).forEach((b) => b.addEventListener('click', () => { location.hash = state.lastWorksHash; }));
// keep keyboard focus inside the open panel
projEl.addEventListener('keydown', (e) => {
  if (e.key !== 'Tab') return;
  const f = $$('button, a, [tabindex]:not([tabindex="-1"])', projPanel); if (!f.length) return;
  if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
  else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
});
function updateProject() {
  if (!state.projectOpen) return;
  const s = projMedia.scrollTop; const raw = s - projPrev; projPrev = s;
  projVel = lerp(projVel, raw, 0.18);
  const r = reduceMotion ? 0 : Math.min(Math.abs(projVel) * 0.8, 24);
  for (const el of projItems) {
    el.style.borderRadius = `${Math.max(1.1, r * 2)}% / ${Math.max(1.8, r * 0.55)}%`;
    el.style.transform = `scale(${1 - r * 0.004}, ${1 + r * 0.002})`;
  }
}

/* =============================================================
   ROUTER & PAGE TRANSITIONS
============================================================= */
const sections = {}; $$('.page').forEach((s) => (sections[s.dataset.page] = s));
const TITLES = {
  works: `${SITE.name} — ${SITE.tagline}`,
  about: `${L.nav.about[0]}${L.nav.about.slice(1).toLowerCase()} — ${SITE.name}`,
  clients: `${L.nav.clients[0]}${L.nav.clients.slice(1).toLowerCase()} — ${SITE.name}`,
  contact: `${L.nav.contact[0]}${L.nav.contact.slice(1).toLowerCase()} — ${SITE.name}`,
};

const ENTER = {
  works() {
    gsap.fromTo('#filters li', { x: 24, autoAlpha: 0 }, { x: 0, autoAlpha: 1, stagger: 0.05, duration: 0.7, ease: 'power3.out', delay: 0.3 });
    gsap.fromTo('.works-clients', { x: -24, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.8, ease: 'power3.out', delay: 0.35 });
  },
  about() {
    aboutScroll.scrollTop = 0; aboutPrevScroll = 0; fitGiant();
    gsap.fromTo('#giant .ch, #giant sup', { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, stagger: 0.035, duration: 1, ease: 'expo.out', delay: 0.25 });
  },
  clients() {
    clientsScroll.target += clLH * 6;
    gsap.fromTo(clCols, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.8, delay: 0.3 });
  },
  contact() {
    ['#mailLink', '#phoneLink'].forEach((s, i) => $(s).dataset.text && setTimeout(() => scramble($(s), $(s).dataset.text, 0.8), 350 + i * 150));
    gsap.fromTo('.contact-item .micro', { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.6, delay: 0.4, stagger: 0.1 });
  },
};

function showPage(page, first = false) {
  const prev = state.page;
  if (prev === page) return;
  state.page = page; document.body.dataset.page = page; document.title = TITLES[page];
  $$('#nav a').forEach((a) => { const on = a.dataset.nav === page; a.classList.toggle('is-active', on); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
  if (!first) Sound.whoosh();
  if (prev && sections[prev]) { sections[prev].classList.remove('is-active'); gsap.to(sections[prev], { autoAlpha: 0, duration: 0.35, overwrite: true }); }
  const el = sections[page]; el.classList.add('is-active');
  gsap.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6, delay: first ? 0 : 0.25, overwrite: true });
  gsap.to(vis, { works: page === 'works' ? 1 : 0, rings: page === 'contact' ? 1 : 0, duration: 1.1, ease: 'power3.inOut' });
  if (page !== 'about') gsap.to({ v: heroLift }, { v: 0, duration: 0.8, onUpdate() { heroLift = this.targets()[0].v; } });
  morphHero(page);
  ENTER[page]?.();
}

function parseRoute() {
  const def = { page: 'works', cat: usedCats[0]?.id || 'featured' };
  const [a, b] = location.hash.replace(/^#\/?/, '').split('/');
  if (!a) return def;
  if (usedCats.some((c) => c.id === a)) return { page: 'works', cat: a };
  if (a === 'project' && b) return { page: 'project', slug: decodeURIComponent(b) };
  if (['about', 'clients', 'contact'].includes(a)) return { page: a };
  return def;
}
function route(first = false) {
  const r = parseRoute();
  if (r.page === 'project') {
    if (state.page !== 'works') showPage('works', first);
    if (!state.cat) setCategory(usedCats[0]?.id || 'featured', false);
    openProject(r.slug); return;
  }
  closeProject();
  if (r.page === 'works') { state.lastWorksHash = location.hash || '#/'; setCategory(r.cat, !first && state.page === 'works'); }
  showPage(r.page, first);
  if (r.page === 'works') document.title = TITLES.works;
}
addEventListener('hashchange', () => route(false));

/* =============================================================
   INPUT
============================================================= */
const raycaster = new THREE.Raycaster(); const ndc = new THREE.Vector2();
let hovered = null;
const cursor = $('#cursor'), cursorText = $('#cursorText');
const cursorPos = { x: innerWidth / 2, y: innerHeight / 2 };
const drag = { on: false, y: 0, startX: 0, startY: 0, moved: 0 };

const overUI = (target) => !!target.closest?.('.hud, .filters, .works-clients, .works-grid, .project, .contact-item, .seg, a, button, label');

addEventListener('wheel', (e) => {
  if (state.projectOpen) return;
  const d = clamp(e.deltaY, -120, 120);
  if (state.page === 'works') works.target += d * 0.0028;
  else if (state.page === 'clients') clientsScroll.target += d * 0.9;
}, { passive: true });

addEventListener('pointerdown', (e) => {
  if (state.projectOpen || overUI(e.target)) return;
  drag.on = true; drag.y = e.clientY; drag.startX = e.clientX; drag.startY = e.clientY; drag.moved = 0;
});
addEventListener('pointermove', (e) => {
  state.mouse.px = e.clientX; state.mouse.py = e.clientY;
  state.mouse.x = (e.clientX / innerWidth) * 2 - 1; state.mouse.y = -(e.clientY / innerHeight) * 2 + 1;
  if (drag.on) {
    const dy = e.clientY - drag.y; drag.y = e.clientY;
    drag.moved = Math.max(drag.moved, Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY));
    if (state.page === 'works') works.target -= dy * 0.011;
    if (state.page === 'clients') clientsScroll.target -= dy * 1.6;
  }
});
addEventListener('pointerup', (e) => {
  const wasDrag = drag.on && drag.moved > (isTouch ? 14 : 6); drag.on = false;
  if (wasDrag || state.projectOpen || overUI(e.target)) return;
  if (state.page === 'works' && GL) {
    if (isTouch) pickCard(e.clientX, e.clientY, true);
    if (hovered) { Sound.blip(600, 0.12, 0.06); location.hash = `#/project/${hovered.p.slug}`; }
    else if (!Sound.on && !state.soundHintDismissed) Sound.set(true);
  }
});
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && state.projectOpen) location.hash = state.lastWorksHash;
  if (state.projectOpen) return;
  if (state.page === 'works' && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) works.target += e.key === 'ArrowDown' ? 0.5 : -0.5;
  if (state.page === 'clients' && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) clientsScroll.target += e.key === 'ArrowDown' ? clLH : -clLH;
});

const pickTargets = () => [blob, ...cards.map((c) => c.mesh)];
// Fingers are less precise than a mouse and the cards keep moving, so a tap also
// tries a few points around the finger before giving up.
const TAP_OFFSETS = [[0, 0], [16, 0], [-16, 0], [0, 16], [0, -16], [12, 12], [-12, 12], [12, -12], [-12, -12]];
function cardAt(cx, cy) {
  ndc.set((cx / innerWidth) * 2 - 1, -(cy / innerHeight) * 2 + 1);
  raycaster.setFromCamera(ndc, camera);
  for (const hit of raycaster.intersectObjects(pickTargets(), false)) {
    const c = hit.object.userData.card;
    if (!c) return null; // the centre object is in front
    if (c.mesh.material.uniforms.uOpacity.value >= 0.25) return c; // both faces are clickable
  }
  return null;
}
function pickCard(cx, cy, generous = false) {
  let c = null;
  for (const [dx, dy] of generous ? TAP_OFFSETS : TAP_OFFSETS.slice(0, 1)) { c = cardAt(cx + dx, cy + dy); if (c) break; }
  if (c !== hovered && c) Sound.blip(1900, 0.03, 0.03);
  hovered = c;
}

$('#zgToggle').addEventListener('change', (e) => {
  const on = e.target.checked;
  document.documentElement.classList.toggle('zg', on);
  gsap.to(state, { zg: on ? 1 : 0, duration: 1.6, ease: 'power2.inOut' });
  Sound.blip(on ? 400 : 900, 0.25, 0.06); Sound.whoosh();
});

/* =============================================================
   LOOP
============================================================= */
const clock = new THREE.Clock();
let heroSpin = 0;
function tick() {
  const dt = Math.min(clock.getDelta(), 0.05); const t = clock.elapsedTime;

  if (FEATURES.autoScroll && state.page === 'works' && !drag.on && !state.projectOpen && !reduceMotion) works.target += dt * 0.1;
  works.cur = damp(works.cur, works.target, 5, dt);
  const v = works.cur - works.prev; works.prev = works.cur; works.vel = lerp(works.vel, v, 0.15);
  if (state.page === 'clients' && !drag.on && !reduceMotion) clientsScroll.target += dt * 22;

  if (GL) {
    if (!isTouch && state.page === 'works' && !state.projectOpen && vis.works > 0.5) pickCard(state.mouse.px, state.mouse.py);
    else if (!isTouch) hovered = null;
    document.body.style.cursor = hovered ? 'pointer' : '';

    updateCards(t, dt);

    if (!state.projectOpen || !LOW_POWER) updateBlob(t, (reduceMotion ? 0.4 : 1) + state.zg * 1.6 + Math.min(Math.abs(works.vel) * 30, 1.5));
    heroSpin += dt * (0.22 + state.zg * 0.6) + works.vel * 1.4;
    hero.rotation.y = heroSpin + aboutSpin + state.mouse.x * 0.35;
    hero.rotation.x = damp(hero.rotation.x, -state.mouse.y * 0.18 + Math.sin(t * 0.7) * 0.25 * state.zg, 3, dt);
    hero.rotation.z = Math.sin(t * 0.5) * 0.3 * state.zg;
    hero.position.y = Math.sin(t * 0.8) * 0.12 + heroLift;
    orbit.rotation.z += dt * 0.25;
    sats.forEach((s, i) => { const a = t * (0.6 + i * 0.25) + s.userData.phase; s.position.set(Math.cos(a) * 2.55, Math.sin(a) * 2.55, 0); });

    ringMat.opacity = vis.rings; ringsGroup.visible = vis.rings > 0.001;
    if (ringsGroup.visible) floatRings.forEach((m) => {
      const u = m.userData; const k = 1 - vis.rings;
      m.position.set(u.base.x * (1 + k * 1.2) + Math.sin(t * 0.4 + u.phase) * 0.3 - state.mouse.x * 0.4, u.base.y * (1 + k * 1.2) + Math.cos(t * 0.5 + u.phase) * 0.35 - state.mouse.y * 0.3, u.base.z);
      m.rotation.x = u.rx + t * 0.25; m.rotation.y = u.ry + t * 0.18;
    });

    camera.position.x = damp(camera.position.x, state.mouse.x * 0.55, 2.5, dt);
    camera.position.y = damp(camera.position.y, state.mouse.y * 0.35, 2.5, dt);
    camera.lookAt(0, 0, 0);
    grid.rotation.y = spin * 0.25 + aboutSpin * 0.3;

    renderer.render(scene, camera);
  }

  if (state.page === 'about') updateAbout(dt);
  if (state.page === 'clients') updateClients(t, dt);
  updateProject();

  let label = '';
  if (GL && state.page === 'works' && !state.projectOpen && !isTouch) {
    if (hovered) label = L.viewWork;
    else if (FEATURES.sound && !Sound.on && !state.soundHintDismissed) label = L.soundHint;
  }
  cursorPos.x = damp(cursorPos.x, state.mouse.px, 14, dt); cursorPos.y = damp(cursorPos.y, state.mouse.py, 14, dt);
  cursor.style.transform = `translate3d(${cursorPos.x + 16}px, ${cursorPos.y + 14}px, 0)`;
  if (label && cursorText.textContent !== label) cursorText.textContent = label;
  cursor.classList.toggle('show', !!label);

  requestAnimationFrame(tick);
}

/* =============================================================
   RESIZE
============================================================= */
addEventListener('resize', () => {
  if (GL) renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  camera.fov = innerWidth < 860 ? 52 : 40; camera.updateProjectionMatrix();
  fitGiant(); buildClients($('#clientsMode .is-on').dataset.mode); updateFilterUI();
  $$('span', logoRow).forEach(fitLogo);
});

/* =============================================================
   LOADER & INIT
============================================================= */
async function init() {
  if (innerWidth < 860) { camera.fov = 52; camera.updateProjectionMatrix(); }
  const count = $('#loaderCount'), bar = $('#loaderBar');
  const shown = { p: 0 }; let real = 0;
  const render = () => { count.textContent = Math.round(shown.p); bar.style.transform = `scaleX(${shown.p / 100})`; };
  // the counter eases toward the real progress (fonts 20%, covers 80%)
  const chase = gsap.ticker.add(() => { shown.p = Math.min(99, lerp(shown.p, real, 0.08)); render(); });

  try { await Promise.race([Promise.all([document.fonts.load(`900 100px ${THEME.font}`), document.fonts.load(`400 100px ${THEME.font}`)]), new Promise((r) => setTimeout(r, 2500))]); } catch (e) { /* continue */ }
  await document.fonts.ready;
  real = 20;
  await preloadCovers((k) => { real = 20 + k * 80; });

  buildClients('wave');
  hero.scale.setScalar(0.001);
  route(true);
  if (!cards.length) buildCards(state.cat || usedCats[0]?.id);
  updateFilterUI(); fitGiant(); fillGridThumbs();
  $$('span', logoRow).forEach(fitLogo);
  tick();

  const heroScale = HERO_LOOK[state.page]?.scale ?? 1;
  const reveal = gsap.timeline()
    .fromTo(hero.scale, { x: 0.001, y: 0.001, z: 0.001 }, { x: heroScale, y: heroScale, z: heroScale, duration: 1.6, ease: 'elastic.out(1, 0.55)' })
    .fromTo(vis, { cards: 0, spread: 4 }, { cards: 1, spread: 0, duration: 1.8, ease: 'expo.out' }, '<0.1')
    .fromTo('.hud', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.8 }, '<0.3');

  if (!FEATURES.loader) {
    gsap.ticker.remove(chase); $('#loader').style.display = 'none'; return;
  }
  reveal.pause();
  await new Promise((r) => setTimeout(r, 600));
  gsap.ticker.remove(chase);
  gsap.to(shown, { p: 100, duration: 0.4, onUpdate: render });
  gsap.timeline({ delay: 0.45 })
    .to('.loader__count', { yPercent: -30, opacity: 0, duration: 0.6, ease: 'power3.in' })
    .to('#loader', { clipPath: 'inset(0 0 100% 0)', duration: 1, ease: 'expo.inOut' }, '-=0.1')
    .set('#loader', { display: 'none' })
    .add(() => reveal.play(), '-=0.6');
}
init();
