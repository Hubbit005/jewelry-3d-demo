import {type Ref} from 'react';
import {details} from '../content';

/**
 * The pointer that names a detail while the ring turns past it: a 1 px line
 * from the detail to a plain rectangle with the copy. The rectangle stays
 * put; the arrowhead follows the detail. The flight drives it through
 * `createExplainer`; nothing here goes through React state.
 */

/** Where each rectangle sits on a wide screen: top left, right, bottom left. */
const PLACES = ['top-left', 'right', 'bottom-left'] as const;
type Place = (typeof PLACES)[number];

const BOX_WIDTH = 360;
const LINE_MS = 500;
const CLIP_MS = 400;
const TEXT_MS = 500;
const TEXT_STEP = 60;
const OUT_MS = 250;
/** Space between the arrowhead and the detail, and the arrowhead's arms. */
const GAP = 4;
const HEAD = 6;
const EASE = 'cubic-bezier(0.2, 0.7, 0.1, 1)';

export function Explainer({ref}: {ref?: Ref<HTMLDivElement>}) {
  return (
    <div ref={ref} className="pointer-events-none absolute inset-0 z-[15]" style={{opacity: 0}}>
      {/* Column probe: the explainer measures the page grid off these cells. */}
      <div data-probe aria-hidden className="page-grid invisible absolute inset-x-0 top-0 h-0">
        {Array.from({length: 12}, (_, i) => (
          <span key={i} />
        ))}
      </div>
      <svg aria-hidden className="absolute inset-0 h-full w-full overflow-visible" fill="none">
        <path data-line pathLength={1} stroke="rgb(239 232 223 / 0.5)" strokeWidth="1" />
        <path data-head stroke="rgb(239 232 223 / 0.5)" strokeWidth="1" strokeLinecap="square" />
      </svg>
      {details.map((d) => (
        <section
          key={d.id}
          data-box
          aria-labelledby={`detail-${d.id}`}
          style={{opacity: 0}}
          className="absolute top-0 left-0 border border-fg/15 bg-ink/60 p-7 text-fg backdrop-blur-[12px]"
        >
          <p data-k className="label text-accent-soft">
            {d.eyebrow}
          </p>
          <h3 data-k id={`detail-${d.id}`} className="t-h3 display mt-3">
            {d.title[0]} <em>{d.title[1]}</em>
          </h3>
          <p data-k className="t-small mt-4 text-muted">
            {d.body}
          </p>
          <dl data-k className="mt-6 grid grid-cols-3 gap-4 border-t border-fg/15 pt-4">
            {d.specs.map(([k, v]) => (
              <div key={k}>
                <dt className="label text-muted">{k}</dt>
                <dd className="t-small mt-1">{v}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  );
}

type Grid = {left: number; right: number; col: number; gap: number};

function readGrid(root: HTMLElement): Grid {
  const probe = root.querySelector<HTMLElement>('[data-probe]')!;
  const cells = probe.children;
  const count = getComputedStyle(probe).gridTemplateColumns.split(' ').length;
  const a = cells[0].getBoundingClientRect();
  const b = cells[count - 1].getBoundingClientRect();
  const second = count > 1 ? cells[1].getBoundingClientRect() : a;
  return {left: a.left, right: b.right, col: a.width, gap: second.left - a.right};
}

/** Width of the rectangle: whole columns, as close to 360 px as the grid allows, never over `room`. */
function boxWidth(g: Grid, room: number) {
  let span = Math.max(1, Math.round((BOX_WIDTH + g.gap) / (g.col + g.gap)));
  const w = (n: number) => n * g.col + (n - 1) * g.gap;
  while (span > 1 && w(span) > room) span--;
  return w(span);
}

type Point = [number, number];

export type ExplainerControl = {
  /** Draws the line, then opens the rectangle, then the copy. `point` is the detail on screen. */
  show: (i: number, point: Point, ring: Point) => void;
  /** Lays an open explainer out again after a resize, without animating. */
  place: (point: Point, ring: Point) => void;
  /** Moves the arrowhead to where the detail is now; the rectangle stays put. */
  track: (point: Point) => void;
  /** Fades everything out in 250 ms. */
  hide: () => Promise<void>;
  /** Which detail is open, or -1. */
  readonly current: number;
};

type Geo = {x: number; y: number; w: number; h: number; phone: boolean; place: Place};

/**
 * `ring` is the ring's left and right edge on screen, so a rectangle never
 * sits on it.
 */
export function createExplainer(root: HTMLElement): ExplainerControl {
  const line = root.querySelector<SVGPathElement>('[data-line]')!;
  const head = root.querySelector<SVGPathElement>('[data-head]')!;
  const boxes = Array.from(root.querySelectorAll<HTMLElement>('[data-box]'));
  let running: Animation[] = [];
  let fading: Animation | null = null;
  let current = -1;
  let geo: Geo | null = null;

  const stop = () => {
    running.forEach((a) => a.cancel());
    running = [];
  };

  /** Places rectangle i beside the ring, or below it on narrow and portrait screens. */
  const layoutBox = (i: number, [ringL, ringR]: Point): Geo => {
    const W = root.clientWidth;
    const H = root.clientHeight;
    const g = readGrid(root);
    const place: Place = PLACES[i];
    const box = boxes[i];
    boxes.forEach((b, k) => k !== i && (b.style.opacity = '0'));
    const span = (n: number) => n * g.col + (n - 1) * g.gap;
    const cols = Math.round((g.right - g.left + g.gap) / (g.col + g.gap));

    // Beside the ring where there is room for a readable column, else below it.
    let x = g.left;
    let w = place === 'right' ? boxWidth(g, g.right - ringR - g.gap) : boxWidth(g, ringL - g.left - g.gap);
    const phone = H > W || W < 768 || w < 260;
    if (phone) {
      // Phones: the full grid. Wider screens: the middle columns.
      const n = W < 768 ? cols : Math.min(cols, 6);
      w = span(n);
      x = g.left + ((cols - n) / 2) * (g.col + g.gap);
    } else if (place === 'right') {
      x = g.right - w;
    }
    box.style.width = `${w}px`;
    const h = box.offsetHeight;
    const nav = 96;
    const y = phone
      ? H - h - Math.min(g.left, 64)
      : place === 'top-left'
        ? nav
        : place === 'bottom-left'
          ? H - h - 64
          : Math.round(Math.min(H - h - 64, Math.max(nav, (H - h) / 2)));
    box.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    return {x, y, w, h, phone, place};
  };

  /** The line from the detail out to the rectangle: a diagonal, then a level run. */
  const drawLine = ({x, y, w, h, phone, place}: Geo, [px, py]: Point) => {
    const pts: Point[] = [];
    if (phone) {
      pts.push([px, py + GAP], [px, y]);
    } else {
      const ex = place === 'right' ? x : x + w;
      const ey = Math.min(y + h - 28, Math.max(y + 28, py));
      const dir = ex < px ? -1 : 1;
      const run = Math.abs(ey - py);
      const kx = px + dir * run;
      const tip: Point = [px + dir * GAP, py];
      if (run < 1 || (dir < 0 ? kx <= ex : kx >= ex)) pts.push(tip, [ex, ey]);
      else pts.push([px + dir * GAP * Math.SQRT1_2, py + Math.sign(ey - py) * GAP * Math.SQRT1_2], [kx, ey], [ex, ey]);
    }
    line.setAttribute('d', `M${pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('L')}`);
    // Open arrowhead at the detail, pointing at it.
    const [ax, ay] = pts[0];
    const [bx, by] = pts[1];
    const len = Math.hypot(bx - ax, by - ay) || 1;
    const ux = (bx - ax) / len;
    const uy = (by - ay) / len;
    const arm = (s: number) => {
      const c = Math.cos(0.6);
      const sn = Math.sin(0.6) * s;
      return [ax + HEAD * (ux * c - uy * sn), ay + HEAD * (uy * c + ux * sn)];
    };
    const [l1, l2] = arm(1);
    const [r1, r2] = arm(-1);
    head.setAttribute('d', `M${l1.toFixed(1)},${l2.toFixed(1)}L${ax.toFixed(1)},${ay.toFixed(1)}L${r1.toFixed(1)},${r2.toFixed(1)}`);
  };

  return {
    get current() {
      return current;
    },
    show(i, point, ring) {
      stop();
      fading?.cancel();
      fading = null;
      current = i;
      root.style.opacity = '1';
      geo = layoutBox(i, ring);
      drawLine(geo, point);
      const box = boxes[i];
      const from = geo.phone ? 'inset(0 0 100% 0)' : geo.place === 'right' ? 'inset(0 100% 0 0)' : 'inset(0 0 0 100%)';
      const texts = Array.from(box.querySelectorAll<HTMLElement>('[data-k]'));
      // pathLength is 1, so the dash runs the whole line however the arrowhead moves.
      line.style.strokeDasharray = '1';
      const opts = (delay: number, duration: number): KeyframeAnimationOptions => ({delay, duration, easing: EASE, fill: 'both'});
      running = [
        line.animate([{strokeDashoffset: 1}, {strokeDashoffset: 0}], opts(0, LINE_MS)),
        head.animate([{opacity: 0}, {opacity: 1}], opts(0, 160)),
        box.animate([{opacity: 1, clipPath: from}, {opacity: 1, clipPath: 'inset(0 0 0 0)'}], opts(LINE_MS, CLIP_MS)),
        ...texts.map((n, k) =>
          n.animate(
            [
              {opacity: 0, transform: 'translate3d(0, 12px, 0)'},
              {opacity: 1, transform: 'none'},
            ],
            opts(LINE_MS + CLIP_MS + k * TEXT_STEP, TEXT_MS),
          ),
        ),
      ];
    },
    place(point, ring) {
      if (current < 0) return;
      geo = layoutBox(current, ring);
      drawLine(geo, point);
    },
    track(point) {
      if (current >= 0 && geo) drawLine(geo, point);
    },
    hide() {
      if (current < 0) return Promise.resolve();
      current = -1;
      const out = (fading = root.animate([{opacity: 1}, {opacity: 0}], {duration: OUT_MS, easing: 'ease-out', fill: 'forwards'}));
      return out.finished.then(
        () => {
          if (fading !== out) return;
          fading = null;
          stop();
          root.style.opacity = '0';
          out.cancel();
          boxes.forEach((b) => (b.style.opacity = '0'));
        },
        () => {},
      );
    },
  };
}
