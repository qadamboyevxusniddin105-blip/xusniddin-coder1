import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import {
  DEFAULT_MUSIC_SETTINGS,
  MusicSettings,
  Song,
  subscribeMusicSettings,
  subscribeSongs,
} from '../lib/music';

interface Props {
  isDark: boolean;
}

/** Below this many songs the ring is filled by repeating them. */
const MIN_RING_CARDS = 12;
const LOADER_MIN_MS = 1100;
const RISE_MS = 900;
const MORPH_MS = 1500;
const FRICTION = 3.2; // velocity decay per second
const AUTO_ADVANCE_MS = 3200; // idle time before moving to the next card
/** Angle between neighbouring cards on the (concave) carousel. */
const STEP_V = (28 * Math.PI) / 180;
const SCRAMBLE = 'abcdefghijklmnopqrstuvwxyz';

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
/** Signed distance in cards from the front, wrapped to [-n/2, n/2). */
const wrapCards = (d: number, n: number) => ((((d + n / 2) % n) + n) % n) - n / 2;

const cardSize = (w: number, h: number) => clamp(Math.min(w * 0.46, h * 0.52), 110, 260);

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Resolve once every cover has loaded (or failed), reporting progress 0..1. */
function preloadCovers(urls: string[], onProgress: (p: number) => void): Promise<void> {
  const unique = Array.from(new Set(urls));
  if (unique.length === 0) {
    onProgress(1);
    return Promise.resolve();
  }
  let done = 0;
  return Promise.all(
    unique.map(
      (src) =>
        new Promise<void>((resolve) => {
          const img = new Image();
          const finish = () => {
            done += 1;
            onProgress(done / unique.length);
            resolve();
          };
          img.onload = finish;
          img.onerror = finish;
          img.src = src;
        }),
    ),
  ).then(() => undefined);
}

