import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ExternalLink, Loader2, Moon, Pause, Play, RotateCcw, SkipBack, SkipForward, Sun } from 'lucide-react';
import { SkyBackdrop, SkyMode, skyModeNow } from './SkyBackdrop';
import {
  DEFAULT_MUSIC_SETTINGS,
  MusicSettings,
  Song,
  findPreview,
  subscribeMusicSettings,
  subscribeSongs,
} from '../lib/music';
import { isAudioRef, resolveAudio } from '../lib/audio';
import { isMediaRef, resolveImageSrc } from '../lib/media';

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
/** Angle between neighbouring cards on the wheel. */
const STEP = (17 * Math.PI) / 180;
/** Cards further from the front than this are always outside the stage. */
const MAX_VISIBLE = 5;
const SCRAMBLE = 'abcdefghijklmnopqrstuvwxyz';

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
/** Signed distance in cards from the front, wrapped to [-n/2, n/2). */
const wrapCards = (d: number, n: number) => ((((d + n / 2) % n) + n) % n) - n / 2;

/**
 * The covers sit upright on the rim of a big wheel whose top shows in the stage, so each
 * neighbour leans a little more, like the numbers on a speedometer.
 */
function wheelOf(w: number, h: number) {
  const cw = clamp(Math.min(w * 0.46, h * 0.52), 110, 260);
  const ch = cw * 1.08;
  // Bottom corners of neighbouring cards almost touch
  const radius = (cw * 1.03) / 2 / Math.tan(STEP / 2) + ch / 2;
  return { cw, ch, radius, axisY: h * 0.47 + radius };
}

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

/** A tiny silent WAV, played inside the tap so iOS lets us start audio later. */
const SILENT_WAV =
  'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';

interface Source {
  url: string;
  /** Short preview clip rather than the full song */
  preview: boolean;
}

const sourceCache = new Map<string, Promise<Source | null>>();
const isPreviewUrl = (u: string) => /(^|\.)itunes\.apple\.com\/|mzstatic\.com\//i.test(u);

/** Where to play a song from: uploaded file, admin link, or an iTunes preview found by name. */
function sourceFor(song: Song): Promise<Source | null> {
  const key = `${song.id}|${song.audio ?? ''}|${song.title}|${song.artist}`;
  let p = sourceCache.get(key);
  if (!p) {
    p = (async () => {
      if (song.audio) {
        if (isAudioRef(song.audio)) return { url: await resolveAudio(song.audio), preview: false };
        return { url: song.audio, preview: isPreviewUrl(song.audio) };
      }
      const preview = await findPreview(song);
      return preview ? { url: preview, preview: true } : null;
    })();
    p.catch(() => sourceCache.delete(key));
    sourceCache.set(key, p);
  }
  return p.catch(() => null);
}

/** Sources that are cheap to look up ahead of a tap (no big download). */
const isLight = (song: Song) => !song.audio || !isAudioRef(song.audio);

