// After `next build` and `pagefind --site out`:
// 1. Flatten Next.js 16 RSC segment prefetch files (folder form -> dotted names the client requests).
// 2. Check that every HTML asset URL carries the basePath (/blog/careers/_next/), never a bare /_next/.
// 3. Fail above the Workers static-assets file budget (19,000 files, the hard cap is 20,000).
import { existsSync, readdirSync, readFileSync, renameSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';

const MAX_FILES = 19_000;
const out = resolve(process.cwd(), process.argv[2] ?? 'out');

if (!existsSync(out)) {
  console.error('Missing out/. Run next build first.');
  process.exit(1);
}

function flattenSegments(dir: string): number {
  let moved = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (!entry.isDirectory()) continue;
    if (entry.name.startsWith('__next.')) {
      const walk = (current: string, prefix: string): void => {
        for (const child of readdirSync(current, { withFileTypes: true })) {
          const childPath = join(current, child.name);
          const name = `${prefix}.${child.name}`;
          if (child.isDirectory()) walk(childPath, name);
          else {
            renameSync(childPath, join(dir, name));
            moved += 1;
          }
        }
      };
      walk(full, entry.name);
      rmSync(full, { recursive: true, force: true });
    } else if (entry.name !== '_next' && entry.name !== 'pagefind') {
      moved += flattenSegments(full);
    }
  }
  return moved;
}

function allFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    return entry.isDirectory() ? allFiles(full) : [full];
  });
}

const flattened = flattenSegments(out);
const files = allFiles(out);
const html = files.filter((file) => file.endsWith('.html'));
const bad = html.filter((file) => /(?:src|href)="\/_next\//.test(readFileSync(file, 'utf8')));
if (bad.length > 0) {
  console.error(`Asset URLs without the basePath in: ${bad.join(', ')}`);
  process.exit(1);
}
if (!existsSync(join(out, 'pagefind', 'pagefind.js'))) {
  console.error('Missing out/pagefind/pagefind.js. Run pagefind --site out first.');
  process.exit(1);
}
if (files.length > MAX_FILES) {
  console.error(`File count ${files.length} is above the ${MAX_FILES} budget (Workers cap 20,000).`);
  process.exit(1);
}
console.log(`postbuild: flattened ${flattened} RSC segment files.`);
console.log(
  `postbuild: ${html.length} HTML pages, ${files.length} files (limit ${MAX_FILES}), basePath asset URLs OK.`,
);
