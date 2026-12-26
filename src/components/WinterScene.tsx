import React, { memo, useEffect, useRef } from 'react';

/**
 * The New Year picture under the countdown: Qorbobo and Qorqiz fly over in a sleigh,
 * a big lit tree stands in the snow and children play around it.
 * Plain SVG moved by CSS (`ws-*` in index.css); everything rests while it is off screen.
 */

/** Turns and swings its children around the point (x, y). */
const Joint: React.FC<{ x: number; y: number; className: string; delay?: number; children: React.ReactNode }> = ({
  x,
  y,
  className,
  delay = 0,
  children,
}) => (
  <g transform={`translate(${x} ${y})`}>
    <g className={className} style={delay ? { animationDelay: `${delay}s` } : undefined}>
      {children}
    </g>
  </g>
);

const Gift: React.FC<{ x: number; y: number; w: number; h: number; box: string; ribbon: string }> = ({ x, y, w, h, box, ribbon }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect width={w} height={h} rx="2.5" fill={box} />
    <rect width={w} height={h * 0.26} rx="2" fill="#fff" opacity="0.18" />
    <rect x={w * 0.41} width={w * 0.18} height={h} fill={ribbon} />
    <path
      d={`M${w / 2} 0C${w * 0.1} ${-h * 0.1} ${w * 0.14} ${-h * 0.5} ${w * 0.32} ${-h * 0.36}S${w / 2} 0 ${w / 2} 0C${w * 0.9} ${-h * 0.1} ${w * 0.86} ${-h * 0.5} ${w * 0.68} ${-h * 0.36}S${w / 2} 0 ${w / 2} 0Z`}
      fill={ribbon}
    />
  </g>
);

/* --------------------------------- sleigh -------------------------------- */

const Leg: React.FC<{ x: number; y: number; color: string; front?: boolean; delay: number }> = ({ x, y, color, front, delay }) => (
  <Joint x={x} y={y} className="ws-gallop" delay={delay}>
    <path
      d={front ? 'M0 -4L7 17L1 35' : 'M0 -4L-6 17L2 35'}
      fill="none"
      stroke={color}
      strokeWidth="7.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path d={front ? 'M-3 33H6L7 40H-4Z' : 'M-2 33H7L8 40H-3Z'} fill="#3a2418" />
  </Joint>
);

const Reindeer: React.FC<{ coat: string; shade: string; nose: string; phase: number }> = ({ coat, shade, nose, phase }) => (
  <g>
    <Leg x={262} y={106} color={shade} delay={phase - 0.32} />
    <Leg x={326} y={106} color={shade} front delay={phase - 0.12} />
    <path d="M249 88C240 84 238 76 242 72C248 74 254 80 256 86Z" fill="#fff4e6" />
    <path
      d="M248 98C243 82 256 73 280 75C300 77 314 78 326 70C336 62 338 50 344 40C350 31 364 32 368 42C372 56 366 78 354 96C346 110 332 114 312 114C292 114 278 118 264 114C254 112 250 106 248 98Z"
      fill={coat}
    />
    <path d="M262 112C282 118 312 114 330 111C338 108 346 104 352 97C338 102 300 106 262 112Z" fill="#fff4e6" opacity="0.55" />
    {/* antlers */}
    <g fill="none" stroke="#8a5a35" strokeWidth="4" strokeLinecap="round">
      <path d="M352 28C346 18 338 14 336 3M344 16C338 17 333 15 329 11" />
      <path d="M360 27C360 16 366 11 365 0M361 15C367 14 371 10 373 5" />
    </g>
    <path d="M346 36C336 34 332 28 332 24C340 23 348 27 351 33Z" fill={shade} />
    {/* head */}
    <path d="M343 42C344 29 358 24 369 29C380 34 392 38 395 45C396 53 386 57 374 57C360 58 345 55 343 42Z" fill={coat} />
    <path d="M380 37C388 39 395 42 395 47C395 54 386 57 377 56C374 50 375 41 380 37Z" fill="#f3d9bd" />
    <circle cx="393" cy="43" r="4.6" fill={nose} />
    <circle cx="368" cy="39" r="2.6" fill="#2a1a12" />
    <circle cx="369" cy="38" r="0.9" fill="#fff" />
    {/* harness and bells */}
    <path d="M330 68C340 74 352 82 358 86" fill="none" stroke="#d8342c" strokeWidth="6" strokeLinecap="round" />
    <path d="M296 77C294 90 295 104 298 114" fill="none" stroke="#d8342c" strokeWidth="5.5" />
    {[334, 344, 354].map((x, i) => (
      <circle key={x} cx={x} cy={74 + i * 6.4} r="3" fill="#ffd257" />
    ))}
    <Leg x={270} y={108} color={coat} delay={phase} />
    <Leg x={334} y={107} color={coat} front delay={phase - 0.44} />
  </g>
);

