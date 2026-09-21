import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { QRCreator } from "@/components/qr/qr-creator";
import { getSession } from "@/lib/auth/dal";

export const metadata: Metadata = {
  title: "Create a Free QR Code",
  description: "Create a free QR code, with your logo, no watermark, no account required.",
};

export default async function CreateQrPage() {
  const session = await getSession();

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <nav className="text-sm text-muted-foreground" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-foreground">
          Home
        </Link>
        <span className="mx-1.5" aria-hidden="true">/</span>
        <span className="text-foreground">Create</span>
      </nav>

      <div className="mt-4 mb-8 space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Create a QR code</h1>
        <p className="text-muted-foreground">
          Static QR codes are free and download instantly - no account needed.{" "}
          <Link href="/qr" className="underline underline-offset-4 hover:text-foreground">
            Not sure which type to use? Browse the guides.
          </Link>
        </p>
      </div>
      <Suspense>
        <QRCreator isAuthenticated={session != null} />
      </Suspense>
    </div>
  );
}
