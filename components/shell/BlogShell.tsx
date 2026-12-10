// Server component: builds the left sidebar (this hub's categories and subcategories) at build time.
// The header (global oriz.in sections, search, settings gear, theme) and footer come from @chirag127/layout.
import { ConsentSettingsButton } from '@chirag127/consent';
import type { NavGroup, SiteNav } from '@chirag127/layout';
import type { ReactNode } from 'react';
import { activeSubcategories, postsIn } from '@/lib/content';
import { BLOG_URL, REPO_URL } from '@/lib/site';
import { CATEGORIES, subcategoryTitle } from '@/lib/taxonomy';
import { ShellClient } from './ShellClient';

function buildNav(): SiteNav {
  const groups: NavGroup[] = CATEGORIES.filter((category) => postsIn(category.slug).length > 0).map(
    (category) => ({
      title: category.title,
      hub: { title: `All in ${category.title}`, href: `/${category.slug}/` },
      items: activeSubcategories(category.slug).map((sub) => ({
        title: subcategoryTitle(sub),
        href: `/${category.slug}/${sub}/`,
      })),
    }),
  );
  return {
    label: 'Careers topics',
    items: [{ title: 'Careers home', href: '/' }],
    groups,
    bottomItems: [{ title: 'All Oriz blogs', href: BLOG_URL }],
  };
}

const BRAND_ICON = (
  <span
    className="grid size-7 place-items-center rounded-md bg-primary text-xs font-bold text-primary-foreground"
    aria-hidden="true"
  >
    OZ
  </span>
);

export function BlogShell({ children }: { readonly children: ReactNode }) {
  const year = new Date().getFullYear();
  return (
    <ShellClient
      nav={buildNav()}
      brandIcon={BRAND_ICON}
      footer={{
        brandName: 'Oriz Careers',
        tagline: 'Plain, sourced guides to Indian salaries, offers and workplace rights. No job listings.',
        columns: [
          {
            title: 'Topics',
            items: CATEGORIES.slice(0, 4).map((category) => ({
              title: category.title,
              href: `/${category.slug}/`,
            })),
          },
          {
            title: 'More',
            items: [
              { title: 'All Oriz blogs', href: BLOG_URL },
              { title: 'Free tools', href: 'https://oriz.in/tools/' },
              { title: 'Privacy policy', href: 'https://oriz.in/legal/privacy/' },
              { title: 'Source code (MIT)', href: REPO_URL },
            ],
          },
        ],
        bottom: (
          <span className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span>
              © {year} Oriz by Chirag Singhal. General information, not legal, tax or financial advice.
            </span>
            <ConsentSettingsButton className="underline underline-offset-4 hover:text-foreground">
              Privacy choices
            </ConsentSettingsButton>
          </span>
        ),
      }}
    >
      {children}
    </ShellClient>
  );
}
