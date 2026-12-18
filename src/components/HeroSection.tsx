import React from 'react';
import { motion } from 'motion/react';
import { Sparkles } from 'lucide-react';

interface HeroSectionProps {
  onExploreClick?: () => void;
  isDark?: boolean;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onExploreClick, isDark = false }) => {
  return (
    <section id="hero-section" className="pt-20 sm:pt-24 px-4 sm:px-6 max-w-6xl mx-auto">
      {/* Sky Container with smooth dark / light gradient transition */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className={`relative overflow-hidden rounded-3xl sm:rounded-[36px] py-16 sm:py-24 md:py-28 px-6 sm:px-12 text-center border transition-colors duration-500 shadow-sm ${
          isDark
            ? 'bg-gradient-to-b from-[#131b2e] via-[#0f1626] to-[#090d16] border-zinc-800/80 shadow-black/50'
            : 'bg-gradient-to-b from-[#C4E3FD] via-[#D8ECFE] to-[#EEF7FE] border-sky-200/60'
        }`}
      >
        {/* Subtle decorative atmospheric cloud gradients */}
        <div 
          aria-hidden="true" 
          className={`absolute -top-16 left-1/4 w-72 h-72 rounded-full blur-3xl pointer-events-none transition-colors duration-500 ${
            isDark ? 'bg-cyan-500/10' : 'bg-white/40'
          }`} 
        />
        <div 
          aria-hidden="true" 
          className={`absolute -bottom-10 right-1/4 w-80 h-80 rounded-full blur-3xl pointer-events-none transition-colors duration-500 ${
            isDark ? 'bg-indigo-500/10' : 'bg-sky-100/60'
          }`} 
        />
        <div 
          aria-hidden="true" 
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-white/10 via-transparent to-transparent pointer-events-none" 
        />

        <div className="relative z-10 max-w-3xl mx-auto flex flex-col items-center">
          {/* Small rounded pastel-yellow/lime pill tag: "Yozuvlar" */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1, duration: 0.4 }}
            className="mb-6 flex items-center space-x-2"
          >
            <span
              id="hero-tag-pill"
              className="inline-flex items-center space-x-1.5 bg-[#E2F16D] text-[#111111] text-xs sm:text-sm font-semibold px-4 py-1.5 rounded-full shadow-xs tracking-wide"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Writing • xusniddin coder</span>
            </span>
          </motion.div>

          {/* Main Heading: Large typography mixing Sans-serif and Serif Italic */}
          <motion.h1 
            id="hero-main-title" 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className={`text-3xl sm:text-5xl md:text-6xl font-semibold tracking-tight leading-[1.2] mb-6 text-center transition-colors duration-300 ${
              isDark ? 'text-white' : 'text-[#111111]'
            }`}
          >
            I am a{' '}
            <span className="font-serif-italic font-normal italic text-transparent bg-clip-text bg-gradient-to-r from-sky-400 via-indigo-300 to-sky-200">
              Full-Stack Developer.
            </span>
          </motion.h1>

          {/* Subtitle: Personal life, bio, and web development notes */}
          <motion.p 
            id="hero-subtitle" 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className={`text-sm sm:text-base max-w-xl mx-auto leading-relaxed font-normal transition-colors duration-300 ${
              isDark ? 'text-zinc-300' : 'text-zinc-700'
            }`}
          >
            Here I share my journey, personal life, thoughts, and web development experiences.
          </motion.p>

          {onExploreClick && (
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4, duration: 0.4 }}
              onClick={onExploreClick}
              whileHover={{ y: 2 }}
              className={`mt-8 text-xs sm:text-sm font-medium transition-colors flex items-center space-x-1.5 cursor-pointer group ${
                isDark ? 'text-zinc-400 hover:text-white' : 'text-zinc-700 hover:text-black'
              }`}
            >
              <span>Read articles</span>
              <span className="group-hover:translate-y-0.5 transition-transform">↓</span>
            </motion.button>
          )}
        </div>
      </motion.div>
    </section>
  );
};
