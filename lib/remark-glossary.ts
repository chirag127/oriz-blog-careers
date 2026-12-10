// Remark plugin: wraps the first use of each glossary term in a <Term id="..."> MDX element.
// Skips headings, links, code and other JSX so it never nests interactive elements.
import { GLOSSARY, type GlossaryTerm } from './glossary';

export interface MdNode {
  type: string;
  value?: string;
  name?: string | null;
  children?: MdNode[];
  attributes?: { type: string; name: string; value: string }[];
}

const SKIP = new Set([
  'heading',
  'link',
  'linkReference',
  'inlineCode',
  'code',
  'mdxJsxTextElement',
  'mdxJsxFlowElement',
  'mdxFlowExpression',
  'mdxTextExpression',
  'html',
]);

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const PATTERNS = GLOSSARY.map((term) => ({
  term,
  regex: new RegExp(
    `(?<![\\w-])(${[...term.match]
      .sort((a, b) => b.length - a.length)
      .map(escapeRegExp)
      .join('|')})(?![\\w-])`,
  ),
}));

function earliest(
  text: string,
  used: Set<string>,
): { term: GlossaryTerm; index: number; length: number } | null {
  let best: { term: GlossaryTerm; index: number; length: number } | null = null;
  for (const { term, regex } of PATTERNS) {
    if (used.has(term.id)) continue;
    const match = regex.exec(text);
    if (match?.[1] && (!best || match.index < best.index)) {
      best = { term, index: match.index, length: match[1].length };
    }
  }
  return best;
}

function walk(node: MdNode, used: Set<string>): void {
  const children = node.children;
  if (!children) return;
  for (let i = 0; i < children.length; i += 1) {
    const child = children[i];
    if (!child) continue;
    if (SKIP.has(child.type)) continue;
    if (child.type === 'text' && typeof child.value === 'string') {
      const hit = earliest(child.value, used);
      if (!hit) continue;
      used.add(hit.term.id);
      const before = child.value.slice(0, hit.index);
      const word = child.value.slice(hit.index, hit.index + hit.length);
      const after = child.value.slice(hit.index + hit.length);
      const replacement: MdNode[] = [];
      if (before) replacement.push({ type: 'text', value: before });
      replacement.push({
        type: 'mdxJsxTextElement',
        name: 'Term',
        attributes: [{ type: 'mdxJsxAttribute', name: 'id', value: hit.term.id }],
        children: [{ type: 'text', value: word }],
      });
      if (after) replacement.push({ type: 'text', value: after });
      children.splice(i, 1, ...replacement);
      // Continue with the text after the term, which may hold other terms.
      i += before ? 1 : 0;
      continue;
    }
    walk(child, used);
  }
}

export function remarkGlossary() {
  return (tree: MdNode): void => {
    walk(tree, new Set());
  };
}
