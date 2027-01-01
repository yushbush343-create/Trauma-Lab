// Phase 2: he notices powers that miss him, and the old body bugs stay fixed.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { openGame } from './game.mjs';

describe('phase 2', { concurrency: 2 }, () => {
  test('he notices powers that miss him', { timeout: 150000 }, async (t) => {
    const g = await openGame({ map: 'hall', width: 480, height: 240, scale: 0.5 });
    try {
      const ids = await g.run(() => {
        const glow = gfxFrame; let n = 0; // the glow layer changes nothing he does and is slow without a real GPU
        gfxFrame = function () { if (++n % 6 === 0) return glow.apply(this, arguments); };
        return TOOLS.filter((t) => t.cat === 'power').map((t) => t.id);
      });
      const calm = [], every = +(process.env.EVERY || 4); // EVERY=1 checks all of them, in about two minutes
      for (const id of ids.filter((_, i) => i % every === 0)) {
        if (await g.run((id) => {
          reset(); adv(0.15);
          const c = chest(), acts = new Set();
          cast(id, c.x + 235, c.y);
          for (let i = 0; i < 9; i++) { adv(0.15); acts.add(V.act); }
          return [...acts].every((a) => a === 'calm' || a === 'alert');
        }, id)) calm.push(id);
      }
      t.diagnostic('ignored: ' + (calm.join(', ') || 'none'));
      assert.ok(calm.length <= 2, 'powers he ignores: ' + calm.join(', '));
      assert.deepEqual(g.errors, []);
    } finally { await g.close(); }
  });

  test('the quick bar works and body bugs stay fixed', { timeout: 120000 }, async () => {
    const g = await openGame({ map: 'hall' });
    try {
      const r = await g.run(() => {
        const o = {};
        reset(); adv(1); stabAt(SEG.chest, 10, 0, 0, []); // stab twitch: he used to run back and forth
        let turns = 0, was = 0;
        for (let i = 0; i < 30; i++) { adv(0.1); const d = Math.abs(V.walk) > 0.3 ? Math.sign(V.walk) : 0; if (d && was && d !== was) turns++; if (d) was = d; }
        o.turns = turns;
        reset(); adv(0.2); // arrow in a part that is then cut off
        ARSTUCK.push({ k: 'bow', seg: SEG.nearThigh, s: 28, w: 0, ds: 0, dw: 1, depth: 4, z: 0, wd: null, t: T });
        cutLimbAt(SEG.nearThigh, 20, []);
        o.arrow = [ARSTUCK[0].seg !== SEG.nearThigh, ARSTUCK[0].s < ARSTUCK[0].seg.len];
        reset(); adv(0.2); addPerson('f'); adv(0.3); mindS(); V.mind.brave = 0.9; // a brave one presses on the bleeding
        const other = BODIES[0];
        withBody(other, () => { V.rise = 0; V.riseCD = T + 60; for (let i = 0; i < 3; i++) addWound(SEG.abd, { type: 'cut', s: 3 + 2 * i, w: 0, s2: 5 + 2 * i, w2: 1, r: 0.5, bleed: 1.5, d: 1, dw: 0, ds: 0 }); });
        const acts = new Set(); for (let i = 0; i < 20; i++) { adv(0.2); acts.add(V.act); }
        o.help = acts.has('helping');
        for (const id of ['bees', 'laser', 'quake']) selectTool(id);
        BL_QUICK.toggle('laser'); setView('front'); BL_QUICK.use('bees');
        o.quick = [BL_QUICK.slots()[0], view, tool, document.querySelectorAll('#nowRec .q').length];
        BL_QUICK.toggle('laser');
        return o;
      });
      assert.ok(r.turns <= 1, 'turned around ' + r.turns + ' times after a stab');
      assert.deepEqual(r.arrow, [true, true]);
      assert.ok(r.help);
      assert.deepEqual(r.quick.slice(0, 3), ['laser', 'side', 'bees']);
      assert.deepEqual(g.errors, []);
    } finally { await g.close(); }
  });
});
