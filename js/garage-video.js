import { garage as all } from './garage-data.js';

// Preview: the vehicles that have a hangar loop, with a button per paint that has one. All loops are one 60 s take
// of the same crew, so a switch keeps the second the crew is at. The switch is "lights out": the hangar and the
// vehicle go dark together (the hangar's own lamps stay lit), the loop changes in the dark, the lights flicker back.
// Files: <id>.mp4 for paint 0, <id>-p<n>.mp4 for paint n (garage-data.js order), same for poster and glow.
const LOOPS = { atte: [0], laat: [0, 1, 2, 3, 4], aat: [0, 1], atrt: [0, 1, 2, 3, 4, 5, 6], barc: [0, 1, 2], tx130: [0, 1, 2], atap: [0], atot: [0], utat: [0], jugg: [0], arc170: [0], spha: [0, 1, 2], av7: [0], isp: [0], laatc: [0], nu: [0], ywing: [0, 1] }; // id: paints with a loop
// Add-ons: the same vehicle and paint with extra parts fitted, file key <paint key>-<add-on> (laat-turrets).
const ADDONS = { laat: [['turrets', 'Ball turrets'], ['spotlights', 'Spotlights']] };
const ADDON_LOOPS = ['laat-turrets', 'laat-spotlights']; // keys with a loop
const garage = all.filter((v) => v.id in LOOPS).map((v) => ({
  ...v,
  paints: LOOPS[v.id].filter((p) => v.paints[p]).map((p) => {
    const key = p ? `${v.id}-p${p}` : v.id;
    const addons = (ADDONS[v.id] || []).filter(([a]) => ADDON_LOOPS.includes(`${key}-${a}`))
      .map(([a, label]) => ({ key: `${key}-${a}`, label }));
    return { key, label: v.paints[p][1], addons: addons.length ? [{ key, label: 'Standard' }, ...addons] : [] };
  }),
}));
const PREV = 'assets/garage/loop-preview';

const $ = (s, r = document) => r.querySelector(s);
const calm = matchMedia('(prefers-reduced-motion: reduce)');

// lights out (approved test v2): 780 ms, swap at 270 ms, dark from 135 to 400 ms
const D = 780;
const SWAP = 270;
const DARK = 0.1;
function bezier(x1, y1, x2, y2) {
  const f = (t, a, b) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
  return (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (f(m, x1, x2) < x) lo = m; else hi = m; }
    return f((lo + hi) / 2, y1, y2);
  };
}
const easeOut = bezier(0.23, 1, 0.32, 1);
const seg = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const keys = (t, k) => {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (t <= k[i][0]) return k[i - 1][1] + (k[i][1] - k[i - 1][1]) * (t - k[i - 1][0]) / (k[i][0] - k[i - 1][0]);
  return k.at(-1)[1];
};
const light = (t) => keys(t, [[0, 1], [55, 0.45], [95, 0.7], [135, DARK], [400, DARK], [430, 0.58], [465, 0.3], [500, 0.62], [560, 0.62]])
  + 0.38 * easeOut(seg(t, 560, D));

const title = (v, paint, shot) => [v.name, v.paints.length > 1 && paint.label, shot !== paint && shot.label].filter(Boolean).join(', ');

function film(name, shot) {
  const vid = document.createElement('video');
  vid.className = 'garage-shot';
  vid.muted = true;
  vid.loop = true;
  vid.playsInline = true;
  vid.preload = 'auto';
  vid.width = 1920;
  vid.height = 1200;
  vid.poster = `${PREV}/${shot.key}.webp`;
  vid.setAttribute('aria-label', name);
  vid.src = `${PREV}/${shot.key}.mp4`;
  return vid;
}

function lamps(paint) { // the hangar's lamps only, laid over the loop while the main lights are off
  const img = new Image(1920, 1200);
  img.className = 'garage-shot garage-lamps';
  img.alt = '';
  img.src = `${PREV}/glow-${paint.key}.png`;
  img.style.opacity = 0;
  return img;
}

