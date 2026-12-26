/**
 * Draws the fireworks scene with WebGL2, in linear HDR light:
 *  1. trails:  streaks added to a buffer that slowly fades, blue first, so tails cool to amber
 *  2. scene:   trails plus the burning heads
 *  3. bloom:   the scene blurred at six sizes; the widest one is the light falling on smoke and buildings
 *  4. smoke:   noisy puffs at quarter size
 *  5. final:   sky, stars, smoke, fire, skyline and the rippling reflection in the water
 */
import { SKYLINE, SKYLINE_H, SKYLINE_W } from './skyline';

/** x0 y0 x1 y1 | r g b size | trail head */
export const SPARK_FLOATS = 10;
/** x y radius | density seed */
export const PUFF_FLOATS = 5;

export interface View {
  /** Height of the visible sky, in metres */
  skyM: number;
  /** Part of the screen below the waterline */
  water: number;
}

export interface Renderer {
  resize(widthPx: number, heightPx: number): void;
  draw(sparks: Float32Array, sparkCount: number, puffs: Float32Array, puffCount: number, dt: number, time: number): void;
  destroy(): void;
}

const HEAD = `#version 300 es
precision highp float;
precision highp int;
`;

const SPARK_VS = `${HEAD}
layout(location=0) in vec4 aSeg;
layout(location=1) in vec4 aCol;
layout(location=2) in vec2 aAmt;
uniform vec2 uRes;
uniform float uM, uHor, uHead;
out vec2 vP;
out vec3 vCol;
void main() {
  vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  vec2 org = vec2(uRes.x * .5, uHor);
  vec2 a = org + aSeg.xy * uM, b = org + aSeg.zw * uM;
  float r = max(aCol.w * uM, .62);
  vec2 pos;
  if (uHead > .5) {
    vP = (q * 2. - 1.) * 3.2;
    pos = b + vP * r;
    vCol = aCol.rgb * aAmt.y;
  } else {
    vec2 d = b - a;
    float len = length(d);
    d = len > .001 ? d / len : vec2(1, 0);
    vP = vec2(0, (q.y * 2. - 1.) * 2.6);
    pos = mix(a, b, q.x) + vec2(-d.y, d.x) * vP.y * r * .85;
    vCol = aCol.rgb * aAmt.x;
  }
  gl_Position = vec4(pos / uRes * 2. - 1., 0, 1);
}`;

const SPARK_FS = `${HEAD}
in vec2 vP;
in vec3 vCol;
out vec4 o;
void main() { o = vec4(vCol * exp(-dot(vP, vP) * .9), 1); }`;

const FULL_VS = `${HEAD}
out vec2 vUv;
void main() {
  vUv = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(vUv * 2. - 1., 0, 1);
}`;

const COPY_FS = `${HEAD}
in vec2 vUv;
uniform sampler2D uTex;
out vec4 o;
void main() { o = vec4(texture(uTex, vUv).rgb, 1); }`;

const DOWN_FS = `${HEAD}
in vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uPx;
out vec4 o;
void main() {
  vec3 c = texture(uTex, vUv).rgb * 4.;
  c += texture(uTex, vUv + uPx).rgb + texture(uTex, vUv - uPx).rgb;
  c += texture(uTex, vUv + vec2(uPx.x, -uPx.y)).rgb + texture(uTex, vUv + vec2(-uPx.x, uPx.y)).rgb;
  o = vec4(c / 8., 1);
}`;

const UP_FS = `${HEAD}
in vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uPx;
uniform float uGain;
out vec4 o;
void main() {
  vec3 c = vec3(0);
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++)
    c += texture(uTex, vUv + vec2(x, y) * uPx).rgb * float((2 - abs(x)) * (2 - abs(y)));
  o = vec4(c / 16. * uGain, 1);
}`;

const NOISE = `
float hash(vec2 p) {
  uvec2 q = uvec2(ivec2(p) + 32768) * uvec2(1597334673u, 3812015801u);
  return float((q.x ^ q.y) * 1597334673u) / 4294967295.;
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y);
}`;

const PUFF_VS = `${HEAD}
layout(location=0) in vec3 aPos;
layout(location=1) in vec2 aAmt;
uniform vec2 uRes;
uniform float uM, uHor;
out vec2 vP;
out vec2 vAmt;
void main() {
  vP = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.;
  vAmt = aAmt;
  vec2 pos = vec2(uRes.x * .5, uHor) + (aPos.xy + vP * aPos.z) * uM;
  gl_Position = vec4(pos / uRes * 2. - 1., 0, 1);
}`;

