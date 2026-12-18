// Ember & Ebb — boot and orchestration: screens, turns, animation pacing,
// floating combat numbers, keyword voices, the first-duel tutorial flags,
// and a QA scene stager used for screenshots.

import { createRun, startDuel } from './state.js';
import { offerDraftChoices, instantiateCard } from './deck.js';
import {
  attackWithCreature, canPlayCard, damageLantern, endTurn, legalBerthsFor,
  playCardToBerth, readyAttackers,
} from './rules.js';
import { chooseWardenIntent, wardenTakeOneAction } from './warden-ai.js';
import { renderDuelTable } from './render-table.js';
import {
  renderDefeatScreen, renderDraftScreen, renderTitleScreen, renderVictoryScreen,
} from './screens.js';
import { attachInput } from './input.js';
import {
  playBoom, playChainBell, playDefeatBell, playFlip, playGuardBlock, playKeyword,
  playMend, playSnap, playVictoryChime, toggleMute, unlockAudio,
} from './audio.js';

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed')) || 20261218;
const fast = params.get('fast') === '1';
const stageEl = document.getElementById('stage');
const rootEl = document.getElementById('screen-root');
const fxEl = document.getElementById('fx-layer');
const toastEl = document.getElementById('toast');

let run = createRun(seed);
let toastTimer = 0;

function fitStageToWindow() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  stageEl.style.transform = `scale(${scale})`;
}
window.addEventListener('resize', fitStageToWindow);
fitStageToWindow();

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, fast ? Math.min(ms, 30) : ms));
}

function showToast(text, ms) {
  toastEl.textContent = text;
  toastEl.classList.add('show');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toastEl.classList.remove('show'), ms || 1500);
}

function render() {
  if (run.screen === 'title') renderTitleScreen(rootEl);
  else if (run.screen === 'duel') renderDuelTable(rootEl, run);
  else if (run.screen === 'draft') renderDraftScreen(rootEl, run);
  else if (run.screen === 'victory') renderVictoryScreen(rootEl, run);
  else if (run.screen === 'defeat') renderDefeatScreen(rootEl, run);
}

function anchorPointForEvent(event) {
  if (event.type === 'lantern-hurt' || event.type === 'lantern-mended' || event.type === 'fatigue') {
    const lantern = rootEl.querySelector(`[data-lantern="${event.side}"]`);
    if (lantern) return centerOf(lantern);
  }
  if (event.berth !== undefined && event.side) {
    const berth = rootEl.querySelector(`[data-berth="${event.side}:${event.berth}"]`);
    if (berth) return centerOf(berth);
  }
  return { x: 640, y: 330 };
}

function centerOf(element) {
  const stageRect = stageEl.getBoundingClientRect();
  const rect = element.getBoundingClientRect();
  const scale = stageRect.width / 1280;
  return {
    x: (rect.left + rect.width / 2 - stageRect.left) / scale,
    y: (rect.top + rect.height / 2 - stageRect.top) / scale,
  };
}

function floatNumber(x, y, text, kind) {
  const span = document.createElement('span');
  span.className = `fx-num${kind ? ` ${kind}` : ''}`;
  span.textContent = text;
  span.style.left = `${x}px`;
  span.style.top = `${y}px`;
  fxEl.appendChild(span);
  setTimeout(() => span.remove(), 1150);
}

function burstEmbers(x, y, count) {
  for (let i = 0; i < count; i += 1) {
    const particle = document.createElement('span');
    particle.className = 'ember-particle';
    particle.style.left = `${x + (Math.random() - 0.5) * 90}px`;
    particle.style.top = `${y + (Math.random() - 0.5) * 30}px`;
    particle.style.setProperty('--dx', `${(Math.random() - 0.5) * 130}px`);
    particle.style.setProperty('--dur', `${1.6 + Math.random() * 1.6}s`);
    fxEl.appendChild(particle);
    setTimeout(() => particle.remove(), 3400);
  }
}

