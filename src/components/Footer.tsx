import React from 'react';
import { ArrowUp, Send } from 'lucide-react';
import { motion } from 'motion/react';
import { CoderLogo } from './CoderLogo';

interface FooterProps {
  onHomeClick: () => void;
  onYozuvlarClick: () => void;
  onHaqidaClick: () => void;
  onMusicClick: () => void;
  isDark?: boolean;
}

export const Footer: React.FC<FooterProps> = ({
  onHomeClick,
  onYozuvlarClick,
  onHaqidaClick,
  onMusicClick,
  isDark = false,
}) => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className={`border-t mt-20 py-12 px-4 sm:px-6 transition-colors duration-300 ${
      isDark 
        ? 'bg-[#0a0d14] border-zinc-800 text-zinc-400' 
        : 'bg-[#F9F9FB] border-zinc-200/80 text-zinc-600'
    }`}>
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
        {/* Left: Brand & Quote */}
        <div className="text-center md:text-left space-y-1">
          <div className="flex items-center justify-center md:justify-start space-x-2.5">
            <CoderLogo 
              size={24} 
              variant="badge" 
              className="rounded-lg shadow-xs ring-1 ring-white/10" 
            />
            <span className={`font-bold text-base ${isDark ? 'text-white' : 'text-[#111111]'}`}>
              xusniddin coder
            </span>
          </div>
          <p className="font-serif-italic text-sm italic">
            I am a Full-Stack Developer.
          </p>
        </div>

        {/* Center: Navigation */}
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium">
          <button
            type="button"
            onClick={onHomeClick}
            className={`transition-colors cursor-pointer ${
              isDark ? 'hover:text-white' : 'hover:text-black'
            }`}
          >
            Home
          </button>
          <button
            type="button"
            onClick={onYozuvlarClick}
            className={`transition-colors cursor-pointer ${
              isDark ? 'hover:text-white' : 'hover:text-black'
            }`}
          >
            Writing
          </button>
          <button
            type="button"
            onClick={onMusicClick}
            className={`transition-colors cursor-pointer ${
              isDark ? 'hover:text-white' : 'hover:text-black'
            }`}
          >
            Music
          </button>
          <a
            href="https://t.me/Monsterpmo"
            target="_blank"
            rel="noopener noreferrer"
            className={`transition-colors cursor-pointer flex items-center space-x-1 ${
              isDark ? 'text-sky-400 hover:text-sky-300' : 'text-blue-600 hover:text-blue-700'
            }`}
            title="Telegram @Monsterpmo"
          >
            <span>Chats</span>
            <Send className="w-3 h-3" />
          </a>
          <button
            type="button"
            onClick={onHaqidaClick}
            className={`transition-colors cursor-pointer ${
              isDark ? 'hover:text-white' : 'hover:text-black'
            }`}
          >
            About
          </button>
        </div>

        {/* Right: Back to top */}
        <div className="flex items-center space-x-3">
          <span className="text-xs text-zinc-500">
            © {new Date().getFullYear()} xusniddin coder
          </span>
          <motion.button
            type="button"
            onClick={scrollToTop}
            whileHover={{ scale: 1.1, y: -2 }}
            whileTap={{ scale: 0.95 }}
            className={`p-2 rounded-full border transition-all cursor-pointer shadow-xs ${
              isDark
                ? 'bg-zinc-800 border-zinc-700 text-zinc-300 hover:text-white hover:bg-zinc-700'
                : 'bg-white border-zinc-200/80 hover:border-zinc-400 text-zinc-700 hover:text-black'
            }`}
            title="Back to top"
            aria-label="Back to top"
          >
            <ArrowUp className="w-4 h-4" />
          </motion.button>
        </div>
      </div>
    </footer>
  );
};
