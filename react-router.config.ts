import type {Config} from '@react-router/dev/config';

//NOTE: Fully static. Every page is rendered to HTML at build time and served
//NOTE: by GitHub Pages as a plain file; there is no server at runtime.
export default {
  ssr: false,
  prerender: ['/', '/articles', '/articles/benchmarks', '/articles/zokkos', '/atlas', '/contact', '/404'],
} satisfies Config;
