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
  title: ['Light,', 'kept', 'after dark.'] as const,
  cue: 'Scroll',
};

export type Detail = {
  id: string;
  eyebrow: string;
  /**
   * Where the arrowhead lands as the ring turns: [film frame, x, y], x and y
   * as shares of the landscape frame, measured on the first, middle and last
   * frame of the detail's stretch of scroll. In between it is interpolated.
   */
  track: readonly (readonly [number, number, number])[];
  title: [string, string];
  body: string;
  specs: [string, string][];
};

/** The three details the ring turns past, in order. */
export const details: Detail[] = [
  {
    id: 'stone',
    eyebrow: 'The stone',
    // Left edge of the ruby.
    track: [
      [0, 0.424, 0.24],
      [14, 0.423, 0.243],
      [31, 0.421, 0.233],
    ],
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
    eyebrow: 'The setting',
    // Right pair of claws.
    track: [
      [43, 0.537, 0.237],
      [49, 0.535, 0.24],
      [54, 0.537, 0.246],
    ],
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
    eyebrow: 'The shoulders',
    // Row of pavé on the near shoulder.
    track: [
      [67, 0.516, 0.436],
      [71, 0.508, 0.437],
      [75, 0.503, 0.436],
    ],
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
  engravingDefault: 'after dark',
  engravingMax: 18,
  cta: 'Add to bag',
};

export type Product = {id: string; name: string; image: string; alt: string; detail: string; price: number; link?: string};

export const collection = {
  eyebrow: 'The collection',
  title: ['Four pieces,', 'one red.'] as const,
  lede: 'Each piece carries an oval ruby from the same parcel, set in 18k yellow gold. Shown here on plain linen, as they leave the workshop.',
  products: [
    {
      id: 'solitaire',
      name: 'Ember Solitaire',
      image: 'ring-packshot',
      alt: 'The Ember Solitaire: an oval ruby in double claws on a gold band with pavé shoulders.',
      detail: 'Oval ruby, 2.10 ct. Double claws, pavé shoulders.',
      price: 6400,
      link: '#configure',
    },
    {
      id: 'drops',
      name: 'Ember Drops',
      image: 'ember-drops',
      alt: 'A pair of gold earrings, each an oval ruby hanging below a round diamond.',
      detail: 'Two oval rubies below round diamonds.',
      price: 4900,
    },
    {
      id: 'pendant',
      name: 'Ember Pendant',
      image: 'ember-pendant',
      alt: 'An oval ruby pendant in four claws on a fine gold chain.',
      detail: 'Oval ruby on a fine cable chain, 42 cm.',
      price: 3800,
    },
    {
      id: 'band',
      name: 'Ember Band',
      image: 'ember-band',
      alt: 'A thin gold band with five small oval rubies across the top.',
      detail: 'Five small rubies across a plain band.',
      price: 2600,
    },
  ] as Product[],
  set: {
    id: 'set',
    eyebrow: 'The Ember set',
    title: 'Solitaire, drops and pendant',
    body: 'The three pieces in one case, matched stone to stone.',
    price: 14200,
    pieces: ['ring-packshot', 'ember-drops', 'ember-pendant'],
  },
};

export const bagCopy = {
  title: 'Your bag',
  empty: 'Nothing here yet. The pieces are in the collection.',
  note: 'A concept store for a design study. Nothing is sold or charged.',
  checkout: 'Checkout',
  checkoutNote: 'Checkout is not part of this study.',
};

export const footer = {
  viewing: {
    eyebrow: 'Private viewing',
    title: ['See it', 'by candlelight.'] as const,
    body: 'Book an evening appointment and we will set the collection out for you, in the light it was made for.',
    thanks: 'Thank you. This is a design study, so nothing was sent.',
  },
  links: [
    ['Collection', '#collection'],
    ['Craft', '#craft'],
    ['Configure', '#configure'],
    ['Back to top', '#top'],
  ] as [string, string][],
  disclaimer: 'Concept brand created for a design study. Pieces, prices and imagery are fictional.',
  credit: {label: 'Design & development: Hubert Skonieczny', href: 'https://hubbit005.github.io/hubert-portfolio-v2/'},
};
