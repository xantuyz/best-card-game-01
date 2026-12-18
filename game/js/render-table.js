// Ember & Ebb — rendering the duel table: both hands, three berths a side,
// lantern life totals, energy gems, the Tide Chain meter, the keeper's
// intent + plan chips, the combo preview and the first-duel tutorial hint.

import { BERTH_NAMES, tutorialHint } from './state.js';
import {
  chainBonusAttack, effectiveCost, legalBerthsFor, previewPlay, tideChainSummary,
} from './rules.js';
import { cardBackHtml, creatureTokenHtml, escapeHtml, handCardHtml } from './render-cards.js';

export function lanternHtml(side, label) {
  const pct = Math.max(0, Math.min(100, (side.life / side.maxLife) * 100));
  return `
  <div class="lantern" data-lantern="${side.key}" aria-label="${escapeHtml(label)} life ${side.life}">
    <div class="flame"></div>
    <div class="life-num">${side.life}</div>
    <div class="life-label">${escapeHtml(label)}</div>
    <div class="life-bar"><div class="life-fill" style="width:${pct}%"></div></div>
  </div>`;
}

function berthRowHtml(run, sideKey) {
  const duel = run.duel;
  const side = duel[sideKey];
  const selected = duel.selectedHandIndex >= 0 ? duel.player.hand[duel.selectedHandIndex] : null;
  const targetable = sideKey === 'player' && selected ? legalBerthsFor(run, 'player', selected) : [];
  return `<div class="berth-row">${side.berths.map((creature, index) => {
    const classes = ['berth'];
    if (targetable.includes(index)) classes.push('targetable');
    if (sideKey === 'player' && duel.focusedBerth === index && selected) classes.push('kb-focus');
    if (duel.intent && duel.intent.berth === index && sideKey === 'foe') classes.push('intent-lane');
    const inner = creature
      ? creatureTokenHtml(creature, {
          side: sideKey, index,
          ready: sideKey === 'player' && creature.ready && duel.activeSide === 'player' && !duel.busy,
          spent: sideKey === 'player' && !creature.ready && duel.activeSide === 'player',
        })
      : `<span class="empty-hint">${targetable.includes(index) ? 'Play here' : 'empty berth'}</span>`;
    return `<div class="${classes.join(' ')}" data-berth="${sideKey}:${index}">
      <span class="berth-name">${BERTH_NAMES[index]}</span>${inner}</div>`;
  }).join('')}</div>`;
}

function tideRowHtml(run) {
  const duel = run.duel;
  const chain = duel.chainCount;
  const width = Math.min(100, chain * 26 + (chain > 0 ? 8 : 0));
  const hot = chain >= 2 ? ' hot' : '';
  const suits = duel.suitsThisTurn.length;
  const cross = duel.crosscurrentUsed
    ? 'Crosscurrent drawn'
    : `Crosscurrent ${suits}/3 suits`;
  return `
  <div class="tide-row">
    <div class="tide-meter">
      <span class="tide-label">TIDE CHAIN</span>
      <div class="tide-track"><div class="tide-fill${hot}" style="width:${width}%"></div></div>
      <span class="tide-note">${tideChainSummary(run)} <b>${cross}</b></span>
    </div>
    <span class="turn-flag">${duel.activeSide === 'player' ? `Your turn · ${duel.turn}` : `${escapeHtml(duel.foe.name)} acts…`}</span>
  </div>`;
}

function playerHandHtml(run) {
  const duel = run.duel;
  const hand = duel.player.hand;
  if (hand.length === 0) {
    return '<div class="player-hand"><span class="empty-hint" style="color:rgba(247,234,210,.6);font-style:italic">Your hand is empty — end the turn and draw.</span></div>';
  }
  const cards = hand.map((card, index) => {
    const cost = effectiveCost(run, 'player', card);
    const tilt = (index - (hand.length - 1) / 2) * 2.6;
    const rest = Math.abs(index - (hand.length - 1) / 2) * 2;
    return handCardHtml(card, {
      index, cost, tilt, rest,
      selected: duel.selectedHandIndex === index,
      unaffordable: cost > duel.player.energy || duel.activeSide !== 'player',
      discounted: cost < card.cost,
      bonus: chainBonusAttack(run, 'player', card),
      keyHint: index + 1,
      dealt: duel.turn === 1 && duel.chainCount === 0,
    });
  }).join('');
  return `<div class="player-hand">${cards}</div>`;
}

