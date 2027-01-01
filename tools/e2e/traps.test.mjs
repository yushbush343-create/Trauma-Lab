// Phase 4: the trap kit does what it says, and a saved scene comes back exactly as it was.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { openGame } from './game.mjs';

// [name, code that sets it up and returns true when it worked]. me() is where he stands.
const KIT = [
  ['trampoline throws him up', "const p = pl('tramp', me()); p.x = me(); for (const q of P) { q.y -= 90; q.py = q.y; } V.rise = 0; V.riseCD = T + 3; let m = 0; for (let i = 0; i < 20; i++) { adv(.1); m = Math.min(m, P[SEG.abd.b].y); } return m < -150;"],
  ['table saw wounds', "const p = pl('sawtable', me() + 100); adv(.3); for (let i = 0; i < 30 && !woundCount(); i++) { p.x = me() + 6; adv(.1); } return woundCount() > 0;"],
  ['gravity plate lifts him', "pl('gravplate', me()); let m = 0; for (let i = 0; i < 15; i++) { adv(.1); m = Math.min(m, P[SEG.abd.b].y); } return m < -120;"],
  ['crusher comes down', "const p = pl('crusher', me(), -250); adv(.2); B.set(p); adv(1); return V.dead || woundCount() > 0;"],
  ['spikes wound', "B.set(pl('spikes', me())); adv(.5); return woundCount() > 0;"],
  ['conveyor carries him', "const x = me(); pl('conveyor', me()); for (let i = 0; i < 30 && Math.abs(me() - x) <= 50; i++) adv(.1); return Math.abs(me() - x) > 50;"],
  ['swap doors move him', "const x = me(); pl('swapdoor', me() + 150); pl('swapdoor', me()); adv(.6); return Math.abs(me() - x) > 90;"],
  ['magnet lifts metal', "pl('cmagnet', me() + 150, -200); const q = BL_ROOM.piece('scrap', me() + 150, -20, 0, 0, 0); adv(1.5); return q.y < -60;"],
  ['a plate wired to a mount fires its power', "B.last = { id: 'fireball', x: 0, y: 0 }; const m = pl('mount', me() + 200, -150); const t = pl('tplate', me()); B.wire(t, m); adv(.8); return m.load === 'fireball' && woundCount() > 0;"],
  ['a mounted pistol hits him', "B.last = { id: 'pistol', x: 0, y: 0 }; const m = pl('mount', me() + 200, -150); B.set(m); adv(.8); return woundCount() > 0;"],
  ['a chain holds a wrecking ball', "const b = pl('wball', me() + 150, -120); B.join('chain', { x: me() + 150, y: -280 }, { x: b.x, y: b.y }); b.vx = 150; let lo = -999; for (let i = 0; i < 20; i++) { adv(.1); lo = Math.max(lo, b.y); } return B.JO().length === 1 && lo < -60;"],
  ['a weld holds two props', "const a = pl('girder', me() + 150), b = pl('wball', me() + 150, -90); adv(.8); B.join('weld', { x: a.x + 60, y: a.y }, { x: b.x, y: b.y }); const d = Math.hypot(a.x - b.x, a.y - b.y); a.vy = -400; adv(1); return Math.abs(Math.hypot(a.x - b.x, a.y - b.y) - d) < 12;"],
  ['the bathtub spills', "const p = pl('bathtub', me() + 80); adv(.3); B.set(p); adv(.3); return BL_ROOM.F.some((c) => c.w > .1);"],
  ['dominoes fall', "pl('domino', me() + 40); adv(.5); const a = PROPS.filter((p) => p.type === 'domino'); a[0].av = 2.6; a[0].vx = 90; adv(3); return a.filter((p) => Math.abs(p.ang) > .6).length > 3;"],
  ['a timer sets off the cold vent', "const t = pl('ttimer', me() + 100, -150), c = pl('coldvent', me() + 10, -250); t.sec = 1; for (let i = 0; i < 20; i++) { adv(.1); if (c.hot > T) return true; } return false;"],
];

const open = async () => {
  const g = await openGame({ map: 'hall', width: 480, height: 240, scale: 0.5 });
  await g.run(() => { GPUR.on = false; window.oops = []; const e = console.error; console.error = (...a) => { oops.push(String(a[0]?.stack || a[0])); e(...a); }; });
  return g;
};

test('traps, triggers and joints', { timeout: 150000 }, async () => {
  const g = await open();
  try {
    const bad = [];
    for (const [name, code] of KIT) {
      const r = await g.run((c) => { reset(); adv(0.25); const B = BL_TRAPS, pl = (k, x, y) => B.place(k, x, y ?? -10), me = () => bodyX(); return eval(`(() => { ${c} })()`); }, code);
      if (!r) bad.push(name);
    }
    assert.deepEqual(bad, []);
    const undrawn = await g.run(() => { // every prop can be placed, drawn and set off
      const out = [];
      for (const k in BL_TRAPS.K) { reset(); adv(0.1); const n = oops.length, p = BL_TRAPS.place(k, bodyX() + 120, -60); if (!p) { out.push(k); continue; } adv(0.1); try { BL_TRAPS.set(p); } catch (e) { out.push(k + ' ' + e.message); } adv(0.2); if (oops.length > n) out.push(k + ' ' + oops[n]); }
      return out;
    });
    assert.deepEqual(undrawn, []); assert.deepEqual(g.errors, []);
  } finally { await g.close(); }
});

