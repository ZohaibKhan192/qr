import Link from "next/link";
import { CircleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

/**
 * Blocks dynamic QR creation once the caller's plan limit is reached, with a
 * clear explanation and a real next step (freeing a slot) — never a silent
 * no-op and never a fake "upgrade" button, since there is no paid plan to
 * upgrade to yet (see docs/backend/07_DATABASE_SCHEMA.md, Sprint 4.1).
 */
export function DynamicQrLimitReached({ limit }: { limit: number }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <CircleAlert className="size-4 text-muted-foreground" aria-hidden="true" />
          You&apos;ve reached your free limit of {limit} dynamic QR codes
        </CardTitle>
        <CardDescription>
          Disable or delete an existing dynamic QR code to free up a slot, then try again.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button variant="outline" render={<Link href="/dashboard/qr-codes" />}>
          Manage your QR codes
        </Button>
      </CardContent>
    </Card>
  );
}
