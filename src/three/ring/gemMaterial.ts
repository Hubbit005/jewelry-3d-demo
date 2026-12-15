import {
  BufferGeometry,
  Color,
  Matrix3,
  ShaderMaterial,
  Texture,
  Vector3,
  Vector4,
} from 'three';

/**
 * A faceted gem traced inside its own facets. The cut is convex, so the
 * exit point of any internal ray is exact: the nearest of the facet planes
 * in front of it. Each hit splits the light by Fresnel: part leaves (with
 * per-channel IOR for fire), the rest reflects and keeps travelling, dimmed
 * by the stone's body colour over the distance it covers (Beer–Lambert).
 * Light comes from the studio HDRI, sampled as an equirectangular map.
 *
 * Unlike MeshPhysicalMaterial transmission, this needs no extra render pass
 * and shows the internal reflections that make a cut stone read as a gem.
 */

export type GemQuality = {bounces: number; dispersion: boolean};

/** Unique facet planes (outward normal, offset) of a flat-shaded convex mesh, in object space. */
export function facetPlanes(geo: BufferGeometry): Vector4[] {
  const pos = geo.getAttribute('position');
  const nrm = geo.getAttribute('normal');
  const planes: Vector4[] = [];
  const n = new Vector3();
  const p = new Vector3();
  for (let i = 0; i < pos.count; i += 3) {
    n.fromBufferAttribute(nrm, i).normalize();
    p.fromBufferAttribute(pos, i);
    const w = n.dot(p);
    const dup = planes.some((q) => Math.abs(q.x - n.x) + Math.abs(q.y - n.y) + Math.abs(q.z - n.z) < 1e-4 && Math.abs(q.w - w) < 1e-4);
    if (!dup) planes.push(new Vector4(n.x, n.y, n.z, w));
  }
  return planes;
}

