// Speed budget: every HTML page in out/ loads at most 300 KB of gzipped JavaScript before user action
// (docs and blog sites, grill round 19 f2). Same method as oriz-documents/scripts/check-budget.ts:
// script tags, preloads and their static imports, deduplicated, gzipped at level 9. Lazy chunks
// (recharts, mermaid, the search dialog, Pagefind) load on demand, so they are not counted.
//
// Usage: node scripts/check-budget.ts [outDir]   (default: out)
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';

const BUDGET_BYTES = 300 * 1024;
const BASE_PATH = '/blog/careers';
const out = resolve(process.cwd(), process.argv[2] ?? 'out');

if (!existsSync(out)) {
  console.error(`Missing ${out}. Run pnpm build first.`);
  process.exit(1);
}

function htmlFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) return htmlFiles(full);
    return entry.name.endsWith('.html') ? [full] : [];
  });
}

const gzip = (data: Buffer | string): number => gzipSync(data, { level: 9 }).byteLength;

function attr(tag: string, name: string): string | null {
  const match = new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i').exec(tag);
  if (!match) return null;
  return match[1] ?? match[2] ?? match[3] ?? '';
}

function toOutPath(url: string): string | null {
  // Chunk URLs are percent-encoded (app/%5B...path%5D/page.js for app/[...path]/page.js).
  const path = decodeURIComponent(url.split(/[?#]/)[0] ?? '');
  if (!path.endsWith('.js')) return null;
  const prefix = `${BASE_PATH}/_next/`;
  if (!path.startsWith(prefix)) return null;
  return join(out, path.slice(BASE_PATH.length + 1));
}

const STATIC_IMPORT = /(?:\bfrom|\bimport)\s*["'](\.{1,2}\/[^"']+\.js)["']/g;
const sizes = new Map<string, number>();

function collect(file: string, seen: Set<string>): void {
  if (seen.has(file) || !existsSync(file)) return;
  seen.add(file);
  for (const match of readFileSync(file, 'utf8').matchAll(STATIC_IMPORT)) {
    if (match[1]) collect(resolve(dirname(file), match[1]), seen);
  }
}

function fileGzip(file: string): number {
  const cached = sizes.get(file);
  if (cached !== undefined) return cached;
  const size = gzip(readFileSync(file));
  sizes.set(file, size);
  return size;
}

const INLINE_SCRIPT = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
const RSC_PAYLOAD = /^\s*\(?\s*self\.__next_f\s*=|^\s*self\.__next_f\.push\(/;

let failed = false;
let max = 0;
const missing = new Set<string>();
const pages = htmlFiles(out).sort();

for (const page of pages) {
  const html = readFileSync(page, 'utf8');
  const seen = new Set<string>();
  const add = (url: string | null): void => {
    const path = url ? toOutPath(url) : null;
    if (!path) return;
    if (!existsSync(path)) missing.add(relative(out, path).replaceAll('\\', '/'));
    collect(path, seen);
  };
  for (const [tag] of html.matchAll(/<script\b[^>]*>/gi)) {
    if (!/\snomodule\b/i.test(tag)) add(attr(tag, 'src'));
  }
  for (const [tag] of html.matchAll(/<link\b[^>]*>/gi)) {
    const rel = attr(tag, 'rel')?.toLowerCase().split(/\s+/) ?? [];
    if (rel.includes('preload') || rel.includes('modulepreload')) add(attr(tag, 'href'));
  }
  const inline: string[] = [];
  for (const match of html.matchAll(INLINE_SCRIPT)) {
    const attrs = match[1] ?? '';
    const body = match[2] ?? '';
    if (/\ssrc\s*=/i.test(` ${attrs}`) || body.trim().length === 0) continue;
    if (/type\s*=\s*["']?[^"'\s>]*json/i.test(attrs) || RSC_PAYLOAD.test(body)) continue;
    inline.push(body);
  }
  const total = [...seen].reduce(
    (sum, file) => sum + fileGzip(file),
    inline.length ? gzip(inline.join('\n')) : 0,
  );
  max = Math.max(max, total);
  if (total > BUDGET_BYTES) {
    failed = true;
    console.log(`FAIL  ${(total / 1024).toFixed(1)} KB  ${relative(out, page).replaceAll('\\', '/')}`);
  }
}

if (missing.size > 0) {
  console.error(`Referenced JS files missing from ${out}: ${[...missing].join(', ')}`);
  failed = true;
}
console.log(
  `${failed ? 'Budget FAILED' : 'Budget OK'} (limit ${BUDGET_BYTES / 1024} KB gzip per page, ${pages.length} pages, max ${(max / 1024).toFixed(1)} KB)`,
);
process.exit(failed ? 1 : 0);