test('a scene loads back exactly as it was saved, and undo goes back one move', { timeout: 150000 }, async () => {
  const g = await open();
  try {
    const r = await g.run(() => {
      const r1 = (v) => Math.round(v), B = BL_TRAPS;
      const sig = () => JSON.stringify({ people: [BODY0, ...BODIES].map((b) => withBody(b, () => [segs.map((s) => s.wounds.length).join(), r1(V.blood), r1(V.hr), r1(bodyX()), V.act])), props: PROPS.map((p) => [p.type, r1(p.x), r1(p.y), p.hp, p.uid, p.fixed, p.load, p.wires]), T: T.toFixed(2), joints: B.JO().length, pools: POOLS.length, floor: BL_ROOM.F.map((c) => c.w > 0 ? 'w' : '.').join('') });
      const speeds = () => [BODY0, ...BODIES].flatMap((b) => withBody(b, () => P.flatMap((q) => [q.x - q.px, q.y - q.py])));
      reset(); adv(0.5); addPerson('f'); B.place('crate', 190, -10); B.last = { id: 'bees', x: 0, y: 0 };
      const m = B.place('mount', 200, -200), t = B.place('tplate', -100, -5), b = B.place('wball', -200, -120); B.wire(t, m); B.join('chain', { x: -200, y: -280 }, { x: b.x, y: b.y });
      BL_ROOM.ev('water', 120, 0, 50); stabAt(SEG.chest, 10, 0, 0, []); cutLimbAt(SEG.nearForearm, 10, []); adv(1);
      const saved = sig(), v0 = speeds(), ok = BL_SCENE.save(5); reset(); adv(0.3); BL_SCENE.load(5); const loaded = sig(), v1 = speeds(), drift = Math.max(...v0.map((v, i) => Math.abs(v - v1[i])));
      const w = woundCount(); adv(2); const alive = Number.isFinite(V.blood + P[0].x + V.hr), blood = V.blood;
      BL_SCENE.load(5); selectTool('pistol'); const c = chest(), before = sig();
      useTool({ id: 1, sx: 0, sy: 0, sw: c, cw: c, lw: c, moved: false, t0: T, fired: 0, acc: 0, ang: 0 }, c); adv(0.3); const shot = woundCount();
      BL_SCENE.undo(); localStorage.removeItem('blScene5');
      return { ok, saved, loaded, drift, w, alive, blood, before, shot, undone: sig(), oops };
    });
    assert.ok(r.ok); assert.equal(r.loaded, r.saved); assert.ok(r.drift < 0.01, 'every point keeps its speed, or wounds appear by themselves: ' + r.drift);
    assert.ok(r.alive && r.blood > 4500);
    assert.ok(r.shot > r.w, 'the shot landed'); assert.equal(r.undone, r.before); assert.deepEqual(r.oops, []); assert.deepEqual(g.errors, []);
  } finally { await g.close(); }
});

test('undo goes back exactly one move, however fast you act', { timeout: 150000 }, async () => {
  const g = await open();
  try {
    const r = await g.run(() => {
      const at = (x, y) => ({ id: 1, sx: 0, sy: 0, sw: { x, y }, cw: { x, y }, lw: { x, y }, moved: false, t0: T, fired: 0, acc: 0, ang: 0 });
      const act = (t, x, y) => { selectTool(t); const d = at(x, y); useTool(d, { x, y }); adv(0.1); }, out = [];
      reset(); adv(0.3); const n0 = BL_SCENE.undos;
      act('crate', 150, -40); out.push(PROPS.length); act('barrel', 220, -40); out.push(PROPS.length); act('tire', -200, -40); out.push(PROPS.length);
      for (let i = 0; i < 3; i++) { BL_SCENE.undo(); out.push(PROPS.length); }
      selectTool('grab'); const d = at(-240, -260); useTool(d, d.cw); out.push(BL_SCENE.undos - n0);
      return out;
    });
    assert.deepEqual(r, [1, 2, 3, 2, 1, 0, 0]); assert.deepEqual(g.errors, []);
  } finally { await g.close(); }
});

test('big props packed tight never break the room', { timeout: 150000 }, async () => {
  const g = await open();
  try {
    const bad = await g.run(() => {
      const fin = (...a) => a.every(Number.isFinite), out = [], K = Object.keys(BL_TRAPS.K);
      const sets = [['sawtable', 'conveyor', 'gravplate', 'fridge', 'log', 'barrel', 'bathtub', 'tire', 'tramp', 'fan']];
      for (let i = 0; i < K.length; i += 8) sets.push(Array.from({ length: 10 }, (_, j) => K[(i + j * 3) % K.length]));
      for (const l of sets) { reset(); adv(0.2); l.forEach((t, i) => BL_TRAPS.place(t, -270 + i * 40, -60)); for (let i = 0; i < 30; i++) adv(0.05); const p = PROPS.find((p) => !fin(p.x, p.y, p.vx, p.vy, p.ang)); if (p || !P.every((q) => fin(q.x, q.y))) out.push(l.join() + ': ' + p?.type); }
      return out;
    });
    assert.deepEqual(bad, []); assert.deepEqual(g.errors, []);
  } finally { await g.close(); }
});
