import {Color, MeshPhysicalMaterial, type BufferGeometry, type Texture} from 'three';
import {createGemMaterial, type GemMaterial, type GemQuality} from './gemMaterial';

import {METAL_TONES, METALS, STONES, type MetalId, type StoneId} from './presets';

export {METAL_TONES, METALS, STONES, type MetalId, type StoneId};

/** The ring's materials, and live cross-fades between the presets in ./presets. */

export type RingMaterials = {
  band: MeshPhysicalMaterial;
  bandInner: MeshPhysicalMaterial;
  head: MeshPhysicalMaterial;
  stone: GemMaterial;
  pave: MeshPhysicalMaterial;
};

export function createMaterials(opts: {gem: BufferGeometry; gemQuality: GemQuality; engraving?: Texture}): RingMaterials {
  const metal = () =>
    new MeshPhysicalMaterial({
      color: METAL_TONES.yellow.color,
      metalness: 1,
      roughness: METAL_TONES.yellow.roughness,
      envMapIntensity: 1,
    });

  const band = metal();
  const head = metal();
  const bandInner = metal();
  if (opts.engraving) {
    // Engraved letters reflect less and sit a hair lower than the polish around them.
    bandInner.map = opts.engraving;
    bandInner.bumpMap = opts.engraving;
    bandInner.bumpScale = 1.2;
  }

  const stone = createGemMaterial(opts.gem, opts.gemQuality);
  stone.setBody(new Color(STONES.ruby.attenuation), STONES.ruby.distance);

  const pave = new MeshPhysicalMaterial({
    color: '#ffffff',
    metalness: 0,
    roughness: 0,
    ior: 2.4,
    specularIntensity: 1,
    iridescence: 0.35,
    iridescenceIOR: 1.8,
    envMapIntensity: 3,
  });

  return {band, bandInner, head, stone, pave};
}

// ---- live transitions ------------------------------------------------------

type MetalTween = {from: Color; to: Color; fromR: number; toR: number; t: number};
type StoneTween = {from: Color; to: Color; fromD: number; toD: number; t: number};

/**
 * Cross-fades materials to a new preset over `duration` seconds. Call
 * `step(dt)` from the render loop; it returns true while anything is moving.
 */
export function createMaterialMixer(m: RingMaterials, duration = 0.6) {
  const metalTweens = new Map<MeshPhysicalMaterial, MetalTween>();
  let stoneTween: StoneTween | null = null;
  const body = {color: new Color(STONES.ruby.attenuation), distance: STONES.ruby.distance};

  const setMetal = (id: MetalId) => {
    const option = METALS[id];
    const plan: [MeshPhysicalMaterial, keyof typeof METAL_TONES][] = [
      [m.band, option.band],
      [m.bandInner, option.band],
      [m.head, option.head],
    ];
    for (const [mat, tone] of plan) {
      metalTweens.set(mat, {
        from: mat.color.clone(),
        to: new Color(METAL_TONES[tone].color),
        fromR: mat.roughness,
        toR: METAL_TONES[tone].roughness,
        t: 0,
      });
    }
  };

  const setStone = (id: StoneId) => {
    const s = STONES[id];
    stoneTween = {from: body.color.clone(), to: new Color(s.attenuation), fromD: body.distance, toD: s.distance, t: 0};
  };

  const ease = (t: number) => t * t * (3 - 2 * t);

  const step = (dt: number) => {
    let moving = false;
    metalTweens.forEach((tw, mat) => {
      tw.t = Math.min(1, tw.t + dt / duration);
      const k = ease(tw.t);
      mat.color.lerpColors(tw.from, tw.to, k);
      mat.roughness = tw.fromR + (tw.toR - tw.fromR) * k;
      if (tw.t >= 1) metalTweens.delete(mat);
      else moving = true;
    });
    if (stoneTween) {
      stoneTween.t = Math.min(1, stoneTween.t + dt / duration);
      const k = ease(stoneTween.t);
      body.color.lerpColors(stoneTween.from, stoneTween.to, k);
      // Distance moves on a log scale so a clear diamond doesn't snap in.
      const a = Math.log(stoneTween.fromD);
      const b = Math.log(stoneTween.toD);
      body.distance = Math.exp(a + (b - a) * k);
      m.stone.setBody(body.color, body.distance);
      if (stoneTween.t >= 1) stoneTween = null;
      else moving = true;
    }
    return moving;
  };

  return {setMetal, setStone, step};
}