export const MusicPage: React.FC<Props> = ({ isDark }) => {
  const [songs, setSongs] = useState<Song[] | null>(null);
  const [settings, setSettings] = useState<MusicSettings>(DEFAULT_MUSIC_SETTINGS);
  const [loadError, setLoadError] = useState(false);
  const [runId, setRunId] = useState(0);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const timeout = window.setTimeout(() => setLoadError(true), 10000);
    const u1 = subscribeSongs(
      (s) => {
        window.clearTimeout(timeout);
        setLoadError(false);
        setSongs(s);
      },
      () => setLoadError(true),
    );
    const u2 = subscribeMusicSettings(setSettings);
    return () => {
      window.clearTimeout(timeout);
      u1();
      u2();
    };
  }, []);

  useEffect(() => {
    document.title = 'Music | xusniddin coder';
    return () => {
      document.title = 'xusniddin coder';
    };
  }, []);

  const artists = useMemo(
    () => new Set((songs ?? []).map((s) => s.artist.trim().toLowerCase()).filter(Boolean)).size,
    [songs],
  );

  const replay = () => {
    setLoaded(false);
    setRunId((n) => n + 1);
  };

  const muted = isDark ? 'text-zinc-400' : 'text-zinc-500';

  return (
    <section className="px-4 pt-24 sm:px-6 sm:pt-28 max-w-6xl mx-auto" aria-labelledby="music-title">
      {/* Header: scrambled title + loading counter / replay */}
      <div className="flex items-start justify-between gap-4 mb-5 sm:mb-6 min-h-[64px]">
        <ScrambleTitle
          key={`t-${runId}`}
          text={settings.title}
          className={`text-3xl sm:text-5xl font-semibold tracking-tight ${isDark ? 'text-white' : 'text-[#111111]'}`}
        />
        {loaded ? (
          <button
            type="button"
            onClick={replay}
            className={`mt-2 inline-flex shrink-0 items-center gap-1.5 text-xs sm:text-sm font-medium cursor-pointer transition-colors ${
              isDark ? 'text-zinc-400 hover:text-white' : 'text-zinc-500 hover:text-black'
            }`}
          >
            <RotateCcw className="h-3.5 w-3.5" /> Replay
          </button>
        ) : null}
      </div>

      <MusicStage
        key={`s-${runId}`}
        songs={songs}
        failed={loadError && songs === null}
        isDark={isDark}
        onLoaded={() => setLoaded(true)}
      />

      {/* Description + stats */}
      <div className="mt-6 sm:mt-8 grid gap-6 sm:grid-cols-[1fr_auto] sm:items-end">
        <p className={`max-w-xl text-sm sm:text-base leading-relaxed ${muted}`}>
          <span className={isDark ? 'text-zinc-100' : 'text-[#111111]'}>Songs I play on repeat.</span>{' '}
          {settings.subtitle}
        </p>
        <dl className="flex gap-10">
          <Stat value={songs?.length ?? 0} label="Songs" isDark={isDark} />
          <Stat value={artists} label="Artists" isDark={isDark} />
        </dl>
      </div>

      {/* Plain list for screen readers and search engines */}
      {songs && songs.length > 0 && (
        <ul className="sr-only">
          {songs.map((s) => (
            <li key={s.id}>
              {s.url ? <a href={s.url}>{`${s.title} — ${s.artist}`}</a> : `${s.title} — ${s.artist}`}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

const Stat: React.FC<{ value: number; label: string; isDark: boolean }> = ({ value, label, isDark }) => (
  <div>
    <dd className={`text-2xl sm:text-3xl font-medium tabular-nums ${isDark ? 'text-white' : 'text-[#111111]'}`}>
      {value}
    </dd>
    <dt className={`mt-1 font-mono-code text-[10px] uppercase tracking-[0.25em] ${isDark ? 'text-zinc-500' : 'text-zinc-400'}`}>
      {label}
    </dt>
  </div>
);

/** Text that types itself in while unresolved letters flicker. */
const ScrambleTitle: React.FC<{ text: string; className?: string }> = ({ text, className }) => {
  const [shown, setShown] = useState(() => (prefersReducedMotion() ? text : ''));

  useEffect(() => {
    if (prefersReducedMotion()) {
      setShown(text);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const typeMs = 45 * text.length;
    const resolveDelay = 350;
    const tick = (now: number) => {
      const t = now - start;
      const typed = Math.min(text.length, Math.floor(t / 45) + 1);
      const resolved = clamp(Math.floor((t - resolveDelay) / 55), 0, text.length);
      let out = '';
      for (let i = 0; i < typed; i++) {
        const ch = text[i];
        out += i < resolved || ch === ' ' || /[.,!?]/.test(ch)
          ? ch
          : SCRAMBLE[Math.floor(Math.random() * SCRAMBLE.length)];
      }
      setShown(out);
      if (resolved < text.length || t < typeMs) raf = requestAnimationFrame(tick);
      else setShown(text);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [text]);

  return (
    <h1 id="music-title" className={className} aria-label={text}>
      <span aria-hidden="true">{shown}</span>
      {shown.length < text.length && <span aria-hidden="true" className="animate-pulse">_</span>}
    </h1>
  );
};

/** Three-digit counter whose changing digits flicker like a split-flap. */
const LoaderCounter: React.FC<{ value: number; isDark: boolean }> = ({ value, isDark }) => {
  const [, force] = useState(0);
  useEffect(() => {
    if (value >= 100) return;
    const id = window.setInterval(() => force((n) => n + 1), 60);
    return () => window.clearInterval(id);
  }, [value]);
  const target = String(Math.round(value)).padStart(3, '0');
  const digits = target
    .split('')
    .map((d, i) => (value < 100 && i === 2 && Math.random() < 0.6 ? String(Math.floor(Math.random() * 10)) : d))
    .join('');
  return (
    <div className="text-right" role="status" aria-live="polite" aria-label={`Loading songs ${Math.round(value)}%`}>
      <div className={`font-mono-code text-4xl sm:text-5xl tabular-nums leading-none ${isDark ? 'text-white' : 'text-[#111111]'}`}>
        {digits}
        <sup className="ml-0.5 align-top text-xs">%</sup>
      </div>
      <div className={`mt-2 font-mono-code text-[10px] uppercase tracking-[0.3em] ${isDark ? 'text-zinc-500' : 'text-zinc-400'}`}>
        Loading songs
      </div>
    </div>
  );
};

interface StageProps {
  songs: Song[] | null;
  failed: boolean;
  isDark: boolean;
  onLoaded: () => void;
}

type Phase = 'loading' | 'intro' | 'ready';

const MusicStage: React.FC<StageProps> = ({ songs, failed, isDark, onLoaded }) => {
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<Phase>('loading');
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const bgRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);

  // Cards shown on the ring (songs repeated when there are only a few)
  const ring = useMemo(() => {
    if (!songs || songs.length === 0) return [] as Song[];
    const out: Song[] = [];
    while (out.length < Math.max(MIN_RING_CARDS, songs.length)) out.push(...songs);
    return out.slice(0, Math.max(MIN_RING_CARDS, songs.length));
  }, [songs]);

  // Loading: real image progress, but never faster than LOADER_MIN_MS
  useEffect(() => {
    if (!songs) return;
    let imgP = 0;
    let raf = 0;
    let finished = false;
    const start = performance.now();
    const reduce = prefersReducedMotion();
    preloadCovers(songs.map((s) => s.cover), (p) => (imgP = p)).then(() => (finished = true));
    const tick = (now: number) => {
      const timeP = reduce ? 1 : clamp((now - start) / LOADER_MIN_MS, 0, 1);
      const p = Math.min(timeP, finished ? 1 : imgP * 0.99);
      setProgress(p * 100);
      if (p >= 1) {
        setPhase(reduce ? 'ready' : 'intro');
        onLoaded();
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [songs]);

  // Motion state lives in refs so the animation loop never re-renders React
  // rot is measured in cards; target is the card the carousel settles on
  const motion = useRef({
    rot: 0,
    vel: 0,
    target: null as number | null,
    lastAdvance: 0,
    dragging: false,
    lastX: 0,
    lastT: 0,
    moved: 0,
  });

  // Animation loop: flat ring rising from below -> concave carousel seen from inside
  useEffect(() => {
    if (phase === 'loading' || ring.length === 0) return;
    const stage = stageRef.current;
    if (!stage) return;
    const n = ring.length;
    const ringStep = (Math.PI * 2) / n;
    const reduce = prefersReducedMotion();
    const introStart = performance.now();
    let last = introStart;
    let raf = 0;
    let readySignalled = phase === 'ready';

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const w = stage.clientWidth;
      const h = stage.clientHeight;
      const cw = cardSize(w, h);
      const ch = cw * 1.08;
      const radius = (cw * 1.06) / Math.sin(STEP_V);
      const rr = Math.min(w, h) * 0.62;

      const elapsed = reduce ? Infinity : now - introStart;
      const rise = easeOut(clamp(elapsed / RISE_MS, 0, 1));
      const morph = easeInOut(clamp((elapsed - RISE_MS * 0.55) / MORPH_MS, 0, 1));
      if (!readySignalled && morph >= 1) {
        readySignalled = true;
        setPhase('ready');
      }

      const m = motion.current;
      if (morph < 1) {
        // spin quickly while the ring rises, slowing to a stop
        m.rot += dt * lerp(3, 0.4, morph);
        m.target = null;
      } else if (!m.dragging) {
        if (Math.abs(m.vel) > 0.6) {
          m.rot += m.vel * dt;
          m.vel *= Math.exp(-FRICTION * dt);
          m.target = null;
        } else {
          m.vel = 0;
          if (m.target === null) {
            m.target = Math.round(m.rot);
            m.lastAdvance = now;
          }
          if (!reduce && now - m.lastAdvance > AUTO_ADVANCE_MS) {
            m.target += 1;
            m.lastAdvance = now;
          }
          m.rot += (m.target - m.rot) * Math.min(1, dt * 6);
        }
      }

      if (bgRef.current) {
        const bgT = clamp((elapsed - RISE_MS * 0.4) / 700, 0, 1);
        bgRef.current.style.opacity = String(bgT);
        bgRef.current.style.transform = `scale(${lerp(1.08, 1, easeOut(bgT))})`;
      }
      if (hintRef.current) hintRef.current.style.opacity = morph >= 1 ? '1' : '0';

      const ringY = lerp(h * 0.95 + rr, h * 0.5 + rr * 0.55, rise);
      for (let i = 0; i < n; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;
        const d = wrapCards(i - m.rot, n);
        // Ring: a flat wheel, cards pointing outwards
        const aR = d * ringStep;
        const rx = rr * Math.sin(aR);
        const ry = ringY - rr * Math.cos(aR) - h / 2;
        // Carousel: cards on the inside of a cylinder, camera at its centre
        const aC = d * STEP_V;
        const cx = radius * Math.sin(aC);
        const cz = radius * (1 - Math.cos(aC));
        const visible = clamp((1.35 - Math.abs(aC)) / 0.35, 0, 1);

        const x = lerp(rx, cx, morph);
        const y = lerp(ry, 0, morph);
        const z = lerp(0, cz, morph);
        const rotZ = lerp(aR, 0, morph);
        const rotY = lerp(0, -aC, morph);
        const s = lerp(0.42, 1, morph);
        const opacity = lerp(1, visible, morph);

        el.style.width = `${cw}px`;
        el.style.height = `${ch}px`;
        el.style.marginLeft = `${-cw / 2}px`;
        el.style.marginTop = `${-ch / 2}px`;
        el.style.transform = `translate3d(${x}px, ${y}px, ${z}px) rotateY(${rotY}rad) rotateZ(${rotZ}rad) scale(${s})`;
        el.style.opacity = String(opacity);
        el.style.visibility = opacity < 0.01 ? 'hidden' : 'visible';
        el.style.pointerEvents = morph >= 1 && Math.abs(d) < 1.5 ? 'auto' : 'none';
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [phase === 'loading', ring.length]); // eslint-disable-line react-hooks/exhaustive-deps

  // Drag / swipe to spin
  const pxPerCard = () => {
    const stage = stageRef.current;
    return cardSize(stage?.clientWidth ?? 300, stage?.clientHeight ?? 400) * 1.06;
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (phase !== 'ready') return;
    const m = motion.current;
    m.dragging = true;
    m.lastX = e.clientX;
    m.lastT = performance.now();
    m.vel = 0;
    m.moved = 0;
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const m = motion.current;
    if (!m.dragging) return;
    const now = performance.now();
    const dx = e.clientX - m.lastX;
    const dCards = -dx / pxPerCard();
    m.rot += dCards;
    m.moved += Math.abs(dx);
    const dt = Math.max(1, now - m.lastT) / 1000;
    m.vel = lerp(m.vel, dCards / dt, 0.4);
    m.lastX = e.clientX;
    m.lastT = now;
  };
  const endDrag = () => {
    const m = motion.current;
    if (!m.dragging) return;
    m.dragging = false;
    m.target = null;
    if (performance.now() - m.lastT > 80) m.vel = 0;
  };

  const spinBy = useCallback((cards: number) => {
    const m = motion.current;
    m.vel = 0;
    m.target = Math.round(m.rot) + cards;
    m.lastAdvance = performance.now();
  }, []);

  const onCardClick = (song: Song, index: number) => {
    if (motion.current.moved > 6) return; // it was a drag
    const d = wrapCards(index - motion.current.rot, ring.length);
    if (Math.abs(d) > 0.5) {
      spinBy(Math.round(d));
      return;
    }
    if (song.url) window.open(song.url, '_blank', 'noopener,noreferrer');
  };

  const showStage = phase !== 'loading';
  const empty = songs !== null && songs.length === 0;

  return (
    <div className="relative">
      {/* Loader sits on the page itself, above where the stage appears */}
      {!showStage && (
        <div className="absolute right-0 -top-[76px] sm:-top-[84px] z-10">
          {failed ? (
            <p className="text-xs text-amber-500">Couldn't load songs. Check your connection.</p>
          ) : (
            <LoaderCounter value={progress} isDark={isDark} />
          )}
        </div>
      )}

      <div
        ref={stageRef}
        role="region"
        aria-roledescription="carousel"
        aria-label="Songs on repeat. Drag or use arrow keys to spin."
        tabIndex={0}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') spinBy(1);
          if (e.key === 'ArrowLeft') spinBy(-1);
        }}
        className="relative aspect-[4/5] sm:aspect-[16/9] w-full overflow-hidden rounded-3xl sm:rounded-[36px] select-none touch-pan-y outline-none focus-visible:ring-2 focus-visible:ring-sky-400 cursor-grab active:cursor-grabbing"
        style={{ perspective: '900px' }}
      >
        <div ref={bgRef} className="absolute inset-0" style={{ opacity: 0 }}>
          <StageBackdrop isDark={isDark} />
        </div>

        {empty && showStage && (
          <div className="absolute inset-0 flex items-center justify-center p-8 text-center">
            <p className={`text-sm ${isDark ? 'text-zinc-300' : 'text-zinc-700'}`}>No songs here yet — check back soon.</p>
          </div>
        )}

        <div className="absolute inset-0" style={{ transformStyle: 'preserve-3d' }}>
          {showStage &&
            ring.map((song, i) => (
              <div
                key={`${song.id}-${i}`}
                ref={(el) => {
                  cardRefs.current[i] = el;
                }}
                onClick={() => onCardClick(song, i)}
                className="absolute left-1/2 top-1/2 will-change-transform"
                style={{ backfaceVisibility: 'hidden', transformStyle: 'preserve-3d', opacity: 0 }}
              >
                <SongCard song={song} />
              </div>
            ))}
        </div>

        <div
          ref={hintRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-3 text-center font-mono-code text-[10px] uppercase tracking-[0.3em] text-white/80 transition-opacity duration-700 [text-shadow:0_1px_3px_rgba(0,0,0,0.35)]"
          style={{ opacity: 0 }}
        >
          ← drag to spin →
        </div>
      </div>
    </div>
  );
};

const SongCard: React.FC<{ song: Song }> = ({ song }) => {
  const [broken, setBroken] = useState(false);
  return (
    <div className="relative h-full w-full overflow-hidden rounded-2xl bg-zinc-800 shadow-[0_18px_40px_-12px_rgba(0,0,0,0.55)] ring-1 ring-white/40">
      {broken ? (
        <div className="absolute inset-0 bg-gradient-to-br from-sky-400 via-indigo-400 to-fuchsia-400" />
      ) : (
        <img
          src={song.cover}
          alt=""
          draggable={false}
          onError={() => setBroken(true)}
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/40 to-transparent px-3 pb-2.5 pt-8">
        <p className="truncate text-[13px] font-semibold leading-tight text-white">{song.title}</p>
        <p className="truncate text-[11px] leading-tight text-white/75">{song.artist}</p>
      </div>
    </div>
  );
};

/** Sky scene drawn with CSS/SVG in the site's own palette. */
const StageBackdrop: React.FC<{ isDark: boolean }> = ({ isDark }) => (
  <div
    className={`absolute inset-0 ${
      isDark
        ? 'bg-gradient-to-b from-[#0b1630] via-[#13203d] to-[#1d2b4a]'
        : 'bg-gradient-to-b from-[#9fd3fb] via-[#C4E3FD] to-[#EEF7FE]'
    }`}
  >
    {isDark ? (
      <div
        className="absolute inset-0 opacity-70"
        style={{
          backgroundImage:
            'radial-gradient(1px 1px at 12% 18%, #fff, transparent), radial-gradient(1px 1px at 32% 8%, #fff, transparent), radial-gradient(1.5px 1.5px at 58% 22%, #fff, transparent), radial-gradient(1px 1px at 78% 12%, #fff, transparent), radial-gradient(1px 1px at 88% 34%, #fff, transparent), radial-gradient(1.5px 1.5px at 22% 40%, #fff, transparent), radial-gradient(1px 1px at 46% 46%, #fff, transparent), radial-gradient(1px 1px at 68% 52%, #fff, transparent)',
        }}
      />
    ) : (
      <>
        <div className="absolute -top-10 left-[8%] h-40 w-72 rounded-full bg-white/70 blur-2xl" />
        <div className="absolute top-[18%] right-[6%] h-32 w-64 rounded-full bg-white/60 blur-2xl" />
        <div className="absolute top-[42%] left-[30%] h-24 w-56 rounded-full bg-white/40 blur-2xl" />
      </>
    )}
    <svg className="absolute inset-x-0 bottom-0 h-[34%] w-full" viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true">
      <path
        d="M0 70 C 60 40, 110 50, 160 62 S 260 40, 320 55 S 380 60, 400 50 L400 120 L0 120 Z"
        fill={isDark ? '#1b3a3a' : '#8fcf9a'}
        opacity="0.9"
      />
      <path
        d="M0 92 C 70 70, 140 86, 210 80 S 330 70, 400 84 L400 120 L0 120 Z"
        fill={isDark ? '#12302c' : '#5fae6e'}
      />
    </svg>
  </div>
);
