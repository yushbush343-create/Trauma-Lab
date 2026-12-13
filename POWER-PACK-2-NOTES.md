# Powers Pack 2 - Fiction Remix

40 new native Sandbox powers, alongside the original Powers catalog. All names, icons and visuals are original. The references below are creative starting points, not licensed content. The existing side-view-only behavior is unchanged.

| Group (five each) | Creative references | Powers |
| --- | --- | --- |
| Anime | Dragon Ball, Naruto, Jujutsu Kaisen, Demon Slayer | Meteor Palm, Eight-Step Vault, Folding Sky, Shadow Relay, Ember Forms |
| Manga | JoJo, Fullmetal Alchemist, action-comic layouts | Panel Break, Roulette Mark, Transmute Grid, Orbit Fist, Silent Decree |
| Movies | Star Wars, Doctor Strange, Godzilla, fantasy duels, Tenet | Force Brake, Mirror Hall, Kaiju Crown, Wizard Return, Inversion Lane |
| Cartoons | Looney Tunes, classic rubber-hose slapstick and comic bubbles | Painted Tunnel, Rubber Receipt, Pocket Piano, Kitchen Comet, Comic Mute |
| Games | Portal, checkpoint effects, rhythm games and falling-block puzzlers | Portal Pinch, Savepoint Pulse, Rail Dash, Hex Notes, Pixel Stack |
| Comics | Speedsters, hard-light constructs, magnetic duels and elastic heroes | Redline Vault, Prism Construct, Magnet Yoke, Elastic Rebound, Thunder Caption |
| Novels | Dune, Earthsea, clockwork fantasy and speculative worlds | Ornithopter Wake, Borrowed Name, Clockwork Hour, Farshore Gate, Paper Constellation |
| Folklore | Kitsune, the moon rabbit, tide legends and glass dragons | Foxfire Parade, Moon Rabbit Leap, Bell of Tides, Bargain Thread, Glass Dragon |

## Build and verification

- Source: tools/blpowers2.js. The regular tools/build_guns.py step injects it into the packaged HTML.
- Run the syntax check with node --check tools/blpowers2.js and the test suite with node --test tools/test_powers2.cjs.
- Pack 2 uses the existing collision, reset, and Powers UI hooks. Effect records are capped at 64 under rapid taps.
- Stage 2 swab investigation remains parked. This update does not change Story mode.

Verified in GitHub Codespaces: 42 Node checks passed. A temporary Chromium audit registered all 40 new entries and dispatched each twice (near the subject and at the floor), with no Pack 2 expiry failures, non-finite body positions, or surfaced cast errors. The regular Powers drawer showed both existing and new entries. This was not an Android device test.
