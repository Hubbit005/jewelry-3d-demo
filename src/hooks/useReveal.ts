import {type RefObject, useEffect} from 'react';

/**
 * One-shot entrances: every `[data-reveal]` inside the root gets `is-in` the
 * first time it enters the viewport, and the CSS lifts it out of a blur.
 * Reduced motion shows everything at once (the CSS drops the transition).
 */
export function useReveal(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const items = el.querySelectorAll<HTMLElement>('[data-reveal]');
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      },
      {rootMargin: '0px 0px -12% 0px', threshold: 0.12},
    );
    items.forEach((i) => io.observe(i));
    return () => io.disconnect();
  }, [root]);
}