function energyHtml(run) {
  const player = run.duel.player;
  const gems = [];
  for (let i = 0; i < Math.max(player.maxEnergy, player.energy); i += 1) {
    gems.push(`<span class="gem${i < player.energy ? ' lit' : ''}"></span>`);
  }
  return `
  <div class="energy-box" aria-label="Energy ${player.energy} of ${player.maxEnergy}">
    <div class="e-num">${player.energy}<span style="font-size:17px;color:var(--cream-dim)"> / ${player.maxEnergy}</span></div>
    <div class="e-label">ENERGY</div>
    <div class="energy-gems">${gems.join('')}</div>
  </div>`;
}

// The combo you are about to make, spelled out before you commit.
function comboPreviewHtml(run) {
  const duel = run.duel;
  if (duel.activeSide !== 'player' || duel.busy || duel.over) return '';
  const card = duel.player.hand[duel.selectedHandIndex];
  if (!card) return '';
  const preview = previewPlay(run, 'player', card);
  const affordable = preview.cost <= duel.player.energy;
  const chips = preview.notes.map((note) => `<span class="preview-chip">${escapeHtml(note)}</span>`).join('');
  return `
  <div class="combo-preview${affordable ? '' : ' short'}" role="status">
    <span class="preview-title">COMBO PREVIEW · ${escapeHtml(card.name)}</span>
    <span class="preview-chips">${chips}</span>
    <span class="preview-cost">${affordable ? `pay ${preview.cost} energy` : `needs ${preview.cost} energy`}</span>
  </div>`;
}

function tutorialHtml(run) {
  const hint = tutorialHint(run);
  if (!hint) return '';
  return `<div class="tutorial-hint" role="status">${escapeHtml(hint)}</div>`;
}

export function renderDuelTable(root, run) {
  const duel = run.duel;
  const foe = duel.foe;
  const enemyBacks = foe.hand.map((card, index) => cardBackHtml(index, foe.hand.length)).join('');
  const intentText = duel.intent ? duel.intent.text : 'The harbour holds its breath.';
  const planChips = duel.intent && duel.intent.plan
    ? duel.intent.plan.map((step) => `<span class="plan-chip">${step.icon} ${escapeHtml(step.label)}</span>`).join('')
    : '';
  const readyCount = duel.player.berths.filter((c) => c && c.ready && !c.stunned).length;
  const yourTurn = duel.activeSide === 'player' && !duel.busy && !duel.over;

  root.innerHTML = `
  <div class="duel">
    <div class="duel-top">
      ${lanternHtml(foe, 'FOE LIFE')}
      <div class="intent-banner">
        <div class="who">${escapeHtml(foe.name)} <span class="duel-count">· DUEL ${run.duelIndex + 1} OF 3 · ${escapeHtml(duel.opponent.title).toUpperCase()}</span></div>
        <div class="intent">${intentText}</div>
        <div class="plan-row"><span class="plan-label">NEXT TURN</span>${planChips}</div>
        <div class="enemy-hand" aria-label="Opponent hand, ${foe.hand.length} cards">${enemyBacks}</div>
      </div>
      <div class="deck-pile"><div class="pile">${foe.deck.length}</div>foe deck<br>${foe.hand.length} in hand</div>
    </div>
    ${berthRowHtml(run, 'foe')}
    ${tideRowHtml(run)}
    ${berthRowHtml(run, 'player')}
    ${comboPreviewHtml(run)}
    ${tutorialHtml(run)}
    <div class="duel-bottom">
      <div style="display:flex;flex-direction:column;gap:9px">
        ${lanternHtml(duel.player, 'YOUR LIFE')}
        ${energyHtml(run)}
      </div>
      ${playerHandHtml(run)}
      <div class="action-col">
        <button type="button" class="action-btn secondary" data-action="attack-all" ${yourTurn && readyCount > 0 ? '' : 'disabled'}>
          Attack all<small>${readyCount} READY · KEY F</small></button>
        <button type="button" class="action-btn" data-action="end-turn" ${yourTurn ? '' : 'disabled'}>
          End turn<small>SPACE</small></button>
        <div class="keys-hint">1–7 pick card · ←/→ berth<br>Enter play · click crew to strike<br>Your deck: ${duel.player.deck.length} cards</div>
      </div>
    </div>
  </div>`;
}
