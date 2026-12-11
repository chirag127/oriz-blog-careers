# Oriz careers blog hub

The careers hub at `https://oriz.in/blog/careers/`. It covers Indian salaries and CTC, offers and job
change, workplace rights, job search, tech careers and career growth. It has no job listings.

## Where this repo lives

- Repo: `chirag127/oriz-blog-careers`.
- It is a submodule at `hubs/oriz-blog-careers/` in the blog umbrella `chirag127/oriz-guides`.
- `oriz-guides` is the `guides/` submodule of the top umbrella `chirag127/oriz-root` (the home site).
- Shared blog assets (the `/blog/` index, RSS, redirects, cross-hub checks) live in `oriz-guides`.

## Stack

Next.js 16 static export with Fumadocs, deployed as one assets-only Cloudflare Worker. Posts are MDX
compiled at build time. The oriz-kit packages come in as tarballs in `vendor/`.

## Commands

```sh
pnpm install
pnpm typecheck
pnpm lint
pnpm test
pnpm build
pnpm check:budget
pnpm preview
```

See `AGENTS.md` and `okf/index.md` for rules and details.

## License

MIT
