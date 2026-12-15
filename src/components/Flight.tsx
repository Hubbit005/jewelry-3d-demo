import {useEffect, useRef} from 'react';
import {details} from '../content';
import {FRAME_COUNT, SHOT, focalAt, frameUrl, loadFrames, type FrameSet} from '../lib/frames';
import {clamp, pinProgress, range} from '../lib/math';
import {onFrame} from '../lib/scroll';
import {stageState} from '../lib/stageState';
import {CARDS, HERO_OUT, OUTRO_IN, RAIL, REMAP, T_END, cardAmount, chapterAt, holdAmount} from '../lib/timeline';
import {ChapterRail} from './ChapterRail';
import {DetailCard} from './DetailCard';
import {HeroCopy} from './HeroCopy';
import {Outro} from './Outro';

/** Frames spread across the film that must be decoded before the preloader lifts. */
const READY_AT = 28;
const BG = '#0b0908';

type Props = {reduced: boolean; onProgress?: (loaded: number) => void};

/**
 * The pinned section: the film, three stops with cards, the pull-back and
 * the closing line. Reads its own scroll progress every frame, paints the
 * frame for the current camera time onto a canvas and writes styles straight
 * onto the DOM. Nothing goes through React state while scrolling.
 */
export function Flight({reduced, onProgress}: Props) {
  const root = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const outroRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const dimRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    if (reduced) {
      stageState.t = 0;
      stageState.card.e = 0;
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
        stageState.snap = true;
        devFrame = Math.round(REMAP(u) * SHOT);
      }
    }

    // ---- frames ---------------------------------------------------------
    let frames: (HTMLImageElement | undefined)[] = [];
    let loaded = 0;
    let dirty = true;
    let set: FrameSet | null = null;
    let cancel = () => {};
    const pickSet = () => {
      const next: FrameSet = window.innerWidth < 768 ? 'm' : 'd';
      if (next === set) return;
      cancel();
      set = next;
      frames = new Array(FRAME_COUNT);
      loaded = 0;
      // The hero frame, then every landing, so each stop is sharp first.
      const holds = [0, 1, 2, 3, 4].map((t) => Math.round(t * SHOT));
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
      const dpr = Math.min(2, window.devicePixelRatio || 1);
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

    /** Cover-fit a frame into a rect, cropping around the jewel rather than the centre. */
    const draw = (img: HTMLImageElement, rx: number, ry: number, rw: number, rh: number, fx: number, fy: number, zoom: number) => {
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;
      const s = Math.max(rw / iw, rh / ih) * zoom;
      const vw = rw / s;
      const vh = rh / s;
      const sx = clamp(fx * iw - vw / 2, 0, iw - vw);
      const sy = clamp(fy * ih - vh / 2, 0, ih - vh);
      ctx.drawImage(img, sx, sy, vw, vh, rx, ry, rw, rh);
    };
    let lastKey = '';
    let lastPlayhead = 0;
    let velocity = 0;
    let isReady = false;

    let playhead = 0;
    let last = performance.now();
    const cardE = [-1, -1, -1];
    let heroNodes: HTMLElement[] = [];
    let heroK = -1;
    let outroK = -1;
    let railState = '';

    const styleCard = (el: HTMLElement, e: number, side: 'left' | 'right', mobile: boolean) => {
      const off = (1 - e) * 100;
      el.style.transform = mobile ? `translate3d(0, ${off}%, 0)` : `translate3d(${side === 'left' ? -off : off}%, 0, 0)`;
      el.style.visibility = e < 0.002 ? 'hidden' : 'visible';
      el.style.pointerEvents = e > 0.6 ? 'auto' : 'none';
      el.querySelectorAll<HTMLElement>('[data-k]').forEach((n, i) => {
        const k = clamp((e - 0.3 - i * 0.06) / 0.45);
        n.style.opacity = String(k);
        n.style.transform = `translate3d(0, ${((1 - k) * 22).toFixed(1)}px, 0)`;
      });
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const {p: u, rect} = pinProgress(section);
      const mobile = window.innerWidth < 768;

      // The camera chases the remapped target, never slower than a quarter
      // of a shot per second, faster the further behind it is.
      const target = REMAP(u);
      if (stageState.snap) {
        playhead = target;
        stageState.snap = false;
      }
      const diff = target - playhead;
      const step = Math.max(0.25, Math.abs(diff) * 3.2) * dt;
      playhead = Math.abs(diff) <= step ? target : playhead + Math.sign(diff) * step;
      stageState.t = clamp(playhead, 0, T_END);
      stageState.u = u;
      const onScreen = rect.bottom > 0 && rect.top < window.innerHeight;
      // Playhead speed in shots per second, smoothed, for the motion trail.
      const v = Math.abs(playhead - lastPlayhead) / Math.max(dt, 1e-3);
      lastPlayhead = playhead;
      velocity += (v - velocity) * Math.min(1, dt * 10);

      // Cards
      let active = -1;
      let activeE = 0;
      CARDS.forEach((w, i) => {
        const e = cardAmount(u, w);
        if (e !== cardE[i]) {
          cardE[i] = e;
          const el = cardRefs.current[i];
          if (el) styleCard(el, e, w.side, mobile);
        }
        if (e > activeE) {
          activeE = e;
          active = i;
        }
      });
      const card = stageState.card;
      card.e = activeE;
      card.mobile = mobile;
      if (active >= 0) {
        const el = cardRefs.current[active];
        card.side = CARDS[active].side;
        card.w = el?.offsetWidth ?? 0;
        card.h = el?.offsetHeight ?? 0;
        stageState.hold = holdAmount(u, CARDS[active]);
      }

      // Hero type blurs away in a stagger.
      const hk = range(u, HERO_OUT[0], HERO_OUT[1]);
      if (hk !== heroK && heroRef.current) {
        heroK = hk;
        if (!heroNodes.length) heroNodes = Array.from(heroRef.current.querySelectorAll<HTMLElement>('[data-out]'));
        const stagger = 0.4 / Math.max(1, heroNodes.length - 1);
        heroNodes.forEach((n, i) => {
          const k = clamp((hk - i * stagger) / 0.6);
          n.style.opacity = String(1 - k);
          n.style.filter = k > 0.001 ? `blur(${(k * 14).toFixed(2)}px)` : 'none';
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

      // Chapter rail
      const chapter = chapterAt(u);
      const fill = range(u, RAIL[0] + 0.02, RAIL[1] - 0.02);
      const rs = `${chapter}|${fill.toFixed(3)}`;
      if (rs !== railState && railRef.current) {
        railState = rs;
        const rail = railRef.current;
        rail.style.opacity = chapter < 0 ? '0' : '1';
        rail.style.setProperty('--fill', fill.toFixed(4));
        rail.querySelectorAll<HTMLElement>('[data-ch]').forEach((n, i) => n.toggleAttribute('data-on', i === chapter));
      }

      // ---- paint ----------------------------------------------------------
      if (!onScreen || !W || !H) return;
      const frameIndex = clamp(Math.round(stageState.t * SHOT), 0, FRAME_COUNT - 1);
      // The hero breathes: a slow push and release while nothing else moves.
      const rest = 1 - range(stageState.t, 0, 0.12);
      const breath = mobile ? 0 : rest * (0.5 - 0.5 * Math.cos((now / 1000) * 0.32)) * 0.025;
      const key = `${frameIndex}|${active}|${activeE.toFixed(4)}|${stageState.hold.toFixed(3)}|${breath.toFixed(4)}|${W}|${H}`;
      if (!dirty && key === lastKey) return;
      const img = nearest(frameIndex);
      if (!img) return;
      lastKey = key;
      dirty = false;

      // The region the film keeps once a card is in.
      let rx = 0;
      let ry = 0;
      let rw = W;
      let rh = H;
      if (active >= 0 && activeE > 0) {
        if (mobile) rh = H - card.h * activeE;
        else {
          const cw = card.w * activeE;
          rw = W - cw;
          if (CARDS[active].side === 'left') rx = cw;
        }
        if (rw < W || rh < H) {
          ctx.fillStyle = BG;
          ctx.fillRect(0, 0, W, H);
        }
      }
      const [fx, fy] = focalAt(stageState.t);
      const push = mobile ? 0.025 : 0.06;
      const zoom = 1 + breath + (activeE > 0 ? push * activeE + 0.035 * stageState.hold * activeE : 0);
      // Portrait frames are already centred on the jewel.
      const focusX = set === 'm' ? 0.5 : fx;

      // At speed the previous frame lingers, a cheap motion trail.
      const persist = active < 0 ? clamp((velocity - 0.7) * 0.28, 0, 0.5) : 0;
      ctx.globalAlpha = 1 - persist;
      draw(img, rx, ry, rw, rh, focusX, fy, zoom);
      ctx.globalAlpha = 1;
      if (persist > 0.01) dirty = true;

      // Ready once the exact frame is on screen and a first handful has arrived.
      if (!isReady && img === frames[frameIndex] && (loaded >= Math.min(READY_AT, 6) || devFrame >= 0)) {
        isReady = true;
        (window as unknown as {__ready?: boolean}).__ready = true;
      }
    };

    const off = onFrame(tick, 0);
    const onResize = () => {
      cardE.fill(-1);
      pickSet();
    };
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
    return (
      <section id="flight" data-theme="night" aria-labelledby="flight-title" className="relative bg-bg text-fg">
        <div className="relative h-svh overflow-hidden">
          <picture>
            <source media="(max-width: 767px)" srcSet={frameUrl('m', 0)} />
            <img src={frameUrl('d', 0)} alt="" className="absolute inset-0 h-full w-full object-cover" />
          </picture>
          <HeroCopy />
        </div>
        <div className="relative z-10 mx-auto grid max-w-[1200px] gap-4 px-5 pb-10 md:grid-cols-3">
          <h2 id="flight-title" className="sr-only">
            The Ember Solitaire in detail
          </h2>
          {details.map((d, i) => (
            <DetailCard key={d.id} detail={d} side={CARDS[i].side} still />
          ))}
        </div>
        <Outro still />
      </section>
    );
  }

  return (
    <section ref={root} id="flight" data-theme="night" aria-labelledby="flight-title" className="relative h-[1000svh] text-fg max-md:h-[900svh]">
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
        {details.map((d, i) => (
          <DetailCard
            key={d.id}
            ref={(el) => {
              cardRefs.current[i] = el;
            }}
            detail={d}
            side={CARDS[i].side}
          />
        ))}
        <ChapterRail ref={railRef} />
      </div>
    </section>
  );
}
