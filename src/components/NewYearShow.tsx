import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Volume2, VolumeX, X } from 'lucide-react';
import { createFireworks, SHOW_END, yearLayout, type FireworksShow } from '../lib/fireworks';
import { playSound, setMuted, startSound, stopSound, unlockSound, type SoundState } from '../lib/fireworksSound';
import { getNewYear, isShowDue, isShowNear, markSeen } from '../lib/newYear';
import { siteNow } from '../lib/siteClock';

/** Seconds of empty night sky before the rockets, when the show is not waiting for midnight. */
const INTRO_S = 3.6;
/** The greeting comes once the digits have formed. */
const GREETING_AT = 1.8;

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Opens the show by itself at the turn of the year, once per visitor. */
export function useNewYearShow() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (isOpen) return;
    const check = () => {
      // A hidden tab waits until it is looked at
      if (!document.hidden && !reducedMotion() && isShowDue(siteNow())) setIsOpen(true);
    };
    const timer = window.setInterval(check, 500);
    return () => window.clearInterval(timer);
  }, [isOpen]);

  // Browsers allow sound only after a tap, so the last taps before midnight are put to use
  // (once it is open it handles its own: a second listener would undo its sound button)
  useEffect(() => {
    if (isOpen) return;
    const allow = () => {
      if (isShowNear(siteNow()) && !reducedMotion()) unlockSound();
    };
    const events = ['click', 'touchend', 'keydown'] as const;
    events.forEach((e) => window.addEventListener(e, allow, { capture: true, passive: true }));
    return () => events.forEach((e) => window.removeEventListener(e, allow, { capture: true }));
  }, [isOpen]);

  const play = useCallback(() => {
    unlockSound();
    setIsOpen(true);
  }, []);
  const close = useCallback(() => {
    const now = siteNow();
    if (now !== null) markSeen(getNewYear(now).year);
    setIsOpen(false);
  }, []);
  return { isOpen, play, close };
}

/** Full-screen night sky: the last seconds, then the fireworks and the new year in sparks. */
export const NewYearShow: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const skyRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const [{ year, startAt }] = useState(() => {
    // The show only opens once the server's time is known
    const now = siteNow()!;
    const { year, midnight } = getNewYear(now);
    return { year, startAt: midnight > now ? Math.min(-3, (now - midnight) / 1000) : -INTRO_S };
  });
  const [count, setCount] = useState(0);
  const [greeting, setGreeting] = useState(false);
  const [plain, setPlain] = useState(false);
  const [sound, setSound] = useState<SoundState | null>(null);
  const [layout, setLayout] = useState(() => yearLayout(window.innerWidth, window.innerHeight));

  useEffect(() => {
    const host = skyRef.current;
    if (!host) return;
    let show: FireworksShow | null = null;
    let gone = false;
    const timers: number[] = [];
    const opened = performance.now();

    startSound(setSound);

    const start = () => {
      if (gone || show) return;
      const from = Math.min(-3, startAt + (performance.now() - opened) / 1000);
      show = createFireworks(host, {
        text: String(year),
        startAt: from,
        onTime: (t) => {
          // Only the last ten seconds before the real midnight are counted out loud
          setCount(startAt < -INTRO_S && t < 0 ? Math.ceil(-t) : 0);
          setGreeting(t > GREETING_AT && t < SHOW_END - 3);
        },
        onEnd: onClose,
        onSound: playSound,
      });
      if (!show) {
        setSound(null);
        // No WebGL2: the year in plain letters, for a shorter while
        timers.push(
          window.setTimeout(() => {
            setPlain(true);
            setGreeting(true);
          }, -from * 1000),
          window.setTimeout(onClose, -from * 1000 + 12_000),
        );
      }
    };
    // The sparks copy the shape of the site's font, so it has to be there first
    const font = document.fonts?.load('800 100px "Plus Jakarta Sans"', String(year)) ?? Promise.resolve();
    font.then(start, start);
    timers.push(window.setTimeout(start, 1200));

    return () => {
      gone = true;
      timers.forEach((id) => window.clearTimeout(id));
      show?.destroy();
      stopSound();
    };
  }, [year, startAt, onClose]);

  useEffect(() => {
    const onResize = () => setLayout(yearLayout(window.innerWidth, window.innerHeight));
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      // Not also the article underneath
      e.stopImmediatePropagation();
      onClose();
    };
    const root = document.documentElement;
    const overflow = root.style.overflow;
    const focused = document.activeElement as HTMLElement | null;
    root.style.overflow = 'hidden';
    dialogRef.current?.focus({ preventScroll: true });
    window.addEventListener('resize', onResize);
    window.addEventListener('keydown', onKey, true);
    return () => {
      root.style.overflow = overflow;
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKey, true);
      focused?.focus?.({ preventScroll: true });
    };
  }, [onClose]);

  return (
    <motion.div
      ref={dialogRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label={`New Year ${year} fireworks`}
      onClick={sound === 'blocked' ? unlockSound : undefined}
      className="fixed inset-0 z-[120] overflow-hidden bg-[#03050c] text-white outline-none touch-none select-none"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1.1, ease: 'easeInOut' }}
    >
      <div ref={skyRef} aria-hidden="true" className="absolute inset-0" />

      {/* The last seconds */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 flex justify-center pointer-events-none"
        style={{ top: layout.centerY, transform: 'translateY(-50%)' }}
      >
        <AnimatePresence>
          {count > 0 && (
            <motion.span
              key={count}
              className="ny-count absolute top-1/2 font-extrabold leading-none"
              style={{ fontSize: layout.height * 1.25, y: '-50%' }}
              initial={{ opacity: 0, scale: 1.5 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            >
              {count}
            </motion.span>
          )}
        </AnimatePresence>
        {plain && (
          <span className="ny-count font-extrabold leading-none" style={{ fontSize: layout.height * 1.1 }}>
            {year}
          </span>
        )}
      </div>

      <div
        aria-live="polite"
        className="absolute inset-x-0 px-5 text-center pointer-events-none"
        style={{ top: layout.bottom + layout.height * 0.15, fontSize: Math.min(48, Math.max(26, layout.height * 0.2)) }}
      >
        <AnimatePresence>
          {greeting && (
            <motion.div
              className="ny-greeting"
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
            >
              <p lang="uz" className="leading-tight font-bold tracking-tight">
                Yangi <span className="font-serif-italic font-normal text-[#ffe0a3]">{year}-yil</span> muborak!
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {sound && (
        <button
          type="button"
          onClick={() => (sound === 'blocked' ? unlockSound() : setMuted(sound === 'on'))}
          aria-label={sound === 'on' ? 'Turn the sound off' : 'Turn the sound on'}
          title={sound === 'on' ? 'Sound off' : 'Sound on'}
          className={`absolute right-[4.25rem] top-4 sm:right-[5.25rem] sm:top-6 flex h-11 items-center justify-center gap-2 rounded-full transition-colors cursor-pointer ${
            sound === 'blocked'
              ? 'bg-[#E2F16D] px-4 text-sm font-semibold text-[#111111]'
              : 'w-11 bg-white/10 text-white/80 hover:bg-white/20 hover:text-white'
          }`}
        >
          {sound === 'on' ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
          {sound === 'blocked' && 'Tap for sound'}
        </button>
      )}

      <button
        type="button"
        onClick={onClose}
        aria-label="Close the fireworks"
        title="Close"
        className="absolute right-4 top-4 sm:right-6 sm:top-6 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white/80 transition-colors cursor-pointer hover:bg-white/20 hover:text-white"
      >
        <X className="w-5 h-5" />
      </button>
    </motion.div>
  );
};
