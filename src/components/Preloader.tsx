import {useEffect, useRef, useState} from 'react';
import {brand} from '../content';
import {lockScroll} from '../lib/scroll';

/**
 * The brand and a hairline that fills as the first film frames arrive.
 * Leaves as a curtain lifting; the flight gives up waiting after 6 s, so
 * this never holds the page longer than that.
 */
export function Preloader({progress}: {progress: number}) {
  const fill = useRef<HTMLSpanElement>(null);
  const [leaving, setLeaving] = useState(false);
  const [gone, setGone] = useState(false);
  const born = useRef(performance.now());

  useEffect(() => {
    lockScroll(true);
    return () => lockScroll(false);
  }, []);

  useEffect(() => {
    if (fill.current) fill.current.style.transform = `scaleX(${progress.toFixed(3)})`;
    if (progress < 1 || leaving) return;
    // Let the line finish before the curtain lifts.
    const wait = Math.max(450, 900 - (performance.now() - born.current));
    const t = window.setTimeout(() => {
      setLeaving(true);
      lockScroll(false);
    }, wait);
    return () => window.clearTimeout(t);
  }, [progress, leaving]);

  if (gone) return null;
  return (
    <div
      data-preloader
      aria-hidden={leaving}
      onTransitionEnd={(e) => {
        if (e.target === e.currentTarget && leaving) setGone(true);
      }}
      className={`fixed inset-0 z-[90] grid place-items-center bg-ink text-ivory transition-transform duration-[1100ms] ease-[var(--ease-drawer)] ${leaving ? '-translate-y-full' : ''}`}
    >
      <div className={`flex flex-col items-center transition-opacity duration-500 ${leaving ? 'opacity-0' : ''}`}>
        <p className="display text-[clamp(44px,6vw,88px)]">{brand.name}</p>
        <span className="relative mt-6 block h-px w-[min(220px,50vw)] overflow-hidden bg-ivory/15" role="progressbar" aria-label="Loading" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)}>
          <span ref={fill} className="absolute inset-0 origin-left scale-x-0 bg-ruby transition-transform duration-300" />
        </span>
        <p className="label mt-5 text-ivory/50">The {brand.collection} collection</p>
      </div>
    </div>
  );
}
