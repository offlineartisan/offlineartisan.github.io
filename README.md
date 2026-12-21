# offlineartisan.github.io

Static site for Nicholas Bowen (`offlineartisan`), prerendered with React Router 7 and served on GitHub Pages.

## Quick start

Requires Node.js 22.18+ or 24+.

```sh
npm install
npm run dev        # local dev server with hot reload
npm run check      # typecheck + static build + full output verification
npm run preview    # build and serve build/client with GitHub Pages routing
npm run deploy     # run npm run check and push build/client to gh-pages
```

## Features and build verification

- **Zero client-side Markdown runtime.** Markdown parsing (`remark`/`rehype`) and Shiki syntax highlighting run only during prerendering. `scripts/check-build.mjs` fails the build if any parser or highlighter leaks into browser bundles.
- **Dev-only in-site WYSIWYG editing.** Under `npm run dev`, click the bottom-right **Edit** button, press `Alt+E` (`Cmd/Ctrl+Shift+E`), or open `/about?edit=1` to edit the About page (`app/lib/content/about.ts`) directly in place. Saves (`Cmd/Ctrl+S`) validate and write straight back to disk via Vite dev middleware; all editor code and CSS are stripped from production builds.
- **Automated output gate.** `npm run build` runs `scripts/postbuild.mjs` (`404.html`, `.nojekyll`, `sitemap.xml`) and `scripts/check-build.mjs`. It verifies every internal link, `#fragment` anchor, `.data` payload, code block, table shape, and 4.5:1 syntax contrast.
- **Clean-tree deploys.** `npm run deploy` runs `npm run check`, refuses uncommitted changes, and force-pushes `build/client` to `gh-pages`.

## Adding an article

Add a Markdown file under `content/articles/<slug>.md` with YAML frontmatter:

```markdown
---
title: Article title
series: Optional series or project prefix
date: 2026-12-17
description: Short summary for the articles index and link previews.
tags:
  - TouchDesigner
  - Rust
---

Article body starting at `##` for section headings.
```

Routes, `/articles` listing, prerendered HTML, `sitemap.xml`, and `scripts/check-build.mjs` verification pick up new articles automatically. Run `npm run check` to verify.

## Key files

| Path | Role |
| --- | --- |
| `app/lib/content/about.ts` | About page facts and copy |
| `content/articles/` | Markdown articles with YAML frontmatter |
| `app/locales/en/` | UI labels, form validation, and page metadata |
| `app/lib/site.ts` | Site handle, email, and canonical origin |
| `public/share.jpg` | 1200×630 Open Graph preview image |

## Custom domain cutover (`offlineartisan.com`)

1. Add `public/CNAME` containing `offlineartisan.com`.
2. Update the origin to `https://offlineartisan.com` in `app/lib/site.ts`, `public/robots.txt`, `scripts/postbuild.mjs`, and `scripts/check-build.mjs`.
3. Commit and run `npm run deploy`.
4. Point apex `A` records at GitHub Pages (`185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`) and `www` via `CNAME` to `offlineartisan.github.io`.
5. Set `offlineartisan.com` in GitHub Pages settings and enable **Enforce HTTPS**.
