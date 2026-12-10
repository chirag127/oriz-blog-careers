import Link from 'next/link';
import type { AnchorHTMLAttributes } from 'react';
import { resolveLink } from '@/lib/links';

/** Links inside posts. A link to a post that is not written yet renders as plain text, never a 404. */
export function MdxLink({ href = '', children, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  const link = resolveLink(href);
  switch (link.kind) {
    case 'internal':
      return (
        <Link href={link.href} {...rest}>
          {children}
        </Link>
      );
    case 'anchor':
      return (
        <a href={link.href} {...rest}>
          {children}
        </a>
      );
    case 'external':
      return (
        <a href={link.href} rel="noopener" {...rest}>
          {children}
        </a>
      );
    case 'missing':
      return <span title="Guide coming soon">{children}</span>;
  }
}
