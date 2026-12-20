import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import { db } from './firebase';

export interface Song {
  id: string;
  title: string;
  artist: string;
  /** Square cover image URL */
  cover: string;
  /** Optional link: Spotify, YouTube, Apple Music... */
  url?: string;
  /**
   * What the site plays: an https audio link (e.g. a 30 second iTunes preview)
   * or "audio:<id>" for a file uploaded in the admin panel.
   */
  audio?: string;
  order: number;
}

export interface MusicSettings {
  title: string;
  subtitle: string;
}

export const DEFAULT_MUSIC_SETTINGS: MusicSettings = {
  title: 'Music on repeat.',
  subtitle: 'Whatever is stuck in my headphones lately. Drag to spin.',
};

export function subscribeSongs(
  onUpdate: (songs: Song[]) => void,
  onError?: (err: unknown) => void,
): () => void {
  return onSnapshot(
    collection(db, 'songs'),
    (snap) => {
      // Nothing cached on this device yet: wait for the server instead of showing "no songs"
      if (snap.empty && snap.metadata.fromCache) return;
      const items: Song[] = [];
      snap.forEach((d) => {
        const x = d.data();
        if (typeof x.title !== 'string' || typeof x.cover !== 'string') return;
        items.push({
          id: d.id,
          title: x.title,
          artist: typeof x.artist === 'string' ? x.artist : '',
          cover: x.cover,
          url: typeof x.url === 'string' && x.url ? x.url : undefined,
          audio: typeof x.audio === 'string' && x.audio ? x.audio : undefined,
          order: typeof x.order === 'number' ? x.order : 0,
        });
      });
      items.sort((a, b) => a.order - b.order);
      onUpdate(items);
    },
    (err) => onError?.(err),
  );
}

export function subscribeMusicSettings(
  onUpdate: (s: MusicSettings) => void,
  onError?: (err: unknown) => void,
): () => void {
  return onSnapshot(
    doc(db, 'site', 'music'),
    (snap) => {
      const x = snap.data() ?? {};
      onUpdate({
        title: typeof x.title === 'string' && x.title ? x.title : DEFAULT_MUSIC_SETTINGS.title,
        subtitle: typeof x.subtitle === 'string' && x.subtitle ? x.subtitle : DEFAULT_MUSIC_SETTINGS.subtitle,
      });
    },
    (err) => onError?.(err),
  );
}

export const saveMusicSettings = (s: MusicSettings) => setDoc(doc(db, 'site', 'music'), s);

export async function saveSong(song: Omit<Song, 'id'> & { id?: string }): Promise<void> {
  const id = song.id || doc(collection(db, 'songs')).id;
  await setDoc(doc(db, 'songs', id), {
    title: song.title.trim(),
    artist: song.artist.trim(),
    cover: song.cover.trim(),
    url: song.url?.trim() || '',
    audio: song.audio?.trim() || '',
    order: song.order,
  });
}

export const deleteSong = (id: string) => deleteDoc(doc(db, 'songs', id));

/** Persist a new order after drag/move in the admin. */
export async function reorderSongs(ids: string[]): Promise<void> {
  const batch = writeBatch(db);
  ids.forEach((id, i) => batch.update(doc(db, 'songs', id), { order: i }));
  await batch.commit();
}

export interface SongSearchResult {
  title: string;
  artist: string;
  cover: string;
  url: string;
  /** 30 second preview */
  audio?: string;
}

/**
 * Look a song up in the public iTunes catalogue (no key needed). Uses JSONP so
 * it works from any origin regardless of CORS headers.
 */
export function searchSongs(term: string): Promise<SongSearchResult[]> {
  return new Promise((resolve, reject) => {
    const cb = `__itunes_cb_${Date.now()}_${Math.floor(Math.random() * 1e6)}`;
    const script = document.createElement('script');
    const timer = window.setTimeout(() => {
      cleanup();
      reject(new Error('timeout'));
    }, 10000);
    function cleanup() {
      window.clearTimeout(timer);
      delete (window as unknown as Record<string, unknown>)[cb];
      script.remove();
    }
    (window as unknown as Record<string, unknown>)[cb] = (data: {
      results?: {
        trackName?: string;
        artistName?: string;
        artworkUrl100?: string;
        trackViewUrl?: string;
        previewUrl?: string;
      }[];
    }) => {
      cleanup();
      resolve(
        (data.results ?? [])
          .filter((r) => r.trackName && r.artworkUrl100)
          .map((r) => ({
            title: r.trackName!,
            artist: r.artistName ?? '',
            cover: r.artworkUrl100!.replace(/\/\d+x\d+bb\./, '/600x600bb.'),
            url: r.trackViewUrl ?? '',
            ...(r.previewUrl ? { audio: r.previewUrl } : {}),
          })),
      );
    };
    script.onerror = () => {
      cleanup();
      reject(new Error('network'));
    };
    script.src = `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&entity=song&limit=12&callback=${cb}`;
    document.head.appendChild(script);
  });
}

const previewCache = new Map<string, Promise<string | null>>();

/**
 * For songs saved without audio: find the 30 second iTunes preview by name.
 * Resolves null when nothing suitable is found.
 */
export function findPreview(song: Pick<Song, 'title' | 'artist'>): Promise<string | null> {
  const key = `${song.artist} ${song.title}`.trim().toLowerCase();
  let p = previewCache.get(key);
  if (!p) {
    p = searchSongs(key)
      .then((results) => {
        const norm = (v: string) => v.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
        const t = norm(song.title);
        const best =
          results.find((r) => r.audio && norm(r.title) === t) ??
          results.find((r) => r.audio && (norm(r.title).includes(t) || t.includes(norm(r.title)))) ??
          null;
        return best?.audio ?? null;
      })
      .catch(() => {
        previewCache.delete(key);
        return null;
      });
    previewCache.set(key, p);
  }
  return p;
}
