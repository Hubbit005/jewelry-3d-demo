import {useEffect} from 'react';
import {Flight} from './components/Flight';
import {RingCanvas} from './components/RingCanvas';
import {useReducedMotion} from './hooks/useReducedMotion';
import {startScroll} from './lib/scroll';

export default function App() {
  const reduced = useReducedMotion();
  useEffect(() => startScroll(reduced), [reduced]);

  return (
    <>
      <RingCanvas reduced={reduced} />
      <main id="top" className="relative">
        <Flight reduced={reduced} />
        {/* Stage 7 fills the rest of the page; this keeps the pin honest until then. */}
        <section aria-label="Coming next" className="relative z-10 grid min-h-svh place-items-center bg-bg-2 px-6 text-center">
          <p className="display text-[clamp(40px,6vw,96px)] text-fg">
            Craft, <em>configurator</em>, collection.
          </p>
        </section>
      </main>
      <div className="grain" aria-hidden />
    </>
  );
}
