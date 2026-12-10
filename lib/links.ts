// Resolves links written inside posts. Posts link to each other as /blog/<slug>/ (the flat URL from the
// site plan). Inside this hub a post lives at /blog/careers/<slug>/, so known slugs become internal links.
import { hasPost } from './content';

export const HUB_SLUGS: ReadonlySet<string> = new Set([
  'invest',
  'tax',
  'banking',
  'careers',
  'business',
  'tech',
  'ai',
  'gov',
  'learn',
  'health',
  'family',
  'home',
  'food',
  'travel',
  'style',
  'leisure',
]);

export type ResolvedLink =
  | { readonly kind: 'internal'; readonly href: string }
  | { readonly kind: 'external'; readonly href: string }
  | { readonly kind: 'anchor'; readonly href: string }
  | { readonly kind: 'missing'; readonly slug: string };

export function resolveLink(href: string): ResolvedLink {
  if (href.startsWith('#')) return { kind: 'anchor', href };
  if (/^(https?:|mailto:|tel:)/i.test(href)) return { kind: 'external', href };
  const blog = /^\/blog\/([a-z0-9-]+)\/?((?:[a-z0-9-]+\/?)*)(#[^?]*)?$/i.exec(href);
  if (blog?.[1]) {
    const [, first, rest = '', hash = ''] = blog;
    if (first === 'careers') return { kind: 'internal', href: `/${rest}${hash}` };
    if (HUB_SLUGS.has(first)) return { kind: 'external', href: `https://oriz.in${href}` };
    if (!rest && hasPost(first)) return { kind: 'internal', href: `/${first}/${hash}` };
    return { kind: 'missing', slug: first };
  }
  if (href.startsWith('/')) return { kind: 'external', href: `https://oriz.in${href}` };
  return { kind: 'external', href };
}
