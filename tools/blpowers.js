// Elementals is a menu-only filter; IDs, native casts and permissions remain unchanged.
window.BL_ELEMENTALS=(()=>{
  const groups=Object.freeze({"Fire & heat":["fireball","geyser","firewhip","p2_ember_forms","p2_foxfire_parade","canon_amaterasu"],"Water & ice":["tidal","hail","icewall","freeze","p2_bell_of_tides","p2_glass_dragon","canon_ice_ball"],"Air & wind":["windcutter","whirl","suffocate","p2_ornithopter_wake","canon_rasenshuriken"],"Earth, stone & sand":["sandstorm","stalagmite","boulder","p2_transmute_grid","canon_sand_coffin","canon_slave_arrow"],"Lightning & electricity":["lightning","p2_thunder_caption","canon_chidori","canon_force_lightning"],"Nature & plants":["vines","thornburst","spores","bloom"],"Light & energy":["solar","p2_meteor_palm","p2_kaiju_crown"],"Metal & magnetism":["p2_magnet_yoke"],"Acid & corrosion":["canon_acid_spit","acid"]});
  // The renderer module is injected after this script and before the load event.
  const fusionIds=()=>window.BL_FUSION?.ids||[];
  const ids=new Set(Object.values(groups).flat());
  const categories=()=>window.BL_FICTION?.categories||[];
  const contains=(t,section='Elementals')=>{
    if(!t||t.cat!=='power')return false;
    const d=window.BL_FICTION?.byId.get(t.id);
    if(section==='Elementals')return ids.has(t.id)||fusionIds().includes(t.id)||!!(d&&window.BL_FICTION.elements.has(d.key));
    return d?.group===section;
  };
  const isTab=(cat,section)=>cat==='power'&&(section==='Elementals'||categories().includes(section));
  const sections=()=>['All Powers','Elementals',...categories()].map(name=>[name,['power']]);
  const collect=(tools,section='Elementals')=>{
    const rows=section==='Elementals'?[["Fusion · mix two",fusionIds()],...Object.entries(groups)]:[];
    const extra=new Map();
    for(const d of window.BL_FICTION?.moves||[]){
      if(!contains(tools[d.id],section))continue;
      const title=section==='Elementals'?'Fiction · '+d.group:d.series;
      if(!extra.has(title))extra.set(title,[]);
      extra.get(title).push(d.id);
    }
    return [...rows,...extra].map(([name,keys])=>[name,keys.filter(id=>contains(tools[id],section))]).filter(([,keys])=>keys.length);
  };
  return Object.freeze({contains,isTab,sections,collect});
})();
// Bloody Lab powers pack: 40 powers added to the Powers tab, each with its own from-scratch effect.
// Part of the game itself (injected into index.html by tools/build_guns.py). Runs once the game has booted.
addEventListener('load', function go(n) { n = +n || 0; if ((!window.__lab || !window.BL_MELEE) && n < 400) return void setTimeout(go, 100, n + 1);
(function () {
  'use strict';
  const TAG = 'Bloody Lab';
  const err = (e) => { try { AndroidMods.toast('Powers: ' + e); } catch (_) {} console.error(e); };
  let fails = 0;
  const E = window.BL_MELEE.E;
  const LIST = [], REG = {}, STEPS = [], DRAWS = [], LISTS = [];
  const mk = () => { const a = []; LISTS.push(a); return a; };
  const PF = mk();
  const rgba = (c, a) => 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')';
  const zOf = (seg) => (seg.side === 'far' ? -0.85 : 0.85);
  const clampv = (v, a, b) => Math.max(a, Math.min(b, v));
  const R = (a, b) => a + Math.random() * (b - a);
  const TAU = Math.PI * 2;

  // ---------- particles ----------
  function puff(x, y, col, cnt, spd, life, r, g) {
    for (let i = 0; i < cnt; i++) { const a = Math.random() * TAU, s = spd * (0.3 + Math.random()); PF.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0, life: life * (0.6 + Math.random() * 0.7), r: r * (0.6 + Math.random() * 0.8), col, g: g || 0 }); }
    // Preserve the original puff-only safety ceiling when optimization is off.
    if (PF.length > 900) PF.splice(0, PF.length - 900);
    trimParticles();
  }
  const spark = (x, y, col, n) => puff(x, y, col, n || 8, 240, 0.35, 1.2, 380);
  const flare = (x, y, col, r) => PF.push({ x, y, vx: 0, vy: 0, t: 0, life: 0.22, r, col, g: 0, big: 1 });

  // ---------- world helpers ----------
  const bodiesNow = () => { const o = []; forBodies((b) => { if (!b.caged) o.push(b); }); return o; };
  const inBody = (bd, f) => withBody(bd, () => { try { return f(); } catch (er) { if (fails++ < 4) err(er); } });
  // every body part whose bone line passes within R of (x,y), with the closest point on it
  function segsNear(x, y, Rr, skip) {
    const out = [];
    for (const bd of bodiesNow()) withBody(bd, () => {
      for (const sg of segs) {
        if (sg.gone || !sg.connected && sg.kind === undefined || (skip && skip.has(sg))) continue;
        const a = P[sg.a], c = P[sg.b]; if (!a || !c) continue;
        const vx = c.x - a.x, vy = c.y - a.y, l2 = vx * vx + vy * vy || 1e-6, t = clampv(((x - a.x) * vx + (y - a.y) * vy) / l2, 0, 1);
        const px = a.x + vx * t, py = a.y + vy * t, d = Math.hypot(px - x, py - y);
        if (d <= Rr) out.push({ bd, seg: sg, x: px, y: py, d, t });
      }
    });
    return out.sort((p, q) => p.d - q.d);
  }
  // everything touched by a point moving from (x0,y0) to (x1,y1) this frame (no tunnelling at low frame rates)
  function sweep(x0, y0, x1, y1, Rr, skip) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / Math.max(3, Rr * 0.7))), seen = new Set(), out = [];
    for (let i = 0; i <= n; i++) for (const o of segsNear(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, Rr, skip)) if (!seen.has(o.seg)) { seen.add(o.seg); out.push(o); }
    return out;
  }
  const nearest = (x, y, Rr) => segsNear(x, y, Rr)[0] || null;
  const segW = (bd, seg, s, w) => withBody(bd, () => toWorld(seg, s, w));
  const hit = (nm, o, dx, dy, e) => withBody(o.bd, () => { const l = toLocal(o.seg, o.x, o.y); return { w: { n: nm, id: nm }, seg: o.seg, bd: o.bd, s: l.s, wd: l.w, x: o.x, y: o.y, kind: nm, sp: 0, e: e || 0, dx: dx || 0, dy: dy || 0 }; });
  const hurtAt = (o, f) => inBody(o.bd, () => f(hit(o.nm || 'Power', o, o.dx, o.dy, o.e)));
  const say = (t, c) => { try { emitLog(t, c || 'bad'); } catch (_) {} };
  const cut = (o, a, len, bleed) => inBody(o.bd, () => { const l = toLocal(o.seg, o.x, o.y), n = radS(o.seg, clampv(l.s, 0, o.seg.len)) || o.seg.ra; addWound(o.seg, { type: 'cut', s: l.s - (len || 1.6) * Math.cos(a), w: l.w - (len || 1.6) * Math.sin(a), s2: l.s + (len || 1.6) * Math.cos(a), w2: l.w + (len || 1.6) * Math.sin(a), r: 0.5, len: (len || 1.6) * 2.4, bleed: bleed || 0.8, dw: 1, ds: 0, z: zOf(o.seg) }); });
  const push = (o, dx, dy, k) => inBody(o.bd, () => impulse(o.seg, 0.5, dx, dy, k));
  const groundY = () => 0;
  const bounds = () => [-ROOM, ROOM];

  // ---------- shared state that must be put back: gravity and the canvas filter ----------
  let G0 = null, F0 = null;
  const GM = []; // active gravity multipliers: {m}
  function gravStep() {
    if (GM.length) { if (G0 === null) G0 = G; let m = 1; for (const g of GM) m *= g.m; G = G0 * m; }
    else if (G0 !== null) { G = G0; G0 = null; }
  }
  function filterSet(f) { try { if (f) { if (F0 === null) F0 = cv.style.filter || ''; cv.style.filter = f; } else if (F0 !== null) { cv.style.filter = F0; F0 = null; } } catch (_) {} }
  function restoreAll() { GM.length = 0; gravStep(); filterSet(''); }

  // ---------- timers and effect records ----------
  const TM = mk(); // {t, f}
  const later = (s, f) => TM.push({ t: s, f });

  // ---------- per-frame step and draw ----------
  function stepAll(dt) {
    if (!Number.isFinite(dt) || dt <= 0) return;
    for (const f of STEPS) { try { f(dt); } catch (er) { if (fails++ < 4) err(er); } }
    gravStep();
    for (let i = TM.length - 1; i >= 0; i--) { const q = TM[i]; q.t -= dt; if (q.t <= 0) { TM.splice(i, 1); try { q.f(); } catch (er) { if (fails++ < 4) err(er); } } }
    trimParticles();
    for (let i = PF.length - 1; i >= 0; i--) { const q = PF[i]; q.t += dt; q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.t > q.life) PF.splice(i, 1); }
  }
  function drawAll(c) {
    c.save();
    for (const f of DRAWS) { c.save(); try { f(c); } catch (er) { if (fails++ < 4) err(er); } finally { c.restore(); } }
    trimParticles();
    c.globalCompositeOperation = 'lighter';
    for (const q of PF) { const a = 1 - q.t / q.life; c.fillStyle = rgba(q.col, (q.big ? 0.5 : 0.85) * a); c.beginPath(); c.arc(q.x, q.y, Math.max(0.1, q.r * (q.big ? 1 + 2 * (1 - a) : 0.6 + 0.4 * a)), 0, TAU); c.fill(); }
    c.restore();
  }
  // Only cosmetic shared particles are capped; gameplay effect records are untouched.
  function trimParticles() {
    if (typeof OPT === 'undefined' || !OPT || OPT.powerParticleOpt !== true) return;
    const limit = 300;
    if (PF.length > limit) PF.splice(0, PF.length - limit);
  }
  // an effect list: step(q, dt) returns true to remove it; draw(c, q) paints it
  function mkFx(step, draw) {
    const L = mk();
    STEPS.push((dt) => { for (let i = L.length - 1; i >= 0; i--) { const q = L[i]; q.age = (q.age || 0) + dt; let done = false; try { done = step(q, dt) === true || q.age > q.dur; } catch (er) { done = true; if (fails++ < 4) err(er); } if (done) L.splice(i, 1); } });
    DRAWS.push((c) => { for (const q of L) { c.save(); try { draw(c, q); } catch (er) { if (fails++ < 4) err(er); } finally { c.restore(); } } });
    return L;
  }
  const fade = (age, dur, edge) => Math.min(1, age / (edge || 0.1), (dur - age) / (edge || 0.1));

  // =====================================================================================
  //  POWERS (batch 1)
  // =====================================================================================
  // 1 Wind Cutter: three crescents of wind sweep across the room, slicing everything on their line
  const WC = mkFx((q, dt) => {
    const x0 = q.x; q.x += q.dir * q.sp * dt;
    if (Math.abs(q.x) > ROOM + 40) return true;
    for (const o of sweep(x0, q.y, q.x, q.y, 9)) {
      if (q.done.has(o.seg)) continue; q.done.add(o.seg);
      o.nm = 'Wind Cutter'; o.dx = q.dir; o.dy = 0; o.e = 130;
      cut(o, 0.7 * q.dir, 3.2, 1.1); push(o, q.dir, -0.2, 40);
      hurtAt(o, (h) => { E.pain(h, 14); E.say(h, 'sliced by a wind blade', 1); E.sever(h, 0.12); });
      spark(o.x, o.y, [150, 255, 230], 6);
    }
    if (Math.random() < 0.8) PF.push({ x: q.x - q.dir * 6, y: q.y + R(-12, 12), vx: -q.dir * R(20, 80), vy: R(-30, 30), t: 0, life: 0.35, r: R(0.5, 1.4), col: [190, 255, 240], g: 0 });
  }, (c, q) => {
    const a = fade(q.age, q.dur, 0.15); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
    for (let k = 0; k < 4; k++) { c.strokeStyle = rgba([120, 255, 225], (0.5 - k * 0.1) * a); c.lineWidth = 3.4 - k * 0.7; c.beginPath(); c.arc(q.x - q.dir * (16 + k * 5), q.y, 26 + k * 2, q.dir > 0 ? -0.95 : Math.PI - 0.95 + 1.9 - 1.9, q.dir > 0 ? 0.95 : Math.PI + 0.95); c.stroke(); }
    c.strokeStyle = rgba([255, 255, 255], 0.95 * a); c.lineWidth = 1.5; c.beginPath(); c.arc(q.x - q.dir * 16, q.y, 26, q.dir > 0 ? -0.95 : Math.PI - 0.95, q.dir > 0 ? 0.95 : Math.PI + 0.95); c.stroke();
  });
  LIST.push({ id: 'windcutter', n: 'Wind Cutter', icon: '<path d="M4 8c6-4 11-3 16 2M4 13c6-4 11-3 16 2M6 18c4-3 8-2 12 1"/>', desc: 'Tap: three blades of wind sweep across the room',
    hint: 'Tap where the blades should pass. They fly in from the nearest wall and slice every limb on their line. Sharp enough to sever.',
    cast(x, y) { const dir = x > 0 ? -1 : 1; for (let i = 0; i < 3; i++) { const yy = y + (i - 1) * 24; later(i * 0.09, () => { WC.push({ x: -dir * (ROOM - 10), y: yy, dir, sp: 1500, dur: 3, done: new Set() }); emitSound('slice', 0.5); }); } } });

  // @@BATCH1
  // 2 Sandstorm: a rasping cloud of sand drifts over the spot and scours skin raw
  const SAND = mkFx((q, dt) => {
    q.x += q.vx * dt; q.tk -= dt;
    for (const g of q.gr) { g.a += g.w * dt; g.h += g.dh * dt; if (g.h > 1 || g.h < 0) g.dh = -g.dh; }
    if (q.tk <= 0) { q.tk = 0.22;
      for (const o of segsNear(q.x, q.y, q.R)) {
        o.nm = 'Sandstorm'; o.dx = Math.cos(q.age * 3); o.dy = 0; o.e = 0;
        inBody(o.bd, () => { const l = toLocal(o.seg, o.x, o.y); addWound(o.seg, { type: 'bruise', abr: 1, s: l.s + R(-1.5, 1.5), w: l.w + R(-1.5, 1.5), r: R(0.9, 1.8), ang: R(0, TAU), z: zOf(o.seg) }); });
        push(o, R(-1, 1), R(-0.5, 0.2), 14);
        hurtAt(o, (h) => { E.pain(h, 3); E.fear(h, 0.5); E.say(h, 'scoured by sand', 2); });
      } }
  }, (c, q) => {
    const a = fade(q.age, q.dur, 0.5);
    c.globalAlpha = a;
    for (let i = 0; i < 6; i++) { const t = q.age * 1.5 + i * 1.7, bx = q.x + Math.cos(t) * q.R * 0.55, by = q.y + Math.sin(t * 1.3) * q.R * 0.45, br = q.R * (0.6 + 0.12 * Math.sin(t * 2)), g = c.createRadialGradient(bx, by, 1, bx, by, br); g.addColorStop(0, 'rgba(205,165,95,.30)'); g.addColorStop(1, 'rgba(205,165,95,0)'); c.fillStyle = g; c.fillRect(bx - br, by - br, br * 2, br * 2); }
    c.globalAlpha = 0.9 * a;
    for (const g of q.gr) { const rr = q.R * (0.25 + 0.85 * g.h), x = q.x + Math.cos(g.a) * rr, y = q.y + Math.sin(g.a) * rr * 0.75; c.fillStyle = g.c; c.fillRect(x, y, 1.1, 1.1); c.strokeStyle = 'rgba(214,176,100,.25)'; c.lineWidth = 0.6; c.beginPath(); c.moveTo(x, y); c.lineTo(x - Math.sin(g.a) * 5, y + Math.cos(g.a) * 4); c.stroke(); }
  });
  LIST.push({ id: 'sandstorm', n: 'Sandstorm', icon: '<path d="M3 8h12a3 3 0 1 0-3-3M3 13h16a3 3 0 1 1-3 3M3 18h9"/>', desc: 'Tap: a cloud of scouring sand',
    hint: 'Tap to raise a drifting sandstorm. It scours every part it touches raw and throws him around.',
    cast(x, y) { const gr = []; for (let i = 0; i < 170; i++) gr.push({ a: R(0, TAU), w: R(-7, 7) || 3, h: Math.random(), dh: R(0.2, 0.7), c: ['#d8b468', '#b98c46', '#e8cf8c'][i % 3] }); SAND.push({ x, y, R: 62, vx: x > 0 ? -14 : 14, dur: 4, tk: 0, gr }); emitSound('whoosh', 0.6); } });

  // 3 Vine Snare: thorny vines burst from the floor, seize the nearest limbs and drag them down
  const VINE = mkFx((q, dt) => {
    for (const v of q.v) {
      if (!v.o) {
        const dx = v.tx - v.x, dy = v.ty - v.y, d = Math.hypot(dx, dy);
        if (v.tg) { const p = segPoint(v.tg); v.tx = p.x; v.ty = p.y; }
        if (d > 5) { v.x += dx / d * Math.min(d, 330 * dt); v.y += dy / d * Math.min(d, 330 * dt); }
        else if (v.tg && q.age < q.dur - 0.8) { v.o = v.tg; v.o.nm = 'Vine Snare'; v.o.dx = 0; v.o.dy = 1; v.o.e = 0;
          hurtAt(v.o, (h) => { E.punctures(h, 2); E.bruise(h); E.pain(h, 12); E.say(h, 'seized by thorned vines', 3); }); }
      } else {
        const p = segPoint(v.o); v.x = p.x; v.y = p.y;
        const dx = v.ax - p.x, dy = -4 - p.y, d = Math.hypot(dx, dy) || 1;
        inBody(v.o.bd, () => impulse(v.o.seg, 0.5, dx / d, dy / d, 26 * dt * 60));
      }
    }
  }, (c, q) => {
    const a = fade(q.age, q.dur, 0.35); c.globalAlpha = a; c.lineCap = 'round'; c.lineJoin = 'round';
    for (const v of q.v) {
      const sw = Math.sin(q.age * 4 + v.ph) * 7, mx = (v.ax + v.x) / 2 + sw, my = (-4 + v.y) / 2 - 8;
      for (const [w, col] of [[6.2, '#16341a'], [4.2, '#2f7a34'], [1.4, '#7bd36a']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(v.ax, 0); c.quadraticCurveTo(mx, my, v.x, v.y); c.stroke(); }
      for (let k = 1; k < 7; k++) { const t = k / 7, bx = (1 - t) * (1 - t) * v.ax + 2 * t * (1 - t) * mx + t * t * v.x, by = (1 - t) * (1 - t) * 0 + 2 * t * (1 - t) * my + t * t * v.y; c.fillStyle = '#c9e8a0'; c.beginPath(); c.moveTo(bx, by); c.lineTo(bx + (k % 2 ? 4 : -4), by - 4); c.lineTo(bx + (k % 2 ? 1 : -1), by + 1.5); c.fill(); }
      c.fillStyle = '#8a1f2a'; c.beginPath(); c.arc(v.x, v.y, 2.2, 0, TAU); c.fill();
    }
  });
  const segPoint = (o) => withBody(o.bd, () => { const a = P[o.seg.a], b = P[o.seg.b]; return { x: a.x + (b.x - a.x) * o.t, y: a.y + (b.y - a.y) * o.t }; });
  LIST.push({ id: 'vines', n: 'Vine Snare', icon: '<path d="M12 22c-1-5 4-6 1-10s3-6 0-10M12 15c3 0 5-1 6-3M12 9c-3 0-5-1-6-3"/>', desc: 'Tap: thorned vines grab and drag limbs to the floor',
    hint: 'Tap near him. Five thorned vines burst from the floor, seize the nearest parts and pull them down.',
    cast(x, y) { const v = []; const near = segsNear(x, y, 130); for (let i = 0; i < 5; i++) { const ax = x + (i - 2) * 22; v.push({ ax, x: ax, y: 0, tx: ax, ty: -50 - i * 6, tg: near.length ? near[i % Math.min(near.length, 5)] : null, ph: R(0, 6), o: null }); } VINE.push({ v, dur: 3.4 }); emitSound('thud', 0.6); } });

  // 4 Stone Spike: a stalagmite erupts from the floor and impales whatever stands above
  const SPIKE = mkFx((q, dt) => {
    const h0 = q.h; q.h = Math.min(q.H, q.h + q.H * dt / 0.12);
    if (q.h > h0) for (const o of sweep(q.x, -h0, q.x, -q.h, 10)) { if (q.done.has(o.seg)) continue; q.done.add(o.seg); o.nm = 'Stone Spike'; o.dx = 0; o.dy = -1; o.e = 0;
      hurtAt(o, (h) => { E.punctures(h, 2); E.organs(h, 16); E.pain(h, 28); E.vessels(h, 0.5); E.say(h, 'impaled on a stone spike', 3); }); push(o, 0, -1, 170); spark(o.x, o.y, [200, 180, 150], 8); }
    if (q.age > q.dur - 0.5 && !q.crumble) { q.crumble = 1; puff(q.x, -q.H * 0.5, [150, 140, 125], 24, 120, 0.9, 2, 500); }
  }, (c, q) => {
    const a = q.age > q.dur - 0.5 ? Math.max(0, (q.dur - q.age) / 0.5) : 1, h = q.h * (q.age > q.dur - 0.5 ? a : 1), w = 11;
    c.globalAlpha = a; const g = c.createLinearGradient(q.x - w, 0, q.x + w, 0); g.addColorStop(0, '#4a4036'); g.addColorStop(0.5, '#a89886'); g.addColorStop(1, '#5a4e42'); c.fillStyle = g;
    c.beginPath(); c.moveTo(q.x - w, 0); c.lineTo(q.x - w * 0.78, -h * 0.32); c.lineTo(q.x - w * 0.5, -h * 0.55); c.lineTo(q.x - w * 0.2, -h * 0.82); c.lineTo(q.x, -h); c.lineTo(q.x + w * 0.24, -h * 0.76); c.lineTo(q.x + w * 0.55, -h * 0.5); c.lineTo(q.x + w * 0.8, -h * 0.3); c.lineTo(q.x + w, 0); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(20,14,10,.6)'; c.lineWidth = 0.7; c.stroke(); c.beginPath(); c.moveTo(q.x - 3, -h * 0.2); c.lineTo(q.x + 1, -h * 0.45); c.lineTo(q.x - 2, -h * 0.62); c.stroke();
  });
  LIST.push({ id: 'stalagmite', n: 'Stone Spike', icon: '<path d="M4 21h16M6 21 12 3l6 18M10 21l2-7 2 7"/>', desc: 'Tap: a stone spike erupts from the floor',
    hint: 'Tap the floor under him. A stalagmite thrusts up and impales whatever is above it, then crumbles.',
    cast(x) { const q = { x, h: 0, H: 105, dur: 2.4, done: new Set() }; SPIKE.push(q); puff(x, -2, [140, 130, 115], 16, 140, 0.7, 2, 400); emitSound('thud', 1); shakeSet && shakeSet(0.5); } });

  // 5 Tidal Wave: a wall of water rolls in from the nearest wall and sweeps him along
  const TIDE = mkFx((q, dt) => {
    q.f += q.dir * q.sp * dt; if (Math.abs(q.f) > ROOM + 200) return true;
    for (const o of segsNear(q.f - q.dir * 70, -42, 80)) { o.nm = 'Tidal Wave'; o.dx = q.dir; o.dy = 0; o.e = 0;
      push(o, q.dir, -0.35, 55 * dt * 60 * 0.5);
      if (!q.hit.has(o.seg)) { q.hit.add(o.seg); hurtAt(o, (h) => { E.cold(h, 0.3); E.pain(h, 8); E.say(h, 'swept by the wave', 3); }); } }
    for (let i = 0; i < 3; i++) PF.push({ x: q.f + R(-30, 5) * q.dir, y: R(-80, -20), vx: q.dir * R(60, 200), vy: R(-200, -40), t: 0, life: 0.6, r: R(0.7, 1.8), col: [190, 230, 255], g: 520 });
  }, (c, q) => {
    c.globalAlpha = 0.62; const d = q.dir, x0 = q.f, g = c.createLinearGradient(0, -90, 0, 0); g.addColorStop(0, '#9fd8ff'); g.addColorStop(1, '#1d5a9a'); c.fillStyle = g;
    c.beginPath(); c.moveTo(x0 - d * 190, 0); for (let i = 0; i <= 20; i++) { const t = i / 20, x = x0 - d * 190 + d * 190 * t, h = 14 + 62 * Math.pow(t, 2.2) + Math.sin(q.age * 6 + i) * 3; c.lineTo(x, -h); }
    c.lineTo(x0 + d * 10, -48); c.lineTo(x0 + d * 6, 0); c.closePath(); c.fill();
    c.globalAlpha = 0.9; c.strokeStyle = '#fff'; c.lineWidth = 1.6; c.beginPath(); for (let i = 0; i <= 20; i++) { const t = i / 20, x = x0 - d * 190 + d * 190 * t, h = 14 + 62 * Math.pow(t, 2.2) + Math.sin(q.age * 6 + i) * 3; i ? c.lineTo(x, -h) : c.moveTo(x, -h); } c.stroke();
    c.fillStyle = '#fff'; for (let i = 0; i < 12; i++) { c.globalAlpha = 0.7; c.beginPath(); c.arc(x0 - d * (i * 12 + (q.age * 90) % 12), -72 + (i % 4) * 18 + Math.sin(i) * 6, 1.5 + (i % 3) * 0.6, 0, TAU); c.fill(); }
  });
  LIST.push({ id: 'tidal', n: 'Tidal Wave', icon: '<path d="M2 17c3-1 4-5 8-6 3-1 6 1 5 4-1 2-4 1-3-1M2 21c4-1 6-1 10 0s7 0 10-1"/>', desc: 'Tap: a wall of water sweeps across the room',
    hint: 'Tap a side. A wave rolls in from the nearest wall, bowls him over and carries him across the floor.',
    cast(x) { const dir = x > 0 ? -1 : 1; TIDE.push({ f: -dir * (ROOM + 60), dir, sp: 760, dur: 6, hit: new Set() }); emitSound('splash', 1); } });

  // 6 Whirlwind: a funnel sucks him up, spins him, then hurls him away
  const WHIRL = mkFx((q, dt) => {
    const out = q.age > q.dur - 0.15;
    for (const o of segsNear(q.x, -80, 120)) { o.nm = 'Whirlwind'; o.dx = 0; o.dy = 0; o.e = 0; const dx = q.x - o.x, sc = dt * 60;
      if (!out) { push(o, Math.sign(dx) || 1, 0, Math.min(40, Math.abs(dx)) * 0.5 * sc); push(o, Math.sin(q.age * 9 + o.y * 0.05), -0.6, 44 * sc * clampv(1 - (-o.y) / 230, 0.15, 1)); }
      else if (!q.thrown.has(o.seg)) { q.thrown.add(o.seg); push(o, Math.sign(-dx) || R(-1, 1), -0.4, 170); } }
    q.rot += 9 * dt;
  }, (c, q) => {
    const a = fade(q.age, q.dur, 0.4); c.globalAlpha = a;
    for (let i = 0; i < 16; i++) { const y = -i * 12.5, w = 7 + i * 3.4 + Math.sin(q.age * 4 + i) * 2, ph = q.rot * (1 + i * 0.05) + i * 0.8;
      c.strokeStyle = 'rgba(210,225,240,' + (0.18 + 0.2 * (i % 2)) + ')'; c.lineWidth = 2.4; c.beginPath(); c.ellipse(q.x + Math.sin(ph * 0.5) * 3, y, w, 3.6, 0, 0, TAU); c.stroke();
      const dx = Math.cos(ph) * w, dz = Math.sin(ph); if (dz > 0) { c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(q.x + dx, y + dz * 3, 1.6, 1.6); } }
    c.fillStyle = 'rgba(120,100,80,.8)'; for (let i = 0; i < 14; i++) { const ph = q.rot * 1.3 + i * 0.9, y = -((i * 17 + q.age * 60) % 200), w = 10 + (-y) * 0.22; c.fillRect(q.x + Math.cos(ph) * w, y, 1.6, 1.6); }
  });
  LIST.push({ id: 'whirl', n: 'Whirlwind', icon: '<path d="M3 5h18M5 9h14M7 13h10M9 17h6M11 21h2"/>', desc: 'Tap: a tornado lifts him and throws him',
    hint: 'Tap beside him. A funnel drags him in, lifts and spins him, then hurls him across the room.',
    cast(x) { WHIRL.push({ x, rot: 0, dur: 3.4, thrown: new Set() }); emitSound('whoosh', 1); } });

  // 7 Magma Geyser: the floor cracks and glows, then a jet of molten rock erupts
  const GEY = mkFx((q, dt) => {
    if (q.age < 0.45) { if (Math.random() < dt * 40) PF.push({ x: q.x + R(-12, 12), y: -1, vx: R(-20, 20), vy: R(-80, -20), t: 0, life: 0.4, r: 1.2, col: [255, 140, 40], g: 200 }); return; }
    const hh = q.H * (0.8 + 0.2 * Math.sin(q.age * 30)), up = q.age < 0.55 ? (q.age - 0.45) / 0.1 : 1;
    for (const o of sweep(q.x, 0, q.x, -hh * up, 13)) { o.nm = 'Magma Geyser'; o.dx = 0; o.dy = -1; o.e = 0;
      hurtAt(o, (h) => { E.ignite(h, 1.3); E.pain(h, 3); E.say(h, 'scorched by magma', 3); if (!q.done.has(o.seg)) { q.done.add(o.seg); E.pain(h, 28); } }); push(o, 0, -1, 70 * dt * 60 * 0.5); }
    for (let i = 0; i < 4; i++) PF.push({ x: q.x + R(-9, 9), y: -hh * R(0.5, 1), vx: R(-70, 70), vy: R(-160, -30), t: 0, life: 0.8, r: R(0.8, 2), col: [255, R(90, 190), 30], g: 520 });
  }, (c, q) => {
    c.globalCompositeOperation = 'lighter';
    const gl = c.createRadialGradient(q.x, 0, 1, q.x, 0, 40); gl.addColorStop(0, 'rgba(255,150,40,.7)'); gl.addColorStop(1, 'rgba(255,60,0,0)'); c.fillStyle = gl; c.fillRect(q.x - 40, -20, 80, 40);
    c.strokeStyle = 'rgba(255,120,30,.9)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(q.x - 22, 0); c.lineTo(q.x - 8, -1.5); c.lineTo(q.x - 1, 0); c.lineTo(q.x + 9, -1.2); c.lineTo(q.x + 24, 0); c.stroke();
    if (q.age < 0.45) return;
    const hh = q.H * (0.8 + 0.2 * Math.sin(q.age * 30)) * (q.age < 0.55 ? (q.age - 0.45) / 0.1 : 1), a = fade(q.age - 0.45, q.dur - 0.45, 0.25);
    for (const [w, col] of [[22, [255, 60, 0, 0.35]], [14, [255, 140, 20, 0.6]], [6, [255, 240, 150, 0.95]]]) { const g = c.createLinearGradient(0, 0, 0, -hh); g.addColorStop(0, 'rgba(' + col[0] + ',' + col[1] + ',' + col[2] + ',' + col[3] * a + ')'); g.addColorStop(1, 'rgba(' + col[0] + ',' + col[1] + ',' + col[2] + ',0)'); c.fillStyle = g; c.beginPath(); c.moveTo(q.x - w, 0); c.quadraticCurveTo(q.x - w * 0.6 + Math.sin(q.age * 25) * 3, -hh * 0.6, q.x, -hh); c.quadraticCurveTo(q.x + w * 0.6 + Math.sin(q.age * 21) * 3, -hh * 0.6, q.x + w, 0); c.fill(); }
  });
  LIST.push({ id: 'geyser', n: 'Magma Geyser', icon: '<path d="M4 21h16M9 21c0-6 1-9 3-13 2 4 3 7 3 13M12 8c-2-2-2-4 0-6 2 2 2 4 0 6"/>', desc: 'Tap: the floor erupts with molten rock',
    hint: 'Tap the floor. It cracks and glows, then a column of magma erupts, burning and launching whatever it hits.',
    cast(x) { GEY.push({ x, H: 175, dur: 1.9, done: new Set() }); emitSound('boom', 0.6); } });

  // 8 Hailstorm: jagged ice shards crash down around the tap
  const SHARD = mkFx((q, dt) => {
    if (q.age < q.delay) return; const x0 = q.x, y0 = q.y; q.vy += 300 * dt; q.x += q.vx * dt; q.y += q.vy * dt;
    for (const o of sweep(x0, y0, q.x, q.y, 4)) { o.nm = 'Hailstorm'; o.dx = q.vx / q.vy; o.dy = 1; o.e = 0;
      hurtAt(o, (h) => { E.punctures(h, 1); E.bruise(h); E.cold(h, 0.35); E.pain(h, 10); E.say(h, 'pelted by hail', 3); }); spark(o.x, o.y, [200, 240, 255], 8); return true; }
    if (q.y > -2) { puff(q.x, -1, [210, 240, 255], 6, 120, 0.4, 1, 400); return true; }
  }, (c, q) => { if (q.age < q.delay) return; c.save(); c.translate(q.x, q.y); c.rotate(Math.atan2(q.vy, q.vx) - Math.PI / 2); c.fillStyle = 'rgba(190,235,255,.9)'; c.beginPath(); c.moveTo(0, 8); c.lineTo(2.4, -1); c.lineTo(0, -5); c.lineTo(-2.4, -1); c.closePath(); c.fill(); c.fillStyle = '#fff'; c.fillRect(-0.6, -2, 0.8, 7); c.restore(); });
  LIST.push({ id: 'hail', n: 'Hailstorm', icon: '<path d="M7 3v4M12 2v5M17 3v4M5 12l2 2-2 2M12 11l2 2-2 2M19 12l-2 2 2 2M8 20l1 1M15 21l1 1"/>', desc: 'Tap: ice shards rain down',
    hint: 'Tap an area. Jagged shards of ice fall from the ceiling around it, piercing and chilling whatever they strike.',
    cast(x) { for (let i = 0; i < 18; i++) SHARD.push({ x: x + R(-75, 75), y: TOP + 4, vx: R(-30, 30), vy: R(500, 800), delay: R(0, 1.4), dur: 6 }); emitSound('whoosh', 0.7); } });

  // 9 Thorn Burst: spikes erupt outward from the nearest body part
  const THORN = mkFx(() => false, (c, q) => {
    const t = q.age / q.dur, L = q.L * (t < 0.2 ? t / 0.2 : t > 0.7 ? (1 - t) / 0.3 : 1); c.globalAlpha = 1;
    for (let i = 0; i < q.n; i++) { const a = (i / q.n) * TAU + q.rot, l = L * (0.7 + 0.3 * Math.sin(i * 7)), bx = q.x + Math.cos(a) * 3, by = q.y + Math.sin(a) * 3, tx = q.x + Math.cos(a) * l, ty = q.y + Math.sin(a) * l;
      c.fillStyle = '#4a2a1a'; c.beginPath(); c.moveTo(bx + Math.sin(a) * 2, by - Math.cos(a) * 2); c.lineTo(tx, ty); c.lineTo(bx - Math.sin(a) * 2, by + Math.cos(a) * 2); c.fill(); c.fillStyle = '#c33'; c.beginPath(); c.moveTo(tx - Math.cos(a) * 5 + Math.sin(a) * 0.7, ty - Math.sin(a) * 5 - Math.cos(a) * 0.7); c.lineTo(tx, ty); c.lineTo(tx - Math.cos(a) * 5 - Math.sin(a) * 0.7, ty - Math.sin(a) * 5 + Math.cos(a) * 0.7); c.fill(); }
  });
  LIST.push({ id: 'thornburst', n: 'Thorn Burst', icon: '<path d="M12 12 12 2M12 12 20 5M12 12 22 12M12 12 20 19M12 12 12 22M12 12 4 19M12 12 2 12M12 12 4 5"/>', desc: 'Tap a body part: thorns erupt from it',
    hint: 'Tap a body part. Dozens of thorns burst out from it, skewering the flesh and anything beside it.',
    cast(x, y) { const o = nearest(x, y, 90); if (!o) return say('Thorn Burst · tap a body part', 'info');
      o.nm = 'Thorn Burst'; o.dx = 0; o.dy = 0; o.e = 0; hurtAt(o, (h) => { E.punctures(h, 6); E.vessels(h, 0.6); E.pain(h, 20); E.say(h, 'thorns burst out of the flesh', 3); });
      for (const n of segsNear(o.x, o.y, 38, new Set([o.seg]))) { n.nm = 'Thorn Burst'; n.dx = 0; n.dy = 0; n.e = 0; hurtAt(n, (h) => { E.punctures(h, 2); E.pain(h, 8); }); }
      THORN.push({ x: o.x, y: o.y, n: 14, L: 32, rot: R(0, 1), dur: 1.1 }); spark(o.x, o.y, [200, 60, 40], 10); emitSound('slice', 0.7); } });

  // 10 Spore Cloud: a sickly green cloud that infects and sickens
  const SPORE = mkFx((q, dt) => {
    q.y -= 6 * dt; q.tk -= dt;
    if (Math.random() < dt * 30) PF.push({ x: q.x + R(-q.R, q.R), y: q.y + R(-q.R, q.R), vx: R(-6, 6), vy: R(-18, -4), t: 0, life: 1.4, r: R(0.6, 1.2), col: [190, 255, 120], g: 0 });
    if (q.tk <= 0) { q.tk = 0.5; for (const o of segsNear(q.x, q.y, q.R)) { o.nm = 'Spore Cloud'; o.dx = 0; o.dy = 0; o.e = 0; hurtAt(o, (h) => { E.infect(h, 0.35); E.nausea(h, 0.12); E.pain(h, 2); E.say(h, 'breathing in spores', 4); }); } }
  }, (c, q) => {
    const a = fade(q.age, q.dur, 0.8);
    for (let i = 0; i < 7; i++) { const t = q.age * 0.9 + i * 2.1, g = c.createRadialGradient(q.x + Math.cos(t) * q.R * 0.5, q.y + Math.sin(t * 1.2) * q.R * 0.4, 2, q.x + Math.cos(t) * q.R * 0.5, q.y + Math.sin(t * 1.2) * q.R * 0.4, q.R * 0.6); g.addColorStop(0, 'rgba(150,210,70,' + 0.3 * a + ')'); g.addColorStop(1, 'rgba(90,150,40,0)'); c.fillStyle = g; c.fillRect(q.x - q.R * 1.2, q.y - q.R * 1.2, q.R * 2.4, q.R * 2.4); }
  });
  LIST.push({ id: 'spores', n: 'Spore Cloud', icon: '<circle cx="8" cy="9" r="4"/><circle cx="16" cy="8" r="3"/><circle cx="14" cy="16" r="5"/><path d="M5 18l1 1M19 14l1 0M9 3l0 1"/>', desc: 'Tap: a cloud of infectious spores',
    hint: 'Tap to release a drifting cloud. Anything inside gets infected, nauseous and sore.',
    cast(x, y) { SPORE.push({ x, y, R: 58, tk: 0, dur: 6.5 }); emitSound('whoosh', 0.4); } });

  // @@END1
  // @@BATCH2
  // =====================================================================================
  //  POWERS (batch 2)
  // =====================================================================================
  const roomRect = (c) => c.fillRect(-ROOM, TOP, ROOM * 2, -TOP);
  const allSegs = (f) => { for (const bd of bodiesNow()) withBody(bd, () => { for (const sg of segs) if (!sg.gone) f(bd, sg); }); };

  // 11 Solar Flare: a blinding burst of light and heat
  const SOLAR = mkFx((q, dt) => {
    if (!q.done) { q.done = 1;
      for (const o of segsNear(q.x, q.y, 170)) { o.nm = 'Solar Flare'; const dx = o.x - q.x, dy = o.y - q.y, d = Math.hypot(dx, dy) || 1; o.dx = dx / d; o.dy = dy / d; o.e = 0;
        hurtAt(o, (h) => { E.ignite(h, 0.9 * (1 - d / 220)); E.pain(h, 14); E.fear(h, 1); E.say(h, 'seared by the flare', 3); }); push(o, o.dx, o.dy - 0.2, 70 * (1 - d / 220)); } }
  }, (c, q) => {
    const t = q.age / q.dur, a = Math.max(0, 1 - t);
    c.globalCompositeOperation = 'lighter';
    c.fillStyle = 'rgba(255,240,200,' + 0.55 * Math.max(0, 1 - t * 2.4) + ')'; roomRect(c);
    const g = c.createRadialGradient(q.x, q.y, 2, q.x, q.y, 40 + 120 * t); g.addColorStop(0, 'rgba(255,255,230,' + a + ')'); g.addColorStop(0.35, 'rgba(255,200,80,' + 0.7 * a + ')'); g.addColorStop(1, 'rgba(255,120,20,0)'); c.fillStyle = g; c.fillRect(q.x - 200, q.y - 200, 400, 400);
    c.strokeStyle = 'rgba(255,230,150,' + 0.8 * a + ')'; c.lineWidth = 1.6;
    for (let i = 0; i < 24; i++) { const an = (i / 24) * TAU + q.age * 0.6, l0 = 18 + 80 * t, l1 = l0 + (i % 2 ? 90 : 55) * (1 - t * 0.5); c.beginPath(); c.moveTo(q.x + Math.cos(an) * l0, q.y + Math.sin(an) * l0); c.lineTo(q.x + Math.cos(an) * l1, q.y + Math.sin(an) * l1); c.stroke(); }
  });
  LIST.push({ id: 'solar', n: 'Solar Flare', icon: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M5 19l2-2"/>', desc: 'Tap: a blinding burst of sunlight',
    hint: 'Tap a spot. A flare of white light and heat bursts there: it burns, blinds him with fear and throws him back.',
    cast(x, y) { SOLAR.push({ x, y, dur: 1.1 }); flare(x, y, [255, 230, 140], 30); emitSound('boom', 0.8); shakeSet && shakeSet(0.6); } });

  // 12 Shadow Hand: a hand of darkness rises, grips the torso, lifts, squeezes and slams him down
  const SHAND = mkFx((q, dt) => {
    const tg = q.o; if (!tg.seg || tg.seg.gone) return true; const p = segPoint(tg); q.px = p.x; q.py = p.y; const sc = dt * 60;
    if (q.age < 0.5) { q.hx = p.x; q.hy = lerpv(0, p.y + 8, q.age / 0.5); q.sq = 0; }
    else if (q.age < 1.5) { q.hx = p.x; q.hy = p.y + 8; q.sq = 0.4; inBody(tg.bd, () => impulse(tg.seg, 0.5, 0, -1, 15 * sc)); }
    else if (q.age < 2.7) { q.hx = p.x; q.hy = p.y + 8; q.sq = 0.5 + 0.5 * Math.abs(Math.sin((q.age - 1.5) * 4)); const k = Math.floor((q.age - 1.5) / 0.4); if (k > q.k) { q.k = k; tg.nm = 'Shadow Hand'; tg.dx = 0; tg.dy = 0; tg.e = 0; hurtAt(tg, (h) => { h.e = 240; E.slam(h, 1); E.organs(h, 10); E.pain(h, 14); E.say(h, 'crushed in a hand of shadow', 2); }); spark(p.x, p.y, [160, 80, 255], 8); } }
    else if (!q.slam) { q.slam = 1; q.sq = 0; inBody(tg.bd, () => impulse(tg.seg, 0.5, 0, 1, 260)); }
  }, (c, q) => {
    if (q.hx === undefined) return; const a = fade(q.age, q.dur, 0.3), x = q.hx, y = q.hy, sq = q.sq || 0;
    c.globalAlpha = a; c.lineCap = 'round';
    for (const [w, col] of [[11, 'rgba(120,60,220,.35)'], [8, '#150a24']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(q.fx, 0); c.bezierCurveTo(q.fx + 10, -30, x - 14 + Math.sin(q.age * 5) * 8, y + 40, x, y + 10); c.stroke(); }
    c.fillStyle = '#150a24'; c.strokeStyle = 'rgba(150,90,255,.7)'; c.lineWidth = 1; c.beginPath(); c.ellipse(x, y + 4, 9, 7, 0, 0, TAU); c.fill(); c.stroke();
    for (let i = 0; i < 5; i++) { const an = -Math.PI / 2 + (i - 2) * 0.55 * (1 - sq * 0.55), l = 17 - sq * 3 + (i === 2 ? 4 : 0), bx = x + (i - 2) * 3.4, by = y - 1, mx = bx + Math.cos(an) * l * 0.55, my = by + Math.sin(an) * l * 0.55, tx = mx + Math.cos(an + (0.6 + sq * 0.9) * Math.sign(2 - i || 1)) * l * 0.5, ty = my + Math.sin(an + (0.6 + sq * 0.9) * Math.sign(2 - i || 1)) * l * 0.5;
      c.strokeStyle = '#150a24'; c.lineWidth = 4; c.beginPath(); c.moveTo(bx, by); c.lineTo(mx, my); c.lineTo(tx, ty); c.stroke(); c.strokeStyle = 'rgba(150,90,255,.55)'; c.lineWidth = 1; c.stroke(); }
  });
  const lerpv = (a, b, t) => a + (b - a) * clampv(t, 0, 1);
  LIST.push({ id: 'shadowhand', n: 'Shadow Hand', icon: '<path d="M7 21V11M10 21V6M13 21V8M16 21v-9M5 15l-2-3M7 21h10"/>', desc: 'Tap a body part: a hand of darkness lifts and crushes',
    hint: 'Tap his torso. A hand of shadow rises from the floor, grips him, lifts him, squeezes until the ribs give, then slams him down.',
    cast(x, y) { const tg = nearest(x, y, 130); if (!tg) return say('Shadow Hand · tap a body part', 'info'); SHAND.push({ o: tg, fx: tg.x, k: -1, dur: 3.1 }); emitSound('thud', 0.7); } });

  // 13 Eclipse: the light dies, a black sun hangs in the sky and dread settles in
  const ECL = mkFx((q, dt) => {
    q.tk -= dt; if (q.tk <= 0) { q.tk = 0.4; V.fear = Math.max(V.fear, 0.85); V.temp = Math.max(30, V.temp - 0.04); }
  }, (c, q) => {
    const a = fade(q.age, q.dur, 0.9); c.fillStyle = 'rgba(2,4,14,' + 0.72 * a + ')'; roomRect(c);
    const mx = q.x, my = TOP + 55; c.globalCompositeOperation = 'lighter';
    const g = c.createRadialGradient(mx, my, 12, mx, my, 70); g.addColorStop(0, 'rgba(255,255,255,' + 0.9 * a + ')'); g.addColorStop(0.3, 'rgba(170,200,255,' + 0.5 * a + ')'); g.addColorStop(1, 'rgba(80,100,200,0)'); c.fillStyle = g; c.fillRect(mx - 80, my - 80, 160, 160);
    c.globalCompositeOperation = 'source-over'; c.fillStyle = 'rgba(0,0,6,' + a + ')'; c.beginPath(); c.arc(mx, my, 13, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(210,225,255,' + 0.5 * a + ')'; c.lineWidth = 1; for (let i = 0; i < 28; i++) { const an = i / 28 * TAU + q.age * 0.2, l = 15 + 10 * Math.sin(i * 3 + q.age * 3); c.beginPath(); c.moveTo(mx + Math.cos(an) * 14, my + Math.sin(an) * 14); c.lineTo(mx + Math.cos(an) * (14 + l), my + Math.sin(an) * (14 + l)); c.stroke(); }
  });
  LIST.push({ id: 'eclipse', n: 'Eclipse', icon: '<circle cx="12" cy="12" r="6"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M19 5l-1.5 1.5M6.5 17.5 5 19"/>', desc: 'Tap: darkness falls and dread sets in',
    hint: 'Tap anywhere. A black sun swallows the light. In the dark he is terrified and the cold creeps in.',
    cast(x) { ECL.push({ x, tk: 0, dur: 6 }); emitSound('whoosh', 0.5); } });

  // 14 Time Stop: everything freezes in place for a few seconds, then lurches on
  const TSTOP = mkFx((q, dt) => {
    filterSet(q.age > q.dur - 0.05 ? '' : 'grayscale(0.95) contrast(1.1)');
    for (const s of q.snap) withBody(s.bd, () => { for (let i = 0; i < s.p.length && i < P.length; i++) { const k = P[i], v = s.p[i]; k.x = v[0]; k.y = v[1]; k.px = v[0]; k.py = v[1]; } });
    if (q.age > q.dur - 0.05 && !q.rel) { q.rel = 1; allSegs((bd, sg) => { const a = P[sg.a], dx = a.x - q.x, d = Math.hypot(dx, a.y - q.y) || 1; impulse(sg, 0.5, dx / d, (a.y - q.y) / d, 40); }); emitSound('boom', 0.6); }
  }, (c, q) => {
    const t = q.age, a = fade(q.age, q.dur, 0.25);
    c.globalCompositeOperation = 'source-over'; c.fillStyle = 'rgba(190,205,230,' + 0.16 * a + ')'; roomRect(c);
    const rr = Math.min(1, t / 0.5) * 420; c.strokeStyle = 'rgba(230,240,255,' + 0.8 * Math.max(0, 1 - t / 0.6) + ')'; c.lineWidth = 3; c.beginPath(); c.arc(q.x, q.y, rr, 0, TAU); c.stroke();
    c.save(); c.translate(q.x, q.y - 34); c.globalAlpha = a * 0.9; c.strokeStyle = '#e8eefc'; c.lineWidth = 1.6; c.beginPath(); c.arc(0, 0, 13, 0, TAU); c.stroke(); for (let i = 0; i < 12; i++) { const an = i / 12 * TAU; c.beginPath(); c.moveTo(Math.cos(an) * 11, Math.sin(an) * 11); c.lineTo(Math.cos(an) * 13, Math.sin(an) * 13); c.stroke(); }
    c.rotate(t * 0.15 - 1.2); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -10); c.stroke(); c.rotate(t * 1.8); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -7); c.stroke(); c.restore();
  });
  LIST.push({ id: 'timestop', n: 'Time Stop', icon: '<circle cx="12" cy="13" r="8"/><path d="M12 8v5l3 2M9 2h6"/>', desc: 'Tap: freeze everything in place',
    hint: 'Tap. Time stops for three seconds, the world drains of colour, then everything lurches back into motion.',
    cast(x, y) { if (TSTOP.length) return; const snap = []; for (const bd of bodiesNow()) withBody(bd, () => snap.push({ bd, p: P.map((k) => [k.x, k.y]) })); TSTOP.push({ x, y, snap, dur: 3.2 }); emitSound('whoosh', 0.9); } });

  // 15 Gravity Flip: gravity reverses for a few seconds
  const GFLIP = mkFx((q, dt) => {
    if (!q.g) { q.g = { m: -0.8 }; GM.push(q.g); V.rise = 0; V.riseCD = Math.max(V.riseCD || 0, T + q.dur + 1.5); }
    if (q.age > q.dur - 0.05) { const i = GM.indexOf(q.g); if (i >= 0) GM.splice(i, 1); }
    if (Math.random() < dt * 40) PF.push({ x: R(-ROOM, ROOM), y: R(-20, 0), vx: 0, vy: R(-260, -120), t: 0, life: 0.7, r: R(0.6, 1.2), col: [180, 140, 255], g: 0 });
  }, (c, q) => {
    const a = fade(q.age, q.dur, 0.4); c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(170,130,255,' + 0.5 * a + ')'; c.lineWidth = 1.4;
    for (let i = 0; i < 18; i++) { const x = -ROOM + (i + 0.5) * (2 * ROOM / 18), ph = (q.age * 160 + i * 53) % 190; c.beginPath(); c.moveTo(x, -ph); c.lineTo(x, -ph - 22); c.stroke(); c.beginPath(); c.moveTo(x - 3, -ph - 17); c.lineTo(x, -ph - 22); c.lineTo(x + 3, -ph - 17); c.stroke(); }
    const g = c.createLinearGradient(0, 0, 0, -40); g.addColorStop(0, 'rgba(160,110,255,' + 0.35 * a + ')'); g.addColorStop(1, 'rgba(160,110,255,0)'); c.fillStyle = g; c.fillRect(-ROOM, -40, 2 * ROOM, 40);
  });
  LIST.push({ id: 'gravflip', n: 'Gravity Flip', icon: '<path d="M12 21V4M6 10l6-6 6 6M5 21h14"/>', desc: 'Tap: gravity reverses',
    hint: 'Tap. For three seconds everything falls upward, then comes crashing back down.',
    cast() { if (GFLIP.length) return; GFLIP.push({ dur: 3.4 }); emitSound('whoosh', 0.8); } });

  // 16 Gravity Crush: gravity quadruples and a crushing weight pins him to the floor
  const GCRUSH = mkFx((q, dt) => {
    if (!q.g) { q.g = { m: 4 }; GM.push(q.g); }
    if (q.age > q.dur - 0.05) { const i = GM.indexOf(q.g); if (i >= 0) GM.splice(i, 1); }
    const sc = dt * 60; allSegs((bd, sg) => { impulse(sg, 0.5, 0, 1, 10 * sc * Math.min(1, q.age / 0.3)); });
    const k = Math.floor(q.age / 0.45); if (k > q.k && q.age < q.dur - 0.2) { q.k = k; const o = nearest(q.x, -100, 200); if (o) { o.nm = 'Gravity Crush'; o.dx = 0; o.dy = 1; o.e = 0; hurtAt(o, (h) => { h.e = 150; E.slam(h, 1); E.pain(h, 12); E.say(h, 'crushed by gravity', 2); }); } }
  }, (c, q) => {
    const a = fade(q.age, q.dur, 0.3); c.fillStyle = 'rgba(30,10,60,' + 0.3 * a + ')'; roomRect(c); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 4; i++) { const ph = (q.age * 1.6 + i / 4) % 1, y = TOP + 40 + ph * (-TOP - 40); c.strokeStyle = 'rgba(190,120,255,' + 0.5 * (1 - ph) * a + ')'; c.lineWidth = 2; c.beginPath(); c.ellipse(q.x, y, 70 - ph * 20, 10 - ph * 4, 0, 0, TAU); c.stroke(); }
    c.strokeStyle = 'rgba(210,160,255,' + 0.4 * a + ')'; c.lineWidth = 1; for (let i = 0; i < 14; i++) { const x = q.x - 90 + i * 14, ph = (q.age * 200 + i * 40) % 180; c.beginPath(); c.moveTo(x, -170 + ph); c.lineTo(x, -150 + ph); c.stroke(); }
  });
  LIST.push({ id: 'crush', n: 'Gravity Crush', icon: '<path d="M12 3v14M6 11l6 6 6-6M4 21h16"/>', desc: 'Tap: crushing gravity pins him down',
    hint: 'Tap. Gravity quadruples and a crushing weight pins him to the floor, squeezing the breath, and bones, out of him.',
    cast(x) { if (GCRUSH.length) return; GCRUSH.push({ x, k: -1, dur: 2.2 }); emitSound('thud', 0.8); shakeSet && shakeSet(0.4); } });

  // 17 Time Rewind: he snaps back along his last three seconds of movement
  const REC = mk(); // {bd, p:[[x,y]...], t}
  let recT = 0;
  STEPS.push((dt) => { if (dt <= 0) return; recT -= dt; if (recT > 0) return; recT = 0.05; if (RWD.length) return;
    for (const bd of bodiesNow()) withBody(bd, () => { REC.push({ bd, p: P.map((k) => [k.x, k.y]), g: segs.map((s) => [s.a, s.b]) }); }); while (REC.length > 62 * Math.max(1, bodiesNow().length)) REC.shift(); });
  const RWD = mkFx((q, dt) => {
    q.acc += dt; while (q.acc > 0.012 && REC.length) { q.acc -= 0.012; const s = REC.pop(); q.last = s; withBody(s.bd, () => { for (let i = 0; i < s.p.length && i < P.length; i++) { const k = P[i]; k.x = s.p[i][0]; k.y = s.p[i][1]; k.px = k.x; k.py = k.y; } }); q.ghost.push(s); if (q.ghost.length > 9) q.ghost.shift(); }
    if (!REC.length) return true;
  }, (c, q) => {
    c.globalCompositeOperation = 'lighter'; const a = fade(q.age, q.dur, 0.2);
    c.fillStyle = 'rgba(80,200,230,' + 0.08 * a + ')'; roomRect(c);
    q.ghost.forEach((s, i) => { c.strokeStyle = 'rgba(120,230,255,' + (0.06 + 0.3 * i / q.ghost.length) + ')'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); for (const [ia, ib] of s.g) { const A = s.p[ia], B = s.p[ib]; if (!A || !B) continue; c.moveTo(A[0], A[1]); c.lineTo(B[0], B[1]); } c.stroke(); });
    for (let i = 0; i < 6; i++) { const y = TOP + ((q.age * 400 + i * 60) % (-TOP)); c.fillStyle = 'rgba(160,240,255,' + 0.12 * a + ')'; c.fillRect(-ROOM, y, 2 * ROOM, 1.5); }
  });
  LIST.push({ id: 'rewind', n: 'Time Rewind', icon: '<path d="M3 12a9 9 0 1 0 3-6.7M3 4v5h5M12 8v5l3 2"/>', desc: 'Tap: rewind his last three seconds of motion',
    hint: 'Tap. His body snaps back along the path it took in the last three seconds. Wounds stay.',
    cast() { if (RWD.length || REC.length < 4) return say('Time Rewind · nothing to rewind yet', 'info'); RWD.push({ acc: 0, ghost: [], dur: 4 }); emitSound('whoosh', 0.7); } });

  // 18 Blink: he is torn out of one place and thrown into another
  const BLINK = mkFx(() => false, (c, q) => {
    const t = q.age / q.dur, a = Math.max(0, 1 - t); c.globalCompositeOperation = 'lighter';
    for (const [x, y, k] of [[q.x0, q.y0, 1], [q.x1, q.y1, -1]]) { const r = 8 + 40 * (k > 0 ? t : 1 - t * 0.6); c.strokeStyle = 'rgba(200,120,255,' + a + ')'; c.lineWidth = 2.5; c.beginPath(); c.ellipse(x, y, r * 0.55, r, 0, 0, TAU); c.stroke(); c.strokeStyle = 'rgba(255,255,255,' + 0.8 * a + ')'; c.lineWidth = 1; c.beginPath(); c.ellipse(x, y, r * 0.4, r * 0.8, 0, 0, TAU); c.stroke(); }
    c.strokeStyle = 'rgba(190,120,255,' + 0.4 * a + ')'; c.lineWidth = 1; c.setLineDash([3, 4]); c.beginPath(); c.moveTo(q.x0, q.y0); c.lineTo(q.x1, q.y1); c.stroke();
  });
  LIST.push({ id: 'blink', n: 'Blink', icon: '<ellipse cx="6" cy="12" rx="3" ry="6"/><ellipse cx="18" cy="12" rx="3" ry="6"/><path d="M10 12h4M12 10l2 2-2 2"/>', desc: 'Tap: teleport him to the tapped spot',
    hint: 'Tap anywhere. A portal tears him out of his place and drops him at the spot you tapped.',
    cast(x, y) { const bds = bodiesNow(); if (!bds.length) return; let best = null, bd0 = 1e9;
      for (const bd of bds) { const c0 = withBody(bd, () => ({ x: P[SEG.chest.a].x, y: P[SEG.chest.a].y })); const d = Math.hypot(c0.x - x, c0.y - y); if (d < bd0) { bd0 = d; best = { bd, c0 }; } }
      withBody(best.bd, () => { let mnx = 1e9, mxx = -1e9, mxy = -1e9, mny = 1e9; for (const k of P) { if (k.gone) continue; mnx = Math.min(mnx, k.x); mxx = Math.max(mxx, k.x); mxy = Math.max(mxy, k.y); mny = Math.min(mny, k.y); }
        let dx = x - best.c0.x, dy = y - best.c0.y; dx = clampv(dx, -ROOM + 16 - mnx, ROOM - 16 - mxx); dy = clampv(dy, TOP + 12 - mny, -2 - mxy);
        for (const k of P) { if (k.gone) continue; k.x += dx; k.y += dy; k.px = k.x; k.py = k.y; }
        BLINK.push({ x0: best.c0.x, y0: best.c0.y, x1: best.c0.x + dx, y1: best.c0.y + dy, dur: 0.7 }); });
      puff(best.c0.x, best.c0.y, [200, 120, 255], 14, 160, 0.5, 1.6, 0); emitSound('whoosh', 0.6); } });

  // 19 Healing Light: golden light stops bleeding and eases pain
  const HEAL = mkFx((q, dt) => {
    q.tk -= dt; if (q.tk > 0) return; q.tk = 0.3;
    for (const o of segsNear(q.x, q.y, q.R)) inBody(o.bd, () => { for (const w of o.seg.wounds || []) if (w.bleed > 0) w.bleed *= 0.55; });
    V.pain = Math.max(0, V.pain * 0.86 - 1); V.fear *= 0.9; if (V.temp > 37) V.temp = Math.max(37, V.temp - 0.1); else V.temp = Math.min(37, V.temp + 0.1);
    if (!q.said) { q.said = 1; say('Healing Light · the bleeding eases and the pain fades', 'info'); }
  }, (c, q) => {
    const a = fade(q.age, q.dur, 0.5); c.globalCompositeOperation = 'lighter';
    const g = c.createRadialGradient(q.x, q.y, 4, q.x, q.y, q.R * 1.5); g.addColorStop(0, 'rgba(255,240,170,' + 0.5 * a + ')'); g.addColorStop(1, 'rgba(255,220,120,0)'); c.fillStyle = g; c.fillRect(q.x - q.R * 1.6, q.y - q.R * 1.6, q.R * 3.2, q.R * 3.2);
    c.strokeStyle = 'rgba(255,245,200,' + 0.8 * a + ')'; c.lineWidth = 1.2;
    for (let i = 0; i < 9; i++) { const ph = (q.age * 0.7 + i / 9) % 1, x = q.x + Math.sin(i * 5.1) * q.R * 0.9, y = q.y + q.R * 0.8 - ph * q.R * 1.9, s = 3 + (i % 3); c.globalAlpha = Math.sin(ph * Math.PI) * a; c.beginPath(); c.moveTo(x - s, y); c.lineTo(x + s, y); c.moveTo(x, y - s); c.lineTo(x, y + s); c.stroke(); }
  });
  LIST.push({ id: 'heal', n: 'Healing Light', icon: '<path d="M10 3h4v7h7v4h-7v7h-4v-7H3v-4h7z"/>', desc: 'Tap: soothing light that stops bleeding',
    hint: 'Tap on him. Golden light slows the bleeding in every wound nearby and eases his pain and fear.',
    cast(x, y) { HEAL.push({ x, y, R: 85, tk: 0, dur: 4.5 }); emitSound('whoosh', 0.3); } });

  // 20 Blood Boil: his blood heats until vessels burst one after another
  const BOIL = mkFx((q, dt) => {
    q.tk -= dt; V.temp = Math.min(42, V.temp + 0.9 * dt); V.fear = Math.max(V.fear, 0.7);
    if (q.tk <= 0 && q.n < 7) { q.tk = 0.4; q.n++; const all = []; allSegs((bd, sg) => { if (sg.vessels && sg.vessels.length && sg.connected) all.push({ bd, seg: sg }); }); const t = all[Math.floor(Math.random() * all.length)];
      if (t) { const p = withBody(t.bd, () => { const a = P[t.seg.a], b = P[t.seg.b], f = Math.random(); return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f }; }); const o = { bd: t.bd, seg: t.seg, x: p.x, y: p.y, nm: 'Blood Boil', dx: 0, dy: 0, e: 0 }; hurtAt(o, (h) => { E.hemo(h); E.pain(h, 14); E.say(h, 'a vessel bursts, the blood is boiling', 3); }); q.pts.push({ x: p.x, y: p.y, t: q.age }); puff(p.x, p.y, [255, 50, 40], 10, 90, 0.7, 1.4, -60); } }
  }, (c, q) => {
    const a = fade(q.age, q.dur, 0.4); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,30,20,' + 0.06 * a + ')'; roomRect(c);
    for (const p of q.pts) { const k = q.age - p.t; if (k > 1.6) continue; for (let i = 0; i < 6; i++) { const ph = (k * 1.1 + i * 0.17) % 1, bx = p.x + Math.sin(i * 3 + k * 4) * 6, by = p.y - ph * 26, r = 1.2 + (i % 3) * 0.7; c.strokeStyle = 'rgba(255,90,70,' + (1 - ph) * 0.8 + ')'; c.lineWidth = 0.8; c.beginPath(); c.arc(bx, by, r, 0, TAU); c.stroke(); } }
  });
  LIST.push({ id: 'boil', n: 'Blood Boil', icon: '<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11zM9 16c1 2 4 2 5 0"/>', desc: 'Tap: his blood starts to boil',
    hint: 'Tap. His temperature climbs and vessels burst one after another from the inside.',
    cast() { BOIL.push({ tk: 0, n: 0, pts: [], dur: 5 }); emitSound('whoosh', 0.4); } });

  // @@END2
  // @@BATCH3
  // =====================================================================================
  //  POWERS (batch 3)
  // =====================================================================================
  // 21 Brittle Bones: every bone turns to chalk and cracks at the next knock
  const BRIT = mkFx((q, dt) => {
    if (!q.done) { q.done = 1; allSegs((bd, sg) => { for (const b of sg.bones || []) { const hp = b.hp ?? b.hp0 ?? 60; b.hp = Math.min(hp, 7); } }); say('Brittle Bones · his bones turn to chalk', 'bad'); }
  }, (c, q) => {
    const a = fade(q.age, q.dur, 0.4); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
    for (const bd of bodiesNow()) withBody(bd, () => { for (const sg of segs) { if (sg.gone) continue; const A = P[sg.a], B = P[sg.b]; if (!A || !B) continue;
      c.strokeStyle = 'rgba(210,235,255,' + 0.55 * a + ')'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(A.x, A.y); c.lineTo(B.x, B.y); c.stroke();
      const n = Math.max(1, Math.round(Math.hypot(B.x - A.x, B.y - A.y) / 9)); c.strokeStyle = 'rgba(255,255,255,' + 0.9 * a + ')'; c.lineWidth = 0.7;
      for (let i = 0; i < n; i++) { const f = (i + 0.5) / n, px = A.x + (B.x - A.x) * f, py = A.y + (B.y - A.y) * f, s = Math.sin(i * 12.9 + sg.a * 4.1 + Math.floor(q.age * 8)); c.beginPath(); c.moveTo(px - 2, py - 2 * s); c.lineTo(px + 0.5, py + 1.5); c.lineTo(px + 2, py - 1.5 * s); c.stroke(); } } });
  });
  LIST.push({ id: 'brittle', n: 'Brittle Bones', icon: '<path d="M6 4a2 2 0 1 1 3 2l5 12a2 2 0 1 1 1 3 2 2 0 0 1-3-2L6 7a2 2 0 0 1 0-3zM11 11l2-1"/>', desc: 'Tap: his bones turn to chalk',
    hint: 'Tap. Every bone in him becomes brittle chalk that shatters at the lightest knock. It stays that way.',
    cast() { BRIT.push({ dur: 2.2 }); emitSound('crunch', 0.5); } });

  // 22 Stasis Field: an amber dome in which motion crawls to a stop
  const STAS = mkFx((q, dt) => {
    const k = Math.pow(0.86, dt * 60); let any = false;
    for (const bd of bodiesNow()) withBody(bd, () => { for (const p of P) { if (p.gone || Math.hypot(p.x - q.x, p.y - q.y) > q.R) continue; p.px = p.x - (p.x - p.px) * k; p.py = p.y - (p.y - p.py) * k; any = true; } });
    if (any) { V.rise = Math.min(V.rise, 0.9); }
  }, (c, q) => {
    const a = fade(q.age, q.dur, 0.5), R2 = q.R * (0.92 + 0.04 * Math.sin(q.age * 5)); c.globalAlpha = a;
    const g = c.createRadialGradient(q.x, q.y, R2 * 0.3, q.x, q.y, R2); g.addColorStop(0, 'rgba(255,190,70,0.04)'); g.addColorStop(0.85, 'rgba(255,175,50,0.16)'); g.addColorStop(1, 'rgba(255,215,120,0.55)'); c.fillStyle = g; c.beginPath(); c.arc(q.x, q.y, R2, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(255,225,150,0.8)'; c.lineWidth = 1.4; c.beginPath(); c.arc(q.x, q.y, R2, 0, TAU); c.stroke();
    c.fillStyle = 'rgba(255,230,160,.8)'; for (let i = 0; i < 16; i++) { const ph = (q.age * 0.12 + i / 16) % 1, an = i * 2.4, rr = R2 * (0.2 + 0.7 * ((i * 7) % 10) / 10); c.beginPath(); c.arc(q.x + Math.cos(an) * rr, q.y - R2 * 0.8 + ph * R2 * 1.6 * 0 + Math.sin(an) * rr * 0.9, 1 + (i % 3) * 0.5, 0, TAU); c.fill(); }
    c.strokeStyle = 'rgba(255,230,170,.35)'; c.lineWidth = 1; c.beginPath(); c.ellipse(q.x, q.y, R2, R2 * 0.28, 0, 0, TAU); c.stroke(); c.beginPath(); c.ellipse(q.x, q.y, R2 * 0.28, R2, 0, 0, TAU); c.stroke();
  });
  LIST.push({ id: 'stasis', n: 'Stasis Field', icon: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="9" ry="3"/><circle cx="12" cy="12" r="1.5"/>', desc: 'Tap: an amber field where motion crawls',
    hint: 'Tap. An amber dome blooms there. Anything inside it moves as if through honey and cannot fall or fling.',
    cast(x, y) { STAS.push({ x, y, R: 105, dur: 5 }); emitSound('whoosh', 0.4); } });

  // 23 Heart Grip: a fist of red light closes around the heart
  const GRIP = mkFx((q, dt) => {
    const k = Math.floor(q.age / 0.7); if (k > q.k && k < 4) { q.k = k; V.fear = 1; withBody(q.bd, () => { dmgOrgan(ORG.heart, 16, [], 'squeezed'); }); emitSound('thud', 0.7); hurtAt({ bd: q.bd, seg: q.seg, x: q.hx(), y: q.hy(), nm: 'Heart Grip', dx: 0, dy: 0, e: 0 }, (h) => { E.pain(h, 20); E.say(h, 'his heart is squeezed', 2); }); }
  }, (c, q) => {
    const a = fade(q.age, q.dur, 0.3), x = q.hx(), y = q.hy(), ph = (q.age % 0.7) / 0.7, s = 17 - 11 * Math.pow(Math.sin(Math.min(1, ph * 1.6) * Math.PI / 2), 2);
    c.globalCompositeOperation = 'lighter'; c.globalAlpha = a; const g = c.createRadialGradient(x, y, 2, x, y, 30); g.addColorStop(0, 'rgba(255,50,60,.55)'); g.addColorStop(1, 'rgba(255,50,60,0)'); c.fillStyle = g; c.fillRect(x - 30, y - 30, 60, 60);
    c.strokeStyle = 'rgba(255,90,100,.95)'; c.lineWidth = 1.6; c.lineCap = 'round';
    for (let i = 0; i < 5; i++) { const an = -2.4 + i * 1.0; c.beginPath(); c.moveTo(x + Math.cos(an) * (s + 6), y + Math.sin(an) * (s + 6)); c.quadraticCurveTo(x + Math.cos(an + 0.5) * (s + 1), y + Math.sin(an + 0.5) * (s + 1), x + Math.cos(an + 1.0) * (s - 2), y + Math.sin(an + 1.0) * (s - 2)); c.stroke(); }
    c.fillStyle = 'rgba(255,230,230,.9)'; c.beginPath(); c.arc(x, y, 2 + 2 * Math.sin(q.age * 22) ** 2, 0, TAU); c.fill();
  });
  LIST.push({ id: 'heartgrip', n: 'Heart Grip', icon: '<path d="M12 21C5 16 3 12 3 9a4.5 4.5 0 0 1 9-1 4.5 4.5 0 0 1 9 1c0 3-2 7-9 12zM8 11l2 2 4-4"/>', desc: 'Tap his chest: a fist squeezes his heart',
    hint: 'Tap his chest. A fist of red light closes around his heart and squeezes it three times.',
    cast(x, y) { const o = nearest(x, y, 140, 1); if (!o) return say('Heart Grip · tap near his chest', 'info'); const bd = o.bd, seg = withBody(bd, () => SEG.chest); GRIP.push({ bd, seg, k: -1, dur: 2.9, hx: () => withBody(bd, () => { const a = P[seg.a], b = P[seg.b]; return a.x + (b.x - a.x) * 0.35; }), hy: () => withBody(bd, () => { const a = P[seg.a], b = P[seg.b]; return a.y + (b.y - a.y) * 0.35; }) }); } });

  // 24 Vacuum: the air around his head is sucked away
  const VAC = mkFx((q, dt) => {
    V.resp = 0; if (!q.said) { q.said = 1; say('Vacuum · he cannot draw breath', 'bad'); }
    if (Math.random() < dt * 50) { const hd = headPos(q.bd); if (hd) { const an = R(0, TAU); PF.push({ x: hd.x + Math.cos(an) * 26, y: hd.y + Math.sin(an) * 26, vx: -Math.cos(an) * 40, vy: -Math.sin(an) * 40, t: 0, life: 0.5, r: 0.9, col: [200, 230, 255], g: 0 }); } }
  }, (c, q) => {
    const hd = headPos(q.bd); if (!hd) return; const a = fade(q.age, q.dur, 0.4), r = 24 + 3 * Math.sin(q.age * 9) - 4 * (q.age / q.dur);
    c.globalAlpha = a; const g = c.createRadialGradient(hd.x, hd.y, r * 0.5, hd.x, hd.y, r); g.addColorStop(0, 'rgba(150,200,255,0)'); g.addColorStop(1, 'rgba(180,220,255,.35)'); c.fillStyle = g; c.beginPath(); c.arc(hd.x, hd.y, r, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(210,235,255,.85)'; c.lineWidth = 1.2; c.beginPath(); c.arc(hd.x, hd.y, r, 0, TAU); c.stroke(); c.lineWidth = 0.8; for (let i = 0; i < 9; i++) { const an = i / 9 * TAU + q.age * 3, ph = (q.age * 2 + i * 0.13) % 1, r0 = r + 2 + ph * 24; c.strokeStyle = 'rgba(210,235,255,' + (1 - ph) * 0.7 + ')'; c.beginPath(); c.moveTo(hd.x + Math.cos(an) * r0, hd.y + Math.sin(an) * r0); c.lineTo(hd.x + Math.cos(an) * (r0 - 7), hd.y + Math.sin(an) * (r0 - 7)); c.stroke(); }
  });
  const headPos = (bd) => withBody(bd, () => { const h = SEG.head; if (!h) return null; const a = P[h.a], b = P[h.b]; return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; });
  LIST.push({ id: 'suffocate', n: 'Vacuum', icon: '<circle cx="12" cy="12" r="5"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3"/>', desc: 'Tap him: the air around his head is sucked away',
    hint: 'Tap him. The air leaves his lungs and none comes back for six seconds. Oxygen falls fast.',
    cast(x, y) { const o = nearest(x, y, 140); if (!o) return say('Vacuum · tap him', 'info'); VAC.push({ bd: o.bd, dur: 6 }); emitSound('whoosh', 0.6); } });

  // 25 Dizzy Spiral: a hypnotic spiral spins his head and his sense of balance
  const DIZZ = mkFx((q, dt) => {
    const sc = dt * 60, hs = withBody(q.bd, () => SEG.head), nk = withBody(q.bd, () => SEG.neck); q.tk -= dt;
    if (hs && !hs.gone) inBody(q.bd, () => { impulse(hs, 0.5, Math.cos(q.age * 7), 0, 7 * sc); if (nk) impulse(nk, 0.5, Math.cos(q.age * 7 + 1), 0, 3 * sc); });
    V.conc = Math.max(V.conc || 0, 35);
    if (q.tk <= 0) { q.tk = 0.5; const o = { bd: q.bd, seg: hs, x: headPos(q.bd).x, y: headPos(q.bd).y, nm: 'Dizzy Spiral', dx: 0, dy: 0, e: 0 }; hurtAt(o, (h) => { E.nausea(h, 0.08); E.say(h, 'the room is spinning', 4); }); }
  }, (c, q) => {
    const hd = headPos(q.bd); if (!hd) return; const a = fade(q.age, q.dur, 0.4); c.globalAlpha = a;
    c.save(); c.translate(hd.x, hd.y - 22); c.rotate(q.age * 6); c.lineWidth = 1.6; c.lineCap = 'round';
    for (let k = 0; k < 2; k++) { c.strokeStyle = k ? 'rgba(255,90,200,.9)' : 'rgba(90,220,255,.9)'; c.beginPath(); for (let i = 0; i < 70; i++) { const t = i / 70, r = 1 + 15 * t, an = t * 11 + k * Math.PI; i ? c.lineTo(Math.cos(an) * r, Math.sin(an) * r) : c.moveTo(r, 0); } c.stroke(); } c.restore();
    for (let i = 0; i < 4; i++) { const an = q.age * 4 + i * 1.57, x = hd.x + Math.cos(an) * 16, y = hd.y - 12 + Math.sin(an) * 4; c.fillStyle = '#ffe36a'; c.beginPath(); for (let k = 0; k < 10; k++) { const rr = k % 2 ? 1.4 : 3.2, aa = k * Math.PI / 5; c.lineTo(x + Math.cos(aa) * rr, y + Math.sin(aa) * rr); } c.closePath(); c.fill(); }
  });
  LIST.push({ id: 'dizzy', n: 'Dizzy Spiral', icon: '<path d="M12 12m-1 0a1 1 0 1 0 2 0 3 3 0 1 0-6 0 5 5 0 1 0 10 0 7 7 0 1 0-14 0"/>', desc: 'Tap him: his head spins and he reels',
    hint: 'Tap him. A hypnotic spiral wraps his head. It lolls, he turns nauseous and loses his balance.',
    cast(x, y) { const o = nearest(x, y, 140); if (!o) return say('Dizzy Spiral · tap him', 'info'); DIZZ.push({ bd: o.bd, tk: 0, dur: 5 }); emitSound('whoosh', 0.4); } });

  // 26 Anvil Drop: a sixteen-ton anvil falls from the ceiling
  const ANV = mkFx((q, dt) => {
    if (q.fall) { q.vy += 1500 * dt; const y0 = q.y; q.y += q.vy * dt;
      for (const dx of [-15, 0, 15]) for (const o of sweep(q.x + dx, y0 - 12, q.x + dx, q.y + 2, 9)) { if (q.hit.has(o.seg)) continue; q.hit.add(o.seg); o.nm = 'Anvil'; o.dx = 0; o.dy = 1; o.e = 0; hurtAt(o, (h) => { h.e = 430; E.slam(h, 1); E.pain(h, 20); E.say(h, 'flattened by an anvil', 3); }); push(o, 0, 1, 120); spark(o.x, o.y, [255, 200, 120], 10); }
      if (q.y >= -9) { q.y = -9; q.fall = false; puff(q.x, -2, [160, 150, 140], 18, 160, 0.7, 2, 200); spark(q.x, -6, [255, 220, 150], 14); emitSound('thud', 1); shakeSet && shakeSet(0.8); } }
  }, (c, q) => {
    const a = fade(q.age, q.dur, 0.5); c.globalAlpha = a; c.save(); c.translate(q.x, q.y);
    c.fillStyle = '#2b2f36'; c.beginPath(); c.moveTo(-26, -9); c.lineTo(28, -9); c.lineTo(20, -2); c.lineTo(10, -1); c.lineTo(8, 4); c.lineTo(14, 8); c.lineTo(14, 9); c.lineTo(-14, 9); c.lineTo(-14, 8); c.lineTo(-8, 4); c.lineTo(-9, -1); c.lineTo(-20, -2); c.closePath(); c.fill();
    c.fillStyle = '#4a515c'; c.fillRect(-26, -9, 54, 3); c.strokeStyle = 'rgba(0,0,0,.8)'; c.lineWidth = 0.8; c.stroke();
    c.fillStyle = '#d8d8e0'; c.font = 'bold 6px sans-serif'; c.textAlign = 'center'; c.fillText('16t', 0, 5); c.restore();
  });
  LIST.push({ id: 'anvil', n: 'Anvil Drop', icon: '<path d="M3 6h17l-3 4h-5l1 4h4v3H6v-3h4l1-4H7z"/>', desc: 'Tap: an anvil falls from the ceiling',
    hint: 'Tap above him. A sixteen-ton anvil drops out of the ceiling onto whatever is below.',
    cast(x) { ANV.push({ x, y: TOP + 6, vy: 0, fall: true, hit: new Set(), dur: 3 }); emitSound('whoosh', 0.7); } });

  // 27 Boulder Roll: a boulder thunders across the floor
  const BOUL = mkFx((q, dt) => {
    const x0 = q.x; q.x += q.dir * q.sp * dt; q.rot += q.dir * q.sp * dt / 26; if (Math.abs(q.x) > ROOM + 20) { shakeSet && shakeSet(0.7); puff(q.dir * ROOM, -10, [150, 140, 125], 16, 200, 0.7, 2, 300); return true; }
    for (const o of sweep(x0, -26, q.x, -26, 30)) { o.nm = 'Boulder'; o.dx = q.dir; o.dy = 0; o.e = 0; push(o, q.dir, -0.3, 40 * dt * 60 * 0.5);
      if (!q.hit.has(o.seg)) { q.hit.add(o.seg); hurtAt(o, (h) => { h.e = 260; E.slam(h, 1); E.pain(h, 16); E.say(h, 'run over by a boulder', 3); }); } }
    if (Math.random() < dt * 25) PF.push({ x: q.x, y: -2, vx: R(-40, 40), vy: R(-80, -20), t: 0, life: 0.5, r: R(1, 2), col: [150, 140, 125], g: 300 });
  }, (c, q) => {
    c.save(); c.translate(q.x, -26); c.rotate(q.rot); const r = 27, g = c.createRadialGradient(-8, -8, 3, 0, 0, r); g.addColorStop(0, '#8f877a'); g.addColorStop(1, '#4c453c'); c.fillStyle = g; c.beginPath();
    for (let i = 0; i < 14; i++) { const an = i / 14 * TAU, rr = r * (0.9 + 0.1 * Math.sin(i * 5.3)); i ? c.lineTo(Math.cos(an) * rr, Math.sin(an) * rr) : c.moveTo(rr, 0); } c.closePath(); c.fill(); c.strokeStyle = 'rgba(20,14,8,.7)'; c.lineWidth = 1; c.stroke();
    c.beginPath(); c.moveTo(-14, -6); c.lineTo(-4, 2); c.lineTo(-7, 12); c.moveTo(8, -12); c.lineTo(12, -3); c.lineTo(5, 3); c.stroke(); c.restore();
  });
  LIST.push({ id: 'boulder', n: 'Boulder Roll', icon: '<circle cx="12" cy="12" r="8"/><path d="M8 9l3 2-1 4M15 8l1 4-3 1"/>', desc: 'Tap: a boulder rolls across the floor',
    hint: 'Tap a side. A huge boulder thunders in from the nearest wall and flattens everything in its path.',
    cast(x) { const dir = x > 0 ? -1 : 1; BOUL.push({ x: -dir * (ROOM + 20), dir, sp: 520, rot: 0, hit: new Set(), dur: 8 }); emitSound('thud', 0.8); } });

  // 28 Saw Orbit: three circular saws spiral in around the tap and cut everything they cross
  const SAWO = mkFx((q, dt) => {
    q.ph += 6.5 * dt; const tg = nearest(q.x, q.y, 400); if (tg) { const dx = tg.x - q.x, dy = tg.y - q.y, d = Math.hypot(dx, dy) || 1; q.x += dx / d * Math.min(d, 45 * dt); q.y += dy / d * Math.min(d, 45 * dt); }
    for (let i = 0; i < 3; i++) { const an = q.ph + i * TAU / 3, rr = 30 + 6 * Math.sin(q.age * 3 + i), nx = q.x + Math.cos(an) * rr, ny = q.y + Math.sin(an) * rr, b = q.b[i];
      for (const o of sweep(b.x, b.y, nx, ny, 7)) { const k = q.cd.get(o.seg) || 0; if (q.age - k < 0.18) continue; q.cd.set(o.seg, q.age); o.nm = 'Saw Orbit'; o.dx = -Math.sin(an); o.dy = Math.cos(an); o.e = 130; cut(o, an, 3.4, 1.3); hurtAt(o, (h) => { E.pain(h, 10); E.say(h, 'cut by a spinning saw', 2); E.sever(h, 0.08); }); spark(o.x, o.y, [255, 210, 120], 6); }
      b.x = nx; b.y = ny; b.a += 22 * dt; }
  }, (c, q) => {
    const a = fade(q.age, q.dur, 0.3); c.globalAlpha = a;
    for (const b of q.b) { c.save(); c.translate(b.x, b.y); c.rotate(b.a); c.fillStyle = '#b8bec8'; c.beginPath(); for (let i = 0; i < 28; i++) { const an = i / 28 * TAU, rr = i % 2 ? 9 : 12; c.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } c.closePath(); c.fill(); c.strokeStyle = '#3a3f48'; c.lineWidth = 0.8; c.stroke(); c.fillStyle = '#3a3f48'; c.beginPath(); c.arc(0, 0, 2.5, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.moveTo(3, 0); c.lineTo(8, 0); c.stroke(); c.restore(); }
  });
  LIST.push({ id: 'sawring', n: 'Saw Orbit', icon: '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 3l1 2M21 12l-2 1M12 21l-1-2M3 12l2-1M18 6l-2 1M18 18l-1-2M6 18l2-1M6 6l1 2"/>', desc: 'Tap: three circular saws spiral in',
    hint: 'Tap. Three spinning saws orbit the spot and drift toward the nearest body part, cutting everything they cross.',
    cast(x, y) { const b = []; for (let i = 0; i < 3; i++) b.push({ x, y, a: R(0, 6) }); SAWO.push({ x, y, ph: 0, b, cd: new Map(), dur: 4.5 }); emitSound('slice', 0.6); } });

  // 29 Chain Lash: chains burst from the walls, shackle his limbs and haul them in opposite directions
  const CHN = mkFx((q, dt) => {
    for (const c of q.c) { const p = segPoint(c.o); c.x = p.x; c.y = p.y; const k = Math.min(1, q.age / 0.25);
      if (!c.hit) { c.hit = 1; c.o.nm = 'Chain Lash'; c.o.dx = c.side; c.o.dy = 0; c.o.e = 0; hurtAt(c.o, (h) => { E.bruise(h); E.pain(h, 10); E.say(h, 'shackled by chains', 3); }); spark(p.x, p.y, [220, 230, 255], 6); }
      inBody(c.o.bd, () => impulse(c.o.seg, 0.5, c.side, 0, 15 * dt * 60 * k)); }
  }, (c, q) => {
    const a = fade(q.age, q.dur, 0.3), sh = Math.min(1, q.age / 0.2); c.globalAlpha = a;
    for (const ch of q.c) { const wx = ch.side > 0 ? ROOM : -ROOM, x1 = wx + (ch.x - wx) * sh, y1 = ch.wy + (ch.y - ch.wy) * sh, n = Math.max(2, Math.round(Math.hypot(x1 - wx, y1 - ch.wy) / 7));
      c.fillStyle = '#2c3138'; c.fillRect(wx - (ch.side > 0 ? 0 : 6), ch.wy - 6, 6, 12);
      for (let i = 0; i <= n; i++) { const t = i / n, x = wx + (x1 - wx) * t, y = ch.wy + (y1 - ch.wy) * t + Math.sin(t * Math.PI) * 6 * (1 - sh * 0.8), an = Math.atan2(y1 - ch.wy, x1 - wx); c.save(); c.translate(x, y); c.rotate(an + (i % 2 ? Math.PI / 2 : 0)); c.strokeStyle = i % 2 ? '#9aa2ae' : '#6a727e'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(0, 0, 4, i % 2 ? 1.4 : 2.4, 0, 0, TAU); c.stroke(); c.restore(); }
      c.strokeStyle = '#8a929e'; c.lineWidth = 2.4; c.beginPath(); c.arc(ch.x, ch.y, 5, 0, TAU); c.stroke(); }
  });
  LIST.push({ id: 'chains', n: 'Chain Lash', icon: '<ellipse cx="7" cy="8" rx="4" ry="2.5" transform="rotate(-30 7 8)"/><ellipse cx="13" cy="12" rx="2.5" ry="4" transform="rotate(-30 13 12)"/><ellipse cx="18" cy="16" rx="4" ry="2.5" transform="rotate(-30 18 16)"/>', desc: 'Tap near him: chains shackle and haul his limbs',
    hint: 'Tap near him. Chains burst from both walls, shackle the nearest limbs and drag them apart.',
    cast(x, y) { const near = segsNear(x, y, 160); if (!near.length) return say('Chain Lash · tap near him', 'info'); const c = [], seen = new Set(); for (const o of near) { if (seen.has(o.seg)) continue; seen.add(o.seg); if (c.length >= 4) break; c.push({ o, side: c.length % 2 ? 1 : -1, wy: o.y + R(-18, 18), x: o.x, y: o.y }); } CHN.push({ c, dur: 3 }); emitSound('slice', 0.7); } });

  // 30 Meat Hooks: hooks drop from the ceiling, pierce him and hoist him off the floor
  const HOOK = mkFx((q, dt) => {
    for (const h of q.h) { const p = segPoint(h.o);
      if (!h.in) { const dy = p.y - h.y, dx = p.x - h.x, d = Math.hypot(dx, dy); h.x += dx / (d || 1) * Math.min(d, 900 * dt); h.y += dy / (d || 1) * Math.min(d, 900 * dt);
        if (d < 5) { h.in = 1; h.o.nm = 'Meat Hook'; h.o.dx = 0; h.o.dy = -1; h.o.e = 0; hurtAt(h.o, (g) => { E.punctures(g, 1); E.organs(g, 8); E.pain(g, 22); E.say(g, 'hooked and hoisted', 3); }); spark(p.x, p.y, [255, 80, 60], 8); } }
      else { h.x = p.x; h.y = p.y; if (q.age < q.dur - 0.6) inBody(h.o.bd, () => impulse(h.o.seg, 0.5, 0, -1, 8 * dt * 60)); } }
  }, (c, q) => {
    const a = fade(q.age, q.dur, 0.3); c.globalAlpha = a;
    for (const h of q.h) { c.strokeStyle = '#4a4f58'; c.lineWidth = 1.6; c.setLineDash([3, 2]); c.beginPath(); c.moveTo(h.x, TOP); c.lineTo(h.x, h.y - 7); c.stroke(); c.setLineDash([]);
      c.strokeStyle = '#b9bfca'; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(h.x, h.y - 8); c.lineTo(h.x, h.y - 2); c.bezierCurveTo(h.x, h.y + 7, h.x + 9, h.y + 7, h.x + 8, h.y - 1); c.lineTo(h.x + 6, h.y - 3); c.stroke(); c.strokeStyle = '#e9ecf2'; c.lineWidth = 0.7; c.stroke(); c.strokeStyle = '#4a4f58'; c.lineWidth = 1.2; c.beginPath(); c.arc(h.x, h.y - 10, 2, 0, TAU); c.stroke();
      if (h.in) { c.fillStyle = '#a01818'; c.beginPath(); c.arc(h.x + 8, h.y + 3 + (q.age * 30 % 9), 0.9, 0, TAU); c.fill(); } }
  });
  LIST.push({ id: 'hooks', n: 'Meat Hooks', icon: '<path d="M12 2v8M12 10c-4 0-4 8 0 8s5-4 3-7"/><path d="M5 22h14"/>', desc: 'Tap near him: hooks drop and hoist him',
    hint: 'Tap near him. Three hooks drop from the ceiling, pierce the nearest parts and haul them up off the floor.',
    cast(x, y) { const near = segsNear(x, y, 150), h = [], seen = new Set(); for (const o of near) { if (seen.has(o.seg)) continue; seen.add(o.seg); if (h.length >= 3) break; h.push({ o, x: o.x + R(-4, 4), y: TOP + 6 }); } if (!h.length) return say('Meat Hooks · tap near him', 'info'); HOOK.push({ h, dur: 3.6 }); emitSound('slice', 0.6); } });

  // @@END3
  // @@BATCH4
  // =====================================================================================
  //  POWERS (batch 4)
  // =====================================================================================
  // 31 Bear Traps: steel traps spring up on the floor and bite whatever touches them
  const BTRAP = mkFx((q, dt) => {
    for (const t of q.t) { if (t.o) { const p = segPoint(t.o); inBody(t.o.bd, () => impulse(t.o.seg, 0.5, (t.x - p.x) * 0.05, 1, 9 * dt * 60)); continue; }
      const o = segsNear(t.x, -4, 13)[0]; if (!o) continue; t.o = { bd: o.bd, seg: o.seg, t: o.t, x: o.x, y: o.y, nm: 'Bear Trap', dx: 0, dy: 0, e: 0 };
      hurtAt(t.o, (h) => { E.punctures(h, 2); E.bone(h, 45); E.pain(h, 35); E.vessels(h, 0.5); E.say(h, 'caught in a bear trap', 3); }); spark(t.x, -5, [255, 220, 160], 10); emitSound('slice', 0.8); }
  }, (c, q) => {
    const a = fade(q.age, q.dur, 0.4); c.globalAlpha = a;
    for (const t of q.t) { const open = t.o ? 0.25 : 1, x = t.x; c.fillStyle = '#6a707a'; c.fillRect(x - 11, -3, 22, 3); c.strokeStyle = '#2a2e35'; c.lineWidth = 0.8; c.strokeRect(x - 11, -3, 22, 3);
      for (const sd of [-1, 1]) { c.fillStyle = '#8a919c'; c.beginPath(); c.moveTo(x + sd * 11, -3); c.quadraticCurveTo(x + sd * 12, -22 * open - 3, x + sd * 1, -26 * open - 3); c.lineTo(x + sd * 0.5, -22 * open - 3); c.quadraticCurveTo(x + sd * 8, -18 * open - 3, x + sd * 8, -3); c.closePath(); c.fill(); c.stroke();
        c.fillStyle = '#dfe3ea'; for (let i = 0; i < 4; i++) { const f = (i + 0.7) / 4.4, tx = x + sd * (10 - 9 * f), ty = -3 - (20 * f) * open; c.beginPath(); c.moveTo(tx, ty); c.lineTo(tx - sd * 1.2 * (1 - open * 0.3), ty - 3.4 * (1 - open * 0.3)); c.lineTo(tx - sd * 2.6, ty + 1); c.fill(); } }
      c.strokeStyle = '#3a3f48'; c.lineWidth = 1; c.beginPath(); c.moveTo(x - 11, -1); c.quadraticCurveTo(x - 20, 6, x - 28, 1); c.stroke(); }
  });
  LIST.push({ id: 'beartraps', n: 'Bear Traps', icon: '<path d="M3 17h18M4 17c0-6 4-9 8-9s8 3 8 9M7 14l1.5-3M10 12l1-3M14 12l-1-3M17 14l-1.5-3"/>', desc: 'Tap the floor: bear traps snap shut on whatever steps in them',
    hint: 'Tap the floor. Three steel traps spring up there and bite anything that touches them, breaking bone and holding on.',
    cast(x) { BTRAP.push({ t: [-42, 0, 42].map((d) => ({ x: x + d, o: null })), dur: 6 }); emitSound('thud', 0.5); } });

  // 32 Puppet Strings: strings from the ceiling jerk his hands, feet and head in a dance
  const PUP = mkFx((q, dt) => {
    for (const m of q.m) { if (!m.o.seg || m.o.seg.gone) continue; const p = segPoint(m.o), ax = m.x0 + 34 * Math.sin(q.age * 3.2 + m.ph), ay = p.y - 40 - 24 * Math.cos(q.age * 4.1 + m.ph), dx = ax - p.x, dy = ay - p.y, d = Math.hypot(dx, dy) || 1; m.px = p.x; m.py = p.y; m.ax = ax;
      inBody(m.o.bd, () => impulse(m.o.seg, 0.5, dx / d, dy / d, 7 * dt * 60)); }
    if (q.age < 0.1) V.rise = Math.max(V.rise, 0.5);
  }, (c, q) => {
    const a = fade(q.age, q.dur, 0.4); c.globalAlpha = a; c.strokeStyle = 'rgba(240,225,190,.9)'; c.lineWidth = 0.7;
    const bx = q.m.reduce((s, m) => s + m.ax, 0) / q.m.length; c.fillStyle = '#7a5230'; c.fillRect(bx - 22, TOP + 4, 44, 4); c.fillRect(bx - 2, TOP, 4, 5);
    for (const m of q.m) { c.beginPath(); c.moveTo(bx + (m.x0 > bx ? 14 : -14) * 0 + clampv((m.ax - bx) * 0.3, -20, 20), TOP + 8); c.lineTo(m.px, m.py); c.stroke(); c.fillStyle = '#e8d7a8'; c.beginPath(); c.arc(m.px, m.py, 1.5, 0, TAU); c.fill(); }
  });
  LIST.push({ id: 'puppet', n: 'Puppet Strings', icon: '<path d="M4 3h16M7 3v8M12 3v14M17 3v8M6 12l2 3M10 17l2 3 2-3M16 12l-2 3"/>', desc: 'Tap him: strings make him dance',
    hint: 'Tap him. Strings drop from the ceiling and jerk his head, hands and feet into a macabre dance.',
    cast(x, y) { const o = nearest(x, y, 140); if (!o) return say('Puppet Strings · tap him', 'info'); const bd = o.bd, m = []; withBody(bd, () => { for (const sg of segs) { if (sg.gone || !sg.connected) continue; if (['head', 'hand', 'foot'].includes(sg.kind)) { const p = segPoint({ bd, seg: sg, t: 0.5 }); m.push({ o: { bd, seg: sg, t: 0.5 }, ph: m.length * 1.3, x0: p.x, ax: p.x, px: p.x, py: p.y }); } } }); if (!m.length) return; PUP.push({ m, dur: 5 }); emitSound('whoosh', 0.4); } });

  // 33 Bee Swarm: an angry swarm hunts him and stings
  const BEES = mkFx((q, dt) => {
    for (const b of q.b) { if (b.dead) continue; b.t += dt; const tg = nearest(b.x, b.y, 500); if (!tg) { b.y -= 30 * dt; continue; }
      const dx = tg.x - b.x, dy = tg.y - b.y, d = Math.hypot(dx, dy) || 1, sp = 200 + 60 * Math.sin(b.t * 9 + b.ph);
      b.x += dx / d * sp * dt + Math.sin(b.t * 25 + b.ph) * 70 * dt; b.y += dy / d * sp * dt + Math.cos(b.t * 23 + b.ph) * 70 * dt;
      if (d < 5) { b.dead = 1; tg.nm = 'Bee Swarm'; tg.dx = 0; tg.dy = 0; tg.e = 0; hurtAt(tg, (h) => { E.punctures(h, 1); E.bruise(h); E.pain(h, 5); E.say(h, 'stung by bees', 4); }); } }
    if (q.b.every((b) => b.dead)) q.dur = Math.min(q.dur, q.age + 0.4);
  }, (c, q) => {
    for (const b of q.b) { if (b.dead) continue; c.save(); c.translate(b.x, b.y); const w = Math.sin(b.t * 70) * 0.5 + 0.5; c.fillStyle = 'rgba(220,235,255,.65)'; c.beginPath(); c.ellipse(-0.5, -1.8, 1.2, 2.2 * (0.4 + w * 0.6), -0.5, 0, TAU); c.fill(); c.fillStyle = '#f2c230'; c.beginPath(); c.ellipse(0, 0, 2.6, 1.6, 0, 0, TAU); c.fill(); c.fillStyle = '#1a1408'; c.fillRect(-0.4, -1.5, 0.9, 3); c.fillRect(1.1, -1.4, 0.8, 2.8); c.beginPath(); c.arc(-2.4, 0, 1, 0, TAU); c.fill(); c.restore(); }
  });
  LIST.push({ id: 'bees', n: 'Bee Swarm', icon: '<ellipse cx="12" cy="14" rx="5" ry="4"/><path d="M10 11v6M14 11v6M9 8l-3-3M15 8l3-3M12 18v3"/>', desc: 'Tap: a swarm of bees hunts him',
    hint: 'Tap. Thirty-six angry bees burst out and hunt the nearest body, stinging and swelling him up.',
    cast(x, y) { const b = []; for (let i = 0; i < 36; i++) b.push({ x: x + R(-26, 26), y: y + R(-26, 26), t: R(0, 3), ph: R(0, 6), dead: 0 }); BEES.push({ b, dur: 7 }); emitSound('whoosh', 0.3); } });

  // 34 Sonic Scream: a shriek rolls out as rings, shaking bones and stunning the head
  const SCR = mkFx((q, dt) => {
    const r0 = q.r; q.r += 520 * dt;
    for (const o of segsNear(q.x, q.y, q.r + 12)) { if (o.d < r0 - 12 || q.done.has(o.seg)) continue; q.done.add(o.seg); const dx = o.x - q.x, dy = o.y - q.y, d = Math.hypot(dx, dy) || 1; o.nm = 'Sonic Scream'; o.dx = dx / d; o.dy = dy / d; o.e = 0;
      hurtAt(o, (h) => { E.pain(h, 12); E.vessels(h, 0.25); if (d < 90) E.bone(h, 30); if (h.seg.kind === 'head') { V.conc = Math.max(V.conc || 0, 70); E.nausea(h, 0.3); E.fear(h, 1); } E.say(h, 'shaken by a scream', 3); }); push(o, o.dx, o.dy - 0.15, 90 * Math.max(0.2, 1 - d / 260)); }
  }, (c, q) => {
    const a = Math.max(0, 1 - q.age / q.dur); c.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 5; k++) { const r = q.r - k * 18; if (r < 4) continue; c.strokeStyle = 'rgba(255,' + (200 - k * 25) + ',' + (120 + k * 20) + ',' + (0.7 - k * 0.12) * a + ')'; c.lineWidth = 3 - k * 0.4; c.beginPath(); c.arc(q.x, q.y, r, 0, TAU); c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,' + 0.5 * a + ')'; c.beginPath(); c.arc(q.x, q.y, 6 * a, 0, TAU); c.fill();
  });
  LIST.push({ id: 'scream', n: 'Sonic Scream', icon: '<path d="M7 9a4 4 0 0 1 0 6M11 6a8 8 0 0 1 0 12M15 3a12 12 0 0 1 0 18"/><circle cx="4" cy="12" r="1"/>', desc: 'Tap: a shriek rolls out in rings',
    hint: 'Tap. A shriek rolls outward in rings. It shakes bones, bursts small vessels and leaves his head ringing.',
    cast(x, y) { SCR.push({ x, y, r: 0, dur: 1.2, done: new Set() }); emitSound('boom', 0.5); shakeSet && shakeSet(0.5); } });

  // 35 Nightmare: shadow creatures crawl out of the dark and claw at him
  const NITE = mkFx((q, dt) => {
    V.fear = Math.max(V.fear, 0.9);
    for (const s of q.s) { if (s.dead) continue; s.t += dt; const tg = nearest(s.x, s.y, 700); if (!tg) continue; const dx = tg.x - s.x, dy = Math.min(-8, tg.y) - s.y, d = Math.hypot(dx, dy) || 1; s.f = dx > 0 ? 1 : -1;
      if (d > 14) { s.x += dx / d * 95 * dt; s.y += dy / d * 95 * dt * 0.4; if (s.y > -8) s.y = -8; } else { s.dead = 1; tg.nm = 'Nightmare'; tg.dx = s.f; tg.dy = 0; tg.e = 0; hurtAt(tg, (h) => { E.claw(h); E.fear(h, 1); E.say(h, 'raked by shadow claws', 3); }); spark(tg.x, tg.y, [150, 80, 220], 8); } }
  }, (c, q) => {
    const a = fade(q.age, q.dur, 0.6); c.fillStyle = 'rgba(8,0,18,' + 0.5 * a + ')'; roomRect(c);
    for (const s of q.s) { if (s.dead) continue; c.save(); c.translate(s.x, s.y); c.scale(s.f, 1); c.globalAlpha = a; const w = Math.sin(s.t * 6);
      const g = c.createRadialGradient(0, -8, 2, 0, -8, 22); g.addColorStop(0, 'rgba(60,20,100,.55)'); g.addColorStop(1, 'rgba(60,20,100,0)'); c.fillStyle = g; c.fillRect(-22, -30, 44, 44);
      c.fillStyle = '#07030d'; c.beginPath(); c.ellipse(0, -8, 7, 9, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(1, -19, 5, 5.5, 0, 0, TAU); c.fill();
      c.strokeStyle = '#07030d'; c.lineWidth = 2.2; c.lineCap = 'round'; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(0, -10); c.quadraticCurveTo(10 + k * 3, -10 + w * 3, 18 + w * 2, -4 + k * 5); c.stroke(); c.lineWidth = 0.9; for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(18 + w * 2, -4 + k * 5); c.lineTo(23 + w * 2, -4 + k * 5 + i * 2.5); c.stroke(); } c.lineWidth = 2.2; }
      c.fillStyle = '#fff'; c.beginPath(); c.ellipse(3, -20, 1.1, 1.6, 0, 0, TAU); c.ellipse(-1, -20, 1.1, 1.6, 0, 0, TAU); c.fill(); c.restore(); }
  });
  LIST.push({ id: 'nightmare', n: 'Nightmare', icon: '<path d="M4 20c0-8 3-12 8-12s8 4 8 12M9 12h.01M15 12h.01M8 4l2 2M16 4l-2 2"/>', desc: 'Tap: shadow creatures crawl out to claw him',
    hint: 'Tap. The room darkens and six shadow creatures crawl in from the corners. He is terrified, and they claw.',
    cast(x) { const s = []; for (let i = 0; i < 6; i++) s.push({ x: (i % 2 ? 1 : -1) * R(ROOM * 0.5, ROOM - 10), y: -8, t: R(0, 3), f: 1, dead: 0 }); NITE.push({ s, dur: 7 }); emitSound('whoosh', 0.5); } });

  // 36 Crows: a murder of crows dives in, pecks and flaps away
  const CROW = mkFx((q, dt) => {
    for (const b of q.b) { b.t += dt; if (b.t < b.delay) continue;
      if (b.st === 0) { b.st = 1; b.x = (Math.random() < 0.5 ? -1 : 1) * ROOM * 0.9; b.y = TOP + 15; const tg = nearest(0, -100, 400); b.tg = tg; }
      if (b.st === 1) { const tg = b.tg; if (!tg || !tg.seg || tg.seg.gone) { b.st = 3; continue; } const p = segPoint(tg), dx = p.x - b.x, dy = p.y - b.y, d = Math.hypot(dx, dy) || 1; b.f = dx > 0 ? 1 : -1; b.x += dx / d * 420 * dt; b.y += dy / d * 420 * dt;
        if (d < 6) { b.st = 2; b.pk = 0; tg.nm = 'Crows'; tg.dx = 0; tg.dy = 0; tg.e = 0; hurtAt(tg, (h) => { E.punctures(h, 2); E.pain(h, 9); E.say(h, 'pecked by crows', 3); }); puff(p.x, p.y, [30, 30, 40], 4, 90, 0.5, 1, 200); } }
      else if (b.st === 2) { b.pk += dt; b.y -= 120 * dt; if (b.pk > 0.35) b.st = 3; }
      else if (b.st === 3) { b.x += b.f * 260 * dt; b.y -= 220 * dt; } }
  }, (c, q) => {
    for (const b of q.b) { if (b.t < b.delay || b.st === 0) continue; if (b.y < TOP - 30) continue; c.save(); c.translate(b.x, b.y); c.scale(b.f, 1); const fl = Math.sin(b.t * 24);
      c.fillStyle = '#0c0c12'; c.beginPath(); c.ellipse(0, 0, 7, 3.6, -0.2, 0, TAU); c.fill(); c.beginPath(); c.arc(6.5, -2, 2.6, 0, TAU); c.fill(); c.fillStyle = '#3a3330'; c.beginPath(); c.moveTo(8.8, -2.6); c.lineTo(13, -1.2); c.lineTo(8.8, -0.6); c.fill();
      c.fillStyle = '#16161e'; c.beginPath(); c.moveTo(-1, -1); c.quadraticCurveTo(-4, -12 * fl - 2, -12, -9 * fl); c.quadraticCurveTo(-5, -2, 3, 0); c.fill(); c.beginPath(); c.moveTo(-7, 0); c.lineTo(-15, 2); c.lineTo(-8, 3); c.fill();
      c.fillStyle = '#ddd'; c.fillRect(7, -3.4, 0.8, 0.8); c.restore(); }
  });
  LIST.push({ id: 'crows', n: 'Crows', icon: '<path d="M3 14c3-1 5-4 7-6 2 1 3 2 5 2l5-1-3 3c-1 4-4 6-9 6l1-3z"/><path d="M19 9l2-1"/>', desc: 'Tap: crows dive in and peck at him',
    hint: 'Tap. Seven crows dive from the ceiling corners, peck the nearest part of him and flap away.',
    cast() { const b = []; for (let i = 0; i < 7; i++) b.push({ t: 0, delay: i * 0.28, st: 0, x: 0, y: 0, f: 1, tg: null }); CROW.push({ b, dur: 6 }); emitSound('whoosh', 0.4); } });

  // 37 Ice Wall: a glacier slab erupts from the floor and slams sideways into him
  const IWALL = mkFx((q, dt) => {
    if (q.age < 0.25) q.h = q.H * q.age / 0.25; else q.h = q.H;
    if (q.age > 0.35 && q.age < 1.0) { const x0 = q.x; q.x += q.dir * 420 * dt;
      for (const o of sweep(x0, -q.h / 2, q.x, -q.h / 2, 28)) { if (Math.abs(o.y) > q.h + 8) continue; o.nm = 'Ice Wall'; o.dx = q.dir; o.dy = 0; o.e = 0; push(o, q.dir, -0.2, 50 * dt * 60 * 0.5); if (!q.hit.has(o.seg)) { q.hit.add(o.seg); hurtAt(o, (h) => { h.e = 240; E.slam(h, 1); E.cold(h, 0.6); E.pain(h, 14); E.say(h, 'struck by a wall of ice', 3); }); } } }
    if (q.age > 1.0 && !q.shat) { q.shat = 1; puff(q.x, -q.h / 2, [200, 235, 255], 30, 220, 0.9, 1.6, 420); emitSound('crunch', 0.8); q.dur = q.age + 0.25; }
  }, (c, q) => {
    const a = q.shat ? Math.max(0, 1 - (q.age - 1.0) / 0.25) : 1, x = q.x, h = q.h, w = 15; c.globalAlpha = a;
    const g = c.createLinearGradient(x - w, 0, x + w, 0); g.addColorStop(0, 'rgba(150,210,255,.75)'); g.addColorStop(0.5, 'rgba(225,245,255,.9)'); g.addColorStop(1, 'rgba(110,175,235,.75)'); c.fillStyle = g;
    c.beginPath(); c.moveTo(x - w, 0); c.lineTo(x - w, -h * 0.85); c.lineTo(x - w * 0.4, -h); c.lineTo(x + w * 0.5, -h * 0.93); c.lineTo(x + w, -h * 0.8); c.lineTo(x + w, 0); c.closePath(); c.fill(); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1; c.stroke();
    c.beginPath(); c.moveTo(x - w * 0.3, 0); c.lineTo(x - w * 0.1, -h * 0.5); c.lineTo(x + w * 0.4, -h * 0.7); c.moveTo(x + w * 0.2, -h * 0.2); c.lineTo(x - w * 0.6, -h * 0.4); c.strokeStyle = 'rgba(255,255,255,.5)'; c.stroke();
    c.fillStyle = 'rgba(210,240,255,.3)'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(x - q.dir * (i * 7 + 8), -R(2, 12) - i, 5 + i, 0, TAU); c.fill(); }
  });
  LIST.push({ id: 'icewall', n: 'Ice Wall', icon: '<path d="M7 21V6l3-3 4 2 3 3v13M7 12l5 2M12 8l5 3"/>', desc: 'Tap: a glacier slab slams into him',
    hint: 'Tap beside him. A slab of ice erupts from the floor and slams sideways through him, then shatters.',
    cast(x) { const dir = x > 0 ? -1 : 1; IWALL.push({ x: x, dir, h: 0, H: 120, hit: new Set(), dur: 1.5 }); emitSound('crunch', 0.8); } });

  // 38 Web Trap: a spider web pins him in place and the spider comes to bite
  const WEB = mkFx((q, dt) => {
    for (const s of q.pins) { if (!s.o.seg || s.o.seg.gone) continue; const p = segPoint(s.o), dx = s.ax - p.x, dy = s.ay - p.y, d = Math.hypot(dx, dy); s.px = p.x; s.py = p.y; if (d > 2) inBody(s.o.bd, () => impulse(s.o.seg, 0.5, dx / d, dy / d, Math.min(14, d * 0.6) * dt * 60)); }
    const sp = q.sp, tg = q.pins[0]; if (tg && !q.bit) { const dx = tg.px - sp.x, dy = tg.py - sp.y, d = Math.hypot(dx, dy) || 1; sp.x += dx / d * Math.min(d, 55 * dt); sp.y += dy / d * Math.min(d, 55 * dt); sp.f = dx > 0 ? 1 : -1;
      if (d < 4 && q.age > 1.5) { q.bit = 1; tg.o.nm = 'Web Trap'; tg.o.dx = 0; tg.o.dy = 0; tg.o.e = 0; hurtAt(tg.o, (h) => { E.punctures(h, 2); E.infect(h, 0.8); E.fever(h, 1.5); E.pain(h, 16); E.say(h, 'bitten by the spider, venom burns', 3); }); } }
    if (q.bit) { sp.y -= 20 * dt; }
  }, (c, q) => {
    const a = fade(q.age, q.dur, 0.5); c.globalAlpha = a; c.strokeStyle = 'rgba(240,244,255,.8)'; c.lineWidth = 0.7;
    for (let i = 0; i < 12; i++) { const an = i / 12 * TAU; c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(q.x + Math.cos(an) * 104, q.y + Math.sin(an) * 104); c.stroke(); }
    for (let r = 1; r <= 5; r++) { c.beginPath(); for (let i = 0; i <= 12; i++) { const an = i / 12 * TAU, rr = r * 20 - Math.sin(i * 2) * 3; const x = q.x + Math.cos(an) * rr, y = q.y + Math.sin(an) * rr + 2; i ? c.quadraticCurveTo(q.x + Math.cos(an - 0.26) * rr * 0.93, q.y + Math.sin(an - 0.26) * rr * 0.93 + 3, x, y) : c.moveTo(x, y); } c.stroke(); }
    c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 1; for (const s of q.pins) { c.beginPath(); c.moveTo(s.ax, s.ay); c.lineTo(s.px, s.py); c.stroke(); }
    const sp = q.sp; c.save(); c.translate(sp.x, sp.y); c.fillStyle = '#120d0a'; c.beginPath(); c.ellipse(0, 0, 4, 3.2, 0, 0, TAU); c.fill(); c.beginPath(); c.arc(4.4 * sp.f, -0.4, 2, 0, TAU); c.fill(); c.strokeStyle = '#120d0a'; c.lineWidth = 0.9; for (let i = 0; i < 4; i++) for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * 1.5, 0); c.lineTo(sd * 6, -3 + i * 2.2 + Math.sin(q.age * 10 + i) * 0.8); c.lineTo(sd * 8, 3 + i * 1.5); c.stroke(); } c.fillStyle = '#d22'; c.fillRect(-0.8, -0.8, 1.6, 1.6); c.restore();
  });
  LIST.push({ id: 'webtrap', n: 'Web Trap', icon: '<path d="M12 12 12 2M12 12l8-8M12 12h10M12 12l8 8M12 12v10M12 12l-8 8M12 12H2M12 12 4 4"/><path d="M7 7q5 1 10 0M5 12q7 2 14 0"/>', desc: 'Tap near him: a web pins him, the spider bites',
    hint: 'Tap near him. A great web catches his limbs and holds them. A spider scuttles over and bites, venom and all.',
    cast(x, y) { const near = segsNear(x, y, 120), pins = [], seen = new Set(); for (const o of near) { if (seen.has(o.seg)) continue; seen.add(o.seg); if (pins.length >= 5) break; pins.push({ o: { bd: o.bd, seg: o.seg, t: o.t }, ax: o.x, ay: o.y, px: o.x, py: o.y }); } if (!pins.length) return say('Web Trap · tap near him', 'info'); WEB.push({ x, y, pins, sp: { x: x + 90, y: y - 90, f: -1 }, bit: 0, dur: 6 }); emitSound('whoosh', 0.4); } });

  // 39 Fire Whip: three whip-cracks of flame lash across him
  const FWHIP = mkFx((q, dt) => {
    if (!q.done) { q.done = 1; for (const o of sweep(q.ax, q.ay, q.bx, q.by, 8)) { o.nm = 'Fire Whip'; o.dx = Math.sign(q.bx - q.ax); o.dy = 0.2; o.e = 0; cut(o, Math.atan2(q.by - q.ay, q.bx - q.ax), 3.2, 1); hurtAt(o, (h) => { E.ignite(h, 0.7); E.pain(h, 14); E.say(h, 'lashed by a whip of fire', 3); }); push(o, o.dx, -0.2, 45); spark(o.x, o.y, [255, 150, 50], 10); } emitSound('slice', 0.7); }
  }, (c, q) => {
    const t = Math.min(1, q.age / 0.12), a = Math.max(0, 1 - q.age / q.dur); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
    const pts = []; for (let i = 0; i <= 24; i++) { const f = i / 24, ex = q.ax + (q.bx - q.ax) * f * t, ey = q.ay + (q.by - q.ay) * f * t + Math.sin(f * Math.PI) * 26 * (1 - t) * q.bend + Math.sin(f * 14 + q.age * 40) * 2 * (1 - t); pts.push([ex, ey]); }
    for (const [w, col] of [[7, 'rgba(255,60,0,.25)'], [3.6, 'rgba(255,140,30,.7)'], [1.4, 'rgba(255,250,200,.95)']]) { c.strokeStyle = col.replace(/[\d.]+\)$/, (m) => parseFloat(m) * a + ')'); c.lineWidth = w; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke(); }
    const e = pts[pts.length - 1]; c.fillStyle = 'rgba(255,255,220,' + a + ')'; c.beginPath(); c.arc(e[0], e[1], 3 + (1 - t) * 3, 0, TAU); c.fill();
  });
  LIST.push({ id: 'firewhip', n: 'Fire Whip', icon: '<path d="M3 20c6-1 8-7 10-11 1-2 3-3 5-2M18 7l3-3M16 4l1 3M21 8l-3 0"/>', desc: 'Tap: three lashes of a flaming whip',
    hint: 'Tap where it should crack. A whip of fire lashes in from the nearest wall three times, cutting and setting him alight.',
    cast(x, y) { const dir = x > 0 ? 1 : -1; for (let i = 0; i < 3; i++) later(i * 0.28, () => { const yy = y + (i - 1) * 22; FWHIP.push({ ax: dir * ROOM, ay: yy - 50, bx: x - dir * 60, by: yy + 6, bend: i % 2 ? -1 : 1, dur: 0.45 }); }); } });

  // 40 Bloom: flowers sprout from his wounds and drink his blood
  const BLOOM = mkFx((q, dt) => {
    q.tk -= dt; if (q.tk > 0) return; q.tk = 0.5; let n = 0;
    allSegs((bd, sg) => { for (const w of sg.wounds || []) { if (!(w.bleed > 0) || q.f.length >= 28) continue; if (q.seen.has(w)) { w.bleed = Math.min(6, w.bleed * 1.2 + 0.03); continue; } q.seen.add(w); const wc = woundCenter(w); q.f.push({ bd, seg: sg, s: wc.s, w: wc.w, t0: q.age, col: ['#ff5aa8', '#ff8a3a', '#ffd23a', '#b46aff', '#fff'][q.f.length % 5], len: R(7, 12) }); n++; } });
    if (n && !q.said) { q.said = 1; say('Bloom · flowers sprout from his wounds', 'bad'); }
    const t = q.f[Math.floor(Math.random() * q.f.length)]; if (t) { const o = { bd: t.bd, seg: t.seg, x: 0, y: 0, nm: 'Bloom', dx: 0, dy: 0, e: 0 }; const p = withBody(t.bd, () => toWorld(t.seg, t.s, t.w)); o.x = p.x; o.y = p.y; hurtAt(o, (h) => { E.pain(h, 3); }); }
  }, (c, q) => {
    const a = fade(q.age, q.dur, 0.6);
    for (const f of q.f) { if (!f.seg || f.seg.gone) continue; const k = clampv((q.age - f.t0) / 0.9, 0, 1), P0 = withBody(f.bd, () => toWorld(f.seg, f.s, f.w)), P1 = withBody(f.bd, () => toWorld(f.seg, f.s, f.w + (f.w >= 0 ? 6 : -6))); if (!isFinite(P0.x + P1.x)) continue;
      let ox = P1.x - P0.x, oy = P1.y - P0.y; const l = Math.hypot(ox, oy) || 1; ox /= l; oy /= l; const L = f.len * k, hx = P0.x + ox * L, hy = P0.y + oy * L; c.globalAlpha = a;
      c.strokeStyle = '#2f8a3a'; c.lineWidth = 1.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(P0.x, P0.y); c.quadraticCurveTo(P0.x + ox * L * 0.5 - oy * 2, P0.y + oy * L * 0.5 + ox * 2, hx, hy); c.stroke();
      if (k > 0.35) { const o = (k - 0.35) / 0.65, pr = 1.4 + 2.6 * o; c.fillStyle = f.col; for (let i = 0; i < 6; i++) { const an = i / 6 * TAU + 0.3; c.beginPath(); c.ellipse(hx + Math.cos(an) * pr * 0.8, hy + Math.sin(an) * pr * 0.8, pr * 0.7, pr * 0.45, an, 0, TAU); c.fill(); } c.fillStyle = '#ffe36a'; c.beginPath(); c.arc(hx, hy, pr * 0.4, 0, TAU); c.fill(); }
      c.fillStyle = 'rgba(200,20,30,.6)'; c.beginPath(); c.arc(P0.x, P0.y, 1.2, 0, TAU); c.fill(); }
  });
  LIST.push({ id: 'bloom', n: 'Bloom', icon: '<circle cx="12" cy="9" r="2"/><path d="M12 7c-1-3 1-5 0-5s-2 2 0 5zM14 9c3-1 5 1 4 1s-3-1-4-1zM10 9C7 8 5 10 6 10s3-1 4-1zM12 11c-1 3 1 5 0 5M12 14v8M12 18c3 0 4-2 4-3-3 0-4 1-4 3z"/>', desc: 'Tap: flowers sprout from his wounds',
    hint: 'Tap. Every bleeding wound sprouts a flower. The roots drink: the bleeding gets worse the longer they grow.',
    cast() { BLOOM.push({ f: [], seen: new Set(), tk: 0, dur: 9 }); emitSound('whoosh', 0.3); } });

  // @@END4
  let canonShared=null,environmentCast=null,feedbackCast=null,secondaryCast=null;
  if (typeof window.BL_INSTALL_POWERS2 === 'function') {
    // Pack 2 applies bounded velocity to the actual Verlet rig. Keep the subject at its
    // simulated position; spread a hit through the skeleton without teleporting it.
    const react = (o, dx, dy, speed, mode) => inBody(o.bd, () => {
      if (o.seg.gone) return;
      const dt = clampv(hPrev || 1/360, 1/800, 1/90), v = clampv(speed, 0, 310);
      const points = new Map();
      const weight = (seg, k) => {
        if (!seg || seg.gone) return;
        for (const n of [seg.a, seg.b]) points.set(n, Math.max(points.get(n) || 0, k));
      };
      weight(o.seg, 1);
      const heavy = ['push','slide','lift','drop','spin','pull','drag'].includes(mode);
      if (o.seg.connected && heavy) for (const sg of segs) {
        if (!sg.connected) continue;
        weight(sg, sg.kind === 'chest' || sg.kind === 'abd' ? .83 : .56);
      }
      for (const [n,k] of points) {
        const p = P[n]; if (!p) continue;
        const vx0 = (p.x-p.px)/dt, vy0 = (p.y-p.py)/dt;
        const glide = mode==='drag' ? .48 : mode==='pull' ? .72 : 1;
        const vx = clampv(vx0*glide + dx*v*k, -440, 440);
        const vy = clampv(vy0*(mode==='drag'?.68:1) + dy*v*k, -440, 440);
        p.px = p.x - vx*dt; p.py = p.y - vy*dt;
      }
      if (o.seg.connected && (mode==='drop'||mode==='lift'||mode==='spin'||mode==='pull'&&v>=48||mode==='push'&&v>=135||mode==='slide'&&v>=130)) {
        V.rise = 0;
        V.riseCD = Math.max(V.riseCD || 0, T + (mode==='drop'?1.3:mode==='pull'?.70:.9));

      }
    });
    const locate = o => inBody(o.bd, () => {
      if (!segs.includes(o.seg) || o.seg.gone || o.bd.caged) return null;
      const a=P[o.seg.a], b=P[o.seg.b],t=clampv(Number.isFinite(o.t)?o.t:.5,0,1);
      if(!a||!b)return null;
      return {...o, x:a.x+(b.x-a.x)*t, y:a.y+(b.y-a.y)*t};
    });
    const relieve = (o, amount) => inBody(o.bd, () => {
      V.pain=Math.max(0,(V.pain||0)-amount);
      V.fear=Math.max(0,(V.fear||0)-0.24);
    });
    const nativeProfile=key=>key==='fiction_hole'?{holdMode:'vortex'}:window.BL_SIGNATURES?.nativeProfiles?.[key]||{};
    const SIGFX=mkFx((q,dt)=>{
      if(dt<=0)return;
      return inBody(q.o.bd,()=>{
        if(!segs.includes(q.o.seg)||q.o.seg.gone||!q.o.seg.connected||q.o.bd.caged||V.dead||OPT.god)return true;
        if(q.age>=q.dur)return true;
        if(q.domain){const d=q.domain,p=locate(q.o);if(d.cancelled||d.age>=d.dur||!p||Math.hypot(p.x-d.x,p.y-d.y)>d.r)return true;}
        if(q.kind==='reaction')return;
        if(q.kind==='finisher')return window.BL_SIGNATURES.executeFinisher(q,locate,signatureDamage);
        if(q.kind==='frostbite'){
          if(q.age<q.next)return;
          q.next+=2.5;
          const s=q.o.seg,sp=clampv(q.sp,0,s.len),level=Math.min(3,Math.floor(q.age/3.5));
          hurt(s,sp,0,(1.4+level*1.6)*(q.coldGain||1));
          if(level>q.level){q.level=level;addWound(s,{type:'bruise',s:sp,w:0,r:1.8+level*.9,ang:.2,z:zOf(s),abr:0});}
          return;
        }
        if(q.kind==='drenched'){
          if(q.age<q.next)return;
          q.next+=.22;
          const slip=nativeProfile(q.key).slip||1.08;
          V.rise=Math.min(V.rise||0,.40);V.riseCD=Math.max(V.riseCD||0,T+.25);
          for(const l of segs)if(l.connected&&!l.gone&&l.kind==='foot')for(const i of [l.a,l.b]){
            const p=P[i];if(p&&p.y>-9)p.px=p.x+(p.px-p.x)*slip;
          }
          return;
        }
        if(q.kind==='hold'||q.kind==='slow'){
          if(q.kind==='hold'){
            const mode=q.holdMode||'stasis';
            if(mode==='vortex'){
              // Channel restraint follows the singularity, not a frozen pose. Move by bounded velocity, never teleport.
              const h=clampv(dt,0,.05),aim=locate(q.o);if(!aim)return true;
              const dx=q.cx-aim.x,dy=q.cy-aim.y,len=Math.hypot(dx,dy)||1,speed=Math.min(72,len*2.2);
              for(const p of P){if(p.gone)continue;p.px=p.x-(p.x-p.px)*.14-dx/len*speed*h;p.py=p.y-(p.y-p.py)*.14-dy/len*speed*h;}
              for(const l of segs)if(l.connected&&!l.gone)motorSignature.set(l,Math.max(motorSignature.get(l)||0,T+.06));
              V.riseCD=Math.max(V.riseCD||0,T+.10);return;
            }
            // Commands and name bindings stop motion in place, rather than teleporting the body back after external movement.
            if(mode==='command'||mode==='name'){
              for(const p of P){p.px=p.x;p.py=p.y;}
              for(const l of segs)if(l.connected&&!l.gone)motorSignature.set(l,Math.max(motorSignature.get(l)||0,T+.06));
              if(mode==='name')V.rise=Math.min(V.rise||0,.1);
            }else for(let i=0;i<q.pose.length&&i<P.length;i++){
              const b=q.pose[i],p=P[i];p.x=p.px=b[0];p.y=p.py=b[1];
            }
            V.riseCD=Math.max(V.riseCD||0,T+.10);
          }else for(const p of P){const drag=nativeProfile(q.key).coldMotor||.62;p.px=p.x+(p.px-p.x)*drag;p.py=p.y+(p.py-p.y)*drag;}
          return;
        }
        if(q.kind==='timeEcho'){
          const [period,still,low,high]=nativeProfile(q.key).echo||[.95,.35,.13,.78];
          const freeze=q.age%period<still, k=freeze?low:high;
          for(const p of P){p.px=p.x+(p.px-p.x)*k;p.py=p.y+(p.py-p.y)*k;}
          return;
        }
        if(q.kind==='threadBind'||q.kind==='metalClamp'){
          if(q.age<q.next)return;
          q.next+=.14;
          const left=q.dur-q.age;
          if(left<=0)return true;
          const s=q.o.seg;
          for(const into of [s.a,s.b]){
            const p=P[into],dt=clampv(hPrev||1/360,1/800,1/90);
            let dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy)||1;
            const [rest,gain,cap]=nativeProfile(q.key).bind||(q.kind==='metalClamp'?[13,1.6,53]:[18,1.32,38]);
            const strain=clampv((d-rest)*gain,0,cap);
            if(d<88){p.px=p.x+(p.px-p.x)*.76-dx/d*dt*strain;p.py=p.y+(p.py-p.y)*.79-dy/d*dt*strain;}
          }
          return;
        }
        if(q.age<q.next)return;
        if(['airSlam','release','rebound'].includes(q.kind)){
          const target=locate(q.o);if(!target)return true;
          if(q.kind==='airSlam'){react(target,q.dir*.24,1,nativeProfile(q.key).slam?.[1]||158,'drop');signatureBruise(target,q.n,.76);}
          if(q.kind==='release')react(target,q.dir,-.24,Math.max(147,q.n),'push');
          if(q.kind==='rebound')react(target,-q.dir,-.19,q.n*(nativeProfile(q.key).return?.[1]||.94),'spin');
          feedbackCast?.(q.key,target,target);return true;
        }
        if(q.kind==='scorch'){
          const s=q.o.seg;
          burnHit(s,clampv(q.sp??(q.o.t??.5)*s.len,0,s.len),0,q.n,zOf(s),false);
        }else {
          const target=locate(q.o);if(!target)return true;
          signatureBruise(target,q.n,q.kind==='beat'?.64:.44,q.tick);
          if(q.kind==='beat'||q.kind==='barrage'){react(target,q.dir||1,-.06,Math.min(46,q.n*1.6),'push');feedbackCast?.(q.key,target,target);}
        }
        q.tick++;
        q.next+=q.beats?.[q.tick]??q.interval;
        if(q.tick>=q.count)return true;
      });
    },(c,q)=>{
      if(!['frostbite','drenched','reaction'].includes(q.kind)||q.age>=q.dur)return;
      const p=locate(q.o);if(!p)return;
      if(q.kind==='reaction'){window.BL_SIGNATURES?.drawReaction(c,q.reaction,p.x,p.y,q.age,q.dur);return;}
      const u=Math.min(1,q.age/10.5),a=clampv((q.dur-q.age)*2,0,1);
      c.save();c.globalAlpha=.75*a;
      if(q.kind==='frostbite'){
        c.fillStyle=u>.65?'#384861':'#87bbd1';c.beginPath();c.ellipse(p.x,p.y,3.5+u*4,2.2+u*2.3,0,0,TAU);c.fill();
        c.strokeStyle='#d9fbff';c.lineWidth=.8;
        for(let i=0;i<5;i++){const g=i*TAU/5;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x+Math.cos(g)*7,p.y+Math.sin(g)*6);c.stroke();}
      }else{c.fillStyle='#a5e5ef';for(let i=0;i<5;i++){const v=(q.age*1.2+i*.2)%1;c.beginPath();c.ellipse(p.x+(i-2)*3,Math.min(0,p.y+v*16),.8,1.8,0,0,TAU);c.fill();}}
      c.restore();
    });
    const motorSignature=new WeakMap(), secondaryMotor=new WeakMap(), sigMuscleBase=muscleBase;
    muscleBase=function signaturesMuscles(j){
      const base=sigMuscleBase.apply(this,arguments),a=motorSignature.get(segs[j.p]),b=motorSignature.get(segs[j.c]);
      if(Math.max(a||0,b||0)>T)return base*.11;
      const x=secondaryMotor.get(segs[j.p]),y=secondaryMotor.get(segs[j.c]);
      return base*Math.min(x&&x.until>T?x.scale:1,y&&y.until>T?y.scale:1);
    };
    const sigAlive=o=>segs.includes(o.seg)&&!o.seg.gone&&!o.bd.caged&&o.seg.connected&&!V.dead&&!OPT.god;
    const sigPose=o=>inBody(o.bd,()=>sigAlive(o)?P.map(p=>[p.x,p.y]):null);
    const limitRecord=q=>window.BL_SIGNATURES.enqueueStatus(SIGFX,q,64);
    function controlRecord(o,kind,dur,k,extra={}){
      const key=k.key,whole=['hold','slow','timeEcho','release'].includes(kind);
      const active=SIGFX.find(q=>q.kind===kind&&q.key===key&&q.o.bd===o.bd&&q.age<q.dur&&(whole||q.o.seg===o.seg)&&q.domain===k.domain);
      if(active)return window.BL_SIGNATURES.refreshControl(active,o,dur,extra);
      return limitRecord({o,kind,dur,key,domain:k.domain,...extra});
    }
    function element(o,mode){
      const r=window.BL_SIGNATURES?.elementReaction(SIGFX,o,mode)||{kind:null,gain:1};
      if(r.kind&&!SIGFX.some(q=>q.kind==='reaction'&&q.reaction===r.kind&&q.o.bd===o.bd&&q.age<q.dur)){
        limitRecord({o,kind:'reaction',reaction:r.kind,dur:r.kind==='conduct'?.72:1.4});
        say(({conduct:'Element reaction · charged water',rime:'Element reaction · flash rime',steam:'Element reaction · steam',thaw:'Element reaction · local thaw'})[r.kind],'info');
      }
      return r;
    }
    function signatureBruise(o,n,size,tick=0){
      const s=o.seg,l=toLocal(s,o.x,o.y),sp=clampv(l.s+(tick%3-1)*2,0,s.len);
      addWound(s,{type:'bruise',s:sp,w:clampv(l.w,-s.ra,s.ra),r:Math.min(7,1.4+n*.09),ang:.27+tick*.73,z:zOf(s),abr:size>.6?1:0});
      hurt(s,sp,0,n*size);
    }
    function signatureDamage(o,mode,n,k){
      return inBody(o.bd,()=>{
        if(!sigAlive(o))return false;
        const liveTarget=locate(o);if(!liveTarget)return false;o=liveTarget;
        const deferred=window.BL_SIGNATURES.planFinisher(o,mode,n,k);
        if(deferred&&limitRecord(deferred))return true;
        const s=o.seg,l=toLocal(s,o.x,o.y),sp=clampv(l.s,0,s.len),w=clampv(l.w,-s.ra,s.ra);
        const dir=k.dir||1,profile=nativeProfile(k.key);
        if(mode==='out'){
          const dx=o.x-k.x,dy=o.y-k.y,len=Math.hypot(dx,dy);
          react(o,len>2?dx/len:dir,len>2?dy/len:-.23,n,'push');
        }else if(mode==='pierce'){
          addWound(s,{type:'hole',s:sp,w,r:.8,len:3,bleed:.72,ds:0,dw:1,z:zOf(s)});
          hurt(s,sp,w,n);
        }else if(mode==='bruise'||mode==='crush'||mode==='detonate'){
          signatureBruise(o,n,mode==='crush'?.82:.61);
          if(mode==='crush'||mode==='detonate')react(o,mode==='crush'?dir*.12:dir,mode==='crush'?1:-.29,Math.min(241,n*(mode==='crush'?5.8:5.0)),mode==='crush'?'drop':'push');
        }else if(mode==='slice'||mode==='crosscut'){
          cut(o,.62,n,.48+n*.08);
          if(mode==='crosscut')cut(o,-.70,n*.84,.39+n*.06);
          hurt(s,sp,w,8+n*.55);
        }else if(mode==='burn'||mode==='scorch'){
          element(o,'heat');
          burnHit(s,sp,w,n,zOf(s),false);
          if(mode==='scorch'){
            const [next,interval,count,scale]=profile.heat||[.31,.32,4,.62];
            limitRecord({o,sp,key:k.key,kind:mode,n:n*scale,next,interval,count,dur:next+interval*(count-1)+.16});
          }
        }else if(mode==='barrage'||mode==='beat'){
          const count=mode==='beat'?3:k.key==='eight_gates'?8:k.key==='shadow_relay'||k.key==='kitchen_comet'?3:6;
          signatureBruise(o,n*.40,.68);
          const beats=profile.beats;limitRecord({o,key:k.key,dir,kind:mode,n:n/(mode==='beat'?2.3:3.6),count:count-1,next:beats?.[0]??.09,beats,interval:mode==='beat'?.18:.085,dur:1.40});
          react(o,k.key==='eight_gates'?.17:dir,-.32,n*2.3,'push');
        }else if(mode==='frostbite'||mode==='drenched'){
          const active=SIGFX.find(q=>q.kind===mode&&q.o.bd===o.bd&&q.age<q.dur&&(mode==='drenched'||q.o.seg===s));
          const coldGain=mode==='frostbite'?(k.wetCold??element(o,'cold').gain):1;
          if(active){
            active.dur=Math.max(active.dur,active.age+n);
            if(mode==='frostbite')active.coldGain=Math.max(active.coldGain||1,coldGain);
          }else limitRecord({o,key:k.key,kind:mode,sp,dur:n,next:mode==='frostbite'?2.5:.22,level:0,coldGain});
        }else if(mode==='lock'||mode==='freeze'){
          const isArm=['uarm','farm','hand'].includes(s.kind),isLeg=['thigh','shin','foot'].includes(s.kind);
          for(const sg of segs){
            const same=s===sg || sg.side===s.side&&(isArm&&['uarm','farm','hand'].includes(sg.kind)||isLeg&&['thigh','shin','foot'].includes(sg.kind));
            if(same&&sg.connected)motorSignature.set(sg,Math.max(motorSignature.get(sg)||0,T+n));
          }
          if(mode==='freeze')controlRecord(o,'slow',n,k);
        }else if(mode==='break'){
          const bone=s.bones.find(b=>b.limb&&!b.minor&&!b.broken&&b.pts)
            || (['head','chest','abd','neck'].includes(s.kind)?null:s.bones.find(b=>!b.minor&&!b.broken&&b.pts));
          if(bone){
            const xs=bone.pts.map(a=>a[0]),lo=Math.min(...xs),hi=Math.max(...xs);
            hitBone(bone,Math.max(110,bone.hp+1),[],{s:clampv(sp,lo+.2*(hi-lo),hi-.2*(hi-lo)),w:0,z:zOf(s)});
          }else signatureBruise(o,23,.67);
        }else if(mode==='hold'||mode==='slow'){
          const record=controlRecord(o,mode,n,k,{holdMode:profile.holdMode,cx:k.x,cy:k.y,pose:mode==='hold'&&profile.holdMode!=='vortex'?P.map(p=>[p.x,p.y]):null});
          if(!record)return false;k.hold=n;
        }else if(mode==='release'){
          if(k.hold)controlRecord(o,mode,k.hold+.12,k,{n,dir:k.key==='force_brake'?-dir:dir,next:k.hold+.04});
          else react(o,dir,-.22,n,'push');
        }else if(mode==='lift'){
          react(o,dir*.21,-1,n,'lift');
        }else if(mode==='pull'){
          const d=Math.hypot(k.x-o.x,k.y-o.y);
          react(o,d>6?(k.x-o.x)/d:-dir,d>6?(k.y-o.y)/d:-.22,n,'pull');
        }else if(mode==='rebound'){
          react(o,dir,-.20,n,'spin');
          const next=profile.return?.[0]??.24;limitRecord({o,key:k.key,kind:mode,n,dir,next,dur:next+.10});
        }else if(mode==='reverse'){
          for(const p of P){p.px=p.x+(p.x-p.px)*n;p.py=p.y+(p.y-p.py)*n;}
          react(o,-dir,-.20,82,'push');
        }else if(mode==='rewind'||mode==='blink'){
          const a=P[s.a], b=P[s.b], tx=(a.x+b.x)*.5;
          const delta=clampv((mode==='blink'?k.x+dir*n*.68:tx-dir*(18+18*n))-tx,-122,122);
          const minX=Math.min(...P.map(p=>p.x)),maxX=Math.max(...P.map(p=>p.x));
          const move=clampv(delta,-ROOM+14-minX,ROOM-14-maxX);
          if(mode==='rewind'&&k.sigPose&&k.aim&&k.aim.bd===o.bd&&k.sigPose.length===P.length){
            const standingStill=Math.hypot(k.sigPose[s.a][0]-a.x,k.sigPose[s.a][1]-a.y)<6;
            const kickback=standingStill?clampv(dir*-18,-ROOM+14-minX,ROOM-14-maxX):0;
            for(let i=0;i<P.length;i++){const p=P[i],pre=k.sigPose[i],dx=clampv(pre[0]-p.x,-48,48),dy=clampv(pre[1]-p.y,-37,37);
              p.x=p.px=p.x+dx+kickback;p.y=p.py=Math.min(0,p.y+dy);}
            react(o,-dir,-.12,64,'push');
          }else{
            const dy=mode==='blink'&&profile.transportLift?Math.min(0,Math.max(TOP+3-Math.min(...P.map(p=>p.y)),-profile.transportLift)):0;
            for(const p of P){p.x+=move;p.px+=move;p.y+=dy;p.py+=dy;}
          }
        }else if(mode==='cauterize'){
          for(const open of s.wounds||[])if(open.type==='cut'&&open.bleed>0&&open.bleed<1.05)open.bleed*=n;
        }else if(mode==='shardWounds'){
          for(let i=-1;i<=1;i++){
            const t=clampv(sp+i*2.7,0,s.len),rad=(.23+n*.11)*(1-Math.abs(i)*.19);
            addWound(s,{type:'hole',s:t,w:i*.81,r:rad,len:n*.57,bleed:.32,ds:i*.34,dw:1,z:zOf(s)});
            if(i!==0)cut({...o,y:o.y+i*2},i*.72,n*.47,.42);
          }
          hurt(s,sp,w,14);
        }else if(mode==='metalClamp'||mode==='threadBind'){
          const isArm=['uarm','farm','hand'].includes(s.kind),isLeg=['thigh','shin','foot'].includes(s.kind);
          for(const sg of segs){
            const match=sg===s||sg.side===s.side&&(isArm&&['uarm','farm','hand'].includes(sg.kind)||isLeg&&['thigh','shin','foot'].includes(sg.kind));
            if(match&&sg.connected)motorSignature.set(sg,Math.max(motorSignature.get(sg)||0,T+n));
          }
          controlRecord(o,mode,n,k,{x:k.x,y:k.y,next:.13});
        }else if(mode==='timeEcho'){
          controlRecord(o,mode,n,k);
        }else if(mode==='airSlam'){
          react(o,dir*.76,-.77,172,'lift');
          const next=profile.slam?.[0]??.52;limitRecord({o,key:k.key,kind:mode,n,dir,next,dur:next+.10});
        }else if(mode==='relief'){
          V.pain=Math.max(0,(V.pain||0)-n);
          if(profile.reliefFear)V.fear=Math.max(0,(V.fear||0)-profile.reliefFear);
        }else if(mode==='seal'){
          for(const sg of segs)for(const w0 of sg.wounds||[])if(w0.type==='cut'&&w0.bleed>0&&w0.bleed<1.4)w0.bleed*=n;
        }else if(mode==='shock'){
          n*=element(o,'shock').gain;
          driveStun(s,sp,w,zOf(s),k.name||'Signature power');
          V.flinch=Math.max(V.flinch||0,Math.min(.79,n*.57));
          signatureBruise(o,7+n*4,.43);
          if(n>=1)react(o,dir*.12,-.53,97,'lift');
        }else return false;
        if(k.finisherNow)feedbackCast?.(k.key,o,locate(o)||o);
        return true;
      });
    }
    const secondaryFX=mkFx((q,dt)=>{
      if(dt<=0)return;
      return inBody(q.o.bd,()=>{
        if(!sigAlive(q.o)||q.age>=q.dur)return true;
        const s=q.o.seg,local=[s.a,s.b],feet=[];
        for(const sg of segs)if(sg.connected&&!sg.gone&&sg.kind==='foot')feet.push(sg.a,sg.b);
        const motor=(scale,dur)=>{
          const prior=secondaryMotor.get(s);
          secondaryMotor.set(s,{scale:Math.min(prior&&prior.until>T?prior.scale:1,scale),until:Math.max(prior&&prior.until>T?prior.until:T,T+dur)});
        };
        return window.BL_POWER_SECONDARY_STEP(q,{V,points:P,local,feet,motor},T,dt);
      });
    },(c,q)=>{
      const p=locate(q.o);if(!p||q.age>=q.dur)return;
      const a=clampv((q.dur-q.age)*1.6,0,1)*.55,phase=(q.age/q.interval)%1,r=5+phase*3;
      c.save();c.globalAlpha=a;c.lineWidth=.8;c.strokeStyle=window.BL_POWER_SECONDARY_COLOR(q.kind);
      // Small status cue at the actual affected part; avoid a second large impact burst.
      for(const d of [-1,1]){c.beginPath();c.moveTo(p.x+d*r,p.y-3);c.lineTo(p.x+d*(r+2),p.y);c.lineTo(p.x+d*r,p.y+3);c.stroke();}
      c.restore();
    });
    secondaryCast=(key,o,spec)=>window.BL_POWER_SECONDARY_ADD(secondaryFX,key,o,48,spec);
    canonShared={damage:signatureDamage,element};
    window.BL_INSTALL_POWERS2({ LIST, mkFx, sweep, segsNear, cut, react, locate, report:s=>say(s,'info'), relieve, hurtAt, signatureDamage, sigPose, environment:(q,elapsed)=>environmentCast?.(q,elapsed)||0, impactFeedback:(key,o,point)=>feedbackCast?.(key,o,point), secondaryContact:(key,o)=>secondaryCast?.(key,o), lite:()=>OPT.quality==='low'||OPT.perf==='weak' });
  }
  if (typeof window.BL_INSTALL_AFFLICTIONS === 'function') {
    const motor = new WeakMap();
    const motorBase = muscleBase;
    muscleBase = function afflictionMuscles(j) {
      const base = motorBase.apply(this, arguments), a=motor.get(segs[j.p]), b=motor.get(segs[j.c]);
      return Math.max(a||0,b||0)>T ? base*.095 : base;
    };
    const valid = o => !o.bd.caged && segs.includes(o.seg) && o.seg.connected && !o.seg.gone;
    const affRig = o => inBody(o.bd, () => {
      if (!valid(o)) return null;
      const s=o.seg,a=P[s.a],b=P[s.b];
      if(!a||!b)return null;
      const nodes=[];
      for(const name of ['head','neck','chest','abd','nearUpperArm','farUpperArm','nearForearm','farForearm','nearThigh','farThigh','nearShin','farShin']){
        const seg=SEG[name];
        if(!seg||seg.gone||!seg.connected)continue;
        const aa=P[seg.a],bb=P[seg.b];
        if(aa&&bb)nodes.push({x:(aa.x+bb.x)*.5,y:(aa.y+bb.y)*.5});
      }
      const t=s.kind==='head'?.59:clampv(o.t??.5,.1,.9);
      return {x:a.x+(b.x-a.x)*t, y:a.y+(b.y-a.y)*t, ax:a.x,ay:a.y,bx:b.x,by:b.y,r:(s.ra+s.rb)*.5||8,nodes};
    });
    const motorLimb = (s, ms) => {
      const kinds=['uarm','farm','hand'].includes(s.kind)?['uarm','farm','hand']:['thigh','shin','foot'];
      for(const sg of segs)if(sg.connected&&sg.side===s.side&&kinds.includes(sg.kind)) motor.set(sg,Math.max(motor.get(sg)||0,T+ms));
    };
    const affDamage = (o, mode, n) => inBody(o.bd, () => {
      const s=o.seg;
      if(!valid(o)||V.dead||OPT.god)return false;
      const loc=toLocal(s,o.x,o.y);
      const sp=clampv(loc.s,Math.max(0,s.len*.12),s.len*.94),w=0;
      if(mode==='poison'){
        const amount=.32+n*1.1;
        for(const key of ['liver','kidneyL','kidneyR'])if(ORG[key])ORG[key].hp=Math.max(0,ORG[key].hp-amount*(key==='liver'?3.4:2.0));
        V.pain=Math.min(100,(V.pain||0)+1.8+3.5*n);
        if(n>.61){V.rise=Math.min(.16,V.rise);V.riseCD=Math.max(V.riseCD||0,T+.85);}
      }else if(mode==='inject'){
        for(const a of [-1.25,1.25]) addWound(s,{type:'cut',s:sp+a,w,s2:sp+a+.6,w2:w+.42,r:.27,len:.75,bleed:.23,dw:1,ds:0,z:zOf(s)});
        hurt(s,sp,w,6);
      }else if(mode==='venom'){
        motorLimb(s,.56);
        V.pain=Math.min(100,(V.pain||0)+.9);
        if(['thigh','shin','foot'].includes(s.kind)){V.rise=Math.min(.28,V.rise);V.riseCD=Math.max(V.riseCD||0,T+.55);}
      }else if(mode==='freeze'){
        motorLimb(s,.12);
        for(const p of [P[s.a],P[s.b]]){p.px=p.x+(p.px-p.x)*.52;p.py=p.y+(p.py-p.y)*.52;}
      }else if(mode==='fracture'){
        const bn=s.bones.find(b=>!b.broken&&b.limb&&!b.minor&&b.pts);
        if(!bn)return false;
        const points=bn.pts,min=Math.min(...points.map(p=>p[0])),max=Math.max(...points.map(p=>p[0]));
        hitBone(bn,Math.max(100,bn.hp+1),[],{s:clampv(sp,min+(max-min)*.18,max-(max-min)*.18),w,z:zOf(s)});
        motorLimb(s,.55);
        hurt(s,sp,w,18);
      }else if(mode==='burn'){
        burnHit(s,sp,w,n,zOf(s),false);
        if(s.len>=15)burnHit(s,Math.min(s.len*.93,sp+3.8),w,n*.58,zOf(s),false);
      }else if(mode==='burst'){
        if(s.kind!=='head')return false;
        const joint=joints.find(j=>j.c===s.idx&&!j.broken);
        if(!joint)return false;
        sever(joint,[]);
        s.gone=true;
        if(ORG.brain)ORG.brain.hp=0;
        die('Pressure Crown');
      }else return false;
      return true;
    });
    window.BL_INSTALL_AFFLICTIONS({LIST,mkFx,
      targets:(x,y,r)=>segsNear(x,y,r), rig:affRig, damage:affDamage,
      report:s=>say(s,'info'), sound:(key,vol)=>{try{emitSound(key,vol);}catch(_){}}
    });
  }
  if (typeof window.BL_INSTALL_CANON === 'function' && canonShared) {
    const {damage:sig,element}=canonShared;
    const live=(o,corpse=false)=>o&&o.bd&&!o.bd.caged&&segs.includes(o.seg)&&!o.seg.gone&&(corpse||o.seg.connected&&!V.dead)&&!OPT.god;
    const poseCanon=(o,detailed=true)=>{
      if(!o)return null;
      if(o.prop)return PROPS.includes(o.prop)&&!o.prop.dead&&!o.prop.fixed?{x:o.prop.x,y:o.prop.y}:null;
      return inBody(o.bd,()=>{
        if(!live(o,true))return null;
        const s=o.seg,a=P[s.a],b=P[s.b],c=P[SEG.chest.a],d=P[SEG.abd.b],t=clampv(o.t??.5,0,1);
        if(!detailed)return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t};
        let top=0,bottom=TOP,width=5;
        const bones=[],js=[];
        for(const l of segs){if(l.gone||!l.connected||l.side==='far'&&bones.length>19)continue;
          const aa=P[l.a],bb=P[l.b];if(!aa||!bb)continue;
          top=Math.min(top,aa.y,bb.y);bottom=Math.max(bottom,aa.y,bb.y);
          width=Math.max(width,Math.min(17,(l.ra+l.rb)*.52||4));
          bones.push([aa.x,aa.y,bb.x,bb.y,Math.max(3,Math.min(22,(l.ra+l.rb)*.94))]);
          if(l.kind==='hand'||l.kind==='foot'||l.kind==='head')js.push([bb.x,bb.y]);
        }
        return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,top,bottom,width,bodyX:(c.x+d.x)*.5,bones,joints:js};
      });
    };
    const canonPoint=(o,fn,corpse)=>inBody(o.bd,()=>{
      if(!live(o,corpse))return false;
      const s=o.seg,a=P[s.a],b=P[s.b];
      const t=clampv(o.t??.5,.08,.92),dx=a.x+(b.x-a.x)*t,dy=a.y+(b.y-a.y)*t;
      return fn({...o,x:dx,y:dy},s,t*s.len);
    });
    // Additional Canon attacks use local tissue response and whole-rig momentum separately.
    const canonAcid=new WeakMap();
    const etchedProps=new WeakMap();
    const structuralMarks=new WeakMap();
    const metalDebris=mkFx((q,dt)=>{
      if(dt<=0||q.rest)return;
      q.vy+=G*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.ang+=q.av*dt;
      if(q.y>-q.r){q.y=-q.r;q.vy*=-.23;q.vx*=.58;q.av*=.6;if(Math.abs(q.vy)<20)q.rest=true;}
    },(c,q)=>{
      const a=clampv((q.dur-q.age)*2,0,1);
      c.save();c.translate(q.x,q.y);c.rotate(q.ang);c.globalAlpha=a;
      c.fillStyle='#515a65';c.beginPath();c.moveTo(-q.r,-q.r*.36);c.lineTo(q.r*.65,-q.r*.55);c.lineTo(q.r,q.r*.35);c.lineTo(-q.r*.75,q.r*.55);c.closePath();c.fill();
      c.strokeStyle='#b7c3cc';c.lineWidth=.55;c.beginPath();c.moveTo(-q.r,-q.r*.36);c.lineTo(q.r*.65,-q.r*.55);c.stroke();c.restore();
    });
    const damageWorldProp=(q,p,strength)=>{
      const hit=window.BL_CANON_PROP_DAMAGE(p,q.op,strength);if(!hit)return null;
      const sites=structuralMarks.get(p)||[];
      let local=[0,0],best=Infinity;
      for(const site of p.C||[]){const pos=propPt(p,site),d=Math.hypot(pos.x-q.x,pos.y-q.y);if(d<best){best=d;local=[site[0],site[1]];}}
      const near=sites.find(s=>Math.hypot(s.x-local[0],s.y-local[1])<7);
      if(near){near.size=Math.min(16,near.size+hit.amount*.11);near.acid=near.acid||q.op==='acid';}
      else{if(sites.length>=5)sites.shift();sites.push({x:local[0],y:local[1],size:Math.min(16,3+hit.amount*.12),material:hit.material,acid:q.op==='acid'});}
      structuralMarks.set(p,sites);
      if(!hit.broken)return hit;
      if(hit.material==='glass'&&typeof shatterBeaker==='function'){shatterBeaker(p,null);return hit;}
      p.dead=true;
      const lite=OPT.quality==='low'||OPT.perf==='weak',count=lite?5:10;
      for(let i=0;i<count;i++){
        const size=R(1.8,4.8),x=p.x+R(-.3,.3)*Math.min(32,p.R||12),y=p.y+R(-.3,.3)*Math.min(32,p.R||12),vx=(p.vx||0)*.35+R(-100,100),vy=-R(30,135),ang=R(0,TAU),av=R(-9,9);
        if(hit.material==='wood')GIBS.push({x,y,vx,vy,ang,av,r:size,type:'wood',pts:[[-size,-size*.2],[size*.8,-size*.35],[size,size*.15],[-size*.6,size*.25]],el:1,rest:false,bl:0});
        else if(hit.material==='metal'){
          if(metalDebris.length>=72)metalDebris.shift();
          metalDebris.push({x,y,vx,vy,ang,av,r:size,age:0,dur:4.5});
        }
      }
      if(hit.material==='wood'&&GIBS.length>GQ().g+30)GIBS.splice(0,GIBS.length-GQ().g-30);
      try{emitSound(hit.material==='metal'?'tink':'thud',.68);}catch(_){}
      say(q.name+' · '+(hit.material==='metal'?'metal frame collapsed':hit.material==='wood'?'wood splintered':'prop dissolved'),'info');
      return hit;
    };
    DRAWS.push(c=>{
      for(const p of PROPS){
        const marks=structuralMarks.get(p);if(!marks||p.dead||p.hidden)continue;
        c.save();c.translate(p.x,p.y);c.rotate(p.ang||0);
        for(const m of marks){
          const r=m.size;c.lineCap='round';c.lineJoin='round';
          if(m.acid){
            c.fillStyle='rgba(43,58,28,.62)';c.beginPath();c.ellipse(m.x,m.y,r*.7,r*.4,.2,0,TAU);c.fill();
            c.strokeStyle='#9ab766';c.lineWidth=.8;c.stroke();
          }else if(m.material==='metal'){
            c.fillStyle='rgba(24,29,36,.48)';c.beginPath();c.ellipse(m.x,m.y,r,r*.35,.15,0,TAU);c.fill();
            c.strokeStyle='#abb4bd';c.lineWidth=.75;c.beginPath();c.moveTo(m.x-r*.8,m.y-r*.18);c.lineTo(m.x-r*.2,m.y+r*.21);c.lineTo(m.x+r*.76,m.y-r*.12);c.stroke();
          }else{
            c.strokeStyle=m.material==='glass'?'#dbf4ff':'#302219';c.lineWidth=m.material==='glass'?.65:1.3;
            c.beginPath();c.moveTo(m.x-r,m.y-r*.33);c.lineTo(m.x-r*.28,m.y+r*.12);c.lineTo(m.x+r*.2,m.y-r*.26);c.lineTo(m.x+r,m.y+r*.48);c.moveTo(m.x-r*.28,m.y+r*.12);c.lineTo(m.x-r*.06,m.y+r*.74);c.stroke();
          }
        }c.restore();
      }
    });
    const canonRecoil=(s,vx,vy,drop=.42)=>{
      const dt=clampv(hPrev||1/360,1/800,1/90), set=new Map();
      for(const sg of segs){
        if(sg.gone||!sg.connected)continue;
        const w=sg===s?1:sg.kind==='chest'||sg.kind==='abd'?.80:.48;
        for(const i of [sg.a,sg.b])set.set(i,Math.max(w,set.get(i)||0));
      }
      for(const [i,w] of set){const p=P[i];if(!p)continue;const x0=(p.x-p.px)/dt,y0=(p.y-p.py)/dt;
        p.px=p.x-clampv(x0*.57+vx*w,-420,420)*dt;
        p.py=p.y-clampv(y0*.56+vy*w,-420,420)*dt;}
      if(drop>0){V.rise=0;V.riseCD=Math.max(V.riseCD||0,T+drop);}
    };
    function canonImpactCue(n){
      if(typeof shakeSet==='function'&&OPT.shake&&!(typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches))
        shakeSet(Math.min(.39,n));
    }
    function canonCorrosion(s,sp,side,q,hit0){
      const armor=(typeof ARMS!=='undefined'?ARMS:[]).find(k=>WEAR[k]?.on&&WEAR[k].hp>0&&covers(k,s,sp,0,null));
      if(armor){
        const w=WEAR[armor];
        w.hp=Math.max(0,w.hp-12);
        if(w.hp===0){w.on=false;say('Acid Spit · armor dissolved','bad');}
        return {x:hit0.x,y:hit0.y};
      }
      let data=canonAcid.get(s);
      if(!data||data.cast!==q){
        // A growing open erosion mark, not the engine's fire/burn status.
        const w=addWound(s,{type:'hole',s:sp,w:0,r:.82,len:1.9,bleed:.19,dw:1,ds:0,z:side});
        data={cast:q,w,depth:0,sp};canonAcid.set(s,data);
      }
      data.depth=Math.min(19,data.depth+1);
      const {w}=data;
      w.r=Math.min(6.8,.9+data.depth*.34);
      w.bleed=Math.max(w.bleed||0,.16+data.depth*.045);
      if(data.depth===4||data.depth===9){addDent(s,data.sp,0,1.4+data.depth*.24,w.r);if(data.depth===4)say('Acid Spit · tissue erosion deepening','bad');}
      if(data.depth===8&&s.organs?.length){
        const organ=s.organs.find(v=>v.hp>0&&Math.abs((v.s||sp)-sp)<s.len*.38);
        if(organ){organ.hp=Math.max(0,organ.hp-7);organ.pierced=true;}
      }
      if(!V.dead){hurt(s,data.sp,0,data.depth===1?8:2.7);if(data.depth===1)canonRecoil(s,26,-32,0);}
      return {x:hit0.x,y:hit0.y};
    }
    // Resettable list: native prop coatings follow actual objects and disappear on destruction/reset.
    const propSurfaces=mkFx((q,dt)=>{
      if(!PROPS.includes(q.prop))return true;
      return window.BL_POWER_SURFACE_STEP(q,dt,damageWorldProp);
    },(c,q)=>{
      const p=q.prop;if(!p||p.dead||p.hidden||!PROPS.includes(p)||q.age>=q.dur)return;
      const a=clampv((q.dur-q.age)*2,0,1),r=clampv(p.R||12,5,32),lite=OPT.quality==='low'||OPT.perf==='weak';
      c.save();c.translate(p.x,p.y);c.rotate(p.ang||0);c.lineCap='round';c.lineJoin='round';
      const n=lite?3:6;
      for(let i=0;i<n;i++){
        const g=i*TAU/n,z=(q.age*.8+i/n)%1,xx=Math.cos(g)*r*.62,yy=Math.sin(g)*r*.40;
        if(q.kind==='hot'){
          c.globalAlpha=a*(1-z)*.68;c.strokeStyle=i%2?'#f2b476':'#ad6742';c.lineWidth=1.4;
          c.beginPath();c.moveTo(xx,yy);c.lineTo(xx+Math.sin(z*4+i)*3,yy-7-z*8);c.stroke();
        }else if(q.kind==='frozen'){
          c.globalAlpha=a*.72;c.strokeStyle='#b7e9fb';c.lineWidth=1;
          c.beginPath();c.moveTo(xx,yy);c.lineTo(xx+Math.cos(g)*6,yy+Math.sin(g)*6);c.lineTo(xx+Math.cos(g+.9)*3,yy+Math.sin(g+.9)*4);c.stroke();
        }else if(q.kind==='wet'){
          c.globalAlpha=a*(1-z)*.72;c.fillStyle='#9bd8e8';c.beginPath();c.ellipse(xx,yy+z*9,.9,2,0,0,TAU);c.fill();
        }else if(q.kind==='charged'){
          c.globalAlpha=a*(1-z)*.85;c.strokeStyle='#c3c9ff';c.lineWidth=1.1;c.beginPath();c.moveTo(xx,yy);c.lineTo(xx+3,yy-4);c.lineTo(xx-2,yy-7);c.stroke();
        }else if(q.kind==='steam'||q.kind==='thaw'){
          c.globalAlpha=a*(1-z)*.48;c.fillStyle=q.kind==='steam'?'#dce6e9':'#b9e5f5';
          c.beginPath();c.ellipse(xx+Math.sin(z*3+i)*4,yy-z*19,2+z*5,1.6+z*3,0,0,TAU);c.fill();
        }else if(q.kind==='rime'){
          c.globalAlpha=a*.85;c.strokeStyle='#edfaff';c.lineWidth=.9;c.beginPath();c.moveTo(xx-3,yy);c.lineTo(xx,yy-5);c.lineTo(xx+3,yy);c.lineTo(xx,yy+5);c.closePath();c.stroke();
        }else if(q.kind==='conductive'){
          c.globalAlpha=a*(1-z)*.9;c.strokeStyle='#e0f7ff';c.lineWidth=1.5;c.beginPath();c.moveTo(xx-5,yy+2);c.lineTo(xx,yy-4);c.lineTo(xx+3,yy);c.lineTo(xx+8,yy-5);c.stroke();
        }else if(q.kind==='magnet'){
          c.globalAlpha=a*.68;c.strokeStyle='#ddc5ef';c.lineWidth=1.3;c.beginPath();c.moveTo(xx,yy-4);c.lineTo(xx,yy+4);c.lineTo(xx-Math.cos(g)*4,yy+4);c.stroke();
        }
      }
      c.restore();
    });
    const addSurface=q=>window.BL_POWER_SURFACE_ADD(propSurfaces,q,64);
    environmentCast=(q,elapsed)=>window.BL_POWER_WORLD_ADVANCE(q,elapsed,PROPS,damageWorldProp,addSurface);
    window.BL_FICTION?.install({
      LIST,mkFx,targets:segsNear,apply:sig,pose:poseCanon,secondary:secondaryCast,impact:canonImpactCue,
      world:q=>window.BL_FICTION.affectProps(q,PROPS,damageWorldProp,addSurface),
      report:s=>say(s,'info'),sound:key=>{try{emitSound(key,.44);}catch(_){}},
      lite:()=>OPT.quality==='low'||OPT.perf==='weak'
    });
    window.BL_FUSION?.install({
      LIST,mkFx,targets:segsNear,apply:sig,
      world:q=>window.BL_FUSION.affectProps(q,PROPS,addSurface,damageWorldProp,window.BL_POWER_PROP_MATERIAL),
      report:s=>say(s,'info'),sound:key=>{try{emitSound(key,.38);}catch(_){}},
      lite:()=>OPT.quality==='low'||OPT.perf==='weak'
    });
    const corrodeWorld=q=>{
      const x=q.pool?.x??q.x,y=q.pool?.y??0;
      let contact=false;
      for(const p of PROPS){
        if(p.dead||p.fixed||p.type==='pool')continue;
        const near=q.age<q.at+.31&&Math.hypot(p.x-q.x,p.y-q.y)<=Math.min(49,Math.max(16,p.R||20))
          || Math.abs(p.x-x)<Math.min(46,15+31*(1-(1-clampv((q.age-q.at)/.75,0,1))**3))&&Math.abs(p.y-y)<(p.R||14)+7;
        if(!near)continue;
        const hit=damageWorldProp(q,p,1);if(!hit)continue;
        const old=etchedProps.get(p)||0,amt=Math.min(100,old+11);
        etchedProps.set(p,amt);
        q.surface={x:p.x,y:p.y,t:q.age,left:p.hp,r:Math.min(34,Math.max(9,p.R*.42||12))};
        if(amt===11||p.hp===0)say(p.hp===0?'Acid Spit · prop dissolved':'Acid Spit · prop corroding','bad');
        contact=true;
      }
      return contact;
    };
    const applyCanon=(o,op,tick,q)=>canonPoint(o,(hit0,s,bonePos)=>{
      const origin={x:q.x,y:q.y,dir:Math.sign(hit0.x-q.x)||1,key:q.key,name:q.name};
      const side=zOf(s);
      const puncture=(len,energy=1)=>{
        const rr=Math.max(.22,len*.32);
        addWound(s,{type:'hole',s:bonePos,w:0,r:rr,len,bleed:.62*energy,ds:0,dw:1,z:side});
        return true;
      };
      const hold=q.op==='void'?Math.max(0,q.dur-q.age):q.controlSeconds||Math.max(.10,q.dur-q.age-.06);
      switch(op){
        case 'blackfire':
          element(hit0,'heat');
          burnHit(s,bonePos,0,tick?5.3:26,side,true);
          if(!tick){hurt(s,bonePos,0,19);canonRecoil(s,52,-70,.35);canonImpactCue(.19);}
          break;
        case 'windcut':
          for(const d of [-1,1])cut({...hit0,x:hit0.x+d*1.7,y:hit0.y+((tick%3)-1)*3},d*.49+tick*.16,1.27+tick*.065,.36);
          hurt(s,bonePos,0,4.1);
          if(tick===0){sig(hit0,'lock',1.12,origin);canonRecoil(s,180,-92,.72);canonImpactCue(.31);}
          break;
        case 'chidori':{
          const gain=element(hit0,'shock').gain;
          puncture(4.4,2.45);driveStun(s,bonePos,0,side,'Chidori');hurt(s,bonePos,0,10*gain);
          addWound(s,{type:'hole',s:bonePos,w:-.6,r:1.03,bleed:.90,ds:0,dw:-1,z:-side,exit:true});
          canonRecoil(s,223,-110,.86);canonImpactCue(.32);break;}
        case 'sand':
          V.rise=0;V.riseCD=Math.max(V.riseCD||0,T+.3);
          return sig(hit0,'hold',hold,origin);
        case 'gravity':{
          const px=q.x,py=q.y-56;
          const dd=Math.hypot(px-hit0.x,py-hit0.y);
          if(dd>3){const dt=hPrev||1/360;for(const d of P){d.px-=(px-hit0.x)/dd*dt*88;d.py-=(py-hit0.y)/dd*dt*245;}}
          V.rise=0;V.riseCD=Math.max(V.riseCD||0,T+.64);
          if(dd<58&&tick%3===1){sig(hit0,'crush',23,origin);if(tick===4)canonImpactCue(.30);}
          break;}
        case 'gatling':
          addWound(s,{type:'bruise',s:clampv(bonePos+(tick%4-1.5)*2.2,0,s.len),w:0,r:4.6,ang:tick*.42,z:side});
          hurt(s,bonePos,0,6.4);
          if(tick===0||tick===5||tick===11){canonRecoil(s,tick>=11?205:99,-24-tick*3,.38);canonImpactCue(.16+tick*.012);}
          else hitPush(s,.5,1,-.06,36);
          break;
        case 'stone':
          V.rise=0;V.riseCD=Math.max(V.riseCD||0,T+.3);
          return sig(hit0,'hold',hold,origin);
        case 'diskcut':
          cut(hit0,.06,13,2.10);
          if(!s.pros&&['uarm','farm','thigh','shin'].includes(s.kind))cutLimbAt(s,bonePos,[]);
          else {hurt(s,bonePos,0,35);canonRecoil(s,87,-41,.21);}
          canonImpactCue(.23);break;
        case 'beamshot':
          puncture(6.3,2.6);
          addWound(s,{type:'hole',s:bonePos,w:-.5,r:2.13,bleed:1.66,dw:-1,ds:0,z:-side,exit:true});
          if(s.kind==='chest'||s.kind==='abd'){
            let n=0;
            for(const organ of s.organs||[])if(organ.hp>0&&n++<2){organ.hp=Math.max(0,organ.hp-18);organ.pierced=true;}
          }
          hurt(s,bonePos,0,39);canonRecoil(s,149,-61,.66);canonImpactCue(.29);break;
        case 'spirit':{
          const d=hit0.x-q.x,sgn=Math.sign(d)||1;
          const falloff=1-.38*clampv(Math.hypot(hit0.x-q.x,hit0.y-q.y)/(q.r||82),0,1);
          sig(hit0,'crush',67*falloff,origin);
          if(Math.abs(d)<35&&['thigh','shin','uarm','farm'].includes(s.kind))sig(hit0,'break',1,origin);
          canonRecoil(s,sgn*235*falloff,-219*falloff,1.4);canonImpactCue(.39);break;}
        case 'purple':
          cut(hit0,.52,12,2.2);
          sig(hit0,'crush',59,origin);
          if(['uarm','farm','thigh','shin'].includes(s.kind))cutLimbAt(s,bonePos,[]);
          else if(s.kind==='chest'||s.kind==='abd'){let n=0;for(const organ of s.organs||[])if(organ.hp>0&&n++<2)organ.hp=Math.max(0,organ.hp-13);}
          canonRecoil(s,295,-126,1.64);canonImpactCue(.38);
          break;
        case 'dismantle':
          cut(hit0,.69,13,2.15);hurt(s,bonePos,0,33);
          if(!s.pros&&['uarm','farm','thigh','shin'].includes(s.kind)){
            const frac=s.bones.find(z=>z.limb&&!z.minor&&!z.broken&&z.pts);
            if(frac)hitBone(frac,48,[],{s:bonePos,w:0,z:side});
          }
          canonRecoil(s,54,-24,.16);canonImpactCue(.14);break;
        case 'shrine':{
          const locations=[SEG.chest,SEG.nearShin,SEG.farUpperArm,SEG.abd,SEG.nearForearm,SEG.farThigh,SEG.neck].filter(k=>k&&k.connected&&!k.gone);
          const h0=locations[tick%locations.length]||s,p0=P[h0.a],p1=P[h0.b],u=.29+(tick%4)*.12;
          const cutSite={...hit0,seg:h0,x:p0.x+(p1.x-p0.x)*u,y:p0.y+(p1.y-p0.y)*u};
          if(tick<22||tick%3===1)cut(cutSite,(tick%2?-.68:.54)+(tick%3-1)*.12,4.6+tick%3*.6,.92);
          hurt(h0,h0.len*u,0,6.0);
          if(tick===0||tick%9===0)canonImpactCue(.23);
          return {x:cutSite.x,y:cutSite.y};}
        case 'void':
          origin.domain=q;
          V.fear=Math.min(1,Math.max(V.fear||0,.55));
          return sig(hit0,'hold',hold,origin);
        case 'finger':
          puncture(4.6,2);hurt(s,bonePos,0,31);canonRecoil(s,148,-32,.57);canonImpactCue(.19);break;
        case 'emerald':
          puncture(1.48+tick%3*.31,.55);hurt(s,bonePos,0,6.2);
          if(tick===0||tick===5)canonRecoil(s,tick===5?177:94,-35,.38);
          else hitPush(s,.5,.54,-.09,23);break;
        case 'ice':
          origin.wetCold=element(hit0,'cold').gain;
          V.rise=0;V.riseCD=Math.max(V.riseCD||0,T+.3);
          for(const l of segs.filter(z=>z.connected&&!z.gone&&['hand','foot'].includes(z.kind)&&!z.pros)){
            const a=P[l.a],b=P[l.b];if(!a||!b)continue;
            sig({...hit0,seg:l,t:.5,x:(a.x+b.x)/2,y:(a.y+b.y)/2},'frostbite',hold,origin);
          }
          return sig(hit0,'hold',hold,origin);
        case 'blood':{
          V.rise=0;V.riseCD=Math.max(V.riseCD||0,T+.55);
          for(const id of ['head','nearHand','farHand','nearFoot','farFoot','chest','abd']){
            const l=SEG[id];if(!l||!l.connected||l.gone)continue;
            const d=hPrev||1/360,u=tick*.69+(l.side==='far'?1.72:0);
            for(const i of [l.a,l.b]){
              const p=P[i],dy=id.endsWith('Hand')?-144:id.endsWith('Foot')?-37:id==='head'?-56:-61;
              p.px=p.x-Math.sin(u)*d*87;p.py=p.y-(dy+46*Math.cos(u))*d;
            }
          }break;}
        case 'lightning':{
          const gain=element(hit0,'shock').gain;
          if(tick%2===0)driveStun(s,bonePos,0,side,'Force Lightning');
          burnHit(s,bonePos,0,(tick?3.0:12)*gain,side,true);
          if(tick===0||tick%4===0){canonRecoil(s,129+6*(tick%3),-42,.47);canonImpactCue(.22);}
          break;}
        case 'acid':
          return canonCorrosion(s,bonePos,side,q,hit0);
        default:return false;
      }
      return {x:hit0.x,y:hit0.y};
    },op==='blackfire'||op==='acid');
    const findCanonPick=(x,y)=>{
      const body=segsNear(x,y,15).find(o=>o.seg.connected), props=PROPS.filter(p=>p.type!=='pool'&&!p.fixed&&!p.dead&&Math.hypot(p.x-x,p.y-y)<=Math.max(20,Math.min(37,p.R||20)));
      props.sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y));
      const p=props[0];if(p&&(!body||Math.hypot(p.x-x,p.y-y)+4<body.d))return {prop:p,x:p.x,y:p.y};
      return body||null;
    };
    const swapCanon=(a,b)=>{
      if(!a||!b||a.prop&&a.prop===b.prop||a.bd&&a.bd===b.bd)return false;
      const aa=poseCanon(a),bb=poseCanon(b);
      if(!aa||!bb)return false;
      const place=(ob,src, dst)=>{
        if(ob.prop){ob.prop.x=clampv(dst.x,-ROOM+12,ROOM-12);ob.prop.y=clampv(dst.y,TOP+12,-4);return;}
        inBody(ob.bd,()=>{
          const dx=clampv(dst.x-src.x,-ROOM+9-Math.min(...P.map(p=>p.x)),ROOM-9-Math.max(...P.map(p=>p.x)));
          const dy=clampv(dst.y-src.y,TOP+1-src.top,-src.bottom);
          for(const p of P){p.x+=dx;p.px+=dx;p.y+=dy;p.py+=dy;}
        });
      };
      place(a,aa,bb);place(b,bb,aa);return true;
    };
    const impactFX=mkFx(()=>{},(c,r)=>window.BL_POWER_FEEDBACK_DRAW(c,r,OPT.quality==='low'||OPT.perf==='weak'));
    let lastFeedbackSound=-Infinity;
    feedbackCast=(key,o,point)=>{
      const r=window.BL_POWER_FEEDBACK_ADD(impactFX,key,o,point,T,48);if(!r)return;
      const [kind,sound,shake]=r.spec;
      if(T<lastFeedbackSound||T-lastFeedbackSound>=.045){lastFeedbackSound=T;try{emitSound(sound,.40+shake*.65);}catch(_){}}
      if(shake>0)canonImpactCue(shake);
    };
    const recoveryFX=mkFx((r,dt)=>{
      if(!window.BL_CANON_RECOVERY_POINT(r,poseCanon))return true;
    },(c,r)=>{
      if(r.age<r.delay||r.age>=r.dur)return;
      const p=window.BL_CANON_RECOVERY_POINT(r,poseCanon);if(!p)return;
      window.BL_CANON_FX?.drawAftermath(c,r.key,p,r.age-r.delay,OPT.quality==='low'||OPT.perf==='weak');
    });
    const afterContact=(q,o)=>window.BL_CANON_RECOVERY_ADD(recoveryFX,q,o,window.BL_CANON_FX?.aftermathDuration(q.key)||0);
    window.BL_INSTALL_CANON({
      LIST,mkFx,targets:(x,y,r,op)=>{
        const out=segsNear(x,y,r).filter(o=>o.seg.connected);
        if(op==='acid')out.sort((a,b)=>(a.d-(['chest','abd'].includes(a.seg.kind)?1.7:0))-(b.d-(['chest','abd'].includes(b.seg.kind)?1.7:0)));
        return out;
      },
      findPick:findCanonPick, pose:poseCanon, action:applyCanon, swap:swapCanon,corrodeWorld, environment:environmentCast, afterContact, impactFeedback:(q,o,point)=>feedbackCast(q.key,o,point), secondaryContact:(q,o)=>secondaryCast?.(q.key,o), lite:()=>OPT.quality==='low'||OPT.perf==='weak',
      gravity:q=>window.BL_CANON_WORLD(q,PROPS,damageWorldProp),
      worldImpact:q=>window.BL_CANON_WORLD(q,PROPS,damageWorldProp),
      report:s=>say(s,'info'),sound:(key,vol)=>{try{emitSound(key,vol);}catch(_){}},floor:()=>0
    });
  }
  window.BL_POWERS = { sweep, LIST, REG, TM, PF, LISTS, nearest, segsNear, hit, hurtAt, cut, push, mkFx, puff, spark, flare, later };
  // ---------- registration ----------
  function register() {
    for (const p of LIST) {
      if (TOOL[p.id]) continue;
      REG[p.id] = p; IC[p.id] = p.icon;
      const t = { id: p.id, cat: 'power', name: p.n, icon: p.id, power: true, front: false, desc: p.desc, hint: p.hint, mod: TAG };
      TOOLS.push(t); TOOL[p.id] = t;
    }
  }
  const pt0 = powerTap;
  powerTap = function (a, b) {
    const p = REG[tool];
    if (p) { try { window.__ptArgs = [a, b]; const w = (b && typeof b.x === 'number') ? b : a; p.cast(w.x, w.y); } catch (er) { if (fails++ < 4) err(er); } return; }
    return pt0.apply(this, arguments);
  };
  let lastNow = 0, lastMW = null;
  const dm = drawMelee;
  drawMelee = function () {
    let dt = 0;
    try { if (lastMW && MW !== lastMW) { for (const a of LISTS) a.length = 0; restoreAll(); } lastMW = MW; } catch (er) { if (fails++ < 4) err(er); }
    try { const now = performance.now(), raw = lastNow ? Math.min(0.05, (now - lastNow) / 1000) : 0; lastNow = now; dt = (typeof paused !== 'undefined' && paused) ? 0 : raw * timeScale; stepAll(dt); } catch (er) { if (fails++ < 4) err(er); }
    const r = dm.apply(this, arguments);
    try { drawAll(ctx); } catch (er) { if (fails++ < 4) err(er); }
    return r;
  };
  register();
  SECS.power=window.BL_ELEMENTALS.sections();
})();
});
