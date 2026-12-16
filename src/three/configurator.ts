import {Color, Matrix3, Vector3} from 'three';
import {clamp, damp, lerp, smoothstep} from '../lib/math';
import type {Quality} from '../lib/quality';
import {createStage} from './Scene';
import {createMaterialMixer, type MetalId, type StoneId} from './ring/materials';

/**
 * The configurator's own stage: the same ring and materials as before, a
 * turntable you can drag, and a second view that looks through the band onto
 * the engraving. Renders only while `active` (the section is on screen).
 */

type View = {pos: Vector3; target: Vector3; fov: number};
const VIEWS: Record<'ring' | 'inside', View> = {
  // Three-quarters from above, the table catching the softboxes.
  // The distance is worked out per frame from the space the panel leaves free.
  ring: {pos: new Vector3(0, 2.0, 6.6), target: new Vector3(0, 0.12, 0), fov: 28},
  // Through the ring onto the inside of the shank.
  inside: {pos: new Vector3(0.12, 0.62, 2.5), target: new Vector3(0, -0.72, 0), fov: 30},
};

export type Configurator = ReturnType<typeof createConfigurator>;

// three.js's ACES Filmic fit (tonemapping_pars_fragment), run backwards, so the
// background can be set to whatever the page ground is once tone-mapped.
const ACES_IN = new Matrix3().set(0.59719, 0.35458, 0.04823, 0.076, 0.90834, 0.01566, 0.0284, 0.13383, 0.83777);
const ACES_OUT = new Matrix3().set(1.60475, -0.53108, -0.07367, -0.10208, 1.10813, -0.00605, -0.00327, -0.07276, 1.07602);
const ACES_IN_INV = ACES_IN.clone().invert();
const ACES_OUT_INV = ACES_OUT.clone().invert();
const rrtInverse = (y: number) => {
  const A = 1 - 0.983729 * y;
  const B = 0.0245786 - 0.432951 * y;
  const C = -(0.000090537 + 0.238081 * y);
  return A <= 1e-5 ? 1e3 : (-B + Math.sqrt(Math.max(0, B * B - 4 * A * C))) / (2 * A);
};
const tmp = new Vector3();
/** Linear colour that ACES maps onto `display` (also linear) at `exposure`. */
function untonemap(display: Color, exposure: number, out: Color) {
  tmp.set(display.r, display.g, display.b).applyMatrix3(ACES_OUT_INV);
  tmp.set(rrtInverse(tmp.x), rrtInverse(tmp.y), rrtInverse(tmp.z)).applyMatrix3(ACES_IN_INV);
  const k = 0.6 / exposure;
  return out.setRGB(Math.max(0, tmp.x * k), Math.max(0, tmp.y * k), Math.max(0, tmp.z * k));
}

