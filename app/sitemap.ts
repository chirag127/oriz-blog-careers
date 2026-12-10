import { buildSitemap } from '@chirag127/seo';
import type { MetadataRoute } from 'next';
import { getPosts } from '@/lib/content';
import { staticPaths } from '@/lib/routes';
import { SITE_URL } from '@/lib/site';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const updated = new Map(getPosts().map((post) => [post.slug, post.updated]));
  const pages = [
    { path: '' },
    ...staticPaths()
      .filter((path) => !path.includes('page'))
      .map((path) => ({ path: `${path.join('/')}/`, lastModified: updated.get(path[0] ?? '') })),
  ];
  return buildSitemap(pages, { baseUrl: SITE_URL });
}
