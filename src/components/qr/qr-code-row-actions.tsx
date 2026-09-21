"use client";

import { useState } from "react";
import { toast } from "sonner";
import { ExternalLink, Link2, MoreHorizontal, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DeleteQrDialog } from "./delete-qr-dialog";
import type { QrCode } from "@/types/api";

/** Row-level quick actions for the QR list — editing/enable-disable stay on the detail page (the deliberate "Manage" surface). */
export function QrCodeRowActions({ qrCode }: { qrCode: QrCode }) {
  const [deleteOpen, setDeleteOpen] = useState(false);

  async function handleCopyLink() {
    if (!qrCode.redirectUrl) return;
    try {
      if (!navigator.clipboard) throw new Error("Clipboard API unavailable");
      await navigator.clipboard.writeText(qrCode.redirectUrl);
      toast.success("Link copied.");
    } catch {
      toast.error("Couldn't copy the link.");
    }
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={`Actions for ${qrCode.name}`}
              onClick={(event) => event.preventDefault()}
            />
          }
        >
          <MoreHorizontal className="size-4" aria-hidden="true" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => void handleCopyLink()}>
            <Link2 aria-hidden="true" />
            Copy link
          </DropdownMenuItem>
          {qrCode.redirectUrl && (
            <DropdownMenuItem
              render={<a href={qrCode.redirectUrl} target="_blank" rel="noopener noreferrer" />}
            >
              <ExternalLink aria-hidden="true" />
              Open link
            </DropdownMenuItem>
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" onClick={() => setDeleteOpen(true)}>
            <Trash2 aria-hidden="true" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <DeleteQrDialog id={qrCode.id} name={qrCode.name} open={deleteOpen} onOpenChange={setDeleteOpen} />
    </>
  );
}
