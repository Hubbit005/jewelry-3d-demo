import {useEffect, useRef} from 'react';
import {brand} from '../content';
import {bag, useBag} from '../lib/bag';
import {toggleTheme, useTheme} from '../lib/theme';
import {useReducedMotion} from '../hooks/useReducedMotion';
import {onFrame, scrollToHash} from '../lib/scroll';

const LINKS: [string, string][] = [
  ['Craft', '#craft'],
  ['Configure', '#configure'],
  ['Collection', '#collection'],
];

/** Fixed bar: wordmark, three anchors, the bag. Difference blend keeps it legible on dark film and ivory cards alike. */
export function Nav() {
  const {items} = useBag();
  const theme = useTheme();
  const reduced = useReducedMotion();
  const ref = useRef<HTMLElement>(null);

  // Slides away while reading down, comes back on the way up or near the top.
  useEffect(() => {
    let lastY = window.scrollY;
    let shown = true;
    return onFrame(() => {
      const y = window.scrollY;
      const dy = y - lastY;
      lastY = y;
      const focusInside = ref.current?.contains(document.activeElement);
      const next = y < 160 || dy < -2 || focusInside ? true : dy > 2 ? false : shown;
      if (next === shown || !ref.current) return;
      shown = next;
      ref.current.style.transform = shown ? '' : 'translate3d(0,-110%,0)';
    }, 20);
  }, []);
  const count = items.reduce((s, i) => s + i.qty, 0);
  const go = (e: React.MouseEvent<HTMLAnchorElement>, hash: string) => {
    e.preventDefault();
    scrollToHash(hash);
  };
  return (
    <header ref={ref} className="fixed inset-x-0 top-0 z-50 mix-blend-difference transition-transform duration-500 ease-[var(--ease-silk)]">
      <nav aria-label="Main" className="page-grid items-center py-6 text-[#efe8df]">
        <a href="#top" onClick={(e) => go(e, '#top')} className="display col-span-2 justify-self-start text-[32px] tracking-[0.02em]">
          {brand.name}
        </a>
        <ul className="label col-span-4 col-start-3 flex justify-center gap-8 max-md:hidden xl:col-span-6 xl:col-start-4">
          {LINKS.map(([label, hash]) => (
            <li key={hash}>
              <a href={hash} onClick={(e) => go(e, hash)} className="opacity-75 transition-opacity hover:opacity-100">
                {label}
              </a>
            </li>
          ))}
        </ul>
        <div className="flex items-center justify-self-end [grid-column:span_2/-1] gap-6 max-md:gap-4">
          <button
            type="button"
            onClick={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              toggleTheme({x: r.left + r.width / 2, y: r.top + r.height / 2}, reduced);
            }}
            aria-label={theme === 'night' ? 'Switch to day' : 'Switch to night'}
            className="label flex items-center gap-2 opacity-90 hover:opacity-100"
          >
            <span aria-hidden className="relative block size-3.5 overflow-hidden rounded-full border border-current">
              <span className={`absolute inset-y-0 left-0 w-1/2 bg-current transition-transform duration-500 ${theme === 'day' ? 'translate-x-full' : ''}`} />
            </span>
            <span aria-hidden className="max-sm:hidden">{theme === 'night' ? 'Night' : 'Day'}</span>
          </button>
          <button type="button" onClick={() => bag.setOpen(true)} className="label flex items-center gap-2 opacity-90 hover:opacity-100">
            Bag <span className="inline-grid min-w-6 place-items-center rounded-full border border-current px-1.5 py-0.5">{count}</span>
            <span className="sr-only">items</span>
          </button>
        </div>
      </nav>
    </header>
  );
}
