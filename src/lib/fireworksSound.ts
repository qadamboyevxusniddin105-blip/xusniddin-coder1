/**
 * The sound of the fireworks, made in the browser so there is nothing to download.
 * Each sound is computed once into a buffer; the show only plays them back.
 *
 * Browsers keep a page silent until the visitor has tapped it, so the sound can be
 * `blocked`; `unlockSound` has to run inside a tap or key press.
 */

export type SoundKind = 'lift' | 'boom' | 'crackle';
export type SoundState = 'on' | 'muted' | 'blocked';

interface Bank {
  lift: AudioBuffer[];
  boom: AudioBuffer[];
  crackle: AudioBuffer[];
}

const TAU = Math.PI * 2;
const VOLUME = 0.85;
const rand = (a: number, b: number) => a + Math.random() * (b - a);

/* --------------------------------- making -------------------------------- */

/** Two-pole low-pass filter whose cutoff may change with every sample. */
function lowpass(rate: number) {
  let a = 0;
  let b = 0;
  return (x: number, cutoff: number) => {
    const k = 1 - Math.exp((-TAU * cutoff) / rate);
    a += (x - a) * k;
    b += (a - b) * k;
    return b;
  };
}

/** Scale to a peak and fade the end out, so buffers never click. */
function finish(d: Float32Array, rate: number, peak: number): void {
  let max = 1e-6;
  for (const v of d) max = Math.max(max, Math.abs(v));
  const fade = Math.min(d.length, Math.round(rate * 0.15));
  for (let i = 0; i < d.length; i++) d[i] *= (peak / max) * Math.min(1, (d.length - 1 - i) / fade);
}

/** Copies thrown back by the hills and houses: later, softer and duller. */
function echo(d: Float32Array, rate: number, taps: [delay: number, gain: number, cutoff: number][]): void {
  const dry = d.slice();
  for (const [delay, gain, cutoff] of taps) {
    const lp = lowpass(rate);
    const at = Math.round(delay * rate);
    for (let i = at; i < d.length; i++) d[i] += lp(dry[i - at], cutoff) * gain;
  }
}

/** A shell opening: a crack, the blast behind it, and thunder rolling away. */
function boom(d: Float32Array, rate: number): void {
  const crackLp = lowpass(rate);
  const bodyLp = lowpass(rate);
  const rollLp = lowpass(rate);
  const bright = rand(2200, 3800);
  const low = rand(38, 50);
  const swell = [rand(2, 3.4), rand(4.5, 7), rand(0, TAU), rand(0, TAU)];
  let phase = 0;
  for (let i = 0; i < d.length; i++) {
    const t = i / rate;
    const white = Math.random() * 2 - 1;
    const crack = crackLp(white, bright) * Math.exp(-t / 0.028) * 1.5;
    const body = bodyLp(white, 1100 * Math.exp(-t / 0.1) + 170) * Math.exp(-t / 0.24) * 3.4;
    phase += (TAU * (low + 70 * Math.exp(-t / 0.05))) / rate;
    const blast = Math.sin(phase) * Math.exp(-t / 0.2) * 0.9;
    const rolling = 0.65 + 0.35 * Math.sin(t * swell[0] * TAU + swell[2]) * Math.sin(t * swell[1] + swell[3]);
    const roll = rollLp(white, 420 * Math.exp(-t / 0.7) + 110) * (1 - Math.exp(-t / 0.06)) * Math.exp(-t / 0.75) * rolling * 2.6;
    // Pushed a little too hard, as real blasts are; this also makes the lows audible on a phone
    d[i] = Math.tanh((crack + body + blast + roll) * 1.7) * Math.min(1, t / 0.0015);
  }
  echo(d, rate, [
    [rand(0.17, 0.24), 0.3, 1400],
    [rand(0.36, 0.48), 0.2, 800],
    [rand(0.66, 0.85), 0.13, 500],
  ]);
  finish(d, rate, 0.95);
}

/** Hundreds of tiny pops, thick at first and then thinning out. */
function crackle(d: Float32Array, rate: number): void {
  const length = d.length / rate - 0.4;
  for (let n = 0; n < 150; n++) {
    const at = Math.floor(length * Math.random() ** 1.4 * rate);
    const loud = 0.15 + Math.random() ** 3;
    const decay = rand(0.0012, 0.004) * rate;
    let last = 0;
    for (let i = 0; i < decay * 6 && at + i < d.length; i++) {
      const white = Math.random() * 2 - 1;
      // The difference between neighbours keeps only the sharp highs
      d[at + i] += (white - last * 0.7) * loud * Math.exp(-i / decay);
      last = white;
    }
  }
  echo(d, rate, [[0.19, 0.22, 2600]]);
  finish(d, rate, 0.8);
}

/** The mortar's thump, then the hiss of the climbing rocket. */
function lift(d: Float32Array, rate: number): void {
  const thumpLp = lowpass(rate);
  const hissLp = lowpass(rate);
  let phase = 0;
  for (let i = 0; i < d.length; i++) {
    const t = i / rate;
    const white = Math.random() * 2 - 1;
    phase += (TAU * (62 + 90 * Math.exp(-t / 0.04))) / rate;
    const thump = Math.sin(phase) * Math.exp(-t / 0.085) + thumpLp(white, 520) * Math.exp(-t / 0.06) * 1.8;
    const hiss = (white - hissLp(white, 1500)) * (1 - Math.exp(-t / 0.12)) * Math.exp(-t / 0.55) * 0.05;
    d[i] = thump * Math.min(1, t / 0.002) + hiss;
  }
  finish(d, rate, 0.8);
}