const Qorqiz = () => (
  <g>
    {/* coat */}
    <path d="M70 130C67 98 75 77 94 77C113 77 120 98 118 130Z" fill="#3b86dd" />
    <path d="M90 78H98V130H90Z" fill="#fff" />
    <path d="M76 82C84 90 104 90 112 82C108 74 80 74 76 82Z" fill="#fff" />
    {/* head */}
    <path d="M78 56C74 74 80 84 86 84L84 60Z" fill="#f1c56a" />
    <circle cx="95" cy="60" r="15.5" fill="#fbd9c0" />
    <path d="M79.500 58C80 48 90 45 98 47C94 53 86 55 79.5 58Z" fill="#f1c56a" />
    <circle cx="95" cy="60" r="1.9" fill="#27355c" />
    <circle cx="105" cy="60" r="1.9" fill="#27355c" />
    <path d="M92 56.5Q94.500 54.5 97 56M103 56Q105.500 54.5 107.5 56.5" fill="none" stroke="#c4934a" strokeWidth="1.2" strokeLinecap="round" />
    <circle cx="91" cy="65.5" r="2.8" fill="#f79a94" opacity="0.7" />
    <circle cx="107" cy="65.5" r="2.5" fill="#f79a94" opacity="0.7" />
    <path d="M96 67.5Q100.500 71.5 104 67.5" fill="none" stroke="#b4473f" strokeWidth="1.7" strokeLinecap="round" />
    {/* hat */}
    <path d="M79 48C79 30 88 25 96 25C104 25 112 31 112 48Z" fill="#3b86dd" />
    <path d="M95.500 29V40M90.700 31.7L100.300 37.3M100.300 31.7L90.700 37.3" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
    <rect x="76" y="43" width="39" height="9.5" rx="4.75" fill="#fff" />
    {/* braid over the shoulder */}
    <g fill="#f1c56a" stroke="#d9a645" strokeWidth="0.8">
      <ellipse cx="82" cy="80" rx="5.5" ry="5" />
      <ellipse cx="81" cy="88" rx="5.2" ry="5" />
      <ellipse cx="81.5" cy="96" rx="4.8" ry="4.6" />
      <ellipse cx="82" cy="103" rx="4" ry="4.2" />
    </g>
    <path d="M76 107L82 105L88 107L85 112L82 109L79 112Z" fill="#e5484d" />
    {/* the present in her hands */}
    <Gift x={93} y={91} w={25} h={21} box="#e2f16d" ribbon="#e5484d" />
    <path d="M112 90C120 96 121 104 114 107" fill="none" stroke="#2f73c4" strokeWidth="9" strokeLinecap="round" />
    <circle cx="112" cy="108" r="5" fill="#fff" />
    <path d="M84 97C84 104 88 108 93 108" fill="none" stroke="#2f73c4" strokeWidth="8" strokeLinecap="round" />
    <circle cx="95" cy="108" r="4.8" fill="#fff" />
  </g>
);

