import {useRef} from 'react';
import {craft} from '../content';
import {useParallax} from '../hooks/useParallax';
import {useReveal} from '../hooks/useReveal';
import {LoopVideo} from './LoopVideo';
import {Picture} from './Picture';

/**
 * Craft: campaign frames with copy on alternating sides, one full-bleed
 * candle frame, and three macro loops. Entrances lift out of a blur;
 * images drift a little slower than the page.
 */
export function Craft({reduced}: {reduced: boolean}) {
  const ref = useRef<HTMLElement>(null);
  useReveal(ref);
  useParallax(ref, reduced);
  const [t1, t2] = craft.title;

  return (
    <section ref={ref} id="craft" aria-labelledby="craft-title" className="relative z-10 bg-bg text-fg">
      {/* Intro */}
      <div className="page-grid section-y">
        <p data-reveal className="label col-span-full text-accent-soft">
          {craft.eyebrow}
        </p>
        <h2 id="craft-title" data-reveal style={{'--d': '80ms'} as React.CSSProperties} className="t-h2 display col-span-full mt-6 md:col-span-5 xl:col-span-8">
          {t1}{' '}
          <em className="block pl-[0.8em] text-accent-soft max-md:pl-[0.4em]">{t2}</em>
        </h2>
        <p
          data-reveal
          style={{'--d': '160ms'} as React.CSSProperties}
          className="t-body col-span-full mt-12 self-end text-muted md:col-span-3 md:mt-0 md:pb-4 xl:col-span-4"
        >
          {craft.lede}
        </p>
      </div>

      {/* Stories, alternating */}
      <div className="flex flex-col gap-[var(--sy)]">
        {craft.stories.map((s, i) => {
          const flip = i % 2 === 1;
          return (
            <article key={s.image} className="page-grid items-center gap-y-12">
              <div
                data-reveal
                className={`relative col-span-full overflow-hidden rounded-[2px] md:col-span-4 xl:col-span-6 ${flip ? 'md:order-2 md:col-start-5 xl:col-start-7' : ''} ${i === 1 ? 'md:mt-24' : ''}`}
              >
                <div className="aspect-[4/5] max-h-[88svh] w-full">
                  <Picture
                    name={s.image}
                    alt={s.alt}
                    width={1400}
                    height={1750}
                    small={760}
                    sizes="(min-width: 768px) 46vw, 88vw"
                    parallax={0.06}
                    className="h-full w-full object-cover will-change-transform"
                  />
                </div>
              </div>
              <div className={`col-span-full md:col-span-3 xl:col-span-4 ${flip ? 'md:order-1 md:col-start-1 xl:col-start-2' : 'md:col-start-6 xl:col-start-8'}`}>
                <p data-reveal className="label flex items-center gap-3 text-muted">
                  {s.eyebrow}
                </p>
                <h3 data-reveal style={{'--d': '80ms'} as React.CSSProperties} className="t-h3 display mt-6">
                  {s.title[0]}{' '}
                  <em className="block text-accent-soft">{s.title[1]}</em>
                </h3>
                <p data-reveal style={{'--d': '160ms'} as React.CSSProperties} className="t-body mt-8 text-muted">
                  {s.body}
                </p>
                <p data-reveal style={{'--d': '240ms'} as React.CSSProperties} className="label mt-8 border-t border-line pt-4 text-muted">
                  {s.piece} · 18k gold, ruby
                </p>
              </div>
            </article>
          );
        })}
      </div>

      {/* Full-bleed flame */}
      <figure className="relative mt-[var(--sy)] h-[min(100svh,62vw)] min-h-[520px] overflow-hidden max-md:h-[78svh]">
        <Picture
          name={craft.flame.image}
          alt={craft.flame.alt}
          width={1800}
          height={1195}
          small={900}
          sizes="100vw"
          zoom
          className="absolute inset-0 h-full w-full object-cover will-change-transform max-md:object-[34%_50%]"
        />
        <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgb(11_9_8/0.55)_0%,transparent_28%,transparent_55%,rgb(11_9_8/0.8)_100%)]" />
        <figcaption className="page-grid absolute inset-x-0 bottom-16 text-ivory max-md:bottom-12">
          <p data-reveal className="label col-span-full text-ivory/70">
            {craft.flame.eyebrow}
          </p>
          <p data-reveal style={{'--d': '100ms'} as React.CSSProperties} className="t-hero display col-span-full mt-6">
            {craft.flame.lines[0]}{' '}
            <em className="block pl-[1.1em] text-accent-soft max-md:pl-[0.5em]">{craft.flame.lines[1]}</em>
          </p>
        </figcaption>
      </figure>

      {/* Macro loops */}
      <div className="page-grid section-y">
        <div className="col-span-full flex flex-wrap items-end justify-between gap-6">
          <h3 data-reveal className="t-h3 display">
            {craft.macro.title[0]} <em className="text-accent-soft">{craft.macro.title[1]}</em>
          </h3>
          <p data-reveal className="label pb-3 text-muted">
            {craft.macro.eyebrow}
          </p>
        </div>
        <ul className="col-span-full mt-16 grid grid-cols-subgrid gap-y-12">
          {craft.macro.tiles.map((m, i) => (
            <li key={m.video} data-reveal style={{'--d': `${i * 110}ms`} as React.CSSProperties} className={`col-span-full xl:col-span-4 ${i === 2 ? 'md:col-span-8' : 'md:col-span-4'}`}>
              <div className={`relative aspect-[4/3] overflow-hidden rounded-[2px] bg-bg-2 xl:aspect-[4/5] ${i === 2 ? 'md:aspect-[16/7]' : ''}`}>
                <LoopVideo name={m.video} reduced={reduced} className="absolute inset-0 h-full w-full object-cover" />
              </div>
              <div className="mt-6 flex gap-6 border-t border-line pt-4">
                <span className="label shrink-0 text-accent-soft">{m.label}</span>
                <p className="t-small text-muted">{m.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