/** `run` decides when each buffer is computed, so a live show can spread the work out. */
function makeBank(ctx: BaseAudioContext, run: (job: () => void) => void): Bank {
  const bank: Bank = { lift: [], boom: [], crackle: [] };
  const make = (kind: SoundKind, seconds: number, rate: number, fill: (d: Float32Array, rate: number) => void) =>
    run(() => {
      const buffer = ctx.createBuffer(1, Math.round(seconds * rate), rate);
      fill(buffer.getChannelData(0), rate);
      bank[kind].push(buffer);
    });
  // Only the crackle has highs that need the full rate
  for (let i = 0; i < 2; i++) {
    make('lift', 1.7, 24_000, lift);
    make('boom', 3, 24_000, boom);
    make('crackle', 1.9, 44_100, crackle);
    make('boom', 3, 24_000, boom);
  }
  return bank;
}

/* -------------------------------- playing -------------------------------- */

const GAIN: Record<SoundKind, number> = { boom: 0.62, crackle: 0.2, lift: 0.2 };

export interface Mixer {
  /** pan: -1 left to 1 right; size: 1 = an ordinary shell; delay in seconds */
  play(kind: SoundKind, pan: number, size: number, delay: number): void;
  out: GainNode;
}

/** Works on any audio context, so a show can also be rendered to a file. */
export function createMixer(ctx: BaseAudioContext, run: (job: () => void) => void = (job) => job()): Mixer {
  const bank = makeBank(ctx, run);
  // Keeps the finale, with many shells at once, from distorting
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = -16;
  limiter.knee.value = 12;
  limiter.ratio.value = 9;
  limiter.attack.value = 0.005;
  limiter.release.value = 0.22;
  const out = ctx.createGain();
  out.gain.value = VOLUME;
  limiter.connect(out).connect(ctx.destination);

  return {
    out,
    play(kind, pan, size, delay) {
      const list = bank[kind];
      if (!list.length) return;
      const source = ctx.createBufferSource();
      source.buffer = list[Math.floor(Math.random() * list.length)];
      // Bigger shells sound deeper
      source.playbackRate.value = rand(0.92, 1.1) / Math.sqrt(Math.max(0.6, size));
      const gain = ctx.createGain();
      gain.gain.value = GAIN[kind] * size * rand(0.8, 1.05);
      const place = ctx.createStereoPanner();
      place.pan.value = Math.max(-0.7, Math.min(0.7, pan * 0.7));
      source.connect(gain).connect(place).connect(limiter);
      source.start(ctx.currentTime + delay);
    },
  };
}

let ctx: AudioContext | null = null;
let mixer: Mixer | null = null;
let playing = false;
let muted = false;
let notify: ((state: SoundState) => void) | null = null;

const state = (): SoundState => (ctx?.state !== 'running' ? 'blocked' : muted ? 'muted' : 'on');
const changed = () => notify?.(state());

function context(): AudioContext | null {
  if (!ctx && typeof AudioContext !== 'undefined') {
    ctx = new AudioContext();
    ctx.addEventListener('statechange', changed);
  }
  return ctx;
}

/** Call from a tap or key press: from then on the show may make sound. */
export function unlockSound(): void {
  const c = context();
  if (!c || (c.state === 'running' && playing)) return;
  c.resume().then(
    () => {
      // Tapped before the show: allowed now, but no need to keep the audio running until then
      if (!playing) void c.suspend();
    },
    () => {},
  );
}

/** Starts the show's sound; reports whether it can be heard, now and whenever that changes. */
export function startSound(onChange: (state: SoundState) => void): void {
  const c = context();
  if (!c) return;
  playing = true;
  muted = false;
  notify = onChange;
  let turn = 0;
  mixer ??= createMixer(c, (job) => window.setTimeout(job, 120 * ++turn));
  mixer.out.gain.cancelScheduledValues(c.currentTime);
  mixer.out.gain.setValueAtTime(VOLUME, c.currentTime);
  c.resume().catch(() => {});
  changed();
}

export function setMuted(value: boolean): void {
  muted = value;
  if (ctx && mixer) mixer.out.gain.setTargetAtTime(value ? 0 : VOLUME, ctx.currentTime, 0.05);
  changed();
}

export function playSound(kind: SoundKind, pan: number, size: number, delay: number): void {
  // A blocked context would save everything up and play it at once later
  if (playing && mixer && ctx?.state === 'running') mixer.play(kind, pan, size, delay);
}

/** Fades out and lets the audio hardware rest. */
export function stopSound(): void {
  playing = false;
  notify = null;
  if (!ctx || !mixer) return;
  mixer.out.gain.setTargetAtTime(0, ctx.currentTime, 0.25);
  window.setTimeout(() => {
    if (!playing) void ctx?.suspend();
  }, 1200);
}
