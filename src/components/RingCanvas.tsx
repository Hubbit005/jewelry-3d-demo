import {useEffect, useRef} from 'react';
import {Vector3} from 'three';
import {damp} from '../lib/math';
import {detectQuality, type Quality} from '../lib/quality';
import {onFrame} from '../lib/scroll';
import {stageState} from '../lib/stageState';
import {createShotSample, sampleShot} from '../three/cameraPath';
import {createStage} from '../three/Scene';
import {createMaterialMixer} from '../three/ring/materials';

type Props = {reduced: boolean; onReady?: () => void};

const MOBILE_OVERRIDE: Partial<Quality> = {
  tier: 'mobile',
  transmission: false,
  bloom: false,
  pave: false,
  segments: 96,
  tube: 6,
  maxDpr: 1.25,
};

/**
 * The fixed WebGL canvas behind the whole page. Reads `stageState` every
 * frame (after the flight section has written it) and only renders when
 * something visible changed.
 */
export function RingCanvas({reduced, onReady}: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const quality = detectQuality();
    if (import.meta.env.DEV && new URLSearchParams(location.search).get('q') === 'mobile') {
      Object.assign(quality, MOBILE_OVERRIDE);
    }
    const stage = createStage(canvas, quality);
    const mixer = createMaterialMixer(stage.ring.materials);
    const {camera, pivot, tilt} = stage;
    const shot = createShotSample();
    const offset = new Vector3();

    // Cursor tilt, desktop only.
    const fine = window.matchMedia('(pointer: fine)').matches && !reduced;
    const pointer = {x: 0, y: 0};
    const onPointer = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    if (fine) window.addEventListener('pointermove', onPointer, {passive: true});

    let ready = false;
    let frames = 0;
    stage.envReady.then(() => {
      ready = true;
    });

    let last = performance.now();
    let lastKey = '';
    let tiltX = 0;
    let tiltY = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!ready) return;
      const moving = mixer.step(dt);
      if (!stageState.visible && frames > 2) return;

      const {width: W, height: H} = stage.size();
      if (!W || !H) return;
      const t = reduced ? 0 : stageState.t;
      sampleShot(t, shot);

      // Back off on narrow screens so the shot keeps its subject.
      const aspect = W / H;
      const fit = aspect < 1.25 ? Math.pow(1.25 / aspect, shot.fit) : 1;
      offset.subVectors(shot.pos, shot.target).multiplyScalar(fit);

      // A slow push-in while a card is open.
      const card = stageState.card;
      const e = reduced ? 0 : card.e;
      offset.multiplyScalar(1 - 0.05 * stageState.hold * e);
      camera.position.copy(shot.target).add(offset);
      camera.up.set(0, 1, 0);
      camera.lookAt(shot.target);
      camera.fov = shot.fov * (1 - 0.04 * e);

      // Keep the ring in the part of the screen the card leaves free.
      if (e > 0.001) {
        if (card.mobile) camera.setViewOffset(W, H, 0, (card.h * e) / 2, W, H);
        else camera.setViewOffset(W, H, ((card.side === 'left' ? -1 : 1) * card.w * e) / 2, 0, W, H);
      } else if (camera.view?.enabled) {
        camera.clearViewOffset();
      }
      camera.updateProjectionMatrix();

      // The hero breathes a little; everything else is held by the timeline.
      const heroK = Math.max(0, 1 - t * 4);
      const sway = reduced ? 0 : Math.sin(now / 1000 * 0.45) * 0.07 * heroK;
      pivot.rotation.y = shot.rotY + sway;

      const calm = 1 - 0.7 * e;
      tiltX = damp(tiltX, fine ? pointer.y * 0.09 * calm : 0, 3, dt);
      tiltY = damp(tiltY, fine ? pointer.x * 0.14 * calm : 0, 3, dt);
      tilt.rotation.set(tiltX, tiltY, 0);

      const key = [
        camera.position.x, camera.position.y, camera.position.z, camera.fov, pivot.rotation.y, tiltX, tiltY, e, W, H,
      ]
        .map((v) => v.toFixed(4))
        .join('|');
      if (key === lastKey && !moving && frames > 2) return;
      lastKey = key;
      stage.render();
      if (++frames === 3) {
        (window as unknown as {__ready?: boolean}).__ready = true;
        onReady?.();
      }
    };

    const off = onFrame(tick, 10);
    return () => {
      off();
      window.removeEventListener('pointermove', onPointer);
      stage.dispose();
    };
  }, [reduced, onReady]);

  return <canvas ref={ref} aria-hidden className="fixed inset-x-0 top-0 z-0 h-lvh w-full" />;
}
