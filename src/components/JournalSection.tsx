import React, { useMemo } from 'react';
import { Search, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Article, CategoryFilter, PostLanguage } from '../types';
import { CATEGORY_PILLS } from '../data/articles';
import { ARTICLE_TRANSLATIONS } from '../data/articleTranslations';
import { ArticleCard } from './ArticleCard';

interface JournalSectionProps {
  articles: Article[];
  selectedFilter: CategoryFilter;
  onSelectFilter: (filter: CategoryFilter) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onSelectArticle: (article: Article) => void;
  isDark?: boolean;
}

const ALL_MONTHS_DESC = [
  'December',
  'November',
  'October',
  'September',
  'August',
  'July',
  'June',
  'May',
  'April',
  'March',
  'February',
  'January',
];

export const JournalSection: React.FC<JournalSectionProps> = ({
  articles,
  selectedFilter,
  onSelectFilter,
  searchQuery,
  onSearchChange,
  onSelectArticle,
  isDark = false,
}) => {
  // Filter articles based on selected category/tag and multilingual search query (EN, UZ, RU)
  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return articles.filter((article) => {
      if (q !== '') {
        const tr = ARTICLE_TRANSLATIONS[article.slug];
        const langs: PostLanguage[] = ['EN', 'UZ', 'RU'];
        const matchesBase =
          article.title.toLowerCase().includes(q) ||
          (article.subtitle?.toLowerCase().includes(q) ?? false) ||
          article.summary.toLowerCase().includes(q) ||
          article.tags.some((t) => t.toLowerCase().includes(q));

        const matchesTranslations =
          tr &&
          langs.some((lang) => {
            const loc = tr[lang];
            if (!loc) return false;
            return (
              loc.title.toLowerCase().includes(q) ||
              (loc.subtitle?.toLowerCase().includes(q) ?? false) ||
              loc.summary.toLowerCase().includes(q)
            );
          });

        if (!matchesBase && !matchesTranslations) return false;
      }

      if (selectedFilter === 'All') return true;
      if (selectedFilter === 'Personal') return article.category === 'Personal';
      if (selectedFilter === 'Web Development') {
        return article.category === 'Web Development';
      }

      return article.tags.includes(selectedFilter);
    });
  }, [articles, searchQuery, selectedFilter]);

  // Derive sorted years descending dynamically
  const yearsList = useMemo(() => {
    const uniqueYears = Array.from(new Set(articles.map((a) => a.year)));
    return uniqueYears.sort((a, b) => Number(b) - Number(a));
  }, [articles]);

  // Calculate dynamic counts for categories based on all articles
  const getCountForFilter = (id: string) => {
    if (id === 'All') return articles.length;
    if (id === 'Personal') {
      return articles.filter((a) => a.category === 'Personal').length;
    }
    if (id === 'Web Development') {
      return articles.filter((a) => a.category === 'Web Development').length;
    }
    return articles.filter((a) => a.tags.includes(id)).length;
  };

  return (
    <section id="yozuvlar-section" className="py-12 sm:py-16 px-4 sm:px-6 max-w-6xl mx-auto">
      {/* Top Controls: Search Bar & Category Pills Bar */}
      <div className="space-y-6 mb-12">
        {/* Search Bar - Minimalist rounded input field */}
        <div className="max-w-md">
          <div className="relative flex items-center">
            <Search
              className={`w-4 h-4 absolute left-4 pointer-events-none ${
                isDark ? 'text-zinc-500' : 'text-zinc-400'
              }`}
            />
            <input
              id="search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search articles..."
              className={`w-full rounded-full pl-11 pr-10 py-2.5 text-sm transition-colors shadow-xs focus:outline-none ${
                isDark
                  ? 'bg-[#121622] border border-zinc-800 text-white placeholder:text-zinc-500 focus:border-zinc-700'
                  : 'bg-white border border-zinc-200/90 text-[#111111] placeholder:text-zinc-400 focus:border-zinc-400'
              }`}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className={`absolute right-3.5 p-1 cursor-pointer transition-colors ${
                  isDark ? 'text-zinc-500 hover:text-zinc-300' : 'text-zinc-400 hover:text-zinc-700'
                }`}
                title="Clear search"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Top Category Pills Bar: Horizontally scrollable row of rounded category badges with motion */}
        <div className="overflow-x-auto no-scrollbar py-1">
          <div className="flex items-center space-x-2 whitespace-nowrap min-w-max">
            {CATEGORY_PILLS.map((cat) => {
              const isActive = selectedFilter === cat.id;
              const displayCount = getCountForFilter(cat.id);

              return (
                <motion.button
                  key={cat.id}
                  type="button"
                  id={`filter-pill-${cat.id.replace('#', 'hash-')}`}
                  onClick={() => onSelectFilter(cat.id as CategoryFilter)}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  className={`cursor-pointer text-xs sm:text-sm font-medium px-4 py-2 rounded-full transition-all duration-200 flex items-center space-x-1.5 ${
                    isActive
                      ? isDark
                        ? 'bg-[#E2F16D] text-[#111111] font-semibold shadow-md'
                        : 'bg-[#111111] text-white shadow-xs'
                      : isDark
                        ? 'bg-[#121622] hover:bg-[#1a2030] text-zinc-300 border border-zinc-800'
                        : 'bg-white hover:bg-zinc-100 text-zinc-700 border border-zinc-200/80 hover:border-zinc-300'
                  }`}
                >
                  <span>{cat.label}</span>
                  {/* Counter badge */}
                  <span
                    className={`text-[11px] font-medium px-1.5 py-0.5 rounded-full ${
                      isActive
                        ? isDark
                          ? 'bg-[#111111]/15 text-[#111111]'
                          : 'bg-zinc-800 text-zinc-200'
                        : isDark
                          ? 'bg-zinc-800/80 text-zinc-400'
                          : 'bg-zinc-100 text-zinc-500'
                    }`}
                  >
                    {displayCount}
                  </span>
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Empty Search / Filter state */}
      {filteredArticles.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className={`py-20 text-center rounded-3xl border p-8 max-w-lg mx-auto ${
            isDark
              ? 'bg-[#121622] border-zinc-800 text-zinc-200'
              : 'bg-white border-zinc-200/80 text-[#111111]'
          }`}
        >
          <p className="text-sm mb-4">
            No articles found for "{searchQuery || selectedFilter}".
          </p>
          <button
            type="button"
            onClick={() => {
              onSelectFilter('All');
              onSearchChange('');
            }}
            className="px-5 py-2 text-xs font-semibold rounded-full bg-[#E2F16D] text-[#111111] hover:brightness-105 transition-colors cursor-pointer"
          >
            Show all articles
          </button>
        </motion.div>
      ) : (
        /* Timeline Grid Layout with Animated Staggered Cards */
        <div className="space-y-16">
          {yearsList.map((year) => {
            const yearArticles = filteredArticles.filter((a) => a.year === year);
            if (yearArticles.length === 0) return null;

            const monthsInYear = ALL_MONTHS_DESC.filter((m) =>
              yearArticles.some((a) => a.month === m)
            );

            return (
              <div
                key={year}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start"
              >
                {/* Vertical timeline layout: Year on the far left in large minimalist font */}
                <div className="lg:col-span-3 lg:sticky lg:top-24">
                  <h2
                    id={`year-heading-${year}`}
                    className={`text-2xl sm:text-3xl font-bold tracking-tight ${
                      isDark ? 'text-white' : 'text-[#111111]'
                    }`}
                  >
                    {year}
                  </h2>
                  <div
                    className={`h-0.5 w-10 mt-2 mb-2 hidden lg:block ${
                      isDark ? 'bg-zinc-800' : 'bg-zinc-200'
                    }`}
                  />
                  <p
                    className={`text-xs font-medium hidden lg:block ${
                      isDark ? 'text-zinc-500' : 'text-zinc-600'
                    }`}
                  >
                    {yearArticles.length} {yearArticles.length === 1 ? 'entry' : 'entries'}
                  </p>
                </div>

                {/* Right content: Sub-grouped by Months above 2-column card grid */}
                <div className="lg:col-span-9 space-y-10">
                  {monthsInYear.map((month) => {
                    const monthArticles = yearArticles.filter((a) => a.month === month);
                    if (monthArticles.length === 0) return null;

                    return (
                      <div key={month} className="space-y-4">
                        <div className="flex items-center space-x-2">
                          <span
                            className={`text-xs font-medium uppercase tracking-wider ${
                              isDark ? 'text-zinc-400' : 'text-zinc-600'
                            }`}
                          >
                            {month}
                          </span>
                          <div className={`h-px flex-1 ${isDark ? 'bg-zinc-800' : 'bg-zinc-200'}`} />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                          <AnimatePresence mode="popLayout">
                            {monthArticles.map((article, idx) => (
                              <ArticleCard
                                key={article.id}
                                article={article}
                                onSelect={onSelectArticle}
                                isDarkGlobal={isDark}
                                index={idx}
                              />
                            ))}
                          </AnimatePresence>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
