// Phase 3: things break, and every chain reaction in the book can be set off with what the player already has.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { openGame } from './game.mjs';

// [reaction, seconds to wait after each step, steps]. X is a spot 110 cm from him.
const MIX = [
  ['bonfire', 1, "spawnProp('crate', X, -10)", "cast('fireball', PROPS[0].x, PROPS[0].y)"],
  ['bonfire', 1, "spawnProp('crate', X, -10)", "for (let i = 0; i < 40; i++) FLAMES.push({ x: PROPS[0].x, y: PROPS[0].y, vx: 0, vy: 0, t: 0, life: 3, r: 3, hot: 0 })"], // a flamethrower
  ['live', 1, "cast('tidal', X, -10)", "cast('lightning', X, -5)"],
  ['live', 1, "puddle(bodyX(), 900, null)", "ev('shock', bodyX() + 30, -4, 50)"], // spilled water and a stun gun
  ['rocket', 1, "spawnProp('gascyl', X, -10)", "cast('fireball', PROPS[0].x, PROPS[0].y)"],
  ['fuel', 1, "spawnProp('gascan', X, -10)", "for (let i = 0; i < 12 && PROPS.length; i++) propBullet({ E: 2500 }, PROPS[0].x - 60, PROPS[0].y, 1, 0, 200)", "ev('fire', X, -5, 60)"],
  ['ice', 1, "ev('water', X, -1, 60)", "cast('freeze', X, -5)"],
  ['window', 3.5, "spawnProp('cabinet', X, -10)", "cast('acid', PROPS[0].x, PROPS[0].y)"],
  ['window', 3.5, "spawnProp('lowbox', X, -10)", "const m = newMix(); m.sa = m.w = 300; m.vol = 600; puddle(PROPS[0].x, 900, mixProf(m))"], // spilled sulfuric acid
  ['steam', 1, "ev('water', X, -1, 60)", "cast('fireball', X, -5)"],
  ['wind', 1, "ev('oil', X, 0, 60); ev('fire', X, 0, 30)", "cast('windcutter', X, -30)"],
  ['circuit', 1, "for (let x = 0; x < 130; x += 8) POOLS.push({ x: bodyX() + x, w: 6, a: 0.7 })", "cast('lightning', X, -5)"],
  ['frozenfire', 1, "ev('oil', X, 0, 60); ev('fire', X, 0, 30)", "cast('freeze', X, -10)"],
  ['song', 1.5, "ev('water', X, 0, 60)", "ev('cold', X, -5, 70)", "cast('scream', X, -60)"],
  ['glass', 1, "cast('sandstorm', X, -30)", "cast('lightning', X, -5)"],
  ['storm', 1, "ev('water', X, 0, 90)", "cast('gravflip', X, -40)"],
  ['ghost', 2.5, "ev('steam', bodyX(), -50, 60, { n: 30 })", "stabAt(SEG.abd, 8, 0, 0, [])"],
  ['thorns', 1, "for (let x = -40; x < 50; x += 10) POOLS.push({ x: X + x, w: 14, a: 0.8 })", "cast('freeze', X, -5)"],
  ['twister', 1, "ev('oil', X, 0, 60); ev('fire', X, 0, 30)", "cast('whirl', X, -30)"],
  ['prism', 1, "spawnProp('crate', X, -10)", "ev('cold', PROPS[0].x, PROPS[0].y, 40)", "cast('laser', PROPS[0].x, PROPS[0].y)"],
  ['firefly', 1, "ev('oil', X, 0, 60); ev('fire', X, 0, 30)", "cast('bees', X, -60)"],
];

test('chain reactions, breaking and the acid window', { timeout: 150000 }, async (t) => {
  const g = await openGame({ map: 'hall', width: 480, height: 240, scale: 0.5 });
  const wait = async (s) => { for (let i = 0; i < s * 4; i++) await g.run(() => adv(0.25)); }; // in slices, or the software canvas chokes
  try {
    await g.run(() => { GPUR.on = false; window.oops = []; const e = console.error; console.error = (...a) => { oops.push(String(a[0]?.stack || a[0])); e(...a); }; });
    const missing = [];
    for (const [id, s, ...steps] of MIX) {
      await g.run(() => { reset(); const f = BL_ROOM.found(); for (const k in f) delete f[k]; adv(0.25); window.X = Math.min(ROOM - 90, bodyX() + 110); });
      for (const code of steps) { await g.run((c) => { const ev = BL_ROOM.ev; eval(c); }, code); await wait(s); }
      if (!(await g.run((k) => BL_ROOM.found()[k], id))) missing.push(id + ': ' + steps.join(' + '));
    }
    assert.deepEqual(missing, []);
    assert.deepEqual(await g.run((ids) => BL_ROOM.BOOK.map((b) => b[0]).filter((k) => !ids.includes(k)), MIX.map((m) => m[0])), [], 'every reaction in the book is tested');

    const r = await g.run(() => {
      const o = {}, put = (k) => { reset(); adv(0.2); const p = spawnProp(k, 150, -10); adv(0.4); return p; };
      let p = put('crate'); explode(p.x - 40, -20, 1); adv(0.2); o.c4 = PROPS.includes(p); o.boards = PROPS.filter((q) => q.type === 'plank').length;
      p = put('crate'); let n = 0; while (PROPS.includes(p) && n < 60) { propBullet({ E: 1800 }, p.x - 100, p.y, 1, 0, 300); n++; } o.shots = n;
      p = put('cabinet'); BL_ROOM.ev('acid', p.x, p.y, 20); for (let i = 0; i < 20; i++) adv(0.2);
      const h = propPt(p, [p.bl.hole[0] - p.ox, p.bl.hole[1] - p.oy]), a = { E: 300 }, b = { E: 300 };
      propBullet(a, h.x - 80, h.y, 1, 0, 200); propBullet(b, h.x - 80, h.y - 45, 1, 0, 200); o.hole = [a.E, b.E];
      reset(); adv(0.2); BL_ROOM.ev('water', bodyX(), 0, 60); BL_ROOM.ev('shock', bodyX() + 40, -4, 40); adv(0.3); o.down = V.rise < 0.5;
      return o;
    });
    t.diagnostic('crate breaks after ' + r.shots + ' rifle shots');
    assert.equal(r.c4, false, 'C4 breaks a crate'); assert.ok(r.boards >= 2);
    assert.ok(r.shots > 2 && r.shots < 15, 'rifle shots for a crate: ' + r.shots);
    assert.deepEqual(r.hole, [300, 0], 'a pistol shot passes the acid hole and stops in the steel beside it');
    assert.ok(r.down, 'the puddle drops him');
    assert.deepEqual(await g.run(() => oops.slice(0, 3)), []); assert.deepEqual(g.errors, []);
  } finally { await g.close(); }
});
