import {createRemap, type Beat} from './timeRemap';
import {clamp, easeOutCubic, range} from './math';

/**
 * The pinned flight around the ring. `u` is scroll progress through the
 * section, `t` is film time in shots: 0 wide, 1 stone from above, 2 setting
 * in profile, 3 pavé, 4 wide with the ring turned (lib/frames.ts).
 */
export const BEATS: Beat[] = [
  [0, 0],
  [0.06, 0], // hero holds while its type blurs away
  [0.2, 1], // over the head, down onto the stone
  [0.36, 1], // stop 1: stone
  [0.48, 2], // down to the profile
  [0.62, 2], // stop 2: setting
  [0.74, 3], // along the shoulder
  [0.88, 3], // stop 3: pavé
  [0.95, 4], // fast pull back to the wide shot
  [1, 4],
];

export const REMAP = createRemap(BEATS);
export const T_END = 4;

export type CardWindow = {inA: number; inB: number; outA: number; outB: number; side: 'left' | 'right'};

export const CARDS: CardWindow[] = [
  {inA: 0.21, inB: 0.245, outA: 0.33, outB: 0.36, side: 'left'},
  {inA: 0.49, inB: 0.525, outA: 0.59, outB: 0.62, side: 'right'},
  {inA: 0.75, inB: 0.785, outA: 0.85, outB: 0.88, side: 'left'},
];

/** 0 → 1 as the card slides in (eased out), 1 → 0 as it leaves (eased in). */
export function cardAmount(u: number, w: CardWindow): number {
  if (u <= w.inA || u >= w.outB) return 0;
  if (u < w.inB) return easeOutCubic(range(u, w.inA, w.inB));
  if (u <= w.outA) return 1;
  const k = range(u, w.outA, w.outB);
  return 1 - k * k * k;
}

/** How far through a card's stay we are, for the slow push-in while it is open. */
export const holdAmount = (u: number, w: CardWindow) => clamp((u - w.inA) / (w.outB - w.inA));

export const HERO_OUT: [number, number] = [0.008, 0.07];
export const OUTRO_IN: [number, number] = [0.92, 0.97];
export const RAIL: [number, number] = [0.1, 0.9];

/** Which chapter the rail lights, or -1 outside the stops. */
export function chapterAt(u: number) {
  if (u < RAIL[0] || u > RAIL[1]) return -1;
  return u < 0.42 ? 0 : u < 0.68 ? 1 : 2;
}
