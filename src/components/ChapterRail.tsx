import {type Ref} from 'react';
import {details} from '../content';

/**
 * A thin rail on the right edge: one tick per stop, the current one lit
 * with its name, and a ruby line that fills as the camera travels.
 * `--fill`, `opacity` and `[data-on]` are written by the flight section.
 */
export function ChapterRail({ref}: {ref?: Ref<HTMLDivElement>}) {
  return (
    <div
      ref={ref}
      aria-hidden
      style={{opacity: 0}}
      className="pointer-events-none absolute top-1/2 right-6 z-20 -translate-y-1/2 transition-opacity duration-700 max-md:hidden"
    >
      <div className="relative flex h-[36svh] flex-col justify-between pr-4">
        <span className="absolute top-0 right-0 h-full w-px bg-fg/15" />
        <span className="absolute top-0 right-0 h-full w-px origin-top bg-accent [transform:scaleY(var(--fill,0))]" />
        {details.map((d) => (
          <div key={d.id} data-ch className="group relative flex items-center justify-end gap-3">
            <span className="label translate-x-2 text-fg opacity-0 transition-all duration-700 ease-silk group-data-[on]:translate-x-0 group-data-[on]:opacity-100">
              {d.chapter}
            </span>
            <span className="label text-fg/40 transition-colors duration-500 group-data-[on]:text-accent-soft">{d.index}</span>
            <span className="absolute -right-4 h-px w-2 bg-fg/40 transition-all duration-500 group-data-[on]:w-4 group-data-[on]:bg-accent" />
          </div>
        ))}
      </div>
    </div>
  );
}
