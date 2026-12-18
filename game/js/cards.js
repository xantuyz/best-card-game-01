// Ember & Ebb — the card pool. Four suits, told apart by shape and colour:
// Ember (flame), Wave (droplet), Thorn (leaf), Star (four-point star).
// Creatures take a berth and strike the berth opposite; spells resolve at once.
// Keywords ride on a badge: Guard must be struck first, Drain mends your
// lantern as it hits, Swift strikes at once, Surge blasts on arrival.

export const SUITS = {
  ember: { label: 'EMBER', color: '#e4572e', shape: 'flame' },
  wave: { label: 'WAVE', color: '#2aa8a0', shape: 'droplet' },
  thorn: { label: 'THORN', color: '#5da85f', shape: 'leaf' },
  star: { label: 'STAR', color: '#8b6fd8', shape: 'star' },
};

export const CARD_POOL = [
  // --- Ember: fast, hot, fragile ---
  { id: 'cinder-sprite', name: 'Cinder Sprite', suit: 'ember', kind: 'creature', cost: 1, attack: 2, health: 1, keyword: 'swift', text: 'Swift — strikes the turn it lands.' },
  { id: 'lantern-imp', name: 'Lantern Imp', suit: 'ember', kind: 'creature', cost: 2, attack: 3, health: 2, keyword: '', text: 'Grins from every dockside lamp.' },
  { id: 'forge-crab', name: 'Forge Crab', suit: 'ember', kind: 'creature', cost: 3, attack: 3, health: 4, keyword: 'bulwark', text: 'Bulwark — takes 1 less damage.' },
  { id: 'kiln-revenant', name: 'Kiln Revenant', suit: 'ember', kind: 'creature', cost: 4, attack: 4, health: 3, keyword: 'drain', text: 'Drain — its strikes mend your lantern.' },
  { id: 'ash-phoenix', name: 'Ash Phoenix', suit: 'ember', kind: 'creature', cost: 5, attack: 5, health: 4, keyword: 'surge', text: 'Surge — deals 2 to the berth opposite.' },
  { id: 'unlit-runner', name: 'Unlit Runner', suit: 'ember', kind: 'creature', cost: 3, attack: 4, health: 2, keyword: 'swift', text: "Juno's signature. Swift — strikes at once." },
  { id: 'cinder-bolt', name: 'Cinder Bolt', suit: 'ember', kind: 'spell', cost: 2, power: 3, text: 'Deal 3 to the strongest foe, else their lantern.' },
  { id: 'ember-rain', name: 'Ember Rain', suit: 'ember', kind: 'spell', cost: 4, power: 2, text: 'Deal 2 to every enemy creature.' },

  // --- Wave: tempo, draw, return ---
  { id: 'tide-pup', name: 'Tide Pup', suit: 'wave', kind: 'creature', cost: 1, attack: 1, health: 3, keyword: '', text: 'Fetches whatever the ebb leaves.' },
  { id: 'dock-seer', name: 'Dock Seer', suit: 'wave', kind: 'creature', cost: 2, attack: 2, health: 3, keyword: 'draw', text: 'Arrival — draw a card.' },
  { id: 'breakwater-sentinel', name: 'Breakwater Sentinel', suit: 'wave', kind: 'creature', cost: 3, attack: 2, health: 6, keyword: 'guard', text: 'Guard — foes must strike it first.' },
  { id: 'reef-knight', name: 'Reef Knight', suit: 'wave', kind: 'creature', cost: 4, attack: 4, health: 5, keyword: '', text: 'Sworn to the harbour mouth.' },
  { id: 'mist-serpent', name: 'Mist Serpent', suit: 'wave', kind: 'creature', cost: 5, attack: 6, health: 4, keyword: 'swift', text: 'Swift — strikes the turn it lands.' },
  { id: 'riptide', name: 'Riptide', suit: 'wave', kind: 'spell', cost: 2, power: 0, text: 'Stun the strongest foe for a turn. Draw a card.' },
  { id: 'crosswind-chart', name: 'Crosswind Chart', suit: 'wave', kind: 'spell', cost: 2, power: 0, text: 'Draw two cards.' },

  // --- Thorn: sturdy, mending ---
  { id: 'briar-scout', name: 'Briar Scout', suit: 'thorn', kind: 'creature', cost: 1, attack: 2, health: 2, keyword: '', text: 'Knows every root under the pier.' },
  { id: 'moss-turtle', name: 'Moss Turtle', suit: 'thorn', kind: 'creature', cost: 3, attack: 2, health: 6, keyword: 'bulwark', text: 'Bulwark — takes 1 less damage.' },
  { id: 'thornwall-keeper', name: 'Thornwall Keeper', suit: 'thorn', kind: 'creature', cost: 4, attack: 2, health: 7, keyword: 'guard', text: 'Guard — foes must strike it first.' },
  { id: 'grove-warden', name: 'Grove Warden', suit: 'thorn', kind: 'creature', cost: 4, attack: 4, health: 6, keyword: 'mend', text: 'Arrival — mend your lantern for 3.' },
  { id: 'low-pier-bulwark', name: 'Low Pier Bulwark', suit: 'thorn', kind: 'creature', cost: 4, attack: 3, health: 6, keyword: 'guard', text: "Mara's signature. Guard — strike it first." },
  { id: 'elder-oakheart', name: 'Elder Oakheart', suit: 'thorn', kind: 'creature', cost: 6, attack: 7, health: 8, keyword: '', text: 'Older than the harbour stones.' },
  { id: 'harbor-mending', name: 'Harbor Mending', suit: 'thorn', kind: 'spell', cost: 2, power: 5, text: 'Mend your lantern for 5.' },
  { id: 'thorn-snare', name: 'Thorn Snare', suit: 'thorn', kind: 'spell', cost: 1, power: 1, text: 'Deal 1 to strongest foe; stun it.' },

  // --- Star: strange value ---
  { id: 'comet-moth', name: 'Comet Moth', suit: 'star', kind: 'creature', cost: 1, attack: 1, health: 2, keyword: 'draw', text: 'Arrival — draw a card.' },
  { id: 'astrolabe-owl', name: 'Astrolabe Owl', suit: 'star', kind: 'creature', cost: 3, attack: 3, health: 3, keyword: 'surge', text: 'Surge — deals 2 to the berth opposite.' },
  { id: 'gloam-leech', name: 'Gloam Leech', suit: 'star', kind: 'creature', cost: 3, attack: 3, health: 3, keyword: 'drain', text: 'Drain — its strikes mend your lantern.' },
  { id: 'void-sailor', name: 'Void Sailor', suit: 'star', kind: 'creature', cost: 4, attack: 5, health: 3, keyword: 'swift', text: 'Swift — strikes the turn it lands.' },
  { id: 'eclipse-herald', name: 'Eclipse Herald', suit: 'star', kind: 'creature', cost: 6, attack: 6, health: 7, keyword: 'mend', text: 'Arrival — mend your lantern for 3.' },
  { id: 'herald-of-squalls', name: 'Herald of Squalls', suit: 'star', kind: 'creature', cost: 6, attack: 5, health: 6, keyword: 'surge', text: "The Storm Herald's own. Surge — 2 opposite." },
  { id: 'starfall', name: 'Starfall', suit: 'star', kind: 'spell', cost: 3, power: 2, text: 'Deal 2 to the strongest foe. Draw a card.' },
  { id: 'second-dawn', name: 'Second Dawn', suit: 'star', kind: 'spell', cost: 3, power: 0, text: 'Gain 2 energy this turn. Draw a card.' },
];

