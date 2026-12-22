/**
 * Tap an empty spot three times: the page cracks like glass, a hole opens and
 * butterflies pour out of it, then the page heals itself.
 *
 * Two canvases, so scrolling and idle time stay cheap:
 *  - the crack: small, sits in the page (scrolls natively), redrawn only while it changes
 *  - the air:   full screen, exists only while something is flying or falling
 */

export interface ButterflyCrack {
  /** Hit the page at viewport coordinates. */
  hit(clientX: number, clientY: number): void;
  /** True when a crack is waiting for the next tap near this point. */
  isNear(clientX: number, clientY: number): boolean;
  destroy(): void;
}

interface Segment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  w: number;
  /** The segment is revealed while `reach` goes from s to e */
  s: number;
  e: number;
}

interface Crack {
  /** Position inside the layer (page coordinates) */
  x: number;
  y: number;
  radius: number;
  segments: Segment[];
  hole: [number, number][];
  stars: [number, number, number][];
  /** Hole pieces already broken out */
  open: Set<number>;
  level: number;
  reach: number;
  from: number;
  to: number;
  t0: number;
  duration: number;
  /** 1 = hole fully open, shrinks to 0 while healing */
  holeScale: number;
  healing: boolean;
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  hint: HTMLDivElement;
}

interface Shard {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vr: number;
  tumble: number;
  life: number;
  pts: [number, number][];
}

interface Butterfly {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  /** Final size multiplier: above 1 means it flies toward the viewer */
  grow: number;
  speed: number;
  phase: number;
  flapRate: number;
  wander: number;
  age: number;
  path: [number, number][];
  sprite: number;
}

interface Dust {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

const TAU = Math.PI * 2;
const REACH = [0, 0.5, 0.8, 1];
const HINTS = ['', 'Tap again', 'Once more!'];
const NEAR = 80; // px: a tap this close continues the same crack
const FORGET_MS = 4500; // an unfinished crack heals after this

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const easeOut = (t: number) => 1 - (1 - t) ** 3;
const isDark = () => document.documentElement.classList.contains('dark');
const dpr = () => Math.min(window.devicePixelRatio || 1, 2);

/* ---------------------------------- art ---------------------------------- */

const WING_W = 92;
const WING_H = 128;
const WING_ROOT_X = 4;
const WING_ROOT_Y = 66;
const SPRITE_SCALE = 2;

/** Site colours: sky, indigo, and the lime accent. */
const PALETTES = [
  { inner: '#e0f2fe', mid: '#38bdf8', outer: '#2563eb', edge: '#172554' },
  { inner: '#e0e7ff', mid: '#818cf8', outer: '#4f46e5', edge: '#1e1b4b' },
  { inner: '#fbffdc', mid: '#E2F16D', outer: '#a3c221', edge: '#2f3a0a' },
];

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = Math.ceil(w);
  c.height = Math.ceil(h);
  return [c, c.getContext('2d')!];
}

function wingPaths(): [Path2D, Path2D] {
  const fore = new Path2D('M0 0 C8 -30 38 -60 70 -58 C86 -57 84 -40 75 -26 C64 -9 36 4 0 4 Z');
  const hind = new Path2D('M0 1 C28 -2 58 4 61 24 C64 44 47 60 31 53 C15 46 4 24 0 6 Z');
  return [fore, hind];
}

