"use client";

import { useActionState, useEffect, useRef } from "react";
import { toast } from "sonner";
import { updateDynamicQrCode, type QrCodeActionState } from "@/app/(dashboard)/dashboard/qr-codes/actions";
import { Button } from "@/components/ui/button";

const initialState: QrCodeActionState = { status: "idle" };

export function DynamicQrStatusToggle({ id, status }: { id: string; status: "active" | "disabled" }) {
  const boundAction = updateDynamicQrCode.bind(null, id);
  const [state, formAction, pending] = useActionState(boundAction, initialState);
  const nextStatus = status === "active" ? "disabled" : "active";
  const requestedStatus = useRef<"active" | "disabled" | null>(null);

  useEffect(() => {
    if (state.status === "success" && requestedStatus.current) {
      toast.success(requestedStatus.current === "active" ? "QR code enabled." : "QR code disabled.");
      requestedStatus.current = null;
    } else if (state.status === "error" && state.message) {
      toast.error(state.message);
    }
  }, [state]);

  return (
    <form action={formAction} className="space-y-1" onSubmit={() => (requestedStatus.current = nextStatus)}>
      <input type="hidden" name="status" value={nextStatus} />
      <Button type="submit" variant={status === "active" ? "outline" : "default"} disabled={pending}>
        {pending ? "Saving…" : status === "active" ? "Disable QR code" : "Enable QR code"}
      </Button>
    </form>
  );
}
