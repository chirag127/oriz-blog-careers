# Oriz careers blog: agent instructions

The careers hub at `oriz.in/blog/careers/`: Indian salaries, offers, workplace rights, job search and tech
careers. No job listings. Read `okf/index.md` first.

## Stack

- Next.js 16.5.1 static export, `basePath: '/blog/careers'`, webpack build. Fumadocs 16 default theme on the
  kit shadcn tokens. Posts are MDX compiled at build time (`lib/mdx.ts`).
- Kit packages from `vendor/*.tgz` (`file:` dependencies). Pagefind search. pnpm 12, Node 22.14 or newer.
- Hosted as an assets-only Cloudflare Worker (`wrangler.jsonc`). Deploy to workers.dev only; do not add
  oriz.in routes here.

## Commands

| Job | Command | Healthy output (tail) |
| --- | --- | --- |
| Type-check | `pnpm typecheck` | no output, exit 0 |
| Lint | `pnpm lint` | `Checked N files in ...ms. No fixes applied.` |
| Unit tests | `pnpm test` | `Test Files  N passed (N)` |
| Build | `pnpm build` | `postbuild: N HTML pages, N files (limit 19000), basePath asset URLs OK.` |
| JS budget | `pnpm check:budget` | `Budget OK (limit 300 KB gzip per page, ...)` |
| Preview | `pnpm preview` | `http://127.0.0.1:4323/blog/careers/` |

## Rules

- New posts go in `content/<category>/<subcategory>/<slug>.mdx` with the frontmatter in `okf/decisions.md`.
  The file name must equal `slug`. Categories and subcategories come from `lib/taxonomy.ts`.
- MDX components: `<Callout type title>`, `<ToolLink app tool label>`, `<Chart type title data x y>`, mermaid
  code blocks. Glossary terms in `lib/glossary.ts` get popovers automatically.
- `sensitive: true` turns ads off on that post. No runtime AI calls on any page.
- Keep every page at or under 300 KB gzip first-load JS and the output under 19,000 files.
- Never create `log.md`; update okf notes in place.
