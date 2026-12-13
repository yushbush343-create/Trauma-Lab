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

- [x] ~~61-power visual commit 8c17e26 passed Actions run 49129659525.~~
- [x] ~~40 Signature native profiles reviewed and individually adjusted: operation values or source-specific controls.~~
- [x] ~~21 Canon moves reviewed; explicit per-move cadence and per-body budgets, improved individual native responses where appropriate.~~
- [x] ~~Focused native-profile and per-target budget tests passed in JS isolate.~~

- [x] ~~Native tuning commit 9df7cde passed Actions run 49130008459.~~
- [x] ~~All 61 environmental policies reviewed; 38 active new prop response profiles, target-only and existing special cases explicitly classified.~~
- [x] ~~Native prop heat, frost, water, magnetic restraint and charge coatings; bounded resettable state and material-specific structural damage.~~
- [x] ~~Focused source and real installer dispatch checks passed.~~

- [x] ~~Prioritize native statuses over transient cosmetics; refresh recast control pose/anchor and delayed release clocks; clear contact-local scratch.~~
- [x] ~~Apply existing elemental reactions consistently to all Signature heat/shock operations and Amaterasu.~~
- [x] ~~Focused status capacity and recast regression tests passed.~~

## Pending / not verified
- [ ] Full Actions regression suite and APK build for environmental + lifecycle commits.
- [ ] On-device visual comparison, frame pacing, reset, overlapping powers and low-quality mode.
- [ ] Individual visual and native-mechanic audit of all 61 powers; do not equate source coverage with final quality.
- [ ] Next: device-based full-catalog outcome audit, including real anatomy, physics, resets and overlapping status effects. Confirm native outcome before marking a mechanic complete.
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

- 2026-12-13: Full-catalog native tuning pass. Existing 14-second controls and utility roles preserved; signature hits, cadence, directional mechanics and native control variants adjusted; canon per-target hit limits and one-shot area handling added. Acid keeps existing corrosion timing and is explicitly reviewed, not given a new damage mechanic. No new fictional source research or device proof claimed. New tests cover configuration and simulated dispatch, not full anatomy.

## Native tuning ledger

| Power ID | Reviewed/adjusted native behavior |
| --- | --- |
| ~~meteor_palm~~ | burn, release |
| ~~eight_gates~~ | barrage, lift; beats |
| ~~folding_sky~~ | pull, crush |
| ~~shadow_relay~~ | barrage, crush; beats |
| ~~ember_forms~~ | slice, scorch; heat |
| ~~panel_break~~ | crosscut, release |
| ~~roulette_mark~~ | detonate, burn |
| ~~transmute_grid~~ | crush |
| ~~orbit_fist~~ | barrage, release; beats |
| ~~silent_decree~~ | non-injuring control model; holdMode |
| ~~force_brake~~ | release; holdMode |
| ~~mirror_hall~~ | reverse, bruise |
| ~~kaiju_crown~~ | scorch, release; heat |
| ~~wizard_return~~ | shock, scorch; heat |
| ~~inversion_lane~~ | reverse, slice |
| ~~painted_tunnel~~ | blink, crush; transportLift |
| ~~rubber_receipt~~ | rebound, bruise; return |
| ~~pocket_piano~~ | crush |
| ~~kitchen_comet~~ | barrage, release; beats |
| ~~comic_mute~~ | hold, relief; holdMode |
| ~~portal_pinch~~ | blink, release; transportLift |
| ~~savepoint~~ | relief, seal; reliefFear |
| ~~rail_dash~~ | bruise, release |
| ~~hex_notes~~ | beat, release; beats |
| ~~pixel_stack~~ | crush, release |
| ~~redline_vault~~ | shock, bruise, lift |
| ~~prism_construct~~ | crush, release; holdMode |
| ~~magnet_yoke~~ | pull, bruise; bind |
| ~~elastic_rebound~~ | rebound, bruise; return |
| ~~thunder_caption~~ | shock, burn |
| ~~ornithopter_wake~~ | lift, airSlam; slam |
| ~~borrowed_name~~ | non-injuring control model; holdMode |
| ~~clockwork_hour~~ | rewind; echo |
| ~~farshore_gate~~ | blink, lock; transportLift |
| ~~paper_constellation~~ | crosscut, slice |
| ~~foxfire_parade~~ | scorch; heat |
| ~~moon_rabbit~~ | crush, lift |
| ~~bell_of_tides~~ | crush, rebound, drenched; slip |
| ~~bargain_thread~~ | pull; bind |
| ~~glass_dragon~~ | shardWounds; coldMotor |
| ~~amaterasu~~ | duration-bound; 0.52s cadence |
| ~~rasenshuriken~~ | 11 hit(s) per target; 0.105s cadence |
| ~~chidori~~ | 1 hit(s) per target; 0.12s cadence |
| ~~sand_coffin~~ | 1 hit(s) per target; 0.1s cadence |
| ~~planetary_devastation~~ | duration-bound; 0.18s cadence |
| ~~gum_gum_gatling~~ | 12 hit(s) per target; 0.097s cadence |
| ~~shambles~~ | 1 hit(s) per target; 9s cadence; dead prop exclusion |
| ~~slave_arrow~~ | 1 hit(s) per target; 0.1s cadence |
| ~~destructo_disc~~ | 1 hit(s) per target; 0.12s cadence |
| ~~special_beam_cannon~~ | 1 hit(s) per target; 0.12s cadence |
| ~~spirit_bomb~~ | 1 hit(s) per target; 0.12s cadence |
| ~~hollow_purple~~ | 1 hit(s) per target; 0.12s cadence |
| ~~dismantle~~ | 1 hit(s) per target; 0.1s cadence |
| ~~malevolent_shrine~~ | duration-bound; 0.34s cadence |
| ~~unlimited_void~~ | duration-bound; 0.3s cadence |
| ~~star_finger~~ | 1 hit(s) per target; 0.1s cadence |
| ~~emerald_splash~~ | 8 hit(s) per target; 0.14s cadence |
| ~~ice_ball~~ | 1 hit(s) per target; 0.1s cadence |
| ~~bloodbending~~ | duration-bound; 0.105s cadence |
| ~~force_lightning~~ | duration-bound; 0.21s cadence |
| ~~acid_spit~~ | duration-bound; 0.29s cadence; existing corrosion unchanged |

