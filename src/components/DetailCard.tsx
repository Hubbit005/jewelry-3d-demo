import {type Ref} from 'react';
import {details, type Detail} from '../content';

type Props = {detail: Detail; side: 'left' | 'right'; still?: boolean; ref?: Ref<HTMLElement>};

/**
 * The ivory card that slides in once the camera has landed on a detail.
 * Desktop: a full-height panel from the left or right edge (the ring moves
 * into the free part of the frame). Phones: a sheet from the bottom. The
 * flight section drives `transform` and the `[data-k]` stagger directly.
 * `still` renders it as an ordinary block for reduced motion.
 */
export function DetailCard({detail, side, still, ref}: Props) {
  const frame = still
    ? 'relative rounded-[24px] px-6 py-7'
    : `absolute z-30 will-change-transform
       max-md:inset-x-0 max-md:bottom-0 max-md:rounded-t-[26px] max-md:px-5 max-md:pt-5 max-md:pb-[max(22px,env(safe-area-inset-bottom))]
       md:inset-y-0 md:flex md:w-[clamp(380px,34vw,540px)] md:flex-col md:justify-center md:px-[clamp(28px,3.4vw,60px)]
       ${side === 'left' ? 'md:left-0' : 'md:right-0'}`;
  return (
    <aside
      ref={ref}
      aria-labelledby={`detail-${detail.id}`}
      style={still ? undefined : {visibility: 'hidden'}}
      className={`${frame} flex flex-col bg-ivory text-ink`}
    >
      <div data-k className="label flex items-center justify-between text-ink/60">
        <span>
          N° {detail.index} / 0{details.length}
        </span>
        <span>Ember Solitaire</span>
      </div>
      <p data-k className="label mt-[clamp(14px,4svh,44px)] text-[#a3122f] max-md:mt-4">
        {detail.eyebrow}
      </p>
      <h3 data-k id={`detail-${detail.id}`} className="display mt-2 text-[clamp(44px,4.6vw,86px)] max-md:text-[44px]">
        {detail.title[0]} <em>{detail.title[1]}</em>
      </h3>
      <p data-k className="mt-4 max-w-[44ch] text-[14px] leading-[1.6] text-ink/70 max-md:mt-3 max-md:text-[13.5px]">
        {detail.body}
      </p>
      <dl data-k className="mt-[clamp(18px,4.5svh,44px)] grid grid-cols-3 gap-4 border-t border-ink/12 pt-4 max-md:mt-4 max-md:pt-3">
        {detail.specs.map(([k, v]) => (
          <div key={k}>
            <dt className="label text-ink/60">{k}</dt>
            <dd className="mt-1.5 text-[13px] leading-snug font-medium">{v}</dd>
          </div>
        ))}
      </dl>
    </aside>
  );
}
