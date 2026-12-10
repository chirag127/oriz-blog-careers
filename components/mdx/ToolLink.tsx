import { ArrowUpRight, Calculator } from 'lucide-react';
import { toolHref } from '@/lib/site';

interface ToolLinkProps {
  readonly app: string;
  readonly tool: string;
  readonly label: string;
}

/** A card that links to a free Oriz tool. */
export function ToolLink({ app, tool, label }: ToolLinkProps) {
  return (
    <a
      href={toolHref(app, tool)}
      className="card-hover not-prose my-5 flex items-center gap-3 rounded-xl border bg-card p-4 text-card-foreground no-underline hover:border-foreground/30 hover:bg-accent"
    >
      <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground">
        <Calculator className="size-5" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-medium">{label}</span>
        <span className="block text-sm text-muted-foreground">Free Oriz tool. Runs in your browser.</span>
      </span>
      <ArrowUpRight className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
    </a>
  );
}
