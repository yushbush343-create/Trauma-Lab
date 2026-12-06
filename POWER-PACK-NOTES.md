# Powers pack (40 powers, Powers tab)
Source: tools/blpowers.js (injected as <script id="blPowers"> by tools/build_guns.py). Native code, no mods.

## How it hooks in
- Each power = LIST entry {id,n,icon(svg inner),desc,hint,cast(x,y)}; registered as TOOLS.push({cat:'power',power:true}) + IC[id].
- `powerTap` is wrapped: if `REG[tool]` -> `cast(worldX, worldY)` (2nd arg of powerTap is the world point).
- Effects use `mkFx(step, draw)` lists (registered in LISTS, wiped when MW identity changes = Reset).
- Gravity (Gravity Flip/Crush) goes through a G multiplier manager (GM) that restores G; Time Stop uses a canvas CSS filter restored via filterSet. Both restored on reset.
- Moving things MUST use `sweep()` (headless/low fps dt up to 0.05 s tunnels otherwise).
- Hits go through E helpers (BL_MELEE.E) with a hit record built by `hit()`/`hurtAt()`.

## Status
- Batch 1 (1-10) built+tested: windcutter, sandstorm, vines, stalagmite, tidal, whirl, geyser, hail, thornburst, spores
- Batch 2 (11-20) built+tested: solar, shadowhand, eclipse, timestop, gravflip, crush, rewind, blink, heal, boil
- Batch 3 (21-30) built+tested: brittle, stasis, heartgrip, suffocate, dizzy, anvil, boulder, sawring, chains, hooks
- Batch 4 (31-40) planned: beartraps, puppet, bees, scream, nightmare, crows, icewall, webtrap, firewhip, bloom
- Test harness (scratchpad pwt.js): select power, click chest, screenshots + wound/NaN stats.
