import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ImageOff, X } from 'lucide-react';
import { ArticleImage } from '../types';
import { isMediaRef, resolveImageSrc } from '../lib/media';

/** Resolves "media:<id>" references; plain URLs pass straight through. */
export function useImageSrc(src: string | undefined) {
  const [state, setState] = useState<{ url: string | null; failed: boolean }>(() => ({
    url: src && !isMediaRef(src) ? src : null,
    failed: false,
  }));
  useEffect(() => {
    if (!src) return;
    let alive = true;
    if (!isMediaRef(src)) {
      setState({ url: src, failed: false });
      return;
    }
    setState({ url: null, failed: false });
    resolveImageSrc(src)
      .then((url) => alive && setState({ url, failed: false }))
      .catch(() => alive && setState({ url: null, failed: true }));
    return () => {
      alive = false;
    };
  }, [src]);
  return state;
}

interface Props {
  image: ArticleImage;
  isDark?: boolean;
  /** Cover images are a little taller and have no caption spacing */
  variant?: 'cover' | 'inline';
}

export const PostImage: React.FC<Props> = ({ image, isDark = false, variant = 'inline' }) => {
  const { url, failed } = useImageSrc(image.src);
  const [broken, setBroken] = useState(false);
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    if (!zoomed) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setZoomed(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoomed]);

  const frame = `overflow-hidden rounded-2xl border ${isDark ? 'border-zinc-800 bg-zinc-900' : 'border-zinc-200 bg-zinc-100'}`;

  return (
    <figure className={variant === 'cover' ? '' : 'my-6'}>
      {failed || broken ? (
        <div className={`${frame} flex aspect-[16/9] items-center justify-center gap-2 text-xs ${isDark ? 'text-zinc-500' : 'text-zinc-400'}`}>
          <ImageOff className="h-4 w-4" /> Image unavailable
        </div>
      ) : url ? (
        <button type="button" onClick={() => setZoomed(true)} className={`${frame} block w-full cursor-zoom-in`} aria-label="Open image">
          <img
            src={url}
            alt={image.caption ?? ''}
            loading="lazy"
            decoding="async"
            onError={() => setBroken(true)}
            className={`w-full object-cover ${variant === 'cover' ? 'max-h-[420px]' : 'max-h-[560px]'}`}
          />
        </button>
      ) : (
        <div className={`${frame} aspect-[16/9] animate-pulse`} />
      )}
      {image.caption && (
        <figcaption className={`mt-2 text-center text-xs ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}>
          {image.caption}
        </figcaption>
      )}

      {zoomed &&
        url &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={image.caption || 'Image'}
            onClick={() => setZoomed(false)}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4 cursor-zoom-out"
          >
            <button
              type="button"
              onClick={() => setZoomed(false)}
              className="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
              aria-label="Close"
            >
              <X className="h-5 w-5" />
            </button>
            <img src={url} alt={image.caption ?? ''} className="max-h-full max-w-full rounded-lg object-contain" />
          </div>,
          document.body,
        )}
    </figure>
  );
};
