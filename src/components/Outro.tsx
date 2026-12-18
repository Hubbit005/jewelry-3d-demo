import {type Ref} from 'react';
import {outro} from '../content';

/** The closing line over the wide shot. Lines rise out of masks, driven by the flight section. */
export function Outro({ref, still}: {ref?: Ref<HTMLDivElement>; still?: boolean}) {
  const hidden = still ? undefined : 'translate3d(0,110%,0)';
  return (
    <div
      ref={ref}
      style={still ? undefined : {visibility: 'hidden'}}
      className={
        still
          ? 'page-x relative z-10 grid min-h-[70svh] place-items-center text-center'
          : 'page-x pointer-events-none absolute inset-0 z-20 grid place-items-center text-center'
      }
    >
      <p className="t-hero display [text-shadow:0_0_48px_rgba(11,9,8,0.7)]">
        <span className="block overflow-hidden pb-[0.08em]">
          <span data-line className="block text-fg" style={{transform: hidden}}>
            {outro.lines[0]}
          </span>
        </span>{' '}
        <span className="block overflow-hidden pb-[0.12em]">
          <span data-line className="block text-accent-soft" style={{transform: hidden}}>
            <em>{outro.lines[1]}</em>
          </span>
        </span>
      </p>
    </div>
  );
}
