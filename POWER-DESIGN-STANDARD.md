# Bloody Lab power design

Ronald’s direction (2026-12-13): this applies to the 40 Signature moves, the 21 Canon moves (including Acid Spit), and future power work on this branch.

- A recognizable reference is more than a name or palette. Keep the source move’s important behavior, silhouette, wind-up and payoff. Give canon moves their actual names and keep original art separate from licensed footage or assets.
- Author new mechanics and materials where they matter. Acid should cling, corrode armor and props, and erode tissue; it is not fire or poison tinted green. Beam, slash, cold, restraint, and transport should each feel physically different. Reuse an existing native action only when it represents what the fictional move actually does.
- Give damaging moves real visible consequences on the dummy, not just a log entry or decorative light show. Preserve utility and control powers as non-damaging when that is their role.
- Give sustained direct restraints, bindings and freezes 14 seconds from confirmed contact; domains last 14 seconds from activation. A quick slash or a punch should still be quick. Sandbox timings aren’t claims about exact runtime in the source work.
- Check the move in a phone-sized game scene from wind-up through aftermath, and measure the native outcome, cleanup on reset, and stability. Prioritize clarity over screen-wide flashes and unbounded particles.

## Standing user requirements — all existing and future powers

- Do not settle for bland particles, generic knockback, a renamed attack or a color swap. Every power needs a recognizable cast silhouette, a substantial impact where appropriate, and an aftermath that follows the affected subject or world surface.
- Invent and implement the missing native gameplay effect **and** its original procedural visual when a power requires it. Reuse an existing effect only when it genuinely matches the fiction. For example: ice breath uses a widening crystalline spray, actual freezing, progressive frostbite and thawing; acid uses clinging liquid, corrosion of armor/props and persistent pooling rather than green fire. Water, electricity, restraints, gravity and transport must likewise have their own behavior.
- Apply the same standard to the entire existing catalog of 40 Signature and 21 Canon moves, not only newly added powers. Keep utility powers non-damaging when the source calls for it. Strong damaging powers must cause clear native body consequences, not just cosmetic effects.
- Sustained controls and domains use the 14-second policy above; use natural short durations for immediate attacks. Give residual materials appropriate lifetimes and reset them safely.
- Put extra effort into source-faithful motion, texture, shape, damage feedback and mobile readability. Test hit, miss, repeat, expiry, reset and performance; do not label a power complete solely because its animation renders. Keep changes on chatbbt, not main.

## Material consequence implementation (source pass)

All 40 Signature moves have individually tuned impact and bounded material aftermath. Ice Ball and Glass Dragon use newly authored cold spray and a native progressive frostbite status. Bell of Tides has a separate drenched state. Heat damage follows the attached contact point. Canon area ticks check live positions; acid pool detection grows with its footprint. Build regenerates HTML before power regression tests and APK packaging. For direct browser use or local builds, run `python3 tools/build_guns.py` first. On-device visual validation is still required.

## Canon contact pass

Missed or rejected long single-target restraints now end promptly rather than displaying a false extended status. Acid Spit has independently tracked, confirmed contact marks and material rivulets for up to four live targets; a surface-only cast does not fabricate a body mark. Domains discard departed targets from the active list. Focused regressions cover these behaviors; Android visual/device validation remains separate.

## Signature per-contact material pass

All 40 Signature moves now retain individual confirmed-contact times and live poses, rather than replacing the first hit with the last. Controller lifetimes follow actual contact and recovery; a whiff releases its controller promptly. Glass Dragon's layered frost shell and thaw, Force Brake's angular stasis planes, Borrowed Name's fixed glyph seal, and Bell of Tides' flowing droplets are newly differentiated procedural material effects. Focused checks cover per-target expiry and live pose tracking; device visuals remain unverified.

## Environmental interaction pass

Planetary Devastation now draws actual movable props into a tangential orbit and releases the captured mass in a separate phase. Spirit Bomb scatters nearby movable props with distance falloff; Hollow Purple sweeps a narrow corridor. These three native sandbox prop operations work independently of dummy contact and render local contact cues. Fixed objects and liquid pools are excluded; velocity and visual counts are bounded. No claim of destructible geometry or on-device performance is made.

## Elemental reaction pass

Bell of Tides' wet state is shared by native Signature and Canon effects. Charged water modifies the fictional electrical response for Thunder Caption, Chidori and Force Lightning; wet-to-ice consumes the wet state and strengthens local frost progression for Ice Ball and Glass Dragon. Ordinary heat consumes wetness and stops active local frostbite progression, with distinct steam or thaw cues. It does not cancel unrelated magical restraints, reverse existing injury or extinguish Amaterasu. Each reaction has bounded, target-following geometry; drench refreshes one body record instead of duplicating it. Focused native-adapter and state tests passed; full device verification remains pending.

