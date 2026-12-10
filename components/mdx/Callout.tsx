import { Callout as FumadocsCallout } from 'fumadocs-ui/components/callout';
import type { ReactNode } from 'react';

type FumadocsType = 'info' | 'warn' | 'error' | 'success' | 'warning' | 'idea';

const TYPES: Readonly<Record<string, FumadocsType>> = {
  info: 'info',
  note: 'info',
  warning: 'warning',
  warn: 'warning',
  caution: 'warning',
  danger: 'error',
  error: 'error',
  success: 'success',
  tip: 'idea',
  idea: 'idea',
};

interface CalloutProps {
  readonly type?: string;
  readonly title?: ReactNode;
  readonly children?: ReactNode;
}

/** Fumadocs callout with the extra type names posts use (note, tip, danger). */
export function Callout({ type = 'info', title, children }: CalloutProps) {
  return (
    <FumadocsCallout type={TYPES[type] ?? 'info'} title={title}>
      {children}
    </FumadocsCallout>
  );
}
