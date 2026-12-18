// Ember & Ebb — run and duel state. Pure data; rules.js moves it, render reads it.

import { OPPONENTS, opponentDeckIds, starterDeckIds } from './cards.js';
import { buildDeck, drawCards, makeRng } from './deck.js';

export const BERTH_NAMES = ['WEST BERTH', 'MIDDLE BERTH', 'EAST BERTH'];
export const STARTING_LIFE = 20;
export const MAX_ENERGY = 6;

export function createSide(key, name, life) {
  return {
    key, name, life, maxLife: life,
    deck: [], hand: [], berths: [null, null, null],
    energy: 0, maxEnergy: 3, fatigue: 0,
  };
}

export function createRun(seed) {
  return {
    seed,
    rng: makeRng(seed),
    screen: 'title',
    duelIndex: 0,
    playerDeckIds: starterDeckIds(),
    draftedIds: [],
    playerLifeCarry: STARTING_LIFE,
    totalTurns: 0,
    longestChain: 0,
    duelsWon: 0,
    duel: null,
    draftChoices: [],
    lastOpponentName: '',
    message: '',
  };
}

export function startDuel(run) {
  const opponent = OPPONENTS[run.duelIndex];
  const player = createSide('player', 'You', run.playerLifeCarry);
  const foe = createSide('foe', opponent.name, opponent.life);
  player.deck = buildDeck(run.playerDeckIds, run.rng);
  foe.deck = buildDeck(opponentDeckIds(opponent), run.rng);
  foe.maxEnergy = 3 + opponent.bonusEnergy;

  const duel = {
    opponent,
    player, foe,
    turn: 1,
    activeSide: 'player',
    selectedHandIndex: -1,
    focusedBerth: 1,
    chainSuit: null,
    chainCount: 0,
    suitsThisTurn: [],
    crosscurrentUsed: false,
    intent: null,
    busy: false,
    over: false,
    winner: null,
    // First-duel coaching: each step ticks off as the player does it.
    tutorial: { picked: false, played: false, acted: false },
    log: [],
  };
  run.duel = duel;
  run.screen = 'duel';
  run.lastOpponentName = opponent.name;

  const opening = [];
  drawCards(player, 5, opening);
  drawCards(foe, 5, opening);
  beginSideTurn(run, 'player', opening);
  return opening;
}

export function energyForTurn(turn, bonus) {
  return Math.min(MAX_ENERGY, 3 + Math.floor((turn - 1) / 2) + (bonus || 0));
}

export function beginSideTurn(run, sideKey, events) {
  const duel = run.duel;
  const side = duel[sideKey];
  duel.activeSide = sideKey;
  duel.chainSuit = null;
  duel.chainCount = 0;
  duel.suitsThisTurn = [];
  duel.crosscurrentUsed = false;
  duel.selectedHandIndex = -1;
  side.maxEnergy = energyForTurn(duel.turn, sideKey === 'foe' ? duel.opponent.bonusEnergy : 0);
  side.energy = side.maxEnergy;
  for (const creature of side.berths) {
    if (!creature) continue;
    if (creature.stunned) {
      creature.stunned = false;
      creature.ready = false;
      events.push({ type: 'stun-skips', side: sideKey, name: creature.name });
    } else {
      creature.ready = true;
    }
  }
  if (!(duel.turn === 1 && sideKey === 'player')) {
    drawCards(side, 1, events);
  }
}

export function sideOf(run, sideKey) {
  return run.duel[sideKey];
}

export function otherSideKey(sideKey) {
  return sideKey === 'player' ? 'foe' : 'player';
}

// The contextual hint for a brand-new lantern-keeper, or '' once learned.
export function tutorialHint(run) {
  const duel = run.duel;
  if (!duel || run.duelIndex !== 0 || duel.turn > 1 || duel.over) return '';
  if (duel.activeSide !== 'player' || duel.busy) return '';
  const steps = duel.tutorial;
  if (!steps.picked) return '① Pick a card — click it, or press 1–5.';
  if (!steps.played) {
    const card = duel.player.hand[duel.selectedHandIndex];
    if (card && card.kind === 'spell') return '② Cast it — press Enter, or click the card again.';
    return '② Choose a glowing berth — click it, or ←/→ then Enter.';
  }
  if (!steps.acted) return '③ Strike with a green-ringed crew, or press Space to end your turn.';
  return '';
}
