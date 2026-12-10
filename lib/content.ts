// Build-time content loader: reads content/<category>/<subcategory>/<slug>.mdx, validates the
// frontmatter and derives the FAQ, reading time and related posts. Runs only at build time.
import { readdirSync, readFileSync } from 'node:fs';
import { basename, join, relative } from 'node:path';
import { frontmatter } from 'fumadocs-core/content/md/frontmatter';
import { z } from 'zod';
import { CATEGORIES, HUB, isSubcategory } from './taxonomy';

const CONTENT_DIR = join(process.cwd(), 'content');
export const PAGE_SIZE = 10;

const isoDate = z
  .union([z.string().regex(/^\d{4}-\d{2}-\d{2}/), z.date()])
  .transform((value) => (typeof value === 'string' ? value.slice(0, 10) : value.toISOString().slice(0, 10)));

const FrontmatterSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  hub: z.literal(HUB.slug),
  category: z.string(),
  subcategory: z.string(),
  // YAML reads a bare tag such as 1930 (the cybercrime helpline) as a number; keep it as text.
  tags: z.array(z.union([z.string(), z.number()]).transform(String)).default([]),
  type: z.enum(['pillar', 'supporting']),
  tldr: z.string().min(1),
  author: z.string().min(1),
  published: isoDate,
  updated: isoDate,
  lastChecked: isoDate,
  ymyl: z.boolean(),
  sensitive: z.boolean(),
  sources: z.array(z.string().url()).default([]),
});

export type Frontmatter = z.infer<typeof FrontmatterSchema>;

export interface FaqItem {
  readonly question: string;
  readonly answer: string;
}

export interface Post extends Frontmatter {
  readonly file: string;
  readonly body: string;
  readonly readingMinutes: number;
  readonly faq: readonly FaqItem[];
}

/** Markdown inline syntax to plain text (links, code, emphasis, inline HTML). */
export function plainText(markdown: string): string {
  return markdown
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** FAQ pairs from a "## FAQ" section written as **Question?** followed by answer lines. */
export function extractFaq(body: string): FaqItem[] {
  const lines = body.split(/\r?\n/);
  const start = lines.findIndex((line) => /^##\s+(FAQ|Frequently asked questions)\s*$/i.test(line));
  if (start === -1) return [];
  const items: FaqItem[] = [];
  let question: string | null = null;
  let answer: string[] = [];
  const flush = (): void => {
    if (question && answer.length > 0) items.push({ question, answer: plainText(answer.join(' ')) });
    question = null;
    answer = [];
  };
  for (const line of lines.slice(start + 1)) {
    if (/^#{1,2}\s/.test(line)) break;
    const q = /^\*\*(.+?)\*\*\s*$/.exec(line.trim());
    if (q?.[1]) {
      flush();
      question = plainText(q[1]);
    } else if (question && line.trim().length > 0) {
      answer.push(line.trim());
    }
  }
  flush();
  return items;
}

function mdxFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) return mdxFiles(full);
    return entry.name.endsWith('.mdx') ? [full] : [];
  });
}

export function parsePost(file: string, source: string): Post {
  const { data, content } = frontmatter(source);
  const result = FrontmatterSchema.safeParse(data);
  const name = relative(CONTENT_DIR, file).replaceAll('\\', '/');
  if (!result.success) {
    throw new Error(`Invalid frontmatter in ${name}: ${result.error.message}`);
  }
  const meta = result.data;
  if (!isSubcategory(meta.category, meta.subcategory)) {
    throw new Error(`${name}: unknown category/subcategory ${meta.category}/${meta.subcategory}`);
  }
  if (basename(file, '.mdx') !== meta.slug) {
    throw new Error(`${name}: file name must equal slug "${meta.slug}"`);
  }
  const folder = name.split('/');
  if (folder[0] !== meta.category || folder[1] !== meta.subcategory) {
    throw new Error(`${name}: folder must be content/${meta.category}/${meta.subcategory}/`);
  }
  const words = plainText(content).split(' ').filter(Boolean).length;
  return {
    ...meta,
    file: name,
    body: content,
    readingMinutes: Math.max(1, Math.round(words / 220)),
    faq: extractFaq(content),
  };
}

function byNewest(a: Post, b: Post): number {
  return (
    b.updated.localeCompare(a.updated) ||
    b.published.localeCompare(a.published) ||
    a.title.localeCompare(b.title)
  );
}

/** Path segments a post slug may not take, because listing pages and build files use them. */
export const RESERVED_SLUGS: ReadonlySet<string> = new Set([
  ...CATEGORIES.map((category) => category.slug),
  'page',
  'pagefind',
  '_next',
  '404',
]);

let cache: Post[] | undefined;

export function getPosts(): readonly Post[] {
  if (cache) return cache;
  const posts = mdxFiles(CONTENT_DIR).map((file) => parsePost(file, readFileSync(file, 'utf8')));
  const seen = new Set<string>();
  for (const post of posts) {
    if (seen.has(post.slug)) throw new Error(`Duplicate slug: ${post.slug}`);
    if (RESERVED_SLUGS.has(post.slug)) throw new Error(`Slug collides with a reserved path: ${post.slug}`);
    seen.add(post.slug);
  }
  cache = posts.sort(byNewest);
  return cache;
}

export function getPost(slug: string): Post | undefined {
  return getPosts().find((post) => post.slug === slug);
}

export function hasPost(slug: string): boolean {
  return getPost(slug) !== undefined;
}

/** Posts in a category or subcategory: pillar guides first, then newest. */
export function postsIn(category: string, subcategory?: string): Post[] {
  return getPosts()
    .filter((post) => post.category === category && (!subcategory || post.subcategory === subcategory))
    .sort((a, b) => (a.type === b.type ? byNewest(a, b) : a.type === 'pillar' ? -1 : 1));
}

/** Subcategories of a category that have at least one post, in taxonomy order. */
export function activeSubcategories(category: string): string[] {
  const used = new Set(postsIn(category).map((post) => post.subcategory));
  const ordered = CATEGORIES.find((item) => item.slug === category)?.subcategories ?? [];
  return ordered.filter((sub) => used.has(sub));
}

/** Related posts at build time: same subcategory, same category and shared tags, then newest. */
export function relatedPosts(post: Post, limit = 4): Post[] {
  const tags = new Set(post.tags);
  return getPosts()
    .filter((other) => other.slug !== post.slug)
    .map((other) => {
      let score = other.tags.filter((tag) => tags.has(tag)).length;
      if (other.category === post.category) score += 2;
      if (other.subcategory === post.subcategory) score += 3;
      if (other.type === 'pillar' && other.category === post.category) score += 1;
      return { other, score };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || byNewest(a.other, b.other))
    .slice(0, limit)
    .map(({ other }) => other);
}

export interface PageSlice<T> {
  readonly items: readonly T[];
  readonly page: number;
  readonly pages: number;
}

export function pageCount(total: number, size = PAGE_SIZE): number {
  return Math.max(1, Math.ceil(total / size));
}

export function paginate<T>(items: readonly T[], page: number, size = PAGE_SIZE): PageSlice<T> {
  return { items: items.slice((page - 1) * size, page * size), page, pages: pageCount(items.length, size) };
}
