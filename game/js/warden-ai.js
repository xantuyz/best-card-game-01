// Ember & Ebb — the lantern-keepers' AI. Its next move is telegraphed as an
// intent banner plus a plan row (strikes, crew, spells, Guard) during your
// turn, so every threat can be read, counted and countered.

import { BERTH_NAMES, energyForTurn } from './state.js';
import {
  attackWithCreature, canPlayCard, guardBerthIndex, playCardToBerth, readyAttackers,
} from './rules.js';

function bestPlayableIndex(run) {
  const foe = run.duel.foe;
  let best = -1;
  let bestScore = -1;
  foe.hand.forEach((card, index) => {
    if (!canPlayCard(run, 'foe', index)) return;
    let score = card.cost * 2;
    if (card.kind === 'creature') score += card.attack + card.health;
    if (card.keyword === 'guard') score += 5;
    if (card.keyword === 'drain') score += 3;
    if (card.keyword === 'swift') score += 3;
    if (card.keyword === 'surge') score += 3;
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
  // A Guard shields every lane from anywhere; park it opposite your weakest
  // crew so it survives longest. Swift wants an open lane for face damage.
  if (card.keyword === 'guard') {
    let safest = empty[0];
    let lowestThreat = Infinity;
    for (const index of empty) {
      const opposite = duel.player.berths[index];
      const threat = opposite ? opposite.attack : 0;
      if (threat < lowestThreat) { lowestThreat = threat; safest = index; }
    }
    return safest;
  }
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

// The keeper's readable plan for its coming turn, counted from the real
// board and hand: ready strikes, affordable crew, spells, and Guard cover.
export function forecastWardenPlan(run) {
  const duel = run.duel;
  const foe = duel.foe;
  const nextEnergy = energyForTurn(duel.turn, duel.opponent.bonusEnergy);
  const ready = foe.berths.filter((creature) => creature && !creature.stunned);
  const strikeDamage = ready.reduce((sum, creature) => sum + creature.attack, 0);
  const affordable = foe.hand.filter((card) => card.cost <= nextEnergy + 1);
  const crewComing = affordable.filter((card) => card.kind === 'creature').length;
  const spellsComing = affordable.filter((card) => card.kind === 'spell').length;
  const guardIndex = guardBerthIndex(foe);
  const playerGuardIndex = guardBerthIndex(duel.player);
  const plan = [];
  if (ready.length > 0) plan.push({ icon: '⚔', label: `strike ×${ready.length} · ${strikeDamage} dmg` });
  if (crewComing > 0 && foe.berths.some((berth) => berth === null)) {
    plan.push({ icon: '▣', label: `crew up to ${Math.min(crewComing, foe.berths.filter((b) => !b).length)}` });
  }
  if (spellsComing > 0) plan.push({ icon: '✦', label: `spell ×${spellsComing}` });
  if (guardIndex >= 0) plan.push({ icon: '⛨', label: 'Guard up' });
  if (playerGuardIndex >= 0) plan.push({ icon: '⛨', label: 'your Guard blocks' });
  if (plan.length === 0) plan.push({ icon: '☾', label: 'gathering strength' });
  return { plan, ready, strikeDamage, crewComing, spellsComing, guardIndex };
}

export function chooseWardenIntent(run) {
  const duel = run.duel;
  const foe = duel.foe;
  const forecast = forecastWardenPlan(run);
  const hasBurn = foe.hand.some((card) => card.id === 'cinder-bolt' || card.id === 'ember-rain');
  const readyLanes = foe.berths
    .map((creature, index) => (creature && !creature.stunned ? index : -1))
    .filter((index) => index >= 0);
  const emptyBerth = foe.berths.findIndex((berth) => berth === null);

  let intent;
  if (forecast.guardIndex >= 0) {
    const guard = foe.berths[forecast.guardIndex];
    intent = {
      kind: 'guard-wall', berth: forecast.guardIndex,
      text: `<b>${guard.name}</b> stands Guard — your strikes must break it first (${guard.health} health).`,
    };
  } else if (hasBurn && duel.player.berths.some(Boolean)) {
    intent = { kind: 'burn', text: `<b>${foe.name}</b> gathers embers — burn is coming. Spread your crew.` };
  } else if (readyLanes.length > 0) {
    const lane = readyLanes[0];
    const target = duel.player.berths[lane]
      ? `your ${duel.player.berths[lane].name}`
      : 'your lantern, unblocked';
    intent = {
      kind: 'strike', berth: lane,
      text: `<b>${foe.name}</b> will strike the <b>${BERTH_NAMES[lane].toLowerCase()}</b> — ${target} (${forecast.strikeDamage} damage ready).`,
    };
  } else if (emptyBerth >= 0 && forecast.crewComing > 0) {
    intent = {
      kind: 'crew', berth: emptyBerth,
      text: `<b>${foe.name}</b> is crewing the <b>${BERTH_NAMES[emptyBerth].toLowerCase()}</b>. Contest that lane.`,
    };
  } else if (foe.life <= 8) {
    intent = { kind: 'mend', text: `<b>${foe.name}</b> shields a guttering lantern — finish it before it mends.` };
  } else {
    intent = { kind: 'gather', text: `<b>${foe.name}</b> watches the tide, cards close. No lane is safe.` };
  }
  intent.plan = forecast.plan;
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
      return { events: playCardToBerth(run, 'foe', handIndex, berth), done: false };
    }
  }

  const attackers = readyAttackers(run, 'foe');
  if (attackers.length > 0) {
    return { events: attackWithCreature(run, 'foe', attackers[0]), done: false };
  }
  return { events: [], done: true };
}