## 14-second duration revision (approved after research)

The eight extended Signature moves and six Canon moves use 14 seconds, with explicit control metadata. Direct Canon control begins at successful contact; repeat casts replace the previous controller only after success. Unlimited Void is bounded by live occupancy and field expiry. Short attacks, damage cadence, Shambles selection, persistent fire and acid retain their separate clocks. Frost stages are retuned to complete within 14 seconds. Sand settles into a lower-particle sustain phase; Ice Ball has a terminal thaw cue. Native hold, slow, clamp, tether, echo and scheduled release records refresh rather than stack for the same move and target. Device timing, visual quality and frame pacing still require gameplay profiling.

## Destructible movable-prop pass

Spirit Bomb, Hollow Purple and the final release of Planetary Devastation now alter native prop structural health. Glass uses the existing shatter-and-spill routine; wood leaves persistent cracks and native splinters; metal furniture retains creases and collapses into bounded, falling visual fragments. Acid shares structural health and leaves etched marks without changing its existing 11-unit tick. Fixed objects and liquid pools are excluded; unknown objects and gas containers are not structurally destroyed by these three impact attacks. The damage values are fictional tuning. This is destructible props, not walls or full fragment collision. The 14-second control policy is unchanged. Device validation remains pending.

## Sustained material release pass

Sand Coffin settles into a compressed shell with stable seams and slumps into falling sand chunks near expiry. Slave Arrow develops pose-following stone fissures and sheds stone flakes before release. Eight extended Signature materials gain distinct geometry at release, using the existing confirmed-contact clock. No gameplay durations, damage or utility behavior changed. Focused renderer tests were reproduced in a JS isolate; Android runtime and full build remain separate checks.

## Domain occupancy and dissolution pass

Malevolent Shrine and Unlimited Void show the actual circular gameplay radius. Confirmed occupant cues update between damage ticks and stop when the target leaves or disappears; historical hit records no longer drive stale body overlays. Shrine cut flashes follow native cut marks; Void's sensory signal fragments do not imply petrification or injury. Both fields visually collapse near the end of the existing 14-second active window. The native damage and duration are unchanged. Focused source tests pass; Android runtime remains unverified.

## 61-power individual contact-art pass

Every Signature and Canon move has its own hand-authored, deterministic geometry in the confirmed-contact phase, with a bounded 1.45s/1.35s extra visual layer (domain cues use live occupancy). Existing cast, native damage, material aftermath and 14-second controls remain in place. Utility moves use non-injury geometry. Acid contact art requires an actual body contact, domain art requires current occupants, and Shambles uses both endpoints. This is a full-catalog visual pass, not 61 new native mechanics. The geometry checks cover all 61 and miss gating; final device visuals and frame pacing are unverified.

## Full-catalog native tuning pass

40 Signature entries receive individual operation values or distinct control behavior; delayed bruises resolve against live targets, rhythm and heat records use authored cadences, water slip, time echo, binding and transport use move-specific tuning. 21 Canon entries have explicit per-move native cadence and confirmed per-body hit budgets; one-shot area attacks avoid repeat damage on a single target. Spirit Bomb has radial falloff, Shambles excludes dead props, and Acid Spit retains its established corrosion and pool clock. This is balance and native behavior refinement, not 61 new mechanics. Controls remain 14 seconds and utility moves remain non-injuring. Source-level regression and syntax checks do not replace on-device validation.

## Environmental response expansion

All 61 entries have an explicit world policy. Physical attacks use bounded directional elliptical footprints and material-specific structural response. Heat can persist on a prop, frost damps its motion, water influences sliding, magnetic fields only attract recognized metal, and electrical charge is a visual surface state. Body-only magic and utility moves never arbitrarily damage props. Existing gravity, Spirit Bomb, Hollow Purple, acid and swap handlers remain authoritative. Surface records are resettable, bounded at 64 and expire independently. Low-quality mode limits per-prop coating detail. New source checks exercise material response and both cast dispatchers; device verification is pending.

## Status lifecycle reliability

Native statuses are bounded at 64 and prioritized by gameplay relevance. Expired/cancelled records are pruned and transient reaction visuals cannot displace a live sustained control. Recasts refresh current hold poses, anchors and delayed release schedules; each contacted body starts with clean cast scratch state. All Signature shock and heat operations and Amaterasu participate in the existing elemental system. Focused tests exercise queue saturation, recast scheduling and contact state isolation.

## Staged environmental impact and reactions

All 61 moves have explicit environmental stage schedules, including empty schedules for target-only and dedicated native mechanics. Multi-stage attacks split the existing impulse budget across contact-relative pulses, rechecking actual prop positions. Surface coatings apply on the initial stage only. Four material-local reactions (steam, thaw, rime, conductive discharge) have authored transient visual cues; discharge adds at most one structural shock tick per reaction record. Acid's airborne tap radius is limited to arrival, with later damage governed by the expanding floor pool. Focused tests cover schedule weights, no replay, bounded state and reaction isolation; on-device quality remains unverified.

