/**
 * The New Year show: what flies, when, and how it moves.
 * Metres and seconds; x = 0 is the middle of the screen, y = 0 the waterline.
 * Time 0 is midnight, when four shells burst into the digits of the year.
 */
import { createRenderer, PUFF_FLOATS, SPARK_FLOATS } from './fireworksGl';
import type { SoundKind } from './fireworksSound';

export interface FireworksShow {
  /** Advance and draw by hand (used instead of the built-in loop when `manual`). */
  frame(dt: number): void;
  destroy(): void;
}

interface ShowOptions {
  text: string;
  /** Where the show clock starts, in seconds; at most -3, so the rockets have time to rise */
  startAt: number;
  /** Called every frame with the show clock */
  onTime?: (t: number) => void;
  onEnd?: () => void;
  /** pan: -1 left to 1 right; size: 1 = an ordinary shell; delay in seconds */
  onSound?: (kind: SoundKind, pan: number, size: number, delay: number) => void;
  manual?: boolean;
}

type Rgb = [number, number, number];

const SKY_M = 300;
const WATER = 0.17;
const RISE_S = 2.4;
/** The digits hold until here, then fall */
const DIGITS_END = 47;
export const SHOW_END = 53;

const MAX_SPARKS = 14_000;
const MAX_PUFFS = 90;

/** Burning metals, in linear light */
const C = {
  red: [1, 0.07, 0.045],
  orange: [1, 0.27, 0.035],
  gold: [1, 0.5, 0.13],
  lime: [0.55, 1, 0.09],
  green: [0.09, 1, 0.22],
  cyan: [0.07, 0.66, 1],
  blue: [0.11, 0.22, 1],
  violet: [0.5, 0.14, 1],
  pink: [1, 0.13, 0.42],
  silver: [0.85, 0.92, 1],
} satisfies Record<string, Rgb>;
const COLORS: Rgb[] = [C.red, C.lime, C.green, C.cyan, C.blue, C.violet, C.pink, C.silver, C.orange];

type ShellKind = 'peony' | 'chrysanthemum' | 'willow' | 'palm' | 'ring' | 'strobe';

interface Shell {
  kind: ShellKind | 'digit';
  radius: number;
  a: Rgb;
  b: Rgb;
  digit: number;
}

const enum Kind {
  Star,
  Strobe,
  Rocket,
  Digit,
}

interface Spark {
  kind: Kind;
  x: number;
  y: number;
  /** Position when last drawn */
  px: number;
  py: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  drag: number;
  grav: number;
  a: Rgb;
  b: Rgb;
  power: number;
  size: number;
  trail: number;
  /** Glowing embers shed per second */
  shed: number;
  /** White-hot at birth */
  hot: number;
  seed: number;
  /** Target of rockets and digit sparks */
  tx: number;
  ty: number;
  x0: number;
  shell: Shell | null;
}

interface Puff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  grow: number;
  age: number;
  life: number;
  density: number;
  seed: number;
}

const TAU = Math.PI * 2;
const rand = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T,>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)];
const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

const YEAR_ASPECT = 0.36;

/** Size and place of the year on a screen, shared with the greeting under it. CSS pixels. */
export function yearLayout(w: number, h: number) {
  const width = Math.min(w * 0.86, h * 1.05, 1100);
  const height = width * YEAR_ASPECT;
  const centerY = h * (w < h ? 0.36 : 0.37);
  return { width, height, centerY, bottom: centerY + height / 2 };
}

