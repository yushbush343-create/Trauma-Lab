# Melee pack 2 (20 new weapons) - progress memo

Rules from the user: native game code (not mods), each weapon unique with its own from-scratch effect + great visuals, no repeated effects, save work often (commit+push), keep memos.
Source: tools/blmelee2.js, injected as <script id="blMelee2"> by `python3 tools/build_guns.py` (builds both blocks).
Registers into window.BL_MELEE.REG so the existing pack's hooks (bladeStroke/stabAt/blunt2 -> apply -> w.fx) drive the effects. Spawn in tests: meleeSpawn('mod.bl_<key>', x, y); or call BL_MELEE.apply(w, seg, s, wd, x, y, 'cut', 600, 0, 1, 0).

PLAN (key - base - unique effect):
1 plasma_saber - katana - Cauterize: slice sears the wound shut (bleeding stops, glowing char line), burn added
2 crescent_blade - katana - Crescent wave: fast swing throws a flying crescent that cuts what it passes
3 phase_edge - katana - Phase: ignores skin, damages organs, ghost afterimage
4 echo_blade - machete - Echo: the hit repeats twice (ghost slashes) at the same spot
5 prism_edge - knife - Refraction: one cut splits into 3 light cuts
6 zipper_blade - machete - Zip: wound unzips along the part with visible teeth
7 bloat_mallet - hammer - Inflate: part swells then pops
8 tuning_fork - hammer - Resonance: stacking hits make the bone shatter
9 rift_kris - knife - Blink: struck part is teleported through a portal
10 hourglass_axe - axe - Withering: part ages grey and slows, sand drips
11 sumi_blade - machete - Ink mark: black brushstroke detonates 2s later
12 thorn_club - bat - Thorn vines wrap the part and bloom
13 funeral_bell - hammer - Toll: shockwave ring flings nearby limbs, fear
14 nail_bat - bat - Lodged nails stay in the part
15 rib_spreader - baton - Pry: wound pried wide, bones exposed
16 ship_anchor - hammer - Pin: part chained down to the floor
17 halo_lance - katana(spear) - Light beam pierces through along the thrust
18 soul_edge - katana - Soul hunger: stacks souls, grows brighter/stronger, releases at 10
19 lodestone_mace - bat - Magnetic pulse folds the body toward the hit point
20 voodoo_dagger - knife - Voodoo link: mirrored wound appears on the paired limb with a red thread

STATUS: ALL 20 DONE, visually checked (zoomed slow-mo screenshots) and pushed. Not done: front-view support (front:false). Next from the big plan: syringes (meds + disease), chemicals, surgery tools, powers, throwables.
