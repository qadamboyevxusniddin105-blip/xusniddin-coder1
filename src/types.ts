export type CategoryFilter = 
  | 'All'
  | 'Personal'
  | 'Web Development'
  | '#life'
  | '#thinking'
  | '#philosophy'
  | '#love'
  | '#movies'
  | '#coding'
  | '#web'
  | '#ai'
  | '#music'
  | '#psychology'
  | '#science'
  | '#school';

export interface CodeBlock {
  language: string;
  filename?: string;
  code: string;
}

export interface ArticleImage {
  /** https URL, or "media:<id>" for an image uploaded from the admin panel */
  src: string;
  caption?: string;
}

export interface ArticleSection {
  heading: string;
  body: string[];
  quote?: string;
  codeSnippet?: CodeBlock;
  /** Shown after the section text. Shared by all languages (matched by section index). */
  images?: ArticleImage[];
}

export type PostLanguage = 'UZ' | 'EN' | 'RU';

export interface LocalizedArticleContent {
  title: string;
  subtitle?: string;
  readTime: string;
  publishedDate: string;
  summary: string;
  leadParagraph?: string;
  sections: ArticleSection[];
  conclusion?: string;
}

export interface Article {
  id: string;
  slug: string;
  title: string;
  subtitle?: string;
  category: 'Personal' | 'Web Development';
  tags: string[];
  readTime: string; // e.g. "10 min read"
  readTimeMinutes: number;
  year: string;
  month: string;
  publishedDate: string; // e.g. "May 18, 2026"
  isDarkTheme?: boolean;
  cardGradient: string; // Tailwind background gradient class
  summary: string;
  /** Large image at the top of the article */
  coverImage?: ArticleImage;
  author: {
    name: string;
    handle: string;
    avatar?: string;
  };
  content: {
    leadParagraph?: string;
    sections: ArticleSection[];
    conclusion?: string;
  };
  /** Per-language overrides saved from the admin panel (UZ / RU). */
  translations?: Partial<Record<PostLanguage, LocalizedArticleContent>>;
  /** false = draft, only visible in the admin panel. Missing means published. */
  published?: boolean;
  /** ISO date (YYYY-MM-DD) used for ordering. */
  sortDate?: string;
  /** true when the post comes from the bundled data and was never saved remotely. */
  isBuiltIn?: boolean;
}