const Qorbobo = () => (
  <g>
    {/* the arm with the reins, behind */}
    <path d="M168 90C180 92 186 96 190 100" fill="none" stroke="#b3261f" strokeWidth="11" strokeLinecap="round" />
    <circle cx="192" cy="101" r="6" fill="#fff" />
    {/* coat */}
    <path d="M126 132C121 94 133 70 153 70C174 70 184 94 180 132Z" fill="#d8342c" />
    <path d="M165 74C178 84 182 106 180 132H168C172 110 172 90 165 74Z" fill="#b3261f" opacity="0.55" />
    <path d="M151 80H160V132H151Z" fill="#fff" />
    <path d="M125 112H181V120H125Z" fill="#5a2a1c" />
    <rect x="149" y="110" width="13" height="12" rx="2.5" fill="#ffd257" />
    {/* head */}
    <circle cx="156" cy="50" r="17" fill="#f9cfae" />
    <circle cx="156" cy="48" r="2" fill="#2a2320" />
    <circle cx="167" cy="48" r="2" fill="#2a2320" />
    <path d="M151.500 43.5Q155 40.5 159 43M164.500 43Q168 41 171 43.5" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
    <circle cx="150" cy="54" r="3.5" fill="#f28f7c" opacity="0.75" />
    <circle cx="171" cy="54" r="2.8" fill="#f28f7c" opacity="0.75" />
    {/* beard */}
    <path d="M138 46C134 66 138 88 158 97C176 89 178 68 174 55C170 61 166 60 161 59C154 62 144 60 138 46Z" fill="#fff" />
    <path d="M147 70C149 80 153 86 158 90M161 72C162 80 162 84 161 89M170 66C171 74 168 81 166 85" fill="none" stroke="#d6e2f2" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M161 57C155 53 148 56 146 62C152 65 159 63 161 59C164 63 171 64 175 60C172 55 166 53 161 57Z" fill="#fff" stroke="#dfe8f4" strokeWidth="0.8" />
    <path d="M158 63Q162 67 166 63Z" fill="#b4473f" />
    <circle cx="163" cy="54" r="3.6" fill="#f0a184" />
    {/* hat */}
    <path d="M139 38C140 18 156 8 168 14C156 14 150 20 150 22C160 16 172 24 173 38Z" fill="#d8342c" />
    <path d="M150 20C142 10 128 12 122 26C132 20 140 24 142 34Z" fill="#c42d26" />
    <circle cx="121" cy="28" r="6.5" fill="#fff" />
    <rect x="135" y="32.5" width="41" height="10.5" rx="5.25" fill="#fff" />
    {/* the waving arm */}
    <Joint x={134} y={88} className="ws-wave">
      <path d="M0 0C-7 -8 -11 -18 -12 -29" fill="none" stroke="#d8342c" strokeWidth="13" strokeLinecap="round" />
      <path d="M-18 -28L-6 -30" stroke="#fff" strokeWidth="7" strokeLinecap="round" />
      <path d="M-18 -36C-19 -46 -8 -48 -6 -38C-2 -41 0 -37 -4 -33C-8 -29 -17 -29 -18 -36Z" fill="#2f7d4f" />
    </Joint>
  </g>
);

const TRAIL = [
  [2, 120, 5], [-16, 104, 3.5], [-30, 132, 4.5], [-46, 112, 3], [-62, 128, 3.8], [-78, 108, 2.6], [-96, 122, 3], [-10, 146, 3], [-52, 146, 2.6],
];

