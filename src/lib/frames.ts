import {FOCAL_STEP, FOCAL_X, FOCAL_Y, FRAME_COUNT} from './frames.gen';
import {clamp, lerp} from './math';

/**
 * The flight runs off a WebP frame sequence rather than a <video>: scrubbing
 * a video means async seeks that drop under fast scrolling, while decoded
 * frames make picking one an array index.
 *
 * Source: one continuous 6 s 4K shot (Seedance 2.5): the ring levitating
 * over the black table, turning on a fixed vertical axis, camera still.
 * Camera time t runs 0–1 across the shot (frame t × LAST). Cut by
 * scripts/frames.py into three sets:
 *   d  1920×1080, landscape screens up to 1920 device px
 *   x  2560×1440, larger or denser landscape screens
 *   m  portrait, phones and portrait tablets
 */

export {FRAME_COUNT};
export const LAST = FRAME_COUNT - 1;

export type FrameSet = 'd' | 'x' | 'm';

/** Native size of each set. The canvas never asks a frame for more than this. */
export const SET_SIZE: Record<FrameSet, [number, number]> = {d: [1920, 1080], x: [2560, 1440], m: [864, 1872]};

/**
 * The smallest set that covers the canvas at one frame pixel per device
 * pixel. Portrait screens take the portrait cut. DPR is capped at 2, as the
 * canvas is.
 */
export function pickFrameSet(): FrameSet {
  const w = window.innerWidth;
  const h = window.innerHeight;
  if (w < 768 || h > w) return 'm';
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const [dw, dh] = SET_SIZE.d;
  // Cover-fit scale the `d` set would need on this screen.
  return Math.max((w * dpr) / dw, (h * dpr) / dh) > 1.001 ? 'x' : 'd';
}

export const frameUrl = (set: FrameSet, i: number) =>
  `${import.meta.env.BASE_URL}frames/${set}/c${String(i + 1).padStart(3, '0')}.webp`;

/** Where the jewel sits in the landscape frame (0–1) at camera time t. */
export function focalAt(t: number): [number, number] {
  const f = clamp(t * LAST, 0, LAST) / FOCAL_STEP;
  const i = Math.min(FOCAL_X.length - 2, Math.floor(f));
  const k = f - i;
  return [lerp(FOCAL_X[i], FOCAL_X[i + 1], k), lerp(FOCAL_Y[i], FOCAL_Y[i + 1], k)];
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
function loadOne(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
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
    img.src = src;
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
