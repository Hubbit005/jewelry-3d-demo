/**
 * All copy in one place. Noctelle is a fictional brand; pieces, prices and
 * specifications are invented for a design study, and the footer says so.
 */

export const brand = {
  name: 'Noctelle',
  collection: 'Ember',
  tagline: 'Light, kept after dark.',
};

export const hero = {
  eyebrow: 'Noctelle · The Ember collection',
  title: ['Light,', 'kept', 'after dark.'] as const,
  lede: 'A ruby solitaire in 18k gold, cut to hold its glow when the lights go down.',
  cue: 'Scroll',
};

export type Detail = {
  id: string;
  index: string;
  chapter: string;
  eyebrow: string;
  title: [string, string];
  body: string;
  specs: [string, string][];
};

/** The three stops of the camera flight, in order. */
export const details: Detail[] = [
  {
    id: 'stone',
    index: '01',
    chapter: 'Stone',
    eyebrow: 'The stone',
    title: ['Oval', 'ruby'],
    body: 'Fifty-seven facets, cut so light enters through the table and returns through the crown. A deep, slightly cool red that keeps its colour under warm evening light.',
    specs: [
      ['Weight', '2.10 ct'],
      ['Cut', 'Oval brilliant'],
      ['Colour', 'Deep red'],
    ],
  },
  {
    id: 'setting',
    index: '02',
    chapter: 'Setting',
    eyebrow: 'The setting',
    title: ['Double', 'claws'],
    body: 'Four pairs of claws fold over the girdle and hold the stone without hiding it. Cathedral shoulders lift the head, so light reaches the stone from the side as well.',
    specs: [
      ['Claws', '4 × 2'],
      ['Metal', '18k gold'],
      ['Shoulders', 'Cathedral, pavé'],
    ],
  },
  {
    id: 'pave',
    index: '03',
    chapter: 'Pavé',
    eyebrow: 'The shoulders',
    title: ['Pavé', 'shoulders'],
    body: 'A single row of round diamonds runs down each shoulder in fine gold beads, white light beside the red. It stops two thirds of the way, so the band stays plain where it meets the finger.',
    specs: [
      ['Diamonds', '2 × 11'],
      ['Setting', 'Bead pavé'],
      ['Band', '1.9 mm, court'],
    ],
  },
];

export const outro = {
  lines: ['Worn by day.', 'Seen after dark.'] as const,
};

export const craft = {
  eyebrow: 'Craft',
  title: ['Made for', 'low light.'] as const,
  lede: 'Ember is finished for the hour after sunset. We match the stones by candle and lamplight, not under the white light of a showroom, so the red you see at dinner is the red we chose.',
  stories: [
    {
      image: 'campaign-hand-velvet',
      alt: 'A hand resting on dark red velvet, wearing a gold ring with an oval ruby.',
      eyebrow: 'On the hand',
      title: ['Set low,', 'worn close'] as [string, string],
      body: 'The head sits close to the finger, so the ring catches on nothing. The stone lies level with the hand and turns red the moment light finds it.',
      piece: 'Ember Solitaire',
    },
    {
      image: 'campaign-collarbone',
      alt: 'A gold pendant with an oval ruby resting on the collarbone, above a black silk neckline.',
      eyebrow: 'At the collarbone',
      title: ['One stone,', 'one chain'] as [string, string],
      body: 'The pendant hangs from a fine cable chain at the length of the collarbone. Its ruby is matched by eye to the ring, so the two read as one red when worn together.',
      piece: 'Ember Pendant',
    },
    {
      image: 'campaign-earring',
      alt: 'A ruby drop earring below the ear, seen from behind against a dark background.',
      eyebrow: 'By the ear',
      title: ['A drop', 'of red'] as [string, string],
      body: 'A small diamond holds each drop just below the lobe. The ruby moves when you do and shows its full colour only when you turn your head.',
      piece: 'Ember Drops',
    },
  ],
  flame: {
    image: 'campaign-candle',
    alt: 'Fingers wearing the ruby ring beside a lit candle, red light falling on the skin.',
    eyebrow: 'Evening light',
    lines: ['Gold warms', 'under one flame.'] as const,
  },
  macro: {
    eyebrow: 'Up close',
    title: ['Three kinds', 'of light'] as const,
    tiles: [
      {video: 'loop-ruby', label: 'Ruby', text: 'Light enters at the table and comes back through the crown.'},
      {video: 'loop-gold', label: '18k gold', text: 'Polished by hand until the edge holds one long highlight.'},
      {video: 'loop-pave', label: 'Pavé', text: 'White sparks beside the red, set in fine gold beads.'},
    ],
  },
};

export const configure = {
  eyebrow: 'Configure',
  title: ['Make it', 'yours.'] as const,
  lede: 'Choose the stone and the gold. The ring changes as you choose; drag it to turn it.',
  piece: 'Ember Solitaire',
  /** Fictional prices in euros, by stone. Two-tone adds a little for the second alloy. */
  prices: {ruby: 6400, sapphire: 5900, emerald: 6100, padparadscha: 7200, champagne: 8400, diamond: 11800},
  twoTone: 300,
  engravingDefault: 'N° 001  ·  after dark',
  engravingMax: 18,
  cta: 'Add to bag',
};
