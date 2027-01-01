// Items from scratch: a mod item may leave out `base`. It gets a neutral stand-in so every registrar works,
// and its own sprite / sound / numbers (f.*) override the look, sound and stats.
(function () {
  const DEF = { firearm: 'pistol', melee: 'knife', prop: 'crate', drug: 'painkiller', ammo: 'fmj', condition: null, outfit: null, scene: null };
  const orig = ModAPI.registerItem;
  ModAPI.registerItem = function (e) {
    if (e && !e.base && DEF[e.type]) e = Object.assign({}, e, { base: DEF[e.type], scratch: true });
    return orig.call(ModAPI, e);
  };
  window.BL_MODS = { DEF };
})();
// Phones: a finger lifted over a button (not the canvas) never reached endPointer, leaving a ghost touch that read as a pinch.
['pointerup', 'pointercancel'].forEach(t => window.addEventListener(t, e => { try { if (e.target === cv) return; PTRS.delete(e.pointerId); if (PTRS.size < 2) pinch = null; } catch (x) {} }, true));
// Patch notes: add this update to the game's own What's new list.
CHANGELOG.unshift([CHANGELOG[0][0], 'Mods and fixes', [
  '40 new powers in the Powers tab: wind blades, vines, anvil drop, time stop, gravity flip, time rewind, blink, bee swarm, crows, bear traps, puppet strings and more.',
  'Mods can change anything. JS mods are marked CODE and stay off until you allow each one in the Mods menu.',
  'A whole .html page can be a mod: press Play in the Mods menu to open it in a sealed frame that cannot touch your saves.',
  'Items from scratch: a mod gun, blade, prop or drug no longer needs a base item. Give it your own picture, sound and numbers.',
  'Ultra serum regrows limbs about 3x faster.',
  'The brain matters: taking it out kills at once, taking both lungs out stops breathing, taking the eyes blinds.',
  'A fast pinch can no longer slam the zoom; on phones, no ghost touch after lifting a finger over a button.',
  'Nothing can fling a body faster than 40 m/s.',
  'The log says she/her for a female subject (English).'
]]);
CHANGELOG.unshift([CHANGELOG[0][0], 'Chain Reaction, part 1: he sees it coming', [
  'He notices every power now, even one that misses: he ducks beams, covers his ears, swats bees, holds his breath, hops when the floor moves.',
  'He remembers. Burn him once and he panics sooner the next time. After a few times, just picking that power up scares him.',
  'He plays dead, but his heart rate gives him away. He stops, drops and rolls. He hides behind somebody else. A brave bystander presses on the wounds.',
  'Quick bar at the bottom: hold a slot or tap the star to pin a tool, tap the dice for a surprise.',
  'Fixed: running back and forth after a stab, blades stuck in bone, arrows left floating after a limb is cut, prosthetics coming off when you lift him.',
  'Options has a speed test: three people and five big powers, and it shows the real fps.'
]]);
CHANGELOG.unshift([CHANGELOG[0][0], 'Chain Reaction, part 2: the room fights back', [
  '18 chain reactions. Fire, water, cold, lightning, acid, wind, sound and gravity now change each other and the room. The book icon at the bottom shows which ones you have found and what to mix for the rest.',
  'Props break. Crates burn and fall apart into boards you can pick up, steel gets eaten by acid until you can shoot through the hole, canisters blow, gas cylinders take off.',
  'Try: lightning on a trail of his blood, cold on a fire, a scream in a frozen room, zero gravity over a puddle, a whirlwind through flames.',
  'Powers light the room, the floor and his skin in their own colour.',
  'Burn marks, ice, glass, oil and water stay on the floor until they melt, dry or you reset.',
  'Rapid fire no longer strobes the whole room.'
]]);
CHANGELOG.unshift([CHANGELOG[0][0], 'Chain Reaction, part 3: the trap kit', [
  '43 new props, devices and triggers: table saw, crusher, swap doors, gravity plate, piñata, spring box, tesla coil and more',
  'Mount holds whatever you used last: any gun, melee weapon or power, ready to be set off',
  'Triggers that read him: a heartbeat trigger, one that hears screams, one that tastes blood, one that feels someone fall',
  'Weld, hinge, spring, motor and chain join any two things, people included. Wires link a trigger to as many devices as you like',
  'Undo takes you back to just before your last move. Six scene slots keep everything as it is, wounds and traps included',
]]);
CHANGELOG.unshift([CHANGELOG[0][0], 'Chain Reaction, part 4: 135 new things to try', [
  '20 throwables: a storm in a bottle, a pearl that swaps him with a prop, a harpoon that reels him in, a rubber chicken that hits harder with every bounce',
  '40 chemicals: gravity paint, living ink with arms, time syrup, acid that crawls after him, a drop that opens a hole in the floor',
  '30 strange medicines: gold that closes wounds, a ghost that takes the next five hits, a shot that takes back the last five seconds, a phoenix',
  '30 new diseases: a candle on his head that melts him, a second face that argues with him, a choir of mouths, a dance nobody can stop',
  '15 operating tools: puppet strings, a bone saw, a rib spreader with the heart right there, ants that bite wounds shut',
  'Every one of them starts a chain reaction or changes what the next one does. All of them can go in a mount and be set off by a trap',
]]);
// Brain matters: a brain taken out kills at once; with both lungs out he stops breathing.
(function () {
  const dm = drawMelee; let bad = 0;
  drawMelee = function () {
    const r = dm.apply(this, arguments);
    try {
      if (!V.dead && bad < 3) {
        if (ORG.brain.out && SEG.head.connected) { const g = OPT.god; OPT.god = false; die('brain removed'); OPT.god = g; }
        else if (ORG.lungL.out && ORG.lungR.out) V.resp = 0;
        if (V.eyesOut || ORG.eye.out) V.vision = 0;
      }
    } catch (e) { bad++; }
    return r;
  };
})();
// English log: say she/her for a female subject.
(function () {
  const M = { he: 'she', He: 'She', his: 'her', His: 'Her', him: 'her', Him: 'Her', himself: 'herself', Himself: 'Herself' };
  const el = emitLog;
  emitLog = function (e, i) {
    if (FEMALE && LNG === 'en' && typeof e === 'string') e = e.replace(/\b(he|He|his|His|him|Him|himself|Himself)\b/g, w => M[w]);
    return el.call(this, e, i);
  };
})();
