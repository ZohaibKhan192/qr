import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AnalyticsTimeseriesChart } from "@/components/qr/analytics-timeseries-chart";
import type { AccountAnalytics } from "@/types/api";

/**
 * The dashboard's "high-level metrics + lightweight trend" view — deep
 * per-device/browser/OS breakdowns and date-range controls stay on each
 * QR's own detail page (see `QrAnalyticsDashboard`) so this doesn't
 * duplicate that page, just gives an at-a-glance shape of recent activity
 * across every owned dynamic QR code.
 */
export function AccountTrend({ analytics }: { analytics: AccountAnalytics }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Scans across all QR codes</CardTitle>
        <CardDescription>Last 30 days, all owned dynamic QR codes combined.</CardDescription>
      </CardHeader>
      <CardContent>
        <AnalyticsTimeseriesChart points={analytics.timeseries} />
      </CardContent>
    </Card>
  );
}
