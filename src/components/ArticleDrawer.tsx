import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import {
  X,
  Share2,
  Check,
  Copy,
  ChevronLeft,
  ChevronRight,
  Send,
  MessageSquare,
  Cloud,
  Database,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { Article, PostLanguage } from '../types';
import {
  subscribeArticleComments,
  saveCommentToFirestore,
  FirebaseComment,
} from '../lib/firebase';
import { copyTextSafely } from '../lib/clipboard';
import { LanguageSwitch } from './LanguageSwitch';
import { DRAWER_UI_STRINGS } from '../data/articleTranslations';
import { getTranslation } from '../lib/posts';
import { PostImage } from './PostImage';
import { CoderLogo } from './CoderLogo';

interface ArticleDrawerProps {
  article: Article;
  onClose: () => void;
  onNavigateArticle: (direction: 'prev' | 'next') => void;
  hasPrev: boolean;
  hasNext: boolean;
  isDark?: boolean;
}

const MAX_COMMENT_LENGTH = 3000;

export const ArticleDrawer: React.FC<ArticleDrawerProps> = ({
  article,
  onClose,
  onNavigateArticle,
  hasPrev,
  hasNext,
  isDark = false,
}) => {
  const contentRef = useRef<HTMLDivElement>(null);
  const [readingProgress, setReadingProgress] = useState(0);
  const [copiedBlock, setCopiedBlock] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  // Active translation language: defaults to UZ, supports EN and RU
  const [currentLang, setCurrentLang] = useState<PostLanguage>(() => {
    try {
      const saved = localStorage.getItem('article_reader_lang');
      return saved === 'UZ' || saved === 'RU' || saved === 'EN' ? (saved as PostLanguage) : 'UZ';
    } catch {
      return 'UZ';
    }
  });

  const handleSelectLang = (lang: PostLanguage) => {
    setCurrentLang(lang);
    try {
      localStorage.setItem('article_reader_lang', lang);
    } catch {
      // ignore storage failure
    }
  };

  // Comment section state
  const [commentEmail, setCommentEmail] = useState('');
  const [commentText, setCommentText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingComments, setIsLoadingComments] = useState(true);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [commentsList, setCommentsList] = useState<FirebaseComment[]>([]);

  // Lock body scroll while drawer is open
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  // Reset scroll position & progress when switching articles
  useEffect(() => {
    if (contentRef.current) {
      contentRef.current.scrollTop = 0;
    }
    setReadingProgress(0);
    setCopiedBlock(null);
    setCopiedLink(false);
    setSubmitSuccess(false);
    setSubmitError(null);
  }, [article.id]);

  // Real-time Firestore comments subscription
  useEffect(() => {
    setIsLoadingComments(true);

    const unsubscribe = subscribeArticleComments(
      article.id,
      (comments) => {
        setCommentsList(comments);
        setIsLoadingComments(false);
      },
      () => {
        setIsLoadingComments(false);
      }
    );

    return () => {
      unsubscribe();
    };
  }, [article.id]);

  // Handle comment submit to Firestore
  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    const emailTrimmed = commentEmail.trim();
    const textTrimmed = commentText.trim();
    if (!emailTrimmed || !textTrimmed) return;

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      await saveCommentToFirestore(article.id, emailTrimmed, textTrimmed);
      setCommentText('');
      setSubmitSuccess(true);
      setTimeout(() => setSubmitSuccess(false), 5000);
    } catch (err: unknown) {
      console.error('Error saving comment to Firestore:', err);
      let friendlyMsg = 'Could not save comment. Please check your input and try again.';
      if (err instanceof Error) {
        try {
          const parsed = JSON.parse(err.message);
          if (parsed && typeof parsed.error === 'string') {
            friendlyMsg = parsed.error;
          }
        } catch {
          friendlyMsg = err.message;
        }
      }
      setSubmitError(friendlyMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Close on Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  // Track reading progress
  const handleScroll = () => {
    if (!contentRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = contentRef.current;
    const total = scrollHeight - clientHeight;
    if (total > 0) {
      setReadingProgress(Math.min(100, Math.max(0, (scrollTop / total) * 100)));
    } else {
      setReadingProgress(0);
    }
  };

  const handleCopyCode = async (code: string, id: string) => {
    const ok = await copyTextSafely(code);
    if (ok) {
      setCopiedBlock(id);
      setTimeout(() => setCopiedBlock(null), 2000);
    }
  };

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}${window.location.pathname}?post=${encodeURIComponent(article.slug)}`;
    const ok = await copyTextSafely(shareUrl);
    if (ok) {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  // Localized article data and UI strings
  const localizedData = getTranslation(article, currentLang);
  const displayTitle = localizedData?.title || article.title;
  const displaySubtitle =
    localizedData?.subtitle !== undefined ? localizedData.subtitle : article.subtitle;
  const displayReadTime = localizedData?.readTime || article.readTime;
  const displayPublishedDate = localizedData?.publishedDate || article.publishedDate;
  const displayLeadParagraph =
    localizedData?.leadParagraph !== undefined
      ? localizedData.leadParagraph
      : article.content.leadParagraph;
  // Images belong to the post, not a language: reuse the base section's images by index
  const displaySections = (localizedData?.sections || article.content.sections).map((section, i) => ({
    ...section,
    images: section.images?.length ? section.images : article.content.sections[i]?.images,
  }));
  const displayConclusion =
    localizedData?.conclusion !== undefined ? localizedData.conclusion : article.content.conclusion;
  const uiStrings = DRAWER_UI_STRINGS[currentLang];

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex justify-end">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
        onClick={onClose}
        className="fixed inset-0 bg-black/55 backdrop-blur-xs"
      />

      {/* Slide-in Reading Panel */}
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={displayTitle}
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 30, stiffness: 300 }}
        className={`relative w-full max-w-3xl h-full shadow-2xl flex flex-col z-10 overflow-hidden border-l transition-colors duration-300 ${
          isDark
            ? 'bg-[#0e121c] border-zinc-800 text-zinc-100 shadow-black/80'
            : 'bg-[#F9F9FB] border-zinc-200 text-[#111111]'
        }`}
      >
        {/* Progress bar at top */}
        <div className={`w-full h-1 relative z-20 ${isDark ? 'bg-zinc-800' : 'bg-zinc-200'}`}>
          <div
            className={`h-full transition-all duration-150 ${
              isDark ? 'bg-[#E2F16D]' : 'bg-[#111111]'
            }`}
            style={{ width: `${readingProgress}%` }}
          />
        </div>

        {/* Drawer Header Controls */}
        <div
          className={`flex items-center justify-between px-4 sm:px-6 py-3.5 border-b backdrop-blur-md z-20 ${
            isDark
              ? 'bg-[#0e121c]/90 border-zinc-800'
              : 'bg-[#F9F9FB]/90 border-zinc-200'
          }`}
        >
          <div className="flex items-center space-x-2.5">
            <span className="text-xs font-semibold bg-[#E2F16D] text-[#111111] px-3 py-1 rounded-full shadow-xs">
              {displayReadTime}
            </span>
            <span
              className={`text-xs font-medium hidden sm:inline ${
                isDark ? 'text-zinc-400' : 'text-zinc-500'
              }`}
            >
              {uiStrings.readProgress(Math.round(readingProgress))}
            </span>
          </div>

          <div className="flex items-center space-x-2 sm:space-x-3">
            {/* Language switcher pill in top bar */}
            <LanguageSwitch
              currentLang={currentLang}
              onSelectLang={handleSelectLang}
              isDark={isDark}
              size="sm"
            />

            {/* Share button */}
            <button
              type="button"
              onClick={handleShare}
              className={`p-2 rounded-full transition-colors cursor-pointer ${
                isDark
                  ? 'hover:bg-zinc-800 text-zinc-300 hover:text-white'
                  : 'hover:bg-zinc-200 text-zinc-600 hover:text-black'
              }`}
              title={copiedLink ? uiStrings.copied : uiStrings.copyLink}
              aria-label={copiedLink ? uiStrings.copied : uiStrings.copyLink}
            >
              {copiedLink ? (
                <Check className="w-4 h-4 text-emerald-500" />
              ) : (
                <Share2 className="w-4 h-4" />
              )}
            </button>

            {/* Close button */}
            <button
              type="button"
              onClick={onClose}
              className={`p-2 rounded-full transition-colors cursor-pointer ${
                isDark
                  ? 'hover:bg-zinc-800 text-zinc-300 hover:text-white'
                  : 'hover:bg-zinc-200 text-zinc-600 hover:text-black'
              }`}
              title={uiStrings.close}
              aria-label={uiStrings.close}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Article Content */}
        <div
          ref={contentRef}
          onScroll={handleScroll}
          className="flex-1 overflow-y-auto px-6 sm:px-10 py-8 space-y-8"
        >
          {/* Article Header info */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center space-x-3 text-xs">
                <span
                  className={`font-semibold uppercase tracking-wider ${
                    isDark ? 'text-zinc-400' : 'text-zinc-500'
                  }`}
                >
                  {article.category}
                </span>
                <span className={isDark ? 'text-zinc-600' : 'text-zinc-300'}>•</span>
                <span className={isDark ? 'text-zinc-400' : 'text-zinc-500'}>
                  {displayPublishedDate}
                </span>
              </div>

              {/* Prominent Language Switcher at top of post */}
              <div className="flex items-center space-x-2">
                <LanguageSwitch
                  currentLang={currentLang}
                  onSelectLang={handleSelectLang}
                  isDark={isDark}
                  size="md"
                />
              </div>
            </div>

            <h1
              className={`text-2xl sm:text-4xl font-bold tracking-tight leading-tight ${
                isDark ? 'text-white' : 'text-[#111111]'
              }`}
            >
              {displayTitle}
            </h1>

            {displaySubtitle && (
              <p
                className={`text-base sm:text-lg leading-relaxed ${
                  isDark ? 'text-zinc-300' : 'text-zinc-600'
                }`}
              >
                {displaySubtitle}
              </p>
            )}

            {/* Author badge */}
            <div
              className={`flex items-center space-x-3 pt-3 border-t ${
                isDark ? 'border-zinc-800' : 'border-zinc-200'
              }`}
            >
              <CoderLogo
                size={36}
                variant="rounded"
                className="rounded-xl shadow-xs ring-2 ring-[#E2F16D]/60"
              />
              <div>
                <div className={`text-xs font-semibold ${isDark ? 'text-white' : 'text-[#111111]'}`}>
                  {article.author.name}
                </div>
                <a
                  href="https://t.me/Monsterpmo"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] text-sky-500 hover:underline"
                >
                  @Monsterpmo
                </a>
              </div>
            </div>
          </div>

          {article.coverImage?.src && (
            <PostImage image={article.coverImage} isDark={isDark} variant="cover" />
          )}

          {/* Lead Paragraph */}
          {displayLeadParagraph && (
            <div
              className={`text-base sm:text-lg leading-relaxed pt-2 whitespace-pre-line ${
                isDark ? 'text-zinc-200' : 'text-zinc-800'
              }`}
            >
              <span
                className={`float-left text-4xl sm:text-5xl font-serif-italic font-bold pr-3 pt-1 leading-none ${
                  isDark ? 'text-sky-300' : 'text-[#111111]'
                }`}
              >
                {displayLeadParagraph.charAt(0)}
              </span>
              {displayLeadParagraph.slice(1)}
            </div>
          )}

          {/* Sections */}
          {displaySections.map((section, sIdx) => (
            <div key={sIdx} className="space-y-4 pt-4">
              <h2
                className={`text-xl sm:text-2xl font-bold tracking-tight ${
                  isDark ? 'text-white' : 'text-[#111111]'
                }`}
              >
                {section.heading}
              </h2>

              {section.body.map((p, pIdx) => (
                <p
                  key={pIdx}
                  className={`text-sm sm:text-base leading-relaxed ${
                    isDark ? 'text-zinc-300' : 'text-zinc-700'
                  }`}
                >
                  {p}
                </p>
              ))}

              {/* Editorial Pull Quote */}
              {section.quote && (
                <div
                  className={`my-6 pl-4 border-l-3 py-1 ${
                    isDark ? 'border-[#E2F16D]' : 'border-[#111111]'
                  }`}
                >
                  <p
                    className={`font-serif-italic text-lg sm:text-xl leading-snug italic ${
                      isDark ? 'text-zinc-100' : 'text-zinc-900'
                    }`}
                  >
                    "{section.quote}"
                  </p>
                </div>
              )}

              {/* Code Block if any */}
              {section.codeSnippet && (
                <div className="my-6 rounded-2xl overflow-hidden border border-zinc-800 bg-[#0f1420] text-zinc-200 text-xs font-mono-code shadow-xs">
                  <div className="flex items-center justify-between px-4 py-2.5 bg-black/40 border-b border-zinc-800 text-zinc-400">
                    <span className="text-[11px] text-zinc-300">
                      {section.codeSnippet.filename || 'code'}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyCode(section.codeSnippet!.code, `snippet-${sIdx}`)}
                      className="flex items-center space-x-1 hover:text-white text-[11px] cursor-pointer"
                    >
                      {copiedBlock === `snippet-${sIdx}` ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span className="text-emerald-400">{uiStrings.copied}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>{uiStrings.copyCode}</span>
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="p-4 overflow-x-auto leading-relaxed">
                    <code>{section.codeSnippet.code}</code>
                  </pre>
                </div>
              )}

              {section.images?.map((img, iIdx) =>
                img.src ? <PostImage key={`${img.src}-${iIdx}`} image={img} isDark={isDark} /> : null,
              )}
            </div>
          ))}

          {/* Conclusion */}
          {displayConclusion && (
            <div
              className={`p-6 rounded-2xl border space-y-2 ${
                isDark
                  ? 'bg-[#131724] border-zinc-800 text-zinc-200'
                  : 'bg-white border-zinc-200/80 text-zinc-700'
              }`}
            >
              <h3 className={`font-semibold text-base ${isDark ? 'text-white' : 'text-[#111111]'}`}>
                {uiStrings.conclusion}
              </h3>
              <p className="text-sm sm:text-base leading-relaxed">{displayConclusion}</p>
            </div>
          )}

          {/* Tags */}
          <div
            className={`pt-6 border-t flex flex-wrap gap-2 ${
              isDark ? 'border-zinc-800' : 'border-zinc-200'
            }`}
          >
            {article.tags.map((tag) => (
              <span
                key={tag}
                className={`text-xs font-medium px-3 py-1 rounded-full border ${
                  isDark
                    ? 'bg-zinc-800/80 text-zinc-300 border-zinc-700'
                    : 'bg-white text-zinc-700 border-zinc-200'
                }`}
              >
                {tag}
              </span>
            ))}
          </div>

          {/* Navigation (Previous / Next post) */}
          <div
            className={`pt-8 border-t grid grid-cols-2 gap-4 ${
              isDark ? 'border-zinc-800' : 'border-zinc-200'
            }`}
          >
            <button
              type="button"
              disabled={!hasPrev}
              onClick={() => onNavigateArticle('prev')}
              className={`p-4 rounded-2xl border text-left transition-all flex items-center space-x-3 ${
                hasPrev
                  ? isDark
                    ? 'bg-[#131724] border-zinc-800 hover:border-zinc-600 text-white cursor-pointer'
                    : 'bg-white border-zinc-200 hover:border-black text-[#111111] cursor-pointer'
                  : isDark
                    ? 'opacity-40 cursor-not-allowed border-zinc-800/40 bg-zinc-900/30 text-zinc-500'
                    : 'opacity-45 cursor-not-allowed border-zinc-200 bg-zinc-100 text-zinc-400'
              }`}
            >
              <ChevronLeft className="w-5 h-5 flex-shrink-0 text-zinc-400" />
              <div className="min-w-0">
                <div className="text-[10px] uppercase font-bold text-zinc-400">
                  {uiStrings.previous}
                </div>
                <div className="text-xs font-semibold truncate">{uiStrings.previousPost}</div>
              </div>
            </button>

            <button
              type="button"
              disabled={!hasNext}
              onClick={() => onNavigateArticle('next')}
              className={`p-4 rounded-2xl border text-right transition-all flex items-center justify-end space-x-3 ${
                hasNext
                  ? isDark
                    ? 'bg-[#131724] border-zinc-800 hover:border-zinc-600 text-white cursor-pointer'
                    : 'bg-white border-zinc-200 hover:border-black text-[#111111] cursor-pointer'
                  : isDark
                    ? 'opacity-40 cursor-not-allowed border-zinc-800/40 bg-zinc-900/30 text-zinc-500'
                    : 'opacity-45 cursor-not-allowed border-zinc-200 bg-zinc-100 text-zinc-400'
              }`}
            >
              <div className="min-w-0">
                <div className="text-[10px] uppercase font-bold text-zinc-400">
                  {uiStrings.next}
                </div>
                <div className="text-xs font-semibold truncate">{uiStrings.nextPost}</div>
              </div>
              <ChevronRight className="w-5 h-5 flex-shrink-0 text-zinc-400" />
            </button>
          </div>

          {/* Leave a comment or feedback section */}
          <div
            className={`mt-10 pt-8 border-t space-y-6 ${
              isDark ? 'border-zinc-800' : 'border-zinc-200'
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <MessageSquare className="w-4 h-4 text-sky-400" />
                  <h3 className={`text-lg font-bold ${isDark ? 'text-white' : 'text-[#111111]'}`}>
                    {uiStrings.commentsTitle}
                  </h3>
                </div>
                <p className={`text-xs ${isDark ? 'text-zinc-400' : 'text-zinc-600'}`}>
                  {uiStrings.commentsSubtitle}
                </p>
              </div>

              <div className="flex items-center space-x-2">
                <span className="inline-flex items-center space-x-1 text-[11px] font-medium text-emerald-500 bg-emerald-500/10 px-2.5 py-1 rounded-full">
                  <Cloud className="w-3 h-3" />
                  <span>{uiStrings.cloudSynced}</span>
                </span>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#E2F16D] text-[#111111]">
                  {uiStrings.commentsCount(commentsList.length)}
                </span>
              </div>
            </div>

            {/* Form */}
            <form
              onSubmit={handleSubmitComment}
              className={`p-5 rounded-2xl border space-y-4 shadow-xs ${
                isDark ? 'bg-[#131826] border-zinc-800' : 'bg-white border-zinc-200/90'
              }`}
            >
              {submitSuccess && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-500 text-xs font-medium flex items-center space-x-2"
                >
                  <Check className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  <span>{uiStrings.commentSuccess}</span>
                </motion.div>
              )}

              {submitError && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-400 text-xs font-medium flex items-center space-x-2"
                >
                  <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
                  <span>{submitError}</span>
                </motion.div>
              )}

              <div>
                <label
                  htmlFor="comment-email"
                  className={`block text-xs font-semibold mb-1.5 ${
                    isDark ? 'text-zinc-300' : 'text-zinc-700'
                  }`}
                >
                  {uiStrings.emailLabel}
                </label>
                <input
                  id="comment-email"
                  type="email"
                  required
                  maxLength={200}
                  value={commentEmail}
                  onChange={(e) => setCommentEmail(e.target.value)}
                  placeholder={uiStrings.emailPlaceholder}
                  className={`w-full text-xs rounded-xl px-3.5 py-2.5 border transition-colors outline-none focus:ring-1 ${
                    isDark
                      ? 'bg-[#0b0e17] border-zinc-700 text-white placeholder:text-zinc-500 focus:border-sky-400 focus:ring-sky-400'
                      : 'bg-zinc-50 border-zinc-200 text-[#111111] placeholder:text-zinc-400 focus:border-zinc-400 focus:ring-zinc-400'
                  }`}
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="comment-message"
                    className={`block text-xs font-semibold ${
                      isDark ? 'text-zinc-300' : 'text-zinc-700'
                    }`}
                  >
                    {uiStrings.messageLabel}
                  </label>
                  {commentText.length > 2400 && (
                    <span className="text-[11px] text-zinc-400">
                      {commentText.length}/{MAX_COMMENT_LENGTH}
                    </span>
                  )}
                </div>
                <textarea
                  id="comment-message"
                  required
                  rows={3}
                  maxLength={MAX_COMMENT_LENGTH}
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder={uiStrings.messagePlaceholder}
                  className={`w-full text-xs rounded-xl px-3.5 py-2.5 border transition-colors outline-none resize-none focus:ring-1 ${
                    isDark
                      ? 'bg-[#0b0e17] border-zinc-700 text-white placeholder:text-zinc-500 focus:border-sky-400 focus:ring-sky-400'
                      : 'bg-zinc-50 border-zinc-200 text-[#111111] placeholder:text-zinc-400 focus:border-zinc-400 focus:ring-zinc-400'
                  }`}
                />
              </div>

              <div className="flex items-center justify-between pt-1">
                <a
                  href="https://t.me/Monsterpmo"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] text-sky-500 hover:underline flex items-center space-x-1"
                >
                  <span>{uiStrings.telegramLink}</span>
                </a>

                <motion.button
                  type="submit"
                  id="submit-comment-button"
                  disabled={isSubmitting}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className={`cursor-pointer inline-flex items-center space-x-2 text-xs font-semibold px-4 py-2 rounded-full disabled:opacity-50 transition-all shadow-xs ${
                    isDark
                      ? 'bg-[#E2F16D] text-[#111111] hover:brightness-105'
                      : 'bg-[#111111] text-white hover:bg-zinc-800'
                  }`}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2
                        className={`w-3.5 h-3.5 animate-spin ${
                          isDark ? 'text-[#111111]' : 'text-[#E2F16D]'
                        }`}
                      />
                      <span>{uiStrings.savingComment}</span>
                    </>
                  ) : (
                    <>
                      <span>{uiStrings.sendComment}</span>
                      <Send
                        className={`w-3.5 h-3.5 ${isDark ? 'text-[#111111]' : 'text-[#E2F16D]'}`}
                      />
                    </>
                  )}
                </motion.button>
              </div>
            </form>

            {/* List of comments */}
            <div className="space-y-3 pt-2 pb-6">
              {isLoadingComments ? (
                <div className="flex items-center justify-center py-8 text-xs text-zinc-400 space-x-2">
                  <Loader2 className="w-4 h-4 animate-spin text-sky-400" />
                  <span>{uiStrings.loadingComments}</span>
                </div>
              ) : commentsList.length === 0 ? (
                <div
                  className={`p-6 rounded-2xl border text-center text-xs space-y-1 ${
                    isDark
                      ? 'border-zinc-800/80 text-zinc-400'
                      : 'border-zinc-200/80 text-zinc-500'
                  }`}
                >
                  <Database className="w-5 h-5 mx-auto mb-2 text-zinc-400" />
                  <p className="font-semibold">{uiStrings.noCommentsTitle}</p>
                  <p>{uiStrings.noCommentsSubtitle}</p>
                </div>
              ) : (
                commentsList.map((item) => (
                  <div
                    key={item.id}
                    className={`p-4 rounded-xl border text-xs space-y-1.5 transition-colors ${
                      isDark
                        ? 'bg-[#101422] border-zinc-800/80 text-zinc-300'
                        : 'bg-zinc-50/80 border-zinc-200/70 text-zinc-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span
                        className={`font-semibold truncate ${
                          isDark ? 'text-white' : 'text-zinc-900'
                        }`}
                      >
                        {item.email}
                      </span>
                      <span className={`shrink-0 ${isDark ? 'text-zinc-500' : 'text-zinc-400'}`}>
                        {item.formattedDate || 'Recently'}
                      </span>
                    </div>
                    <p className="leading-relaxed whitespace-pre-wrap break-words">{item.comment}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