const Sleigh = () => (
  <svg viewBox="0 0 424 190" overflow="visible">
    {TRAIL.map(([x, y, r], i) => (
      <path
        key={x}
        className="ws-twinkle"
        style={{ animationDelay: `${-i * 0.37}s` }}
        d={`M${x} ${y - r * 1.7}L${x + r * 0.45} ${y - r * 0.45}L${x + r * 1.7} ${y}L${x + r * 0.45} ${y + r * 0.45}L${x} ${y + r * 1.7}L${x - r * 0.45} ${y + r * 0.45}L${x - r * 1.7} ${y}L${x - r * 0.45} ${y - r * 0.45}Z`}
        fill="#ffd257"
      />
    ))}
    <g className="ws-herd" style={{ animationDelay: '-0.3s' }}>
      <g transform="translate(22 -15)">
        <Reindeer coat="#9a6640" shade="#7c4f30" nose="#3a2418" phase={-0.22} />
      </g>
    </g>
    <path d="M192 101C240 110 310 92 368 62" fill="none" stroke="#7a3b22" strokeWidth="2.2" />

    {/* the sack of presents */}
    <Gift x={24} y={58} w={24} h={22} box="#7c6cf0" ribbon="#ffd257" />
    <Gift x={46} y={50} w={22} h={26} box="#2fa36b" ribbon="#fff" />
    <Gift x={8} y={72} w={20} h={20} box="#38a9ef" ribbon="#fff" />
    <path d="M10 132C2 104 14 84 38 78C62 82 76 104 70 132Z" fill="#b5793f" />
    <path d="M18 86C28 94 52 94 62 86C56 76 26 74 18 86Z" fill="#c98d50" />
    <path d="M24 100C22 112 24 122 26 128M50 98C54 108 54 120 52 128" fill="none" stroke="#93602f" strokeWidth="2.4" strokeLinecap="round" />

    <Qorqiz />
    <Qorbobo />

    {/* body and runners */}
    <g fill="none" stroke="#e9b23c" strokeWidth="5.5" strokeLinecap="round">
      <path d="M40 152V172M96 152V172M152 150V172" strokeWidth="4.5" />
      <path d="M4 172H186C214 172 222 146 204 136C196 133 191 142 198 146" />
    </g>
    <path
      d="M-2 88C-8 76 8 70 12 84C16 104 32 114 58 114H146C172 114 188 108 196 92C202 82 214 88 211 100C206 132 190 154 160 154H46C16 154 2 124 -2 88Z"
      fill="#c62828"
    />
    <path d="M8 118C16 142 30 154 46 154H160C184 154 199 140 206 118C194 134 180 140 160 140H50C30 140 18 134 8 118Z" fill="#9b1c1c" opacity="0.6" />
    <path d="M2 86C8 108 28 119 56 119H148C176 119 194 112 204 94" fill="none" stroke="#ffd257" strokeWidth="4.5" strokeLinecap="round" />
    <path d="M60 136C70 126 82 126 90 134C98 142 110 142 118 134C126 126 138 126 146 136" fill="none" stroke="#ffd257" strokeWidth="3" strokeLinecap="round" />

    <g className="ws-herd">
      <Reindeer coat="#b87b4b" shade="#94603a" nose="#f0413c" phase={0} />
    </g>
    <path d="M192 103C244 124 300 112 352 84" fill="none" stroke="#7a3b22" strokeWidth="2.4" />
  </svg>
);

/* ---------------------------------- tree --------------------------------- */

const TIERS = [
  { top: 168, bottom: 296, w: 112, lobes: 6 },
  { top: 122, bottom: 236, w: 91, lobes: 5 },
  { top: 80, bottom: 178, w: 70, lobes: 4 },
  { top: 42, bottom: 122, w: 48, lobes: 3 },
];
const TREE_X = 120;

/** The scalloped lower edge of one tier, from left to right. */
function lobes({ bottom, w, lobes: count }: (typeof TIERS)[number]): string {
  const step = (w * 2) / count;
  let d = '';
  for (let i = 0; i < count; i++) {
    const from = TREE_X - w + step * i;
    // Lower in the middle, as on a round tree
    const y = (x: number) => bottom + (1 - ((x - TREE_X) / w) ** 2) * 13;
    d += `C${from + step * 0.2} ${y(from) + 13} ${from + step * 0.8} ${y(from + step) + 13} ${from + step} ${y(from + step)}`;
  }
  return d;
}

const BALLS: [number, number, string][] = [
  [52, 288, '#e5484d'], [98, 300, '#ffd257'], [146, 299, '#38a9ef'], [192, 286, '#e5484d'],
  [66, 230, '#7c6cf0'], [120, 243, '#e5484d'], [172, 229, '#ffd257'],
  [84, 176, '#ffd257'], [136, 184, '#38a9ef'], [158, 172, '#e5484d'],
  [100, 124, '#e5484d'], [139, 124, '#7c6cf0'],
];
const LIGHTS: [number, number][] = [
  [50, 274], [72, 268], [96, 265], [120, 264], [144, 265], [168, 268], [190, 274],
  [63, 214], [85, 208], [108, 205.5], [132, 205.5], [155, 208], [177, 214],
  [77, 157], [98, 152], [120, 150.5], [142, 152], [163, 157],
  [92, 105], [120, 100.5], [148, 105], [120, 72],
];
const LIGHT_COLORS = ['#fff3b0', '#ff8f8f', '#9fe0ff', '#e2f16d'];

