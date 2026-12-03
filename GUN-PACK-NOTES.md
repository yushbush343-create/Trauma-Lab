# Gun pack progress

DONE and pushed to main: batches 1-4 (32 guns), 32 of 40.
Source: tools/blguns.js. After editing run `python3 tools/build_guns.py` to inject it into app/src/main/assets/index.html.
Test idea: load index.html in headless Chromium, run document.getElementById('hSand').click(), call fire('<gun id>', x, y, 1, 0, false), check page errors and the injury log.

REMAINING 8 (unique mechanics, none repeated):
Disintegrator, Spirit Cannon (anime), Star-Fall Rifle (anime), Plasma Repeater, Cordyceps Rifle, Chainsaw Shell Shotgun, Pile Driver, Phantom Pistol.
