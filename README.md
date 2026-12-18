# duel-card-game

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/ItzSudhan/duel-card-game/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/ItzSudhan/duel-card-game/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**Moonwake** is an original card duel under a turning moon, played in the browser with mouse and keyboard. Each round your rival commits its cards face down and announces its intent (STRIKE 14, WARD 3). You answer by spending energy to play cards into your STRIKE lane, which hits the rival, and your WARD lane, which blocks its strike. The moon dial favours one suit each round (+2 per card), and Moonturn cards spin it in the middle of a round, which changes the rival's sums as well as yours.

- 4 suits, told apart by shape and colour: EMBER (flame), TIDE (wave orb), GROVE (leaf) and STORM (bolt). 36 named cards, each with a cost, a value and one ability.
- 5 ways cards combine inside a lane: PAIR / TRIO, CHAIN (three values in a row), KIN (three of one suit), the MOON bonus and six element reactions (STEAM, WILDFIRE, THUNDER, BLOOM, SQUALL, OVERGROWTH).
- 3 rivals with readable tempers: Cinder Abbot (aggressive, easy), Vesper Gloam (trickster, medium) and Warden Moll (wall, hard). Each says a line every round that matches its intent, and the rival screen keeps your record against each one.
- Every lane previews its outcome as you play (HITS FOR 15, BLOCKS 9, YOU TAKE 7).
- Cards are dealt with weight, flip, lift on hover and snap into their slots. There are combo banners, damage numbers and screen shake, a card fountain on victory and falling ash on defeat. Every sound, and the quiet night music, is synthesized with WebAudio, and all art is drawn by the game's own canvas code with no images or fonts.
- Title screen, HOW TO PLAY, a deck builder (20–24 cards), rival select, and results screens with stats and a life chart.

Controls: drag a card to a lane, or click a card and then a lane. Keys 1–9 pick a card, S plays it to STRIKE, D to WARD and Backspace takes it back. Space or Enter ends the turn. H opens help, M mutes, Esc goes back and R restarts.

## Run it

```sh
node serve.ts            # then open http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # hand-in: copies game/ and screenshots/, writes out/dossier.json
node tests/logic-test.mjs 30    # headless rules test: seeded autopilot plays full duels vs every rival
node tests/chrome-smoke.mjs     # real headless Chrome run, fails on any console error
node tools/take-shots.mjs       # re-takes screenshots/ from the game's own ?shot= scenes
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=1pww8frk&utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
