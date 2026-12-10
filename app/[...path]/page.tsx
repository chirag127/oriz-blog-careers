import { buildMetadata } from '@chirag127/seo';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Listing } from '@/components/blog/Listing';
import { PostView } from '@/components/blog/PostView';
import { resolveRoute, routePath, staticPaths } from '@/lib/routes';
import { SITE } from '@/lib/site';
import { HUB, subcategoryTitle } from '@/lib/taxonomy';

export const dynamicParams = false;

interface Props {
  readonly params: Promise<{ path: string[] }>;
}

export function generateStaticParams(): { path: string[] }[] {
  return staticPaths().map((path) => ({ path }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const route = resolveRoute((await params).path);
  if (!route) return {};
  const path = routePath(route).slice(1);
  if (route.kind === 'post') {
    const { post } = route;
    const metadata = buildMetadata({
      site: SITE,
      page: {
        title: post.title,
        description: post.description,
        path,
        type: 'article',
        publishedTime: post.published,
        modifiedTime: post.updated,
        authors: [post.author],
        keywords: post.tags,
      },
    });
    // Sensitive posts never show ads: the kit reads this meta tag as the global off switch.
    return post.sensitive ? { ...metadata, other: { 'oriz-ads': 'off' } } : metadata;
  }
  const page = route.page > 1 ? ` (page ${route.page})` : '';
  const title =
    route.kind === 'hub'
      ? `All careers guides${page}`
      : route.kind === 'category'
        ? `${route.category.title}${page}`
        : `${subcategoryTitle(route.sub)}: ${route.category.title}${page}`;
  const description = route.kind === 'hub' ? HUB.description : route.category.description;
  return buildMetadata({ site: SITE, page: { title, description, path } });
}

export default async function CatchAll({ params }: Props) {
  const route = resolveRoute((await params).path);
  if (!route) notFound();
  return route.kind === 'post' ? <PostView post={route.post} /> : <Listing route={route} />;
}
