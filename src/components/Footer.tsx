import {useRef, useState} from 'react';
import {brand, footer} from '../content';
import {useFitText} from '../hooks/useFitText';
import {useReveal} from '../hooks/useReveal';
import {scrollToHash} from '../lib/scroll';

const field =
  'mt-2 w-full border-b border-line bg-transparent pb-2 text-base text-fg outline-none transition-colors placeholder:text-muted/60 focus:border-fg';

/** The viewing form (it sends nothing), links, the fine print and the wordmark across the full width. */
export function Footer() {
  const ref = useRef<HTMLElement>(null);
  const mark = useRef<HTMLParagraphElement>(null);
  const [sent, setSent] = useState(false);
  useReveal(ref);
  useFitText(mark);
  const v = footer.viewing;

  return (
    <footer ref={ref} className="relative z-10 overflow-hidden bg-bg-2 text-fg">
      <div className="page-grid section-top gap-y-16">
        <div className="col-span-full xl:col-span-5">
          <p data-reveal className="label text-accent-soft">
            {v.eyebrow}
          </p>
          <h2 data-reveal style={{'--d': '80ms'} as React.CSSProperties} className="t-h2 display mt-6">
            {v.title[0]}{' '}
            <em className="block pl-[0.6em] text-accent-soft max-md:pl-[0.3em]">{v.title[1]}</em>
          </h2>
          <p data-reveal style={{'--d': '160ms'} as React.CSSProperties} className="t-body mt-8 text-muted">
            {v.body}
          </p>
        </div>

        <form
          data-reveal
          onSubmit={(e) => {
            e.preventDefault();
            setSent(true);
          }}
          className="col-span-full grid grid-cols-subgrid content-end gap-y-8 xl:col-span-6 xl:col-start-7"
        >
          <label className="label col-span-full block text-muted md:col-span-4 xl:col-span-3">
            Name
            <input name="name" required autoComplete="name" className={`${field} font-sans normal-case tracking-normal`} />
          </label>
          <label className="label col-span-full block text-muted md:col-span-4 xl:col-span-3">
            Email
            <input name="email" type="email" required autoComplete="email" className={`${field} font-sans normal-case tracking-normal`} />
          </label>
          <label className="label col-span-full block text-muted md:col-span-4 xl:col-span-3">
            Evening
            <select name="evening" className={`${field} font-sans normal-case tracking-normal`} defaultValue="Thursday">
              <option className="bg-bg-2">Thursday</option>
              <option className="bg-bg-2">Friday</option>
              <option className="bg-bg-2">Saturday</option>
            </select>
          </label>
          <label className="label col-span-full block text-muted md:col-span-4 xl:col-span-3">
            Piece
            <select name="piece" className={`${field} font-sans normal-case tracking-normal`} defaultValue="The whole collection">
              <option className="bg-bg-2">The whole collection</option>
              <option className="bg-bg-2">Ember Solitaire</option>
              <option className="bg-bg-2">Ember Drops</option>
              <option className="bg-bg-2">Ember Pendant</option>
              <option className="bg-bg-2">Ember Band</option>
            </select>
          </label>
          <div className="col-span-full flex flex-wrap items-center gap-6">
            <button type="submit" className="glint t-small rounded-full bg-fg px-8 py-4 font-medium tracking-wide text-bg transition-transform hover:scale-[1.01]">
              Request a viewing
            </button>
            <p aria-live="polite" className="t-small text-muted">
              {sent ? v.thanks : ''}
            </p>
          </div>
        </form>
      </div>

      <div className="page-grid mt-[var(--sy)]">
      <div className="col-span-full flex flex-wrap items-end justify-between gap-x-12 gap-y-6 border-t border-line pt-8">
        <ul className="label flex flex-wrap gap-x-8 gap-y-3 text-muted">
          {footer.links.map(([label, hash]) => (
            <li key={hash}>
              <a
                href={hash}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToHash(hash);
                }}
                className="transition-colors hover:text-fg"
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
        <div className="t-small flex flex-col gap-2 text-muted md:items-end md:text-right">
          <p>{footer.disclaimer}</p>
          <p>
            <a href={footer.credit.href} target="_blank" rel="noopener" className="text-fg underline decoration-line underline-offset-4 transition-colors hover:decoration-fg">
              {footer.credit.label}
            </a>
          </p>
        </div>
      </div>
      </div>

      <div aria-hidden className="page-x relative mt-12 pb-8">
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[70%] bg-[radial-gradient(60%_100%_at_50%_100%,rgb(196_24_60/0.22),transparent_70%)]" />
        <div className="relative text-center">
          <p ref={mark} className="display inline-block leading-[0.9] whitespace-nowrap text-fg">
            {brand.name}
          </p>
        </div>
      </div>
    </footer>
  );
}
