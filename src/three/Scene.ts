import {
  ACESFilmicToneMapping,
  Color,
  Euler,
  Matrix3,
  Matrix4,
  Group,
  PerspectiveCamera,
  Scene,
  SRGBColorSpace,
  Vector2,
  WebGLRenderer,
} from 'three';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import type {Quality} from '../lib/quality';
import {loadEnvironment} from './env';
import {buildRing} from './ring/geometry';

/**
 * The renderer, camera and ring. One canvas for the whole page; whoever owns
 * the page timeline moves `camera` and `pivot` and calls `render()` from the
 * single rAF loop in lib/scroll.ts.
 */
export function createStage(canvas: HTMLCanvasElement, quality: Quality) {
  const renderer = new WebGLRenderer({canvas, antialias: quality.antialias, powerPreference: 'high-performance'});
  renderer.setPixelRatio(Math.min(quality.maxDpr, window.devicePixelRatio || 1));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;

  const scene = new Scene();
  scene.background = new Color('#0b0908');
  scene.environmentIntensity = 1;

  const camera = new PerspectiveCamera(30, 1, 0.05, 100);

  const ring = buildRing({segments: quality.segments, tube: quality.tube, pave: quality.pave, transmission: quality.transmission});
  /** Rotations driven by scroll and the cursor go on the pivot, not the ring. */
  const pivot = new Group();
  const tilt = new Group();
  pivot.add(ring.group);
  tilt.add(pivot);
  ring.group.position.sub(ring.anchors.centre);
  scene.add(tilt);

  let composer: EffectComposer | null = null;
  let bloom: UnrealBloomPass | null = null;
  if (quality.bloom) {
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    bloom = new UnrealBloomPass(new Vector2(1, 1), 0.2, 0.2, 2.8);
    composer.addPass(bloom);
    composer.addPass(new OutputPass());
  }

  const envRotation = new Euler(0.35, -0.6, 0);
  const envReady = loadEnvironment(renderer).then(({env, equirect}) => {
    scene.environment = env;
    // Turn the octaboxes so they rake across the stone from above-left.
    scene.environmentRotation.copy(envRotation);
    const rot = new Matrix3().setFromMatrix4(new Matrix4().makeRotationFromEuler(envRotation).invert());
    ring.materials.stone.setEnvironment(equirect, rot);
  });

  let width = 0;
  let height = 0;
  const resize = () => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    composer?.setSize(width, height);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  const render = () => {
    if (!width) return;
    if (composer) composer.render();
    else renderer.render(scene, camera);
  };

  const dispose = () => {
    ro.disconnect();
    ring.dispose();
    composer?.dispose();
    renderer.dispose();
  };

  return {renderer, scene, camera, ring, pivot, tilt, envReady, render, resize, dispose, size: () => ({width, height})};
}

export type Stage = ReturnType<typeof createStage>;
