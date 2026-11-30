# Modding Bloody Lab with code

Drop `.js` and `.css` files into the app's mods folder. No rebuild or zip needed. Restart the app to reload them.

Folder on the phone (created on first launch):
`Android/data/com.abyn.bloodylab/files/mods/`
(Android 11+ hides `Android/data` from most file managers; use a USB cable / Android's "Files" app, or `adb push`.)

## Rules
- Files load in filename order (`01-base.js`, `02-extra.js`).
- `.js` runs after the game has booted, as `function(lab){ ... }`. `lab` is the game's `window.__lab`: `fire, frontFire, explode, stab, bladeStroke, spawnObj, inject, setView, selectTool, V, SEG, ORG, DR()`. Signatures are not documented; inspect them with `lab.explode.toString()` or `console.log`.
- `.css` is injected as a `<style>` tag.
- `AndroidMods.toast(text)` shows a message on screen.
- A mod that throws shows a toast naming the file; other mods still load.
- Mods are not sandboxed: only install code you trust.

The game also has its own zip-based mod kits (in-game Mods menu); those keep working.

See `mods-example/`.
