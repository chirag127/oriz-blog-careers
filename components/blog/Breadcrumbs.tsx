'use client';

import { type Crumb, SiteBreadcrumbs } from '@chirag127/layout';
import Link from 'next/link';

/** Kit breadcrumbs with next/link (functions cannot cross from server to client components). */
export function Breadcrumbs({ items }: { readonly items: readonly Crumb[] }) {
  return <SiteBreadcrumbs items={items} linkComponent={Link} />;
}
