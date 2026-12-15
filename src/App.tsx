import {useEffect, useRef} from 'react';
import {detectQuality} from './lib/quality';
import {createStage} from './three/Scene';
import type {MetalId, StoneId} from './three/ring/materials';
import {createMaterialMixer} from './three/ring/materials';

/**
 * Stage 3 harness: the ring alone, so materials and geometry can be judged on
 * screenshots. `?shot=hero|stone|profile|band&metal=…&stone=…&q=mobile`.
 * Replaced by the page in the next stage.
 */
type Vec3 = [number, number, number];
const SHOTS: Record<string, {pos: Vec3; target: Vec3; fov: number; rotY: number}> = {
  hero: {pos: [0, 0.95, 8.2], target: [0, 0.02, 0], fov: 30, rotY: -0.62},
  stone: {pos: [0.55, 2.55, 1.55], target: [0, 1.12, 0], fov: 26, rotY: -0.3},
  profile: {pos: [0.25, 1.05, 3.1], target: [0, 0.78, 0], fov: 26, rotY: 0},
  band: {pos: [0.1, 0.35, 1.5], target: [0, -1.05, 0], fov: 30, rotY: 0},
};

export default function App() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const quality = detectQuality();
    if (params.get('q') === 'mobile') Object.assign(quality, {tier: 'mobile', transmission: false, bloom: false, pave: false, segments: 96, tube: 6, maxDpr: 1.25});
    const stage = createStage(ref.current!, quality);
    const shot = SHOTS[params.get('shot') ?? 'hero'] ?? SHOTS.hero;
    stage.camera.position.set(...shot.pos);
    stage.camera.fov = shot.fov;
    stage.camera.updateProjectionMatrix();
    stage.camera.lookAt(...shot.target);
    stage.pivot.rotation.y = shot.rotY;

    const mixer = createMaterialMixer(stage.ring.materials, 0.001);
    mixer.setMetal((params.get('metal') as MetalId) ?? 'yellow');
    mixer.setStone((params.get('stone') as StoneId) ?? 'ruby');
    mixer.step(1);

    let raf = 0;
    let frames = 0;
    const loop = () => {
      stage.render();
      if (++frames > 6) (window as unknown as {__ready: boolean}).__ready = true;
      raf = requestAnimationFrame(loop);
    };
    stage.envReady.then(() => {
      raf = requestAnimationFrame(loop);
    });
    return () => {
      cancelAnimationFrame(raf);
      stage.dispose();
    };
  }, []);

  return <canvas ref={ref} className="fixed inset-0 h-full w-full" aria-hidden />;
}
