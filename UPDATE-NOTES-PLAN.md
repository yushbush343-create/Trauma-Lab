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
