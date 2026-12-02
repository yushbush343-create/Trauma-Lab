# Gun pack: handoff notes (nothing built yet)

Goal: 40 new guns, each with a unique bullet effect (anime / fictional allowed, no repeats), built into index.html as native code, not mods. Do the new native effects the game lacks (pinning, stitching, orbiting bullets, delayed explosions...) yourself.

## What was found in app/src/main/assets/index.html
- Melee pack lives in `<script id="blMelee">` (line ~3480, end of file). It registers through MWDEF / TOOLS / MODX. Use the same pattern for a new `<script id="blGuns">` block, run after `window.__lab` exists.
- Gun tables are on minified lines 3378-3380:
  - `GUNDEF` (name, ammo, rate, spread, len, grip), `GUNSND` (sound), `WEAP` (energy E, mass, loss, pellets, spread, cav, knock, snd), `CART` (casing), `BSPD` (bullet speed), `AMMO`.
  - `fire` -> `fireRaw` (line 3379): traces rays through the body (`traceRay`, `through`), pushes `BUL` entries for ballistic guns, `laserFire` for `LASERK` energy guns, `flameBurst` for the flamer, `shootArrow` for bows.
  - `bulletStep` moves `BUL`; `gunDrop`/`gunStep` handle dropped guns.
- Hit effects on the body use the `E.*` helpers seen in blMelee (E.acid, E.freeze, E.cold, E.zap, E.knock, E.say, E.pain).

## Next steps
1. Read `bulletStep` and the gun picker/menu code to see how a new gun key gets listed.
2. Write the numbered list of 40 guns (8 families x 5) and get approval.
3. Add native effects first, then guns in batches of ~8; test the JS parses (`node --check` on the extracted block) before each push.
4. Push to main so GitHub Actions builds the APK.
