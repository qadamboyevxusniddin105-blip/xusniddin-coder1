import React, { useId } from 'react';
import { motion } from 'motion/react';
import { PostLanguage } from '../types';

interface LanguageSwitchProps {
  currentLang: PostLanguage;
  onSelectLang: (lang: PostLanguage) => void;
  isDark?: boolean;
  className?: string;
  size?: 'sm' | 'md';
}

const LANGUAGES: { code: PostLanguage; label: string }[] = [
  { code: 'EN', label: 'EN' },
  { code: 'UZ', label: 'UZ' },
  { code: 'RU', label: 'RU' },
];

export const LanguageSwitch: React.FC<LanguageSwitchProps> = ({
  currentLang,
  onSelectLang,
  isDark = false,
  className = '',
  size = 'md'
}) => {
  const uid = useId();

  return (
    <div
      role="group"
      aria-label="Article Language Selector"
      className={`relative inline-flex items-center rounded-full p-1 transition-all duration-300 select-none shadow-xs ${
        isDark
          ? 'bg-zinc-900/90 border border-zinc-700/80 shadow-inner'
          : 'bg-[#e7edf6]/90 border border-zinc-200/90 shadow-inner'
      } ${className}`}
    >
      {LANGUAGES.map(({ code, label }) => {
        const isActive = currentLang === code;

        return (
          <button
            key={code}
            type="button"
            onClick={() => onSelectLang(code)}
            className={`relative z-10 cursor-pointer font-bold tracking-wider transition-colors duration-200 uppercase rounded-full ${
              size === 'sm' ? 'px-2.5 py-0.5 text-[11px]' : 'px-3.5 py-1 text-xs'
            } ${
              isActive
                ? 'text-[#111111]'
                : isDark
                ? 'text-zinc-400 hover:text-zinc-100'
                : 'text-zinc-600 hover:text-zinc-950'
            }`}
          >
            {isActive && (
              <motion.div
                layoutId={`active-post-lang-pill-${uid}`}
                transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                className="absolute inset-0 bg-[#E2F16D] rounded-full shadow-xs -z-10"
              />
            )}
            <span className="relative z-10">{label}</span>
          </button>
        );
      })}
    </div>
  );
};
