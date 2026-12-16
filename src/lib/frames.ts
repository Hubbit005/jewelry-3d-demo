import {FOCAL_STEP, FOCAL_X, FOCAL_Y} from './focal.gen';
import {clamp, lerp} from './math';

/**
 * The flight runs off a WebP frame sequence rather than a <video>: scrubbing
 * a video means async seeks that drop under fast scrolling, while decoded
 * frames make picking one an array index.
 *
 * Source: four 4K shots chained through the keyframes (wide → stone from
 * above → setting in profile → pavé → wide, turned), 24 fps, cut by
 * scripts/frames.py. `d` is the landscape cut at 1920×1080, `x` the same at
 * 2560×1440 for large or dense screens, `m` the portrait cut for phones.
 */

export const FRAME_COUNT = 481;
/** Frames per shot: camera time t (0–4) maps to frame t × SHOT. */
export const SHOT = (FRAME_COUNT - 1) / 4;

export type FrameSet = 'd' | 'x' | 'm';

/** Native width of each set, so the page never enlarges a frame past it. */
export const SET_WIDTH: Record<FrameSet, number> = {d: 1920, x: 2560, m: 720};

/** Phones get the portrait cut; screens past 2000 device px or DPR 1.25 the large set. */
export function pickFrameSet(): FrameSet {
  const w = window.innerWidth;
  const dpr = window.devicePixelRatio || 1;
  if (w < 768) return 'm';
  return w * dpr >= 2000 || dpr > 1.25 ? 'x' : 'd';
}

export const frameUrl = (set: FrameSet, i: number) =>
  `${import.meta.env.BASE_URL}frames/${set}/c${String(i + 1).padStart(3, '0')}.webp`;

/** Where the jewel sits in the landscape frame (0–1) at camera time t. */
export function focalAt(t: number): [number, number] {
  const f = clamp(t * SHOT, 0, FRAME_COUNT - 1) / FOCAL_STEP;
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
 * used to stall a loader worker for good; it gets 1.5 s, then the frame is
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
