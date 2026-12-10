import Link from 'next/link';

interface PaginationProps {
  /** Path of page 1, ending in a slash, for example /salary-ctc/. */
  readonly base: string;
  readonly page: number;
  readonly pages: number;
}

function href(base: string, page: number): string {
  return page === 1 ? base : `${base}page/${page}/`;
}

export function Pagination({ base, page, pages }: PaginationProps) {
  if (pages <= 1) return null;
  const item =
    'inline-flex h-9 min-w-9 items-center justify-center rounded-md border px-3 text-sm hover:bg-accent';
  return (
    <nav aria-label="Pages" className="flex flex-wrap items-center gap-2">
      {page > 1 ? (
        <Link href={href(base, page - 1)} className={item} rel="prev">
          Previous
        </Link>
      ) : null}
      {Array.from({ length: pages }, (_, index) => index + 1).map((number) =>
        number === page ? (
          <span key={number} aria-current="page" className={`${item} bg-primary text-primary-foreground`}>
            {number}
          </span>
        ) : (
          <Link key={number} href={href(base, number)} className={item}>
            {number}
          </Link>
        ),
      )}
      {page < pages ? (
        <Link href={href(base, page + 1)} className={item} rel="next">
          Next
        </Link>
      ) : null}
    </nav>
  );
}
