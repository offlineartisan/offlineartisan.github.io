import type {Config} from '@react-router/dev/config';

import {articlePrerenderPaths} from './app/lib/articles/manifest.server';

//NOTE: Fully static. Every page is rendered to HTML at build time and served
//NOTE: by GitHub Pages as a plain file; there is no server at runtime.
//NOTE: The articles come from the list `app/routes.ts` registers its routes
//NOTE: from, so a page cannot have a route and no file.
export default {
  ssr: false,
  prerender: [
    '/',
    '/articles',
    '/about',
    '/contact',
    '/404',
    ...articlePrerenderPaths(),
  ],
} satisfies Config;
