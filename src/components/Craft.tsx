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
      <div className="mx-auto grid max-w-[1680px] grid-cols-12 gap-x-6 px-[6vw] pt-[clamp(120px,22svh,240px)] pb-[clamp(80px,14svh,160px)]">
        <p data-reveal className="label col-span-12 text-accent-soft">
          {craft.eyebrow}
        </p>
        <h2 id="craft-title" data-reveal style={{'--d': '80ms'} as React.CSSProperties} className="display col-span-12 mt-6 text-[clamp(56px,10vw,180px)] md:col-span-8">
          {t1}{' '}
          <em className="block pl-[0.8em] text-accent-soft max-md:pl-[0.4em]">{t2}</em>
        </h2>
        <p
          data-reveal
          style={{'--d': '160ms'} as React.CSSProperties}
          className="col-span-12 mt-10 max-w-[44ch] self-end text-[16px] leading-[1.65] text-muted md:col-span-4 md:mt-0 md:pb-4"
        >
          {craft.lede}
        </p>
      </div>

      {/* Stories, alternating */}
      <div className="mx-auto flex max-w-[1680px] flex-col gap-[clamp(96px,18svh,220px)] px-[6vw]">
        {craft.stories.map((s, i) => {
          const flip = i % 2 === 1;
          return (
            <article key={s.image} className="grid grid-cols-12 items-center gap-x-6 gap-y-10">
              <div
                data-reveal
                className={`relative col-span-12 overflow-hidden rounded-[2px] md:col-span-6 ${flip ? 'md:order-2 md:col-start-7' : ''} ${i === 1 ? 'md:mt-[14svh]' : ''}`}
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
              <div className={`col-span-12 md:col-span-4 ${flip ? 'md:order-1 md:col-start-2' : 'md:col-start-8'}`}>
                <p data-reveal className="label flex items-center gap-3 text-muted">
                  <span className="text-accent-soft">0{i + 1}</span>
                  <span className="h-px w-8 bg-line" />
                  {s.eyebrow}
                </p>
                <h3 data-reveal style={{'--d': '80ms'} as React.CSSProperties} className="display mt-6 text-[clamp(44px,5.6vw,96px)]">
                  {s.title[0]}{' '}
                  <em className="block text-accent-soft">{s.title[1]}</em>
                </h3>
                <p data-reveal style={{'--d': '160ms'} as React.CSSProperties} className="mt-7 max-w-[38ch] text-[16px] leading-[1.65] text-muted">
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
      <figure className="relative mt-[clamp(120px,22svh,260px)] h-[min(100svh,62vw)] min-h-[520px] overflow-hidden max-md:h-[78svh]">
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
        <figcaption className="absolute inset-x-[6vw] bottom-[clamp(40px,9svh,96px)] text-ivory">
          <p data-reveal className="label text-ivory/70">
            {craft.flame.eyebrow}
          </p>
          <p data-reveal style={{'--d': '100ms'} as React.CSSProperties} className="display mt-5 text-[clamp(52px,8.4vw,156px)]">
            {craft.flame.lines[0]}{' '}
            <em className="block pl-[1.1em] text-accent-soft max-md:pl-[0.5em]">{craft.flame.lines[1]}</em>
          </p>
        </figcaption>
      </figure>

      {/* Macro loops */}
      <div className="mx-auto max-w-[1680px] px-[6vw] pt-[clamp(110px,20svh,220px)] pb-[clamp(110px,20svh,220px)]">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h3 data-reveal className="display text-[clamp(44px,6vw,110px)]">
            {craft.macro.title[0]} <em className="text-accent-soft">{craft.macro.title[1]}</em>
          </h3>
          <p data-reveal className="label pb-3 text-muted">
            {craft.macro.eyebrow}
          </p>
        </div>
        <ul className="mt-14 grid gap-6 md:grid-cols-3">
          {craft.macro.tiles.map((m, i) => (
            <li key={m.video} data-reveal style={{'--d': `${i * 110}ms`} as React.CSSProperties}>
              <div className="relative aspect-[4/5] overflow-hidden rounded-[2px] bg-bg-2 max-md:aspect-[4/3]">
                <LoopVideo name={m.video} reduced={reduced} className="absolute inset-0 h-full w-full object-cover" />
              </div>
              <div className="mt-5 flex gap-5 border-t border-line pt-4">
                <span className="label shrink-0 text-accent-soft">{m.label}</span>
                <p className="text-[15px] leading-[1.55] text-muted">{m.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
