"use client";

import { useActionState, useState } from "react";
import { createDynamicQrCode, type QrCodeActionState } from "@/app/(dashboard)/dashboard/qr-codes/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";

const initialState: QrCodeActionState = { status: "idle" };

export function DynamicQrCreateForm() {
  const [state, formAction, pending] = useActionState(createDynamicQrCode, initialState);
  // One key per form mount — reused across retries of the same submission
  // (see actions.ts) instead of a new key per click, so a double-click or
  // browser retry can never create two QR codes.
  const [idempotencyKey] = useState(() => crypto.randomUUID());

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Dynamic URL QR code</CardTitle>
        <CardDescription>
          The printed QR always points to QRForge - you can change where it redirects any time,
          without reprinting it.
        </CardDescription>
      </CardHeader>
      <form action={formAction}>
        <CardContent className="space-y-4">
          {state.status === "error" && state.message && (
            <Alert variant="destructive" role="alert">
              <AlertDescription>{state.message}</AlertDescription>
            </Alert>
          )}

          <input type="hidden" name="idempotencyKey" value={idempotencyKey} />

          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input id="name" name="name" required maxLength={120} placeholder="My Website" />
            {state.fieldErrors?.name && (
              <p className="text-sm text-destructive">{state.fieldErrors.name[0]}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="destinationUrl">Destination URL</Label>
            <Input
              id="destinationUrl"
              name="destinationUrl"
              type="url"
              required
              maxLength={2048}
              placeholder="https://example.com"
            />
            {state.fieldErrors?.destinationUrl && (
              <p className="text-sm text-destructive">{state.fieldErrors.destinationUrl[0]}</p>
            )}
            <p className="text-xs text-muted-foreground">You can change this later.</p>
          </div>

          <Button type="submit" disabled={pending}>
            {pending ? "Creating…" : "Create dynamic QR code"}
          </Button>
        </CardContent>
      </form>
    </Card>
  );
}
