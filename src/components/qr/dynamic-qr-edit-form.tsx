"use client";

import { useActionState } from "react";
import { updateDynamicQrCode, type QrCodeActionState } from "@/app/(dashboard)/dashboard/qr-codes/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import type { QrCode } from "@/types/api";

const initialState: QrCodeActionState = { status: "idle" };

export function DynamicQrEditForm({ qrCode }: { qrCode: QrCode }) {
  const boundAction = updateDynamicQrCode.bind(null, qrCode.id);
  const [state, formAction, pending] = useActionState(boundAction, initialState);

  return (
    <form action={formAction} className="space-y-4">
      {state.status === "error" && state.message && (
        <Alert variant="destructive" role="alert">
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      )}
      {state.status === "success" && (
        <p className="text-sm text-muted-foreground">Saved.</p>
      )}

      <div className="space-y-2">
        <Label htmlFor="edit-name">Name</Label>
        <Input id="edit-name" name="name" defaultValue={qrCode.name} maxLength={120} required />
        {state.fieldErrors?.name && (
          <p className="text-sm text-destructive">{state.fieldErrors.name[0]}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="edit-destination">Destination URL</Label>
        <Input
          id="edit-destination"
          name="destinationUrl"
          type="url"
          defaultValue={qrCode.destinationUrl ?? ""}
          maxLength={2048}
          required
        />
        {state.fieldErrors?.destinationUrl && (
          <p className="text-sm text-destructive">{state.fieldErrors.destinationUrl[0]}</p>
        )}
        <p className="text-xs text-muted-foreground">
          The printed QR code keeps working - only where it redirects to changes.
        </p>
      </div>

      <Button type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save changes"}
      </Button>
    </form>
  );
}
