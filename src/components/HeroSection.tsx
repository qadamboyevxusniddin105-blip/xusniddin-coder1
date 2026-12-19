import React, { useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Sparkles } from 'lucide-react';

interface HeroSectionProps {
  onExploreClick?: () => void;
  isDark?: boolean;
}

/** Extrusion depth: how many stacked copies sit behind each letter. */
const LAYERS = 10;
const MAX_TILT_Y = 14; // degrees, left/right
const MAX_TILT_X = 9; // degrees, up/down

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

/** One 3D letter: a coloured face with LAYERS shaded copies stacked behind it. */
const Letter3D: React.FC<{
  ch: string;
  index: number;
  style: LetterStyle;
  animate: boolean;
  serif?: boolean;
}> = ({ ch, index, style, animate, serif }) => {
  const layers = [];
  for (let i = LAYERS; i >= 1; i--) {
    layers.push(
      // Text comes from CSS (::before) so the copies stay out of the page text
      <span
        key={i}
        className="hero3d-layer"
        data-ch={ch}
        style={{
          color: css(mix(style.sideNear, style.sideFar, i / LAYERS)),
          transform: `translateZ(${(-0.022 * i).toFixed(3)}em)`,
        }}
      />,
    );
  }
  const body = (
    <span className="hero3d-hover">
      <span className="hero3d-wave" style={{ animationDelay: `${1.6 + index * 0.09}s` }}>
        {layers}
        <span
          className="hero3d-face"
          style={{ color: style.face, textShadow: style.glow }}
        >
          {ch}
        </span>
      </span>
    </span>
  );

  return animate ? (
    <motion.span
      className={`hero3d-letter ${serif ? 'pr-[0.04em]' : ''}`}
      initial={{ rotateX: -100, y: '0.45em', z: -60 }}
      animate={{ rotateX: 0, y: '0em', z: 0 }}
      transition={{ type: 'spring', stiffness: 170, damping: 13, delay: 0.25 + index * 0.035 }}
    >
      {body}
    </motion.span>
  ) : (
    <span className={`hero3d-letter ${serif ? 'pr-[0.04em]' : ''}`}>{body}</span>
  );
};

export const HeroSection: React.FC<HeroSectionProps> = ({ onExploreClick, isDark = false }) => {
  const reduce = useReducedMotion() ?? false;
  const cardRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  // Tilt the whole stage toward the pointer (or the phone's tilt); sway gently when idle
  useEffect(() => {
    if (reduce) return;
    const card = cardRef.current;
    const stage = stageRef.current;
    if (!card || !stage) return;
    const target = { x: 0, y: 0 };
    const cur = { x: 0, y: 0 };
    let lastInput = -Infinity;
    let raf = 0;
    let visible = true;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const r = card.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
      const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
      target.y = nx * MAX_TILT_Y;
      target.x = -ny * MAX_TILT_X;
      lastInput = performance.now();
    };
    const onLeave = () => {
      lastInput = performance.now() - 1500;
    };
    const onOrient = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return;
      target.y = Math.max(-1, Math.min(1, e.gamma / 30)) * MAX_TILT_Y;
      target.x = Math.max(-1, Math.min(1, (e.beta - 40) / 30)) * -MAX_TILT_X;
      lastInput = performance.now();
    };

    const io = new IntersectionObserver(([en]) => (visible = en.isIntersecting));
    io.observe(card);

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible) return;
      if (now - lastInput > 2000) {
        // idle sway
        const t = now / 1000;
        target.y = Math.sin(t * 0.7) * MAX_TILT_Y * 0.55;
        target.x = Math.sin(t * 0.9 + 1) * MAX_TILT_X * 0.45;
      }
      cur.x += (target.x - cur.x) * 0.06;
      cur.y += (target.y - cur.y) * 0.06;
      stage.style.transform = `rotateX(${cur.x.toFixed(2)}deg) rotateY(${cur.y.toFixed(2)}deg)`;
      card.style.setProperty('--hero-glare-x', `${50 + cur.y * 2.5}%`);
      card.style.setProperty('--hero-glare-y', `${40 - cur.x * 3}%`);
    };
    raf = requestAnimationFrame(frame);
    card.addEventListener('pointermove', onMove);
    card.addEventListener('pointerleave', onLeave);
    window.addEventListener('deviceorientation', onOrient);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      card.removeEventListener('pointermove', onMove);
      card.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('deviceorientation', onOrient);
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
          className={`hero3d-cloud absolute -top-16 left-1/4 w-72 h-72 rounded-full blur-3xl pointer-events-none transition-colors duration-500 ${
            isDark ? 'bg-cyan-500/10' : 'bg-white/50'
          }`}
        />
        <div
          aria-hidden="true"
          className={`hero3d-cloud hero3d-cloud-2 absolute -bottom-10 right-1/4 w-80 h-80 rounded-full blur-3xl pointer-events-none transition-colors duration-500 ${
            isDark ? 'bg-indigo-500/15' : 'bg-sky-100/70'
          }`}
        />
        {/* Light that follows the tilt */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `radial-gradient(600px circle at var(--hero-glare-x, 50%) var(--hero-glare-y, 40%), ${
              isDark ? 'rgba(129,140,248,0.10)' : 'rgba(255,255,255,0.55)'
            }, transparent 60%)`,
          }}
        />

        <div className="relative z-10 max-w-3xl mx-auto flex flex-col items-center">
          {/* Only the pill and title tilt in 3D; small text stays flat so it is always crisp */}
          <div className="w-full" style={{ perspective: '900px' }}>
          <div ref={stageRef} className="flex flex-col items-center" style={{ transformStyle: 'preserve-3d' }}>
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
              className="hero3d-title text-[2.15rem] leading-[1.15] sm:text-6xl md:text-7xl font-bold tracking-tight mb-7 text-center"
            >
              <span aria-hidden="true" style={{ display: 'contents' }}>{words}</span>
            </h1>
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
                      initial={{ opacity: 0, y: 14, rotateX: -70, filter: 'blur(6px)' }}
                      animate={{ opacity: 1, y: 0, rotateX: 0, filter: 'blur(0px)' }}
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
