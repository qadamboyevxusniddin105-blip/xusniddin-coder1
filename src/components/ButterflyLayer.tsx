import React, { useEffect, useRef } from 'react';
import { createButterflyCrack } from '../lib/butterflyCrack';

interface ButterflyLayerProps {
  /** True while the home page is in front, with no drawer or dialog over it */
  enabled: boolean;
}

/** Let the title finish flipping in before the page breaks. */
const START_DELAY_MS = 2200;

/** Once per page load, not again when the visitor comes back from an article. */
let played = false;

/** An empty part of the hero card, clear of its text; elsewhere on screen if it is scrolled away. */
function pickSpot(): [number, number] {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const card = document.getElementById('hero-section')?.firstElementChild?.getBoundingClientRect();
  if (!card || card.bottom < 180) return [w * 0.7, h * 0.6];
  return w < 768
    ? [card.left + card.width * 0.72, Math.min(card.bottom - 8, h * 0.8)]
    : [card.left + card.width * 0.84, Math.min(card.top + card.height * 0.74, h * 0.8)];
}

/**
 * Welcome show: shortly after the home page opens it cracks by itself, butterflies
 * fly out and it heals. Needs no input and never catches any.
 * Must be placed directly inside the `relative` page root, which it covers.
 */
export const ButterflyLayer: React.FC<ButterflyLayerProps> = ({ enabled }) => {
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = layerRef.current;
    if (played || !enabled || !layer || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const effect = createButterflyCrack(layer);
    let timer = 0;

    // A tab opened in the background waits until it is looked at
    const schedule = () => {
      window.clearTimeout(timer);
      if (played || document.hidden) return;
      timer = window.setTimeout(() => {
        played = true;
        effect.play(...pickSpot());
      }, START_DELAY_MS);
    };
    schedule();
    document.addEventListener('visibilitychange', schedule);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', schedule);
      effect.destroy();
    };
  }, [enabled]);

  return <div ref={layerRef} aria-hidden="true" className="crack-layer" />;
};
