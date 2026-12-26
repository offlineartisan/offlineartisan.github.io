import {SITE} from '~/lib/site';

/** Shared head metadata helper: title, description, canonical URL, Open Graph, and Twitter card. */
export function pageMeta({
  title,
  description = SITE.description,
  path,
  type = 'website',
  publishedTime,
  image: picture = {url: '/share.jpg', width: 1200, height: 630, alt: SITE.description},
}: {
  title: string;
  description?: string;
  path: string;
  type?: 'website' | 'profile' | 'article';
  /** ISO date. Articles only. */
  publishedTime?: string;
  image?: {url: string; width: number; height: number; alt: string};
}) {
  const url = `${SITE.origin}${path}`;
  const image = `${SITE.origin}${picture.url}`;

  return [
    {title},
    {name: 'description', content: description},
    {tagName: 'link', rel: 'canonical', href: url},
    {property: 'og:site_name', content: SITE.name},
    {property: 'og:title', content: title},
    {property: 'og:description', content: description},
    {property: 'og:type', content: type},
    {property: 'og:url', content: url},
    ...(publishedTime ? [{property: 'article:published_time', content: publishedTime}] : []),
    {property: 'og:image', content: image},
    {property: 'og:image:width', content: String(picture.width)},
    {property: 'og:image:height', content: String(picture.height)},
    {property: 'og:image:alt', content: picture.alt},
    {name: 'twitter:card', content: 'summary_large_image'},
    {name: 'twitter:title', content: title},
    {name: 'twitter:description', content: description},
    {name: 'twitter:image', content: image},
  ];
}