/** One right wing with its root at (WING_ROOT_X, WING_ROOT_Y); the left one is mirrored. */
function drawWing(p: (typeof PALETTES)[number]): HTMLCanvasElement {
  const [c, g] = makeCanvas(WING_W * SPRITE_SCALE, WING_H * SPRITE_SCALE);
  g.scale(SPRITE_SCALE, SPRITE_SCALE);
  g.translate(WING_ROOT_X, WING_ROOT_Y);
  const fill = g.createRadialGradient(0, 0, 4, 0, 0, 88);
  fill.addColorStop(0, p.inner);
  fill.addColorStop(0.38, p.mid);
  fill.addColorStop(1, p.outer);
  const [fore, hind] = wingPaths();
  for (const wing of [hind, fore]) {
    g.save();
    g.fillStyle = fill;
    g.fill(wing);
    g.clip(wing);
    // Veins fanning out from the body
    g.strokeStyle = p.edge;
    g.globalAlpha = 0.28;
    g.lineWidth = 1;
    for (let a = -1.15; a <= 1.35; a += 0.24) {
      g.beginPath();
      g.moveTo(0, 0);
      g.quadraticCurveTo(Math.cos(a) * 40, Math.sin(a) * 40 - 5, Math.cos(a) * 95, Math.sin(a) * 95);
      g.stroke();
    }
    // Dark border, clipped to the inside of the wing
    g.globalAlpha = 0.92;
    g.lineWidth = 11;
    g.stroke(wing);
    g.restore();
  }
  g.fillStyle = '#ffffff';
  g.globalAlpha = 0.9;
  for (const [x, y, r] of [[70, -52, 1.8], [77, -43, 1.5], [75, -33, 1.3], [58, 24, 1.5], [55, 37, 1.6], [45, 48, 1.4]]) {
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    g.fill();
  }
  return c;
}

/** Flat silhouette used as the soft shadow on the light theme. */
function drawShadowWing(): HTMLCanvasElement {
  const [c, g] = makeCanvas(WING_W, WING_H);
  g.translate(WING_ROOT_X, WING_ROOT_Y);
  g.fillStyle = '#1e3a8a';
  for (const wing of wingPaths()) g.fill(wing);
  return c;
}

function drawGlow(): HTMLCanvasElement {
  const [c, g] = makeCanvas(128, 128);
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, 'rgba(125,211,252,0.38)');
  grad.addColorStop(0.5, 'rgba(129,140,248,0.12)');
  grad.addColorStop(1, 'rgba(129,140,248,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  return c;
}

let art: { wings: HTMLCanvasElement[]; shadow: HTMLCanvasElement; glow: HTMLCanvasElement } | null = null;
const getArt = () => (art ??= { wings: PALETTES.map(drawWing), shadow: drawShadowWing(), glow: drawGlow() });

/* ----------------------------- crack geometry ----------------------------- */

function buildCrack(radius: number, holeRadius: number): Pick<Crack, 'segments' | 'hole' | 'stars'> {
  const segments: Segment[] = [];
  const arms = 9;
  const angles = Array.from({ length: arms }, (_, i) => ((i + rand(-0.28, 0.28)) / arms) * TAU);

  /** Jagged line; returns its points so branches can start from them. */
  const grow = (x: number, y: number, angle: number, length: number, w: number, s: number, e: number, steps: number) => {
    const pts: [number, number, number, number][] = [[x, y, angle, s]];
    let a = angle;
    for (let i = 0; i < steps; i++) {
      a = angle + (a - angle) * 0.6 + rand(-0.34, 0.34);
      const step = (length / steps) * rand(0.75, 1.25);
      const nx = x + Math.cos(a) * step;
      const ny = y + Math.sin(a) * step;
      const s0 = s + ((e - s) * i) / steps;
      const s1 = s + ((e - s) * (i + 1)) / steps;
      segments.push({ x1: x, y1: y, x2: nx, y2: ny, w: w * (1 - (i / steps) * 0.8), s: s0, e: s1 });
      x = nx;
      y = ny;
      pts.push([x, y, a, s1]);
    }
    return pts;
  };

  const armPts = angles.map((a) => {
    const length = radius * rand(0.55, 0.96);
    const pts = grow(0, 0, a, length, rand(1.7, 2.6), 0, 1, 9);
    for (let i = 3; i < 8; i++) {
      if (Math.random() < 0.42) {
        const [bx, by, ba, bs] = pts[i];
        const side = Math.random() < 0.5 ? -1 : 1;
        grow(bx, by, ba + side * rand(0.45, 0.95), radius * rand(0.14, 0.3), 1.1, bs, Math.min(1, bs + 0.35), 4);
      }
    }
    return pts;
  });

  // Broken rings tying neighbouring arms together, like struck glass
  for (const ring of [2, 3, 5]) {
    armPts.forEach((pts, i) => {
      if (Math.random() < (ring === 5 ? 0.4 : 0.75)) {
        const [x1, y1, , s] = pts[ring];
        const [x2, y2] = armPts[(i + 1) % arms][ring];
        const mx = ((x1 + x2) / 2) * rand(0.86, 1.02);
        const my = ((y1 + y2) / 2) * rand(0.86, 1.02);
        segments.push({ x1, y1, x2: mx, y2: my, w: 0.9, s, e: s + 0.12 }, { x1: mx, y1: my, x2, y2, w: 0.9, s: s + 0.1, e: s + 0.22 });
      }
    });
  }

  // The hole points outward along the arms and dips in between
  const hole: [number, number][] = [];
  angles.forEach((a, i) => {
    const next = i + 1 < arms ? angles[i + 1] : angles[0] + TAU;
    const mid = (a + next) / 2 + rand(-0.08, 0.08);
    const outer = holeRadius * rand(0.95, 1.3);
    const inner = holeRadius * rand(0.62, 0.8);
    hole.push([Math.cos(a) * outer, Math.sin(a) * outer], [Math.cos(mid) * inner, Math.sin(mid) * inner]);
  });
  const stars = Array.from({ length: 16 }, (): [number, number, number] => {
    const a = rand(0, TAU);
    const r = holeRadius * Math.sqrt(Math.random()) * 0.95;
    return [Math.cos(a) * r, Math.sin(a) * r, rand(0.5, 1.3)];
  });
  return { segments, hole, stars };
}

