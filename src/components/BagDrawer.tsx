import {useEffect, useRef, useState} from 'react';
import {bagCopy} from '../content';
import {bag, formatPrice, useBag} from '../lib/bag';
import {lockScroll} from '../lib/scroll';

const BASE = import.meta.env.BASE_URL;

/**
 * The bag slides in from the right. Escape or the scrim closes it; focus
 * moves into it on open, stays inside while open, and returns afterwards.
 */
export function BagDrawer() {
  const {items, open} = useBag();
  const panel = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const opener = useRef<Element | null>(null);
  const [note, setNote] = useState(false);
  const total = items.reduce((s, i) => s + i.price * i.qty, 0);

  useEffect(() => {
    if (!open) return;
    opener.current = document.activeElement;
    lockScroll(true);
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') bag.setOpen(false);
      if (e.key !== 'Tab' || !panel.current) return;
      const f = panel.current.querySelectorAll<HTMLElement>('button, a[href], input');
      if (!f.length) return;
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      lockScroll(false);
      setNote(false);
      (opener.current as HTMLElement | null)?.focus?.();
    };
  }, [open]);

  return (
    <div className={`fixed inset-0 z-[70] ${open ? '' : 'pointer-events-none'}`} aria-hidden={!open}>
      <div
        onClick={() => bag.setOpen(false)}
        className={`absolute inset-0 bg-ink/55 backdrop-blur-[2px] transition-opacity duration-500 ${open ? 'opacity-100' : 'opacity-0'}`}
      />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="bag-title"
        inert={!open}
        className={`absolute inset-y-0 right-0 flex w-[min(440px,100vw)] flex-col bg-ivory text-ink shadow-2xl transition-transform duration-700 ease-[var(--ease-drawer)] ${open ? 'translate-x-0' : 'translate-x-full'}`}
      >
        <div className="flex items-center justify-between border-b border-ink/10 px-7 py-6">
          <h2 id="bag-title" className="display text-[34px]">
            {bagCopy.title}
          </h2>
          <button ref={closeBtn} type="button" onClick={() => bag.setOpen(false)} className="label rounded-full px-3 py-2 text-ink/70 hover:text-ink">
            Close
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-7 py-6" data-lenis-prevent>
          {items.length === 0 ? (
            <p className="text-[15px] leading-[1.6] text-ink/60">{bagCopy.empty}</p>
          ) : (
            <ul className="flex flex-col gap-6">
              {items.map((i) => (
                <li key={i.key} className="flex gap-4">
                  <img src={`${BASE}img/${i.image}.webp`} alt="" width={72} height={90} className="h-[90px] w-[72px] shrink-0 rounded-[2px] bg-greige object-cover" />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <p className="display text-[22px] leading-tight">{i.name}</p>
                    <p className="mt-1 text-[13px] leading-[1.45] text-ink/60">{i.detail}</p>
                    <div className="mt-auto flex items-center justify-between pt-3">
                      <div className="flex items-center gap-1" role="group" aria-label={`Quantity of ${i.name}`}>
                        <button type="button" aria-label="One less" onClick={() => bag.setQty(i.key, i.qty - 1)} className="grid size-7 place-items-center rounded-full border border-ink/20 text-[14px] hover:border-ink">
                          −
                        </button>
                        <span className="w-7 text-center font-mono text-[13px]">{i.qty}</span>
                        <button type="button" aria-label="One more" onClick={() => bag.setQty(i.key, i.qty + 1)} className="grid size-7 place-items-center rounded-full border border-ink/20 text-[14px] hover:border-ink">
                          +
                        </button>
                      </div>
                      <span className="font-mono text-[13px]">{formatPrice(i.price * i.qty)}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="border-t border-ink/10 px-7 pt-5 pb-[max(24px,env(safe-area-inset-bottom))]">
          <div className="flex items-baseline justify-between">
            <span className="label text-ink/60">Subtotal</span>
            <span className="font-mono text-[15px]">{formatPrice(total)}</span>
          </div>
          <button
            type="button"
            disabled={items.length === 0}
            onClick={() => setNote(true)}
            className="glint mt-5 w-full rounded-full bg-ink py-4 text-[14px] font-medium tracking-wide text-ivory disabled:opacity-40"
          >
            {bagCopy.checkout}
          </button>
          <p aria-live="polite" className="mt-3 min-h-[1.5em] text-center text-[12px] text-ink/60">
            {note ? bagCopy.checkoutNote : bagCopy.note}
          </p>
        </div>
      </div>
    </div>
  );
}
