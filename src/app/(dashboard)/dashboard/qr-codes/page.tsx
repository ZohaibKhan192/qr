import Link from "next/link";
import type { Metadata } from "next";
import { QrCode } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { requireSession } from "@/lib/auth/dal";
import { listQrCodes } from "@/lib/api/qr-codes";
import { getUsage } from "@/lib/api/usage";
import { QrCodeList } from "@/components/qr/qr-code-list";
import { MutationToast } from "@/components/qr/mutation-toast";

export const metadata: Metadata = { title: "QR Codes" };

export default async function QrCodesPage() {
  const session = await requireSession();
  // Not caught here: a real failure should surface this route's error.tsx
  // with a Retry, not silently render as if the account had zero QR codes.
  const page = await listQrCodes(session.accessToken, { limit: 50 });
  // Usage is a best-effort UX hint (see qr-codes/new/page.tsx's identical
  // comment) — never the actual enforcement, so it's safe to degrade.
  const usage = await getUsage(session.accessToken).catch(() => null);
  const qrCodes = page.data;

  return (
    <div className="space-y-6">
      <MutationToast paramName="deleted" message="QR code deleted." />
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">QR Codes</h1>
          <p className="text-muted-foreground">Manage the QR codes saved to your account.</p>
          {usage && (
            <p className="mt-1 text-sm text-muted-foreground">
              Dynamic QR codes: {usage.usage.dynamicQrCodes} / {usage.limits.dynamicQrCodes} active
            </p>
          )}
        </div>
        <Button render={<Link href="/dashboard/qr-codes/new" />}>Create QR</Button>
      </div>

      {qrCodes.length === 0 ? (
        <Card>
          <CardContent>
            <div className="flex flex-col items-center gap-3 py-16 text-center">
              <QrCode className="size-10 text-muted-foreground" aria-hidden="true" />
              <div>
                <p className="font-medium">You don&apos;t have any QR codes yet.</p>
                <p className="text-sm text-muted-foreground">
                  Create your first QR code to see it here.
                </p>
              </div>
              <Button render={<Link href="/dashboard/qr-codes/new" />}>
                Create your first QR code
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <QrCodeList qrCodes={qrCodes} />
      )}
    </div>
  );
}
