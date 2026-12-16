import {useEffect, useRef} from 'react';
import {brand} from '../content';
import {bag, useBag} from '../lib/bag';
import {onFrame, scrollToHash} from '../lib/scroll';

const LINKS: [string, string][] = [
  ['Craft', '#craft'],
  ['Configure', '#configure'],
  ['Collection', '#collection'],
];

/** Fixed bar: wordmark, three anchors, the bag. Difference blend keeps it legible on dark film and ivory cards alike. */
export function Nav() {
  const {items} = useBag();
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
      <nav aria-label="Main" className="flex items-center justify-between px-[6vw] py-5 text-[#efe8df] max-md:px-5">
        <a href="#top" onClick={(e) => go(e, '#top')} className="display text-[26px] tracking-[0.02em]">
          {brand.name}
        </a>
        <ul className="label flex gap-8 max-md:hidden">
          {LINKS.map(([label, hash]) => (
            <li key={hash}>
              <a href={hash} onClick={(e) => go(e, hash)} className="opacity-75 transition-opacity hover:opacity-100">
                {label}
              </a>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-6 max-md:gap-4">
          <button type="button" onClick={() => bag.setOpen(true)} className="label flex items-center gap-2 opacity-90 hover:opacity-100">
            Bag <span className="inline-grid min-w-6 place-items-center rounded-full border border-current px-1.5 py-0.5">{count}</span>
            <span className="sr-only">items</span>
          </button>
        </div>
      </nav>
    </header>
  );
}
