// Ember & Ebb — title, draft, victory and defeat screens.

import { OPPONENTS, draftSynergyTag } from './cards.js';
import { effectiveCost } from './rules.js';
import { escapeHtml, handCardHtml, keywordBadgeHtml, suitChipHtml } from './render-cards.js';

export function renderTitleScreen(root) {
  const opponents = OPPONENTS.map((opponent, index) => `
    ${index > 0 ? '<span class="opponent-arrow">›</span>' : ''}
    <div class="opponent-card">
      <div class="o-step">DUEL ${index + 1} · LIFE ${opponent.life}</div>
      <div class="o-name">${escapeHtml(opponent.name)}</div>
      <div class="o-note">${escapeHtml(opponent.note)}</div>
    </div>`).join('');
  root.innerHTML = `
  <div class="screen">
    <h1 class="game-title">EMBER <span class="amp">&amp;</span> EBB</h1>
    <p class="game-subtitle">lantern duels at Sable Harbor</p>
    <div class="title-rule"><span class="rule-gem"></span></div>
    <div class="how-to">
      <div class="how-card">
        <h3>Crew the berths</h3>
        <p>Play creatures into <b>three berths</b>. Each strikes the berth opposite —
        an empty lane means the blow lands on the <b>lantern itself</b>. First lantern out loses.</p>
        <div class="suit-row">${suitChipHtml('ember')}${suitChipHtml('wave')}${suitChipHtml('thorn')}${suitChipHtml('star')}</div>
        <div class="suit-row">${keywordBadgeHtml('guard')}${keywordBadgeHtml('drain')}${keywordBadgeHtml('swift')}${keywordBadgeHtml('surge')}</div>
      </div>
      <div class="how-card">
        <h3>Ride the Tide Chain</h3>
        <p>Same suit in a row: the <b>2nd card costs 1 less</b>, the <b>3rd hits +1</b>.
        Play <b>three different suits</b> instead and the Crosscurrent draws you a card.
        A <b>combo preview</b> spells out every discount before you commit.</p>
      </div>
      <div class="how-card">
        <h3>Read the plan, draft the spoils</h3>
        <p>Every keeper shows their <b>next-turn plan</b> — strikes, crew, spells, Guard —
        above their hand. Counter it, win, then <b>draft 1 of 3 cards</b> (synergy-tagged)
        and sail on. Three keepers, one harbour.</p>
      </div>
    </div>
    <button type="button" class="big-play" data-action="start-run">Light the lantern<small>PLAY · ENTER</small></button>
    <div class="opponent-strip">${opponents}</div>
    <p class="title-foot">Keyboard <b>1–7</b> pick a card · <b>←/→</b> choose a berth · <b>Enter</b> play · <b>Space</b> end turn · <b>M</b> mute — or play by mouse alone.</p>
  </div>`;
}

export function renderDraftScreen(root, run) {
  const next = OPPONENTS[run.duelIndex + 1];
  const cards = run.draftChoices.map((card, index) => `
    <div class="draft-pick">
      ${handCardHtml(card, { index, cost: card.cost, keyHint: index + 1, rest: 0 })}
      <div class="synergy-tag">${escapeHtml(draftSynergyTag(card, run.playerDeckIds))}</div>
    </div>`).join('');
  root.innerHTML = `
  <div class="screen">
    <h2 class="draft-head">The ${escapeHtml(run.lastOpponentName)} lantern gutters…</h2>
    <p class="draft-sub">Draft one card into your deck. Your lantern is mended for 9 — next, ${escapeHtml(next.name)} (life ${next.life}).</p>
    <div class="draft-row">${cards}</div>
    <p class="draft-keys">Click a card, or press 1 · 2 · 3</p>
  </div>`;
}

function lanternRowHtml(litCount) {
  let row = '';
  for (let i = 0; i < 5; i += 1) {
    row += `<span class="mini-lantern${i < litCount ? '' : ' dark'}"></span>`;
  }
  return `<div class="lantern-row">${row}</div>`;
}

function endStatsHtml(run) {
  const score = run.duelsWon * 100 + Math.max(0, run.duel.player.life) * 4 + run.longestChain * 15;
  return `
  <div class="end-stats">
    <div class="end-stat"><div class="s-num">${score}</div><div class="s-label">HARBOR SCORE</div></div>
    <div class="end-stat"><div class="s-num">${run.duelsWon} / 3</div><div class="s-label">DUELS WON</div></div>
    <div class="end-stat"><div class="s-num">×${Math.max(1, run.longestChain)}</div><div class="s-label">LONGEST TIDE CHAIN</div></div>
    <div class="end-stat"><div class="s-num">${run.totalTurns}</div><div class="s-label">TURNS AT SEA</div></div>
  </div>`;
}

export function renderVictoryScreen(root, run) {
  root.innerHTML = `
  <div class="screen end-screen">
    ${lanternRowHtml(5)}
    <p class="end-kicker">ALL THREE KEEPERS BEATEN</p>
    <h2 class="end-title">The harbor lights<br>are yours.</h2>
    <p class="end-line">Every berth in Sable Harbor answers to your lantern now — life ${Math.max(0, run.duel.player.life)} to spare.</p>
    ${endStatsHtml(run)}
    <button type="button" class="big-play" data-action="start-run">Sail again<small>PLAY AGAIN · ENTER</small></button>
  </div>`;
}

export function renderDefeatScreen(root, run) {
  root.innerHTML = `
  <div class="screen end-screen defeat">
    ${lanternRowHtml(run.duelsWon)}
    <p class="end-kicker">YOUR LANTERN GOES OUT</p>
    <h2 class="end-title">The tide takes<br>your lantern.</h2>
    <p class="end-line">${escapeHtml(run.lastOpponentName)} keeps the pier tonight. The ebb always returns — so can you.</p>
    ${endStatsHtml(run)}
    <button type="button" class="big-play" data-action="start-run">Relight &amp; retry<small>TRY AGAIN · ENTER</small></button>
  </div>`;
}

export { effectiveCost };
