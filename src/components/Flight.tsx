import {useEffect, useRef} from 'react';
import {details} from '../content';
import {FOCAL, FRAME_COUNT, LAST, canvasDpr, fitFrame, frameUrl, loadFrames, pickFrameSet, type FrameSet} from '../lib/frames';
import {clamp, pinProgress, range} from '../lib/math';
import {onFrame} from '../lib/scroll';
import {HERO_OUT, OUTRO_IN, REMAP, T_END} from '../lib/timeline';
import {HeroCopy} from './HeroCopy';
import {Outro} from './Outro';
import {Explainer} from './Explainer';

const BG = '#0b0908';
const BG_CLEAR = 'rgba(11, 9, 8, 0)';

type Props = {reduced: boolean; onProgress?: (loaded: number) => void};

/**
 * The pinned section: the ring turning over the table, three stops with
 * cards, the closing line. Reads its own scroll progress every frame, paints
 * the film frame for the current time onto a canvas and writes styles
 * straight onto the DOM. Nothing goes through React state while scrolling.
 * The playhead chases the scroll with an exponential ease; between two whole
 * frames the next one is laid over the current at the fractional share.
 */
export function Flight({reduced, onProgress}: Props) {
  const root = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const outroRef = useRef<HTMLDivElement>(null);
  const dimRef = useRef<HTMLDivElement>(null);
  const explainRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reduced) {
      onProgress?.(1);
      (window as unknown as {__ready?: boolean}).__ready = true;
      return;
    }
    const section = root.current!;
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d', {alpha: false})!;

    // Dev only: `?u=0.3` opens the page at that point of the flight, for screenshots.
    let devFrame = -1;
    if (import.meta.env.DEV) {
      const u = Number(new URLSearchParams(location.search).get('u'));
      if (u > 0) {
        const span = section.offsetHeight - window.innerHeight;
        window.scrollTo({top: section.offsetTop + u * span, behavior: 'instant'});
        devFrame = Math.round(REMAP(u) * LAST);
      }
    }

    // ---- frames ---------------------------------------------------------
    let frames: (HTMLImageElement | undefined)[] = [];
    let dirty = true;
    let needed = 0;
    /** The frame the scroll asks for, and the image last painted for it. */
    let shownIndex = 0;
    let shownImg: HTMLImageElement | undefined;
    let set: FrameSet | null = null;
    let cancel = () => {};
    const pickSet = () => {
      const next = pickFrameSet();
      if (next === set) return;
      cancel();
      set = next;
      frames = new Array(FRAME_COUNT);
      needed = 0;
      // The opening stretch first, then coarse to fine; the preloader waits for the whole set.
      const order: number[] = [];
      if (devFrame >= 0) order.push(devFrame);
      for (let f = 0; f < 15; f++) order.push(f);
      cancel = loadFrames(set, order, (i, img) => {
        frames[i] = img;
        needed++;
        onProgress?.(Math.min(1, needed / FRAME_COUNT));
        if (i === shownIndex || i === shownIndex + 1) dirty = true;
      });
    };
    pickSet();
    // Never hold the page hostage on a slow connection.
    let gaveUp = false;
    const giveUp = window.setTimeout(() => {
      gaveUp = true;
      onProgress?.(1);
    }, 6000);

    const nearest = (i: number) => {
      for (let d = 0; d < FRAME_COUNT; d++) {
        if (frames[i - d]) return frames[i - d]!;
        if (frames[i + d]) return frames[i + d]!;
      }
      return undefined;
    };

    // ---- canvas sizing --------------------------------------------------
    let W = 0;
    let H = 0;
    const resize = () => {
      const dpr = canvasDpr();
      W = canvas.clientWidth;
      H = canvas.clientHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.fillStyle = BG;
      ctx.fillRect(0, 0, W, H);
      dirty = true;
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    /** Paints a frame over the whole canvas, the ring on the centre, and the next one over it at `mix`. */
    const draw = (img: HTMLImageElement, next: HTMLImageElement | undefined, mix: number) => {
      const f = fitFrame(set!, W, H);
      const {dx, dy, dw, dh} = f;
      if (!f.covers) {
        ctx.fillStyle = BG;
        ctx.fillRect(0, 0, W, H);
      }
      ctx.drawImage(img, dx, dy, dw, dh);
      if (next && mix > 0) {
        ctx.globalAlpha = mix;
        ctx.drawImage(next, dx, dy, dw, dh);
        ctx.globalAlpha = 1;
      }
      if (f.covers) return;
      const fade = (x0: number, y0: number, x1: number, y1: number) => {
        const g = ctx.createLinearGradient(x0, y0, x1, y1);
        g.addColorStop(0, BG);
        g.addColorStop(1, BG_CLEAR);
        ctx.fillStyle = g;
        ctx.fillRect(Math.min(x0, x1), Math.min(y0, y1), Math.abs(x1 - x0) || dw, Math.abs(y1 - y0) || dh);
      };
      const fy0 = dh * 0.1;
      const fx0 = dw * 0.12;
      if (dy > 0) fade(dx, dy, dx, dy + fy0);
      if (dy + dh < H) fade(dx, dy + dh, dx, dy + dh - fy0);
      if (dx > 0) fade(dx, dy, dx + fx0, dy);
      if (dx + dw < W) fade(dx + dw, dy, dx + dw - fx0, dy);
    };
    let lastKey = '';
    let isReady = false;

    let heroNodes: HTMLElement[] = [];
    let heroK = -1;
    let outroK = -1;

    /** Film position in frames, chasing the scroll. */
    let playhead = -1;
    let lastTime = 0;

    const tick = (time: number) => {
      const {p: u, rect} = pinProgress(section);
      const target = clamp(REMAP(u), 0, T_END) * LAST;
      const dt = lastTime ? Math.min(0.1, (time - lastTime) / 1000) : 0;
      lastTime = time;
      if (playhead < 0) playhead = target;
      else playhead += (target - playhead) * (1 - Math.exp(-12 * dt));
      if (Math.abs(target - playhead) < 0.002) playhead = target;
      const onScreen = rect.bottom > 0 && rect.top < window.innerHeight;

      // Hero type leaves in a stagger: opacity and a short rise, nothing else.
      const hk = range(u, HERO_OUT[0], HERO_OUT[1]);
      if (hk !== heroK && heroRef.current) {
        heroK = hk;
        if (!heroNodes.length) heroNodes = Array.from(heroRef.current.querySelectorAll<HTMLElement>('[data-out]'));
        const stagger = 0.4 / Math.max(1, heroNodes.length - 1);
        heroNodes.forEach((n, i) => {
          const k = clamp((hk - i * stagger) / 0.6);
          n.style.opacity = String(1 - k);
          n.style.transform = k > 0.001 ? `translate3d(0, ${(-k * 26).toFixed(1)}px, 0)` : '';
        });
        heroRef.current.style.visibility = hk >= 1 ? 'hidden' : 'visible';
      }

      // Closing lines rise out of their masks over a dimmed frame.
      const ok = range(u, OUTRO_IN[0], OUTRO_IN[1]);
      if (ok !== outroK && outroRef.current) {
        outroK = ok;
        outroRef.current.style.visibility = ok <= 0 ? 'hidden' : 'visible';
        outroRef.current.querySelectorAll<HTMLElement>('[data-line]').forEach((n, i) => {
          const k = clamp((ok - i * 0.18) / 0.7);
          const e = 1 - Math.pow(1 - k, 3);
          n.style.transform = `translate3d(0, ${((1 - e) * 110).toFixed(2)}%, 0)`;
        });
        if (dimRef.current) dimRef.current.style.opacity = (ok * 0.55).toFixed(3);
      }

      // Ready once the exact frame is on screen and the set is in (or the wait gave up).
      if (!isReady && shownImg && shownImg === frames[shownIndex] && (needed >= FRAME_COUNT || gaveUp)) {
        isReady = true;
        (window as unknown as {__ready?: boolean}).__ready = true;
      }

      // ---- paint ----------------------------------------------------------
      if (!onScreen || !W || !H) return;
      const frameIndex = clamp(Math.floor(playhead), 0, LAST);
      // Fraction in 1/256 steps: finer than the eye sees, and a still playhead paints nothing.
      const mix = frameIndex < LAST ? Math.round((playhead - frameIndex) * 256) / 256 : 0;
      shownIndex = frameIndex;
      const key = `${frameIndex}|${mix}|${W}|${H}`;
      if (!dirty && key === lastKey) return;
      const img = nearest(frameIndex);
      if (!img) return;
      lastKey = key;
      dirty = false;
      shownImg = img;

      // No crossfade when the next frame is not in yet.
      draw(img, mix > 0 ? frames[frameIndex + 1] : undefined, mix);
    };

    const off = onFrame(tick, 0);

    const onResize = () => pickSet();
    window.addEventListener('resize', onResize);
    return () => {
      off();
      cancel();
      ro.disconnect();
      window.clearTimeout(giveUp);
      window.removeEventListener('resize', onResize);
    };
  }, [reduced, onProgress]);

  if (reduced) {
    // Still: the ring on the centre, the three details as plain blocks below it.
    const pos = `${(FOCAL[0] * 100).toFixed(1)}% ${(FOCAL[1] * 100).toFixed(1)}%`;
    return (
      <section id="flight" data-theme="night" aria-labelledby="flight-title" className="relative bg-bg text-fg">
        <div className="relative h-svh overflow-hidden">
          <picture>
            <source media="(max-width: 767px), (orientation: portrait)" srcSet={frameUrl('m', 0)} />
            <source media="(min-width: 1921px), (min-height: 1081px), (min-resolution: 1.01dppx)" srcSet={frameUrl('x', 0)} />
            <img src={frameUrl('d', 0)} alt="" style={{objectPosition: pos}} className="absolute inset-0 h-full w-full object-cover max-md:[object-position:50%_45%]" />
          </picture>
          <HeroCopy />
        </div>
        <div className="page-grid section-y gap-y-12">
          <h2 id="flight-title" className="sr-only">
            The Ember Solitaire in detail
          </h2>
          {details.map((d) => (
            <article key={d.id} aria-labelledby={`detail-${d.id}`} className="col-span-full md:col-span-4 xl:col-span-4">
              <p className="label text-accent-soft">{d.eyebrow}</p>
              <h3 id={`detail-${d.id}`} className="t-h3 display mt-4">
                {d.title[0]} <em>{d.title[1]}</em>
              </h3>
              <p className="t-body mt-4 text-muted">{d.body}</p>
              <dl className="mt-6 grid grid-cols-3 gap-4 border-t border-line pt-4">
                {d.specs.map(([k, v]) => (
                  <div key={k}>
                    <dt className="label text-muted">{k}</dt>
                    <dd className="t-small mt-1">{v}</dd>
                  </div>
                ))}
              </dl>
            </article>
          ))}
        </div>
        <Outro still />
      </section>
    );
  }

  return (
    <section ref={root} id="flight" data-theme="night" aria-labelledby="flight-title" className="relative h-[300svh] text-fg">
      <div className="sticky top-0 h-svh overflow-hidden bg-ink">
        <canvas ref={canvasRef} aria-hidden className="absolute inset-0 h-full w-full" />
        {/* A floor of shadow so the type reads over any frame. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-[1] bg-[radial-gradient(120%_85%_at_50%_42%,transparent_58%,rgb(11_9_8/0.6))]"
        />
        <div ref={dimRef} aria-hidden style={{opacity: 0}} className="pointer-events-none absolute inset-0 z-[2] bg-ink" />
        <HeroCopy ref={heroRef} />
        <h2 id="flight-title" className="sr-only">
          The Ember Solitaire in detail
        </h2>
        <Outro ref={outroRef} />
        <Explainer ref={explainRef} />
      </div>
    </section>
  );
}
