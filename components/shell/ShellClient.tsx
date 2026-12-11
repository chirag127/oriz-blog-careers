'use client';

import { type PagefindModule, type SiteFooterProps, type SiteNav, SiteShell } from '@chirag127/layout';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

const BASE_PATH = '/blog/careers';
const PAGEFIND_URL = `${BASE_PATH}/pagefind/pagefind.js`;

interface PagefindWithOptions extends PagefindModule {
  options?: (options: { baseUrl?: string }) => Promise<void> | void;
}

let pending: Promise<PagefindModule> | undefined;

/** Loads the Pagefind bundle once. Result URLs get the basePath because pages sit at the out/ root. */
function loadPagefind(): Promise<PagefindModule> {
  pending ??= (async () => {
    const mod = (await import(/* webpackIgnore: true */ PAGEFIND_URL)) as PagefindWithOptions;
    await mod.options?.({ baseUrl: `${BASE_PATH}/` });
    await mod.init?.();
    return mod;
  })().catch((error: unknown) => {
    pending = undefined;
    throw error;
  });
  return pending;
}

interface ShellClientProps {
  readonly nav: SiteNav;
  readonly footer: Omit<SiteFooterProps, 'linkComponent'>;
  readonly brandIcon: ReactNode;
  readonly children: ReactNode;
}

/** Client wrapper around the oriz-kit shell: reads the current path and passes next/link. */
export function ShellClient({ nav, footer, brandIcon, children }: ShellClientProps) {
  const pathname = usePathname() ?? '/';
  return (
    <SiteShell
      brand={{ name: 'Oriz Careers', href: '/', icon: brandIcon }}
      nav={nav}
      currentPath={pathname}
      linkComponent={Link}
      footer={footer}
      contentWidth="full"
      mainClassName="max-w-7xl"
      search={{
        loadPagefind,
        // Short label: the md:w-56 header button wraps longer text onto two lines.
        label: 'Search careers',
        placeholder: 'Search careers guides...',
      }}
    >
      {children}
    </SiteShell>
  );
}