const formatTime = (sec: number) => {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  return `${m}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
};

type PlayerStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'unavailable';

export interface StageApi {
  spinBy: (cards: number) => void;
}

export const MusicPage: React.FC<Props> = ({ isDark }) => {
  const [songs, setSongs] = useState<Song[] | null>(null);
  const [settings, setSettings] = useState<MusicSettings>(DEFAULT_MUSIC_SETTINGS);
  const [loadError, setLoadError] = useState(false);
  const [retryKey, setRetryKey] = useState(0);
  const [runId, setRunId] = useState(0);
  const [loaded, setLoaded] = useState(false);
  // Sun by day, moon by night (visitor's clock); the stage button switches it
  const [sky, setSky] = useState<SkyMode>(skyModeNow);

  // ---- Player ----
  const audioRef = useRef<HTMLAudioElement>(null);
  const stageApi = useRef<StageApi | null>(null);
  const [front, setFront] = useState<Song | null>(null);
  const [wantPlay, setWantPlay] = useState(false);
  const [status, setStatus] = useState<PlayerStatus>('idle');
  const [isPreview, setIsPreview] = useState(false);
  const [time, setTime] = useState({ cur: 0, dur: 0 });
  const loadedId = useRef<string | null>(null);
  const skips = useRef(0);
  const wantPlayRef = useRef(wantPlay);
  wantPlayRef.current = wantPlay;

  // Follow the card in front: load its audio, and keep playing if we were
  useEffect(() => {
    const a = audioRef.current;
    if (!a || !front) return;
    let cancelled = false;
    const song = front;
    const timer = window.setTimeout(async () => {
      if (!wantPlay) {
        if (!a.paused) a.pause();
        if (loadedId.current === song.id) return;
        setTime({ cur: 0, dur: 0 });
        if (!isLight(song)) {
          setStatus('idle');
          setIsPreview(false);
          return;
        }
        const src = await sourceFor(song);
        if (cancelled) return;
        if (!src) {
          setStatus('unavailable');
          return;
        }
        a.src = src.url;
        loadedId.current = song.id;
        setIsPreview(src.preview);
        setStatus('paused');
        return;
      }
      if (loadedId.current !== song.id) {
        setStatus('loading');
        setTime({ cur: 0, dur: 0 });
        const src = await sourceFor(song);
        if (cancelled) return;
        if (!src) {
          setStatus('unavailable');
          // Move on to the next song that can play, but never loop forever
          if (songs && songs.length > 1 && skips.current < songs.length) {
            skips.current += 1;
            window.setTimeout(() => wantPlayRef.current && stageApi.current?.spinBy(1), 900);
          } else {
            setWantPlay(false);
          }
          return;
        }
        a.src = src.url;
        loadedId.current = song.id;
        setIsPreview(src.preview);
      }
      try {
        await a.play();
      } catch {
        if (!cancelled) {
          setWantPlay(false);
          setStatus('paused');
        }
      }
    }, wantPlay ? 250 : 0);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [front?.id, front?.audio, wantPlay]); // eslint-disable-line react-hooks/exhaustive-deps

  const togglePlay = useCallback(() => {
    const a = audioRef.current;
    if (!a || !front) return;
    if (wantPlayRef.current) {
      a.pause();
      setWantPlay(false);
      return;
    }
    skips.current = 0;
    // Start playback inside the tap itself; mobile browsers only allow sound from a gesture
    if (loadedId.current === front.id && a.src) {
      a.play().catch(() => {});
    } else {
      loadedId.current = null;
      a.src = SILENT_WAV;
      a.play().catch(() => {});
    }
    setWantPlay(true);
  }, [front]);

  const next = useCallback(() => stageApi.current?.spinBy(1), []);
  const prev = useCallback(() => {
    const a = audioRef.current;
    if (a && a.currentTime > 3 && wantPlayRef.current) a.currentTime = 0;
    else stageApi.current?.spinBy(-1);
  }, []);

  const onEnded = () => {
    if (!songs || songs.length <= 1) {
      const a = audioRef.current;
      if (a) {
        a.currentTime = 0;
        a.play().catch(() => setWantPlay(false));
      }
      return;
    }
    next();
  };

  // Lock screen / headphone controls
  useEffect(() => {
    if (!('mediaSession' in navigator) || !front) return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: front.title,
      artist: front.artist,
      artwork: [{ src: front.cover, sizes: '600x600' }],
    });
    const set = (action: MediaSessionAction, fn: (() => void) | null) => {
      try {
        navigator.mediaSession.setActionHandler(action, fn);
      } catch {
        /* unsupported action */
      }
    };
    set('play', () => !wantPlayRef.current && togglePlay());
    set('pause', () => wantPlayRef.current && togglePlay());
    set('nexttrack', next);
    set('previoustrack', prev);
  }, [front, togglePlay, next, prev]);

  // Stop the music when leaving the page
  useEffect(() => () => audioRef.current?.pause(), []);

  useEffect(() => {
    setLoadError(false);
    const timeout = window.setTimeout(() => setLoadError(true), 10000);
    let latest = 0;
    const u1 = subscribeSongs(
      (list) => {
        window.clearTimeout(timeout);
        setLoadError(false);
        // Covers uploaded in the admin are stored as "media:<id>": turn them into image data
        const run = ++latest;
        Promise.all(
          list.map(async (song) =>
            isMediaRef(song.cover) ? { ...song, cover: await resolveImageSrc(song.cover).catch(() => '') } : song,
          ),
        ).then((resolved) => run === latest && setSongs(resolved));
      },
      () => setLoadError(true),
    );
    const u2 = subscribeMusicSettings(setSettings);
    return () => {
      window.clearTimeout(timeout);
      u1();
      u2();
    };
  }, [retryKey]);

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
    audioRef.current?.pause();
    setWantPlay(false);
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
        onRetry={() => setRetryKey((k) => k + 1)}
        isDark={isDark}
        onLoaded={() => setLoaded(true)}
        onFront={setFront}
        apiRef={stageApi}
        playing={wantPlay && status === 'playing'}
        holdAutoAdvance={wantPlay}
        onTogglePlay={togglePlay}
        sky={sky}
        onSkyChange={setSky}
      />

      <audio
        ref={audioRef}
        preload="none"
        onPlaying={() => {
          if (audioRef.current?.src === SILENT_WAV) return;
          skips.current = 0;
          setStatus('playing');
        }}
        onPause={() => setStatus((s) => (s === 'playing' ? 'paused' : s))}
        onWaiting={() => wantPlayRef.current && setStatus('loading')}
        onEnded={() => audioRef.current?.src !== SILENT_WAV && onEnded()}
        onTimeUpdate={(e) => setTime({ cur: e.currentTarget.currentTime, dur: e.currentTarget.duration || 0 })}
        onLoadedMetadata={(e) => setTime({ cur: e.currentTarget.currentTime, dur: e.currentTarget.duration || 0 })}
        onError={() => {
          const a = audioRef.current;
          if (!a || !a.src || a.src === SILENT_WAV || !wantPlayRef.current) return;
          loadedId.current = null;
          setStatus('unavailable');
          setWantPlay(false);
        }}
      />

      {loaded && front && (
        <NowPlaying
          song={front}
          status={status}
          wantPlay={wantPlay}
          isPreview={isPreview}
          time={time}
          isDark={isDark}
          onToggle={togglePlay}
          onPrev={prev}
          onNext={next}
          onSeek={(t) => {
            const a = audioRef.current;
            if (a && Number.isFinite(t)) a.currentTime = t;
          }}
        />
      )}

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

interface NowPlayingProps {
  song: Song;
  status: PlayerStatus;
  wantPlay: boolean;
  isPreview: boolean;
  time: { cur: number; dur: number };
  isDark: boolean;
  onToggle: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSeek: (t: number) => void;
}

const NowPlaying: React.FC<NowPlayingProps> = ({
  song, status, wantPlay, isPreview, time, isDark, onToggle, onPrev, onNext, onSeek,
}) => {
  const loading = wantPlay && status === 'loading';
  const pct = time.dur > 0 ? (time.cur / time.dur) * 100 : 0;
  const ghost = isDark ? 'text-zinc-300 hover:bg-white/10 hover:text-white' : 'text-zinc-600 hover:bg-black/5 hover:text-black';
  const note =
    status === 'unavailable' ? 'No audio for this song' : loading ? 'Loading…' : isPreview ? '30s preview' : null;

  const timeCls = `shrink-0 font-mono-code text-[11px] tabular-nums ${isDark ? 'text-zinc-500' : 'text-zinc-400'}`;

  return (
    <div
      className={`mt-4 rounded-2xl border p-3 sm:p-4 ${
        isDark ? 'border-zinc-800 bg-zinc-900/80' : 'border-zinc-200 bg-white/80'
      } backdrop-blur`}
      aria-label="Player"
    >
      {/* Song + controls */}
      <div className="flex items-center gap-2.5 sm:gap-4">
        <img src={song.cover} alt="" className="h-11 w-11 shrink-0 rounded-xl object-cover sm:h-14 sm:w-14" />
        <div className="min-w-0 flex-1">
          <p className={`truncate text-sm font-semibold sm:text-base ${isDark ? 'text-white' : 'text-[#111111]'}`}>{song.title}</p>
          <p className={`truncate text-xs sm:text-sm ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}>
            {song.artist}
            {note && <span className={status === 'unavailable' ? 'text-amber-500' : ''}> · {note}</span>}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-0.5 sm:gap-1">
          <button type="button" onClick={onPrev} aria-label="Previous song" className={`rounded-full p-1.5 cursor-pointer sm:p-2 ${ghost}`}>
            <SkipBack className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={onToggle}
            aria-label={wantPlay ? 'Pause' : 'Play'}
            className={`flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full cursor-pointer transition-transform active:scale-95 ${
              isDark ? 'bg-[#E2F16D] text-[#111111]' : 'bg-[#111111] text-white'
            }`}
          >
            {loading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : wantPlay ? (
              <Pause className="h-5 w-5" fill="currentColor" />
            ) : (
              <Play className="ml-0.5 h-5 w-5" fill="currentColor" />
            )}
          </button>
          <button type="button" onClick={onNext} aria-label="Next song" className={`rounded-full p-1.5 cursor-pointer sm:p-2 ${ghost}`}>
            <SkipForward className="h-5 w-5" />
          </button>
          {song.url && (
            <a
              href={song.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open full song"
              title="Open full song"
              className={`hidden rounded-full p-2 sm:block ${ghost}`}
            >
              <ExternalLink className="h-4 w-4" />
            </a>
          )}
        </div>
      </div>

      {/* Progress: its own full-width row so nothing overlaps on phones */}
      <div className="mt-3 flex items-center gap-3">
        <span className={timeCls}>{formatTime(time.cur)}</span>
        <input
          type="range"
          min={0}
          max={time.dur || 1}
          step={0.1}
          value={Math.min(time.cur, time.dur || 1)}
          disabled={!time.dur}
          onChange={(e) => onSeek(Number(e.target.value))}
          aria-label="Seek"
          className={`music-seek h-1 min-w-0 flex-1 cursor-pointer appearance-none rounded-full disabled:cursor-default ${isDark ? 'text-[#E2F16D]' : 'text-[#111111]'}`}
          style={{
            background: `linear-gradient(to right, ${isDark ? '#E2F16D' : '#111111'} ${pct}%, ${isDark ? '#3f3f46' : '#e4e4e7'} ${pct}%)`,
          }}
        />
        <span className={timeCls}>{formatTime(time.dur)}</span>
      </div>
    </div>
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
  onRetry: () => void;
  isDark: boolean;
  onLoaded: () => void;
  /** Called with the song whose card is in front */
  onFront: (song: Song | null) => void;
  apiRef: React.MutableRefObject<StageApi | null>;
  playing: boolean;
  /** Don't move to the next card on its own (music is playing) */
  holdAutoAdvance: boolean;
  onTogglePlay: () => void;
  sky: SkyMode;
  onSkyChange: (mode: SkyMode) => void;
}

