import React, { useState, useEffect } from 'react';
import { Menu, X, Sun, Moon, Send } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { CoderLogo } from './CoderLogo';
import { FallingName } from './FallingName';

interface NavbarProps {
  onHomeClick?: () => void;
  onYozuvlarClick?: () => void;
  onHaqidaClick?: () => void;
  onMusicClick?: () => void;
  activeNav?: string;
  isDark: boolean;
  onToggleDark: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onHomeClick,
  onYozuvlarClick,
  onHaqidaClick,
  onMusicClick,
  activeNav = 'Writing',
  isDark,
  onToggleDark,
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const closeOnDesktop = () => {
      if (window.innerWidth >= 768) setMobileMenuOpen(false);
    };
    window.addEventListener('resize', closeOnDesktop);
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('resize', closeOnDesktop);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileMenuOpen]);

  const handleLinkClick = (action?: () => void) => {
    setMobileMenuOpen(false);
    if (action) {
      action();
    }
  };

  const hasSolidBackdrop = scrolled || mobileMenuOpen;

  return (
    <>
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            key="mobile-menu-backdrop"
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setMobileMenuOpen(false)}
            className="md:hidden fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
          />
        )}
      </AnimatePresence>
    <motion.header
      initial={{ y: -30, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-300 ${
        hasSolidBackdrop
          ? isDark
            ? 'bg-[#0d1017]/95 backdrop-blur-md border-b border-zinc-800/80 shadow-lg'
            : 'bg-[#F9F9FB]/95 backdrop-blur-md border-b border-zinc-200/80 shadow-xs'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <div
        className={`max-w-6xl mx-auto px-4 sm:px-8 flex items-center justify-between transition-[padding] duration-300 ${
          hasSolidBackdrop ? 'py-3' : 'py-4 sm:py-5'
        }`}
      >
        {/* Left: Minimalist logo name "xusniddin coder" */}
        <motion.button
          id="logo-brand-button"
          type="button"
          onClick={() => handleLinkClick(onHomeClick)}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="text-left font-bold text-lg sm:text-xl tracking-tight cursor-pointer flex items-center space-x-2.5 group"
        >
          <CoderLogo
            size={34}
            variant="badge"
            className="rounded-xl shadow-xs group-hover:scale-105 transition-transform duration-200 ring-1 ring-white/10"
          />
          <FallingName
            text="xusniddin coder"
            still={hasSolidBackdrop}
            className={`transition-colors tracking-tight font-bold ${isDark ? 'text-white' : 'text-[#111111]'}`}
          />
        </motion.button>

        {/* Right: Minimalist navigation links on desktop */}
        <div className="hidden md:flex items-center space-x-6">
          <nav className="flex items-center space-x-1 p-1 rounded-full relative">
            <button
              id="nav-link-home"
              type="button"
              onClick={onHomeClick}
              className={`relative px-3.5 py-1.5 text-sm font-medium transition-colors cursor-pointer rounded-full ${
                activeNav === 'Home'
                  ? isDark ? 'text-white font-semibold' : 'text-[#111111] font-semibold'
                  : isDark ? 'text-zinc-400 hover:text-white' : 'text-zinc-600 hover:text-[#111111]'
              }`}
            >
              {activeNav === 'Home' && (
                <motion.div
                  layoutId="active-pill"
                  className={`absolute inset-0 rounded-full -z-10 ${
                    isDark ? 'bg-zinc-800' : 'bg-zinc-200/70'
                  }`}
                  transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                />
              )}
              Home
            </button>

            <button
              id="nav-link-writing"
              type="button"
              onClick={onYozuvlarClick}
              className={`relative px-3.5 py-1.5 text-sm font-medium transition-colors cursor-pointer rounded-full ${
                activeNav === 'Writing'
                  ? isDark ? 'text-white font-semibold' : 'text-[#111111] font-semibold'
                  : isDark ? 'text-zinc-400 hover:text-white' : 'text-zinc-600 hover:text-[#111111]'
              }`}
            >
              {activeNav === 'Writing' && (
                <motion.div
                  layoutId="active-pill"
                  className={`absolute inset-0 rounded-full -z-10 ${
                    isDark ? 'bg-zinc-800' : 'bg-zinc-200/70'
                  }`}
                  transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                />
              )}
              Writing
            </button>

            <button
              id="nav-link-music"
              type="button"
              onClick={onMusicClick}
              className={`relative px-3.5 py-1.5 text-sm font-medium transition-colors cursor-pointer rounded-full ${
                activeNav === 'Music'
                  ? isDark ? 'text-white font-semibold' : 'text-[#111111] font-semibold'
                  : isDark ? 'text-zinc-400 hover:text-white' : 'text-zinc-600 hover:text-[#111111]'
              }`}
            >
              {activeNav === 'Music' && (
                <motion.div
                  layoutId="active-pill"
                  className={`absolute inset-0 rounded-full -z-10 ${
                    isDark ? 'bg-zinc-800' : 'bg-zinc-200/70'
                  }`}
                  transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                />
              )}
              Music
            </button>

            {/* Chats -> direct link to Telegram @Monsterpmo */}
            <a
              id="nav-link-chats"
              href="https://t.me/Monsterpmo"
              target="_blank"
              rel="noopener noreferrer"
              className={`relative px-3.5 py-1.5 text-sm font-medium transition-colors cursor-pointer rounded-full flex items-center space-x-1.5 ${
                isDark ? 'text-zinc-300 hover:text-sky-300' : 'text-zinc-600 hover:text-blue-600'
              }`}
              title="Telegram @Monsterpmo"
            >
              <span>Chats</span>
              <Send className="w-3 h-3 text-sky-400 -rotate-12" />
            </a>

            <button
              id="nav-link-about"
              type="button"
              onClick={onHaqidaClick}
              className={`relative px-3.5 py-1.5 text-sm font-medium transition-colors cursor-pointer rounded-full ${
                activeNav === 'About'
                  ? isDark ? 'text-white font-semibold' : 'text-[#111111] font-semibold'
                  : isDark ? 'text-zinc-400 hover:text-white' : 'text-zinc-600 hover:text-[#111111]'
              }`}
            >
              {activeNav === 'About' && (
                <motion.div
                  layoutId="active-pill"
                  className={`absolute inset-0 rounded-full -z-10 ${
                    isDark ? 'bg-zinc-800' : 'bg-zinc-200/70'
                  }`}
                  transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                />
              )}
              About
            </button>
          </nav>

          {/* Dark Mode Toggle Button */}
          <motion.button
            id="theme-toggle-btn"
            type="button"
            onClick={onToggleDark}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.92 }}
            className={`p-2 rounded-full cursor-pointer transition-colors border ${
              isDark
                ? 'bg-zinc-800/90 text-amber-300 border-zinc-700 hover:bg-zinc-700'
                : 'bg-white text-zinc-700 border-zinc-200 hover:bg-zinc-100 shadow-xs'
            }`}
            title={isDark ? 'Light mode' : 'Dark mode'}
            aria-label="Toggle Dark Mode"
          >
            <AnimatePresence mode="wait" initial={false}>
              {isDark ? (
                <motion.div
                  key="sun"
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 90, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <Sun className="w-4 h-4" />
                </motion.div>
              ) : (
                <motion.div
                  key="moon"
                  initial={{ rotate: 90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: -90, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <Moon className="w-4 h-4" />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.button>
        </div>

        {/* Mobile controls (Dark mode toggle + hamburger) */}
        <div className="md:hidden flex items-center space-x-2">
          <button
            type="button"
            onClick={onToggleDark}
            className={`p-2 rounded-full cursor-pointer transition-colors border ${
              isDark
                ? 'bg-zinc-800 text-amber-300 border-zinc-700'
                : 'bg-white text-zinc-700 border-zinc-200'
            }`}
            aria-label="Toggle Dark Mode"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            id="mobile-nav-toggle"
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className={`p-2 rounded-xl border transition-colors cursor-pointer ${
              isDark 
                ? 'bg-zinc-800 border-zinc-700 text-zinc-200' 
                : 'bg-white border-zinc-200 text-zinc-800'
            }`}
            aria-label="Toggle Navigation"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation animated drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            key="mobile-menu-panel"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className={`md:hidden px-6 pb-4 pt-1 space-y-2 overflow-hidden ${
              isDark ? 'bg-[#0d1017]' : 'bg-[#F9F9FB]'
            }`}
          >
            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={() => handleLinkClick(onHomeClick)}
              className={`block w-full text-left py-2 text-base rounded-lg px-3 transition-colors cursor-pointer ${
                activeNav === 'Home'
                  ? isDark ? 'font-semibold text-[#E2F16D] bg-zinc-800/60' : 'font-semibold text-black bg-zinc-200/60'
                  : isDark ? 'font-medium text-zinc-200 hover:bg-zinc-800' : 'font-medium text-zinc-800 hover:bg-zinc-100'
              }`}
            >
              Home
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={() => handleLinkClick(onYozuvlarClick)}
              className={`block w-full text-left py-2 text-base rounded-lg px-3 transition-colors cursor-pointer ${
                activeNav === 'Writing'
                  ? isDark ? 'font-semibold text-[#E2F16D] bg-zinc-800/60' : 'font-semibold text-black bg-zinc-200/60'
                  : isDark ? 'font-medium text-zinc-200 hover:bg-zinc-800' : 'font-medium text-zinc-800 hover:bg-zinc-100'
              }`}
            >
              Writing
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={() => handleLinkClick(onMusicClick)}
              className={`block w-full text-left py-2 text-base rounded-lg px-3 transition-colors cursor-pointer ${
                activeNav === 'Music'
                  ? isDark ? 'font-semibold text-[#E2F16D] bg-zinc-800/60' : 'font-semibold text-black bg-zinc-200/60'
                  : isDark ? 'font-medium text-zinc-200 hover:bg-zinc-800' : 'font-medium text-zinc-800 hover:bg-zinc-100'
              }`}
            >
              Music
            </motion.button>
            <motion.a
              whileTap={{ scale: 0.98 }}
              href="https://t.me/Monsterpmo"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center justify-between w-full text-left py-2 text-base font-medium rounded-lg px-3 transition-colors ${
                isDark ? 'text-sky-300 hover:bg-zinc-800' : 'text-blue-600 hover:bg-zinc-100'
              }`}
            >
              <span>Chats (@Monsterpmo)</span>
              <Send className="w-4 h-4" />
            </motion.a>
            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={() => handleLinkClick(onHaqidaClick)}
              className={`block w-full text-left py-2 text-base rounded-lg px-3 transition-colors cursor-pointer ${
                activeNav === 'About'
                  ? isDark ? 'font-semibold text-[#E2F16D] bg-zinc-800/60' : 'font-semibold text-black bg-zinc-200/60'
                  : isDark ? 'font-medium text-zinc-200 hover:bg-zinc-800' : 'font-medium text-zinc-800 hover:bg-zinc-100'
              }`}
            >
              About
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
    </>
  );
};
