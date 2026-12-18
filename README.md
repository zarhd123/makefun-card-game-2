# makefun-card-game-2

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/zarhd123/makefun-card-game-2/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/zarhd123/makefun-card-game-2/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**Wayang Kartu — Duel Semalam Suntuk.** A 1v1 shadow-puppet card duel
against Dalang Sangkala, an AI puppeteer. Black-and-gold wayang silhouettes
on a cream kelir screen fight for the crowd's applause — *sorak penonton* —
instead of hit points or mana.

## How it plays

- Best of 3 babak; each babak, first to 21 sorak (or ahead after 8 duels).
- 24 original tokoh in 4 families — ksatria (gold sun), raksasa (red flame),
  punakawan (teal leaf), dewa (violet moon) — each card carrying three big
  values: **Tenaga**, **Akal**, **Sorak**.
- Every turn: pick a card, then pick the arena it fights in. The dalang
  telegraphs the arena he leans toward, so you can counter him — or bait
  him. In the final babak his tell sometimes wavers into a bluff.
- Losing is never a dead turn: punakawan steal sorak even in defeat, dewa
  grant a blessing, ksatria break ties and keep their honour, raksasa
  crush for bonus sorak. Same-family cards in a row chain a *Sambung
  Lakon* combo (+2, then +4).
- Keyboard + mouse (arrows, 1/2/3, Enter, M, H), synth gamelan audio with
  no audio files, petal bursts, sliding/flipping cards. Static files only,
  no network requests, no libraries.

## Run it

```sh
node serve.ts --port 8161   # then open http://localhost:8161/
# or just open game/index.html in desktop Chrome
node play.mjs               # headless playtest (19 checks)
node shots.mjs              # regenerate the 4 screenshots at 1280x800
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # hand-in + dossier
```

## Layout

- `game/index.html` + `game/styles/` (stage, cards, overlays) +
  `game/src/` — one job per file: deck data, state, dalang AI, duel rules,
  card/table/overlay rendering, petals, gamelan audio, input, staged
  screenshot scenes, boot.
- `main.ts` copies `game/` + `screenshots/` to `/output` and writes
  `dossier.json` via the vendored `vendor/makefun-game.ts`.
- `screenshots/` — cover mid-duel (punakawan stealing sorak), title +
  how to play, loss screen, win screen. Real headless-Chromium renders.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
