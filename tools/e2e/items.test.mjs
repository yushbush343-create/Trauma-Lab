// Phase 5: 20 throwables and 40 chemicals.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { everyItem } from './items.mjs';
import { openGame } from './game.mjs';

const toss = (id) => `const c = chest(); I.toss('${id}', c.x - 110, c.y - 10, 900, -90);`;
// [what should happen, seconds, set it up, true when it did]
const OUT = [
  ['acid potion burns him', 1, toss('th_acid'), 'woundCount() > 0'],
  ['the swap pearl moves him to the crate', .75, "BL_TRAPS.place('crate', me() + 190, -10); M0.x = me(); " + toss('th_pearl'), 'Math.abs(me() - M0.x) > 60'],
  ['the harpoon reels him in', 1.5, 'M0.x = me(); ' + toss('th_harpoon'), 'me() < M0.x - 30'],
  ['the boomerang comes back', 2.5, toss('th_boom'), 'I.FLY.length === 0 && woundCount() > 0'],
  ['a geyser lifts him', 1.5, "I.use('ch_fizz', me(), -40)", 'P[SEG.head.a].y < -190'],
  ['mites eat a crate', 2.5, "BL_TRAPS.place('crate', me() + 130, -10); I.H.pud('ch_mites', me() + 90, 26)", "!PROPS.some((p) => p.type === 'crate' && p.hp > 70)"],
  ['rust water eats steel', 2, "BL_TRAPS.place('lowbox', me() + 130, -10); adv(.3); M0.h = PROPS[0].hp; I.H.pud('ch_rust', PROPS[0].x, 26)", "!PROPS.some((p) => p.type === 'lowbox' && p.hp > M0.h - 30)"],
  ['drying powder drinks a puddle', 1, "BL_ROOM.ev('water', me() + 120, 0, 50); adv(.3); M0.a = BL_ROOM.F.filter((c) => c.w > .1).length; I.use('ch_dry', me() + 120, -20)", 'M0.a > 0 && !BL_ROOM.F.some((c) => c.w > .1)'],
  ['gold stops the bleeding', 1, "stabAt(SEG.chest, 10, 0, 0, []); const c = chest(); I.use('ch_gold', c.x, c.y)", "(V.bl?.st || []).some((s) => s.id === 'gold' && segs[s.q].wounds.every((w) => !(w.bleed > 0)))"],
  ['cement holds his feet', 2, "I.use('ch_cement', me(), -4); adv(1); M0.x = me(); V.fear = 1; BL_THREAT.add({ x: me() - 60, y: -60, kind: 'fire' })", 'Math.abs(me() - M0.x) < 25'],
  ['echo water repeats the last event', 2, "M0.n = 0; const v = BL_ROOM.ev; BL_ROOM.ev = function (k) { if (k === 'fire') M0.n++; return v.apply(this, arguments); }; BL_ROOM.ev('fire', me() + 150, 0, 30); I.use('ch_echo', me() + 150, -10)", 'M0.n >= 2'],
  ['quick beads pass lightning along', .5, "const e = I.H.pud('ch_beads', me() + 90, 26); adv(1); window.Z = 0; const a = emitSound; emitSound = function (k) { return a.apply(this, arguments); }; M0.v = V.pain; BL_ROOM.ev('shock', e.x, -2, 40)", "I.ENT.some((e) => e.id === 'ch_beads' && e.eshock != null)"],
];
test('throwables and chemicals', { timeout: 280000 }, async () => { assert.equal(await everyItem(['thrown', 'chem'], OUT), 60); });
test('undo takes back a new item used by touch', { timeout: 60000 }, async () => {
  const g = await openGame({ map: 'hall', width: 740, height: 340, scale: 1 });
  try {
    for (const t of ['th_acid', 'm_kintsugi', 'su_dye']) {
      const at = await g.run((t) => { reset(); adv(.3); selectTool(t); const c = chest(), r = cv.getBoundingClientRect(); return [r.left + VX + c.x * VS, r.top + VY + c.y * VS]; }, t);
      await new Promise((r) => setTimeout(r, 1700));
      const n = await g.run(() => BL_SCENE.undos);
      await g.page.touchscreen.tap(at[0], at[1]); await g.run(() => adv(.3));
      assert.ok(await g.run(() => BL_SCENE.undos) > n || n === 6, t + ' was not recorded');
      assert.equal(await g.run(() => { const k = BL_SCENE.undo(); return k && !(V.bl?.st || []).length && !BL_ITEMS.FLY.length && !BL_ITEMS.ENT.length && woundCount() === 0; }), true, t + ' was not undone');
    }
    assert.deepEqual(g.errors, []);
  } finally { await g.close(); }
});
