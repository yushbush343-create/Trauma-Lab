import test from 'node:test';
import assert from 'node:assert/strict';
import { openGame } from './game.mjs';

test('speed test is in Options, turns itself off and reports honest numbers', async () => {
  const g = await openGame();
  try {
    const r = await g.run(() => {
      const row = OPTUI.some((x) => x[0] === 'blBench');
      const s = BL_BENCH.stats([...Array(95).fill(20), ...Array(5).fill(100)]);
      OPT.blBench = true; applyOpt('blBench');
      return { row, s, off: OPT.blBench === false, people: BODIES.length, panel: !!document.getElementById('blBench') };
    });
    assert.ok(r.row && r.off && r.panel);
    assert.equal(r.people, 2); // besides the one who is always there
    assert.deepEqual(r.s, { fps: 42, low: 10, worst: 100, frames: 100 });
    assert.deepEqual(g.errors, []);
  } finally { await g.close(); }
});
