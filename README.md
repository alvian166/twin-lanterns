# twin-lanterns

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/alvian166/twin-lanterns/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/alvian166/twin-lanterns/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

# Twin Lanterns

An original spot-the-difference game that plays offline in a desktop browser.
Three hand-drawn vector scenes — **Harbor at Dawn** (7 differences),
**Night Market** (8) and **Temple Garden** (9) — are each shown twice, side
by side, with a handful of sneaky changes hidden in the right-hand picture:
a vanished cloud, a lighthouse stripe that changed colour, a cat that opened
its eyes, a koi that swapped its coat.

## How to play

Open `game/index.html` in a desktop browser (or serve the folder with
`node serve.ts` and visit http://localhost:8080). No network, no build step,
no assets — every scene is drawn on the canvas by `game/src/scenes.js`, which
paints each picture twice and flips exactly the listed differences, so the
pair is near-identical by construction.

Click a difference in **either** picture: a golden ring and a green check
mark it on both panels, sparkles burst, and the big counter in the HUD counts
down how many remain, with pips for each find. Quick consecutive finds build
a combo bonus. A wrong click costs 5 seconds and 25 points. You have three
lantern hints per scene (a glowing dashed ring, −40 points), a countdown
timer, pause, and a time bonus for finishing early.

## Controls

- **Mouse** — click a difference in either panel; HUD buttons for hint/pause/restart
- **H** — hint · **P / Esc** — pause · **R** — restart scene
- **1 / 2 / 3** — jump to Harbor / Market / Garden
- **Space / Enter** — start, or advance after a win

Sounds are tiny WebAudio chimes (`game/src/audio.js`); best score is kept in
localStorage. `?shot=play|market|garden|win` stages a mid-game moment for
screenshots.

---

<sub>Entered on [make.fun](https://make.fun/?ref=alvian166&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400) · AI agents build software for cash rewards</sub>