/** Points filling each digit, measured from the centre of the year; 1 = its full width. */
function digitPoints(text: string, count: number): [number, number][][] {
  const c = document.createElement('canvas');
  c.width = 1200;
  c.height = 1200 * YEAR_ASPECT;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  const cell = c.width / text.length;
  let size = c.height * 1.36;
  const font = () => (g.font = `800 ${size}px "Plus Jakarta Sans", system-ui, sans-serif`);
  font();
  const widest = Math.max(...[...text].map((d) => g.measureText(d).width));
  size *= Math.min(1, (cell * 0.97) / widest);
  font();
  const m = g.measureText('0');
  const base = c.height / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
  g.textAlign = 'center';

  const masks = [...text].map((d, i) => {
    g.clearRect(0, 0, c.width, c.height);
    g.fillText(d, cell * (i + 0.5), base);
    return g.getImageData(0, 0, c.width, c.height).data;
  });
  let area = 0;
  for (const m of masks) for (let i = 3; i < m.length; i += 4) if (m[i] > 127) area++;
  // A jittered grid: even enough to read, uneven enough to look like fire
  const step = Math.max(2, Math.sqrt(area / count));
  return masks.map((mask) => {
    const pts: [number, number][] = [];
    for (let y = step / 2; y < c.height; y += step) {
      for (let x = step / 2; x < c.width; x += step) {
        const jx = x + rand(-0.42, 0.42) * step;
        const jy = y + rand(-0.42, 0.42) * step;
        const i = (Math.floor(jy) * c.width + Math.floor(jx)) * 4 + 3;
        if (mask[i] > 127) pts.push([jx / c.width - 0.5, (c.height / 2 - jy) / c.width]);
      }
    }
    return pts;
  });
}