- 2026-12-13: Environmental expansion adds directional and material-specific prop behavior without requiring a dummy hit. Coatings are resettable and bounded; target-only powers are explicitly excluded. New native code checks and real controller callback checks pass in isolated JS, not a full Android run.

## Environmental response ledger

| Power ID | Native world policy |
| --- | --- |
| ~~meteor_palm~~ | lane footprint; heat; hot 4.4s |
| ~~eight_gates~~ | up footprint; impact |
| ~~folding_sky~~ | in footprint; impact |
| ~~shadow_relay~~ | out footprint; impact |
| ~~ember_forms~~ | lane footprint; heat; hot 5.8s |
| ~~panel_break~~ | lane footprint; shear |
| ~~roulette_mark~~ | out footprint; impact; hot 2.7s |
| ~~transmute_grid~~ | down footprint; impact |
| ~~orbit_fist~~ | out footprint; impact |
| ~~silent_decree~~ | Target-only; no arbitrary environmental damage |
| ~~force_brake~~ | Target-only; no arbitrary environmental damage |
| ~~mirror_hall~~ | Target-only; no arbitrary environmental damage |
| ~~kaiju_crown~~ | down footprint; heat; hot 6.2s |
| ~~wizard_return~~ | lane footprint; shock; charged 0.9s |
| ~~inversion_lane~~ | Target-only; no arbitrary environmental damage |
| ~~painted_tunnel~~ | Target-only; no arbitrary environmental damage |
| ~~rubber_receipt~~ | lane footprint; motion only |
| ~~pocket_piano~~ | down footprint; impact |
| ~~kitchen_comet~~ | lane footprint; impact |
| ~~comic_mute~~ | Target-only; no arbitrary environmental damage |
| ~~portal_pinch~~ | Target-only; no arbitrary environmental damage |
| ~~savepoint~~ | Target-only; no arbitrary environmental damage |
| ~~rail_dash~~ | lane footprint; impact |
| ~~hex_notes~~ | out footprint; impact |
| ~~pixel_stack~~ | down footprint; impact |
| ~~redline_vault~~ | up footprint; motion only |
| ~~prism_construct~~ | lane footprint; impact |
| ~~magnet_yoke~~ | in footprint; motion only; magnet 14s |
| ~~elastic_rebound~~ | lane footprint; impact |
| ~~thunder_caption~~ | down footprint; shock; charged 1.7s |
| ~~ornithopter_wake~~ | up footprint; motion only |
| ~~borrowed_name~~ | Target-only; no arbitrary environmental damage |
| ~~clockwork_hour~~ | Target-only; no arbitrary environmental damage |
| ~~farshore_gate~~ | Target-only; no arbitrary environmental damage |
| ~~paper_constellation~~ | lane footprint; motion only |
| ~~foxfire_parade~~ | out footprint; heat; hot 6.5s |
| ~~moon_rabbit~~ | down footprint; impact |
| ~~bell_of_tides~~ | lane footprint; motion only; wet 5.5s |
| ~~bargain_thread~~ | Target-only; no arbitrary environmental damage |
| ~~glass_dragon~~ | lane footprint; cold; frozen 14s |
| ~~amaterasu~~ | Target-only; no arbitrary environmental damage |
| ~~rasenshuriken~~ | out footprint; shear |
| ~~chidori~~ | lane footprint; shock; charged 0.85s |
| ~~sand_coffin~~ | Target-only; no arbitrary environmental damage |
| ~~planetary_devastation~~ | Retain existing dedicated mechanic |
| ~~gum_gum_gatling~~ | lane footprint; impact |
| ~~shambles~~ | Retain existing dedicated mechanic |
| ~~slave_arrow~~ | Target-only; no arbitrary environmental damage |
| ~~destructo_disc~~ | lane footprint; shear |
| ~~special_beam_cannon~~ | lane footprint; shear |
| ~~spirit_bomb~~ | Retain existing dedicated mechanic |
| ~~hollow_purple~~ | Retain existing dedicated mechanic |
| ~~dismantle~~ | lane footprint; shear |
| ~~malevolent_shrine~~ | out footprint; shear |
| ~~unlimited_void~~ | Target-only; no arbitrary environmental damage |
| ~~star_finger~~ | Target-only; no arbitrary environmental damage |
| ~~emerald_splash~~ | lane footprint; impact |
| ~~ice_ball~~ | out footprint; cold; frozen 14s |
| ~~bloodbending~~ | Target-only; no arbitrary environmental damage |
| ~~force_lightning~~ | lane footprint; shock; charged 2.2s |
| ~~acid_spit~~ | Retain existing dedicated mechanic |

- 2026-12-13: Native status lifecycle pass: capacity 64, expired/cancelled records removed first, cosmetic entries cannot evict gameplay controls, recast records refresh pose/anchor and release clocks, scratch reset per contacted body. Heat/shock operations use existing elemental reactions consistently. Focused source checks pass; full Actions and device checks pending.
