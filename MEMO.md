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

## Pending / not verified
- [ ] Full Actions regression suite and APK build for the domain commit.
- [ ] On-device visual comparison, frame pacing, reset, overlapping powers and low-quality mode.
- [ ] Individual visual and native-mechanic audit of all 61 powers; do not equate source coverage with final quality.
- [ ] Next: immediate attack impact/recovery tuning across remaining powers. Confirm canonical behavior before adding new gameplay effects.
- [ ] Assess prop damage and additional elemental interactions where appropriate, without blanket damage multipliers.

## Log
- 2026-12-13: Memo initialized from POWER-DESIGN-STANDARD.md and inspected chatbbt head d96bb0a. Added sustained release renderer improvements and matching regressions. No gameplay damage/duration adjustment in this pass; no device validation claimed.

- 2026-12-13: Domains now update confirmed occupant visuals independently of damage ticks. Shrine uses actual cut marks; Void uses non-damaging sensory signals instead of a stone coating. Gameplay radii and existing 14-second control clocks preserved. Focused canon and VFX tests passed in JS isolate; generated Android bundle and device testing pending.
