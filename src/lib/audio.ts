import { Bytes, deleteDoc, doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from './firebase';
import { getImmutableDoc } from './media';

/**
 * Audio files uploaded from the admin panel are split into ~900 KB pieces and
 * kept in Firestore (collection "site": "audio-<id>" holds the info,
 * "audio-<id>-<n>" the pieces), so no Storage bucket or new rules are needed.
 * Songs refer to them as "audio:<id>".
 */
const COLLECTION = 'site';
const CHUNK = 900 * 1024;
export const MAX_AUDIO_MB = 15;

export const isAudioRef = (src: string) => src.startsWith('audio:');

export async function uploadAudio(file: File, onProgress?: (p: number) => void): Promise<string> {
  if (!file.type.startsWith('audio/') && !/\.(mp3|m4a|aac|ogg|oga|wav|opus|webm)$/i.test(file.name)) {
    throw new Error('Faqat audio fayl yuklash mumkin (MP3, M4A, OGG...).');
  }
  if (file.size > MAX_AUDIO_MB * 1024 * 1024) {
    throw new Error(`Fayl juda katta (${(file.size / 1048576).toFixed(1)} MB). Eng ko'pi ${MAX_AUDIO_MB} MB.`);
  }
  const buf = new Uint8Array(await file.arrayBuffer());
  const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
  const chunks = Math.ceil(buf.length / CHUNK);
  let done = 0;
  onProgress?.(0);
  // A few pieces at a time keeps each request small and progress smooth
  const queue = Array.from({ length: chunks }, (_, i) => i);
  const worker = async () => {
    for (let i = queue.shift(); i !== undefined; i = queue.shift()) {
      await setDoc(doc(db, COLLECTION, `audio-${id}-${i}`), {
        data: Bytes.fromUint8Array(buf.subarray(i * CHUNK, (i + 1) * CHUNK)),
      });
      done += 1;
      onProgress?.(done / chunks);
    }
  };
  await Promise.all([worker(), worker(), worker()]);
  // Info doc last: an audio only "exists" once every piece is saved
  await setDoc(doc(db, COLLECTION, `audio-${id}`), {
    chunks,
    size: buf.length,
    type: file.type || 'audio/mpeg',
    name: file.name.slice(0, 200),
    createdAt: new Date().toISOString(),
  });
  return `audio:${id}`;
}

export async function deleteAudio(ref: string): Promise<void> {
  if (!isAudioRef(ref)) return;
  const id = ref.slice('audio:'.length);
  const info = await getDoc(doc(db, COLLECTION, `audio-${id}`));
  const chunks = (info.data()?.chunks as number | undefined) ?? 0;
  await deleteDoc(doc(db, COLLECTION, `audio-${id}`));
  await Promise.all(Array.from({ length: chunks }, (_, i) => deleteDoc(doc(db, COLLECTION, `audio-${id}-${i}`))));
}

const cache = new Map<string, Promise<string>>();

/** Turn a song's audio source into a URL an <audio> element can play. */
export function resolveAudio(src: string): Promise<string> {
  if (!isAudioRef(src)) return Promise.resolve(src);
  const id = src.slice('audio:'.length);
  let p = cache.get(id);
  if (!p) {
    p = (async () => {
      const info = (await getImmutableDoc(doc(db, COLLECTION, `audio-${id}`))).data();
      if (!info || typeof info.chunks !== 'number') throw new Error('Audio topilmadi');
      const parts = await Promise.all(
        Array.from({ length: info.chunks }, async (_, i) => {
          const d = (await getImmutableDoc(doc(db, COLLECTION, `audio-${id}-${i}`))).data();
          if (!(d?.data instanceof Bytes)) throw new Error("Audio to'liq emas");
          return d.data.toUint8Array() as Uint8Array<ArrayBuffer>;
        }),
      );
      return URL.createObjectURL(new Blob(parts, { type: info.type || 'audio/mpeg' }));
    })();
    p.catch(() => cache.delete(id));
    cache.set(id, p);
  }
  return p;
}
