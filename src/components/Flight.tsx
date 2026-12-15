import {useEffect, useRef} from 'react';
import {details} from '../content';
import {clamp, pinProgress, range} from '../lib/math';
import {onFrame} from '../lib/scroll';
import {stageState} from '../lib/stageState';
import {CARDS, HERO_OUT, OUTRO_IN, RAIL, REMAP, T_END, cardAmount, chapterAt, holdAmount} from '../lib/timeline';
import {ChapterRail} from './ChapterRail';
import {DetailCard} from './DetailCard';
import {HeroCopy} from './HeroCopy';
import {Outro} from './Outro';

/**
 * The pinned section: hero, three stops with cards, the pull-back and the
 * closing line. Reads its own scroll progress every frame, writes styles
 * straight onto the DOM and the camera time into `stageState` for the ring.
 */
export function Flight({reduced}: {reduced: boolean}) {
  const root = useRef<HTMLElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const outroRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const dimRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    if (reduced) {
      stageState.t = 0;
      stageState.card.e = 0;
      stageState.visible = true;
      return;
    }
    const section = root.current!;

    // Dev only: `?u=0.3` opens the page at that point of the flight, for screenshots.
    if (import.meta.env.DEV) {
      const u = Number(new URLSearchParams(location.search).get('u'));
      if (u > 0) {
        const span = section.offsetHeight - window.innerHeight;
        window.scrollTo({top: section.offsetTop + u * span, behavior: 'instant'});
        stageState.snap = true;
      }
    }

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
      // Past the pin, the next opaque section slides over the canvas.
      stageState.visible = rect.bottom > 0;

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
    };

    const off = onFrame(tick, 0);
    const onResize = () => cardE.fill(-1);
    window.addEventListener('resize', onResize);
    return () => {
      off();
      window.removeEventListener('resize', onResize);
    };
  }, [reduced]);

  if (reduced) {
    return (
      <section id="flight" aria-labelledby="flight-title" className="relative">
        <div className="relative h-svh">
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
    <section ref={root} id="flight" aria-labelledby="flight-title" className="relative h-[1000svh] max-md:h-[900svh]">
      <div className="sticky top-0 h-svh overflow-hidden">
        <h2 id="flight-title" className="sr-only">
          The Ember Solitaire in detail
        </h2>
        {/* A floor of shadow so the type reads over any frame. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-[1] bg-[radial-gradient(120%_85%_at_50%_42%,transparent_58%,rgb(11_9_8/0.6))]"
        />
        <div ref={dimRef} aria-hidden style={{opacity: 0}} className="pointer-events-none absolute inset-0 z-[2] bg-ink" />
        <HeroCopy ref={heroRef} />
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
