import {Vector3} from 'three';

/**
 * Five camera shots, one per whole value of camera time `t` (lib/timeline.ts).
 * Positions and targets are joined by a Catmull-Rom spline so the flight
 * curves through the shots instead of cornering at them; the scalar channels
 * ease between neighbours. The scroll remap is flat at every shot, so the
 * camera always settles before a card opens.
 *
 * Units: scene units, 1 = 10 mm. The ring's centre is at the origin, the
 * stone's table at about y = 1.2.
 */

type Vec3 = readonly [number, number, number];

export type ShotKey = {
  pos: Vec3;
  target: Vec3;
  /** Vertical field of view in degrees. */
  fov: number;
  /** Turn of the ring around its vertical axis, radians. */
  rotY: number;
  /**
   * How strongly the shot backs off on narrow screens: the camera distance is
   * multiplied by (1.25 / aspect) ^ fit when the screen is narrower than 5:4.
   * 1 keeps a wide shot whole; close-ups use less and accept a tighter crop.
   */
  fit: number;
};

export const SHOTS: ShotKey[] = [
  // 0 · hero: the whole ring, three-quarters, from just above the stone.
  {pos: [0, 0.95, 8.2], target: [0, 0.02, 0], fov: 30, rotY: -0.62, fit: 0.6},
  // 1 · stone: from above at about 45°, the table and crown filling the frame.
  {pos: [0.72, 2.98, 2.0], target: [0, 1.1, 0], fov: 26, rotY: -0.3, fit: 0.45},
  // 2 · setting: the head in profile, claws and cathedral shoulders.
  {pos: [0.25, 1.05, 3.1], target: [0, 0.78, 0], fov: 26, rotY: 0, fit: 0.6},
  // 3 · band: through the ring onto the engraving inside the shank.
  {pos: [0.1, 0.35, 1.5], target: [0, -1.05, 0], fov: 30, rotY: 0, fit: 0.35},
  // 4 · wide: back out, the ring turned to its other side.
  {pos: [0, 0.75, 8.6], target: [0, 0.05, 0], fov: 30, rotY: 0.62, fit: 0.6},
];

export type ShotSample = {pos: Vector3; target: Vector3; fov: number; rotY: number; fit: number};

export const createShotSample = (): ShotSample => ({pos: new Vector3(), target: new Vector3(), fov: 30, rotY: 0, fit: 1});

const cr = (p0: number, p1: number, p2: number, p3: number, s: number) => {
  const s2 = s * s;
  const s3 = s2 * s;
  return 0.5 * (2 * p1 + (p2 - p0) * s + (2 * p0 - 5 * p1 + 4 * p2 - p3) * s2 + (3 * p1 - p0 - 3 * p2 + p3) * s3);
};

const ease = (s: number) => s * s * (3 - 2 * s);

/** Writes the camera shot at time `t` (0 … SHOTS.length − 1) into `out`. */
export function sampleShot(t: number, out: ShotSample): ShotSample {
  const n = SHOTS.length;
  const x = Math.min(n - 1, Math.max(0, t));
  const i = Math.min(n - 2, Math.floor(x));
  const s = x - i;
  const k0 = SHOTS[Math.max(0, i - 1)];
  const k1 = SHOTS[i];
  const k2 = SHOTS[i + 1];
  const k3 = SHOTS[Math.min(n - 1, i + 2)];
  out.pos.set(
    cr(k0.pos[0], k1.pos[0], k2.pos[0], k3.pos[0], s),
    cr(k0.pos[1], k1.pos[1], k2.pos[1], k3.pos[1], s),
    cr(k0.pos[2], k1.pos[2], k2.pos[2], k3.pos[2], s),
  );
  out.target.set(
    cr(k0.target[0], k1.target[0], k2.target[0], k3.target[0], s),
    cr(k0.target[1], k1.target[1], k2.target[1], k3.target[1], s),
    cr(k0.target[2], k1.target[2], k2.target[2], k3.target[2], s),
  );
  const e = ease(s);
  out.fov = k1.fov + (k2.fov - k1.fov) * e;
  out.rotY = k1.rotY + (k2.rotY - k1.rotY) * e;
  out.fit = k1.fit + (k2.fit - k1.fit) * e;
  return out;
}
