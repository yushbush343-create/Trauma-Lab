# Bloody Lab — development memo (chatbbt)

Last updated: 2026-12-14 (Asia/Manila).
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

- [x] ~~Environmental and lifecycle commits passed Actions runs 49130409378 and 49130508694.~~
- [x] ~~All 61 powers have explicit environmental timing policies; 30 have new multi-stage sequences, 8 single-impact sequences and 23 target-only/dedicated exceptions.~~
- [x] ~~Steam, thaw, flash rime and wet electrical discharge reactions; material-local records and original procedural cues.~~
- [x] ~~Acid world contact limited to projectile arrival and expanding floor pool instead of a persistent airborne tap radius.~~
- [x] ~~Focused stage/reaction regression tests passed in JS isolate.~~

- [x] ~~Stage/reaction commit f3fff75 passed Actions run 49131017276.~~
- [x] ~~40 Signature and 21 Canon individually authored late-stage path animations, distinct geometry and low-quality budgets.~~
- [x] ~~Separate Canon recovery records driven by confirmed native contacts, including both Shambles endpoints; unchanged cast clocks.~~
- [x] ~~Focused geometry, expiry, target tracking, cancellation, and actual installer callback checks passed.~~

- [x] ~~Aftermath commit 6c9133e passed Actions run 49131722360.~~
- [x] ~~15 existing Signature finishing operations moved to contact-relative follow-through.~~
- [x] ~~61 native impact feedback profiles, accepted contact only, bounded visual records and audio throttling.~~
- [x] ~~Live target resolution for delayed rebounds, releases and slams.~~
- [x] ~~Focused timing, expiry, contact isolation and Canon barrage callback checks passed.~~

- [x] ~~Impact synchronization commit bf72b57 passed Actions run 49132263502.~~
- [x] ~~All 61 native secondary policies reviewed; 43 active consequences, 18 preserved existing/utility policies.~~
- [x] ~~Nine native secondary families with bounded pulse timing, actual Verlet/motor/vital state changes and small status cues.~~
- [x] ~~Shared rigid blink translation near ceiling; no per-point vertical distortion.~~
- [x] ~~Focused simulation tests and both real installer callback checks passed.~~

- [x] ~~Secondary consequences commit acc97a3 passed Actions run 49132776062.~~
- [x] ~~Elementals native Powers submenu: 38 explicit existing elemental moves across 9 groups; original IDs and cast logic unchanged.~~
- [x] ~~Scoped elemental search and selected-item preview; guarded idempotent Android bundle patch and classification regression.~~

- [x] ~~Elementals commit d149598 passed APK Actions run 49133677460.~~
- [x] ~~Shared power loop now skips zero, negative and invalid simulation delta; paused callbacks and timers remain frozen.~~
- [x] ~~Renderer wrapper always restores canvas state after a failed effect draw.~~
- [x] ~~Two focused reproductions failed against the original extracted loop and passed against the patched loop.~~

