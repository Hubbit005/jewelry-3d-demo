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
    id: 'band',
    index: '03',
    chapter: 'Band',
    eyebrow: 'The band',
    title: ['Engraved', 'inside'],
    body: 'A soft court profile that sits flat against the finger. Inside, the piece number and two words, cut by hand.',
    specs: [
      ['Width', '1.9 mm'],
      ['Profile', 'Court'],
      ['Engraving', 'N° 001 · after dark'],
    ],
  },
];

export const outro = {
  lines: ['Worn by day.', 'Seen after dark.'] as const,
};
