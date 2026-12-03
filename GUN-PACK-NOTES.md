# Gun pack progress

DONE and pushed to main: batches 1-4 (32 guns) plus Geode Rifle (new Crystallize effect, built from scratch) = 33 of 40.
Source: tools/blguns.js. After editing run `python3 tools/build_guns.py` to inject it into app/src/main/assets/index.html.
Test idea: load index.html in headless Chromium, run document.getElementById('hSand').click(), call fire('<gun id>', x, y, 1, 0, false), check page errors and the injury log.

REMAINING 7 (unique mechanics, none repeated; Plasma Repeater dropped because Geode took that slot):
Disintegrator, Spirit Cannon (anime), Star-Fall Rifle (anime), Cordyceps Rifle, Chainsaw Shell Shotgun, Pile Driver, Phantom Pistol.
User wants more guns like Geode: a brand-new effect written in native code with great visuals, not built-in helpers.
