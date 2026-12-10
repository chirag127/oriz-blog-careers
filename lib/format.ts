/** 2026-12-11 -> 11 December 2026 (en-IN, fixed UTC so the build is the same on every machine). */
export function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function formatNumber(value: number): string {
  return value.toLocaleString('en-IN');
}
