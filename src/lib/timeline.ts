import {timeAtTurn} from './frames';
import {clamp} from './math';

/**
 * `u` is scroll progress through the pinned section. The ring turns at an
 * even, visible pace (TURN is measured as visible change), so the frame
 * follows the scroll directly.
 */

/** Scroll progress → film time. */
export const REMAP = (u: number) => timeAtTurn(clamp(u));
export const T_END = 1;

/** The hero type leaves at the start; the closing line comes in at the end. */
export const HERO_OUT: [number, number] = [0, 0.14];
export const OUTRO_IN: [number, number] = [0.84, 1];
