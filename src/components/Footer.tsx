import {useRef, useState} from 'react';
import {brand, footer} from '../content';
import {useFitText} from '../hooks/useFitText';
import {useReveal} from '../hooks/useReveal';
import {scrollToHash} from '../lib/scroll';

const field =
  'mt-2 w-full border-b border-line bg-transparent pb-2 text-[16px] text-fg outline-none transition-colors placeholder:text-muted/60 focus:border-fg';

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
      <div className="mx-auto grid max-w-[1680px] gap-16 px-[6vw] pt-[clamp(110px,18svh,200px)] lg:grid-cols-2">
        <div>
          <p data-reveal className="label text-accent-soft">
            {v.eyebrow}
          </p>
          <h2 data-reveal style={{'--d': '80ms'} as React.CSSProperties} className="display mt-6 text-[clamp(48px,6vw,110px)]">
            {v.title[0]}{' '}
            <em className="block pl-[0.6em] text-accent-soft max-md:pl-[0.3em]">{v.title[1]}</em>
          </h2>
          <p data-reveal style={{'--d': '160ms'} as React.CSSProperties} className="mt-8 max-w-[40ch] text-[16px] leading-[1.65] text-muted">
            {v.body}
          </p>
        </div>

        <form
          data-reveal
          onSubmit={(e) => {
            e.preventDefault();
            setSent(true);
          }}
          className="grid content-end gap-8 sm:grid-cols-2"
        >
          <label className="label block text-muted">
            Name
            <input name="name" required autoComplete="name" className={`${field} font-sans normal-case tracking-normal`} />
          </label>
          <label className="label block text-muted">
            Email
            <input name="email" type="email" required autoComplete="email" className={`${field} font-sans normal-case tracking-normal`} />
          </label>
          <label className="label block text-muted">
            Evening
            <select name="evening" className={`${field} font-sans normal-case tracking-normal`} defaultValue="Thursday">
              <option className="bg-bg-2">Thursday</option>
              <option className="bg-bg-2">Friday</option>
              <option className="bg-bg-2">Saturday</option>
            </select>
          </label>
          <label className="label block text-muted">
            Piece
            <select name="piece" className={`${field} font-sans normal-case tracking-normal`} defaultValue="The whole collection">
              <option className="bg-bg-2">The whole collection</option>
              <option className="bg-bg-2">Ember Solitaire</option>
              <option className="bg-bg-2">Ember Drops</option>
              <option className="bg-bg-2">Ember Pendant</option>
              <option className="bg-bg-2">Ember Band</option>
            </select>
          </label>
          <div className="flex flex-wrap items-center gap-6 sm:col-span-2">
            <button type="submit" className="glint rounded-full bg-fg px-8 py-4 text-[14px] font-medium tracking-wide text-bg transition-transform hover:scale-[1.01]">
              Request a viewing
            </button>
            <p aria-live="polite" className="text-[14px] text-muted">
              {sent ? v.thanks : ''}
            </p>
          </div>
        </form>
      </div>

      <div className="mx-auto mt-[clamp(90px,16svh,180px)] flex max-w-[1680px] flex-wrap items-end justify-between gap-x-10 gap-y-6 border-t border-line px-[6vw] pt-8">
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
        <div className="flex flex-col gap-2 text-[13px] text-muted md:items-end md:text-right">
          <p>{footer.disclaimer}</p>
          <p>
            <a href={footer.credit.href} target="_blank" rel="noopener" className="text-fg underline decoration-line underline-offset-4 transition-colors hover:decoration-fg">
              {footer.credit.label}
            </a>
          </p>
        </div>
      </div>

      <div aria-hidden className="relative mt-12 px-[3vw] pb-[2.4vw]">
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
