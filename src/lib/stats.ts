import {
  collection,
  deleteDoc,
  doc,
  increment,
  onSnapshot,
  setDoc,
} from 'firebase/firestore';
import { db, FirebaseComment, formatCommentDate } from './firebase';

export interface PostStats {
  slug: string;
  views: number;
  /** YYYY-MM-DD -> views that day */
  days: Record<string, number>;
}

export function todayKey(date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Count one view per post per browser session. Never throws. */
export async function recordView(slug: string): Promise<void> {
  const key = `viewed_${slug}`;
  try {
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, '1');
  } catch {
    // storage disabled: still count
  }
  try {
    await setDoc(
      doc(db, 'stats', slug),
      { views: increment(1), days: { [todayKey()]: increment(1) } },
      { merge: true },
    );
  } catch (err) {
    console.warn('Could not record view:', err);
  }
}

export function subscribeStats(
  onUpdate: (stats: PostStats[]) => void,
  onError?: (error: unknown) => void,
): () => void {
  return onSnapshot(
    collection(db, 'stats'),
    (snap) => {
      const items: PostStats[] = [];
      snap.forEach((d) => {
        const data = d.data();
        items.push({
          slug: d.id,
          views: typeof data.views === 'number' ? data.views : 0,
          days: data.days && typeof data.days === 'object' ? data.days : {},
        });
      });
      onUpdate(items);
    },
    (err) => onError?.(err),
  );
}

export function subscribeAllComments(
  onUpdate: (comments: FirebaseComment[]) => void,
  onError?: (error: unknown) => void,
): () => void {
  return onSnapshot(
    collection(db, 'comments'),
    (snap) => {
      const items: FirebaseComment[] = [];
      snap.forEach((d) => {
        const data = d.data();
        const createdAt = typeof data.createdAt === 'string' ? data.createdAt : '';
        items.push({
          id: d.id,
          articleId: String(data.articleId ?? ''),
          email: String(data.email ?? ''),
          comment: String(data.comment ?? ''),
          createdAt,
          formattedDate: formatCommentDate(createdAt),
        });
      });
      items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      onUpdate(items);
    },
    (err) => onError?.(err),
  );
}

export const deleteComment = (id: string) => deleteDoc(doc(db, 'comments', id));
