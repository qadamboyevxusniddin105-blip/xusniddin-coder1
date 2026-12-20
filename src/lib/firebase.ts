import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, connectAuthEmulator } from 'firebase/auth';
import {
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  connectFirestoreEmulator,
  collection,
  addDoc,
  query,
  where,
  onSnapshot,
  doc,
  getDocFromServer
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

// Initialize Firebase App singleton
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Firestore keeps what it has read in the browser (IndexedDB). Returning
// visitors then see posts and songs at once, listeners resume instead of
// re-reading everything, and the site still shows content if the daily quota
// runs out.
const databaseId =
  firebaseConfig.firestoreDatabaseId && firebaseConfig.firestoreDatabaseId !== '(default)'
    ? firebaseConfig.firestoreDatabaseId
    : undefined;
export const db = initializeFirestore(
  app,
  { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) },
  databaseId,
);

export const auth = getAuth(app);

// Local testing only: `VITE_USE_EMULATORS=true npm run dev` talks to the
// Firebase emulators instead of the real project.
if (import.meta.env.VITE_USE_EMULATORS === 'true') {
  connectFirestoreEmulator(db, '127.0.0.1', 8080);
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid ?? null,
      email: auth.currentUser?.email ?? null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
      tenantId: auth.currentUser?.tenantId ?? null,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Test connection on boot as recommended
export async function testFirebaseConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn('Firebase is offline or network is limited:', error.message);
    }
    return false;
  }
}

export interface FirebaseComment {
  id: string;
  articleId: string;
  email: string;
  comment: string;
  createdAt: string;
  formattedDate?: string;
}

/**
 * Format ISO or Firestore timestamp into human-readable date
 */
export function formatCommentDate(dateStr: string): string {
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return 'Recently';
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return 'Recently';
  }
}

/**
 * Subscribe to comments for an article in real-time.
 * Synchronizes with Firestore and falls back to local cache if offline or unavailable.
 */
export function subscribeArticleComments(
  articleId: string,
  onUpdate: (comments: FirebaseComment[]) => void,
  onError?: (error: unknown) => void
): () => void {
  const path = 'comments';
  const commentsCol = collection(db, path);
  const q = query(commentsCol, where('articleId', '==', articleId));

  // Immediately hydrate from local backup if present while Firestore connects
  try {
    const cached = localStorage.getItem(`firestore_comments_${articleId}`);
    if (cached) {
      const parsed = JSON.parse(cached) as FirebaseComment[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        onUpdate(parsed);
      }
    }
  } catch {
    // ignore localStorage errors
  }

  const unsubscribe = onSnapshot(
    q,
    (snapshot) => {
      const items: FirebaseComment[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        const createdAt = typeof data.createdAt === 'string' ? data.createdAt : new Date().toISOString();
        items.push({
          id: docSnap.id,
          articleId: typeof data.articleId === 'string' ? data.articleId : articleId,
          email: typeof data.email === 'string' ? data.email : 'Anonymous',
          comment: typeof data.comment === 'string' ? data.comment : '',
          createdAt,
          formattedDate: formatCommentDate(createdAt),
        });
      });

      // Sort newest first
      items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

      // Update local storage backup
      try {
        localStorage.setItem(`firestore_comments_${articleId}`, JSON.stringify(items));
      } catch {
        // storage quota exceeded or disabled
      }

      onUpdate(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (structuredErr) {
        if (onError) onError(structuredErr);
      }

      // Always resolve UI loading state from offline backup or empty array so spinner never hangs
      try {
        const saved = localStorage.getItem(`firestore_comments_${articleId}`);
        if (saved) {
          onUpdate(JSON.parse(saved));
          return;
        }
      } catch {
        // ignore
      }
      onUpdate([]);
    }
  );

  return unsubscribe;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Permanently save a visitor comment to Firestore database
 */
export async function saveCommentToFirestore(
  articleId: string,
  email: string,
  comment: string
): Promise<FirebaseComment> {
  const cleanArticleId = articleId.trim();
  const cleanEmail = email.trim();
  const cleanComment = comment.trim();

  if (!cleanArticleId) {
    throw new Error('Article ID is required.');
  }
  if (!EMAIL_REGEX.test(cleanEmail) || cleanEmail.length > 200) {
    throw new Error('Please enter a valid email address.');
  }
  if (cleanComment.length < 1 || cleanComment.length > 3000) {
    throw new Error('Comment must be between 1 and 3000 characters.');
  }

  const now = new Date().toISOString();
  const commentData = {
    articleId: cleanArticleId,
    email: cleanEmail,
    comment: cleanComment,
    createdAt: now,
  };

  try {
    const docRef = await addDoc(collection(db, 'comments'), commentData);

    const newComment: FirebaseComment = {
      id: docRef.id,
      ...commentData,
      formattedDate: formatCommentDate(now),
    };

    return newComment;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'comments');
  }
}
