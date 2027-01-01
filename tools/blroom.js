// Chain reactions. Fire, water, cold, electricity, acid, wind, sound and gravity share one system: the floor is a row of
// 20 cm cells, props carry heat/wet/frost/acid, and everything talks through BL_ROOM.ev(kind, x, y, r, o).
// Weapons, powers, chemicals, traps and items only ever call ev(); the reactions themselves live here.
addEventListener('load', function go(n) {
  n = +n || 0;
  if ((!window.__lab || !window.BL_FX || !window.BL_THREAT) && n < 400) return void setTimeout(go, 100, n + 1);
  'use strict';
  const CW = 20, R = (a, b) => a + Math.random() * (b - a), pick = (a) => a[Math.random() * a.length | 0], cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const low = () => OPT.quality === 'low';
  let F = [], room = 0, clock = 0, tick = 0;
  let STEAM = [], GLOBE = [], SCULPT = [], GHOST = [], ARC = [], TWIST = [], LATER = [], FLY = [], BEAMS = [];
  const cell = () => ({ w: 0, ice: 0, oil: 0, fire: 0, sand: 0, glass: 0, thorn: 0, burnt: 0, z: 0, seed: Math.random() });
  const clear = () => { F = []; room = 0; STEAM = []; GLOBE = []; SCULPT = []; GHOST = []; ARC = []; TWIST = []; LATER = []; FLY = []; BEAMS = []; };
  const fit = () => { if (room !== ROOM) { room = ROOM; F = Array.from({ length: Math.ceil(2 * ROOM / CW) }, cell); } };
  const ix = (x) => Math.floor((x + ROOM) / CW), cx = (i) => (i + .5) * CW - ROOM, at = (x) => F[ix(x)];
  const cells = (x, r, f) => { for (let i = Math.max(0, ix(x - r)); i <= Math.min(F.length - 1, ix(x + r)); i++) f(F[i], i); };
  const mat = (p) => PROPDEF[p.type]?.blMat || (p.type === 'gascyl' || p.type === 'gascan' ? 'metal' : BL_POWER_PROP_MATERIAL(p) || 'metal');
  const bl = (p) => p.bl || (p.bl = { heat: 0, burn: 0, wet: 0, frost: 0, acid: 0 });
  const box = (p) => { if (p.bb) return p.bb; let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const q of p.C) { a = Math.min(a, q[0] - q[2]); b = Math.max(b, q[0] + q[2]); c = Math.min(c, q[1] - q[2]); d = Math.max(d, q[1] + q[2]); } return p.bb = [a, b, c, d]; };
  const pdist = (p, x, y) => { const c = Math.cos(-p.ang), s = Math.sin(-p.ang), lx = (x - p.x) * c - (y - p.y) * s, ly = (x - p.x) * s + (y - p.y) * c, b = box(p); return Math.hypot(lx - cl(lx, b[0], b[1]), ly - cl(ly, b[2], b[3])); };
  const near = (x, y, r, f) => { for (const p of PROPS.slice()) if (!p.dead && !p.hidden && p.type !== 'pool') { const d = pdist(p, x, y); if (d < r) f(p, 1 - d / r); } };

  // ---------- combo book ----------
  const BOOK = [
    ['bonfire', 'Bonfire', 'Fire + wood', 'It catches, spreads and falls apart into burning boards.'],
    ['live', 'Live floor', 'Water + lightning', 'Everyone standing in the same puddle gets it.'],
    ['rocket', 'Rocket bottle', 'Fire + gas cylinder', 'It takes off.'],
    ['fuel', 'Fuel bomb', 'Fire + canister', 'It goes up and leaves the floor burning.'],
    ['ice', 'Black ice', 'Water + cold', 'The puddle freezes and feet go out from under people.'],
    ['window', 'Acid window', 'Acid + steel', 'It eats a hole you can shoot through.'],
    ['steam', 'Whiteout', 'Fire + water', 'Steam fills the room and nobody sees what is coming.'],
    ['wind', 'Fire wind', 'Wind + fire', 'The flames go where you blow them.'],
    ['circuit', 'Blood circuit', 'Blood trail + lightning', 'It runs along his blood to wherever he crawled.'],
    ['frozenfire', 'Frozen fire', 'Flames + cold', 'The flames turn to glass. Break them and the fire comes back out.'],
    ['song', 'Shatter song', 'Sound + anything frozen', 'Frozen things burst one after another, each a note higher.'],
    ['glass', 'Lightning glass', 'Sand + lightning', 'Glass branches grow out of the sand.'],
    ['storm', 'Floating storm', 'Puddle + no gravity', 'The water lifts off in globes. Lightning turns them into plasma.'],
    ['ghost', 'Ghost steam', 'Steam + somebody running', 'The steam keeps the shape of whoever was in it.'],
    ['thorns', 'Blood thorns', 'Pool of blood + cold', 'Red ice grows up out of it.'],
    ['twister', 'Fire twister', 'Whirlwind + fire', 'A burning column walks the room.'],
    ['prism', 'Prism break', 'Beam + ice or glass', 'The beam splits into seven, and each one burns.'],
    ['firefly', 'Firefly swarm', 'Bees + fire', 'They keep flying while they burn, and they land on things.'],
  ];
  let found = {};
  try { found = JSON.parse(localStorage.getItem('blCombos') || '{}') || {}; } catch (_) {}
  const last = {};
  function combo(id, x, y) {
    const b = BOOK.find((q) => q[0] === id); if (!b || T - (last[id] ?? -99) < 6) return; last[id] = T;
    const first = !found[id]; found[id] = (found[id] || 0) + 1;
    try { localStorage.setItem('blCombos', JSON.stringify(found)); } catch (_) {}
    emitLog((first ? 'NEW CHAIN REACTION · ' : 'Chain reaction · ') + b[1] + ' · ' + b[3], first ? 'good' : 'info');
    if (first) { emitSound('ding', .6); window.BL_QUICK?.ping?.(); }
    BL_FX.impact(.55);
  }

  // ---------- small helpers ----------
  const later = (s, f) => LATER.push({ t: T + s, f });
  const flame = (x, y, vx, vy, r, life) => { if (FLAMES.length < (low() ? 90 : 200)) FLAMES.push({ x, y, vx, vy, t: 0, life, r, hot: 0 }); };
  const steam = (x, y, n, big) => { for (let i = 0; i < n && STEAM.length < (low() ? 26 : 60); i++) STEAM.push({ x: x + R(-14, 14) * (1 + n / 12), y: y + R(-8, 4) - R(0, 3 * n), vx: R(-34, 34), vy: R(-26, -10), t: 0, life: R(5, 9), r: R(14, 24) * (big || 1) }); };
  const arc = (x1, y1, x2, y2, life, c) => { if (ARC.length > 26) ARC.shift(); ARC.push({ x1, y1, x2, y2, t0: T, life: life || .18, c: c || '#bfe0ff' }); };
  const chips = (x, y, n, col, sp) => { for (let i = 0; i < n; i++) gfxAdd({ k: 'chip', x: x + R(-6, 6), y: y + R(-6, 6), vx: R(-sp, sp), vy: R(-1.3 * sp, .1 * sp), life: R(.6, 1.3), g: G, col, r0: R(.8, 2.2) }); };
  const boards = (x, y, n, sp) => { for (let i = 0; i < n && GIBS.length < 160; i++) GIBS.push({ x: x + R(-16, 16), y: y + R(-30, 20), vx: R(-sp, sp), vy: R(-sp, 0), ang: R(0, 6), av: R(-14, 14), r: R(1, 2), type: 'wood', pts: [[R(3, 7), 0], [0, R(.6, 1.3)], [-R(3, 7), 0], [0, -R(.6, 1.3)]], el: 1, rest: false, bl: 0 }); };
  const feet = () => { const o = []; for (const s of ['near', 'far']) { const q = SEG[s + 'Foot']; if (q?.connected && !q.gone) o.push(q); } return o; };
  const touch = (i, top) => { const a = i * CW - ROOM, b = a + CW, o = []; for (const q of segs) if (!q.gone) { const m = P[q.a], k = P[q.b]; if (Math.max(m.y, k.y) > top && Math.max(m.x, k.x) > a && Math.min(m.x, k.x) < b) o.push(q); } return o; };
  const bodies = (f) => forBodies((b) => { if (!b?.caged) f(b); });

  function zap(seg, k) { // through a body: muscles lock, he drops, and a wet heart can stop
    if (T - (V.blZap ?? -9) < 1.1 || !seg) return; V.blZap = T;
    V.nmiT = Math.max(V.nmiT || 0, .9 * k); V.nmiK = 1;
    if (!V.dead) { V.pain = Math.min(100, V.pain + 34 * k); V.fear = 1; hurt(seg, seg.len / 2, 0, 20 * k); if (V.rise > 0) { V.rise = 0; V.riseCD = Math.max(V.riseCD || 0, T + 2); } }
    burnHit(seg, R(.2, .8) * seg.len, R(-1, 1) * seg.ra, .8 * k, null, false);
    const p = P[seg.a]; for (let i = 0; i < 3; i++) arc(p.x + R(-12, 12), -2, p.x + R(-14, 14), p.y - R(10, 70), .25);
    BL_FX.light(p.x, p.y - 30, 170, 0x9fc4ff, .8, .35, .6);
    emitSound('taser', .7);
  }
  const blast = (x, y, p) => { explode(x, y, p); };

  // ---------- props wear down and break ----------
  function harm(p, dmg, how, x, y) {
    if (!p || p.dead || p.type === 'pool' || p.story) return;
    const b = bl(p); if (b.frost > 0) dmg *= 3;
    window.BL_ROOM.onHarm?.(p, dmg, how);
    p.hp = (p.hp ?? 100) - dmg;
    if (p.hp > 0) return;
    if (p.type === 'beaker') return shatterBeaker(p, null);
    breakProp(p, how);
  }
  function breakProp(p, how) {
    if (p.dead) return; p.dead = true;
    const i = PROPS.indexOf(p); if (i >= 0) PROPS.splice(i, 1);
    if (grab && grab.prop === p) grab = null;
    for (let k = ROPES.length - 1; k >= 0; k--) { const r = ROPES[k]; if ([r.a, r.b].some((e) => e && (e.prop === p || e.pr === p))) ROPES.splice(k, 1); }
    const m = mat(p), b = bl(p), bb = box(p), w = bb[1] - bb[0], h = bb[3] - bb[2], burning = b.burn > 0;
    window.BL_TRAPS?.gone?.(p);
    const custom = PROPDEF[p.type].blBreak; if (custom && custom(p, how) === true) return;
    if (b.frost > 0) { chips(p.x, p.y, low() ? 12 : 28, 0xcfefff, 260); emitSound('glass', .8); BL_FX.light(p.x, p.y, 150, 0xa8e6ff, .5, .5); return; }
    if (p.type === 'gascan') { later(0, () => { combo('fuel'); blast(p.x, p.y, 1.1); ev('oil', p.x, 0, 75); ev('fire', p.x, -6, 80); }); return; }
    if (p.type === 'gascyl') { later(0, () => blast(p.x, p.y, .55)); return; }
    if (m === 'wood') {
      emitSound('crack', .9); emitSound('thud', .7); boards(p.x, p.y, low() ? 8 : 16, 170);
      if (p.type !== 'plank') for (let k = 0; k < Math.min(4, Math.max(2, Math.round(h / 40))) && PROPS.length < 36; k++) {
        const q = piece('plank', p.x + R(-w / 3, w / 3), p.y + R(-h / 3, h / 4), p.ang + R(-.9, .9) + (w > h ? 0 : 1.2), p.vx + R(-90, 90), p.vy - R(20, 130));
        if (q && burning) { bl(q).burn = 8; q.hp = R(35, 70); }
      }
    } else if (m === 'glass') { emitSound('glass', 1); chips(p.x, p.y, low() ? 14 : 34, 0xd8f0f4, 230); cells(p.x, w / 2 + 14, (c) => { c.glass = Math.min(1, c.glass + .7); }); }
    else {
      emitSound('tink', 1); emitSound('thud', .9); gfxSparks(p.x, p.y, 16, 320, 0xffd090);
      for (let k = 0; k < 2 && PROPS.length < 36 && p.type !== 'scrap'; k++) piece('scrap', p.x + R(-10, 10), p.y + R(-h / 4, h / 4), R(-1, 1), p.vx + R(-70, 70), p.vy - R(20, 90));
    }
  }
  function piece(type, x, y, ang, vx, vy) { // spawnProp refuses a crowded spot, and wreckage has to appear exactly where the thing was
    const d = PROPDEF[type]; let p = d.build(1); const C = p.map((c) => c.slice()); let I = 0, Rm = 0; for (const c of C) { I += (c[0] * c[0] + c[1] * c[1] + 2) / C.length; Rm = Math.max(Rm, Math.hypot(c[0], c[1]) + c[2]); }
    p = { type, x: cl(x, 20 - ROOM, ROOM - 20), y: Math.min(y, -4), ang, vx, vy, av: R(-4, 4), m: d.m, im: 1 / d.m, I: I * d.m, iI: 1 / (I * d.m), C, R: Rm, e: d.e, mu: d.mu, ox: 0, oy: 0, hp: d.hp || 60, cd: 0, born: T };
    PROPS.push(p); return p;
  }
  const DEFS = {
    plank: { name: 'Board', m: 5, e: .1, mu: .6, blMat: 'wood', hp: 45, build: () => { const a = []; for (let x = -32; x <= 32; x += 4) a.push([x, 0, 2.2]); return a; }, draw(c, p) { c.fillStyle = '#8a6238'; c.fillRect(-34, -2.4, 68, 4.8); c.fillStyle = '#a97c4a'; c.fillRect(-34, -2.4, 68, 1.5); c.fillStyle = '#4c341c'; for (const x of [-29, 28]) c.fillRect(x, -.6, 1.2, 1.2); } },
    scrap: { name: 'Scrap plate', m: 14, e: .05, mu: .5, blMat: 'metal', hp: 140, build: () => { const a = []; for (let x = -18; x <= 18; x += 4) a.push([x, x * .12, 2]); return a; }, draw(c) { c.fillStyle = '#5b646c'; c.beginPath(); c.moveTo(-20, -5); c.lineTo(-4, -2.5); c.lineTo(20, 0); c.lineTo(19, 4.6); c.lineTo(2, 2); c.lineTo(-19, 0); c.closePath(); c.fill(); c.strokeStyle = '#8f9aa3'; c.lineWidth = .6; c.stroke(); } },
  };
  const define = (type, d) => { PROPDEF[type] = d; }; // {name, m, e, mu, blMat, hp, build, draw(ctx, prop), blBreak, blStep}
  for (const k in DEFS) define(k, DEFS[k]);
  const base0 = drawPropBase;
  drawPropBase = function (c, p) { const d = PROPDEF[p.type]; if (d && d.draw) return d.draw(c, p); return base0.apply(this, arguments); };

  // ---------- events ----------
  function ev(kind, x, y, r, o) {
    if (!Number.isFinite(x) || STORY.on) return; fit(); o = o || {}; r = r || 60; window.BL_ON_EV?.(kind, x, y, r, o);
    const floor = y > -(r + 12);
    switch (kind) {
      case 'fire': {
        if (floor) cells(x, r, (c, i) => {
          if (c.ice > 0) { c.w = Math.max(c.w, c.ice * .8); c.ice = 0; }
          if (c.thorn > 0) { c.thorn = 0; c.w = Math.max(c.w, .2); }
          if (c.w > .15 && !o.soft) { c.w = Math.max(0, c.w - .6); steam(cx(i), -6, 3, 1.1); if (!o.quiet) combo('steam'); emitSoft('hiss'); }
          else if (c.oil > .1 && c.fire <= 0) { c.fire = 6 * c.oil + 2; }
          else if (!o.soft) c.burnt = Math.min(1, c.burnt + .35);
        });
        near(x, y, r + 8, (p, k) => heat(p, (o.soft ? 7 : 75) * (.4 + .6 * k)));
        for (const s of SCULPT.slice()) if (Math.abs(s.x - x) < r + 15 && T - s.t0 > 1.5 && !(o.soft && Math.random() < .93)) melt(s);
        for (const b of TWIST) if (!b.fire && Math.abs(b.x - x) < r + 50) { b.fire = true; combo('twister'); }
        for (const f of FLY) if (!f.fire && Math.hypot(f.x - x, f.y - y) < r + 60) { f.fire = true; combo('firefly'); }
        break;
      }
      case 'water': {
        let hot = 0;
        cells(x, r, (c, i) => { const d = 1 - Math.abs(cx(i) - x) / (r + CW); if (c.fire > 0) { c.fire = 0; hot++; steam(cx(i), -8, 2); } c.w = Math.min(1, c.w + (o.amt || .8) * (.45 + .55 * d)); c.oil *= .9; });
        near(x, y, r + 10, (p) => { const b = bl(p); if (b.burn > 0) { b.burn = 0; b.heat = 0; hot++; steam(p.x, p.y, 4, 1.2); } b.wet = 12; });
        bodies(() => { for (const q of segs) if (q.fireT > 0 && Math.abs(P[q.a].x - x) < r + 15) { q.fireT = 0; q.ext = T; hot++; steam(P[q.a].x, P[q.a].y, 1); } });
        if (hot) { combo('steam'); emitSoft('hiss'); }
        break;
      }
      case 'cold': {
        let n = 0;
        cells(x, r, (c, i) => {
          if (c.w > .1) { c.ice = Math.max(c.ice, c.w); c.w = 0; n++; }
          if (c.fire > 0) { c.fire = 0; freezeFire(cx(i), 0, R(26, 48)); }
          const q = bloodAt(cx(i)); if (q > .25 && c.thorn <= 0) { c.thorn = Math.min(1, .4 + q); c.grow = T; combo('thorns'); emitSoft('ice'); }
        });
        if (n) combo('ice');
        let caught = 0; for (const f of FLAMES) if (!f.co2 && !f.front && Math.hypot(f.x - x, f.y - y) < r + 10) { f.t = f.life; if (caught++ % 9 === 0) freezeFire(f.x, f.y, R(20, 38)); }
        near(x, y, r, (p) => { const b = bl(p); if (b.burn > 0) { b.burn = 0; freezeFire(p.x, p.y - box(p)[3] * .2, 50); } b.heat = 0; b.frost = b.wet > 0 ? 16 : 9; });
        for (const s of STEAM) if (Math.hypot(s.x - x, s.y - y) < r + 20) s.t = Math.max(s.t, s.life - .5);
        for (const g of GLOBE) if (Math.hypot(g.x - x, g.y - y) < r + 20) g.ice = true;
        break;
      }
      case 'shock': shock(x, y, r, o); break;
      case 'acid':
        near(x, y, r, (p) => { if (mat(p) !== 'glass') { const b = bl(p), q = propLocal(p, x, y), bb = box(p); b.acid = 7; if (!b.hole) { b.hole = [cl(q[0], bb[0] + p.ox + 6, bb[1] + p.ox - 6), cl(q[1], bb[2] + p.oy + 8, bb[3] + p.oy - 8), 0]; } } });
        cells(x, r * .6, (c) => { c.burnt = Math.min(1, c.burnt + .15); });
        break;
      case 'wind': {
        const d = o.dir || 1; let n = 0;
        for (const f of FLAMES) if (!f.co2 && Math.hypot(f.x - x, f.y - y) < r + 60) { f.vx += d * R(160, 320); f.life += .25; f.r *= 1.15; n++; }
        cells(x, r + 40, (c, i) => { if (c.fire > 0) { n += 5; for (let k = 1; k <= 4; k++) { const q = F[i + d * k]; if (q && q.w < .2 && q.ice <= 0) { later(k * .12, () => { q.fire = Math.max(q.fire, 1.6); q.blown = true; }); } } } });
        near(x, y, r + 40, (p) => { if (bl(p).burn > 0) { n += 5; for (let k = 1; k <= 6; k++) later(k * .07, () => { flame(p.x + d * 24 * k, p.y + R(-20, 20), d * R(200, 340), R(-40, 10), R(3, 5), .6); ev('fire', p.x + d * 24 * k, p.y, 16, { soft: true }); }); } });
        if (n > 3) combo('wind');
        for (const s of STEAM) s.vx += d * 120;
        for (const g of GLOBE) g.vx += d * 90;
        break;
      }
      case 'vortex': TWIST.push({ x, t0: T, dur: o.dur || 6, fire: false, ph: R(0, 6) }); if (TWIST.length > 2) TWIST.shift(); if (hotNear(x, r + 60)) { TWIST[TWIST.length - 1].fire = true; combo('twister'); } break;
      case 'blast': {
        const p = o.p || 1;
        cells(x, r, (c, i) => { c.burnt = Math.min(1, c.burnt + .5); if (c.oil > .1) c.fire = Math.max(c.fire, 5); if (c.ice > 0) { c.ice = Math.max(0, c.ice - .6); chips(cx(i), -2, 3, 0xcfefff, 200); } c.thorn = 0; c.glass *= .4; });
        near(x, y, 1.35 * r, (q, k) => harm(q, 230 * p * k * k + 20 * k, 'blast', x, y));
        for (const s of SCULPT.slice()) if (Math.hypot(s.x - x, s.y - y) < r + 20) smash(s);
        break;
      }
      case 'impact': near(x, y, r || 8, (p) => harm(p, o.dmg || 20, 'hit', x, y)); for (const s of SCULPT.slice()) if (Math.abs(s.x - x) < 16 && y > s.y - s.h - 10 && y < s.y + 8) smash(s); break;
      case 'sound': song(x, y); break;
      case 'grav': {
        let n = 0;
        cells(x, r, (c, i) => { if (c.w > .12 && GLOBE.length < 14) { GLOBE.push({ x: cx(i), y: -4, vx: R(-8, 8), vy: -R(20, 50), r: 4 + 6 * Math.sqrt(c.w), t0: T, dur: R(8, 12), ph: R(0, 6), plasma: 0 }); c.w = 0; n++; } });
        if (n) combo('storm');
        break;
      }
      case 'beam': case 'light': {
        let hit = null;
        near(x, y, r, (p) => { if (!hit && (bl(p).frost > 0 || mat(p) === 'glass')) hit = { x: p.x, y: p.y }; });
        if (!hit) { const s = SCULPT.find((q) => Math.hypot(q.x - x, q.y - y) < r + 20); if (s) hit = { x: s.x, y: s.y - s.h / 2 }; }
        if (!hit && floor) cells(x, r, (c, i) => { if (!hit && (c.ice > .3 || c.glass > .5)) hit = { x: cx(i), y: -4 }; });
        if (!hit) { const g = GLOBE.find((q) => Math.hypot(q.x - x, q.y - y) < r); if (g) hit = g; }
        if (kind === 'beam') near(x, y, r, (p) => { if (PROPDEF[p.type].blBeam && T - (p.blB ?? -9) > .5) { p.blB = T; PROPDEF[p.type].blBeam(p, x, y); } });
        if (hit) prism(hit.x, hit.y); else if (kind === 'beam') ev('fire', x, y, r * .5, { quiet: true });
        break;
      }
      case 'sand': cells(x, r, (c) => { c.sand = Math.min(1, c.sand + .8); if (c.fire > 0) c.fire = 0; c.w *= .5; }); break;
      case 'oil': cells(x, r, (c) => { c.oil = Math.min(1, c.oil + (o.amt || .8)); }); break;
      case 'swarm': for (let i = 0; i < 9 && FLY.length < 18; i++) FLY.push({ x: x + R(-20, 20), y: y + R(-20, 20), vx: R(-60, 60), vy: R(-60, 60), t0: T, dur: 7, fire: false, next: 0 }); if (hotNear(x, r + 40)) { for (const f of FLY) f.fire = true; combo('firefly'); } break;
      case 'steam': steam(x, y, o.n || 8, 1.2); break;
    }
  }
  const hotNear = (x, r) => { let h = false; cells(x, r, (c) => { if (c.fire > 0) h = true; }); return h || FLAMES.some((f) => !f.co2 && !f.front && Math.abs(f.x - x) < r) || PROPS.some((p) => p.bl?.burn > 0 && Math.abs(p.x - x) < r); };
  const bloodAt = (x) => { let a = 0; for (const p of POOLS) if (p && Math.abs(p.x - x) < p.w + CW / 2) a = Math.max(a, Math.min(1, (p.w + 4) / 24) * (p.a ?? .65)); return a; };
  const soft = {}; const emitSoft = (k) => { if (T - (soft[k] ?? -9) < .35) return; soft[k] = T; k === 'hiss' ? emitNoise(.7, 4200, .22, 'highpass') : emitNoise(.25, 2600, .2, 'bandpass'); };
  function heat(p, k) {
    const b = bl(p), m = mat(p);
    if (b.frost > 0) { b.frost -= k * .15; if (b.frost <= 0) b.wet = 8; return; }
    if (b.wet > 0) { b.wet -= k * .2; if (k > 20) steam(p.x, p.y, 2); return; }
    b.heat = Math.min(140, b.heat + k);
    if (m === 'wood' && b.heat > 45 && !(b.burn > 0)) { b.burn = 30; combo('bonfire'); emitNoise(.5, 700, .3, 'lowpass'); }
    if (p.type === 'gascyl' && b.heat > 60 && !b.rocket) { b.rocket = T; combo('rocket'); emitNoise(1.8, 2600, .5, 'bandpass'); }
    if (p.type === 'gascan' && b.heat > 90) harm(p, 999, 'fire');
    if (p.type === 'beaker' && b.heat > 120) harm(p, 999, 'fire');
    PROPDEF[p.type].blHeat?.(p, b);
  }
  function freezeFire(x, y, h) { if (SCULPT.length > 12) SCULPT.shift(); SCULPT.push({ x, y, h, t0: T, seed: Math.random() * 9 }); combo('frozenfire'); emitSoft('ice'); }
  function smash(s) { const i = SCULPT.indexOf(s); if (i < 0) return; SCULPT.splice(i, 1); chips(s.x, s.y - s.h / 2, 14, 0xffd9a8, 240); emitSound('glass', .7); melt(s, true); }
  function melt(s, now) { const i = SCULPT.indexOf(s); if (i >= 0) SCULPT.splice(i, 1); for (let k = 0; k < 9; k++) flame(s.x + R(-8, 8), s.y - R(0, s.h), R(-120, 120), R(-200, -40), R(3, 6), R(.4, .8)); BL_FX.light(s.x, s.y - 20, 220, 0xff8a3a, .8, .7, .3); ev('fire', s.x, s.y - 10, now ? 42 : 24, { quiet: true }); }
  function prism(x, y) {
    combo('prism'); const n = low() ? 4 : 7, a0 = R(-.4, .2);
    for (let i = 0; i < n; i++) {
      const a = a0 - Math.PI * (i + .5) / n, L = 420, x2 = x + Math.cos(a) * L, y2 = y + Math.sin(a) * L;
      BEAMS.push({ x, y, x2, y2, t0: T, c: `hsl(${i * 300 / n},100%,68%)` });
      let best = null, bd = 1e9;
      bodies((b) => { for (const q of segs) if (q.connected) { const m = P[q.a], k = P[q.b], px = (m.x + k.x) / 2, py = (m.y + k.y) / 2, t = (px - x) * Math.cos(a) + (py - y) * Math.sin(a), d = Math.abs((py - y) * Math.cos(a) - (px - x) * Math.sin(a)); if (t > 0 && t < L && d < 9 && t < bd) { bd = t; best = { b, q }; } } });
      if (best) withBody(best.b, () => { burnHit(best.q, best.q.len / 2, R(-1, 1) * best.q.ra, 2.4, null, true); hurt(best.q, best.q.len / 2, 0, 14); });
      later(.05, () => { for (let t = 40; t < L; t += 50) ev('fire', x + Math.cos(a) * t, y + Math.sin(a) * t, 8, { soft: true }); });
    }
    BL_FX.light(x, y, 300, 0xffffff, .8, .5); BL_THREAT.add({ x, y, kind: 'bright' }); emitSound('tink', .8);
  }
  function song(x, y) {
    const L = [];
    for (const p of PROPS) if (p.bl?.frost > 0 || mat(p) === 'glass') L.push({ x: p.x, f: () => harm(p, 999, 'song') });
    for (const s of SCULPT) L.push({ x: s.x, f: () => smash(s) });
    F.forEach((c, i) => { if (c.ice > .2 || c.thorn > 0) L.push({ x: cx(i), f: () => { chips(cx(i), -3, 6, c.thorn > 0 ? 0xc04050 : 0xcfefff, 260); c.ice = c.thorn = 0; bodies(() => { for (const q of touch(i, -14)) addWound(q, { type: 'hole', s: R(.2, .8) * q.len, w: R(-.6, .6) * q.ra, r: .5, bleed: .25, dw: 0, ds: 0 }); }); } }); });
    for (const g of GLOBE) if (g.ice) L.push({ x: g.x, f: () => { chips(g.x, g.y, 10, 0xcfefff, 260); g.dur = 0; } });
    bodies((b) => { if (V.frozenT > 0) L.push({ x: bodyX(), f: () => withBody(b, () => { const q = pick(segs.filter((s) => s.connected && /Hand|Foot|Forearm/.test(s.id) && !s.pros)); if (q && OPT.gore !== 0) { cutLimbAt(q, q.len * .5, []); chips(P[q.a].x, P[q.a].y, 12, 0xcfefff, 240); } }) }); });
    if (!L.length) return;
    combo('song'); L.sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x));
    L.slice(0, 24).forEach((q, i) => later(.12 + i * .11, () => { try { tone(420 * Math.pow(1.0595, i), .22, .16); } catch (_) { emitSound('tink', .6, 1 + i * .06); } emitSound('glass', .35); q.f(); }));
  }
  function shock(x, y, r, o) {
    fit();
    let hitFloor = false; const i0 = ix(x);
    BL_FX.light(x, y, 240, 0x9fc4ff, .8, .3, .5);
    // sand grows glass
    let sand = 0; cells(x, r, (c, i) => { if (c.sand > .2) { c.sand = 0; c.glass = 1; c.spike = { t0: T, h: R(28, 62), k: Math.random() * 99 }; sand++; chips(cx(i), -4, 4, 0xfff0c0, 160); } });
    if (sand) { combo('glass'); emitSound('glass', .5); }
    // floating water turns to plasma
    for (const g of GLOBE) if (!g.ice && Math.hypot(g.x - x, g.y - y) < r + 90) { g.plasma = T; g.dur = Math.max(g.dur, T - g.t0 + 5); combo('storm'); arc(x, y, g.x, g.y, .3, '#e0b8ff'); }
    if (y < -(r + 45) && !o.floor) return metalShock(x, y, r);
    // puddle: one flood fill, everybody in it
    const run = (wet, id, c) => {
      let s = -1; for (let d = 0; d <= Math.ceil(r / CW) && s < 0; d++) for (const k of [i0 - d, i0 + d]) if (k >= 0 && k < F.length && wet(k)) { s = k; break; }
      if (s < 0) return false;
      let a = s, b = s; while (a > 0 && wet(a - 1)) a--; while (b < F.length - 1 && wet(b + 1)) b++;
      arc(x, y, cx(s), -2, .25, c);
      const victims = [];
      for (let k = a; k <= b; k++) { F[k].z = T + .55; F[k].zc = c; bodies((bd) => { const q = touch(k, -9); if (q.length) victims.push([bd, q[0], Math.abs(k - s)]); }); }
      for (let k = a; k < b; k++) later(Math.abs(k - s) * .02, () => arc(cx(k), R(-3, -1), cx(k + 1), R(-3, -1), .3, c));
      if (victims.length || b - a > 1) combo(id);
      for (const [bd, q, d] of victims) later(.03 + d * .02, () => withBody(bd, () => zap(q, 1)));
      return true;
    };
    hitFloor = run((k) => F[k].w > .1, 'live', '#bfe0ff');
    if (run((k) => bloodAt(cx(k)) > .05, 'circuit', '#ff9aa8')) hitFloor = true;
    for (const p of PROPS) if (isPool(p) && p.mix.w > 1 && Math.abs(p.x - x) < 110) bodies((bd) => { const q = segs.find((s) => s.connected && inLiquid(p, P[s.a].x, P[s.a].y)); if (q) { combo('live'); later(.03, () => withBody(bd, () => zap(q, 1.3))); } });
    metalShock(x, y, r);
    return hitFloor;
  }
  function metalShock(x, y, r) { // steel carries it to whoever leans on it
    near(x, y, r * .6, (p) => { if (mat(p) !== 'metal') return; for (let k = 0; k < 3; k++) arc(p.x + R(-20, 20), p.y + R(-30, 30), p.x + R(-20, 20), p.y + R(-30, 30), .25); bodies((bd) => { const q = segs.find((s) => s.connected && pdist(p, P[s.a].x, P[s.a].y) < 7); if (q) later(.05, () => withBody(bd, () => zap(q, .8))); }); });
    near(x, y, r * .5, (p) => { if (p.type === 'gascan') heat(p, 100); });
  }

  // ---------- time ----------
  function step(dt) {
    if (STORY.on) return; fit(); clock += dt;
    for (let i = LATER.length - 1; i >= 0; i--) if (T >= LATER[i].t) { const q = LATER.splice(i, 1)[0]; try { q.f(); } catch (e) { console.error(e); } }
    for (const p of PROPS) if (p.bl?.rocket) rocket(p, dt);
    for (const t of TWIST) twist(t, dt);
    TWIST = TWIST.filter((t) => T - t.t0 < t.dur);
    for (const g of GLOBE) { const age = T - g.t0; g.vx *= 1 - .6 * dt; g.vy += ((-90 - 40 * Math.sin(g.ph) - g.y) * .8 - g.vy * 1.2) * dt; if (age > g.dur) g.vy += 2200 * dt; g.x = cl(g.x + g.vx * dt, 8 - ROOM, ROOM - 8); g.y += g.vy * dt; if (g.y > -2 && age > 1) { g.end = 1; ev('water', g.x, 0, 14, { amt: .5 }); } if (g.plasma && T > (g.nz || 0)) { g.nz = T + R(.5, .9); plasma(g); } }
    GLOBE = GLOBE.filter((g) => !g.end);
    for (const s of STEAM) { s.t += dt; s.vx *= 1 - .5 * dt; s.vy *= 1 - .45 * dt; s.x += s.vx * dt; s.y = Math.max(TOP + 20, s.y + s.vy * dt); }
    if (STEAM.length) STEAM = STEAM.filter((s) => s.t < s.life);
    flyStep(dt);
    if (clock < .1) return; const k = clock; clock = 0; tick++;
    slow(k);
  }
  function rocket(p, dt) {
    const b = p.bl, age = T - b.rocket; if (age < .5) { p.vx += R(-30, 30); return; }
    const a = p.ang - Math.PI / 2, th = 2600; p.vx += Math.cos(a) * th * dt; p.vy += Math.sin(a) * th * dt - G * dt * .6; p.av += R(-9, 9) * dt * 6;
    const v = Math.hypot(p.vx, p.vy); if (v > 1100) { p.vx *= 1100 / v; p.vy *= 1100 / v; }
    const h = box(p)[3]; if (FLAMES.length < 220) FLAMES.push({ co2: true, x: p.x - Math.cos(a) * h, y: p.y - Math.sin(a) * h, vx: -Math.cos(a) * 300 + R(-40, 40), vy: -Math.sin(a) * 300, t: 0, life: R(.5, .9), r: R(3, 5), hot: 0 });
    if (tick % 3 === 0) BL_THREAT.add({ x: p.x, y: p.y, kind: 'blade', life: .6 });
    if (age > 3.2) { p.hp = 0; breakProp(p, 'rocket'); }
  }
  function twist(t, dt) {
    t.x = cl(t.x + Math.sin(.9 * (T - t.t0) + t.ph) * 90 * dt, 30 - ROOM, ROOM - 30);
    for (let k = 0; k < (low() ? 1 : 3); k++) { const h = R(0, 210), a = R(0, 6.28), r = 8 + h * .2; if (t.fire) flame(t.x + Math.cos(a) * r, -h, -Math.sin(a) * 260, -R(60, 180), R(3, 6), R(.25, .45)); else if (Math.random() < .3) gfxAdd({ k: 'smoke', x: t.x + Math.cos(a) * r, y: -h, vx: -Math.sin(a) * 200, vy: -60, life: .5, r0: 3, r1: 8, a0: .2, col: 0x9aa4ad, vr: 1, drag: 1 }); }
    const pull = (x, y, f) => { const d = t.x - x; if (Math.abs(d) < 150 && y > -260) f(Math.sign(d) * (1 - Math.abs(d) / 150), Math.abs(d)); };
    for (const p of PROPS) if (!p.fixed && p.type !== 'pool') pull(p.x, p.y, (k, d) => { p.vx += k * 900 * dt; if (d < 45) { p.vy -= 1500 * dt * Math.min(1, 20 / p.m); p.av += 3 * dt; } });
    bodies(() => { for (const q of [SEG.chest, SEG.abd, SEG.head]) pull(P[q.a].x, P[q.a].y, (k, d) => { const w = hPrev || 1 / 360; P[q.a].px -= k * 1500 * dt * w; if (d < 40) P[q.a].py += 2200 * dt * w; }); });
    if (t.fire && T > (t.nf || 0)) { t.nf = T + .3; ev('fire', t.x, -40, 34, { soft: true }); near(t.x, -60, 40, (p) => heat(p, 22)); bodies(() => { const q = pick(segs); if (q.connected && Math.abs(P[q.a].x - t.x) < 34) ignite(q); }); BL_FX.light(t.x, -90, 300, 0xff8a3a, .7, .5, .3); BL_THREAT.add({ x: t.x, y: -90, kind: 'fire', life: .7 }); }
  }
  const ignite = (q) => { if (q.pros || q.gone || T - (q.ext ?? -9) < 1.5) return; q.ext = 0; q.fireT = Math.max(q.fireT || 0, 2.5); };
  function plasma(g) {
    let n = null, d = 150; for (const o of GLOBE) if (o !== g && !o.ice) { const k = Math.hypot(o.x - g.x, o.y - g.y); if (k < d) { d = k; n = o; } }
    if (n) { arc(g.x, g.y, n.x, n.y, .25, '#e0b8ff'); n.plasma = n.plasma || T; }
    bodies((b) => { const q = segs.find((s) => s.connected && Math.hypot(P[s.a].x - g.x, P[s.a].y - g.y) < 60); if (q) { arc(g.x, g.y, P[q.a].x, P[q.a].y, .25, '#e0b8ff'); zap(q, .7); } });
    BL_FX.light(g.x, g.y, 130, 0xc890ff, .6, .6, .4);
  }
  function flyStep(dt) {
    if (!FLY.length) return; const tx = bodyX(), ty = -110;
    for (const f of FLY) {
      const d = Math.hypot(tx - f.x, ty - f.y) || 1; f.vx += ((tx - f.x) / d * 260 + R(-700, 700)) * dt; f.vy += ((ty - f.y) / d * 260 + R(-700, 700)) * dt; const v = Math.hypot(f.vx, f.vy); if (v > 190) { f.vx *= 190 / v; f.vy *= 190 / v; }
      f.x += f.vx * dt; f.y = Math.min(-3, f.y + f.vy * dt);
      if (f.fire && T > f.next) { f.next = T + R(.25, .5); flame(f.x, f.y, 0, -20, 1.6, .3); near(f.x, f.y, 6, (p) => heat(p, 14)); const c = at(f.x); if (f.y > -14 && c && c.oil > .1 && c.fire <= 0) c.fire = 5; bodies(() => { const q = segs.find((s) => s.connected && Math.hypot(P[s.a].x - f.x, P[s.a].y - f.y) < 9); if (q && Math.random() < .25) ignite(q); }); }
    }
    FLY = FLY.filter((f) => T - f.t0 < f.dur);
  }

  function slow(dt) {
    const ember = low() ? .25 : .6;
    // floor
    for (let i = 0; i < F.length; i++) {
      const c = F[i], x = cx(i);
      if (c.w > 0) c.w = Math.max(0, c.w - dt / 90);
      if (c.ice > 0) { c.ice = Math.max(0, c.ice - dt / 75); if (c.ice === 0) c.w = .4; }
      if (c.fire > 0) {
        c.fire -= dt; c.oil = Math.max(0, c.oil - dt * .12); c.burnt = Math.min(1, c.burnt + dt * .2);
        if (Math.random() < ember) flame(x + R(-9, 9), -1, R(-15, 15), R(-130, -50), R(2.5, 5), R(.4, .7));
        if (tick % 4 === 0) { for (const k of [i - 1, i + 1]) { const q = F[k]; if (q && q.oil > .15 && q.fire <= 0) q.fire = 6 * q.oil + 1; } near(x, -8, 16, (p) => heat(p, 9)); bodies(() => { for (const q of touch(i, -14)) if (Math.random() < .35) ignite(q); }); BL_THREAT.add({ x, y: -10, kind: 'fire', life: .6, r: 220 }); }
      }
      if (tick % 3 === 0 && (c.ice > .15 || c.thorn > 0 || c.glass > .3)) bodies(() => floorHurts(c, i));
      if (c.w > .25 && tick % 5 === 0) bodies(() => { for (const q of touch(i, -5)) if (q.fireT > 0) { q.fireT = 0; q.ext = T; steam(P[q.a].x, -8, 1); } });
    }
    // props
    for (const p of PROPS.slice()) {
      const b = p.bl; if (!b || p.dead) continue;
      if (b.wet > 0) b.wet -= dt; if (b.frost > 0) { b.frost -= dt; if (b.frost <= 0) b.wet = 6; } if (b.heat > 0 && !(b.burn > 0)) b.heat = Math.max(0, b.heat - 6 * dt);
      if (b.burn > 0) {
        b.burn -= dt; b.char = Math.min(1, (b.char || 0) + dt / 9); const q = pick(p.C), w = propPt(p, q), bb = box(p);
        const most = Math.max(2, Math.min(low() ? 3 : 7, 1 + (bb[3] - bb[2] + bb[1] - bb[0]) / 26 | 0)); // the bigger the thing, the bigger the fire
        for (let k = 0; k < most; k++) { const u = k ? propPt(p, [R(bb[0], bb[1]), R(bb[2], bb[3])]) : w; flame(u.x, u.y, R(-22, 22) + .3 * p.vx, R(-170, -70), R(3.5, 7.5), R(.45, .85)); }
        if (tick % 4 === 0) { for (const o of PROPS) if (o !== p && !o.dead && o.type !== 'pool' && pdist(o, w.x, w.y - 8) < 22) heat(o, 9); bodies(() => { for (const s of segs) if (s.connected && Math.random() < .2 && Math.hypot(P[s.a].x - w.x, P[s.a].y - w.y) < 15) ignite(s); }); if (w.y > -12) { const c = at(w.x); if (c) { c.burnt = Math.min(1, c.burnt + .2); if (c.oil > .1 && c.fire <= 0) c.fire = 5; } } BL_THREAT.add({ x: p.x, y: p.y, kind: 'fire', life: .6, r: 190 }); }
        harm(p, 6.5 * dt, 'fire'); if (p.dead) continue;
      }
      if (b.acid > 0) {
        b.acid -= dt; if (b.hole) b.hole[2] = Math.min(13, b.hole[2] + 2.2 * dt);
        if (b.hole && b.hole[2] > 5 && !b.win) { b.win = 1; if (mat(p) === 'metal') combo('window'); }
        if (Math.random() < .4) { const u = propPt(p, [b.hole[0] - p.ox, b.hole[1] - p.oy]); gfxAdd({ k: 'smoke', x: u.x, y: u.y, vx: R(-6, 6), vy: -20, life: .9, r0: 2, r1: 9, a0: .35, col: 0xa8d060, vr: 1, drag: 1 }); }
        harm(p, (mat(p) === 'wood' ? 9 : 4) * dt, 'acid'); if (p.dead) continue;
      }
      PROPDEF[p.type].blStep?.(p, dt);
    }
    // fire that somebody else made (flamethrowers, burning people, powers) heats what it touches
    for (let n = 0; n < 4 && FLAMES.length; n++) { const f = pick(FLAMES); if (!f || f.front) continue; if (f.co2) { near(f.x, f.y, 14, (p) => { const b = p.bl; if (b?.burn > 0) { b.burn = 0; b.heat = 0; } }); const c = at(f.x); if (c && f.y > -25) c.fire = 0; } else ev('fire', f.x, f.y, 9, { soft: true }); }
    if (tick % 4 === 0) chem();
    if (SCULPT.length && tick % 8 === 0) for (const s of SCULPT.slice()) if (T - s.t0 > 40) melt(s);
    ghosts();
  }
  function floorHurts(c, i) {
    if (V.dead && c.thorn <= 0) return; const onFeet = V.rise > .9;
    if (onFeet) {
      const f = feet().filter((q) => { const p = P[q.a]; return p.y > -13 && ix(p.x) === i; }); if (!f.length) return;
      if (c.ice > .15 && Math.abs(V.walk) > .35 && Math.random() < .3 + .35 * (V.mindRun || 0) && T - (V.blSlip ?? -9) > 2) { V.blSlip = T; const d = Math.sign(V.walk) || 1; if (Math.random() < .6) { V.rise = 0; V.riseCD = Math.max(V.riseCD || 0, T + R(1.4, 2.6)); for (const q of f) { const h = hPrev || 1 / 360; P[q.a].px -= d * 320 * h; P[q.b].px -= d * 320 * h; } rxBrace(-d); emitSound('whoosh', .5); } else rxStumble(d, 190, 1, .7); }
      if ((c.thorn > 0 || c.glass > .3) && Math.abs(V.walk) > .15 && T - (V.blStep ?? -9) > .5) { V.blStep = T; const q = f[0]; addWound(q, { type: 'hole', s: R(.2, .8) * q.len, w: q.ra * .8, r: .35, bleed: .25, dw: 1, ds: 0 }); hurt(q, q.len / 2, 0, 9); if (c.glass > .3) c.glass -= .15; }
    } else if (c.thorn > 0 || c.spike) for (const q of touch(i, -7)) { if (T - (q.blTh ?? -9) < 2.5) continue; q.blTh = T; const d = c.thorn > 0 ? 5 : 8; addWound(q, { type: 'hole', s: R(.2, .8) * q.len, w: R(-.7, .7) * q.ra, r: .6, bleed: .5, dw: 1, ds: 0 }); hurt(q, q.len / 2, 0, 12 + d); for (const g of q.organs || []) if (Math.random() < .12) dmgOrgan(g, 18, [], 'pierced by a spike'); }
  }
  function chem() { // what the game's own chemistry spilled
    for (const w of WPOOLS) { if (!w || w.w < 2) continue; const p = w.p; if (T - (w.blT ?? -9) < 2) continue; w.blT = T;
      if (p && (p.sa || 0) + (p.hcl || 0) > .15) ev('acid', w.x, -2, Math.max(12, w.w)); else if (p && p.ln2 > .2) ev('cold', w.x, -2, Math.max(20, w.w)); else if (p && p.et > .25) ev('oil', w.x, 0, w.w, { amt: .6 }); else ev('water', w.x, -1, Math.max(10, w.w), { amt: .4 }); }
  }
  function density(x) { let n = 0; for (const s of STEAM) if (Math.abs(s.x - x) < 60 && s.y > -210) n += Math.min(1, s.t) * (1 - s.t / s.life); return n; }
  function ghosts() {
    if (STEAM.length < 8) return;
    bodies((b) => { const s = V.blG || (V.blG = { t: 0, x: 0 }), x = bodyX(); if (density(x) < 3) return; if (T - s.t > 1.1 && Math.abs(x - s.x) > 22) { s.t = T; s.x = x; GHOST.push({ t0: T, L: segs.filter((q) => q.connected).map((q) => [P[q.a].x, P[q.a].y, P[q.b].x, P[q.b].y, q.ra, q.rb]) }); if (GHOST.length > 5) GHOST.shift(); combo('ghost'); } });
  }

  // ---------- drawing ----------
  const rr = (s, n) => { const v = Math.sin(s * 91.7 + n * 47.3) * 43758.5; return v - Math.floor(v); };
  function bolt(c, x1, y1, x2, y2, col, w) {
    const n = Math.max(3, Math.min(9, Math.hypot(x2 - x1, y2 - y1) / 12 | 0)); c.beginPath(); c.moveTo(x1, y1);
    for (let i = 1; i < n; i++) { const t = i / n, k = 7 * Math.sin(Math.PI * t) + 1.5; c.lineTo(x1 + (x2 - x1) * t + R(-k, k), y1 + (y2 - y1) * t + R(-k, k)); }
    c.lineTo(x2, y2); c.strokeStyle = col; c.globalAlpha = .35; c.lineWidth = w * 3.5; c.stroke(); c.globalAlpha = 1; c.strokeStyle = '#fff'; c.lineWidth = w; c.stroke();
  }
  function under(c) {
    if (!F.length || room !== ROOM) return; c.save(); c.lineCap = 'round';
    const film = (key, min, draw) => { let a = -1; for (let i = 0; i <= F.length; i++) { const on = i < F.length && F[i][key] > min; if (on && a < 0) a = i; if (!on && a >= 0) { let m = 0; for (let k = a; k < i; k++) m = Math.max(m, F[k][key]); draw(a * CW - ROOM, i * CW - ROOM, m, a); a = -1; } } };
    film('burnt', .06, (a, b, m) => { const g = c.createLinearGradient(a - 10, 0, b + 10, 0); g.addColorStop(0, 'rgba(12,8,6,0)'); g.addColorStop(.2, `rgba(12,8,6,${.55 * m})`); g.addColorStop(.8, `rgba(12,8,6,${.55 * m})`); g.addColorStop(1, 'rgba(12,8,6,0)'); c.fillStyle = g; c.fillRect(a - 10, -1.4, b - a + 20, 4.4); });
    film('sand', .08, (a, b, m) => { c.fillStyle = '#b89a62'; c.beginPath(); c.moveTo(a - 6, .6); for (let x = a; x <= b; x += 10) c.lineTo(x, -1.5 - 5 * m * (.5 + .5 * Math.sin(x * .13))); c.lineTo(b + 6, .6); c.closePath(); c.fill(); });
    film('oil', .08, (a, b, m) => { const g = c.createLinearGradient(a, 0, b, 0); g.addColorStop(0, 'rgba(70,40,110,.75)'); g.addColorStop(.35, 'rgba(30,90,90,.75)'); g.addColorStop(.7, 'rgba(120,90,30,.75)'); g.addColorStop(1, 'rgba(60,30,100,.75)'); c.fillStyle = g; c.globalAlpha = Math.min(1, .4 + m); c.beginPath(); c.ellipse((a + b) / 2, .5, (b - a) / 2 + 4, 1.9, 0, 0, 6.29); c.fill(); c.globalAlpha = 1; });
    film('w', .05, (a, b, m) => { c.fillStyle = `rgba(90,150,200,${.28 + .3 * m})`; c.beginPath(); c.ellipse((a + b) / 2, .4, (b - a) / 2 + 5, 1.3 + 1.4 * m, 0, 0, 6.29); c.fill(); c.strokeStyle = `rgba(215,238,255,${.35 + .3 * m})`; c.lineWidth = .5; c.beginPath(); for (let x = a + 4; x < b - 4; x += 6) { const y = -.9 * m + .35 * Math.sin(x * .2 + T * 2.2); x === a + 4 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke(); });
    film('ice', .05, (a, b, m, i) => { c.fillStyle = `rgba(190,228,245,${.45 + .35 * m})`; c.beginPath(); c.moveTo(a - 5, .8); for (let x = a; x <= b; x += 10) c.lineTo(x, -1.2 - 2.2 * rr(x, i)); c.lineTo(b + 5, .8); c.closePath(); c.fill(); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = .45; c.stroke(); });
    for (let i = 0; i < F.length; i++) {
      const q = F[i], x = cx(i);
      if (q.thorn > 0) { const k = Math.min(1, (T - (q.grow || 0)) / .5); for (let n = 0; n < 4; n++) { const h = (9 + 22 * rr(q.seed, n)) * q.thorn * k, px = x - 8 + 5.2 * n, l = (rr(q.seed, n + 9) - .5) * 9; c.fillStyle = n % 2 ? '#8e1626' : '#b8273a'; c.beginPath(); c.moveTo(px - 2.4, 1); c.lineTo(px + l, -h); c.lineTo(px + 2.4, 1); c.closePath(); c.fill(); c.strokeStyle = 'rgba(255,190,200,.7)'; c.lineWidth = .4; c.beginPath(); c.moveTo(px - .6, 0); c.lineTo(px + l, -h); c.stroke(); } }
      if (q.spike) { const k = Math.min(1, (T - q.spike.t0) / .18); c.strokeStyle = 'rgba(226,240,210,.9)'; const br = (bx, by, a, L, w, d) => { const ex = bx + Math.cos(a) * L, ey = by + Math.sin(a) * L; c.lineWidth = w; c.beginPath(); c.moveTo(bx, by); c.lineTo(ex, ey); c.stroke(); if (d > 0) { br(ex, ey, a - .35 - .3 * rr(q.spike.k, d), L * .62, w * .62, d - 1); br(ex, ey, a + .3 + .35 * rr(q.spike.k, d + 5), L * .58, w * .6, d - 1); } }; br(x, 1, -Math.PI / 2 + (rr(q.spike.k, 1) - .5) * .5, q.spike.h * .42 * k, 2.6, 3); }
      else if (q.glass > .2) { c.fillStyle = 'rgba(215,240,244,.8)'; for (let n = 0; n < 4; n++) { const px = x - 9 + 18 * rr(q.seed, n); c.beginPath(); c.moveTo(px, .5); c.lineTo(px + 1.4, -2.6 * rr(q.seed, n + 3) - .6); c.lineTo(px + 3, .5); c.fill(); } }
      if (q.z > T && Math.random() < .6) bolt(c, x - 9, -1, x + 9, R(-5, -1), q.zc || '#bfe0ff', .5);
    }
    c.restore();
  }
  function over(c) {
    c.save();
    for (const p of PROPS) { // what the props went through, drawn on them
      const b = p.bl; if (!b || p.hidden) continue; if (!(b.char > .03 || b.frost > 0 || b.wet > 0 || b.hole || b.rocket || p.hp < 75)) continue;
      const q = box(p), w = q[1] - q[0], h = q[3] - q[2], solid = PROPDEF[p.type].box || p.type === 'plank' || p.type === 'scrap'; c.save(); c.translate(p.x, p.y); c.rotate(p.ang);
      const wash = (col) => { c.fillStyle = col; if (solid) c.fillRect(q[0], q[2], w, h); else for (const k of p.C) { c.beginPath(); c.arc(k[0], k[1], k[2], 0, 6.29); c.fill(); } };
      if (b.char > .03) wash(`rgba(10,7,5,${.72 * b.char})`);
      if (b.burn > 0 && solid) { c.strokeStyle = `rgba(255,${110 + 60 * Math.sin(T * 9 + p.x) | 0},40,.55)`; c.lineWidth = .7; c.beginPath(); for (let n = 0; n < 5; n++) { const x = q[0] + w * rr(p.born, n), y = q[2] + h * rr(p.born, n + 7); c.moveTo(x, y); c.lineTo(x + 7 * (rr(p.born, n + 2) - .5), y + 14 * (rr(p.born, n + 4) - .5)); } c.stroke(); }
      if (b.frost > 0) { wash('rgba(200,235,250,.3)'); if (solid) { c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = .5; c.strokeRect(q[0], q[2], w, h); c.beginPath(); for (let n = 0; n < 5; n++) { const x = q[0] + w * rr(p.born, n); c.moveTo(x, q[2]); c.lineTo(x + 5 * (rr(p.born, n + 1) - .5), q[2] + h * .35 * rr(p.born, n + 3)); } c.stroke(); } }
      else if (b.wet > 0) wash('rgba(60,110,160,.13)');
      if (p.hp < 75 && solid) { const n = p.hp < 30 ? 6 : p.hp < 55 ? 4 : 2; c.strokeStyle = 'rgba(8,6,4,.75)'; c.lineWidth = .7; c.beginPath(); for (let k = 0; k < n; k++) { let x = q[0] + w * (.15 + .7 * rr(p.born, k)), y = q[2] + h * (.1 + .8 * rr(p.born, k + 11)); c.moveTo(x, y); for (let m = 0; m < 3; m++) { x += (rr(p.born, k * 3 + m) - .5) * w * .5; y += (rr(p.born, k * 5 + m) - .4) * h * .16; c.lineTo(cl(x, q[0], q[1]), cl(y, q[2], q[3])); } } c.stroke(); }
      if (b.hole && b.hole[2] > .6) { const x = b.hole[0] - p.ox, y = b.hole[1] - p.oy, r = b.hole[2]; c.beginPath(); for (let n = 0; n <= 14; n++) { const a = n / 14 * 6.283, k = r * (.78 + .35 * rr(p.born, n % 14)); c[n ? 'lineTo' : 'moveTo'](x + Math.cos(a) * k, y + Math.sin(a) * k * 1.15); } c.fillStyle = '#0d1215'; c.fill(); c.strokeStyle = b.acid > 0 ? 'rgba(180,240,90,.95)' : 'rgba(120,130,80,.7)'; c.lineWidth = 1; c.stroke(); }
      c.restore();
    }
    for (const s of SCULPT) { const k = Math.min(1, (T - s.t0) / .25), h = s.h * k; c.save(); c.translate(s.x, s.y); for (const [f, o, col] of [[1, 0, 'rgba(170,225,250,.55)'], [.72, 1, 'rgba(255,190,110,.55)'], [.4, 2, 'rgba(255,245,200,.7)']]) { const w = s.h * .3 * f, l = 4 * Math.sin(s.seed + o); c.fillStyle = col; c.beginPath(); c.moveTo(-w, 0); c.bezierCurveTo(-w * 1.3, -h * f * .5, -w * .2 + l, -h * f * .55, l, -h * f); c.bezierCurveTo(w * .4 + l, -h * f * .6, w * 1.3, -h * f * .45, w, 0); c.closePath(); c.fill(); if (!o) { c.strokeStyle = 'rgba(240,252,255,.9)'; c.lineWidth = .6; c.stroke(); } } c.restore(); }
    for (const g of GLOBE) { const wob = 1 + .07 * Math.sin(T * 5 + g.ph), k = g.plasma ? 1 : 0, gr = c.createRadialGradient(g.x - g.r * .3, g.y - g.r * .4, g.r * .1, g.x, g.y, g.r); if (g.ice) { gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(1, 'rgba(170,215,240,.8)'); } else if (k) { gr.addColorStop(0, 'rgba(255,240,255,.95)'); gr.addColorStop(.5, 'rgba(200,130,255,.7)'); gr.addColorStop(1, 'rgba(110,60,220,.35)'); } else { gr.addColorStop(0, 'rgba(235,248,255,.85)'); gr.addColorStop(.6, 'rgba(110,170,215,.45)'); gr.addColorStop(1, 'rgba(150,205,240,.65)'); } c.fillStyle = gr; c.beginPath(); c.ellipse(g.x, g.y, g.r * wob, g.r / wob, 0, 0, 6.29); c.fill(); if (k && Math.random() < .5) { const a = R(0, 6.28); bolt(c, g.x, g.y, g.x + Math.cos(a) * g.r * 1.5, g.y + Math.sin(a) * g.r * 1.5, '#d8a0ff', .4); } }
    for (const f of FLY) { c.fillStyle = f.fire ? '#ffb040' : '#d8b030'; c.beginPath(); c.arc(f.x, f.y, f.fire ? 1.5 : 1, 0, 6.29); c.fill(); }
    if (STEAM.length) { c.fillStyle = '#dfe7ec'; for (const s of STEAM) { const k = s.t / s.life, a = Math.min(1, s.t * 2) * (1 - k); c.globalAlpha = .15 * a; const r = s.r * (1 + 1.5 * k); c.beginPath(); c.arc(s.x, s.y, r, 0, 6.29); c.fill(); c.globalAlpha = .1 * a; c.beginPath(); c.arc(s.x + r * .3, s.y - r * .25, r * .6, 0, 6.29); c.fill(); } c.globalAlpha = 1; }
    for (const g of GHOST) { const k = (T - g.t0) / 5; if (k > 1) continue; c.strokeStyle = '#f2f7fa'; c.lineCap = 'round'; c.globalAlpha = .4 * (1 - k); for (const l of g.L) { c.lineWidth = (l[4] + l[5]) * (1 + .5 * k); c.beginPath(); c.moveTo(l[0], l[1] - 14 * k); c.lineTo(l[2], l[3] - 14 * k); c.stroke(); } c.globalAlpha = 1; }
    GHOST = GHOST.filter((g) => T - g.t0 < 5);
    for (const a of ARC) if (T - a.t0 < a.life) bolt(c, a.x1, a.y1, a.x2, a.y2, a.c, .8); ARC = ARC.filter((a) => T - a.t0 < a.life);
    for (const b of BEAMS) { const k = 1 - (T - b.t0) / .7; if (k <= 0) continue; c.strokeStyle = b.c; c.lineCap = 'round'; c.globalAlpha = .3 * k; c.lineWidth = 7 * k; c.beginPath(); c.moveTo(b.x, b.y); c.lineTo(b.x2, b.y2); c.stroke(); c.globalAlpha = k; c.lineWidth = 1.6; c.stroke(); } BEAMS = BEAMS.filter((b) => T - b.t0 < .7);
    c.restore();
  }

  // ---------- connections to the rest of the game ----------
  const dp0 = drawProps;
  drawProps = function () { if (view !== 'side' || STORY.on) return dp0.apply(this, arguments); under(ctx); const r = dp0.apply(this, arguments); over(ctx); return r; };
  const ps0 = physStep;
  physStep = function (dt) { const r = ps0.apply(this, arguments); step(dt); return r; };
  const rs0 = reset; reset = function () { clear(); for (const o of [last, soft, cd]) for (const k in o) delete o[k]; sw = -9; // the clock starts again at zero
    return rs0.apply(this, arguments); };
  const ex0 = explode;
  explode = function (x, y, p) { const r = ex0.apply(this, arguments); p = p || 1; if (view === 'side') { ev('blast', x, y, 95 * Math.sqrt(p), { p }); ev('fire', x, y, 46 * Math.sqrt(p), { quiet: true }); BL_FX.impact(Math.min(1.2, .6 * p)); } return r; };
  const pb0 = propBullet;
  propBullet = function (t, x, y, dx, dy, L) {
    t.doneP || (t.doneP = new Set);
    for (const p of PROPS) { const h = p.bl?.hole; if (!h || h[2] < 4 || t.doneP.has(p)) continue; const w = propPt(p, [h[0] - p.ox, h[1] - p.oy]), k = (w.x - x) * dx + (w.y - y) * dy; if (k > 0 && k < L + 40 && Math.abs((w.x - x) * dy - (w.y - y) * dx) < h[2] * .95) t.doneP.add(p); } // straight through the acid hole
    const had = new Set(t.doneP), E0 = t.E, r = pb0.apply(this, arguments);
    for (const p of t.doneP) if (!had.has(p)) { const m = mat(p); harm(p, Math.min(60, (m === 'glass' ? 200 : m === 'wood' ? 7 + E0 / 130 : 1.5 + E0 / 420)), 'bullet', x, y); if (p.type === 'gascan' && !p.dead) ev('oil', p.x, 0, 26, { amt: .35 }); }
    for (const s of SCULPT.slice()) { const k = (s.x - x) * dx + (s.y - s.h / 2 - y) * dy; if (k > 0 && k < L && Math.abs((s.x - x) * dy - (s.y - s.h / 2 - y) * dx) < s.h * .4) smash(s); }
    return r;
  };
  const pi0 = propImpact;
  propImpact = function (p, v) { const r = pi0.apply(this, arguments); if (v > 420 && !p.dead && T - (p.born || 0) > .4 && T - (p.blHit ?? -9) > .15) { p.blHit = T; later(0, () => harm(p, (v - 380) * (mat(p) === 'wood' ? .11 : mat(p) === 'glass' ? .6 : .035), 'fall')); } return r; };
  // whatever a melee weapon or a special bullet does to him, it also does to the room right there
  const E = BL_MELEE.E, cd = {};
  const also = (k, f) => { const g = E[k]; if (!g) return; E[k] = function (h) { const r = g.apply(this, arguments); if (h && Number.isFinite(h.x) && T - (cd[k] ?? -9) > .15) { cd[k] = T; try { f(h); } catch (e) { console.error(e); } } return r; }; };
  also('ignite', (h) => ev('fire', h.x, h.y, 16, { quiet: true })); also('zap', (h) => ev('shock', h.x, h.y, 60, { floor: true })); also('freeze', (h) => ev('cold', h.x, h.y, 34)); also('cold', (h) => ev('cold', h.x, h.y, 24)); also('acid', (h) => ev('acid', h.x, h.y, 16));
  const ds0 = driveStun; driveStun = function (q, s, w) { const r = ds0.apply(this, arguments); if (q && T - (cd.ds ?? -9) > .4) { cd.ds = T; const p = toWorld(q, s, w); ev('shock', p.x, p.y, 50, { floor: V.rise > .5 || p.y > -40 }); } return r; };
  // swung blades and hammers chop props
  let sw = -9;
  function swing() { const o = MWH && MWH.o; if (!o || T - sw < .18 || !MWDEF[o.id]) return; const d = MWDEF[o.id], v = Math.hypot(o.vx || 0, o.vy || 0) + Math.abs(o.om || 0) * (d.L || 60) * .6; if (v < 330) return; const p = mwPt(o, (d.L || 60) * .9, 0); near(p.x, p.y, 7, (q) => { sw = T; harm(q, Math.min(48, v * (d.m || 1) * .018 + v * .02), 'hit', p.x, p.y); emitSound('thud', .6); rbImp(q, p.x - q.x, p.y - q.y, (o.vx || 0) * .25, (o.vy || 0) * .25); }); }

  // powers: what each one leaves behind in the room
  const EXTRA = {
    geyser: [['water', 50], ['fire', 40, .4]], solar: [['light', 120], ['fire', 60, .3]], fusion_sun: [['light', 120], ['fire', 70, .3]],
    tidal: [['water', 190, .5]], p2_bell_of_tides: [['water', 130, .4]], fiction_nami: [['water', 170, .5]], fiction_dragon: [['water', 110, .4]], fusion_water: [['water', 120, .2]], fusion_mist: [['steam', 60]],
    hail: [['cold', 110, .8]], icewall: [['cold', 60]], fiction_laguna: [['shock', 90]], lightning: [['shock', 110, .25]], p2_thunder_caption: [['shock', 110, .6]], fiction_tempest: [['shock', 130, .8]], fiction_emperor: [['shock', 120, .6]], fusion_storm: [['vortex', 90], ['shock', 110, .8]],
    windcutter: [['wind', 120]], whirl: [['vortex', 90]], fiction_tornado: [['vortex', 90]], fusion_wind: [['vortex', 90]], push: [['wind', 130]], fiction_push: [['wind', 150], ['blast', 50, .05, { p: .35 }]], p2_ornithopter_wake: [['wind', 140]], fiction_fus: [['sound', 150], ['wind', 150]],
    gravflip: [['grav', 220]], fusion_gravity: [['grav', 170]], crush: [['blast', 60, .2, { p: .5 }]], canon_planetary_devastation: [['grav', 220]],
    sandstorm: [['sand', 200, .6], ['wind', 160]], canon_sand_coffin: [['sand', 80]], fusion_sand: [['sand', 100]], fusion_earth: [['sand', 60]], quake: [['blast', 120, .5, { p: .3 }]], fiction_fissure: [['blast', 90, .3, { p: .5 }]],
    meteor: [['blast', 110, .9, { p: 1.3 }], ['fire', 90, .95]], canon_spirit_bomb: [['blast', 130, 1.9, { p: 1.5 }], ['light', 90, 1.9]], fiction_strike: [['blast', 110, 1, { p: 1.2 }], ['fire', 80, 1]], fiction_dark: [['blast', 120, 1.2, { p: 1.2 }], ['fire', 90, 1.2]],
    canon_hollow_purple: [['blast', 90, .5, { p: 1.4 }]], scream: [['sound', 200]], crows: [], nightmare: [], fusion_lava: [['fire', 80], ['oil', 50]], fusion_ash: [['fire', 50]], canon_ice_ball: [['cold', 80, .3]], p2_glass_dragon: [['cold', 90, .4]], acid: [['acid', 45]], spores: [], suffocate: [], boil: [['steam', 50]],
  };
  const BASE = { fire: [['fire', 70, .2]], beam: [['beam', 50, .3]], shock: [['shock', 90, .2]], ice: [['cold', 85, .2]], water: [['water', 110, .3]], blast: [['blast', 70, .2, { p: .7 }]], sky: [['blast', 80, .9, { p: .8 }]], sound: [['sound', 180]], bright: [['light', 120]], swarm: [['swarm', 40]], gas: [], blade: [['impact', 26, .2, { dmg: 45 }]], fists: [['impact', 26, .2, { dmg: 40 }]] };
  const tap0 = powerTap;
  powerTap = function (a, b) {
    const id = tool, p = b && typeof b.x === 'number' ? b : a, r = tap0.apply(this, arguments);
    if (p && Number.isFinite(p.x) && view === 'side' && !STORY.on) { const k = BL_THREAT.kindOf(id), dir = Math.sign(p.x - bodyX()) > 0 ? -1 : 1; for (const e of EXTRA[id] || BASE[k] || []) later(e[2] || 0, () => ev(e[0], p.x, p.y, e[1], Object.assign({ dir }, e[3]))); }
    return r;
  };
  // he cannot dodge what he cannot see: in thick steam only sound and touch still reach him
  const sense0 = BL_SENSE;
  BL_SENSE = function (x, y, dt) {
    if (STEAM.length > 8 && density(x) > 4.5 && V.consc > .5 && !V.dead) { if (T - (V.blB ?? -9) > 7) { V.blB = T; try { emoSay(pick(['I can’t see anything!', 'Where is the door?', 'Hello? Anybody?'])); } catch (_) {} } const t = BL_THREAT.TH; if (!t.some((q) => q.kind === 'sound' || q.kind === 'pull' || Math.abs(q.x - x) < 45)) return null; }
    return sense0.apply(this, arguments);
  };
  const ps1 = physStep; physStep = function (dt) { const r = ps1.apply(this, arguments); swing(); return r; };

  const save = () => ({ F, room, STEAM, GLOBE, SCULPT, TWIST, FLY });
  const load = (d) => { clear(); if (!d) return; F = d.F || []; room = d.room; STEAM = d.STEAM || []; GLOBE = d.GLOBE || []; SCULPT = d.SCULPT || []; TWIST = d.TWIST || []; FLY = d.FLY || []; };
  window.BL_ROOM = { save, load, ev, harm, heat, breakProp, piece, define, combo, BOOK, found: () => found, zap, steam, density, later, arc, bolt, mat, pdist, near, ignite, bl, box, bloodAt, get F() { return F; }, get SCULPT() { return SCULPT; }, get GLOBE() { return GLOBE; }, get STEAM() { return STEAM; }, get TWIST() { return TWIST; }, at };
});
