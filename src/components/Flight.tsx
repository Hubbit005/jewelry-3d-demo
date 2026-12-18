import {useEffect, useRef} from 'react';
import {details} from '../content';
import {FRAME_COUNT, LAST, RING, canvasDpr, fitFrame, pointOnScreen, frameUrl, loadFrames, pickFrameSet, type FrameSet} from '../lib/frames';
import {clamp, pinProgress, range} from '../lib/math';
import {onFrame} from '../lib/scroll';
import {createStations} from '../lib/stations';
import {HERO_OUT, OUTRO_IN, REMAP, STATION_COUNT, STATION_FRAMES, STOP_FRAMES, T_END} from '../lib/timeline';
import {HeroCopy} from './HeroCopy';
import {Outro} from './Outro';
import {Explainer, createExplainer} from './Explainer';

/** Frames spread across the film that must be decoded before the preloader lifts. */
const READY_AT = 28;
const BG = '#0b0908';
const BG_CLEAR = 'rgba(11, 9, 8, 0)';

type Props = {reduced: boolean; onProgress?: (loaded: number) => void};

/**
 * The pinned section: the ring turning over the table, three stops with
 * cards, the closing line. Reads its own scroll progress every frame, paints
 * the film frame for the current time onto a canvas and writes styles
 * straight onto the DOM. Nothing goes through React state while scrolling.
 * Each paint is one whole frame of the film: no blending between frames and
 * no enlarging past the frame's own pixels.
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
    let snap = false;
    if (import.meta.env.DEV) {
      const u = Number(new URLSearchParams(location.search).get('u'));
      if (u > 0) {
        const span = section.offsetHeight - window.innerHeight;
        window.scrollTo({top: section.offsetTop + u * span, behavior: 'instant'});
        snap = true;
        devFrame = Math.round(REMAP(u) * LAST);
      }
    }

    // ---- frames ---------------------------------------------------------
    let frames: (HTMLImageElement | undefined)[] = [];
    let loaded = 0;
    let dirty = true;
    let set: FrameSet | null = null;
    let cancel = () => {};
    const pickSet = () => {
      const next = pickFrameSet();
      if (next === set) return;
      cancel();
      set = next;
      frames = new Array(FRAME_COUNT);
      loaded = 0;
      // The hero frame, then every stop and the last frame, so each is there first.
      const holds = [0, ...STOP_FRAMES, LAST];
      if (devFrame >= 0) holds.unshift(devFrame);
      cancel = loadFrames(set, holds, (i, img) => {
        frames[i] = img;
        loaded++;
        if (loaded <= READY_AT + 1) onProgress?.(Math.min(1, loaded / READY_AT));
        dirty = true;
      });
    };
    pickSet();
    // Never hold the page hostage on a slow connection.
    const giveUp = window.setTimeout(() => onProgress?.(1), 6000);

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

    /** Paints a frame over the whole canvas, the ring on the centre. */
    const draw = (img: HTMLImageElement) => {
      const f = fitFrame(set!, W, H);
      const {dx, dy, dw, dh} = f;
      if (!f.covers) {
        ctx.fillStyle = BG;
        ctx.fillRect(0, 0, W, H);
      }
      ctx.drawImage(img, dx, dy, dw, dh);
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

    let playhead = 0;
    let last = performance.now();
    let heroNodes: HTMLElement[] = [];
    let heroK = -1;
    let outroK = -1;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const {p: u, rect} = pinProgress(section);

      // The turn chases the remapped target, never slower than 6 % of the
      // shot per second, faster the further behind it is.
      const target = REMAP(u);
      if (snap) {
        playhead = target;
        snap = false;
      }
      const diff = target - playhead;
      const step = Math.max(0.06, Math.abs(diff) * 3.2) * dt;
      playhead = Math.abs(diff) <= step ? target : playhead + Math.sign(diff) * step;
      const t = clamp(playhead, 0, T_END);
      const onScreen = rect.bottom > 0 && rect.top < window.innerHeight;

      // Hero type blurs away in a stagger. The blur filter comes off as soon
      // as a line is fully in or fully out, so no layer keeps paying for it.
      const hk = range(u, HERO_OUT[0], HERO_OUT[1]);
      if (hk !== heroK && heroRef.current) {
        heroK = hk;
        if (!heroNodes.length) heroNodes = Array.from(heroRef.current.querySelectorAll<HTMLElement>('[data-out]'));
        const stagger = 0.4 / Math.max(1, heroNodes.length - 1);
        heroNodes.forEach((n, i) => {
          const k = clamp((hk - i * stagger) / 0.6);
          n.style.opacity = String(1 - k);
          const moving = k > 0.001 && k < 0.999;
          n.style.filter = moving ? `blur(${(k * 14).toFixed(2)}px)` : 'none';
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

      // ---- paint ----------------------------------------------------------
      if (!onScreen || !W || !H) return;
      const frameIndex = clamp(Math.round(t * LAST), 0, FRAME_COUNT - 1);
      const key = `${frameIndex}|${W}|${H}`;
      if (!dirty && key === lastKey) return;
      const img = nearest(frameIndex);
      if (!img) return;
      lastKey = key;
      dirty = false;

      draw(img);

      // Ready once the exact frame is on screen and a first handful has arrived.
      if (!isReady && img === frames[frameIndex] && (loaded >= Math.min(READY_AT, 6) || devFrame >= 0)) {
        isReady = true;
        (window as unknown as {__ready?: boolean}).__ready = true;
      }
    };

    const off = onFrame(tick, 0);

    // ---- stations ---------------------------------------------------------
    /** Resolves once every frame of the ride from station a to b is in, or after 1.5 s. */
    const prepare = (a: number, b: number) =>
      new Promise<void>((resolve) => {
        const lo = Math.min(STATION_FRAMES[a], STATION_FRAMES[b]);
        const hi = Math.max(STATION_FRAMES[a], STATION_FRAMES[b]);
        const t0 = performance.now();
        const check = () => {
          let ok = true;
          for (let i = lo; i <= hi && ok; i++) ok = Boolean(frames[i]);
          if (ok || performance.now() - t0 > 1500) resolve();
          else window.setTimeout(check, 50);
        };
        check();
      });
    const explainer = createExplainer(explainRef.current!);
    /** The detail of station `s` on screen, and the ring's left and right edge. */
    const target = (s: number) => {
      const f = fitFrame(set!, W, H);
      const half = (RING[1] * f.dh) / 2;
      return [pointOnScreen(set!, f, details[s - 1].point), [W / 2 - half, W / 2 + half]] as [[number, number], [number, number]];
    };
    let open = -1;
    const offStations = createStations({
      section,
      count: STATION_COUNT,
      leave: () => {
        open = -1;
        return explainer.hide();
      },
      arrive: (s) => {
        if (s < 1 || s > details.length || !W) return;
        open = s;
        explainer.show(s - 1, ...target(s));
      },
      prepare,
    });
    const reflow = () => requestAnimationFrame(() => open > 0 && explainer.place(open - 1, ...target(open)));
    window.addEventListener('resize', reflow);
    const onResize = () => pickSet();
    window.addEventListener('resize', onResize);
    return () => {
      off();
      offStations();
      window.removeEventListener('resize', reflow);
      cancel();
      ro.disconnect();
      window.clearTimeout(giveUp);
      window.removeEventListener('resize', onResize);
    };
  }, [reduced, onProgress]);

  if (reduced) {
    return (
      <section id="flight" data-theme="night" aria-labelledby="flight-title" className="relative bg-bg text-fg">
        <div className="relative h-svh overflow-hidden">
          <picture>
            <source media="(max-width: 767px), (orientation: portrait)" srcSet={frameUrl('m', 0)} />
            <source media="(min-width: 1921px), (min-height: 1081px), (min-resolution: 1.01dppx)" srcSet={frameUrl('x', 0)} />
            <img src={frameUrl('d', 0)} alt="" className="absolute inset-0 h-full w-full object-cover" />
          </picture>
          <HeroCopy />
        </div>
        <div className="relative z-10 mx-auto grid max-w-[1200px] gap-4 px-5 pb-10 md:grid-cols-3">
          <h2 id="flight-title" className="sr-only">
            The Ember Solitaire in detail
          </h2>
          {details.map((d) => (
            <article key={d.id} aria-labelledby={`detail-${d.id}`} className="py-6">
              <p className="label text-muted">{d.eyebrow}</p>
              <h3 id={`detail-${d.id}`} className="display mt-2 text-[40px]">
                {d.title[0]} <em>{d.title[1]}</em>
              </h3>
              <p className="mt-3 text-muted">{d.body}</p>
            </article>
          ))}
        </div>
        <Outro still />
      </section>
    );
  }

  return (
    <section ref={root} id="flight" data-theme="night" aria-labelledby="flight-title" className="relative h-[500svh] text-fg">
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