const Tree = () => (
  <svg viewBox="0 0 240 340" overflow="visible">
    <defs>
      <linearGradient id="ws-fir" x1="0" x2="1">
        <stop offset="0" stopColor="#2c8f5e" />
        <stop offset="0.5" stopColor="#1f7a4d" />
        <stop offset="1" stopColor="#125237" />
      </linearGradient>
      <radialGradient id="ws-glow">
        <stop offset="0" stopColor="#ffe9a3" stopOpacity="0.9" />
        <stop offset="1" stopColor="#ffd257" stopOpacity="0" />
      </radialGradient>
    </defs>
    <ellipse cx="120" cy="328" rx="104" ry="9" fill="#5f7fb5" opacity="0.28" />
    <path d="M106 292H134L138 328H102Z" fill="#6b4226" />
    {TIERS.map((t) => (
      <g key={t.top}>
        <path
          d={`M${TREE_X} ${t.top}C${TREE_X - t.w * 0.2} ${t.top + (t.bottom - t.top) * 0.5} ${TREE_X - t.w * 0.6} ${t.bottom - 16} ${TREE_X - t.w} ${t.bottom}${lobes(t)}C${TREE_X + t.w * 0.6} ${t.bottom - 16} ${TREE_X + t.w * 0.2} ${t.top + (t.bottom - t.top) * 0.5} ${TREE_X} ${t.top}Z`}
          fill="url(#ws-fir)"
        />
        <path d={`M${TREE_X - t.w} ${t.bottom}${lobes(t)}`} fill="none" stroke="#fff" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    ))}
    <g fill="none" stroke="#0d3f2a" strokeWidth="1.4" opacity="0.55">
      <path d="M48 274Q120 254 192 274M61 214Q120 197 179 214M75 158Q120 143 165 158M90 106Q120 95 150 106" />
    </g>
    {LIGHTS.map(([x, y], i) => (
      <g key={i} className="ws-light" style={{ animationDelay: `${-(i % 4) * 0.6}s` }}>
        <circle cx={x} cy={y} r="8" fill={LIGHT_COLORS[i % 4]} opacity="0.28" />
        <circle cx={x} cy={y} r="3.2" fill={LIGHT_COLORS[i % 4]} />
      </g>
    ))}
    {BALLS.map(([x, y, c]) => (
      <g key={`${x}-${y}`}>
        <rect x={x - 1.8} y={y - 10} width="3.6" height="4" rx="1" fill="#ffd257" />
        <circle cx={x} cy={y} r="7" fill={c} />
        <circle cx={x - 2.3} cy={y - 2.5} r="1.9" fill="#fff" opacity="0.75" />
      </g>
    ))}
    <circle className="ws-starlight" cx="120" cy="34" r="42" fill="url(#ws-glow)" />
    <path d="M120 10L126.500 26.5L144 27.5L130.500 38.7L135 56L120 46.3L105 56L109.500 38.7L96 27.5L113.500 26.5Z" fill="#ffd257" stroke="#ffe9a3" strokeWidth="2" strokeLinejoin="round" />
    <Gift x={26} y={302} w={34} h={27} box="#e5484d" ribbon="#ffd257" />
    <Gift x={64} y={310} w={24} h={20} box="#38a9ef" ribbon="#fff" />
    <Gift x={152} y={306} w={28} h={24} box="#7c6cf0" ribbon="#e2f16d" />
    <Gift x={184} y={298} w={30} h={31} box="#e2f16d" ribbon="#e5484d" />
  </svg>
);

/* -------------------------------- children ------------------------------- */

