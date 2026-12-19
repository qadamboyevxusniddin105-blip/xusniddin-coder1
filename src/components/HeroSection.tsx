import React, { useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Sparkles } from 'lucide-react';

interface HeroSectionProps {
  onExploreClick?: () => void;
  isDark?: boolean;
}

/** Extrusion depth: number of shadow steps behind each letter. */
const LAYERS = 7;
const MAX_TILT_Y = 12; // degrees, left/right
const MAX_TILT_X = 8; // degrees, up/down

type Rgb = [number, number, number];
const hex = (h: string): Rgb => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as Rgb;
const mix = (a: Rgb, b: Rgb, t: number): Rgb => a.map((v, i) => Math.round(v + (b[i] - v) * t)) as Rgb;
const css = ([r, g, b]: Rgb) => `rgb(${r} ${g} ${b})`;

/** Colour along the sky → indigo → sky gradient of "Full-Stack Developer." */
function gradientAt(t: number): Rgb {
  const stops = [hex('#38bdf8'), hex('#818cf8'), hex('#a5b4fc'), hex('#7dd3fc')];
  const x = Math.min(0.9999, Math.max(0, t)) * (stops.length - 1);
  const i = Math.floor(x);
  return mix(stops[i], stops[i + 1], x - i);
}

interface LetterStyle {
  face: string;
  /** Side colour at the front edge and at the back of the extrusion */
  sideNear: Rgb;
  sideFar: Rgb;
  glow?: string;
}

/** Stacked text-shadows: a 3D-looking extrusion painted once, no extra DOM or layers. */
function extrusion(style: LetterStyle): string {
  const parts: string[] = [];
  for (let i = 1; i <= LAYERS; i++) {
    parts.push(`${(0.007 * i).toFixed(3)}em ${(0.012 * i).toFixed(3)}em 0 ${css(mix(style.sideNear, style.sideFar, i / LAYERS))}`);
  }
  parts.push('0.04em 0.16em 0.22em rgba(15, 23, 42, 0.25)');
  if (style.glow) parts.push(style.glow);
  return parts.join(', ');
}

const Letter3D: React.FC<{
  ch: string;
  index: number;
  style: LetterStyle;
  animate: boolean;
  serif?: boolean;
}> = ({ ch, index, style, animate, serif }) => {
  const cls = `hero3d-letter ${serif ? 'pr-[0.04em]' : ''}`;
  const face = (
    <span className="hero3d-face" style={{ color: style.face, textShadow: extrusion(style) }}>
      {ch}
    </span>
  );
  // The flip-in runs once; afterwards the letter is plain text again
  return animate ? (
    <motion.span
      className={cls}
      initial={{ rotateX: -95, y: '0.4em', opacity: 0 }}
      animate={{ rotateX: 0, y: '0em', opacity: 1 }}
      transition={{ type: 'spring', stiffness: 170, damping: 14, delay: 0.25 + index * 0.035 }}
    >
      {face}
    </motion.span>
  ) : (
    <span className={cls}>{face}</span>
  );
};

