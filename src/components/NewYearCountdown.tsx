import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Sparkles } from 'lucide-react';
import { getNewYear, timeLeft, urgenchClock } from '../lib/newYear';
import { siteNow } from '../lib/siteClock';
import { WinterScene } from './WinterScene';

interface NewYearCountdownProps {
  isDark?: boolean;
  onPlay: () => void;
}

/** The server's time, updated exactly when the second changes; null until it is known. */
function useSecond(): number | null {
  const [now, setNow] = useState(siteNow);
  useEffect(() => {
    let timer = 0;
    const tick = () => {
      const time = siteNow();
      setNow(time);
      if (time === null) {
        timer = window.setTimeout(tick, 150);
        return;
      }
      const left = getNewYear(time).midnight - time;
      timer = window.setTimeout(tick, (((left % 1000) + 1000) % 1000) + 10);
    };
    tick();
    return () => window.clearTimeout(timer);
  }, []);
  return now;
}

/** One figure that rolls up when it changes. */
const Digit: React.FC<{ value: string; still: boolean }> = ({ value, still }) => (
  <span className="ny-digit">
    {still ? (
      <span>{value}</span>
    ) : (
      <AnimatePresence initial={false}>
        <motion.span
          key={value}
          initial={{ y: '70%', opacity: 0 }}
          animate={{ y: '0%', opacity: 1 }}
          exit={{ y: '-70%', opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          {value}
        </motion.span>
      </AnimatePresence>
    )}
  </span>
);

const accent = 'font-serif-italic font-normal bg-clip-text text-transparent bg-gradient-to-r pr-[0.08em]';

export const NewYearCountdown: React.FC<NewYearCountdownProps> = ({ isDark = false, onPlay }) => {
  const now = useSecond();
  const still = useReducedMotion() ?? false;
  const newYear = now === null ? null : getNewYear(now);
  const arrived = newYear?.arrived ?? false;
  const left = newYear && now !== null ? timeLeft(now, newYear.midnight) : null;
  const clock = now === null ? null : urgenchClock(now);
  const units = [
    { label: 'day', value: left?.days },
    { label: 'hour', value: left?.hours },
    { label: 'minute', value: left?.minutes },
    { label: 'second', value: left?.seconds },
  ];
  const gradient = isDark ? 'from-sky-300 via-indigo-300 to-sky-200' : 'from-sky-500 via-indigo-500 to-indigo-400';

  return (
    <section id="new-year" aria-labelledby="new-year-title" className="w-full max-w-6xl mx-auto px-4 sm:px-6 mt-16">
      <div
        className={`relative overflow-hidden rounded-3xl sm:rounded-[36px] border ny-card px-3 sm:px-12 pt-12 sm:pt-16 text-center shadow-sm transition-colors duration-500 ${
          isDark
            ? 'bg-gradient-to-b from-[#0b1020] via-[#111a33] to-[#2a2a4a] border-zinc-800/80 shadow-black/50'
            : 'bg-gradient-to-b from-[#C4E3FD] via-[#D8ECFE] to-[#F3F9FF] border-sky-200/60'
        }`}
      >
        <WinterScene />

        <div className="relative">
          <h2
            id="new-year-title"
            className={`text-3xl sm:text-5xl font-bold tracking-tight ${isDark ? 'text-white' : 'text-[#111111]'}`}
          >
            {arrived ? 'Happy ' : 'Countdown to '}
            <span className={`${accent} ${gradient}`}>{arrived ? 'New Year' : newYear?.year ?? 'New Year'}</span>
          </h2>

          {arrived ? (
            <>
              <p
                className={`mt-4 text-[5.5rem] sm:text-[11rem] font-extrabold leading-none tracking-tighter ${
                  isDark ? 'text-white' : 'text-[#111111]'
                }`}
              >
                {newYear?.year}
              </p>
              <button
                type="button"
                onClick={onPlay}
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#E2F16D] px-5 py-2.5 text-sm font-semibold text-[#111111] cursor-pointer transition-transform hover:scale-105 active:scale-95"
              >
                <Sparkles className="w-4 h-4" />
                Watch the fireworks
              </button>
            </>
          ) : (
            <>
              <div
                role="timer"
                aria-label={
                  left
                    ? `${left.days} days, ${left.hours} hours and ${left.minutes} minutes until ${newYear?.year}`
                    : 'Loading the time left until New Year'
                }
                className="mt-8 sm:mt-10 mx-auto grid max-w-3xl grid-cols-4"
              >
                {units.map(({ label, value }) => (
                  <div key={label} aria-hidden="true">
                    <div
                      className={`flex justify-center text-[2.9rem] sm:text-7xl md:text-8xl font-extrabold leading-none tracking-tight ${
                        isDark ? 'text-white' : 'text-[#111111]'
                      }`}
                    >
                      {[...(value === undefined ? '--' : String(value).padStart(2, '0'))].map((d, i, all) => (
                        <Digit key={all.length - i} value={d} still={still} />
                      ))}
                    </div>
                    <div className={`mt-2 sm:mt-3 text-xs sm:text-sm font-medium ${isDark ? 'text-zinc-300' : 'text-zinc-700'}`}>
                      {value === 1 ? label : `${label}s`}
                    </div>
                  </div>
                ))}
              </div>
              <p className={`mt-8 text-sm sm:text-base font-semibold tabular-nums ${isDark ? 'text-white' : 'text-[#111111]'}`}>
                {clock ? `${clock.time} in Urgench, ${clock.date}` : 'Urgench time'}
              </p>
              <p className={`mt-2 text-sm sm:text-base text-balance ${isDark ? 'text-zinc-300' : 'text-zinc-700'}`}>
                Be here at midnight on January 1, Urgench time, to see the fireworks.
              </p>
            </>
          )}
        </div>
      </div>
    </section>
  );
};
