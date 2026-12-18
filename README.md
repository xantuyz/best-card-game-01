# Ember & Ebb — lantern duels at Sable Harbor

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/xantuyz/best-card-game-01/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/xantuyz/best-card-game-01/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

A complete original card game for the desktop browser, built from static
files with no network requests, no libraries and no external assets.
Vanilla DOM/CSS/JS, inline SVG suit marks, procedural WebAudio sound.

## How to play

You duel the three lantern-keepers of Sable Harbor in a row:
Mara the Warden, Juno the Smuggler, then the Storm Herald — each fields a
signature card (a Guard, a Swift runner, a Surge herald) you can draft later.

- **Crew the berths.** Play creatures into three berths. Each creature
  strikes the berth opposite; an empty lane means the blow lands on the
  opponent's lantern (life total). First lantern out loses the duel.
- **Four suits, four silhouettes.** Ember (flame), Wave (droplet),
  Thorn (leaf) and Star (four-point star) — told apart by shape and colour.
  Every card shows its energy cost gem, attack and health.
- **Keywords wear badges.** ⛨ **Guard** must be struck before anything
  behind it; ♥ **Drain** mends your lantern by the damage it deals;
  » **Swift** strikes the turn it lands; ✦ **Surge** blasts the berth
  opposite on arrival; Bulwark shrugs off 1 damage; Arrival draws or mends.
- **Ride the Tide Chain.** Playing same-suit cards in a row: the 2nd costs
  1 less energy, the 3rd also hits +1. Play three different suits in one
  turn instead and the Crosscurrent draws you a card. Order is the game —
  and a **combo preview** spells out the discount, chain, bonus and draw
  before you commit to the card you selected.
- **Read the plan.** Each keeper telegraphs their next turn above their
  hand: intent text plus counted plan chips (strikes and damage ready,
  crew and spells coming, Guard cover), with the threatened lane ringed
  in red. Threats can be countered before they land.
- **Draft the spoils.** Win a duel and draft 1 of 3 synergy-tagged cards
  into your deck, mend your lantern, and sail to the next keeper. Win all
  three for the victory screen; lose any duel and the tide takes your lantern.

Energy starts at 3 per turn and grows every two turns (max 6). You draw
one card a turn. A three-step hint coaches your first duel, then vanishes.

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

- `game/js/cards.js` — card pool, suits, keywords, opponents, decks, draft tags
- `game/js/deck.js` — seeded shuffle, draw, draft offers
- `game/js/state.js` — run and duel state, turn energy curve, tutorial hint
- `game/js/rules.js` — playing cards, Tide Chain, Crosscurrent, Guard/Drain, combo preview
- `game/js/warden-ai.js` — keeper AI, telegraphed intent and counted plan
- `game/js/render-cards.js` / `render-table.js` — card faces, badges and the table
- `game/js/screens.js` — title, draft, victory, defeat
- `game/js/input.js` — mouse + keyboard
- `game/js/audio.js` — procedural WebAudio (flips, bells, keyword voices, booms)
- `screenshots/` — 1280×720 renders of the running game
