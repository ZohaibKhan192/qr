"use client";

import { useRef, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { AnalyticsTimeseriesChart } from "./analytics-timeseries-chart";
import { AnalyticsBreakdown } from "./analytics-breakdown";
import { fetchQrCodeAnalytics } from "@/app/(dashboard)/dashboard/qr-codes/[id]/analytics-actions";
import { DEFAULT_RANGE_PRESET, RANGE_PRESETS, presetToRange, type RangePresetKey } from "@/lib/analytics/range-presets";
import type { QrCodeAnalytics } from "@/types/api";

function formatChangeLabel(pct: number | null): string {
  if (pct === null) return "New";
  if (pct === 0) return "No change";
  return `${pct > 0 ? "+" : ""}${pct}%`;
}

function changeTone(pct: number | null): string {
  if (pct === null || pct === 0) return "text-muted-foreground";
  return pct > 0 ? "text-emerald-600 dark:text-emerald-400" : "text-destructive";
}

function deviceLabel(type: string): string {
  return type.charAt(0).toUpperCase() + type.slice(1);
}

export function QrAnalyticsDashboard({
  qrCodeId,
  initialAnalytics,
  initialErrorMessage,
}: {
  qrCodeId: string;
  initialAnalytics: QrCodeAnalytics | null;
  initialErrorMessage: string | null;
}) {
  const [rangeKey, setRangeKey] = useState<RangePresetKey>(DEFAULT_RANGE_PRESET);
  const [analytics, setAnalytics] = useState<QrCodeAnalytics | null>(initialAnalytics);
  const [errorMessage, setErrorMessage] = useState<string | null>(initialErrorMessage);
  const [isPending, startTransition] = useTransition();
  // Guards against a stale, slower-to-resolve request overwriting a newer
  // one's result if the caller changes the range again before the first
  // response lands.
  const latestRequestId = useRef(0);

  function load(key: RangePresetKey) {
    const requestId = ++latestRequestId.current;
    startTransition(async () => {
      const result = await fetchQrCodeAnalytics(qrCodeId, presetToRange(key));
      if (requestId !== latestRequestId.current) return;

      if (result.ok) {
        setAnalytics(result.data);
        setErrorMessage(null);
      } else {
        setErrorMessage(result.message);
      }
    });
  }

  function handleRangeChange(value: string) {
    setRangeKey(value as RangePresetKey);
    load(value as RangePresetKey);
  }

  return (
    <div className="space-y-4">
      <Tabs value={rangeKey} onValueChange={handleRangeChange}>
        <TabsList>
          {RANGE_PRESETS.map((preset) => (
            <TabsTrigger key={preset.key} value={preset.key}>
              {preset.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {errorMessage && (
        <div className="flex items-center justify-between gap-4 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm">
          <span>{errorMessage}</span>
          <Button type="button" variant="outline" size="sm" onClick={() => load(rangeKey)} disabled={isPending}>
            Retry
          </Button>
        </div>
      )}

      {analytics && (
        <div aria-busy={isPending} className={isPending ? "space-y-4 opacity-60 transition-opacity" : "space-y-4"}>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-lg border p-3">
              <p className="text-xs text-muted-foreground">Total scans</p>
              <p className="text-xl font-semibold tracking-tight" data-testid="stat-total-scans">
                {analytics.summary.totalScans.toLocaleString()}
              </p>
            </div>
            <div className="rounded-lg border p-3">
              <p className="text-xs text-muted-foreground">Scans in range</p>
              <p className="text-xl font-semibold tracking-tight" data-testid="stat-range-scans">
                {analytics.summary.rangeScans.toLocaleString()}
              </p>
              <p className={`text-xs ${changeTone(analytics.summary.previousPeriod.scansChangePct)}`}>
                {formatChangeLabel(analytics.summary.previousPeriod.scansChangePct)} vs previous period
              </p>
            </div>
            <div className="rounded-lg border p-3">
              <p className="text-xs text-muted-foreground">Unique scans</p>
              <p className="text-xl font-semibold tracking-tight" data-testid="stat-unique-scans">
                {analytics.summary.rangeUniqueScans.toLocaleString()}
              </p>
              <p className={`text-xs ${changeTone(analytics.summary.previousPeriod.uniqueScansChangePct)}`}>
                {formatChangeLabel(analytics.summary.previousPeriod.uniqueScansChangePct)} vs previous period
              </p>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            &ldquo;Unique scans&rdquo; counts distinct hashed-IP fingerprints. That hash rotates daily for
            privacy, so a visitor scanning on more than one day is counted more than once - this is a
            same-period fingerprint count, not a lifetime visitor count.
          </p>

          {analytics.summary.rangeScans === 0 ? (
            <p className="text-sm text-muted-foreground">
              {analytics.summary.totalScans === 0
                ? "No scans yet. Your analytics will appear here once someone scans this QR code."
                : "No scans in this date range. Try a longer range to see this QR code's history."}
            </p>
          ) : (
            <>
              <AnalyticsTimeseriesChart points={analytics.timeseries} />
              <Separator />
              <div className="grid gap-4 sm:grid-cols-3">
                <AnalyticsBreakdown
                  title="Device"
                  entries={analytics.devices.map((d) => ({ label: deviceLabel(d.type), count: d.count }))}
                />
                <AnalyticsBreakdown
                  title="Browser"
                  entries={analytics.browsers.map((b) => ({ label: b.name, count: b.count }))}
                />
                <AnalyticsBreakdown
                  title="Operating system"
                  entries={analytics.operatingSystems.map((o) => ({ label: o.name, count: o.count }))}
                />
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
