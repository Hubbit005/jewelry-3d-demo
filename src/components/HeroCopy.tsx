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
      <h1 className="display text-fg">
        <span
          data-out
          className="absolute top-[22svh] left-[6vw] block text-[clamp(64px,11.5vw,210px)] max-md:top-[19svh] max-md:text-[19vw]"
        >
          {first}{' '}
          <span className="block pl-[0.9em] max-md:pl-[0.6em]">{second}</span>{' '}
        </span>
        <span
          data-out
          className="absolute right-[5vw] bottom-[17svh] block text-right text-[clamp(64px,11.5vw,210px)] max-md:bottom-[23svh] max-md:text-[19vw]"
        >
          <em className="text-accent-soft">{third}</em>
        </span>
      </h1>
      <div
        data-out
        className="label absolute right-[6vw] bottom-[clamp(28px,7svh,64px)] flex items-center gap-3 text-muted max-md:hidden"
      >
        {hero.cue}
        <span className="relative block h-10 w-px overflow-hidden bg-line">
          <span className="absolute inset-x-0 top-0 h-1/2 animate-[cue_2.4s_var(--ease-silk)_infinite] bg-fg motion-reduce:animate-none" />
        </span>
      </div>
    </div>
  );
}
