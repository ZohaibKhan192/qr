export interface BreakdownEntry {
  label: string;
  count: number;
}

/**
 * A labeled list with a proportional bar per entry — never color-only
 * (every entry's label/count/percentage is real text, the bar is a
 * decorative `aria-hidden` enhancement, not the only way to read a value).
 */
export function AnalyticsBreakdown({ title, entries }: { title: string; entries: BreakdownEntry[] }) {
  if (entries.length === 0) {
    return (
      <div>
        <h3 className="text-sm font-medium">{title}</h3>
        <p className="mt-1 text-sm text-muted-foreground">No data for this range.</p>
      </div>
    );
  }

  const total = entries.reduce((sum, entry) => sum + entry.count, 0);
  const max = Math.max(...entries.map((entry) => entry.count));

  return (
    <div>
      <h3 className="text-sm font-medium">{title}</h3>
      <ul className="mt-2 space-y-2">
        {entries.map((entry) => {
          const sharePct = total === 0 ? 0 : Math.round((entry.count / total) * 100);
          const barPct = max === 0 ? 0 : Math.round((entry.count / max) * 100);
          return (
            <li key={entry.label} className="text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate">{entry.label}</span>
                <span className="shrink-0 text-xs text-muted-foreground">
                  {entry.count.toLocaleString()} ({sharePct}%)
                </span>
              </div>
              <div className="mt-1 h-1.5 rounded-full bg-muted" aria-hidden="true">
                <div className="h-full rounded-full bg-primary" style={{ width: `${barPct}%` }} />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