const PUFF_FS = `${HEAD}
in vec2 vP;
in vec2 vAmt;
out vec4 o;
${NOISE}
void main() {
  vec2 p = vP * 2.4 + vAmt.y * 37.;
  float n = noise(p) * .55 + noise(p * 2.1 + 9.) * .3 + noise(p * 4.3 + 3.) * .15;
  float edge = 1. - length(vP) - (n - .5) * .9;
  o = vec4(vAmt.x * smoothstep(0., .75, edge) * (.45 + n) * step(length(vP), 1.));
}`;

const FINAL_FS = `${HEAD}
in vec2 vUv;
uniform sampler2D uScene, uBloom, uAmb, uSmoke, uSkyline;
uniform vec2 uRes, uSkySize;
uniform float uHor, uTime;
out vec4 o;
${NOISE}
vec3 sky(vec2 p, float stars) {
  vec2 uv = p / uRes;
  float h = clamp((p.y - uHor) / (uRes.y - uHor), 0., 1.);
  vec3 amb = texture(uAmb, uv).rgb;
  vec3 c = mix(vec3(.0085, .0135, .038), vec3(.0011, .0019, .0082), pow(h, .5));
  c += vec3(.03, .017, .010) * exp(-h * 9.);
  if (stars > 0.) {
    vec2 g = p / uRes.y * 80.;
    vec2 id = floor(g);
    float r = hash(id);
    vec2 at = vec2(hash(id + 71.), hash(id + 133.)) * .7 + .15;
    float tw = .7 + .3 * sin(uTime * (1. + r * 3.) + r * 90.);
    float px = 80. / uRes.y;
    c += vec3(.8, .88, 1.) * step(.72, r) * (.02 + pow(hash(id + 7.), 5.)) * .9 * tw
       * exp(-dot(g - at, g - at) / (px * px * 1.1 + .0016)) * smoothstep(.04, .4, h);
  }
  // Smoke has no light of its own: it shows the fire around it
  float s = 1. - exp(-texture(uSmoke, uv).r);
  c = mix(c, vec3(.007, .008, .014) + amb * 1.05, s * .8);
  c += amb * .07;
  c += (texture(uScene, uv).rgb + texture(uBloom, uv).rgb * .3) * (1. - s * .3);

  vec2 k = vec2((p.x - uRes.x * .5) / uSkySize.x + .5, (p.y - uHor) / uSkySize.y);
  if (k.y < 1.) {
    vec4 t = texture(uSkyline, vec2(k.x, 1. - k.y));
    vec3 wall = vec3(.0035, .0045, .011) + amb * (.05 + .13 * k.y);
    c = mix(c, wall + t.r * vec3(1., .42, .1) * (.46 - .5 * k.y), t.a);
  }
  return c;
}
void main() {
  vec2 p = vUv * uRes;
  vec3 c;
  if (p.y >= uHor) {
    c = sky(p, 1.);
  } else {
    float d = (uHor - p.y) / uHor;
    float z = 1. / (d + .07);
    vec2 w = vec2((p.x - uRes.x * .5) / uRes.y * z, z);
    float n1 = noise(vec2(w.x * 5., w.y * 5. + uTime * .9)) + .5 * noise(vec2(w.x * 11. + 5., w.y * 11. - uTime * 1.3));
    float n2 = noise(vec2(w.x * 7. + 31., w.y * 7. + uTime * 1.1)) + .5 * noise(vec2(w.x * 16., w.y * 15. - uTime * 1.7));
    vec2 off = (vec2(n1, n2) - .75) * vec2(.022, .15) * (.12 + d) * uRes.y;
    float reach = (uRes.y - uHor) / uHor;
    float y = uHor + (uHor - p.y) * reach * .82 + off.y;
    float spread = (.008 + .05 * d) * uRes.y;
    c = vec3(0);
    for (int i = 0; i < 5; i++) {
      vec2 q = vec2(p.x + off.x, y + (float(i) - 2. + hash(p + float(i)) - .5) * spread * .5);
      c += sky(vec2(q.x, max(q.y, uHor + 1.)), 0.);
    }
    c = c / 5. * mix(.62, .3, d) + vec3(.0016, .0028, .0075);
  }
  c = 1. - exp(-c * 1.5);
  c = pow(c, vec3(1. / 2.2));
  vec2 v = vUv - .5;
  c *= 1. - dot(v, v) * .3;
  o = vec4(c + (hash(gl_FragCoord.xy) - .5) / 255., 1);
}`;

