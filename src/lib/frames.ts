import {FOCAL, FRAME_COUNT, RING, TURN} from './frames.gen';
import {clamp} from './math';

/**
 * The flight runs off a WebP frame sequence rather than a <video>: scrubbing
 * a video means async seeks that drop under fast scrolling, while decoded
 * frames make picking one an array index.
 *
 * Source: the first 3.2 s of one continuous 4K shot (Seedance 2.5): the ring
 * levitating over the black table and turning on a vertical axis. After
 * that the band settles onto the table, so the page never shows it.
 * scripts/frames.py stabilises the frames (the ring keeps its size, place
 * and gap above the table in every one) and cuts three sets:
 *   d  1920×1080, landscape screens up to 1920 device px
 *   x  2560×1440, larger or denser landscape screens
 *   m  portrait, phones and portrait tablets
 * Film time t runs 0–1 across the frames (frame t × LAST).
 */

export {FOCAL, FRAME_COUNT, RING, TURN};
export const LAST = FRAME_COUNT - 1;

export type FrameSet = 'd' | 'x' | 'm';

/** Native size of each set. The canvas never asks a frame for more than this. */
export const SET_SIZE: Record<FrameSet, [number, number]> = {d: [1920, 1080], x: [2560, 1440], m: [864, 1872]};

/**
 * Most of the screen the ring may take: height, width. Past that the frame is
 * drawn smaller. Portrait screens keep the lower third free for the explainer.
 */
const RING_ROOM: [number, number] = [0.55, 0.78];
const RING_ROOM_PORTRAIT = 0.42;

/** Width of the portrait cut as a share of the landscape frame (see scripts/frames.py). */
const PORTRAIT_SHARE = (SET_SIZE.m[0] / SET_SIZE.m[1]) * (SET_SIZE.d[1] / SET_SIZE.d[0]);

/** Centre of the ring in a set's frames, 0–1. The portrait cut is centred on it. */
export const focalOf = (set: FrameSet): [number, number] => (set === 'm' ? [0.5, FOCAL[1]] : FOCAL);

export type Fit = {s: number; dx: number; dy: number; dw: number; dh: number; covers: boolean};

/**
 * Where a frame of `set` lands on a W × H screen: the ring's centre on the
 * screen's centre, always. The frame grows past cover-fit as far as that
 * takes to keep its edges off screen; on a narrow screen it shrinks instead,
 * so the ring never takes more than RING_ROOM, and its edges fade out.
 */
export function fitFrame(set: FrameSet, W: number, H: number): Fit {
  const [iw, ih] = SET_SIZE[set];
  const [fx, fy] = focalOf(set);
  const cover = Math.max(W / (2 * Math.min(fx, 1 - fx) * iw), H / (2 * Math.min(fy, 1 - fy) * ih));
  const roomH = H > W ? RING_ROOM_PORTRAIT : RING_ROOM[0];
  const s = Math.min(cover, (H * roomH) / (RING[0] * ih), (W * RING_ROOM[1]) / (RING[1] * ih));
  const dw = iw * s;
  const dh = ih * s;
  return {s, dw, dh, dx: W / 2 - fx * dw, dy: H / 2 - fy * dh, covers: s >= cover - 1e-6};
}

/**
 * A point given as a share of the landscape frame, on screen. The same
 * numbers draw() uses, so a pointer aimed here lands on the detail at any size.
 */
export function pointOnScreen(set: FrameSet, fit: Fit, [x, y]: readonly [number, number]): [number, number] {
  const fx = set === 'm' ? (x - (FOCAL[0] - PORTRAIT_SHARE / 2)) / PORTRAIT_SHARE : x;
  return [fit.dx + fx * fit.dw, fit.dy + y * fit.dh];
}

/** Device pixel ratio the canvas draws at: 1.5 at most on a desktop, 1.25 on a phone. */
export const canvasDpr = () => Math.min(window.innerWidth < 768 ? 1.25 : 1.5, window.devicePixelRatio || 1);

/**
 * The smallest set that covers the screen at one frame pixel per device
 * pixel, once the frame is scaled to keep the ring centred. Portrait screens
 * take the portrait cut.
 */
export function pickFrameSet(): FrameSet {
  const w = window.innerWidth;
  const h = window.innerHeight;
  if (w < 768 || h > w) return 'm';
  return fitFrame('d', w, h).s * canvasDpr() > 1.001 ? 'x' : 'd';
}

export const frameUrl = (set: FrameSet, i: number) =>
  `${import.meta.env.BASE_URL}frames/${set}/c${String(i + 1).padStart(3, '0')}.webp`;

/**
 * Film time at which the ring has turned a share `a` (0–1) of its turn.
 * The film turns slowly at first and faster later; stepping through the
 * turn rather than through time keeps the rotation even under the scroll.
 */
export function timeAtTurn(a: number): number {
  const x = clamp(a, 0, 1);
  let i = 0;
  while (i < LAST - 1 && TURN[i + 1] < x) i++;
  const span = TURN[i + 1] - TURN[i];
  return (i + (span > 0 ? clamp((x - TURN[i]) / span) : 0)) / LAST;
}

/** Priority frames first, then every 32nd, every 16th… so a fast scroller always has a neighbour. */
function loadOrder(count: number, priority: number[]): number[] {
  const seen = new Set<number>();
  const order: number[] = [];
  const push = (i: number) => {
    if (i < 0 || i >= count || seen.has(i)) return;
    seen.add(i);
    order.push(i);
  };
  priority.forEach(push);
  for (let stride = 32; stride >= 1; stride /= 2) for (let i = 0; i < count; i += stride) push(i);
  push(count - 1);
  return order;
}

/**
 * Resolves once the frame has loaded and, where the browser allows, decoded.
 * decode() can stay pending for large images under memory pressure, which
 * would stall a loader worker for good; it gets 1.5 s, then the frame is
 * used as it is (it decodes on first paint instead).
 */
/** The compressed file behind each loaded frame, for decoding off the main thread. */
export const blobOf = new WeakMap<HTMLImageElement, Blob>();

async function loadOne(src: string): Promise<HTMLImageElement> {
  const res = await fetch(src);
  if (!res.ok) throw new Error(`Failed to load ${src}`);
  const blob = await res.blob();
  return new Promise((resolve, reject) => {
    const img = new Image();
    blobOf.set(img, blob);
    img.decoding = 'async';
    img.onerror = () => reject(new Error(`Failed to load ${src}`));
    img.onload = () => {
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        resolve(img);
      };
      img.decode().then(finish, finish);
      window.setTimeout(finish, 1500);
    };
    img.src = URL.createObjectURL(blob);
  });
}

/** Streams a set coarse-to-fine, six requests at a time. Returns a cancel function. */
export function loadFrames(set: FrameSet, priority: number[], onLoad: (index: number, img: HTMLImageElement) => void) {
  const queue = loadOrder(FRAME_COUNT, priority);
  let cancelled = false;

  const worker = async () => {
    while (!cancelled && queue.length) {
      const i = queue.shift()!;
      try {
        const img = await loadOne(frameUrl(set, i));
        if (!cancelled) onLoad(i, img);
      } catch {
        // A missing frame just means its neighbour gets painted instead.
      }
    }
  };

  // The first frame alone, so it paints before anything competes with it.
  const first = queue.shift()!;
  loadOne(frameUrl(set, first))
    .then((img) => !cancelled && onLoad(first, img))
    .catch(() => {})
    .finally(() => {
      for (let k = 0; k < 6; k++) void worker();
    });

  return () => {
    cancelled = true;
  };
}
