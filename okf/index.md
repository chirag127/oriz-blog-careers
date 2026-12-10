---
okf_version: "0.3"
title: Oriz careers blog knowledge
description: Content layout, migration state and editorial decisions for the careers hub at oriz.in/blog/careers/.
license: "MIT"
---

# Oriz careers blog knowledge

- [Decisions](decisions.md): taxonomy, content layout, frontmatter, YMYL rules and migration choices.
- Content lives in `content/<category>/<subcategory>/<slug>.mdx`. Post URLs are flat: `/blog/<slug>/`.
- `migration.json` lists every old item that belongs to this hub, with status `migrated`, `merged` or `pending`.
- The site shell (Next.js static export) is built in a later stage. This repo held only content at first.
