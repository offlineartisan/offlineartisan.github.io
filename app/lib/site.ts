/**
 * Site identity and contact configuration.
 *
 * The published handle (`offlineartisan`) is used in chrome and page titles.
 * The legal name (`Nicholas Bowen`) is reserved for copyright, About, and
 * contact records.
 */

export interface SiteConfig {
  /** Published handle used in page titles, meta tags, and JSON-LD. */
  name: string;
  /** Header wordmark. */
  wordmark: string;
  /** Default meta and Organization JSON-LD description. */
  description: string;
  contactEmail: string;
  /** Canonical origin without trailing slash (used for sitemap and meta tags). */
  origin: string;
  /** Optional Ko-fi link; omitted from navigation when unset. */
  kofiUrl?: string;
  /** Optional Instagram link; omitted from navigation when unset. */
  instagramUrl?: string;
}

export const SITE: SiteConfig = {
  name: 'offlineartisan',
  wordmark: 'offlineartisan',
  description:
    'Desktop UI, audio DSP, live shaders, TouchDesigner tools, and coding-agent workflows by offlineartisan.',
  contactEmail: 'nick@offlineartisan.com',
  origin: 'https://offlineartisan.com',
  kofiUrl: 'https://ko-fi.com/offlineartisan',
};

export function useSite(): SiteConfig {
  return SITE;
}