type Phase = 'loading' | 'intro' | 'ready';

const MusicStage: React.FC<StageProps> = ({
  songs, failed, onRetry, isDark, onLoaded, onFront, apiRef, playing, holdAutoAdvance, onTogglePlay, sky, onSkyChange,
}) => {
  const [frontCard, setFrontCard] = useState(-1);
  const holdRef = useRef(holdAutoAdvance);
  holdRef.current = holdAutoAdvance;
  const onFrontRef = useRef(onFront);
  onFrontRef.current = onFront;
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

  // Animation loop: a small ring of all covers rises from below, then we zoom in on its top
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
    let frontIdx = -1;
    let introDone = false;
    let lastSig = '';

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const w = stage.clientWidth;
      const h = stage.clientHeight;
      const { cw, ch, radius, axisY } = wheelOf(w, h);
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
          if (holdRef.current) m.lastAdvance = now;
          if (!reduce && now - m.lastAdvance > AUTO_ADVANCE_MS) {
            m.target += 1;
            m.lastAdvance = now;
          }
          m.rot += (m.target - m.rot) * Math.min(1, dt * 6);
          if (Math.abs(m.target - m.rot) < 1e-3) m.rot = m.target;
        }
      }

      // Backdrop fade-in and hint: only touch the DOM while they change
      if (!introDone) {
        if (bgRef.current) {
          const bgT = clamp((elapsed - RISE_MS * 0.4) / 700, 0, 1);
          bgRef.current.style.opacity = String(bgT);
          bgRef.current.style.transform = `scale(${lerp(1.08, 1, easeOut(bgT))})`;
        }
        if (hintRef.current) hintRef.current.style.opacity = morph >= 1 ? '1' : '0';
        if (morph >= 1 && elapsed > RISE_MS * 0.4 + 700) introDone = true;
      }

      if (morph >= 1) {
        const f = (((Math.round(m.target ?? m.rot) % n) + n) % n);
        if (f !== frontIdx) {
          frontIdx = f;
          setFrontCard(f);
          onFrontRef.current(ring[f] ?? null);
        }
      }

      // Nothing moved since the last frame: skip all style writes (keeps idle CPU near zero)
      const sig = `${m.rot.toFixed(4)}|${w}|${h}|${rise}|${morph}`;
      if (sig === lastSig) {
        raf = requestAnimationFrame(frame);
        return;
      }
      lastSig = sig;

      // Between the small ring and the big wheel only the size changes, so it reads as a zoom
      const size = Math.pow(radius / rr, morph) * rr;
      const grown = (size - rr) / (radius - rr);
      const step = lerp(ringStep, STEP, grown);
      const centreY = lerp(lerp(h * 0.95 + rr, h * 0.5 + rr * 0.55, rise), axisY, grown);
      const scale = lerp(0.42, 1, grown);
      for (let i = 0; i < n; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;
        const d = wrapCards(i - m.rot, n);
        const angle = d * step;
        const hidden = Math.abs(angle) > Math.PI || (morph >= 1 && Math.abs(d) > MAX_VISIBLE);
        el.style.visibility = hidden ? 'hidden' : 'visible';
        if (hidden) continue;
        const x = size * Math.sin(angle);
        const y = centreY - size * Math.cos(angle) - h / 2;
        el.style.width = `${cw}px`;
        el.style.height = `${ch}px`;
        el.style.marginLeft = `${-cw / 2}px`;
        el.style.marginTop = `${-ch / 2}px`;
        el.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${angle}rad) scale(${scale})`;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [phase === 'loading', ring.length]); // eslint-disable-line react-hooks/exhaustive-deps

  // Drag / swipe to spin
  const wheelNow = () => {
    const stage = stageRef.current;
    return wheelOf(stage?.clientWidth || 300, stage?.clientHeight || 400);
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
    const dCards = -dx / (wheelNow().radius * STEP);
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
    m.target = Math.round(m.target ?? m.rot) + cards;
    m.lastAdvance = performance.now();
  }, []);

  useEffect(() => {
    apiRef.current = { spinBy };
    return () => {
      apiRef.current = null;
    };
  }, [apiRef, spinBy]);

  useEffect(() => () => onFrontRef.current(null), []);

  // Finds the card by its place on the wheel: with the pointer captured for dragging, a mouse
  // click always lands on the stage itself and never on a card
  const onStageClick = (e: React.MouseEvent) => {
    const m = motion.current;
    if (phase !== 'ready' || ring.length === 0 || m.moved > 6) return; // it was a drag
    const box = e.currentTarget.getBoundingClientRect();
    const { ch, radius, axisY } = wheelNow();
    const x = e.clientX - box.left - box.width / 2;
    const up = axisY - (e.clientY - box.top);
    if (Math.abs(Math.hypot(x, up) - radius) > ch / 2) return;
    const cards = Math.round(m.rot + Math.atan2(x, up) / STEP) - Math.round(m.target ?? m.rot);
    if (cards !== 0) spinBy(cards);
    else onTogglePlay();
  };

  const showStage = phase !== 'loading';
  const empty = songs !== null && songs.length === 0;

  return (
    <div className="relative">
      {/* Loader sits on the page itself, above where the stage appears */}
      {!showStage && !failed && (
        <div className="absolute right-0 -top-[76px] sm:-top-[84px] z-10">
          <LoaderCounter value={progress} isDark={isDark} />
        </div>
      )}

      <div
        ref={stageRef}
        role="region"
        aria-roledescription="carousel"
        aria-label="Songs on repeat. Drag or use arrow keys to spin, Space to play."
        tabIndex={0}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClick={onStageClick}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') spinBy(1);
          if (e.key === 'ArrowLeft') spinBy(-1);
          if ((e.key === ' ' || e.key === 'Enter') && phase === 'ready') {
            e.preventDefault();
            onTogglePlay();
          }
        }}
        className="relative aspect-[4/5] sm:aspect-[16/9] w-full overflow-hidden rounded-3xl sm:rounded-[36px] select-none touch-pan-y outline-none focus-visible:ring-2 focus-visible:ring-sky-400 cursor-grab active:cursor-grabbing"
      >
        <div ref={bgRef} className="absolute inset-0" style={{ opacity: failed && !showStage ? 1 : 0 }}>
          <SkyBackdrop mode={sky} />
        </div>

        {/* Songs could not be loaded (offline, or the database is busy): say so inside the stage */}
        {failed && !showStage && (
          <div className="absolute inset-0 z-10 flex items-center justify-center p-6" role="alert">
            <div className="max-w-xs rounded-2xl bg-black/45 px-6 py-5 text-center text-white ring-1 ring-white/25">
              <p className="text-sm font-semibold">Songs are taking a break</p>
              <p className="mt-1.5 text-xs leading-relaxed text-white/80">
                The music list couldn't load right now. Please try again in a little while.
              </p>
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={onRetry}
                className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-[#111111] cursor-pointer hover:bg-white/90"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Try again
              </button>
            </div>
          </div>
        )}

        {showStage && (
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => onSkyChange(sky === 'day' ? 'night' : 'day')}
            aria-label={sky === 'day' ? 'Switch to night sky' : 'Switch to day sky'}
            title={sky === 'day' ? 'Night' : 'Day'}
            className="absolute left-3 top-3 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-black/25 text-white ring-1 ring-white/30 cursor-pointer transition-transform hover:scale-110 active:scale-95 sm:left-4 sm:top-4"
          >
            {sky === 'day' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>
        )}

        {empty && showStage && (
          <div className="absolute inset-0 flex items-center justify-center p-8 text-center">
            <p className={`text-sm ${sky === 'night' ? 'text-zinc-200' : 'text-zinc-700'}`}>No songs here yet — check back soon.</p>
          </div>
        )}

        <div className="absolute inset-0">
          {showStage &&
            ring.map((song, i) => (
              <div
                key={`${song.id}-${i}`}
                ref={(el) => {
                  cardRefs.current[i] = el;
                }}
                className="absolute left-1/2 top-1/2 will-change-transform"
                style={{ visibility: 'hidden' }}
              >
                <SongCard song={song} front={i === frontCard} playing={playing && i === frontCard} />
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

const SongCard: React.FC<{ song: Song; front: boolean; playing: boolean }> = ({ song, front, playing }) => {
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
      {front && (
        <div className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
          <div
            className={`flex h-14 w-14 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-sm ring-1 ring-white/40 transition-opacity duration-300 ${
              playing ? 'opacity-0 hover:opacity-100' : 'opacity-100'
            }`}
          >
            {playing ? <Pause className="h-6 w-6" fill="currentColor" /> : <Play className="ml-1 h-6 w-6" fill="currentColor" />}
          </div>
        </div>
      )}
      {playing && (
        <div className="absolute right-2.5 top-2.5 flex h-4 items-end gap-[3px]" aria-hidden="true">
          {[0, 1, 2].map((b) => (
            <span key={b} className="music-eq-bar w-[3px] rounded-full bg-white" style={{ animationDelay: `${b * 0.18}s` }} />
          ))}
        </div>
      )}
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/40 to-transparent px-3 pb-2.5 pt-8">
        <p className="truncate text-[13px] font-semibold leading-tight text-white">{song.title}</p>
        <p className="truncate text-[11px] leading-tight text-white/75">{song.artist}</p>
      </div>
    </div>
  );
};
