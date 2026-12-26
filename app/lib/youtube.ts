/**
 * The attributes of a YouTube player, for a React `<iframe>` and for the
 * homepage's Markdown tree alike. Lazy, so a player loads only as it comes near.
 */
export function youtubeEmbed(id: string, title: string) {
  return {
    src: `https://www.youtube-nocookie.com/embed/${id}?rel=0`,
    title,
    loading: 'lazy',
    allow: 'encrypted-media; fullscreen; picture-in-picture',
    referrerPolicy: 'strict-origin-when-cross-origin',
    allowFullScreen: true,
  } as const;
}
