import type { AnalyticsRange } from "@/types/api";

export type RangePresetKey = "7d" | "30d" | "90d";

export const RANGE_PRESETS: Array<{ key: RangePresetKey; label: string; days: number }> = [
  { key: "7d", label: "Last 7 days", days: 7 },
  { key: "30d", label: "Last 30 days", days: 30 },
  { key: "90d", label: "Last 90 days", days: 90 },
];

export const DEFAULT_RANGE_PRESET: RangePresetKey = "30d";

function toUtcDateString(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Matches the backend's own UTC day-range semantics (analytics.schemas.ts) — always ends "today" in UTC. */
export function presetToRange(key: RangePresetKey): AnalyticsRange {
  const preset = RANGE_PRESETS.find((p) => p.key === key) ?? RANGE_PRESETS[1]!;
  const to = new Date();
  const from = new Date(to.getTime() - (preset.days - 1) * 86_400_000);
  return { from: toUtcDateString(from), to: toUtcDateString(to) };
}
