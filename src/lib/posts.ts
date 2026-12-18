import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  setDoc,
} from 'firebase/firestore';
import { db } from './firebase';
import { ARTICLES_DATA } from '../data/articles';
import { ARTICLE_TRANSLATIONS } from '../data/articleTranslations';
import { Article, LocalizedArticleContent, PostLanguage } from '../types';

export const POSTS_COLLECTION = 'posts';

/** Firestore document shape: a full article, or a tombstone hiding a built-in post. */
export type StoredPost = Article & {
  deleted?: boolean;
  createdAt?: string;
  updatedAt?: string;
};

const MONTHS_EN = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const MONTHS_UZ = [
  'Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun',
  'Iyul', 'Avgust', 'Sentabr', 'Oktabr', 'Noyabr', 'Dekabr',
];

/** "May 18, 2026" -> "2026-05-18" (falls back to today). */
export function toIsoDate(published: string): string {
  const d = new Date(published);
  if (isNaN(d.getTime())) return new Date().toISOString().slice(0, 10);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function parseIso(iso: string) {
  const [y, m, d] = iso.split('-').map(Number);
  return { y, m: (m || 1) - 1, d: d || 1 };
}

export function formatDateFor(lang: PostLanguage, iso: string): string {
  const { y, m, d } = parseIso(iso);
  const dd = String(d).padStart(2, '0');
  if (lang === 'UZ') return `${dd}-${MONTHS_UZ[m]}, ${y}`;
  if (lang === 'RU') {
    return new Date(y, m, d).toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }
  return `${MONTHS_EN[m]} ${dd}, ${y}`;
}

export function readTimeFor(lang: PostLanguage, minutes: number): string {
  if (lang === 'UZ') return `${minutes} daqiqa`;
  if (lang === 'RU') return `${minutes} мин чтения`;
  return `${minutes} min read`;
}

export function monthNameEn(iso: string): string {
  return MONTHS_EN[parseIso(iso).m];
}

/** Built-in posts, normalised so they can be merged with Firestore ones. */
export const BUILT_IN_POSTS: Article[] = ARTICLES_DATA.map((a) => ({
  ...a,
  sortDate: a.sortDate ?? toIsoDate(a.publishedDate),
  published: true,
  isBuiltIn: true,
}));

const BUILT_IN_SLUGS = new Set(BUILT_IN_POSTS.map((a) => a.slug));
export const isBuiltInSlug = (slug: string) => BUILT_IN_SLUGS.has(slug);

/**
 * Remote posts override built-in ones with the same slug; a remote tombstone
 * (deleted: true) hides the built-in post. Newest first.
 */
export function mergePosts(
  remote: StoredPost[],
  { includeDrafts = false }: { includeDrafts?: boolean } = {},
): Article[] {
  const bySlug = new Map<string, Article>();
  for (const a of BUILT_IN_POSTS) bySlug.set(a.slug, a);
  for (const r of remote) {
    if (r.deleted) {
      bySlug.delete(r.slug);
      continue;
    }
    bySlug.set(r.slug, { ...r, isBuiltIn: false });
  }
  return Array.from(bySlug.values())
    .filter((a) => includeDrafts || a.published !== false)
    .sort((a, b) => (b.sortDate ?? '').localeCompare(a.sortDate ?? ''));
}

/** Localised content: admin-saved translation first, then the bundled one. */
export function getTranslation(
  article: Article,
  lang: PostLanguage,
): LocalizedArticleContent | null {
  if (lang === 'EN') return null;
  return article.translations?.[lang] ?? ARTICLE_TRANSLATIONS[article.slug]?.[lang] ?? null;
}

export function subscribePosts(
  onUpdate: (posts: StoredPost[]) => void,
  onError?: (error: unknown) => void,
): () => void {
  return onSnapshot(
    collection(db, POSTS_COLLECTION),
    (snap) => {
      const items: StoredPost[] = [];
      snap.forEach((d) => {
        const data = d.data() as StoredPost;
        if (data && typeof data.slug === 'string') items.push(data);
      });
      onUpdate(items);
    },
    (err) => onError?.(err),
  );
}

/** Firestore rejects `undefined`; strip it recursively. */
function clean<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

export async function savePost(post: Article, previousSlug?: string): Promise<void> {
  const now = new Date().toISOString();
  const { isBuiltIn: _ignored, ...rest } = post;
  const data: StoredPost = clean({
    ...rest,
    id: post.slug,
    updatedAt: now,
    createdAt: (post as StoredPost).createdAt ?? now,
  });
  await setDoc(doc(db, POSTS_COLLECTION, post.slug), data);
  if (previousSlug && previousSlug !== post.slug) {
    await removePost(previousSlug);
  }
}

/** Delete a post. Built-in posts get a tombstone so they stay hidden. */
export async function removePost(slug: string): Promise<void> {
  if (isBuiltInSlug(slug)) {
    await setDoc(doc(db, POSTS_COLLECTION, slug), {
      slug,
      deleted: true,
      updatedAt: new Date().toISOString(),
    });
  } else {
    await deleteDoc(doc(db, POSTS_COLLECTION, slug));
  }
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[ʻʼ'‘’`]/g, '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9а-яё]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}
