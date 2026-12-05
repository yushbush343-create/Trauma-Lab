// Bloody Lab gun pack: part of the game itself (injected into index.html by tools/build_guns.py).
// Every gun has its own projectile behaviour and its own wound effect. Runs once the game has booted.
addEventListener('load', function go(n) { n = +n || 0; if ((!window.__lab || !window.BL_MELEE) && n < 400) return void setTimeout(go, 100, n + 1);
(function () {
  'use strict';
  const TAG = 'Bloody Lab';
  const err = (e) => { try { AndroidMods.toast('Gun pack: ' + e); } catch (_) {} console.error(e); };
  let fails = 0;
  const E = (window.BL_MELEE && window.BL_MELEE.E) || {};
  const LIST = [];
  const REG = {};
  const PR = [], PF = [], ARC = [], WELL = [], BEAM = [], DRAWS = [];
  const rgba = (c, a) => 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')';
  const zOf = (seg) => (seg.side === 'far' ? -0.85 : 0.85);

  // ---------- art (muzzle at x = 0, gun extends to -x; same vector format as the game's own ART table) ----------
  const P_ = (...q) => { let s = ''; for (let i = 0; i < q.length; i += 2) s += (i ? 'L' : 'M') + q[i] + ',' + q[i + 1]; return s + 'Z'; };
  const R_ = (x, y, w, h) => P_(x, y, x + w, y, x + w, y + h, x, y + h);
  const C_ = (x, y, r) => `M${x - r},${y}a${r},${r} 0 1 0 ${2 * r},0a${r},${r} 0 1 0 ${-2 * r},0Z`;
  const tg_ = (x0, x1, y, r) => ['#1d2126', `M${x0},${y}L${x0},${y + 0.5 * r}C${x0},${y + 1.15 * r} ${x1 - 1.5},${y + 1.2 * r} ${x1},${y + 0.9 * r}L${x1},${y}`, 0.45];
  function art(o) {
    const n = o.len || 26, B = o.body || '#2c3137', A = o.acc || '#ff5a46', M = o.mid || '#5d646d', Gp = o.grip || '#6a5648';
    const L = [], OUT = 'rgba(0,0,0,.7)';
    const part = (fill, path) => { L.push([fill, path]); L.push([OUT, path, 0.38]); };
    const long = o.kind === 'rifle' || o.kind === 'cannon', h = o.kind === 'cannon' ? 4.6 : long ? 3 : 2.3;
    if (o.kind === 'rifle') part(Gp, P_(-n, -h + 0.4, -n - 15, -1.6, -n - 15, 7.6, -n, h));
    if (long) {
      part(Gp, P_(-n * 0.56, h, -n * 0.56 - 4.5, h, -n * 0.56 - 7.2, h + 11.4, -n * 0.56 - 2, h + 11.8));
      part(M, R_(-n * 0.34, h, n * 0.2, 7.5));
      part(B, R_(-n, -h, n, 2 * h));
      part(M, R_(-n * 0.3, -h - 1.4, n * 0.26, 1.4)); // top rail
      part(M, R_(-4.5, -h - 0.9, 4.5, 2 * h + 1.8)); // muzzle device
    } else if (o.kind === 'revolver') {
      part(Gp, P_(-n * 0.8, 2.2, -n * 0.8 - 4.6, 2.2, -n * 0.8 - 8.4, 12.8, -n * 0.8 - 3, 13.4));
      part(B, P_(0, -2.4, -n, -2.4, -n, 2.4, -3, 2.4));
      part(M, R_(-n * 0.62, -3.8, n * 0.27, 7.6));
    } else {
      part(Gp, P_(-n * 0.5, 2.1, -n * 0.5 - 4.8, 2.1, -n * 0.5 - 8.8, 12.6, -n * 0.5 - 3.4, 13.2));
      part(B, P_(0, -2.5, -n, -2.5, -n, 2.2, -1.5, 2.2));
      part(M, R_(-n * 0.1, -3.2, 2.4, 1.1)); part(M, R_(-n + 1.5, -3.2, 2, 1.1)); // sights
    }
    L.push([A, R_(long ? -n * 0.9 : -n * 0.78, -0.4, long ? n * 0.55 : n * 0.5, 0.9)]); // glow strip
    L.push(['rgba(255,255,255,.22)', R_(-n + 2, -h + 0.25, n - 4, 0.5)]);
    for (const x of o.extra || []) { const q = x(n); L.push(q); }
    L.push(tg_(-n * 0.5, -n * 0.34, long ? h + 0.4 : 2.1, 2.7));
    return { vb: [-(n + (o.kind === 'rifle' ? 17 : 12)), -12, n + (o.kind === 'rifle' ? 19 : 14), 28], L };
  }
  
  // ---------- particles ----------
  function puff(x, y, col, cnt, spd, life, r, g) {
    for (let i = 0; i < cnt; i++) {
      const a = Math.random() * 6.2832, s = spd * (0.3 + Math.random());
      PF.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0, life: life * (0.6 + Math.random() * 0.7), r: r * (0.6 + Math.random() * 0.8), col, g: g || 0 });
    }
    if (PF.length > 700) PF.splice(0, PF.length - 700);
  }
  const spark = (x, y, col, n) => puff(x, y, col, n || 8, 260, 0.35, 1.3, 400);
  const flare = (x, y, col, r) => PF.push({ x, y, vx: 0, vy: 0, t: 0, life: 0.22, r, col, g: 0, big: 1 });

  // ---------- world helpers ----------
  const bodiesNow = () => { const o = []; forBodies((b) => { if (!b.caged) o.push(b); }); return o; };
  function segPos(bd, seg, f) { return withBody(bd, () => { const a = P[seg.a], b = P[seg.b]; return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f }; }); }
  // nearest body part (any body) to a point; skip = Set of segments to ignore
  function nearSeg(x, y, maxD, skip) {
    let best = null, bd = maxD;
    for (const b of bodiesNow()) withBody(b, () => {
      for (const sg of segs) {
        if (sg.gone || (skip && skip.has(sg))) continue;
        const a = P[sg.a], c = P[sg.b], mx = (a.x + c.x) / 2, my = (a.y + c.y) / 2, d = Math.hypot(mx - x, my - y);
        if (d < bd) { bd = d; best = { bd: b, seg: sg, x: mx, y: my, d }; }
      }
    });
    return best;
  }
  const chestOf = (b) => withBody(b, () => { const c = P[SEG.chest.a]; return { x: c.x, y: c.y }; });
  const hitRec = (g, bd, seg, x, y, ux, uy, sp, e) => withBody(bd, () => { const l = toLocal(seg, x, y); return { w: g, seg, bd, s: l.s, wd: l.w, x, y, kind: g.id, sp: sp || 0, e: e || 0, dx: ux, dy: uy }; });
  const inBody = (bd, f) => withBody(bd, () => { try { return f(); } catch (er) { if (fails++ < 4) err(er); } });
  const fr0 = fireRaw; // the game's own ballistic fire, for the kinetic part of a hit
  function kinetic(g, x, y, ux, uy, mul) {
    const w = WEAP[g.id]; if (!w || !(g.E > 0)) return;
    const e0 = w.E; w.E = g.E * (mul || 1);
    try { fr0(g.id, x - ux * 2, y - uy * 2, ux, uy, true); } finally { w.E = e0; }
  }

  // ---------- projectiles ----------
  function spawn(g, x, y, ang, o) {
    const d = g.proj || {}, sp = (o && o.spd) || d.spd || 2500;
    const p = Object.assign({ g, x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, t: 0, life: d.life || 2, r: d.r || 2.2, grav: d.grav || 0, col: g.col, bounce: d.bounce || 0, pierce: d.pierce || 0, tr: [], skip: new Set(), st: {}, ox: x, oy: y }, o || {});
    PR.push(p); if (PR.length > 160) PR.shift();
    return p;
  }
  function endProj(p, why) { if (p.dead) return; p.dead = true; try { if (p.g.proj && p.g.proj.end) p.g.proj.end(p, why); } catch (er) { if (fails++ < 4) err(er); } }
  function impact(p, hit, ux, uy, dist) {
    const g = p.g, x = p.x + ux * dist, y = p.y + uy * dist, sp = Math.hypot(p.vx, p.vy);
    const h = hitRec(g, hit.bd, hit.seg, x, y, ux, uy, sp, g.E || 0);
    p.x = x; p.y = y;
    if (g.E > 0 && !p.noKin) { try { kinetic(g, x, y, ux, uy, p.kmul); } catch (er) { if (fails++ < 4) err(er); } }
    let r;
    inBody(hit.bd, () => { if (g.hit) r = g.hit(h, p); });
    spark(x, y, p.col || g.col, 6);
    return r;
  }
  function stepProj(p, dt) {
    const g = p.g, d = g.proj || {};
    p.t += dt;
    if (p.t > p.life) return endProj(p, 'life');
    if (d.update && d.update(p, dt) === true) { trail(p); return; } // custom motion
    const sp = Math.hypot(p.vx, p.vy), steps = Math.min(14, Math.max(1, Math.ceil((sp * dt) / 18))), sdt = dt / steps;
    for (let k = 0; k < steps && !p.dead; k++) {
      p.vy += p.grav * sdt;
      const dx = p.vx * sdt, dy = p.vy * sdt, len = Math.hypot(dx, dy); if (len < 1e-6) break;
      const ux = dx / len, uy = dy / len;
      if (!p.noBody) {
        let first = null;
        for (const h of traceAll(p.x, p.y, ux, uy, len)) if (!p.skip.has(h.seg)) { first = h; break; }
        if (first) {
          const r = impact(p, first, ux, uy, first.tin);
          if (r === 'stick') { p.stuck = { bd: first.bd, seg: first.seg, s: p.hs, wd: p.hw }; const l = withBody(first.bd, () => toLocal(first.seg, p.x, p.y)); p.stuck.s = l.s; p.stuck.wd = l.w; p.vx = p.vy = 0; return; }
          if (p.pierce > 0) { p.skip.add(first.seg); p.pierce--; p.x += ux * (first.tin + 0.5); p.y += uy * (first.tin + 0.5); continue; }
          return endProj(p, 'hit');
        }
      }
      const rl = rayRoomLen(p.x, p.y, ux, uy, len);
      if (rl < len - 1e-4) {
        p.x += ux * rl; p.y += uy * rl;
        let nx = 0, ny = 0;
        if (p.x >= ROOM - 0.6) nx = -1; else if (p.x <= -ROOM + 0.6) nx = 1;
        if (p.y >= -0.6) ny = -1; else if (p.y <= TOP + 0.6) ny = 1;
        if (!nx && !ny) ny = -1;
        spark(p.x, p.y, p.col || g.col, 5);
        if (p.bounce > 0) {
          p.bounce--; const dot = p.vx * nx + p.vy * ny; p.vx -= 2 * dot * nx; p.vy -= 2 * dot * ny; p.x += nx * 0.8; p.y += ny * 0.8;
          if (d.bounced) d.bounced(p, nx, ny);
          continue;
        }
        if (d.wall) d.wall(p, nx, ny);
        return endProj(p, 'wall');
      }
      p.x += dx; p.y += dy;
    }
    trail(p);
  }
  function trail(p) { p.tr.push([p.x, p.y]); if (p.tr.length > (p.g.proj && p.g.proj.trail || 9)) p.tr.shift(); }
  function drawProj(c, p) {
    const g = p.g; if (g.proj && g.proj.draw) return g.proj.draw(c, p);
    const col = p.col || g.col, tr = p.tr;
    c.lineCap = 'round';
    for (let i = 1; i < tr.length; i++) { const a = i / tr.length; c.strokeStyle = rgba(col, a * 0.5); c.lineWidth = p.r * 1.9 * a; c.beginPath(); c.moveTo(tr[i - 1][0], tr[i - 1][1]); c.lineTo(tr[i][0], tr[i][1]); c.stroke(); }
    c.fillStyle = rgba(col, 0.28); c.beginPath(); c.arc(p.x, p.y, p.r * 2.6, 0, 6.2832); c.fill();
    c.fillStyle = rgba(col, 0.9); c.beginPath(); c.arc(p.x, p.y, p.r * 1.1, 0, 6.2832); c.fill();
    c.fillStyle = 'rgba(255,255,255,.95)'; c.beginPath(); c.arc(p.x, p.y, p.r * 0.55, 0, 6.2832); c.fill();
  }

  // ---------- firing ----------
  function fireGun(g, x, y, dx, dy, quiet) {
    const a = Math.atan2(dy, dx);
    if (g.shot) g.shot(g, x, y, a); else for (let i = 0; i < (g.pellets || 1); i++) spawn(g, x + Math.cos(a) * 3, y + Math.sin(a) * 3, a + (Math.random() * 2 - 1) * (g.spread || 0.008));
    if (!quiet) {
      if (V && !V.dead && !FIREBY) { V.fear = Math.min(1, V.fear + 0.3); V.thx = x; V.thy = y; }
      SHOTAT = { x, y, t: T };
      FX.push({ k: 'gun', x, y, a, kind: g.id, t: 0, life: 0.55 });
      flare(x + Math.cos(a) * 5, y + Math.sin(a) * 5, g.col, 7);
      emitSound(g.snd || 'laser', 1, g.E || 500);
    }
    return [];
  }

  // ---------- per-frame step and draw ----------
  const STEPS = [];
  function stepAll(dt) {
    for (const f of STEPS) { try { f(dt); } catch (er) { if (fails++ < 4) err(er); } }
    if (dt <= 0) return;
    for (let i = PR.length - 1; i >= 0; i--) { try { stepProj(PR[i], dt); } catch (er) { if (fails++ < 4) err(er); PR[i].dead = true; } if (PR[i].dead) PR.splice(i, 1); }
    for (let i = WELL.length - 1; i >= 0; i--) { const w = WELL[i]; w.t += dt; try { stepWell(w, dt); } catch (er) { if (fails++ < 4) err(er); w.t = 99; } if (w.t > w.life) WELL.splice(i, 1); }
    for (let i = PF.length - 1; i >= 0; i--) { const q = PF[i]; q.t += dt; q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.t > q.life) PF.splice(i, 1); }
    for (let i = ARC.length - 1; i >= 0; i--) { ARC[i].t += dt; if (ARC[i].t > ARC[i].life) ARC.splice(i, 1); }
    for (let i = BEAM.length - 1; i >= 0; i--) { BEAM[i].t += dt; if (BEAM[i].t > BEAM[i].life) BEAM.splice(i, 1); }
  }
  function drawAll(c) {
    c.save(); c.globalCompositeOperation = 'lighter';
    for (const b of BEAM) { const a = 1 - b.t / b.life; c.lineCap = 'round'; c.strokeStyle = rgba(b.col, 0.25 * a); c.lineWidth = b.w * 5; c.beginPath(); c.moveTo(b.x1, b.y1); c.lineTo(b.x2, b.y2); c.stroke(); c.strokeStyle = rgba(b.col, 0.9 * a); c.lineWidth = b.w * 1.6; c.stroke(); c.strokeStyle = 'rgba(255,255,255,' + a + ')'; c.lineWidth = b.w * 0.6; c.stroke(); }
    for (const r of ARC) { const a = 1 - r.t / r.life; c.lineJoin = 'round'; for (const [w, al, col] of [[3.4, 0.28, r.col], [1.1, 1, [255, 255, 255]]]) { c.strokeStyle = rgba(col, al * a); c.lineWidth = w; c.beginPath(); r.pts.forEach((q, i) => (i ? c.lineTo(q[0] + (Math.random() - 0.5) * 1.2, q[1] + (Math.random() - 0.5) * 1.2) : c.moveTo(q[0], q[1]))); c.stroke(); } }
    for (const f of DRAWS) { try { f(c); } catch (er) { if (fails++ < 4) err(er); } }
    for (const w of WELL) drawWell(c, w);
    for (const p of PR) { try { drawProj(c, p); } catch (er) { if (fails++ < 4) err(er); } }
    for (const q of PF) { const a = 1 - q.t / q.life; c.fillStyle = rgba(q.col, (q.big ? 0.5 : 0.85) * a); c.beginPath(); c.arc(q.x, q.y, q.r * (q.big ? 1 + 2 * (1 - a) : 0.6 + 0.4 * a), 0, 6.2832); c.fill(); }
    c.restore();
  }

  // ---------- gravity well ----------
  function makeWell(x, y, o) { WELL.push(Object.assign({ x, y, t: 0, life: 2.6, R: 170, f: 16, col: [150, 90, 255] }, o || {})); flare(x, y, [170, 120, 255], 14); }
  function stepWell(w, dt) {
    forBodies((b) => {
      if (b.caged) return;
      for (const sg of segs) {
        if (sg.gone) continue;
        const a = P[sg.a], c = P[sg.b], mx = (a.x + c.x) / 2, my = (a.y + c.y) / 2, d = Math.hypot(w.x - mx, w.y - my);
        if (d > w.R || d < 2) continue;
        impulse(sg, 0.5, (w.x - mx) / d, (w.y - my) / d, w.f * (1 - d / w.R) * (dt * 60));
      }
    });
    for (const o of PROPS) { const dx = w.x - o.x, dy = w.y - o.y, d = Math.hypot(dx, dy); if (d < w.R && d > 2) { const k = (1 - d / w.R) * 1400 * dt; o.vx += (dx / d) * k; o.vy += (dy / d) * k; } }
    if (Math.random() < 0.9) { const a = Math.random() * 6.2832, r = w.R * (0.5 + Math.random() * 0.5); PF.push({ x: w.x + Math.cos(a) * r, y: w.y + Math.sin(a) * r, vx: (-Math.cos(a) * r) * 2.2 + Math.sin(a) * 90, vy: (-Math.sin(a) * r) * 2.2 - Math.cos(a) * 90, t: 0, life: 0.5, r: 1.3, col: w.col, g: 0 }); }
    if (w.t + dt > w.life) { puff(w.x, w.y, w.col, 22, 320, 0.5, 2, 0); flare(w.x, w.y, [255, 255, 255], 12); if (w.collapse) { explode(w.x, w.y, 0.9); puff(w.x, w.y, w.col, 40, 480, 0.8, 2.4, 0); } }
  }
  function drawWell(c, w) {
    const k = Math.min(1, w.t * 4, (w.life - w.t) * 3), r = 9 * k;
    const g = c.createRadialGradient(w.x, w.y, 0, w.x, w.y, r * 3.4);
    g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.4, 'rgba(20,0,40,.9)'); g.addColorStop(1, rgba(w.col, 0));
    c.fillStyle = g; c.beginPath(); c.arc(w.x, w.y, r * 3.4, 0, 6.2832); c.fill();
    c.strokeStyle = rgba(w.col, 0.8 * k); c.lineWidth = 1.2; c.beginPath(); c.ellipse(w.x, w.y, r * 2, r * 0.7, w.t * 3, 0, 6.2832); c.stroke();
    c.strokeStyle = rgba([255, 255, 255], 0.5 * k); c.lineWidth = 0.6; c.beginPath(); c.ellipse(w.x, w.y, r * 1.5, r * 0.5, -w.t * 4, 0, 6.2832); c.stroke();
  }

  // ---------- the guns ----------
  // proj: spd (units/s), life (s), r, grav, bounce, pierce, update(p,dt) custom motion (return true if it moved itself),
  //       wall(p), end(p), bounced(p), draw(c,p).  hit(h,p) runs inside the victim's body; return 'stick' to lodge.
  const live = (p) => withBody(p.stuck.bd, () => toWorld(p.stuck.seg, p.stuck.s, p.stuck.wd));
  function jag(x1, y1, x2, y2) { // lightning polyline
    const pts = [[x1, y1]], n = Math.max(3, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 9)), nx = -(y2 - y1), ny = x2 - x1, l = Math.hypot(nx, ny) || 1;
    for (let i = 1; i < n; i++) { const f = i / n, o = (Math.random() - 0.5) * 9; pts.push([x1 + (x2 - x1) * f + (nx / l) * o, y1 + (y2 - y1) * f + (ny / l) * o]); }
    pts.push([x2, y2]); return pts;
  }
  const near = (x, y, R) => { let best = null, bd = R; for (const b of bodiesNow()) { if (withBody(b, () => V && V.dead && false)) continue; const c = chestOf(b), d = Math.hypot(c.x - x, c.y - y); if (d < bd) { bd = d; best = { bd: b, x: c.x, y: c.y }; } } return best; };

  LIST.push(
    {
      id: 'cinder_pistol', n: 'Cinder Pistol', fam: 'Elemental', col: [255, 140, 40], snd: 'laser', E: 120, m: 0.003, grav: 0,
      desc: 'Fires a slow fireball. It sears the wound and sets the flesh alight, then keeps burning',
      art: { kind: 'pistol', len: 27, body: '#3a2a22', acc: '#ff8a2a', extra: [() => ['#ff8a2a', C_(-1.5, 0, 1.6)], () => ['rgba(255,170,60,.45)', C_(-1.5, 0, 3.2)], (n) => ['#241a15', R_(-n * 0.8, -3.4, n * 0.22, 1.3)]] },
      proj: { spd: 1500, life: 1.8, r: 3, grav: 60, trail: 12 },
      hit(h, p) { E.ignite(h, 1.3); E.pain(h, 12); E.say(h, 'the fireball sears and ignites the flesh', 1.2); puff(h.x, h.y, [255, 120, 30], 16, 200, 0.7, 2.2, -120); flare(h.x, h.y, [255, 190, 90], 9); },
    },
    {
      id: 'voltaic_revolver', n: 'Voltaic Revolver', fam: 'Elemental', col: [120, 190, 255], snd: 'laser', E: 60, m: 0.002,
      desc: 'A bolt of lightning. After hitting it arcs on to the three nearest body parts, stunning each',
      art: { kind: 'revolver', len: 30, body: '#2b3340', acc: '#6fd0ff', extra: [(n) => ['#6fd0ff', C_(-n * 0.49, 0, 1.5)], (n) => ['rgba(120,200,255,.5)', R_(-n * 0.98, -3.6, 1, 7)], () => ['#6fd0ff', R_(-9, -3.2, 5, 0.8) + R_(-9, 2.4, 5, 0.8)]] },
      proj: { spd: 7000, life: 0.7, r: 1.6, trail: 5 },
      hit(h, p) {
        E.zap(h); E.say(h, 'lightning arcs through the body', 1.2);
        const skip = new Set([h.seg]); let fx = h.x, fy = h.y;
        for (let i = 0; i < 3; i++) {
          const t = nearSeg(fx, fy, 130, skip); if (!t) break;
          skip.add(t.seg); ARC.push({ pts: jag(fx, fy, t.x, t.y), t: 0, life: 0.22, col: [110, 190, 255] });
          withBody(t.bd, () => { try { driveStun(t.seg, t.seg.len * 0.5, 0, zOf(t.seg), 'Voltaic Revolver'); } catch (er) { if (fails++ < 3) err(er); } });
          spark(t.x, t.y, [160, 220, 255], 6); fx = t.x; fy = t.y;
        }
        ARC.push({ pts: jag(h.x - h.dx * 40, h.y - h.dy * 40, h.x, h.y), t: 0, life: 0.18, col: [110, 190, 255] });
      },
    },
    {
      id: 'ricochet_magnum', n: 'Ricochet Magnum', fam: 'Physics', col: [255, 230, 90], snd: 'revolver', E: 700, m: 0.012,
      desc: 'The slug bounces off walls and floor up to 4 times and hits harder after every bounce',
      art: { kind: 'revolver', len: 33, body: '#4a4538', acc: '#ffd84a', extra: [(n) => ['#ffd84a', R_(-n, -2.6, n * 0.5, 0.8)], () => ['#2a261c', P_(0, -3.4, -5, -3.4, -5, -2.2, 0, -2.2)]] },
      proj: {
        spd: 5200, life: 3.5, r: 1.9, bounce: 4, trail: 14,
        bounced(p) { p.kmul = (p.kmul || 1) * 1.4; p.col = [255, 230 - 35 * (4 - p.bounce), 90]; p.r += 0.2; spark(p.x, p.y, [255, 240, 150], 10); emitSound('tink', 0.5); },
      },
      hit(h, p) { E.say(h, 'ricochet slug · bounce ' + (4 - p.bounce), 0.4); },
    },
    {
      id: 'fuse_pistol', n: 'Fuse Pistol', fam: 'Physics', col: [255, 80, 60], snd: 'pistol', E: 220, m: 0.006,
      desc: 'The slug lodges in the body, blinks, and detonates 3 seconds later, from the inside',
      art: { kind: 'pistol', len: 25, body: '#3d2a2a', acc: '#ff4a3a', extra: [() => ['#ff4a3a', C_(-8, -0.1, 1.2)], (n) => ['#1d1313', R_(-n * 0.9, -3.2, n * 0.3, 0.9)]] },
      proj: {
        spd: 3600, life: 9, r: 1.8, trail: 6,
        update(p, dt) {
          if (!p.stuck) return false;
          const w = live(p); p.x = w.x; p.y = w.y; p.fuse = (p.fuse == null ? 3 : p.fuse) - dt;
          if (Math.random() < 0.15) spark(p.x, p.y, [255, 90, 60], 1);
          if (p.fuse <= 0) { explode(p.x, p.y, 0.75); puff(p.x, p.y, [255, 170, 70], 30, 420, 0.7, 2.6, 200); endProj(p, 'boom'); }
          return true;
        },
        draw(c, p) { const blink = p.stuck ? (Math.sin(p.t * (6 + 20 / Math.max(0.2, p.fuse || 3))) > 0 ? 1 : 0.2) : 1; c.fillStyle = rgba([255, 60, 40], 0.3 * blink); c.beginPath(); c.arc(p.x, p.y, 5, 0, 6.2832); c.fill(); c.fillStyle = rgba([255, 120, 90], 0.95 * blink); c.beginPath(); c.arc(p.x, p.y, 1.6, 0, 6.2832); c.fill(); },
      },
      hit(h, p) { E.pain(h, 8); E.say(h, 'the slug lodges inside · it is ticking', 2); return 'stick'; },
    },
    {
      id: 'gravity_pistol', n: 'Gravity Well Pistol', fam: 'Physics', col: [150, 90, 255], snd: 'laser', E: 0, m: 0,
      desc: 'Fires a dark orb that opens a gravity well where it lands. For 2.6 s everything nearby is dragged into it',
      art: { kind: 'pistol', len: 26, body: '#2a2440', acc: '#a878ff', extra: [() => ['#0a0612', C_(-2, 0, 2.2)], () => ['#a878ff', C_(-2, 0, 1)], (n) => ['rgba(170,120,255,.5)', R_(-n * 0.9, 0.6, n * 0.5, 0.5)]] },
      proj: {
        spd: 1700, life: 1.2, r: 3.4, trail: 8,
        wall(p) { makeWell(p.x, p.y); }, end(p, why) { if (why === 'hit' || why === 'life') makeWell(p.x, p.y); },
      },
    },
    {
      id: 'hydra_rifle', n: 'Hydra Rifle', fam: 'Chain & spread', col: [90, 255, 170], snd: 'rifle', E: 380, m: 0.005, auto: 3,
      desc: 'One bolt that splits into three heads mid-air. Each head hits on its own',
      art: { kind: 'rifle', len: 46, body: '#28392f', acc: '#5dffb0', extra: [(n) => ['#5dffb0', R_(-n * 0.9, -2.2, n * 0.3, 0.7)], () => ['#5dffb0', C_(-3, 0, 1)], (n) => ['#1c2a22', P_(-n * 0.7, -3, -n * 0.7 + 12, -3, -n * 0.7 + 12, -5.2, -n * 0.7, -5.2)]] },
      proj: {
        spd: 4200, life: 1.4, r: 1.8, trail: 7,
        update(p, dt) {
          if (p.child || p.split) return false;
          if (p.t > 0.16) {
            p.split = 1; const a = Math.atan2(p.vy, p.vx), sp = Math.hypot(p.vx, p.vy);
            for (const o of [-0.2, 0, 0.2]) spawn(p.g, p.x, p.y, a + o, { spd: sp * 0.95, child: 1, col: [120, 255, 190], r: 1.6, life: 1.2 });
            puff(p.x, p.y, [90, 255, 170], 10, 200, 0.3, 1.6, 0); p.dead = true;
          }
          return false;
        },
      },
      hit(h, p) { E.say(h, 'one of three heads bites', 0.3); E.bleed(h, 1.4); },
    },
    {
      id: 'satellite_rifle', n: 'Satellite Rifle', fam: 'Chain & spread', col: [255, 120, 220], snd: 'sniper', E: 900, m: 0.008,
      desc: 'The round flies until it finds someone, orbits them for a second, then dives into the nearest part',
      art: { kind: 'rifle', len: 52, body: '#3a2b3a', acc: '#ff78dc', extra: [(n) => ['rgba(255,120,220,.55)', C_(-n * 0.2, -6.6, 2.6)], (n) => ['#ff78dc', C_(-n * 0.2, -6.6, 1.2)], (n) => ['#2a1d2a', R_(-n * 0.2 - 1, -5, 2, 2)]] },
      proj: {
        spd: 3800, life: 4, r: 2, trail: 16,
        update(p, dt) {
          if (!p.mode) p.mode = 'fly';
          if (p.mode === 'fly') {
            if (p.t > 0.12) { const tg = near(p.x, p.y, 150); if (tg) { p.mode = 'orbit'; p.tgt = tg.bd; p.ang = Math.atan2(p.y - tg.y, p.x - tg.x); p.rad = Math.max(40, Math.hypot(p.x - tg.x, p.y - tg.y)); p.ot = 0; p.noBody = true; } }
            return false;
          }
          if (p.mode === 'orbit') {
            p.ot += dt; const c = chestOf(p.tgt); p.ang += (11 + 8 * p.ot) * dt; p.rad += (46 - p.rad) * Math.min(1, dt * 5);
            p.x = c.x + Math.cos(p.ang) * p.rad; p.y = c.y + Math.sin(p.ang) * p.rad * 0.8; trail(p);
            if (p.ot > 1.1) { p.mode = 'dive'; p.noBody = false; const d = Math.hypot(c.x - p.x, c.y - p.y) || 1; p.vx = ((c.x - p.x) / d) * 6500; p.vy = ((c.y - p.y) / d) * 6500; flare(p.x, p.y, [255, 150, 230], 8); }
            return true;
          }
          return false;
        },
      },
      hit(h, p) { E.say(h, 'the orbiting round dives in', 0.5); E.punctures(h, 1); },
    },
    {
      id: 'laser_cutter', n: 'Laser Cutter', fam: 'Sci-fi', col: [255, 60, 80], snd: 'laser', E: 0, m: 0,
      desc: 'An instant red beam that slices clean through everything along its line, flesh and bone',
      art: { kind: 'rifle', len: 38, body: '#30343a', acc: '#ff3c50', extra: [(n) => ['#ff3c50', R_(-n, -0.6, n, 1.2)], () => ['rgba(255,60,80,.45)', R_(-14, -4.6, 12, 1)], (n) => ['#1a1d21', R_(-n * 0.85, -4.6, 5, 1.6)]] },
      shot(g, x, y, a) {
        const dx = Math.cos(a), dy = Math.sin(a), L = rayRoomLen(x, y, dx, dy, 1500), x2 = x + dx * L, y2 = y + dy * L;
        BEAM.push({ x1: x + dx * 4, y1: y + dy * 4, x2, y2, t: 0, life: 0.18, w: 1.6, col: [255, 60, 80] });
        try { bladeStroke(x, y, x2, y2, 'laser', 700); } catch (er) { if (fails++ < 3) err(er); }
        for (const h of traceAll(x, y, dx, dy, L)) { const q = x + dx * h.tin, w = y + dy * h.tin; puff(q, w, [255, 120, 100], 5, 160, 0.4, 1.2, 0); }
        puff(x2, y2, [255, 90, 90], 8, 200, 0.4, 1.4, 0);
      },
    }
  );


  // ---------- new native effects used by batch 2 ----------
  // time slow: the whole game runs at a fraction of speed for a few real seconds
  const SLOW = { until: 0, val: 0, prev: 1 };
  function slowTime(sec, f) { if (!SLOW.until) SLOW.prev = timeScale; SLOW.val = f; SLOW.until = performance.now() + sec * 1000; timeScale = f; }
  STEPS.push(() => { if (SLOW.until && performance.now() > SLOW.until) { if (timeScale === SLOW.val) timeScale = SLOW.prev; SLOW.until = 0; } });
  // wall pin: a body part is dragged to the nail's wall point and held there
  const PIN = [];
  function pinPart(bd, pi, x, y) { PIN.push({ bd, pi, x, y, t: 0 }); if (PIN.length > 20) PIN.shift(); }
  STEPS.push((dt) => {
    for (let i = PIN.length - 1; i >= 0; i--) {
      const q = PIN[i]; q.t += dt;
      withBody(q.bd, () => { const pt = P[q.pi]; if (!pt) return; const dx = q.x - pt.x, dy = q.y - pt.y, d = Math.hypot(dx, dy) || 1, m = Math.min(d, 200 * dt); pt.x += (dx / d) * m; pt.y += (dy / d) * m; pt.px = pt.x; pt.py = pt.y; });
      if (q.t > 25) PIN.splice(i, 1);
    }
  });
  const PIN_DRAW = (c) => { c.fillStyle = '#cfd6dd'; for (const q of PIN) { c.beginPath(); c.arc(q.x, q.y, 1.6, 0, 6.2832); c.fill(); } };
  DRAWS.push(PIN_DRAW);

  LIST.push(
    {
      id: 'chrono_pistol', n: 'Chrono Pistol', fam: 'Weird', col: [120, 200, 255], snd: 'laser', E: 80, m: 0.002,
      desc: 'A bullet that bends time. A hit slows the whole room to a quarter speed for 3 seconds',
      art: { kind: 'pistol', len: 27, body: '#26323f', acc: '#8fd8ff', extra: [(n) => ['rgba(140,216,255,.5)', C_(-n * 0.55, 0, 3.4)], (n) => ['#0f1820', C_(-n * 0.55, 0, 2.3)], (n) => ['#8fd8ff', R_(-n * 0.55 - 0.3, -1.6, 0.6, 1.7) + R_(-n * 0.55 - 0.3, -0.3, 1.5, 0.6)]] },
      proj: { spd: 3200, life: 1.2, r: 2, trail: 12 },
      hit(h, p) { slowTime(3, 0.25); E.say(h, 'time slows to a crawl', 3); puff(h.x, h.y, [150, 220, 255], 18, 120, 1.1, 1.6, 0); flare(h.x, h.y, [200, 240, 255], 18); FX.push({ k: 'ring', x: h.x, y: h.y, t: 0, life: 0.6 }); },
    },
    {
      id: 'amputator', n: 'Amputator', fam: 'Weird', col: [255, 70, 70], snd: 'sniper', E: 400, m: 0.006,
      desc: 'Each shot takes off the limb it hits. On the torso or head it only knocks him back',
      art: { kind: 'rifle', len: 44, body: '#3a2424', acc: '#ff4646', extra: [(n) => ['#ff4646', P_(-n * 0.1, -6.4, -n * 0.1 - 4, -6.4, -n * 0.1 - 2, -9.4)], (n) => ['#1f1212', R_(-n * 0.75, -5.4, 9, 2.4)]] },
      proj: { spd: 5200, life: 1.2, r: 1.9, trail: 8 },
      hit(h, p) {
        let cut = false; try { cut = cutLimbAt(h.seg, h.s, []); } catch (er) { if (fails++ < 3) err(er); }
        if (cut) { E.say(h, 'the limb comes clean off', 1); puff(h.x, h.y, [200, 20, 20], 16, 260, 0.6, 1.8, 500); } else { E.knock(h, 60); E.say(h, 'knocked back, nothing to cut', 1); }
      },
    },
    {
      id: 'nail_gun', n: 'Pin Nailgun', fam: 'Heavy', col: [210, 215, 225], snd: 'pistol', E: 160, m: 0.004, auto: 4,
      desc: 'Fires steel nails. A nail that goes through him and hits the wall pins that body part to the wall',
      art: { kind: 'cannon', len: 30, body: '#6b5a1f', acc: '#ffd23a', extra: [(n) => ['#2a2410', R_(-n * 0.45, 4.6, 8, 7)], () => ['#ffd23a', R_(-7, -5.6, 2, 1.1)]] },
      proj: {
        spd: 3600, life: 1.4, r: 1.2, trail: 4, pierce: 2,
        wall(p) { const pi = p.pin; if (pi) pinPart(pi.bd, pi.pi, p.x, p.y); },
        draw(c, p) { const a = Math.atan2(p.vy, p.vx); c.strokeStyle = '#e9edf2'; c.lineWidth = 0.9; c.lineCap = 'round'; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - Math.cos(a) * 7, p.y - Math.sin(a) * 7); c.stroke(); },
      },
      hit(h, p) { p.pin = { bd: h.bd, pi: h.s < h.seg.len / 2 ? h.seg.a : h.seg.b }; E.pain(h, 14); E.say(h, 'a nail goes through', 0.5); },
    },
    {
      id: 'siphon_gun', n: 'Hemo-Siphon', fam: 'Medical', col: [220, 20, 40], snd: 'pop', E: 40, m: 0.001,
      desc: 'A hollow needle that drains blood on contact. Red streams fly back to the gun',
      art: { kind: 'pistol', len: 28, body: '#3b1c22', acc: '#e0142c', extra: [(n) => ['rgba(255,255,255,.35)', R_(-n * 0.9, -1.2, n * 0.5, 2.4)], (n) => ['#e0142c', R_(-n * 0.9, -0.2, n * 0.28, 1.6)], () => ['#8a0f1c', C_(-0.8, 0, 1.4)]] },
      proj: { spd: 3000, life: 1.2, r: 1.4, trail: 6 },
      hit(h, p) {
        V.blood = Math.max(0, V.blood - 170); if (V.rbc != null) V.rbc = Math.max(0, V.rbc - 170);
        E.pain(h, 6); E.say(h, 'blood is siphoned out', 1);
        for (let i = 0; i < 14; i++) { const d = Math.hypot(p.ox - h.x, p.oy - h.y) || 1, sp = 420 + Math.random() * 300; PF.push({ x: h.x + Math.random() * 3, y: h.y + Math.random() * 3, vx: ((p.ox - h.x) / d) * sp + (Math.random() - 0.5) * 80, vy: ((p.oy - h.y) / d) * sp + (Math.random() - 0.5) * 80, t: 0, life: 0.7, r: 1.4, col: [230, 20, 40], g: 0 }); }
      },
    },
    {
      id: 'suture_gun', n: 'Suture Gun', fam: 'Medical', col: [120, 255, 200], snd: 'pop', E: 0, m: 0,
      desc: 'Shoots a surgical thread that stitches every wound on the part it hits shut. A healing gun',
      art: { kind: 'pistol', len: 24, body: '#2a4038', acc: '#78ffc8', extra: [(n) => ['#78ffc8', C_(-n * 0.7, -3.4, 1.5)], () => ['#e8fff6', R_(-3, -1.8, 3, 0.6)]] },
      proj: { spd: 2600, life: 1, r: 1.3, trail: 8 },
      hit(h, p) {
        let n = 0; for (const w of h.seg.wounds) { w.sut = 1; if (w.bleed != null) w.bleed *= 0.1; n++; }
        E.say(h, n ? 'thread stitches ' + n + ' wound' + (n > 1 ? 's' : '') + ' shut' : 'nothing to stitch', 1);
        for (let i = 0; i < 8; i++) puff(h.x + (Math.random() - 0.5) * 6, h.y + (Math.random() - 0.5) * 6, [150, 255, 210], 1, 40, 0.8, 1.2, -40);
      },
    },
    {
      id: 'bounce_orb', n: 'Bounce Orb Launcher', fam: 'Physics', col: [255, 150, 60], snd: 'pop', E: 0, m: 0,
      desc: 'Lobs a heavy orb that bounces twice, then blows up on the third contact or when it touches him',
      art: { kind: 'cannon', len: 28, body: '#4a3320', acc: '#ff9a3c', extra: [(n) => ['#ff9a3c', C_(-1, 0, 3.6)], (n) => ['#2a1a0c', C_(-1, 0, 2.4)], (n) => ['#2a1a0c', R_(-n * 0.8, -5.8, 7, 2)]] },
      proj: {
        spd: 1300, life: 4, r: 3.6, trail: 10, grav: 900, bounce: 2,
        bounced(p) { puff(p.x, p.y, [255, 170, 80], 8, 160, 0.3, 1.6, 200); emitSound('thud', 0.6); },
        wall(p) { explode(p.x, p.y, 0.6); puff(p.x, p.y, [255, 170, 70], 24, 380, 0.6, 2.4, 200); },
        end(p, why) { if (why === 'hit') { explode(p.x, p.y, 0.6); puff(p.x, p.y, [255, 170, 70], 24, 380, 0.6, 2.4, 200); } },
      },
    },
    {
      id: 'mirror_gun', n: 'Mirror-Clone Gun', fam: 'Weird', col: [200, 220, 255], snd: 'laser', E: 260, m: 0.005,
      desc: 'Every hit spawns a mirror twin on the far side of him that shoots straight back through',
      art: { kind: 'pistol', len: 28, body: '#39414d', acc: '#e6f0ff', extra: [(n) => ['rgba(230,240,255,.65)', R_(-n * 0.85, -3.2, n * 0.2, 1.1)], (n) => ['rgba(200,220,255,.3)', R_(-n * 0.6, -3.5, n * 0.15, 5)]] },
      proj: { spd: 3600, life: 1.4, r: 1.8, trail: 9 },
      hit(h, p) {
        if (p.child) return;
        const sx = clamp(h.x + h.dx * 70, -ROOM + 4, ROOM - 4), sy = clamp(h.y + h.dy * 70, TOP + 4, -4);
        spawn(p.g, sx, sy, Math.atan2(-h.dy, -h.dx), { spd: 3600, child: 1, col: [255, 255, 255], life: 0.5, noKin: false });
        flare(sx, sy, [220, 235, 255], 11); puff(sx, sy, [220, 235, 255], 10, 180, 0.35, 1.4, 0);
        E.say(h, 'a mirror twin answers from the other side', 1);
      },
    },
    {
      id: 'railgun', n: 'Rail Gun', fam: 'Heavy', col: [160, 230, 255], snd: 'sniper', E: 6500, m: 0.02,
      desc: 'Instant magnetic slug at huge energy. It goes through the whole body, and whatever stands behind him',
      art: { kind: 'rifle', len: 60, body: '#2d3b4a', acc: '#a8e8ff', extra: [(n) => ['#a8e8ff', R_(-n * 0.95, -5.4, n * 0.8, 0.8) + R_(-n * 0.95, 4.2, n * 0.8, 0.8)], (n) => ['#10171f', Array.from({ length: 6 }, (_, i) => R_(-n * 0.9 + i * 6.5, -4.4, 2.2, 8.8)).join('')]] },
      shot(g, x, y, a) {
        const dx = Math.cos(a), dy = Math.sin(a), L = rayRoomLen(x, y, dx, dy, 1500);
        try { fr0(g.id, x, y, dx, dy, true); } catch (er) { if (fails++ < 3) err(er); }
        BEAM.push({ x1: x, y1: y, x2: x + dx * L, y2: y + dy * L, t: 0, life: 0.3, w: 2.2, col: [160, 230, 255] });
        for (const h of traceAll(x, y, dx, dy, L)) { const q = x + dx * h.tin, w = y + dy * h.tin; puff(q, w, [180, 240, 255], 6, 220, 0.4, 1.4, 0); flare(q, w, [220, 250, 255], 8); }
        puff(x + dx * L, y + dy * L, [200, 240, 255], 14, 300, 0.5, 1.6, 0); try { shakeBump(0.45); } catch (er) {}
        flare(x + dx * 8, y + dy * 8, [200, 240, 255], 14);
      },
    }
  );


  // ---------- batch 3 ----------
  const DRUGPOOL = () => ['painkiller', 'morphine', 'adrenaline', 'naloxone', 'txa', 'sedative', 'fentanyl'].filter((k) => typeof DRUGS !== 'undefined' && DRUGS[k]);
  const jumpSkip = (p) => p.chain || (p.chain = new Set());
  LIST.push(
    {
      id: 'frost_carbine', n: 'Frost Carbine', fam: 'Elemental', col: [150, 225, 255], snd: 'rifle', E: 140, m: 0.003, auto: 4,
      desc: 'Ice crystal rounds. A hit freezes the part it strikes, and two more hits shatter it',
      art: { kind: 'rifle', len: 42, body: '#2c4558', acc: '#bdeaff', extra: [(n) => ['rgba(220,245,255,.7)', P_(-n * 0.9, -3.4, -n * 0.8, -6, -n * 0.7, -3.4)], (n) => ['rgba(220,245,255,.7)', P_(-n * 0.55, -3.4, -n * 0.47, -5.4, -n * 0.4, -3.4)]] },
      proj: { spd: 4400, life: 1.2, r: 1.7, trail: 8 },
      hit(h, p) { const r = E.freeze(h); E.cold(h, 0.3); E.say(h, r, 0.5); puff(h.x, h.y, [200, 240, 255], 10, 180, 0.5, 1.4, 100); },
    },
    {
      id: 'vitriol_spitter', n: 'Vitriol Spitter', fam: 'Elemental', col: [160, 255, 40], snd: 'shotgun', E: 30, m: 0.002, pellets: 6, spread: 0.09,
      desc: 'Spits six globs of acid. Each one eats through the skin, then the muscle, then the bone',
      art: { kind: 'cannon', len: 36, body: '#33421c', acc: '#b4ff3c', extra: [(n) => ['#b4ff3c', C_(-n * 0.45, -7.6, 3)], (n) => ['rgba(180,255,60,.45)', C_(-n * 0.45, -7.6, 4.6)], () => ['#222d12', R_(-n * 0.45 - 0.8, -6, 1.6, 2)]] },
      proj: { spd: 2300, life: 1.2, r: 2, grav: 500, trail: 6 },
      hit(h, p) { E.acid(h, 9); E.say(h, 'the acid eats in', 0.8); puff(h.x, h.y, [170, 255, 50], 7, 90, 0.7, 1.5, 150); },
    },
    {
      id: 'sporebloom', n: 'Sporebloom Carbine', fam: 'Parasite', col: [190, 230, 90], snd: 'pop', E: 20, m: 0.001,
      desc: 'A spore pod lodges in the flesh and blooms four times, each bloom opening a new puncture from inside',
      art: { kind: 'rifle', len: 40, body: '#3f4a22', acc: '#d4ff6a', extra: [(n) => ['#d4ff6a', C_(-n * 0.3, -6, 2.4)], (n) => ['#a5c94a', C_(-n * 0.3 + 3, -5, 1.5)], (n) => ['#a5c94a', C_(-n * 0.3 - 3, -5.4, 1.2)]] },
      proj: {
        spd: 2800, life: 12, r: 1.8, trail: 6,
        update(p, dt) {
          if (!p.stuck) return false;
          const w = live(p); p.x = w.x; p.y = w.y; p.tk = (p.tk || 0) + dt;
          if (p.tk > 1.2) {
            p.tk = 0; p.nb = (p.nb || 0) + 1;
            inBody(p.stuck.bd, () => { const h = { w: p.g, seg: p.stuck.seg, s: p.stuck.s, wd: p.stuck.wd, x: p.x, y: p.y, dx: 1, dy: 0, sp: 0, e: 0 }; E.punctures(h, 1); E.nausea(h, 0.15); E.say(h, 'a spore blooms inside the wound', 0.5); });
            puff(p.x, p.y, [200, 240, 100], 14, 110, 0.9, 1.6, -30);
            if (p.nb >= 4) endProj(p, 'done');
          }
          return true;
        },
        draw(c, p) { const k = p.stuck ? 1 + 0.3 * Math.sin(p.t * 9) : 1; c.fillStyle = rgba([200, 240, 100], 0.3); c.beginPath(); c.arc(p.x, p.y, 4 * k, 0, 6.2832); c.fill(); c.fillStyle = rgba([230, 255, 150], 0.95); c.beginPath(); c.arc(p.x, p.y, 1.6, 0, 6.2832); c.fill(); },
      },
      hit(h, p) { E.say(h, 'a spore pod takes root', 1.5); return 'stick'; },
    },
    {
      id: 'syringe_launcher', n: 'Syringe Launcher', fam: 'Medical', col: [150, 210, 255], snd: 'pop', E: 15, m: 0.001,
      desc: 'Darts that inject a random drug into whatever part they hit: painkiller, morphine, adrenaline, sedative...',
      art: { kind: 'rifle', len: 36, body: '#2f4650', acc: '#9fe0ff', extra: [(n) => ['rgba(190,235,255,.45)', R_(-n * 0.75, -5.6, n * 0.5, 2.6)], (n) => ['#e8605a', R_(-n * 0.75 + 2, -5, n * 0.3, 1.4)], (n) => ['#cfd6dd', R_(-n * 0.25, -5.4, 4, 2)]] },
      proj: {
        spd: 3000, life: 1.2, r: 1.2, trail: 5,
        draw(c, p) { const a = Math.atan2(p.vy, p.vx); c.lineCap = 'round'; c.strokeStyle = 'rgba(190,235,255,.9)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - Math.cos(a) * 7, p.y - Math.sin(a) * 7); c.stroke(); c.strokeStyle = '#e8605a'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(p.x - Math.cos(a) * 2, p.y - Math.sin(a) * 2); c.lineTo(p.x - Math.cos(a) * 6, p.y - Math.sin(a) * 6); c.stroke(); },
      },
      hit(h, p) { const pool = DRUGPOOL(); if (!pool.length) return; const id = pool[Math.floor(Math.random() * pool.length)]; E.drug(h, id); E.say(h, 'injects ' + (DRUGS[id].short || id), 0.5); },
    },
    {
      id: 'scalpel_storm', n: 'Scalpel Storm Shotgun', fam: 'Medical', col: [220, 235, 245], snd: 'shotgun', E: 0, m: 0, pellets: 10, spread: 0.1,
      desc: 'Ten spinning scalpels per shot. Each one lays a real cut through the skin',
      art: { kind: 'cannon', len: 40, body: '#3a4750', acc: '#e0f0ff', extra: [(n) => ['#e0f0ff', P_(-n * 0.6, -6.2, -n * 0.45, -9, -n * 0.38, -6.2)], (n) => ['#e0f0ff', P_(-n * 0.3, -6.2, -n * 0.2, -8.4, -n * 0.1, -6.2)]] },
      proj: {
        spd: 2800, life: 0.9, r: 1.3, trail: 3,
        draw(c, p) { const a = p.t * 30 + (p.ox % 6); c.strokeStyle = 'rgba(235,245,255,.95)'; c.lineWidth = 0.9; c.lineCap = 'round'; c.beginPath(); c.moveTo(p.x - Math.cos(a) * 3.2, p.y - Math.sin(a) * 3.2); c.lineTo(p.x + Math.cos(a) * 3.2, p.y + Math.sin(a) * 3.2); c.stroke(); },
      },
      hit(h, p) { try { bladeStroke(h.x - h.dx * 2.5, h.y - h.dy * 2.5, h.x + h.dx * 2.5, h.y + h.dy * 2.5, 'knife', 420); } catch (er) { if (fails++ < 3) err(er); } E.bleed(h, 1.3); E.say(h, 'scalpels slice the skin', 0.6); },
    },
    {
      id: 'osteo_rifle', n: 'Osteo Spike Rifle', fam: 'Medical', col: [245, 240, 225], snd: 'sniper', E: 320, m: 0.008,
      desc: 'Fires a spike of grown bone. It shatters the bone it hits and leaves white shards in the wound',
      art: { kind: 'rifle', len: 46, body: '#4a4538', acc: '#f4efe0', extra: [(n) => ['#f4efe0', P_(-n * 0.85, -3.4, -n * 0.5, -3.4, -n * 0.55, -5.6, -n * 0.78, -5.2)], (n) => ['#d8d0b8', C_(-n * 0.2, -4.6, 1.2)]] },
      proj: {
        spd: 4600, life: 1.2, r: 1.8, trail: 5,
        draw(c, p) { const a = Math.atan2(p.vy, p.vx), ux = Math.cos(a), uy = Math.sin(a); c.fillStyle = '#f4efe0'; c.strokeStyle = 'rgba(80,70,50,.8)'; c.lineWidth = 0.4; c.beginPath(); c.moveTo(p.x + ux * 5, p.y + uy * 5); c.lineTo(p.x - ux * 4 - uy * 1.6, p.y - uy * 4 + ux * 1.6); c.lineTo(p.x - ux * 4 + uy * 1.6, p.y - uy * 4 - ux * 1.6); c.closePath(); c.fill(); c.stroke(); },
      },
      hit(h, p) { E.bone(h, 70); E.say(h, 'the bone spike shatters bone', 0.6); puff(h.x, h.y, [245, 240, 220], 10, 220, 0.5, 1.2, 300); },
    },
    {
      id: 'singularity_cannon', n: 'Singularity Cannon', fam: 'Physics', col: [255, 80, 200], snd: 'boom', E: 0, m: 0,
      desc: 'A huge, slow black hole. It drags everything in for 3.5 seconds, then collapses in a blast',
      art: { kind: 'cannon', len: 46, body: '#2a1830', acc: '#ff5cd0', extra: [(n) => ['#0a0410', C_(-n * 0.5, 0, 6.4)], (n) => ['rgba(255,92,208,.7)', C_(-n * 0.5, 0, 4.2)], (n) => ['#0a0410', C_(-n * 0.5, 0, 3.2)]] },
      proj: {
        spd: 900, life: 1.5, r: 4.4, trail: 14,
        wall(p) { makeWell(p.x, p.y, { R: 280, f: 34, life: 3.5, col: [255, 80, 200], collapse: 1 }); },
        end(p, why) { if (why === 'hit' || why === 'life') makeWell(p.x, p.y, { R: 280, f: 34, life: 3.5, col: [255, 80, 200], collapse: 1 }); },
      },
    },
    {
      id: 'chain_pistol', n: 'Chain Pistol', fam: 'Chain & spread', col: [255, 190, 80], snd: 'pistol', E: 260, m: 0.006,
      desc: 'The bullet leaves the body it hits and jumps to the nearest other part, up to four jumps',
      art: { kind: 'pistol', len: 27, body: '#4a3a20', acc: '#ffc24a', extra: [(n) => ['#ffc24a', C_(-n * 0.3, -3.6, 1.2) + C_(-n * 0.3 + 4, -3.6, 1.2)], (n) => ['#2a210f', R_(-n * 0.85, -3.2, 6, 1)]] },
      proj: { spd: 3400, life: 1.2, r: 1.8, trail: 9 },
      hit(h, p) {
        const left = p.jumps == null ? 4 : p.jumps, skip = jumpSkip(p); skip.add(h.seg);
        if (left <= 0) return;
        const t = nearSeg(h.x, h.y, 190, skip); if (!t) return;
        const a = Math.atan2(t.y - h.y, t.x - h.x), q = spawn(p.g, h.x + Math.cos(a) * 4, h.y + Math.sin(a) * 4, a, { spd: 3400, jumps: left - 1, chain: skip, col: [255, 220, 120], life: 0.6 });
        ARC.push({ pts: [[h.x, h.y], [t.x, t.y]], t: 0, life: 0.12, col: [255, 200, 90] });
        E.say(h, 'the bullet jumps on (' + (4 - left + 1) + ')', 0.3);
      },
    }
  );


  // ---------- batch 4 ----------
  const VIR = [];
  STEPS.push((dt) => {
    for (let i = VIR.length - 1; i >= 0; i--) {
      const v = VIR[i]; v.t += dt; if (v.t < 1.5) continue; v.t = 0; v.n++;
      inBody(v.bd, () => { const h = { w: v.g, seg: v.seg, s: v.s, wd: v.wd, x: 0, y: 0, dx: 1, dy: 0, sp: 0, e: 0 }; E.fever(h, 0.25 + v.n * 0.05); E.nausea(h, 0.2); E.say(h, 'the fever climbs (' + v.n + '/5)', 1); });
      if (v.n >= 5) VIR.splice(i, 1);
    }
  });
  const steer = (p, tx, ty, rate, dt, spd) => { const a = Math.atan2(p.vy, p.vx), want = Math.atan2(ty - p.y, tx - p.x); let d = want - a; while (d > Math.PI) d -= 6.2832; while (d < -Math.PI) d += 6.2832; const na = a + Math.max(-rate * dt, Math.min(rate * dt, d)); p.vx = Math.cos(na) * spd; p.vy = Math.sin(na) * spd; };
  const lodgeTick = (p, dt, every, fn, total) => {
    const w = live(p); p.x = w.x; p.y = w.y; p.tk = (p.tk || 0) + dt;
    if (p.tk > every) { p.tk = 0; p.nb = (p.nb || 0) + 1; inBody(p.stuck.bd, () => fn(p)); if (p.nb >= total) endProj(p, 'done'); }
  };
  const stuckH = (p) => ({ w: p.g, seg: p.stuck.seg, s: p.stuck.s, wd: p.stuck.wd, x: p.x, y: p.y, dx: 1, dy: 0, sp: 0, e: 0 });
  LIST.push(
    {
      id: 'seeker_needle', n: 'Seeker Needle', fam: 'Chain & spread', col: [255, 255, 140], snd: 'pop', E: 25, m: 0.001, pellets: 5, spread: 0.5,
      desc: 'Five tiny needles that curve in flight and home in on the nearest body part',
      art: { kind: 'pistol', len: 24, body: '#40401f', acc: '#ffff70', extra: [(n) => ['#ffff70', R_(-n * 0.8, -3.8, n * 0.45, 0.8)], () => ['#1c1c0c', R_(-6, -3.2, 4, 0.9)]] },
      proj: {
        spd: 2300, life: 2, r: 1.1, trail: 10,
        update(p, dt) { if (p.t > 0.12) { p.tgtT = (p.tgtT || 0) - dt; if (p.tgtT <= 0) { p.tgtT = 0.1; p.tg = nearSeg(p.x, p.y, 600); } if (p.tg) steer(p, p.tg.x, p.tg.y, 5, dt, 2300); } return false; },
      },
      hit(h, p) { E.punctures(h, 1); E.say(h, 'the needle finds him', 0.4); },
    },
    {
      id: 'prism_shotgun', n: 'Prism Shotgun', fam: 'Sci-fi', col: [255, 255, 255], snd: 'laser', E: 50, m: 0.001,
      desc: 'Seven rainbow light beams in a fan. Each one refracts once off the first body part it strikes',
      art: { kind: 'cannon', len: 34, body: '#303845', acc: '#ffffff', extra: [(n) => ['rgba(255,80,80,.8)', R_(-n * 0.8, -3.4, 4, 1)], (n) => ['rgba(80,255,120,.8)', R_(-n * 0.8, -1, 4, 1)], (n) => ['rgba(90,140,255,.9)', R_(-n * 0.8, 1.4, 4, 1)], (n) => ['rgba(255,255,255,.35)', P_(-n * 0.45, -6.6, -n * 0.35, -6.6, -n * 0.4, -10, -n * 0.5, -6.6)]] },
      shot(g, x, y, a) { const cols = [[255, 70, 70], [255, 160, 60], [255, 240, 70], [80, 255, 110], [70, 220, 255], [100, 130, 255], [210, 100, 255]]; cols.forEach((c, i) => spawn(g, x + Math.cos(a) * 3, y + Math.sin(a) * 3, a + (i - 3) * 0.07, { spd: 5200, col: c, life: 0.8, r: 1.2 })); },
      proj: { spd: 5200, life: 0.8, r: 1.2, trail: 8 },
      hit(h, p) {
        E.pain(h, 7); E.say(h, 'a beam refracts through the wound', 0.4);
        if (!p.child) { const a = Math.atan2(h.dy, h.dx) + (Math.random() < 0.5 ? -1 : 1) * 0.7; spawn(p.g, h.x + Math.cos(a) * 3, h.y + Math.sin(a) * 3, a, { spd: 5200, child: 1, col: p.col, life: 0.5, r: 1.1 }); flare(h.x, h.y, p.col, 7); }
      },
    },
    {
      id: 'maggot_spitter', n: 'Maggot Spitter', fam: 'Parasite', col: [235, 225, 170], snd: 'pop', E: 10, m: 0.001,
      desc: 'Spits a larva that burrows in. For 5 pulses it eats and the wound bleeds worse and worse',
      art: { kind: 'cannon', len: 30, body: '#4a4630', acc: '#efe6b0', extra: [(n) => ['#efe6b0', C_(-n * 0.5, -7, 3.2)], (n) => ['#c9bf86', R_(-n * 0.5 - 2.4, -7.4, 4.8, 0.7) + R_(-n * 0.5 - 2.4, -6, 4.8, 0.7)]] },
      proj: {
        spd: 1800, life: 12, r: 1.7, trail: 4, grav: 250,
        update(p, dt) { if (!p.stuck) return false; lodgeTick(p, dt, 0.9, () => { const h = stuckH(p); E.bleed(h, 1.2 + p.nb * 0.3); E.fever(h, 0.08); E.say(h, 'the larva eats deeper (' + p.nb + '/5)', 0.5); puff(p.x, p.y, [240, 230, 180], 3, 40, 0.8, 1, 0); }, 5); return true; },
        draw(c, p) { c.fillStyle = 'rgba(240,230,180,.95)'; c.beginPath(); c.ellipse(p.x, p.y, 2.4, 1.2, p.t * (p.stuck ? 8 : 0) + Math.atan2(p.vy, p.vx), 0, 6.2832); c.fill(); },
      },
      hit() { return 'stick'; },
    },
    {
      id: 'virus_gun', n: 'Virus Dart Gun', fam: 'Parasite', col: [130, 255, 120], snd: 'pop', E: 8, m: 0.001,
      desc: 'A dart that infects. Fever climbs in five waves and nausea sets in, even after the dart is gone',
      art: { kind: 'pistol', len: 26, body: '#27402a', acc: '#7dff78', extra: [(n) => ['rgba(125,255,120,.5)', C_(-n * 0.3, -4, 3)], (n) => ['#7dff78', C_(-n * 0.3 - 1, -4.4, 0.9) + C_(-n * 0.3 + 1.2, -3.4, 0.7)]] },
      proj: { spd: 2800, life: 1.2, r: 1.3, trail: 5 },
      hit(h, p) { VIR.push({ g: p.g, bd: h.bd, seg: h.seg, s: h.s, wd: h.wd, t: 0, n: 0 }); E.fever(h, 0.2); E.say(h, 'infected', 1); puff(h.x, h.y, [130, 255, 120], 8, 70, 0.8, 1.4, 0); },
    },
    {
      id: 'leech_launcher', n: 'Leech Launcher', fam: 'Parasite', col: [140, 20, 50], snd: 'pop', E: 8, m: 0.001,
      desc: 'Launches a leech that clamps on and drains blood steadily for 7 seconds',
      art: { kind: 'cannon', len: 28, body: '#3a1a24', acc: '#c0245a', extra: [(n) => ['#6e0f2e', C_(-n * 0.45, -7, 3.2)], (n) => ['#c0245a', R_(-n * 0.45 - 2.6, -7.2, 5.2, 0.8)]] },
      proj: {
        spd: 2000, life: 9, r: 1.8, trail: 4, grav: 200,
        update(p, dt) { if (!p.stuck) return false; lodgeTick(p, dt, 0.5, () => { V.blood = Math.max(0, V.blood - 24); if (V.rbc != null) V.rbc = Math.max(0, V.rbc - 24); if (p.nb % 4 === 1) E.say(stuckH(p), 'the leech drinks', 1); puff(p.x, p.y, [160, 20, 50], 2, 40, 0.6, 1, 0); }, 14); return true; },
        draw(c, p) { const k = p.stuck ? 1 + 0.25 * Math.sin(p.t * 11) : 1; c.fillStyle = 'rgba(70,10,30,.95)'; c.beginPath(); c.ellipse(p.x, p.y, 3.4 * k, 1.5, Math.atan2(p.vy, p.vx) || p.t, 0, 6.2832); c.fill(); c.fillStyle = 'rgba(190,40,90,.9)'; c.beginPath(); c.arc(p.x + 1, p.y, 0.8, 0, 6.2832); c.fill(); },
      },
      hit() { return 'stick'; },
    },
    {
      id: 'wasp_cannon', n: 'Wasp Nest Cannon', fam: 'Parasite', col: [255, 200, 40], snd: 'boom', E: 0, m: 0,
      desc: 'A paper nest that bursts into twelve wasps. They chase him in loops and each sting is a puncture',
      art: { kind: 'cannon', len: 34, body: '#4a3f1c', acc: '#ffcc28', extra: [(n) => ['#d8b04a', C_(-n * 0.5, -7.4, 4)], (n) => ['#8a6a20', R_(-n * 0.5 - 3, -7.4, 6, 0.6) + R_(-n * 0.5 - 2.4, -5.8, 4.8, 0.6)]] },
      proj: {
        spd: 1500, life: 0.5, r: 3.4, trail: 6, grav: 120,
        update(p, dt) {
          if (!p.wasp) return false;
          p.tgtT = (p.tgtT || 0) - dt; if (p.tgtT <= 0) { p.tgtT = 0.12; p.tg = nearSeg(p.x, p.y, 700); }
          const sp = 900 + Math.sin(p.t * 17 + p.seed) * 300;
          if (p.tg) steer(p, p.tg.x + Math.sin(p.t * 9 + p.seed) * 28, p.tg.y + Math.cos(p.t * 8 + p.seed) * 28, 7, dt, sp);
          return false;
        },
        end(p) { if (p.wasp) return; puff(p.x, p.y, [255, 210, 60], 14, 160, 0.5, 1.4, 0); for (let i = 0; i < 12; i++) spawn(p.g, p.x, p.y, Math.random() * 6.2832, { spd: 700, wasp: 1, seed: Math.random() * 9, life: 3, r: 1, col: [255, 210, 40] }); },
        draw(c, p) { if (p.wasp) { c.fillStyle = 'rgba(255,215,50,.95)'; c.beginPath(); c.arc(p.x, p.y, 1.1, 0, 6.2832); c.fill(); c.fillStyle = 'rgba(30,20,0,.95)'; c.beginPath(); c.arc(p.x - 0.8, p.y, 0.8, 0, 6.2832); c.fill(); } else { c.fillStyle = 'rgba(215,180,90,.95)'; c.beginPath(); c.arc(p.x, p.y, 3.4, 0, 6.2832); c.fill(); c.strokeStyle = '#6a4a14'; c.lineWidth = 0.5; c.beginPath(); c.arc(p.x, p.y, 3.4, 0, 6.2832); c.stroke(); } },
      },
      hit(h, p) { if (!p.wasp) return; E.punctures(h, 1); E.pain(h, 7); E.say(h, 'a wasp stings', 0.3); },
    },
    {
      id: 'gale_cannon', n: 'Gale Cannon', fam: 'Weird', col: [200, 235, 255], snd: 'whoosh', E: 0, m: 0,
      desc: 'A cone of hurricane wind. No bullet, just a blast that hurls every body part and prop in front of it',
      art: { kind: 'cannon', len: 32, body: '#34424f', acc: '#cfeaff', extra: [(n) => ['rgba(207,234,255,.7)', C_(-n * 0.2, 0, 6.4)], (n) => ['#1a2430', C_(-n * 0.2, 0, 4.4)], (n) => ['#cfeaff', P_(-n * 0.2, 0, -n * 0.2 + 3.6, -1.4, -n * 0.2 + 1, 0, -n * 0.2 + 3.6, 1.4)]] },
      shot(g, x, y, a) {
        const R = 400, half = 0.5; let hit = 0;
        forBodies((b) => { if (b.caged) return; for (const sg of segs) { if (sg.gone) continue; const A = P[sg.a], B = P[sg.b], mx = (A.x + B.x) / 2 - x, my = (A.y + B.y) / 2 - y, d = Math.hypot(mx, my); if (d > R || d < 1) continue; let da = Math.atan2(my, mx) - a; while (da > Math.PI) da -= 6.2832; while (da < -Math.PI) da += 6.2832; if (Math.abs(da) > half) continue; impulse(sg, 0.5, Math.cos(a), Math.sin(a), 42 * (1 - d / R) + 10); hit++; } });
        for (const o of PROPS) { const mx = o.x - x, my = o.y - y, d = Math.hypot(mx, my); if (d > R) continue; let da = Math.atan2(my, mx) - a; while (da > Math.PI) da -= 6.2832; while (da < -Math.PI) da += 6.2832; if (Math.abs(da) < half) { o.vx += Math.cos(a) * 1400 * (1 - d / R); o.vy += Math.sin(a) * 1400 * (1 - d / R) - 200; } }
        for (let i = 0; i < 38; i++) { const aa = a + (Math.random() * 2 - 1) * half, sp = 900 + Math.random() * 900; PF.push({ x: x + Math.cos(a) * 10, y: y + Math.sin(a) * 10, vx: Math.cos(aa) * sp, vy: Math.sin(aa) * sp, t: 0, life: 0.35, r: 1, col: [210, 238, 255], g: 0 }); }
        flare(x + Math.cos(a) * 14, y + Math.sin(a) * 14, [220, 240, 255], 16); try { shakeBump(0.5); } catch (er) {}
      },
    },
    {
      id: 'grinder_minigun', n: 'Meat Grinder Minigun', fam: 'Heavy', col: [255, 150, 90], snd: 'smg', E: 70, m: 0.004, auto: 14, spread: 0.07,
      desc: 'Fourteen shots a second. Each hit tears the flesh open and flings red chunks out of the wound',
      art: { kind: 'cannon', len: 40, body: '#40434a', acc: '#ff9a5a', extra: [(n) => ['#2a2c31', Array.from({ length: 5 }, (_, i) => R_(-6 - i * 3.4, -6.4, 1.6, 12.8)).join('')], (n) => ['#8a8d96', R_(-n * 0.12, -5.6, n * 0.12, 1.2) + R_(-n * 0.12, 4.4, n * 0.12, 1.2)], (n) => ['#ff9a5a', R_(-n * 0.7, -6.4, 6, 1)]] },
      proj: { spd: 3800, life: 0.9, r: 1.3, trail: 4 },
      hit(h, p) { E.rip(h); E.bruise && E.bruise(h, 0.4); E.say(h, 'the flesh is torn open', 0.3); puff(h.x, h.y, [200, 30, 30], 4, 200, 0.5, 1.6, 600); },
    }
  );


  // ======================================================================================
  // CRYSTALLIZE: a brand-new effect written from scratch (own state, own spreading rules,
  // own crystal rendering, own shard physics). A hit turns the struck part into living crystal.
  // The crystal spreads to up to 4 neighbouring parts, the crystallised parts go stiff, then the
  // whole growth shatters in a chain reaction that takes limbs off and throws glittering shards.
  // ======================================================================================
  const CRY = [], SHARDS = [], RINGS = [], GROUPS = [];
  const CRY_MAX = 5, CRY_SPREAD = 0.65, CRY_HOLD = 3.3;
  const hueMix = (seed) => { const k = (seed * 9301 + 49297) % 233280 / 233280; return { a: [150 + k * 50, 90 + k * 40, 255], b: [90 + k * 40, 220 - k * 30, 255] }; };
  const rr = (seed, i) => { const x = Math.sin(seed * 127.1 + i * 311.7) * 43758.5453; return x - Math.floor(x); };
  const ends = (c) => withBody(c.bd, () => { const A = P[c.seg.a], B = P[c.seg.b]; return { ax: A.x, ay: A.y, bx: B.x, by: B.y, ra: c.seg.ra || 4, rb: c.seg.rb || 4 }; });
  function neighbours(bd, seg) {
    return withBody(bd, () => {
      const pts = [P[seg.a], P[seg.b]], out = [];
      for (const o of segs) { if (o === seg || o.gone) continue; const q = [P[o.a], P[o.b]]; let m = 1e9; for (const u of pts) for (const v of q) m = Math.min(m, Math.hypot(u.x - v.x, u.y - v.y)); if (m < 9) out.push(o); }
      return out;
    });
  }
  function crystallize(bd, seg, x, y) {
    if (CRY.some((c) => c.seg === seg)) return false;
    let grp = GROUPS.find((g) => g.bd === bd && g.age < CRY_HOLD - 0.4 && !g.done);
    if (!grp) { grp = { bd, age: 0, n: 0, done: 0, spread: 0 }; GROUPS.push(grp); }
    if (grp.n >= CRY_MAX) return false;
    grp.n++;
    CRY.push({ bd, seg, grp, age: 0, seed: Math.random() * 100, ox: x, oy: y, order: grp.n });
    return true;
  }
  function shatterSeg(c) {
    let e; try { e = ends(c); } catch (er) { return; }
    const mx = (e.ax + e.bx) / 2, my = (e.ay + e.by) / 2, L = Math.hypot(e.bx - e.ax, e.by - e.ay), col = hueMix(c.seed);
    for (let i = 0; i < 34; i++) {
      const f = Math.random(), x = e.ax + (e.bx - e.ax) * f, y = e.ay + (e.by - e.ay) * f, a = Math.random() * 6.2832, sp = 140 + Math.random() * 520;
      SHARDS.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 160, rot: Math.random() * 6.2832, vr: (Math.random() - 0.5) * 22, s: 1.3 + Math.random() * 3.2, t: 0, life: 1.6 + Math.random() * 1.2, col: Math.random() < 0.5 ? col.a : col.b, k: Math.random() });
    }
    RINGS.push({ x: mx, y: my, t: 0, life: 0.55, r: 6 + L * 0.4, col: col.b }); RINGS.push({ x: mx, y: my, t: 0, life: 0.35, r: 3, col: [255, 255, 255] });
    flare(mx, my, [235, 215, 255], 15);
    try { emitSound('tink', 1); } catch (er) {}
    inBody(c.bd, () => {
      for (const o of neighbours(c.bd, c.seg)) { const A = P[o.a], B = P[o.b], ox = (A.x + B.x) / 2 - mx, oy = (A.y + B.y) / 2 - my, d = Math.hypot(ox, oy) || 1; impulse(o, 0.5, ox / d, oy / d, 22); }
      let cut = false; try { cut = cutLimbAt(c.seg, c.seg.len * 0.5, []); } catch (er) {}
      if (!cut) impulse(c.seg, 0.5, (e.bx - e.ax) / (L || 1), -0.6, 30);
    });
    try { shakeBump(0.22); } catch (er) {}
  }
  STEPS.push((dt) => {
    for (const g of GROUPS) { g.age += dt; g.spread += dt; }
    // spreading: every CRY_SPREAD seconds each growth may reach one neighbouring part
    for (const g of GROUPS) {
      if (g.done || g.n >= CRY_MAX || g.spread < CRY_SPREAD || g.age > CRY_HOLD - 0.5) continue;
      g.spread = 0;
      const mine = CRY.filter((c) => c.grp === g), c = mine[Math.floor(Math.random() * mine.length)]; if (!c) continue;
      const cand = neighbours(g.bd, c.seg).filter((o) => !CRY.some((q) => q.seg === o)); if (!cand.length) continue;
      const o = cand[Math.floor(Math.random() * cand.length)], e = ends(c);
      if (crystallize(g.bd, o, (e.ax + e.bx) / 2, (e.ay + e.by) / 2)) { const f = ends(CRY[CRY.length - 1]); ARC.push({ pts: jag((e.ax + e.bx) / 2, (e.ay + e.by) / 2, (f.ax + f.bx) / 2, (f.ay + f.by) / 2), t: 0, life: 0.35, col: [190, 150, 255] }); flare((f.ax + f.bx) / 2, (f.ay + f.by) / 2, [200, 170, 255], 8); }
    }
    for (let i = CRY.length - 1; i >= 0; i--) {
      const c = CRY[i]; c.age += dt;
      try { withBody(c.bd, () => { for (const k of [c.seg.a, c.seg.b]) { const q = P[k]; q.px = q.x - (q.x - q.px) * 0.12; q.py = q.y - (q.y - q.py) * 0.12; } }); } catch (er) { CRY.splice(i, 1); continue; }
      // chain shatter: parts break in the order they grew, 0.11 s apart
      if (c.grp.age > CRY_HOLD + (c.order - 1) * 0.11) { shatterSeg(c); CRY.splice(i, 1); if (!CRY.some((q) => q.grp === c.grp)) c.grp.done = 1; }
    }
    for (let i = GROUPS.length - 1; i >= 0; i--) if (GROUPS[i].done) GROUPS.splice(i, 1);
    for (let i = SHARDS.length - 1; i >= 0; i--) {
      const q = SHARDS[i]; q.t += dt; q.vy += 900 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.rot += q.vr * dt;
      if (q.y > -0.5) { q.y = -0.5; q.vy *= -0.38; q.vx *= 0.72; q.vr *= 0.7; if (Math.abs(q.vy) > 60 && Math.random() < 0.5) PF.push({ x: q.x, y: q.y, vx: 0, vy: -30, t: 0, life: 0.18, r: 1.8, col: [235, 220, 255], g: 0, big: 1 }); }
      if (q.x > ROOM - 1 || q.x < -ROOM + 1) { q.vx *= -0.5; q.x = clamp(q.x, -ROOM + 1, ROOM - 1); }
      if (q.t > q.life) SHARDS.splice(i, 1);
    }
    for (let i = RINGS.length - 1; i >= 0; i--) { RINGS[i].t += dt; if (RINGS[i].t > RINGS[i].life) RINGS.splice(i, 1); }
  });
  function drawCrystal(c, cr) {
    let e; try { e = ends(cr); } catch (er) { return; }
    const dx = e.bx - e.ax, dy = e.by - e.ay, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
    const grow = Math.min(1, cr.age / 0.6), ease = 1 - Math.pow(1 - grow, 3), col = hueMix(cr.seed), pulse = 0.5 + 0.5 * Math.sin(cr.age * 5 + cr.seed);
    const w = (Math.max(e.ra, e.rb) * 1.25 + 1.4) * ease, tip = w * 0.9, cx = (e.ax + e.bx) / 2, cy = (e.ay + e.by) / 2;
    const A = [e.ax - ux * tip, e.ay - uy * tip], B = [e.bx + ux * tip, e.by + uy * tip];
    const hx = (k) => [e.ax + dx * k, e.ay + dy * k];
    // main faceted prism: two-tone halves
    const top = [A, [hx(0.06)[0] + nx * w, hx(0.06)[1] + ny * w], [hx(0.94)[0] + nx * w, hx(0.94)[1] + ny * w], B];
    const bot = [A, [hx(0.06)[0] - nx * w, hx(0.06)[1] - ny * w], [hx(0.94)[0] - nx * w, hx(0.94)[1] - ny * w], B];
    const g = c.createLinearGradient(cx + nx * w, cy + ny * w, cx - nx * w, cy - ny * w);
    g.addColorStop(0, rgba(col.b, 0.88)); g.addColorStop(0.5, rgba(col.a, 0.82)); g.addColorStop(1, rgba([60, 30, 140], 0.9));
    c.lineJoin = 'round';
    for (const [poly, fill] of [[top, rgba(col.b, 0.74 + 0.1 * pulse)], [bot, g]]) { c.fillStyle = fill; c.beginPath(); poly.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); c.fill(); }
    // facet lines and a bright spine
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 0.55; c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(B[0], B[1]); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 0.4;
    for (const k of [0.3, 0.55, 0.78]) { const p1 = hx(k); c.beginPath(); c.moveTo(p1[0] + nx * w, p1[1] + ny * w); c.lineTo(p1[0] - nx * w, p1[1] - ny * w); c.stroke(); }
    c.strokeStyle = rgba([40, 10, 100], 0.8); c.lineWidth = 0.5; c.beginPath(); top.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.lineTo(A[0], A[1]); c.stroke(); c.beginPath(); bot.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.lineTo(A[0], A[1]); c.stroke();
    // spikes
    for (let i = 0; i < 6; i++) {
      const f = 0.08 + rr(cr.seed, i) * 0.84, side = i % 2 ? 1 : -1, len = (3.5 + rr(cr.seed, i + 9) * 7) * ease * (0.6 + 0.4 * Math.min(1, (cr.age - i * 0.05) * 3)), base = hx(f), bw = 1.2 + rr(cr.seed, i + 4) * 1.4, lean = 0.5 * side * rr(cr.seed, i + 2);
      const tx = base[0] + (nx * side + ux * lean) * (w + len), ty = base[1] + (ny * side + uy * lean) * (w + len);
      c.fillStyle = rgba(i % 3 ? col.b : col.a, 0.9); c.beginPath(); c.moveTo(base[0] + ux * bw + nx * side * (w - 1), base[1] + uy * bw + ny * side * (w - 1)); c.lineTo(tx, ty); c.lineTo(base[0] - ux * bw + nx * side * (w - 1), base[1] - uy * bw + ny * side * (w - 1)); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 0.3; c.beginPath(); c.moveTo(base[0] + nx * side * (w - 1), base[1] + ny * side * (w - 1)); c.lineTo(tx, ty); c.stroke();
    }
    // inner glow and sparkles, drawn additive
    c.save(); c.globalCompositeOperation = 'lighter';
    const rg = c.createRadialGradient(cx, cy, 0, cx, cy, L * 0.8 + w * 2); rg.addColorStop(0, rgba(col.b, 0.35 + 0.2 * pulse)); rg.addColorStop(1, rgba(col.a, 0));
    c.fillStyle = rg; c.beginPath(); c.arc(cx, cy, L * 0.8 + w * 2, 0, 6.2832); c.fill();
    for (let i = 0; i < 3; i++) {
      const ph = (cr.age * 1.7 + rr(cr.seed, i + 20) * 4) % 1, f = rr(cr.seed, i + 30), q = hx(0.1 + f * 0.8), sz = Math.sin(ph * 3.1416) * (2 + 2.2 * rr(cr.seed, i + 40)) * ease;
      if (sz < 0.2) continue; c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 0.5; c.beginPath(); c.moveTo(q[0] - sz, q[1]); c.lineTo(q[0] + sz, q[1]); c.moveTo(q[0], q[1] - sz); c.lineTo(q[0], q[1] + sz); c.stroke();
    }
    c.restore();
  }
  DRAWS.push((c) => {
    for (const cr of CRY) { try { drawCrystal(c, cr); } catch (er) { if (fails++ < 4) err(er); } }
    for (const q of SHARDS) {
      const a = Math.min(1, (q.life - q.t) * 2.2), s = q.s, ca = Math.cos(q.rot), sa = Math.sin(q.rot);
      const P1 = [q.x + ca * s * 1.7, q.y + sa * s * 1.7], P2 = [q.x - sa * s, q.y + ca * s], P3 = [q.x + sa * s * 0.8, q.y - ca * s * 0.8];
      c.fillStyle = rgba(q.col, 0.9 * a); c.beginPath(); c.moveTo(P1[0], P1[1]); c.lineTo(P2[0], P2[1]); c.lineTo(P3[0], P3[1]); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(255,255,255,' + 0.7 * a + ')'; c.lineWidth = 0.35; c.stroke();
      if (q.k > 0.7 && Math.sin(q.t * 18 + q.k * 20) > 0.6) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,255,255,' + a + ')'; c.beginPath(); c.arc(q.x, q.y, 1.4, 0, 6.2832); c.fill(); c.restore(); }
    }
    c.save(); c.globalCompositeOperation = 'lighter';
    for (const r of RINGS) { const k = r.t / r.life; c.strokeStyle = rgba(r.col, (1 - k) * 0.9); c.lineWidth = 1.4 * (1 - k) + 0.3; c.beginPath(); c.arc(r.x, r.y, r.r + k * 46, 0, 6.2832); c.stroke(); }
    c.restore();
  });
  LIST.push({
    id: 'geode_rifle', n: 'Geode Rifle', fam: 'Sci-fi', col: [190, 140, 255], snd: 'sniper', E: 60, m: 0.002,
    desc: 'Crystallizes flesh. The part it hits grows violet crystal, the crystal spreads to neighbouring parts, they go stiff, then shatter in a chain that takes limbs off',
    art: { kind: 'rifle', len: 48, body: '#3a2a5c', acc: '#c9a0ff', extra: [(n) => ['rgba(201,160,255,.8)', P_(-n * 0.88, -3.2, -n * 0.8, -8.6, -n * 0.72, -3.2)], (n) => ['rgba(150,230,255,.85)', P_(-n * 0.7, -3.2, -n * 0.64, -6.8, -n * 0.58, -3.2)], (n) => ['rgba(255,255,255,.9)', P_(-n * 0.8, -3.2, -n * 0.8, -7.6, -n * 0.77, -3.2)], (n) => ['rgba(201,160,255,.6)', C_(-n * 0.35, 0, 2.6)]] },
    proj: {
      spd: 3600, life: 1.2, r: 2, trail: 14,
      draw(c, p) {
        const a = Math.atan2(p.vy, p.vx), tr = p.tr;
        c.lineCap = 'round'; for (let i = 1; i < tr.length; i++) { const k = i / tr.length; c.strokeStyle = rgba(i % 2 ? [190, 140, 255] : [120, 230, 255], k * 0.55); c.lineWidth = 3 * k; c.beginPath(); c.moveTo(tr[i - 1][0], tr[i - 1][1]); c.lineTo(tr[i][0], tr[i][1]); c.stroke(); }
        c.save(); c.translate(p.x, p.y); c.rotate(a + p.t * 9); c.fillStyle = 'rgba(225,200,255,.95)'; c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 0.5; c.beginPath(); c.moveTo(5, 0); c.lineTo(0, 2.3); c.lineTo(-4, 0); c.lineTo(0, -2.3); c.closePath(); c.fill(); c.stroke(); c.restore();
        c.fillStyle = 'rgba(190,140,255,.28)'; c.beginPath(); c.arc(p.x, p.y, 7, 0, 6.2832); c.fill();
      },
    },
    hit(h, p) {
      if (crystallize(h.bd, h.seg, h.x, h.y)) {
        try { emitLog('Geode Rifle · crystal takes hold (' + (h.seg.label || h.seg.kind) + ')', 'bad'); } catch (er) {}
        RINGS.push({ x: h.x, y: h.y, t: 0, life: 0.45, r: 4, col: [200, 160, 255] }); flare(h.x, h.y, [230, 210, 255], 12);
        for (let i = 0; i < 12; i++) { const a = Math.random() * 6.2832, sp = 80 + Math.random() * 200; SHARDS.push({ x: h.x, y: h.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 18, s: 0.9 + Math.random() * 1.6, t: 0, life: 0.8 + Math.random() * 0.6, col: Math.random() < 0.5 ? [200, 160, 255] : [130, 230, 255], k: Math.random() }); }
      }
    },
  });


  // ======================================================================================
  // Batch 6: seven more from-scratch effects (own state, own rules, own rendering).
  // ======================================================================================
  const at = (e, f) => ({ x: e.ax + (e.bx - e.ax) * f, y: e.ay + (e.by - e.ay) * f, r: e.ra + (e.rb - e.ra) * f });
  function capsule(c, e, f0, f1, grow) {
    const p0 = at(e, f0), p1 = at(e, f1), dx = p1.x - p0.x, dy = p1.y - p0.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, g = grow || 0;
    c.moveTo(p0.x + nx * (p0.r + g), p0.y + ny * (p0.r + g)); c.lineTo(p1.x + nx * (p1.r + g), p1.y + ny * (p1.r + g)); c.lineTo(p1.x - nx * (p1.r + g), p1.y - ny * (p1.r + g)); c.lineTo(p0.x - nx * (p0.r + g), p0.y - ny * (p0.r + g)); c.closePath();
    c.moveTo(p0.x + p0.r + g, p0.y); c.arc(p0.x, p0.y, p0.r + g, 0, 6.2832, true); c.moveTo(p1.x + p1.r + g, p1.y); c.arc(p1.x, p1.y, p1.r + g, 0, 6.2832, true); // arcs run the same way as the quad so overlaps merge instead of cancelling
  }
  const damp = (bd, seg, k) => withBody(bd, () => { for (const i of [seg.a, seg.b]) { const q = P[i]; q.px = q.x - (q.x - q.px) * k; q.py = q.y - (q.y - q.py) * k; } });
  const sideOf = (x) => (x < 0 ? -1 : 1);

  // ---------- 1. DISINTEGRATE: the part turns to ash from the hit point outward, then is gone ----------
  const DIS = [];
  function disintegrate(bd, seg, s) { if (DIS.some((d) => d.seg === seg)) return false; DIS.push({ bd, seg, age: 0, dur: 2.1, f: Math.max(0, Math.min(1, s / (seg.len || 1))), seed: Math.random() * 90, acc: 0 }); return true; }
  STEPS.push((dt) => {
    for (let i = DIS.length - 1; i >= 0; i--) {
      const d = DIS[i]; d.age += dt; let e; try { e = ends(d); } catch (er) { DIS.splice(i, 1); continue; }
      const k = Math.min(1, d.age / d.dur), reach = Math.max(d.f, 1 - d.f) + 0.05, lo = Math.max(0, d.f - k * reach), hi = Math.min(1, d.f + k * reach);
      damp(d.bd, d.seg, 0.5);
      d.acc += dt * 70;
      while (d.acc > 1) {
        d.acc--; const f = Math.random() < 0.5 ? lo + Math.random() * 0.06 : hi - Math.random() * 0.06, q = at(e, Math.max(0, Math.min(1, f))), ember = Math.random() < 0.3;
        PF.push({ x: q.x + (Math.random() - 0.5) * q.r, y: q.y + (Math.random() - 0.5) * q.r, vx: (Math.random() - 0.5) * 40, vy: -30 - Math.random() * 60, t: 0, life: 0.9 + Math.random() * 0.9, r: ember ? 0.9 : 1 + Math.random() * 1.2, col: ember ? [255, 150 + Math.random() * 90, 50] : (Math.random() < 0.5 ? [90, 88, 94] : [200, 198, 205]), g: -25 });
      }
      if (d.age >= d.dur) {
        const m = at(e, 0.5); puff(m.x, m.y, [120, 118, 124], 36, 200, 1.4, 2.2, -20); puff(m.x, m.y, [255, 170, 70], 14, 260, 0.6, 1.4, 0); flare(m.x, m.y, [255, 210, 150], 16); RINGS.push({ x: m.x, y: m.y, t: 0, life: 0.5, r: 5, col: [255, 170, 80] });
        inBody(d.bd, () => { const before = new Set(segs.filter((q) => q.connected === false)); let cut = false; try { cut = cutLimbAt(d.seg, d.seg.len * 0.5, []); } catch (er) {} if (cut) for (const q of segs) if (q.connected === false && !before.has(q)) q.gone = true; else {} else impulse(d.seg, 0.5, 0, -1, 18); });
        DIS.splice(i, 1);
      }
    }
  });
  DRAWS.push((c) => {
    for (const d of DIS) {
      let e; try { e = ends(d); } catch (er) { continue; }
      const k = Math.min(1, d.age / d.dur), reach = Math.max(d.f, 1 - d.f) + 0.05, lo = Math.max(0, d.f - k * reach), hi = Math.min(1, d.f + k * reach);
      c.save(); c.fillStyle = 'rgba(58,57,62,' + (0.55 + 0.35 * k) + ')'; c.beginPath(); capsule(c, e, lo, hi, 0.4); c.fill('nonzero');
      c.fillStyle = 'rgba(150,148,156,.5)'; for (let j = 0; j < 14; j++) { const q = at(e, lo + (hi - lo) * rr(d.seed, j)), o = (rr(d.seed, j + 30) - 0.5) * q.r * 1.8; c.fillRect(q.x + o, q.y + (rr(d.seed, j + 60) - 0.5) * q.r, 0.8, 0.8); }
      c.globalCompositeOperation = 'lighter';
      for (const f of [lo, hi]) { if (f <= 0.001 && f === lo && d.f > 0.02) continue; const q = at(e, f), dx = e.bx - e.ax, dy = e.by - e.ay, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, w = q.r + 1.6, fl = 0.7 + 0.3 * Math.sin(d.age * 40 + f * 9); const g = c.createRadialGradient(q.x, q.y, 0, q.x, q.y, w * 2.4); g.addColorStop(0, 'rgba(255,230,170,' + 0.55 * fl + ')'); g.addColorStop(1, 'rgba(255,90,20,0)'); c.fillStyle = g; c.beginPath(); c.arc(q.x, q.y, w * 2.4, 0, 6.2832); c.fill(); c.strokeStyle = 'rgba(255,245,210,' + fl + ')'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(q.x + nx * w, q.y + ny * w); c.lineTo(q.x - nx * w, q.y - ny * w); c.stroke(); c.strokeStyle = 'rgba(255,120,30,.9)'; c.lineWidth = 2.2; c.globalAlpha = 0.45; c.stroke(); c.globalAlpha = 1; }
      c.restore();
    }
  });

  // ---------- 2. SPIRIT WAVE: charge the orb, then a layered ki beam that shoves everything in it ----------
  const WAVE = [];
  STEPS.push((dt) => {
    for (let i = WAVE.length - 1; i >= 0; i--) {
      const w = WAVE[i]; w.t += dt; const dx = Math.cos(w.a), dy = Math.sin(w.a);
      if (w.t < w.charge) { for (let k = 0; k < 3; k++) { const a = Math.random() * 6.2832, r = 36 + Math.random() * 40; PF.push({ x: w.x + Math.cos(a) * r, y: w.y + Math.sin(a) * r, vx: -Math.cos(a) * r * 3.4, vy: -Math.sin(a) * r * 3.4, t: 0, life: 0.28, r: 1.1, col: [150, 235, 255], g: 0 }); } continue; }
      if (!w.fired) { w.fired = 1; w.L = rayRoomLen(w.x, w.y, dx, dy, 1700); try { fr0(w.g.id, w.x, w.y, dx, dy, true); } catch (er) {} flare(w.x, w.y, [200, 245, 255], 26); RINGS.push({ x: w.x, y: w.y, t: 0, life: 0.45, r: 8, col: [160, 240, 255] }); try { shakeBump(0.55); } catch (er) {} }
      forBodies((b) => { if (b.caged) return; for (const sg of segs) { if (sg.gone) continue; const A = P[sg.a], B = P[sg.b], mx = (A.x + B.x) / 2 - w.x, my = (A.y + B.y) / 2 - w.y, al = mx * dx + my * dy, pe = Math.abs(-mx * dy + my * dx); if (al > 0 && al < w.L && pe < w.W) impulse(sg, 0.5, dx, dy, 24 * (dt * 60)); } });
      for (const o of PROPS) { const mx = o.x - w.x, my = o.y - w.y, al = mx * dx + my * dy, pe = Math.abs(-mx * dy + my * dx); if (al > 0 && al < w.L && pe < w.W) { o.vx += dx * 1800 * dt; o.vy += dy * 1800 * dt; } }
      const ex = w.x + dx * w.L, ey = w.y + dy * w.L; if (Math.random() < 0.8) puff(ex, ey, [170, 240, 255], 2, 260, 0.35, 1.4, 300);
      if (w.t > w.charge + w.dur) { RINGS.push({ x: ex, y: ey, t: 0, life: 0.5, r: 6, col: [170, 240, 255] }); WAVE.splice(i, 1); }
    }
  });
  DRAWS.push((c) => {
    for (const w of WAVE) {
      const dx = Math.cos(w.a), dy = Math.sin(w.a); c.save(); c.globalCompositeOperation = 'lighter';
      if (w.t < w.charge) { const k = w.t / w.charge, r = 3 + 10 * k * k; const g = c.createRadialGradient(w.x, w.y, 0, w.x, w.y, r * 2.4); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.35, 'rgba(150,235,255,.7)'); g.addColorStop(1, 'rgba(60,150,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(w.x, w.y, r * 2.4, 0, 6.2832); c.fill(); c.strokeStyle = 'rgba(190,245,255,' + 0.6 * k + ')'; c.lineWidth = 0.6; for (let j = 0; j < 8; j++) { const a = w.t * 9 + j * 0.785; c.beginPath(); c.moveTo(w.x + Math.cos(a) * r * 1.2, w.y + Math.sin(a) * r * 1.2); c.lineTo(w.x + Math.cos(a) * r * 2.8, w.y + Math.sin(a) * r * 2.8); c.stroke(); } c.restore(); continue; }
      const tt = w.t - w.charge, env = Math.min(1, tt / 0.07) * Math.min(1, (w.dur - tt) / 0.3), W = w.W * Math.max(0, env) * (1 + 0.06 * Math.sin(tt * 60)), ex = w.x + dx * w.L, ey = w.y + dy * w.L;
      c.lineCap = 'round';
      for (const [wm, col, al] of [[2.3, [40, 120, 255], 0.2], [1.5, [90, 200, 255], 0.35], [0.95, [170, 240, 255], 0.6], [0.5, [255, 255, 255], 0.95]]) { c.strokeStyle = rgba(col, al * env); c.lineWidth = W * wm; c.beginPath(); c.moveTo(w.x, w.y); c.lineTo(ex, ey); c.stroke(); }
      c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 0.9; for (let j = 0; j < 9; j++) { const f = ((tt * 3.2 + j / 9) % 1), px = w.x + dx * w.L * f, py = w.y + dy * w.L * f, o = Math.sin(j * 7.3 + tt * 20) * W * 0.5; c.beginPath(); c.moveTo(px - dy * o, py + dx * o); c.lineTo(px - dy * o + dx * 26, py + dx * 0 + o * 0 + dy * 26 + dx * 0); c.stroke(); }
      const g = c.createRadialGradient(ex, ey, 0, ex, ey, W * 3); g.addColorStop(0, 'rgba(255,255,255,' + 0.9 * env + ')'); g.addColorStop(0.4, 'rgba(120,220,255,' + 0.5 * env + ')'); g.addColorStop(1, 'rgba(40,120,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(ex, ey, W * 3, 0, 6.2832); c.fill();
      const g2 = c.createRadialGradient(w.x, w.y, 0, w.x, w.y, W * 2.2); g2.addColorStop(0, 'rgba(255,255,255,' + env + ')'); g2.addColorStop(1, 'rgba(80,170,255,0)'); c.fillStyle = g2; c.beginPath(); c.arc(w.x, w.y, W * 2.2, 0, 6.2832); c.fill();
      c.restore();
    }
  });

  // ---------- 3. STARFALL: mark a spot, a sigil burns on the floor, then a column of light drops from the sky ----------
  const STAR = [];
  STEPS.push((dt) => {
    for (let i = STAR.length - 1; i >= 0; i--) {
      const q = STAR[i]; q.t += dt;
      if (q.t < q.warn) { if (Math.random() < 0.7) PF.push({ x: q.x + (Math.random() - 0.5) * 70, y: -1, vx: 0, vy: -60 - Math.random() * 90, t: 0, life: 0.6, r: 1.1, col: [255, 240, 160], g: 0 }); continue; }
      if (!q.fired) {
        q.fired = 1; explode(q.x, -6, 0.8); try { shakeBump(0.7); } catch (er) {}
        RINGS.push({ x: q.x, y: -3, t: 0, life: 0.6, r: 10, col: [255, 240, 170] }); RINGS.push({ x: q.x, y: -3, t: 0, life: 0.9, r: 4, col: [255, 180, 90] }); flare(q.x, -8, [255, 250, 210], 30);
        puff(q.x, -4, [255, 220, 130], 40, 520, 0.8, 2, 300); puff(q.x, -4, [120, 100, 80], 24, 260, 1.2, 2.4, 200);
        forBodies((b) => { if (b.caged) return; for (const sg of segs) { if (sg.gone) continue; const A = P[sg.a], B = P[sg.b], mx = (A.x + B.x) / 2 - q.x, d = Math.abs(mx); if (d < 90) impulse(sg, 0.5, sideOf(mx) * 0.45, -1, 70 * (1 - d / 90)); } });
        for (const o of PROPS) { const d = Math.abs(o.x - q.x); if (d < 110) { o.vy -= 700 * (1 - d / 110); o.vx += sideOf(o.x - q.x) * 300 * (1 - d / 110); } }
      }
      if (q.t > q.warn + 0.7) STAR.splice(i, 1);
    }
  });
  DRAWS.push((c) => {
    for (const q of STAR) {
      c.save(); c.globalCompositeOperation = 'lighter';
      if (q.t < q.warn + 0.1) {
        const k = Math.min(1, q.t / 0.25), fl = 0.6 + 0.4 * Math.sin(q.t * 30); c.strokeStyle = 'rgba(255,225,120,' + 0.9 * k * fl + ')'; c.lineWidth = 1.2;
        for (const [rx, ry] of [[52, 7], [38, 5], [24, 3.2]]) { c.beginPath(); c.ellipse(q.x, -1.5, rx * k, ry * k, 0, 0, 6.2832); c.stroke(); }
        for (let j = 0; j < 10; j++) { const a = q.t * 2.2 + j * 0.628, x = q.x + Math.cos(a) * 45 * k, y = -1.5 + Math.sin(a) * 6 * k; c.fillStyle = 'rgba(255,240,170,' + 0.9 * k + ')'; c.fillRect(x - 0.8, y - 0.8, 1.6, 1.6); }
        c.strokeStyle = 'rgba(255,225,120,' + 0.35 * k + ')'; c.lineWidth = 0.6; c.beginPath(); c.moveTo(q.x, -1.5); c.lineTo(q.x, TOP); c.stroke();
      }
      if (q.fired) {
        const tt = q.t - q.warn, env = Math.max(0, 1 - tt / 0.6), W = 20 * (0.5 + 0.5 * Math.min(1, tt * 14)) * env + 2;
        for (const [wm, col, al] of [[2.8, [255, 160, 60], 0.18], [1.8, [255, 215, 110], 0.35], [1, [255, 245, 200], 0.7], [0.45, [255, 255, 255], 0.95]]) { c.fillStyle = rgba(col, al * env); c.fillRect(q.x - W * wm * 0.5, TOP - 30, W * wm, -TOP + 30 + 2); }
        c.strokeStyle = 'rgba(255,250,215,' + 0.9 * env + ')'; c.lineWidth = 1; for (let j = 0; j < 8; j++) { const f = (tt * 4 + j / 8) % 1, x = q.x + Math.sin(j * 5.1) * W * 0.9, y = TOP + (-TOP) * f; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(j) * 2, y + 22); c.stroke(); }
        const g = c.createRadialGradient(q.x, -3, 0, q.x, -3, 70 * env + 8); g.addColorStop(0, 'rgba(255,255,255,' + 0.9 * env + ')'); g.addColorStop(0.3, 'rgba(255,215,120,' + 0.55 * env + ')'); g.addColorStop(1, 'rgba(255,120,30,0)'); c.fillStyle = g; c.beginPath(); c.arc(q.x, -3, 70 * env + 8, 0, 6.2832); c.fill();
        c.strokeStyle = 'rgba(255,230,150,' + 0.8 * env + ')'; c.lineWidth = 0.8; for (let j = 0; j < 9; j++) { const a = Math.PI + (j / 8) * Math.PI, ln = (30 + rr(q.x, j) * 60) * (1 - env * 0.4); c.beginPath(); c.moveTo(q.x, -1); c.lineTo(q.x + Math.cos(a) * ln, -1 + Math.sin(a) * ln * 0.45); c.stroke(); }
      }
      c.restore();
    }
  });

  // ---------- 4. CORDYCEPS: tendrils spread under the skin, the part twitches like a puppet, fruiting bodies sprout and burst ----------
  const CORD = [];
  function cordyceps(bd, seg, s) { if (CORD.some((d) => d.seg === seg)) return false; CORD.push({ bd, seg, age: 0, dur: 6, f: Math.max(0.05, Math.min(0.95, s / (seg.len || 1))), seed: Math.random() * 90, tw: 0 }); return true; }
  STEPS.push((dt) => {
    for (let i = CORD.length - 1; i >= 0; i--) {
      const d = CORD[i]; d.age += dt; d.tw += dt; let e; try { e = ends(d); } catch (er) { CORD.splice(i, 1); continue; }
      if (d.tw > 0.26 && d.age > 0.8) { d.tw = 0; const a = Math.random() * 6.2832; inBody(d.bd, () => impulse(d.seg, 0.5, Math.cos(a), Math.sin(a) - 0.3, 13)); if (Math.random() < 0.6) { const q = at(e, Math.random()); PF.push({ x: q.x, y: q.y, vx: (Math.random() - 0.5) * 30, vy: -40 - Math.random() * 40, t: 0, life: 1.2, r: 1.1, col: [225, 190, 70], g: -10 }); } }
      if (d.age >= d.dur) { const m = at(e, 0.5); puff(m.x, m.y, [225, 195, 80], 34, 150, 1.5, 2.2, -15); puff(m.x, m.y, [255, 120, 40], 10, 200, 0.7, 1.3, 0); RINGS.push({ x: m.x, y: m.y, t: 0, life: 0.5, r: 5, col: [235, 190, 70] }); flare(m.x, m.y, [255, 220, 120], 12); CORD.splice(i, 1); }
    }
  });
  DRAWS.push((c) => {
    for (const d of CORD) {
      let e; try { e = ends(d); } catch (er) { continue; }
      const gr = Math.min(1, d.age / 1.6), dx = e.bx - e.ax, dy = e.by - e.ay, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux, o = at(e, d.f);
      c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
      for (let b = 0; b < 8; b++) {
        const dir = b % 2 ? 1 : -1, ang = (rr(d.seed, b) - 0.5) * 2.4, len = (0.35 + rr(d.seed, b + 9) * 0.65) * L * 1.1 * gr, pts = [[o.x, o.y]];
        for (let k = 1; k <= 8; k++) { const f = k / 8, along = (b < 4 ? 1 : -1) * len * f, wig = Math.sin(f * 7 + d.seed + b) * o.r * 0.5 * f; pts.push([o.x + ux * along + nx * (wig + dir * o.r * 0.3 * Math.sin(ang * f * 3)), o.y + uy * along + ny * (wig + dir * o.r * 0.3 * Math.sin(ang * f * 3))]); }
        for (const [w, col] of [[2.2, 'rgba(60,35,10,.55)'], [1.1, 'rgba(210,150,50,.95)'], [0.45, 'rgba(255,225,130,.9)']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); pts.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.stroke(); }
        const t = pts[pts.length - 1]; c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,200,80,' + (0.6 + 0.4 * Math.sin(d.age * 6 + b)) + ')'; c.beginPath(); c.arc(t[0], t[1], 1.5, 0, 6.2832); c.fill(); c.restore();
      }
      const fruit = Math.max(0, Math.min(1, (d.age - 1.3) / 1.5));
      for (let k = 0; k < 4; k++) {
        const f = 0.15 + 0.7 * rr(d.seed, k + 50), side = k % 2 ? 1 : -1, base = at(e, f), h = (5 + 6 * rr(d.seed, k + 60)) * fruit, sway = Math.sin(d.age * 3 + k) * 1.2;
        const tx = base.x + nx * side * (base.r + h) + ux * sway, ty = base.y + ny * side * (base.r + h) + uy * sway;
        c.strokeStyle = 'rgba(230,205,150,.95)'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(base.x + nx * side * base.r, base.y + ny * side * base.r); c.lineTo(tx, ty); c.stroke();
        c.fillStyle = 'rgba(255,150,40,.95)'; c.beginPath(); c.ellipse(tx, ty, 2.6 * fruit + 0.2, 1.7 * fruit + 0.2, Math.atan2(ny * side, nx * side), 0, 6.2832); c.fill();
        c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(tx, ty, 0, tx, ty, 7 * fruit + 1); g.addColorStop(0, 'rgba(255,220,100,' + 0.6 * (0.6 + 0.4 * Math.sin(d.age * 5 + k * 2)) + ')'); g.addColorStop(1, 'rgba(255,140,30,0)'); c.fillStyle = g; c.beginPath(); c.arc(tx, ty, 7 * fruit + 1, 0, 6.2832); c.fill(); c.restore();
      }
      c.restore();
    }
  });

  // ---------- 5. SHRED: a saw disc lodges, spins, sprays gore and grinds the part off ----------
  // (projectile based; see the gun definition below)

  // ---------- 6. EARTHSPIKE: a travelling wave of stone spikes erupts from the floor ----------
  const PIL = [], CRACK = [];
  function spikeWave(g, x, y, a) {
    const sd = Math.cos(a) >= 0 ? 1 : -1, start = x + sd * 14, n = Math.min(14, Math.floor((sd > 0 ? ROOM - start : start + ROOM) / 30));
    CRACK.push({ x0: start, x1: start + sd * n * 30, t: 0, life: 2.4, seed: Math.random() * 50 });
    for (let i = 0; i < n; i++) PIL.push({ g, x: start + sd * (i + 1) * 30, delay: i * 0.065, t: 0, h: 62 + Math.random() * 46 + (i / n) * 26, w: 12 + Math.random() * 6, seed: Math.random() * 90, fired: 0, hold: 1 });
  }
  STEPS.push((dt) => {
    for (const k of CRACK) k.t += dt; for (let i = CRACK.length - 1; i >= 0; i--) if (CRACK[i].t > CRACK[i].life) CRACK.splice(i, 1);
    for (let i = PIL.length - 1; i >= 0; i--) {
      const q = PIL[i]; q.t += dt;
      if (!q.fired && q.t >= q.delay) {
        q.fired = 1; puff(q.x, -2, [150, 130, 110], 10, 190, 0.8, 2, 120); puff(q.x, -2, [90, 80, 70], 6, 140, 0.6, 1.6, 300); try { shakeBump(0.12); } catch (er) {} emitSound('thud', 0.7);
        let hit = false;
        forBodies((b) => { if (b.caged) return; for (const sg of segs) { if (sg.gone) continue; const A = P[sg.a], B = P[sg.b], mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2; if (Math.abs(mx - q.x) < q.w + 6 && my > -q.h - 20) { impulse(sg, 0.5, 0, -1, 50 * (1 - Math.abs(mx - q.x) / (q.w + 8)) + 10); hit = true; } } });
        for (const o of PROPS) if (Math.abs(o.x - q.x) < q.w + 8) o.vy -= 650;
        if (hit && q.g.E > 0) { try { fr0(q.g.id, q.x, 2, 0, -1, true); } catch (er) {} }
      }
      if (q.t > q.delay + 0.1 + q.hold) { for (let j = 0; j < 14; j++) { const a = -Math.PI * Math.random(), sp = 80 + Math.random() * 240; SHARDS.push({ x: q.x + (Math.random() - 0.5) * q.w, y: -Math.random() * q.h * 0.8, vx: Math.cos(a) * sp * 0.6, vy: Math.sin(a) * sp * 0.3, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 12, s: 1.2 + Math.random() * 2.6, t: 0, life: 1 + Math.random() * 0.8, col: Math.random() < 0.5 ? [120, 108, 96] : [80, 74, 68], k: 0 }); } puff(q.x, -3, [140, 125, 110], 8, 150, 0.7, 2, 100); PIL.splice(i, 1); }
    }
  });
  DRAWS.push((c) => {
    for (const k of CRACK) { const f = Math.min(1, k.t / 0.5), a = 1 - Math.max(0, (k.t - 1.6) / 0.8); c.strokeStyle = 'rgba(25,20,18,' + 0.9 * a + ')'; c.lineWidth = 1.1; c.beginPath(); const n = 24; for (let i = 0; i <= n * f; i++) { const x = k.x0 + (k.x1 - k.x0) * (i / n), y = -0.6 - rr(k.seed, i) * 1.6; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
    for (const q of PIL) {
      if (!q.fired) continue; const tt = q.t - q.delay, r = Math.min(1, tt / 0.1), ease = 1 - Math.pow(1 - r, 3), crumble = Math.max(0, (tt - 0.1 - q.hold + 0.25) / 0.25), h = q.h * ease, w = q.w;
      const pts = [[q.x - w, 0], [q.x - w * 0.85, -h * 0.35], [q.x - w * 0.45, -h * 0.72], [q.x - w * 0.08, -h], [q.x + w * 0.4, -h * 0.66], [q.x + w * 0.8, -h * 0.3], [q.x + w, 0]];
      const g = c.createLinearGradient(q.x - w, 0, q.x + w, 0); g.addColorStop(0, 'rgb(150,136,122)'); g.addColorStop(0.5, 'rgb(98,88,78)'); g.addColorStop(1, 'rgb(52,47,44)');
      c.save(); c.globalAlpha = 1 - crumble * 0.7; c.fillStyle = g; c.strokeStyle = 'rgba(20,16,14,.85)'; c.lineWidth = 0.6; c.lineJoin = 'round'; c.beginPath(); pts.forEach((p2, i) => (i ? c.lineTo(p2[0], p2[1]) : c.moveTo(p2[0], p2[1]))); c.closePath(); c.fill(); c.stroke();
      c.strokeStyle = 'rgba(210,195,175,.55)'; c.lineWidth = 0.6; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); c.lineTo(pts[1][0], pts[1][1]); c.lineTo(pts[2][0], pts[2][1]); c.lineTo(pts[3][0], pts[3][1]); c.stroke();
      c.strokeStyle = 'rgba(15,12,10,.6)'; c.lineWidth = 0.5; for (let j = 0; j < 3; j++) { const y0 = -h * (0.2 + 0.2 * j), x0 = q.x + (rr(q.seed, j) - 0.5) * w; c.beginPath(); c.moveTo(x0 - w * 0.3, y0); c.lineTo(x0, y0 - 5); c.lineTo(x0 + w * 0.25, y0 + 2); c.stroke(); }
      c.restore();
    }
  });

  // ---------- 7. SOUL RIP: a ghost double rises out of the body while the body locks up ----------
  const SOUL = [];
  function soulRip(bd, x, y) { if (SOUL.some((d) => d.bd === bd && d.age < 2.4)) return false; SOUL.push({ bd, age: 0, dur: 3.4, ox: x, oy: y, seed: Math.random() * 40 }); return true; }
  STEPS.push((dt) => {
    for (let i = SOUL.length - 1; i >= 0; i--) {
      const d = SOUL[i]; d.age += dt;
      try { withBody(d.bd, () => { const k = Math.min(1, d.age / 0.3) * (d.age > d.dur - 0.5 ? Math.max(0, (d.dur - d.age) / 0.5) : 1); for (const sg of segs) { if (sg.gone) continue; for (const j of [sg.a, sg.b]) { const q = P[j]; q.px = q.x - (q.x - q.px) * (1 - 0.88 * k); q.py = q.y - (q.y - q.py) * (1 - 0.88 * k); } } }); } catch (er) { SOUL.splice(i, 1); continue; }
      if (d.age < d.dur - 0.4 && Math.random() < 0.8) { const o = withBody(d.bd, () => { const c = P[SEG.chest.a]; return { x: c.x, y: c.y }; }); PF.push({ x: d.ox + (o.x - d.ox) * Math.random(), y: d.oy + (o.y - d.oy) * Math.random(), vx: (Math.random() - 0.5) * 50, vy: -50 - Math.random() * 70, t: 0, life: 1.2, r: 1.5, col: [130, 245, 235], g: -20 }); }
      if (d.age >= d.dur) { const o = withBody(d.bd, () => { const c = P[SEG.chest.a]; return { x: c.x, y: c.y - 80 }; }); puff(o.x, o.y, [150, 250, 240], 26, 150, 1.1, 1.6, -30); flare(o.x, o.y, [200, 255, 250], 18); SOUL.splice(i, 1); }
    }
  });
  DRAWS.push((c) => {
    for (const d of SOUL) {
      const k = Math.min(1, d.age / 0.9), fade = Math.min(1, (d.dur - d.age) / 0.7), ease = 1 - Math.pow(1 - k, 2);
      let list; try { list = withBody(d.bd, () => segs.filter((s) => !s.gone && s.connected !== false).map((s) => { const A = P[s.a], B = P[s.b]; return { ax: A.x, ay: A.y, bx: B.x, by: B.y, ra: s.ra || 4, rb: s.rb || 4 }; })); } catch (er) { continue; }
      c.save(); c.globalCompositeOperation = 'lighter';
      for (let j = 3; j >= 0; j--) {
        const off = ease * (44 + j * 9), sw = Math.sin(d.age * 2.2 + j * 0.7 + d.seed) * 6 * ease, al = (j === 0 ? 0.62 : 0.2 / j) * fade;
        c.save(); c.translate(sw, -off);
        c.globalCompositeOperation = j === 0 ? 'source-over' : 'lighter';
        c.fillStyle = j === 0 ? rgba([170, 255, 245], al) : rgba([90, 210, 255], al);
        c.beginPath(); for (const e of list) capsule(c, e, 0, 1, j === 0 ? 0.3 : 1 + j * 0.7); c.fill('nonzero');
        if (j === 0) { c.globalCompositeOperation = 'lighter'; c.strokeStyle = rgba([210, 255, 250], 0.55 * fade); c.lineWidth = 0.8; c.stroke(); }
        c.restore();
      }
      c.globalCompositeOperation = 'lighter';
      const head = list[0]; if (head) { const hx = head.ax + sw0(d), hy = head.ay - ease * 44; const g = c.createRadialGradient(hx, hy, 0, hx, hy, 18); g.addColorStop(0, 'rgba(210,255,250,' + 0.6 * fade + ')'); g.addColorStop(1, 'rgba(90,220,230,0)'); c.fillStyle = g; c.beginPath(); c.arc(hx, hy, 18, 0, 6.2832); c.fill(); }
      c.strokeStyle = 'rgba(150,255,240,' + 0.5 * fade + ')'; c.lineWidth = 0.7;
      for (let j = 0; j < 5; j++) { const e = list[(j * 3) % list.length], x0 = (e.ax + e.bx) / 2, y0 = (e.ay + e.by) / 2; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x0 + Math.sin(d.age * 3 + j) * 6, y0 - ease * 30, x0 + Math.sin(d.age * 2 + j * 2) * 8 + sw0(d), y0 - ease * 44); c.stroke(); }
      c.restore();
    }
  });
  const sw0 = (d) => Math.sin(d.age * 2.2 + d.seed) * 6 * (1 - Math.pow(1 - Math.min(1, d.age / 0.9), 2));

  LIST.push(
    {
      id: 'disintegrator', n: 'Disintegrator', fam: 'Sci-fi', col: [255, 190, 110], snd: 'laser', E: 30, m: 0.001,
      desc: 'A grey-white beam that turns flesh to ash. The part glows at the edges, crumbles into drifting ash from the hit point outward, then is gone',
      art: { kind: 'rifle', len: 44, body: '#44444a', acc: '#ffc27a', extra: [(n) => ['#ffc27a', C_(-n * 0.3, 0, 3.4)], (n) => ['#ffffff', C_(-n * 0.3, 0, 1.6)], (n) => ['rgba(255,194,122,.6)', R_(-n * 0.8, -5.6, n * 0.4, 1.2)]] },
      proj: { spd: 6200, life: 0.7, r: 1.5, trail: 10 },
      hit(h, p) { if (disintegrate(h.bd, h.seg, h.s)) { try { emitLog('Disintegrator · the flesh begins to turn to ash (' + (h.seg.label || h.seg.kind) + ')', 'bad'); } catch (er) {} flare(h.x, h.y, [255, 230, 190], 12); puff(h.x, h.y, [255, 190, 100], 12, 180, 0.6, 1.3, 0); } },
    },
    {
      id: 'spirit_cannon', n: 'Spirit Cannon', fam: 'Anime', col: [120, 220, 255], snd: 'boom', E: 2400, m: 0.02,
      desc: 'Charge the orb for half a second, then a huge layered spirit wave fires. It pierces and shoves everything in its path across the room',
      art: { kind: 'cannon', len: 38, body: '#27405c', acc: '#9be8ff', extra: [(n) => ['rgba(155,232,255,.55)', C_(-1, 0, 7)], (n) => ['#e6fbff', C_(-1, 0, 3.6)], (n) => ['#9be8ff', R_(-n * 0.85, -5.8, n * 0.5, 1) + R_(-n * 0.85, 4.8, n * 0.5, 1)]] },
      shot(g, x, y, a) { WAVE.push({ g, x, y, a, t: 0, charge: 0.55, dur: 0.95, W: 15, fired: 0, L: 800 }); },
    },
    {
      id: 'starfall_rifle', n: 'Star-Fall Rifle', fam: 'Anime', col: [255, 230, 130], snd: 'sniper', E: 0, m: 0,
      desc: 'The shot marks a spot. A golden sigil burns on the floor, then a star falls from the sky in a column of light and a shockwave',
      art: { kind: 'rifle', len: 50, body: '#4a3a1c', acc: '#ffe27a', extra: [(n) => ['#ffe27a', P_(-n * 0.3, -6, -n * 0.3 + 2, -10, -n * 0.3 + 4, -6, -n * 0.3 + 8, -4.4, -n * 0.3 + 4, -3.2, -n * 0.3 + 2, 0.5, -n * 0.3, -3.2, -n * 0.3 - 4, -4.4)], (n) => ['rgba(255,226,122,.5)', C_(-n * 0.3 + 2, -5.6, 5)]] },
      proj: {
        spd: 4000, life: 1.2, r: 2, trail: 10,
        end(p) { STAR.push({ x: Math.max(-ROOM + 30, Math.min(ROOM - 30, p.x)), t: 0, warn: 0.95, fired: 0 }); },
        draw(c, p) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,235,150,.35)'; c.beginPath(); c.arc(p.x, p.y, 6, 0, 6.2832); c.fill(); c.translate(p.x, p.y); c.rotate(p.t * 8); c.fillStyle = 'rgba(255,250,210,.95)'; c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 1.6 : 4.4, a = (i / 10) * 6.2832; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); c.restore(); },
      },
    },
    {
      id: 'cordyceps_rifle', n: 'Cordyceps Rifle', fam: 'Parasite', col: [235, 185, 70], snd: 'pop', E: 15, m: 0.001,
      desc: 'A fungal spore dart. Golden tendrils spread through the part, it twitches like a puppet, mushrooms sprout, then burst into spores',
      art: { kind: 'rifle', len: 44, body: '#4a3a22', acc: '#f0b84a', extra: [(n) => ['#e8d8a8', P_(-n * 0.5, -3, -n * 0.5, -7, -n * 0.5 + 1.2, -7, -n * 0.5 + 1.2, -3)], (n) => ['#ff9a30', C_(-n * 0.5 + 0.6, -7.4, 2.6)], (n) => ['#e8d8a8', R_(-n * 0.7, -3.6, 1, -3.4)]] },
      proj: { spd: 3200, life: 1.2, r: 1.5, trail: 7 },
      hit(h, p) { if (cordyceps(h.bd, h.seg, h.s)) { try { emitLog('Cordyceps Rifle · fungal tendrils take over (' + (h.seg.label || h.seg.kind) + ')', 'bad'); } catch (er) {} puff(h.x, h.y, [235, 195, 80], 10, 80, 0.8, 1.3, 0); } },
    },
    {
      id: 'saw_shotgun', n: 'Chainsaw Shell Shotgun', fam: 'Heavy', col: [255, 170, 80], snd: 'shotgun', E: 0, m: 0, pellets: 4, spread: 0.12,
      desc: 'Fires four spinning saw discs. A disc that lodges keeps grinding, spraying sparks and gore, until it saws the part off',
      art: { kind: 'cannon', len: 40, body: '#464a50', acc: '#ffaa50', extra: [(n) => ['#2a2d31', C_(-n * 0.3, -7, 4.6)], (n) => ['#c8ccd2', C_(-n * 0.3, -7, 3.4)], (n) => ['#2a2d31', C_(-n * 0.3, -7, 1)]] },
      proj: {
        spd: 2400, life: 4, r: 2.4, trail: 3,
        update(p, dt) {
          if (!p.stuck) return false;
          lodgeTick(p, dt, 0.07, () => {
            const a = Math.random() * 6.2832; for (let i = 0; i < 3; i++) PF.push({ x: p.x, y: p.y, vx: Math.cos(a + i) * (200 + Math.random() * 260), vy: Math.sin(a + i) * (200 + Math.random() * 260) - 90, t: 0, life: 0.35, r: 0.9, col: [255, 190 + Math.random() * 60, 80], g: 500 });
            PF.push({ x: p.x, y: p.y, vx: (Math.random() - 0.5) * 160, vy: -40 - Math.random() * 120, t: 0, life: 0.5, r: 1.3, col: [190, 20, 25], g: 500 });
            impulse(p.stuck.seg, 0.5, Math.random() - 0.5, Math.random() - 0.5, 9);
            if (p.nb >= 20) { let cut = false; try { cut = cutLimbAt(p.stuck.seg, p.stuck.s, []); } catch (er) {} puff(p.x, p.y, [200, 30, 30], 20, 300, 0.6, 1.8, 500); flare(p.x, p.y, [255, 200, 120], 12); if (!cut) impulse(p.stuck.seg, 0.5, 0, -1, 25); }
          }, 20);
          return true;
        },
        draw(c, p) {
          const spin = p.t * (p.stuck ? 60 : 30); c.save(); c.translate(p.x, p.y); c.rotate(spin);
          if (p.stuck) { c.globalAlpha = 0.25; c.fillStyle = '#ffb870'; c.beginPath(); c.arc(0, 0, 7.4, 0, 6.2832); c.fill(); c.globalAlpha = 1; }
          c.fillStyle = '#c8ccd2'; c.strokeStyle = '#30343a'; c.lineWidth = 0.4; c.beginPath(); for (let i = 0; i < 16; i++) { const r = i % 2 ? 4.2 : 6.3, a = (i / 16) * 6.2832; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#4a4e55'; c.beginPath(); c.arc(0, 0, 1.6, 0, 6.2832); c.fill(); c.restore();
        },
      },
      hit() { return 'stick'; },
    },
    {
      id: 'earthspike_driver', n: 'Seismic Pile Driver', fam: 'Heavy', col: [190, 165, 130], snd: 'boom', E: 340, m: 0.01,
      desc: 'Slams the floor. A crack runs along it and stone spikes erupt one after another toward the target, launching and impaling whatever stands on them',
      art: { kind: 'cannon', len: 36, body: '#5a4e40', acc: '#d8b888', extra: [(n) => ['#2e2820', R_(-n * 0.2, 4.6, 10, 8)], (n) => ['#d8b888', P_(-n * 0.7, -4.6, -n * 0.64, -9, -n * 0.58, -4.6)], (n) => ['#d8b888', P_(-n * 0.5, -4.6, -n * 0.44, -7.6, -n * 0.38, -4.6)]] },
      shot(g, x, y, a) { spikeWave(g, x, y, a); },
    },
    {
      id: 'phantom_pistol', n: 'Phantom Pistol', fam: 'Weird', col: [130, 245, 235], snd: 'laser', E: 25, m: 0.001,
      desc: 'A spectral round that rips out the soul. A glowing ghost double rises from the body while the real one locks up, helpless, for three seconds',
      art: { kind: 'pistol', len: 27, body: '#243a40', acc: '#7ff5eb', extra: [(n) => ['rgba(127,245,235,.5)', C_(-n * 0.5, 0, 3.8)], (n) => ['#0e1d20', C_(-n * 0.5, 0, 2.4)], (n) => ['#7ff5eb', C_(-n * 0.5, -0.6, 0.9) + C_(-n * 0.5 + 1.4, 0.8, 0.7)]] },
      proj: {
        spd: 3000, life: 1.2, r: 2, trail: 16,
        draw(c, p) { c.save(); c.globalCompositeOperation = 'lighter'; const tr = p.tr; for (let i = 1; i < tr.length; i++) { const k = i / tr.length; c.strokeStyle = rgba([130, 245, 235], k * 0.45); c.lineWidth = 3.2 * k; c.lineCap = 'round'; c.beginPath(); c.moveTo(tr[i - 1][0] + Math.sin(i + p.t * 20) * 1.2, tr[i - 1][1]); c.lineTo(tr[i][0] + Math.sin(i + 1 + p.t * 20) * 1.2, tr[i][1]); c.stroke(); } const g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, 8); g.addColorStop(0, 'rgba(230,255,252,.95)'); g.addColorStop(1, 'rgba(90,230,225,0)'); c.fillStyle = g; c.beginPath(); c.arc(p.x, p.y, 8, 0, 6.2832); c.fill(); c.restore(); },
      },
      hit(h, p) { if (soulRip(h.bd, h.x, h.y)) { try { emitLog('Phantom Pistol · the soul is ripped out; the body locks up', 'bad'); } catch (er) {} RINGS.push({ x: h.x, y: h.y, t: 0, life: 0.5, r: 5, col: [130, 245, 235] }); flare(h.x, h.y, [210, 255, 250], 16); } },
    }
  );

  // =====================  GUN PACK 2 (41-60)  =====================
  const vg = (c, y0, y1, st) => { const g = c.createLinearGradient(0, y0, 0, y1); st.forEach((col, i) => g.addColorStop(i / (st.length - 1), col)); return g; };
  const NEWL = [];
  const mk = () => { const a = []; NEWL.push(a); return a; };
  const rnd = (a, b) => a + Math.random() * (b - a);
  const TMR = mk();
  STEPS.push((dt) => { for (let i = TMR.length - 1; i >= 0; i--) { const q = TMR[i]; q.t -= dt; if (q.t <= 0) { TMR.splice(i, 1); try { q.f(); } catch (er) { if (fails++ < 4) err(er); } } } });
  const later = (t, f) => TMR.push({ t, f });
  const hrec = (g, bd, seg, s, wd, x, y) => ({ w: g, seg, bd, s, wd, x, y, dx: 1, dy: 0, sp: 0, e: 0 });
  const segW = (bd, seg, s, wd) => withBody(bd, () => toWorld(seg, s, wd));
  const ring = (x, y, col, r) => RINGS.push({ x, y, t: 0, life: 0.5, r, col });
  const hurt = (bd, f) => inBody(bd, f);
  const allSegs = (bd, f) => withBody(bd, () => { for (const sg of segs) if (!sg.gone) f(sg, P[sg.a], P[sg.b]); });
  const fade = (age, dur, inT) => Math.min(1, age / (inT || 0.2)) * (age > dur - 0.4 ? Math.max(0, (dur - age) / 0.4) : 1);
  const mkFx = (list, stepFn, drawFn) => { STEPS.push((dt) => { for (let i = list.length - 1; i >= 0; i--) { const q = list[i]; q.age += dt; if ((q.seg && q.seg.gone) || stepFn(q, dt) === true || q.age > q.dur) list.splice(i, 1); } }); DRAWS.push((c) => { for (const q of list) if (!(q.seg && q.seg.gone)) { c.save(); c.globalCompositeOperation = 'source-over'; drawFn(c, q); c.restore(); } }); };

  // 41 harpoon: rope tether reels the part toward the shooter
  const HARP = mk();
  mkFx(HARP, (q, dt) => { hurt(q.bd, () => { for (const i of [q.seg.a, q.seg.b]) { const p = P[i]; const dx = q.ox - p.x, dy = q.oy - p.y, d = Math.hypot(dx, dy) || 1; p.x += dx / d * 220 * dt * Math.min(1, d / 40); p.y += dy / d * 150 * dt * Math.min(1, d / 40); } }); if (Math.random() < dt * 14) puff(q.ox, q.oy, [180, 200, 220], 1, 60, 0.4, 1, 0); },
    (c, q) => { const p = segW(q.bd, q.seg, q.s, q.wd), k = fade(q.age, q.dur); c.save(); c.globalAlpha = k; c.strokeStyle = '#d8d0b0'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(q.ox, q.oy); const mx = (q.ox + p.x) / 2, my = (q.oy + p.y) / 2 + 8 * Math.sin(q.age * 20) * Math.max(0, 1 - q.age); c.quadraticCurveTo(mx, my, p.x, p.y); c.stroke(); c.strokeStyle = '#6a5a3a'; c.lineWidth = 0.5; c.setLineDash([2, 3]); c.stroke(); c.setLineDash([]); const an = Math.atan2(p.y - q.oy, p.x - q.ox); c.translate(p.x, p.y); c.rotate(an); c.fillStyle = '#c8ccd4'; c.strokeStyle = '#2a2e38'; c.lineWidth = 0.5; c.beginPath(); c.moveTo(4, 0); c.lineTo(-5, -4); c.lineTo(-2, 0); c.lineTo(-5, 4); c.closePath(); c.fill(); c.stroke(); c.fillRect(-14, -0.7, 10, 1.4); c.restore(); });
  LIST.push({ id: 'harpoon_gun', n: 'Harpoon Gun', fam: 'Heavy', col: [200, 210, 225], snd: 'sniper', E: 160, m: 0.004,
    desc: 'Fires a rope-trailing harpoon that sinks into the target, then a winch reels the struck part across the room toward the shooter',
    art: { kind: 'cannon', len: 34, body: '#3a4a5a', acc: '#d8d0b0', extra: [(n) => ['#d8d0b0', C_(-n * 0.4, 6.4, 5)], (n) => ['#5a4a2a', C_(-n * 0.4, 6.4, 3)]] },
    proj: { spd: 3000, life: 1, r: 2.2, trail: 8, draw(c, p) { c.save(); c.translate(p.x, p.y); c.rotate(Math.atan2(p.vy, p.vx)); c.strokeStyle = 'rgba(216,208,176,.9)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-p.t * 3000 + 0, 0); c.lineTo(0, 0); c.stroke(); c.fillStyle = '#c8ccd4'; c.beginPath(); c.moveTo(5, 0); c.lineTo(-4, -3); c.lineTo(-1, 0); c.lineTo(-4, 3); c.fill(); c.restore(); } },
    hit(h, p) { HARP.push({ bd: h.bd, seg: h.seg, s: h.s, wd: h.wd, ox: p.ox, oy: p.oy, age: 0, dur: 1.6 }); E.punctures(h, 1); E.say(h, 'harpooned and reeled in', 1); } });

  // 42 firework launcher: rocket bursts into a coloured star shell that ignites
  LIST.push({ id: 'firework_launcher', n: 'Firework Launcher', fam: 'Weird', col: [255, 120, 200], snd: 'boom', E: 20, m: 0.003,
    desc: 'Launches a sparkling rocket that bursts into a huge coloured star shell. Every spark that lands sets the flesh alight',
    art: { kind: 'cannon', len: 32, body: '#6a1a3a', acc: '#ffd04a', extra: [(n) => ['#ffd04a', R_(-n * 0.8, -5.6, 3, 11)], (n) => ['#4ad0ff', R_(-n * 0.6, -5.6, 3, 11)], (n) => ['#ff4a8a', R_(-n * 0.4, -5.6, 3, 11)]] },
    proj: { spd: 1500, life: 0.85, r: 2.2, grav: 60, trail: 14,
      update(p, dt) { if (Math.random() < 0.9) PF.push({ x: p.x, y: p.y, vx: rnd(-30, 30), vy: rnd(-30, 30), t: 0, life: 0.4, r: rnd(1, 2), col: [[255, 200, 80], [255, 120, 200]][(Math.random() * 2) | 0], g: 60 }); return false; },
      end(p) { const cols = [[255, 90, 90], [255, 210, 80], [90, 220, 255], [200, 120, 255], [120, 255, 160]], c = cols[(Math.random() * 5) | 0], c2 = cols[(Math.random() * 5) | 0]; flare(p.x, p.y, [255, 255, 255], 34); ring(p.x, p.y, c, 12); for (let i = 0; i < 46; i++) { const a = i / 46 * 6.2832, s = rnd(200, 330); PF.push({ x: p.x, y: p.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0, life: rnd(0.8, 1.3), r: 1.8, col: i % 2 ? c : c2, g: 160 }); } for (const b of bodiesNow()) withBody(b, () => { for (const sg of segs) { if (sg.gone) continue; const A = P[sg.a]; const d = Math.hypot(A.x - p.x, A.y - p.y); if (d < 100) { const h = hrec(p.g, b, sg, sg.len / 2, 0, A.x, A.y); E.ignite(h, 1); E.pain(h, 6); impulse(sg, 0.5, (A.x - p.x) / (d || 1), (A.y - p.y) / (d || 1), 40); } } }); } },
    hit() {} });

  // 43 boomerang launcher: a spinning blade goes out and returns, cutting both ways
  const BOOM = mk();
  LIST.push({ id: 'boomerang_launcher', n: 'Boomerang Launcher', fam: 'Weird', col: [255, 200, 90], snd: 'laser', E: 0, m: 0,
    desc: 'Throws a razor boomerang that cuts on the way out, curves back to the shooter, and cuts the target again on the return',
    art: { kind: 'pistol', len: 28, body: '#5a3a1a', acc: '#ffc85a', extra: [(n) => ['#ffc85a', P_(-n * 0.5, -3, -n * 0.5 + 6, -9, -n * 0.5 + 8, -6, -n * 0.5 + 3, -3)]] },
    shot(g, x, y, a) { BOOM.push({ g, x, y, ox: x, oy: y, vx: Math.cos(a) * 900, vy: Math.sin(a) * 900, age: 0, dur: 2.4, rot: 0, back: 0, hits: new Map() }); } });
  STEPS.push((dt) => { for (let i = BOOM.length - 1; i >= 0; i--) { const q = BOOM[i]; q.age += dt; q.rot += dt * 24; if (!q.back && q.age > 0.55) q.back = 1; if (q.back) { const dx = q.ox - q.x, dy = q.oy - q.y, d = Math.hypot(dx, dy) || 1; q.vx += (dx / d * 1300 - q.vx) * Math.min(1, dt * 5); q.vy += (dy / d * 1300 - q.vy) * Math.min(1, dt * 5); if (d < 18) { BOOM.splice(i, 1); continue; } } const px = q.x, py = q.y; q.x += q.vx * dt; q.y += q.vy * dt; PF.push({ x: q.x, y: q.y, vx: 0, vy: 0, t: 0, life: 0.25, r: 2, col: [255, 200, 90], g: 0 }); for (const b of bodiesNow()) withBody(b, () => { for (const sg of segs) { if (sg.gone) continue; const A = P[sg.a], B = P[sg.b], mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2; if (Math.hypot(mx - q.x, my - q.y) < (sg.len || 10) * 0.6 + 6 && !(q.hits.get(sg) > q.age - 0.4)) { q.hits.set(sg, q.age); const ux = q.vx, uy = q.vy, l = Math.hypot(ux, uy) || 1; bladeStroke(q.x - ux / l * 12, q.y - uy / l * 12, q.x + ux / l * 12, q.y + uy / l * 12, 'cut', 900); spark(q.x, q.y, [255, 200, 90], 8); } } }); if (q.age > q.dur || Math.abs(q.x) > ROOM + 40) BOOM.splice(i, 1); } });
  DRAWS.push((c) => { for (const q of BOOM) { c.save(); c.translate(q.x, q.y); c.rotate(q.rot); c.fillStyle = '#e8eef4'; c.strokeStyle = '#6a3a0a'; c.lineWidth = 1; c.beginPath(); c.moveTo(-10, 6); c.quadraticCurveTo(-12, -8, 0, -10); c.quadraticCurveTo(12, -8, 10, 6); c.quadraticCurveTo(0, -2, -10, 6); c.fill(); c.stroke(); c.restore(); } });

  // 44 tesla coil gun: arcs leap from the floor into the body for a while
  const TES = mk();
  mkFx(TES, (q, dt) => { q.tk -= dt; if (q.tk < 0) { q.tk = 0.12; allSegs(q.bd, (sg, A) => { if (Math.random() < 0.3) { const h = hrec(q.g, q.bd, sg, sg.len / 2, 0, A.x, A.y); E.zap(h); E.pain(h, 2); } }); const sgs = withBody(q.bd, () => segs.filter((s) => !s.gone)); q.arcs = [0, 1, 2].map(() => { const sg = sgs[(Math.random() * sgs.length) | 0], A = withBody(q.bd, () => P[sg.a]); return jag(A.x + rnd(-40, 40), 0, A.x, A.y); }); } },
    (c, q) => { const k = fade(q.age, q.dur); c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = k; for (const a of q.arcs || []) for (const [w, col] of [[4, 'rgba(120,160,255,.35)'], [1.2, '#fff']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); a.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke(); } const x = q.x; for (let r = 0; r < 3; r++) { c.strokeStyle = rgba([120, 170, 255], 0.5); c.lineWidth = 1; c.beginPath(); c.ellipse(x, -2, 12 + r * 10 + Math.sin(q.age * 20) * 2, 3 + r, 0, 0, 6.2832); c.stroke(); } c.restore(); });
  LIST.push({ id: 'tesla_coil_gun', n: 'Tesla Coil Gun', fam: 'Sci-fi', col: [130, 170, 255], snd: 'laser', E: 10, m: 0.001,
    desc: 'The bolt plants a charged coil in the floor beneath the victim. For a second and a half arcs leap from the ground into random body parts',
    art: { kind: 'pistol', len: 30, body: '#1a2a5a', acc: '#8aaaff', extra: [(n) => ['#8aaaff', C_(-n * 0.5, -6, 3.4)], (n) => ['#e8f0ff', C_(-n * 0.5, -6, 1.4)], (n) => ['rgba(138,170,255,.5)', R_(-n * 0.5 - 0.6, -4, 1.2, 4)]] },
    hit(h, p) { TES.push({ g: p.g, bd: h.bd, x: h.x, age: 0, dur: 1.7, tk: 0, arcs: [] }); flare(h.x, 0, [140, 180, 255], 22); E.zap(h); E.say(h, 'coil charged', 1); } });

  // 45 bubble gun: a bubble swallows the part, lifts the body, then pops
  const BUB = mk();
  mkFx(BUB, (q, dt) => { hurt(q.bd, () => { for (const sg of segs) if (!sg.gone) impulse(sg, 0.5, Math.sin(q.age * 5) * 0.3, -1, 28); }); if (q.age > q.dur - 0.05 && !q.pop) { q.pop = 1; const p = segW(q.bd, q.seg, q.s, 0); puff(p.x, p.y, [200, 235, 255], 18, 180, 0.7, 1.6, 40); ring(p.x, p.y, [200, 235, 255], 18); hurt(q.bd, () => { const h = hrec(q.g, q.bd, q.seg, q.s, q.wd, p.x, p.y); E.pain(h, 6); }); } },
    (c, q) => { const p = segW(q.bd, q.seg, q.s, 0), k = fade(q.age, q.dur, 0.3), r = (q.seg.len || 16) * 0.8 + 10 + 3 * Math.sin(q.age * 6); c.save(); c.globalAlpha = k; const g = c.createRadialGradient(p.x - r * 0.3, p.y - r * 0.3, r * 0.1, p.x, p.y, r); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(0.7, 'rgba(160,220,255,.18)'); g.addColorStop(1, 'rgba(180,140,255,.45)'); c.fillStyle = g; c.beginPath(); c.arc(p.x, p.y, r, 0, 6.2832); c.fill(); c.strokeStyle = 'rgba(220,240,255,.8)'; c.lineWidth = 1; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 2; c.beginPath(); c.arc(p.x, p.y, r * 0.78, 3.6, 4.5); c.stroke(); c.restore(); });
  LIST.push({ id: 'bubble_gun', n: 'Bubble Gun', fam: 'Weird', col: [170, 225, 255], snd: 'laser', E: 5, m: 0.001,
    desc: 'Blows a shimmering giant bubble around the struck part. The whole body floats up wobbling for two seconds, then the bubble pops',
    art: { kind: 'pistol', len: 26, body: '#2a5a8a', acc: '#aee4ff', extra: [(n) => ['rgba(174,228,255,.55)', C_(2, -1, 5)], (n) => ['rgba(255,255,255,.8)', C_(0, -2, 1.5)]] },
    proj: { spd: 1300, life: 1.2, r: 3, trail: 8, draw(c, p) { c.save(); c.fillStyle = 'rgba(170,225,255,.25)'; c.strokeStyle = 'rgba(220,245,255,.9)'; c.lineWidth = 0.8; c.beginPath(); c.arc(p.x, p.y, 5, 0, 6.2832); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(p.x - 1.6, p.y - 1.6, 1, 0, 6.2832); c.fill(); c.restore(); } },
    hit(h, p) { if (BUB.some((q) => q.bd === h.bd)) return; BUB.push({ g: p.g, bd: h.bd, seg: h.seg, s: h.s, wd: h.wd, age: 0, dur: 2.2 }); E.say(h, 'floating away', 1); } });

  // 46 echo revolver: the shot is repeated three times by ghost echoes
  const ECHO = mk();
  mkFx(ECHO, () => false, (c, q) => { const k = 1 - q.age / q.dur; c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = rgba([150, 240, 255], 0.7 * k); c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(q.x + Math.cos(q.a) * 50 * (1 + q.age * 3), q.y + Math.sin(q.a) * 50 * (1 + q.age * 3)); c.lineTo(q.x, q.y); c.stroke(); c.restore(); });
  LIST.push({ id: 'echo_revolver', n: 'Echo Revolver', fam: 'Weird', col: [150, 240, 255], snd: 'pistol', E: 60, m: 0.002,
    desc: 'Every bullet leaves ghost echoes. Quarter-second later the same wound is struck again from random directions, three more times',
    art: { kind: 'revolver', len: 28, body: '#1a3a4a', acc: '#96f0ff', extra: [(n) => ['rgba(150,240,255,.6)', C_(-n * 0.45, 0, 4.4)], (n) => ['#1a3a4a', C_(-n * 0.45, 0, 2.4)]] },
    proj: { spd: 3200, life: 1, r: 1.8, trail: 10 },
    hit(h, p) { const g = p.g; for (let i = 1; i <= 3; i++) later(0.25 * i, () => { if (h.seg.gone) return; const q = segW(h.bd, h.seg, h.s, h.wd), a = rnd(0, 6.28); ECHO.push({ x: q.x, y: q.y, a, age: 0, dur: 0.25 }); ring(q.x, q.y, [150, 240, 255], 4); spark(q.x, q.y, [150, 240, 255], 6); hurt(h.bd, () => { const hh = hrec(g, h.bd, h.seg, h.s, h.wd, q.x, q.y); E.punctures(hh, 1); E.pain(hh, 6); E.bleed(hh, 0.6); }); }); E.say(h, 'echo of the shot', 0.8); } });

  // 47 mine launcher: lobbed mine arms on the floor and detonates when anything comes close
  const MINE = mk();
  const boomAt = (g, x, y, R) => { flare(x, y, [255, 200, 90], 44); ring(x, y, [255, 200, 90], 14); puff(x, y, [[255, 140, 30], [90, 80, 70]][0], 30, 300, 0.9, 2.4, 100); puff(x, y, [110, 108, 104], 16, 160, 1.2, 4, -20); for (const b of bodiesNow()) withBody(b, () => { for (const sg of segs) { if (sg.gone) continue; const A = P[sg.a], d = Math.hypot(A.x - x, A.y - y); if (d < R) { const h = hrec(g, b, sg, sg.len / 2, 0, A.x, A.y); E.pain(h, 20 * (1 - d / R) + 4); E.bone(h, 70 * (1 - d / R)); if (d < R * 0.4) E.sever(h, 0.3); impulse(sg, 0.5, (A.x - x) / (d || 1), (A.y - y) / (d || 1) - 0.4, 130 * (1 - d / R)); } } }); };
  STEPS.push((dt) => { for (let i = MINE.length - 1; i >= 0; i--) { const q = MINE[i]; q.age += dt; let trig = q.age > 12; if (q.age > 0.6) for (const b of bodiesNow()) withBody(b, () => { for (const sg of segs) { if (sg.gone) continue; const A = P[sg.a]; if (Math.hypot(A.x - q.x, A.y - q.y) < 36) trig = true; } }); if (trig) { MINE.splice(i, 1); boomAt(q.g, q.x, q.y - 4, 110); shakeBump(1); } } });
  DRAWS.push((c) => { for (const q of MINE) { const armed = q.age > 0.6, bl = armed && Math.sin(q.age * 12) > 0; c.save(); c.translate(q.x, q.y); c.fillStyle = '#4a4e44'; c.strokeStyle = '#14160f'; c.lineWidth = 0.8; c.beginPath(); c.ellipse(0, -2, 9, 4, 0, Math.PI, 0); c.fill(); c.stroke(); c.fillRect(-9, -2, 18, 2); c.fillStyle = bl ? '#ff3a2a' : '#5a1a14'; c.beginPath(); c.arc(0, -6, 1.8, 0, 6.2832); c.fill(); if (bl) { c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(0, -6, 0, 0, -6, 14); g.addColorStop(0, 'rgba(255,60,40,.6)'); g.addColorStop(1, 'rgba(255,60,40,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, -6, 14, 0, 6.2832); c.fill(); } c.restore(); } });
  LIST.push({ id: 'mine_launcher', n: 'Proximity Mine Launcher', fam: 'Heavy', col: [255, 90, 60], snd: 'boom', E: 0, m: 0,
    desc: 'Lobs a mine that lands, arms itself with a blinking red light and detonates the moment anything comes near. A direct hit blows it instantly',
    art: { kind: 'cannon', len: 30, body: '#3a4034', acc: '#ff5a3a', extra: [(n) => ['#ff5a3a', C_(-n * 0.5, -6.6, 2.2)], (n) => ['#14160f', R_(-n * 0.7, -5.6, 8, 2)]] },
    proj: { spd: 1100, life: 3, r: 3, grav: 900, trail: 4, draw(c, p) { c.fillStyle = '#4a4e44'; c.beginPath(); c.arc(p.x, p.y, 4, 0, 6.2832); c.fill(); c.fillStyle = '#ff3a2a'; c.beginPath(); c.arc(p.x, p.y - 3, 1.2, 0, 6.2832); c.fill(); }, end(p, why) { if (why === 'hit') boomAt(p.g, p.x, p.y, 110); else MINE.push({ g: p.g, x: p.x, y: Math.min(p.y, -1), age: 0 }); } }, hit() {} });

  // 48 ink cannon: black ink blots cover the part and blind the victim
  const INK = mk();
  mkFx(INK, (q, dt) => { if (q.age < 3 && Math.random() < dt * 4) hurt(q.bd, () => { impulse(q.seg, 0.5, rnd(-1, 1), rnd(-0.5, 0.5), 22); }); },
    (c, q) => { const k = fade(q.age, q.dur, 0.2); c.save(); c.globalAlpha = 0.92 * k; for (const b of q.b) { const p = segW(q.bd, q.seg, q.s + b[0], q.wd + b[1]), r = b[2] * Math.min(1, q.age * 5); c.fillStyle = '#0a0612'; c.beginPath(); c.arc(p.x, p.y, r, 0, 6.2832); c.fill(); c.fillStyle = 'rgba(120,90,180,.4)'; c.beginPath(); c.arc(p.x - r * 0.3, p.y - r * 0.3, r * 0.3, 0, 6.2832); c.fill(); const dl = ((q.age * 0.4 + b[3]) % 1) * 18; c.fillStyle = '#0a0612'; c.fillRect(p.x - 0.8, p.y, 1.6, dl); } c.restore(); });
  LIST.push({ id: 'ink_cannon', n: 'Octopus Ink Cannon', fam: 'Weird', col: [110, 70, 190], snd: 'boom', E: 20, m: 0.002,
    desc: 'A glob of octopus ink splats across the target, staining the part black, dripping down, and leaving the victim blind and stumbling for several seconds',
    art: { kind: 'cannon', len: 30, body: '#1a1030', acc: '#8a5af0', extra: [(n) => ['#0a0612', C_(-n * 0.4, 6, 4.4)], (n) => ['#8a5af0', C_(-n * 0.4, 6, 1.6)]] },
    proj: { spd: 1700, life: 1, r: 3, trail: 6, draw(c, p) { c.fillStyle = '#0a0612'; c.beginPath(); c.arc(p.x, p.y, 4.4, 0, 6.2832); c.fill(); c.fillStyle = 'rgba(160,120,255,.5)'; c.beginPath(); c.arc(p.x - 1.4, p.y - 1.4, 1.4, 0, 6.2832); c.fill(); } },
    hit(h, p) { INK.push({ bd: h.bd, seg: h.seg, s: h.s, wd: h.wd, age: 0, dur: 9, b: Array.from({ length: 9 }, () => [rnd(-9, 9), rnd(-3.5, 3.5), rnd(2.4, 5), Math.random()]) }); puff(h.x, h.y, [20, 10, 40], 22, 220, 0.8, 2.4, 160); ring(h.x, h.y, [110, 70, 190], 8); E.fear ? E.fear(h, 1) : 0; E.say(h, 'blinded by ink', 1); } });

  // 49 banshee rifle: a spectral head screams, whipping the victim's head and bleeding the ears
  const BAN = mk();
  mkFx(BAN, (q, dt) => { q.tk -= dt; if (q.tk < 0 && q.age < 1.2) { q.tk = 0.2; hurt(q.bd, () => { const hd = SEG.head; if (hd && !hd.gone) { impulse(hd, 0.5, q.dir * rnd(-1, 1), rnd(-0.5, 0.3), 70); const A = P[hd.a], h = hrec(q.g, q.bd, hd, hd.len / 2, 0, A.x, A.y); E.pain(h, 3); E.bleed(h, 0.25); } }); } },
    (c, q) => { const k = fade(q.age, q.dur, 0.15), hd = withBody(q.bd, () => P[SEG.head.a]), x = hd.x - q.dir * 26, y = hd.y - 12 - q.age * 8; c.save(); c.globalAlpha = k * 0.9; c.globalCompositeOperation = 'lighter'; for (let r = 0; r < 4; r++) { c.strokeStyle = rgba([200, 255, 240], 0.5 - r * 0.1); c.lineWidth = 1.2; c.beginPath(); c.arc(hd.x, hd.y, 14 + ((q.age * 90 + r * 22) % 88), q.dir > 0 ? 2.5 : -0.65, q.dir > 0 ? 3.8 : 0.65); c.stroke(); } c.globalCompositeOperation = 'source-over'; c.fillStyle = 'rgba(225,255,248,.85)'; c.beginPath(); c.ellipse(x, y, 11, 14, 0, 0, 6.2832); c.fill(); c.fillStyle = '#10201e'; c.beginPath(); c.ellipse(x - 4 * q.dir, y - 3, 2.4, 3.6, 0, 0, 6.2832); c.ellipse(x + 3 * q.dir, y - 3, 2.4, 3.6, 0, 0, 6.2832); c.fill(); c.beginPath(); c.ellipse(x - q.dir * 0.4 + q.dir * 2, y + 6, 4, 4 + 3 * Math.abs(Math.sin(q.age * 25)), 0, 0, 6.2832); c.fill(); c.strokeStyle = 'rgba(225,255,248,.6)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 8, y + 8); c.quadraticCurveTo(x - 12 - q.dir * 10, y + 22, x - 6 - q.dir * 20, y + 34); c.stroke(); c.restore(); });
  LIST.push({ id: 'banshee_rifle', n: 'Banshee Rifle', fam: 'Weird', col: [200, 255, 240], snd: 'sniper', E: 30, m: 0.001,
    desc: 'The round carries a banshee\'s wail. A pale ghost face screams beside the victim, sound-waves rattle the skull and the head whips violently while the ears bleed',
    art: { kind: 'rifle', len: 46, body: '#2a3a38', acc: '#c8fff0', extra: [(n) => ['#c8fff0', C_(-n * 0.3, 0, 3)], (n) => ['#10201e', C_(-n * 0.3 - 1, -0.6, 0.7) + C_(-n * 0.3 + 1, -0.6, 0.7)]] },
    hit(h, p) { if (BAN.some((q) => q.bd === h.bd && q.age < 1)) return; BAN.push({ g: p.g, bd: h.bd, age: 0, dur: 1.8, tk: 0, dir: Math.sign(p.vx) || 1 }); E.brain ? E.brain(h, 0.6) : 0; E.say(h, 'the banshee screams', 1); } });

  // 50 tentacle gun: tentacles rise from the floor and squeeze the part
  const TEN = mk();
  mkFx(TEN, (q, dt) => { damp(q.bd, q.seg, 0.9); if (q.age > q.dur - 0.2 && !q.sq) { q.sq = 1; const p = segW(q.bd, q.seg, q.s, 0); hurt(q.bd, () => { const h = hrec(q.g, q.bd, q.seg, q.s, q.wd, p.x, p.y); E.bone(h, 80); E.bruise(h, 1); E.pain(h, 22); }); puff(p.x, p.y, [120, 60, 150], 12, 140, 0.6, 1.6, 40); } },
    (c, q) => { const p = segW(q.bd, q.seg, q.s, 0), k = fade(q.age, q.dur, 0.35), tight = Math.min(1, q.age / (q.dur - 0.2)); c.save(); c.globalAlpha = k; c.lineCap = 'round'; for (let t = 0; t < 3; t++) { const bx = p.x + (t - 1) * 26, a0 = t * 2.1; for (const [col, lw] of [['#3a1a50', 7], ['#8a4ab0', 5], ['#c890e0', 1.6]]) { c.strokeStyle = col; c.lineWidth = lw * (1 - 0.15 * t); c.beginPath(); c.moveTo(bx, 2); const hgt = Math.min(1, q.age * 3); for (let s = 0; s <= 1; s += 0.08) { const y = (1 - s * hgt) * 0 + 2 - s * hgt * (-p.y + 4 + 0), wob = Math.sin(s * 8 + q.age * 9 + a0) * 8 * (1 - tight); const tx = bx + (p.x - bx) * Math.pow(s, 1.6) + wob + Math.sin(s * 14 + a0) * 6 * tight * s; c.lineTo(tx, 2 + (p.y - 2) * s * hgt); } c.stroke(); } } c.fillStyle = 'rgba(255,200,230,.7)'; for (let t = 0; t < 3; t++) { c.beginPath(); c.arc(p.x + Math.cos(q.age * 3 + t * 2.1) * 6 * (1 - tight * 0.5), p.y + Math.sin(q.age * 3 + t * 2.1) * 6, 1.2, 0, 6.2832); c.fill(); } c.restore(); });
  LIST.push({ id: 'tentacle_gun', n: 'Tentacle Gun', fam: 'Weird', col: [190, 120, 230], snd: 'laser', E: 15, m: 0.001,
    desc: 'The shot opens a rift: three purple tentacles rise from the floor, coil around the struck part and squeeze, crushing the bone at the end',
    art: { kind: 'pistol', len: 28, body: '#3a1a50', acc: '#d090f0', extra: [(n) => ['#8a4ab0', C_(-n * 0.5, 7, 3)], (n) => ['#d090f0', C_(-n * 0.5, 7, 1)], (n) => ['#8a4ab0', C_(-n * 0.3, 8, 2.2)]] },
    hit(h, p) { if (TEN.some((q) => q.seg === h.seg)) return; TEN.push({ g: p.g, bd: h.bd, seg: h.seg, s: h.s, wd: h.wd, age: 0, dur: 2 }); E.say(h, 'squeezed', 1); } });

  // 51 blood moon rifle: red moon rises, every wound bleeds harder
  const MOON = mk();
  mkFx(MOON, (q, dt) => { q.tk -= dt; if (q.tk < 0) { q.tk = 0.25; allSegs(q.bd, (sg, A) => { for (const w of sg.wounds || []) if (w.bleed > 0) w.bleed = Math.min(5, w.bleed * 1.12 + 0.03); if (Math.random() < 0.15) puff(A.x, A.y, [170, 10, 20], 2, 60, 0.6, 1, 200); }); } },
    (c, q) => { const k = fade(q.age, q.dur, 0.6), cx = q.x, cy = -300 + 50 * (1 - Math.min(1, q.age / 1)); c.save(); c.globalAlpha = k; c.globalCompositeOperation = 'lighter'; const v = c.createRadialGradient(cx, -80, 20, cx, -80, 520); v.addColorStop(0, 'rgba(160,0,10,0)'); v.addColorStop(1, 'rgba(160,0,10,.35)'); c.fillStyle = v; c.fillRect(cx - 560, -420, 1120, 520); const h = c.createRadialGradient(cx, cy, 10, cx, cy, 90); h.addColorStop(0, 'rgba(255,40,40,.6)'); h.addColorStop(1, 'rgba(255,40,40,0)'); c.fillStyle = h; c.beginPath(); c.arc(cx, cy, 90, 0, 6.2832); c.fill(); c.globalCompositeOperation = 'source-over'; c.fillStyle = vg(c, cy - 36, cy + 36, ['#ff7a6a', '#c01820', '#6a0610']); c.beginPath(); c.arc(cx, cy, 36, 0, 6.2832); c.fill(); c.fillStyle = 'rgba(90,0,10,.5)'; for (const [x, y, r] of [[-10, -8, 7], [12, 6, 5], [-4, 14, 4]]) { c.beginPath(); c.arc(cx + x, cy + y, r, 0, 6.2832); c.fill(); } c.restore(); });
  LIST.push({ id: 'blood_moon_rifle', n: 'Blood Moon Rifle', fam: 'Weird', col: [255, 60, 70], snd: 'sniper', E: 80, m: 0.002,
    desc: 'A crimson moon rises over the target and the room reddens. For four seconds every open wound on the body bleeds harder and harder',
    art: { kind: 'rifle', len: 48, body: '#3a0a10', acc: '#ff5a64', extra: [(n) => ['#ff5a64', C_(-n * 0.34, -6.4, 3)], (n) => ['#3a0a10', C_(-n * 0.34 + 1.2, -6.6, 2.4)]] },
    hit(h, p) { if (MOON.some((q) => q.bd === h.bd && q.age < 1)) return; MOON.push({ bd: h.bd, x: h.x, age: 0, dur: 4.4, tk: 0 }); E.bleed(h, 1.5); E.say(h, 'blood moon rises', 1); } });

  // 52 alien egg launcher: egg clings to the part, hatches, creature bursts through the wound
  const EGG = mk();
  mkFx(EGG, (q, dt) => { if (q.age > 1.7 && !q.hatch) { q.hatch = 1; const p = segW(q.bd, q.seg, q.s, q.wd); puff(p.x, p.y, [150, 230, 90], 26, 240, 0.8, 2, 120); puff(p.x, p.y, [200, 20, 40], 16, 220, 0.8, 1.6, 200); flare(p.x, p.y, [200, 255, 140], 22); shakeBump(0.5); hurt(q.bd, () => { const h = hrec(q.g, q.bd, q.seg, q.s, q.wd, p.x, p.y); E.rip(h); E.bleed(h, 2); E.pain(h, 30); E.organs ? E.organs(h) : 0; }); } },
    (c, q) => { const p = segW(q.bd, q.seg, q.s, q.wd), k = fade(q.age, q.dur, 0.2); c.save(); c.globalAlpha = k; c.translate(p.x, p.y); if (q.age < 1.7) { const pul = 1 + 0.08 * Math.sin(q.age * 14); c.scale(pul, pul); c.fillStyle = vg(c, -7, 7, ['#d8f0a0', '#7ab038', '#3a6a1a']); c.strokeStyle = '#1a3a0a'; c.lineWidth = 0.6; c.beginPath(); c.ellipse(0, -2, 5.4, 7, 0, 0, 6.2832); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(-1.8, -4, 1.2, 2.4, 0.4, 0, 6.2832); c.fill(); c.strokeStyle = 'rgba(60,110,20,.8)'; c.beginPath(); c.moveTo(-2, 2); c.lineTo(0, -1); c.lineTo(2, 2); c.stroke(); } else { const t = q.age - 1.7; c.strokeStyle = '#2a0a18'; c.lineWidth = 3.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); for (let s = 1; s <= 8; s++) c.lineTo(Math.sin(t * 16 + s) * 3 + s * 2.6 * Math.min(1, t * 4) * (q.dirX || 1), -s * 3.4 * Math.min(1, t * 4)); c.stroke(); c.fillStyle = '#d02a40'; c.beginPath(); c.arc(Math.sin(t * 16 + 8) * 3 + 21 * Math.min(1, t * 4), -27 * Math.min(1, t * 4), 3, 0, 6.2832); c.fill(); c.fillStyle = '#fff'; c.fillRect(Math.sin(t * 16 + 8) * 3 + 20 * Math.min(1, t * 4), -29 * Math.min(1, t * 4), 3, 1); } c.restore(); });
  LIST.push({ id: 'alien_egg_launcher', n: 'Xeno Egg Launcher', fam: 'Weird', col: [150, 230, 90], snd: 'boom', E: 10, m: 0.002,
    desc: 'Fires a pulsing egg that clings to the body. After a second and a half it hatches and a toothy creature bursts out through the flesh',
    art: { kind: 'cannon', len: 32, body: '#2a3a1a', acc: '#a8e860', extra: [(n) => ['#7ab038', C_(-n * 0.35, 6.4, 4.4)], (n) => ['#d8f0a0', C_(-n * 0.35 - 1, 5.4, 1.4)]] },
    proj: { spd: 1500, life: 1, r: 3, trail: 6, draw(c, p) { c.fillStyle = '#7ab038'; c.strokeStyle = '#1a3a0a'; c.lineWidth = 0.6; c.beginPath(); c.ellipse(p.x, p.y, 3.6, 5, Math.atan2(p.vy, p.vx) + 1.57, 0, 6.2832); c.fill(); c.stroke(); } },
    hit(h, p) { if (EGG.some((q) => q.seg === h.seg)) return; EGG.push({ g: p.g, bd: h.bd, seg: h.seg, s: h.s, wd: h.wd, age: 0, dur: 3.2, dirX: p.vx > 0 ? -1 : 1 }); E.say(h, 'something is growing inside', 1); } });

  // 53 slot machine gun: the reels decide the damage
  const SLOT = mk();
  mkFx(SLOT, (q, dt) => { if (q.age > 1.4 && !q.done) { q.done = 1; const a = q.r[0], same = q.r[0] === q.r[1] && q.r[1] === q.r[2], two = q.r[0] === q.r[1] || q.r[1] === q.r[2] || q.r[0] === q.r[2]; q.out = same ? 2 : two ? 1 : 0; hurt(q.bd, () => { const h = hrec(q.g, q.bd, q.seg, q.s, q.wd, q.x, q.y); if (same) { flare(q.x, q.y, [255, 230, 90], 50); ring(q.x, q.y, [255, 230, 90], 18); shakeBump(0.9); puff(q.x, q.y, [255, 210, 40], 40, 360, 1.2, 2.4, 420); E.ignite(h, 1.5); E.bone(h, 90); E.pain(h, 30); E.sever(h, 0.3); allSegs(q.bd, (sg) => impulse(sg, 0.5, rnd(-1, 1), -0.8, 90)); } else if (two) { flare(q.x, q.y, [120, 200, 255], 26); E.zap(h); E.pain(h, 12); } else { E.pain(h, 3); } }); } },
    (c, q) => { const k = fade(q.age, q.dur, 0.15), x = q.x, y = q.y - 40; c.save(); c.globalAlpha = k; c.fillStyle = '#7a1a1a'; c.strokeStyle = '#ffd040'; c.lineWidth = 1.4; c.beginPath(); c.roundRect ? c.roundRect(x - 31, y - 17, 62, 34, 5) : c.rect(x - 31, y - 17, 62, 34); c.fill(); c.stroke(); const SY = ['7', 'BAR', '♦', '★', '♥']; for (let r = 0; r < 3; r++) { const spin = q.age < 0.6 + r * 0.3; const sym = spin ? SY[Math.floor(q.age * 22 + r * 2) % 5] : SY[q.r[r]]; c.fillStyle = '#fff'; c.fillRect(x - 28 + r * 19, y - 12, 17, 24); c.fillStyle = sym === '♥' || sym === '♦' || sym === '7' ? '#d01a1a' : '#1a1a2a'; c.font = 'bold 14px Impact, sans-serif'; c.textAlign = 'center'; c.fillText(sym, x - 19.5 + r * 19, y + 6); } if (q.out === 2) { c.fillStyle = '#ffe34a'; c.font = 'bold 15px Impact, sans-serif'; c.strokeStyle = '#6a3a00'; c.lineWidth = 3; c.strokeText('JACKPOT!', x, y - 24); c.fillText('JACKPOT!', x, y - 24); } c.restore(); });
  LIST.push({ id: 'slot_machine_gun', n: 'Slot Machine Gun', fam: 'Weird', col: [255, 220, 70], snd: 'pistol', E: 40, m: 0.002,
    desc: 'A gambler\'s gun. A slot machine pops up over the wound and spins three reels: nothing is a scratch, a pair is a shock, triple sevens is a jackpot explosion',
    art: { kind: 'pistol', len: 28, body: '#6a1a1a', acc: '#ffd040', extra: [(n) => ['#ffd040', R_(-n * 0.6, -6, 10, 4)], (n) => ['#fff', R_(-n * 0.6 + 1, -5.4, 2.4, 2.8) + R_(-n * 0.6 + 4, -5.4, 2.4, 2.8) + R_(-n * 0.6 + 7, -5.4, 2.4, 2.8)]] },
    hit(h, p) { SLOT.push({ g: p.g, bd: h.bd, seg: h.seg, s: h.s, wd: h.wd, x: h.x, y: h.y, age: 0, dur: 2.6, r: Math.random() < 0.18 ? [0, 0, 0] : [0, 1, 2, 3, 4].sort(() => Math.random() - 0.5).slice(0, 3).map((v, i) => (Math.random() < 0.3 ? 4 : v)) }); E.say(h, 'spin to win', 0.8); } });

  // 54 net gun: a net wraps the whole body, holding it still
  const NET = mk();
  mkFx(NET, (q, dt) => { allSegs(q.bd, (sg) => damp(q.bd, sg, 0.94)); }, (c, q) => { const k = fade(q.age, q.dur, 0.2), g = Math.min(1, q.age * 4); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; allSegs(q.bd, (sg, A, B) => { for (const p of [A, B]) { x0 = Math.min(x0, p.x - 12); x1 = Math.max(x1, p.x + 12); y0 = Math.min(y0, p.y - 12); y1 = Math.max(y1, p.y + 12); } }); c.save(); c.globalAlpha = 0.85 * k; c.strokeStyle = '#d8d0a8'; c.lineWidth = 0.9; const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = (x1 - x0) / 2 * g, hh = (y1 - y0) / 2 * g; c.beginPath(); for (let i = 0; i <= 8; i++) { const x = cx - hw + (i / 8) * 2 * hw; c.moveTo(x, cy - hh); c.lineTo(x + Math.sin(i) * 3, cy + hh); } for (let j = 0; j <= 12; j++) { const y = cy - hh + (j / 12) * 2 * hh; c.moveTo(cx - hw, y); c.lineTo(cx + hw, y + Math.cos(j) * 3); } c.stroke(); c.strokeStyle = 'rgba(80,60,30,.6)'; c.lineWidth = 0.4; c.stroke(); c.fillStyle = '#8a7a4a'; for (let i = 0; i <= 8; i += 2) for (let j = 0; j <= 12; j += 3) { c.beginPath(); c.arc(cx - hw + (i / 8) * 2 * hw, cy - hh + (j / 12) * 2 * hh, 1.2, 0, 6.2832); c.fill(); } c.restore(); });
  LIST.push({ id: 'net_gun', n: 'Net Gun', fam: 'Heavy', col: [216, 208, 168], snd: 'boom', E: 5, m: 0.002,
    desc: 'Launches a weighted net that spreads and drapes over the whole body, tangling every limb and holding the victim nearly still for three seconds',
    art: { kind: 'cannon', len: 32, body: '#4a4a30', acc: '#e8e0b0', extra: [(n) => ['#e8e0b0', R_(-n * 0.8, -5.6, n * 0.5, 0.8) + R_(-n * 0.8, -3.8, n * 0.5, 0.8) + R_(-n * 0.8, -2, n * 0.5, 0.8)]] },
    proj: { spd: 1600, life: 1, r: 4, trail: 4, draw(c, p) { c.save(); c.translate(p.x, p.y); c.strokeStyle = '#d8d0a8'; c.lineWidth = 0.8; for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(i * 4, -6); c.lineTo(i * 4, 6); c.moveTo(-6, i * 4); c.lineTo(6, i * 4); c.stroke(); } c.restore(); } },
    hit(h, p) { if (NET.some((q) => q.bd === h.bd)) return; NET.push({ bd: h.bd, age: 0, dur: 3.4 }); E.say(h, 'tangled in the net', 1); } });

  // 55 midas gun: the part turns to gold, heavy and stiff, then shatters into coins
  const GOLD = mk();
  mkFx(GOLD, (q, dt) => { damp(q.bd, q.seg, 0.9); if (q.age > q.dur - 0.3 && !q.sh) { q.sh = 1; const p = segW(q.bd, q.seg, q.s, 0); for (let i = 0; i < 16; i++) PF.push({ x: p.x, y: p.y, vx: rnd(-200, 200), vy: rnd(-300, -60), t: 0, life: 1.3, r: rnd(1.6, 2.8), col: [255, 210, 60], g: 600 }); flare(p.x, p.y, [255, 230, 120], 26); ring(p.x, p.y, [255, 220, 90], 10); hurt(q.bd, () => { const h = hrec(q.g, q.bd, q.seg, q.s, q.wd, p.x, p.y); E.bone(h, 100); E.pain(h, 18); }); } },
    (c, q) => { const k = fade(q.age, q.dur, 0.4) * Math.min(1, q.age * 1.5), e = withBody(q.bd, () => { const A = P[q.seg.a], B = P[q.seg.b]; return { ax: A.x, ay: A.y, bx: B.x, by: B.y, ra: q.seg.ra || 4, rb: q.seg.rb || 4 }; }); c.save(); c.lineCap = 'round'; c.globalAlpha = 0.9 * k; c.strokeStyle = '#a07a10'; c.lineWidth = e.ra + e.rb + 1; c.beginPath(); c.moveTo(e.ax, e.ay); c.lineTo(e.bx, e.by); c.stroke(); c.strokeStyle = '#f2c230'; c.lineWidth = (e.ra + e.rb) * 0.8; c.stroke(); c.strokeStyle = 'rgba(255,248,190,.8)'; c.lineWidth = (e.ra + e.rb) * 0.25; c.beginPath(); c.moveTo(e.ax - 1, e.ay - 1); c.lineTo(e.bx - 1, e.by - 1); c.stroke(); c.globalCompositeOperation = 'lighter'; const sx = e.ax + (e.bx - e.ax) * ((q.age * 1.5) % 1), sy = e.ay + (e.by - e.ay) * ((q.age * 1.5) % 1); c.fillStyle = 'rgba(255,255,220,.9)'; c.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 1.2 : 5; c.lineTo(sx + Math.cos(i * 0.785) * r, sy + Math.sin(i * 0.785) * r); } c.fill(); c.restore(); });
  LIST.push({ id: 'midas_gun', n: 'Midas Gun', fam: 'Weird', col: [255, 215, 70], snd: 'laser', E: 10, m: 0.001,
    desc: 'A golden touch at range. The struck part gilds from the wound outward, glittering and stiffening heavily, then shatters into a shower of gold coins',
    art: { kind: 'pistol', len: 28, body: '#7a5a10', acc: '#ffe27a', extra: [(n) => ['#ffe27a', C_(-n * 0.5, -5, 3)], (n) => ['#a07a10', C_(-n * 0.5, -5, 1.6)]] },
    hit(h, p) { if (GOLD.some((q) => q.seg === h.seg)) return; GOLD.push({ g: p.g, bd: h.bd, seg: h.seg, s: h.s, wd: h.wd, age: 0, dur: 3.4 }); puff(h.x, h.y, [255, 215, 70], 14, 140, 0.7, 1.6, 0); E.say(h, 'turned to gold', 1); } });

  // 56 sunbeam lens: a focused beam from the sky burns hotter every moment
  const SUNB = mk();
  mkFx(SUNB, (q, dt) => { q.tk -= dt; if (q.tk < 0) { q.tk = 0.18; hurt(q.bd, () => { const p = segW(q.bd, q.seg, q.s, q.wd), h = hrec(q.g, q.bd, q.seg, q.s, q.wd, p.x, p.y); E.ignite(h, 0.3 + q.age * 0.6); E.pain(h, 1.5 + q.age * 3); }); } },
    (c, q) => { const p = segW(q.bd, q.seg, q.s, q.wd), k = fade(q.age, q.dur, 0.2), w = 2 + q.age * 3, top = p.y - 420; c.save(); c.globalAlpha = k; c.globalCompositeOperation = 'lighter'; const g = c.createLinearGradient(0, top, 0, p.y); g.addColorStop(0, 'rgba(255,240,170,.05)'); g.addColorStop(1, 'rgba(255,255,230,.95)'); c.fillStyle = g; c.beginPath(); c.moveTo(p.x - 40, top); c.lineTo(p.x + 40, top); c.lineTo(p.x + w, p.y); c.lineTo(p.x - w, p.y); c.fill(); c.strokeStyle = 'rgba(255,230,140,.9)'; c.lineWidth = 2.4; c.beginPath(); c.ellipse(p.x, top + 30, 40, 9, 0, 0, 6.2832); c.stroke(); c.globalCompositeOperation = 'lighter'; const h = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, 10 + q.age * 12); h.addColorStop(0, 'rgba(255,255,255,1)'); h.addColorStop(1, 'rgba(255,170,40,0)'); c.fillStyle = h; c.beginPath(); c.arc(p.x, p.y, 10 + q.age * 12, 0, 6.2832); c.fill(); c.restore(); if (Math.random() < 0.6) PF.push({ x: p.x + rnd(-3, 3), y: p.y, vx: rnd(-30, 30), vy: rnd(-120, -30), t: 0, life: 0.5, r: 1.2, col: [255, 160, 40], g: 100 }); });
  LIST.push({ id: 'sunbeam_lens', n: 'Sunbeam Lens Rifle', fam: 'Sci-fi', col: [255, 235, 140], snd: 'sniper', E: 20, m: 0.001,
    desc: 'The bullet marks the skin; a giant magnifying lens appears in the sky and focuses sunlight on the spot. The beam widens and burns hotter for two seconds',
    art: { kind: 'rifle', len: 46, body: '#5a4a1a', acc: '#fff0a0', extra: [(n) => ['#fff0a0', C_(-n * 0.34, -6.4, 4)], (n) => ['rgba(255,255,255,.7)', C_(-n * 0.34 - 1, -7, 1.4)]] },
    hit(h, p) { SUNB.push({ g: p.g, bd: h.bd, seg: h.seg, s: h.s, wd: h.wd, age: 0, dur: 2.6, tk: 0 }); flare(h.x, h.y, [255, 240, 160], 14); E.say(h, 'focused sunlight', 1); } });

  // 57 miasma gun: a lingering plague cloud sickens everything inside
  const MIA = mk();
  mkFx(MIA, (q, dt) => { q.x += q.vx * dt; q.tk -= dt; if (q.tk < 0) { q.tk = 0.5; for (const b of bodiesNow()) withBody(b, () => { for (const sg of segs) { if (sg.gone) continue; const A = P[sg.a]; if (Math.hypot(A.x - q.x, A.y - q.y) < 75) { const h = hrec(q.g, b, sg, sg.len / 2, 0, A.x, A.y); E.nausea(h, 0.5); E.fever(h, 0.4); E.pain(h, 1.5); } } }); } },
    (c, q) => { const k = fade(q.age, q.dur, 0.5) * 0.5; c.save(); for (let j = 0; j < 12; j++) { const an = j * 0.5236 + q.age * 0.7, r = 40 + (j % 3) * 14, x = q.x + Math.cos(an) * r * 0.7, y = q.y + Math.sin(an) * r * 0.5 - 6, rr = 36 + (j % 4) * 6, g = c.createRadialGradient(x, y, 0, x, y, rr); g.addColorStop(0, 'rgba(130,200,70,' + k + ')'); g.addColorStop(1, 'rgba(90,150,40,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, rr, 0, 6.2832); c.fill(); } c.fillStyle = 'rgba(230,255,190,' + k * 1.4 + ')'; for (let s = 0; s < 14; s++) { const t = (q.age * 0.5 + s / 14) % 1; c.beginPath(); c.arc(q.x + Math.sin(s * 5) * 50, q.y + 20 - t * 70, 1.4, 0, 6.2832); c.fill(); } c.restore(); });
  LIST.push({ id: 'miasma_gun', n: 'Miasma Gun', fam: 'Sci-fi', col: [140, 210, 80], snd: 'boom', E: 5, m: 0.001,
    desc: 'Bursts into a rolling green plague cloud that hangs and drifts for five seconds, giving everything inside nausea, fever and pain',
    art: { kind: 'cannon', len: 30, body: '#2a3a1a', acc: '#9ad850', extra: [(n) => ['#9ad850', C_(-n * 0.4, 6.4, 4)], (n) => ['#2a3a1a', C_(-n * 0.4, 6.4, 2.2)]] },
    proj: { spd: 1500, life: 0.7, r: 3, grav: 80, trail: 6, end(p) { MIA.push({ g: p.g, x: p.x, y: p.y, vx: rnd(-8, 8), age: 0, dur: 5.5, tk: 0 }); puff(p.x, p.y, [140, 210, 80], 16, 90, 0.8, 2, -10); } },
    hit() {} });

  // 58 bowling cannon: a heavy ball rolls along the floor and strikes everything
  const BOWL = mk();
  LIST.push({ id: 'bowling_cannon', n: 'Bowling Ball Cannon', fam: 'Heavy', col: [90, 110, 220], snd: 'boom', E: 0, m: 0,
    desc: 'Fires a heavy bowling ball down to the floor and rolls it across the room, bowling over everything it meets with a strike',
    art: { kind: 'cannon', len: 34, body: '#1a1a4a', acc: '#7a8aff', extra: [(n) => ['#0a0a2a', C_(-n * 0.3, 0, 6.2)], (n) => ['#3a3a8a', C_(-n * 0.3 - 1.2, 0, 1.2) + C_(-n * 0.3 + 1.2, -1, 1.2) + C_(-n * 0.3, 1.8, 1.2)]] },
    shot(g, x, y, a) { BOWL.push({ g, x, y, vx: Math.cos(a) * 520, vy: Math.sin(a) * 520, rot: 0, age: 0, hit: new Set(), bounce: 0 }); } });
  STEPS.push((dt) => { for (let i = BOWL.length - 1; i >= 0; i--) { const q = BOWL[i]; q.age += dt; q.vy += 1400 * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.y > -9) { q.y = -9; if (q.vy > 80) { q.vy *= -0.3; shakeBump(0.3); spark(q.x, -1, [200, 200, 220], 6); } else q.vy = 0; q.vx = Math.sign(q.vx || 1) * Math.max(380, Math.abs(q.vx)); } q.rot += q.vx * dt / 9; for (const b of bodiesNow()) withBody(b, () => { for (const sg of segs) { if (sg.gone || q.hit.has(sg)) continue; const A = P[sg.a], B = P[sg.b], mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2; if (Math.hypot(mx - q.x, my - q.y) < (sg.len || 10) * 0.55 + 11) { q.hit.add(sg); const h = hrec(q.g, b, sg, sg.len / 2, 0, mx, my); E.bone(h, 60); E.pain(h, 12); E.bruise(h, 1); impulse(sg, 0.5, Math.sign(q.vx), -0.7, 160); flare(mx, my, [190, 200, 255], 16); shakeBump(0.5); } } }); if (Math.abs(q.x) > ROOM + 30 || q.age > 3.4) BOWL.splice(i, 1); } });
  DRAWS.push((c) => { for (const q of BOWL) { c.save(); c.translate(q.x, q.y); c.rotate(q.rot); c.fillStyle = vg(c, -9, 9, ['#6a7aff', '#1a1a6a', '#0a0a2a']); c.strokeStyle = '#04041a'; c.lineWidth = 0.8; c.beginPath(); c.arc(0, 0, 9, 0, 6.2832); c.fill(); c.stroke(); c.fillStyle = '#04041a'; for (const [x, y] of [[-2, -4], [2, -3], [0, -0.2]]) { c.beginPath(); c.arc(x, y, 1.3, 0, 6.2832); c.fill(); } c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(-4, 4, 2, 1, 0.6, 0, 6.2832); c.fill(); c.restore(); } });

  // 59 confetti cannon: a burst of paper streamers that cut whatever they touch
  const CONF = mk();
  STEPS.push((dt) => { for (let i = CONF.length - 1; i >= 0; i--) { const q = CONF[i]; q.age += dt; q.vy += 260 * dt; q.vx *= 1 - 1.4 * dt; q.vy *= 1 - 0.6 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.rot += q.vr * dt; if (!q.used) for (const b of bodiesNow()) { const sg = withBody(b, () => { for (const s of segs) { if (s.gone) continue; const A = P[s.a], B = P[s.b], mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2; if (Math.hypot(mx - q.x, my - q.y) < (s.len || 8) * 0.5 + 3) return true; } return false; }); if (sg) { q.used = 1; withBody(b, () => { const l = Math.hypot(q.vx, q.vy) || 1; bladeStroke(q.x - q.vx / l * 5, q.y - q.vy / l * 5, q.x + q.vx / l * 5, q.y + q.vy / l * 5, 'cut', 400); }); q.age = q.dur - 0.5; break; } } if (q.age > q.dur || q.y > 0) CONF.splice(i, 1); } });
  DRAWS.push((c) => { for (const q of CONF) { c.save(); c.translate(q.x, q.y); c.rotate(q.rot); c.globalAlpha = Math.min(1, (q.dur - q.age) * 2); c.fillStyle = q.col; c.fillRect(-q.w / 2, -1, q.w, 2); c.restore(); } });
  LIST.push({ id: 'confetti_cannon', n: 'Confetti Cannon', fam: 'Weird', col: [255, 120, 200], snd: 'boom', E: 0, m: 0,
    desc: 'A party popper with a mean streak. Bursts into a cloud of razor-edged paper streamers and confetti that tumble down, nicking every part they touch',
    art: { kind: 'cannon', len: 30, body: '#8a1a6a', acc: '#ffe04a', extra: [(n) => ['#ffe04a', P_(-3, -4.6, 2, -8, 4, -4.6)], (n) => ['#4ad0ff', R_(-n * 0.7, -5.4, 2.4, 10.8)], (n) => ['#ff5a8a', R_(-n * 0.5, -5.4, 2.4, 10.8)]] },
    shot(g, x, y, a) { const cols = ['#ff4a8a', '#ffe04a', '#4ad0ff', '#8aff6a', '#c07aff']; for (let i = 0; i < 70; i++) { const aa = a + rnd(-0.4, 0.4), s = rnd(300, 900); CONF.push({ x: x + Math.cos(a) * 6, y: y + Math.sin(a) * 6, vx: Math.cos(aa) * s, vy: Math.sin(aa) * s, rot: rnd(0, 6), vr: rnd(-14, 14), w: rnd(4, 10), col: cols[i % 5], age: 0, dur: 2.2 }); } flare(x + Math.cos(a) * 10, y + Math.sin(a) * 10, [255, 220, 120], 18); } });

  // 60 cuckoo pistol: a cuckoo clock sticks to the wound; the bird pops out and pecks three times
  const CUK = mk();
  mkFx(CUK, (q, dt) => { for (let k = 0; k < 3; k++) { const t0 = 1.0 + k * 0.35; if (q.age > t0 && !q['p' + k]) { q['p' + k] = 1; const p = segW(q.bd, q.seg, q.s, q.wd); hurt(q.bd, () => { const h = hrec(q.g, q.bd, q.seg, q.s, q.wd, p.x, p.y); E.punctures(h, 1); E.pain(h, 8); E.bleed(h, 0.7); }); spark(p.x, p.y, [255, 200, 90], 6); } } },
    (c, q) => { const p = segW(q.bd, q.seg, q.s, q.wd), k = fade(q.age, q.dur, 0.2); c.save(); c.globalAlpha = k; c.translate(p.x, p.y - 12); c.fillStyle = '#7a4a1a'; c.strokeStyle = '#2a1608'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(-9, 12); c.lineTo(-9, 0); c.lineTo(0, -8); c.lineTo(9, 0); c.lineTo(9, 12); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#e8d8a8'; c.beginPath(); c.arc(0, 6, 4, 0, 6.2832); c.fill(); c.stroke(); c.strokeStyle = '#2a1608'; c.beginPath(); c.moveTo(0, 6); c.lineTo(Math.sin(q.age * 30) * 2, 3); c.moveTo(0, 6); c.lineTo(2, 7); c.stroke(); c.fillStyle = '#2a1608'; c.fillRect(-2, -3, 4, 4); if (q.age > 1.0) { const ph = (q.age - 1.0) / 0.35, pk = 0.5 + 0.5 * Math.sin(ph * 6.28 - 1.57), ext = 6 + 12 * (q.age < 2.05 ? pk : 0); c.translate(0, 12); c.fillStyle = '#e8c030'; c.beginPath(); c.ellipse(0, 4 + ext, 4.4, 3.4, 0, 0, 6.2832); c.fill(); c.fillStyle = '#e83a2a'; c.beginPath(); c.moveTo(3, 3 + ext); c.lineTo(9, 4 + ext); c.lineTo(3, 5 + ext); c.fill(); c.fillStyle = '#000'; c.beginPath(); c.arc(1.4, 3 + ext, 0.7, 0, 6.2832); c.fill(); } c.restore(); });
  LIST.push({ id: 'cuckoo_pistol', n: 'Cuckoo Pistol', fam: 'Weird', col: [255, 200, 90], snd: 'pistol', E: 25, m: 0.001,
    desc: 'Sticks a tiny cuckoo clock to the wound. The door pops open and a very angry bird pecks the same spot three times, drawing blood each time',
    art: { kind: 'pistol', len: 27, body: '#5a3414', acc: '#ffc85a', extra: [(n) => ['#e8d8a8', C_(-n * 0.5, -5, 3.4)], (n) => ['#2a1608', C_(-n * 0.5, -5, 0.6) + R_(-n * 0.5, -5.2, 2, 0.4)]] },
    proj: { spd: 2600, life: 1, r: 2, trail: 8 },
    hit(h, p) { if (CUK.some((q) => q.seg === h.seg)) return; CUK.push({ g: p.g, bd: h.bd, seg: h.seg, s: h.s, wd: h.wd, age: 0, dur: 2.6 }); E.say(h, 'cuckoo cuckoo', 1); } });

  // ---------- registration ----------
  function register() {
    for (const g of LIST) {
      if (TOOL[g.id]) continue;
      REG[g.id] = g;
      const A = art(g.art); ART[g.id] = A;
      const len = -A.vb[0] - 2;
      const e0 = WEAP.pistol, k0 = CART.pistol;
      WEAP[g.id] = Object.assign({}, e0, { name: g.n, E: g.E || 1, m: g.m || 0.004, spread: 0.002, auto: g.auto || undefined, snd: g.snd || 'pistol' });
      if (!g.auto) delete WEAP[g.id].auto;
      BSPD[g.id] = BSPD.pistol; CAL[g.id] = CAL.pistol;
      CART[g.id] = Object.assign({}, k0, { cal: g.n });
      AVAIL[g.id] = ['fmj']; if (typeof HER !== 'undefined' && HER.pistol != null) HER[g.id] = HER.pistol;
      GUNDEF[g.id] = { k: g.id, n: g.n, ammo: 30, grip: Math.round(len * 0.45), rate: g.auto ? 1 / g.auto : 0.3, spread: 0.01, len, bot: 13 };
      const t = { id: g.id, cat: 'guns', name: g.n, icon: g.id, desc: g.desc, gun: true, front: false, mod: TAG };
      TOOLS.push(t); TOOL[g.id] = t;
    }
  }
  fireRaw = function (e, t, s, n, r, a) {
    const g = REG[e];
    if (g) { try { return fireGun(g, t, s, n, r, a); } catch (er) { if (fails++ < 4) err(er); return []; } }
    return fr0.apply(this, arguments);
  };
  let lastNow = 0, lastG = null;
  const dm = drawMelee;
  drawMelee = function () {
    let dt = 0;
    try { if (lastG && MW !== lastG) { for (const a of [PR, PF, ARC, WELL, BEAM, PIN, VIR, CRY, SHARDS, RINGS, GROUPS, DIS, WAVE, STAR, CORD, PIL, CRACK, SOUL]) a.length = 0; for (const a of NEWL) a.length = 0; } lastG = MW; } catch (er) { if (fails++ < 4) err(er); }
    try { const now = performance.now(), raw = lastNow ? Math.min(0.05, (now - lastNow) / 1000) : 0; lastNow = now; dt = (typeof paused !== 'undefined' && paused) ? 0 : raw * timeScale; stepAll(dt); } catch (er) { if (fails++ < 4) err(er); }
    const r = dm.apply(this, arguments);
    try { drawAll(ctx); } catch (er) { if (fails++ < 4) err(er); }
    return r;
  };
  window.BL_GUNS = { LIST, REG, PR, PF, spawn, fireGun, SOUL, capsule, NEWL };
  register();
})();
});