interface Outfit {
  coat: string;
  shade: string;
  hat: string;
  scarf: string;
  hair: string;
  girl?: boolean;
}

const OUTFITS = {
  pink: { coat: '#ef5f8f', shade: '#c93f70', hat: '#7c6cf0', scarf: '#ffd257', hair: '#6b3f22', girl: true },
  green: { coat: '#2fa36b', shade: '#1f7d50', hat: '#e5484d', scarf: '#e2f16d', hair: '#3a2418' },
  yellow: { coat: '#f4b52e', shade: '#d3921a', hat: '#2f73c4', scarf: '#e5484d', hair: '#3a2418' },
  violet: { coat: '#7c6cf0', shade: '#5b4bd0', hat: '#ef5f8f', scarf: '#9fe0ff', hair: '#8a5a35', girl: true },
} satisfies Record<string, Outfit>;

/** Head, hat and scarf, looking right; the neck is at (45, 50). */
const KidHead: React.FC<{ o: Outfit }> = ({ o }) => (
  <g>
    <Joint x={34} y={51} className="ws-flutter">
      <path d="M2 -3C-8 -4 -14 1 -22 -2L-23 7C-14 10 -8 5 2 5Z" fill={o.scarf} />
    </Joint>
    {o.girl && (
      <g fill={o.hair}>
        <ellipse cx="29" cy="42" rx="5" ry="8" transform="rotate(20 29 42)" />
        <ellipse cx="60" cy="43" rx="4" ry="7" transform="rotate(-14 60 43)" />
      </g>
    )}
    <circle cx="45" cy="32" r="16" fill="#fbd3b4" />
    <path d="M29.500 32C29 26 34 24 40 25C38 29 33 30 29.5 32Z" fill={o.hair} />
    <circle cx="46.5" cy="33" r="2" fill="#2a2320" />
    <circle cx="56" cy="33" r="2" fill="#2a2320" />
    <circle cx="42" cy="39" r="3" fill="#f58e85" opacity="0.75" />
    <circle cx="58.5" cy="39" r="2.4" fill="#f58e85" opacity="0.75" />
    <path d="M47.500 39.5Q52 45.5 56 39.5Z" fill="#b4473f" />
    <path d="M28.500 27C27 7 62 6 62 27Z" fill={o.hat} />
    <rect x="25.5" y="22.5" width="39.5" height="8.5" rx="4.25" fill="#fff" />
    <circle cx="45" cy="9" r="6" fill="#fff" />
    <rect x="31" y="46" width="29" height="9" rx="4.5" fill={o.scarf} />
  </g>
);

const Arm: React.FC<{ color: string; ball?: boolean }> = ({ color, ball }) => (
  <>
    <path d="M0 0C6 3 11 3 17 -2" fill="none" stroke={color} strokeWidth="11" strokeLinecap="round" />
    <circle cx="20" cy="-4" r="6.5" fill="#fff" />
    {ball && <circle className="ws-held" cx="26" cy="-9" r="6.5" fill="#fff" stroke="#c4d8ef" strokeWidth="1" />}
  </>
);

const Kid: React.FC<{ o: Outfit; pose: 'throw' | 'cheer' }> = ({ o, pose }) => (
  <svg viewBox="0 0 90 120" overflow="visible">
    <ellipse cx="45" cy="114" rx="27" ry="4.5" fill="#5f7fb5" opacity="0.3" />
    <g className={pose === 'throw' ? 'ws-dodge' : 'ws-hop'}>
      <g transform="translate(31 62) scale(-1 1)">
        <g className={pose === 'cheer' ? 'ws-cheer' : ''}>
          <Arm color={o.shade} />
        </g>
      </g>
      <rect x="31" y="84" width="12.5" height="25" rx="5" fill="#33446e" />
      <rect x="47" y="84" width="12.5" height="25" rx="5" fill="#33446e" />
      <path d="M29 105H45C47 105 47.5 113 45 113H29C27 113 27 105 29 105ZM46 105H62C66 107 66 113 62 113H46C44 113 44 105 46 105Z" fill="#7a3b22" />
      <path d="M25 92C22 68 27 51 45 51C63 51 68 68 65 92C53 97 37 97 25 92Z" fill={o.coat} />
      <path d="M57 54C66 62 67 78 65 92C61 94 57 95 53 95C58 80 60 66 57 54Z" fill={o.shade} opacity="0.5" />
      <path d="M25.500 91C38 96 52 96 64.5 91" fill="none" stroke="#fff" strokeWidth="6.5" strokeLinecap="round" />
      <circle cx="48" cy="66" r="2" fill="#fff" />
      <circle cx="48.5" cy="76" r="2" fill="#fff" />
      <KidHead o={o} />
      <Joint x={57} y={64} className={pose === 'throw' ? 'ws-throw' : 'ws-cheer'}>
        <Arm color={o.coat} ball={pose === 'throw'} />
      </Joint>
    </g>
  </svg>
);

