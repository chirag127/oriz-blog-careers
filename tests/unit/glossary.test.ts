import { describe, expect, it } from 'vitest';
import { type MdNode, remarkGlossary } from '@/lib/remark-glossary';

function paragraph(text: string): MdNode {
  return { type: 'root', children: [{ type: 'paragraph', children: [{ type: 'text', value: text }] }] };
}

const transform = remarkGlossary();

describe('remarkGlossary', () => {
  it('wraps only the first use of each term', () => {
    const tree = paragraph('Your CTC includes EPF. CTC again.');
    transform(tree);
    const children = tree.children?.[0]?.children ?? [];
    const terms = children.filter((node) => node.name === 'Term');
    expect(terms.map((node) => node.attributes?.[0]?.value)).toEqual(['ctc', 'epf']);
    expect(children.map((node) => node.value ?? node.children?.[0]?.value).join('')).toBe(
      'Your CTC includes EPF. CTC again.',
    );
  });

  it('skips headings and links', () => {
    const tree: MdNode = {
      type: 'root',
      children: [
        { type: 'heading', children: [{ type: 'text', value: 'CTC' }] },
        { type: 'paragraph', children: [{ type: 'link', children: [{ type: 'text', value: 'EPF' }] }] },
      ],
    };
    transform(tree);
    expect(JSON.stringify(tree)).not.toContain('"Term"');
  });

  it('does not match inside other words', () => {
    const tree = paragraph('UNEPFO and CTCs');
    transform(tree);
    expect(JSON.stringify(tree)).not.toContain('"Term"');
  });
});
