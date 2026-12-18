import {useCallback, useEffect, useState} from 'react';
import {BagDrawer} from './components/BagDrawer';
import {Collection} from './components/Collection';
import {Configurator} from './components/Configurator';
import {Craft} from './components/Craft';
import {Flight} from './components/Flight';
import {Footer} from './components/Footer';
import {GridOverlay} from './components/GridOverlay';
import {Nav} from './components/Nav';
import {Preloader} from './components/Preloader';
import {useReducedMotion} from './hooks/useReducedMotion';
import {startScroll} from './lib/scroll';

export default function App() {
  const reduced = useReducedMotion();
  useEffect(() => startScroll(reduced), [reduced]);
  const [progress, setProgress] = useState(0);
  const onProgress = useCallback((p: number) => setProgress((prev) => Math.max(prev, p)), []);

  return (
    <>
      <a href="#craft" className="sr-only z-[80] rounded-full bg-fg px-4 py-2 text-bg focus:not-sr-only focus:fixed focus:top-4 focus:left-4">
        Skip the film
      </a>
      <Nav />
      <main id="top" className="relative">
        <Flight reduced={reduced} onProgress={onProgress} />
        <Craft reduced={reduced} />
        <Configurator reduced={reduced} />
        <Collection />
      </main>
      <Footer />
      <BagDrawer />
      {!reduced && <Preloader progress={progress} />}
      <div className="grain" aria-hidden />
      {import.meta.env.DEV && <GridOverlay />}
    </>
  );
}