const SledKid: React.FC<{ o: Outfit }> = ({ o }) => (
  <svg viewBox="0 0 130 110" overflow="visible">
    <g fill="#fff">
      <circle className="ws-spray" cx="14" cy="100" r="5" />
      <circle className="ws-spray" style={{ animationDelay: '-0.25s' }} cx="6" cy="102" r="4" />
      <circle className="ws-spray" style={{ animationDelay: '-0.45s' }} cx="20" cy="103" r="4" />
    </g>
    <path d="M22 103H102C120 103 124 88 114 82" fill="none" stroke="#8a4b2a" strokeWidth="4.5" strokeLinecap="round" />
    <path d="M38 92V103M86 92V103" stroke="#8a4b2a" strokeWidth="4" />
    <rect x="22" y="86" width="82" height="7.5" rx="3.5" fill="#d9834a" />
    <path d="M52 80C70 74 82 76 96 82" fill="none" stroke="#33446e" strokeWidth="14" strokeLinecap="round" />
    <path d="M94 72C100 71 105 75 104 86H93Z" fill="#7a3b22" />
    <path d="M30 86C26 62 32 46 48 46C64 46 70 62 66 86Z" fill={o.coat} />
    <path d="M30 85C42 89 56 89 66 85" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
    <g transform="translate(3 -5)">
      <KidHead o={o} />
    </g>
    <path d="M58 60C68 66 76 66 84 60" fill="none" stroke={o.shade} strokeWidth="10.5" strokeLinecap="round" />
    <circle cx="87" cy="58" r="6" fill="#fff" />
    <path d="M88 60L114 82" stroke="#7a3b22" strokeWidth="1.8" />
  </svg>
);

const Snowman = () => (
  <svg viewBox="0 0 90 130" overflow="visible">
    <ellipse cx="45" cy="124" rx="34" ry="5" fill="#5f7fb5" opacity="0.3" />
    <path d="M18 70L-1 54M4 58L0 46M4 58L-7 60M72 70L91 56M86 60L92 48M86 60L97 62" stroke="#7a4a2a" strokeWidth="3" strokeLinecap="round" />
    <circle cx="45" cy="98" r="28" fill="#fff" />
    <circle cx="45" cy="64" r="21" fill="#fff" />
    <path d="M68 82A28 28 0 0 1 24 116A32 32 0 0 0 68 82ZM63 53A21 21 0 0 1 32 80A25 25 0 0 0 63 53Z" fill="#c9dbf3" />
    <circle cx="45" cy="36" r="16.5" fill="#fff" />
    <path d="M59 28A16.500 16.5 0 0 1 35 49A20 20 0 0 0 59 28Z" fill="#c9dbf3" />
    <g fill="#27304a">
      <circle cx="38" cy="33" r="2.2" />
      <circle cx="49" cy="33" r="2.2" />
      <circle cx="45" cy="64" r="2.3" />
      <circle cx="45" cy="74" r="2.3" />
      <circle cx="45" cy="92" r="2.3" />
    </g>
    <path d="M43 37L24 41L43 42Z" fill="#f58a2c" />
    <path d="M37 45Q43 49.5 50 45" fill="none" stroke="#27304a" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M28 49C38 56 52 56 62 49L63 57C52 63 38 63 27 57Z" fill="#e5484d" />
    <path d="M54 56L62 78L54 80L49 58Z" fill="#c93a3f" />
    <path d="M31 22L33 2H59L60 22Z" fill="#2f73c4" />
    <path d="M31.500 17L32 11.5H59.500L60 17Z" fill="#ffd257" />
    <rect x="25" y="19" width="41" height="6" rx="3" fill="#265fa3" />
  </svg>
);

