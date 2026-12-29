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
  title: 'Zokkos, rattle proofed kokkos and 13 gifts to science',
  description:
    'Hot loops from Kokkos and twelve scientific libraries, proved in Rattle and rewritten in Zig. Benchmarks and a short film for each one.',
  href: '/articles/zokkos',
  date: '2026-12-25',
};

export const BENCHMARKS_ARTICLE: ArticleSummary = {
  title: 'Rattlecage benchmarks',
  description:
    'Explore 45 before-and-after timings, compare five patches with the human fixes, and follow 300 proofs from first attempt to final check.',
  href: '/articles/benchmarks',
  date: '2026-12-29',
};

export const ARTICLES: readonly ArticleSummary[] = [BENCHMARKS_ARTICLE, ZOKKOS_ARTICLE];
