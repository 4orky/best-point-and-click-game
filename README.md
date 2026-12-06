# The Tea House at the End of the Rain

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/4orky/best-point-and-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/4orky/best-point-and-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A complete, original point-and-click game for the [make.fun best point and click game bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000). A tiny tea house that only opens when it rains. One guest comes in from the wet — a rain-ghost in a dripping coat — and asks for the tea that tastes like the first rain of spring. Pick the right tin, boil the kettle, brew it, and serve it before dawn.

## How to play

Open `game/index.html` in a desktop browser (or `node serve.ts` and visit http://localhost:8080). No build step, no network requests — every script and sound is a file under `game/` or synthesised in code.

- **Talk** — click the Rain Guest. She tells you what she wants: the tea that tastes like the first rain of spring.
- **Choose** — click the Tea Shelf to pick a tin (or press `1`/`2`/`3`): Jasmine, Mint, Chrysanthemum. Each tin smells of a different season. Not sure? Click Momo the cat — he only purrs at the jasmine.
- **Boil** — click the Brass Kettle once a tin is in your inventory. It takes a few seconds to sing.
- **Brew** — click the kettle again to pour the boiling water over the leaves.
- **Serve** — click the guest. The right tea ends the night at dawn; the wrong one gets a polite shake of the head and another try (fewer points each time).
- **The umbrella** — click the Coat Rack to take the forgotten umbrella into your inventory. It goes home with the guest at dawn.

The inventory strip always shows your two objects — the tea tin and the rain umbrella — and the goal line on the right always says what to do next. `Space`/`Enter` reads dialogue on, `P` pauses, `M` mutes, `R` starts another rainy night.

## Layout

- `game/` — the playable game as static files (`index.html` plus `src/`: `config.js` rules, tins and dialogue, `world.js` the state machine, `render.js` the painted room, `input.js` keyboard and mouse, `audio.js` synthesised rain, whistle and chimes, `random.js` seeded rain, `shots.js` staged screenshot scenes, `main.js` boot and loop)
- `screenshots/` — 4 real renders of the game's own code: the title over the rainy room, the guest's request, the kettle steaming with both inventory slots filled, and the dawn ending
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json` with the vendored make.fun library
- `serve.ts` — a tiny static server for local play-testing
- `shots.json` — the four screenshot scenes and their URLs
- `vendor/makefun-game.ts` — the kit's library, unchanged

---

<sub>Entered on [make.fun](https://make.fun/?ref=farrisblake-55155&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
