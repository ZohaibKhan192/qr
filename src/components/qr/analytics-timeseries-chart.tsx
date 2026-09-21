import type { AnalyticsTimeseriesPoint } from "@/types/api";

/**
 * Keeps bars legible even at 90 points on a narrow screen: the chart
 * scrolls horizontally instead of shrinking bars past a readable width
 * (dataviz skill: never shrink a chart until it's unreadable).
 */
const MIN_COLUMN_WIDTH_PX = 10;

function dayLabel(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

/**
 * Total scans (light) with a darker inner bar for unique scans layered on
 * top from the same baseline — since unique scans can never exceed total
 * scans, the darker portion always reads as "the unique share of the
 * total," without needing a second full-height series or a legend-heavy
 * multi-color chart. Ships with a visually-hidden data table (per the
 * existing pattern in this codebase) so the same data is available to
 * screen readers/no-JS without relying on hover tooltips.
 */
export function AnalyticsTimeseriesChart({ points }: { points: AnalyticsTimeseriesPoint[] }) {
  const max = Math.max(1, ...points.map((p) => p.scans));
  const first = points[0];
  const last = points[points.length - 1];

  return (
    <div>
      <div className="overflow-x-auto">
        <div
          className="flex h-32 items-end gap-1"
          style={{ minWidth: `${points.length * MIN_COLUMN_WIDTH_PX}px` }}
          role="img"
          aria-label={first && last ? `Scans from ${dayLabel(first.date)} to ${dayLabel(last.date)}` : "Scans"}
        >
          {points.map((point) => {
            const scansHeightPct = Math.max(2, Math.round((point.scans / max) * 100));
            const uniqueOfScansPct = point.scans === 0 ? 0 : Math.round((point.uniqueScans / point.scans) * 100);
            return (
              <div
                key={point.date}
                className="group relative min-w-[6px] flex-1"
                title={`${dayLabel(point.date)}: ${point.scans} scan${point.scans === 1 ? "" : "s"}, ${point.uniqueScans} unique`}
              >
                <div className="relative w-full rounded-t-sm bg-primary/25" style={{ height: `${scansHeightPct}%` }}>
                  <div
                    className="absolute inset-x-0 bottom-0 rounded-t-sm bg-primary"
                    style={{ height: `${uniqueOfScansPct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <div className="mt-1 flex justify-between text-xs text-muted-foreground">
        <span>{first ? dayLabel(first.date) : ""}</span>
        <span>{last ? dayLabel(last.date) : ""}</span>
      </div>
      <div className="mt-2 flex items-center gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="size-2 rounded-sm bg-primary/25" aria-hidden="true" />
          Scans
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2 rounded-sm bg-primary" aria-hidden="true" />
          Unique
        </span>
      </div>
      <table className="sr-only">
        <caption>Scans per day</caption>
        <thead>
          <tr>
            <th scope="col">Date</th>
            <th scope="col">Scans</th>
            <th scope="col">Unique scans</th>
          </tr>
        </thead>
        <tbody>
          {points.map((point) => (
            <tr key={point.date}>
              <td>{dayLabel(point.date)}</td>
              <td>{point.scans}</td>
              <td>{point.uniqueScans}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
