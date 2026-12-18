// Ember & Ebb — the lantern-keepers' AI. Its next move is telegraphed as an
// intent banner during your turn, so every threat can be read and countered.

import { BERTH_NAMES } from './state.js';
import { attackWithCreature, canPlayCard, effectiveCost, playCardToBerth, readyAttackers } from './rules.js';

function bestPlayableIndex(run) {
  const foe = run.duel.foe;
  let best = -1;
  let bestScore = -1;
  foe.hand.forEach((card, index) => {
    if (!canPlayCard(run, 'foe', index)) return;
    let score = card.cost * 2;
    if (card.kind === 'creature') score += card.attack + card.health;
    if (card.id === 'cinder-bolt' || card.id === 'ember-rain') score += 3;
    if (card.id === 'harbor-mending' && foe.life <= foe.maxLife - 5) score += 6;
    if (card.id === 'harbor-mending' && foe.life > foe.maxLife - 3) score -= 8;
    if (run.duel.chainSuit === card.suit) score += 2;
    if (score > bestScore) { bestScore = score; best = index; }
  });
  return best;
}

function chooseBerthFor(run, card) {
  const duel = run.duel;
  const empty = duel.foe.berths
    .map((berth, index) => (berth === null ? index : -1))
    .filter((index) => index >= 0);
  if (empty.length === 0) return -1;
  // Prefer an open lane opposite nothing (face damage), then a favourable trade.
  const openLane = empty.find((index) => duel.player.berths[index] === null);
  if (openLane !== undefined && card.attack >= 3) return openLane;
  let best = empty[0];
  let bestScore = -Infinity;
  for (const index of empty) {
    const opposite = duel.player.berths[index];
    let score = 0;
    if (!opposite) score += card.attack;
    else {
      if (card.attack >= opposite.health) score += 4;
      if (opposite.attack >= card.health) score -= 3;
      score += opposite.attack;
    }
    if (score > bestScore) { bestScore = score; best = index; }
  }
  return best;
}

export function chooseWardenIntent(run) {
  const duel = run.duel;
  const foe = duel.foe;
  const ready = foe.berths
    .map((creature, index) => (creature && !creature.stunned ? index : -1))
    .filter((index) => index >= 0);
  const playable = foe.hand.filter((card, index) => {
    const affordable = card.cost - 1 <= foe.maxEnergy + 1;
    return affordable && index >= 0;
  });
  const hasBurn = foe.hand.some((card) => card.id === 'cinder-bolt' || card.id === 'ember-rain');
  const emptyBerth = foe.berths.findIndex((berth) => berth === null);

  let intent;
  if (hasBurn && duel.player.berths.some(Boolean)) {
    intent = { kind: 'burn', text: `<b>${foe.name}</b> gathers embers — burn is coming. Spread your crew.` };
  } else if (ready.length > 0) {
    const lane = ready[0];
    const target = duel.player.berths[lane]
      ? `your ${duel.player.berths[lane].name}`
      : 'your lantern, unblocked';
    intent = { kind: 'strike', berth: lane, text: `<b>${foe.name}</b> will strike the <b>${BERTH_NAMES[lane].toLowerCase()}</b> — ${target}.` };
  } else if (emptyBerth >= 0 && playable.some((card) => card.kind === 'creature')) {
    intent = { kind: 'guard', berth: emptyBerth, text: `<b>${foe.name}</b> is crewing the <b>${BERTH_NAMES[emptyBerth].toLowerCase()}</b>. Contest that lane.` };
  } else if (foe.life <= 8) {
    intent = { kind: 'mend', text: `<b>${foe.name}</b> shields a guttering lantern — finish it before it mends.` };
  } else {
    intent = { kind: 'gather', text: `<b>${foe.name}</b> watches the tide, cards close. No lane is safe.` };
  }
  duel.intent = intent;
  return intent;
}

// One AI action per call so the table can animate between them.
// Returns { events, done } — done when the foe has nothing left to do.
export function wardenTakeOneAction(run) {
  const duel = run.duel;
  if (duel.over || duel.activeSide !== 'foe') return { events: [], done: true };

  const handIndex = bestPlayableIndex(run);
  if (handIndex >= 0) {
    const card = duel.foe.hand[handIndex];
    const berth = card.kind === 'creature' ? chooseBerthFor(run, card) : -1;
    if (card.kind === 'spell' || berth >= 0) {
      void effectiveCost;
      return { events: playCardToBerth(run, 'foe', handIndex, berth), done: false };
    }
  }

  const attackers = readyAttackers(run, 'foe');
  if (attackers.length > 0) {
    return { events: attackWithCreature(run, 'foe', attackers[0]), done: false };
  }
  return { events: [], done: true };
}