function strokeSegments(g: CanvasRenderingContext2D, segments: Segment[], reach: number, dx: number, dy: number, thin: number) {
  for (const seg of segments) {
    const k = clamp01((reach - seg.s) / (seg.e - seg.s));
    if (k <= 0) continue;
    g.lineWidth = Math.max(0.5, seg.w * thin);
    g.beginPath();
    g.moveTo(seg.x1 + dx, seg.y1 + dy);
    g.lineTo(seg.x1 + (seg.x2 - seg.x1) * k + dx, seg.y1 + (seg.y2 - seg.y1) * k + dy);
    g.stroke();
  }
}

function drawCrack(c: Crack) {
  const { ctx: g, hole, radius } = c;
  const dark = isDark();
  const ratio = dpr();
  g.setTransform(ratio, 0, 0, ratio, 0, 0);
  g.clearRect(0, 0, radius * 2, radius * 2);
  g.translate(radius, radius);
  g.lineCap = 'round';

  // A light edge beside each dark line makes it read as a groove in glass
  g.strokeStyle = dark ? 'rgba(2,6,23,0.9)' : 'rgba(255,255,255,0.95)';
  strokeSegments(g, c.segments, c.reach, 1, 1.2, 1);
  g.strokeStyle = dark ? 'rgba(199,220,255,0.82)' : 'rgba(30,41,82,0.78)';
  strokeSegments(g, c.segments, c.reach, 0, 0, 0.85);

  if (!c.open.size || c.holeScale <= 0) return;
  g.scale(c.holeScale, c.holeScale);
  const outline = new Path2D();
  const n = hole.length;
  if (c.open.size === n) {
    hole.forEach(([x, y], i) => (i ? outline.lineTo(x, y) : outline.moveTo(x, y)));
    outline.closePath();
  } else {
    for (const i of c.open) {
      const [ax, ay] = hole[i];
      const [bx, by] = hole[(i + 1) % n];
      outline.moveTo(0, 0);
      outline.lineTo(ax, ay);
      outline.lineTo(bx, by);
      outline.closePath();
    }
  }

  // Behind the page is the other half of the day: night by day, dawn by night
  const r = Math.max(...hole.map(([x, y]) => Math.hypot(x, y)));
  const sky = g.createRadialGradient(0, r * 0.25, 0, 0, 0, r);
  if (dark) {
    sky.addColorStop(0, '#fbffdc');
    sky.addColorStop(0.35, '#bae6fd');
    sky.addColorStop(0.75, '#60a5fa');
    sky.addColorStop(1, '#4f46e5');
    g.save();
    g.shadowColor = 'rgba(125,211,252,0.75)';
    g.shadowBlur = 26 * ratio;
    g.fillStyle = sky;
    g.fill(outline);
    g.restore();
  } else {
    sky.addColorStop(0, '#312e81');
    sky.addColorStop(0.55, '#131b3d');
    sky.addColorStop(1, '#060a1a');
    g.fillStyle = sky;
    g.fill(outline);
  }
  g.save();
  g.clip(outline);
  if (!dark) {
    g.fillStyle = '#ffffff';
    for (const [x, y, s] of c.stars) {
      g.globalAlpha = 0.45 + s * 0.4;
      g.beginPath();
      g.arc(x, y, s, 0, TAU);
      g.fill();
    }
    g.globalAlpha = 1;
  }
  // Thickness of the glass, seen on the lower-right inside edge
  g.translate(-1.6, -2);
  g.lineWidth = 3;
  g.strokeStyle = dark ? 'rgba(255,255,255,0.75)' : 'rgba(186,219,250,0.55)';
  g.stroke(outline);
  g.restore();
  g.lineWidth = 1.2;
  g.lineJoin = 'round';
  g.strokeStyle = dark ? 'rgba(255,255,255,0.9)' : 'rgba(15,23,60,0.9)';
  g.stroke(outline);
}

