/**
 * Serializable shapes returned by the build-time loaders in
 * `app/routes/articles.tsx` and `app/routes/article.tsx`.
 */

export interface ArticleLink {
  slug: string;
  href: string;
  title: string;
  series?: string;
  date: string;
}

export interface ArticleSummary extends ArticleLink {
  description: string;
  tags: string[];
  readingMinutes: number;
}

export interface ArticlesIndexData {
  articles: ArticleSummary[];
}

export interface ArticlePageData {
  article: {
    slug: string;
    href: string;
    title: string;
    series?: string;
    date: string;
    description: string;
    tags: string[];
    readingMinutes: number;
    html: string;
    sections: {id: string; text: string}[];
  };
  articles: ArticleLink[];
  previous: ArticleLink | null;
  next: ArticleLink | null;
}
