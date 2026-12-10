// Every static route of the hub, resolved from the catch-all segment app/[...path].
// URLs (all under basePath /blog/careers):
//   /                          hub home (app/page.tsx)
//   /page/<n>/                 hub listing, page n >= 2
//   /<slug>/                   a post (flat URL, so moving it between categories never breaks links)
//   /<category>/               category listing, /<category>/page/<n>/ for n >= 2
//   /<category>/<sub>/         subcategory listing, /<category>/<sub>/page/<n>/ for n >= 2
import { activeSubcategories, getPost, getPosts, type Post, pageCount, postsIn } from './content';
import { CATEGORIES, type Category, findCategory } from './taxonomy';

export type Route =
  | { readonly kind: 'post'; readonly post: Post }
  | { readonly kind: 'hub'; readonly page: number }
  | { readonly kind: 'category'; readonly category: Category; readonly page: number }
  | {
      readonly kind: 'subcategory';
      readonly category: Category;
      readonly sub: string;
      readonly page: number;
    };

function pageNumber(value: string | undefined, pages: number): number | null {
  if (!value || !/^[1-9]\d*$/.test(value)) return null;
  const page = Number(value);
  return page >= 2 && page <= pages ? page : null;
}

export function resolveRoute(path: readonly string[]): Route | null {
  const [first, second, third, fourth] = path;
  if (!first) return null;
  if (path.length === 1) {
    const post = getPost(first);
    if (post) return { kind: 'post', post };
    const category = findCategory(first);
    return category ? { kind: 'category', category, page: 1 } : null;
  }
  if (first === 'page' && path.length === 2) {
    const page = pageNumber(second, pageCount(getPosts().length));
    return page ? { kind: 'hub', page } : null;
  }
  const category = findCategory(first);
  if (!category || !second) return null;
  if (second === 'page' && path.length === 3) {
    const page = pageNumber(third, pageCount(postsIn(category.slug).length));
    return page ? { kind: 'category', category, page } : null;
  }
  if (!activeSubcategories(category.slug).includes(second)) return null;
  if (path.length === 2) return { kind: 'subcategory', category, sub: second, page: 1 };
  if (third === 'page' && path.length === 4) {
    const page = pageNumber(fourth, pageCount(postsIn(category.slug, second).length));
    return page ? { kind: 'subcategory', category, sub: second, page } : null;
  }
  return null;
}

function withPages(base: string[], total: number): string[][] {
  const out = [base];
  for (let page = 2; page <= pageCount(total); page += 1) out.push([...base, 'page', String(page)]);
  return out;
}

/** Every catch-all path to prerender. The hub home (page 1) is app/page.tsx, so it is not listed. */
export function staticPaths(): string[][] {
  const paths: string[][] = getPosts().map((post) => [post.slug]);
  for (let page = 2; page <= pageCount(getPosts().length); page += 1) paths.push(['page', String(page)]);
  for (const category of CATEGORIES) {
    paths.push(...withPages([category.slug], postsIn(category.slug).length));
    for (const sub of activeSubcategories(category.slug)) {
      paths.push(...withPages([category.slug, sub], postsIn(category.slug, sub).length));
    }
  }
  return paths;
}

/** Site-relative path (without basePath) for a route. */
export function routePath(route: Route): string {
  const suffix = (page: number): string => (page > 1 ? `page/${page}/` : '');
  switch (route.kind) {
    case 'post':
      return `/${route.post.slug}/`;
    case 'hub':
      return `/${suffix(route.page)}`;
    case 'category':
      return `/${route.category.slug}/${suffix(route.page)}`;
    case 'subcategory':
      return `/${route.category.slug}/${route.sub}/${suffix(route.page)}`;
  }
}
