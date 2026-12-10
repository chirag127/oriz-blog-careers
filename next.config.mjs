// Static export served by a Workers static-assets Worker at oriz.in/blog/careers/.
// basePath must equal assets.base_path in wrangler.jsonc and BASE_PATH in lib/site.ts.
const BASE_PATH = '/blog/careers';

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  trailingSlash: true,
  basePath: BASE_PATH,
  images: { unoptimized: true },
  experimental: {
    // The kit shell imports the radix-ui barrel; without this every page ships all of Radix.
    optimizePackageImports: ['radix-ui', 'lucide-react'],
  },
};

export default nextConfig;
