import {useEffect} from 'react';
import {BagDrawer} from './components/BagDrawer';
import {Collection} from './components/Collection';
import {Configurator} from './components/Configurator';
import {Craft} from './components/Craft';
import {Flight} from './components/Flight';
import {Footer} from './components/Footer';
import {Nav} from './components/Nav';
import {useReducedMotion} from './hooks/useReducedMotion';
import {startScroll} from './lib/scroll';

export default function App() {
  const reduced = useReducedMotion();
  useEffect(() => startScroll(reduced), [reduced]);

  return (
    <>
      <a href="#craft" className="sr-only z-[80] rounded-full bg-fg px-4 py-2 text-bg focus:not-sr-only focus:fixed focus:top-4 focus:left-4">
        Skip the film
      </a>
      <Nav />
      <main id="top" className="relative">
        <Flight reduced={reduced} />
        <Craft reduced={reduced} />
        <Configurator reduced={reduced} />
        <Collection />
      </main>
      <Footer />
      <BagDrawer />
      <div className="grain" aria-hidden />
    </>
  );
}
