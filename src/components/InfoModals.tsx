import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { X, Send, Mail, Check, Copy } from 'lucide-react';
import { CoderLogo } from './CoderLogo';
import { copyTextSafely } from '../lib/clipboard';

interface ModalBaseProps {
  onClose: () => void;
  isDark?: boolean;
}

export const HaqidaModal: React.FC<ModalBaseProps> = ({ onClose, isDark = false }) => {
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = async () => {
    const ok = await copyTextSafely('qadamboyevxusniddin105@gmail.com');
    if (ok) {
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    }
  };

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 sm:p-6">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-black/60 backdrop-blur-xs"
      />

      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="about-modal-title"
        initial={{ opacity: 0, scale: 0.95, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 16 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        className={`relative w-full max-w-xl rounded-3xl p-6 sm:p-8 shadow-2xl border z-10 space-y-6 transition-colors ${
          isDark
            ? 'bg-[#12151f] border-zinc-800 text-zinc-100 shadow-black/80'
            : 'bg-white border-zinc-200 text-[#111111]'
        }`}
      >
        {/* Header */}
        <div className={`flex items-center justify-between pb-4 border-b ${
          isDark ? 'border-zinc-800/80' : 'border-zinc-100'
        }`}>
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#E2F16D] text-[#111111]">
            About
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className={`p-1.5 rounded-full transition-colors cursor-pointer ${
              isDark 
                ? 'bg-zinc-800/80 hover:bg-zinc-700 text-zinc-300 hover:text-white' 
                : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-600 hover:text-black'
            }`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Profile Header */}
        <div className="flex items-center space-x-4">
          <CoderLogo
            size={64}
            variant="rounded"
            className="rounded-2xl shadow-lg ring-2 ring-[#E2F16D]/70 shrink-0"
          />
          <div>
            <h3 id="about-modal-title" className={`text-xl font-bold ${isDark ? 'text-white' : 'text-[#111111]'}`}>
              Xusniddin Qadamboyev
            </h3>
            <p className={`text-xs font-medium ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}>
              Full-Stack Developer &amp; xusniddin coder
            </p>
          </div>
        </div>

        {/* Manifesto / Bio */}
        <div className={`space-y-3 text-sm leading-relaxed ${isDark ? 'text-zinc-300' : 'text-zinc-700'}`}>
          <p className={`font-serif-italic text-lg italic ${isDark ? 'text-zinc-100' : 'text-[#111111]'}`}>
            "I am a Full-Stack Developer."
          </p>
          <p>
            Hello! I am Xusniddin Qadamboyev, born on October 27, 2007 in Khiva, Khorezm. On this blog, I write about my journey, personal thoughts, web development, philosophy, and modern technologies.
          </p>
          <p>
            My goal is to become an accomplished full-stack developer, build my own IT ventures, and consciously craft my own future. In philosophy, I am inspired by Friedrich Nietzsche's concepts of questioning assumptions and continual self-overcoming.
          </p>
        </div>

        {/* Real Contact Links */}
        <div className={`pt-4 border-t flex flex-wrap items-center justify-between gap-3 text-xs ${
          isDark ? 'border-zinc-800' : 'border-zinc-100'
        }`}>
          <div className={`flex flex-wrap items-center gap-2.5 ${isDark ? 'text-zinc-400' : 'text-zinc-600'}`}>
            <a
              href="https://t.me/Monsterpmo"
              target="_blank"
              rel="noopener noreferrer"
              className={`flex items-center space-x-1.5 transition-colors font-medium px-3 py-1.5 rounded-full ${
                isDark 
                  ? 'hover:text-cyan-300 bg-zinc-800/80 text-zinc-300 hover:bg-zinc-800' 
                  : 'hover:text-blue-600 bg-zinc-100 text-zinc-800 hover:bg-zinc-200'
              }`}
            >
              <Send className="w-3.5 h-3.5 text-sky-400" />
              <span>@Monsterpmo</span>
            </a>
            <a
              href="mailto:qadamboyevxusniddin105@gmail.com"
              className={`flex items-center space-x-1.5 transition-colors font-medium px-3 py-1.5 rounded-full ${
                isDark 
                  ? 'hover:text-white bg-zinc-800/60 text-zinc-300 hover:bg-zinc-800' 
                  : 'hover:text-black bg-zinc-100 text-zinc-800 hover:bg-zinc-200'
              }`}
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Email</span>
            </a>
          </div>

          <button
            type="button"
            onClick={handleCopyEmail}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-full font-medium transition-colors cursor-pointer ${
              isDark
                ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200 hover:text-white border border-zinc-700'
                : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-800'
            }`}
          >
            {copiedEmail ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedEmail ? 'Copied!' : 'Copy email'}</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};
