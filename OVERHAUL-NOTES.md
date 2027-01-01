# Overhaul "Chain Reaction" (branch claude1): progress memo

Sandbox only. No new modes, no story. main and chatbbt stay as they are. Plan: five phases, each ends in an APK.

How it is built: one source file per system in tools/, injected into index.html by `python3 tools/build_guns.py` like the earlier packs.
Tests that open the real game: `npm install --prefix tools/e2e`, then `CHROME=/path/to/chrome npm test --prefix tools/e2e`.

## Phase 1: safe base
- [x] Builds use one fixed key once the SIGNING_KEY secret exists (SIGNING.md). The key is never in the repo. Without the secret the build still works, with a throwaway key.
- [x] versionCode follows the GitHub build number.
- [x] Speed test in Options > Display (tools/blbench.js): 3 people, 5 big powers, 12 seconds, shows fps.
- [x] tools/e2e: headless Chrome plays the shipped index.html on every push.
- [ ] Owner: add SIGNING_KEY. Owner: run the speed test on the Tecno Spark 10 Pro.

## Phase 2: he sees it coming (tools/blreact.js, tools/blquick.js)
- [x] Every power reports a threat (kind + place). `BL_THREAT.add({x, y, kind})` is open to any later system: traps and chain reactions should call it. 16 kinds, each with its own pose and words. 186 of 188 powers get a reaction when they miss by 2.35 m (it was 3).
- [x] He learns: what was near when it hurt is feared sooner next time; after three times, picking the power up is enough to make him back off.
- [x] Plays dead (the monitor still shows his heart rate), stop-drop-and-roll, hides behind somebody else, a brave bystander presses on a wound (bleeding really slows), swims up in a full tank, holds his worst wound.
- [x] Quick bar: 8 slots, long press or star to pin, dice for a random tool, switches to the side view by itself for side-only tools.
- [x] Old bugs: stab "twitch" (he ran back and forth because the far wall changed when he crossed the middle), blade bitten into bone could not be pulled, arrow or blade in a part that is cut off stayed on the stump, prosthetics came off when he was lifted (too light for the joint solver).
- Still open from the old list: swab crash and operating screens (not touched, they are outside the sandbox loop), GPU strobe on rapid fire (phase 3).
- Tests: tools/e2e/react.test.mjs. `EVERY=1` checks all powers.

## Phase 3: the room fights back (tools/blfx.js, tools/blroom.js)
- [x] One system: `BL_ROOM.ev(kind, x, y, r, o)`, kinds fire water cold shock acid wind vortex blast impact sound grav beam light sand oil swarm steam. Floor = 20 cm cells (w ice oil fire sand glass thorn burnt). Props carry `p.bl` (heat burn wet frost acid hole) and `p.hp`. Anything new should only call ev().
- [x] 18 reactions in `BL_ROOM.BOOK` (combo book, saved in localStorage blCombos). The seven from the plan plus: blood circuit, frozen fire, shatter song, lightning glass, floating storm, ghost steam, blood thorns, fire twister, prism break, firefly swarm, fuel bomb.
- [x] Sources: powers (EXTRA and BASE tables at the end of blroom.js), explosions, bullets, swung melee, elemental melee and gun effects (wraps BL_MELEE.E), stun and taser, any flame in FLAMES, spilled chemicals in WPOOLS.
- [x] New props come from `BL_ROOM.define(type, {name, m, e, mu, blMat, hp, build, draw, blStep, blHeat, blBreak})`. plank and scrap are wreckage.
- [x] Light: `BL_FX.light(x, y, r, colour, alpha, life, flicker)`, called from gfxFrame through BL_GFX. Particles of the packs light the room by themselves. Strobe fix: BL_STROBE.
- Cost on a desktop without a GPU: idle frame unchanged (12 ms), five powers and three people 25.6 ms against 23.9 ms before.
- T restarts at 0 on reset: anything that stores T outside V must be cleared in reset.
- Not synced to multiplayer guests.
- Tests: tools/e2e/room.test.mjs sets off every reaction in the book.