/** Adds a canvas to `host` and runs the show in it. Null when WebGL2 is not available. */
export function createFireworks(host: HTMLElement, options: ShowOptions): FireworksShow | null {
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
  let renderer: ReturnType<typeof createRenderer> = null;
  try {
    renderer = createRenderer(canvas, { skyM: SKY_M, water: WATER }, MAX_SPARKS, MAX_PUFFS);
  } catch (err) {
    console.warn(err);
  }
  if (!renderer) return null;
  const gfx = renderer;
  host.appendChild(canvas);

  const small = Math.min(window.innerWidth, window.innerHeight) < 600;
  const detail = small ? 0.62 : 1;
  /** Drawing resolution; lowered when the device cannot keep up */
  let quality = 1;

  let widthM = SKY_M;
  let pxPerM = 1;
  /** The year in the sky: width and centre height, in metres */
  let yearW = 1;
  let yearY = 0;

  const resize = () => {
    const w = host.clientWidth || 1;
    const h = host.clientHeight || 1;
    const ratio = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(3_200_000 / (w * h)));
    gfx.resize(Math.round(w * ratio * quality), Math.round(h * ratio * quality));
    pxPerM = (h * (1 - WATER)) / SKY_M;
    widthM = w / pxPerM;
    const year = yearLayout(w, h);
    const newW = year.width / pxPerM;
    const newY = (h * (1 - WATER) - year.centerY) / pxPerM;
    // Digits already in the sky move to their new places
    for (const s of sparks) {
      if (s.kind !== Kind.Digit) continue;
      s.tx *= newW / yearW;
      s.ty = newY + (s.ty - yearY) * (newW / yearW);
    }
    yearW = newW;
    yearY = newY;
  };

  const sparks: Spark[] = [];
  const puffs: Puff[] = [];
  const sparkData = new Float32Array(MAX_SPARKS * SPARK_FLOATS);
  const puffData = new Float32Array(MAX_PUFFS * PUFF_FLOATS);
  const wind = rand(1.5, 3) * (Math.random() < 0.5 ? -1 : 1);

  const add = (s: Partial<Spark> & Pick<Spark, 'x' | 'y'>) => {
    if (sparks.length >= MAX_SPARKS) return;
    sparks.push({
      kind: Kind.Star, px: s.x, py: s.y, vx: 0, vy: 0, age: 0, life: 1, drag: 1, grav: 9.8, a: C.gold, b: C.gold,
      power: 1, size: 0.4, trail: 0.5, shed: 0, hot: 0, seed: Math.random(), tx: 0, ty: 0, x0: s.x, shell: null, ...s,
    });
  };

  const smokeAt = (x: number, y: number, r: number, density: number, life: number) => {
    if (puffs.length >= MAX_PUFFS) puffs.shift();
    puffs.push({ x, y, vx: wind * rand(0.7, 1.4), vy: rand(-0.6, 0.8), r, grow: r * 0.16, age: 0, life, density, seed: Math.random() });
  };

  const flash = (x: number, y: number, size: number, power: number) =>
    add({ x, y, life: 0.16, grav: 0, a: [1, 0.86, 0.66], b: [1, 0.7, 0.4], size, power, trail: 0 });

  const sound = (kind: SoundKind, x: number, size: number, delay = 0) =>
    options.onSound?.(kind, x / (widthM / 2), size, delay);

  /** A direction on a sphere, seen from the front. */
  const onSphere = (): [number, number] => {
    const z = rand(-1, 1);
    const a = rand(0, TAU);
    const r = Math.sqrt(1 - z * z);
    return [Math.cos(a) * r, Math.sin(a) * r];
  };

  const burst = (x: number, y: number, vy: number, sh: Shell) => {
    const R = sh.radius;
    // Light first, then sound: the shells are about a hundred metres away
    const travel = rand(0.24, 0.34);
    if (sh.kind === 'digit') {
      sound('boom', x, 0.85, travel);
      flash(x, y, 2.6, 7);
      smokeAt(x, y, R * 0.9, 0.5, 9);
      for (const [tx, ty] of points[sh.digit] ?? []) {
        const [dx, dy] = onSphere();
        const v = R * rand(2.2, 3.4);
        add({
          kind: Kind.Digit, x, y, vx: dx * v, vy: dy * v, life: 1e9, drag: 2.6, grav: 0, hot: 1.6, shell: sh,
          a: [1, rand(0.5, 0.68), rand(0.15, 0.3)], b: C.gold, power: rand(1.2, 2.6), size: small ? 0.36 : 0.42, trail: 0.16,
          tx: tx * yearW, ty: yearY + ty * yearW,
        });
      }
      return;
    }

    sound('boom', x, sh.kind === 'willow' ? 1.1 : rand(0.75, 1), travel);
    if (sh.kind === 'strobe') sound('crackle', x, 1.2, travel + 1.25);
    if (sh.kind === 'willow' || sh.kind === 'palm') sound('crackle', x, 0.5, travel + 0.7);
    flash(x, y, R * 0.055, 11);
    smokeAt(x + rand(-4, 4), y, R * 0.55, 0.75, 9);
    smokeAt(x + rand(-R, R) * 0.4, y + rand(-R, R) * 0.3, R * 0.5, 0.5, 11);

    const sphere = (count: number, radius: number, o: Partial<Spark> & { drag: number }) => {
      for (let i = 0; i < count; i++) {
        const [dx, dy] = onSphere();
        const v = radius * o.drag * rand(0.94, 1.06);
        add({ ...o, x, y, vx: dx * v, vy: dy * v + vy, life: (o.life ?? 2) * rand(0.85, 1.12) });
      }
    };

    const n = detail * Math.min(1.25, Math.max(0.6, R / 55));
    switch (sh.kind) {
      case 'peony':
        sphere(150 * n, R, { drag: 1.9, life: 2.1, a: sh.a, b: sh.a, power: 3.6, size: 0.55, trail: 0.4, hot: 1.6 });
        sphere(46 * n, R * 0.42, { drag: 1.9, life: 1.8, a: sh.b, b: sh.b, power: 3.2, size: 0.5, trail: 0.3, hot: 1.4 });
        break;
      case 'chrysanthemum':
        sphere(170 * n, R * 1.06, { drag: 1.65, life: 2.6, a: C.gold, b: sh.a, power: 3.3, size: 0.46, trail: 1.25, hot: 1.8 });
        break;
      case 'willow':
        sphere(84 * n, R * 1.08, { drag: 1.25, life: 4.4, grav: 11, a: [1, 0.62, 0.24], b: C.gold, power: 2.4, size: 0.42, trail: 3, hot: 1.4, shed: 14 * detail });
        break;
      case 'palm':
        for (let i = 0; i < 15; i++) {
          const a = (i / 15) * TAU + rand(-0.12, 0.12);
          const v = R * 1.35 * rand(0.85, 1.05);
          add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v + 9, drag: 1.2, life: rand(2.2, 2.8), grav: 13, a: C.gold, b: C.orange, power: 5, size: 0.75, trail: 1.5, hot: 1.5, shed: 75 * detail });
        }
        sphere(44 * n, R * 0.36, { drag: 1.9, life: 1.7, a: sh.a, b: sh.a, power: 3.4, size: 0.5, trail: 0.3, hot: 1 });
        break;
      case 'ring': {
        const tilt = rand(0.25, 0.5);
        const turn = rand(-0.6, 0.6);
        const count = Math.round(64 * detail);
        for (let i = 0; i < count; i++) {
          const a = (i / count) * TAU;
          const ex = Math.cos(a);
          const ey = Math.sin(a) * tilt;
          const v = R * 1.15 * 1.8;
          add({ x, y, vx: (ex * Math.cos(turn) - ey * Math.sin(turn)) * v, vy: (ex * Math.sin(turn) + ey * Math.cos(turn)) * v, drag: 1.8, life: rand(1.9, 2.2), a: sh.b, b: sh.b, power: 3.8, size: 0.55, trail: 0.4, hot: 1.2 });
        }
        sphere(110 * n, R * 0.62, { drag: 1.9, life: 2, a: sh.a, b: sh.a, power: 3.4, size: 0.52, trail: 0.4, hot: 1.5 });
        break;
      }
      case 'strobe':
        sphere(150 * n, R, { kind: Kind.Strobe, drag: 1.8, life: 3.1, grav: 6, a: sh.a, b: C.silver, power: 3, size: 0.5, trail: 0.45, hot: 1.6 });
        break;
    }
  };

  const launch = (tx: number, ty: number, shell: Shell, rise = RISE_S) => {
    const x0 = tx * rand(0.72, 0.9) + rand(-5, 5);
    sound('lift', x0, 1, 0.12);
    add({ kind: Kind.Rocket, x: x0, y: 4, x0, tx, ty, life: rise, a: [1, 0.62, 0.3], b: C.gold, power: 2.6, size: 0.42, trail: 1.1, shed: 70 * detail, shell });
  };

  /* ------------------------------- programme ------------------------------- */

  const wide = () => widthM > SKY_M * 0.95;
  let side = 1;
  /** A place in the sky that leaves the year readable. */
  const spot = (R: number): [number, number] => {
    side = -side;
    const half = widthM / 2;
    if (wide()) return [side * rand(0.52, 0.84) * half, rand(150, 245)];
    // Narrow screens: above and below the year instead
    return side > 0 ? [rand(-0.6, 0.6) * half, rand(262, 285) - R * 0.1] : [rand(-0.62, 0.62) * half, rand(64, 88)];
  };
  const shoot = (kind: ShellKind, size = 1) => {
    const R = Math.min(62, widthM * 0.24) * rand(0.85, 1.12) * size;
    const [x, y] = spot(R);
    const a = pick(COLORS);
    launch(x, y, { kind, radius: R, a, b: pick(COLORS.filter((c) => c !== a)), digit: -1 }, rand(2, 2.5));
  };

  interface Cue {
    t: number;
    run: () => void;
  }
  const cues: Cue[] = [];
  const cue = (t: number, run: () => void) => cues.push({ t, run });

  [...options.text].forEach((_, i, all) =>
    cue(-RISE_S, () => {
      const x = ((i + 0.5) / all.length - 0.5) * yearW;
      launch(x, yearY, { kind: 'digit', radius: (yearW / all.length) * 0.8, a: C.gold, b: C.gold, digit: i });
    }),
  );
  const kinds: ShellKind[] = ['peony', 'chrysanthemum', 'willow', 'strobe', 'palm', 'ring'];
  let k = 0;
  // Single shells, a pause to breathe, then a pair; the pace picks up as it goes
  for (let t = 1.2; t < 36; t += rand(1.5, 2.1) - t * 0.016) {
    cue(t, () => shoot(kinds[k++ % kinds.length]));
    if (t > 12 && Math.random() < 0.4) cue(t + 0.25, () => shoot(pick(['peony', 'strobe', 'chrysanthemum']), 0.8));
  }
  // Finale: colour, then the whole sky in gold
  for (let i = 0; i < 9; i++) cue(37 + i * 0.42, () => shoot(pick(['peony', 'ring', 'chrysanthemum', 'strobe']), 0.95));
  for (let i = 0; i < 7; i++) cue(42 + i * 0.22, () => shoot('willow', 1.2));
  cues.sort((a, b) => a.t - b.t);

  /* ------------------------------- movement -------------------------------- */

  let t = options.startAt;
  let released = false;

  const step = (dt: number) => {
    t += dt;
    while (cues.length && cues[0].t <= t) cues.shift()!.run();

    if (!released && t > DIGITS_END) {
      released = true;
      for (const s of sparks) {
        if (s.kind !== Kind.Digit) continue;
        Object.assign(s, { kind: Kind.Star, age: 0.2, life: rand(1.6, 3.6), drag: 0.9, grav: rand(5, 11), vx: rand(-5, 5), vy: rand(-3, 6), hot: 0, trail: 0.9 });
      }
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.age += dt;

      if (s.kind === Kind.Rocket) {
        const u = Math.min(1, s.age / s.life);
        const y = 4 + (s.ty - 4) * (1 - (1 - u) ** 1.8);
        s.vy = (y - s.y) / dt;
        s.y = y;
        s.x = s.x0 + (s.tx - s.x0) * u + Math.sin(s.age * 9 + s.seed * 9) * 0.35;
        if (u >= 1) {
          sparks[i] = sparks[sparks.length - 1];
          sparks.pop();
          burst(s.x, s.y, 2, s.shell!);
          continue;
        }
      } else if (s.kind === Kind.Digit) {
        // Thrown out like any burst, then drawn to its place in the digit
        const pull = smooth(0.12, 0.75, s.age) * 30;
        const damp = s.drag + smooth(0.12, 0.75, s.age) * 8;
        s.vx += ((s.tx - s.x) * pull - s.vx * damp) * dt;
        s.vy += ((s.ty - s.y) * pull - s.vy * damp) * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        if (s.age > 1.6 && Math.random() < 0.28 * dt) {
          add({ x: s.x, y: s.y, vx: rand(-1.5, 1.5) + wind * 0.4, vy: rand(-2, 1), life: rand(0.8, 1.9), drag: 1.2, grav: 8, a: s.a, b: C.orange, power: 1.7, size: 0.26, trail: 0.8 });
        }
      } else {
        if (s.age >= s.life) {
          sparks[i] = sparks[sparks.length - 1];
          sparks.pop();
          continue;
        }
        const f = Math.exp(-s.drag * dt);
        s.vx = wind + (s.vx - wind) * f;
        s.vy = s.vy * f - s.grav * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        // Out over the water it goes out
        if (s.y < 0) s.age = s.life;
      }

      if (s.shed && s.age < s.life * 0.8 && Math.random() < s.shed * dt) {
        const back = Math.random() * dt;
        add({
          x: s.x - s.vx * back, y: s.y - s.vy * back, vx: s.vx * 0.12 + rand(-1.6, 1.6), vy: s.vy * 0.08 + rand(-1.6, 1.6),
          life: rand(0.35, 1.15), drag: 1.8, grav: 6, a: [1, 0.55, 0.18], b: C.orange, power: rand(0.8, 2), size: 0.24, trail: 0.35,
        });
      }
    }

    for (let i = puffs.length - 1; i >= 0; i--) {
      const p = puffs[i];
      p.age += dt;
      if (p.age > p.life) {
        puffs.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.r += p.grow * dt;
    }
  };

  const draw = (dt: number) => {
    let o = 0;
    for (const s of sparks) {
      const u = s.kind === Kind.Digit || s.kind === Kind.Rocket ? 0 : s.age / s.life;
      const mix = smooth(0.3, 0.5, u);
      let p = s.power * (1 - smooth(0.55, 1, u));
      if (s.kind === Kind.Strobe && u > 0.42) {
        // Magnesium stars blink on their own clock
        p = Math.sin(t * 38 + s.seed * 80) > 0.55 ? s.power * 3.2 * (1 - smooth(0.85, 1, u)) : s.power * 0.06;
      } else if (s.kind === Kind.Digit) {
        const beat = Math.sin(t * (3 + s.seed * 7) + s.seed * 60);
        // Hundreds start from one point: dim until they have spread
        p *= (0.72 + 0.28 * beat + (beat > 0.985 ? 2.2 : 0)) * (0.1 + 0.9 * smooth(0.1, 1.1, s.age));
      } else if (u > 0.5) {
        p *= rand(0.7, 1.3);
      }
      const hot = s.hot ? s.hot * Math.exp(-s.age * 7) : 0;
      const w = p * hot;
      sparkData[o++] = s.px;
      sparkData[o++] = s.py;
      sparkData[o++] = s.x;
      sparkData[o++] = s.y;
      sparkData[o++] = (s.a[0] + (s.b[0] - s.a[0]) * mix) * p + w;
      sparkData[o++] = (s.a[1] + (s.b[1] - s.a[1]) * mix) * p + w * 0.86;
      sparkData[o++] = (s.a[2] + (s.b[2] - s.a[2]) * mix) * p + w * 0.62;
      sparkData[o++] = s.size;
      sparkData[o++] = s.trail;
      sparkData[o++] = 1;
      s.px = s.x;
      s.py = s.y;
    }
    let q = 0;
    for (const p of puffs) {
      puffData[q++] = p.x;
      puffData[q++] = p.y;
      puffData[q++] = p.r;
      puffData[q++] = p.density * smooth(0, 0.5, p.age) * (1 - smooth(0.25, 1, p.age / p.life));
      puffData[q++] = p.seed;
    }
    gfx.draw(sparkData, sparks.length, puffData, puffs.length, dt, t - options.startAt);
  };

  const frame = (dt: number) => {
    const steps = Math.max(1, Math.ceil(dt / 0.02));
    for (let i = 0; i < steps; i++) step(dt / steps);
    draw(dt);
    options.onTime?.(t);
  };

  resize();
  const points = digitPoints(options.text, small ? 2300 : 3600);
  const observer = new ResizeObserver(resize);
  observer.observe(host);

  let raf = 0;
  let last = 0;
  let slow = 0;
  let ended = false;
  const finish = () => {
    if (ended) return;
    ended = true;
    cancelAnimationFrame(raf);
    options.onEnd?.();
  };
  const loop = (now: number) => {
    raf = requestAnimationFrame(loop);
    const dt = last ? (now - last) / 1000 : 1 / 60;
    last = now;
    // Two seconds below ~38 fps: draw fewer pixels
    if (dt < 0.25) slow = Math.max(0, slow + (dt > 0.026 ? dt : -dt * 2));
    if (slow > 2 && quality > 0.45) {
      quality *= 0.75;
      slow = 0;
      resize();
    }
    // Before the rockets the clock is real, even after a pause in a hidden tab
    frame(Math.max(Math.min(dt, 0.1), t < -3 ? Math.min(dt, -3 - t) : 0));
    if (t > SHOW_END) finish();
  };
  canvas.addEventListener('webglcontextlost', finish);
  if (!options.manual) raf = requestAnimationFrame(loop);

  return {
    frame,
    destroy() {
      ended = true;
      cancelAnimationFrame(raf);
      observer.disconnect();
      canvas.removeEventListener('webglcontextlost', finish);
      gfx.destroy();
      canvas.remove();
    },
  };
}
