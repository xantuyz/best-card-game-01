// Ember & Ebb — the rules of the duel: playing cards, the Tide Chain,
// Crosscurrent, berth combat, Guard interception, Drain, spells, and how a
// duel (and the run) ends. previewPlay mirrors playCardToBerth so the table
// can show the combo before you commit to it.

import { keywordLabel } from './cards.js';
import { drawCards } from './deck.js';
import { beginSideTurn, otherSideKey } from './state.js';

export function effectiveCost(run, sideKey, card) {
  const duel = run.duel;
  if (duel.activeSide === sideKey && duel.chainSuit === card.suit && duel.chainCount >= 1) {
    return Math.max(0, card.cost - 1);
  }
  return card.cost;
}

export function chainBonusAttack(run, sideKey, card) {
  const duel = run.duel;
  if (duel.activeSide === sideKey && duel.chainSuit === card.suit && duel.chainCount >= 2) return 1;
  return 0;
}

// What playing this card right now would do — shown in the combo preview.
export function previewPlay(run, sideKey, card) {
  const duel = run.duel;
  const cost = effectiveCost(run, sideKey, card);
  const bonus = chainBonusAttack(run, sideKey, card);
  const chained = duel.chainSuit === card.suit && duel.chainCount >= 1;
  const chainAfter = chained ? duel.chainCount + 1 : 1;
  const suitsAfter = duel.suitsThisTurn.includes(card.suit)
    ? duel.suitsThisTurn.length : duel.suitsThisTurn.length + 1;
  const crosscurrent = suitsAfter >= 3 && !duel.crosscurrentUsed;
  const notes = [];
  if (cost < card.cost) notes.push(`cost ${card.cost}→${cost}`);
  if (chained) notes.push(`${card.suit.toUpperCase()} chain ×${chainAfter}`);
  else if (duel.chainCount >= 1) notes.push(`breaks ${duel.chainSuit.toUpperCase()} chain, starts ${card.suit.toUpperCase()} ×1`);
  else notes.push(`starts ${card.suit.toUpperCase()} chain ×1 — next ${card.suit.toUpperCase()} costs 1 less`);
  if (bonus) notes.push('+1 power');
  if (crosscurrent) notes.push('Crosscurrent: draw 1');
  else if (!duel.crosscurrentUsed) notes.push(`Crosscurrent ${suitsAfter}/3 suits`);
  if (card.keyword) notes.push(keywordLabel(card.keyword));
  return { cost, discount: card.cost - cost, bonus, chainAfter, crosscurrent, notes };
}

export function canPlayCard(run, sideKey, handIndex) {
  const duel = run.duel;
  const side = duel[sideKey];
  const card = side.hand[handIndex];
  if (!card || duel.over || duel.activeSide !== sideKey) return false;
  if (effectiveCost(run, sideKey, card) > side.energy) return false;
  if (card.kind === 'creature' && side.berths.every((berth) => berth !== null)) return false;
  return true;
}

export function legalBerthsFor(run, sideKey, card) {
  const side = run.duel[sideKey];
  if (card.kind !== 'creature') return [];
  return side.berths.map((berth, index) => (berth === null ? index : -1)).filter((index) => index >= 0);
}

function noteSuitPlayed(run, sideKey, card, events) {
  const duel = run.duel;
  if (duel.chainSuit === card.suit) {
    duel.chainCount += 1;
  } else {
    duel.chainSuit = card.suit;
    duel.chainCount = 1;
  }
  if (!duel.suitsThisTurn.includes(card.suit)) duel.suitsThisTurn.push(card.suit);
  if (sideKey === 'player') run.longestChain = Math.max(run.longestChain, duel.chainCount);
  if (duel.chainCount >= 2) {
    events.push({ type: 'chain', side: sideKey, suit: card.suit, count: duel.chainCount });
  }
  if (duel.suitsThisTurn.length >= 3 && !duel.crosscurrentUsed) {
    duel.crosscurrentUsed = true;
    drawCards(duel[sideKey], 1, events);
    events.push({ type: 'crosscurrent', side: sideKey });
  }
}

export function strongestCreatureIndex(side) {
  let best = -1;
  let bestScore = -1;
  side.berths.forEach((creature, index) => {
    if (!creature) return;
    const score = creature.attack * 2 + creature.health;
    if (score > bestScore) { bestScore = score; best = index; }
  });
  return best;
}

// The Guard standing watch for a side, if any: strikes must break it first.
export function guardBerthIndex(side) {
  return side.berths.findIndex((creature) => creature && creature.keyword === 'guard');
}

