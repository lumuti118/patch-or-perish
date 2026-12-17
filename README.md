# Patch or Perish

**Two players. One keyboard. Ninety seconds. An ability breaks, live — slap the right patch first and it fires. Slap the wrong one and your champion pays for it, in front of everyone.**

![Patch or Perish title screen](media/01-title.png)

▶ **Play it now:** https://lumuti118.github.io/patch-or-perish/ — no login, no install, no tutorial.
🎬 **Demo video:** [`media/patch-or-perish-demo.mp4`](media/patch-or-perish-demo.mp4) (under 3 minutes; a real match recorded through the game's attract loop)

Built for the **Cloud9 × JetBrains** hackathon, Event Mini Game category. Pip the cat and Bolt the fox are original characters drawn as code — no team logos, no game IP, no stock assets.

## The thirty-second version

Aim trainers are a solved genre and they are lonely: one person, one mouse, a queue watching a number go up. A booth game should be a *spectacle with two victims*.

So: a champion's ability breaks on screen. `FIREBALL — it hits the enemy… for ZERO. damage = 0`. Three patches appear. Both players race to slap the one that fixes it.

- **Right patch:** the ability actually fires, across the screen, into your opponent. Speed is damage. Streaks are more damage.
- **Wrong patch:** no red X. The bug happens *to your champion*. Giant. Pocket-sized. Moonwalk. Upside down. Sleep mode. Fourteen rubber ducks. You are locked out for 1.6 seconds while your opponent steals the round — and the queue behind you loses it.

![A wrong patch, and its consequences](media/03-duck-rain.png)

**Non-coders can win.** Every card is one plain-English sentence ("Your heal keeps healing the enemy"), with the broken line underneath. A coder reads the code and gets there half a second faster. That half-second is the entire skill gap, which is exactly the right size for a booth: developers feel clever, their friends still beat them sometimes.

## How to play

| | Left card | Middle | Right card |
|---|---|---|---|
| **PIP** (player 1, teal) | `A` | `S` | `D` |
| **BOLT** (player 2, coral) | `J` | `K` | `L` |

`SPACE` start/rematch · `B` fight the bot instead · `L` leaderboard · `P` pause · `M` mute. `1/2/3`, arrow keys, mouse and touch also work. The keys are printed on every card, in each player's colour, so nobody has to be taught anything.

Ninety seconds or a knockout, whichever comes first. Difficulty rises with the clock: warm-ups (`damage = 0`), then plausible traps (`critChance = 0.25%`), then real bug classes — off-by-one, `AND` vs `OR`, `<=` vs `<`, null targets, integer division, a clone that shares your health bar. The final 15 seconds deal 1.5× damage, because a booth crowd deserves an ending.

## Designed for an actual event floor

Every one of these is a decision, not a feature list:

- **Session under three minutes, reset in five seconds.** Space, 3-2-1, fighting. The next pair steps up while the last pair is still arguing.
- **No tutorial.** The title screen is the rules, and round one is a fireball that deals zero damage. People learn by being hit by it.
- **Offline, forever.** A folder of text: no network calls, no webfonts, no image files, no build step, no dependencies. Hall wifi can do its worst.
- **Local leaderboard, plus a second monitor.** Scores live in `localStorage`. Open `index.html?board` on the other screen and it updates live as matches finish.
- **A bot, because judges and early visitors arrive alone.** Bolt's bot reads in 1.7–3.6 seconds and is right about three times in four: a rival, not a wall. That accuracy is unit-tested, not vibes.
- **It survives the public.** Leaning on the keyboard, mashing burned cards, pressing keys after the bell — all tested, none of it breaks a match. If nobody patches a bug in 12 seconds it escapes and a new one deals, so the screen never stalls.
- **Attract loop.** `index.html?demo=1` plays a scripted match through the real rules for an idle screen. It is also how the demo video was recorded — no frame of it is faked.
- **Any monitor.** A fixed 1280×720 stage scaled to fit, verified at 1920×1080, 1280×720, 1024×600 and portrait with no scrolling or overflow.
- **Legibility is enforced in tests.** Symptom ≤ 72 characters, broken line ≤ 34, patch label ≤ 34, patch code ≤ 30. A card nobody can read at speed fails the test suite, not a player.

![Result screen with the offline leaderboard](media/04-result.png)

## Run it

Open `index.html`. That's the whole installation guide. If you prefer a server:

```bash
python3 -m http.server 8000   # then http://localhost:8000
```

Tests (Node 20+, no dependencies to install):

```bash
node --test
```

14 tests over the exact files the browser loads: deck fairness (3 patches, exactly 1 correct, all 28 cards), damage/speed/streak/final-stretch maths, lockouts and burned cards, keyboard abuse, knockouts, time-up tiebreaks, tier progression, patch-order shuffling, bot speed and accuracy, full simulated 90-second matches, leaderboard sorting and name cleaning, and attract-loop determinism.

## What's inside

| File | Job |
|---|---|
| `js/deck.js` | 28 broken abilities in 3 tiers, each with a plain-English symptom, the broken line, 3 patches and a post-mortem quip |
| `js/logic.js` | The rules, pure: no DOM, no timers, no storage. Unit-tested in Node, shipped unchanged to the browser |
| `js/art.js` | Pip, Bolt and one rubber duck as inline SVG — paper diorama, thick ink, stitched patches. Deliberately not neon-on-black |
| `js/app.js` | Time, keys, synthesised sound (WebAudio, so the folder stays text), projectiles, duck rain, leaderboard, attract loop |
| `css/style.css` | Sticker-sheet stage, bug effects, stamps, HP bars |
| `test/logic.test.js` | The rules, argued with |

A wrong card is *burned* for both players, on purpose: a mistake gives the crowd a laugh and the opponent information, so rounds accelerate instead of stalling. The punishment for a wrong patch is time and shame, never HP — nobody should lose a duel to a typo they already paid for in ducks.

## JetBrains tooling — honest status

**Not yet, and we are not going to pretend otherwise.** We are registered for the event on Devpost and the JetBrains trial code (sent by email, up to 5 business days) had **not arrived as of 17 December 2026**. This build was therefore made without a JetBrains IDE or Junie, and there is deliberately no `.idea/` or `.junie/` directory in this repo claiming otherwise.

When the code lands, before the 13 January deadline, the plan is concrete: open the project in WebStorm, use Junie for a real task with a visible result (expanding the tier-3 deck from actual bug classes and reviewing `logic.js` for edge cases the tests miss), and commit that evidence — project files, the Junie session, and what changed because of it — as its own commit and a section here. If it doesn't happen, this paragraph stays as the truth.

## AI usage

See [AI_USAGE.md](AI_USAGE.md). Short version: built with an AI coding assistant under human direction, disclosed in detail, including the synthesised narration in the demo video.

## Licence

MIT. Take it to your own booth; Pip and Bolt travel well.
