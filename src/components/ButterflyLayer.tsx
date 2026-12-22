import React, { useEffect, useRef } from 'react';
import { createButterflyCrack } from '../lib/butterflyCrack';

interface ButterflyLayerProps {
  /** Off while a drawer or dialog covers the page */
  enabled: boolean;
  /** Changing this clears the crack, e.g. when another page is shown */
  pageKey: string;
}

const CONTROLS =
  'a, button, input, textarea, select, label, summary, img, video, audio, iframe, header, nav, [role], [contenteditable], [data-no-crack]';

/** Only plain page background and text count, never something the visitor meant to use. */
function isEmptySpot(target: EventTarget | null): target is Element {
  // Menus and dialogs are rendered outside <main>, so their backdrops are left alone
  if (!(target instanceof Element) || !target.closest('main, footer') || target.closest(CONTROLS)) return false;
  const { cursor } = getComputedStyle(target);
  return cursor === 'auto' || cursor === 'default' || cursor === 'text';
}

/**
 * Easter egg: tap an empty spot three times to break the page and free the butterflies.
 * Must be placed directly inside the `relative` page root, which it covers.
 */
export const ButterflyLayer: React.FC<ButterflyLayerProps> = ({ enabled, pageKey }) => {
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = layerRef.current;
    if (!enabled || !layer || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const effect = createButterflyCrack(layer);
    let down = { x: 0, y: 0, typing: false };

    // Capture phase: decide before React closes a menu or dialog under the same tap
    const onDown = (e: PointerEvent) => {
      const typing = document.activeElement?.matches('input, textarea, select') ?? false;
      down = { x: e.clientX, y: e.clientY, typing };
    };
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.detail === 0 || down.typing || !isEmptySpot(e.target)) return;
      if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8) return; // text selection drag
      effect.hit(e.clientX, e.clientY);
    };
    // Repeated clicks on a crack should not select the text under it
    const onMouseDown = (e: MouseEvent) => {
      if (e.detail > 1 && effect.isNear(e.clientX, e.clientY) && isEmptySpot(e.target)) e.preventDefault();
    };

    document.addEventListener('pointerdown', onDown, true);
    document.addEventListener('mousedown', onMouseDown, true);
    document.addEventListener('click', onClick, true);
    return () => {
      document.removeEventListener('pointerdown', onDown, true);
      document.removeEventListener('mousedown', onMouseDown, true);
      document.removeEventListener('click', onClick, true);
      effect.destroy();
    };
  }, [enabled, pageKey]);

  return <div ref={layerRef} aria-hidden="true" className="crack-layer" />;
};