## Independent late-stage visual recovery

40 Signature and 21 Canon moves have hand-authored late-stage path geometry with local motion, fade and mobile path budgets. Signature recovery is attached to its existing confirmed-contact clock; Canon recovery is stored independently in a bounded resettable list, populated only by accepted native actions or successful two-target swaps. Sustained controls schedule release recovery at their existing expiry, and departed domain occupants, removed targets and superseded casts are dropped. No extra native damage is applied by the renderer. The new tests verify distinct actual path geometry, finite bounded drawing, low-quality budgets, expiry and confirmed-contact scheduling.

## Native impact synchronization

Fifteen Signature finishing operations now dispatch at authored later contact-relative times using the existing operation values. Delayed actions re-resolve live target coordinates and execute at most once. All 61 moves have explicit accepted-hit feedback profiles, including repeat cadence, audio, visual pulse and reduced-motion-aware shake. Feedback is bounded at 48 records and utility/control moves do not add shake. Tests exercise timing, confirmed repeated Canon dispatch and finite visual geometry. No device verification claimed.

## Native secondary consequences

61 entries are explicitly classified. Active effects use nine bounded native response families: thermal sensitivity, fatigue, compression, guarding, balance, orientation, recoil, electrical coordination interruption and slipping. Consequences update existing vital state, selected Verlet points or temporary motor scaling; they do not create additional wound records. The same key/segment refreshes rather than stacking, the list is resettable and bounded at 48, and first accepted contacts alone dispatch. Existing 14-second sustained controls, utilities and dedicated corrosion/frost programs are not extended. Focused tests cover real simulated state changes and dispatch; actual Android device behavior is unverified.


## Source-faithful scale acceptance (2026-12-14)
Size powers relative to a full standing dummy, not the previous generic projectile. Large-form Hollow Purple uses a 76-unit radius and an authored swept corridor; preserve the core silhouette when optional particle optimization is enabled. Large-area abilities should dominate the room, while precision attacks, contact-only controls, and nearly invisible slashes should retain their source silhouettes. Tune each of the 61 powers independently. Compare wind-up, flight, impact and aftermath at phone resolution; verify the native footprint where practical, not just the glow. Do not mark an individual device visual audit complete without a real capture.


## Source-material correction pass (Signature)

The 40 Signature moves have individual larger contact-following material shapes layered over their existing wind-up and impact animation. Secondary recovery now has 15 new bounded response policies across 12 Signature and 3 Canon powers, acting on actual pain, motor, balance or local Verlet momentum. Existing utility/long-control semantics are unchanged. Confirmed contact, live target, expiry and lite-mode regressions were added. Exact fictional reference matching and physical-device rendering are not yet verified.


## Canon material correction pass

All 21 Canon source residue silhouettes are now individually authored at confirmed live contacts. Ten additional distinct recovery policies replace generic damage-recovery presets; non-damaging moves and direct native control durations are preserved. Status indicators have an explicit color for every registered recovery kind. This is a source-code refinement; visual sizes and source resemblance remain subject to device review. No new hit radius is implied by cosmetic outer wakes.


## Fiction reference precision corrections

Hellzone Grenade: one coordinated multi-orb convergence, not four unrelated explosions. Flash Frost: swept cold projectile lane and short endpoint stun. Black Hole: bounded native inward motion and restraint renewed through a 14-second sandbox channel; no global hold or teleport. Large beam collision widths were updated alongside visible cores for Final Flash and Galick Gun; Death Beam remains narrow. Tri-Beam uses a triangle and sprays use a tapered native mask. Reference timing and damage remain lab adaptations. The duplicated Canon aftermath layer was removed rather than relaxing its performance budget.


### Returning projectiles and stacked effects
Nevermove roots before its automatic sandbox pull toward the visible emitter. Kennen's storm counts accepted strikes per body, displays the marks and stuns on the third accepted strike only once per cast. Utility and concussive moves do not acquire unrelated thermal damage. Preserve 14-second long-control conventions while allowing short source-inspired stuns. The empty Black Hole remains active for its configured channel, not just the first miss.


### Elemental silhouettes and spectral direction
Fire Fist must read as a projected flame column with a giant fist-shaped leading edge. Flame Emperor gathers spiraling flames into a sun-like projectile before launch. Water Dragon uses a distinct dragon jaw/crest and an elliptical impact footprint. Abyss Shriek emits four upward spectral pulses and a widening upper contact mask; twin Heat Vision lanes remain narrow and thermal. Larger core silhouettes and native contact boundaries are updated together. The source references guide art and behavior, not exact source dimensions.
