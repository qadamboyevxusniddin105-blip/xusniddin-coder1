import React from 'react';
import { motion } from 'motion/react';
import { Article } from '../types';
import { ArrowUpRight } from 'lucide-react';
import { useImageSrc } from './PostImage';

interface ArticleCardProps {
  article: Article;
  onSelect: (article: Article) => void;
  isDarkGlobal?: boolean;
  index?: number;
}

export const ArticleCard: React.FC<ArticleCardProps> = ({
  article,
  onSelect,
  isDarkGlobal = false,
  index = 0,
}) => {
  const isDarkCard = isDarkGlobal;
  const cover = useImageSrc(article.coverImage?.src);

  return (
    <motion.div
      id={`article-card-${article.id}`}
      onClick={() => onSelect(article)}
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ 
        duration: 0.35, 
        delay: Math.min(index * 0.05, 0.3), 
        ease: 'easeOut' 
      }}
      whileHover={{ y: -6, transition: { duration: 0.2 } }}
      whileTap={{ scale: 0.98 }}
      className={`group relative rounded-3xl p-6 sm:p-7 min-h-[220px] flex flex-col justify-between cursor-pointer overflow-hidden border transition-shadow duration-300 ${
        isDarkCard
          ? 'bg-gradient-to-br from-[#182032] via-[#141b2b] to-[#0e131d] text-white border-zinc-800 hover:border-zinc-700 shadow-md hover:shadow-2xl hover:shadow-black/60'
          : `${article.cardGradient || 'bg-gradient-to-br from-sky-200 via-blue-100 to-indigo-100'} text-[#111111] border-sky-200/70 shadow-xs hover:shadow-xl hover:shadow-sky-200/50`
      }`}
    >
      {/* Subtle hover sheen effect */}
      <div 
        aria-hidden="true"
        className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none duration-300 ${
          isDarkCard 
            ? 'bg-[radial-gradient(ellipse_at_top_right,_rgba(255,255,255,0.09),_transparent_70%)]' 
            : 'bg-[radial-gradient(ellipse_at_top_right,_rgba(255,255,255,0.5),_transparent_70%)]'
        }`}
      />

      {/* Top row: Pastel yellow reading time badge + subtle arrow button */}
      <div className="flex items-center justify-between relative z-10">
        <span 
          className="inline-flex items-center text-xs font-semibold px-3 py-1 rounded-full bg-[#E2F16D] text-[#111111] shadow-xs"
        >
          {article.readTime}
        </span>

        <motion.div 
          whileHover={{ rotate: 15 }}
          className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
            isDarkCard 
              ? 'bg-white/10 text-white/80 group-hover:bg-white/20 group-hover:text-white' 
              : 'bg-black/5 text-black/60 group-hover:bg-black/10 group-hover:text-black'
          }`}
        >
          <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
        </motion.div>
      </div>

      {/* Cover picture, when the post has one */}
      {cover.url && (
        <div className="relative z-10 mt-5 -mx-1 aspect-[16/9] overflow-hidden rounded-2xl">
          <img
            src={cover.url}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>
      )}

      {/* Bottom section: Title, short summary & category */}
      <div className="mt-6 relative z-10 space-y-2">
        <h3
          className={`text-lg sm:text-xl font-bold tracking-tight leading-snug group-hover:opacity-95 ${
            isDarkCard ? 'text-white' : 'text-[#111111]'
          }`}
        >
          {article.title}
        </h3>
        {article.summary && (
          <p className={`line-clamp-2 text-sm leading-relaxed ${isDarkCard ? 'text-zinc-400' : 'text-zinc-600'}`}>
            {article.summary}
          </p>
        )}
        <p
          className={`text-xs sm:text-sm font-medium ${
            isDarkCard ? 'text-zinc-300' : 'text-zinc-600'
          }`}
        >
          {article.category}
        </p>
      </div>
    </motion.div>
  );
};
