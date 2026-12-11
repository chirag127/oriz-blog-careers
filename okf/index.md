---
okf_version: "0.3"
title: Oriz careers blog knowledge
description: Content layout, migration state, editorial decisions and the site build for the careers hub at oriz.in/blog/careers/.
license: "MIT"
---

# Oriz careers blog knowledge

- Repo `chirag127/oriz-blog-careers` lives at `hubs/oriz-blog-careers/` in the blog umbrella `chirag127/oriz-guides`,
  which is the `guides/` submodule of the top umbrella `chirag127/oriz-root`. See site.md, "Repo location".
- [Decisions](decisions.md): taxonomy, content layout, frontmatter, YMYL rules and migration choices.
- [Site build](site.md): Next.js static export with Fumadocs, kit shell, routes, search, hosting and commands.
- Content lives in `content/<category>/<subcategory>/<slug>.mdx`. Posts are served at `/blog/careers/<slug>/`;
  posts link to each other as `/blog/<slug>/` and the site maps those links (see site.md).
- `migration.json` lists every old item that belongs to this hub, with status `migrated`, `merged` or `pending`.
