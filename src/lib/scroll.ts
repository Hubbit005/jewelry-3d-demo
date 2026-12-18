import Lenis, {type VirtualScrollData} from 'lenis';

/**
 * One rAF loop for the whole page. Lenis advances first, then subscribers
 * run in priority order: the film (0), parallax (5), the configurator's
 * WebGL ring (10), the nav (20). Nothing goes through React state while
 * scrolling.
 */

type Tick = (time: number) => void;

const subscribers: {fn: Tick; priority: number}[] = [];
let lenis: Lenis | null = null;
/** A hook that sees every wheel and touch event before Lenis does. False: Lenis leaves it alone. */
let gate: ((data: VirtualScrollData) => boolean) | null = null;

export function startScroll(reducedMotion: boolean): () => void {
  if (!reducedMotion) {
    lenis = new Lenis({lerp: 0.09, smoothWheel: true, wheelMultiplier: 0.9, virtualScroll: (d) => gate?.(d) ?? true});
  }
  let raf = 0;
  const loop = (time: number) => {
    lenis?.raf(time);
    for (const s of subscribers) s.fn(time);
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  return () => {
    cancelAnimationFrame(raf);
    lenis?.destroy();
    lenis = null;
  };
}

export function onFrame(fn: Tick, priority = 0): () => void {
  const entry = {fn, priority};
  subscribers.push(entry);
  subscribers.sort((a, b) => a.priority - b.priority);
  return () => {
    const i = subscribers.indexOf(entry);
    if (i >= 0) subscribers.splice(i, 1);
  };
}

/** Smooth-scrolls to an in-page hash like `#configure`, or to the top for `#top`. */
export function scrollToHash(hash: string) {
  const target = hash === '#top' ? 0 : document.querySelector<HTMLElement>(hash);
  if (target === null) return;
  if (lenis) lenis.scrollTo(target, {duration: 1.6});
  else if (typeof target === 'number') window.scrollTo({top: target});
  else target.scrollIntoView();
  history.replaceState(null, '', hash === '#top' ? ' ' : hash);
}

/** Jumps to an absolute scroll position. */
export function scrollToY(y: number) {
  if (lenis) lenis.scrollTo(y, {immediate: true});
  else window.scrollTo({top: y, behavior: 'instant'});
}

/** Holds the page still while a drawer is open. */
export function lockScroll(on: boolean) {
  if (lenis) {
    if (on) lenis.stop();
    else lenis.start();
  }
  document.documentElement.style.overflow = on ? 'hidden' : '';
}

/** Lets the flight section take wheel gestures over while it is on screen. */
export function setScrollGate(fn: typeof gate): () => void {
  gate = fn;
  return () => {
    if (gate === fn) gate = null;
  };
}

/** Current scroll position, as Lenis sees it. */
export const scrollY = () => lenis?.animatedScroll ?? window.scrollY;
/** True while Lenis is easing towards a target (a ride, an anchor jump, a smoothed wheel). */
export const isEasing = () => Boolean(lenis?.isScrolling);

const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** Scrolls to `y` over `duration` seconds, ease-in-out, with user input locked. Resolves on arrival. */
export function rideTo(y: number, duration: number): Promise<void> {
  return new Promise((resolve) => {
    if (!lenis) {
      window.scrollTo({top: y, behavior: 'instant'});
      resolve();
      return;
    }
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      resolve();
    };
    lenis.scrollTo(y, {duration, easing: easeInOutCubic, lock: true, force: true, onComplete: finish});
    // onComplete does not fire if something else takes the scroll over.
    window.setTimeout(finish, duration * 1000 + 400);
  });
}