export function cardById(id) {
  return CARD_POOL.find((card) => card.id === id);
}

export function keywordLabel(keyword) {
  const labels = {
    guard: 'Guard — strike it first',
    drain: 'Drain — strikes mend you',
    swift: 'Swift — ready at once',
    bulwark: 'Bulwark — 1 less damage',
    surge: 'Surge — 2 opposite',
    draw: 'Arrival — draw 1',
    mend: 'Arrival — mend 3',
  };
  return labels[keyword] || '';
}

export function keywordBadge(keyword) {
  const badges = {
    guard: '⛨ GUARD', drain: '♥ DRAIN', swift: '» SWIFT',
    bulwark: '▣ BULWARK', surge: '✦ SURGE', draw: '✧ ARRIVAL', mend: '✚ ARRIVAL',
  };
  return badges[keyword] || '';
}

// The three lantern-keepers of Sable Harbor, in run order. Each fields a
// signature card you can later draft for yourself.
export const OPPONENTS = [
  {
    name: 'Mara the Warden', title: 'Keeper of the Low Pier', life: 20, bonusEnergy: 0,
    note: 'Steady hands, honest intent. Her Guard must fall first.',
    signature: 'low-pier-bulwark',
    deckBias: ['tide-pup', 'briar-scout', 'lantern-imp', 'moss-turtle', 'low-pier-bulwark'],
  },
  {
    name: 'Juno the Smuggler', title: 'Runner of Unlit Cargo', life: 21, bonusEnergy: 0,
    note: 'Fast embers and quicker exits. Her Runner strikes at once.',
    signature: 'unlit-runner',
    deckBias: ['cinder-sprite', 'cinder-bolt', 'unlit-runner', 'comet-moth', 'riptide'],
  },
  {
    name: 'The Storm Herald', title: 'Voice of the Outer Reef', life: 22, bonusEnergy: 0,
    note: 'The harbour bell rings itself when she deals her Surge.',
    signature: 'herald-of-squalls',
    deckBias: ['ash-phoenix', 'mist-serpent', 'ember-rain', 'reef-knight', 'herald-of-squalls'],
  },
];

