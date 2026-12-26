/** Every published article, newest first. `/articles` lists them in this order. */

export interface ArticleSummary {
  title: string;
  description: string;
  /** Route path. Add it to `app/routes.ts` and `react-router.config.ts` too. */
  href: string;
  /** ISO date, shown as written. */
  date: string;
}

export const ZOKKOS_ARTICLE: ArticleSummary = {
  title: 'Zokkos, a rattle proofed kokko and its 13 xmas gifts to science',
  description:
    'Hot loops from Kokkos and twelve scientific libraries, proved in Rattle and rewritten in Zig. Benchmarks and a short film for each one.',
  href: '/articles/zokkos',
  date: '2026-12-25',
};

export const ARTICLES: readonly ArticleSummary[] = [ZOKKOS_ARTICLE];
