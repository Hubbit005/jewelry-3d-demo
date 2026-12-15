import {EquirectangularReflectionMapping, PMREMGenerator, type Texture, type WebGLRenderer} from 'three';
import {HDRLoader} from 'three/examples/jsm/loaders/HDRLoader.js';

/** Studio HDRI (Poly Haven, CC0) prefiltered for reflections. */
export const HDRI_URL = `${import.meta.env.BASE_URL}hdri/studio_small_09_1k.hdr`;

/**
 * Returns the PMREM (for metals via scene.environment) and the raw
 * equirectangular map (sampled directly by the gem shader, which needs sharp
 * reflections of the softboxes, not prefiltered ones).
 */
export async function loadEnvironment(renderer: WebGLRenderer, url = HDRI_URL): Promise<{env: Texture; equirect: Texture}> {
  const hdr = await new HDRLoader().loadAsync(url);
  hdr.mapping = EquirectangularReflectionMapping;
  const pmrem = new PMREMGenerator(renderer);
  const env = pmrem.fromEquirectangular(hdr).texture;
  pmrem.dispose();
  return {env, equirect: hdr};
}
