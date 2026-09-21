import Link from "next/link";
import type { Metadata } from "next";
import { Activity, PlusCircle, QrCode, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { requireSession } from "@/lib/auth/dal";
import { getCurrentUser } from "@/lib/api/users";
import { listQrCodes } from "@/lib/api/qr-codes";
import { getUsage } from "@/lib/api/usage";
import { getAccountAnalytics } from "@/lib/api/analytics";
import { QrStatusBadge } from "@/components/qr/qr-status-badge";
import { AccountTrend } from "@/components/dashboard/account-trend";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const session = await requireSession();
  // Best-effort display niceties — the layout already falls back to the
  // verified session's own email/id if the backend is unreachable (see
  // (dashboard)/layout.tsx), so a failure here shouldn't crash this page.
  const user = await getCurrentUser(session.accessToken).catch(() => null);
  const usage = await getUsage(session.accessToken).catch(() => null);
  const accountAnalytics = await getAccountAnalytics(session.accessToken).catch(() => null);
  const name = user?.displayName ?? user?.email ?? "there";

  // Not caught: a real failure should surface the route's error.tsx with a
  // Retry, not silently render as if the account had zero QR codes.
  const recentQrCodes = await listQrCodes(session.accessToken, { limit: 5 }).then((page) => page.data);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Welcome back, {name}</h1>
          <p className="text-muted-foreground">Here&apos;s what&apos;s happening with your QR codes.</p>
        </div>
        <Button render={<Link href="/dashboard/qr-codes/new" />}>
          <PlusCircle className="size-4" aria-hidden="true" />
          Create QR
        </Button>
      </div>

      {usage && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Active dynamic QRs"
            value={`${usage.usage.dynamicQrCodes} / ${usage.limits.dynamicQrCodes}`}
            icon={QrCode}
          />
          <StatCard label="Total dynamic QRs" value={String(usage.totals.dynamicQrCodes)} icon={Sparkles} />
          <StatCard label="Total scans" value={usage.totals.scans.toLocaleString()} icon={Activity} />
          <StatCard label="Plan" value="Free" icon={QrCode} />
        </div>
      )}

      {accountAnalytics && accountAnalytics.summary.rangeScans > 0 && <AccountTrend analytics={accountAnalytics} />}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Recent QR codes</CardTitle>
          <CardDescription>QR codes you&apos;ve saved to your account.</CardDescription>
        </CardHeader>
        <CardContent>
          {recentQrCodes.length === 0 ? (
            <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed py-12 text-center">
              <QrCode className="size-8 text-muted-foreground" aria-hidden="true" />
              <div className="max-w-sm space-y-1">
                <p className="font-medium">You don&apos;t have any dynamic QR codes yet.</p>
                <p className="text-sm text-muted-foreground">
                  A dynamic QR code lets you edit its destination and see scan analytics after it&apos;s
                  printed - create one to track how it&apos;s used.
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-2">
                <Button size="sm" render={<Link href="/dashboard/qr-codes/new" />}>
                  Create your first dynamic QR code
                </Button>
                <Button size="sm" variant="outline" render={<Link href="/create" />}>
                  Or make a free static QR
                </Button>
              </div>
            </div>
          ) : (
            <div className="divide-y rounded-lg border">
              {recentQrCodes.map((qr) => (
                <Link
                  key={qr.id}
                  href={`/dashboard/qr-codes/${qr.id}`}
                  className="flex items-center justify-between gap-4 px-4 py-3 transition-colors hover:bg-muted/50 first:rounded-t-lg last:rounded-b-lg"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium">{qr.name}</p>
                    <p className="truncate text-xs text-muted-foreground">created {formatDate(qr.createdAt)}</p>
                  </div>
                  <QrStatusBadge status={qr.status} className="shrink-0" />
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon: typeof QrCode;
}) {
  return (
    <Card>
      <CardContent className="flex items-center gap-3 py-2">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Icon className="size-4" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-xs text-muted-foreground">{label}</p>
          <p className="text-lg font-semibold tracking-tight">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}
