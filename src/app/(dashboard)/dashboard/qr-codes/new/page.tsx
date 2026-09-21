import { Suspense } from "react";
import type { Metadata } from "next";
import { QRCreator } from "@/components/qr/qr-creator";
import { requireSession } from "@/lib/auth/dal";
import { getUsage } from "@/lib/api/usage";

export const metadata: Metadata = { title: "Create QR Code" };

export default async function NewQrCodePage() {
  const session = await requireSession();
  // Only gates the dynamic-QR branch of QRCreator (see its usage prop) — a
  // failure here must never block static QR creation, so it degrades to
  // "usage unknown" rather than an error page; the backend's DB trigger is
  // the real enforcement regardless of whether this pre-check loaded.
  const usage = await getUsage(session.accessToken).catch(() => null);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Create QR code</h1>
        <p className="text-muted-foreground">
          Create and save a QR code to your account, or go dynamic to edit its destination later.
        </p>
      </div>
      <Suspense>
        <QRCreator isAuthenticated usage={usage} />
      </Suspense>
    </div>
  );
}