/* --------------------------------- engine --------------------------------- */

export function createButterflyCrack(layer: HTMLElement): ButterflyCrack {
  let crack: Crack | null = null;
  let air: { canvas: HTMLCanvasElement; g: CanvasRenderingContext2D; w: number; h: number } | null = null;
  let shards: Shard[] = [];
  let butterflies: Butterfly[] = [];
  let dust: Dust[] = [];
  /** Release times (ms) of butterflies still behind the page */
  let queue: number[] = [];
  let released = 0;
  let raf = 0;
  let last = 0;
  let forget = 0;

  const holeOnScreen = (c: Crack): [number, number] => {
    const r = layer.getBoundingClientRect();
    return [r.left + c.x, r.top + c.y];
  };

  /* ---- air canvas lifecycle ---- */

  const sizeAir = () => {
    if (!air) return;
    // The air is soft and fast-moving: 1.5x is enough and saves fill rate on phones
    const ratio = Math.min(dpr(), 1.5);
    air.w = window.innerWidth;
    air.h = window.innerHeight;
    air.canvas.width = Math.round(air.w * ratio);
    air.canvas.height = Math.round(air.h * ratio);
    air.canvas.style.width = `${air.w}px`;
    air.canvas.style.height = `${air.h}px`;
    air.g.setTransform(ratio, 0, 0, ratio, 0, 0);
  };
  const openAir = () => {
    if (air) return;
    const canvas = document.createElement('canvas');
    canvas.className = 'crack-air';
    layer.appendChild(canvas);
    air = { canvas, g: canvas.getContext('2d')!, w: 0, h: 0 };
    sizeAir();
    window.addEventListener('resize', sizeAir);
  };
  const closeAir = () => {
    if (!air) return;
    window.removeEventListener('resize', sizeAir);
    air.canvas.remove();
    air = null;
  };

  /* ---- things in the air ---- */

  const dropShards = (c: Crack, indexes: number[]) => {
    const [hx, hy] = holeOnScreen(c);
    const n = c.hole.length;
    for (const i of indexes) {
      const [ax, ay] = c.hole[i];
      const [bx, by] = c.hole[(i + 1) % n];
      const cx = (ax + bx) / 3;
      const cy = (ay + by) / 3;
      shards.push({
        x: hx + cx,
        y: hy + cy,
        vx: cx * rand(1.5, 4) + rand(-20, 20),
        vy: rand(-170, -40),
        rot: 0,
        vr: rand(-5, 5),
        tumble: rand(0, TAU),
        life: 1,
        pts: [[-cx, -cy], [ax - cx, ay - cy], [bx - cx, by - cy]],
      });
    }
  };

  const chips = (c: Crack, count: number) => {
    const [hx, hy] = holeOnScreen(c);
    for (let i = 0; i < count; i++) {
      const a = rand(0, TAU);
      const s = rand(1.5, 4.5);
      shards.push({
        x: hx + Math.cos(a) * rand(4, 26),
        y: hy + Math.sin(a) * rand(4, 26),
        vx: Math.cos(a) * rand(20, 130),
        vy: Math.sin(a) * rand(20, 110) - 60,
        rot: a,
        vr: rand(-9, 9),
        tumble: rand(0, TAU),
        life: rand(0.6, 1),
        pts: [[-s, -s * 0.5], [s, -s * 0.3], [s * 0.1, s]],
      });
    }
  };

  const release = (c: Crack, index: number) => {
    if (!air) return;
    const [hx, hy] = holeOnScreen(c);
    const { w, h } = air;
    const small = w < 640;
    const near = index % 5 === 3;
    // One stop somewhere on screen, then out over the nearest-ish edge
    const stop: [number, number] = [rand(w * 0.08, w * 0.92), rand(h * 0.12, h * 0.85)];
    const edge = Math.random();
    const out: [number, number] =
      edge < 0.4 ? [rand(0, w), -160] : edge < 0.65 ? [-160, rand(0, h * 0.8)] : edge < 0.9 ? [w + 160, rand(0, h * 0.8)] : [rand(0, w), h + 160];
    const a = Math.atan2(stop[1] - hy, stop[0] - hx) + rand(-0.9, 0.9);
    const speed = rand(75, 150) * (small ? 0.85 : 1.25) * (near ? 1.25 : 1);
    butterflies.push({
      x: hx + rand(-6, 6),
      y: hy + rand(-6, 6),
      vx: Math.cos(a) * speed * 1.3,
      vy: Math.sin(a) * speed * 1.3 - 30,
      size: small ? rand(0.2, 0.36) : rand(0.26, 0.48),
      grow: near ? rand(2.1, 2.9) : rand(0.9, 1.25),
      speed,
      phase: rand(0, TAU),
      flapRate: near ? rand(11, 14) : rand(15, 21),
      wander: rand(0, TAU),
      age: 0,
      path: [stop, out],
      sprite: index % 8 === 5 ? 2 : index % 3 === 1 ? 1 : 0, // mostly sky, some indigo, a rare lime
    });
  };

  const stepAir = (now: number, dt: number) => {
    if (!air) return;
    const { g, w, h } = air;
    const dark = isDark();
    g.clearRect(0, 0, w, h);

    if (crack && !crack.healing) {
      while (queue.length && queue[0] <= now) {
        queue.shift();
        release(crack, released++);
      }
    }

    // Glass
    if (shards.length) {
      g.fillStyle = dark ? '#1b2745' : '#e6f2fe';
      g.strokeStyle = dark ? 'rgba(199,220,255,0.7)' : 'rgba(30,41,82,0.55)';
      g.lineWidth = 0.8;
      shards = shards.filter((s) => s.life > 0 && s.y < h + 60);
      for (const s of shards) {
        s.vy += 1150 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.rot += s.vr * dt;
        s.tumble += 6 * dt;
        s.life -= dt * 0.75;
        g.save();
        g.globalAlpha = clamp01(s.life * 2.5);
        g.translate(s.x, s.y);
        g.rotate(s.rot);
        g.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(s.tumble)));
        g.beginPath();
        s.pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
        g.closePath();
        g.fill();
        g.stroke();
        g.restore();
      }
    }

    // Dust shed by the wings
    dust = dust.filter((d) => d.life > 0);
    for (const d of dust) {
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.life -= dt * 0.9;
      g.globalAlpha = clamp01(d.life) * 0.85;
      g.fillStyle = d.color;
      const s = 1 + d.life * 1.6;
      g.fillRect(d.x - s / 2, d.y - s / 2, s, s);
    }
    g.globalAlpha = 1;

    const { wings, shadow, glow } = getArt();
    butterflies = butterflies.filter((b) => b.age < 1.2 || (b.x > -150 && b.x < w + 150 && b.y > -150 && b.y < h + 150));
    for (const b of butterflies) {
      b.age += dt;
      b.phase += b.flapRate * dt;
      b.wander += dt * 2.3;
      const goal = b.path[0];
      const gx = goal[0] - b.x;
      const gy = goal[1] - b.y;
      const dist = Math.hypot(gx, gy) || 1;
      if (dist < 70 && b.path.length > 1) b.path.shift();
      // Steer to the goal with a fluttery sideways drift
      const drift = Math.sin(b.wander) * 0.75;
      const tx = (gx / dist - (gy / dist) * drift) * b.speed;
      const ty = (gy / dist + (gx / dist) * drift) * b.speed;
      const steer = Math.min(1, dt * 1.9);
      b.vx += (tx - b.vx) * steer;
      b.vy += (ty - b.vy) * steer;
      b.x += b.vx * dt;
      // Each downstroke lifts the body a little
      b.y += (b.vy + Math.cos(b.phase) * 34) * dt;

      const emerge = easeOut(clamp01(b.age / 0.7));
      const scale = b.size * emerge * (1 + (b.grow - 1) * clamp01(b.age / 3.5));
      const lean = Math.max(-1, Math.min(1, b.vx / 130));
      const tilt = lean * 0.55 + (b.vy > 40 ? lean * 0.35 : 0);
      const flap = 0.5 + 0.5 * Math.sin(b.phase); // 0 = wings up and closed, 1 = flat
      const open = 0.26 + 0.74 * flap;
      const right = open * (1 - Math.max(0, lean) * 0.45);
      const left = open * (1 - Math.max(0, -lean) * 0.45);
      const lift = (1 - flap) * 0.38;

      const wing = (img: HTMLCanvasElement) => {
        for (const [side, width] of [[1, right], [-1, left]] as const) {
          g.save();
          g.transform(side * width, -lift * width, 0, 1, 0, 0);
          g.drawImage(img, -WING_ROOT_X, -WING_ROOT_Y, WING_W, WING_H);
          g.restore();
        }
      };

      if (dark) {
        const s = 230 * scale;
        g.drawImage(glow, b.x - s / 2, b.y - s / 2, s, s);
      } else {
        g.save();
        g.globalAlpha = 0.1;
        g.translate(b.x + 26 * scale, b.y + 60 * scale);
        g.rotate(tilt);
        g.scale(scale * 0.95, scale * 0.95);
        wing(shadow);
        g.restore();
      }

      g.save();
      g.translate(b.x, b.y);
      g.rotate(tilt);
      g.scale(scale, scale);
      wing(wings[b.sprite]);
      // Body and antennae
      g.fillStyle = PALETTES[b.sprite].edge;
      g.strokeStyle = dark ? '#cbd5f5' : PALETTES[b.sprite].edge;
      g.beginPath();
      g.ellipse(0, 6, 3.4, 23, 0, 0, TAU);
      g.fill();
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(-1, -15);
      g.quadraticCurveTo(-4, -30, -13, -37);
      g.moveTo(1, -15);
      g.quadraticCurveTo(4, -30, 13, -37);
      g.stroke();
      g.restore();

      if (dust.length < 90 && Math.random() < dt * 7) {
        dust.push({
          x: b.x + rand(-14, 14) * scale * 2,
          y: b.y + rand(0, 20) * scale,
          vx: rand(-10, 10),
          vy: rand(8, 34),
          life: rand(0.6, 1.1),
          color: Math.random() < 0.4 ? (dark ? '#E2F16D' : '#b7cc2e') : Math.random() < 0.5 ? '#38bdf8' : '#818cf8',
        });
      }
    }
  };

  /* ---- crack lifecycle ---- */

  const removeCrack = () => {
    if (!crack) return;
    window.clearTimeout(forget);
    crack.canvas.remove();
    crack.hint.remove();
    crack = null;
    queue = [];
  };

  const heal = () => {
    if (!crack || crack.healing) return;
    crack.healing = true;
    crack.hint.classList.remove('crack-hint-on');
    crack.from = crack.reach;
    crack.to = 0;
    crack.t0 = performance.now();
    crack.duration = crack.level === 3 ? 1500 : 800;
    wake();
  };

  const startCrack = (clientX: number, clientY: number) => {
    const box = layer.getBoundingClientRect();
    const small = window.innerWidth < 640;
    const radius = small ? 165 : 240;
    const ratio = dpr();
    const [canvas, ctx] = makeCanvas(radius * 2 * ratio, radius * 2 * ratio);
    const x = clientX - box.left;
    const y = clientY - box.top;
    canvas.className = 'crack-glass';
    canvas.style.cssText = `left:${x - radius}px;top:${y - radius}px;width:${radius * 2}px;height:${radius * 2}px`;
    const hint = document.createElement('div');
    hint.className = 'crack-hint';
    // Keep the label on screen when the tap is near an edge
    hint.style.left = `${Math.min(box.width - 62, Math.max(62, x))}px`;
    hint.style.top = `${clientY > window.innerHeight - 120 ? y - 92 : y + 62}px`;
    layer.append(canvas, hint);
    crack = {
      x,
      y,
      radius,
      ...buildCrack(radius, small ? 34 : 46),
      open: new Set(),
      level: 0,
      reach: 0,
      from: 0,
      to: 0,
      t0: 0,
      duration: 240,
      holeScale: 1,
      healing: false,
      canvas,
      ctx,
      hint,
    };
  };

  const frame = (now: number) => {
    raf = 0;
    const dt = Math.min(0.04, (now - last) / 1000 || 0.016);
    last = now;
    let busy = false;

    if (crack && crack.reach !== crack.to) {
      const t = clamp01((now - crack.t0) / crack.duration);
      crack.reach = t >= 1 ? crack.to : crack.from + (crack.to - crack.from) * (crack.healing ? t * t : easeOut(t));
      if (crack.healing) crack.holeScale = 1 - clamp01(t * 1.25) ** 2;
      drawCrack(crack);
      busy = true;
    }
    if (crack?.healing && crack.reach === 0) removeCrack();

    if (air) {
      stepAir(now, dt);
      if (shards.length || butterflies.length || dust.length || queue.length) busy = true;
      else closeAir();
    }
    // The last butterfly is out and away from the hole: close up
    if (crack && crack.level === 3 && !crack.healing && !queue.length) {
      if (!butterflies.some((b) => b.age < 1.4)) heal();
      busy = true;
    }
    if (busy) wake();
  };

  function wake() {
    if (raf) return;
    if (!last || performance.now() - last > 100) last = performance.now();
    raf = requestAnimationFrame(frame);
  }

  const isNear = (clientX: number, clientY: number) => {
    if (!crack || crack.healing) return false;
    const [hx, hy] = holeOnScreen(crack);
    return Math.hypot(clientX - hx, clientY - hy) < NEAR;
  };

  return {
    isNear,

    hit(clientX, clientY) {
      if (crack && (crack.level === 3 || crack.healing)) {
        // Let a running show finish; a fading small crack just makes room
        if (crack.level === 3) return;
        removeCrack();
      }
      if (crack && !isNear(clientX, clientY)) removeCrack();
      if (!crack) startCrack(clientX, clientY);
      const c = crack!;
      c.level++;
      c.from = c.reach;
      c.to = REACH[c.level];
      c.t0 = performance.now();
      openAir();
      navigator.vibrate?.(c.level === 3 ? [18, 40, 28] : 12);

      const n = c.hole.length;
      if (c.level === 1) {
        chips(c, 8);
      } else if (c.level === 2) {
        const first = Math.floor(rand(0, n));
        const pieces = [0, 1, 6, 11, 12].map((k) => (first + k) % n);
        pieces.forEach((i) => c.open.add(i));
        dropShards(c, pieces);
        chips(c, 10);
      } else {
        const pieces = c.hole.map((_, i) => i).filter((i) => !c.open.has(i));
        pieces.forEach((i) => c.open.add(i));
        dropShards(c, pieces);
        chips(c, 18);
        // A scout first, then the rest in a growing stream
        const count = window.innerWidth < 640 ? 18 : 28;
        const t = performance.now();
        released = 0;
        queue = Array.from({ length: count }, (_, i) => t + (i ? 1100 + 4300 * (i / count) ** 0.8 : 380));
      }

      window.clearTimeout(forget);
      if (c.level < 3) {
        c.hint.textContent = HINTS[c.level];
        requestAnimationFrame(() => c.hint.classList.add('crack-hint-on'));
        forget = window.setTimeout(heal, FORGET_MS);
      } else {
        c.hint.classList.remove('crack-hint-on');
      }
      wake();
    },

    destroy() {
      cancelAnimationFrame(raf);
      raf = 0;
      removeCrack();
      closeAir();
      shards = [];
      butterflies = [];
      dust = [];
    },
  };
}
