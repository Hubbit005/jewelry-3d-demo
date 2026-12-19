import {timeAtTurn} from './frames';
import {clamp, range} from './math';

/**
 * `u` is scroll progress through the pinned section. The hero holds the
 * first frame until U0, the ring makes its whole turn between U0 and U1 at
 * an even, visible pace (TURN is measured as visible change), and the
 * closing line takes over from U1. Nothing slows down at the details.
 */
export const U0 = 0.06;
export const U1 = 0.94;

/** Scroll progress → film time, 0–1. */
export const REMAP = (u: number) => timeAtTurn(range(u, U0, U1));
/** Film time → scroll progress: the inverse of REMAP inside the turn. */
export const uAtTurn = (turn: number) => U0 + clamp(turn) * (U1 - U0);
export const T_END = 1;

/** The hero type is gone by the time the ring starts turning; the closing line comes in once it stops. */
export const HERO_OUT: [number, number] = [0, U0];
export const OUTRO_IN: [number, number] = [U1, 1];
