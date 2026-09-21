"use client";

import { useActionState } from "react";
import { Trash2 } from "lucide-react";
import { deleteDynamicQrCode, type QrCodeActionState } from "@/app/(dashboard)/dashboard/qr-codes/actions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const initialState: QrCodeActionState = { status: "idle" };

interface DeleteQrDialogProps {
  id: string;
  name: string;
  /** Renders the default destructive button when omitted (the detail page's "Danger zone"). */
  trigger?: React.ReactElement;
  /**
   * Fully-controlled mode: omit `trigger` and drive `open` externally instead
   * — used when the thing that opens this dialog isn't a plain button (e.g.
   * a dropdown menu item, which can't itself be a `DialogTrigger` without
   * fighting the menu's own close-on-select behavior).
   */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/**
 * Accessible, keyboard-manageable replacement for `window.confirm` (section
 * 18/38 of the Sprint 6 brief): focus is trapped in the dialog, Escape and
 * the overlay both cancel, and the copy states plainly what will and won't
 * happen — no bare "Are you sure?".
 */
export function DeleteQrDialog({ id, name, trigger, open, onOpenChange }: DeleteQrDialogProps) {
  const [state, formAction, pending] = useActionState(deleteDynamicQrCode.bind(null, id), initialState);
  const controlled = open !== undefined;

  return (
    <Dialog {...(controlled ? { open, onOpenChange } : {})}>
      {!controlled && (
        <DialogTrigger
          render={
            trigger ?? (
              <Button type="button" variant="destructive">
                <Trash2 className="size-4" aria-hidden="true" />
                Delete QR code
              </Button>
            )
          }
        />
      )}
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete &ldquo;{name}&rdquo;?</DialogTitle>
          <DialogDescription>
            This QR code, its saved appearance, and its scan analytics will be permanently deleted. The
            printed code will stop working immediately. This can&apos;t be undone.
          </DialogDescription>
        </DialogHeader>
        {state.status === "error" && state.message && (
          <p role="alert" className="text-sm text-destructive">
            {state.message}
          </p>
        )}
        <DialogFooter>
          <DialogClose render={<Button type="button" variant="outline" />}>Cancel</DialogClose>
          <form action={formAction}>
            <Button type="submit" variant="destructive" disabled={pending} className="w-full">
              {pending ? "Deleting…" : "Delete"}
            </Button>
          </form>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
