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
      const k = d.age / d.dur, a = 1 - k; let p0, p1; try { p0 = wpos(d.bd, d.seg, d.s - 10, d.wd); p1 = wpos(d.bd, d.seg, d.s + 10, d.wd); } catch (e) { continue; }
      const mx = (p0.x + p1.x) / 2, my = (p0.y + p1.y) / 2; c.save(); c.lineCap = 'round';
      c.fillStyle = rgba([25, 14, 10], 0.55 * Math.min(1, k * 4) * (1 - k * 0.5)); c.beginPath(); c.ellipse(mx, my, 3.4, 8.5, Math.atan2(p1.y - p0.y, p1.x - p0.x) - 1.5708, 0, 6.2832); c.fill();
      c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(mx, my, 0, mx, my, 20); g.addColorStop(0, rgba([255, 170, 70], 0.55 * a)); g.addColorStop(1, rgba([255, 80, 20], 0)); c.fillStyle = g; c.beginPath(); c.arc(mx, my, 20, 0, 6.2832); c.fill();
      for (const [col, lw, al] of [[[255, 70, 20], 5.4, 0.55], [[255, 190, 90], 3, 0.9], [[255, 250, 225], 1.2, 1]]) { c.strokeStyle = rgba(col, al * a); c.lineWidth = lw * (0.5 + 0.5 * a); c.beginPath(); c.moveTo(p0.x, p0.y); c.lineTo(p1.x, p1.y); c.stroke(); }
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
  const PH = [];
  DRAWS.push((c, dt) => { for (let i = PH.length - 1; i >= 0; i--) { const q = PH[i]; q.age += dt; if (q.age > 1.4 || q.seg.gone) { PH.splice(i, 1); continue; } const e = ends(q.bd, q.seg), a = Math.sin(Math.min(1, q.age / 1.4) * 3.14), dx = e.bx - e.ax, dy = e.by - e.ay, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, r = (q.seg.ra || 4) + 1.6 + Math.sin(q.age * 20) * 0.6; c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = rgba([120, 255, 230], 0.8 * a); c.lineWidth = 1.2; c.shadowColor = '#40ffe0'; c.shadowBlur = 10; c.beginPath(); c.moveTo(e.ax + nx * r, e.ay + ny * r); c.lineTo(e.bx + nx * r, e.by + ny * r); c.arc(e.bx, e.by, r, Math.atan2(ny, nx), Math.atan2(ny, nx) + 3.14); c.lineTo(e.ax - nx * r, e.ay - ny * r); c.arc(e.ax, e.ay, r, Math.atan2(ny, nx) + 3.14, Math.atan2(ny, nx) + 6.28); c.stroke(); c.restore(); } });
  DRAWS.push((c, dt) => { for (let i = GH.length - 1; i >= 0; i--) { const g = GH[i]; g.age += dt; if (g.age > 0.7) { GH.splice(i, 1); continue; } const a = 1 - g.age / 0.7; c.save(); c.translate(g.x, g.y); c.rotate(g.ang); c.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 3; k++) { c.strokeStyle = rgba([140, 255, 235], 0.7 * a / (k + 1)); c.lineWidth = 5 - k * 1.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-34 - k * 8, -4 + k * 2); c.quadraticCurveTo(0, -14, 34 + k * 8, 4 - k * 2); c.stroke(); } c.restore(); } });
  W('phase_edge', { n: 'Phase Edge', base: 'katana', kind: 'katana', L: 98, m: 0.8, xg: 10, com: 28, fam: 'sleep', vc: [120, 255, 230], vc2: [230, 255, 250],
    parts: [[0, 22, 0, 1.2, 'handle'], [24, 24, 0, 1.8, 'guard'], [26, 94, 0.4, 0.5, 'edge'], [98, 98, 0, 0.4, 'tip']],
    desc: 'A blade half out of this world. It slips through skin: the surface wound barely bleeds and the damage lands on the organs underneath', cd: 0.3,
    draw(c) { grip(c, 0, 22, 1.2, '#10282a', '#40e0c8'); rect(c, 22.5, 25.5, 2.4, '#5fe8d0', 0.8);
      c.save(); c.globalAlpha = 0.8; glow(c, '#40ffe0', 18, () => path(c, [[26, -0.8], [92, -0.8], [98, 0], [92, 0.8], [26, 0.8]], hg(c, 26, 98, ['rgba(230,255,250,.95)', 'rgba(120,255,230,.55)', 'rgba(230,255,250,.9)']))); c.restore();
      c.globalAlpha = 0.5; for (let i = 0; i < 6; i++) disc(c, 32 + i * 10, Math.sin(i) * 0.3, 0.35, '#fff'); c.globalAlpha = 1; },
    fx(h) { const bd = BCUR, w = lastWound(h.seg); if (w) w.bleed *= 0.25; E.organs(h, 22); if (h.seg.kind === 'chest') E.heart({ ...h }, 0); PH.push({ bd, seg: h.seg, age: 0 }); GH.push({ x: h.x, y: h.y, ang: Math.atan2(h.dy || 0, h.dx || 1) + 1.57, age: 0 }); puff(h.x, h.y, [[120, 255, 230], [255, 255, 255]], 9, 90, 0.9, 1.2, -15); ring(h.x, h.y, [140, 255, 235], 3, 22, 0.5); E.say(h, 'passed through', 0.8); } });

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
      c.save(); c.lineCap = 'round'; const g = 1.1 + open * 3.8;
      c.fillStyle = rgba([48, 4, 8], 0.9 * fade); c.beginPath(); for (let j = 0; j <= 12; j++) { const q = wpos(z.bd, z.seg, lo + (hi - lo) * j / 12, z.wd - g * Math.sin(j / 12 * 3.14)); j ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y); } for (let j = 12; j >= 0; j--) { const q = wpos(z.bd, z.seg, lo + (hi - lo) * j / 12, z.wd + g * Math.sin(j / 12 * 3.14)); c.lineTo(q.x, q.y); } c.closePath(); c.fill();
      for (let j = 0; j <= n; j++) { const s = lo + (hi - lo) * j / n, side = j % 2 ? 1 : -1, env = 0.55 + 0.45 * Math.sin(Math.min(1, (s - lo) / Math.max(1, hi - lo)) * 3.14), p0 = wpos(z.bd, z.seg, s, z.wd + side * g * env), p1 = wpos(z.bd, z.seg, s, z.wd + side * (g * env + 2.4));
        c.strokeStyle = rgba([150, 110, 20], 0.95 * fade); c.lineWidth = 2.1; c.beginPath(); c.moveTo(p0.x, p0.y); c.lineTo(p1.x, p1.y); c.stroke(); c.strokeStyle = rgba([255, 235, 150], 0.95 * fade); c.lineWidth = 1.0; c.stroke(); }
      if (k < 1) { const sp = wpos(z.bd, z.seg, hi, z.wd); c.fillStyle = rgba([245, 215, 90], fade); c.strokeStyle = rgba([90, 60, 5], fade); c.lineWidth = 0.7; c.beginPath(); c.arc(sp.x, sp.y, 3.4, 0, 6.2832); c.fill(); c.stroke(); const tab = wpos(z.bd, z.seg, hi + 4, z.wd + 4); c.beginPath(); c.moveTo(sp.x, sp.y); c.lineTo(tab.x, tab.y); c.stroke(); c.beginPath(); c.arc(tab.x, tab.y, 1.8, 0, 6.2832); c.fill(); c.stroke();
        for (let q = 0; q < 2; q++) PF.push({ x: sp.x, y: sp.y, vx: rr(-50, 50), vy: rr(-60, -10), t: 0, life: 0.5, r: 1.1, col: [255, 230, 120], g: 90, add: true }); }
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
  DRAWS.push((c) => { for (const b of BLOAT) { if (b.seg.gone) continue; const e = ends(b.bd, b.seg), k = Math.min(1, b.age / b.dur), a = 0.15 + 0.35 * k; c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = rgba([255, 110, 130], a); const r = (b.seg.ra || 4) * 1.15, mx = (e.ax + e.bx) / 2, my = (e.ay + e.by) / 2; c.beginPath(); c.ellipse(mx, my, Math.hypot(e.bx - e.ax, e.by - e.ay) / 2 + r, r, Math.atan2(e.by - e.ay, e.bx - e.ax), 0, 6.2832); c.fill(); c.fillStyle = rgba([255, 255, 255], 0.4 * k); c.beginPath(); c.ellipse(mx - r * 0.3, my - r * 0.45, r * 0.32, r * 0.16, -0.6, 0, 6.2832); c.fill(); c.strokeStyle = rgba([160, 20, 50], 0.55 * k); c.lineWidth = 0.6; for (let v = 0; v < 5; v++) { c.beginPath(); c.moveTo(mx, my); c.quadraticCurveTo(mx + Math.cos(v * 1.3) * r * 0.6, my + Math.sin(v * 1.3) * r * 0.4, mx + Math.cos(v * 1.3 + 0.4) * r * 1.0, my + Math.sin(v * 1.3 + 0.4) * r * 0.8); c.stroke(); } if (k > 0.75) { c.strokeStyle = rgba([255, 255, 255], (k - 0.75) * 3); c.lineWidth = 1; c.beginPath(); c.ellipse(mx, my, Math.hypot(e.bx - e.ax, e.by - e.ay) / 2 + r * 1.1, r * 1.1, Math.atan2(e.by - e.ay, e.bx - e.ax), 0, 6.2832); c.stroke(); } c.restore(); } });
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

  const fake = (bd, seg, s, wd, x, y, w) => ({ seg, s, wd, x, y, dx: 0, dy: -1, sp: 300, e: 80, w });
  const axisAng = (bd, seg) => { const e = ends(bd, seg); return Math.atan2(e.by - e.ay, e.bx - e.ax); };
  const floorOf = (bd) => withBody(bd, () => { let m = -1e9; for (const q of P) m = Math.max(m, q.y); return m; });

  // 11. SUMI BLADE: a black brushstroke is painted on the skin; two seconds later the ink detonates from inside.
  const INK = [];
  DRAWS.push((c, dt) => { for (let i = INK.length - 1; i >= 0; i--) { const k = INK[i]; k.age += dt; if (k.seg.gone) { INK.splice(i, 1); continue; }
    const f = Math.min(1, k.age / 0.35), shake = k.age > k.dur - 0.7 ? Math.sin(k.age * 90) * 0.6 : 0; let pts = [];
    for (let j = 0; j <= 10; j++) { const t = j / 10 * f; pts.push(wpos(k.bd, k.seg, k.s - 10 + t * 20, k.wd + Math.sin(t * 5 + k.ph) * 2.5 + shake)); }
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    for (let j = 1; j < pts.length; j++) { const t = j / pts.length, wdt = 0.8 + 3.4 * Math.sin(t * 3.14) ** 0.7; c.strokeStyle = 'rgba(8,6,16,0.93)'; c.lineWidth = wdt; c.beginPath(); c.moveTo(pts[j - 1].x, pts[j - 1].y); c.lineTo(pts[j].x, pts[j].y); c.stroke(); }
    if (k.age > k.dur - 0.9) { c.globalCompositeOperation = 'lighter'; const a = (k.age - (k.dur - 0.9)) / 0.9; c.strokeStyle = rgba([150, 90, 255], 0.5 * a); c.lineWidth = 1.2; c.beginPath(); pts.forEach((p, j) => (j ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y))); c.stroke(); }
    c.restore();
    if (k.age >= k.dur) { const p = wpos(k.bd, k.seg, k.s, k.wd), h = fake(k.bd, k.seg, k.s, k.wd, p.x, p.y, k.w);
      puff(p.x, p.y, [[10, 8, 20], [40, 30, 70], [90, 60, 160]], 40, 340, 1.2, 2.4, 160, false); puff(p.x, p.y, [[180, 130, 255]], 10, 200, 0.5, 1.4, 0); ring(p.x, p.y, [150, 100, 255], 4, 48, 0.5, 2); flare(p.x, p.y, [150, 100, 255], 22); shakeBump(0.45);
      withBody(k.bd, () => { busy = true; try { E.pain(h, 26); E.punctures(h, 3); E.bleed(h, 1.6); E.slam(h, 0.5); } finally { busy = false; } }); INK.splice(i, 1); } } });
  W('sumi_blade', { n: 'Sumi Blade', base: 'katana', kind: 'katana', L: 102, m: 1.0, xg: 11, com: 30, fam: 'dark', vc: [60, 40, 110], vc2: [190, 170, 240],
    parts: [[0, 22, 0, 1.2, 'handle'], [24, 24, 0, 1.8, 'guard'], [26, 98, 0.45, 0.55, 'edge'], [102, 102, 0, 0.4, 'tip']],
    desc: 'Calligrapher\'s blade. Each cut paints a black brushstroke on the skin; two seconds later the ink detonates from inside', cd: 0.7,
    draw(c) { grip(c, 0, 22, 1.2, '#0c0c12', '#8a8aa0'); rect(c, 22.5, 25.5, 2.4, '#1a1a22', 0.8); disc(c, 24, 0, 0.7, '#b9a8ff');
      path(c, [[26, -0.9], [96, -0.9], [102, 0], [96, 0.8], [26, 0.8]], vg(c, -0.9, 0.8, ['#3a3a48', '#0c0c14', '#22222c']), '#05050a', 0.2);
      c.strokeStyle = 'rgba(235,235,255,.75)'; c.lineWidth = 0.28; c.lineCap = 'round'; c.beginPath(); c.moveTo(30, 0.1); c.bezierCurveTo(44, -0.5, 52, 0.6, 66, 0); c.bezierCurveTo(74, -0.4, 82, 0.3, 94, 0); c.stroke(); disc(c, 40, 0.3, 0.45, 'rgba(235,235,255,.8)'); },
    fx(h) { const bd = BCUR; if (INK.length > 8) return; INK.push({ bd, seg: h.seg, s: h.s, wd: h.wd, age: 0, dur: 2.2, ph: Math.random() * 6, w: h.w }); puff(h.x, h.y, [[10, 8, 20], [70, 50, 130]], 8, 90, 0.7, 1.2, 40, false); E.say(h, 'inked', 0.8); } });

  // 12. THORN CLUB: thorned vines sprout from the blow, spiral round the limb, tighten and bloom red flowers.
  const VINE = [];
  STEPS.push((dt) => { for (let i = VINE.length - 1; i >= 0; i--) { const v = VINE[i]; v.age += dt; if (v.seg.gone || v.age > 13) { VINE.splice(i, 1); continue; } damp(v.bd, v.seg, 1 - 0.1 * Math.min(1, v.age / 1.5));
    if (v.age > 1.5 && (v.tick -= dt) < 0) { v.tick = 1.4; const p = wpos(v.bd, v.seg, rr(2, v.seg.len - 2), 0), h = fake(v.bd, v.seg, rr(2, v.seg.len - 2), rr(-2, 2), p.x, p.y, v.w); withBody(v.bd, () => { busy = true; try { E.punctures(h, 1); E.pain(h, 2); } finally { busy = false; } }); puff(p.x, p.y, [[200, 20, 50]], 3, 40, 0.5, 1, 60, false); } } });
  DRAWS.push((c) => { for (const v of VINE) { if (v.seg.gone) continue; const g = Math.min(1, v.age / 1.5), fade = v.age > 11 ? Math.max(0, (13 - v.age) / 2) : 1, L = v.seg.len || 20, N = 26, pts = [];
    for (let j = 0; j <= N * g; j++) { const t = j / N, r = (v.seg.ra || 4) * (0.95 - 0.12 * Math.min(1, (v.age - 1.5) / 1.2 > 0 ? (v.age - 1.5) / 1.2 : 0)); pts.push([wpos(v.bd, v.seg, t * L, Math.sin(t * L * 0.5 + v.ph) * r), j]); }
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; for (const [col, lw] of [['rgba(30,50,20,' + fade + ')', 1.9], ['rgba(80,150,50,' + fade + ')', 1.0]]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); pts.forEach(([p], j) => (j ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y))); c.stroke(); }
    c.fillStyle = 'rgba(190,200,150,' + fade + ')'; for (let j = 2; j < pts.length; j += 3) { const [p] = pts[j], [q] = pts[j - 1], a = Math.atan2(p.y - q.y, p.x - q.x) + (j % 2 ? 1.57 : -1.57); c.beginPath(); c.moveTo(p.x - Math.cos(a + 1.57) * 0.6, p.y - Math.sin(a + 1.57) * 0.6); c.lineTo(p.x + Math.cos(a) * 2.4, p.y + Math.sin(a) * 2.4); c.lineTo(p.x + Math.cos(a + 1.57) * 0.6, p.y + Math.sin(a + 1.57) * 0.6); c.fill(); }
    if (g >= 1) for (const j of [8, 17, 25]) { const [p] = pts[Math.min(j, pts.length - 1)], bl = Math.min(1, (v.age - 1.5 - j * 0.04) / 0.5); if (bl <= 0) continue; for (let k = 0; k < 5; k++) { const a = k * 1.2566 + j; c.fillStyle = 'rgba(' + (205 + k * 8) + ',25,55,' + fade + ')'; c.beginPath(); c.arc(p.x + Math.cos(a) * 1.8 * bl, p.y + Math.sin(a) * 1.8 * bl, 1.3 * bl, 0, 6.2832); c.fill(); } c.fillStyle = 'rgba(255,220,90,' + fade + ')'; c.beginPath(); c.arc(p.x, p.y, 0.9 * bl, 0, 6.2832); c.fill(); }
    c.restore(); } });
  W('thorn_club', { n: 'Thorn Club', base: 'bat', L: 72, m: 2.0, xg: 8, com: 46, fam: 'toxin', vc: [90, 190, 80], vc2: [255, 110, 150], rodR: 2.3, mat: 'wood',
    parts: [[0, 14, 0, 1.4, 'handle'], [15, 66, 0, 2.3, 'rod'], [34, 34, 3.2, 0.5, 'claw'], [34, 34, -3.2, 0.5, 'claw'], [46, 46, 3.2, 0.5, 'claw'], [46, 46, -3.2, 0.5, 'claw'], [68, 68, 0, 2.6, 'face']],
    desc: 'Living wood. The blow sprouts thorned vines that spiral round the limb, tighten, bleed it slowly and bloom red flowers', cd: 0.6,
    draw(c) { rect(c, 0, 70, 2.0, vg(c, -2.4, 2.4, ['#7a5a34', '#4a3420', '#2c1c10']), 1); grip(c, 0, 14, 1.5, '#243a18', '#7fbf50');
      c.strokeStyle = '#4f9a3a'; c.lineWidth = 0.7; c.beginPath(); for (let x = 12; x < 68; x += 1) c.lineTo(x, Math.sin(x * 0.55) * 1.7); c.stroke();
      for (const x of [22, 34, 46, 58]) { path(c, [[x - 0.7, -2.2], [x, -5.2], [x + 0.7, -2.2]], '#d8d8b0'); path(c, [[x - 0.7, 2.2], [x + 0.2, 5.2], [x + 0.7, 2.2]], '#d8d8b0'); }
      for (const x of [28, 52, 64]) { for (let k = 0; k < 5; k++) disc(c, x + Math.cos(k * 1.26) * 1.3, -1.2 + Math.sin(k * 1.26) * 1.3, 0.9, '#d8203c'); disc(c, x, -1.2, 0.6, '#ffd84a'); } },
    fx(h) { const bd = BCUR; if (VINE.some((v) => v.seg === h.seg)) return; VINE.push({ bd, seg: h.seg, age: 0, ph: Math.random() * 6, tick: 1, w: h.w }); E.punctures(h, 2); puff(h.x, h.y, [[90, 170, 60], [200, 30, 60]], 10, 100, 0.8, 1.2, -20); E.say(h, 'vines take hold', 0.8); } });

  // 13. FUNERAL BELL: a bell toll rolls out as a shockwave, flinging every limb it reaches and spreading terror.
  const TOLL = [];
  STEPS.push((dt) => { for (let i = TOLL.length - 1; i >= 0; i--) { const t = TOLL[i]; t.age += dt; const rad = 300 * Math.min(1, t.age / 1.0);
    forBodies(() => { for (const sg of segs) { if (sg.gone || t.hit.has(sg)) continue; const A = P[sg.a], B = P[sg.b], mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2, d = Math.hypot(mx - t.x, my - t.y); if (d < rad) { t.hit.add(sg); const dx = (mx - t.x) / (d || 1), dy = (my - t.y) / (d || 1); impulse(sg, 0.5, dx, dy - 0.3, 140 * (1 - d / 330)); V.fear = Math.max(V.fear, 0.9); } } });
    if (t.age > 1.3) TOLL.splice(i, 1); } });
  DRAWS.push((c) => { for (const t of TOLL) { const k = Math.min(1, t.age / 1.0), a = 1 - Math.min(1, t.age / 1.3); c.save(); c.globalCompositeOperation = 'lighter'; for (let j = 0; j < 3; j++) { const kk = Math.max(0, k - j * 0.1); c.strokeStyle = rgba(j ? [255, 235, 160] : [230, 190, 80], 0.6 * a * (1 - j * 0.25)); c.lineWidth = 3 - j; c.beginPath(); c.arc(t.x, t.y, 300 * kk, 0, 6.2832); c.stroke(); }
    c.globalCompositeOperation = 'source-over'; c.font = 'bold ' + (18 + 10 * k) + 'px serif'; c.textAlign = 'center'; c.fillStyle = rgba([255, 230, 150], a); c.fillText('DONG', t.x, t.y - 30 - 20 * k); c.restore(); } });
  W('funeral_bell', { n: 'Funeral Bell', ...HAM(64, 14), L: 82, m: 5.5, xg: 9, com: 58, fam: 'quake', vc: [230, 190, 90], vc2: [255, 240, 180],
    desc: 'A cast bell on a pole. Each blow tolls: a shockwave rolls out, flinging every limb it reaches and spreading terror', cd: 1.0,
    draw(c) { rect(c, 0, 66, 1.4, vg(c, -1.4, 1.4, ['#7a6a4a', '#4a3e28', '#2a2214']), 0.6); grip(c, 0, 22, 1.5, '#1a1208', '#c8a040');
      glow(c, '#ffd070', 10, () => { path(c, [[64, -3], [70, -4.5], [82, -9], [92, -10.5], [92, 10.5], [82, 9], [70, 4.5], [64, 3]], hg(c, 64, 92, ['#8a6a20', '#e6b840', '#fff0b0', '#c89a30']), '#5a3e08', 0.3); });
      rect(c, 91, 95, 11.5, '#b88a24', 1.2, -11.5); disc(c, 92, 0, 2.4, '#3a2808'); line(c, 72, -5, 90, -8.6, 'rgba(255,255,255,.5)', 0.35); line(c, 68, 0, 92, 0, 'rgba(60,40,5,.5)', 0.25); },
    fx(h) { const bd = BCUR; if (TOLL.some((t) => t.age < 0.5)) return; TOLL.push({ x: h.x, y: h.y, age: 0, hit: new Set() }); shakeBump(0.8); try { emitSound('rumble', 1); } catch (e) {} flare(h.x, h.y, [255, 220, 120], 32); E.say(h, 'the bell tolls', 1); } });

  // 14. NAIL BAT: every blow drives nails into the part, and they stay there, drawn in the flesh.
  const NAILS = [];
  DRAWS.push((c) => { for (let i = NAILS.length - 1; i >= 0; i--) { const n = NAILS[i]; if (n.seg.gone) { NAILS.splice(i, 1); continue; } let p, ax; try { p = wpos(n.bd, n.seg, n.s, n.wd); ax = axisAng(n.bd, n.seg); } catch (e) { continue; } const a = ax + n.rel;
    c.save(); c.lineCap = 'round'; c.strokeStyle = 'rgba(40,30,25,.9)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x + Math.cos(a) * n.len, p.y + Math.sin(a) * n.len); c.stroke(); c.strokeStyle = 'rgba(170,165,160,.95)'; c.lineWidth = 0.8; c.stroke();
    const hx = p.x + Math.cos(a) * n.len, hy = p.y + Math.sin(a) * n.len; c.fillStyle = '#b0aaa4'; c.beginPath(); c.arc(hx, hy, 1.5, 0, 6.2832); c.fill(); c.strokeStyle = '#3a342e'; c.lineWidth = 0.4; c.stroke(); c.fillStyle = 'rgba(150,15,30,.85)'; c.beginPath(); c.arc(p.x, p.y, 1.2, 0, 6.2832); c.fill(); c.restore();
    if (Math.random() < 0.01) PF.push({ x: p.x, y: p.y, vx: 0, vy: 10, t: 0, life: 0.8, r: 0.7, col: [160, 10, 25], g: 90, add: false }); } });
  W('nail_bat', { n: 'Nail Bat', base: 'bat', L: 74, m: 1.8, xg: 8, com: 48, fam: 'steel', vc: [210, 205, 200], vc2: [255, 255, 255], rodR: 2.4, mat: 'wood',
    parts: [[0, 14, 0, 1.4, 'handle'], [15, 66, 0, 2.4, 'rod'], [70, 70, 0, 2.8, 'face']],
    desc: 'Bat studded with long nails. Each hit leaves nails buried in the flesh, visible and slowly dripping', cd: 0.35,
    draw(c) { rect(c, 0, 72, 2.2, vg(c, -2.6, 2.6, ['#c8a070', '#9a7248', '#5c4028']), 1.2); grip(c, 0, 14, 1.5, '#222', '#888'); for (let x = 22; x < 70; x += 5.5) { line(c, x, -2.4, x + 1, -5.6, '#9a958f', 0.6); disc(c, x + 1, -5.8, 0.6, '#c8c2bc'); line(c, x + 2.5, 2.4, x + 1.6, 5.8, '#9a958f', 0.6); disc(c, x + 1.6, 6, 0.6, '#c8c2bc'); } c.strokeStyle = 'rgba(0,0,0,.2)'; c.lineWidth = 0.3; for (let x = 18; x < 70; x += 8) { c.beginPath(); c.moveTo(x, -2); c.lineTo(x + 2, 2); c.stroke(); } },
    fx(h) { const bd = BCUR; E.punctures(h, 2); const ax = axisAng(bd, h.seg), base = Math.atan2(h.dy || 0, h.dx || 1); for (let i = 0; i < 2; i++) { NAILS.push({ bd, seg: h.seg, s: h.s + rr(-3, 3), wd: h.wd + rr(-2, 2), rel: base + rr(-0.5, 0.5) - ax, len: rr(5, 7) }); } while (NAILS.filter((n) => n.seg === h.seg).length > 14) NAILS.splice(NAILS.findIndex((n) => n.seg === h.seg), 1); if (NAILS.length > 80) NAILS.shift(); puff(h.x, h.y, [[200, 195, 190], [160, 10, 25]], 6, 120, 0.4, 1, 80, false); E.say(h, 'nailed', 0.6); } });

  // 15. RIB SPREADER: a crowbar that pries the wound open wide; a retractor holds it open and the bone shows.
  const PRY = [];
  DRAWS.push((c, dt) => { for (let i = PRY.length - 1; i >= 0; i--) { const p = PRY[i]; p.age += dt; if (p.seg.gone || p.age > 4) { PRY.splice(i, 1); continue; } const open = Math.min(1, p.age / 0.9), fade = p.age > 3 ? 1 - (p.age - 3) : 1, g = 1.5 + open * 6.5;
    const a0 = wpos(p.bd, p.seg, p.s, p.wd - g), a1 = wpos(p.bd, p.seg, p.s, p.wd + g), la = wpos(p.bd, p.seg, p.s - 7, p.wd), lb = wpos(p.bd, p.seg, p.s + 7, p.wd);
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    c.strokeStyle = rgba([20, 4, 6], 0.75 * fade); c.lineWidth = 2 + g * 0.6; c.beginPath(); c.moveTo(la.x, la.y); c.lineTo(lb.x, lb.y); c.stroke();
    c.strokeStyle = rgba([230, 215, 190], 0.7 * fade * open); c.lineWidth = 1.2; c.beginPath(); c.moveTo(la.x, la.y); c.lineTo(lb.x, lb.y); c.stroke();
    for (const [pt, col] of [[a0, [150, 160, 170]], [a1, [190, 200, 210]]]) { c.strokeStyle = rgba(col, fade); c.lineWidth = 1.6; c.beginPath(); c.moveTo(pt.x, pt.y); c.lineTo(pt.x + (pt === a0 ? -1 : 1) * (a1.x - a0.x) * 0.0 + 0, pt.y); c.stroke(); c.fillStyle = rgba(col, fade); c.beginPath(); c.arc(pt.x, pt.y, 1.6, 0, 6.2832); c.fill(); }
    c.strokeStyle = rgba([200, 210, 220], fade); c.lineWidth = 1.1; c.beginPath(); c.moveTo(a0.x, a0.y); c.lineTo(a1.x, a1.y); c.stroke(); for (let k = 1; k < 5; k++) { const t = k / 5; c.fillStyle = rgba([120, 130, 140], fade); c.fillRect(a0.x + (a1.x - a0.x) * t - 0.4, a0.y + (a1.y - a0.y) * t - 1, 0.8, 2); }
    c.restore(); } });
  W('rib_spreader', { n: 'Rib Spreader', base: 'baton', L: 64, m: 1.5, xg: 8, com: 30, rodR: 0.9, mat: 'steel', fam: 'steel', vc: [200, 210, 220], vc2: [255, 255, 255],
    parts: [[0, 22, 0, 1.3, 'handle'], [24, 54, 0, 0.8, 'rod'], [58, 58, 0, 2.4, 'face']],
    desc: 'Surgical pry bar. Each hit pries the wound wide; a retractor locks it open, the ribs are cracked apart and bone shows', cd: 0.7,
    draw(c) { grip(c, 0, 22, 1.3, '#2a2c30', '#9aa3ad'); rect(c, 22, 56, 0.9, STEEL(c, -0.9, 0.9), 0.4); path(c, [[54, -0.9], [62, -0.9], [65, -4], [62, -5.6], [58, -3], [54, 0.9]], STEEL(c, -5, 1), '#333', 0.22); path(c, [[54, 0.9], [62, 0.9], [65, 4], [62, 5.6], [58, 3], [54, -0.9]], STEEL(c, -1, 5), '#333', 0.22); disc(c, 56, 0, 1.1, '#555'); },
    fx(h) { const bd = BCUR; PRY.length < 6 && PRY.push({ bd, seg: h.seg, s: h.s, wd: h.wd, age: 0 }); E.rip(h); E.rip(h); const w = lastWound(h.seg); if (w) w.r = (w.r || 1) * 1.8; E.bone(h, h.seg.kind === 'chest' ? 45 : 25); try { emitSound('tink', 1); } catch (e) {} E.say(h, 'pried open', 0.8); } });

  // 16. SHIP ANCHOR: the part is yanked down and chained to the floor, held there for four seconds.
  const PIN = [];
  STEPS.push((dt) => { for (let i = PIN.length - 1; i >= 0; i--) { const n = PIN[i]; n.age += dt; if (n.seg.gone || n.age > 4.2) { PIN.splice(i, 1); continue; } const k = Math.min(1, n.age / 0.4);
    withBody(n.bd, () => { for (const [idx, o] of [[n.seg.a, n.pa], [n.seg.b, n.pb]]) { const q = P[idx], tx = o.x, ty = o.y + (n.floor - 3 - o.y) * k; q.x += (tx - q.x) * Math.min(1, 14 * dt); q.y += (ty - q.y) * Math.min(1, 14 * dt); q.px = q.x; q.py = q.y; } }); } });
  DRAWS.push((c) => { for (const n of PIN) { if (n.seg.gone) continue; const e = ends(n.bd, n.seg), mx = (e.ax + e.bx) / 2, my = (e.ay + e.by) / 2, fy = n.floor + 2, a = Math.min(1, n.age / 0.4) * (n.age > 3.6 ? Math.max(0, (4.2 - n.age) / 0.6) : 1);
    c.save(); c.globalAlpha = a; c.lineWidth = 0.8; for (let y = my; y < fy - 8; y += 4.2) { c.strokeStyle = (Math.floor((y - my) / 4.2) % 2) ? '#8a929a' : '#5a6068'; c.beginPath(); c.ellipse(mx, y + 2, (Math.floor((y - my) / 4.2) % 2) ? 1.2 : 2, 2.2, 0, 0, 6.2832); c.stroke(); }
    c.fillStyle = '#3a4048'; c.strokeStyle = '#8a929a'; c.lineWidth = 0.6; c.beginPath(); c.moveTo(mx, fy - 9); c.lineTo(mx, fy - 1); c.moveTo(mx - 6, fy - 3); c.quadraticCurveTo(mx, fy + 3, mx + 6, fy - 3); c.moveTo(mx - 3, fy - 7); c.lineTo(mx + 3, fy - 7); c.stroke(); c.restore(); } });
  W('ship_anchor', { n: 'Ship Anchor', ...HAM(70, 14), L: 90, m: 8, xg: 10, com: 66, fam: 'steel', vc: [90, 150, 200], vc2: [200, 230, 255],
    desc: 'A rusted anchor on a chain. The struck part is yanked down and chained to the floor, held there for four seconds', cd: 1.0,
    draw(c) { rect(c, 0, 72, 1.4, vg(c, -1.4, 1.4, ['#8a9098', '#4a5058', '#2a2e34']), 0.6); grip(c, 0, 22, 1.5, '#1a2028', '#6a8aa8'); for (let x = 28; x < 68; x += 4) { c.strokeStyle = '#7a828a'; c.lineWidth = 0.5; c.beginPath(); c.ellipse(x, 0, 1.4, 2.2, 0, 0, 6.2832); c.stroke(); }
      path(c, [[72, -1.2], [82, -1.2], [84, -9], [88, -9], [88, 9], [84, 9], [82, 1.2], [72, 1.2]], vg(c, -9, 9, ['#8a949e', '#4a5560', '#6a7480']), '#1a2028', 0.3); path(c, [[88, -9], [96, -13], [97, -4], [90, -1.4]], '#56616c', '#1a2028', 0.3); path(c, [[88, 9], [96, 13], [97, 4], [90, 1.4]], '#56616c', '#1a2028', 0.3); disc(c, 70, 0, 2.2, null, '#9aa4ae'); },
    fx(h) { const bd = BCUR, sg = h.seg; if (sg.pros || PIN.some((n) => n.seg === sg)) return; const pa = withBody(bd, () => ({ x: P[sg.a].x, y: P[sg.a].y })), pb = withBody(bd, () => ({ x: P[sg.b].x, y: P[sg.b].y })); PIN.push({ bd, seg: sg, age: 0, pa, pb, floor: floorOf(bd) }); impulse(sg, 0.5, 0, 1, 80); puff(h.x, h.y, [[140, 150, 160], [90, 100, 110]], 10, 100, 0.6, 1.4, 60, false); try { emitSound('tink', 1); } catch (e) {} E.say(h, 'chained down', 0.9); } });

  // 17. HALO LANCE: a thrust fires a beam of holy light on through the body (and anyone behind it).
  const LB = [];
  DRAWS.push((c, dt) => { for (let i = LB.length - 1; i >= 0; i--) { const b = LB[i]; b.age += dt; if (b.age > 0.6) { LB.splice(i, 1); continue; } const a = 1 - b.age / 0.6, x1 = b.x + b.dx * b.len, y1 = b.y + b.dy * b.len;
    c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; for (const [col, lw, al] of [[[255, 215, 110], 12, 0.35], [[255, 240, 180], 5, 0.7], [[255, 255, 255], 1.8, 1]]) { c.strokeStyle = rgba(col, al * a); c.lineWidth = lw * (0.6 + 0.4 * a); c.beginPath(); c.moveTo(b.x, b.y); c.lineTo(x1, y1); c.stroke(); }
    c.translate(b.x, b.y); c.rotate(b.age * 2); for (let k = 0; k < 4; k++) { c.rotate(1.5708); c.fillStyle = rgba([255, 240, 190], 0.8 * a); c.beginPath(); c.moveTo(0, 0); c.lineTo(3, 3); c.lineTo(0, 22 * a); c.lineTo(-3, 3); c.fill(); } c.restore(); } });
  W('halo_lance', { n: 'Halo Lance', base: 'katana', kind: 'katana', L: 150, m: 1.4, xg: 30, com: 72, fam: 'rad', vc: [255, 225, 120], vc2: [255, 255, 235],
    parts: [[0, 40, 0, 1.1, 'handle'], [42, 130, 0, 0.8, 'rod'], [132, 145, 0, 0.8, 'edge'], [150, 150, 0, 0.6, 'tip']],
    desc: 'Holy spear with a halo. Thrusting fires a beam of light that burns on through the body and whoever stands behind', cd: 0.5,
    draw(c) { rect(c, 0, 132, 1.0, vg(c, -1, 1, ['#fff6d8', '#d8b860', '#8a6a20']), 0.5); grip(c, 0, 40, 1.2, '#f2ead0', '#c8a040'); glow(c, '#ffd870', 14, () => { c.strokeStyle = '#ffe9a0'; c.lineWidth = 0.7; c.beginPath(); c.arc(128, 0, 4.4, 0, 6.2832); c.stroke(); path(c, [[132, -2.6], [148, 0], [132, 2.6], [138, 0]], vg(c, -2.6, 2.6, ['#ffffff', '#ffe9a0', '#d8a830']), '#8a6a10', 0.2); }); for (let i = 0; i < 6; i++) { const a = i * 1.047; line(c, 128 + Math.cos(a) * 4.4, Math.sin(a) * 4.4, 128 + Math.cos(a) * 6.4, Math.sin(a) * 6.4, '#fff0b0', 0.35); } rect(c, 40, 44, 2.2, '#e8c860', 0.6); },
    fx(h) { const bd = BCUR; if (busy || h.kind === 'blunt') return; const n = Math.hypot(h.dx || 0, h.dy || 0) || 1, dx = (h.dx || 1) / n, dy = (h.dy || 0) / n; let len = 420; try { len = Math.min(420, rayRoomLen(h.x, h.y, dx, dy, 420)); } catch (e) {}
      LB.push({ x: h.x, y: h.y, dx, dy, len, age: 0 }); busy = true; try { for (const t of traceAll(h.x + dx * 4, h.y + dy * 4, dx, dy, len)) { if (t.seg === h.seg || t.seg.gone) continue; const m = (t.tin + t.tout) / 2, px = h.x + dx * (4 + m), py = h.y + dy * (4 + m); withBody(t.bd, () => { const l = toLocal(t.seg, px, py), hh = { seg: t.seg, s: l.s, wd: l.w, x: px, y: py, dx, dy, sp: 500, e: 90, w: h.w }; E.punctures(hh, 1); E.organs(hh, 22); E.ignite(hh, 0.9); }); puff(px, py, [[255, 230, 140], [255, 255, 255]], 8, 120, 0.5, 1.2, 0); } } finally { busy = false; }
      flare(h.x, h.y, [255, 230, 140], 26); E.say(h, 'pierced by light', 0.8); } });

  // 18. SOUL EDGE: every hit drinks a soul. The blade grows stronger with each, and at ten it releases them all in a bloody burst.
  const WISP = []; let SOULS = 0;
  STEPS.push((dt) => { for (let i = WISP.length - 1; i >= 0; i--) { const q = WISP[i]; q.age += dt; const inst = MW.find((e) => e && REG[e.id] && REG[e.id].key === 'soul_edge'); if (inst) { const t = mwPt(inst, 70, 0), dx = t.x - q.x, dy = t.y - q.y, d = Math.hypot(dx, dy) || 1; q.vx += dx / d * 900 * dt; q.vy += dy / d * 900 * dt; q.vx *= 1 - 3 * dt; q.vy *= 1 - 3 * dt; if (d < 8) { WISP.splice(i, 1); flare(t.x, t.y, [190, 110, 255], 10); continue; } } q.x += q.vx * dt; q.y += q.vy * dt; if (q.age > 3) WISP.splice(i, 1); } });
  DRAWS.push((c) => { c.save(); c.globalCompositeOperation = 'lighter'; for (const q of WISP) { const g = c.createRadialGradient(q.x, q.y, 0, q.x, q.y, 6); g.addColorStop(0, 'rgba(235,210,255,.95)'); g.addColorStop(1, 'rgba(150,60,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(q.x, q.y, 6, 0, 6.2832); c.fill(); c.strokeStyle = 'rgba(190,120,255,.5)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(q.x - q.vx * 0.04, q.y - q.vy * 0.04); c.stroke(); }
    for (const e of MW) { const w = e && !e.stuck && REG[e.id]; if (!w || w.key !== 'soul_edge') continue; for (let i = 0; i < SOULS; i++) { const a = performance.now() / 1000 * (2 + i * 0.15) + i * 0.63, p = mwPt(e, 26 + (i / 10) * 70, 0), r = 5 + (i % 3) * 2; c.fillStyle = 'rgba(' + (150 + i * 10) + ',90,255,' + (0.5 + SOULS * 0.04) + ')'; c.beginPath(); c.arc(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r, 1.3 + SOULS * 0.12, 0, 6.2832); c.fill(); }
      if (SOULS > 2) { const p0 = mwPt(e, 26, 0), p1 = mwPt(e, w.L, 0); c.strokeStyle = 'rgba(180,90,255,' + (0.05 * SOULS) + ')'; c.lineWidth = 3 + SOULS * 0.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(p0.x, p0.y); c.lineTo(p1.x, p1.y); c.stroke(); } } c.restore(); });
  W('soul_edge', { n: 'Soul Edge', base: 'katana', kind: 'katana', L: 108, m: 1.5, xg: 12, com: 34, fam: 'dark', vc: [170, 60, 255], vc2: [240, 210, 255],
    parts: [[0, 24, 0, 1.4, 'handle'], [26, 26, 0, 2.4, 'guard'], [28, 104, 0.8, 0.8, 'edge'], [108, 108, 0, 0.5, 'tip']],
    desc: 'A hungry demon blade with an eye. Every hit drinks a soul: it grows stronger with each, and at ten it bursts them all out in a bloody release', cd: 0.2,
    draw(c) { grip(c, 0, 24, 1.4, '#1a0c22', '#a040e0'); path(c, [[24, -3], [30, -4.5], [32, 0], [30, 4.5], [24, 3]], '#4a2a66', '#a050ff', 0.3); disc(c, 28, 0, 1.2, '#ff3060'); disc(c, 28, 0, 0.45, '#fff');
      glow(c, '#a040ff', 14, () => { path(c, [[32, -1], [44, -2.6], [50, -1], [62, -3.4], [70, -1.2], [84, -3.2], [92, -1], [104, -1.6], [108, 0], [100, 1.8], [90, 1.4], [82, 3.4], [68, 1.4], [60, 3.6], [48, 1.4], [40, 2.8], [32, 1]], vg(c, -3.6, 3.6, ['#e0c0ff', '#8a40d0', '#3a1066']), '#1a0630', 0.25); }); for (const x of [46, 64, 86]) disc(c, x, 0, 0.5, '#ff4070'); },
    fx(h) { const bd = BCUR; SOULS++; E.pain(h, 3 + SOULS * 2.2); E.bleed(h, 1 + SOULS * 0.1); for (let i = 0; i < 2; i++) WISP.push({ x: h.x + rr(-4, 4), y: h.y + rr(-4, 4), vx: rr(-80, 80), vy: rr(-140, -40), age: 0 });
      if (SOULS >= 10) { SOULS = 0; flare(h.x, h.y, [200, 120, 255], 44); ring(h.x, h.y, [190, 110, 255], 4, 70, 0.6, 3); puff(h.x, h.y, [[200, 120, 255], [255, 80, 120], [255, 255, 255]], 40, 360, 1, 1.6, 0); shakeBump(0.8); busy = true; try { for (let a = 0; a < 6.28; a += 1.05) withBody(bd, () => bladeStroke(h.x, h.y, h.x + Math.cos(a) * 34, h.y + Math.sin(a) * 34, 'cut', 800)); E.sever(h, 0.6); } finally { busy = false; } E.say(h, 'SOUL RELEASE', 1); } else E.say(h, 'soul ' + SOULS + '/10', 0.6); } });

  // 19. LODESTONE MACE: a magnetic pulse yanks every part of the body toward the point of impact, folding it up.
  const MAG = [];
  STEPS.push((dt) => { for (let i = MAG.length - 1; i >= 0; i--) { const m = MAG[i]; m.age += dt; if (m.age > 0.6) { MAG.splice(i, 1); continue; } const f = Math.min(1, 7 * dt) * (1 - m.age / 0.6);
    withBody(m.bd, () => { for (const q of P) { const d = Math.hypot(m.x - q.x, m.y - q.y); if (d > 150 || d < 3) continue; const k = f * 0.5 * (1 - d / 190); q.x += (m.x - q.x) * k; q.y += (m.y - q.y) * k; q.px += (m.x - q.px) * k * 0.5; q.py += (m.y - q.py) * k * 0.5; } });
    if (Math.random() < 0.8) { const a = rr(0, 6.28), r = rr(60, 130); PF.push({ x: m.x + Math.cos(a) * r, y: m.y + Math.sin(a) * r, vx: -Math.cos(a) * 240, vy: -Math.sin(a) * 240, t: 0, life: r / 260, r: 0.9, col: [200, 200, 210], g: 0, add: false }); } } });
  DRAWS.push((c) => { for (const m of MAG) { const a = 1 - m.age / 0.6; c.save(); c.globalCompositeOperation = 'lighter'; c.lineWidth = 0.8; for (let k = 0; k < 8; k++) { const ang = k * 0.785 + 0.3; c.strokeStyle = rgba(k % 2 ? [255, 90, 110] : [110, 150, 255], 0.55 * a); c.beginPath(); for (let t = 0; t <= 1; t += 0.1) { const r = 130 * (1 - t) + 6, aa = ang + t * 1.6 * (k % 2 ? 1 : -1); c.lineTo(m.x + Math.cos(aa) * r, m.y + Math.sin(aa) * r); } c.stroke(); } c.restore(); } });
  W('lodestone_mace', { n: 'Lodestone Mace', base: 'bat', L: 70, m: 3.0, xg: 8, com: 46, fam: 'grav', vc: [230, 70, 100], vc2: [255, 190, 200], rodR: 1.6, mat: 'steel',
    parts: [[0, 14, 0, 1.4, 'handle'], [15, 58, 0, 1.6, 'rod'], [66, 66, 4.5, 3.2, 'face'], [66, 66, -4.5, 3.2, 'face']],
    desc: 'Horseshoe-magnet mace. A hit sends a magnetic pulse that yanks every part of the body toward the impact, folding it in half', cd: 0.8,
    draw(c) { rect(c, 0, 60, 1.5, STEEL(c, -1.5, 1.5), 0.6); grip(c, 0, 14, 1.5, '#222', '#aa3344'); glow(c, '#ff5a78', 8, () => { c.lineCap = 'butt'; c.lineWidth = 3.6; c.strokeStyle = '#d82a48'; c.beginPath(); c.arc(64, 0, 7.8, -1.0, 0); c.arc(64, 0, 7.8, 0, 0); c.stroke(); c.beginPath(); c.arc(64, 0, 7.8, 3.14 - 0.5, 3.14 + 2.2 - 0.0); c.stroke(); }); c.lineWidth = 3.6; c.strokeStyle = '#d82a48'; c.beginPath(); c.arc(64, 0, 7.8, 0.9, 2.2); c.stroke(); c.strokeStyle = '#2a52d8'; c.beginPath(); c.arc(64, 0, 7.8, 2.2 + 0.9, 5.4); c.stroke(); c.fillStyle = '#e8e8ee'; c.fillRect(69, -12.4, 5, 3.2); c.fillRect(69, 9.2, 5, 3.2); },
    fx(h) { const bd = BCUR; if (MAG.some((m) => m.age < 0.3)) return; MAG.push({ bd, x: h.x, y: h.y, age: 0 }); E.pain(h, 8); flare(h.x, h.y, [255, 100, 130], 26); ring(h.x, h.y, [255, 120, 140], 60, 4, 0.5); ring(h.x, h.y, [120, 160, 255], 90, 6, 0.6); E.say(h, 'magnetised', 0.8); } });

  // 20. VOODOO DAGGER: a red thread links the wound to the matching limb on the other side, and the same pain follows a moment later.
  const THR = [];
  const pairOf = (bd, seg) => withBody(bd, () => { const o = segs.find((s) => s !== seg && !s.gone && s.kind === seg.kind && s.side !== seg.side && s.side !== 'mid' && seg.side !== 'mid'); if (o) return o; const m = { head: 'chest', neck: 'abd', chest: 'abd', abd: 'chest' }[seg.kind]; return segs.find((s) => s.kind === m && !s.gone) || null; });
  DRAWS.push((c, dt) => { for (let i = THR.length - 1; i >= 0; i--) { const t = THR[i]; t.age += dt; if (t.seg.gone || t.to.gone || t.age > 3) { THR.splice(i, 1); continue; } const p0 = wpos(t.bd, t.seg, t.s, t.wd), p1 = wpos(t.bd, t.to, t.s2, 0), g = Math.min(1, t.age / 0.7), fade = t.age > 2.2 ? (3 - t.age) / 0.8 : 1, sag = 14 * (1 - g * 0.6);
    if (!t.did && t.age > 0.7) { t.did = 1; const h2 = fake(t.bd, t.to, t.s2, 0, p1.x, p1.y, t.w); withBody(t.bd, () => { busy = true; try { E.pain(h2, 16); E.punctures(h2, 2); E.bleed(h2, 1.4); } finally { busy = false; } }); puff(p1.x, p1.y, [[220, 20, 50], [255, 120, 140]], 14, 160, 0.7, 1.4, 60); ring(p1.x, p1.y, [255, 80, 110], 3, 26, 0.45); flare(p1.x, p1.y, [255, 80, 110], 18); text(p1.x, p1.y - 6, 'linked', [255, 120, 140], 6); }
    const mx = (p0.x + p1.x) / 2, my = (p0.y + p1.y) / 2 + sag, ex = p0.x + (p1.x - p0.x) * g, ey = p0.y + (p1.y - p0.y) * g;
    c.save(); c.lineCap = 'round'; for (const [col, lw, al] of [[[120, 0, 20], 3.2, 0.95], [[235, 30, 60], 1.8, 1], [[255, 170, 180], 0.6, 0.9]]) { c.strokeStyle = rgba(col, al * fade * (0.7 + 0.3 * Math.sin(t.age * 22))); c.lineWidth = lw; c.beginPath(); c.moveTo(p0.x, p0.y); c.quadraticCurveTo(mx, Math.min(p0.y, p1.y) - 26 + Math.sin(t.age * 9) * 2, ex, ey); c.stroke(); }
    for (const p of [p0, p1]) { c.fillStyle = rgba([255, 215, 225], fade); c.strokeStyle = rgba([90, 0, 15], fade); c.lineWidth = 0.6; c.beginPath(); c.arc(p.x, p.y, 2.2, 0, 6.2832); c.fill(); c.stroke(); c.strokeStyle = rgba([255, 60, 90], fade); c.lineWidth = 0.7; c.beginPath(); c.arc(p.x, p.y, 3.4 + Math.sin(t.age * 14), 0, 6.2832); c.stroke(); } c.restore(); } });
  W('voodoo_dagger', { n: 'Voodoo Dagger', base: 'knife', kind: 'knife', L: 36, m: 0.22, xg: 5, com: 11, fam: 'blood', vc: [200, 30, 60], vc2: [255, 140, 160],
    parts: [[0, 11, 0, 1.1, 'handle'], [12, 33, 0.2, 0.5, 'edge'], [36, 36, 0, 0.4, 'tip']],
    desc: 'Pin-studded ritual knife. A red thread ties the wound to the matching limb on the other side, and the same pain follows a moment later', cd: 0.9,
    draw(c) { path(c, [[0, -1.6], [11, -1.2], [11, 1.2], [0, 1.6]], '#c9a574', '#5a3a18', 0.25); for (let x = 1.5; x < 10; x += 1.8) line(c, x, -1.5, x + 0.9, 1.5, '#a01830', 0.4); disc(c, 1, 0, 1.3, '#e8d0a0', '#5a3a18'); rect(c, 11, 13, 2.2, '#4a2a18', 0.7);
      path(c, [[13, -1.6], [30, -1.8], [36, 0], [30, 1.8], [13, 1.6]], vg(c, -1.8, 1.8, ['#d8d8dc', '#8a8a92', '#4a4a52']), '#1a1a20', 0.2); for (let i = 0; i < 4; i++) { disc(c, 17 + i * 4, 0, 0.45, '#c02040'); } line(c, 5, -2.2, 3, 2.2, '#ff3050', 0.3); },
    fx(h) { const bd = BCUR, to = pairOf(bd, h.seg); if (!to || THR.some((t) => t.seg === h.seg && t.age < 1)) return; THR.push({ bd, seg: h.seg, to, s: h.s, wd: h.wd, s2: Math.max(1, Math.min(to.len - 1, h.s)), age: 0, w: h.w }); puff(h.x, h.y, [[220, 20, 50]], 6, 90, 0.5, 1, 60, false); E.say(h, 'bound', 0.7); } });

  // =====================  PACK 3  =====================
  const ef = (n, h, v) => { try { E[n](h, v); } catch (e) {} };
  const comic = (x, y, s, col, sz) => PF.push({ x, y, vx: rr(-10, 10), vy: -18, t: 0, life: 1.1, r: sz || 15, col, s, add: false, bold: 1 });
  const hitstop = (ms) => { const old = timeScale; if (old < 0.2) return; timeScale = 0.05; setTimeout(() => { timeScale = old; }, ms); };
  const star = (c, x, y, r0, r1, n, rot) => { c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = rot + i * Math.PI / n, r = i % 2 ? r0 : r1; i ? c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r) : c.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.closePath(); };
  const midOf = (bd, seg) => { const e = ends(bd, seg); return { x: (e.ax + e.bx) / 2, y: (e.ay + e.by) / 2 }; };
  const allImpulse = (bd, dx, dy, f) => withBody(bd, () => { for (const sg of segs) if (!sg.gone) impulse(sg, 0.5, dx, dy, f); });
  const dirOf = (h) => { const n = Math.hypot(h.dx || 0, h.dy || 0) || 1; return [(h.dx || 1) / n, (h.dy || 0) / n]; };

  // 21. CHIMERA BLADE (Zenith-style): six spectral swords of different shapes orbit the target, then dive in one after another.
  const CHIM = [];
  const SWORDS = [[26, 2.2, '#ffd23a'], [38, 3.4, '#ff5a3a'], [34, 1.2, '#7ae0ff'], [22, 4.2, '#b46aff'], [30, 2.6, '#5aff9a'], [44, 3.0, '#ffffff']];
  STEPS.push((dt) => { for (let i = CHIM.length - 1; i >= 0; i--) { const q = CHIM[i]; q.age += dt; if (q.seg.gone) { CHIM.splice(i, 1); continue; } const p = wpos(q.bd, q.seg, q.s, q.wd);
    for (let k = 0; k < 6; k++) { const sw = q.sw[k], t0 = 0.45 + k * 0.17; if (q.age > t0 && !sw.done) { sw.done = 1; sw.fly = 0; } if (sw.fly != null && sw.fly < 1) { sw.fly += dt / 0.14; if (sw.fly >= 1) { const a = sw.a, dx = Math.cos(a + 3.14), dy = Math.sin(a + 3.14); busy = true; try { withBody(q.bd, () => bladeStroke(p.x - dx * 9, p.y - dy * 9, p.x + dx * 9, p.y + dy * 9, 'cut', 800)); } finally { busy = false; } flare(p.x, p.y, SWORDS[k][2] === '#ffffff' ? [255, 255, 255] : [255, 220, 120], 14); ring(p.x, p.y, [255, 230, 150], 2, 16, 0.3); puff(p.x, p.y, [[255, 230, 150], [255, 255, 255]], 5, 140, 0.4, 1, 0); shakeBump(0.12); } } }
    if (q.age > 1.7) CHIM.splice(i, 1); } });
  DRAWS.push((c) => { for (const q of CHIM) { if (q.seg.gone) continue; const p = wpos(q.bd, q.seg, q.s, q.wd);
    for (let k = 0; k < 6; k++) { const sw = q.sw[k], [len, wd, col] = SWORDS[k]; if (sw.fly != null && sw.fly >= 1) { const a = Math.max(0, 1 - (q.age - (0.45 + k * 0.17 + 0.14)) / 0.25); if (a <= 0) continue; } let rad = 52 + Math.sin(q.age * 3 + k) * 5, ang = sw.a + q.age * 1.6 * (sw.fly != null ? 0 : 1), f = sw.fly != null ? Math.min(1, sw.fly) : 0; rad *= 1 - f * 0.92;
      const x = p.x + Math.cos(ang) * rad, y = p.y + Math.sin(ang) * rad, ta = Math.atan2(p.y - y, p.x - x);
      c.save(); c.translate(x, y); c.rotate(sw.fly != null ? ta : ang + 1.57); c.globalAlpha = Math.min(1, q.age * 4) * (sw.fly >= 1 ? Math.max(0, 1 - (q.age - (0.45 + k * 0.17 + 0.14)) / 0.25) : 1);
      if (sw.fly != null) { c.globalCompositeOperation = 'lighter'; c.strokeStyle = rgba([255, 235, 170], 0.5); c.lineWidth = wd; c.beginPath(); c.moveTo(-len * 1.8 * f, 0); c.lineTo(0, 0); c.stroke(); c.globalCompositeOperation = 'source-over'; }
      c.shadowColor = col; c.shadowBlur = 12; c.fillStyle = col; c.beginPath(); c.moveTo(len * 0.55, 0); c.lineTo(-len * 0.4, -wd); c.lineTo(-len * 0.5, wd); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.moveTo(len * 0.5, 0); c.lineTo(-len * 0.35, -wd * 0.3); c.lineTo(-len * 0.35, wd * 0.3); c.closePath(); c.fill(); c.fillStyle = '#442'; c.fillRect(-len * 0.58, -wd * 0.9, 2, wd * 1.8); c.restore(); }
    c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = rgba([255, 220, 120], 0.25 * Math.min(1, q.age * 3)); c.lineWidth = 0.8; c.beginPath(); c.arc(p.x, p.y, 52, 0, 6.2832); c.stroke(); c.restore(); } });
  W('chimera_blade', { n: 'Chimera Blade', base: 'katana', kind: 'katana', L: 120, m: 1.4, xg: 12, com: 36, fam: 'steel', vc: [255, 210, 80], vc2: [255, 255, 255], ext: 7,
    parts: [[0, 24, 0, 1.4, 'handle'], [26, 26, 0, 3.4, 'guard'], [28, 114, 0.7, 0.8, 'edge'], [120, 120, 0, 0.5, 'tip']],
    desc: 'A blade stitched from every sword ever swung. A hit calls six spectral swords of different shapes that orbit the target, then dive in one after another', cd: 0.5,
    draw(c) { grip(c, 0, 24, 1.4, '#3a1020', '#ffd24a'); disc(c, -0.5, 0, 1.8, '#ffd24a', '#6a4a00'); path(c, [[24, -2], [27, -6.4], [29, -2.6], [29, 2.6], [27, 6.4], [24, 2]], '#ffd24a', '#6a4a00', 0.25);
      glow(c, '#ffd24a', 16, () => { path(c, [[30, -1.6], [64, -2.2], [112, -0.9], [120, 0.1], [110, 1.6], [64, 2.4], [30, 1.6]], hg(c, 30, 120, ['#ff8a3a', '#ffe08a', '#ffffff', '#8ae0ff']), '#7a5a10', 0.25); });
      for (const [x, col] of [[44, '#ff5a3a'], [60, '#7ae0ff'], [76, '#b46aff'], [92, '#5aff9a']]) { disc(c, x, 0, 0.9, col); line(c, x, -0.9, x, -2, col, 0.3); } },
    fx(h) { const bd = BCUR; if (CHIM.some((q) => q.seg === h.seg && q.age < 1)) return; const a0 = Math.random() * 6.28; CHIM.push({ bd, seg: h.seg, s: h.s, wd: h.wd, age: 0, sw: SWORDS.map((_, k) => ({ a: a0 + k * 1.047 })) }); flare(h.x, h.y, [255, 220, 120], 18); ring(h.x, h.y, [255, 230, 150], 3, 40, 0.5); E.say(h, 'six blades fall', 0.8); } });

  // 22. REAPER SCYTHE: a reaping arc sweeps a half circle, cutting everything in it; soul wisps rise from the cuts.
  const REAP = [];
  DRAWS.push((c, dt) => { for (let i = REAP.length - 1; i >= 0; i--) { const r = REAP[i]; r.age += dt; if (r.age > 0.55) { REAP.splice(i, 1); continue; } const k = r.age / 0.55, a = 1 - k; c.save(); c.translate(r.x, r.y); c.rotate(r.ang); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
    for (const [col, lw, al] of [[[40, 200, 110], 12, 0.35], [[140, 255, 190], 5, 0.7], [[255, 255, 255], 1.6, 1]]) { c.strokeStyle = rgba(col, al * a); c.lineWidth = lw * a + 0.5; c.beginPath(); c.arc(0, 0, 58, -1.5 + k * 0.4, -1.5 + 3.0 * Math.min(1, k * 2.4)); c.stroke(); } c.restore(); } });
  W('reaper_scythe', { n: 'Reaper Scythe', base: 'axe', kind: 'axe', L: 124, m: 2.2, xg: 14, com: 58, fam: 'toxin', vc: [60, 230, 130], vc2: [210, 255, 230], ext: 26,
    parts: [[0, 98, 0, 1.3, 'rod'], [96, 102, -6, 1.0, 'edge'], [90, 98, -15, 1.0, 'edge'], [80, 90, -22, 1.0, 'edge']],
    desc: 'Cloaked-reaper scythe. A hit sweeps a reaping arc across a half circle, cutting everything inside it while soul wisps rise from the cuts', cd: 0.7,
    draw(c) { rect(c, 0, 100, 1.3, vg(c, -1.3, 1.3, ['#6a5a78', '#2e2438', '#18101e']), 0.6); grip(c, 0, 30, 1.5, '#120a18', '#7a5aa0'); disc(c, 40, 0, 1.4, '#b898e0'); rect(c, 78, 84, 2.4, '#22182c', 1);
      glow(c, '#40e890', 16, () => { c.beginPath(); c.moveTo(94, -1.2); c.bezierCurveTo(104, -6, 100, -18, 80, -25); c.bezierCurveTo(92, -19, 94, -12, 88, -5); c.lineTo(90, -1.2); c.closePath(); c.fillStyle = hg(c, 78, 104, ['#e8fff4', '#7ae8b0', '#1a6a44']); c.fill(); c.strokeStyle = '#0a3a24'; c.lineWidth = 0.3; c.stroke(); });
      for (let i = 0; i < 4; i++) disc(c, 93 - i * 4, -4 - i * 4.6, 0.5, 'rgba(255,255,255,.7)'); c.strokeStyle = 'rgba(80,60,100,.8)'; c.lineWidth = 0.4; c.beginPath(); c.moveTo(100, 0); c.lineTo(112, 2); c.lineTo(124, 0); c.stroke(); },
    fx(h) { const bd = BCUR; if (busy) return; const [dx, dy] = dirOf(h), base = Math.atan2(dy, dx); REAP.push({ x: h.x, y: h.y, ang: base - 1.0, age: 0 }); busy = true; try { for (let a = -1.4; a <= 1.4; a += 0.35) { const ax = Math.cos(base + a), ay = Math.sin(base + a); forBodies(() => bladeStroke(h.x + ax * 20, h.y + ay * 20, h.x + ax * 60, h.y + ay * 60, 'cut', 700)); } } finally { busy = false; } puff(h.x, h.y, [[60, 230, 130], [200, 255, 220]], 14, 120, 1.4, 1.6, -40); flare(h.x, h.y, [80, 255, 160], 22); E.say(h, 'reaped', 0.9); } });

  // 23. EARTH CLEAVER: launches the whole body skyward, then slams it down with a floor-cracking shockwave.
  const SLAM = [], CRK = [];
  STEPS.push((dt) => { for (let i = SLAM.length - 1; i >= 0; i--) { const s = SLAM[i]; s.age += dt; if (!s.dn && s.age > 0.55) { s.dn = 1; allImpulse(s.bd, 0, 1, 300); } if (s.dn && !s.hit && s.age > 0.8) { s.hit = 1; const fy = floorOf(s.bd), cx = withBody(s.bd, () => P[SEG.chest.a].x); ring(cx, fy, [255, 200, 120], 6, 120, 0.6, 3); ring(cx, fy, [255, 240, 200], 4, 80, 0.45, 2); flare(cx, fy, [255, 200, 120], 40); puff(cx, fy, [[120, 100, 80], [180, 160, 130]], 30, 220, 1.4, 4, 40, false); shakeBump(0.9); CRK.push({ x: cx, y: fy, age: 0, ang: Array.from({ length: 7 }, () => rr(-0.5, 0.5)) }); withBody(s.bd, () => { for (const sg of segs) { if (!sg.gone) { const h = { seg: sg, s: sg.len / 2, wd: 0, x: P[sg.a].x, y: P[sg.a].y, dx: 0, dy: 1, sp: 400, e: 60, w: s.w }; busy = true; try { E.pain(h, 4); E.bone(h, 12); } finally { busy = false; } } } }); } if (s.age > 1.2) SLAM.splice(i, 1); } for (let i = CRK.length - 1; i >= 0; i--) { CRK[i].age += dt; if (CRK[i].age > 4) CRK.splice(i, 1); } });
  DRAWS.push((c) => { for (const k of CRK) { const a = Math.min(1, k.age * 6) * (k.age > 3 ? 4 - k.age : 1); c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; for (let d = -3; d <= 3; d++) { const dir = d * 0.16, len = 90 * (1 - Math.abs(d) * 0.1) * Math.min(1, k.age * 7); c.strokeStyle = rgba([20, 14, 10], 0.9 * a); c.lineWidth = 1.8; c.beginPath(); let x = k.x, y = k.y; c.moveTo(x, y); for (let s = 1; s <= 8; s++) { x += (len / 8) * (d < 0 ? -1 : 1) * (d === 0 ? 0 : 1) + (d === 0 ? 0 : 0); y += (d === 0 ? -4 : 0) + k.ang[(d + 3) % 7] * 6; x += (d === 0 ? k.ang[s % 7] * 8 : 0); c.lineTo(x, y); } c.stroke(); c.strokeStyle = rgba([255, 170, 70], 0.55 * a * Math.max(0, 1 - k.age / 2.5)); c.lineWidth = 0.7; c.stroke(); } c.restore(); } });
  W('earth_cleaver', { n: 'Earth Cleaver', base: 'katana', kind: 'katana', L: 104, m: 4.5, xg: 12, com: 40, fam: 'quake', vc: [230, 170, 80], vc2: [255, 230, 170], ext: 8,
    parts: [[0, 20, 0, 1.5, 'handle'], [22, 22, 0, 2.6, 'guard'], [24, 100, 4.2, 4.2, 'edge'], [104, 104, 0, 1, 'tip']],
    desc: 'Slab of cracked rock and glowing magma. Each hit launches the body skyward, then slams it back down with a floor-cracking shockwave', cd: 1.0,
    draw(c) { grip(c, 0, 20, 1.5, '#2a1a10', '#c8905a'); rect(c, 21, 25, 3.4, '#5a4636', 1); path(c, [[25, -7.6], [90, -8.4], [104, 0], [90, 8.4], [25, 7.6]], hg(c, 25, 104, ['#6a5a4a', '#4a3e34', '#8a7a68']), '#1a120c', 0.35);
      glow(c, '#ff7a20', 10, () => { c.strokeStyle = '#ff9a30'; c.lineWidth = 0.7; c.lineJoin = 'round'; c.beginPath(); c.moveTo(30, -2); c.lineTo(42, 1); c.lineTo(52, -4); c.lineTo(64, 2); c.lineTo(76, -1); c.lineTo(94, 3); c.moveTo(48, 1); c.lineTo(46, 6); c.moveTo(70, 1); c.lineTo(74, -6); c.stroke(); });
      c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(28, -7, 60, 1.6); },
    fx(h) { const bd = BCUR; if (SLAM.some((s) => s.bd === bd && s.age < 1)) return; SLAM.push({ bd, age: 0, w: h.w }); allImpulse(bd, 0, -1, 260); ring(h.x, h.y, [255, 200, 120], 4, 50, 0.4, 2); puff(h.x, h.y, [[140, 120, 100], [255, 170, 70]], 14, 200, 0.8, 2, 80, false); E.say(h, 'launched', 0.8); } });

  // 24. HEART KEY: unlocks the chest, the heart floats out beating, then slams back in.
  const HRT = [];
  const heartPath = (c, x, y, s) => { c.beginPath(); c.moveTo(x, y + s * 0.9); c.bezierCurveTo(x - s * 1.6, y - s * 0.1, x - s * 0.9, y - s * 1.3, x, y - s * 0.45); c.bezierCurveTo(x + s * 0.9, y - s * 1.3, x + s * 1.6, y - s * 0.1, x, y + s * 0.9); c.closePath(); };
  DRAWS.push((c, dt) => { for (let i = HRT.length - 1; i >= 0; i--) { const q = HRT[i]; q.age += dt; if (q.seg.gone) { HRT.splice(i, 1); continue; } const p = wpos(q.bd, q.seg, q.s, 0), rise = Math.min(1, q.age / 0.6), back = q.age > 1.9 ? Math.min(1, (q.age - 1.9) / 0.18) : 0, y = p.y - 30 * rise * (1 - back), beat = 1 + 0.22 * Math.max(0, Math.sin(q.age * 11)), sc = 5.5 * beat * (rise > 0.1 ? 1 : rise * 10);
    if (q.age > 2.08) { if (!q.did) { q.did = 1; ring(p.x, p.y, [255, 60, 80], 4, 44, 0.5, 3); flare(p.x, p.y, [255, 60, 80], 28); shakeBump(0.5); const h = fake(q.bd, q.seg, q.s, 0, p.x, p.y, q.w); withBody(q.bd, () => { busy = true; try { ef('heart', h, 1); E.organs(h, 30); ef('stun', h, 1); E.pain(h, 20); } finally { busy = false; } }); } if (q.age > 2.4) HRT.splice(i, 1); continue; }
    c.save(); c.strokeStyle = rgba([255, 80, 100], 0.5 * rise * (1 - back)); c.lineWidth = 1.2; c.beginPath(); c.moveTo(p.x, p.y); c.quadraticCurveTo(p.x + 4, (p.y + y) / 2, p.x, y + 4); c.stroke();
    c.globalCompositeOperation = 'lighter'; for (let k = 0; k < 8; k++) { const a = k * 0.785 + q.age; c.strokeStyle = rgba([255, 100, 120], 0.25 * rise); c.lineWidth = 0.8; c.beginPath(); c.moveTo(p.x + Math.cos(a) * 9, y + Math.sin(a) * 9); c.lineTo(p.x + Math.cos(a) * (16 + 5 * Math.sin(q.age * 11)), y + Math.sin(a) * (16 + 5 * Math.sin(q.age * 11))); c.stroke(); } const g = c.createRadialGradient(p.x, y, 0, p.x, y, 18 * beat); g.addColorStop(0, 'rgba(255,90,110,.6)'); g.addColorStop(1, 'rgba(255,40,70,0)'); c.fillStyle = g; c.beginPath(); c.arc(p.x, y, 18 * beat, 0, 6.2832); c.fill(); c.globalCompositeOperation = 'source-over';
    c.shadowColor = '#ff2a4a'; c.shadowBlur = 10; heartPath(c, p.x, y, sc); c.fillStyle = hg(c, p.x - sc, p.x + sc, ['#a0102a', '#e8304a', '#a0102a']); c.fill(); c.shadowBlur = 0; c.strokeStyle = '#500010'; c.lineWidth = 0.5; c.stroke(); c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(p.x - sc * 0.5, y - sc * 0.45, sc * 0.25, sc * 0.13, -0.6, 0, 6.2832); c.fill();
    if (rise > 0.5) { const kx = p.x, ky = p.y; c.strokeStyle = '#ffd24a'; c.lineWidth = 0.9; c.beginPath(); c.arc(kx + 8, ky + 4, 2.6, 0, 6.2832); c.moveTo(kx + 8, ky + 6.6); c.lineTo(kx + 8, ky + 12); c.stroke(); } c.restore(); } });
  W('heart_key', { n: 'Heart Key', base: 'katana', kind: 'katana', L: 96, m: 0.9, xg: 10, com: 28, fam: 'blood', vc: [255, 70, 100], vc2: [255, 230, 120], ext: 9,
    parts: [[0, 20, 0, 1.4, 'handle'], [22, 22, 0, 2, 'guard'], [24, 90, 0.5, 0.8, 'edge'], [96, 96, 0, 0.5, 'tip']],
    desc: 'Giant ornate key. A hit on the chest unlocks it: the heart floats out beating, hovers, then is slammed back in, shocking the heart', cd: 1.2,
    draw(c) { glow(c, '#ff4a70', 8, () => { c.strokeStyle = '#ffd24a'; c.lineWidth = 1.5; c.beginPath(); c.arc(7, 0, 6, 0, 6.2832); c.stroke(); heartPath(c, 7, 0.4, 2.4); c.fillStyle = '#e8304a'; c.fill(); });
      rect(c, 13, 28, 1.3, hg(c, 13, 28, ['#8a6a20', '#ffe08a', '#c89a30']), 0.6); for (let x = 16; x < 28; x += 4) line(c, x, -1.3, x, -2.8, '#c89a30', 0.5);
      rect(c, 28, 86, 1.0, vg(c, -1, 1, ['#fff0b0', '#d8a838', '#8a6a20']), 0.5); path(c, [[86, -1], [96, -1], [96, -6], [91, -6], [91, -3.2], [86, -3.2]], '#e8c050', '#6a4a00', 0.25); path(c, [[86, 1], [93, 1], [93, 4.6], [90, 4.6], [90, 3.2], [86, 3.2]], '#e8c050', '#6a4a00', 0.25); },
    fx(h) { const bd = BCUR; if (HRT.some((q) => q.seg === h.seg)) return; if (h.seg.kind !== 'chest') { flare(h.x, h.y, [255, 210, 120], 12); ring(h.x, h.y, [255, 200, 120], 2, 16, 0.3); E.pain(h, 6); E.say(h, 'locked', 0.6); return; } HRT.push({ bd, seg: h.seg, s: h.s, age: 0, w: h.w }); flare(h.x, h.y, [255, 80, 110], 24); ring(h.x, h.y, [255, 210, 120], 3, 30, 0.5); E.say(h, 'unlocked', 0.9); } });

  // 25. VOXEL PICK: the struck part turns into bouncing pixel cubes.
  W('voxel_pick', { n: 'Voxel Pickaxe', base: 'axe', kind: 'axe', L: 80, m: 2.0, xg: 8, com: 52, fam: 'steel', vc: [90, 220, 255], vc2: [255, 255, 255], ext: 16,
    parts: [[0, 66, 0, 1.4, 'rod'], [68, 74, -14, 1.0, 'edge'], [68, 74, 14, 1.0, 'edge'], [70, 76, 0, 2, 'face']],
    desc: 'Blocky diamond pickaxe. The struck part turns into square pixel cubes that scatter and bounce; limbs are mined clean off', cd: 0.7,
    draw(c) { const px = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
      for (let i = 0; i < 6; i++) px(i * 11, -1.2, 11, 2.4, i % 2 ? '#7a5a2a' : '#5e431f'); for (let i = 0; i < 6; i++) px(i * 11, -1.2, 11, 0.7, 'rgba(255,255,255,.18)');
      const cols = ['#3ae0e8', '#8af6ff', '#1aa8c0', '#c8ffff']; for (let k = 0; k < 6; k++) { const y = -15 + k * 3, x = 70 + (k < 3 ? k : 5 - k) * 0 - Math.abs(k - 2.5) * 1.3 + 4; px(66 + Math.abs(k - 2.5) * 0.0 + (k < 3 ? 0 : 0), y, 8 - Math.abs(k - 2.5) * 0, 3, cols[(k + 1) % 4]); } for (let k = 0; k < 6; k++) px(66, 3 * k - 9, 8, 3, cols[k % 4]); for (let k = 0; k < 4; k++) { px(70, -15 - k * 0.0 + 0, 0, 0, '#fff'); } px(66, -15, 8, 3, '#8af6ff'); px(66, 12, 8, 3, '#8af6ff'); px(74, -12, 3, 3, '#3ae0e8'); px(74, 9, 3, 3, '#3ae0e8'); px(70, -6, 3, 3, '#c8ffff'); },
    fx(h) { const bd = BCUR, sg = h.seg; const e = ends(bd, sg), mx = (e.ax + e.bx) / 2, my = (e.ay + e.by) / 2, fy = floorOf(bd); const cols = [[225, 165, 130], [200, 20, 40], [240, 240, 225], [160, 40, 50], [215, 150, 115]];
      for (let i = 0; i < 28; i++) PF.push({ x: mx + rr(-8, 8), y: my + rr(-8, 8), vx: rr(-140, 140), vy: rr(-260, -40), t: 0, life: rr(1.6, 2.8), r: rr(1.4, 2.6), col: cols[i % 5], g: 520, add: false, sq: 1, fy, a: 1 });
      ring(mx, my, [140, 240, 255], 3, 28, 0.35); flare(mx, my, [140, 240, 255], 16); busy = true; try { if (LIMBK.includes(sg.kind) && !sg.gone) withBody(bd, () => cutLimbAt(sg, h.s, [])); else { E.punctures(h, 3); E.pain(h, 22); } } finally { busy = false; } E.say(h, 'mined', 0.8); } });

  // 26. GORE CHAINSAW: holds on and grinds for a second: rapid cuts, a spray of gore, engine shake.
  const GRIND = [];
  STEPS.push((dt) => { for (let i = GRIND.length - 1; i >= 0; i--) { const g = GRIND[i]; g.age += dt; g.t -= dt; if (g.seg.gone || g.age > 1.1) { GRIND.splice(i, 1); continue; } if (g.t <= 0) { g.t = 0.07; const p = wpos(g.bd, g.seg, g.s + rr(-5, 5), g.wd + rr(-1.5, 1.5)); busy = true; try { withBody(g.bd, () => bladeStroke(p.x - g.dx * 5 + rr(-2, 2), p.y - g.dy * 5 + rr(-2, 2), p.x + g.dx * 5, p.y + g.dy * 5, 'cut', 900)); } finally { busy = false; }
      for (let k = 0; k < 4; k++) PF.push({ x: p.x, y: p.y, vx: g.dx * rr(60, 200) + rr(-70, 70), vy: rr(-190, -20), t: 0, life: rr(0.5, 1.0), r: rr(0.8, 2.0), col: [[170, 10, 30], [110, 5, 20], [230, 60, 70], [240, 200, 190]][k], g: 420, add: false });
      PF.push({ x: p.x, y: p.y, vx: rr(-120, 120), vy: rr(-120, 0), t: 0, life: 0.25, r: 0.9, col: [255, 220, 120], g: 200, add: true }); shakeBump(0.1); } } });
  W('gore_chainsaw', { n: 'Gore Chainsaw', base: 'machete', kind: 'machete', L: 78, m: 3.0, xg: 8, com: 36, fam: 'blood', vc: [220, 30, 40], vc2: [255, 180, 120], ext: 7,
    parts: [[0, 22, 0, 2.2, 'handle'], [24, 72, 0, 3.2, 'edge'], [76, 76, 0, 2, 'tip']],
    desc: 'Rev-up chainsaw. It bites in and grinds for a full second: rapid cuts, a spray of gore and a shaking engine', cd: 0.6,
    draw(c) { path(c, [[0, -5], [18, -5.5], [22, -3], [22, 3], [18, 5.5], [0, 5]], vg(c, -5, 5, ['#e0502a', '#a02a10', '#5a1608']), '#2a0a04', 0.3); rect(c, 3, 14, 2, '#1a1a1c', 0.8, -2); disc(c, 4, 0, 1.6, '#ddd', '#333'); path(c, [[-2, -1.5], [2, -1.5], [2, 1.5], [-2, 1.5]], '#222'); rect(c, 14, 20, 1.2, '#333', 0.5, -7.5);
      path(c, [[22, -3.6], [72, -3.8], [78, 0], [72, 3.8], [22, 3.6]], vg(c, -4, 4, ['#aab0b6', '#6a7076', '#aab0b6']), '#222', 0.3); for (let x = 24; x < 74; x += 2.4) { path(c, [[x, -3.9], [x + 1.2, -5.4], [x + 2.2, -3.9]], '#d0d4d8', '#333', 0.12); path(c, [[x + 1.2, 3.9], [x + 2.4, 5.4], [x + 3.4, 3.9]], '#d0d4d8', '#333', 0.12); } rect(c, 30, 60, 0.5, 'rgba(180,10,25,.7)', 0.2, -0.5); },
    fx(h) { const bd = BCUR; if (busy || GRIND.some((g) => g.seg === h.seg)) return; const [dx, dy] = dirOf(h); GRIND.push({ bd, seg: h.seg, s: h.s, wd: h.wd, age: 0, t: 0, dx, dy }); flare(h.x, h.y, [255, 220, 120], 14); E.say(h, 'grinding', 0.9); } });

  // 27. POO SCEPTER (joke): splats brown mess on the part, summons a cloud of flies, stink lines rise, victim retches.
  const POO = [];
  STEPS.push((dt) => { for (const q of POO) { q.age += dt; if (q.age < 8 && Math.random() < dt * 3) ef('nausea', { seg: q.seg, s: q.s, wd: q.wd, x: 0, y: 0, dx: 0, dy: -1, sp: 0, e: 20, w: q.w }, 0.3); } for (let i = POO.length - 1; i >= 0; i--) if (POO[i].age > 12 || POO[i].seg.gone) POO.splice(i, 1); });
  DRAWS.push((c) => { for (const q of POO) { const p = wpos(q.bd, q.seg, q.s, q.wd), fade = q.age > 10 ? (12 - q.age) / 2 : 1; c.save(); c.globalAlpha = fade;
    for (const b of q.blobs) { const bp = wpos(q.bd, q.seg, q.s + b[0], q.wd + b[1]); c.fillStyle = '#5a3416'; c.beginPath(); c.arc(bp.x, bp.y, b[2] * Math.min(1, q.age * 5), 0, 6.2832); c.fill(); c.fillStyle = '#7a4a22'; c.beginPath(); c.arc(bp.x - b[2] * 0.25, bp.y - b[2] * 0.25, b[2] * 0.45, 0, 6.2832); c.fill(); if (b[2] > 3 && q.age > 0.6) { c.fillStyle = '#5a3416'; c.fillRect(bp.x - 0.5, bp.y, 1, Math.min(10, (q.age - 0.6) * 5)); } }
    for (let k = 0; k < 7; k++) { const a = q.age * (3 + k * 0.7) + k * 2.1, r = 10 + 5 * Math.sin(q.age * 2 + k), fx = p.x + Math.cos(a) * r + Math.sin(q.age * 17 + k) * 2, fy = p.y - 6 + Math.sin(a * 1.3) * r * 0.7; c.fillStyle = '#1a1a1a'; c.beginPath(); c.arc(fx, fy, 0.9, 0, 6.2832); c.fill(); c.fillStyle = 'rgba(200,220,255,.7)'; c.beginPath(); c.ellipse(fx - 0.6, fy - 0.9, 0.9, 0.4, 0.5, 0, 6.2832); c.ellipse(fx + 0.6, fy - 0.9, 0.9, 0.4, -0.5, 0, 6.2832); c.fill(); }
    c.strokeStyle = 'rgba(120,170,40,.55)'; c.lineWidth = 1; c.lineCap = 'round'; for (let k = -1; k <= 1; k++) { c.beginPath(); for (let t = 0; t <= 1; t += 0.1) { const yy = p.y - 8 - t * 26 - ((q.age * 20 + k * 9) % 12), xx = p.x + k * 6 + Math.sin(t * 9 + q.age * 5 + k) * 2.5; t ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke(); } c.restore(); } });
  W('poo_scepter', { n: 'Poop on a Stick', base: 'bat', L: 66, m: 1.2, xg: 7, com: 40, fam: 'toxin', vc: [140, 90, 40], vc2: [180, 220, 60], ext: 8, rodR: 1.6, mat: 'wood',
    parts: [[0, 12, 0, 1.4, 'handle'], [13, 54, 0, 1.6, 'rod'], [60, 60, 0, 5, 'face']],
    desc: 'A joke weapon, and a gross one. A swirl of poop on a stick: the hit leaves a stinking brown splat, a cloud of flies and retching', cd: 0.4,
    draw(c) { rect(c, 0, 56, 1.5, vg(c, -1.5, 1.5, ['#b08850', '#7a5a30', '#4a3418']), 0.7); grip(c, 0, 12, 1.5, '#4a3418', '#9a7a48');
      c.shadowColor = 'rgba(120,200,40,.7)'; c.shadowBlur = 5; for (const [x, r, col] of [[56, 5.6, '#6a4220'], [61, 4.3, '#7c4e26'], [65.5, 3.1, '#8e5a2c'], [69, 1.8, '#a06a34']]) { c.fillStyle = col; c.beginPath(); c.ellipse(x, 0, r * 0.62, r, 0, 0, 6.2832); c.fill(); c.strokeStyle = '#3a2210'; c.lineWidth = 0.3; c.stroke(); } c.shadowBlur = 0; c.fillStyle = 'rgba(255,255,255,.25)'; c.beginPath(); c.ellipse(58, -3, 1.4, 0.7, -0.5, 0, 6.2832); c.fill();
      for (const y of [-0.2]) { disc(c, 62, -1.6, 1.1, '#fff', '#222'); disc(c, 62, 1.6, 1.1, '#fff', '#222'); disc(c, 62.3, -1.6, 0.5, '#111'); disc(c, 62.3, 1.6, 0.5, '#111'); } c.strokeStyle = '#2a1608'; c.lineWidth = 0.35; c.beginPath(); c.arc(60.5, 0, 1.4, -0.9, 0.9); c.stroke();
      c.strokeStyle = 'rgba(120,180,40,.75)'; c.lineWidth = 0.4; for (const dy of [-6.2, 6.2]) { c.beginPath(); c.moveTo(56, dy); c.bezierCurveTo(58, dy * 1.2, 55, dy * 1.5, 58, dy * 1.8); c.stroke(); } },
    fx(h) { const bd = BCUR; if (POO.some((q) => q.seg === h.seg)) { const q = POO.find((q) => q.seg === h.seg); q.age = 0; q.blobs.push([rr(-6, 6), rr(-3, 3), rr(2, 4.5)]); return; } POO.push({ bd, seg: h.seg, s: h.s, wd: h.wd, age: 0, w: h.w, blobs: Array.from({ length: 5 }, () => [rr(-6, 6), rr(-3, 3), rr(2, 4.5)]) }); ef('nausea', h, 1); ef('fear', h, 0.6); puff(h.x, h.y, [[90, 54, 22], [122, 74, 34]], 16, 160, 0.8, 2.4, 260, false); comic(h.x, h.y - 8, 'SPLAT!', [150, 100, 40], 12); E.say(h, 'ewww', 0.9); } });

  // 28. BANANA CLUB (joke): the victim slips on the peel.
  const PEEL = [];
  STEPS.push((dt) => { for (let i = PEEL.length - 1; i >= 0; i--) { const q = PEEL[i]; q.age += dt; if (!q.land) { q.vy += 600 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.rot += q.vr * dt; if (q.y > q.fy) { q.y = q.fy; q.land = 1; q.vr = 0; q.rot = 0; } } if (q.age > 9) PEEL.splice(i, 1); } });
  DRAWS.push((c) => { for (const q of PEEL) { c.save(); c.translate(q.x, q.y); c.rotate(q.rot); c.globalAlpha = q.age > 8 ? 9 - q.age : 1; c.fillStyle = '#f2d02a'; c.strokeStyle = '#8a6a08'; c.lineWidth = 0.6; for (let k = 0; k < 3; k++) { c.save(); c.rotate(-0.9 + k * 0.9); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(7, -3, 11, 1); c.quadraticCurveTo(5, 3.5, 0, 0); c.fill(); c.stroke(); c.restore(); } c.fillStyle = '#c8a818'; c.beginPath(); c.arc(0, 0, 1.4, 0, 6.2832); c.fill(); c.restore(); } });
  W('banana_club', { n: 'Banana Club', base: 'bat', L: 70, m: 1.4, xg: 8, com: 44, fam: 'blunt', vc: [255, 225, 60], vc2: [255, 255, 200], ext: 7, rodR: 2.6, mat: 'wood',
    parts: [[0, 12, 0, 1.4, 'handle'], [14, 64, 0, 2.6, 'rod'], [66, 66, 0, 3, 'face']],
    desc: 'A joke weapon. A giant banana: whoever it hits slips on the peel, legs flying out, and lands flat on their back', cd: 0.5,
    draw(c) { c.save(); c.beginPath(); c.moveTo(0, 2.4); c.bezierCurveTo(24, 6.6, 52, 6.4, 70, -3.4); c.bezierCurveTo(52, 1.4, 24, 0, 0, -2.4); c.closePath(); c.fillStyle = vg(c, -3, 7, ['#fff08a', '#f2cc22', '#c8a008']); c.fill(); c.strokeStyle = '#7a5a06'; c.lineWidth = 0.35; c.stroke(); c.restore(); c.strokeStyle = 'rgba(120,80,0,.4)'; c.lineWidth = 0.3; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(14 + i * 14, 3.3 + i * 0.3); c.lineTo(15 + i * 14, 0.5); c.stroke(); } path(c, [[-1, -2.6], [4, -2.2], [4, 2.8], [-1, 3]], '#6a4a14', '#2a1a04', 0.3); path(c, [[69, -3.4], [72, -4.6], [71, -2.4]], '#5a3a0c'); },
    fx(h) { const bd = BCUR, sg = h.seg, fy = floorOf(bd), [dx] = dirOf(h), dir = dx >= 0 ? 1 : -1; withBody(bd, () => { for (const s2 of segs) { if (s2.gone) continue; if (['thigh', 'shin', 'foot'].includes(s2.kind)) impulse(s2, 0.5, dir, -0.7, 150); else if (s2.kind === 'head' || s2.kind === 'chest') impulse(s2, 0.5, -dir, 0.4, 70); } }); const p = withBody(bd, () => ({ x: P[SEG.chest.a].x })); PEEL.push({ x: h.x, y: h.y, vx: dir * rr(40, 120), vy: -260, rot: 0, vr: 14, fy: fy - 1, land: 0, age: 0 }); comic(h.x, h.y - 12, 'WHOA!', [255, 225, 60], 14); puff(h.x, h.y, [[255, 225, 60], [255, 255, 180]], 8, 120, 0.5, 1.4, 120); ef('fear', h, 0.5); E.say(h, 'slipped', 0.8); } });

  // 29. RUBBER CHICKEN (joke): SQUEEEK, a burst of feathers that stick in the wounds.
  W('rubber_chicken', { n: 'Rubber Chicken', base: 'bat', L: 50, m: 0.5, xg: 5, com: 26, fam: 'blunt', vc: [255, 230, 90], vc2: [255, 255, 255], ext: 9, rodR: 2.4, mat: 'wood',
    parts: [[0, 10, 0, 1.4, 'handle'], [12, 42, 0, 2.6, 'rod'], [46, 46, 0, 5, 'face']],
    desc: 'A joke weapon. A limp rubber chicken: every hit goes SQUEEEEK, bursts into feathers that stick in the wounds, and scares the pants off the victim', cd: 0.25,
    draw(c) { path(c, [[-1, -1.8], [10, -1.2], [10, 1.2], [-1, 1.8]], '#f2d86a', '#7a5a10', 0.3); c.fillStyle = '#f0c428'; c.strokeStyle = '#7a5a08'; c.lineWidth = 0.35; c.beginPath(); c.moveTo(10, -1.4); c.bezierCurveTo(24, -5, 38, -6, 44, -3); c.lineTo(44, 3.4); c.bezierCurveTo(38, 6, 24, 5, 10, 1.4); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#f8dc50'; c.beginPath(); c.ellipse(34, 0, 12, 6.6, 0, 0, 6.2832); c.fill(); c.stroke(); c.fillStyle = '#d82a2a'; c.beginPath(); c.arc(45, -6.2, 1.5, 0, 6.2832); c.arc(47.2, -5.6, 1.5, 0, 6.2832); c.arc(43, -5.6, 1.4, 0, 6.2832); c.fill(); path(c, [[48, -2], [56, 0.6], [48, 2.6]], '#ff9a1a', '#7a3a00', 0.3); disc(c, 46, -2, 1.1, '#fff', '#222'); disc(c, 46.3, -2, 0.5, '#111'); path(c, [[30, 4], [34, 9], [38, 4]], '#f0c428', '#7a5a08', 0.3); path(c, [[22, -2], [34, -9], [30, 0]], '#e8b818', '#7a5a08', 0.3); c.strokeStyle = '#d87a10'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(20, 5); c.lineTo(18, 9.5); c.moveTo(24, 5); c.lineTo(25, 9.5); c.stroke(); },
    fx(h) { const bd = BCUR; comic(h.x, h.y - 10, 'SQUEEEK!', [255, 230, 90], 15); for (let i = 0; i < 18; i++) PF.push({ x: h.x + rr(-5, 5), y: h.y + rr(-5, 5), vx: rr(-120, 120), vy: rr(-170, -20), t: 0, life: rr(1.6, 2.8), r: rr(1.4, 2.2), col: i % 4 ? [255, 255, 255] : [255, 230, 120], g: 40, add: false, fea: 1, ph: rr(0, 6) }); ring(h.x, h.y, [255, 240, 150], 3, 26, 0.35); ef('fear', h, 1); ef('stun', h, 0.4); E.say(h, 'AAH!', 0.8); } });

  // 30. SPRING GLOVE (joke): comic POW burst and a gigantic cartoon knockback.
  const POW = [];
  DRAWS.push((c, dt) => { for (let i = POW.length - 1; i >= 0; i--) { const q = POW[i]; q.age += dt; if (q.age > 0.8) { POW.splice(i, 1); continue; } const k = q.age / 0.8, sc = Math.min(1, q.age * 9) * (1 + 0.1 * Math.sin(q.age * 30)), a = 1 - Math.pow(k, 3); c.save(); c.translate(q.x, q.y - 6); c.rotate(q.rot); c.globalAlpha = a; c.lineWidth = 3; star(c, 0, 0, 22 * sc, 46 * sc, 9, 0); c.fillStyle = '#ffe020'; c.fill(); c.strokeStyle = '#d82020'; c.stroke(); star(c, 0, 0, 14 * sc, 30 * sc, 9, 0.2); c.fillStyle = '#ff7a20'; c.fill(); c.font = 'bold ' + (24 * sc) + 'px Impact, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 4; c.strokeStyle = '#7a0a0a'; c.strokeText(q.t, 0, 1); c.fillStyle = '#fff'; c.fillText(q.t, 0, 1); c.restore();
    c.save(); c.globalAlpha = a * 0.7; c.strokeStyle = '#111'; c.lineWidth = 1.4; for (let l = 0; l < 14; l++) { const an = l * 0.449 + q.rot, r0 = 50 + k * 25, r1 = r0 + 26 - k * 12; c.beginPath(); c.moveTo(q.x + Math.cos(an) * r0, q.y + Math.sin(an) * r0); c.lineTo(q.x + Math.cos(an) * r1, q.y + Math.sin(an) * r1); c.stroke(); } c.restore(); } });
  W('spring_glove', { n: 'Spring Glove', base: 'bat', L: 74, m: 1.6, xg: 8, com: 40, fam: 'blunt', vc: [255, 60, 60], vc2: [255, 240, 80], ext: 10, rodR: 1.4, mat: 'steel',
    parts: [[0, 12, 0, 1.4, 'handle'], [14, 52, 0, 1.4, 'rod'], [64, 64, 0, 6, 'face']],
    desc: 'A joke weapon. A boxing glove on a spring: a comic POW! bursts out and the victim is launched with cartoon force', cd: 0.7,
    draw(c) { grip(c, 0, 12, 1.5, '#222', '#ff5a5a'); c.strokeStyle = '#9aa4ae'; c.lineWidth = 0.9; c.beginPath(); for (let x = 13; x < 50; x += 1) c.lineTo(x, Math.sin(x * 1.4) * 4); c.stroke(); c.strokeStyle = '#d8dde2'; c.lineWidth = 0.3; c.beginPath(); for (let x = 13; x < 50; x += 1) c.lineTo(x, Math.sin(x * 1.4) * 4 - 0.4); c.stroke();
      c.shadowColor = 'rgba(255,40,40,.5)'; c.shadowBlur = 6; c.fillStyle = vg(c, -8, 8, ['#ff8a8a', '#e02020', '#8a0a0a']); c.beginPath(); c.moveTo(50, -3); c.bezierCurveTo(52, -10, 70, -10, 76, -5); c.bezierCurveTo(80, 0, 76, 8, 66, 8); c.bezierCurveTo(56, 8, 52, 5, 50, 3); c.closePath(); c.fill(); c.shadowBlur = 0; c.strokeStyle = '#4a0606'; c.lineWidth = 0.4; c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(54, 0, 3.4, 0, 6.2832); c.fill(); c.strokeStyle = '#4a0606'; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 0.5; c.beginPath(); c.arc(68, -2, 4, 3.6, 5.2); c.stroke(); },
    fx(h) { const bd = BCUR, [dx, dy] = dirOf(h); allImpulse(bd, dx, dy - 0.25, 240); POW.push({ x: h.x, y: h.y, rot: rr(-0.3, 0.3), age: 0, t: ['POW!', 'BAM!', 'BONK!', 'WHAM!'][(Math.random() * 4) | 0] }); hitstop(110); shakeBump(0.7); for (let i = 0; i < 5; i++) PF.push({ x: h.x + rr(-14, 14), y: h.y - 14 + rr(-8, 8), vx: rr(-60, 60), vy: rr(-80, -20), t: 0, life: 0.9, r: 3, col: [255, 230, 60], g: 0, add: false, star: 1 }); E.say(h, 'launched', 0.8); } });

  // 31. WHOOPEE HAMMER (joke): a fart cloud lingers and turns every stomach.
  const GAS = [];
  STEPS.push((dt) => { for (let i = GAS.length - 1; i >= 0; i--) { const g = GAS[i]; g.age += dt; g.x += g.vx * dt; g.y -= 6 * dt; g.tick -= dt; if (g.tick < 0) { g.tick = 0.7; forBodies(() => { for (const sg of segs) { if (sg.gone) continue; const A = P[sg.a]; if (Math.hypot(A.x - g.x, A.y - g.y) < g.r) { ef('nausea', { seg: sg, s: sg.len / 2, wd: 0, x: A.x, y: A.y, dx: 0, dy: -1, sp: 0, e: 10, w: null }, 0.4); break; } } }); } if (g.age > 6) GAS.splice(i, 1); } });
  DRAWS.push((c) => { for (const g of GAS) { const k = g.age / 6, a = (1 - k) * Math.min(1, g.age * 3) * 0.5, r = g.r * (0.5 + Math.min(1, g.age * 1.2) * 0.6); c.save(); for (let j = 0; j < 9; j++) { const an = j * 0.698 + g.age * 0.3, rr2 = r * (0.3 + 0.5 * ((j * 37) % 10) / 10); const x = g.x + Math.cos(an) * rr2, y = g.y + Math.sin(an) * rr2 * 0.8, gr = c.createRadialGradient(x, y, 0, x, y, r * 0.55); gr.addColorStop(0, 'rgba(150,170,50,' + a + ')'); gr.addColorStop(1, 'rgba(110,130,30,0)'); c.fillStyle = gr; c.beginPath(); c.arc(x, y, r * 0.55, 0, 6.2832); c.fill(); }
    c.strokeStyle = 'rgba(170,210,60,' + a * 1.2 + ')'; c.lineWidth = 0.9; for (let k2 = 0; k2 < 3; k2++) { c.beginPath(); for (let t = 0; t <= 1; t += 0.1) { const xx = g.x - r * 0.4 + k2 * r * 0.4 + Math.sin(t * 8 + g.age * 4 + k2) * 3, yy = g.y - r * 0.3 - t * 30; t ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke(); } c.restore(); } });
  W('whoopee_hammer', { n: 'Whoopee Hammer', ...HAM(60, 14), L: 80, m: 3.2, xg: 8, com: 50, fam: 'toxin', vc: [170, 210, 60], vc2: [230, 255, 160],
    desc: 'A joke weapon. A mallet with a whoopee cushion for a head: every hit goes PFFFFT and leaves a green stink cloud that turns stomachs', cd: 0.6,
    draw(c) { rect(c, 0, 62, 1.4, vg(c, -1.4, 1.4, ['#d8b878', '#a88850', '#6a5030']), 0.6); grip(c, 0, 20, 1.5, '#6a3a8a', '#ffd84a'); c.shadowColor = 'rgba(255,100,160,.6)'; c.shadowBlur = 6; c.fillStyle = hg(c, 60, 94, ['#ff6aa0', '#ff9ac0', '#e03a78']); c.beginPath(); c.ellipse(76, 0, 17, 11, 0, 0, 6.2832); c.fill(); c.shadowBlur = 0; c.strokeStyle = '#8a1a48'; c.lineWidth = 0.45; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 0.6; c.beginPath(); c.ellipse(72, -3, 8, 4, -0.2, 3.3, 5.2); c.stroke(); path(c, [[90, -2.4], [97, -1.4], [97, 1.4], [90, 2.4]], '#c8c8d0', '#444', 0.3); for (let i = 0; i < 3; i++) { c.strokeStyle = 'rgba(160,210,60,.8)'; c.lineWidth = 0.4; c.beginPath(); c.moveTo(96, -5 + i * 3.6); c.bezierCurveTo(100, -6 + i * 3.6, 98, -3 + i * 3.6, 102, -4 + i * 3.6); c.stroke(); } },
    fx(h) { const bd = BCUR; if (GAS.some((g) => g.age < 0.8)) return; GAS.push({ x: h.x, y: h.y - 6, vx: rr(-4, 4), r: 46, age: 0, tick: 0 }); comic(h.x, h.y - 12, 'PFFFFT!', [190, 225, 80], 14); ef('nausea', h, 1); ring(h.x, h.y, [190, 220, 80], 3, 32, 0.4); E.say(h, 'pfffft', 0.8); } });

  // 32. CONFETTI CANE (joke): a party-popper burst: confetti and streamers that cling to the wound.
  const STRM = [];
  DRAWS.push((c, dt) => { for (let i = STRM.length - 1; i >= 0; i--) { const q = STRM[i]; q.age += dt; if (q.seg.gone || q.age > 9) { STRM.splice(i, 1); continue; } const p = wpos(q.bd, q.seg, q.s, q.wd), a = q.age > 7.5 ? (9 - q.age) / 1.5 : 1; c.save(); c.globalAlpha = a; c.lineWidth = 1.6; c.lineCap = 'round'; for (const [col, off] of q.str) { c.strokeStyle = col; c.beginPath(); c.moveTo(p.x, p.y); for (let t = 1; t <= 8; t++) { const f = t / 8; c.lineTo(p.x + Math.cos(off) * f * 26 + Math.sin(f * 10 + q.age * 3 + off) * 3 * f, p.y + Math.sin(off) * f * 18 + f * f * 14 + Math.cos(f * 8 + q.age * 2 + off) * 2 * f); } c.stroke(); } c.restore(); } });
  W('confetti_cane', { n: 'Party Popper Cane', base: 'baton', L: 66, m: 0.7, xg: 7, com: 32, rodR: 1.3, mat: 'wood', fam: 'psych', vc: [255, 90, 190], vc2: [255, 240, 120], ext: 8,
    parts: [[0, 12, 0, 1.3, 'handle'], [13, 54, 0, 1.3, 'rod'], [58, 58, 0, 4, 'face']],
    desc: 'A joke weapon. A striped candy cane that pops like a party popper: a burst of confetti, with streamers that cling to the wound and flutter', cd: 0.35,
    draw(c) { for (let x = 0; x < 52; x += 4) { c.fillStyle = (x / 4) % 2 ? '#ffffff' : '#ff3a7a'; c.fillRect(x, -1.5, 4.2, 3); } c.strokeStyle = '#ff3a7a'; c.lineWidth = 3; c.beginPath(); c.arc(54, -5, 5.8, 1.6, 4.8, true); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 1.2; c.setLineDash([2.4, 2.4]); c.beginPath(); c.arc(54, -5, 5.8, 1.6, 4.8, true); c.stroke(); c.setLineDash([]); path(c, [[48, 3], [56, 3], [60, 9], [44, 9]], '#ffd84a', '#9a7a08', 0.3); for (let i = 0; i < 6; i++) { const col = ['#ff3a7a', '#3ad8ff', '#ffe83a', '#5aff7a', '#b46aff'][i % 5]; c.strokeStyle = col; c.lineWidth = 0.7; c.beginPath(); c.moveTo(52 + i, 3); c.quadraticCurveTo(48 + i * 3, -10, 58 + i * 4, -13 + i); c.stroke(); } },
    fx(h) { const bd = BCUR; const cols = [[255, 60, 120], [60, 220, 255], [255, 232, 60], [90, 255, 120], [180, 110, 255]]; for (let i = 0; i < 34; i++) PF.push({ x: h.x, y: h.y, vx: rr(-220, 220), vy: rr(-260, -30), t: 0, life: rr(1.4, 2.6), r: rr(1.2, 2.2), col: cols[i % 5], g: 120, add: false, sq: 1, flut: 1, ph: rr(0, 6), a: 1 }); STRM.push({ bd, seg: h.seg, s: h.s, wd: h.wd, age: 0, str: [[rgba(cols[0], 1), -0.8], [rgba(cols[1], 1), -0.2], [rgba(cols[2], 1), 0.5], [rgba(cols[4], 1), 1.1]] }); comic(h.x, h.y - 14, 'POP!', [255, 90, 190], 15); ring(h.x, h.y, [255, 230, 120], 3, 30, 0.35); E.punctures(h, 1); E.say(h, 'party time', 0.8); } });

  // 33. TICKLE DUSTER (joke): a feather duster that causes an uncontrollable laughing fit.
  const LAUGH = [];
  STEPS.push((dt) => { for (let i = LAUGH.length - 1; i >= 0; i--) { const q = LAUGH[i]; q.age += dt; withBody(q.bd, () => { for (const pt of P) { pt.px += rr(-2.2, 2.2); pt.py += rr(-2.2, 2.2); } }); const hd = withBody(q.bd, () => ({ x: P[SEG.head.a].x, y: P[SEG.head.a].y })); if (Math.random() < dt * 5) comic(hd.x + rr(-10, 10), hd.y - 12, ['HA!', 'HAHA', 'HEE', 'HO HO'][(Math.random() * 4) | 0], [255, 230, 120], 10); if (Math.random() < dt * 16) PF.push({ x: hd.x + 3, y: hd.y, vx: rr(20, 70), vy: rr(-60, -10), t: 0, life: 0.6, r: 1.2, col: [140, 210, 255], g: 260, add: false }); if (q.age > 4) LAUGH.splice(i, 1); } });
  W('tickle_duster', { n: 'Tickle Duster', base: 'baton', L: 62, m: 0.3, xg: 6, com: 28, rodR: 1.0, mat: 'wood', fam: 'psych', vc: [255, 200, 240], vc2: [255, 255, 255], ext: 12,
    parts: [[0, 12, 0, 1.2, 'handle'], [13, 44, 0, 1.0, 'rod'], [50, 50, 0, 6, 'face']],
    desc: 'A joke weapon. A feather duster: a touch sets the victim off in an uncontrollable laughing fit, shaking, crying with laughter, and helpless for four seconds', cd: 0.4,
    draw(c) { rect(c, 0, 46, 1.0, vg(c, -1, 1, ['#d8b070', '#a07838', '#5a4020']), 0.5); grip(c, 0, 12, 1.3, '#ff6aa0', '#fff'); for (let i = 0; i < 26; i++) { const a = -1.5 + i * 0.116, len = 13 + (i % 4) * 2, x = 46 + Math.cos(a) * 1, col = ['#ff9ad0', '#ffd0ea', '#c8a0ff', '#fff'][i % 4]; c.strokeStyle = col; c.lineWidth = 1.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(46, 0); c.quadraticCurveTo(46 + Math.cos(a) * len * 0.6, Math.sin(a) * len * 0.6 + 1, 46 + Math.cos(a) * len, Math.sin(a) * len); c.stroke(); } disc(c, 46, 0, 1.8, '#ffd84a', '#8a6a08'); },
    fx(h) { const bd = BCUR; if (LAUGH.some((q) => q.bd === bd)) return; LAUGH.push({ bd, age: 0 }); ef('stun', h, 0.6); ef('tender', h, 0.5); puff(h.x, h.y, [[255, 200, 240], [255, 255, 255]], 10, 90, 1.2, 1.5, 20, false); E.say(h, 'hahahaha stop!', 1); } });

  // 34. ANVIL HAMMER (joke): a cartoon anvil drops out of the sky onto the target.
  const ANV = [];
  STEPS.push((dt) => { for (let i = ANV.length - 1; i >= 0; i--) { const a = ANV[i]; a.age += dt; if (!a.hit) { a.vy += 2600 * dt; a.y += a.vy * dt; if (a.y >= a.ty) { a.y = a.ty; a.hit = 1; a.hage = 0; ring(a.x, a.ty + 10, [255, 255, 255], 6, 90, 0.5, 3); flare(a.x, a.ty, [255, 240, 200], 40); puff(a.x, a.ty + 8, [[170, 160, 150], [220, 210, 200]], 26, 260, 1.2, 3.5, 40, false); shakeBump(1); comic(a.x, a.ty - 40, 'CLANG!', [255, 255, 255], 18); hitstop(90); withBody(a.bd, () => { for (const sg of segs) { if (sg.gone) continue; const A = P[sg.a]; if (Math.abs(A.x - a.x) < 40) { impulse(sg, 0.5, 0, 1, 260); const h = { seg: sg, s: sg.len / 2, wd: 0, x: A.x, y: A.y, dx: 0, dy: 1, sp: 400, e: 100, w: a.w }; busy = true; try { E.pain(h, 14); E.bone(h, 70); E.bruise ? ef('bruise', h, 1) : 0; } finally { busy = false; } } } }); } } else { a.hage += dt; if (a.hage > 2.0) ANV.splice(i, 1); } } });
  DRAWS.push((c) => { for (const a of ANV) { const al = a.hit ? Math.max(0, Math.min(1, 2.0 - a.hage)) : 1; if (!a.hit) { const k = Math.min(1, a.age / 0.6); c.save(); c.fillStyle = 'rgba(0,0,0,' + 0.18 + 0.3 * k + ')'; c.beginPath(); c.ellipse(a.x, a.fy + 2, 8 + 28 * k, 2 + 5 * k, 0, 0, 6.2832); c.fill(); c.restore(); }
    c.save(); c.translate(a.x, a.y); c.globalAlpha = al; if (!a.hit) { c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 1; for (let l = -2; l <= 2; l++) { c.beginPath(); c.moveTo(l * 9, -20); c.lineTo(l * 9, -90 - Math.abs(l) * 15); c.stroke(); } } const g = vg(c, -26, 16, ['#8a949e', '#4a5058', '#22262c']); c.fillStyle = g; c.strokeStyle = '#0c0e10'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-34, -22); c.lineTo(26, -22); c.quadraticCurveTo(44, -18, 50, -12); c.lineTo(26, -8); c.lineTo(14, -4); c.lineTo(14, 8); c.lineTo(24, 14); c.lineTo(24, 22); c.lineTo(-24, 22); c.lineTo(-24, 14); c.lineTo(-14, 8); c.lineTo(-14, -4); c.lineTo(-34, -8); c.closePath(); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(-32, -21, 58, 3); c.fillStyle = 'rgba(255,255,255,.7)'; c.font = 'bold 9px sans-serif'; c.textAlign = 'center'; c.fillText('10 TON', 0, 17); c.restore(); } });
  W('anvil_hammer', { n: 'Anvil Hammer', ...HAM(64, 12), L: 84, m: 6, xg: 9, com: 60, fam: 'steel', vc: [150, 160, 170], vc2: [255, 255, 255],
    desc: 'A joke weapon with a tiny anvil for a head. Every blow calls a huge cartoon anvil down out of the sky onto the target: CLANG!', cd: 1.1,
    draw(c) { rect(c, 0, 66, 1.4, vg(c, -1.4, 1.4, ['#a08050', '#745a34', '#3a2a16']), 0.6); grip(c, 0, 20, 1.5, '#222', '#ffd84a'); const g = vg(c, -9, 8, ['#9aa4ae', '#555c64', '#2a2e34']); c.fillStyle = g; c.strokeStyle = '#0c0e10'; c.lineWidth = 0.4; c.beginPath(); c.moveTo(62, -8); c.lineTo(80, -8); c.quadraticCurveTo(88, -6.5, 92, -4); c.lineTo(80, -2.5); c.lineTo(76, -1.5); c.lineTo(76, 2.5); c.lineTo(80, 4.6); c.lineTo(80, 8); c.lineTo(62, 8); c.lineTo(62, 4.6); c.lineTo(66, 2.5); c.lineTo(66, -1.5); c.lineTo(62, -2.5); c.closePath(); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(63, -7.6, 15, 1); },
    fx(h) { const bd = BCUR; if (ANV.some((a) => !a.hit)) return; const x = withBody(bd, () => P[SEG.chest.a].x), fy = floorOf(bd), ty = withBody(bd, () => P[SEG.head.a].y) - 20; ANV.push({ bd, x: h.x, y: ty - 420, ty, fy, vy: 0, age: 0, hit: 0, w: h.w }); E.say(h, 'look up', 0.9); } });

  // 35. FISHING ROD (joke): the hook lodges in the flesh and the line reels the part in.
  const HOOK = [];
  STEPS.push((dt) => { for (let i = HOOK.length - 1; i >= 0; i--) { const q = HOOK[i]; q.age += dt; const inst = MW.find((e) => e && REG[e.id] && REG[e.id].key === 'fishing_rod'); if (q.seg.gone || !inst || q.age > 1.6) { if (q.age > 1.6 && !q.seg.gone) { const p = wpos(q.bd, q.seg, q.s, q.wd), h = fake(q.bd, q.seg, q.s, q.wd, p.x, p.y, q.w); withBody(q.bd, () => { busy = true; try { E.punctures(h, 2); E.pain(h, 10); } finally { busy = false; } }); puff(p.x, p.y, [[200, 10, 30]], 8, 120, 0.6, 1.2, 200, false); } HOOK.splice(i, 1); continue; } const tip = mwPt(inst, 108, 0), k = Math.min(1, q.age / 0.4) * 5 * dt;
    withBody(q.bd, () => { for (const idx of [q.seg.a, q.seg.b]) { const pt = P[idx]; pt.x += (tip.x - pt.x) * k; pt.y += (tip.y - pt.y) * k; } }); } });
  DRAWS.push((c) => { for (const q of HOOK) { const inst = MW.find((e) => e && REG[e.id] && REG[e.id].key === 'fishing_rod'); if (!inst || q.seg.gone) continue; const tip = mwPt(inst, 108, 0), p = wpos(q.bd, q.seg, q.s, q.wd), taut = Math.min(1, q.age / 0.4), sag = 22 * (1 - taut) + 2; c.save(); c.strokeStyle = 'rgba(235,240,255,.9)'; c.lineWidth = 0.7; c.beginPath(); c.moveTo(tip.x, tip.y); c.quadraticCurveTo((tip.x + p.x) / 2, (tip.y + p.y) / 2 + sag, p.x, p.y); c.stroke(); c.strokeStyle = '#c8d0da'; c.lineWidth = 1.2; c.beginPath(); c.arc(p.x, p.y - 2, 2.6, 0.6, 5.2, true); c.moveTo(p.x, p.y - 4.8); c.lineTo(p.x, p.y - 9); c.stroke(); c.restore(); } });
  W('fishing_rod', { n: 'Fishing Rod', base: 'baton', L: 112, m: 0.9, xg: 14, com: 40, rodR: 0.8, mat: 'wood', fam: 'steel', vc: [120, 200, 255], vc2: [255, 255, 255], ext: 6,
    parts: [[0, 24, 0, 1.4, 'handle'], [26, 100, 0, 0.7, 'rod'], [108, 108, 0, 1.6, 'face']],
    desc: 'A joke weapon. A fishing rod: the hook lodges in the flesh and the line reels the struck part straight in, like a big catch', cd: 0.9,
    draw(c) { grip(c, 0, 24, 1.5, '#5a3a1a', '#d8b070'); disc(c, 14, 3.6, 3, '#aab0b6', '#333'); disc(c, 14, 3.6, 1.2, '#555'); line(c, 14, 3.6, 18, 6.4, '#333', 0.4); c.strokeStyle = '#2a8a5a'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(24, 0); c.quadraticCurveTo(70, -2, 108, -12); c.stroke(); c.strokeStyle = '#7adaa0'; c.lineWidth = 0.35; c.stroke(); for (const x of [40, 62, 84, 100]) disc(c, x, -1.2 - (x - 24) * 0.02, 0.8, null, '#ddd'); c.strokeStyle = 'rgba(235,240,255,.8)'; c.lineWidth = 0.25; c.beginPath(); c.moveTo(14, 3.6); c.lineTo(108, -12); c.quadraticCurveTo(110, -2, 108, 4); c.stroke(); c.strokeStyle = '#c8d0da'; c.lineWidth = 0.6; c.beginPath(); c.arc(108, 5.5, 1.8, 0.6, 5.2, true); c.stroke(); },
    fx(h) { const bd = BCUR; if (HOOK.some((q) => q.seg === h.seg)) return; HOOK.push({ bd, seg: h.seg, s: h.s, wd: h.wd, age: 0, w: h.w }); comic(h.x, h.y - 10, 'GOTCHA!', [140, 210, 255], 12); puff(h.x, h.y, [[140, 210, 255], [255, 255, 255]], 8, 100, 0.5, 1, 60); E.punctures(h, 1); E.say(h, 'hooked', 0.8); } });

  // 36. GIGA SHEARS: two giant blades close and snip the part clean in two.
  const SNIP = [];
  DRAWS.push((c, dt) => { for (let i = SNIP.length - 1; i >= 0; i--) { const q = SNIP[i]; q.age += dt; if (q.age > 0.9) { SNIP.splice(i, 1); continue; } const k = Math.min(1, q.age / 0.16), a = q.age > 0.5 ? (0.9 - q.age) / 0.4 : 1, open = (1 - k) * 0.9 + 0.04; c.save(); c.translate(q.x, q.y); c.rotate(q.ang); c.globalAlpha = a;
    for (const sg of [-1, 1]) { c.save(); c.rotate(sg * open); c.fillStyle = vg(c, -4, 4, ['#f4f8fc', '#9aa4ae', '#5a626a']); c.strokeStyle = '#1a1e22'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(-48, 0); c.lineTo(0, sg * -3.4); c.lineTo(46, 0); c.lineTo(0, sg * 1.2); c.closePath(); c.fill(); c.stroke(); c.restore(); } if (q.age > 0.13) { c.globalCompositeOperation = 'lighter'; c.fillStyle = rgba([255, 255, 255], 0.8 * (1 - (q.age - 0.13) / 0.2 < 0 ? 0 : 1 - (q.age - 0.13) / 0.2)); star(c, 0, 0, 4, 22, 6, 0.3); c.fill(); } c.restore(); if (q.age > 0.13 && q.age < 0.9) { c.save(); c.globalAlpha = a; c.font = 'bold 16px Impact, sans-serif'; c.textAlign = 'center'; c.lineWidth = 3; c.strokeStyle = '#222'; c.strokeText('SNIP!', q.x, q.y - 26 - (q.age - 0.13) * 20); c.fillStyle = '#fff'; c.fillText('SNIP!', q.x, q.y - 26 - (q.age - 0.13) * 20); c.restore(); } } });
  W('giga_shears', { n: 'Giga Shears', base: 'machete', kind: 'machete', L: 90, m: 2.6, xg: 8, com: 40, fam: 'steel', vc: [220, 230, 240], vc2: [255, 255, 255], ext: 8,
    parts: [[0, 26, 0, 1.6, 'handle'], [30, 84, -2.2, 0.9, 'edge'], [30, 84, 2.2, 0.9, 'edge'], [88, 88, 0, 0.5, 'tip']],
    desc: 'Giant tailor\'s shears. They close on the struck part with a loud SNIP and cut it clean in two', cd: 0.9,
    draw(c) { c.lineWidth = 2.6; c.strokeStyle = '#d82a4a'; for (const sg of [-1, 1]) { c.beginPath(); c.ellipse(8, sg * 4.6, 7, 3.4, 0, 0, 6.2832); c.stroke(); } c.strokeStyle = '#7a1428'; c.lineWidth = 0.4; for (const sg of [-1, 1]) { c.beginPath(); c.ellipse(8, sg * 4.6, 8.4, 4.6, 0, 0, 6.2832); c.stroke(); }
      for (const sg of [-1, 1]) { path(c, [[14, sg * 3.6], [30, sg * 2.4], [86, sg * 0.4], [90, 0], [86, sg * 2.4 * 0 + sg * 1.8], [30, sg * 3.6]], vg(c, -4, 4, ['#f4f8fc', '#9aa4ae', '#6a727a']), '#1a1e22', 0.3); } disc(c, 28, 0, 1.6, '#ddd', '#333'); disc(c, 28, 0, 0.6, '#333'); },
    fx(h) { const bd = BCUR, sg = h.seg; if (busy || sg.gone) return; const [dx, dy] = dirOf(h); SNIP.push({ x: h.x, y: h.y, ang: Math.atan2(dy, dx) + 1.57, age: 0 }); busy = true; try { if (LIMBK.includes(sg.kind)) withBody(bd, () => cutLimbAt(sg, h.s, [])); else { E.rip(h); E.pain(h, 28); E.bleed(h, 2); } } finally { busy = false; } hitstop(70); shakeBump(0.4); E.say(h, 'snipped', 0.8); } });

  // 37. SLAB CLEAVER: hit-stop. The world freezes on impact with manga speed lines, then everything releases at once.
  const MANGA = [];
  DRAWS.push((c, dt) => { for (let i = MANGA.length - 1; i >= 0; i--) { const q = MANGA[i]; q.age += dt; if (q.age > 1.2) { MANGA.splice(i, 1); continue; } const a = Math.max(0, 1 - q.age / 1.2); c.save(); c.globalAlpha = a; c.lineCap = 'butt'; for (let l = 0; l < 36; l++) { const an = l * 0.1745 + 0.05 * (l % 3), r0 = 22 + (l % 4) * 6 + q.age * 40, r1 = r0 + 70 + (l % 5) * 18; c.strokeStyle = l % 2 ? '#fff' : '#111'; c.lineWidth = 1.4 + (l % 3); c.beginPath(); c.moveTo(q.x + Math.cos(an) * r0, q.y + Math.sin(an) * r0); c.lineTo(q.x + Math.cos(an) * r1, q.y + Math.sin(an) * r1); c.stroke(); } c.globalAlpha = a * (q.age < 0.2 ? 0.9 : 0.2); c.fillStyle = '#fff'; star(c, q.x, q.y, 10, 34, 12, 0); c.fill(); c.restore(); } });
  W('slab_cleaver', { n: 'Slab Cleaver', base: 'katana', kind: 'katana', L: 126, m: 5.0, xg: 14, com: 44, fam: 'steel', vc: [200, 200, 215], vc2: [255, 255, 255], ext: 8,
    parts: [[0, 26, 0, 1.8, 'handle'], [28, 28, 0, 3, 'guard'], [30, 122, 3.4, 3.6, 'edge'], [126, 126, 0, 1, 'tip']],
    desc: 'An enormous slab of black iron, far too big to be a sword. On impact the world freezes with manga speed lines, then everything is released at once', cd: 1.1,
    draw(c) { grip(c, 0, 26, 1.8, '#18181c', '#666'); path(c, [[26, -4], [30, -4], [30, 4], [26, 4]], '#44444c'); path(c, [[30, -7.4], [114, -7.6], [126, -2], [126, 3], [114, 7.6], [30, 7.4]], vg(c, -7.6, 7.6, ['#6a6a78', '#2a2a32', '#16161a']), '#08080a', 0.4); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(32, -6.6, 80, 1.4); c.fillStyle = 'rgba(0,0,0,.5)'; for (const x of [44, 62, 80, 98]) { c.beginPath(); c.arc(x, 0, 1.6, 0, 6.2832); c.fill(); } c.strokeStyle = 'rgba(210,210,230,.7)'; c.lineWidth = 0.5; c.beginPath(); c.moveTo(32, 5.8); c.lineTo(120, 2.2); c.stroke(); },
    fx(h) { const bd = BCUR; if (MANGA.some((q) => q.age < 0.8)) return; MANGA.push({ x: h.x, y: h.y, age: 0 }); hitstop(260); shakeBump(0.9); const [dx, dy] = dirOf(h); setTimeout(() => { try { allImpulse(bd, dx, dy - 0.2, 220); ring(h.x, h.y, [255, 255, 255], 6, 90, 0.5, 3); flare(h.x, h.y, [255, 255, 255], 40); } catch (e) {} }, 270); E.bone(h, 70); E.pain(h, 20); E.say(h, 'frozen in time', 0.9); } });

  // 38. DICE MACE: rolls a die on every hit, and the face decides what happens.
  const DICE = [];
  const OUTS = ['IGNITE', 'FREEZE', 'SHOCK', 'BLAST', 'BLEED', 'JACKPOT'];
  STEPS.push((dt) => { for (let i = DICE.length - 1; i >= 0; i--) { const d = DICE[i]; d.age += dt; if (!d.did && d.age > 1.0) { d.did = 1; const f = d.face, h = fake(d.bd, d.seg, d.s, d.wd, d.x, d.y, d.w); busy = true; try { withBody(d.bd, () => { if (f === 0) E.ignite(h, 2); else if (f === 1) ef('freeze', h, 1); else if (f === 2) ef('zap', h, 1); else if (f === 3) { ef('blast', h, 1); impulse(d.seg, 0.5, 0, -1, 200); } else if (f === 4) { E.bleed(h, 3); E.punctures(h, 3); } else { E.sever(h, 0.7); E.pain(h, 20); for (let k = 0; k < 20; k++) PF.push({ x: d.x, y: d.y - 20, vx: rr(-160, 160), vy: rr(-260, -60), t: 0, life: 1.4, r: 2.2, col: [255, 215, 60], g: 520, add: true }); } }); } finally { busy = false; } ring(d.x, d.y - 28, [255, 230, 120], 4, 40, 0.5, 2); flare(d.x, d.y - 28, [255, 230, 120], 26); comic(d.x, d.y - 52, OUTS[f], [255, 230, 120], 14); } if (d.age > 2.2) DICE.splice(i, 1); } });
  DRAWS.push((c) => { for (const d of DICE) { const k = Math.min(1, d.age / 1.0), a = d.age > 1.8 ? (2.2 - d.age) / 0.4 : 1, y = d.y - 28 - 20 * Math.sin(Math.min(1, d.age / 1.0) * 3.14) , sh = k < 1 ? Math.abs(Math.cos(d.age * 18)) * 0.5 + 0.5 : 1, face = k < 1 ? ((d.age * 14) | 0) % 6 : d.face; c.save(); c.translate(d.x, y); c.rotate(k < 1 ? d.age * 9 : 0); c.scale(sh, 1); c.globalAlpha = a; c.shadowColor = k >= 1 ? '#ffd860' : 'rgba(0,0,0,.4)'; c.shadowBlur = k >= 1 ? 14 : 4; c.fillStyle = vg(c, -9, 9, ['#ffffff', '#e8e4dc', '#bdb7aa']); c.strokeStyle = '#4a4636'; c.lineWidth = 1; c.beginPath(); c.roundRect ? c.roundRect(-9, -9, 18, 18, 4) : c.rect(-9, -9, 18, 18); c.fill(); c.stroke(); c.shadowBlur = 0; c.fillStyle = face === 5 ? '#d82a2a' : '#222'; const pips = [[], [[0, 0]], [[-4, -4], [4, 4]], [[-4, -4], [0, 0], [4, 4]], [[-4, -4], [4, -4], [-4, 4], [4, 4]], [[-4, -4], [4, -4], [0, 0], [-4, 4], [4, 4]], [[-4, -5], [4, -5], [-4, 0], [4, 0], [-4, 5], [4, 5]]][face + 1]; for (const [px, py] of pips) { c.beginPath(); c.arc(px, py, 1.5, 0, 6.2832); c.fill(); } c.restore(); } });
  W('dice_mace', { n: 'Gambler\'s Dice Mace', base: 'bat', L: 68, m: 2.2, xg: 8, com: 44, fam: 'psych', vc: [255, 220, 90], vc2: [255, 255, 255], ext: 10, rodR: 1.5, mat: 'steel',
    parts: [[0, 12, 0, 1.4, 'handle'], [14, 54, 0, 1.5, 'rod'], [62, 62, 0, 6, 'face']],
    desc: 'A casino mace topped with a giant die. Every hit rolls it: ignite, freeze, shock, blast, deep bleeding, or a jackpot that coins the limb off', cd: 0.9,
    draw(c) { rect(c, 0, 56, 1.5, vg(c, -1.5, 1.5, ['#e8c850', '#a8841c', '#5a420a']), 0.6); grip(c, 0, 12, 1.6, '#7a0a1a', '#ffd84a'); c.shadowColor = '#ffd860'; c.shadowBlur = 6; c.fillStyle = vg(c, -7, 7, ['#fff', '#e8e4dc', '#b0aa9a']); c.strokeStyle = '#4a4636'; c.lineWidth = 0.45; c.beginPath(); c.roundRect ? c.roundRect(55, -7, 14, 14, 2.6) : c.rect(55, -7, 14, 14); c.fill(); c.stroke(); c.shadowBlur = 0; c.fillStyle = '#d82a2a'; for (const [x, y] of [[58, -4], [66, -4], [58, 0], [66, 0], [58, 4], [66, 4]]) { c.beginPath(); c.arc(x, y, 1.1, 0, 6.2832); c.fill(); } rect(c, 52, 55, 3.2, '#ffd84a', 0.6); },
    fx(h) { const bd = BCUR; if (DICE.some((d) => d.bd === bd && d.age < 1.2)) return; DICE.push({ bd, seg: h.seg, s: h.s, wd: h.wd, x: h.x, y: h.y, age: 0, face: (Math.random() * 6) | 0, w: h.w }); E.say(h, 'roll the dice', 0.8); } });

  // 39. HELL FORK: a column of hellfire erupts from the floor under the target.
  const PILL = [];
  STEPS.push((dt) => { for (let i = PILL.length - 1; i >= 0; i--) { const p = PILL[i]; p.age += dt; p.t -= dt; if (p.age > 0.35 && p.age < 1.75 && p.t <= 0) { p.t = 0.2; forBodies(() => { for (const sg of segs) { if (sg.gone) continue; const A = P[sg.a], B = P[sg.b], mx = (A.x + B.x) / 2; if (Math.abs(mx - p.x) < 26 && (A.y + B.y) / 2 > p.fy - 150) { const h = { seg: sg, s: sg.len / 2, wd: 0, x: mx, y: (A.y + B.y) / 2, dx: 0, dy: -1, sp: 300, e: 50, w: p.w }; busy = true; try { E.ignite(h, 0.8); E.pain(h, 5); impulse(sg, 0.5, 0, -1, 40); } finally { busy = false; } } } }); } if (p.age > 2.1) PILL.splice(i, 1); } });
  DRAWS.push((c) => { for (const p of PILL) { const up = Math.min(1, Math.max(0, (p.age - 0.3) / 0.22)), down = p.age > 1.6 ? Math.max(0, (2.1 - p.age) / 0.5) : 1, hgt = 150 * up * down, tel = p.age < 0.35; c.save(); if (tel) { c.fillStyle = 'rgba(255,60,10,' + (0.2 + 0.4 * p.age / 0.35) + ')'; c.beginPath(); c.ellipse(p.x, p.fy, 10 + 18 * p.age / 0.35, 3, 0, 0, 6.2832); c.fill(); c.strokeStyle = 'rgba(255,120,30,.8)'; c.lineWidth = 0.8; for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(p.x + k * 8, p.fy); c.lineTo(p.x + k * 9 + Math.sin(p.age * 30 + k) * 3, p.fy - 8 * p.age / 0.35); c.stroke(); } } else { c.globalCompositeOperation = 'lighter'; for (const [w, col] of [[30, [255, 40, 10]], [22, [255, 120, 20]], [13, [255, 210, 80]], [6, [255, 255, 220]]]) { c.fillStyle = rgba(col, 0.5 * down); c.beginPath(); c.moveTo(p.x - w, p.fy); for (let t = 0; t <= 1; t += 0.1) c.lineTo(p.x - w * (1 - t * 0.55) + Math.sin(p.age * 20 + t * 7) * 4 * t, p.fy - hgt * t); c.lineTo(p.x + Math.sin(p.age * 25) * 3, p.fy - hgt * 1.08); for (let t = 1; t >= 0; t -= 0.1) c.lineTo(p.x + w * (1 - t * 0.55) + Math.sin(p.age * 22 + t * 7 + 2) * 4 * t, p.fy - hgt * t); c.closePath(); c.fill(); } const g = c.createRadialGradient(p.x, p.fy, 0, p.x, p.fy, 50); g.addColorStop(0, 'rgba(255,120,30,.6)'); g.addColorStop(1, 'rgba(255,60,10,0)'); c.fillStyle = g; c.beginPath(); c.arc(p.x, p.fy, 50, 0, 6.2832); c.fill(); if (Math.random() < 0.6 && up > 0.5) PF.push({ x: p.x + rr(-20, 20), y: p.fy - rr(0, hgt), vx: rr(-30, 30), vy: rr(-120, -40), t: 0, life: 0.9, r: rr(0.8, 1.8), col: [255, 160, 50], g: -30, add: true }); } c.restore(); } });
  W('hell_fork', { n: 'Hell Fork', base: 'katana', kind: 'katana', L: 120, m: 1.6, xg: 20, com: 52, fam: 'fire', vc: [255, 70, 20], vc2: [255, 220, 120], ext: 10,
    parts: [[0, 74, 0, 1.3, 'handle'], [78, 112, -6, 0.7, 'edge'], [78, 118, 0, 0.9, 'edge'], [78, 112, 6, 0.7, 'edge'], [120, 120, 0, 0.5, 'tip']],
    desc: 'A devil\'s pitchfork of glowing coal. Each stab opens the floor: a column of hellfire erupts under the target and burns everything standing in it', cd: 0.7,
    draw(c) { rect(c, 0, 80, 1.3, vg(c, -1.3, 1.3, ['#6a2a1a', '#2e100a', '#120504']), 0.6); grip(c, 0, 26, 1.5, '#1a0804', '#c83a20'); for (let x = 30; x < 78; x += 6) rect(c, x, x + 1.4, 1.8, '#aa2a14', 0.4); glow(c, '#ff5a14', 14, () => { c.fillStyle = vg(c, -9, 9, ['#ffb030', '#ff4a14', '#7a1004']); c.strokeStyle = '#3a0802'; c.lineWidth = 0.3; for (const [y0, y1, x1] of [[-1, -6.4, 112], [0, 0, 120], [1, 6.4, 112]]) { c.beginPath(); c.moveTo(78, y0 - 1); c.lineTo(x1 - 8, y1 - 0.8); c.lineTo(x1, y1); c.lineTo(x1 - 8, y1 + 0.8); c.lineTo(78, y0 + 1); c.closePath(); c.fill(); c.stroke(); } path(c, [[74, -7.6], [80, -7.6], [84, -3], [84, 3], [80, 7.6], [74, 7.6]], '#c83a14', '#3a0802', 0.3); }); },
    fx(h) { const bd = BCUR; if (PILL.some((p) => p.age < 1.2)) return; const fy = floorOf(bd); PILL.push({ bd, x: h.x, fy, age: 0, t: 0, w: h.w }); E.ignite(h, 1); comic(h.x, fy - 20, 'HELL!', [255, 100, 30], 14); E.say(h, 'the floor opens', 0.9); } });

  // 40. MEGA SWATTER (joke): the victim is slapped flat against the wall and leaves a bug-splat decal.
  const SPLAT = [];
  DRAWS.push((c, dt) => { for (let i = SPLAT.length - 1; i >= 0; i--) { const q = SPLAT[i]; q.age += dt; if (q.age > 9) { SPLAT.splice(i, 1); continue; } const k = Math.min(1, q.age * 8), a = q.age > 7.5 ? (9 - q.age) / 1.5 : 1; c.save(); c.translate(q.x, q.y); c.globalAlpha = a; c.fillStyle = '#9ab820'; c.strokeStyle = '#4a5a08'; c.lineWidth = 0.6; c.beginPath(); for (let j = 0; j < 14; j++) { const an = j * 0.4488, r = (j % 2 ? 8 : 15) * k * (0.8 + 0.4 * ((j * 7) % 5) / 5); j ? c.lineTo(Math.cos(an) * r, Math.sin(an) * r * 0.85) : c.moveTo(Math.cos(an) * r, Math.sin(an) * r * 0.85); } c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#5a7a10'; c.beginPath(); c.ellipse(0, 0, 5 * k, 4 * k, 0, 0, 6.2832); c.fill(); for (const [dx, dy] of q.legs) { c.strokeStyle = '#2a2a10'; c.lineWidth = 0.7; c.beginPath(); c.moveTo(0, 0); c.lineTo(dx * k, dy * k); c.lineTo(dx * k * 1.3, dy * k * 0.9 + 3); c.stroke(); } for (const dd of q.drops) { c.fillStyle = '#9ab820'; c.fillRect(dd[0] * k, dd[1] * k, 1.4, Math.min(14, (q.age - 0.3) * dd[2])); } c.restore(); } });
  W('mega_swatter', { n: 'Mega Swatter', base: 'bat', L: 78, m: 1.1, xg: 8, com: 44, fam: 'toxin', vc: [180, 220, 40], vc2: [255, 255, 200], ext: 15, rodR: 1.2, mat: 'wood',
    parts: [[0, 14, 0, 1.3, 'handle'], [16, 44, 0, 1.2, 'rod'], [60, 60, 0, 13, 'face']],
    desc: 'A giant fly swatter. The victim is slapped flat with a flat smack and leaves a green bug splat with twitching legs dripping down the wall', cd: 0.5,
    draw(c) { grip(c, 0, 16, 1.4, '#d82a2a', '#ffb0b0'); rect(c, 15, 46, 1.2, '#e8d8b8', 0.5); c.fillStyle = '#d82a2a'; c.strokeStyle = '#5a0808'; c.lineWidth = 0.5; c.beginPath(); c.roundRect ? c.roundRect(44, -14, 34, 28, 5) : c.rect(44, -14, 34, 28); c.fill(); c.stroke(); c.fillStyle = 'rgba(20,30,40,.55)'; c.beginPath(); c.roundRect ? c.roundRect(47, -11, 28, 22, 3) : c.rect(47, -11, 28, 22); c.fill(); c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 0.25; for (let x = 49; x < 75; x += 3) { c.beginPath(); c.moveTo(x, -11); c.lineTo(x, 11); c.stroke(); } for (let y = -9; y < 11; y += 3) { c.beginPath(); c.moveTo(47, y); c.lineTo(75, y); c.stroke(); } c.fillStyle = 'rgba(160,190,30,.8)'; c.beginPath(); c.arc(62, 2, 1.8, 0, 6.2832); c.fill(); },
    fx(h) { const bd = BCUR, [dx, dy] = dirOf(h); allImpulse(bd, dx, dy * 0.3, 160); const e = ends(bd, h.seg); SPLAT.push({ x: h.x, y: h.y, age: 0, legs: Array.from({ length: 6 }, (_, i) => [Math.cos(i * 1.05) * rr(10, 16), Math.sin(i * 1.05) * rr(8, 13)]), drops: Array.from({ length: 4 }, () => [rr(-10, 10), rr(0, 6), rr(8, 14)]) }); comic(h.x, h.y - 14, 'SMACK!', [200, 230, 60], 14); ring(h.x, h.y, [220, 240, 120], 3, 26, 0.3); hitstop(80); E.bruise ? ef('bruise', h, 1) : 0; E.pain(h, 10); E.say(h, 'swatted', 0.8); } });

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
  for (const w of LIST) { const f = w.fx; w.fx = function (h) { try { return f.call(this, h); } catch (er) { err(w.key + ': ' + er); } }; }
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
      for (let i = PF.length - 1; i >= 0; i--) { const p = PF[i]; p.t += dt; if (p.t > p.life) { PF.splice(i, 1); continue; } p.vy += (p.g || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - 1.2 * dt; if (p.fy != null && p.y > p.fy) { p.y = p.fy; p.vy *= -0.45; p.vx *= 0.7; } if (p.flut) p.x += Math.sin(p.t * 9 + p.ph) * 40 * dt; if (p.fea) { p.x += Math.sin(p.t * 5 + p.ph) * 30 * dt; p.vy = Math.min(p.vy, 30); } }
      for (let i = RG.length - 1; i >= 0; i--) { RG[i].t += dt; if (RG[i].t > RG[i].life) RG.splice(i, 1); }
      for (let i = FL.length - 1; i >= 0; i--) { FL[i].t += dt; if (FL[i].t > FL[i].life) FL.splice(i, 1); }
      const c = ctx; c.save();
      for (const f of DRAWS) f(c, dt);
      c.globalCompositeOperation = 'lighter';
      for (const q of RG) { const k = q.t / q.life, rad = q.r0 + (q.r1 - q.r0) * (1 - Math.pow(1 - k, 2)); c.strokeStyle = rgba(q.col, (1 - k) * 0.8); c.lineWidth = q.w * (1 - k) + 0.3; c.beginPath(); c.arc(q.x, q.y, rad, 0, 6.2832); c.stroke(); }
      for (const f of FL) { const k = f.t / f.life, rad = f.r * (0.5 + k), g = c.createRadialGradient(f.x, f.y, 0, f.x, f.y, rad); g.addColorStop(0, rgba([255, 255, 255], 0.85 * (1 - k))); g.addColorStop(0.4, rgba(f.col, 0.5 * (1 - k))); g.addColorStop(1, rgba(f.col, 0)); c.fillStyle = g; c.beginPath(); c.arc(f.x, f.y, rad, 0, 6.2832); c.fill(); }
      for (const p of PF) { const a = Math.max(0, 1 - p.t / p.life); if (p.s) { c.globalCompositeOperation = 'source-over'; c.textAlign = 'center'; if (p.bold) { c.font = 'bold ' + p.r + 'px Impact, sans-serif'; c.lineWidth = 3; c.strokeStyle = rgba([30, 10, 10], a); c.strokeText(p.s, p.x, p.y); } else c.font = 'bold ' + p.r + 'px sans-serif'; c.fillStyle = rgba(p.col, a); c.fillText(p.s, p.x, p.y); c.globalCompositeOperation = 'lighter'; continue; } if (p.sq) { c.globalCompositeOperation = 'source-over'; c.fillStyle = rgba(p.col, a); c.save(); c.translate(p.x, p.y); c.rotate(p.t * 6 + (p.ph || 0)); c.fillRect(-p.r, -p.r * (p.flut ? 0.5 : 1), 2 * p.r, 2 * p.r * (p.flut ? 0.5 : 1)); c.restore(); continue; } if (p.fea) { c.globalCompositeOperation = 'source-over'; c.fillStyle = rgba(p.col, a); c.beginPath(); c.ellipse(p.x, p.y, p.r * 2, p.r * 0.7, p.t * 3 + p.ph, 0, 6.2832); c.fill(); continue; } if (p.star) { c.globalCompositeOperation = 'source-over'; c.fillStyle = rgba(p.col, a); star(c, p.x, p.y, p.r * 0.5, p.r * 1.5, 5, p.t * 4); c.fill(); continue; } c.globalCompositeOperation = p.add === false ? 'source-over' : 'lighter'; c.fillStyle = rgba(p.col, a * (p.a || 0.9)); c.beginPath(); c.arc(p.x, p.y, p.r, 0, 6.2832); c.fill(); }
      c.restore();
    } catch (er) { fails++; err(er); }
    return r;
  };
  window.BL_MELEE2 = { CHIM, SLAM, HRT, GRIND, POO, GAS, ANV, HOOK, SNIP, DICE, PILL, SPLAT, LAUGH, crescent, INK, VINE, TOLL, NAILS, PRY, PIN, LB, WISP, MAG, THR, LIST, REG: BYN, PF, CAUT, CRES, ECHO, ZIP, BLOAT, RES, RIFT, AGE, STEPS, DRAWS };
})();
});
