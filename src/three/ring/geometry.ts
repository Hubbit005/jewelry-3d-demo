import {
  CanvasTexture,
  CatmullRomCurve3,
  Group,
  InstancedMesh,
  LatheGeometry,
  Matrix4,
  Mesh,
  Object3D,
  Quaternion,
  SphereGeometry,
  SRGBColorSpace,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
  type BufferGeometry,
} from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {brilliantGeometry} from './gem';
import {createMaterials, type RingMaterials} from './materials';

/**
 * The Ember Solitaire, built in millimetres and scaled to scene units at the
 * end. The ring stands upright: the band lies in the XY plane around the Z
 * axis, the stone sits on top with its table facing straight up (+Y), its
 * long axis along the finger (Z).
 *
 * Proportions: inner diameter 17 mm, band 1.9 mm wide, oval stone 9 × 7 mm
 * (about 2.1 ct in ruby), four double claws, cathedral shoulders with pavé.
 */

export type RingQuality = {segments: number; tube: number; pave: boolean; transmission: boolean};

export const MM = 0.1; // scene units per millimetre

const R_IN = 8.5;
const R_OUT = 10.0;
const W = 0.95; // half the band width
const STONE_RX = 3.5;
const STONE_RZ = 4.5;
const GIRDLE_Y = 14.0;

export type Ring = {
  group: Group;
  materials: RingMaterials;
  /** Points of interest in scene units, for the camera path. */
  anchors: {centre: Vector3; stone: Vector3; claw: Vector3; engraving: Vector3};
  /** Redraws the words inside the band. */
  setEngraving: (text: string) => void;
  dispose: () => void;
};