function presentEvents(events) {
  for (const event of events) {
    const point = anchorPointForEvent(event);
    switch (event.type) {
      case 'creature-played':
        if (event.keyword) playKeyword(event.keyword);
        else playSnap();
        if (event.keyword === 'guard') floatNumber(point.x, point.y - 34, '⛨ GUARD', 'info');
        if (event.keyword === 'drain') floatNumber(point.x, point.y - 34, '♥ DRAIN', 'heal');
        if (event.keyword === 'swift') floatNumber(point.x, point.y - 34, '» SWIFT', 'info');
        if (event.bonus) floatNumber(point.x, point.y - 58, `CHAIN +${event.bonus}`, 'info');
        break;
      case 'surge':
        playKeyword('surge');
        floatNumber(point.x, point.y - 34, '✦ SURGE', 'info');
        break;
      case 'guard-blocks':
        playGuardBlock();
        floatNumber(point.x, point.y - 40, '⛨ GUARD BLOCKS', 'info');
        showToast(`${event.name} steps in — Guard must fall first`, 1300);
        break;
      case 'drain':
        playKeyword('drain');
        floatNumber(point.x, point.y - 40, `♥ +${event.amount} drain`, 'heal');
        break;
      case 'spell-played':
        playFlip();
        showToast(event.name, 1100);
        break;
      case 'chain':
        playChainBell(event.count);
        showToast(`Tide Chain ×${event.count} — ${event.suit.toUpperCase()}`, 1300);
        break;
      case 'crosscurrent':
        playChainBell(3);
        showToast('Crosscurrent — draw a card', 1400);
        break;
      case 'attack': {
        playBoom();
        const attackerEl = rootEl.querySelector(`[data-berth-creature="${event.side}:${event.berth}"]`);
        if (attackerEl) attackerEl.classList.add('attacking');
        break;
      }
      case 'creature-hurt':
        if (event.amount > 0) floatNumber(point.x, point.y - 18, `-${event.amount}`, '');
        break;
      case 'creature-down':
        floatNumber(point.x, point.y, 'DOWN', 'info');
        burstEmbers(point.x, point.y, 10);
        break;
      case 'lantern-hurt': {
        floatNumber(point.x, point.y - 26, `-${event.amount}`, '');
        const lantern = rootEl.querySelector(`[data-lantern="${event.side}"]`);
        if (lantern) lantern.classList.add('hurt');
        if (event.amount >= 4) {
          stageEl.classList.remove('shake');
          void stageEl.offsetWidth;
          stageEl.classList.add('shake');
        }
        break;
      }
      case 'lantern-mended':
        playMend();
        floatNumber(point.x, point.y - 26, `+${event.amount}`, 'heal');
        break;
      case 'stunned':
        floatNumber(point.x, point.y - 20, 'STUNNED', 'info');
        break;
      case 'fatigue':
        floatNumber(point.x, point.y - 26, `-${event.amount} fatigue`, '');
        break;
      case 'energy':
        floatNumber(90, 560, `+${event.amount} energy`, 'info');
        break;
      default:
        break;
    }
  }
}

async function settleAfterEvents(events) {
  render();
  presentEvents(events);
  const duel = run.duel;
  if (duel && duel.over) {
    duel.busy = true;
    await wait(1250);
    if (duel.winner === 'player') {
      run.duelsWon += 1;
      run.playerLifeCarry = Math.max(1, duel.player.life);
      if (run.duelIndex >= 2) {
        run.screen = 'victory';
        playVictoryChime();
        render();
        burstEmbers(640, 300, 42);
      } else {
        run.draftChoices = offerDraftChoices(run.rng, run.draftedIds);
        run.screen = 'draft';
        playVictoryChime();
        render();
      }
    } else {
      run.screen = 'defeat';
      playDefeatBell();
      render();
    }
    return true;
  }
  return false;
}

async function runFoeTurn() {
  const duel = run.duel;
  duel.busy = true;
  render();
  await wait(650);
  for (let step = 0; step < 24; step += 1) {
    const { events, done } = wardenTakeOneAction(run);
    if (events.length > 0) {
      const ended = await settleAfterEvents(events);
      if (ended) return;
      await wait(620);
    }
    if (done || duel.over) break;
  }
  const events = endTurn(run, 'foe');
  chooseWardenIntent(run);
  duel.busy = false;
  const ended = await settleAfterEvents(events);
  if (!ended) {
    render();
    showToast(`Your turn ${duel.turn}`, 900);
  }
}

function beginRun() {
  unlockAudio();
  run = createRun(seed + Math.floor(Math.random() * 0));
  startDuel(run);
  chooseWardenIntent(run);
  render();
  playFlip();
  showToast(`Duel 1 — ${run.duel.opponent.name}`, 1600);
}