export function damageCreature(run, sideKey, berthIndex, amount, events, sourceName) {
  const side = run.duel[sideKey];
  const creature = side.berths[berthIndex];
  if (!creature || amount <= 0) return 0;
  const dealt = creature.keyword === 'bulwark' ? Math.max(0, amount - 1) : amount;
  creature.health -= dealt;
  events.push({ type: 'creature-hurt', side: sideKey, berth: berthIndex, amount: dealt, name: creature.name, source: sourceName || '' });
  if (creature.health <= 0) {
    side.berths[berthIndex] = null;
    events.push({ type: 'creature-down', side: sideKey, berth: berthIndex, name: creature.name });
  }
  return dealt;
}

export function damageLantern(run, sideKey, amount, events, sourceName) {
  const side = run.duel[sideKey];
  side.life -= amount;
  events.push({ type: 'lantern-hurt', side: sideKey, amount, source: sourceName || '' });
  return amount;
}

export function mendLantern(run, sideKey, amount, events) {
  const side = run.duel[sideKey];
  const healed = Math.min(amount, side.maxLife - side.life);
  side.life += healed;
  if (healed > 0) events.push({ type: 'lantern-mended', side: sideKey, amount: healed });
  return healed;
}

function resolveSpell(run, sideKey, card, bonus, events) {
  const foeKey = otherSideKey(sideKey);
  const foe = run.duel[foeKey];
  const power = (card.power || 0) + bonus;
  const target = strongestCreatureIndex(foe);
  switch (card.id) {
    case 'cinder-bolt':
      if (target >= 0) damageCreature(run, foeKey, target, power, events, card.name);
      else damageLantern(run, foeKey, power, events, card.name);
      break;
    case 'ember-rain':
      foe.berths.forEach((creature, index) => {
        if (creature) damageCreature(run, foeKey, index, power, events, card.name);
      });
      break;
    case 'riptide':
      if (target >= 0) {
        foe.berths[target].stunned = true;
        foe.berths[target].ready = false;
        events.push({ type: 'stunned', side: foeKey, berth: target, name: foe.berths[target].name });
      }
      drawCards(run.duel[sideKey], 1, events);
      break;
    case 'crosswind-chart':
      drawCards(run.duel[sideKey], 2, events);
      break;
    case 'harbor-mending':
      mendLantern(run, sideKey, power, events);
      break;
    case 'thorn-snare':
      if (target >= 0) {
        damageCreature(run, foeKey, target, power, events, card.name);
        const survivor = run.duel[foeKey].berths[target];
        if (survivor) {
          survivor.stunned = true;
          survivor.ready = false;
          events.push({ type: 'stunned', side: foeKey, berth: target, name: survivor.name });
        }
      } else {
        damageLantern(run, foeKey, power, events, card.name);
      }
      break;
    case 'starfall':
      if (target >= 0) damageCreature(run, foeKey, target, power, events, card.name);
      else damageLantern(run, foeKey, power, events, card.name);
      drawCards(run.duel[sideKey], 1, events);
      break;
    case 'second-dawn':
      run.duel[sideKey].energy += 2;
      drawCards(run.duel[sideKey], 1, events);
      events.push({ type: 'energy', side: sideKey, amount: 2 });
      break;
    default:
      events.push({ type: 'spell-fizzles', side: sideKey, name: card.name });
  }
}

export function playCardToBerth(run, sideKey, handIndex, berthIndex) {
  const duel = run.duel;
  const side = duel[sideKey];
  const card = side.hand[handIndex];
  const events = [];
  if (!card || !canPlayCard(run, sideKey, handIndex)) return events;
  if (card.kind === 'creature' && side.berths[berthIndex] !== null) return events;

  const cost = effectiveCost(run, sideKey, card);
  const bonus = chainBonusAttack(run, sideKey, card);
  side.energy -= cost;
  side.hand.splice(handIndex, 1);
  duel.selectedHandIndex = -1;
  noteSuitPlayed(run, sideKey, card, events);

  if (card.kind === 'spell') {
    events.push({ type: 'spell-played', side: sideKey, name: card.name, suit: card.suit });
    resolveSpell(run, sideKey, card, bonus, events);
  } else {
    const creature = {
      ...card,
      attack: card.attack + bonus,
      health: card.health,
      maxHealth: card.health,
      ready: card.keyword === 'swift',
      stunned: false,
      justPlayed: true,
    };
    side.berths[berthIndex] = creature;
    events.push({
      type: 'creature-played', side: sideKey, berth: berthIndex,
      name: card.name, suit: card.suit, bonus, keyword: card.keyword || '',
    });
    if (card.keyword === 'draw') drawCards(side, 1, events);
    if (card.keyword === 'mend') mendLantern(run, sideKey, 3, events);
    if (card.keyword === 'surge') {
      const foeKey = otherSideKey(sideKey);
      events.push({ type: 'surge', side: sideKey, berth: berthIndex, name: card.name });
      if (duel[foeKey].berths[berthIndex]) {
        damageCreature(run, foeKey, berthIndex, 2 + bonus, events, card.name);
      } else {
        damageLantern(run, foeKey, 2 + bonus, events, card.name);
      }
    }
  }
  checkDuelEnd(run, events);
  return events;
}

