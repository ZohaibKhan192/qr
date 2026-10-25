import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { QRCreator } from "@/components/qr/qr-creator";
import { PageHeader } from "@/components/marketing/page-header";
import { AdSlot } from "@/components/ads/ad-slot";

export const metadata: Metadata = {
  title: "Create a Free QR Code",
  description:
    "Create a free QR code with your logo and colors. No sign-up, no watermark, and it never expires.",
};

export default function CreateQrPage() {
  return (
    <>
      <PageHeader
        crumbs={[{ href: "/", label: "Home" }, { label: "Generator" }]}
        title="Create a QR code"
        description={
          <>
            Free, unlimited, and it never expires.{" "}
            <Link href="/qr" className="font-semibold text-brand-highlight underline-offset-4 hover:underline">
              Not sure which type to use?
            </Link>
          </>
        }
        className="pb-16"
      />
      <div className="relative mx-auto -mt-10 max-w-6xl px-4 pb-16 sm:px-6 lg:px-8">
        <Suspense>
          <QRCreator />
        </Suspense>
        <AdSlot placement="create" className="mx-auto mt-14 max-w-4xl" />
      </div>
    </>
  );
}
