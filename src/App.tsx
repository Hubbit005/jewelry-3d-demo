import {useEffect} from 'react';
import {Configurator} from './components/Configurator';
import {Craft} from './components/Craft';
import {Flight} from './components/Flight';
import {useReducedMotion} from './hooks/useReducedMotion';
import {startScroll} from './lib/scroll';

export default function App() {
  const reduced = useReducedMotion();
  useEffect(() => startScroll(reduced), [reduced]);

  return (
    <>
      <main id="top" className="relative">
        <Flight reduced={reduced} />
        <Craft reduced={reduced} />
        <Configurator reduced={reduced} />
        <section aria-label="Coming next" className="relative z-10 grid min-h-svh place-items-center bg-bg-2 px-6 text-center">
          <p className="display text-[clamp(40px,6vw,96px)] text-fg">
            <em>Collection</em>, footer.
          </p>
        </section>
      </main>
      <div className="grain" aria-hidden />
    </>
  );
}
