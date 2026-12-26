import React, { useState, useEffect } from 'react';
import { AnimatePresence } from 'motion/react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { JournalSection } from './components/JournalSection';
import { ArticleDrawer } from './components/ArticleDrawer';
import { HaqidaModal } from './components/InfoModals';
import { Footer } from './components/Footer';
import { MusicPage } from './components/MusicPage';
import { ButterflyLayer } from './components/ButterflyLayer';
import { NewYearCountdown } from './components/NewYearCountdown';
import { NewYearShow, useNewYearShow } from './components/NewYearShow';
import { Article, CategoryFilter } from './types';
import { BUILT_IN_POSTS, mergePosts, subscribePosts } from './lib/posts';
import { recordView } from './lib/stats';

type View = 'home' | 'music';

const readView = (): View =>
  typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('view') === 'music'
    ? 'music'
    : 'home';

export default function App() {
  const [articles, setArticles] = useState<Article[]>(() => mergePosts([]));
  const [requestedSlug, setRequestedSlug] = useState<string | null>(() =>
    typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('post') : null,
  );
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(() =>
    requestedSlug ? BUILT_IN_POSTS.find((a) => a.slug === requestedSlug || a.id === requestedSlug) ?? null : null,
  );

  // Live posts from Firestore (admin panel) merged over the bundled ones
  useEffect(() => {
    return subscribePosts(
      (remote) => setArticles(mergePosts(remote)),
      (err) => console.warn('Posts could not be loaded from Firestore:', err),
    );
  }, []);

  // Keep the open article in sync with edits, and resolve ?post= links to new posts
  useEffect(() => {
    setSelectedArticle((current) => {
      if (current) return articles.find((a) => a.slug === current.slug) ?? current;
      if (requestedSlug) return articles.find((a) => a.slug === requestedSlug) ?? null;
      return null;
    });
  }, [articles, requestedSlug]);

  // Count a view whenever an article is opened
  useEffect(() => {
    if (selectedArticle) recordView(selectedArticle.slug);
  }, [selectedArticle?.slug]);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<CategoryFilter>('All');

  // Dark mode state: default to persisted preference or system preference
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('site_theme');
      if (saved) return saved === 'dark';
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  // Sync dark class on documentElement
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      document.documentElement.style.backgroundColor = '#0a0d14';
      document.documentElement.style.colorScheme = 'dark';
      document.body.style.backgroundColor = '#0a0d14';
      localStorage.setItem('site_theme', 'dark');
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', '#0a0d14');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.style.backgroundColor = '#F9F9FB';
      document.documentElement.style.colorScheme = 'light';
      document.body.style.backgroundColor = '#F9F9FB';
      localStorage.setItem('site_theme', 'light');
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', '#F9F9FB');
    }
  }, [isDark]);

  // Sync URL query param when opening/closing an article
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    if (selectedArticle) {
      url.searchParams.set('post', selectedArticle.slug);
    } else {
      url.searchParams.delete('post');
    }
    window.history.replaceState({}, '', url.toString());
  }, [selectedArticle]);

  const toggleDarkMode = () => {
    setIsDark((prev) => !prev);
  };

  // Modals & navigation state
  const [isHaqidaOpen, setIsHaqidaOpen] = useState(false);
  const [activeNav, setActiveNav] = useState<'Home' | 'Writing' | 'About' | 'Music'>(() =>
    readView() === 'music' ? 'Music' : 'Home',
  );
  const [view, setView] = useState<View>(readView);

  // ?view=music <-> page state, with browser back/forward support
  useEffect(() => {
    const onPop = () => {
      const v = readView();
      setView(v);
      setActiveNav(v === 'music' ? 'Music' : 'Home');
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const goToView = (v: View) => {
    if (v === view) return;
    const url = new URL(window.location.href);
    if (v === 'music') url.searchParams.set('view', 'music');
    else url.searchParams.delete('view');
    window.history.pushState({}, '', url.toString());
    setView(v);
  };

  const openMusic = () => {
    goToView('music');
    setActiveNav('Music');
    window.scrollTo({ top: 0 });
  };

  // Keep Home / Writing active pill synced with scroll position
  useEffect(() => {
    const handleScroll = () => {
      if (isHaqidaOpen || view === 'music') return;
      const writingEl = document.getElementById('yozuvlar-section');
      if (writingEl) {
        const rect = writingEl.getBoundingClientRect();
        setActiveNav(rect.top <= 240 ? 'Writing' : 'Home');
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isHaqidaOpen, view]);

  // Navigation handlers
  const scrollToHome = () => {
    const wasMusic = view === 'music';
    goToView('home');
    setActiveNav('Home');
    window.scrollTo({ top: 0, behavior: wasMusic ? 'auto' : 'smooth' });
  };

  const scrollToYozuvlar = () => {
    const wasMusic = view === 'music';
    goToView('home');
    setActiveNav('Writing');
    // Wait a frame for the home view to render when coming from the music page
    window.setTimeout(
      () => document.getElementById('yozuvlar-section')?.scrollIntoView({ behavior: wasMusic ? 'auto' : 'smooth' }),
      wasMusic ? 50 : 0,
    );
  };

  const openHaqida = () => {
    setActiveNav('About');
    setIsHaqidaOpen(true);
  };

  const closeHaqida = () => {
    setIsHaqidaOpen(false);
    const writingEl = document.getElementById('yozuvlar-section');
    if (view === 'music') {
      setActiveNav('Music');
    } else if (writingEl && writingEl.getBoundingClientRect().top <= 240) {
      setActiveNav('Writing');
    } else {
      setActiveNav('Home');
    }
  };

  // New Year fireworks: open by themselves at midnight, or from the card above the footer
  const newYear = useNewYearShow();

  // Previous / Next article navigation
  const currentIndex = selectedArticle
    ? articles.findIndex((a) => a.id === selectedArticle.id)
    : -1;
  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex !== -1 && currentIndex < articles.length - 1;

  const handleNavigateArticle = (direction: 'prev' | 'next') => {
    if (direction === 'prev' && hasPrev) {
      setSelectedArticle(articles[currentIndex - 1]);
    } else if (direction === 'next' && hasNext) {
      setSelectedArticle(articles[currentIndex + 1]);
    }
  };

  return (
    <div
      className={`relative min-h-screen w-full max-w-full overflow-x-clip font-sans antialiased transition-colors duration-500 flex flex-col ${
        isDark
          ? 'bg-[#0a0d14] text-zinc-100 selection:bg-[#E2F16D] selection:text-[#111111]'
          : 'bg-[#F9F9FB] text-[#111111] selection:bg-[#E2F16D] selection:text-[#111111]'
      }`}
    >
      {/* Top Header with Animated Nav & Dark Mode Toggle */}
      <Navbar
        onHomeClick={scrollToHome}
        onYozuvlarClick={scrollToYozuvlar}
        onHaqidaClick={openHaqida}
        onMusicClick={openMusic}
        activeNav={activeNav}
        isDark={isDark}
        onToggleDark={toggleDarkMode}
      />

      <main className="flex-1">
        {view === 'music' ? (
          <MusicPage isDark={isDark} />
        ) : (
          <>
            {/* Sky Hero Banner */}
            <HeroSection onExploreClick={scrollToYozuvlar} isDark={isDark} />

            {/* Blog Content & Timeline Grid Section */}
            <JournalSection
              articles={articles}
              selectedFilter={selectedFilter}
              onSelectFilter={setSelectedFilter}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onSelectArticle={(art) => setSelectedArticle(art)}
              isDark={isDark}
            />
          </>
        )}
      </main>

      <NewYearCountdown isDark={isDark} onPlay={newYear.play} />

      {/* Clean Minimalist Footer */}
      <Footer
        onHomeClick={scrollToHome}
        onYozuvlarClick={scrollToYozuvlar}
        onHaqidaClick={openHaqida}
        onMusicClick={openMusic}
        isDark={isDark}
      />

      {/* On arrival the page cracks by itself and butterflies fly out */}
      <ButterflyLayer enabled={view === 'home' && !selectedArticle && !isHaqidaOpen && !newYear.isOpen} />

      {/* Article Reader Drawer */}
      <AnimatePresence>
        {selectedArticle && (
          <ArticleDrawer
            key="article-drawer"
            article={selectedArticle}
            onClose={() => {
              setRequestedSlug(null);
              setSelectedArticle(null);
            }}
            onNavigateArticle={handleNavigateArticle}
            hasPrev={hasPrev}
            hasNext={hasNext}
            isDark={isDark}
          />
        )}
      </AnimatePresence>

      {/* About Modal */}
      <AnimatePresence>
        {isHaqidaOpen && (
          <HaqidaModal key="about-modal" onClose={closeHaqida} isDark={isDark} />
        )}
      </AnimatePresence>

      {/* New Year fireworks, above everything */}
      <AnimatePresence>
        {newYear.isOpen && <NewYearShow key="new-year" onClose={newYear.close} />}
      </AnimatePresence>
    </div>
  );
}
