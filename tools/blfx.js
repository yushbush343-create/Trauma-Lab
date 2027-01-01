// Shared light and impact kit. Powers, traps and chain reactions light the room through BL_FX.light();
// gfxFrame in index.html calls BL_GFX once per frame (see build_guns.py), so it all goes through the game's own glow layer.
addEventListener('load', function go(n) {
  n = +n || 0;
  if ((!window.__lab || !window.BL_POWERS || !window.BL_FICTION || !window.BL_THREAT) && n < 400) return void setTimeout(go, 100, n + 1);
  'use strict';
  const COLOR = { sky: 0xffc27a, fire: 0xff8a3a, beam: 0x8fd0ff, blade: 0xbfe8ff, blast: 0xffb060, shock: 0x9fc4ff, ice: 0xa8e6ff, water: 0x5aa8ff, ground: 0xd8a868, pull: 0xa070ff, swarm: 0xffe07a, gas: 0xa8e05a, sound: 0xffe0b0, bright: 0xfff0c0, fists: 0xffd0a0, weird: 0xc89aff, good: 0x8dffb0 };
  const LIT = []; // {x, y, r, c, a, t0, life, f(licker)}
  const rgb = (c) => (Math.round(c[0]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[2]);
  function light(x, y, r, c, a, life, f) {
    if (!Number.isFinite(x + y)) return;
    LIT.push({ x, y, r, c: Array.isArray(c) ? rgb(c) : c, a, t0: T, life: life || .3, f: f || 0 });
    if (LIT.length > 24) LIT.shift();
  }
  const low = () => OPT.quality === 'low';

  // ---- rapid fire used to flash the whole room on every shot, which strobed. Shots close together now share one steady light.
  let lastShot = -9, steady = 1;
  const seen = new WeakSet();
  window.BL_STROBE = function (q) {
    if (!seen.has(q)) { seen.add(q); const gap = T - lastShot; lastShot = T; steady = gap < .22 ? Math.max(.3, steady * .6) : 1; if (gap < .22) light(q.x, q.y, 190, 0xffc480, .32, .3); }
    return steady;
  };

  const cells = new Map();
  window.BL_GFX = function (lamp, get, size) {
    for (let i = LIT.length - 1; i >= 0; i--) {
      const q = LIT[i], k = (T - q.t0) / q.life;
      if (k > 1 || k < 0) { LIT.splice(i, 1); continue; }
      const a = q.a * (k < .12 ? k / .12 : 1 - (k - .12) / .88) * (q.f ? 1 - q.f * (.5 + .5 * Math.sin(T * 31 + q.x)) : 1);
      lamp(q.x, q.y, q.r, q.c, a);
    }
    if (low()) return;
    // whatever glows in the packs' own particles also lights the room in its own colour, wherever it flies
    const PF = BL_POWERS.LISTS[0]; let n = 0; cells.clear();
    for (let i = PF.length - 1; i >= 0 && n < 240; i--) {
      const q = PF[i], m = Math.max(q.col[0], q.col[1], q.col[2]); if (m < 150 || q.smoke) continue; // dust and blood do not glow
      n++; const a = 1 - q.t / q.life, key = Math.round(q.x / 70) * 1000 + Math.round(q.y / 70);
      let c = cells.get(key); if (!c) cells.set(key, c = { x: 0, y: 0, w: 0, r: 0, g: 0, b: 0 });
      c.x += q.x * a; c.y += q.y * a; c.w += a; c.r += q.col[0] * a; c.g += q.col[1] * a; c.b += q.col[2] * a;
      if (n < 90) { const s = get('gcore'); s.position.set(q.x, q.y); size(s, Math.min(60, q.r * (q.big ? 5 : 4.5) + 2)); s.tint = rgb(q.col); s.alpha = .5 * a; }
    }
    [...cells.values()].sort((a, b) => b.w - a.w).slice(0, 5).forEach((c) => { if (c.w > .6) lamp(c.x / c.w, c.y / c.w, 90 + Math.min(150, 9 * c.w), rgb([c.r / c.w, c.g / c.w, c.b / c.w]), Math.min(.75, .16 + .035 * c.w)); });
    // the big set pieces keep their own objects: anything with a place and a colour counts
    let big = 0;
    for (let k = 1; k < BL_POWERS.LISTS.length && big < 5; k++) for (const q of BL_POWERS.LISTS[k]) {
      if (big >= 5) break;
      if (!Number.isFinite(q.x) || !Number.isFinite(q.y) || !Array.isArray(q.col) || typeof q.col[0] !== 'number') continue;
      big++; lamp(q.x, q.y, 150, rgb(q.col), .45 * Math.max(0, 1 - (q.age || 0) / (q.dur || 2)));
    }
  };

  // a big hit: short slow motion, a shake and a low thump, never more than about one a second
  let hitT = -9;
  function impact(p) {
    if (T - hitT < .9) return; hitT = T;
    if (!(typeof reduceMotion !== 'undefined' && reduceMotion)) shakeSet(Math.max(typeof shake === 'number' ? shake : 0, Math.min(1.2, p)));
    emitNoise(.35 + .2 * p, 90, .5 * Math.min(1, p), 'lowpass');
    if (p > .9) bulletTime();
  }

  const tap0 = powerTap;
  powerTap = function (a, b) {
    const id = tool, p = b && typeof b.x === 'number' ? b : a, r = tap0.apply(this, arguments);
    if (p && Number.isFinite(p.x) && view === 'side') { const k = BL_THREAT.kindOf(id); light(p.x, p.y, k === 'sky' || k === 'bright' || k === 'blast' ? 330 : 230, COLOR[k], k === 'bright' ? .95 : .6, k === 'pull' ? 3 : 1.3, k === 'fire' || k === 'shock' ? .35 : 0); }
    return r;
  };
  const reset0 = reset;
  reset = function () { LIT.length = 0; hitT = lastShot = -9; return reset0.apply(this, arguments); };
  window.BL_FX = { light, impact, COLOR, LIT };
});
