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
export const STOP_FRAMES = [14, 49, 71] as const;
/** The same stops, as shares of the turn. */
export const STOPS = STOP_FRAMES.map((f) => TURN[f]);
/** How far the turn still advances while a card is open: it slows, it does not freeze. */
const DWELL = 0.05;

/**
 * TURN is measured as visible change, so equal scroll turns the ring by an
 * equal amount you can see. Between the stops it turns about six times faster
 * than at them; the film's slow start is already the first stop.
 */
export const BEATS: Beat[] = [
  [0, 0],
  [0.06, 0], // hero holds while its type blurs away
  [0.1, STOPS[0] - DWELL / 2],
  [0.24, STOPS[0] + DWELL / 2], // stop 1: ruby
  [0.37, STOPS[1] - DWELL / 2],
  [0.5, STOPS[1] + DWELL / 2], // stop 2: claws
  [0.67, STOPS[2] - DWELL / 2],
  [0.8, STOPS[2] + DWELL / 2], // stop 3: pavé
  [0.93, 1], // the rest of the turn under the closing line
  [1, 1],
];

const TURN_AT = createRemap(BEATS);
/** Scroll progress → film time. */
export const REMAP = (u: number) => timeAtTurn(TURN_AT(u));
export const T_END = 1;

export type CardWindow = {inA: number; inB: number; outA: number; outB: number; side: 'left' | 'right'};

export const CARDS: CardWindow[] = [
  {inA: 0.09, inB: 0.125, outA: 0.21, outB: 0.24, side: 'left'},
  {inA: 0.37, inB: 0.405, outA: 0.47, outB: 0.5, side: 'right'},
  {inA: 0.67, inB: 0.705, outA: 0.77, outB: 0.8, side: 'left'},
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
export const RAIL: [number, number] = [0.07, 0.88];

/** Which chapter the rail lights, or -1 outside the stops. */
export function chapterAt(u: number) {
  if (u < RAIL[0] || u > RAIL[1]) return -1;
  return u < 0.3 ? 0 : u < 0.58 ? 1 : 2;
}
