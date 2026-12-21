import type {Route} from './+types/about';

import {AboutPage} from '~/components/AboutPage';
import {ABOUT} from '~/lib/content/about';
import {pageMeta} from '~/lib/meta';
import {SITE} from '~/lib/site';

export const meta: Route.MetaFunction = () =>
  pageMeta({
    title: `${SITE.name}: ${ABOUT.title}`,
    description:
      'Nicholas Bowen (offlineartisan): native Rust desktop UI, audio DSP compilers, real-time shaders, TouchDesigner workflows, and local-first agent tooling.',
    path: '/about',
    type: 'profile',
  });

const PERSON_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: SITE.name,
  email: SITE.contactEmail,
  sameAs: [SITE.instagramUrl].filter(Boolean),
};

export default function About() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{__html: JSON.stringify(PERSON_JSON_LD)}}
      />
      <AboutPage />
    </>
  );
}
