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
