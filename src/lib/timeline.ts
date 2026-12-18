import {LAST, TURN, timeAtTurn} from './frames';
import {clamp} from './math';

/**
 * The pinned flight is five stations the ring rides between: the hero, the
 * ruby, the claws, the pavé, the closing line on the last frame. `u` is
 * scroll progress through the section; the stations sit at equal steps of
 * it. Between two stations the ring turns at an even, visible pace (TURN is
 * measured as visible change), so the frame follows the scroll directly.
 */

/** Frames where the ruby, the claws and the pavé read best. */
export const STOP_FRAMES = [14, 49, 71] as const;
/** Every station's frame, hero to closing line. */
export const STATION_FRAMES = [0, ...STOP_FRAMES, LAST] as const;
export const STATION_COUNT = STATION_FRAMES.length;
/** Scroll progress of each station: 0, 0.25 … 1. */
export const stationU = (i: number) => i / (STATION_COUNT - 1);

const TURNS = STATION_FRAMES.map((f) => TURN[f]);

/** Scroll progress → share of the turn, linear between stations. */
function turnAt(u: number) {
  const x = clamp(u) * (STATION_COUNT - 1);
  const i = Math.min(STATION_COUNT - 2, Math.floor(x));
  return TURNS[i] + (TURNS[i + 1] - TURNS[i]) * (x - i);
}

/** Scroll progress → film time. */
export const REMAP = (u: number) => timeAtTurn(turnAt(u));
export const T_END = 1;

/** The hero type leaves during the first ride; the closing line comes in during the last. */
export const HERO_OUT: [number, number] = [0, 0.14];
export const OUTRO_IN: [number, number] = [0.84, 1];
