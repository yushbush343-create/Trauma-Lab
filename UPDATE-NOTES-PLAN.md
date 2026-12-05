# Update plan (user changelog request) — status log
Request: implement the "Mods can change anything / Fixes" update. User chose: build the features too (and show the text as a What's-new pop-up at the end).
Stages: 
1. MODS: (a) CODE mods marked CODE, code off until allowed per mod; (b) whole-page .html mods with Play button in sealed iframe; (c) items from scratch (no base).
2. FIXES: stab-wound twitch/settle, blade stuck in bone yank, arrow in severed part removable; GPU rapid-fire strobe; phone ghost touch + pinch clamp; no wounds from carrying/pool/wall + 40 m/s body speed cap; swab crash with objective line; ultra serum regrow freeze; autopsy/operating/limb screens click; drill hand; prosthetic pops off; brain/lungs/eyes matter; severed arm no swing on turn; stray 'Â·'; she/her log.
3. What's-new pop-up with the text.
Status: STAGE 0 planned.

## STAGE 1 DONE (mods)
- mods-loader.js: JS mods are CODE, off until Allow per mod (bl.allow); .html mods stored in bl.pages, Play opens sealed iframe (sandbox allow-scripts, no same-origin); CSS stays always-on.
- tools/blmods.js (injected by build_guns.py as blMods): base optional for firearm/melee/prop/drug/ammo in ModAPI.registerItem. Tested headless.
- NEXT: Stage 2 fixes, Stage 3 whats-new popup.

## STAGE 2 PARTIAL + STAGE 3 DONE
- Done natively: pinch zoom ratio clamp (.85-1.18/event) in index.html; body step speed cap 4000 cm/s (=40 m/s) in bodyStep; ghost-touch cleanup (blmods.js window pointerup/cancel -> PTRS.delete); What-is-new pop-up (blmods.js, once per bl.whatsnew id).
- NOT done (obfuscated code needs recon): stab twitch/settle, yank blade from bone, arrow in severed part, GPU rapid-fire strobe, phantom wounds from pool/carry/wall, swab crash, ultra serum regrow freeze, autopsy/operating screens clicks, drill hand, prosthetic pop-off, brain/lungs/eyes, severed arm swing, Â· chars (none found in index.html), she/her log text.

## STAGE 2 round 2
- Done: ultra serum regrow 3x faster (ultraStep .17->.5); brain out = instant death, both lungs out = resp 0 (blmods.js hook on drawMelee; assumes ORG.x.out is the removal flag, tested by setting it).
- Still open: stab twitch/settle, yank blade, arrow in severed part, GPU strobe, phantom wounds, swab crash, operating/autopsy click, drill hand, prosthetic pop-off, eyes blind, severed arm swing, she/her.

- Round 3: eyes out -> V.vision=0 (blmods.js). Swab/story, operating screens, prosthesis, strobe etc. live in the obfuscated (_0x...) part of index.html (after ~4.8M); need a repro harness per item.

- Round 4: she/her log (English only) via emitLog wrapper in blmods.js; Â· chars: index.html already has <meta charset=utf-8> first, so it is a host Content-Type header issue (nothing to fix in file).

- Round 5: replaced my own pop-up with an entry in the game CHANGELOG (shown in its What is new panel, auto-opens). Drill-hand: ambiguous (not in story/dummy hand) - not changed.

- Round 6: pressing against wall no longer tears joints: jointStress drag term zeroed when pointer is past the wall/floor (repro: drag head into wall: stress 8.2 -> 1.06, 0 torn). Repro scripts in scratchpad st.js/carry.js. Pool still unchecked.
