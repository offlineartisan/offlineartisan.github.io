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

## Homepage

The homepage renders a checked-in copy of the [rattlecage README](https://github.com/offlineartisan/rattlecage/blob/56fea067075e901692159bebc34a2fe2ad5d4db0/README.md) at build time. To refresh it, compare the new README with `content/rattlecage.md` and preserve the site's updates under “some stuff it did”. Verify outcomes against the linked PRs and maintainer comments. A paragraph that is only a `https://youtu.be/` link becomes an embedded player; keep the two film links when you refresh. Directory links should end in `/` so they resolve to GitHub's tree view.

## Articles

`/articles` lists the entries in `app/lib/content/articles.ts`. Each article is its own route, so a new one also needs a line in `app/routes.ts`, `react-router.config.ts` and the page list in `scripts/check-build.mjs`.

The Zokkos article reads its benchmarks, films and copy from `app/lib/content/zokkos.ts`. The films are lazy-loaded YouTube embeds.

## Atlas

`/atlas` is the searchable gallery of the 150 GEDK Atlas VST3 and CLAP plugins. It reads `app/lib/content/atlas.json`, the catalog the Atlas release scripts write, and the editor screenshots in `public/atlas/screenshots/`. Set `ATLAS_VERSION` in `app/lib/content/atlas.ts` to the release tag the download links should use. Filters are kept in the query string, so `/atlas?design=darkroom-v1` links to one design system.

## Key files

| Path | Role |
| --- | --- |
| `app/lib/content/about.ts` | About page facts and copy |
| `app/lib/content/articles.ts` | Article list |
| `app/lib/content/zokkos.ts` | Zokkos benchmarks, films and copy |
| `content/rattlecage.md` | Homepage Markdown and upstream results |
| `app/lib/content/atlas.json` | GEDK Atlas plugin catalog |
| `app/locales/en/` | UI labels, form validation, and page metadata |
| `app/lib/site.ts` | Site handle, email, and canonical origin |
| `public/share.jpg` | 1200×630 Open Graph preview image |

## Custom domain cutover (`offlineartisan.com`)

1. Add `public/CNAME` containing `offlineartisan.com`.
2. Update the origin to `https://offlineartisan.com` in `app/lib/site.ts`, `public/robots.txt`, `scripts/postbuild.mjs`, and `scripts/check-build.mjs`.
3. Commit and run `npm run deploy`.
4. Point apex `A` records at GitHub Pages (`185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`) and `www` via `CNAME` to `offlineartisan.github.io`.
5. Set `offlineartisan.com` in GitHub Pages settings and enable **Enforce HTTPS**.

### Rattlecage benchmark charts

`/articles/benchmarks` reads `app/lib/content/benchmarks.json` for both the plotted values and the JSON download. The December 2026 snapshot uses the following files from the local `rattlecage-evals/results` directory.

- Rust uses the middle Criterion estimates in `perf-ninja-rs/{baseline,optimized}.txt`. C++ uses the matched `cpu_time` fields in `perf-ninja/{base,opt}_*.json`. Exclude `false_sharing_1` (missing baseline) and `compiler_intrinsics_2` (conflicting baseline).
- AlgoTune uses `algotune/bench_12tasks.json`. PIE uses `input_time_mean` and `generated_answers_time_mean` in `pie-perf/rattlecage_10.report.jsonl`. Normalize to milliseconds and sort each suite by descending baseline/optimized ratio.
- The five patch pairs use GSO v3 geometric means relative to base, SWE-fficiency v4 prediction and gold ratios, and SWE-Perf v2 reciprocal remaining runtime.
- The proof data comes from `verus-bench/leaderboard_submission.json` and the first successful Lynette and Verus check in each of the 300 VeriContest Lite [problem traces](https://github.com/offlineartisan/VeriContest/tree/49919a995303fcc995ed570b2a53e7e42acb7cbd/traces). The array holds new passes per attempt.

When refreshing the snapshot, update the article copy, homepage link, build assertions and share image together.