function selectHandCard(index) {
  const duel = run.duel;
  if (!duel || duel.busy || duel.activeSide !== 'player' || duel.over) return;
  const card = duel.player.hand[index];
  if (!card) return;
  unlockAudio();
  if (duel.selectedHandIndex === index) {
    duel.selectedHandIndex = -1;
    render();
    return;
  }
  duel.selectedHandIndex = index;
  duel.tutorial.picked = true;
  playFlip();
  render();
  if (card.kind === 'spell' && canPlayCard(run, 'player', index)) {
    showToast(`${card.name} — press Enter or click again to cast`, 1200);
  }
}

async function playSelected(berthIndex) {
  const duel = run.duel;
  const index = duel.selectedHandIndex;
  if (index < 0) return;
  const card = duel.player.hand[index];
  if (!card) return;
  if (!canPlayCard(run, 'player', index)) {
    showToast(card.kind === 'creature' && legalBerthsFor(run, 'player', card).length === 0
      ? 'All berths are crewed' : 'Not enough energy', 1200);
    return;
  }
  const target = card.kind === 'creature' ? berthIndex : -1;
  if (card.kind === 'creature' && (target < 0 || duel.player.berths[target] !== null)) {
    showToast('Choose an empty berth', 1100);
    return;
  }
  duel.tutorial.played = true;
  const events = playCardToBerth(run, 'player', index, target);
  await settleAfterEvents(events);
}

async function attackFromBerth(index) {
  const duel = run.duel;
  if (!duel || duel.busy || duel.activeSide !== 'player') return;
  unlockAudio();
  const events = attackWithCreature(run, 'player', index);
  if (events.length > 0) {
    duel.tutorial.acted = true;
    await settleAfterEvents(events);
  }
}

async function attackAllReady() {
  const duel = run.duel;
  if (!duel || duel.busy || duel.activeSide !== 'player' || duel.over) return;
  duel.busy = true;
  duel.tutorial.acted = true;
  for (const index of readyAttackers(run, 'player')) {
    const events = attackWithCreature(run, 'player', index);
    const ended = await settleAfterEvents(events);
    if (ended) return;
    await wait(480);
  }
  duel.busy = false;
  render();
}

async function endPlayerTurn() {
  const duel = run.duel;
  if (!duel || duel.busy || duel.activeSide !== 'player' || duel.over) return;
  unlockAudio();
  duel.tutorial.acted = true;
  const events = endTurn(run, 'player');
  const ended = await settleAfterEvents(events);
  if (!ended) await runFoeTurn();
}

function pickDraft(index) {
  const card = run.draftChoices[index];
  if (!card) return;
  unlockAudio();
  run.draftedIds.push(card.id);
  run.playerDeckIds.push(card.id);
  run.playerLifeCarry = Math.min(20, run.playerLifeCarry + 9);
  run.duelIndex += 1;
  startDuel(run);
  chooseWardenIntent(run);
  render();
  playSnap();
  showToast(`Drafted ${card.name} — Duel ${run.duelIndex + 1}`, 1700);
}

const actions = {
  onAction(action) {
    unlockAudio();
    if (action === 'start-run') beginRun();
    else if (action === 'end-turn') endPlayerTurn();
    else if (action === 'attack-all') attackAllReady();
  },
  onHandCard(index) {
    if (run.screen === 'draft') { pickDraft(index); return; }
    if (run.screen !== 'duel') return;
    const duel = run.duel;
    if (duel.selectedHandIndex === index) {
      const card = duel.player.hand[index];
      if (card && card.kind === 'spell') { playSelected(-1); return; }
    }
    selectHandCard(index);
  },
  onCreature(side, index) {
    if (run.screen !== 'duel') return;
    if (side === 'player') attackFromBerth(index);
  },
  onBerth(side, index) {
    if (run.screen !== 'duel' || side !== 'player') return;
    run.duel.focusedBerth = index;
    if (run.duel.selectedHandIndex >= 0) playSelected(index);
    else render();
  },
  onNumberKey(index) {
    if (run.screen === 'draft') { pickDraft(index); return; }
    if (run.screen === 'duel') selectHandCard(index);
  },
  onMoveBerthFocus(delta) {
    if (run.screen !== 'duel') return;
    const duel = run.duel;
    duel.focusedBerth = Math.max(0, Math.min(2, duel.focusedBerth + delta));
    render();
  },
  onConfirm() {
    unlockAudio();
    if (run.screen === 'title' || run.screen === 'victory' || run.screen === 'defeat') {
      beginRun();
      return;
    }
    if (run.screen === 'duel' && run.duel.selectedHandIndex >= 0) {
      const card = run.duel.player.hand[run.duel.selectedHandIndex];
      playSelected(card && card.kind === 'creature' ? run.duel.focusedBerth : -1);
    }
  },
  onEndTurnKey() {
    if (run.screen === 'duel') endPlayerTurn();
  },
  onAttackAllKey() {
    if (run.screen === 'duel') attackAllReady();
  },
  onMuteKey() {
    showToast(toggleMute() ? 'Sound off' : 'Sound on', 900);
  },
  onCancel() {
    if (run.screen === 'duel') {
      run.duel.selectedHandIndex = -1;
      render();
    }
  },
};
attachInput(rootEl, actions);

