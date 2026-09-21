"use client";

import { RouteError } from "@/components/dashboard/route-error";

export default function QrCodesError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <RouteError error={error} reset={reset} description="Couldn't load your QR codes." />;
}
