---
type: Architecture
title: Careers hub site build
description: How the careers hub is built and served at oriz.in/blog/careers/ as a static Next.js export on an assets-only Worker.
tags: [architecture, nextjs, fumadocs, cloudflare, pagefind]
generated: { by: claude-code, at: 2026-12-11 }
status: draft
stale_after: 2027-06-11
---

# Careers hub site build

## Repo location

- `chirag127/oriz-blog-careers` is a submodule at `hubs/oriz-blog-careers/` in the blog umbrella
  `chirag127/oriz-guides` (workspace path `repos/own/public/oriz-in/guides/hubs/oriz-blog-careers/`, moved there
  from `repos/own/public/oriz-blog-careers/` on 2026-12-11).
- `oriz-guides` is the `guides/` submodule of the top umbrella `chirag127/oriz-root` (home site; `apps/` = oriz-apps,
  `kit/` = oriz-kit). The `/blog/` index, `/blog/rss.xml`, redirects and cross-hub checks live in `oriz-guides`.
- Scripts, configs, CI and tests use only paths inside this repo, so the move needed no code change.

## Stack

- Next.js 16.5.1 App Router, `output: 'export'`, `trailingSlash: true`, `basePath: '/blog/careers'`, built with webpack.
- Fumadocs 16.20.2 (`fumadocs-core`, `fumadocs-ui`): default theme mapped onto the kit shadcn tokens
  (`fumadocs-ui/css/shadcn.css` and `preset.css`), the runtime MDX preset (GFM, heading IDs, TOC),
  `remarkMdxMermaid`, `Callout` and `InlineTOC`. `fumadocs-mdx` is not used: posts are compiled with
  `@mdx-js/mdx` `evaluate` at build time in `lib/mdx.ts`.
- Kit packages vendored as tarballs in `vendor/` (`file:` dependencies): `@chirag127/layout` 0.2.1, `seo` 0.2.0,
  `consent` 0.2.0, `ads` 0.2.0 (oriz-kit 4c246dd). Refresh them by copying from the oriz-kit `.tarballs/` folder
  (workspace path `repos/own/public/oriz-in/kit/.tarballs/`, three levels up from this hub as
  `../../../kit/.tarballs/`) and run `pnpm install`. No script or config reads that path.
  Delete `.next/` before the next build after a kit update; a stale cache keeps old kit CSS.
- Layout 0.2.1: the desktop sidebar collapses to a 56 px rail and peeks a 256 px overlay on hover or focus
  (`collapsible` defaults to true), tooltips are Base UI and load lazily, and the header search label truncates
  on one line from `md` up (`md:truncate`). This site needs no AI packages (no `oz-ai` or `ai-settings`): TL;DR
  is frontmatter, built at build time.
- Pagefind 1.6.0 builds the search index after `next build` (`pnpm build`). The kit Ctrl+K palette loads
  `/blog/careers/pagefind/pagefind.js` only when opened.

## Pages

- `app/page.tsx`: hub home (topics, complete guides, latest).
- `app/[...path]/page.tsx`: posts at `/blog/careers/<slug>/`, category listings at `/<category>/`,
  subcategory listings at `/<category>/<sub>/`, pagination at `.../page/<n>/` (10 per page). `lib/routes.ts`
  lists and resolves every path; only subcategories with posts get a page.
- Layout: kit header on top (global oriz.in sections, search, gear, theme), left sidebar with this hub's
  categories and subcategories, right sidebar with the on-page TOC from 1280px, plus an in-content TOC.
  Nothing is sticky.
- Build-time only: TL;DR from frontmatter, related posts (`relatedPosts` in `lib/content.ts`), glossary
  popovers on first use (`lib/glossary.ts`, `lib/remark-glossary.ts`, native Popover API), FAQ JSON-LD.
- SEO: kit `buildMetadata`, Article, BreadcrumbList and FAQPage JSON-LD, `sitemap.xml`. `robots.txt` is the
  root site's job.
- Ads: `AdSlot` below the post only when `sensitive: false`; sensitive posts also get
  `<meta name="oriz-ads" content="off">`, the kit's global off switch. Ads stay off until
  `NEXT_PUBLIC_ADS_ENABLED` and `NEXT_PUBLIC_ADSENSE_CLIENT` are set. No AI output is shown on any page.

## Links in posts

- Posts link to each other as `/blog/<slug>/`. `lib/links.ts` maps a known slug to the internal
  `/blog/careers/<slug>/`, other hub slugs to `https://oriz.in/blog/<hub>/`, and an unwritten slug to plain
  text (never a 404).
- Open: the site plan wanted flat `/blog/<slug>/` post URLs across hubs. With one Worker per hub the live URL
  is `/blog/careers/<slug>/`. A redirect from `/blog/<slug>/` needs a root-level rule (Finalize stage).

## Hosting

- `wrangler.jsonc`: Worker `oriz-blog-careers`, assets only (no `main`), `assets.base_path` `/blog/careers`,
  `not_found_handling` `404-page`, `run_worker_first` false, `workers_dev` true. No oriz.in routes yet.
- `scripts/postbuild.ts` flattens RSC segment files, checks asset URLs carry the basePath, requires the
  Pagefind bundle and fails above 19,000 output files.
- `scripts/check-budget.ts`: 300 KB gzip first-load JS per page (blog budget).
- GitHub Actions: `ci.yml` (typecheck, lint, test, build, budget) and `deploy.yml` (wrangler deploy on main,
  secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`).

## Commands

| Job | Command | Healthy output (tail) |
| --- | --- | --- |
| Type-check | `pnpm typecheck` | no output, exit 0 |
| Lint | `pnpm lint` | `Checked N files in ...ms. No fixes applied.` |
| Unit tests | `pnpm test` | `Test Files  N passed (N)` |
| Build | `pnpm build` | `postbuild: N HTML pages, N files (limit 19000), basePath asset URLs OK.` |
| JS budget | `pnpm check:budget` | `Budget OK (limit 300 KB gzip per page, N pages, max N KB)` |
| Preview | `pnpm preview` | serves `out/` at `http://127.0.0.1:4323/blog/careers/` |
| Deploy | `pnpm deploy` | workers.dev URL |

## Gotchas found in the first build (2026-12-11)

- A bare YAML tag like `1930` parses as a number; the schema turns tags into strings.
- Chunk URLs are percent-encoded (`app/%5B...path%5D/`); the budget script decodes them.
- Frontmatter folder must match `category/subcategory`, and the file name must equal `slug`; the build fails otherwise.
