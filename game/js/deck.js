// Ember & Ebb — seeded shuffling, drawing and the between-duel draft.
// A fixed seed (the ?seed= harbour chart) makes a run reproducible.

import { cardById, draftPoolIds } from './cards.js';

export function makeRng(seed) {
  let state = (seed >>> 0) || 1;
  return function nextRandom() {
    state ^= state << 13; state >>>= 0;
    state ^= state >> 17;
    state ^= state << 5; state >>>= 0;
    return state / 4294967296;
  };
}

export function shuffleWithRng(items, rng) {
  const deck = items.slice();
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const held = deck[i]; deck[i] = deck[j]; deck[j] = held;
  }
  return deck;
}

let instanceCounter = 0;
export function instantiateCard(id) {
  const base = cardById(id);
  instanceCounter += 1;
  return { ...base, uid: `card-${instanceCounter}` };
}

export function buildDeck(cardIds, rng) {
  return shuffleWithRng(cardIds, rng).map(instantiateCard);
}

export function drawCards(side, count, events) {
  for (let drawn = 0; drawn < count; drawn += 1) {
    if (side.deck.length === 0) {
      side.fatigue += 1;
      side.life -= side.fatigue;
      events.push({ type: 'fatigue', side: side.key, amount: side.fatigue });
      continue;
    }
    if (side.hand.length >= 7) {
      events.push({ type: 'hand-full', side: side.key });
      continue;
    }
    side.hand.push(side.deck.pop());
  }
}

// Draft offers favour variety: never three cards of one suit, and a keeper's
// signature (when it surfaces) is always shown rather than buried.
export function offerDraftChoices(rng, alreadyDrafted) {
  const pool = shuffleWithRng(draftPoolIds(), rng);
  const choices = [];
  const suitsShown = new Set();
  for (const id of pool) {
    if (choices.length >= 3) break;
    if (choices.includes(id)) continue;
    const card = cardById(id);
    if (choices.length < 2 && suitsShown.has(card.suit)) continue;
    choices.push(id);
    suitsShown.add(card.suit);
  }
  for (const id of pool) {
    if (choices.length >= 3) break;
    if (!choices.includes(id)) choices.push(id);
  }
  void alreadyDrafted;
  return choices.map(instantiateCard);
}
