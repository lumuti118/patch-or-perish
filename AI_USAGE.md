# AI usage disclosure

Patch or Perish was built with an AI coding assistant (Muse, by Meta) working under the direction of the entrant, who set the brief, the constraints and the concept direction, and reviewed the result. This file says exactly where AI was involved, because "AI-assisted" on its own tells a judge nothing.

## What the AI did

- **Research support:** summarising previous winning event mini-games and the current field (mostly solo aim trainers), which is how we landed on a two-player, one-keyboard, coding-as-mechanic duel instead of another reaction test.
- **Code:** `js/logic.js`, `js/app.js`, `css/style.css`, `index.html` and the test suite were written by the assistant to the brief, then run, tested and visually checked in a headless browser. Bugs found that way (stage scaling off-centre on non-16:9 screens, a knockout arriving too fast for a 90-second match, footer text wrapping) were fixed and re-verified.
- **The bug deck:** the 28 broken abilities, their plain-English symptoms, wrong patches and quips were drafted by the assistant. Each card has exactly one correct patch, enforced by a test; ambiguous cards were rewritten rather than shipped.
- **Art:** Pip, Bolt and the rubber duck are original inline SVG written as code by the assistant. No image generator, no stock assets, no traced or borrowed characters, and no Cloud9 or game-publisher IP.
- **Demo video:** the gameplay is a real match recorded from the game's attract loop (`index.html?demo=1`), which sends scripted keypresses through the same `answer()` rules a human uses — same lockouts, same damage, same knockout. Nothing is mocked or composited. The narration is **synthesised speech (TTS)**, not a human voice, and the script was drafted by the assistant.
- **Docs:** README and this file were drafted by the assistant from the actual state of the build.

## What the human did

Chose the event and category, set the hard constraints ($0 budget, offline, no tutorial, session under three minutes, non-coders must be able to win), directed the concept, and owns the decisions and the submission.

## JetBrains / Junie

**Not used yet.** The JetBrains trial code for this event had not arrived as of 17 December 2026, so no JetBrains IDE and no Junie were involved in this build, and the repo contains no `.idea/` or `.junie/` evidence because there isn't any yet. When the code arrives we intend to use WebStorm and Junie for real work before the deadline and will update this file and the README with what was actually done, in its own commit. We would rather lose a tooling point honestly than claim one.

## Verification, not trust

- `node --test` — 14 tests over the shipped logic and deck.
- Headless-browser screenshots of the title, a live round, a wrong-patch bug, the result screen and the leaderboard, checked visually.
- A full attract-loop match run to knockout, with the score landing in the offline leaderboard.
- Overflow checked at 1920×1080, 1280×720, 1024×600 and portrait.
