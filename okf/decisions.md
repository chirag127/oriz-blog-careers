---
type: Policy
title: Careers hub content decisions
description: Taxonomy, frontmatter, YMYL and migration decisions for the careers blog hub.
tags: [blog, careers, content, ymyl, migration]
generated: { by: claude-code, at: 2026-12-11 }
status: draft
stale_after: 2027-06-11
---

# Careers hub content decisions

## Taxonomy

Seven categories from the 16-hub taxonomy research (2026-12-10):
`salary-ctc`, `offers-job-change`, `workplace-rights`, `job-search`, `tech-careers`,
`career-growth`, `india-vs-world-pay`. Subcategory slugs follow that research exactly.
Hub never publishes job listings.

## Layout and frontmatter

- File path: `content/<category>/<subcategory>/<slug>.mdx`. The `slug` frontmatter sets the flat URL `/blog/<slug>/`.
- Required frontmatter: `title`, `description`, `slug`, `hub: careers`, `category`, `subcategory`, `tags`,
  `type` (`pillar` or `supporting`), `tldr`, `author: Chirag Singhal`, `published`, `updated`, `lastChecked`,
  `sources` (URLs), `ymyl`, `sensitive`.
- MDX components used: `<Callout type title>`, `<ToolLink app tool label>`, `<Chart type title data x y>`,
  and mermaid code blocks. The shell stage must provide these components.

## YMYL rules

- Salary, tax, PF, gratuity, notice pay and scam posts are `ymyl: true`. Each has a named author,
  a "not advice" callout and a last-checked date.
- Tax references use the Income-tax Act 2025 and tax year 2026-27. Old section numbers appear only as
  "old" labels, because people still search them.
- Facts checked against primary sources on 2026-12-11: Labour Codes in force 21 Nov 2025 (PIB);
  Code on Wages s.2(y) and s.17(2); Code on Social Security s.53; new-regime slabs and Rs 12 lakh rebate
  (Income Tax Department); standard deduction and gratuity and leave-encashment entries in s.19(1) Table;
  Form 130 replaces Form 16; CBIC Circular 178/10/2022-GST on notice pay; Rs 25 lakh leave-encashment limit
  (CBDT Notification 31/2023); employer NPS 14% under the new regime (Rajya Sabha AU224).
- Not verified on a primary page, so worded with care: the 26-day gratuity divisor (practice, not in s.53 text);
  the extended HRA metro list; the exact EPF unemployment withdrawal rule (PIB PRID 2179689, tagged LIKELY in the post).

## Migration

- Owner rule: rewrite and merge everything, delete nothing before migration. Sources are read-only.
- Done: `migration.json` has 98 rows (97 `merged`, 1 `migrated`) and 0 `pending` (checked 2026-12-11).
  This covers the oriz-site early-career and VRS library articles and their legacy duplicates, the whole
  it-career-guide, degrees-while-working, ultimate-roadmap and the freelance post.
- The `old_path` values name the old `oriz-site` repo, which was backed up and deleted on 2026-12-11. They are a
  record only.
- Old it-career-guide salary tables were dropped because they had no sources.
