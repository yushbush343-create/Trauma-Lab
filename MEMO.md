# Bloody Lab — development memo (chatbbt)

Last updated: 2026-12-13 (Asia/Manila).
Scope: all 40 Signature + 21 Canon powers. Do not edit main as part of this pass.

## Standing requirements
- Original procedural effects, not palette swaps; source-faithful motion and native consequences.
- 14 seconds for sustained direct control from confirmed contact, domains from activation. Brief attacks remain brief; acid pool and persistent fire keep separate clocks.
- Keep utility moves non-damaging where appropriate. Verify hit, miss, repeat, reset, expiry, mobile visuals and performance.

## Completed source work
- [x] ~~Individually tuned 40 Signature material impacts and aftermath.~~
- [x] ~~21 Canon original-name powers and native contact effects (including Acid Spit).~~
- [x] ~~Separate cold spray, frostbite, drench and elemental reactions.~~
- [x] ~~Independent Signature contact clocks and live target poses; Canon contact and area filtering.~~
- [x] ~~14-second sustained control revision and timer regression coverage.~~
- [x] ~~Native gravity orbit, Spirit Bomb push and Hollow Purple prop sweep.~~
- [x] ~~Material-specific movable-prop destruction, cracks, debris and shared acid corrosion.~~ Prior build d96bb0a passed Actions run 49126834383.
- [x] ~~Correct obsolete 32-second control text in CANON-POWERS.md; retain acid pool lifetime.~~
- [x] ~~Sand Coffin: compression seams, settling, falling sand release.~~
- [x] ~~Slave Arrow: gradual stone coat, fissures, shedding stone flakes.~~
- [x] ~~Eight sustained Signature powers: pose-following material release cues.~~
- [x] ~~Focused renderer regressions: failing baseline and passing modified renderers for the above release features.~~

- [x] ~~Sustained material release commit 113b76c passed full Actions regression suite and APK build 49127975934.~~
- [x] ~~Malevolent Shrine and Unlimited Void: live occupancy, gameplay-range boundary, individual target cues, and end-of-domain collapse.~~
- [x] ~~Domain regression coverage: occupancy, departure, rejected hits, no stale target visuals, expiry and empty field.~~

- [x] ~~Domain commit 95a2a8a passed Actions run 49128283740.~~
- [x] ~~All 40 Signature and 21 Canon moves received an individually authored contact-art refinement.~~
- [x] ~~All 61 extra renderer geometry checks passed in isolated JS, including deterministic output, bounds and no miss art.~~

## Pending / not verified
- [ ] Full Actions regression suite and APK build for the 61-power contact-art commit.
- [ ] On-device visual comparison, frame pacing, reset, overlapping powers and low-quality mode.
- [ ] Individual visual and native-mechanic audit of all 61 powers; do not equate source coverage with final quality.
- [ ] Next: full-catalog native gameplay audit and individual secondary effects where source-appropriate. Confirm native outcome before marking a mechanic complete.
- [ ] Assess prop damage and additional elemental interactions where appropriate, without blanket damage multipliers.

## Log
- 2026-12-13: Memo initialized from POWER-DESIGN-STANDARD.md and inspected chatbbt head d96bb0a. Added sustained release renderer improvements and matching regressions. No gameplay damage/duration adjustment in this pass; no device validation claimed.

- 2026-12-13: Domains now update confirmed occupant visuals independently of damage ticks. Shrine uses actual cut marks; Void uses non-damaging sensory signals instead of a stone coating. Gameplay radii and existing 14-second control clocks preserved. Focused canon and VFX tests passed in JS isolate; generated Android bundle and device testing pending.

- 2026-12-13: Whole-catalog authored contact geometry added to both renderers; no blanket damage multiplier or duration changes. New full-catalog visual contract tests added. See ledger below.

## All-power contact-art ledger (2026-12-13)

| Power ID | New authored geometry |
| --- | --- |
| ~~meteor_palm~~ | Axial heat ribbons |
| ~~eight_gates~~ | Alternating air compression |
| ~~folding_sky~~ | Inward folding planes |
| ~~shadow_relay~~ | Dissolving clone strikes |
| ~~ember_forms~~ | Tiger-claw flame tongues |
| ~~panel_break~~ | Crossed dark crescents |
| ~~roulette_mark~~ | Coin fuse chips |
| ~~transmute_grid~~ | Closing masonry teeth |
| ~~orbit_fist~~ | Knuckle impressions |
| ~~silent_decree~~ | Closing command bars |
| ~~force_brake~~ | Sheared stasis planes |
| ~~mirror_hall~~ | Specular mirror shards |
| ~~kaiju_crown~~ | Incandescent axial breath |
| ~~wizard_return~~ | Linked spell knots |
| ~~inversion_lane~~ | Reversed shot traces |
| ~~painted_tunnel~~ | Painted edge strips |
| ~~rubber_receipt~~ | Elastic recoil coils |
| ~~pocket_piano~~ | Ivory keys and cabinet chips |
| ~~kitchen_comet~~ | Pan-edge recoil |
| ~~comic_mute~~ | Pause placard |
| ~~portal_pinch~~ | Paired portal edges |
| ~~savepoint~~ | Restorative glints |
| ~~rail_dash~~ | Armor speed fins |
| ~~hex_notes~~ | Syncopated note stems |
| ~~pixel_stack~~ | Breaking pixel rows |
| ~~redline_vault~~ | Speed-force zigzags |
| ~~prism_construct~~ | Hard-light cage corners |
| ~~magnet_yoke~~ | Metal clamp jaws |
| ~~elastic_rebound~~ | Snapping tension cords |
| ~~thunder_caption~~ | Magic lightning branches |
| ~~ornithopter_wake~~ | Paired pressure foils |
| ~~borrowed_name~~ | Inscribed name strokes |
| ~~clockwork_hour~~ | Reverse gear teeth |
| ~~farshore_gate~~ | Displaced doorway edges |
| ~~paper_constellation~~ | Folded paper darts |
| ~~foxfire_parade~~ | Split foxfire tips |
| ~~moon_rabbit~~ | Pestle and lunar dust |
| ~~bell_of_tides~~ | Water sheets and rivulets |
| ~~bargain_thread~~ | Crossing golden braid |
| ~~glass_dragon~~ | Fan of frost needles |
| ~~amaterasu~~ | Peeling black flames |
| ~~rasenshuriken~~ | Curved wind-cut trails |
| ~~chidori~~ | Branching contact discharge |
| ~~sand_coffin~~ | Compacting granular bands |
| ~~planetary_devastation~~ | Inward pebble paths |
| ~~gum_gum_gatling~~ | Knuckle compression beats |
| ~~shambles~~ | Two endpoint aperture corners |
| ~~slave_arrow~~ | Spreading stone facets |
| ~~destructo_disc~~ | Thin tangent arc |
| ~~special_beam_cannon~~ | Twin helical beam wake |
| ~~spirit_bomb~~ | Radial blast fragments |
| ~~hollow_purple~~ | Opposing red/blue wakes |
| ~~dismantle~~ | Subtle cut edge |
| ~~malevolent_shrine~~ | Live occupant pressure facets |
| ~~unlimited_void~~ | Live head-local signal arcs |
| ~~star_finger~~ | Parallel finger traces |
| ~~emerald_splash~~ | Angular emerald scatter |
| ~~ice_ball~~ | Crystalline frost branches |
| ~~bloodbending~~ | Non-injuring joint tension |
| ~~force_lightning~~ | Forked electrical wake |
| ~~acid_spit~~ | Viscous descending droplets |
