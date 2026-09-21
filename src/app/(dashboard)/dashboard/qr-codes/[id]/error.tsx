"use client";

import { RouteError } from "@/components/dashboard/route-error";

export default function QrCodeDetailError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <RouteError error={error} reset={reset} description="Couldn't load this QR code." />;
}
