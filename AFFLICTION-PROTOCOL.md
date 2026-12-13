# Affliction Protocol

Five original Sandbox powers with different damage, not five flavors of knockback. The names, sounds already present in Bloody Lab, and in-engine drawings do not import frames, sprites, or models from the reference works.

| Power | Scene reference and recognizable cue | What the dummy actually experiences |
| --- | --- | --- |
| Gutterbloom | [Magellan’s Poison Hydra](https://www.crunchyroll.com/watch/GQJUGJG4M/stop-magellan-ivan-sans-esoteric-technique-explodes): three liquid dragon heads rise, drip, and lunge as violet veins spread. | Repeated liver and kidney damage, growing pain, and collapse if the poison runs its course. Tap the dummy. |
| Widowglass | [Sasori’s poison](https://naruto-official.com/en/anime/naruto2/list/01_471): a tight fan of fast needles followed by purple pinpoint marks and veins. | Two small wounds and temporary loss of movement in that arm or leg. Tap a limb. |
| Pressure Crown | [Victoria Neuman, The Boys](https://www.primevideo.com/region/na/detail/0FVU5GW8977QYZ5QYQ3ONWAMZ6): an eye-level pressure cue, a quiet hold, then a single abrupt payoff. | Removes the dummy’s head through the native body system; lethal. Tap the head. |
| Marrow Lattice | [Sub-Zero’s freeze reaction](https://www.mortalkombat.com/en-sg/patch-notes): a climbing blue ice shell, visible stress fractures, and snapping shards. | Briefly weakens the limb’s joints, then fractures a major limb bone. Tap a forearm, upper arm, shin, or thigh. |
| Kiln Brand | [Roy Mustang’s Flame of Vengeance](https://www.crunchyroll.com/watch/GE00007474TEIN/flame-of-vengeance): a small ignition spark before a close-range orange flame column. | Repeated real burn wounds in the game that deepen during the effect. Tap the dummy. |

## Existing powers revised

Meteor Palm now has a charged white-blue core and wide beam; Eight-Step Vault has red-vapor hits; Ember Forms has curling flame crescents; Portal Pinch has orange and blue apertures; Painted Tunnel uses an ink-black cartoon arch; Pixel Stack drops colored four-cell pieces. These are authored in the existing Canvas renderer. The rest of Pack 2 is unchanged in this pass.

## Test

In Sandbox → Powers → Side view, search or scroll to the five exact names above. Story mode is unchanged. In the repository, run `python3 tools/build_guns.py` and `node --test tools/test_powers2.cjs tools/test_afflictions.cjs`.

The later full-catalog pass is documented separately in [Powers Pack 2: 40 signature moves](PACK-2-SIGNATURES.md).
