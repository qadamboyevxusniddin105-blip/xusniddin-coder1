import React, { useEffect, useState } from 'react';

const REPEAT_MS = 9000;
/** Lean of each letter while it falls, in degrees; repeats along the word */
const TILTS = [-16, 11, -8, 18, -12, 9, -19];

/**
 * The site's name whose letters drop from the sky one by one and bounce into place. The
 * shower repeats now and then, but not while `still` is set (scrolled down, menu open).
 */
export const FallingName: React.FC<{ text: string; still: boolean; className?: string }> = ({ text, still, className }) => {
  const [run, setRun] = useState(0);

  useEffect(() => {
    if (still || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => {
      if (!document.hidden) setRun((n) => n + 1);
    }, REPEAT_MS);
    return () => window.clearInterval(id);
  }, [still]);

  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      {/* A new key starts the animation again */}
      <span key={run} aria-hidden="true" className={`falling-name ${run > 0 ? 'falling-name-again' : ''}`}>
        {[...text].map((letter, i) => (
          <span key={i} style={{ '--i': i, '--tilt': `${TILTS[i % TILTS.length]}deg` } as React.CSSProperties}>
            {letter}
          </span>
        ))}
      </span>
    </span>
  );
};
