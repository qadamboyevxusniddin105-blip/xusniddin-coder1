import React, { useEffect, useMemo, useState } from 'react';
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signInWithCredential,
  signInWithRedirect,
  signOut,
  User,
} from 'firebase/auth';
import { BarChart3, FileText, LogOut, MessageSquare, ExternalLink, Loader2, Music } from 'lucide-react';
import { auth } from '../lib/firebase';
import { isAdminEmail } from '../lib/adminConfig';
import { mergePosts, StoredPost, subscribePosts } from '../lib/posts';
import { PostStats, subscribeAllComments, subscribeStats } from '../lib/stats';
import { FirebaseComment } from '../lib/firebase';
import { CoderLogo } from '../components/CoderLogo';
import { Button, Card, cx, errorText } from './ui';
import { Dashboard } from './Dashboard';
import { PostsPage } from './PostsPage';
import { MessagesPage } from './MessagesPage';
import { MusicAdmin } from './MusicAdmin';

type Tab = 'dashboard' | 'posts' | 'music' | 'messages';

const TABS: { id: Tab; label: string; icon: React.ElementType }[] = [
  { id: 'dashboard', label: 'Tahlil', icon: BarChart3 },
  { id: 'posts', label: 'Postlar', icon: FileText },
  { id: 'music', label: 'Musiqa', icon: Music },
  { id: 'messages', label: 'Xabarlar', icon: MessageSquare },
];

const SITE_URL = new URL('./', window.location.href).toString();

export const AdminApp: React.FC = () => {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [authError, setAuthError] = useState('');

  useEffect(() => onAuthStateChanged(auth, setUser), []);

  // Emulator-only hook for automated tests (the Google popup needs internet).
  useEffect(() => {
    if (import.meta.env.VITE_USE_EMULATORS !== 'true') return;
    (window as unknown as Record<string, unknown>).__emulatorSignIn = (email: string) => {
      const fakeIdToken = JSON.stringify({ sub: email, email, email_verified: true });
      return signInWithCredential(auth, GoogleAuthProvider.credential(fakeIdToken));
    };
  }, []);

  const signIn = async () => {
    setAuthError('');
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    try {
      await signInWithPopup(auth, provider);
    } catch (err: unknown) {
      const code = (err as { code?: string }).code ?? '';
      if (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment') {
        await signInWithRedirect(auth, provider);
        return;
      }
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') return;
      if (code === 'auth/unauthorized-domain') {
        setAuthError(
          `Bu domen Firebase'da ruxsat etilmagan. Firebase Console → Authentication → Settings → Authorized domains ga "${window.location.hostname}" ni qo'shing.`,
        );
        return;
      }
      if (code === 'auth/operation-not-allowed') {
        setAuthError("Google orqali kirish yoqilmagan. Firebase Console → Authentication → Sign-in method → Google ni yoqing.");
        return;
      }
      setAuthError(errorText(err));
    }
  };

  if (user === undefined) {
    return (
      <div className="flex min-h-screen items-center justify-center text-zinc-400">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  if (!user || !isAdminEmail(user.email)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0a0d14] px-4 text-zinc-100">
        <Card className="w-full max-w-sm space-y-6 p-8 text-center">
          <div className="flex flex-col items-center gap-3">
            <CoderLogo size={48} />
            <h1 className="text-xl font-bold">Admin panel</h1>
            <p className="text-sm text-zinc-400">xusniddin coder saytini boshqarish</p>
          </div>
          {user ? (
            <div className="space-y-4">
              <p className="rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-300">
                <b>{user.email}</b> akkauntiga admin panelga kirish ruxsati yo'q.
              </p>
              <Button className="w-full" onClick={() => signOut(auth)}>
                Boshqa akkaunt bilan kirish
              </Button>
            </div>
          ) : (
            <Button variant="primary" className="w-full py-3" onClick={signIn}>
              <GoogleIcon /> Google bilan kirish
            </Button>
          )}
          {authError && <p className="text-left text-xs leading-relaxed text-amber-300">{authError}</p>}
          <a href={SITE_URL} className="inline-block text-xs text-zinc-500 hover:text-zinc-300">
            ← Saytga qaytish
          </a>
        </Card>
      </div>
    );
  }

  return <AdminShell user={user} />;
};

