import type { ReactNode } from 'react';
import { GLOSSARY } from '@/lib/glossary';

interface TermProps {
  readonly id: string;
  readonly children?: ReactNode;
}

/** Glossary popover on the first use of a term. Native Popover API: works without JavaScript. */
export function Term({ id, children }: TermProps) {
  const term = GLOSSARY.find((item) => item.id === id);
  if (!term) return <>{children}</>;
  const popoverId = `term-${id}`;
  return (
    <>
      <button
        type="button"
        popoverTarget={popoverId}
        className="cursor-help rounded-sm font-[inherit] text-inherit underline decoration-dotted decoration-from-font underline-offset-4 hover:decoration-solid focus-visible:outline-2 focus-visible:outline-ring"
      >
        {children}
      </button>
      <span
        id={popoverId}
        popover="auto"
        role="note"
        className="term-popover rounded-xl border bg-popover p-4 text-sm leading-relaxed text-popover-foreground shadow-lg"
      >
        <strong className="mb-1 block text-base">{term.term}</strong>
        {term.definition}
      </span>
    </>
  );
}
