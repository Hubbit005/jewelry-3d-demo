/**
 * The day/night switch as a shader. A fullscreen WebGL quad, created only
 * for the switch: first the new theme's ground spreads from the toggle with
 * a ragged, glowing edge (gold light for day, ruby for night); the theme
 * flips underneath while the screen is covered; then the cover dissolves in
 * noise and the page shows through in its new colours.
 */

const vert = `
attribute vec2 p;
void main() { gl_Position = vec4(p, 0.0, 1.0); }
`;

const frag = `
precision highp float;
uniform vec2 uRes;
uniform vec2 uOrigin;
uniform float uP;      // 0..1 within the phase
uniform float uPhase;  // 0 cover, 1 reveal
uniform vec3 uColor;
uniform vec3 uGlow;
uniform float uTime;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.03 + 17.1; a *= 0.5; }
  return v;
}

void main() {
  vec2 frag = gl_FragCoord.xy;
  float diag = length(uRes);
  float d = distance(frag, uOrigin) / diag;
  vec2 q = frag / uRes.y;
  float n = fbm(q * 3.2 + vec2(uTime * 0.15, -uTime * 0.1));

  if (uPhase < 0.5) {
    // The cover grows past the far corner by the end of the phase.
    float r = uP * 1.18;
    float edge = r - d + (n - 0.5) * 0.16;
    float cover = smoothstep(0.0, 0.012, edge);
    // Light gathers on the moving edge and fades as it reaches the corners.
    float rim = exp(-abs(edge) * 26.0) * (1.0 - uP * 0.55);
    vec3 col = uColor + uGlow * rim * 0.9;
    gl_FragColor = vec4(min(col, vec3(1.0)), max(cover, rim * 0.85));
  } else {
    // Burn away from the toggle outward, through noise.
    float t = uP * 1.35 - 0.15;
    float field = d * 0.55 + n * 0.6;
    float keep = smoothstep(t - 0.04, t + 0.04, field);
    float ember = exp(-abs(field - t) * 60.0) * (1.0 - uP);
    vec3 col = uColor + uGlow * ember * 0.8;
    gl_FragColor = vec4(min(col, vec3(1.0)), max(keep, ember * 0.7));
  }
}
`;

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.replace(/./g, (c) => c + c) : h, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

type Opts = {origin: {x: number; y: number}; color: string; glow: string; onCovered: () => void; cover?: number; reveal?: number};

/** Runs the wipe; resolves when the page is fully revealed. Falls back to an instant switch without WebGL. */
export function runThemeWipe({origin, color, glow, onCovered, cover = 0.75, reveal = 0.9}: Opts): Promise<void> {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl', {premultipliedAlpha: false, alpha: true, antialias: false});
  if (!gl) {
    onCovered();
    return Promise.resolve();
  }
  const dpr = Math.min(1.5, window.devicePixelRatio || 1);
  const W = window.innerWidth;
  const H = window.innerHeight;
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  Object.assign(canvas.style, {position: 'fixed', inset: '0', width: '100%', height: '100%', zIndex: '65', pointerEvents: 'none'});
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);

  const sh = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, vert));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, frag));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    canvas.remove();
    onCovered();
    return Promise.resolve();
  }
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  // One quad over a cleared buffer: no blending, the shader writes straight (unpremultiplied) colour and alpha.

  const u = (n: string) => gl.getUniformLocation(prog, n);
  gl.uniform2f(u('uRes'), canvas.width, canvas.height);
  // GL's origin is bottom-left.
  gl.uniform2f(u('uOrigin'), origin.x * dpr, canvas.height - origin.y * dpr);
  gl.uniform3fv(u('uColor'), hexToRgb(color));
  gl.uniform3fv(u('uGlow'), hexToRgb(glow));
  gl.viewport(0, 0, canvas.width, canvas.height);

  const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  return new Promise((resolve) => {
    const start = performance.now();
    let phase = 0;
    let phaseStart = start;
    const frame = (now: number) => {
      const len = phase === 0 ? cover : reveal;
      const t = Math.min(1, (now - phaseStart) / 1000 / len);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(u('uP'), phase === 0 ? ease(t) : t);
      gl.uniform1f(u('uPhase'), phase);
      gl.uniform1f(u('uTime'), (now - start) / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (t >= 1) {
        if (phase === 0) {
          onCovered();
          phase = 1;
          phaseStart = now;
        } else {
          gl.getExtension('WEBGL_lose_context')?.loseContext();
          canvas.remove();
          resolve();
          return;
        }
      }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  });
}
