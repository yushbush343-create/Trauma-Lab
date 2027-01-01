// Phase 5: 60 syringes and 15 surgery tools, and a scene saved in the middle of all of it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { everyItem } from './items.mjs';

const arm = "const q = segs.find((s) => s.id === 'nearForearm'), a = P[q.a], b = P[q.b]; M0.n = segs.length;";
const OUT = [
  ['Kintsugi serum stops the bleeding', .75, "stabAt(SEG.chest, 10, 0, 0, []); I.give('m_kintsugi', SEG.chest)", 'SEG.chest.wounds.every((w) => !(w.bleed > 0))'],
  ['the second heart takes over', .75, "I.give('m_heart2', SEG.chest); V.arrest = true", '!V.arrest && V.hr > 60'],
  ['Take-back shot puts him back', 5.5, "M0.x = me(); I.give('m_takeback', SEG.chest); stabAt(SEG.chest, 10, 0, 0, []); for (const p of P) { p.x += 90; p.px += 90; } V.anchorX = me()", 'Math.abs(me() - M0.x) < 40 && woundCount() === 0'],
  ['Shared pain hurts the other one', 1, "addPerson('f'); adv(.3); I.give('m_share', SEG.chest); adv(.2); stabAt(SEG.chest, 10, 0, 0, [])", "woundCount() === 0 && BODIES.some((b) => withBody(b, () => woundCount() > 0))"],
  ['the Phoenix dose brings him back', 4, "I.give('m_phoenix', SEG.chest); adv(.3); die('test')", '!V.dead'],
  ['Clean burn clears a disease', 1.5, "I.give('d_moss', SEG.chest); I.give('m_clean', SEG.chest)", "!V.bl.st.some((s) => s.id === 'd_moss')"],
  ['the spore crown spreads', 6, "addPerson('f'); adv(.2); I.give('d_spore', SEG.head)", "BODIES.some((b) => withBody(b, () => (V.bl?.st || []).some((s) => s.id === 'd_spore')))"],
  ['moss climbs to other limbs', 5, "I.give('d_moss', SEG.chest)", "V.bl.st[0].on_.length > 1"],
  ['an egg pox hatches', 1, "I.give('d_eggs', SEG.chest).t0 = T - 7.8", 'V.pain > 3'],
  ['the bone saw takes the arm off', 2.5, arm + "I.use('su_saw', (a.x + b.x) / 2, (a.y + b.y) / 2)", "!SEG.nearForearm?.connected || segs.length > M0.n || segs.some((s) => s.wounds.some((w) => w.type === 'stump'))"],
  ['bone screws mend a break', .75, "const b = SEG.nearForearm.bones[0]; b.broken = true; b.hp = 0; I.give('su_screw', SEG.nearForearm, { ps: 8, pw: 0 })", '!SEG.nearForearm.bones[0].broken'],
  ['the skin printer heals', 3.5, "stabAt(SEG.chest, 10, 0, 0, []); I.give('su_print', SEG.chest)", 'SEG.chest.wounds.length === 0'],
  ['puppet strings walk him', 3, "I.give('su_strings', SEG.chest).hx = me() + 110; M0.x = me()", 'me() > M0.x + 40'],
  ['a scene keeps states and puddles', .5, "I.give('d_void', SEG.abd); I.H.pud('ch_ink', me() + 90, 26); adv(.3); M0.s = JSON.stringify([V.bl.st.map((s) => s.id), I.ENT.map((e) => e.kind + e.id)]); const t = BL_SCENE.take(); reset(); adv(.3); BL_SCENE.put(t); M0.l = JSON.stringify([V.bl.st.map((s) => s.id), I.ENT.map((e) => e.kind + e.id)])", "M0.s === M0.l && V.bl.st.length === 1 && I.ENT.length === 1"],
];
test('syringes and surgery tools', { timeout: 280000 }, async () => { assert.equal(await everyItem(['drugs', 'med'], OUT), 75); });