export function createConfigurator(canvas: HTMLCanvasElement, quality: Quality, opts: {reduced: boolean; onReady?: () => void}) {
  const stage = createStage(canvas, quality);
  const mixer = createMaterialMixer(stage.ring.materials);
  const {camera, pivot, tilt, scene} = stage;

  let active = false;
  let ready = false;
  let rendered = 0;
  stage.envReady.then(() => (ready = true));

  // Turntable
  let rotY = -0.62;
  let velocity = 0;
  let tiltX = 0;
  let dragging = false;
  let lastInput = -1e9;
  let lastX = 0;
  let lastY = 0;
  let pointerId = -1;

  // View blend: 0 ring, 1 inside
  let view = 0;
  let viewTo = 0;

  // Panel on the right (desktop) or below: shift the ring off-centre.
  let offsetX = 0;

  // Background matches the page ground.
  const bg = new Color('#0b0908');
  const bgTo = new Color('#0b0908');
  // With bloom, the composer tone-maps the background too: feed it the colour that comes out right.
  const sceneBg = new Color();
  scene.background = quality.bloom ? sceneBg : bg;
  let exposure = stage.renderer.toneMappingExposure;
  let exposureTo = exposure;

  const pos = new Vector3();
  const target = new Vector3();
  const ringPos = new Vector3();
  const ringDir = VIEWS.ring.pos.clone().sub(VIEWS.ring.target).normalize();
  // The ring's silhouette in scene units (with the stone), for framing.
  const RING_H = 2.6;
  const RING_W = 2.3;

  const onDown = (e: PointerEvent) => {
    if (pointerId !== -1) return;
    pointerId = e.pointerId;
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    velocity = 0;
    canvas.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent) => {
    if (!dragging || e.pointerId !== pointerId) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    const k = 0.0085;
    rotY += dx * k;
    velocity = dx * k * 60;
    tiltX = clamp(tiltX + dy * 0.004, -0.35, 0.35);
    lastInput = performance.now();
  };
  const onUp = (e: PointerEvent) => {
    if (e.pointerId !== pointerId) return;
    dragging = false;
    pointerId = -1;
    lastInput = performance.now();
  };
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointercancel', onUp);

  let last = performance.now();
  let lastKey = '';

  const tick = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!ready || !active) return;
    const moving = mixer.step(dt);

    // Turntable: inertia after a drag, then a slow idle turn.
    if (!dragging) {
      velocity = damp(velocity, 0, 3.2, dt);
      rotY += velocity * dt;
      const idle = now - lastInput > 2200;
      if (idle && !opts.reduced && viewTo === 0) rotY += dt * 0.22;
      tiltX = damp(tiltX, 0, idle ? 1.2 : 0.4, dt);
    }
    // The inside view needs the band's bottom facing the camera: unwind to the nearest full turn.
    if (viewTo === 1) {
      const home = Math.round(rotY / (Math.PI * 2)) * Math.PI * 2;
      rotY = damp(rotY, home, 4, dt);
      tiltX = damp(tiltX, 0, 4, dt);
    }
    view = opts.reduced ? viewTo : damp(view, viewTo, 3.4, dt);
    bg.lerp(bgTo, 1 - Math.exp(-4 * dt));
    exposure = damp(exposure, exposureTo, 4, dt);
    stage.renderer.toneMappingExposure = exposure;
    if (quality.bloom) untonemap(bg, exposure, sceneBg);

    const {width: W, height: H} = stage.size();
    if (!W || !H) return;
    // Frame the ring in the part of the canvas the panel leaves free: a share
    // of its height, or of its width on narrow screens, whichever is tighter.
    const free = Math.max(0.4, (W - 2 * Math.abs(offsetX)) / H);
    const fill = W >= 1280 ? 0.56 : 0.8;
    const span = 2 * Math.tan(((VIEWS.ring.fov * Math.PI) / 180) / 2) * fill;
    const dist = Math.max(RING_H / span, RING_W / (span * free));
    ringPos.copy(ringDir).multiplyScalar(dist).add(VIEWS.ring.target);

    const k = smoothstep(clamp(view));
    pos.lerpVectors(ringPos, VIEWS.inside.pos, k);
    target.lerpVectors(VIEWS.ring.target, VIEWS.inside.target, k);
    camera.position.copy(pos);
    camera.lookAt(target);
    camera.fov = lerp(VIEWS.ring.fov, VIEWS.inside.fov, k);
    const shift = offsetX;
    // Beside the panel the ring also sits a little low, clear of the title.
    const drop = shift > 0.5 ? -0.035 * H * (1 - k) : 0;
    if (Math.abs(shift) > 0.5) camera.setViewOffset(W, H, shift, drop, W, H);
    else if (camera.view?.enabled) camera.clearViewOffset();
    camera.updateProjectionMatrix();

    pivot.rotation.y = rotY;
    tilt.rotation.set(tiltX, 0, 0);

    const key = [rotY, tiltX, view, bg.r, bg.g, exposure, W, H, shift].map((v) => v.toFixed(4)).join('|');
    if (key === lastKey && !moving && rendered > 2) return;
    lastKey = key;
    stage.render();
    if (++rendered === 2) opts.onReady?.();
  };

  return {
    tick,
    setActive(on: boolean) {
      active = on;
      last = performance.now();
    },
    setStone: (id: StoneId) => mixer.setStone(id),
    setMetal: (id: MetalId) => mixer.setMetal(id),
    setEngraving: (text: string) => {
      stage.ring.setEngraving(text);
      lastKey = '';
    },
    setView(v: 'ring' | 'inside') {
      viewTo = v === 'inside' ? 1 : 0;
      lastInput = performance.now();
    },
    /** Pixels to move the ring left (positive) so a side panel doesn't cover it. */
    setOffset(px: number) {
      offsetX = px;
    },
    /** The page ground behind the ring; a light ground also opens the exposure a little. */
    setBackground(hex: string) {
      bgTo.set(hex);
      const light = bgTo.r * 0.3 + bgTo.g * 0.59 + bgTo.b * 0.11 > 0.5;
      exposureTo = light ? 1.12 : 0.95;
    },
    /** Arrow-key nudge, for keyboard users. */
    nudge(dir: number) {
      velocity += dir * 2.4;
      lastInput = performance.now();
    },
    dispose() {
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onUp);
      stage.dispose();
    },
  };
}
