/**
 * A Registan-like skyline (Samarkand): three madrasas with portals, ribbed domes
 * and minarets, and a low town running out to both sides.
 * SVG path data, so the countdown card and the fireworks scene share one drawing.
 */

export const SKYLINE_W = 3200;
export const SKYLINE_H = 260;
const BASE = SKYLINE_H;
const MID = SKYLINE_W / 2;

const n = (v: number) => v.toFixed(1);

const box = (x: number, w: number, h: number) => `M${n(x)} ${BASE}V${n(BASE - h)}H${n(x + w)}V${BASE}Z`;

/** Onion-shouldered dome on a drum, standing on something `base` high. */
function dome(cx: number, base: number, r: number): string {
  const y = BASE - base;
  const drum = r * 0.55;
  const top = y - drum;
  return (
    `M${n(cx - r * 0.86)} ${n(y + 2)}V${n(top)}` +
    `C${n(cx - r * 1.16)} ${n(top - r * 0.55)} ${n(cx - r * 0.62)} ${n(top - r * 1.12)} ${n(cx)} ${n(top - r * 1.42)}` +
    `C${n(cx + r * 0.62)} ${n(top - r * 1.12)} ${n(cx + r * 1.16)} ${n(top - r * 0.55)} ${n(cx + r * 0.86)} ${n(top)}` +
    `V${n(y + 2)}Z` +
    `M${n(cx - 1.2)} ${n(top - r * 1.38)}V${n(top - r * 1.42 - 11)}H${n(cx + 1.2)}V${n(top - r * 1.38)}Z`
  );
}

/** Tapering minaret with a flared balcony. */
function minaret(cx: number, h: number, w: number): string {
  const t = BASE - h;
  const a = w / 2;
  const b = a * 0.72;
  return (
    `M${n(cx - a)} ${BASE}L${n(cx - b)} ${n(t + 14)}L${n(cx - a * 1.15)} ${n(t + 5)}V${n(t)}` +
    `H${n(cx + a * 1.15)}V${n(t + 5)}L${n(cx + b)} ${n(t + 14)}L${n(cx + a)} ${BASE}Z`
  );
}

/** Pointed arch opening. */
function arch(cx: number, w: number, h: number, base = 0): string {
  const y = BASE - base;
  const a = w / 2;
  const spring = y - h * 0.56;
  return (
    `M${n(cx - a)} ${n(y)}V${n(spring)}` +
    `C${n(cx - a)} ${n(y - h * 0.82)} ${n(cx - a * 0.4)} ${n(y - h * 0.92)} ${n(cx)} ${n(y - h)}` +
    `C${n(cx + a * 0.4)} ${n(y - h * 0.92)} ${n(cx + a)} ${n(y - h * 0.82)} ${n(cx + a)} ${n(spring)}V${n(y)}Z`
  );
}

const poplar = (cx: number, h: number, w: number) =>
  `M${n(cx)} ${n(BASE - h)}C${n(cx + w)} ${n(BASE - h * 0.6)} ${n(cx + w * 0.8)} ${n(BASE - h * 0.2)} ${n(cx + w * 0.2)} ${BASE}` +
  `H${n(cx - w * 0.2)}C${n(cx - w * 0.8)} ${n(BASE - h * 0.2)} ${n(cx - w)} ${n(BASE - h * 0.6)} ${n(cx)} ${n(BASE - h)}Z`;

function build() {
  const solid: string[] = [box(0, SKYLINE_W, 10)];
  const lit: string[] = [];

  const portal = (cx: number, w: number, h: number) => {
    solid.push(box(cx - w / 2, w, h));
    lit.push(arch(cx, w * 0.6, h * 0.8, 10));
  };
  const arcade = (from: number, to: number, count: number, h: number) => {
    const step = (to - from) / count;
    for (let i = 0; i < count; i++) lit.push(arch(from + step * (i + 0.5), step * 0.5, h, 10));
  };

  // Left: Ulugh Beg
  solid.push(box(MID - 470, 260, 74), minaret(MID - 478, 176, 24), minaret(MID - 202, 176, 24));
  portal(MID - 340, 118, 150);
  arcade(MID - 460, MID - 402, 2, 42);
  arcade(MID - 278, MID - 220, 2, 42);

  // Middle: Tilya-Kori, wide and low with the big dome
  solid.push(box(MID - 150, 300, 66), dome(MID - 92, 64, 40), minaret(MID - 150, 92, 18), minaret(MID + 150, 92, 18));
  portal(MID, 92, 124);
  arcade(MID - 138, MID - 50, 3, 40);
  arcade(MID + 50, MID + 138, 3, 40);

  // Right: Sher-Dor, with its pair of ribbed domes
  solid.push(box(MID + 210, 260, 74), minaret(MID + 202, 176, 24), minaret(MID + 478, 176, 24));
  solid.push(dome(MID + 252, 72, 27), dome(MID + 428, 72, 27));
  portal(MID + 340, 118, 150);
  arcade(MID + 220, MID + 278, 2, 42);
  arcade(MID + 402, MID + 460, 2, 42);

  // The town. A fixed seed keeps it the same everywhere.
  let seed = 11;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  for (const side of [-1, 1]) {
    let d = 520;
    while (d < MID) {
      const fall = 1 - (d - 520) / 1500;
      const w = 34 + rnd() * 60;
      const h = (20 + rnd() * 34) * fall + 8;
      const cx = MID + side * (d + w / 2);
      const kind = rnd();
      if (kind < 0.24) {
        solid.push(box(cx - w / 2, w, h * 0.8), dome(cx, h * 0.8 - 2, w * 0.24));
      } else if (kind < 0.5) {
        for (let i = 0; i < 3; i++) solid.push(poplar(cx + (i - 1) * 15 + rnd() * 6, (44 + rnd() * 34) * fall + 14, 8));
      } else {
        solid.push(box(cx - w / 2, w, h));
        if (h > 24) for (let i = 0; i < 3; i++) if (rnd() > 0.4) lit.push(arch(cx + (i - 1) * w * 0.26, 5, 8, h * 0.45));
      }
      d += w * (0.8 + rnd() * 0.5);
    }
    solid.push(poplar(MID + side * 180, 62, 9), poplar(MID + side * 498, 78, 10), poplar(MID + side * 514, 60, 9));
  }
  return { solid: solid.join(''), lit: lit.join('') };
}

export const SKYLINE = build();