const vertexShader = /* glsl */ `
  varying vec3 vPos;      // object space
  varying vec3 vNormal;   // object space
  varying vec3 vCam;      // camera position in object space

  void main() {
    vPos = position;
    vNormal = normal;
    vCam = (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  #define PLANES __PLANES__
  #define BOUNCES __BOUNCES__
  #define DISPERSION __DISPERSION__

  uniform vec4 uPlanes[PLANES];
  uniform sampler2D uEnv;
  uniform mat3 uEnvRotation;
  uniform mat3 uObjToWorld;
  uniform float uEnvIntensity;
  uniform float uIor;
  uniform float uSpread;
  uniform vec3 uSigma;     // absorption per object unit (mm)
  uniform vec3 uSurface;   // tint of the light reflected off the crown

  varying vec3 vPos;
  varying vec3 vNormal;
  varying vec3 vCam;

  vec3 env(vec3 dObj) {
    vec3 d = normalize(uEnvRotation * (uObjToWorld * dObj));
    vec2 uv = vec2(atan(d.z, d.x) * 0.15915494 + 0.5, asin(clamp(d.y, -1.0, 1.0)) * 0.31830989 + 0.5);
    return texture2D(uEnv, uv).rgb * uEnvIntensity;
  }

  float fresnel(float cosI, float eta) {
    float f0 = (eta - 1.0) / (eta + 1.0);
    f0 *= f0;
    return f0 + (1.0 - f0) * pow(1.0 - cosI, 5.0);
  }

  // Nearest facet in front of an internal ray: exact for a convex cut.
  float exitT(vec3 p, vec3 d, out vec3 n) {
    float tMin = 1e5;
    n = vec3(0.0, 1.0, 0.0);
    for (int k = 0; k < PLANES; k++) {
      vec4 pl = uPlanes[k];
      float dn = dot(d, pl.xyz);
      if (dn > 1e-5) {
        float t = (pl.w - dot(p, pl.xyz)) / dn;
        if (t > 1e-4 && t < tMin) { tMin = t; n = pl.xyz; }
      }
    }
    return tMin;
  }

  void main() {
    vec3 n = normalize(vNormal);
    vec3 v = normalize(vPos - vCam);
    float cosI = clamp(dot(-v, n), 0.0, 1.0);
    float F = fresnel(cosI, uIor);

    // Off the crown.
    vec3 color = env(reflect(v, n)) * F * uSurface;

    // Into the stone.
    vec3 d = refract(v, n, 1.0 / uIor);
    vec3 p = vPos;
    vec3 through = vec3(1.0 - F);

    for (int i = 0; i < BOUNCES; i++) {
      vec3 m;
      float t = exitT(p, d, m);
      p += d * t;
      through *= exp(-uSigma * t);

      vec3 out1 = refract(d, -m, uIor);
      if (dot(out1, out1) > 0.0) {
        float Fi = fresnel(clamp(dot(d, m), 0.0, 1.0), uIor);
        #if DISPERSION
          vec3 oR = refract(d, -m, uIor - uSpread);
          vec3 oB = refract(d, -m, uIor + uSpread);
          vec3 leave = vec3(
            dot(oR, oR) > 0.0 ? env(oR).r : 0.0,
            env(out1).g,
            dot(oB, oB) > 0.0 ? env(oB).b : 0.0
          );
        #else
          vec3 leave = env(out1);
        #endif
        color += through * (1.0 - Fi) * leave;
        through *= Fi;
      }
      d = reflect(d, -m);
    }
    // Whatever is still inside after the last bounce leaves the way it faces.
    color += through * env(d) * 0.5;

    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export type GemMaterial = ShaderMaterial & {
  setBody: (attenuation: Color, distanceMm: number) => void;
  setEnvironment: (equirect: Texture, rotation: Matrix3) => void;
};

export function createGemMaterial(geo: BufferGeometry, q: GemQuality): GemMaterial {
  const planes = facetPlanes(geo);
  const mat = new ShaderMaterial({
    uniforms: {
      uPlanes: {value: planes},
      uEnv: {value: null},
      uEnvRotation: {value: new Matrix3()},
      uObjToWorld: {value: new Matrix3()},
      uEnvIntensity: {value: 1},
      uIor: {value: 2.4},
      uSpread: {value: 0.045},
      uSigma: {value: new Vector3(0.05, 1.2, 0.8)},
      uSurface: {value: new Color('#ffffff')},
    },
    vertexShader,
    fragmentShader: fragmentShader
      .replace('__PLANES__', String(planes.length))
      .replace('__BOUNCES__', String(q.bounces))
      .replace('__DISPERSION__', q.dispersion ? '1' : '0'),
    toneMapped: true,
  }) as GemMaterial;

  // The ring's world matrix only rotates and uniformly scales, so its
  // normalised upper 3×3 maps object directions to world directions.
  mat.onBeforeRender = (_r, _s, _c, _g, object) => {
    mat.uniforms.uObjToWorld.value.setFromMatrix4(object.matrixWorld);
    const e = mat.uniforms.uObjToWorld.value.elements;
    const sx = Math.hypot(e[0], e[1], e[2]) || 1;
    for (let i = 0; i < 9; i++) e[i] /= sx;
  };

  mat.setBody = (attenuation, distanceMm) => {
    const c = attenuation;
    const s = (x: number) => -Math.log(Math.max(1e-3, Math.min(1, x))) / distanceMm;
    const sigma = mat.uniforms.uSigma.value.set(s(c.r), s(c.g), s(c.b));
    // Tint the crown reflection a little towards the body colour. Not strict
    // physics, but a coloured stone photographed in a studio reads this way,
    // and it keeps grazing facets from going milky white.
    const t = [sigma.x, sigma.y, sigma.z].map((k) => Math.exp(-k * 3));
    const peak = Math.max(...t, 1e-3);
    mat.uniforms.uSurface.value.setRGB(...(t.map((x) => 1 + (x / peak - 1) * 0.45) as [number, number, number]));
  };
  mat.setEnvironment = (equirect, rotation) => {
    mat.uniforms.uEnv.value = equirect;
    mat.uniforms.uEnvRotation.value.copy(rotation);
  };
  return mat;
}
