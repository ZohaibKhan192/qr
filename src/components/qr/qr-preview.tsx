"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Check, Copy, Download, QrCode } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useQrCode } from "@/hooks/use-qr-code";
import type { QRCustomization } from "@/lib/qr/customization";
import type { QRType } from "@/types/qr";

interface QRPreviewProps {
  payload: string | null;
  customization: QRCustomization;
  type: QRType | null;
  footerNote?: string;
}

function filenameFor(type: QRType | null): string {
  const date = new Date().toISOString().slice(0, 10);
  return `qrforge-${type ?? "code"}-${date}`;
}

export function QRPreview({ payload, customization, type, footerNote }: QRPreviewProps) {
  const { containerRef, error, isReady, download, copyPngToClipboard, canCopyToClipboard } =
    useQrCode({ payload, customization });
  const [copied, setCopied] = useState(false);

  async function handleDownload(extension: "png" | "svg") {
    await download(extension, filenameFor(type));
  }

  async function handleCopy() {
    const copiedOk = await copyPngToClipboard();
    if (copiedOk) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } else {
      toast.error("Copying to the clipboard isn't supported in this browser.");
    }
  }

  const showPlaceholder = !payload;
  const showError = Boolean(payload && error);
  const showCode = Boolean(payload && !error);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">Preview</CardTitle>
          {showCode && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-success/10 px-3 py-1 text-xs font-bold text-brand-success">
              <span className="size-2 rounded-full bg-brand-success" />
              Ready to scan
            </span>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="relative flex aspect-square w-full items-center justify-center rounded-3xl border-2 border-primary/10 bg-cream p-6">
          {showPlaceholder && (
            <div className="flex flex-col items-center gap-2 px-4 text-center">
              <QrCode className="size-10 text-muted-foreground" aria-hidden="true" />
              <p className="text-sm text-muted-foreground">
                Enter content on the left to see your QR code.
              </p>
            </div>
          )}
          {showError && (
            <div role="alert" className="flex flex-col items-center gap-2 px-4 text-center">
              <p className="text-sm text-destructive">{error}</p>
            </div>
          )}
          {/* Always mounted (just hidden) so the qr-code-styling canvas keeps a stable container to render into. */}
          <div
            ref={containerRef}
            role="img"
            aria-label={payload ? "Generated QR code" : undefined}
            className={cn("qr-pop [&>canvas]:border [&>canvas]:border-border", !showCode && "hidden")}
          />
        </div>

        {showCode && (
          <div className="flex flex-wrap justify-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="brand"
              disabled={!isReady}
              onClick={() => handleDownload("png")}
            >
              <Download className="size-3.5" aria-hidden="true" />
              PNG
            </Button>
            <Button
              type="button"
              size="sm"
              variant="highlight"
              disabled={!isReady}
              onClick={() => handleDownload("svg")}
            >
              <Download className="size-3.5" aria-hidden="true" />
              SVG
            </Button>
            {canCopyToClipboard && (
              <Button type="button" size="sm" variant="ghost" disabled={!isReady} onClick={handleCopy}>
                {copied ? (
                  <Check className="size-3.5" aria-hidden="true" />
                ) : (
                  <Copy className="size-3.5" aria-hidden="true" />
                )}
                {copied ? "Copied" : "Copy"}
              </Button>
            )}
          </div>
        )}

        <p className="text-center text-xs text-muted-foreground">
          {footerNote ??
            "No watermark. Generated entirely on your device - nothing is sent to our servers."}
        </p>
      </CardContent>
    </Card>
  );
}
