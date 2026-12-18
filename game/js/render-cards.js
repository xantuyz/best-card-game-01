// Ember & Ebb — card faces, card backs and suit marks. Every suit has its
// own silhouette (flame, droplet, leaf, star) as well as its own colour, and
// every keyword wears a coloured badge so Guard/Drain/Swift read at a glance.

import { SUITS, keywordBadge, keywordLabel } from './cards.js';

export function suitMarkSvg(suit, filled) {
  const color = SUITS[suit].color;
  const paint = filled === false ? `fill="none" stroke="${color}" stroke-width="2.4"` : `fill="${color}"`;
  const shapes = {
    ember: `<path d="M12 1.5 C15 7 20 10 20 15.5 a8 8 0 1 1 -16 0 C4 10 9 7 12 1.5 Z" ${paint}></path><path d="M12 10 c1.6 2.6 3.4 4 3.4 6.4 a3.4 3.4 0 1 1 -6.8 0 C8.6 14 10.4 12.6 12 10 Z" fill="#ffd98a"></path>`,
    wave: `<path d="M12 1.8 C15.4 7.4 19.5 11.4 19.5 15.6 a7.5 7.5 0 1 1 -15 0 C4.5 11.4 8.6 7.4 12 1.8 Z" ${paint}></path><path d="M8.4 16.2 a3.8 3.8 0 0 0 3.6 3.4" fill="none" stroke="#eafaf7" stroke-width="2" stroke-linecap="round"></path>`,
    thorn: `<path d="M20.5 3.5 C11 4 4.8 10.2 4.2 19.8 C13.8 19.2 20 13 20.5 3.5 Z" ${paint}></path><path d="M5.5 18.5 C9.5 12.5 14 8 19 5" fill="none" stroke="#eaf7e4" stroke-width="2" stroke-linecap="round"></path>`,
    star: `<path d="M12 1 L14.6 9.4 L23 12 L14.6 14.6 L12 23 L9.4 14.6 L1 12 L9.4 9.4 Z" ${paint}></path><circle cx="12" cy="12" r="2.6" fill="#f3eaff"></circle>`,
  };
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${shapes[suit]}</svg>`;
}

export function swordSvg() {
  return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20 L16.5 3.5 L20.5 3.5 L20.5 7.5 L8 20 Z" fill="#fff"></path><path d="M3 15 L9 21 L6.5 23.5 L0.5 17.5 Z" fill="#ffd98a"></path></svg>';
}

export function shieldSvg() {
  return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.5 L21 4.5 V11 C21 17 17 20.8 12 22.5 C7 20.8 3 17 3 11 V4.5 Z" fill="#fff"></path><path d="M12 4.6 L18.2 6.6 V11 C18.2 15.4 15.6 18.2 12 19.6 C8.4 18.2 5.8 15.4 5.8 11 V6.6 Z" fill="#8df0ae"></path></svg>';
}

export function escapeHtml(text) {
  return String(text)
    .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export function keywordBadgeHtml(keyword) {
  if (!keyword) return '';
  return `<span class="kw-badge kw-${keyword}">${keywordBadge(keyword)}</span>`;
}

export function handCardHtml(card, options) {
  const suit = SUITS[card.suit];
  const cost = options.cost;
  const classes = ['card'];
  if (options.selected) classes.push('selected');
  if (options.unaffordable) classes.push('unaffordable');
  if (options.dealt) classes.push('dealt');
  const tilt = options.tilt || 0;
  const rest = options.rest === undefined ? 10 : options.rest;
  const stats = card.kind === 'creature'
    ? `<span class="stat-badge atk">${swordSvg()}${card.attack + (options.bonus || 0)}</span>
       <span class="stat-badge hp">${shieldSvg()}${card.health}</span>`
    : `<span class="spell-tag">SPELL</span><span></span>`;
  return `
  <button type="button" class="${classes.join(' ')}" data-hand-index="${options.index}"
    style="--suit:${suit.color};--tilt:${tilt}deg;--rest:${rest}px;--deal-delay:${(options.index || 0) * 70}ms"
    aria-label="${escapeHtml(card.name)}, cost ${cost}, ${suit.label}${card.keyword ? `, ${keywordLabel(card.keyword)}` : ''}">
    <span class="cost-gem${options.discounted ? ' discounted' : ''}">${cost}</span>
    <span class="suit-tag">${suitMarkSvg(card.suit)}${suit.label}</span>
    <span class="card-art">${suitMarkSvg(card.suit)}</span>
    <span class="card-name">${escapeHtml(card.name)}</span>
    ${keywordBadgeHtml(card.keyword)}
    <span class="card-text">${escapeHtml(card.text)}</span>
    <span class="card-stats">${stats}</span>
    ${options.keyHint ? `<span class="key-badge">[ ${options.keyHint} ]</span>` : ''}
  </button>`;
}

export function creatureTokenHtml(creature, options) {
  const suit = SUITS[creature.suit];
  const classes = ['creature'];
  if (options.ready) classes.push('ready');
  if (options.spent) classes.push('spent');
  if (creature.stunned) classes.push('stunned');
  if (creature.justPlayed) classes.push('just-played');
  if (creature.keyword === 'guard') classes.push('is-guard');
  const wounded = creature.health < creature.maxHealth ? ' wounded' : '';
  const keyLine = creature.keyword
    ? keywordBadgeHtml(creature.keyword)
    : '<span class="c-key-note">Holding the berth.</span>';
  return `
  <button type="button" class="${classes.join(' ')}" data-berth-creature="${options.side}:${options.index}"
    style="--suit:${suit.color};--lunge:${options.side === 'player' ? -34 : 34}px"
    aria-label="${escapeHtml(creature.name)}, attack ${creature.attack}, health ${creature.health}${creature.keyword ? `, ${keywordLabel(creature.keyword)}` : ''}">
    <span class="c-name">${escapeHtml(creature.name)}</span>
    <span class="c-suit">${suitMarkSvg(creature.suit)}${suit.label}</span>
    <span class="c-key">${keyLine}</span>
    <span class="c-stats">
      <span class="stat-badge atk">${swordSvg()}${creature.attack}</span>
      <span class="stat-badge hp${wounded}">${shieldSvg()}${creature.health}</span>
    </span>
  </button>`;
}

export function cardBackHtml(index, total) {
  const tilt = (index - (total - 1) / 2) * 4;
  const lift = Math.abs(index - (total - 1) / 2) * 3;
  return `<span class="card-back" style="--tilt:${tilt}deg;--lift:${lift}px" aria-hidden="true"></span>`;
}

export function suitChipHtml(suit) {
  return `<span class="suit-chip" style="color:${SUITS[suit].color}">${suitMarkSvg(suit)}${SUITS[suit].label}</span>`;
}
