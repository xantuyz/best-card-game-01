# Ember & Ebb — lantern duels at Sable Harbor

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/xantuyz/best-card-game-01/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/xantuyz/best-card-game-01/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

A complete original card game for the desktop browser, built from static
files with no network requests, no libraries and no external assets.
Vanilla DOM/CSS/JS, inline SVG suit marks, procedural WebAudio sound.

## How to play

You duel the three lantern-keepers of Sable Harbor in a row:
Mara the Warden, Juno the Smuggler, then the Storm Herald.

- **Crew the berths.** Play creatures into three berths. Each creature
  strikes the berth opposite; an empty lane means the blow lands on the
  opponent's lantern (life total). First lantern out loses the duel.
- **Four suits, four silhouettes.** Ember (flame), Wave (droplet),
  Thorn (leaf) and Star (four-point star) — told apart by shape and colour.
  Every card shows its energy cost gem, attack and health.
- **Ride the Tide Chain.** Playing same-suit cards in a row: the 2nd costs
  1 less energy, the 3rd also hits +1. Play three different suits in one
  turn instead and the Crosscurrent draws you a card. Order is the game.
- **Read the intent.** Each keeper telegraphs their next move above their
  hand ("will strike the west berth", "gathers embers…"), so threats can
  be countered before they land.
- **Draft the spoils.** Win a duel and draft 1 of 3 cards into your deck,
  mend your lantern, and sail to the next keeper. Win all three for the
  victory screen; lose any duel and the tide takes your lantern.

Energy starts at 3 per turn and grows every two turns (max 6). You draw
one card a turn. Keywords: Swift (strikes at once), Bulwark (1 less
damage), Surge (2 damage opposite on arrival), Arrival draw/mend.

## Controls

- Mouse: click a card, then click a glowing berth (spells cast on a
  second click or Enter). Click a ready creature to attack with it.
- Keyboard: `1`–`7` pick a card, `←`/`→` choose a berth, `Enter` play,
  `F` attack with all ready creatures, `Space` end turn, `M` mute,
  `Esc` deselect.
- `?seed=<number>` reproduces a run; `?scene=table|title|victory|defeat`
  stages QA positions through the game's own rules (used for screenshots).

## Run it

Serve the `game/` folder with any static file server and open
`game/index.html` in a desktop browser. No build step.

Hand-in program (Node 22): `MAKEFUN_OUTPUT_DIR=out node main.ts` copies
`game/` + `screenshots/` to the output directory and writes
`dossier.json` via the vendored `vendor/makefun-game.ts`.

## Layout

- `game/js/cards.js` — card pool, suits, opponents, decks
- `game/js/deck.js` — seeded shuffle, draw, draft offers
- `game/js/state.js` — run and duel state, turn energy curve
- `game/js/rules.js` — playing cards, Tide Chain, Crosscurrent, combat
- `game/js/warden-ai.js` — keeper AI and telegraphed intent
- `game/js/render-cards.js` / `render-table.js` — card faces and the table
- `game/js/screens.js` — title, draft, victory, defeat
- `game/js/input.js` — mouse + keyboard
- `game/js/audio.js` — procedural WebAudio (flips, bells, booms)
- `screenshots/` — 1280×720 renders of the running game
