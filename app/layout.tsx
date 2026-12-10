import { AdsProvider } from '@chirag127/ads';
import { Analytics, ConsentBanner } from '@chirag127/consent';
import { themeInitScript } from '@chirag127/layout';
import { buildMetadata } from '@chirag127/seo';
import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { BlogShell } from '@/components/shell/BlogShell';
import { SITE } from '@/lib/site';
import './globals.css';

export const metadata: Metadata = buildMetadata({ site: SITE });

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0a0a0a' },
  ],
  colorScheme: 'light dark',
};

export default function RootLayout({ children }: { readonly children: ReactNode }) {
  return (
    <html lang="en-IN" suppressHydrationWarning>
      <head>
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: tiny theme init script from the kit prevents a flash */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <Analytics cloudflareToken={process.env.NEXT_PUBLIC_CF_BEACON_TOKEN} />
      </head>
      <body className="min-h-svh antialiased">
        <AdsProvider
          enabled={process.env.NEXT_PUBLIC_ADS_ENABLED}
          client={process.env.NEXT_PUBLIC_ADSENSE_CLIENT}
        >
          <BlogShell>{children}</BlogShell>
        </AdsProvider>
        <ConsentBanner privacyHref="https://oriz.in/legal/privacy/" />
      </body>
    </html>
  );
}