/** One side of the snowball fight; the other is its mirror image, half a round later. */
const Thrower: React.FC<{ o: Outfit; side: 'left' | 'right' }> = ({ o, side }) => (
  <div className={`ws-side ws-side-${side}`}>
    <div className="ws-kid">
      <Kid o={o} pose="throw" />
      <svg className="ws-puff" viewBox="0 0 60 60" overflow="visible">
        <g fill="#fff">
          <circle cx="30" cy="30" r="11" />
          <circle cx="14" cy="22" r="5" />
          <circle cx="46" cy="18" r="5.5" />
          <circle cx="48" cy="40" r="4" />
          <circle cx="18" cy="44" r="4.5" />
          <circle cx="32" cy="8" r="3.5" />
        </g>
      </svg>
    </div>
    <div className="ws-ball">
      <span />
    </div>
  </div>
);

const Fir: React.FC<{ className: string }> = ({ className }) => (
  <svg viewBox="0 0 80 120" className={`ws-fir ${className}`}>
    <path d="M36 100H44V118H36Z" fill="#6b4226" />
    <path d="M40 34C32 66 20 88 4 102C28 110 52 110 76 102C60 88 48 66 40 34Z" className="ws-fir-dark" />
    <path d="M40 4C34 30 24 50 10 64C30 72 50 72 70 64C56 50 46 30 40 4Z" className="ws-fir-dark" />
    <path d="M4 102C28 110 52 110 76 102C70 97 65 92 61 87C48 95 30 95 19 87C15 92 10 97 4 102ZM10 64C30 72 50 72 70 64C65 59 60 53 57 47C46 54 34 54 23 47C20 53 15 59 10 64ZM40 4C38 13 35 22 32 29C37 32 43 32 48 29C45 22 42 13 40 4Z" className="ws-fir-snow" />
  </svg>
);

export const WinterScene: React.FC = memo(() => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => el.classList.toggle('ws-resting', !entry.isIntersecting), {
      rootMargin: '80px',
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} aria-hidden="true" className="ws">
      <div className="ws-snowfall ws-snowfall-far" />
      <div className="ws-stage">
        <svg className="ws-hill-far" viewBox="0 0 1000 200" preserveAspectRatio="none">
          <path d="M0 90C140 20 280 30 420 80C560 126 700 20 830 40C910 52 960 80 1000 100V200H0Z" />
        </svg>
        <Fir className="ws-fir-1" />
        <Fir className="ws-fir-2" />
        <Fir className="ws-fir-3" />
        <Fir className="ws-fir-4" />
        <svg className="ws-hill" viewBox="0 0 1000 200" preserveAspectRatio="none">
          <path d="M0 60C180 10 330 22 500 44C680 66 840 24 1000 50V200H0Z" />
        </svg>
        <div className="ws-tree">
          <Tree />
        </div>
        <div className="ws-snowman">
          <Snowman />
        </div>
        <div className="ws-friend">
          <Kid o={OUTFITS.violet} pose="cheer" />
        </div>
        <Thrower o={OUTFITS.pink} side="left" />
        <Thrower o={OUTFITS.green} side="right" />
        <svg className="ws-hill-near" viewBox="0 0 1000 200" preserveAspectRatio="none">
          <path d="M0 20C200 50 420 96 640 92C800 90 900 70 1000 78V200H0Z" />
        </svg>
        <div className="ws-sled">
          <SledKid o={OUTFITS.yellow} />
        </div>
        <div className="ws-sleigh">
          <div className="ws-sleigh-bob">
            <Sleigh />
          </div>
        </div>
      </div>
      <div className="ws-snowfall ws-snowfall-near" />
    </div>
  );
});
