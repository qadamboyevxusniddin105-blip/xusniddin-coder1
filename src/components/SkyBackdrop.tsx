import React, { useMemo } from 'react';

export type SkyMode = 'day' | 'night';

/** Day from 06:00 to 18:59 on the visitor's clock. */
export const skyModeNow = (): SkyMode => {
  const h = new Date().getHours();
  return h >= 6 && h < 19 ? 'day' : 'night';
};

/** Small seeded random so stars land in the same places on every render. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const Cloud: React.FC<{ className?: string; fill: string }> = ({ className, fill }) => (
  <svg viewBox="0 0 200 80" className={className} aria-hidden="true">
    <path
      d="M30 70 C10 70 4 52 18 44 C14 28 34 18 48 28 C54 10 84 6 94 24 C104 8 134 10 138 32 C152 24 172 32 168 48 C186 50 190 70 170 70 Z"
      fill={fill}
    />
  </svg>
);

const Bird: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 24 10" className={className} aria-hidden="true">
    <path d="M1 6 Q6 0 12 6 Q18 0 23 6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

/**
 * Animated sky behind the music carousel. Everything moves with transform /
 * opacity CSS animations only, so the GPU does the work and phones stay smooth.
 */
export const SkyBackdrop: React.FC<{ mode: SkyMode }> = ({ mode }) => {
  const stars = useMemo(() => {
    const rnd = seeded(7);
    return Array.from({ length: 54 }, (_, i) => ({
      left: rnd() * 100,
      top: rnd() * 62,
      size: rnd() < 0.15 ? 2.5 : rnd() < 0.5 ? 1.6 : 1.1,
      group: i % 3,
    }));
  }, []);
  const fireflies = useMemo(() => {
    const rnd = seeded(31);
    return Array.from({ length: 9 }, () => ({
      left: 5 + rnd() * 90,
      bottom: 4 + rnd() * 22,
      delay: -rnd() * 6,
      dur: 5 + rnd() * 4,
    }));
  }, []);

  const day = mode === 'day';

  return (
    <div className="sky absolute inset-0 overflow-hidden" data-mode={mode}>
      {/* ---------- Day ---------- */}
      <div className={`sky-layer ${day ? 'sky-on' : ''}`} aria-hidden="true">
        <div className="absolute inset-0 bg-gradient-to-b from-[#4aa8f0] via-[#8ccdf8] to-[#e4f4ff]" />
        {/* warm light around the sun */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_18%,rgba(255,236,170,0.75),rgba(255,236,170,0)_45%)]" />

        {/* Sun */}
        <div className="absolute right-[9%] top-[7%] aspect-square w-[15%] min-w-[64px] max-w-[150px]">
          <div className="sky-sun-glow absolute -inset-[70%] rounded-full bg-[radial-gradient(circle,rgba(255,226,120,0.55),rgba(255,226,120,0)_65%)]" />
          <svg viewBox="-50 -50 100 100" className="sky-sun-rays absolute -inset-[45%] h-[190%] w-[190%]">
            {Array.from({ length: 12 }, (_, i) => (
              <path key={i} d="M-3 -30 L0 -48 L3 -30 Z" fill="rgba(255,214,90,0.75)" transform={`rotate(${i * 30})`} />
            ))}
          </svg>
          <div className="sky-sun-core absolute inset-0 rounded-full bg-[radial-gradient(circle_at_38%_35%,#fffbe0,#ffe066_45%,#ffb627)] shadow-[0_0_40px_10px_rgba(255,200,60,0.45)]" />
        </div>

        {/* Drifting clouds */}
        <div className="sky-drift absolute inset-x-0 top-[12%]" style={{ animationDuration: '70s', animationDelay: '-20s' }}>
          <Cloud className="w-[24%] min-w-[110px] opacity-95 drop-shadow-[0_6px_10px_rgba(80,140,200,0.18)]" fill="#ffffff" />
        </div>
        <div className="sky-drift absolute inset-x-0 top-[30%]" style={{ animationDuration: '95s', animationDelay: '-62s' }}>
          <Cloud className="w-[17%] min-w-[80px] opacity-85" fill="#ffffff" />
        </div>
        <div className="sky-drift absolute inset-x-0 top-[4%]" style={{ animationDuration: '120s', animationDelay: '-95s' }}>
          <Cloud className="w-[13%] min-w-[64px] opacity-70" fill="#f4fbff" />
        </div>

        {/* A few birds crossing now and then */}
        <div className="sky-birds absolute inset-x-0 top-[22%] text-[#2b4a6b]/70">
          <Bird className="sky-bird-flap ml-[2%] inline-block w-[2.2%] min-w-[12px]" />
          <Bird className="sky-bird-flap ml-[1.5%] -mt-[1%] inline-block w-[1.6%] min-w-[9px] [animation-delay:-0.3s]" />
          <Bird className="sky-bird-flap ml-[1%] inline-block w-[1.8%] min-w-[10px] [animation-delay:-0.6s]" />
        </div>

        {/* Hills */}
        <svg className="absolute inset-x-0 bottom-0 h-[34%] w-full" viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 70 C 60 40, 110 50, 160 62 S 260 40, 320 55 S 380 60, 400 50 L400 120 L0 120 Z" fill="#8fcf9a" opacity="0.9" />
          <path d="M0 92 C 70 70, 140 86, 210 80 S 330 70, 400 84 L400 120 L0 120 Z" fill="#5fae6e" />
        </svg>
      </div>

      {/* ---------- Night ---------- */}
      <div className={`sky-layer ${day ? '' : 'sky-on'}`} aria-hidden="true">
        <div className="absolute inset-0 bg-gradient-to-b from-[#060a1c] via-[#101a3c] to-[#2a2f63]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_100%,rgba(147,112,219,0.35),rgba(147,112,219,0)_60%)]" />

        {/* Stars: three groups twinkle out of step */}
        {[0, 1, 2].map((g) => (
          <div key={g} className={`sky-twinkle sky-twinkle-${g} absolute inset-0`}>
            {stars
              .filter((s) => s.group === g)
              .map((s, i) => (
                <span
                  key={i}
                  className="absolute rounded-full bg-white"
                  style={{
                    left: `${s.left}%`,
                    top: `${s.top}%`,
                    width: s.size,
                    height: s.size,
                    boxShadow: s.size > 2 ? '0 0 6px 1px rgba(255,255,255,0.8)' : undefined,
                  }}
                />
              ))}
          </div>
        ))}

        {/* Shooting star */}
        <div className="sky-shooting absolute left-[18%] top-[10%] h-[2px] w-[18%] min-w-[70px] rounded-full bg-gradient-to-r from-transparent via-white/70 to-white" />

        {/* Moon */}
        <div className="sky-moon absolute right-[10%] top-[8%] aspect-square w-[12%] min-w-[54px] max-w-[120px]">
          <div className="sky-moon-glow absolute -inset-[80%] rounded-full bg-[radial-gradient(circle,rgba(220,228,255,0.35),rgba(220,228,255,0)_62%)]" />
          <div className="absolute inset-0 overflow-hidden rounded-full bg-[radial-gradient(circle_at_35%_32%,#fffef2,#f1ecd0_55%,#d6cfae)] shadow-[0_0_34px_8px_rgba(230,235,255,0.35)]">
            <span className="absolute left-[22%] top-[28%] h-[18%] w-[18%] rounded-full bg-[#d9d2b2] shadow-[inset_1px_1px_2px_rgba(0,0,0,0.15)]" />
            <span className="absolute left-[55%] top-[52%] h-[24%] w-[24%] rounded-full bg-[#dcd5b6] shadow-[inset_1px_1px_3px_rgba(0,0,0,0.15)]" />
            <span className="absolute left-[38%] top-[70%] h-[10%] w-[10%] rounded-full bg-[#d6cfad] shadow-[inset_1px_1px_2px_rgba(0,0,0,0.15)]" />
            <span className="absolute left-[62%] top-[22%] h-[9%] w-[9%] rounded-full bg-[#ddd6b8]" />
          </div>
        </div>

        {/* Thin night clouds */}
        <div className="sky-drift absolute inset-x-0 top-[26%]" style={{ animationDuration: '110s', animationDelay: '-40s' }}>
          <Cloud className="w-[22%] min-w-[100px] opacity-25" fill="#9aa8d8" />
        </div>

        {/* Hills */}
        <svg className="absolute inset-x-0 bottom-0 h-[34%] w-full" viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 70 C 60 40, 110 50, 160 62 S 260 40, 320 55 S 380 60, 400 50 L400 120 L0 120 Z" fill="#1c3550" opacity="0.95" />
          <path d="M0 92 C 70 70, 140 86, 210 80 S 330 70, 400 84 L400 120 L0 120 Z" fill="#10233a" />
        </svg>

        {/* Fireflies over the hills */}
        {fireflies.map((f, i) => (
          <span
            key={i}
            className="sky-firefly absolute h-[4px] w-[4px] rounded-full bg-[#f6f08a] shadow-[0_0_8px_3px_rgba(246,240,138,0.65)]"
            style={{ left: `${f.left}%`, bottom: `${f.bottom}%`, animationDelay: `${f.delay}s`, animationDuration: `${f.dur}s` }}
          />
        ))}
      </div>
    </div>
  );
};