- [x] ~~Shared loop fixes and tests passed Actions run 49134679378 (build #84).~~
- [x] ~~Overlapping effect records isolate canvas state; one failed draw no longer skips later siblings.~~
- [x] ~~Shared cosmetic particle budget originally covered direct emitters at update and render; automatic low/weak budget superseded by opt-in switch below.~~
- [x] ~~Focused extracted-source checks reproduced failures on baseline and passed after patch; source syntax parsed.~~

- [x] ~~Native Options > Display: Power particle optimization switch, off by default; saved and reset through existing settings.~~
- [x] ~~When enabled, limit shared cosmetic power particles to 300 at update/draw; when disabled, restore previous emitter behavior and original puff-only 900 safety ceiling.~~
- [x] ~~Focused extracted-source checks: default off, enable/disable, native switch registration, save/reload/reset and idempotent patch anchors.~~

## Pending / not verified
- [ ] Full Actions regression suite and APK build for opt-in particle optimization and native settings switch.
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

- 2026-12-13: Stage schedules recheck real prop positions each pulse; total impulse fractions sum to one per move. Malevolent Shrine now affects props throughout the active domain. Body damage programs and 14-second controls preserved. Four surface combinations introduced; electrical discharge is one bounded bonus tick. Source tests and syntax checks passed; full build and device validation pending.

## Stage timing ledger

| Power ID | Contact-relative environmental pulses |
| --- | --- |
| ~~meteor_palm~~ | 0.000s (55%); 0.180s (30%); 0.360s (15%) |
| ~~eight_gates~~ | 0.000s (10%); 0.075s (10%); 0.155s (11%); 0.240s (11%); 0.330s (12%); 0.430s (13%); 0.545s (14%); 0.685s (19%) |
| ~~folding_sky~~ | 0.000s (56%); 0.200s (44%, in) |
| ~~shadow_relay~~ | 0.000s (34%); 0.115s (33%); 0.375s (33%) |
| ~~ember_forms~~ | 0.000s (60%); 0.450s (40%) |
| ~~panel_break~~ | 0.000s (55%); 0.160s (45%) |
| ~~roulette_mark~~ | 0.000s (100%) |
| ~~transmute_grid~~ | 0.000s (58%); 0.200s (42%) |
| ~~orbit_fist~~ | 0.000s (19%); 0.065s (15%); 0.135s (15%); 0.210s (15%); 0.295s (16%); 0.405s (20%) |
| ~~silent_decree~~ | Target-only or existing dedicated mechanic |
| ~~force_brake~~ | Target-only or existing dedicated mechanic |
| ~~mirror_hall~~ | Target-only or existing dedicated mechanic |
| ~~kaiju_crown~~ | 0.000s (40%); 0.220s (25%); 0.440s (20%); 0.660s (15%) |
| ~~wizard_return~~ | 0.000s (55%); 0.260s (45%) |
| ~~inversion_lane~~ | Target-only or existing dedicated mechanic |
| ~~painted_tunnel~~ | Target-only or existing dedicated mechanic |
| ~~rubber_receipt~~ | 0.000s (62%); 0.290s (38%, back) |
| ~~pocket_piano~~ | 0.000s (100%) |
| ~~kitchen_comet~~ | 0.000s (34%); 0.140s (30%); 0.380s (36%) |
| ~~comic_mute~~ | Target-only or existing dedicated mechanic |
| ~~portal_pinch~~ | Target-only or existing dedicated mechanic |
| ~~savepoint~~ | Target-only or existing dedicated mechanic |
| ~~rail_dash~~ | 0.000s (100%) |
| ~~hex_notes~~ | 0.000s (30%); 0.180s (32%); 0.540s (38%) |
| ~~pixel_stack~~ | 0.000s (64%); 0.240s (36%, lane) |
| ~~redline_vault~~ | 0.000s (70%); 0.160s (30%) |
| ~~prism_construct~~ | 0.000s (42%); 1.300s (58%) |
| ~~magnet_yoke~~ | 0.000s (100%) |
| ~~elastic_rebound~~ | 0.000s (60%); 0.190s (40%, back) |
| ~~thunder_caption~~ | 0.000s (76%); 0.260s (24%) |
| ~~ornithopter_wake~~ | 0.000s (55%); 0.460s (45%, down) |
| ~~borrowed_name~~ | Target-only or existing dedicated mechanic |
| ~~clockwork_hour~~ | Target-only or existing dedicated mechanic |
| ~~farshore_gate~~ | Target-only or existing dedicated mechanic |
| ~~paper_constellation~~ | 0.000s (50%); 0.190s (30%); 0.380s (20%) |
| ~~foxfire_parade~~ | 0.000s (55%); 0.350s (25%); 1.180s (20%) |
| ~~moon_rabbit~~ | 0.000s (70%); 0.170s (30%, up) |
| ~~bell_of_tides~~ | 0.000s (56%); 0.240s (44%, back) |
| ~~bargain_thread~~ | Target-only or existing dedicated mechanic |
| ~~glass_dragon~~ | 0.000s (55%); 0.200s (30%); 0.400s (15%) |
| ~~amaterasu~~ | Target-only or existing dedicated mechanic |
| ~~rasenshuriken~~ | 0.000s (35%); 0.210s (35%); 0.420s (30%) |
| ~~chidori~~ | 0.000s (100%) |
| ~~sand_coffin~~ | Target-only or existing dedicated mechanic |
| ~~planetary_devastation~~ | Target-only or existing dedicated mechanic |
| ~~gum_gum_gatling~~ | 0.000s (19%); 0.194s (18%); 0.388s (18%); 0.582s (18%); 0.776s (15%); 1.067s (12%) |
| ~~shambles~~ | Target-only or existing dedicated mechanic |
| ~~slave_arrow~~ | Target-only or existing dedicated mechanic |
| ~~destructo_disc~~ | 0.000s (100%) |
| ~~special_beam_cannon~~ | 0.000s (65%); 0.150s (35%) |
| ~~spirit_bomb~~ | Target-only or existing dedicated mechanic |
| ~~hollow_purple~~ | Target-only or existing dedicated mechanic |
| ~~dismantle~~ | 0.000s (100%) |
| ~~malevolent_shrine~~ | 0.000s (7%); 1.000s (7%); 2.000s (7%); 3.000s (7%); 4.000s (7%); 5.000s (7%); 6.000s (7%); 7.000s (7%); 8.000s (7%); 9.000s (7%); 10.000s (7%); 11.000s (7%); 12.000s (7%); 13.000s (7%) |
| ~~unlimited_void~~ | Target-only or existing dedicated mechanic |
| ~~star_finger~~ | Target-only or existing dedicated mechanic |
| ~~emerald_splash~~ | 0.000s (34%); 0.280s (33%); 0.560s (33%) |
| ~~ice_ball~~ | 0.000s (100%) |
| ~~bloodbending~~ | Target-only or existing dedicated mechanic |
| ~~force_lightning~~ | 0.000s (38%); 0.420s (25%); 0.840s (20%); 1.260s (17%) |
| ~~acid_spit~~ | Target-only or existing dedicated mechanic |

- 2026-12-13: Full-catalog aftermath pass. Signature recovery uses authored silhouettes, Canon recovery uses bounded resettable independent records (cap 64), delayed release for sustained controls, and confirmed real targets. Low-quality mode limits paths and reduces shared residue. No damage increase, no device or visual inspection claim.

## Aftermath ledger

| Power ID | Recovery motion |
| --- | --- |
| ~~meteor_palm~~ | rise; 2 authored paths |
| ~~eight_gates~~ | spread; 3 authored paths |
| ~~folding_sky~~ | collapse; 2 authored paths |
| ~~shadow_relay~~ | rise; 3 authored paths |
| ~~ember_forms~~ | rise; 3 authored paths |
| ~~panel_break~~ | spread; 2 authored paths |
| ~~roulette_mark~~ | fall; 3 authored paths |
| ~~transmute_grid~~ | fall; 3 authored paths |
| ~~orbit_fist~~ | spread; 3 authored paths |
| ~~silent_decree~~ | collapse; 3 authored paths |
| ~~force_brake~~ | spread; 3 authored paths |
| ~~mirror_hall~~ | fall; 3 authored paths |
| ~~kaiju_crown~~ | rise; 3 authored paths |
| ~~wizard_return~~ | wave; 3 authored paths |
| ~~inversion_lane~~ | back; 3 authored paths |
| ~~painted_tunnel~~ | fall; 3 authored paths |
| ~~rubber_receipt~~ | wave; 2 authored paths |
| ~~pocket_piano~~ | fall; 3 authored paths |
| ~~kitchen_comet~~ | spin; 2 authored paths |
| ~~comic_mute~~ | collapse; 3 authored paths |
| ~~portal_pinch~~ | spread; 2 authored paths |
| ~~savepoint~~ | rise; 3 authored paths |
| ~~rail_dash~~ | back; 3 authored paths |
| ~~hex_notes~~ | rise; 3 authored paths |
| ~~pixel_stack~~ | fall; 3 authored paths |
| ~~redline_vault~~ | back; 2 authored paths |
| ~~prism_construct~~ | spread; 4 authored paths |
| ~~magnet_yoke~~ | fall; 3 authored paths |
| ~~elastic_rebound~~ | wave; 2 authored paths |
| ~~thunder_caption~~ | rise; 3 authored paths |
| ~~ornithopter_wake~~ | spread; 2 authored paths |
| ~~borrowed_name~~ | collapse; 3 authored paths |
| ~~clockwork_hour~~ | spin; 3 authored paths |
| ~~farshore_gate~~ | spread; 3 authored paths |
| ~~paper_constellation~~ | fall; 3 authored paths |
| ~~foxfire_parade~~ | rise; 2 authored paths |
| ~~moon_rabbit~~ | fall; 2 authored paths |
| ~~bell_of_tides~~ | fall; 4 authored paths |
| ~~bargain_thread~~ | wave; 2 authored paths |
| ~~glass_dragon~~ | fall; 3 authored paths |
| ~~amaterasu~~ | rise; 3 authored paths; 3.2s recovery |
| ~~rasenshuriken~~ | spin; 3 authored paths; 1.5s recovery |
| ~~chidori~~ | spread; 2 authored paths; 1.6s recovery |
| ~~sand_coffin~~ | fall; 3 authored paths; 1.5s recovery |
| ~~planetary_devastation~~ | spin; 3 authored paths; 1.8s recovery |
| ~~gum_gum_gatling~~ | spread; 3 authored paths; 1.2s recovery |
| ~~shambles~~ | spread; 3 authored paths; 1.4s recovery |
| ~~slave_arrow~~ | fall; 3 authored paths; 1.8s recovery |
| ~~destructo_disc~~ | spin; 2 authored paths; 1.35s recovery |
| ~~special_beam_cannon~~ | back; 2 authored paths; 1.8s recovery |
| ~~spirit_bomb~~ | spread; 4 authored paths; 2s recovery |
| ~~hollow_purple~~ | collapse; 3 authored paths; 1.7s recovery |
| ~~dismantle~~ | spread; 1 authored paths; 0.85s recovery |
| ~~malevolent_shrine~~ | spread; 2 authored paths; 0.7s recovery |
| ~~unlimited_void~~ | collapse; 3 authored paths; 1.5s recovery |
| ~~star_finger~~ | back; 4 authored paths; 1.2s recovery |
| ~~emerald_splash~~ | fall; 3 authored paths; 1.6s recovery |
| ~~ice_ball~~ | fall; 5 authored paths; 2.4s recovery |
| ~~bloodbending~~ | collapse; 2 authored paths; 1.4s recovery |
| ~~force_lightning~~ | wave; 2 authored paths; 1.8s recovery |
| ~~acid_spit~~ | fall; 3 authored paths; 2.5s recovery |

- 2026-12-14: Delayed 15 existing finishing operations; unchanged operation values and sustained control durations. All 61 confirmed contact profiles have explicit visual pulse, sound, shake and repeat intervals. No actual Android validation claimed.

## Native impact synchronization ledger

| Power ID | Feedback family; delayed operation |
| --- | --- |
| ~~meteor_palm~~ | heat; boom; release +0.12s |
| ~~eight_gates~~ | pressure; thud; lift +0.7s |
| ~~folding_sky~~ | fold; crunch; crush +0.2s |
| ~~shadow_relay~~ | pressure; thud; crush +0.39s |
| ~~ember_forms~~ | heat; slice |
| ~~panel_break~~ | edge; slice; release +0.16s |
| ~~roulette_mark~~ | blast; boom |
| ~~transmute_grid~~ | fold; crunch |
| ~~orbit_fist~~ | pressure; thud; release +0.67s |
| ~~silent_decree~~ | seal; tick |
| ~~force_brake~~ | seal; whoosh |
| ~~mirror_hall~~ | fold; tink |
| ~~kaiju_crown~~ | heat; boom; release +0.66s |
| ~~wizard_return~~ | electric; taser |
| ~~inversion_lane~~ | edge; slice |
| ~~painted_tunnel~~ | pressure; thud; crush +0.18s |
| ~~rubber_receipt~~ | pressure; thud |
| ~~pocket_piano~~ | blast; thud |
| ~~kitchen_comet~~ | pressure; tink; release +0.4s |
| ~~comic_mute~~ | seal; tick |
| ~~portal_pinch~~ | seal; whoosh; release +0.13s |
| ~~savepoint~~ | seal; tick |
| ~~rail_dash~~ | pressure; thud; release +0.08s |
| ~~hex_notes~~ | pressure; thud; release +0.57s |
| ~~pixel_stack~~ | fold; crunch; release +0.24s |
| ~~redline_vault~~ | electric; taser; lift +0.16s |
| ~~prism_construct~~ | fold; crunch |
| ~~magnet_yoke~~ | fold; tink |
| ~~elastic_rebound~~ | pressure; thud |
| ~~thunder_caption~~ | electric; taser |
| ~~ornithopter_wake~~ | pressure; whoosh |
| ~~borrowed_name~~ | seal; tick |
| ~~clockwork_hour~~ | seal; tick |
| ~~farshore_gate~~ | seal; whoosh |
| ~~paper_constellation~~ | edge; slice |
| ~~foxfire_parade~~ | heat; whoosh |
| ~~moon_rabbit~~ | blast; thud; lift +0.17s |
| ~~bell_of_tides~~ | water; splash |
| ~~bargain_thread~~ | seal; tink |
| ~~glass_dragon~~ | frost; crunch |
| ~~amaterasu~~ | heat; whoosh |
| ~~rasenshuriken~~ | edge; slice |
| ~~chidori~~ | electric; taser |
| ~~sand_coffin~~ | seal; crunch |
| ~~planetary_devastation~~ | fold; crunch |
| ~~gum_gum_gatling~~ | pressure; thud |
| ~~shambles~~ | seal; whoosh |
| ~~slave_arrow~~ | seal; crunch |
| ~~destructo_disc~~ | edge; slice |
| ~~special_beam_cannon~~ | edge; boom |
| ~~spirit_bomb~~ | blast; boom |
| ~~hollow_purple~~ | fold; boom |
| ~~dismantle~~ | edge; slice |
| ~~malevolent_shrine~~ | edge; slice |
| ~~unlimited_void~~ | seal; tick |
| ~~star_finger~~ | edge; thud |
| ~~emerald_splash~~ | frost; tink |
| ~~ice_ball~~ | frost; crunch |
| ~~bloodbending~~ | seal; tick |
| ~~force_lightning~~ | electric; taser |
| ~~acid_spit~~ | water; splash |

- 2026-12-14: Added nonstacking secondary effects after accepted body contact, separate from existing sustained controls. Local motor reductions expire, actual position-history adjustments are bounded, and pain/rise/flinch use existing vital state. Utility and dedicated controls retain their existing mechanics. Full Android build and device inspection pending.

## Native secondary-effect ledger

| Power ID | Secondary policy |
| --- | --- |
| ~~meteor_palm~~ | thermal; 3.2s; pulse 0.45s |
| ~~eight_gates~~ | fatigue; 2.7s; pulse 0.3s |
| ~~folding_sky~~ | compression; 2.4s; pulse 0.32s |
| ~~shadow_relay~~ | balance; 1.8s; pulse 0.26s |
| ~~ember_forms~~ | thermal; 3.8s; pulse 0.55s |
| ~~panel_break~~ | guard; 2.8s; pulse 0.4s |
| ~~roulette_mark~~ | balance; 3.1s; pulse 0.32s |
| ~~transmute_grid~~ | Preserve dedicated mechanic; no arbitrary extra status |
| ~~orbit_fist~~ | fatigue; 2.6s; pulse 0.27s |
| ~~silent_decree~~ | Preserve dedicated mechanic; no arbitrary extra status |
| ~~force_brake~~ | Preserve dedicated mechanic; no arbitrary extra status |
| ~~mirror_hall~~ | orientation; 2.2s; pulse 0.3s |
| ~~kaiju_crown~~ | thermal; 4.5s; pulse 0.5s |
| ~~wizard_return~~ | shock; 2s; pulse 0.34s |
| ~~inversion_lane~~ | orientation; 1.5s; pulse 0.26s |
| ~~painted_tunnel~~ | balance; 1.4s; pulse 0.24s |
| ~~rubber_receipt~~ | recoil; 1.8s; pulse 0.28s |
| ~~pocket_piano~~ | compression; 3.2s; pulse 0.38s |
| ~~kitchen_comet~~ | balance; 2s; pulse 0.28s |
| ~~comic_mute~~ | Preserve dedicated mechanic; no arbitrary extra status |
| ~~portal_pinch~~ | orientation; 1s; pulse 0.25s |
| ~~savepoint~~ | Preserve dedicated mechanic; no arbitrary extra status |
| ~~rail_dash~~ | balance; 2.4s; pulse 0.3s |
| ~~hex_notes~~ | fatigue; 2.2s; pulse 0.33s |
| ~~pixel_stack~~ | compression; 2.6s; pulse 0.35s |
| ~~redline_vault~~ | shock; 1.5s; pulse 0.28s |
| ~~prism_construct~~ | compression; 1.3s; pulse 0.32s |
| ~~magnet_yoke~~ | Preserve dedicated mechanic; no arbitrary extra status |
| ~~elastic_rebound~~ | recoil; 2.1s; pulse 0.32s |
| ~~thunder_caption~~ | shock; 3.4s; pulse 0.42s |
| ~~ornithopter_wake~~ | balance; 2.5s; pulse 0.34s |
| ~~borrowed_name~~ | Preserve dedicated mechanic; no arbitrary extra status |
| ~~clockwork_hour~~ | Preserve dedicated mechanic; no arbitrary extra status |
| ~~farshore_gate~~ | orientation; 1.18s; pulse 0.29s |
| ~~paper_constellation~~ | guard; 2.1s; pulse 0.42s |
| ~~foxfire_parade~~ | thermal; 4s; pulse 0.72s |
| ~~moon_rabbit~~ | compression; 2.5s; pulse 0.34s |
| ~~bell_of_tides~~ | slip; 5.5s; pulse 0.38s |
| ~~bargain_thread~~ | Preserve dedicated mechanic; no arbitrary extra status |
| ~~glass_dragon~~ | Preserve dedicated mechanic; no arbitrary extra status |
| ~~amaterasu~~ | thermal; 4.6s; pulse 0.7s |
| ~~rasenshuriken~~ | guard; 3.3s; pulse 0.45s |
| ~~chidori~~ | shock; 2.8s; pulse 0.36s |
| ~~sand_coffin~~ | Preserve dedicated mechanic; no arbitrary extra status |
| ~~planetary_devastation~~ | balance; 3.5s; pulse 0.4s |
| ~~gum_gum_gatling~~ | fatigue; 3.2s; pulse 0.3s |
| ~~shambles~~ | Preserve dedicated mechanic; no arbitrary extra status |
| ~~slave_arrow~~ | Preserve dedicated mechanic; no arbitrary extra status |
| ~~destructo_disc~~ | guard; 2.9s; pulse 0.5s |
| ~~special_beam_cannon~~ | guard; 3.8s; pulse 0.54s |
| ~~spirit_bomb~~ | balance; 4s; pulse 0.38s |
| ~~hollow_purple~~ | compression; 3.4s; pulse 0.4s |
| ~~dismantle~~ | guard; 2.7s; pulse 0.46s |
| ~~malevolent_shrine~~ | Preserve dedicated mechanic; no arbitrary extra status |
| ~~unlimited_void~~ | Preserve dedicated mechanic; no arbitrary extra status |
| ~~star_finger~~ | guard; 1.9s; pulse 0.38s |
| ~~emerald_splash~~ | guard; 2.2s; pulse 0.4s |
| ~~ice_ball~~ | Preserve dedicated mechanic; no arbitrary extra status |
| ~~bloodbending~~ | Preserve dedicated mechanic; no arbitrary extra status |
| ~~force_lightning~~ | shock; 3.2s; pulse 0.38s |
| ~~acid_spit~~ | Preserve dedicated mechanic; no arbitrary extra status |

- 2026-12-14: Added Powers > All Powers / Elementals. Existing elemental attacks are curated by their actual element, including base, Signature and Canon entries. All Powers remains the complete catalog. No new power mechanics in this UI-only pass. Source checks passed; Android build and device UI testing pending.

- 2026-12-14: Shared loop fixes 467fadc and regression tests 69d58e5. No damage values, cast durations or elemental category membership changed. Local extracted-loop tests passed (2/2); full CI and on-device checks still pending. Direct checkout unavailable due to runtime DNS, so edits were made via the GitHub connector.

- 2026-12-14: Overlap and mobile cosmetic budget pass, source commit 6e7d9a6; persistent regression tests 9a6be48. Verified extracted real source in JS isolate: sibling rendering, low and normal particle caps, weak-device override. Budget values are a design choice, not device benchmark results; no new damage mechanics or durations. Full CI and physical Android testing pending. Canvas wrapper isolation assumes individual renderers balance any internal save/restore calls.

- 2026-12-14: User requested performance optimization be optional in Settings rather than permanent. Replaced automatic shared particle budget with an explicit boolean powerParticleOpt, default false (415d7a1). Native Options switch, persistence and reset registration via guarded idempotent build patch (c2a9e16); regression tests 96195e8. Enabled limit 300 is independent of graphics presets. Disabled preserves original puff-only 900 ceiling, no new frame-wide trimming. Existing graphics quality settings, gameplay damage, physics, duration, and renderer correctness fixes unchanged. Focused source and native settings contract checks passed; complete Android build and on-device UI verification pending.


## Source silhouette and scale audit — 2026-12-14
- [x] ~~Hollow Purple: core radius 76 (previously 17–33), Red/Blue convergence, white-violet core, long pressure wake and opposing filaments; same core size on both graphics quality modes.~~
- [x] ~~Hollow Purple: shared capsule footprint for dummy and movable prop contact; previous narrow 24-unit prop corridor superseded. Existing per-body hit budget retained.~~
- [x] ~~Spirit Bomb, Planetary Devastation, Rasenshuriken, Destructo Disc and Special Beam Cannon: individual silhouette/scale changes, not a global multiplier.~~
- [x] ~~Focused isolated baseline reproduced undersized Purple, patched source passed core size, prop corridor, body corridor, and finite draws across 21 canon powers in both quality modes.~~
- [ ] Full CI and APK/device validation; inspect actual on-screen proportions, edge clipping, and physical timing. Remaining canon and all Signature source-fidelity passes are open.
- Reference: Jujutsu Kaisen episode 20, Red and Blue fusion; https://www.dexerto.com/anime/jujutsu-kaisen-gojos-hollow-technique-purple-explained-2214100/ . Chibaku Tensei and Rasenshuriken silhouettes: https://narutowiki.org/jutsu/chibaku-tensei and https://narutowiki.org/jutsu/wind-release-rasenshuriken . Game-unit sizes are design choices, not canon measurements.

## Canon motion and scale follow-up — 2026-12-14

- [x] ~~Gum-Gum Gatling follows the live target across 12 beats. Emerald Splash sends eight timed waves and clears the last shards. Shambles uses the same 112-unit limit for the ROOM boundary and second tap.~~
- [x] ~~Amaterasu flame height, Chidori thrust, Sand Coffin rising streams, Slave Arrow fan, Ice Ball trail and Acid Spit arc.~~
- [x] ~~Dismantle brief cut, Malevolent Shrine height and pillars, Unlimited Void convergence and collapse, Star Finger extension and return, Bloodbending joint flow and Force Lightning reach.~~
- [x] ~~Reproduced three failing tests before edits. All 104 local tests passed after regeneration. Repeat generation was byte-identical. Checked 756 finite drawing traces across 21 powers, two quality settings, six times and three horizontal positions.~~
- [ ] Inspect actual pixels, clipping and timing on Android. Drawing traces do not establish device appearance or performance. Signature scale review remains open. No change to damage, timers, or the optional particle setting.

## Signature motion and scale — 2026-12-14

- [x] ~~Adjusted all 40 Signature cast renderers individually. Meteor Palm has a wider charged beam, Kaiju Crown projects a longer diagonal plume, and Glass Dragon stays upstream and breathes a widening frost cone toward the target.~~
- [x] ~~Aligned five repeating animations with the native strike intervals. Updated crossing, falling and return paths, portal height, cage proportions, waves, and control cues. Existing native hit areas, damage, duration and opt-in particle setting are unchanged.~~
- [x] ~~Two new size and timing regressions reproduced before edits. All 107 tests passed locally. Repeat bundle generation was byte-identical. 1,680 Signature drawing checks cover both quality modes, three horizontal positions and seven sample times per move.~~
- [ ] Inspect rendered pixels, clipping, actual gameplay timing and frame pacing on device. The drawing checks use simulated canvas calls. No APK verification claimed.

## Elemental Fusion — 2026-12-14

- [x] ~~20 new powers in Powers → Elementals → Fusion · mix two. Original powers retain their own casts.~~
- [x] ~~Cast one Fusion power in Side view, then another inside its 56-unit ring within eight simulation seconds. Nearest ring wins, newest on a tie. Recasting the same power refreshes it. A combination consumes the ring.~~
- [x] ~~190 two-power combinations. Each fusion applies both component effects at the second tap in canonical order. Any first cast already resolved stays applied. Ordinary combinations reach 76 units. The 20 named recipes reach 94 and add a third effect.~~
- [x] ~~112 local tests passed, including 380 ordered pairs on simulated targets, native operation dispatch with stubbed game services, prop filtering, reset, expiry, menu and both quality modes.~~
- [ ] Confirm Android build, small-screen menu, visuals and frame pacing on a real phone.

| First power | Second power | Reaction | Extra effect |
| --- | --- | --- | --- |
| Cinder Bloom | Tidal Pulse | Steam Burst | lift |
| Cinder Bloom | Cyclone | Fire Tornado | scorch |
| Fault Rise | Tidal Pulse | Quicksand | slow |
| Arc Flash | Tidal Pulse | Chain Surge | release |
| Rime Crown | Cyclone | Whiteout | freeze |
| Briar Coil | Tidal Pulse | Wild Growth | relief |
| Solar Flare | Briar Coil | Sun Garden | seal |
| Iron Tide | Arc Flash | Magnetic Storm | pull |
| Cinder Bloom | Dune Break | Glass Cyclone | slice |
| Magma Vent | Tidal Pulse | Obsidian Cage | hold |
| Veil Mist | Solar Flare | Rainbow Spring | relief |
| Prism Shard | Resonance | Shatterwave | release |
| Gravity Well | Null Eclipse | Singularity | crush |
| Verdant Spring | Tidal Pulse | Healing Rain | seal |
| Glacier Seal | Storm Column | Hail Hammer | bruise |
| Ashfall | Cyclone | Cinder Gale | release |
| Fault Rise | Magma Vent | Caldera | lift |
| Prism Shard | Rime Crown | Glacial Spires | lift |
| Veil Mist | Null Eclipse | Phantom Fog | hold |
| Resonance | Storm Column | Thunderclap | detonate |

## Fiction powers — 2026-12-14

- [x] ~~20 Anime, 20 Games and 10 Comics moves with dedicated tabs, 50 vector icons and individually scripted Canvas effects.~~
- [x] ~~Native operations, timed repeat hits, live subject marks, separate body and prop footprints, status expiry, and non-damaging utility moves.~~
- [x] ~~115 local tests passed. Verified repeat bundle generation, native operation routing with mocked game services, menu membership, both graphics modes, hits, misses, recasts, prop routing and cleanup.~~
- [x] ~~Inspected the [50-move preview](docs/Fiction-50.jpg) from a Canvas command replay with a simulated standing dummy. Refined the returning claw, descending shockwaves, ice streams and pressure rings.~~
- [ ] Android build, in-game tab layout, frame pacing, exact visual comparisons, and real-device outcomes remain unverified. These are original side-view interpretations. Some source mechanics are simplified for the lab. Fissure creates an impact ridge without installing a terrain wall. Teleports use a bounded automatic offset. Event Horizon binds on perimeter contact for the remaining field lifetime.

| Tab | Series | Power | Sandbox effect |
| --- | --- | --- | --- |
| Anime | Naruto | Almighty Push | An expanding pressure front repels bodies and props. |
| Anime | Naruto | Universal Pull | Draws nearby bodies and loose objects to the selected point. |
| Anime | Naruto | Water Dragon Jutsu | A curling water dragon drenches and sweeps targets sideways. |
| Anime | Naruto | Deep Forest Emergence | Rising trunks entangle limbs for 14 seconds. |
| Anime | Naruto | Great Fire Annihilation | A broad wall of flame leaves lingering burns. |
| Anime | Naruto | Kamui | A pinwheel distortion displaces one nearby subject. |
| Anime | Dragon Ball Z | Final Flash | Twin gold charges converge into a wide sustained beam. |
| Anime | Dragon Ball Z | Hellzone Grenade | Suspended energy spheres converge in four volleys. |
| Anime | Dragon Ball Z | Death Beam | A pencil-thin magenta line pierces along its axis. |
| Anime | Dragon Ball Z | Big Bang Attack | A dense blue sphere erupts in a radial blast. |
| Anime | Dragon Ball Z | Galick Gun | Violet currents twist around a concentrated beam. |
| Anime | Dragon Ball Z | Neo Tri-Beam | Three triangular pressure strikes drive targets down. |
| Anime | Jujutsu Kaisen | Black Flash | A close impact splits into black and red sparks. |
| Anime | Jujutsu Kaisen | Cursed Technique Reversal: Red | A tiny red focus explodes outward. |
| Anime | Jujutsu Kaisen | Cursed Technique Lapse: Blue | A contracting blue field draws in loose matter repeatedly. |
| Anime | One Piece | Ice Age | An ice shelf spreads outward and freezes exposed limbs. |
| Anime | One Piece | Fire Fist | A huge flaming fist drives through the selected lane. |
| Anime | One Piece | Flame Emperor | A compact sun drops into a spreading firestorm. |
| Anime | Demon Slayer | Water Wheel | A rolling circular cut crests in a foaming arc. |
| Anime | Yu Yu Hakusho | Spirit Gun | A blue energy bolt streaks through a narrow lane. |
| Games | League of Legends | Final Spark | A thin aiming ray blooms into a prismatic laser. |
| Games | League of Legends | Tidal Wave | A breaking crest lifts targets and slows their recovery. |
| Games | League of Legends | Event Horizon | Only crossing the violet perimeter triggers 14 seconds of stasis. |
| Games | League of Legends | Flash Frost | A spinning ice orb bursts into a slowing snowfield. |
| Games | League of Legends | Nevermove | A returning crimson claw catches and binds a limb. |
| Games | League of Legends | Grasping Roots | Thorny roots travel along a narrow path and bind. |
| Games | League of Legends | Pillar of Flame | A ground warning erupts into a column of flame. |
| Games | League of Legends | Wish | Falling stars ease pain and reduce light bleeding. |
| Games | League of Legends | Slicing Maelstrom | A violet storm repeatedly arcs through its radius. |
| Games | League of Legends | Rupture | Jagged spikes erupt under the marked area. |
| Games | Dota 2 | Fissure | A linear ridge of split rock jolts bodies upward. |
| Games | Dota 2 | Black Hole | A spinning vortex draws in and compresses nearby matter. |
| Games | Dota 2 | Sun Strike | A small warning circle calls down a solar strike. |
| Games | Dota 2 | Ice Path | A line of ice spikes freezes limbs along its length. |
| Games | Dota 2 | Tornado | A narrow funnel lifts bodies before dropping them. |
| Games | Dota 2 | Laguna Blade | A single concentrated electric arc hits the selected spot. |
| Games | Dota 2 | Ravage | A radial eruption of tentacles tosses nearby bodies. |
| Games | Skyrim | Unrelenting Force | Three expanding pressure rings launch targets sideways. |
| Games | Hollow Knight | Descending Dark | A dark dive sends two shockwaves across the ground. |
| Games | Hollow Knight | Abyss Shriek | Four rising spectral cries strike upward. |
| Comics | Marvel | Optic Blast | A ruby concussive blast pushes without causing burns. |
| Comics | Marvel | Webbing | A widening web wraps the contacted limb for 14 seconds. |
| Comics | Marvel | Quasi-Sonic Scream | Overlapping sonic fronts scatter nearby matter. |
| Comics | Marvel | Nova Flame | A white-hot radial flare leaves burning surfaces. |
| Comics | Marvel | Lightning Storm | Three branching discharges sweep the storm zone. |
| Comics | Marvel | Teleportation | Violet smoke marks the departure and arrival of a nearby body. |
| Comics | Marvel | Hex Bolts | Two twisting scarlet pulses reverse the target’s momentum. |
| Comics | DC | Heat Vision | Twin red rays sear a precise lane. |
| Comics | DC | Freeze Breath | A widening icy gust locks and chills exposed limbs. |
| Comics | Marvel | Thunderclap | Opposing pressure plates collide in a concussive ring. |

## Fiction impact and recovery — 2026-12-14

- [x] ~~All 50 moves have tuned contact art, radius and recovery timing. Added emitter charge, beam highlights, displaced air, ground breaks, contact-local sparks, debris, motion trails, and release fragments for long restraints.~~
- [x] ~~36 moves now trigger native follow-up reactions on confirmed contact. Each cast dispatches once per body and existing effects refresh by move and segment. Utility and direct-control moves retain their own effects. Camera cues honor shake and reduced-motion settings.~~
- [x] ~~Black Hole and Blue now spin loose props in opposite directions while pulling them inward. Bounded prop fragments expire after 0.52 seconds. Heat residue follows live targets for up to 5.4 seconds without extending damage ticks.~~
- [x] ~~118 local tests passed. [20-second preview](docs/Fiction-Impact.mp4) replays drawing commands on simulated targets. The video excludes audio and game physics.~~
- [ ] Verify the new effects in the Android build, including menu layout, low-quality mode, overlapping casts and frame pacing on the Tecno Spark 10 Pro.


## Fiction-fidelity correction pass — 2026-12-14

- [x] ~~Authored a separate contact choreography for each of the 50 Fiction moves, using accepted gameplay contacts only. Added distinct compression, directional wakes, frozen shelves, rooted trunks, hooked talons, web spokes, spectral faces, two-ended displacement, solar imprints and more.~~
- [x] ~~Separated the ongoing body visuals of Ice Age, Ice Path, Freeze Breath, Deep Forest Emergence, Grasping Roots, Nevermove and Webbing rather than rendering the same restraint rings.~~
- [x] ~~Ice Path now also applies progressive frostbite; Great Fire Annihilation applies an immediate burn before lingering heat; Flash Frost adds the initial solid impact. Final Flash and Galick Gun have wider beams and corresponding native hit areas.~~
- [x] ~~Earlier catalog: enlarged Hollow Purple's non-damaging pressure shell, Spirit Bomb's visual sphere, Sand Coffin's shell, Amaterasu's black flames, Meteor Palm's beam and Kaiju Crown's atomic breath. These are targeted corrections, not a claim that the other 55 earlier moves have been fully remade in this pass.~~
- [ ] Run CI/regressions and verify actual APK captures against original references. A separate native behavior audit and individual cast/aftermath refinement for every earlier move remains pending; the 50 contact designs still share existing native mechanisms where applicable. No claim of exact source fidelity or on-device performance.


## Signature source-material overhaul — 2026-12-14

- [x] ~~Previous Fiction-fidelity correction commit 6cb7440 passed GitHub Actions (run 49209236121).~~
- [x] ~~All 40 Signature powers now have larger separately drawn contact-following material silhouettes, with a second pass on flame tiger and crystalline dragon cast shapes. Sustained masonry jaws, command wavefronts, angular stasis, magnetic clamps, true-name seals, brass clocks, woven thread and crystal ice have individual body-contact art.~~
- [x] ~~Added 15 source-specific secondary rig responses (12 Signature, 3 Canon), replacing generic recovery presets for the affected moves. Existing 14-second sustained controls and non-damaging utilities are unchanged.~~
- [x] ~~Added regression contracts for distinct 40-power residue geometry, light mode, live position, expiry, missing targets, and real native response state.~~
- [ ] Run new CI, inspect actual APK on device; the source-material silhouettes are original interpretations, not verified screen matches. Remaining Canon-specific visual redesigns and broader individual native mechanic work are still pending.


## Canon material and native response pass — 2026-12-14

- [x] ~~Signature source-material commit 0bc80cf passed Actions (run 49211013163).~~
- [x] ~~All 21 Canon powers now have a distinct larger source-material recovery silhouette at confirmed live contacts. Kept Dismantle nearly invisible and Unlimited Void/Shambles non-impact visual states. Strengthened visual silhouettes of Rasenshuriken, Chidori, Gatling, Destructo Disc, Special Beam Cannon, Ice Ball and Acid Spit.~~
- [x] ~~Added 10 distinct native secondary rig responses for previously generic damaging Canon powers. All 13 non-null Canon secondary policies are now different; other Canon powers retain their existing direct native control/corrosion/domain mechanics.~~
- [x] ~~Fixed missing status-cue colors for the new recovery kinds, with a safe fallback. Added coverage for all 21 source-material traces, live target following, lite mode, expiry, native state differentiation and status colors.~~
- [ ] New CI and actual APK visual reference comparisons remain pending. Larger cosmetic wakes are not wider native hitboxes. All 111 (40 Signature + 21 Canon + 50 Fiction) have had a dedicated visual refinement pass, not a verified full source-faithful reconstruction. Continue native differentiation for the newer Fiction moves and remaining shared Signature responses.


## Fiction reference & precision correction — 2026-12-14

- [x] ~~Identified previous Canon CI failure: stacked Rasenshuriken aftermath exceeded existing 150-path rendering budget. New material silhouette now replaces the duplicate old layer across all 21 Canon powers; budget regression retained.~~
- [x] ~~Final Flash (half-width 220, half-height 56, 112 core), Galick Gun (194/38, 76 core), Water Dragon, Great Fire Annihilation, Red/Blue, Final Spark, Flash Frost, Black Hole and Freeze Breath visual improvements. The needle Death Beam remains narrow; Tri-Beam uses a triangular native contact mask, and widening cones match their cast silhouettes.~~
- [x] ~~Hellzone Grenade now deploys encircling orbs before one synchronized convergence; Flash Frost sweeps its flight lane with chill and detonates with a short stun. Black Hole uses a 14-second native channel with 28 half-second restraint/pull pulses and bounded inward velocity, not teleporting frozen poses. These are sandbox duration/damage adaptations.~~
- [x] ~~Added regressions for simultaneous convergence, flight and detonation separation, native Black Hole channel and precision masks.~~
- [ ] New CI and on-device visual comparison still pending. Other 111-power reference passes remain iterative, not certified exact recreations.

Reference notes: Dragon Ball official Piccolo techniques (https://en.dragon-ball-official.com/news/01_210.html); Riot Anivia ability (https://www.leagueoflegends.com/en-ph/champions/anivia/); Valve Enigma (https://www.dota2.com/hero/enigma); Final Flash secondary reference (https://dragonball.fandom.com/wiki/Final_Flash). All art original, no copied assets.


## Reference precision follow-up — 2026-12-14
- [x] ~~Previous run 49213336452: Canon aftermath budget regression passed; two older Fiction contracts failed on short holds and the extended Black Hole empty-channel lifetime. Updated contracts to assert exact configured control durations and account for the channel's final half-second. No unrelated tests disabled.~~
- [x] ~~Kennen Slicing Maelstrom now counts accepted per-body marks, stuns on the third hit only, and shows an individual three-mark indicator with a live strike. Nevermove applies its root before pulling toward the visible caster rather than the target center; added crimson tether.~~
- [x] ~~Enhanced Event Horizon perimeter obelisks, Tidal Wave curling crest, Grasping Roots thorns/stems, Pillar of Flame core, Fissure stone facets, Ravage tentacle silhouettes and ruby non-thermal Optic Blast.~~
- [x] ~~Added tests for rejected hits, late storm entrants, single stun per body, actual caster-directed pull and 14-second root.~~
- [ ] Run new CI; physical Android comparison still pending. Mark stun duration (1.25 s) is a lab adaptation, and 14-second root is the user's existing sandbox convention. Reference: Riot Kennen and Swain champion pages and Riot patch 12.8 Nevermove recast notes (https://www.leagueoflegends.com/en-gb/news/game-updates/patch-12-8-notes/).


## Elemental scale and spectral choreography — 2026-12-14
- [x] ~~Run 49214414308: one regression assertion remained, expecting a freeze record named freeze instead of the actual native slow record; corrected kind mapping while keeping exact duration verification. Kennen and Nevermove regressions passed.~~
- [x] ~~Fire Fist enlarged from 85/41 to 124/52 half-extents, giant sculpted knuckles and continuous flame column. Flame Emperor enlarged from radius 114 to 142; now gathers spiral fire into a sun-like orb before horizontal launch rather than falling from above.~~
- [x] ~~Water Dragon widened (96/54) and elliptical impact mask, rebuilt head with jaw, teeth, eyes, and water highlights. Water Wheel strengthened rolling crest. Heat Vision twin precise thermal lanes aligned with core; Abyss Shriek four rising spectral bursts and upward widening hit mask.~~
- [x] ~~Added boundary, prop material, missed/late pulse and quality-mode checks. No new art assets copied.~~
- [ ] New build and device testing pending; reference scale/damage are sandbox adaptations.
Reference material: https://onepiece.fandom.com/wiki/Mera_Mera_no_Mi ; https://naruto.fandom.com/wiki/Water_Release%3A_Water_Dragon_Bullet_Technique ; https://hollowknight.wiki/w/Abyss_Shriek .
