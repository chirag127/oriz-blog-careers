// Compiles a post body to a React component at build time (static export, no runtime MDX).
// Uses the Fumadocs runtime MDX preset (GFM, heading IDs, TOC export) plus mermaid code blocks and glossary terms.
import { type EvaluateOptions, evaluate } from '@mdx-js/mdx';
import { mdxPreset } from 'fumadocs-core/content/mdx/preset-runtime';
import { remarkMdxMermaid } from 'fumadocs-core/mdx-plugins/remark-mdx-mermaid';
import type { TOCItemType } from 'fumadocs-core/toc';
import type { MDXContent } from 'mdx/types';
import * as runtime from 'react/jsx-runtime';
import { remarkGlossary } from './remark-glossary';

export interface CompiledPost {
  readonly Content: MDXContent;
  /** Headings from fumadocs rehypeToc, with the same IDs as the rendered headings. */
  readonly toc: readonly TOCItemType[];
}

const cache = new Map<string, Promise<CompiledPost>>();

async function compile(body: string): Promise<CompiledPost> {
  const preset = await mdxPreset({
    remarkPlugins: [remarkMdxMermaid, remarkGlossary as never],
    rehypeCodeOptions: false,
    remarkImageOptions: false,
    remarkStructureOptions: false,
    remarkCodeTabOptions: false,
    remarkNpmOptions: false,
  });
  const run = runtime as unknown as Pick<EvaluateOptions, 'Fragment' | 'jsx' | 'jsxs'>;
  const mod = await evaluate(body, { ...preset, ...run, development: false } as EvaluateOptions);
  const toc = (mod as { toc?: TOCItemType[] }).toc ?? [];
  return { Content: mod.default, toc: toc.filter((item) => item.depth === 2 || item.depth === 3) };
}

export function compilePost(slug: string, body: string): Promise<CompiledPost> {
  let pending = cache.get(slug);
  if (!pending) {
    pending = compile(body);
    cache.set(slug, pending);
  }
  return pending;
}