// A balanced starter deck: two copies of the cheap core, one of each finisher,
// plus one Guard and one Drain so both new keywords show up in duel one.
export function starterDeckIds() {
  return [
    'cinder-sprite', 'cinder-sprite', 'lantern-imp', 'lantern-imp', 'cinder-bolt',
    'tide-pup', 'tide-pup', 'dock-seer', 'dock-seer', 'riptide',
    'briar-scout', 'briar-scout', 'moss-turtle', 'harbor-mending', 'thorn-snare',
    'comet-moth', 'astrolabe-owl', 'starfall', 'forge-crab', 'reef-knight',
    'grove-warden', 'second-dawn', 'breakwater-sentinel', 'gloam-leech',
  ];
}

export function opponentDeckIds(opponent) {
  const base = starterDeckIds();
  return base.slice(0, 14).concat(opponent.deckBias, opponent.deckBias.slice(0, 3)).slice(0, 22);
}

export function draftPoolIds() {
  return CARD_POOL.filter((card) => card.cost >= 3).map((card) => card.id);
}

// How a draft pick fits the deck you already sail with.
export function draftSynergyTag(card, deckIds) {
  const suitCount = deckIds.filter((id) => cardById(id).suit === card.suit).length;
  const keywordCount = card.keyword
    ? deckIds.filter((id) => cardById(id).keyword === card.keyword).length : 0;
  if (card.keyword === 'guard') return '⛨ GUARD · shields your lantern';
  if (card.keyword === 'drain') return '♥ DRAIN · mends as it strikes';
  if (keywordCount >= 1) return `${SUITS[card.suit].label} synergy ×${suitCount} in deck`;
  if (suitCount >= 5) return `${SUITS[card.suit].label} chain fuel ×${suitCount}`;
  if (suitCount <= 2) return 'New suit angle · Crosscurrent draw';
  return `${SUITS[card.suit].label} synergy ×${suitCount} in deck`;
}