export const HeroSection: React.FC<HeroSectionProps> = ({ onExploreClick, isDark = false }) => {
  const reduce = useReducedMotion() ?? false;
  const cardRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  // Tilt toward the pointer. Only runs while the mouse moves over the card;
  // the idle sway is a CSS animation on another element, handled by the GPU.
  useEffect(() => {
    if (reduce) return;
    const card = cardRef.current;
    const stage = stageRef.current;
    if (!card || !stage) return;
    let raf = 0;
    let nx = 0;
    let ny = 0;
    const apply = () => {
      raf = 0;
      stage.style.transform = `rotateX(${(-ny * MAX_TILT_X).toFixed(2)}deg) rotateY(${(nx * MAX_TILT_Y).toFixed(2)}deg)`;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const r = card.getBoundingClientRect();
      nx = ((e.clientX - r.left) / r.width) * 2 - 1;
      ny = ((e.clientY - r.top) / r.height) * 2 - 1;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    const onLeave = () => {
      nx = 0;
      ny = 0;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    card.addEventListener('pointermove', onMove);
    card.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(raf);
      card.removeEventListener('pointermove', onMove);
      card.removeEventListener('pointerleave', onLeave);
    };
  }, [reduce]);

  // Letter colours
  const plain: LetterStyle = isDark
    ? { face: '#ffffff', sideNear: hex('#8b9bd6'), sideFar: hex('#1e2748') }
    : { face: '#111111', sideNear: hex('#5d86b3'), sideFar: hex('#bfdcf6') };
  const accentWord = 'Full-Stack Developer.';
  const accentStyle = (i: number): LetterStyle => {
    const c = gradientAt(i / (accentWord.length - 1));
    return isDark
      ? { face: css(c), sideNear: mix(c, hex('#1e1b4b'), 0.35), sideFar: hex('#141a33'), glow: `0 0 18px ${css(c)}55` }
      : { face: css(c), sideNear: mix(c, hex('#1e3a8a'), 0.45), sideFar: mix(c, hex('#ffffff'), 0.55) };
  };

  // Split into words so lines only break between words
  let idx = 0;
  const words: React.ReactNode[] = [];
  'I am a'.split(' ').forEach((w, wi) => {
    words.push(
      <span key={`p${wi}`} className="hero3d-word">
        {[...w].map((ch) => (
          <Letter3D key={idx} ch={ch} index={idx++} style={plain} animate={!reduce} />
        ))}
      </span>,
      ' ',
    );
  });
  let accentI = 0;
  accentWord.split(' ').forEach((w, wi, arr) => {
    words.push(
      <span key={`a${wi}`} className="hero3d-word font-serif-italic font-normal">
        {[...w].map((ch) => {
          const s = accentStyle(accentI++);
          return <Letter3D key={idx} ch={ch} index={idx++} style={s} animate={!reduce} serif />;
        })}
      </span>,
    );
    accentI++; // the space
    if (wi < arr.length - 1) words.push(' ');
  });

  const subtitle = 'Here I share my journey, personal life, thoughts, and web development experiences.';

  return (
    <section id="hero-section" className="pt-20 sm:pt-24 px-4 sm:px-6 max-w-6xl mx-auto">
      <motion.div
        ref={cardRef}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className={`relative overflow-hidden rounded-3xl sm:rounded-[36px] py-16 sm:py-24 md:py-28 px-5 sm:px-12 text-center border transition-colors duration-500 shadow-sm ${
          isDark
            ? 'bg-gradient-to-b from-[#131b2e] via-[#0f1626] to-[#090d16] border-zinc-800/80 shadow-black/50'
            : 'bg-gradient-to-b from-[#C4E3FD] via-[#D8ECFE] to-[#EEF7FE] border-sky-200/60'
        }`}
      >
        {/* Soft clouds drifting behind the text */}
        <div
          aria-hidden="true"
          className={`absolute -top-16 left-1/4 w-72 h-72 rounded-full blur-3xl pointer-events-none transition-colors duration-500 ${
            isDark ? 'bg-cyan-500/10' : 'bg-white/50'
          }`}
        />
        <div
          aria-hidden="true"
          className={`absolute -bottom-10 right-1/4 w-80 h-80 rounded-full blur-3xl pointer-events-none transition-colors duration-500 ${
            isDark ? 'bg-indigo-500/15' : 'bg-sky-100/70'
          }`}
        />
        {/* Soft light behind the title */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `radial-gradient(600px circle at 50% 35%, ${
              isDark ? 'rgba(129,140,248,0.10)' : 'rgba(255,255,255,0.55)'
            }, transparent 60%)`,
          }}
        />

        <div className="relative z-10 max-w-3xl mx-auto flex flex-col items-center">
          {/* Only the pill and title tilt in 3D; small text stays flat so it is always crisp */}
          <div className="w-full" style={{ perspective: '900px' }}>
          <div
            ref={stageRef}
            className="transition-transform duration-500 ease-out"
            style={{ transformStyle: 'preserve-3d' }}
          >
          <div className={`flex flex-col items-center ${reduce ? '' : 'hero3d-sway'}`} style={{ transformStyle: 'preserve-3d' }}>
            {/* Pill floats in front of the title */}
            <motion.div
              initial={reduce ? false : { rotateX: 90, y: -20, z: 0 }}
              animate={{ rotateX: 0, y: 0, z: 40 }}
              transition={{ type: 'spring', stiffness: 120, damping: 12, delay: 0.1 }}
              className="mb-6"
              style={{ transformStyle: 'preserve-3d' }}
            >
              <span
                id="hero-tag-pill"
                className={`hero3d-pill relative inline-flex items-center gap-1.5 overflow-hidden bg-[#E2F16D] text-[#111111] text-xs sm:text-sm font-semibold px-4 py-1.5 rounded-full tracking-wide ${
                  isDark ? 'shadow-[0_10px_30px_-8px_rgba(226,241,109,0.45)]' : 'shadow-[0_10px_24px_-10px_rgba(30,58,138,0.45)]'
                }`}
              >
                <Sparkles className={`w-3.5 h-3.5 ${reduce ? '' : 'hero3d-sparkle'}`} />
                <span>Writing • xusniddin coder</span>
              </span>
            </motion.div>

            <h1
              id="hero-main-title"
              aria-label="I am a Full-Stack Developer."
              style={{ perspective: '600px' }}
              className="hero3d-title text-[2.15rem] leading-[1.15] sm:text-6xl md:text-7xl font-bold tracking-tight mb-7 text-center"
            >
              <span aria-hidden="true" style={{ display: 'contents' }}>{words}</span>
            </h1>
          </div>
          </div>
          </div>

            <p
              id="hero-subtitle"
              className={`text-sm sm:text-base max-w-xl mx-auto leading-relaxed font-normal transition-colors duration-300 ${
                isDark ? 'text-zinc-300' : 'text-zinc-700'
              }`}
            >
              {reduce
                ? subtitle
                : subtitle.split(' ').map((w, i) => (
                    <motion.span
                      key={i}
                      className="inline-block"
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 1.0 + i * 0.05, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                    >
                      {w}&nbsp;
                    </motion.span>
                  ))}
            </p>

            {onExploreClick && (
              <motion.button
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.7, duration: 0.5 }}
                onClick={onExploreClick}
                className={`mt-8 text-xs sm:text-sm font-medium transition-colors flex items-center gap-1.5 cursor-pointer group ${
                  isDark ? 'text-zinc-400 hover:text-white' : 'text-zinc-700 hover:text-black'
                }`}
              >
                <span>Read articles</span>
                <span className={reduce ? '' : 'hero3d-arrow'}>↓</span>
              </motion.button>
            )}
        </div>
      </motion.div>
    </section>
  );
};
