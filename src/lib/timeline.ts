import {createRemap, type Beat} from './timeRemap';
import {TURN, timeAtTurn} from './frames';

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

export const HERO_OUT: [number, number] = [0.008, 0.07];
export const OUTRO_IN: [number, number] = [0.92, 0.97];
