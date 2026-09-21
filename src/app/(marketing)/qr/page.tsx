import Link from "next/link";
import type { Metadata } from "next";
import { QR_TYPES } from "@/constants/qr-types";
import { QR_GUIDES } from "@/content/qr-guides";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "QR Code Guides",
  description: "How each QR code type works, what it's for, and how to avoid a code that won't scan.",
};

export default function QrGuidesIndexPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <nav className="text-sm text-muted-foreground" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-foreground">
          Home
        </Link>
        <span className="mx-1.5" aria-hidden="true">/</span>
        <span className="text-foreground">Guides</span>
      </nav>

      <div className="mt-4 mb-10 space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">QR code guides</h1>
        <p className="max-w-2xl text-muted-foreground">
          What each QR code type is for, the fields it needs, and how to keep it scannable.
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {QR_TYPES.map((qrType) => (
          <Link key={qrType.value} href={`/qr/${qrType.value}`} className="group">
            <Card className="h-full transition-all group-hover:-translate-y-0.5 group-hover:border-brand-info/50">
              <CardHeader>
                <span className="flex size-10 items-center justify-center rounded-lg bg-brand-accent/10 text-brand-accent">
                  <qrType.icon className="size-5" aria-hidden="true" />
                </span>
                <CardTitle className="pt-2 text-lg">{qrType.label}</CardTitle>
                <CardDescription>{QR_GUIDES[qrType.value].tagline}</CardDescription>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