const AdminShell: React.FC<{ user: User }> = ({ user }) => {
  const [tab, setTab] = useState<Tab>(() => {
    const h = window.location.hash.replace('#', '') as Tab;
    return TABS.some((t) => t.id === h) ? h : 'dashboard';
  });
  const [remotePosts, setRemotePosts] = useState<StoredPost[] | null>(null);
  const [stats, setStats] = useState<PostStats[]>([]);
  const [comments, setComments] = useState<FirebaseComment[]>([]);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    window.location.hash = tab;
  }, [tab]);

  useEffect(() => {
    const onErr = (e: unknown) => setLoadError(errorText(e));
    const u1 = subscribePosts(setRemotePosts, onErr);
    const u2 = subscribeStats(setStats, onErr);
    const u3 = subscribeAllComments(setComments, onErr);
    return () => {
      u1();
      u2();
      u3();
    };
  }, []);

  const posts = useMemo(() => mergePosts(remotePosts ?? [], { includeDrafts: true }), [remotePosts]);

  return (
    <div className="min-h-screen bg-[#0a0d14] text-zinc-100">
      <header className="sticky top-0 z-30 border-b border-zinc-800 bg-[#0d1017]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <CoderLogo size={32} className="shrink-0" />
            <span className="truncate font-bold">Admin</span>
          </div>
          <nav className="hidden items-center gap-1 sm:flex" aria-label="Bo'limlar">
            {TABS.map((t) => (
              <TabButton key={t.id} active={tab === t.id} onClick={() => setTab(t.id)} icon={t.icon}>
                {t.label}
                {t.id === 'messages' && comments.length > 0 && (
                  <span className="ml-1 rounded-full bg-zinc-700 px-1.5 text-[10px]">{comments.length}</span>
                )}
              </TabButton>
            ))}
          </nav>
          <div className="flex items-center gap-1">
            <a
              href={SITE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-zinc-300 hover:bg-zinc-800"
              title="Saytni ochish"
            >
              <ExternalLink className="h-4 w-4" />
              <span className="hidden md:inline">Sayt</span>
            </a>
            <button
              type="button"
              onClick={() => signOut(auth)}
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-zinc-300 hover:bg-zinc-800 cursor-pointer"
              title={`Chiqish (${user.email})`}
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden md:inline">Chiqish</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-28 pt-6 sm:px-6 sm:pb-12">
        {loadError && (
          <p className="mb-4 rounded-xl bg-amber-500/10 px-4 py-3 text-sm text-amber-300">{loadError}</p>
        )}
        {tab === 'dashboard' && (
          <Dashboard posts={posts} stats={stats} comments={comments} onOpenTab={setTab} />
        )}
        {tab === 'posts' && (
          <PostsPage posts={posts} stats={stats} comments={comments} loading={remotePosts === null} />
        )}
        {tab === 'music' && <MusicAdmin />}
        {tab === 'messages' && <MessagesPage posts={posts} comments={comments} />}
      </main>

      {/* Mobile bottom tab bar */}
      <nav
        aria-label="Bo'limlar"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-zinc-800 bg-[#0d1017]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md sm:hidden"
      >
        {TABS.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={cx(
                'flex flex-col items-center gap-1 py-2.5 text-[11px] font-semibold cursor-pointer',
                tab === t.id ? 'text-[#E2F16D]' : 'text-zinc-400',
              )}
            >
              <Icon className="h-5 w-5" />
              {t.label}
            </button>
          );
        })}
      </nav>
    </div>
  );
};

const TabButton: React.FC<{
  active: boolean;
  onClick: () => void;
  icon: React.ElementType;
  children: React.ReactNode;
}> = ({ active, onClick, icon: Icon, children }) => (
  <button
    type="button"
    onClick={onClick}
    className={cx(
      'inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold transition-colors cursor-pointer',
      active ? 'bg-zinc-800 text-[#E2F16D]' : 'text-zinc-400 hover:bg-zinc-800/60 hover:text-white',
    )}
  >
    <Icon className="h-4 w-4" />
    {children}
  </button>
);

const GoogleIcon = () => (
  <svg viewBox="0 0 48 48" className="h-4 w-4" aria-hidden="true">
    <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
    <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
    <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.3 0-9.7-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
    <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
  </svg>
);
