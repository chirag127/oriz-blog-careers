import Link from 'next/link';
import type { Post } from '@/lib/content';
import { formatDate } from '@/lib/format';
import { subcategoryTitle } from '@/lib/taxonomy';

export function PostCard({ post }: { readonly post: Post }) {
  return (
    <li>
      <Link
        href={`/${post.slug}/`}
        className="card-hover group flex h-full flex-col gap-2 rounded-xl border bg-card p-5 text-card-foreground hover:border-foreground/30 hover:bg-accent"
      >
        <span className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          {post.type === 'pillar' ? (
            <span className="rounded-full bg-primary px-2 py-0.5 font-medium text-primary-foreground">
              Complete guide
            </span>
          ) : null}
          <span>{subcategoryTitle(post.subcategory)}</span>
        </span>
        <span className="text-lg font-semibold leading-snug group-hover:underline group-hover:underline-offset-4">
          {post.title}
        </span>
        <span className="line-clamp-3 text-sm text-muted-foreground">{post.description}</span>
        <span className="mt-auto pt-2 text-xs text-muted-foreground">
          Updated {formatDate(post.updated)} · {post.readingMinutes} min read
        </span>
      </Link>
    </li>
  );
}

export function PostGrid({ posts }: { readonly posts: readonly Post[] }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {posts.map((post) => (
        <PostCard key={post.slug} post={post} />
      ))}
    </ul>
  );
}
