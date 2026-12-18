import {isEasing, onFrame, rideTo, scrollY, setScrollGate} from './scroll';

/**
 * Station control for the pinned flight. Inside the section one gesture
 * (a wheel or trackpad swipe, a finger swipe, an arrow, Page or Space key)
 * moves exactly one station on: the page rides there on its own, eased, and
 * takes no input until it has settled. The scrollbar stays free; once it is
 * let go between stations the page settles on the nearest one. From the last
 * station a gesture down hands the page back to ordinary scrolling, and a
 * gesture up from the top of the next section rides back to it.
 */

const WHEEL_MIN = 40;
const SWIPE_MIN = 50;
/** A gesture ends after this long without a wheel event. */
const WHEEL_IDLE = 150;
const RIDE = 1.1;
const SNAP = 0.6;
const SETTLE = 450;
const SNAP_AFTER = 150;

export type StationsOptions = {
  section: HTMLElement;
  count: number;
  /** Resolves once whatever sits on the current station has gone. */
  leave: () => Promise<void>;
  /** The page has come to rest on station `i`. */
  arrive: (i: number) => void;
  /** Resolves once the frames for the ride from `a` to `b` are in. */
  prepare: (a: number, b: number) => Promise<void>;
};

export function createStations({section, count, leave, arrive, prepare}: StationsOptions): () => void {
  const steps = count - 1;
  let top = 0;
  let span = 1;
  const measure = () => {
    top = section.getBoundingClientRect().top + window.scrollY;
    span = Math.max(1, section.offsetHeight - window.innerHeight);
  };
  measure();
  const yOf = (i: number) => Math.round(top + (span * i) / steps);
  const end = () => yOf(steps);
  /** Position in stations, 0 … steps. */
  const posOf = (y: number) => ((y - top) / span) * steps;
  const inside = (y: number) => y >= top - 1 && y <= end() + 1;
  const stationAt = (y: number) => {
    const p = posOf(y);
    const i = Math.round(p);
    return Math.abs(y - yOf(i)) <= 2 && i >= 0 && i <= steps ? i : -1;
  };

  let busy = false;
  let settledAt = 0;
  let shown = -1;

  const go = async (to: number, duration: number) => {
    busy = true;
    const from = Math.round(posOf(scrollY()));
    if (shown >= 0) {
      shown = -1;
      await leave();
    }
    await prepare(Math.max(0, Math.min(steps, from)), to);
    await rideTo(yOf(to), duration);
    busy = false;
    settledAt = performance.now();
    shown = to;
    arrive(to);
  };

  /** One gesture in direction `dir`. True when the flight took it. */
  const gesture = (dir: 1 | -1): boolean => {
    if (busy || performance.now() - settledAt < SETTLE) return inside(scrollY()) || busy;
    const y = scrollY();
    if (y > end() + 2) {
      // The top of the next section: a gesture up rides back to the last station.
      if (dir < 0 && y <= end() + window.innerHeight) {
        void go(steps, RIDE);
        return true;
      }
      return false;
    }
    if (y < top - 2) return false;
    const p = posOf(y);
    const at = stationAt(y);
    if (at === steps && dir > 0) return false; // hand the page back
    if (at === 0 && dir < 0) return false;
    const to = at >= 0 ? at + dir : dir > 0 ? Math.ceil(p) : Math.floor(p);
    void go(Math.max(0, Math.min(steps, to)), RIDE);
    return true;
  };

  // ---- wheel and trackpad (through Lenis) -------------------------------
  let acc = 0;
  let consumed = false;
  let lastWheel = 0;
  const offGate = setScrollGate(({deltaY, event}) => {
    if (!(event instanceof WheelEvent) || event.ctrlKey) return true;
    const now = performance.now();
    if (now - lastWheel > WHEEL_IDLE || Math.sign(deltaY) !== Math.sign(acc)) {
      acc = 0;
      consumed = false;
    }
    lastWheel = now;
    acc += deltaY;
    const y = scrollY();
    const near = inside(y) || (y > end() && y <= end() + window.innerHeight);
    if (!near && !busy) return true;
    // A gesture already spent (trackpad inertia) is swallowed until it stops.
    if (consumed) {
      if (inside(y) || busy) {
        event.preventDefault();
        return false;
      }
      return true;
    }
    if (Math.abs(acc) < WHEEL_MIN) {
      // Too small to count yet, but the page must not creep inside the section.
      if (inside(y) && !(stationAt(y) === steps && acc > 0) && !(stationAt(y) === 0 && acc < 0)) {
        event.preventDefault();
        return false;
      }
      return true;
    }
    const took = gesture(acc > 0 ? 1 : -1);
    if (!took) return true;
    consumed = true;
    event.preventDefault();
    return false;
  });

  // ---- touch -----------------------------------------------------------
  let y0 = -1;
  let swiped = false;
  const onTouchStart = (e: TouchEvent) => {
    y0 = e.touches.length === 1 ? e.touches[0].clientY : -1;
    swiped = false;
  };
  const onTouchMove = (e: TouchEvent) => {
    if (y0 < 0) return;
    const dy = y0 - e.touches[0].clientY;
    const dir = dy > 0 ? 1 : -1;
    const y = scrollY();
    const at = stationAt(y);
    const free = (at === steps && dir > 0) || (at === 0 && dir < 0 && top <= 0);
    const craftTop = y > end() + 2 && y <= end() + window.innerHeight && dir < 0;
    if ((inside(y) && !free) || busy || craftTop) {
      if (e.cancelable) e.preventDefault();
    }
    if (!swiped && Math.abs(dy) >= SWIPE_MIN) {
      swiped = true;
      gesture(dir);
    }
  };
  const onTouchEnd = () => {
    y0 = -1;
  };

  // ---- keys ------------------------------------------------------------
  const onKey = (e: KeyboardEvent) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target as HTMLElement | null;
    if (t?.closest('input, textarea, select, [contenteditable="true"], [role="dialog"]')) return;
    if (e.key === ' ' && t?.closest('button, a, summary')) return;
    let dir: 1 | -1 | 0 = 0;
    if (e.key === 'ArrowDown' || e.key === 'PageDown' || (e.key === ' ' && !e.shiftKey)) dir = 1;
    if (e.key === 'ArrowUp' || e.key === 'PageUp' || (e.key === ' ' && e.shiftKey)) dir = -1;
    if (!dir) return;
    if (e.repeat ? inside(scrollY()) : gesture(dir)) e.preventDefault();
  };

  // ---- settling after the scrollbar, arrival without a ride -------------
  let lastY = scrollY();
  let lastMove = performance.now();
  const offTick = onFrame((now) => {
    const y = scrollY();
    if (Math.abs(y - lastY) > 0.5) {
      lastY = y;
      lastMove = now;
      if (!busy && shown >= 0 && stationAt(y) !== shown) {
        shown = -1;
        void leave();
      }
      return;
    }
    if (busy || isEasing() || now - lastMove < SNAP_AFTER) return;
    const at = stationAt(y);
    if (at >= 0) {
      if (shown !== at) {
        shown = at;
        arrive(at);
      }
    } else if (inside(y)) {
      void go(Math.max(0, Math.min(steps, Math.round(posOf(y)))), SNAP);
    }
  }, 1);

  const onResize = () => measure();
  window.addEventListener('resize', onResize);
  window.addEventListener('touchstart', onTouchStart, {passive: true});
  window.addEventListener('touchmove', onTouchMove, {passive: false});
  window.addEventListener('touchend', onTouchEnd, {passive: true});
  window.addEventListener('keydown', onKey);
  return () => {
    offGate();
    offTick();
    window.removeEventListener('resize', onResize);
    window.removeEventListener('touchstart', onTouchStart);
    window.removeEventListener('touchmove', onTouchMove);
    window.removeEventListener('touchend', onTouchEnd);
    window.removeEventListener('keydown', onKey);
  };
}
