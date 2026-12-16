/**
 * The flight's shared state: the timeline half of the tick writes it, the
 * paint half reads it, every frame. A plain mutable object on purpose:
 * no React, no allocation.
 */
export const stageState = {
  /** Film time, 0–1 across the shot (see lib/timeline.ts). */
  t: 0,
  /** Scroll progress through the flight. */
  u: 0,
  /** Jump the playhead to its target on the next frame (deep links, resize). */
  snap: false,
  /** False once the flight has scrolled away and something opaque covers the canvas. */
  visible: true,
  /** The open detail card, for narrowing the frame. */
  card: {e: 0, side: 'left' as 'left' | 'right', w: 0, h: 0, mobile: false},
  /** Slow push-in while a card is open, 0–1. */
  hold: 0,
};
