import { breadcrumbListJsonLd, JsonLd } from '@chirag127/seo';
import Link from 'next/link';
import { activeSubcategories, getPosts, paginate, postsIn } from '@/lib/content';
import type { Route } from '@/lib/routes';
import { BLOG_URL, SITE_URL } from '@/lib/site';
import { HUB, subcategoryTitle } from '@/lib/taxonomy';
import { Breadcrumbs } from './Breadcrumbs';
import { Pagination } from './Pagination';
import { PostGrid } from './PostCard';

type ListingRoute = Exclude<Route, { kind: 'post' }>;

/** Hub, category and subcategory listing pages: pillar guides first, then newest, 10 per page. */
export function Listing({ route }: { readonly route: ListingRoute }) {
  const category = route.kind === 'hub' ? undefined : route.category;
  const sub = route.kind === 'subcategory' ? route.sub : undefined;
  const all = category ? postsIn(category.slug, sub) : [...getPosts()];
  const slice = paginate(all, route.page);
  const base = category ? (sub ? `/${category.slug}/${sub}/` : `/${category.slug}/`) : '/';
  const title = sub ? subcategoryTitle(sub) : (category?.title ?? 'All careers guides');

  const crumbs = [
    { title: 'Blog', href: BLOG_URL },
    { title: 'Careers', href: '/' },
    ...(category ? [{ title: category.title, href: sub ? `/${category.slug}/` : undefined }] : []),
    ...(sub ? [{ title }] : []),
  ];
  const jsonCrumbs = [
    { name: 'Blog', url: BLOG_URL },
    { name: HUB.title, url: SITE_URL },
    ...(category ? [{ name: category.title, url: `${SITE_URL}${category.slug}/` }] : []),
    ...(category && sub ? [{ name: title, url: `${SITE_URL}${category.slug}/${sub}/` }] : []),
  ];

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <JsonLd data={breadcrumbListJsonLd(jsonCrumbs)} />
      <Breadcrumbs items={crumbs} />
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">
          {title}
          {route.page > 1 ? <span className="text-muted-foreground"> (page {route.page})</span> : null}
        </h1>
        <p className="max-w-3xl text-muted-foreground">
          {sub
            ? `Guides about ${title.toLowerCase()} in ${category?.title.toLowerCase()}.`
            : (category?.description ?? HUB.description)}
        </p>
        <p className="text-sm text-muted-foreground">
          {all.length} {all.length === 1 ? 'guide' : 'guides'}
        </p>
      </header>
      {category && !sub ? (
        <nav aria-label="Subcategories">
          <ul className="flex flex-wrap gap-2">
            {activeSubcategories(category.slug).map((item) => (
              <li key={item}>
                <Link
                  href={`/${category.slug}/${item}/`}
                  className="inline-flex items-center rounded-full border px-3 py-1 text-sm hover:bg-accent"
                >
                  {subcategoryTitle(item)}
                  <span className="ml-2 text-muted-foreground">{postsIn(category.slug, item).length}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
      <PostGrid posts={slice.items} />
      <Pagination base={base} page={slice.page} pages={slice.pages} />
    </div>
  );
}