## Phase 4: the trap kit (tools/bltraps.js, tools/blsave.js)
- [x] 43 props, devices and triggers in `BL_TRAPS.K`. A device has `act`, a trigger calls `trip(p)`. A trigger with no wire sets off the nearest device. `BL_TRAPS.{place, join, wire, trip, set, JO}`.
- [x] Mount and echo box: they hold or repeat the last thing used (gun, melee weapon, power; items too through `window.BL_ITEMS.use(id, x, y, dx, dy)`).
- [x] Joints (weld hinge spring motor chain) between props, people, walls. Wires and joints point at `p.uid`, never at the object, so scenes can be saved.
- [x] Undo (six steps, a picture of the room before you act) and six scene slots: `BL_SCENE`. Built on the multiplayer snapshot (snapTake, snapInstall) plus what that leaves out: previous point positions, typed arrays, joints, the floor (`BL_ROOM.save/load`). JSON turns typed arrays into plain objects and that gave NaN bodies: always go through pack/unpack in blsave.js.
- A system that keeps state outside V, PROPS and the snapshot lists must add it to BL_SCENE.take and put.
- The undo picture costs about 80 ms on a desktop without a GPU; it waits 60 times its own cost before the next one. Watch for a hitch on the phone.
- Not synced to multiplayer guests, and undo is off while online.
- Tests: tools/e2e/traps.test.mjs (every prop placed, drawn and set off; 15 traps checked by what they do; exact save and load; undo).

## Phase 5: new content (tools/blitems.js, tools/blsyr.js, tools/blsurg.js)
- [x] 20 throwables (THROW), 40 chemicals (CHEMS), 30 medicines and 30 diseases (STATE m_ and d_), 15 surgery tools (STATE su_). All are plain tools in their own menu group (`shelf(cat, name, ids)` writes into SUBG).
- Three stores, all plain data so scenes save them: FLY (in the air), ENT (stays in the room, rules in LIVE), `V.bl.st` (what is going on in one body, rules in STATE).
- An item joins chain reactions two ways: it calls `ev(kind, ...)`, or its `on: { fire() {}, shock() {} }` answers an event near it. Every event goes through window.BL_ON_EV. Answers never trigger more answers in the same step (`quiet`), so nothing can loop forever.
- To add one: give it n, d, g (glyph in GL), c (colour), dur, tick, draw and on. The tests pick it up by themselves.
- Walking moves his anchor every step, so freezing points does not hold him. Use `hold(strength, seconds)`.
- Names that bite: the game has globals called W, N, G, T, P, V and FACE. A const with the same name inside a pack hides them.
- Tests wait in game time (T), not in steps: the first moments and big hits run in slow motion.
- Tests: items.test.mjs and medicine.test.mjs use all 135 once, check that each starts or joins a reaction, and check 26 outcomes.

## Overhaul 2, phase 1: stopped half way (2027-01-02)
The owner chose to make a new game with its own engine, so this phase ends here. Nothing below is half-built on the branch: the open points were not started.
- [x] Start: weapon pictures are painted when first looked at (`modLazy`, patched in by build_guns.py). 14 to 15 s before, about 6 s after, same headless desktop test. 2 to 3 s of what is left is the test machine's software graphics.
- [x] The game's packed word tables now remember what they unpacked (`blMemo`, build_guns.py). A picture for undo went from about 130 ms to 10 to 12 ms, a second with three people from about 180 ms to 130 ms of work.
- [x] Crash with big props packed tight: two fixed props in contact, or a fixed prop touching the floor, divided by zero mass. Test: traps.test.mjs packs every prop.
- [x] Undo goes back exactly one move. A move is one touch; quick taps with one tool (under 0.4 s apart) count as one move. Dragging by hand counts when he was really grabbed.
- [ ] Not started: effects that lower themselves, menu for 1,000+ items, 80 powers, stealing switch, new look.
- Not tested on a phone.
