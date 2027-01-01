# Overhaul "Chain Reaction" (branch claude1): progress memo

Sandbox only. No new modes, no story. main and chatbbt stay as they are. Plan: five phases, each ends in an APK.

How it is built: one source file per system in tools/, injected into index.html by `python3 tools/build_guns.py` like the earlier packs.
Tests that open the real game: `npm install --prefix tools/e2e`, then `CHROME=/path/to/chrome npm test --prefix tools/e2e`.

## Phase 1: safe base
- [x] Builds use one fixed key once the SIGNING_KEY secret exists (SIGNING.md). The key is never in the repo. Without the secret the build still works, with a throwaway key.
- [x] versionCode follows the GitHub build number.
- [x] Speed test in Options > Display (tools/blbench.js): 3 people, 5 big powers, 12 seconds, shows fps.
- [x] tools/e2e: headless Chrome plays the shipped index.html on every push.
- [ ] Owner: add SIGNING_KEY. Owner: run the speed test on the Tecno Spark 10 Pro.
