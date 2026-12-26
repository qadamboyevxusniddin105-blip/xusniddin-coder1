/**
 * The far shore in the fireworks scene: a snowy village around a big New Year tree.
 * Drawn once into a mask the shader lights: red = lamplight, green = snow, alpha = solid.
 */

export const VILLAGE_W = 3200;
export const VILLAGE_H = 260;
const MID = VILLAGE_W / 2;

const DARK = '#000000';
const LAMP = '#ff0000';
const SNOW = '#00ff00';

export function drawVillage(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = VILLAGE_W;
  c.height = VILLAGE_H;
  const g = c.getContext('2d')!;
  // A fixed seed keeps the village the same on every visit
  let seed = 23;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const between = (a: number, b: number) => a + rnd() * (b - a);

  const shape = (color: string, points: [number, number][]) => {
    g.fillStyle = color;
    g.beginPath();
    points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
    g.fill();
  };
  const dot = (color: string, x: number, y: number, r: number) => {
    g.fillStyle = color;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  };

  /** Height of the snow bank at x, above the waterline. */
  const ground = (x: number) => 15 + 6 * Math.sin(x / 170) + 4 * Math.sin(x / 67 + 1);
  const at = (x: number, h: number) => VILLAGE_H - ground(x) - h;

  /** A fir in tiers, with snow lying on each. */
  const fir = (x: number, h: number, tiers: number, lights = 0) => {
    const w = h * 0.36;
    const y = (k: number) => at(x, h * k);
    shape(DARK, [[x - w * 0.09, y(-0.05)], [x + w * 0.09, y(-0.05)], [x + w * 0.09, y(0.14)], [x - w * 0.09, y(0.14)]]);
    for (let i = 0; i < tiers; i++) {
      const low = 0.1 + (i / tiers) * 0.78;
      const top = Math.min(1, low + 1.55 / tiers);
      const half = w * (1 - (i / tiers) * 0.8);
      const edge = (t: number): [number, number][] => [
        [x - half * t, y(low + (1 - t) * 0.12)],
        [x - half * 0.36 * t, y(low + (top - low) * 0.42)],
        [x, y(top)],
        [x + half * 0.36 * t, y(low + (top - low) * 0.42)],
        [x + half * t, y(low + (1 - t) * 0.12)],
      ];
      shape(DARK, [...edge(1), [x + half * 0.4, y(low - 0.025)], [x - half * 0.4, y(low - 0.025)]]);
      const snow = g.createLinearGradient(0, y(top), 0, y(low));
      snow.addColorStop(0, 'rgba(0,255,0,0.95)');
      snow.addColorStop(0.45, 'rgba(0,255,0,0.42)');
      snow.addColorStop(0.7, 'rgba(0,255,0,0)');
      snow.addColorStop(0.86, 'rgba(0,255,0,0)');
      snow.addColorStop(1, 'rgba(0,255,0,0.8)');
      g.fillStyle = snow;
      g.beginPath();
      edge(1).forEach(([px, py], n) => (n ? g.lineTo(px, py) : g.moveTo(px, py)));
      g.closePath();
      g.fill();
      for (let n = 0; n < lights; n++) {
        const t = (n + 0.5) / lights;
        dot(LAMP, x + (t * 2 - 1) * half * 0.66, y(low + 0.045 + 0.02 * Math.cos((t * 2 - 1) * 1.6)), 2.7);
      }
    }
  };

  /** A cottage: lit windows, thick snow on the roof, a chimney. */
  const house = (x: number, w: number, h: number) => {
    const roof = w * 0.42;
    const base = -8;
    shape(DARK, [[x + w * 0.2, at(x, h)], [x + w * 0.2, at(x, h + roof * 1.02)], [x + w * 0.32, at(x, h + roof * 1.02)], [x + w * 0.32, at(x, h)]]);
    shape(SNOW, [[x + w * 0.18, at(x, h + roof * 1.02)], [x + w * 0.19, at(x, h + roof * 1.14)], [x + w * 0.33, at(x, h + roof * 1.14)], [x + w * 0.34, at(x, h + roof * 1.02)]]);
    shape(DARK, [[x - w / 2, at(x, base)], [x - w / 2, at(x, h)], [x, at(x, h + roof * 0.9)], [x + w / 2, at(x, h)], [x + w / 2, at(x, base)]]);
    g.strokeStyle = SNOW;
    g.lineWidth = Math.max(5, w * 0.1);
    g.lineCap = g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(x - w * 0.6, at(x, h - 3));
    g.lineTo(x, at(x, h + roof * 0.95));
    g.lineTo(x + w * 0.6, at(x, h - 3));
    g.stroke();
    const pane = (cx: number, cy: number, pw: number, ph: number) => {
      g.fillStyle = LAMP;
      g.fillRect(cx - pw / 2, at(x, cy + ph / 2), pw, ph);
      g.fillStyle = DARK;
      g.fillRect(cx - 0.8, at(x, cy + ph / 2), 1.6, ph);
      g.fillRect(cx - pw / 2, at(x, cy) - 0.8, pw, 1.6);
    };
    pane(x - w * 0.26, h * 0.55, w * 0.19, h * 0.36);
    pane(x + w * 0.26, h * 0.55, w * 0.19, h * 0.36);
    g.fillStyle = LAMP;
    g.globalAlpha = 0.45;
    g.fillRect(x - w * 0.075, at(x, h * 0.62), w * 0.15, h * 0.62);
    g.globalAlpha = 1;
    dot(LAMP, x, at(x, h + roof * 0.3), w * 0.055);
  };

  // Back row: a dark wood
  for (let x = 0; x < VILLAGE_W; x += between(18, 34)) {
    const near = Math.abs(x - MID);
    if (near < 90) continue;
    fir(x, between(46, 84) * (near < 520 ? 1.15 : 0.95), 4);
  }
  // The snow bank
  g.fillStyle = SNOW;
  g.beginPath();
  g.moveTo(0, VILLAGE_H);
  for (let x = 0; x <= VILLAGE_W; x += 8) g.lineTo(x, VILLAGE_H - ground(x));
  g.lineTo(VILLAGE_W, VILLAGE_H);
  g.fill();

  house(MID - 200, 92, 46);
  house(MID + 214, 98, 48);
  house(MID - 372, 78, 40);
  house(MID + 390, 80, 38);
  for (const side of [-1, 1]) {
    for (let d = 560; d < MID - 40; d += between(120, 230)) house(MID + side * d, between(52, 74), between(26, 34));
  }
  for (const [x, h] of [[-292, 104], [-118, 78], [128, 84], [304, 112], [-456, 96], [470, 90]]) fir(MID + x, h, 4);

  // The tree in the middle, with its lights and star
  fir(MID, 214, 6, 7);
  const star: [number, number][] = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 5.5 : 13;
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    star.push([MID + Math.cos(a) * r, at(MID, 218) + Math.sin(a) * r]);
  }
  shape(LAMP, star);
  return c;
}
