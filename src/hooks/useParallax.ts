import {type RefObject, useEffect} from 'react';
import {onFrame} from '../lib/scroll';

/**
 * Scroll parallax for `[data-parallax="0.12"]` inside the root: the element
 * drifts by that fraction of its own height as its frame crosses the
 * viewport, and `[data-zoom]` eases from 1.12 to 1 on the way in. Rects are
 * read only while the frame is near the screen. Off with reduced motion.
 */
export function useParallax(root: RefObject<HTMLElement | null>, reduced: boolean) {
  useEffect(() => {
    const el = root.current;
    if (!el || reduced) return;
    const items = [...el.querySelectorAll<HTMLElement>('[data-parallax],[data-zoom]')];
    const live = new Set<HTMLElement>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const t = e.target as HTMLElement;
          if (e.isIntersecting) live.add(t);
          else live.delete(t);
        }
      },
      {rootMargin: '20% 0px 20% 0px'},
    );
    // Observe the frame (parent), move the child.
    items.forEach((i) => io.observe(i.parentElement ?? i));
    const byFrame = new Map(items.map((i) => [i.parentElement ?? i, i]));

    const off = onFrame(() => {
      const vh = window.innerHeight;
      for (const frame of live) {
        const item = byFrame.get(frame);
        if (!item) continue;
        const r = frame.getBoundingClientRect();
        // -1 when the frame's top meets the bottom of the screen, +1 when its bottom leaves the top.
        const p = ((r.top + r.height / 2) / (vh + r.height)) * -2 + 1;
        const amount = Number(item.dataset.parallax ?? 0);
        let scale = 1;
        if (item.dataset.zoom !== undefined) {
          const enter = Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.9)));
          scale = 1.12 - 0.12 * (1 - (1 - enter) ** 3);
        }
        const y = amount * r.height * p;
        item.style.transform = `translate3d(0,${y.toFixed(1)}px,0) scale(${(scale + Math.abs(amount) * 2).toFixed(4)})`;
      }
    }, 5);
    return () => {
      off();
      io.disconnect();
      items.forEach((i) => (i.style.transform = ''));
    };
  }, [root, reduced]);
}
