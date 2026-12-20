import { DocumentReference, doc, getDoc, getDocFromCache, setDoc } from 'firebase/firestore';
import { db } from './firebase';

/**
 * Images uploaded from the admin panel are compressed in the browser and kept
 * in Firestore (collection "site", ids "media-…"), so no Storage bucket or
 * extra rules are needed. Posts refer to them as "media:<id>".
 */
const MEDIA_COLLECTION = 'site';
const MEDIA_PREFIX = 'media-';
const MAX_SIDE = 1280;
/** Small enough to keep reads cheap; well under the 1 MiB document limit. */
const MAX_BYTES = 350 * 1024;

/**
 * Uploaded images and audio never change, so read them from the browser's
 * Firestore cache when possible and only go to the server the first time.
 * These documents are large, so this saves most of the daily read quota.
 */
export async function getImmutableDoc(ref: DocumentReference) {
  try {
    const cached = await getDocFromCache(ref);
    if (cached.exists()) return cached;
  } catch {
    /* not cached yet */
  }
  return getDoc(ref);
}

export const isMediaRef = (src: string) => src.startsWith('media:');

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Rasmni o'qib bo'lmadi. JPG, PNG yoki WebP fayl tanlang."));
    };
    img.src = url;
  });
}

/** Resize to at most MAX_SIDE px and re-encode until it fits MAX_BYTES. */
export async function compressImage(
  file: File,
  maxSide = MAX_SIDE,
): Promise<{ dataUrl: string; width: number; height: number }> {
  if (!file.type.startsWith('image/')) throw new Error('Faqat rasm fayllarini yuklash mumkin.');
  const img = await loadImage(file);
  let scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Brauzer rasmni qayta ishlay olmadi.');
  const supportsWebp = canvas.toDataURL('image/webp').startsWith('data:image/webp');
  const type = supportsWebp ? 'image/webp' : 'image/jpeg';

  for (let attempt = 0; attempt < 8; attempt++) {
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    for (const quality of [0.82, 0.7, 0.58]) {
      const dataUrl = canvas.toDataURL(type, quality);
      if (dataUrl.length * 0.75 <= MAX_BYTES) {
        return { dataUrl, width: canvas.width, height: canvas.height };
      }
    }
    scale *= 0.75;
  }
  throw new Error('Rasm juda katta. Kichikroq rasm tanlang.');
}

/** Compress and save an image; returns the "media:<id>" reference. */
export async function uploadImage(file: File, maxSide = MAX_SIDE): Promise<string> {
  const { dataUrl, width, height } = await compressImage(file, maxSide);
  const id = `${MEDIA_PREFIX}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
  await setDoc(doc(db, MEDIA_COLLECTION, id), {
    data: dataUrl,
    width,
    height,
    createdAt: new Date().toISOString(),
  });
  mediaCache.set(id, Promise.resolve(dataUrl));
  return `media:${id}`;
}

const mediaCache = new Map<string, Promise<string>>();

/** Turn a stored src into something an <img> can show. */
export function resolveImageSrc(src: string): Promise<string> {
  if (!isMediaRef(src)) return Promise.resolve(src);
  const id = src.slice('media:'.length);
  let p = mediaCache.get(id);
  if (!p) {
    p = getImmutableDoc(doc(db, MEDIA_COLLECTION, id)).then((snap) => {
      const data = snap.data()?.data;
      if (typeof data !== 'string') throw new Error('Rasm topilmadi');
      return data;
    });
    p.catch(() => mediaCache.delete(id));
    mediaCache.set(id, p);
  }
  return p;
}
