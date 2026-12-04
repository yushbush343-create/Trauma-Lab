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
  window.BL_MELEE2 = { crescent, INK, VINE, TOLL, NAILS, PRY, PIN, LB, WISP, MAG, THR, LIST, REG: BYN, PF, CAUT, CRES, ECHO, ZIP, BLOAT, RES, RIFT, AGE, STEPS, DRAWS };
})();
});
