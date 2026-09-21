import Link from "next/link";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LOGIN_ROUTE, SIGNUP_ROUTE } from "@/constants/routes";

/**
 * Blocks dynamic QR creation for anonymous visitors with a clear
 * explanation and two concrete next steps — never a silent no-op. Static
 * QR generation is completely unaffected (this only ever renders when the
 * visitor has explicitly selected the Dynamic tab).
 */
export function DynamicQrAuthGate({ nextPath }: { nextPath: string }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Lock className="size-4 text-muted-foreground" aria-hidden="true" />
          Sign in to create a dynamic QR code
        </CardTitle>
        <CardDescription>
          Dynamic QR codes require an account so you can edit the destination and view scan
          activity later.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-3">
        <Button render={<Link href={`${LOGIN_ROUTE}?next=${encodeURIComponent(nextPath)}`} />}>
          Sign in
        </Button>
        <Button variant="outline" render={<Link href={SIGNUP_ROUTE} />}>
          Create account
        </Button>
      </CardContent>
    </Card>
  );
}