/** The skyline as a texture: alpha is the building, red is lamplight in its arches. */
function drawSkyline(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = SKYLINE_W;
  c.height = SKYLINE_H;
  const g = c.getContext('2d')!;
  g.fillStyle = '#000';
  g.fill(new Path2D(SKYLINE.solid));
  const lamp = g.createLinearGradient(0, SKYLINE_H, 0, SKYLINE_H - 140);
  lamp.addColorStop(0, '#ff0000');
  lamp.addColorStop(0.5, '#a00000');
  lamp.addColorStop(1, '#480000');
  g.fillStyle = lamp;
  g.fill(new Path2D(SKYLINE.lit));
  return c;
}

const MIPS = 6;

interface Target {
  tex: WebGLTexture;
  fbo: WebGLFramebuffer;
  w: number;
  h: number;
}

type Program = { use(): void; u(name: string): WebGLUniformLocation | null; id: WebGLProgram };

/** Returns null when the browser cannot draw this (no WebGL2 or no half-float buffers). */
export function createRenderer(canvas: HTMLCanvasElement, view: View, maxSparks: number, maxPuffs: number): Renderer | null {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' });
  if (!gl || !(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'))) return null;

  const compile = (vs: string, fs: string): Program => {
    const id = gl.createProgram()!;
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      gl.attachShader(id, s);
      gl.deleteShader(s);
    }
    gl.linkProgram(id);
    if (!gl.getProgramParameter(id, gl.LINK_STATUS) && !gl.isContextLost()) {
      const logs = gl.getAttachedShaders(id)?.map((s) => gl.getShaderInfoLog(s)).join('\n');
      throw new Error(`Fireworks shader: ${gl.getProgramInfoLog(id)}\n${logs}`);
    }
    const cache = new Map<string, WebGLUniformLocation | null>();
    return {
      id,
      use: () => gl.useProgram(id),
      u: (name) => {
        if (!cache.has(name)) cache.set(name, gl.getUniformLocation(id, name));
        return cache.get(name)!;
      },
    };
  };

  const spark = compile(SPARK_VS, SPARK_FS);
  const puff = compile(PUFF_VS, PUFF_FS);
  const copy = compile(FULL_VS, COPY_FS);
  const down = compile(FULL_VS, DOWN_FS);
  const up = compile(FULL_VS, UP_FS);
  const final = compile(FULL_VS, FINAL_FS);

  const instanced = (floats: number, max: number, parts: number[]) => {
    const vao = gl.createVertexArray()!;
    const buf = gl.createBuffer()!;
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, max * floats * 4, gl.DYNAMIC_DRAW);
    let at = 0;
    parts.forEach((size, i) => {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, size, gl.FLOAT, false, floats * 4, at * 4);
      gl.vertexAttribDivisor(i, 1);
      at += size;
    });
    return { vao, buf };
  };
  const sparkBuf = instanced(SPARK_FLOATS, maxSparks, [4, 4, 2]);
  const puffBuf = instanced(PUFF_FLOATS, maxPuffs, [3, 2]);
  const empty = gl.createVertexArray()!;

  const setTexture = (tex: WebGLTexture, filter: number) => {
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  };
  const skylineTex = gl.createTexture()!;
  setTexture(skylineTex, gl.LINEAR_MIPMAP_LINEAR);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, drawSkyline());
  gl.generateMipmap(gl.TEXTURE_2D);

  const target = (w: number, h: number): Target => {
    const tex = gl.createTexture()!;
    const fbo = gl.createFramebuffer()!;
    w = Math.max(1, Math.round(w));
    h = Math.max(1, Math.round(h));
    setTexture(tex, gl.LINEAR);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA16F, w, h);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    return { tex, fbo, w, h };
  };

  let W = 1;
  let H = 1;
  let trails: Target | null = null;
  let scene: Target | null = null;
  let smoke: Target | null = null;
  let mips: Target[] = [];

  const freeTargets = () => {
    for (const t of [trails, scene, smoke, ...mips]) {
      if (!t) continue;
      gl.deleteTexture(t.tex);
      gl.deleteFramebuffer(t.fbo);
    }
  };

  const into = (t: Target | null) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, t ? t.fbo : null);
    gl.viewport(0, 0, t ? t.w : W, t ? t.h : H);
  };
  const bind = (p: Program, name: string, unit: number, tex: WebGLTexture) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.uniform1i(p.u(name), unit);
  };
  const full = () => {
    gl.bindVertexArray(empty);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  return {
    resize(w, h) {
      if (w === W && h === H) return;
      W = canvas.width = w;
      H = canvas.height = h;
      freeTargets();
      trails = target(w, h);
      scene = target(w, h);
      smoke = target(w / 4, h / 4);
      mips = Array.from({ length: MIPS }, (_, i) => target(w / 2 ** (i + 1), h / 2 ** (i + 1)));
    },

    draw(sparks, sparkCount, puffs, puffCount, dt, time) {
      if (!trails || !scene || !smoke || gl.isContextLost()) return;
      const hor = Math.round(H * view.water);
      const perM = (H - hor) / view.skyM;

      // 1. Fade the old light, then add this frame's streaks
      into(trails);
      gl.enable(gl.BLEND);
      gl.blendColor(0.5 ** (dt / 0.3), 0.5 ** (dt / 0.21), 0.5 ** (dt / 0.16), 1);
      gl.blendFunc(gl.ZERO, gl.CONSTANT_COLOR);
      copy.use();
      bind(copy, 'uTex', 0, skylineTex);
      full();

      gl.blendFunc(gl.ONE, gl.ONE);
      spark.use();
      gl.uniform2f(spark.u('uRes'), W, H);
      gl.uniform1f(spark.u('uM'), perM);
      gl.uniform1f(spark.u('uHor'), hor);
      gl.uniform1f(spark.u('uHead'), 0);
      gl.bindVertexArray(sparkBuf.vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, sparkBuf.buf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, sparks, 0, sparkCount * SPARK_FLOATS);
      if (sparkCount) gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, sparkCount);

      // 2. Trails + heads
      into(scene);
      gl.disable(gl.BLEND);
      copy.use();
      bind(copy, 'uTex', 0, trails.tex);
      full();
      gl.enable(gl.BLEND);
      spark.use();
      gl.uniform1f(spark.u('uHead'), 1);
      gl.bindVertexArray(sparkBuf.vao);
      if (sparkCount) gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, sparkCount);

      // 3. Bloom
      gl.disable(gl.BLEND);
      down.use();
      let from = scene;
      for (const m of mips) {
        into(m);
        bind(down, 'uTex', 0, from.tex);
        gl.uniform2f(down.u('uPx'), 1 / from.w, 1 / from.h);
        full();
        from = m;
      }
      gl.enable(gl.BLEND);
      up.use();
      for (let i = MIPS - 1; i > 0; i--) {
        into(mips[i - 1]);
        bind(up, 'uTex', 0, mips[i].tex);
        gl.uniform2f(up.u('uPx'), 1 / mips[i].w, 1 / mips[i].h);
        gl.uniform1f(up.u('uGain'), 0.9);
        full();
      }

      // 4. Smoke
      into(smoke);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (puffCount) {
        puff.use();
        gl.uniform2f(puff.u('uRes'), W, H);
        gl.uniform1f(puff.u('uM'), perM);
        gl.uniform1f(puff.u('uHor'), hor);
        gl.bindVertexArray(puffBuf.vao);
        gl.bindBuffer(gl.ARRAY_BUFFER, puffBuf.buf);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, puffs, 0, puffCount * PUFF_FLOATS);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, puffCount);
      }

      // 5. Everything together
      into(null);
      gl.disable(gl.BLEND);
      final.use();
      bind(final, 'uScene', 0, scene.tex);
      bind(final, 'uBloom', 1, mips[0].tex);
      bind(final, 'uAmb', 2, mips[MIPS - 2].tex);
      bind(final, 'uSmoke', 3, smoke.tex);
      bind(final, 'uSkyline', 4, skylineTex);
      gl.uniform2f(final.u('uRes'), W, H);
      // As tall as the scene allows, but never wider than the monuments can fill
      const skyH = Math.min((H - hor) * 0.2, (W * 0.98 * SKYLINE_H) / 1000);
      gl.uniform2f(final.u('uSkySize'), (skyH * SKYLINE_W) / SKYLINE_H, skyH);
      gl.uniform1f(final.u('uHor'), hor);
      gl.uniform1f(final.u('uTime'), time);
      full();
    },

    destroy() {
      freeTargets();
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
