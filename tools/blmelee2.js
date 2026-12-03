// Bloody Lab melee pack 2: 20 more melee weapons, each with its own from-scratch effect (injected by tools/build_guns.py).
// Plugs into the first melee pack: weapons are added to window.BL_MELEE.REG so its hooks call w.fx on every hit.
addEventListener('load', function go(n) { n = +n || 0; if ((!window.__lab || !window.BL_MELEE) && n < 400) return void setTimeout(go, 100, n + 1);
(function () {
  'use strict';
  const TAG = 'Bloody Lab', K = 12;
  const err = (e) => { try { AndroidMods.toast('Melee 2: ' + e); } catch (_) {} console.error(e); };
  const BM = window.BL_MELEE, E = BM.E, REG = BM.REG;
  const LIST = [], BYN = {}, STEPS = [], DRAWS = [];
  const PF = [], RG = [], FL = [];
  let busy = false, fails = 0;
  const rgba = (c, a) => 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + a + ')';
  const rr = (a, b) => a + Math.random() * (b - a);
  const zOf = (seg) => (seg.side === 'far' ? -0.85 : 0.85);
  const lastWound = (seg) => seg.wounds[seg.wounds.length - 1] || null;
  const ends = (bd, seg) => withBody(bd, () => { const A = P[seg.a], B = P[seg.b]; return { ax: A.x, ay: A.y, bx: B.x, by: B.y, ra: seg.ra || 4, rb: seg.rb || 4, len: seg.len || 1 }; });
  const wpos = (bd, seg, s, wd) => withBody(bd, () => toWorld(seg, s, wd));
  const damp = (bd, seg, k) => withBody(bd, () => { for (const i of [seg.a, seg.b]) { const q = P[i]; q.px = q.x - (q.x - q.px) * k; q.py = q.y - (q.y - q.py) * k; } });
  const puff = (x, y, col, n, spd, life, r, g, add) => { for (let i = 0; i < n; i++) { const a = rr(0, 6.2832), v = rr(0.2, 1) * spd; PF.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: life * rr(0.6, 1.2), r: r * rr(0.6, 1.3), col: Array.isArray(col[0]) ? col[i % col.length] : col, g: g || 0, add: add !== false }); } };
  const ring = (x, y, col, r0, r1, life, w) => RG.push({ x, y, t: 0, life, r0, r1, col, w: w || 0.8 });
  const flare = (x, y, col, r) => FL.push({ x, y, t: 0, life: 0.3, r, col });
  const text = (x, y, s, col, size) => PF.push({ x, y, vx: 0, vy: -26, t: 0, life: 1, r: size || 5, col, s, add: false });

  // ---------- art helpers (weapon space: x along the weapon, y across; same as the first pack) ----------
  const path = (c, pts, fill, stroke, lw) => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 0.22; c.lineJoin = 'round'; c.stroke(); } };
  const rect = (c, x0, x1, hw, fill, r, y0) => { c.fillStyle = fill; c.beginPath(); const y = y0 == null ? -hw : y0; c.roundRect ? c.roundRect(x0, y, x1 - x0, 2 * hw, r == null ? hw * 0.5 : r) : c.rect(x0, y, x1 - x0, 2 * hw); c.fill(); };
  const disc = (c, x, y, r, fill, stroke) => { c.beginPath(); c.arc(x, y, r, 0, 6.2832); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = 0.2; c.stroke(); } };
  const line = (c, x0, y0, x1, y1, col, lw) => { c.strokeStyle = col; c.lineWidth = lw || 0.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); };
  const vg = (c, y0, y1, stops) => { const g = c.createLinearGradient(0, y0, 0, y1); stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s)); return g; };
  const hg = (c, x0, x1, stops) => { const g = c.createLinearGradient(x0, 0, x1, 0); stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s)); return g; };
  const glow = (c, col, blur, fn) => { c.save(); c.shadowColor = col; c.shadowBlur = blur; fn(); c.restore(); };
  const grip = (c, x0, x1, hw, col, wrap) => { rect(c, x0, x1, hw, col); if (wrap) for (let x = x0 + 1; x < x1 - 0.5; x += 1.5) line(c, x, -hw, x + 0.7, hw, wrap, 0.22); };
  const STEEL = (c, y0, y1) => vg(c, y0, y1, ['#f1f5f8', '#aab3bb', '#6d757d']);
  const HAM = (rod, ext) => ({ base: 'hammer', rodR: 1.4, mat: 'steel', ext: ext || 12, parts: [[0, rod, 0, 1.4, 'rod'], [rod + 8, rod + 8, 5.5, 3, 'face'], [rod + 8, rod + 8, -5.5, 3, 'face']] });
  const handle = (c, len, col, wrap) => grip(c, 0, len, 1.4, col, wrap);

  // ---------- the weapons (effects are written further down; each fx is native code, not a built-in helper) ----------
  const defs = {};
  const W = (key, spec) => { spec.key = key; LIST.push(spec); };

  // 1. PLASMA SABER: every slice cauterises. The wound is seared shut (bleeding stops), leaves a glowing char line, and burns.
  const CAUT = [];
  function cauterize(bd, seg, s, wd) { CAUT.push({ bd, seg, s, wd, age: 0, dur: 3.2 }); const w = lastWound(seg); if (w) { w.bleed = 0; w.cauter = 1; } withBody(bd, () => { for (const v of seg.vessels || []) { if (v.cut) { v.cut = false; v.sealed = true; } } }); }
  DRAWS.push((c, dt) => {
    for (let i = CAUT.length - 1; i >= 0; i--) {
      const d = CAUT[i]; d.age += dt; if (d.age > d.dur || d.seg.gone) { CAUT.splice(i, 1); continue; }
      const w = lastWound(d.seg); if (w && w.cauter) w.bleed = 0;
      const k = d.age / d.dur, a = 1 - k; let p0, p1; try { p0 = wpos(d.bd, d.seg, d.s - 6, d.wd); p1 = wpos(d.bd, d.seg, d.s + 6, d.wd); } catch (e) { continue; }
      c.save(); c.lineCap = 'round';
      c.globalCompositeOperation = 'lighter'; c.strokeStyle = rgba([255, 120 + 100 * a, 40], 0.75 * a); c.lineWidth = 2.6 * a + 0.4; c.beginPath(); c.moveTo(p0.x, p0.y); c.lineTo(p1.x, p1.y); c.stroke();
      c.strokeStyle = rgba([255, 240, 200], 0.9 * a); c.lineWidth = 0.9 * a; c.stroke();
      c.globalCompositeOperation = 'source-over'; c.strokeStyle = rgba([20, 12, 10], 0.65 * Math.min(1, k * 3)); c.lineWidth = 0.9; c.beginPath(); c.moveTo(p0.x, p0.y); c.lineTo(p1.x, p1.y); c.stroke();
      c.restore();
      if (Math.random() < dt * 22 * a) PF.push({ x: (p0.x + p1.x) / 2 + rr(-4, 4), y: (p0.y + p1.y) / 2, vx: rr(-8, 8), vy: rr(-40, -12), t: 0, life: rr(0.5, 0.9), r: rr(1, 2), col: [150, 150, 155], g: -10, add: false, a: 0.35 });
    }
  });
  W('plasma_saber', { n: 'Plasma Saber', base: 'katana', kind: 'katana', L: 100, m: 0.9, xg: 10, com: 28, fam: 'fire', vc: [255, 90, 40], vc2: [255, 235, 190],
    parts: [[0, 20, 0, 1.3, 'handle'], [22, 22, 0, 2, 'guard'], [24, 96, 0.5, 0.6, 'edge'], [100, 100, 0, 0.4, 'tip']],
    desc: 'Energy blade. Every slice cauterises: bleeding stops, a glowing char line is left, and the flesh burns. Clean cuts through limbs', cd: 0.12,
    draw(c) { grip(c, 0, 20, 1.3, '#23262b', '#7a828c'); rect(c, 19.5, 24, 1.9, '#9aa3ad', 0.6); disc(c, -0.6, 0, 1.5, '#9aa3ad'); rect(c, 21, 23, 0.9, '#ff5a2a', 0.4);
      glow(c, '#ff4a1a', 22, () => { rect(c, 24, 97, 0.95, vg(c, -1, 1, ['#ff6a3a', '#ffd9b0', '#ff6a3a']), 0.9); rect(c, 24, 97, 0.35, '#fff', 0.35); }); disc(c, 97, 0, 0.95, '#ffd9b0'); },
    fx(h) { const bd = BCUR; E.ignite(h, 1.4); cauterize(bd, h.seg, h.s, h.wd); if (h.sp > 380) E.sever(h, 0.12); puff(h.x, h.y, [[255, 120, 40], [255, 220, 150]], 8, 150, 0.6, 1.1, -30); flare(h.x, h.y, [255, 150, 70], 14); E.say(h, 'sealed shut', 0.8); } });

  // 2. CRESCENT MOON BLADE: a fast swing throws a flying crescent of light that cuts everything it passes through.
  const CRES = [];
  function crescent(x, y, vx, vy) { const sp = Math.hypot(vx, vy) || 1; CRES.push({ x, y, vx: vx / sp * 560, vy: vy / sp * 560, ang: Math.atan2(vy, vx), age: 0, life: 1.0, hit: new Set() }); flare(x, y, [160, 210, 255], 22); ring(x, y, [190, 225, 255], 4, 28, 0.35); }
  STEPS.push((dt) => {
    for (const e of MW) { const w = e && REG[e.id]; if (!w || w.key !== 'crescent_blade' || e.stuck) continue;
      const tip = mwPt(e, w.L, 0), v = mwVel(e, tip), sp = Math.hypot(v.x, v.y); e.__ccd = Math.max(0, (e.__ccd || 0) - dt);
      if (sp > 620 && !e.__ccd) { e.__ccd = 0.55; crescent(tip.x, tip.y, v.x, v.y); } }
    for (let i = CRES.length - 1; i >= 0; i--) {
      const q = CRES[i], x0 = q.x, y0 = q.y; q.age += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= 1 - 0.25 * dt; q.vy *= 1 - 0.25 * dt;
      if (q.age > q.life) { puff(q.x, q.y, [170, 215, 255], 10, 90, 0.6, 1.4, 0); CRES.splice(i, 1); continue; }
      busy = true; try { forBodies(() => bladeStroke(x0, y0, q.x, q.y, 'cut', 700)); } finally { busy = false; }
      if (Math.random() < 0.7) PF.push({ x: q.x + rr(-5, 5), y: q.y + rr(-5, 5), vx: rr(-10, 10), vy: rr(-10, 10), t: 0, life: 0.5, r: rr(0.8, 1.6), col: [170, 215, 255], g: 0, add: true });
    }
  });
  DRAWS.push((c) => { for (const q of CRES) { const a = 1 - Math.pow(q.age / q.life, 2); c.save(); c.translate(q.x, q.y); c.rotate(q.ang); c.globalCompositeOperation = 'lighter';
    for (const [col, lw, rad] of [[[110, 170, 255], 7, 20], [[190, 225, 255], 3.2, 20], [[255, 255, 255], 1.1, 20]]) { c.strokeStyle = rgba(col, 0.55 * a); c.lineWidth = lw; c.lineCap = 'round'; c.beginPath(); c.arc(-rad * 0.55, 0, rad, -1.0, 1.0); c.stroke(); }
    for (let t = 1; t <= 4; t++) { c.strokeStyle = rgba([150, 200, 255], 0.14 * a / t); c.lineWidth = 4; c.beginPath(); c.arc(-20 * 0.55 - t * 9, 0, 20, -0.85, 0.85); c.stroke(); }
    c.restore(); } });
  W('crescent_blade', { n: 'Crescent Moon Blade', base: 'katana', kind: 'katana', L: 108, m: 1.2, xg: 12, com: 32, fam: 'steel', vc: [130, 190, 255], vc2: [235, 245, 255],
    parts: [[0, 24, 0, 1.3, 'handle'], [26, 26, 0, 2.2, 'guard'], [28, 104, 0.5, 0.6, 'edge'], [108, 108, 0, 0.4, 'tip']],
    desc: 'Moonlit blade. A fast swing throws a flying crescent of light that slices through everything in its path', cd: 0.12,
    draw(c) { grip(c, 0, 24, 1.3, '#16203a', '#6c8cff'); rect(c, 25, 28, 3.2, '#cfd8ff', 1); disc(c, 26.5, 0, 1.6, '#6c8cff');
      glow(c, '#7aa8ff', 14, () => path(c, [[29, -0.9], [100, -1.1], [108, 0.2], [101, 1], [29, 0.8]], vg(c, -1.1, 1, ['#ffffff', '#b9d3ff', '#6d8fe0']), '#35508f', 0.2));
      for (let i = 0; i < 5; i++) { const x = 40 + i * 12; line(c, x, -0.2, x + 4, 0.2, '#4469c0', 0.25); } glow(c, '#9bbcff', 8, () => { c.fillStyle = '#e8f0ff'; c.beginPath(); c.arc(7, 0, 1.0, 0.3, 5.9); c.fill(); }); },
    fx(h) { const bd = BCUR; if (busy) return; puff(h.x, h.y, [[150, 200, 255], [240, 248, 255]], 7, 140, 0.5, 1, 0); flare(h.x, h.y, [150, 200, 255], 12); E.say(h, 'moonlit cut', 0.6); } });

  // 3. PHASE EDGE: passes through skin. The surface wound is hushed and the damage lands on the organs inside.
  const GH = [];
  DRAWS.push((c, dt) => { for (let i = GH.length - 1; i >= 0; i--) { const g = GH[i]; g.age += dt; if (g.age > 0.7) { GH.splice(i, 1); continue; } const a = 1 - g.age / 0.7; c.save(); c.translate(g.x, g.y); c.rotate(g.ang); c.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 3; k++) { c.strokeStyle = rgba([140, 255, 235], 0.4 * a / (k + 1)); c.lineWidth = 3 - k; c.lineCap = 'round'; c.beginPath(); c.moveTo(-26 - k * 6, -3 + k * 2); c.quadraticCurveTo(0, -10, 26 + k * 6, 3 - k * 2); c.stroke(); } c.restore(); } });
  W('phase_edge', { n: 'Phase Edge', base: 'katana', kind: 'katana', L: 98, m: 0.8, xg: 10, com: 28, fam: 'sleep', vc: [120, 255, 230], vc2: [230, 255, 250],
    parts: [[0, 22, 0, 1.2, 'handle'], [24, 24, 0, 1.8, 'guard'], [26, 94, 0.4, 0.5, 'edge'], [98, 98, 0, 0.4, 'tip']],
    desc: 'A blade half out of this world. It slips through skin: the surface wound barely bleeds and the damage lands on the organs underneath', cd: 0.3,
    draw(c) { grip(c, 0, 22, 1.2, '#10282a', '#40e0c8'); rect(c, 22.5, 25.5, 2.4, '#5fe8d0', 0.8);
      c.save(); c.globalAlpha = 0.8; glow(c, '#40ffe0', 18, () => path(c, [[26, -0.8], [92, -0.8], [98, 0], [92, 0.8], [26, 0.8]], hg(c, 26, 98, ['rgba(230,255,250,.95)', 'rgba(120,255,230,.55)', 'rgba(230,255,250,.9)']))); c.restore();
      c.globalAlpha = 0.5; for (let i = 0; i < 6; i++) disc(c, 32 + i * 10, Math.sin(i) * 0.3, 0.35, '#fff'); c.globalAlpha = 1; },
    fx(h) { const bd = BCUR, w = lastWound(h.seg); if (w) w.bleed *= 0.25; E.organs(h, 22); if (h.seg.kind === 'chest') E.heart({ ...h }, 0); GH.push({ x: h.x, y: h.y, ang: Math.atan2(h.dy || 0, h.dx || 1) + 1.57, age: 0 }); puff(h.x, h.y, [[120, 255, 230], [255, 255, 255]], 9, 90, 0.9, 1.2, -15); ring(h.x, h.y, [140, 255, 235], 3, 22, 0.5); E.say(h, 'passed through', 0.8); } });

  // 4. ECHO BLADE: the wound repeats twice at the same place, each time as a ghost slash.
  const ECHO = [];
  STEPS.push((dt) => { for (let i = ECHO.length - 1; i >= 0; i--) { const e = ECHO[i]; e.t -= dt; if (e.t > 0) continue;
    if (e.seg.gone) { ECHO.splice(i, 1); continue; }
    const p = wpos(e.bd, e.seg, e.s, e.wd); busy = true; try { withBody(e.bd, () => bladeStroke(p.x - e.dx * 4, p.y - e.dy * 4, p.x + e.dx * 4, p.y + e.dy * 4, 'cut', 600)); } finally { busy = false; }
    GH.push({ x: p.x, y: p.y, ang: Math.atan2(e.dy, e.dx) + 1.57, age: 0.1, echo: 1 }); ring(p.x, p.y, [200, 180, 255], 2, 18 + e.n * 4, 0.4); puff(p.x, p.y, [[190, 170, 255], [255, 255, 255]], 6, 120, 0.5, 1, 0);
    e.n--; if (e.n <= 0) ECHO.splice(i, 1); else e.t = 0.34; } });
  W('echo_blade', { n: 'Echo Blade', base: 'machete', kind: 'machete', L: 70, m: 1.2, xg: 6, com: 36, fam: 'psych', vc: [190, 170, 255], vc2: [255, 255, 255],
    parts: [[0, 15, 0, 1.4, 'handle'], [16, 64, -2.2, 0.8, 'rod'], [17, 66, 2.4, 0.9, 'edge'], [70, 70, 1, 0.6, 'tip']],
    desc: 'Every cut is repeated: the same wound opens again and again at the same spot, each time as a ghost slash', cd: 0.5,
    draw(c) { grip(c, 0, 15, 1.4, '#2a2040', '#9a86ff');
      for (let k = 2; k >= 0; k--) { c.save(); c.globalAlpha = k === 0 ? 1 : 0.25; c.translate(0, k * 0.0); const o = k * 1.1; glow(c, '#b9a6ff', k === 0 ? 10 : 0, () => path(c, [[16, -3 - o], [64, -3 - o], [70, 1 - o], [66, 3.4 - o], [16, 3.2 - o]], k === 0 ? vg(c, -3, 3.4, ['#f3f0ff', '#b9a6ff', '#6a58c0']) : '#c8bbff', k === 0 ? '#3a2f78' : null, 0.22)); c.restore(); }
      for (let i = 0; i < 4; i++) line(c, 22 + i * 11, -1.6, 26 + i * 11, 1.6, '#7a68d8', 0.3); },
    fx(h) { if (busy) return; const bd = BCUR, n = Math.hypot(h.dx || 0, h.dy || 0) || 1; ECHO.push({ bd, seg: h.seg, s: h.s, wd: h.wd, dx: (h.dx || 1) / n, dy: (h.dy || 0) / n, n: 2, t: 0.34 }); GH.push({ x: h.x, y: h.y, ang: Math.atan2(h.dy || 0, h.dx || 1) + 1.57, age: 0, echo: 1 }); E.say(h, 'echo...', 0.6); } });

  // 5. PRISM EDGE: one cut splits into three, fanned out as bright prism rays.
  const RAYS = [];
  DRAWS.push((c, dt) => { for (let i = RAYS.length - 1; i >= 0; i--) { const r = RAYS[i]; r.age += dt; if (r.age > 0.5) { RAYS.splice(i, 1); continue; } const a = 1 - r.age / 0.5; c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
    for (let k = -1; k <= 1; k++) { const an = r.ang + k * 0.38; c.strokeStyle = 'hsla(' + ((r.hue + k * 70 + 360) % 360) + ',100%,62%,' + 0.8 * a + ')'; c.lineWidth = 1.6 * a + 0.4; c.beginPath(); c.moveTo(r.x, r.y); c.lineTo(r.x + Math.cos(an) * r.len * (1 - 0.5 * a * 0), r.y + Math.sin(an) * r.len); c.stroke(); }
    c.restore(); } });
  W('prism_edge', { n: 'Prism Edge', base: 'knife', kind: 'knife', L: 38, m: 0.25, xg: 5, com: 12, fam: 'psych', vc: [120, 220, 255], vc2: [255, 255, 255],
    parts: [[0, 11, 0, 1.1, 'handle'], [12, 35, 0.2, 0.55, 'edge'], [38, 38, 0, 0.4, 'tip']],
    desc: 'Crystal knife. One cut refracts into three: two more wounds fan out beside it in a burst of rainbow light', cd: 0.45,
    draw(c) { grip(c, 0, 11, 1.1, '#2b2b36', '#cfd0ff'); rect(c, 11, 13, 2.2, '#dfe3ff', 0.7);
      glow(c, '#9fd0ff', 12, () => { path(c, [[13, -1.8], [30, -2.4], [38, 0], [30, 2.4], [13, 1.8]], vg(c, -2.4, 2.4, ['#ffffff', '#cfe8ff', '#9fb8ff']), '#5a78d8', 0.2); });
      for (const [col, y] of [['rgba(255,90,120,.55)', -1.2], ['rgba(120,255,160,.5)', 0], ['rgba(100,160,255,.55)', 1.2]]) line(c, 15, y, 33, y * 0.4, col, 0.45); },
    fx(h) { if (busy) return; const bd = BCUR, n = Math.hypot(h.dx || 0, h.dy || 0) || 1, ux = (h.dx || 1) / n, uy = (h.dy || 0) / n;
      busy = true; try { for (const sg of [-1, 1]) { const an = Math.atan2(uy, ux) + sg * 0.38, dx = Math.cos(an), dy = Math.sin(an), ox = -uy * sg * 5, oy = ux * sg * 5;
        withBody(bd, () => bladeStroke(h.x + ox - dx * 7, h.y + oy - dy * 7, h.x + ox + dx * 7, h.y + oy + dy * 7, 'cut', 500)); } } finally { busy = false; }
      RAYS.push({ x: h.x, y: h.y, ang: Math.atan2(uy, ux), len: 38, age: 0, hue: Math.random() * 360 }); flare(h.x, h.y, [255, 255, 255], 14); ring(h.x, h.y, [160, 220, 255], 2, 20, 0.4); E.say(h, 'refracted', 0.6); } });

  // 6. ZIPPER BLADE: the wound is unzipped open along the whole limb, teeth and slider visible.
  const ZIP = [];
  DRAWS.push((c, dt) => {
    for (let i = ZIP.length - 1; i >= 0; i--) {
      const z = ZIP[i]; z.age += dt; if (z.age > z.dur + 5 || z.seg.gone) { ZIP.splice(i, 1); continue; }
      const k = Math.min(1, z.age / z.dur), fade = z.age > z.dur + 3 ? Math.max(0, 1 - (z.age - z.dur - 3) / 2) : 1, L = z.seg.len || 20, open = Math.min(1, z.age / 1.6), n = Math.max(4, L / 3.4 | 0);
      const lo = Math.max(0, z.s - k * L * 0.5 - 2), hi = Math.min(L, z.s + k * L * 0.5 + 2);
      if (!z.did && k > 0.55) { z.did = 1; const w = lastWound(z.seg); if (w) withBody(z.bd, () => E.rip({ seg: z.seg })); }
      if (z.age < z.dur && z.acc++ % 7 === 0) { const w = lastWound(z.seg); if (w) withBody(z.bd, () => { try { addFlaps(z.seg, w, 1); } catch (e) {} }); }
      c.save(); c.lineCap = 'round';
      for (let j = 0; j <= n; j++) { const s = lo + (hi - lo) * j / n, side = j % 2 ? 1 : -1, g = 1.0 + open * 2.4, p0 = wpos(z.bd, z.seg, s, z.wd + side * g), p1 = wpos(z.bd, z.seg, s, z.wd + side * (g + 1.8));
        c.strokeStyle = rgba([225, 200, 90], 0.95 * fade); c.lineWidth = 1.3; c.beginPath(); c.moveTo(p0.x, p0.y); c.lineTo(p1.x, p1.y); c.stroke(); c.strokeStyle = rgba([255, 245, 190], 0.8 * fade); c.lineWidth = 0.5; c.stroke(); }
      if (k < 1) { const sp = wpos(z.bd, z.seg, hi, z.wd); c.fillStyle = rgba([240, 210, 80], fade); c.beginPath(); c.arc(sp.x, sp.y, 2.4, 0, 6.2832); c.fill(); c.strokeStyle = rgba([90, 70, 10], fade); c.lineWidth = 0.5; c.stroke();
        PF.push({ x: sp.x, y: sp.y, vx: rr(-30, 30), vy: rr(-40, -10), t: 0, life: 0.4, r: 0.9, col: [255, 230, 120], g: 60, add: true }); }
      c.restore(); } });
  W('zipper_blade', { n: 'Zipper Blade', base: 'machete', kind: 'machete', L: 68, m: 1.3, xg: 6, com: 36, fam: 'steel', vc: [255, 215, 70], vc2: [255, 250, 200],
    parts: [[0, 15, 0, 1.4, 'handle'], [16, 62, -2.4, 0.8, 'rod'], [17, 64, 2.6, 1.0, 'edge'], [68, 68, 1, 0.6, 'tip']],
    desc: 'Toothed blade with a slider. A cut zips open along the whole limb, teeth showing, and the wound gapes wide', cd: 0.7,
    draw(c) { grip(c, 0, 15, 1.4, '#3a2c10', '#e0b030'); path(c, [[16, -3], [62, -3], [68, 1], [64, 3.4], [16, 3.2]], vg(c, -3, 3.4, ['#f4f4f6', '#a9adb5', '#6c7078']), '#222', 0.22);
      for (let x = 18; x < 62; x += 2.2) { rect(c, x, x + 1.1, 0.55, '#e8c64a', 0.2, -1.4); rect(c, x + 1.1, x + 2.2, 0.55, '#c9a22a', 0.2, 0.3); } disc(c, 56, -0.4, 1.7, '#f0d050', '#6a5010'); },
    fx(h) { const bd = BCUR; if (ZIP.some((z) => z.seg === h.seg && z.age < z.dur)) return; ZIP.push({ bd, seg: h.seg, s: h.s, wd: h.wd, age: 0, dur: 1.0, acc: 0 }); E.rip(h); E.say(h, 'unzipped', 0.8); } });

  // 7. BLOAT MALLET: the struck part swells up like a balloon, then pops.
  const BLOAT = [];
  STEPS.push((dt) => { for (let i = BLOAT.length - 1; i >= 0; i--) { const b = BLOAT[i]; b.age += dt; const sg = b.seg; if (sg.gone) { BLOAT.splice(i, 1); continue; }
    const k = Math.min(1, b.age / b.dur), sc = 1 + 1.9 * Math.pow(k, 1.4) + Math.sin(b.age * (8 + 22 * k)) * 0.05 * k;
    sg.ra = b.ra * sc; sg.rb = b.rb * sc; damp(b.bd, sg, 0.92);
    if (b.age >= b.dur) { sg.ra = b.ra; sg.rb = b.rb; const e = ends(b.bd, sg), mx = (e.ax + e.bx) / 2, my = (e.ay + e.by) / 2, h = { seg: sg, s: sg.len / 2, wd: 0, x: mx, y: my, dx: 0, dy: -1, sp: 400, e: 100, w: b.w };
      puff(mx, my, [[190, 20, 40], [230, 60, 80], [255, 150, 150]], 36, 360, 1.2, 2.2, 520, false); puff(mx, my, [[255, 200, 200]], 10, 260, 0.5, 1.6, 0); ring(mx, my, [255, 120, 140], 5, 60, 0.45, 2); flare(mx, my, [255, 140, 150], 26); shakeBump(0.7);
      withBody(b.bd, () => { busy = true; try { E.pain(h, 40); E.punctures(h, 3); if (LIMBK.includes(sg.kind)) cutLimbAt(sg, sg.len / 2, []); else E.organs(h, 25); } finally { busy = false; } }); BLOAT.splice(i, 1); } } });
  DRAWS.push((c) => { for (const b of BLOAT) { if (b.seg.gone) continue; const e = ends(b.bd, b.seg), k = Math.min(1, b.age / b.dur), a = 0.15 + 0.35 * k; c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = rgba([255, 110, 130], a); const r = (b.seg.ra || 4) * 1.15, mx = (e.ax + e.bx) / 2, my = (e.ay + e.by) / 2; c.beginPath(); c.ellipse(mx, my, Math.hypot(e.bx - e.ax, e.by - e.ay) / 2 + r, r, Math.atan2(e.by - e.ay, e.bx - e.ax), 0, 6.2832); c.fill(); c.fillStyle = rgba([255, 255, 255], 0.35 * k); c.beginPath(); c.arc(mx - r * 0.3, my - r * 0.4, r * 0.28, 0, 6.2832); c.fill(); c.restore(); } });
  W('bloat_mallet', { n: 'Bloat Mallet', ...HAM(74, 11), L: 86, m: 4.5, xg: 9, com: 62, fam: 'blood', vc: [255, 120, 150], vc2: [255, 200, 210],
    desc: 'Pink rubber mallet with a pump. The struck part swells like a balloon and, after a couple of seconds, pops', cd: 0.9,
    draw(c) { rect(c, 0, 76, 1.4, vg(c, -1.4, 1.4, ['#ffd0d8', '#e28a9c', '#a8506a']), 0.6); grip(c, 0, 26, 1.5, '#8a2a48', '#ffc0cc');
      glow(c, '#ff6a8a', 10, () => { rect(c, 70, 100, 8.4, vg(c, -8.4, 8.4, ['#ffb7c4', '#ff7a98', '#c23a62']), 4, -8.4); }); disc(c, 82, -3, 2.2, 'rgba(255,255,255,.45)'); rect(c, 66, 70, 3.2, '#444', 0.8); rect(c, 60, 66, 2.2, '#ff3a5a', 0.6); },
    fx(h) { const bd = BCUR, sg = h.seg; if (sg.pros || BLOAT.some((b) => b.seg === sg)) return; const e = ends(bd, sg); BLOAT.push({ bd, seg: sg, age: 0, dur: 2.0, ra: sg.ra, rb: sg.rb, w: h.w }); ring(h.x, h.y, [255, 150, 170], 3, 16, 0.4); E.say(h, 'inflating', 0.9); } });

  // 8. TUNING FORK: each hit adds resonance to the bone; at three the bone sings and bursts.
  const RES = new Map();
  STEPS.push((dt) => { for (const [sg, r] of RES) { r.age += dt; if (sg.gone) { RES.delete(sg); continue; } if (r.vib > 0) { r.vib -= dt; withBody(r.bd, () => { for (const i of [sg.a, sg.b]) { const q = P[i]; q.px += rr(-3, 3) * r.n; q.py += rr(-3, 3) * r.n; } }); } if (r.age > 8) RES.delete(sg); } });
  DRAWS.push((c) => { for (const [sg, r] of RES) { if (sg.gone || r.vib <= 0) continue; const e = ends(r.bd, sg), mx = (e.ax + e.bx) / 2, my = (e.ay + e.by) / 2, ph = r.age * 14; c.save(); c.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 3; k++) { const f = (ph * 0.2 + k / 3) % 1; c.strokeStyle = rgba([150, 230, 255], (1 - f) * 0.5 * Math.min(1, r.n / 2)); c.lineWidth = 1; c.beginPath(); c.arc(mx, my, 5 + f * (14 + 8 * r.n), 0, 6.2832); c.stroke(); } c.restore(); } });
  W('tuning_fork', { n: 'Tuning Fork', ...HAM(62, 10), L: 76, m: 2.4, xg: 8, com: 50, fam: 'stun', vc: [140, 225, 255], vc2: [255, 255, 255],
    desc: 'Giant tuning fork. Each blow makes the limb resonate harder; on the third the bone sings and shatters', cd: 0.5,
    draw(c) { rect(c, 0, 60, 1.2, STEEL(c, -1.2, 1.2), 0.6); grip(c, 0, 22, 1.4, '#1b2a36', '#5ac8ff'); glow(c, '#8fe4ff', 10, () => { rect(c, 58, 90, 0.9, STEEL(c, -0.9, 0.9), 0.4, -6); rect(c, 58, 90, 0.9, STEEL(c, -0.9, 0.9), 0.4, 5.1); path(c, [[56, -6], [62, -6], [62, 6], [56, 6]], '#c3ccd4'); });
      for (let i = 0; i < 3; i++) { c.strokeStyle = 'rgba(140,230,255,' + (0.5 - i * 0.14) + ')'; c.lineWidth = 0.25; c.beginPath(); c.arc(92, 0, 3 + i * 2.6, -1.1, 1.1); c.stroke(); } },
    fx(h) { const bd = BCUR, sg = h.seg; let r = RES.get(sg); if (!r) { r = { bd, n: 0, age: 0, vib: 0 }; RES.set(sg, r); } r.n++; r.age = 0; r.vib = 0.8; ring(h.x, h.y, [150, 230, 255], 4, 26, 0.6); ring(h.x, h.y, [255, 255, 255], 2, 18, 0.45);
      if (r.n >= 3) { RES.delete(sg); E.bone(h, 120); E.bone(h, 60); E.pain(h, 18); puff(h.x, h.y, [[255, 255, 245], [220, 235, 255]], 22, 300, 0.9, 1.6, 200, false); ring(h.x, h.y, [255, 255, 255], 3, 44, 0.5, 2); flare(h.x, h.y, [200, 240, 255], 26); shakeBump(0.5); E.say(h, 'bone burst', 1); } else E.say(h, 'resonance x' + r.n, 0.6); } });

  // 9. RIFT KRIS: the body is torn through a portal and reappears a short distance away.
  W('rift_kris', { n: 'Rift Kris', base: 'knife', kind: 'knife', L: 40, m: 0.25, xg: 5, com: 12, fam: 'grav', vc: [150, 90, 255], vc2: [235, 215, 255],
    parts: [[0, 11, 0, 1.1, 'handle'], [12, 37, 0.2, 0.55, 'edge'], [40, 40, 0, 0.4, 'tip']],
    desc: 'Wavy dagger that cuts space. The victim is dragged through a portal and thrown out a short distance away', cd: 1.2,
    draw(c) { grip(c, 0, 11, 1.1, '#1a1030', '#8a5cff'); rect(c, 11, 13, 2.4, '#b69cff', 0.7);
      glow(c, '#9a6cff', 14, () => { c.beginPath(); c.moveTo(13, -1.3); for (let i = 0; i <= 6; i++) c.lineTo(13 + i * 4.4, -1.6 + (i % 2 ? 1.6 : -0.4) + 0); c.lineTo(40, 0); for (let i = 6; i >= 0; i--) c.lineTo(13 + i * 4.4, 1.6 - (i % 2 ? 1.6 : -0.4)); c.closePath(); c.fillStyle = vg(c, -1.8, 1.8, ['#f1e8ff', '#a98cff', '#5d3ab8']); c.fill(); });
      disc(c, 9, 0, 0.8, '#e0ceff'); },
    fx(h) { const bd = BCUR; if (RIFT.some((r) => r.bd === bd && r.age < 1)) return; const dir = (h.dx || 1) >= 0 ? 1 : -1, dist = 130 * dir; const c0 = withBody(bd, () => { const c = P[SEG.chest.a]; return { x: c.x, y: c.y }; });
      RIFT.push({ bd, age: 0, x0: c0.x, y0: c0.y, x1: c0.x + dist, y1: c0.y, dist, done: 0 }); ring(c0.x, c0.y, [170, 110, 255], 4, 50, 0.6, 2); E.say(h, 'through the rift', 0.9); } });
  const RIFT = [];
  STEPS.push((dt) => { for (let i = RIFT.length - 1; i >= 0; i--) { const r = RIFT[i]; r.age += dt;
    if (!r.done && r.age > 0.22) { r.done = 1; withBody(r.bd, () => { const w = (typeof ROOM !== 'undefined' && ROOM) ? ROOM : null; let d = r.dist; for (const q of P) { q.x += d; q.px += d; } }); puff(r.x1, r.y1, [[170, 110, 255], [235, 215, 255]], 26, 220, 0.8, 1.6, 0); ring(r.x1, r.y1, [200, 160, 255], 4, 50, 0.6, 2); flare(r.x1, r.y1, [200, 160, 255], 30); shakeBump(0.25); }
    if (r.age > 1.4) RIFT.splice(i, 1); } });
  DRAWS.push((c) => { for (const r of RIFT) for (const [x, y, k] of [[r.x0, r.y0, Math.min(1, r.age / 0.2) * Math.max(0, 1 - Math.max(0, r.age - 0.35) / 0.8)], [r.x1, r.y1, r.age < 0.22 ? 0 : Math.max(0, 1 - (r.age - 0.22) / 1.0)]]) { if (k <= 0) continue; c.save(); c.translate(x, y); c.globalCompositeOperation = 'lighter';
    for (let j = 0; j < 4; j++) { c.strokeStyle = rgba(j % 2 ? [235, 215, 255] : [150, 90, 255], 0.7 * k); c.lineWidth = 1.2; c.beginPath(); c.ellipse(0, 0, 8 + j * 4.5, 34 + j * 6, 0, 0, 6.2832); c.stroke(); }
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 34); g.addColorStop(0, rgba([0, 0, 0], 0.85 * k)); g.addColorStop(1, rgba([90, 40, 200], 0)); c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, 18, 38, 0, 0, 6.2832); c.fill(); c.restore(); } });

  // 10. HOURGLASS AXE: the struck part withers: it greys, slows to a crawl and sheds sand, then recovers.
  const AGE = new Map();
  STEPS.push((dt) => { for (const [sg, a] of AGE) { a.age += dt; if (sg.gone || a.age > a.dur) { AGE.delete(sg); continue; } const k = a.age < 0.6 ? a.age / 0.6 : (a.age > a.dur - 2 ? (a.dur - a.age) / 2 : 1); damp(a.bd, sg, 1 - 0.18 * k);
    if (Math.random() < dt * 14 * k) { const e = ends(a.bd, sg), f = Math.random(); PF.push({ x: e.ax + (e.bx - e.ax) * f, y: e.ay + (e.by - e.ay) * f, vx: rr(-6, 6), vy: rr(10, 40), t: 0, life: rr(0.7, 1.2), r: rr(0.6, 1.1), col: [225, 195, 120], g: 140, add: false }); } } });
  DRAWS.push((c) => { for (const [sg, a] of AGE) { if (sg.gone) continue; const k = a.age < 0.6 ? a.age / 0.6 : (a.age > a.dur - 2 ? (a.dur - a.age) / 2 : 1), e = ends(a.bd, sg);
    c.save(); c.fillStyle = rgba([120, 118, 108], 0.5 * k); c.beginPath(); c.arc(e.ax, e.ay, e.ra * 1.05, 0, 6.2832); c.arc(e.bx, e.by, e.rb * 1.05, 0, 6.2832);
    const dx = e.bx - e.ax, dy = e.by - e.ay, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L; c.moveTo(e.ax + nx * e.ra, e.ay + ny * e.ra); c.lineTo(e.bx + nx * e.rb, e.by + ny * e.rb); c.lineTo(e.bx - nx * e.rb, e.by - ny * e.rb); c.lineTo(e.ax - nx * e.ra, e.ay - ny * e.ra); c.closePath(); c.fill('nonzero');
    const mx = (e.ax + e.bx) / 2, my = (e.ay + e.by) / 2 - 12 * 1; c.globalAlpha = k; c.strokeStyle = 'rgba(235,205,130,.9)'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(mx - 3, my - 4); c.lineTo(mx + 3, my - 4); c.lineTo(mx, my); c.lineTo(mx + 3, my + 4); c.lineTo(mx - 3, my + 4); c.lineTo(mx, my); c.closePath(); c.stroke(); c.restore(); } });
  W('hourglass_axe', { n: 'Hourglass Axe', base: 'axe', kind: 'axe', L: 84, m: 2.4, xg: 8, com: 52, fam: 'rot', vc: [230, 200, 120], vc2: [255, 240, 190],
    parts: [[0, 66, 0, 1.5, 'rod'], [70, 80, 7.2, 0.9, 'edge'], [70, 80, -7.2, 0.9, 'edge'], [74, 74, 0, 1.4, 'face']],
    desc: 'Axe with an hourglass in the head. The struck part ages: it greys, slows to a crawl and sheds sand before time catches up again', cd: 0.5,
    draw(c) { rect(c, 0, 68, 1.4, vg(c, -1.4, 1.4, ['#a47b4a', '#6b4a28', '#3d2814']), 0.6); grip(c, 0, 22, 1.5, '#2a1a0c', '#caa060');
      path(c, [[66, -2], [72, -9], [82, -5], [80, 0], [82, 5], [72, 9], [66, 2]], STEEL(c, -9, 9), '#333', 0.25);
      glow(c, '#f0d080', 8, () => { c.fillStyle = 'rgba(255,240,200,.3)'; path(c, [[69, -4.2], [77, -4.2], [73.4, 0], [77, 4.2], [69, 4.2], [72.6, 0]], 'rgba(255,240,200,.35)', '#c9a45a', 0.25); }); path(c, [[70.4, 3.6], [75.6, 3.6], [73, 1.4]], '#e8c870'); },
    fx(h) { const bd = BCUR, sg = h.seg; if (AGE.has(sg)) { AGE.get(sg).age = 0.6; return; } AGE.set(sg, { bd, age: 0, dur: 9 }); E.bone(h, 20); puff(h.x, h.y, [[225, 195, 120], [150, 140, 120]], 14, 90, 1.2, 1.4, 60, false); ring(h.x, h.y, [235, 210, 140], 3, 22, 0.5); E.say(h, 'withering', 0.9); } });

  // ---------- engine hooks ----------
  function sprite(w) { let ext = 1.5; for (const p of w.parts) ext = Math.max(ext, Math.abs(p[2]) + p[3] + 1); ext = Math.max(ext, w.ext || 0); w.box = [-3, -ext, w.L + 6, 2 * ext]; const cv = document.createElement('canvas'); cv.width = Math.ceil(w.box[2] * K); cv.height = Math.ceil(w.box[3] * K); const c = cv.getContext('2d'); c.setTransform(K, 0, 0, K, -w.box[0] * K, -w.box[1] * K); c.lineJoin = 'round'; c.lineCap = 'round'; w.draw(c); return cv; }
  function register() {
    for (const w of LIST) {
      const id = w.id; if (TOOL[id]) continue; if (!w.cv) w.cv = sprite(w);
      modAdd(MWDEF, id, { n: w.n, L: w.L, m: w.m, mat: w.mat || 'steel', xg: w.xg, com: w.com, kind: w.kind, parts: w.parts.map((p) => p.slice()), rodR: w.rodR, rough: w.rough });
      modAdd(SWINGE, id, w.swing || SWINGE[w.base] || 300); MODX.base[id] = w.base; MODX.img[id] = w.cv; try { MODX.url[id] = w.cv.toDataURL(); } catch (_) {}
      modTool({ id, cat: 'melee', name: w.n, icon: TOOL[w.base].icon, desc: w.desc, front: false, mod: TAG, modBase: w.base });
    }
  }
  for (const w of LIST) { w.id = 'mod.bl_' + w.key; w.key2 = w.key; const bz = w.parts.filter((p) => p[4] !== 'handle' && p[4] !== 'guard'), fc = w.parts.filter((p) => p[4] === 'face');
    if (fc.length) { const hy = Math.max(...fc.map((p) => Math.abs(p[2]) + p[3])); w.hd = { x: fc.reduce((s, p) => s + p[0], 0) / fc.length }; w.bx0 = -hy; w.bx1 = hy; w.by = 0; } else { w.bx0 = bz.length ? Math.min(...bz.map((p) => p[0])) : w.L * 0.4; w.bx1 = bz.length ? Math.max(...bz.map((p) => p[1])) : w.L; w.by = bz.length ? bz.reduce((s, p) => s + p[2], 0) / bz.length : 0; }
    w.tr = w.hd ? 0.78 : 0.45; REG[w.id] = w; BYN[w.n] = w; }
  const lerpHit = (w, seg, s, wd, x, y, kind, sp, e, dx, dy) => BM.apply(w, seg, s, wd, x, y, kind, sp, e, dx, dy);
  const b2 = blunt2;
  blunt2 = function (seg, s, wd, e, label, o) {
    const r = b2.apply(this, arguments);
    try { const w = !busy && BYN[label]; if (w && e > 8 && seg) { const p = toWorld(seg, s, wd), inst = BM.nearest(p.x, p.y), d = inst ? (() => { const L = Math.hypot(p.x - inst.cx, p.y - inst.cy) || 1; return [(p.x - inst.cx) / L, (p.y - inst.cy) / L]; })() : [0, -1]; lerpHit(w, seg, s, wd, p.x, p.y, 'blunt', 0, e, d[0], d[1]); } } catch (er) { err(er); }
    return r;
  };
  const mb = modBox; modBox = function (id) { return (BYN[(MWDEF[id] || {}).n] && BYN[(MWDEF[id] || {}).n].box) || mb.apply(this, arguments); };
  const ua = ModAPI.unregisterAll; ModAPI.unregisterAll = function () { const r = ua.apply(this, arguments); setTimeout(register, 0); return r; };
  register();

  // per-frame: step effects, then draw them over the melee layer
  let last = 0;
  const dm = drawMelee;
  drawMelee = function () {
    const r = dm.apply(this, arguments);
    if (fails >= 3) return r;
    try {
      const now = performance.now(), raw = last ? Math.min(0.05, (now - last) / 1000) : 0, dt = (typeof paused !== 'undefined' && paused) ? 0 : raw * timeScale; last = now;
      for (const f of STEPS) f(dt);
      for (let i = PF.length - 1; i >= 0; i--) { const p = PF[i]; p.t += dt; if (p.t > p.life) { PF.splice(i, 1); continue; } p.vy += (p.g || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - 1.2 * dt; }
      for (let i = RG.length - 1; i >= 0; i--) { RG[i].t += dt; if (RG[i].t > RG[i].life) RG.splice(i, 1); }
      for (let i = FL.length - 1; i >= 0; i--) { FL[i].t += dt; if (FL[i].t > FL[i].life) FL.splice(i, 1); }
      const c = ctx; c.save();
      for (const f of DRAWS) f(c, dt);
      c.globalCompositeOperation = 'lighter';
      for (const q of RG) { const k = q.t / q.life, rad = q.r0 + (q.r1 - q.r0) * (1 - Math.pow(1 - k, 2)); c.strokeStyle = rgba(q.col, (1 - k) * 0.8); c.lineWidth = q.w * (1 - k) + 0.3; c.beginPath(); c.arc(q.x, q.y, rad, 0, 6.2832); c.stroke(); }
      for (const f of FL) { const k = f.t / f.life, rad = f.r * (0.5 + k), g = c.createRadialGradient(f.x, f.y, 0, f.x, f.y, rad); g.addColorStop(0, rgba([255, 255, 255], 0.85 * (1 - k))); g.addColorStop(0.4, rgba(f.col, 0.5 * (1 - k))); g.addColorStop(1, rgba(f.col, 0)); c.fillStyle = g; c.beginPath(); c.arc(f.x, f.y, rad, 0, 6.2832); c.fill(); }
      for (const p of PF) { const a = Math.max(0, 1 - p.t / p.life); if (p.s) { c.globalCompositeOperation = 'source-over'; c.fillStyle = rgba(p.col, a); c.font = 'bold ' + p.r + 'px sans-serif'; c.fillText(p.s, p.x, p.y); c.globalCompositeOperation = 'lighter'; continue; } c.globalCompositeOperation = p.add === false ? 'source-over' : 'lighter'; c.fillStyle = rgba(p.col, a * (p.a || 0.9)); c.beginPath(); c.arc(p.x, p.y, p.r, 0, 6.2832); c.fill(); }
      c.restore();
    } catch (er) { fails++; err(er); }
    return r;
  };
  window.BL_MELEE2 = { crescent, LIST, REG: BYN, PF, CAUT, CRES, ECHO, ZIP, BLOAT, RES, RIFT, AGE, STEPS, DRAWS };
})();
});
