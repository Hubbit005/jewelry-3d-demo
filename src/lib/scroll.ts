import Lenis from 'lenis';

/**
 * One rAF loop for the whole page. Lenis advances first, then subscribers
 * run in priority order: the DOM timeline (0) writes the shared stage state,
 * the WebGL ring (10) reads it and renders. Nothing goes through React state
 * while scrolling.
 */

type Tick = (time: number) => void;

const subscribers: {fn: Tick; priority: number}[] = [];
let lenis: Lenis | null = null;

export function startScroll(reducedMotion: boolean): () => void {
  if (!reducedMotion) {
    lenis = new Lenis({lerp: 0.09, smoothWheel: true, wheelMultiplier: 0.9});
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
