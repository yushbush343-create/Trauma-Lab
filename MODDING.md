# Modding Bloody Lab with code

## Easiest: import inside the app
Open **Mods** on the start screen and tap the import button. Pick one or more `.js` / `.css` files (zip kits still work too). A "JS mods" box under the button lists what you imported, with a Remove button for each. A new mod runs immediately; restart the app to apply an updated or removed one.

If the game fails to start with JS mods on, they turn themselves off on the next launch; remove the bad mod, then tap **Turn on**.

## Or: the mods folder
Drop `.js` and `.css` files into the app's mods folder. Restart the app to reload them.

Folder on the phone (created on first launch):
`Android/data/com.abyn.bloodylab/files/mods/`
(Android 11+ hides `Android/data` from most file managers; use a USB cable / Android's "Files" app, or `adb push`.)

## Rules
- Files load in filename order (`01-base.js`, `02-extra.js`).
- `.js` runs after the game has booted, as `function(lab){ ... }`. `lab` is the game's `window.__lab`: `fire, frontFire, explode, stab, bladeStroke, spawnObj, inject, setView, selectTool, V, SEG, ORG, DR()`. Signatures are not documented; inspect them with `lab.explode.toString()` or `console.log`.
- `.css` is injected as a `<style>` tag.
- `AndroidMods.toast(text)` shows a message on screen.
- A mod that throws shows a toast naming the file; other mods still load.
- Mods are not sandboxed: only install code you trust.

The game also has its own zip-based mod kits (in-game Mods menu); those keep working.

See `mods-example/`.

## Built into the game
The 30 "Bloody Lab" melee weapons are part of the game itself, not a mod: they live in the `<script id="blMelee">` block at the end of `app/src/main/assets/index.html` and always load. They appear in the melee list under the "Bloody Lab" tag, each with its own shape, art and on-hit effect (burn, poison, cold, radiation, shock, explosion, limb removal, bone breaking and more). The weapon table is at the top of that block: add or tweak entries there.
Each weapon also has hit effects (sparks, flames, ice shards, poison, lightning, shockwaves, screen shake), a glowing swing trail, an animated glow on the blade and a hit sound. These are in the same block; each weapon's family is in `FAMOF`.

10 hammers (also in that block): Acid Maul (acid melts skin, muscle, bone), Glacier Hammer (freezes only the part it hits; two more blows shatter it), Concussion Mallet (knockout), Quake Hammer (tremor drops him), Plague Mallet (starts the game's wound infection: fever, then sepsis, treat with antibiotics), Meat Tenderizer (bruises, burst vessels), Cinder Maul (fire and blast), Jack Hammer (three blows per hit), Ripper Claw (punctures, flaps, drags), Blood Gavel (bursts internal vessels).

## Gun pack (built into the game)
New "Bloody Lab" guns are part of the game itself, in the `<script id="blGuns">` block at the end of `app/src/main/assets/index.html`. The source is `tools/blguns.js`; after editing it run `python3 tools/build_guns.py` to inject it into index.html. Each gun has its own projectile behaviour and wound effect.

Batch 1 (8): Cinder Pistol (fireball, ignites), Voltaic Revolver (lightning chains to 3 more parts), Ricochet Magnum (bounces, hits harder each time), Fuse Pistol (lodges, explodes after 3 s), Gravity Well Pistol (drags everything in), Hydra Rifle (splits into 3), Satellite Rifle (orbits, then dives in), Laser Cutter (instant slicing beam).

Batch 2 (8): Chrono Pistol (slows time), Amputator (takes the limb it hits), Pin Nailgun (nails parts to the wall), Hemo-Siphon (drains blood), Suture Gun (stitches wounds shut), Bounce Orb Launcher (bounces, then explodes), Mirror-Clone Gun (twin shot from the far side), Rail Gun (instant pierce).

Batch 3 (8): Frost Carbine (freezes the part, shatters on 2 more hits), Vitriol Spitter (6 acid globs), Sporebloom Carbine (lodges, blooms 4 times), Syringe Launcher (random drug per dart), Scalpel Storm Shotgun (10 spinning scalpels, real cuts), Osteo Spike Rifle (bone spike, breaks bone), Singularity Cannon (huge black hole, collapses in a blast), Chain Pistol (bullet jumps between parts).

Batch 4 (8): Seeker Needle (5 homing needles), Prism Shotgun (7 rainbow beams that refract), Maggot Spitter (larva eats deeper), Virus Dart Gun (fever in 5 waves), Leech Launcher (drains blood 7 s), Wasp Nest Cannon (nest bursts into 12 wasps), Gale Cannon (hurricane cone, no bullet), Meat Grinder Minigun (14 shots/s, tears flesh).

Geode Rifle (new from-scratch effect, 'Crystallize'): the hit part grows faceted crystal, it spreads to up to 4 neighbouring parts, they go stiff, then shatter in a chain that takes limbs off and throws shards. All of its state, spreading, rendering and shard physics are written in tools/blguns.js, not taken from the game's built-in effect helpers.

## Batch 6 (from-scratch effects)
Disintegrator (ash crumble), Spirit Cannon (spirit wave), Star-Fall Rifle (starfall), Cordyceps Rifle (fungal puppeteering), Chainsaw Shell Shotgun (lodged saw discs), Seismic Pile Driver (earth spikes + cracks), Phantom Pistol (soul rip: ghost double rises while body locks up).

## Melee pack 2 (tools/blmelee2.js, 20 weapons, each with its own native effect)
Plasma Saber (cauterise), Crescent Moon Blade (flying crescent on fast swings), Phase Edge (skin ignored, organ damage), Echo Blade (hit repeats twice), Prism Edge (cut refracts to three), Zipper Blade (limb unzips), Bloat Mallet (part inflates then pops), Tuning Fork (resonance shatters bone), Rift Kris (portal teleport), Hourglass Axe (withering), Sumi Blade (ink brushstroke detonates), Thorn Club (vines + blooms), Funeral Bell (toll shockwave), Nail Bat (lodged nails), Rib Spreader (retractor pries wound open), Ship Anchor (chained to floor), Halo Lance (piercing light beam), Soul Edge (soul stacks, release at 10), Lodestone Mace (magnetic fold), Voodoo Dagger (red thread mirrors pain to the paired limb).
Weapons are added to window.BL_MELEE.REG so the first pack's hooks call each weapon's fx(h). Build: python3 tools/build_guns.py.

## Melee pack 3 (appended to tools/blmelee2.js, 20 weapons)
Game-inspired (original designs): Chimera Blade (six spectral swords dive in), Reaper Scythe (reaping arc), Earth Cleaver (launch then slam + floor cracks), Heart Key (heart floats out and slams back), Voxel Pickaxe (pixel cubes), Gore Chainsaw (1s grind), Slab Cleaver (hit-stop + manga lines), Gambler's Dice Mace (d6 outcomes), Hell Fork (hellfire pillar), Giga Shears (SNIP).
Joke weapons: Poop on a Stick, Banana Club, Rubber Chicken, Spring Glove (POW!), Whoopee Hammer (stink cloud), Party Popper Cane, Tickle Duster, Anvil Hammer, Fishing Rod, Mega Swatter.
New engine bits: square/feather/star particles, comic text bursts, hit-stop helper, particle floor bounce.

## Melee pack 4 (keys 41-60, tools/blmelee2.js)
sakura_katana, sandstorm_khopesh, abyss_trident, cactus_club, candy_cleaver, circuit_blade, mummy_mace, pirate_cutlass, vampire_fang_dagger, snow_globe_hammer, jester_scythe, shadow_blade, mushroom_mace, lava_pick, thunder_drum, mirror_shard_blade, clockwork_axe, ghost_lantern_pole, bamboo_spear, comet_hammer. Each has its own native effect; exported lists on window.BL_MELEE2.

## Melee pack 5 (keys 61-80, tools/blmelee2.js)
kitsune_fan, viking_rune_axe, aztec_sun_blade, zeus_spear, pharaoh_ankh_staff, wizard_blade, robot_fist_hammer, pizza_cutter, squeak_hammer, pixel_sword, black_hole_mace, slime_blade, dragon_tooth_sword, lighthouse_pole, tornado_fan, coral_club, hex_cane, rocket_boot_bat, guillotine_cleaver, aurora_staff. All own native effects.

## Gun pack 2 (41-60) and reset fix
20 more guns in tools/blguns.js, each with its own native effect (list in GUN-PACK-2-NOTES.md). All gun/melee effect lists are cleared when the game resets (detected by the game swapping its MW array); new gun effect lists register through mk() into NEWL.
