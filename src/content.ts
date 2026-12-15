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
