import {createRemap, type Beat} from './timeRemap';
import {TURN, timeAtTurn} from './frames';
import {clamp, easeOutCubic, range} from './math';

/**
 * The pinned flight around the ring. `u` is scroll progress through the
 * section; the beats map it onto the ring's turn (0–1), which lib/frames.ts
 * turns into film time `t` (0–1 across the frames). Scrolling turns the
 * ring both ways.
 */

/**
 * The frames where the ruby, the claws and the pavé read best, picked off
 * the stabilised frames: the ruby face-on, the double claws in three-quarter
 * view, the row of pavé turned towards the camera.
 */
export const STOP_FRAMES = [14, 44, 72] as const;
/** The same stops, as shares of the turn. */
export const STOPS = STOP_FRAMES.map((f) => TURN[f]);
/** How far the turn still advances while a card is open: it slows, it does not freeze. */
const DWELL = 0.05;

export const BEATS: Beat[] = [
  [0, 0],
  [0.06, 0], // hero holds while its type blurs away
  [0.21, STOPS[0] - DWELL / 2], // turn towards the ruby
  [0.36, STOPS[0] + DWELL / 2], // stop 1: ruby
  [0.49, STOPS[1] - DWELL / 2],
  [0.62, STOPS[1] + DWELL / 2], // stop 2: claws
  [0.75, STOPS[2] - DWELL / 2],
  [0.88, STOPS[2] + DWELL / 2], // stop 3: pavé
  [0.95, 1], // the rest of the turn under the closing line
  [1, 1],
];

const TURN_AT = createRemap(BEATS);
/** Scroll progress → film time. */
export const REMAP = (u: number) => timeAtTurn(TURN_AT(u));
export const T_END = 1;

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
