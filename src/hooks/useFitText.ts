import {type RefObject, useEffect} from 'react';

/**
 * Sizes a single line of text to fill its container's width exactly:
 * measure at 100px, scale, and again whenever the container or fonts change.
 */
export function useFitText(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    const box = el?.parentElement;
    if (!el || !box) return;
    const fit = () => {
      el.style.fontSize = '100px';
      const w = el.scrollWidth;
      const avail = box.clientWidth;
      if (w > 0) el.style.fontSize = `${(100 * avail) / w}px`;
    };
    const ro = new ResizeObserver(fit);
    ro.observe(box);
    document.fonts?.ready.then(fit);
    fit();
    return () => ro.disconnect();
  }, [ref]);
}