export function setupGarage() {
  const box = $('#vehicles');
  if (!box) return;
  const view = $('#garage-view');
  const nameEl = $('#garage-name');
  const note = $('#garage-note');
  const paintsEl = $('#garage-paints');
  const addonsEl = $('#garage-addons');
  const count = $('#garage-count');
  const strip = $('#garage-strip');
  const status = $('#garage-status');
  let at = 0;
  const chosen = garage.map(() => 0); // paint picked per vehicle
  const fitted = garage.map(() => 0); // add-on picked per vehicle (0 = standard)
  let ask = 0;
  let seen = false;
  let shown = null; // { vid, lamps } on screen
  let fx = null; // running switch: { start }

  const run = (vid) => { if (seen && !calm.matches) vid.play().catch(() => {}); };

  for (const [i, v] of garage.entries()) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'garage-pick';
    b.dataset.i = i;
    const img = new Image(480, 300);
    img.src = `${PREV}/thumb-${v.id}.webp`;
    img.alt = '';
    img.loading = 'lazy';
    img.decoding = 'async';
    const s = document.createElement('span');
    s.textContent = v.name;
    b.append(img, s);
    strip.append(b);
  }

  function paints(v) {
    paintsEl.setAttribute('aria-label', v.pick || 'Paint');
    paintsEl.replaceChildren(...v.paints.map((paint, p) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = paint.label;
      b.dataset.p = p;
      b.setAttribute('aria-pressed', p === chosen[at]);
      return b;
    }));
    paintsEl.hidden = v.paints.length < 2;
    if (!addonsEl) return;
    const list = v.paints[chosen[at]].addons;
    addonsEl.replaceChildren(...list.map((shot, x) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = shot.label;
      b.dataset.x = x;
      b.setAttribute('aria-pressed', x === fitted[at]);
      return b;
    }));
    addonsEl.hidden = list.length < 2;
  }

  async function ready(vid, lmp, t) {
    await new Promise((ok) => vid.addEventListener('loadedmetadata', ok, { once: true }));
    if (t % vid.duration > 0.05) { // a seek to where it already is fires no 'seeked'
      vid.currentTime = t % vid.duration;
      await new Promise((ok) => vid.addEventListener('seeked', ok, { once: true }));
    }
    try { await lmp.decode(); } catch { /* lamps are a nicety */ }
    run(vid);
  }

  function drop(vid) { // a loop that never made it on screen stops loading and playing
    vid.pause();
    vid.removeAttribute('src');
    vid.load();
  }

  function put(next) {
    const old = shown;
    view.prepend(next.lamps);
    view.prepend(next.vid);
    shown = next;
    if (old) { old.vid.remove(); old.lamps.remove(); }
  }

  function dim(k) { // 1 = main lights on, DARK = only the hangar's lamps
    if (!shown) return;
    shown.vid.style.filter = k < 0.999 ? `brightness(${k.toFixed(3)})` : '';
    shown.lamps.style.opacity = k < 0.999 ? (1 - k).toFixed(3) : 0;
  }

  async function swap(name, shot) {
    const n = ++ask;
    const next = { vid: film(name, shot), lamps: lamps(shot) };
    view.setAttribute('aria-busy', 'true');
    await ready(next.vid, next.lamps, shown ? shown.vid.currentTime : 0);
    if (n !== ask) { drop(next.vid); return; } // a newer pick won
    view.removeAttribute('aria-busy');
    if (!shown || calm.matches) { put(next); dim(1); return; }
    // a pick during a switch picks up where the lights are: still going down = keep going, else start over
    const from = fx && performance.now() - fx.start < SWAP ? performance.now() - fx.start : 0;
    const me = { start: performance.now() - from };
    fx = me;
    let swapped = false;
    await new Promise((done) => {
      const frame = (now) => {
        if (fx !== me) { done(); return; }
        const t = now - me.start;
        if (!swapped && t >= SWAP) { swapped = true; put(next); }
        dim(light(Math.min(t, D)));
        if (t < D) requestAnimationFrame(frame);
        else { fx = null; done(); }
      };
      requestAnimationFrame(frame);
    });
    if (fx !== me && !swapped) drop(next.vid);
  }

  function show(i, p, x) {
    const to = (i + garage.length) % garage.length;
    p ??= chosen[to];
    x ??= p === chosen[to] ? fitted[to] : 0;
    if (!garage[to].paints[p].addons[x]) x = 0; // this paint has no such add-on loop
    if (shown && to === at && p === chosen[at] && x === fitted[at]) return; // already on screen
    const same = to === at && shown;
    at = to;
    chosen[at] = p;
    fitted[at] = x;
    const v = garage[at];
    const paint = v.paints[p];
    const shot = paint.addons[x] || paint;
    nameEl.textContent = v.name;
    note.hidden = !v.scaled;
    count.textContent = `${at + 1} / ${garage.length}`;
    paints(v);
    if (!same) {
      for (const b of strip.children) b.setAttribute('aria-current', +b.dataset.i === at);
      const cur = strip.children[at];
      strip.scrollTo({ left: cur.offsetLeft - (strip.clientWidth - cur.offsetWidth) / 2, behavior: calm.matches ? 'instant' : 'smooth' });
    }
    const name = title(v, paint, shot);
    swap(name, shot);
    status.textContent = name;
  }

  // the loop plays only while the section is on screen
  new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    for (const vid of view.querySelectorAll('video')) seen && !calm.matches ? vid.play().catch(() => {}) : vid.pause();
  }, { threshold: 0.15 }).observe(view);
  calm.addEventListener('change', () => {
    for (const vid of view.querySelectorAll('video')) calm.matches ? vid.pause() : run(vid);
  });

  $('#garage-prev').addEventListener('click', () => show(at - 1));
  $('#garage-next').addEventListener('click', () => show(at + 1));
  strip.addEventListener('click', (e) => {
    const b = e.target.closest('.garage-pick');
    if (b) show(+b.dataset.i);
  });
  paintsEl.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b) show(at, +b.dataset.p);
  });
  addonsEl?.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b) show(at, chosen[at], +b.dataset.x);
  });
  view.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      show(at + (e.key === 'ArrowRight' ? 1 : -1));
    }
  });

  let down = null;
  view.addEventListener('pointerdown', (e) => { if (e.isPrimary) down = { x: e.clientX, y: e.clientY }; });
  view.addEventListener('pointerup', (e) => {
    if (!down) return;
    const dx = e.clientX - down.x;
    const dy = e.clientY - down.y;
    down = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) show(at + (dx < 0 ? 1 : -1));
  });
  view.addEventListener('pointercancel', () => { down = null; });

  show(0);
}
