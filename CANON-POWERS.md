# Canon Powers: 20 original-name moves

These are separate entries, not renamed versions of the forty Signature Powers. The graphics are drawn from original Canvas code; no source-show frames, voices, models, or effect files are reused. They run in Sandbox → Powers → Side view.

| Fiction | Move | What it does in Bloody Lab |
| --- | --- | --- |
| Naruto | Amaterasu | Black flames ignite on the target and keep burning. |
| Naruto | Wind Style: Rasen-Shuriken | A thrown wind shuriken blooms into many cutting hits. |
| Naruto | Chidori | A concentrated lightning thrust pierces and shocks. |
| Naruto | Sand Coffin | Sand wraps around the target and immobilizes it. |
| Naruto | Planetary Devastation | A gravity core gathers debris and pulls targets into it. |
| One Piece | Gum-Gum Gatling | A burst of extending rubber fists hits in succession. |
| One Piece | Shambles | ROOM swaps two targets: tap the dummy, then a prop or second subject. |
| One Piece | Slave Arrow | Heart-shaped arrows petrify targets they strike. |
| Dragon Ball | Destructo Disc | A thin spinning energy disc slices through the target. |
| Dragon Ball | Special Beam Cannon | A spiraling beam pierces the target along a straight line. |
| Dragon Ball | Spirit Bomb | A gathered sphere descends into a large radial blast. |
| Jujutsu Kaisen | Hollow Purple | Red and Blue merge into Purple which tears through targets. |
| Jujutsu Kaisen | Dismantle | A nearly invisible ranged cut lands without a visible projectile. |
| Jujutsu Kaisen | Malevolent Shrine | An open domain repeatedly cuts targets within its range. |
| Jujutsu Kaisen | Unlimited Void | The domain overloads targets, leaving them unable to move. |
| JoJo’s Bizarre Adventure | Star Finger | Two Stand fingers extend abruptly and pierce. |
| JoJo’s Bizarre Adventure | Emerald Splash | An expanding volley of emerald shards pierces the target. |
| Mortal Kombat | Ice Ball | Sub-Zero’s moving ice ball freezes the whole target on contact. |
| Avatar: The Last Airbender | Bloodbending | Takes control of the dummy’s limbs without a projectile. |
| Star Wars | Force Lightning | Sustained blue branches shock and burn the target. |

## Sandbox controls

Tap the target. For Shambles, tap one subject or movable prop to form ROOM, then a different one within it; the native positions are exchanged. Frozen or petrified targets thaw after the gameplay timer. Amaterasu persists on the struck subject until the effect is reset or the target no longer exists. Malevolent Shrine cuts more than once; Unlimited Void does not slash or injure as a side effect. No playable caster is required for this Sandbox tool set.

## Source touchstones

- [Naruto’s Wind Style: Rasen-Shuriken](https://naruto-official.com/en/news/01_1316), [Chidori](https://naruto-official.com/en/news/01_1715), and [Amaterasu](https://naruto-official.com/en/news/01_1674).
- [Piccolo’s Special Beam Cannon](https://en.dragon-ball-official.com/news/01_1179).
- [Slave Arrow in Bandai Namco’s One Piece Bounty Rush](https://www.youtube.com/watch?v=imI0z6eowzo).
- [Sub-Zero’s Ice Ball and freeze reaction](https://www.mortalkombat.com/en-sg/patch-notes).
- [Avatar Studios’ character guide](https://www.avatarstudiosofficial.com/characters/) and [Force Lightning](https://www.starwars.com/databank/force-lightning).

## Build and test

Run `python3 tools/build_guns.py`, then `node --test tools/test_powers2.cjs tools/test_signatures.cjs tools/test_afflictions.cjs tools/test_canon.cjs`. Canon tests cover exact displayed names, finite drawings, action dispatch, persistent Amaterasu, repeated Shrine slices, two-target Shambles, target misses, bounded effect storage, and exact Android-bundle inclusion.
