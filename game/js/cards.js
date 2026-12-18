// Ember & Ebb — the card pool. Four suits, told apart by shape and colour:
// Ember (flame), Wave (droplet), Thorn (leaf), Star (four-point star).
// Creatures take a berth and strike the berth opposite; spells resolve at once.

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
  { id: 'ash-phoenix', name: 'Ash Phoenix', suit: 'ember', kind: 'creature', cost: 5, attack: 5, health: 4, keyword: 'surge', text: 'Surge — deals 2 to the berth opposite.' },
  { id: 'cinder-bolt', name: 'Cinder Bolt', suit: 'ember', kind: 'spell', cost: 2, power: 3, text: 'Deal 3 to the strongest foe, else their lantern.' },
  { id: 'ember-rain', name: 'Ember Rain', suit: 'ember', kind: 'spell', cost: 4, power: 2, text: 'Deal 2 to every enemy creature.' },

  // --- Wave: tempo, draw, return ---
  { id: 'tide-pup', name: 'Tide Pup', suit: 'wave', kind: 'creature', cost: 1, attack: 1, health: 3, keyword: '', text: 'Fetches whatever the ebb leaves.' },
  { id: 'dock-seer', name: 'Dock Seer', suit: 'wave', kind: 'creature', cost: 2, attack: 2, health: 3, keyword: 'draw', text: 'Arrival — draw a card.' },
  { id: 'reef-knight', name: 'Reef Knight', suit: 'wave', kind: 'creature', cost: 4, attack: 4, health: 5, keyword: '', text: 'Sworn to the harbour mouth.' },
  { id: 'mist-serpent', name: 'Mist Serpent', suit: 'wave', kind: 'creature', cost: 5, attack: 6, health: 4, keyword: 'swift', text: 'Swift — strikes the turn it lands.' },
  { id: 'riptide', name: 'Riptide', suit: 'wave', kind: 'spell', cost: 2, power: 0, text: 'Stun the strongest foe for a turn. Draw a card.' },
  { id: 'crosswind-chart', name: 'Crosswind Chart', suit: 'wave', kind: 'spell', cost: 2, power: 0, text: 'Draw two cards.' },

  // --- Thorn: sturdy, mending ---
  { id: 'briar-scout', name: 'Briar Scout', suit: 'thorn', kind: 'creature', cost: 1, attack: 2, health: 2, keyword: '', text: 'Knows every root under the pier.' },
  { id: 'moss-turtle', name: 'Moss Turtle', suit: 'thorn', kind: 'creature', cost: 3, attack: 2, health: 6, keyword: 'bulwark', text: 'Bulwark — takes 1 less damage.' },
  { id: 'grove-warden', name: 'Grove Warden', suit: 'thorn', kind: 'creature', cost: 4, attack: 4, health: 6, keyword: 'mend', text: 'Arrival — mend your lantern for 3.' },
  { id: 'elder-oakheart', name: 'Elder Oakheart', suit: 'thorn', kind: 'creature', cost: 6, attack: 7, health: 8, keyword: '', text: 'Older than the harbour stones.' },
  { id: 'harbor-mending', name: 'Harbor Mending', suit: 'thorn', kind: 'spell', cost: 2, power: 5, text: 'Mend your lantern for 5.' },
  { id: 'thorn-snare', name: 'Thorn Snare', suit: 'thorn', kind: 'spell', cost: 1, power: 1, text: 'Deal 1 to strongest foe; stun it.' },

  // --- Star: strange value ---
  { id: 'comet-moth', name: 'Comet Moth', suit: 'star', kind: 'creature', cost: 1, attack: 1, health: 2, keyword: 'draw', text: 'Arrival — draw a card.' },
  { id: 'astrolabe-owl', name: 'Astrolabe Owl', suit: 'star', kind: 'creature', cost: 3, attack: 3, health: 3, keyword: 'surge', text: 'Surge — deals 2 to the berth opposite.' },
  { id: 'void-sailor', name: 'Void Sailor', suit: 'star', kind: 'creature', cost: 4, attack: 5, health: 3, keyword: 'swift', text: 'Swift — strikes the turn it lands.' },
  { id: 'eclipse-herald', name: 'Eclipse Herald', suit: 'star', kind: 'creature', cost: 6, attack: 6, health: 7, keyword: 'mend', text: 'Arrival — mend your lantern for 3.' },
  { id: 'starfall', name: 'Starfall', suit: 'star', kind: 'spell', cost: 3, power: 2, text: 'Deal 2 to the strongest foe. Draw a card.' },
  { id: 'second-dawn', name: 'Second Dawn', suit: 'star', kind: 'spell', cost: 3, power: 0, text: 'Gain 2 energy this turn. Draw a card.' },
];

export function cardById(id) {
  return CARD_POOL.find((card) => card.id === id);
}

export function keywordLabel(keyword) {
  const labels = {
    swift: 'Swift — ready at once',
    bulwark: 'Bulwark — 1 less damage',
    surge: 'Surge — 2 opposite',
    draw: 'Arrival — draw 1',
    mend: 'Arrival — mend 3',
  };
  return labels[keyword] || '';
}

// The three lantern-keepers of Sable Harbor, in run order.
export const OPPONENTS = [
  {
    name: 'Mara the Warden', title: 'Keeper of the Low Pier', life: 20, bonusEnergy: 0,
    note: 'Steady hands, honest intent. Learn the tide here.',
    deckBias: ['tide-pup', 'briar-scout', 'lantern-imp', 'moss-turtle', 'dock-seer'],
  },
  {
    name: 'Juno the Smuggler', title: 'Runner of Unlit Cargo', life: 21, bonusEnergy: 0,
    note: 'Fast embers and quicker exits. Guard your berths.',
    deckBias: ['cinder-sprite', 'cinder-bolt', 'void-sailor', 'comet-moth', 'riptide'],
  },
  {
    name: 'The Storm Herald', title: 'Voice of the Outer Reef', life: 22, bonusEnergy: 0,
    note: 'The harbour bell rings itself when she deals.',
    deckBias: ['ash-phoenix', 'mist-serpent', 'ember-rain', 'reef-knight', 'starfall'],
  },
];

// A balanced starter deck: two copies of the cheap core, one of each finisher.
export function starterDeckIds() {
  return [
    'cinder-sprite', 'cinder-sprite', 'lantern-imp', 'lantern-imp', 'cinder-bolt',
    'tide-pup', 'tide-pup', 'dock-seer', 'dock-seer', 'riptide',
    'briar-scout', 'briar-scout', 'moss-turtle', 'harbor-mending', 'thorn-snare',
    'comet-moth', 'astrolabe-owl', 'starfall', 'forge-crab', 'reef-knight',
    'grove-warden', 'second-dawn',
  ];
}

export function opponentDeckIds(opponent) {
  const base = starterDeckIds();
  return base.slice(0, 14).concat(opponent.deckBias, opponent.deckBias.slice(0, 3)).slice(0, 22);
}

export function draftPoolIds() {
  return CARD_POOL.filter((card) => card.cost >= 3).map((card) => card.id);
}
