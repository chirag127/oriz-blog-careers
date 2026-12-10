import { AdSlot } from '@chirag127/ads';
import { articleJsonLd, breadcrumbListJsonLd, faqPageJsonLd, JsonLd } from '@chirag127/seo';
import { InlineTOC } from 'fumadocs-ui/components/inline-toc';
import Link from 'next/link';
import { mdxComponents } from '@/components/mdx/components';
import { type Post, relatedPosts } from '@/lib/content';
import { formatDate } from '@/lib/format';
import { compilePost } from '@/lib/mdx';
import { BLOG_URL, postUrl, SITE, SITE_URL } from '@/lib/site';
import { findCategory, HUB, subcategoryTitle } from '@/lib/taxonomy';
import { Breadcrumbs } from './Breadcrumbs';
import { PostCard } from './PostCard';

const AD_SLOT = process.env.NEXT_PUBLIC_ADSENSE_SLOT_INPAGE ?? '';

/** One post: breadcrumbs, TL;DR, in-content TOC, body, author box, related posts, right-hand TOC. */
export async function PostView({ post }: { readonly post: Post }) {
  const { Content, toc } = await compilePost(post.slug, post.body);
  const category = findCategory(post.category);
  const related = relatedPosts(post);
  const url = postUrl(post.slug);
  const categoryTitle = category?.title ?? post.category;
  const subTitle = subcategoryTitle(post.subcategory);

  const jsonLd = [
    articleJsonLd({
      headline: post.title,
      description: post.description,
      url,
      datePublished: post.published,
      dateModified: post.updated,
      authorName: post.author,
      publisherName: 'Oriz',
      image: SITE.defaultOgImage,
    }),
    breadcrumbListJsonLd([
      { name: 'Blog', url: BLOG_URL },
      { name: HUB.title, url: SITE_URL },
      { name: categoryTitle, url: `${SITE_URL}${post.category}/` },
      { name: subTitle, url: `${SITE_URL}${post.category}/${post.subcategory}/` },
      { name: post.title, url },
    ]),
    ...(post.faq.length > 0 ? [faqPageJsonLd(post.faq)] : []),
  ];

  return (
    <div className="mx-auto grid w-full max-w-6xl gap-10 xl:grid-cols-[minmax(0,1fr)_15rem]">
      <article className="flex min-w-0 flex-col gap-6" data-pagefind-body>
        <JsonLd data={jsonLd} />
        <Breadcrumbs
          items={[
            { title: 'Blog', href: BLOG_URL },
            { title: 'Careers', href: '/' },
            { title: categoryTitle, href: `/${post.category}/` },
            { title: subTitle, href: `/${post.category}/${post.subcategory}/` },
          ]}
        />
        <header className="flex flex-col gap-3">
          <h1 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl">{post.title}</h1>
          <p className="text-lg text-muted-foreground">{post.description}</p>
          <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground" data-pagefind-ignore>
            <span>By {post.author}</span>
            <span>Updated {formatDate(post.updated)}</span>
            <span>Facts last checked {formatDate(post.lastChecked)}</span>
            <span>{post.readingMinutes} min read</span>
          </p>
        </header>

        <section aria-labelledby="tldr" className="rounded-xl border bg-muted/50 p-5">
          <h2 id="tldr" className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            TL;DR
          </h2>
          <p className="leading-relaxed">{post.tldr}</p>
        </section>

        {toc.length > 0 ? (
          <div data-pagefind-ignore>
            <InlineTOC items={[...toc]}>On this page</InlineTOC>
          </div>
        ) : null}

        <div className="prose max-w-none min-w-0">
          <Content components={mdxComponents} />
        </div>

        <aside
          aria-label="About the author"
          className="flex flex-col gap-2 rounded-xl border p-5 text-sm"
          data-pagefind-ignore
        >
          <p className="font-semibold">Written by {post.author}</p>
          <p className="text-muted-foreground">
            {post.ymyl
              ? 'General information, not legal, tax or financial advice. The author is not a chartered accountant or a lawyer. Rules change: check the official sources linked in the guide, or ask a qualified professional, before you act.'
              : 'Independent guide written from public sources. Company policies differ, so check your own documents.'}{' '}
            Last checked on {formatDate(post.lastChecked)}.
          </p>
          <p>
            Found a mistake?{' '}
            <a
              className="underline underline-offset-4"
              href={`https://github.com/chirag127/oriz-blog-careers/issues/new?title=${encodeURIComponent(`Fix: ${post.slug}`)}`}
            >
              Report it on GitHub
            </a>
            .
          </p>
        </aside>

        {post.sensitive ? null : <AdSlot slot={AD_SLOT} />}

        {related.length > 0 ? (
          <section aria-labelledby="related" className="flex flex-col gap-4" data-pagefind-ignore>
            <h2 id="related" className="text-xl font-semibold">
              Related guides
            </h2>
            <ul className="grid gap-4 sm:grid-cols-2">
              {related.map((item) => (
                <PostCard key={item.slug} post={item} />
              ))}
            </ul>
          </section>
        ) : null}
      </article>

      {toc.length > 0 ? (
        <aside aria-label="On this page" className="hidden xl:block" data-pagefind-ignore>
          <nav className="flex flex-col gap-2 border-l pl-4 text-sm">
            <p className="font-semibold">On this page</p>
            <ul className="flex flex-col gap-1.5">
              {toc.map((item) => (
                <li key={item.url} className={item.depth === 3 ? 'pl-3' : undefined}>
                  <a href={item.url} className="text-muted-foreground hover:text-foreground">
                    {item.title}
                  </a>
                </li>
              ))}
            </ul>
            <Link href={`/${post.category}/`} className="mt-4 text-muted-foreground hover:text-foreground">
              More in {categoryTitle}
            </Link>
          </nav>
        </aside>
      ) : null}
    </div>
  );
}
