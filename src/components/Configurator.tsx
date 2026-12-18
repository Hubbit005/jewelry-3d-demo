import {useEffect, useRef, useState} from 'react';
import {configure} from '../content';
import {bag, formatPrice} from '../lib/bag';
import {detectQuality} from '../lib/quality';
import {onFrame} from '../lib/scroll';
import type {Configurator as Stage} from '../three/configurator';
import {METALS, METAL_TONES, STONES, type MetalId, type StoneId} from '../three/ring/presets';

const STONE_IDS = Object.keys(STONES) as StoneId[];
const METAL_IDS = Object.keys(METALS) as MetalId[];

const readBg = () => getComputedStyle(document.documentElement).getPropertyValue('--bg').trim() || '#0b0908';

/**
 * Stone, metal and engraving on the live ring. Three.js loads only when the
 * section comes near; the canvas renders only while it is on screen.
 */
export function Configurator({reduced}: {reduced: boolean}) {
  const section = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const panelRef = useRef<HTMLFormElement>(null);
  const stageRef = useRef<Stage | null>(null);
  const [stone, setStone] = useState<StoneId>('ruby');
  const [metal, setMetal] = useState<MetalId>('yellow');
  const [engraving, setEngraving] = useState('');
  const [ready, setReady] = useState(false);
  const [inside, setInside] = useState(false);

  // Load Three.js when the section is within a screen and a half.
  useEffect(() => {
    const el = section.current!;
    let disposed = false;
    let offFrame = () => {};
    let activeIO: IntersectionObserver | null = null;
    let ro: ResizeObserver | null = null;
    let mo: MutationObserver | null = null;

    const boot = async () => {
      const {createConfigurator} = await import('../three/configurator');
      if (disposed) return;
      const quality = detectQuality();
      if (import.meta.env.DEV && new URLSearchParams(location.search).get('q') === 'mobile') {
        Object.assign(quality, {tier: 'mobile', transmission: false, bloom: false, pave: false, segments: 96, tube: 6, maxDpr: 1.25});
      }
      const stage = createConfigurator(canvasRef.current!, quality, {
        reduced,
        onReady: () => {
          setReady(true);
          (window as unknown as {__cfgReady?: boolean}).__cfgReady = true;
        },
      });
      stageRef.current = stage;
      stage.setBackground(readBg());
      offFrame = onFrame(stage.tick, 10);
      activeIO = new IntersectionObserver(([e]) => stage.setActive(e.isIntersecting));
      activeIO.observe(el);
      // Keep the ring in the space the panel leaves free.
      const place = () => {
        const panel = panelRef.current;
        const canvas = canvasRef.current;
        if (!panel || !canvas) return;
        const wide = window.matchMedia('(min-width: 1280px)').matches;
        const c = canvas.getBoundingClientRect();
        const p = panel.getBoundingClientRect();
        // A little right of the free space's middle, so the stone clears the title.
        stage.setOffset(wide ? c.width / 2 - (p.left - c.left) * 0.66 : 0);
      };
      ro = new ResizeObserver(place);
      ro.observe(el);
      place();
      mo = new MutationObserver(() => stage.setBackground(readBg()));
      mo.observe(document.documentElement, {attributes: true, attributeFilter: ['data-theme']});
    };

    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        near.disconnect();
        boot();
      },
      {rootMargin: '150% 0px'},
    );
    near.observe(el);
    return () => {
      disposed = true;
      near.disconnect();
      activeIO?.disconnect();
      ro?.disconnect();
      mo?.disconnect();
      offFrame();
      stageRef.current?.dispose();
      stageRef.current = null;
    };
  }, [reduced]);

  useEffect(() => stageRef.current?.setStone(stone), [stone]);
  useEffect(() => stageRef.current?.setMetal(metal), [metal]);
  useEffect(() => stageRef.current?.setEngraving(engraving.trim() || configure.engravingDefault), [engraving]);
  // Re-apply choices made before Three.js arrived.
  useEffect(() => {
    if (!ready) return;
    stageRef.current?.setStone(stone);
    stageRef.current?.setMetal(metal);
    stageRef.current?.setEngraving(engraving.trim() || configure.engravingDefault);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  const price = configure.prices[stone] + (metal === 'two-tone' ? configure.twoTone : 0);
  const summary = `${STONES[stone].label}, ${METALS[metal].label}`;

  const add = () =>
    bag.add({
      key: `solitaire|${stone}|${metal}|${engraving.trim()}`,
      name: configure.piece,
      detail: engraving.trim() ? `${summary} · “${engraving.trim()}”` : summary,
      price,
      image: 'ring-packshot-720',
    });

  const [t1, t2] = configure.title;

  return (
    <section
      ref={section}
      id="configure"
      aria-labelledby="configure-title"
      className="relative z-10 flex flex-col bg-bg text-fg xl:block xl:h-[100svh] xl:min-h-[760px] xl:overflow-hidden"
    >
      <div className="page-grid section-top relative z-10 order-1 xl:pointer-events-none xl:absolute xl:inset-x-0 xl:top-0 xl:pt-32">
        <header className={`col-span-full transition-opacity duration-500 xl:col-span-4 ${inside ? 'xl:opacity-15' : ''}`}>
          <p className="label text-accent-soft">{configure.eyebrow}</p>
          <h2 id="configure-title" className="t-h2 display mt-6">
            {t1} <em className="text-accent-soft">{t2}</em>
          </h2>
          <p className="t-body mt-6 text-muted max-xl:hidden">{configure.lede}</p>
        </header>
      </div>
      {/* Ring */}
      <div className="relative order-2 -mt-4 h-[60svh] min-h-[400px] xl:absolute xl:inset-0 xl:mt-0 xl:h-auto">
        <canvas
          ref={canvasRef}
          aria-hidden
          className="block h-full w-full cursor-grab touch-pan-y active:cursor-grabbing max-xl:[mask-image:linear-gradient(transparent,black_14%,black_86%,transparent)]"
        />
        <div
          aria-hidden
          className={`label pointer-events-none absolute inset-0 grid place-items-center text-muted transition-opacity duration-700 ${ready ? 'opacity-0' : 'opacity-100'}`}
        >
          Loading the ring
        </div>
        {/* The stone's name, large, behind the controls */}
        <div
          aria-hidden
          className={`pointer-events-none absolute bottom-16 left-[max(var(--gm),calc((100%-var(--gmax))/2))] transition-opacity duration-500 max-xl:bottom-4 ${inside ? 'xl:opacity-0' : ''}`}
        >
          <p key={stone} className="t-hero display animate-[name-in_0.9s_var(--ease-silk)_both] text-fg/90 italic">
            {stone === 'diamond' ? 'Diamond' : STONES[stone].label.split(' ')[0]}
          </p>
        </div>
      </div>


      <div className="page-grid section-bottom relative order-3 xl:pointer-events-none xl:absolute xl:inset-0 xl:items-center xl:pb-0">
      <form
        ref={panelRef}
        onSubmit={(e) => {
          e.preventDefault();
          add();
        }}
        className="relative col-span-full pt-12 md:col-span-6 md:col-start-2 xl:pointer-events-auto xl:col-span-4 xl:col-start-9 xl:border xl:border-line xl:bg-bg/55 xl:p-8 xl:backdrop-blur-md"
      >
        <p className="t-body mb-8 text-muted xl:hidden">{configure.lede}</p>

        <fieldset>
          <legend className="label flex w-full justify-between text-muted">
            <span>Stone</span>
            <span className="text-fg">{STONES[stone].label}</span>
          </legend>
          <div className="mt-4 flex flex-wrap gap-3">
            {STONE_IDS.map((id) => (
              <label key={id} className="relative cursor-pointer" title={STONES[id].label}>
                <input
                  type="radio"
                  name="stone"
                  value={id}
                  checked={stone === id}
                  onChange={() => setStone(id)}
                  className="peer sr-only"
                />
                <span className="sr-only">{STONES[id].label}</span>
                <span
                  aria-hidden
                  className="block size-10 rounded-full border border-line p-[3px] transition-[border-color,transform] duration-300 peer-checked:border-fg peer-focus-visible:outline-[1.5px] peer-focus-visible:outline-offset-3 peer-focus-visible:outline-accent-soft peer-focus-visible:outline hover:scale-105"
                >
                  <span
                    className="block size-full rounded-full"
                    style={{background: `radial-gradient(circle at 35% 30%, #fff8 0 8%, ${STONES[id].swatch} 38%, color-mix(in srgb, ${STONES[id].swatch} 55%, #000) 100%)`}}
                  />
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="mt-8">
          <legend className="label flex w-full justify-between text-muted">
            <span>Metal</span>
            <span className="text-fg">{METALS[metal].label}</span>
          </legend>
          <div className="mt-4 grid grid-cols-2 gap-2">
            {METAL_IDS.map((id) => (
              <label key={id} className="cursor-pointer">
                <input
                  type="radio"
                  name="metal"
                  value={id}
                  checked={metal === id}
                  onChange={() => setMetal(id)}
                  className="peer sr-only"
                />
                <span className="flex items-center gap-3 rounded-full border border-line t-small px-4 py-3 transition-colors duration-300 peer-checked:border-fg peer-checked:bg-fg/5 peer-focus-visible:outline peer-focus-visible:outline-[1.5px] peer-focus-visible:outline-offset-3 peer-focus-visible:outline-accent-soft hover:border-fg/50">
                  <span
                    aria-hidden
                    className="block size-4 shrink-0 rounded-full"
                    style={{
                      background: `linear-gradient(135deg, ${METAL_TONES[METALS[id].band].color} 50%, ${METAL_TONES[METALS[id].head].color} 50%)`,
                    }}
                  />
                  {id === 'two-tone' ? 'Two-tone' : METALS[id].label.replace('18k ', '').replace(/^./, (c) => c.toUpperCase())}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="mt-8">
          <label htmlFor="engraving" className="label flex justify-between text-muted">
            <span>Engraving</span>
            <span aria-hidden>
              {engraving.length}/{configure.engravingMax}
            </span>
          </label>
          <input
            id="engraving"
            type="text"
            maxLength={configure.engravingMax}
            value={engraving}
            placeholder="after dark"
            autoComplete="off"
            aria-describedby="engraving-hint"
            onChange={(e) => setEngraving(e.target.value)}
            onFocus={() => {
              setInside(true);
              stageRef.current?.setView('inside');
            }}
            onBlur={() => {
              setInside(false);
              stageRef.current?.setView('ring');
            }}
            className="mt-3 w-full border-b border-line bg-transparent t-h3 pb-2 font-display italic outline-none placeholder:text-muted/60 focus:border-fg"
          />
          <p id="engraving-hint" className="t-small mt-2 text-muted">
            Inside the band. The view turns to show it while you type.
          </p>
        </div>

        <div className="mt-12 flex items-end justify-between border-t border-line pt-6">
          <div>
            <p className="label text-muted">{configure.piece}</p>
            <p aria-live="polite" className="t-small mt-2 text-fg">
              <span className="sr-only">{summary}. </span>
              {formatPrice(price)}
            </p>
          </div>
          <div className="flex gap-2" role="group" aria-label="Turn the ring">
            <button type="button" aria-label="Turn left" onClick={() => stageRef.current?.nudge(-1)} className="grid size-10 place-items-center rounded-full border border-line text-muted transition-colors hover:border-fg hover:text-fg">
              ←
            </button>
            <button type="button" aria-label="Turn right" onClick={() => stageRef.current?.nudge(1)} className="grid size-10 place-items-center rounded-full border border-line text-muted transition-colors hover:border-fg hover:text-fg">
              →
            </button>
          </div>
        </div>
        <button
          type="submit"
          className="glint t-small mt-6 w-full rounded-full bg-fg py-4 font-medium tracking-wide text-bg transition-transform duration-300 hover:scale-[1.01] active:scale-[0.99]"
        >
          {configure.cta} · {formatPrice(price)}
        </button>
      </form>
      </div>
    </section>
  );
}
