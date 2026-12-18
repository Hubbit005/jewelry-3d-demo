import {type Ref} from 'react';
import {hero} from '../content';

/**
 * The opening frame: the title set around the ring. In motion mode the
 * flight section blurs every `[data-out]` away in a stagger as the camera
 * leaves; with reduced motion it simply stays.
 */
export function HeroCopy({ref}: {ref?: Ref<HTMLDivElement>}) {
  const [first, second, third] = hero.title;
  return (
    <div ref={ref} className="pointer-events-none absolute inset-0 z-10">
      <h1 className="t-hero display page-grid absolute inset-0 grid-rows-[1fr] text-fg">
        <span data-out className="col-span-full row-start-1 self-start pt-[22svh] max-md:pt-[19svh]">
          {first}{' '}
          <span className="block pl-[0.9em] max-md:pl-[0.6em]">{second}</span>{' '}
        </span>
        <span data-out className="col-span-full row-start-1 self-end justify-self-end pb-[17svh] text-right max-md:pb-[23svh]">
          <em className="text-accent-soft">{third}</em>
        </span>
      </h1>
      {/* Scroll cue, upright, centred in the right margin. */}
      <div
        data-out
        className="label absolute right-[calc(max(var(--gm),(100%-var(--gmax))/2)/2)] bottom-16 flex translate-x-1/2 flex-col items-center gap-3 text-muted [writing-mode:vertical-rl] max-md:hidden"
      >
        {hero.cue}
        <span className="relative block h-10 w-px overflow-hidden bg-line">
          <span className="absolute inset-x-0 top-0 h-1/2 animate-[cue_2.4s_var(--ease-silk)_infinite] bg-fg motion-reduce:animate-none" />
        </span>
      </div>
    </div>
  );
}
