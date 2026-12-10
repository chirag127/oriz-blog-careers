import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col gap-4 py-16 text-center">
      <h1 className="text-3xl font-bold">Page not found</h1>
      <p className="text-muted-foreground">This careers guide does not exist or has moved.</p>
      <p>
        <Link href="/" className="underline underline-offset-4">
          Go to the careers home
        </Link>
      </p>
    </div>
  );
}
