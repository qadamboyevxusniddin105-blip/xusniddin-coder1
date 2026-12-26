import React, { useImperativeHandle, useRef } from 'react';

export const MAX_SPEED = 240;
/** The scale runs clockwise over 270 degrees, leaving the bottom open for the readout. */
const START_DEG = -135;
const SWEEP_DEG = 270;
const RED_FROM = 200;

/** Dial geometry in viewBox units (the dial is 400 wide). */
const FACE_R = 128;
/** Widths of the hub (the cover) and of the window around it, as parts of the dial */
export const HUB_SHARE = 0.4;
export const FACE_SHARE = (2 * FACE_R) / 400;
const HUB_R = (400 * HUB_SHARE) / 2;

const degOf = (speed: number) => START_DEG + (speed / MAX_SPEED) * SWEEP_DEG;
/** Point at `r` in the direction of `deg` (0 is up, clockwise). */
const at = (deg: number, r: number) => {
  const a = (deg * Math.PI) / 180;
  return { x: +(r * Math.sin(a)).toFixed(2), y: +(-r * Math.cos(a)).toFixed(2) };
};
const arc = (from: number, to: number, r: number) => {
  const a = at(from, r);
  const b = at(to, r);
  return `M${a.x} ${a.y} A${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${b.x} ${b.y}`;
};
const ring = (outer: number, inner: number) =>
  [outer, inner].map((r) => `M${-r} 0 A${r} ${r} 0 1 1 ${r} 0 A${r} ${r} 0 1 1 ${-r} 0 Z`).join(' ');

const TICKS = Array.from({ length: MAX_SPEED / 5 + 1 }, (_, i) => i * 5);

export interface SpeedometerApi {
  setSpeed: (speed: number) => void;
}

/**
 * The gauge drawn over the music stage: scale, needle and digital readout. The needle is
 * moved through the ref, so the animation loop never re-renders React.
 */
export const Speedometer: React.FC<{ apiRef: React.Ref<SpeedometerApi> }> = React.memo(({ apiRef }) => {
  const needle = useRef<SVGGElement>(null);
  const lit = useRef<SVGPathElement>(null);
  const readout = useRef<HTMLSpanElement>(null);
  const shown = useRef(0);

  useImperativeHandle(
    apiRef,
    () => ({
      setSpeed: (speed) => {
        const s = Math.min(MAX_SPEED, Math.max(0, speed));
        needle.current?.setAttribute('transform', `rotate(${degOf(s).toFixed(2)})`);
        lit.current?.setAttribute('stroke-dasharray', `${s.toFixed(1)} 1000`);
        const whole = Math.round(s);
        if (whole !== shown.current && readout.current) {
          shown.current = whole;
          readout.current.textContent = String(whole);
        }
      },
    }),
    [],
  );

  return (
    <div className="pointer-events-none absolute inset-0 z-10" aria-hidden="true">
      <svg viewBox="-200 -200 400 400" className="absolute inset-0 h-full w-full">
        <defs>
          <linearGradient id="speedo-lit" gradientUnits="userSpaceOnUse" x1="-180" y1="0" x2="180" y2="0">
            <stop offset="0" stopColor="#7dd3fc" />
            <stop offset="0.55" stopColor="#E2F16D" />
            <stop offset="1" stopColor="#ff4d3d" />
          </linearGradient>
          <linearGradient id="speedo-hub" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f4f6fa" />
            <stop offset="0.45" stopColor="#8b93a3" />
            <stop offset="1" stopColor="#3a404d" />
          </linearGradient>
          <linearGradient id="speedo-needle" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#ff7a66" />
            <stop offset="0.5" stopColor="#ff3b30" />
            <stop offset="1" stopColor="#b3160e" />
          </linearGradient>
        </defs>

        {/* Dark band that carries the scale */}
        <path d={ring(193, FACE_R)} fillRule="evenodd" fill="#070b16" fillOpacity="0.86" />
        <circle r={FACE_R} fill="none" stroke="#ffffff" strokeOpacity="0.28" strokeWidth="1.2" />

        {/* Travelled part of the scale */}
        <path d={arc(START_DEG, START_DEG + SWEEP_DEG, 182)} fill="none" stroke="#ffffff" strokeOpacity="0.12" strokeWidth="5" strokeLinecap="round" />
        <path
          ref={lit}
          d={arc(START_DEG, START_DEG + SWEEP_DEG, 182)}
          pathLength={MAX_SPEED}
          fill="none"
          stroke="url(#speedo-lit)"
          strokeWidth="5"
          strokeDasharray="0 1000"
        />

        {TICKS.map((v) => {
          const major = v % 20 === 0;
          const deg = degOf(v);
          const a = at(deg, 175);
          const b = at(deg, major ? 163 : v % 10 === 0 ? 167 : 170);
          return (
            <line
              key={v}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke={v >= RED_FROM ? '#ff5a4d' : '#ffffff'}
              strokeOpacity={major ? 1 : 0.55}
              strokeWidth={major ? 3 : 1.4}
              strokeLinecap="round"
            />
          );
        })}
        {/* Needle, turning around the hub that frames the cover */}
        <g ref={needle} transform={`rotate(${START_DEG})`}>
          <path d={`M-9 ${-HUB_R} L-3.4 -170 Q0 -178 3.4 -170 L9 ${-HUB_R} Z`} fill="#ff3b30" fillOpacity="0.25" />
          <path d={`M-5 ${-HUB_R} L-1.3 -172 Q0 -175 1.3 -172 L5 ${-HUB_R} Z`} fill="url(#speedo-needle)" />
        </g>
        {/* Numbers stay readable above the needle */}
        {TICKS.filter((v) => v % 20 === 0).map((v) => {
          const p = at(degOf(v), 145);
          return (
            <text
              key={v}
              x={p.x}
              y={p.y}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize="14"
              fontWeight="600"
              fill={v >= RED_FROM ? '#ff7a6e' : '#ffffff'}
            >
              {v}
            </text>
          );
        })}

        <circle r={HUB_R + 2.5} fill="none" stroke="#0b0f1a" strokeOpacity="0.55" strokeWidth="9" />
        <circle r={HUB_R + 2} fill="none" stroke="url(#speedo-hub)" strokeWidth="5" />
      </svg>

      {/* Digital readout in the open part of the scale */}
      <div className="absolute inset-x-0 bottom-[4.5%] flex flex-col items-center leading-none text-white">
        <span ref={readout} className="text-[clamp(20px,6.6cqw,40px)] font-semibold tabular-nums tracking-tight">
          0
        </span>
        <span className="mt-[0.6cqw] text-[clamp(10px,2.6cqw,15px)] font-medium text-white/70">km/h</span>
      </div>
    </div>
  );
});
