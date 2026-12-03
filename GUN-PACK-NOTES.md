# Gun pack progress

DONE and pushed to main: batch 1 (8 guns) and batch 2 (8 guns), 16 of 40.
Source: tools/blguns.js. After editing run `python3 tools/build_guns.py` to inject it into app/src/main/assets/index.html.
Test idea: load index.html in headless Chromium, run document.getElementById('hSand').click(), call fire('<gun id>', x, y, 1, 0, false), check page errors and the injury log.

REMAINING 24 (unique mechanics, none repeated):
Frost Carbine, Vitriol Spitter, Sporebloom Carbine, Syringe Launcher, Scalpel Storm Shotgun, Osteo Spike Rifle,
Singularity Cannon, Chain Pistol, Seeker Needle, Prism Shotgun, Maggot Spitter, Virus Dart Gun, Leech Launcher,
Wasp Nest Cannon, Cordyceps Rifle, Chainsaw Shell Shotgun, Pile Driver, Meat Grinder Minigun, Gale Cannon,
Phantom Pistol, Plasma Repeater, Disintegrator, Spirit Cannon (anime), Star-Fall Rifle (anime).
