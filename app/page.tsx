import { buildMetadata, JsonLd, webSiteJsonLd } from '@chirag127/seo';
import Link from 'next/link';
import { Pagination } from '@/components/blog/Pagination';
import { PostGrid } from '@/components/blog/PostCard';
import { getPosts, paginate, postsIn } from '@/lib/content';
import { SITE, SITE_URL } from '@/lib/site';
import { CATEGORIES, HUB } from '@/lib/taxonomy';

export const metadata = buildMetadata({
  site: SITE,
  page: { title: HUB.title, description: HUB.description, path: '' },
});

export default function HubHome() {
  const posts = getPosts();
  const pillars = posts.filter((post) => post.type === 'pillar');
  const latest = paginate(posts, 1);
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-10">
      <JsonLd
        data={webSiteJsonLd({
          name: SITE.name,
          url: SITE_URL,
          description: HUB.description,
          inLanguage: 'en-IN',
        })}
      />
      <header className="flex flex-col gap-3">
        <p className="text-sm font-medium text-muted-foreground">Oriz blog</p>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{HUB.title}</h1>
        <p className="max-w-3xl text-lg text-muted-foreground">{HUB.description}</p>
      </header>

      <section aria-labelledby="topics" className="flex flex-col gap-4">
        <h2 id="topics" className="text-xl font-semibold">
          Topics
        </h2>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((category) => {
            const count = postsIn(category.slug).length;
            return (
              <li key={category.slug}>
                <Link
                  href={`/${category.slug}/`}
                  className="card-hover flex h-full flex-col gap-1 rounded-xl border p-4 hover:border-foreground/30 hover:bg-accent"
                >
                  <span className="font-medium">{category.title}</span>
                  <span className="text-sm text-muted-foreground">{category.description}</span>
                  <span className="mt-auto pt-2 text-xs text-muted-foreground">
                    {count} {count === 1 ? 'guide' : 'guides'}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {pillars.length > 0 ? (
        <section aria-labelledby="guides" className="flex flex-col gap-4">
          <h2 id="guides" className="text-xl font-semibold">
            Complete guides
          </h2>
          <PostGrid posts={pillars} />
        </section>
      ) : null}

      <section aria-labelledby="latest" className="flex flex-col gap-4">
        <h2 id="latest" className="text-xl font-semibold">
          Latest guides
        </h2>
        <PostGrid posts={latest.items} />
        <Pagination base="/" page={1} pages={latest.pages} />
      </section>
    </div>
  );
}
