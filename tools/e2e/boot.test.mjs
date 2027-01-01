import test from 'node:test';
import assert from 'node:assert/strict';
import { openGame } from './game.mjs';

test('the built game boots, resets and runs every room without errors', async () => {
  const g = await openGame();
  try {
    const r = await g.run(() => {
      const out = {};
      for (const m of ['closet', 'room', 'hall', 'warehouse', 'field']) { setMap(m); reset(); adv(0.5); out[m] = P.every((p) => Number.isFinite(p.x + p.y)) && !V.dead; }
      out.tools = TOOLS.length;
      return out;
    });
    for (const m of ['closet', 'room', 'hall', 'warehouse', 'field']) assert.ok(r[m], m);
    assert.ok(r.tools >= 522, 'tools ' + r.tools);
    assert.deepEqual(g.errors, []);
  } finally { await g.close(); }
});
