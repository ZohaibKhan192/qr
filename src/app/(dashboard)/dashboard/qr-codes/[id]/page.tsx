import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { requireSession } from "@/lib/auth/dal";
import { getQrAnalytics, getQrCode } from "@/lib/api/qr-codes";
import { ApiError } from "@/lib/api/errors";
import { DynamicQrCustomizer } from "@/components/qr/dynamic-qr-preview-panel";
import { DynamicQrEditForm } from "@/components/qr/dynamic-qr-edit-form";
import { DynamicQrStatusToggle } from "@/components/qr/dynamic-qr-status-toggle";
import { DeleteQrDialog } from "@/components/qr/delete-qr-dialog";
import { QrStatusBadge } from "@/components/qr/qr-status-badge";
import { CopyUrlButton } from "@/components/qr/copy-url-button";
import { QrAnalyticsDashboard } from "@/components/qr/qr-analytics-dashboard";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "QR Code" };

export default async function QrCodeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await requireSession();

  let qrCode;
  try {
    qrCode = await getQrCode(session.accessToken, id);
  } catch (error) {
    if (error instanceof ApiError && (error.status === 404 || error.status === 400)) {
      notFound();
    }
    throw error;
  }

  // Analytics is a nice-to-have, not the page's core correctness surface —
  // a failure here must never take down the detail page itself. The client
  // dashboard below re-fetches directly (via a Server Action) whenever the
  // date range changes, so this initial fetch only needs the default range.
  let analytics = null;
  let analyticsErrorMessage: string | null = null;
  try {
    analytics = await getQrAnalytics(session.accessToken, id);
  } catch {
    analyticsErrorMessage = "Analytics aren't available right now.";
  }

  return (
    <div className="space-y-6">
      <Link
        href="/dashboard/qr-codes"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-3.5" aria-hidden="true" />
        Back to QR codes
      </Link>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{qrCode.name}</h1>
          <p className="text-muted-foreground">
            Dynamic QR code · created {formatDate(qrCode.createdAt)}
          </p>
        </div>
        <QrStatusBadge status={qrCode.status} />
      </div>

      {qrCode.redirectUrl && (
        <DynamicQrCustomizer
          qrCode={qrCode}
          editDestinationSlot={
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Edit destination</CardTitle>
              </CardHeader>
              <CardContent>
                <DynamicQrEditForm qrCode={qrCode} />
              </CardContent>
            </Card>
          }
        />
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-4">
                <span className="text-muted-foreground">Short URL</span>
                {qrCode.redirectUrl && (
                  <div className="flex shrink-0 gap-1.5">
                    <CopyUrlButton url={qrCode.redirectUrl} />
                    <Button type="button" variant="outline" size="sm" render={<a href={qrCode.redirectUrl} target="_blank" rel="noopener noreferrer" />}>
                      <ExternalLink className="size-3.5" aria-hidden="true" />
                      Open
                    </Button>
                  </div>
                )}
              </div>
              <p className="truncate font-medium" data-testid="short-url" title={qrCode.redirectUrl ?? undefined}>
                {qrCode.redirectUrl}
              </p>
            </div>
            <Separator />
            <div className="flex justify-between gap-4">
              <span className="shrink-0 text-muted-foreground">Destination</span>
              <span
                className="truncate text-right font-medium"
                data-testid="destination-url"
                title={qrCode.destinationUrl ?? undefined}
              >
                {qrCode.destinationUrl}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Mode</span>
              <span className="font-medium">{qrCode.mode}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Manage</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap items-start gap-3">
            <DynamicQrStatusToggle id={qrCode.id} status={qrCode.status} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Scan activity</CardTitle>
          </CardHeader>
          <CardContent>
            <QrAnalyticsDashboard
              qrCodeId={qrCode.id}
              initialAnalytics={analytics}
              initialErrorMessage={analyticsErrorMessage}
            />
          </CardContent>
        </Card>

        <Card className="border-destructive/30">
          <CardHeader>
            <CardTitle className="text-base text-destructive">Danger zone</CardTitle>
          </CardHeader>
          <CardContent>
            <DeleteQrDialog id={qrCode.id} name={qrCode.name} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
