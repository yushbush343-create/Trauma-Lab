// Shared by the two item tests: uses every item once on him, and runs the outcome checks.
import assert from 'node:assert/strict';
import { openGame } from './game.mjs';

export async function everyItem(cats, outcomes) {
  const g = await openGame({ map: 'hall', width: 480, height: 240, scale: 0.5 });
  // counts in game time: hits and the first moments run in slow motion, so a fixed number of steps can fall short
  const wait = async (s) => { const t0 = await g.run(() => T); for (let i = 0; i < s * 16; i++) if (await g.run(() => (adv(0.25), T)) - t0 >= s - 0.01) break; };
  try {
    await g.run(() => { GPUR.on = false; window.oops = []; const e = console.error; console.error = (...a) => { oops.push(String(a[0]?.stack || a[0])); e(...a); }; window.EV = 0; const v = BL_ROOM.ev; BL_ROOM.ev = function () { EV++; return v.apply(this, arguments); }; });
    const ids = await g.run((c) => Object.keys(BL_ITEMS.USE).filter((k) => c.includes(TOOL[k].cat)), cats), bad = [];
    for (const id of ids) {
      await g.run((id) => { reset(); oops.length = 0; EV = 0; adv(0.2); BL_TRAPS.place('crate', bodyX() + 170, -10); EV = 0; const c = chest(); if (TOOL[id].cat === 'thrown') BL_ITEMS.toss(id, c.x - 110, c.y - 10, 900, -90); else BL_ITEMS.use(id, c.x, c.y, 1, 0); }, id);
      await wait(0.75);
      const look = () => g.run((id) => { // every item starts a chain reaction (calls ev) or joins one (answers the room)
        const I = BL_ITEMS, d = I.STATE[id] || I.CHEMS[id] || {}, joins = EV > 0 || Object.keys(d.on || {}).length > 0 || I.ENT.some((e) => I.LIVE[e.kind].on) || (V.bl?.st || []).some((s) => I.STATE[s.id].on);
        return [oops[0], joins, Number.isFinite(V.blood + P[0].x)];
      }, id);
      let r = await look();
      if (!r[0] && !r[1]) { // some wait for a wound, a few seconds, or his death
        await g.run((id) => { if (id === 'm_phoenix') die('test'); else stabAt(SEG.chest, 10, 0, 0, []); }, id);
        for (let k = 0; k < 6 && !r[0] && !r[1]; k++) { await wait(1); r = await look(); }
      }
      if (r[0] || !r[1] || !r[2]) bad.push(id + ' ' + JSON.stringify(r));
    }
    assert.deepEqual(bad, []);
    const failed = [];
    for (const [name, s, setup, check] of outcomes) {
      let r; // he has moods of his own and sometimes walks off, so each outcome gets up to three tries
      for (let k = 0; k < 3 && !(r && r[0]); k++) {
        await g.run((c) => { reset(); adv(0.25); window.me = () => bodyX(); window.I = BL_ITEMS; window.M0 = {}; (0, eval)(`(() => { ${c} })()`); }, setup);
        await wait(s);
        r = await g.run((c) => { const v = (0, eval)(`(() => (${c}))()`); return [!!v, JSON.stringify(M0)]; }, check);
      }
      if (!r[0]) failed.push(name + ' ' + r[1]);
    }
    assert.deepEqual(failed, []); assert.deepEqual(g.errors, []);
    return ids.length;
  } finally { await g.close(); }
}