export function buildRing(q: RingQuality): Ring {
  const {tex: engraving, setText: setEngraving} = engravingTexture();
  const gem = brilliantGeometry({rx: STONE_RX, rz: STONE_RZ});
  const materials = createMaterials({
    gem: gem.geometry,
    gemQuality: {bounces: q.transmission ? 5 : 3, dispersion: q.transmission},
    engraving,
  });
  const group = new Group();
  const geometries: BufferGeometry[] = [];
  const keep = <T extends BufferGeometry>(g: T) => {
    geometries.push(g);
    return g;
  };

  // ---- band: a soft court profile revolved around the finger axis ----------
  const outer = [
    [R_IN, -0.92],
    [R_IN + 0.12, -0.99],
    [R_IN + 0.35, -W - 0.03],
    [9.6, -W],
    [9.86, -0.6],
    [9.97, -0.22],
    [R_OUT, 0],
    [9.97, 0.22],
    [9.86, 0.6],
    [9.6, W],
    [R_IN + 0.35, W + 0.03],
    [R_IN + 0.12, 0.99],
    [R_IN, 0.92],
  ].map(([r, h]) => new Vector2(r, h));
  // Lathe starts at phi = π so the seam sits at the top, under the head.
  const bandGeo = keep(new LatheGeometry(outer, q.segments, Math.PI, Math.PI * 2));
  bandGeo.rotateX(Math.PI / 2);
  group.add(new Mesh(bandGeo, materials.band));

  // Inner surface on its own, so it can carry the engraving. With phiStart = π
  // the bottom of the ring falls at u = 0.5, the middle of the texture.
  const inner = [
    [R_IN, 0.92],
    [R_IN - 0.05, 0.5],
    [R_IN - 0.07, 0],
    [R_IN - 0.05, -0.5],
    [R_IN, -0.92],
  ].map(([r, h]) => new Vector2(r, h));
  const innerGeo = keep(new LatheGeometry(inner, q.segments, Math.PI, Math.PI * 2));
  innerGeo.rotateX(Math.PI / 2);
  group.add(new Mesh(innerGeo, materials.bandInner));

  // ---- stone ----------------------------------------------------------------
  keep(gem.geometry);
  const stone = new Mesh(gem.geometry, materials.stone);
  stone.position.set(0, GIRDLE_Y, 0);
  group.add(stone);

  // ---- head: basket rings, claws, cathedral shoulders -----------------------
  const head: BufferGeometry[] = [];
  const ellipseRing = (y: number, rx: number, rz: number, tube: number) => {
    const t = new TorusGeometry(1, tube / Math.min(rx, rz), 10, Math.max(32, q.segments / 2));
    t.rotateX(Math.PI / 2);
    t.scale(rx, 1, rz);
    t.translate(0, y, 0);
    return t;
  };
  const upperY = GIRDLE_Y - 0.95;
  const pavAt = (y: number) => 1 - (GIRDLE_Y - y) / gem.pavilionDepth; // girdle fraction at height y
  head.push(ellipseRing(upperY, STONE_RX * pavAt(upperY) + 0.32, STONE_RZ * pavAt(upperY) + 0.32, 0.24));
  const basketY = 11.35;
  const basketRX = 2.1;
  const basketRZ = 2.7;
  head.push(ellipseRing(basketY, basketRX, basketRZ, 0.3));

  const clawR = 0.25;
  const onEllipse = (a: number, k: number, y: number, rx = STONE_RX, rz = STONE_RZ) =>
    new Vector3(Math.sin(a) * rx * k, y, Math.cos(a) * rz * k);
  const deg = Math.PI / 180;
  const clawAngles = [35, 145, 215, 325].flatMap((c) => [c - 6.5, c + 6.5]).map((a) => a * deg);
  for (const a of clawAngles) {
    const path = new CatmullRomCurve3([
      onEllipse(a, 1, basketY, basketRX, basketRZ),
      onEllipse(a, 0.86, GIRDLE_Y - 1.6),
      onEllipse(a, 1.07, GIRDLE_Y - 0.1),
      onEllipse(a, 1.06, GIRDLE_Y + 0.34),
      // Folds over the girdle and rests on the crown, as a real claw does.
      onEllipse(a, 0.93, GIRDLE_Y + 0.62),
      onEllipse(a, 0.85, GIRDLE_Y + 0.58),
    ]);
    head.push(new TubeGeometry(path, 24, clawR, q.tube, false));
    const tip = new SphereGeometry(clawR * 1.08, q.tube + 2, q.tube);
    const end = path.getPoint(1);
    tip.translate(end.x, end.y, end.z);
    head.push(tip);
  }

  // Cathedral arches: each side of the head, front and back, rising from the band.
  for (const s of [-1, 1]) {
    for (const f of [-1, 1]) {
      // Starts buried in the band so the arch grows out of it, not beside it.
      const a0 = 36 * deg;
      const a1 = 24 * deg;
      const path = new CatmullRomCurve3([
        new Vector3(s * Math.sin(a0) * 9.2, Math.cos(a0) * 9.2, f * 0.32),
        new Vector3(s * Math.sin(a1) * 9.75, Math.cos(a1) * 9.75, f * 0.5),
        new Vector3(s * 2.9, 10.55, f * 0.85),
        new Vector3(s * basketRX * 0.98, basketY, f * 1.0),
      ]);
      head.push(new TubeGeometry(path, 32, 0.34, q.tube, false));
    }
  }
  const headGeo = keep(mergeGeometries(head.map((g) => g.toNonIndexed()), false)!);
  head.forEach((g) => g.dispose());
  group.add(new Mesh(headGeo, materials.head));

  // ---- pavé along the shoulders --------------------------------------------
  if (q.pave) {
    const small = brilliantGeometry({rx: 0.46, rz: 0.46});
    keep(small.geometry);
    const angles: number[] = [];
    // Runs about two thirds of the way down each shoulder, stones edge to edge.
    for (let i = 0; i < 11; i++) angles.push(14 + i * 5.3);
    const count = angles.length * 2;
    const pave = new InstancedMesh(small.geometry, materials.pave, count);
    const up = new Vector3(0, 1, 0);
    const dir = new Vector3();
    const qt = new Quaternion();
    const m = new Matrix4();
    const holder = new Object3D();
    let i = 0;
    for (const s of [-1, 1]) {
      for (const a of angles) {
        dir.set(s * Math.sin(a * deg), Math.cos(a * deg), 0);
        qt.setFromUnitVectors(up, dir);
        holder.position.copy(dir).multiplyScalar(R_OUT - 0.1);
        holder.quaternion.copy(qt);
        holder.updateMatrix();
        m.copy(holder.matrix);
        pave.setMatrixAt(i++, m);
      }
    }
    group.add(pave);
  }

  group.scale.setScalar(MM);

  const anchors = {
    centre: new Vector3(0, 2.6, 0).multiplyScalar(MM),
    stone: new Vector3(0, GIRDLE_Y + 0.4, 0).multiplyScalar(MM),
    claw: new Vector3(0, GIRDLE_Y - 0.6, 0).multiplyScalar(MM),
    engraving: new Vector3(0, -R_IN, 0).multiplyScalar(MM),
  };

  return {
    group,
    materials,
    anchors,
    setEngraving,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      Object.values(materials).forEach((mat) => mat.dispose());
      engraving.dispose();
    },
  };
}

/**
 * The engraving as a texture strip wrapped around the inside of the band:
 * full width = the inner circumference (~53 mm), full height = the band
 * width (~1.9 mm). Letters are drawn squeezed so they come out true once the
 * strip is stretched around the ring.
 */
function engravingTexture() {
  const w = 4096;
  const h = 160;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const pxPerMmU = w / (2 * Math.PI * (R_IN - 0.05));
  const pxPerMmV = h / 1.9;
  const font = `italic 300 ${Math.round(pxPerMmV * 0.95)}px 'Cormorant Garamond', Garamond, serif`;
  let text = 'N° 001  ·  after dark';
  const draw = () => {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.scale(pxPerMmU / pxPerMmV, 1);
    ctx.fillStyle = '#6b6b6b';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = font;
    ctx.fillText(text, 0, 2);
    ctx.restore();
  };
  draw();
  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 8;
  // Redraw once the display face is in; the first pass may use the fallback serif.
  document.fonts?.load(font).then(() => {
    draw();
    tex.needsUpdate = true;
  });
  const setText = (next: string) => {
    text = next;
    draw();
    tex.needsUpdate = true;
  };
  return {tex, setText};
}
