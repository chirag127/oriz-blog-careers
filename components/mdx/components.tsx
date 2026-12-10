import defaultMdxComponents from 'fumadocs-ui/mdx';
import type { MDXComponents } from 'mdx/types';
import type { ImgHTMLAttributes } from 'react';
import { Callout } from './Callout';
import { Chart } from './Chart';
import { MdxLink } from './MdxLink';
import { Mermaid } from './Mermaid';
import { Term } from './Term';
import { ToolLink } from './ToolLink';

function Img({ alt = '', ...props }: ImgHTMLAttributes<HTMLImageElement>) {
  // biome-ignore lint/performance/noImgElement: static export without the image optimizer.
  return <img alt={alt} loading="lazy" decoding="async" className="rounded-lg" {...props} />;
}

/** Components available inside every post. */
export const mdxComponents: MDXComponents = {
  ...defaultMdxComponents,
  a: MdxLink,
  img: Img,
  Callout,
  Chart: Chart as never,
  Mermaid,
  Term,
  ToolLink,
};
