import {BufferGeometry, Float32BufferAttribute, Vector3} from 'three';

/**
 * A brilliant cut built from its classic proportions: 57 facets (table,
 * 8 stars, 8 bezels, 16 upper halves; 8 pavilion mains, 16 lower halves),
 * flat-shaded so every facet catches the light on its own.
 *
 * `rx` and `rz` are the girdle radii, so an oval is the same cut stretched.
 * Heights follow a round stone of radius `min(rx, rz)`: crown ~15 % of the
 * diameter, pavilion ~43 %, table 57 %.
 */
export type GemOptions = {
  rx: number;
  rz: number;
  table?: number; // table radius as a fraction of the girdle radius
  crown?: number; // crown height as a fraction of the diameter
  pavilion?: number; // pavilion depth as a fraction of the diameter
  girdle?: number; // girdle thickness as a fraction of the diameter
};

export function brilliantGeometry({rx, rz, table = 0.57, crown = 0.15, pavilion = 0.43, girdle = 0.012}: GemOptions) {
  const r = Math.min(rx, rz);
  const d = r * 2;
  const hc = crown * d;
  const hp = pavilion * d;
  const g = (girdle * d) / 2;
  const rt = table;
  const rs = 0.79; // star points reach about half-way down the crown
  const rl = 0.8; // lower halves reach 80 % of the way to the culet

  const at = (a: number, k: number, y: number) => new Vector3(Math.sin(a) * k * rx, y, Math.cos(a) * k * rz);
  const step = Math.PI / 4;
  const half = step / 2;
  const crownY = (k: number) => g + (hc * (1 - k)) / (1 - rt);

  const T = Array.from({length: 8}, (_, k) => at(k * step, rt, g + hc));
  const S = Array.from({length: 8}, (_, k) => at(k * step + half, rs, crownY(rs * Math.cos(half))));
  const Gu = Array.from({length: 16}, (_, j) => at(j * half, 1, g));
  const Gl = Array.from({length: 16}, (_, j) => at(j * half, 1, -g));
  const L = Array.from({length: 8}, (_, k) => at(k * step + half, rl, -g - hp * (1 - rl)));
  const C = new Vector3(0, -g - hp, 0);
  const top = new Vector3(0, g + hc, 0);

  const pos: number[] = [];
  const nrm: number[] = [];
  const centre = new Vector3(0, 0, 0);
  const e1 = new Vector3();
  const e2 = new Vector3();
  const n = new Vector3();
  const mid = new Vector3();

  const tri = (a: Vector3, b: Vector3, c: Vector3) => {
    e1.subVectors(b, a);
    e2.subVectors(c, a);
    n.crossVectors(e1, e2);
    if (n.lengthSq() < 1e-12) return;
    n.normalize();
    mid.copy(a).add(b).add(c).divideScalar(3).sub(centre);
    // Convex solid around the origin: every face must point away from it.
    if (n.dot(mid) < 0) {
      [b, c] = [c, b];
      n.negate();
    }
    for (const v of [a, b, c]) {
      pos.push(v.x, v.y, v.z);
      nrm.push(n.x, n.y, n.z);
    }
  };
  const quad = (a: Vector3, b: Vector3, c: Vector3, d: Vector3) => {
    tri(a, b, c);
    tri(a, c, d);
  };

  const i8 = (k: number) => (k + 8) % 8;
  const i16 = (j: number) => (j + 16) % 16;

  for (let k = 0; k < 8; k++) {
    // Table (fan from the centre keeps it one flat plane).
    tri(top, T[k], T[i8(k + 1)]);
    // Star facet between two table corners.
    tri(T[k], T[i8(k + 1)], S[k]);
    // Bezel (kite): table corner, star either side, girdle below.
    quad(T[k], S[k], Gu[i16(2 * k)], S[i8(k - 1)]);
    // Upper girdle halves.
    tri(S[k], Gu[i16(2 * k)], Gu[i16(2 * k + 1)]);
    tri(S[k], Gu[i16(2 * k + 1)], Gu[i16(2 * k + 2)]);
    // Pavilion main (kite from the culet up to a girdle point).
    quad(C, L[i8(k - 1)], Gl[i16(2 * k)], L[k]);
    // Lower girdle halves.
    tri(L[k], Gl[i16(2 * k)], Gl[i16(2 * k + 1)]);
    tri(L[k], Gl[i16(2 * k + 1)], Gl[i16(2 * k + 2)]);
  }
  // Girdle band.
  for (let j = 0; j < 16; j++) quad(Gu[j], Gu[i16(j + 1)], Gl[i16(j + 1)], Gl[j]);

  const geo = new BufferGeometry();
  geo.setAttribute('position', new Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new Float32BufferAttribute(nrm, 3));
  geo.computeBoundingSphere();
  return {geometry: geo, crownHeight: g + hc, pavilionDepth: g + hp};
}
