"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Check, Copy, Download, QrCode, ShieldCheck } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { useQrCode } from "@/hooks/use-qr-code";
import { SITE } from "@/config/site";
import type { QRCustomization } from "@/lib/qr/customization";
import type { QRType } from "@/types/qr";
import { OptionGroup } from "./option-group";

interface QRPreviewProps {
  payload: string | null;
  customization: QRCustomization;
  type: QRType;
}

const EXPORT_SIZES = [
  { value: "512", label: "512 px" },
  { value: "1024", label: "1024 px" },
  { value: "2048", label: "2048 px" },
] as const;

type ExportSize = (typeof EXPORT_SIZES)[number]["value"];

function filenameFor(type: QRType): string {
  const date = new Date().toISOString().slice(0, 10);
  return `${SITE.name.toLowerCase()}-${type}-${date}`;
}

/** Camera-viewfinder corner brackets framing the code. */
function ViewfinderCorners({ active }: { active: boolean }) {
  const base = "pointer-events-none absolute size-7 border-brand-accent transition-opacity";
  return (
    <>
      <span className={cn(base, "top-3 left-3 rounded-tl-xl border-t-[3px] border-l-[3px]", !active && "opacity-30")} />
      <span className={cn(base, "top-3 right-3 rounded-tr-xl border-t-[3px] border-r-[3px]", !active && "opacity-30")} />
      <span className={cn(base, "bottom-3 left-3 rounded-bl-xl border-b-[3px] border-l-[3px]", !active && "opacity-30")} />
      <span className={cn(base, "right-3 bottom-3 rounded-br-xl border-r-[3px] border-b-[3px]", !active && "opacity-30")} />
    </>
  );
}

export function QRPreview({ payload, customization, type }: QRPreviewProps) {
  const { containerRef, error, isReady, download, copyPngToClipboard, canCopyToClipboard } =
    useQrCode({ payload, customization });
  const [copied, setCopied] = useState(false);
  const [size, setSize] = useState<ExportSize>("1024");

  async function handleDownload(extension: "png" | "svg") {
    await download(extension, filenameFor(type), Number(size));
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
    <section
      aria-labelledby="qr-preview-heading"
      className="overflow-hidden rounded-3xl border border-border/80 bg-card shadow-soft"
    >
      <div className="flex items-center justify-between gap-3 border-b px-5 py-4">
        <h2 id="qr-preview-heading" className="flex items-center gap-2.5 text-base font-bold">
          <span className="grid size-6 place-items-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
            3
          </span>
          Download
        </h2>
        {showCode ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-success/12 px-3 py-1 text-xs font-bold text-brand-success">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-brand-success opacity-60 motion-reduce:hidden" />
              <span className="relative inline-flex size-2 rounded-full bg-brand-success" />
            </span>
            Ready to scan
          </span>
        ) : (
          <span className="text-xs font-semibold text-muted-foreground">Live preview</span>
        )}
      </div>

      <div className="space-y-5 p-5">
        <div className="relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-2xl bg-cream">
          <div className="absolute inset-0 bg-dots text-foreground/[0.06]" aria-hidden="true" />
          <ViewfinderCorners active={showCode} />

          {showPlaceholder && (
            <div className="relative flex flex-col items-center gap-3 px-8 text-center">
              <span className="grid size-14 place-items-center rounded-2xl bg-card text-muted-foreground shadow-soft">
                <QrCode className="size-7" aria-hidden="true" />
              </span>
              <p className="text-sm text-muted-foreground">
                Fill in your content and your code appears here, instantly.
              </p>
            </div>
          )}
          {showError && (
            <div role="alert" className="relative px-8 text-center text-sm text-destructive">
              {error}
            </div>
          )}

          {/* Always mounted (just hidden) so the qr-code-styling canvas keeps a stable container to render into. */}
          <div
            ref={containerRef}
            role="img"
            aria-label={payload ? "Generated QR code" : undefined}
            className={cn(
              "qr-pop relative w-[72%] overflow-hidden rounded-xl shadow-soft [&>canvas]:block [&>canvas]:h-auto! [&>canvas]:w-full!",
              !showCode && "hidden",
            )}
          />
        </div>

        <OptionGroup
          name="qr-export-size"
          legend="PNG size"
          value={size}
          options={EXPORT_SIZES}
          onChange={setSize}
        />

        <div className="grid grid-cols-2 gap-2">
          <Button
            type="button"
            size="lg"
            variant="brand"
            disabled={!showCode || !isReady}
            onClick={() => handleDownload("png")}
          >
            <Download aria-hidden="true" />
            PNG
          </Button>
          <Button
            type="button"
            size="lg"
            variant="outline"
            disabled={!showCode || !isReady}
            onClick={() => handleDownload("svg")}
          >
            <Download aria-hidden="true" />
            SVG
          </Button>
          {canCopyToClipboard && (
            <Button
              type="button"
              variant="ghost"
              className="col-span-2"
              disabled={!showCode || !isReady}
              onClick={handleCopy}
            >
              {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
              {copied ? "Copied to clipboard" : "Copy image"}
            </Button>
          )}
        </div>

        <p className="flex items-start gap-2 rounded-xl bg-muted/60 px-3 py-2.5 text-xs text-muted-foreground">
          <ShieldCheck className="mt-px size-4 shrink-0 text-brand-accent" aria-hidden="true" />
          No watermark, no expiry. Made entirely on your device - nothing you type is sent
          anywhere. SVG is best for print.
        </p>
      </div>
    </section>
  );
}