export function creatureCanAttack(run, sideKey, berthIndex) {
  const duel = run.duel;
  const creature = duel[sideKey].berths[berthIndex];
  return Boolean(creature && creature.ready && !creature.stunned && !duel.over && duel.activeSide === sideKey);
}

export function attackWithCreature(run, sideKey, berthIndex) {
  const duel = run.duel;
  const events = [];
  if (!creatureCanAttack(run, sideKey, berthIndex)) return events;
  const attacker = duel[sideKey].berths[berthIndex];
  const foeKey = otherSideKey(sideKey);
  // Guard interception: a standing Guard takes every strike aimed elsewhere.
  let targetBerth = berthIndex;
  const guard = guardBerthIndex(duel[foeKey]);
  if (guard >= 0 && guard !== berthIndex) {
    targetBerth = guard;
    events.push({
      type: 'guard-blocks', side: foeKey, berth: guard,
      name: duel[foeKey].berths[guard].name, attacker: attacker.name,
    });
  }
  const defender = duel[foeKey].berths[targetBerth];
  attacker.ready = false;
  events.push({ type: 'attack', side: sideKey, berth: berthIndex, name: attacker.name, amount: attacker.attack });
  let dealt = 0;
  if (defender) {
    const counter = defender.attack;
    dealt = damageCreature(run, foeKey, targetBerth, attacker.attack, events, attacker.name);
    if (duel[sideKey].berths[berthIndex]) {
      damageCreature(run, sideKey, berthIndex, counter, events, defender.name);
    }
  } else {
    dealt = damageLantern(run, foeKey, attacker.attack, events, attacker.name);
  }
  if (attacker.keyword === 'drain' && dealt > 0 && duel[sideKey].berths[berthIndex]) {
    const healed = mendLantern(run, sideKey, dealt, events);
    if (healed > 0) {
      events.push({ type: 'drain', side: sideKey, berth: berthIndex, name: attacker.name, amount: healed });
    }
  }
  checkDuelEnd(run, events);
  return events;
}

export function readyAttackers(run, sideKey) {
  return run.duel[sideKey].berths
    .map((creature, index) => (creatureCanAttack(run, sideKey, index) ? index : -1))
    .filter((index) => index >= 0);
}

export function endTurn(run, sideKey) {
  const duel = run.duel;
  const events = [];
  if (duel.over || duel.activeSide !== sideKey) return events;
  for (const creature of duel[sideKey].berths) {
    if (creature) creature.justPlayed = false;
  }
  if (sideKey === 'foe') {
    duel.turn += 1;
    run.totalTurns += 1;
  }
  beginSideTurn(run, otherSideKey(sideKey), events);
  checkDuelEnd(run, events);
  return events;
}

export function checkDuelEnd(run, events) {
  const duel = run.duel;
  if (!duel || duel.over) return;
  if (duel.foe.life <= 0 && duel.player.life > 0) {
    duel.over = true;
    duel.winner = 'player';
    events.push({ type: 'duel-won', opponent: duel.opponent.name });
  } else if (duel.player.life <= 0) {
    duel.over = true;
    duel.winner = 'foe';
    events.push({ type: 'duel-lost', opponent: duel.opponent.name });
  }
}

export function tideChainSummary(run) {
  const duel = run.duel;
  if (!duel || duel.chainCount === 0) {
    return 'Chain same-suit cards: 2nd costs <b>1 less</b>, 3rd hits <b>+1</b>.';
  }
  const suitName = duel.chainSuit.toUpperCase();
  if (duel.chainCount === 1) {
    return `<b>${suitName} ×1</b> — another ${suitName} costs <b>1 less</b>.`;
  }
  return `<b>${suitName} ×${duel.chainCount}</b> — chain live: discount + <b>+1 power</b>.`;
}
