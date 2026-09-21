/** Human-readable date, e.g. "Sep 19, 2026" — never a raw ISO timestamp in the UI. */
export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}
