import { describe, expect, it } from 'vitest';
import {
  extractFaq,
  getPosts,
  paginate,
  parsePost,
  plainText,
  RESERVED_SLUGS,
  relatedPosts,
} from '@/lib/content';
import { resolveLink } from '@/lib/links';
import { resolveRoute, routePath, staticPaths } from '@/lib/routes';
import { toolHref } from '@/lib/site';
import { CATEGORIES, isSubcategory, subcategoryTitle } from '@/lib/taxonomy';

describe('content', () => {
  const posts = getPosts();

  it('loads every post with valid frontmatter and unique slugs', () => {
    expect(posts.length).toBeGreaterThan(0);
    expect(new Set(posts.map((post) => post.slug)).size).toBe(posts.length);
    for (const post of posts) {
      expect(isSubcategory(post.category, post.subcategory)).toBe(true);
      expect(RESERVED_SLUGS.has(post.slug)).toBe(false);
    }
  });

  it('rejects a post whose folder does not match its category', () => {
    const source = [
      '---',
      'title: T',
      'description: D',
      'slug: x-post',
      'hub: careers',
      'category: salary-ctc',
      'subcategory: in-hand-salary',
      'type: supporting',
      'tldr: S',
      'author: A',
      'published: 2026-12-11',
      'updated: 2026-12-11',
      'lastChecked: 2026-12-11',
      'ymyl: false',
      'sensitive: false',
      '---',
      'Body',
    ].join('\n');
    const file = `${process.cwd()}/content/job-search/resumes/x-post.mdx`;
    expect(() => parsePost(file, source)).toThrow(/folder must be/);
  });

  it('extracts FAQ pairs', () => {
    const faq = extractFaq('## FAQ\n\n**Is it?**\nYes, [it](/x/) is.\n\n**Why?**\nBecause.\n\n## Sources\n');
    expect(faq).toEqual([
      { question: 'Is it?', answer: 'Yes, it is.' },
      { question: 'Why?', answer: 'Because.' },
    ]);
  });

  it('turns markdown into plain text', () => {
    expect(plainText('**Bold** and `code` and [link](https://x.y)')).toBe('Bold and code and link');
  });

  it('finds related posts that are not the post itself', () => {
    const post = posts[0];
    if (!post) throw new Error('no posts');
    const related = relatedPosts(post);
    expect(related.length).toBeGreaterThan(0);
    expect(related.some((item) => item.slug === post.slug)).toBe(false);
  });

  it('paginates', () => {
    expect(paginate([1, 2, 3], 2, 2)).toEqual({ items: [3], page: 2, pages: 2 });
  });
});

describe('routes', () => {
  it('resolves every static path and round-trips it', () => {
    for (const path of staticPaths()) {
      const route = resolveRoute(path);
      expect(route, path.join('/')).not.toBeNull();
      if (route) expect(routePath(route)).toBe(`/${path.join('/')}/`);
    }
  });

  it('rejects unknown paths and page 1 duplicates', () => {
    expect(resolveRoute(['no-such-post'])).toBeNull();
    expect(resolveRoute(['salary-ctc', 'page', '1'])).toBeNull();
    expect(resolveRoute(['salary-ctc', 'not-a-sub'])).toBeNull();
  });

  it('has a listing for every category with posts', () => {
    const paths = staticPaths().map((path) => path.join('/'));
    for (const category of CATEGORIES) expect(paths).toContain(category.slug);
  });
});

describe('links and labels', () => {
  it('maps flat /blog/<slug>/ links to internal post links', () => {
    const post = getPosts()[0];
    if (!post) throw new Error('no posts');
    expect(resolveLink(`/blog/${post.slug}/`)).toEqual({ kind: 'internal', href: `/${post.slug}/` });
    expect(resolveLink('/blog/not-written-yet/')).toEqual({ kind: 'missing', slug: 'not-written-yet' });
    expect(resolveLink('/blog/tax/')).toEqual({ kind: 'external', href: 'https://oriz.in/blog/tax/' });
    expect(resolveLink('#faq')).toEqual({ kind: 'anchor', href: '#faq' });
  });

  it('builds tool links', () => {
    expect(toolHref('money', 'sip')).toBe('https://oriz.in/money/sip/');
    expect(toolHref('documents', 'resume')).toBe('https://oriz.in/resume/');
  });

  it('labels subcategories', () => {
    expect(subcategoryTitle('rsu-esop-espp')).toBe('RSU, ESOP and ESPP');
    expect(subcategoryTitle('career-switch')).toBe('Career switch');
  });
});