// QA scene staging for screenshots: builds a real mid-duel / end-of-run
// position through the game's own rules, then renders it like any other state.
function stageQaScene(scene) {
  run = createRun(seed);
  if (scene === 'title') {
    render();
    return;
  }
  startDuel(run);
  const duel = run.duel;
  const giveHand = (side, ids) => { duel[side].hand = ids.map(instantiateCard); };
  const playFor = (side, cardId, berth) => {
    duel.activeSide = side;
    duel[side].energy = 9;
    duel[side].hand = [instantiateCard(cardId)];
    duel.chainSuit = null;
    duel.chainCount = 0;
    playCardToBerth(run, side, 0, berth);
  };

  if (scene === 'table') {
    duel.turn = 5;
    playFor('foe', 'breakwater-sentinel', 0);
    playFor('foe', 'lantern-imp', 2);
    playFor('player', 'forge-crab', 0);
    playFor('player', 'kiln-revenant', 1);
    playFor('player', 'briar-scout', 2);
    duel.player.berths[0].health = 3;
    duel.foe.berths[0].health = 4;
    duel.player.berths.forEach((creature) => { if (creature) { creature.ready = true; creature.justPlayed = false; } });
    duel.foe.berths.forEach((creature) => { if (creature) creature.justPlayed = false; });
    damageLantern(run, 'player', 6, []);
    damageLantern(run, 'foe', 8, []);
    giveHand('foe', ['cinder-bolt', 'tide-pup', 'comet-moth', 'harbor-mending']);
    giveHand('player', ['cinder-sprite', 'lantern-imp', 'gloam-leech', 'thornwall-keeper', 'ash-phoenix']);
    duel.activeSide = 'player';
    duel.player.energy = 4;
    duel.player.maxEnergy = 5;
    duel.chainSuit = 'ember';
    duel.chainCount = 2;
    duel.suitsThisTurn = ['ember', 'wave'];
    duel.crosscurrentUsed = false;
    run.longestChain = 2;
    duel.selectedHandIndex = 1;
    duel.focusedBerth = 1;
    duel.tutorial = { picked: true, played: true, acted: true };
    chooseWardenIntent(run);
    render();
    return;
  }
  if (scene === 'victory') {
    run.duelIndex = 2;
    run.duelsWon = 2;
    run.totalTurns = 17;
    run.longestChain = 4;
    playFor('player', 'herald-of-squalls', 1);
    duel.player.berths[1].ready = true;
    duel.player.berths[1].justPlayed = false;
    damageLantern(run, 'player', 6, []);
    damageLantern(run, 'foe', duel.foe.life - 4, []);
    duel.activeSide = 'player';
    giveHand('player', ['dock-seer', 'cinder-bolt']);
    render();
    setTimeout(() => attackFromBerth(1), fast ? 60 : 400);
    return;
  }
  if (scene === 'defeat') {
    run.duelIndex = 1;
    run.duelsWon = 1;
    run.totalTurns = 11;
    run.longestChain = 3;
    run.lastOpponentName = 'Juno the Smuggler';
    playFor('foe', 'unlit-runner', 1);
    duel.foe.berths[1].ready = true;
    duel.foe.berths[1].justPlayed = false;
    damageLantern(run, 'player', duel.player.life - 3, []);
    damageLantern(run, 'foe', 8, []);
    duel.activeSide = 'foe';
    giveHand('player', ['tide-pup', 'thorn-snare']);
    render();
    setTimeout(async () => {
      const events = attackWithCreature(run, 'foe', 1);
      await settleAfterEvents(events);
    }, fast ? 60 : 400);
    return;
  }
  render();
}

const scene = params.get('scene');
if (scene) stageQaScene(scene);
else render();
