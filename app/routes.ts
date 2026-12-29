import {type RouteConfig, index, route} from '@react-router/dev/routes';

export default [
  index('routes/home.tsx'),
  route('articles', 'routes/articles.tsx'),
  route('articles/benchmarks', 'routes/benchmarks.tsx'),
  route('articles/zokkos', 'routes/zokkos.tsx'),
  route('atlas', 'routes/atlas.tsx'),
  route('contact', 'routes/contact.tsx'),
  //NOTE: The site is static, so an address with no page behind it is served
  //NOTE: 404.html by GitHub Pages. The client has to match it to this same
  //NOTE: splat route, or hydration disagrees with the HTML.
  route('*', 'routes/not-found.tsx'),
] satisfies RouteConfig;
