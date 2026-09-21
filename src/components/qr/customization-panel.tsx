"use client";

import { useRef, useState } from "react";
import { Palette, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  CORNER_DOT_TYPE_OPTIONS,
  CORNER_SQUARE_TYPE_OPTIONS,
  DOT_TYPE_OPTIONS,
  ERROR_CORRECTION_OPTIONS,
  createLogo,
  type QRCustomization,
} from "@/lib/qr/customization";
import {
  MAX_LOGO_SIZE_RATIO,
  MIN_LOGO_SIZE_RATIO,
  MIN_ERROR_CORRECTION_WITH_LOGO,
} from "@/lib/qr/logo-safety";
import { validateLogoFile } from "@/lib/qr/logo-validation";

interface CustomizationPanelProps {
  value: QRCustomization;
  onChange: (next: QRCustomization) => void;
  /**
   * Called with the raw, already-validated `File` right after a logo is
   * selected — in addition to (not instead of) `onChange`'s local-preview
   * update. Only the dynamic-QR customizer (see dynamic-qr-preview-panel.tsx)
   * uses this, to actually upload the file to R2; the static-QR path leaves
   * it unset and stays fully client-only.
   */
  onLogoFileSelected?: (file: File) => void;
  /** Overrides the default "stays on your device" hint — the dynamic-QR path persists the logo to the user's account instead. */
  logoUploadHint?: string;
  /** True while a real upload (not just client-side validation) is in flight — disables the upload control and relabels it. */
  isUploading?: boolean;
}

const DEFAULT_LOGO_UPLOAD_HINT = "PNG, JPEG, or WebP, up to 5 MB. Stays on your device - never uploaded.";

export function CustomizationPanel({
  value,
  onChange,
  onLogoFileSelected,
  logoUploadHint = DEFAULT_LOGO_UPLOAD_HINT,
  isUploading = false,
}: CustomizationPanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isValidatingLogo, setIsValidatingLogo] = useState(false);

  async function handleLogoSelected(file: File | undefined) {
    if (!file) return;
    setIsValidatingLogo(true);
    const result = await validateLogoFile(file);
    setIsValidatingLogo(false);

    if (!result.ok) {
      toast.error(result.error);
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    if (value.logo) {
      URL.revokeObjectURL(value.logo.objectUrl);
    }
    onChange({ ...value, logo: createLogo(result.objectUrl) });
    // Use the (possibly downscaled) file validateLogoFile returns, not the
    // raw input — what gets previewed/uploaded must be the same bytes.
    onLogoFileSelected?.(result.file);
  }

  function removeLogo() {
    if (value.logo) {
      URL.revokeObjectURL(value.logo.objectUrl);
    }
    onChange({ ...value, logo: null });
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Palette className="size-4 text-muted-foreground" aria-hidden="true" />
          Customization
        </CardTitle>
        <CardDescription>
          Colors, style, and an optional logo. We&apos;ll raise error correction automatically
          when you add a logo so it stays scannable.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label htmlFor="qr-fg-color">Foreground</Label>
            <div className="flex items-center gap-2">
              <input
                id="qr-fg-color"
                type="color"
                value={value.foregroundColor}
                onChange={(event) => onChange({ ...value, foregroundColor: event.target.value })}
                className="h-9 w-10 shrink-0 cursor-pointer rounded-md border bg-transparent p-1"
                aria-label="Foreground color"
              />
              <span className="text-sm text-muted-foreground">{value.foregroundColor}</span>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="qr-bg-color">Background</Label>
            <div className="flex items-center gap-2">
              <input
                id="qr-bg-color"
                type="color"
                value={value.backgroundColor}
                onChange={(event) => onChange({ ...value, backgroundColor: event.target.value })}
                className="h-9 w-10 shrink-0 cursor-pointer rounded-md border bg-transparent p-1"
                aria-label="Background color"
              />
              <span className="text-sm text-muted-foreground">{value.backgroundColor}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label htmlFor="qr-dots-type">Pattern</Label>
            <Select
              value={value.dotsType}
              onValueChange={(dotsType) =>
                onChange({ ...value, dotsType: dotsType as QRCustomization["dotsType"] })
              }
            >
              <SelectTrigger id="qr-dots-type" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {DOT_TYPE_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="qr-error-correction">Error correction</Label>
            <Select
              value={value.errorCorrectionLevel}
              onValueChange={(level) =>
                onChange({
                  ...value,
                  errorCorrectionLevel: level as QRCustomization["errorCorrectionLevel"],
                })
              }
            >
              <SelectTrigger id="qr-error-correction" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ERROR_CORRECTION_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="qr-corner-square-type">Eye frame</Label>
            <Select
              value={value.cornersSquareType}
              onValueChange={(cornersSquareType) =>
                onChange({
                  ...value,
                  cornersSquareType: cornersSquareType as QRCustomization["cornersSquareType"],
                })
              }
            >
              <SelectTrigger id="qr-corner-square-type" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CORNER_SQUARE_TYPE_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="qr-corner-dot-type">Eye center</Label>
            <Select
              value={value.cornersDotType}
              onValueChange={(cornersDotType) =>
                onChange({
                  ...value,
                  cornersDotType: cornersDotType as QRCustomization["cornersDotType"],
                })
              }
            >
              <SelectTrigger id="qr-corner-dot-type" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CORNER_DOT_TYPE_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="qr-margin">Margin (quiet zone)</Label>
            <span className="text-sm text-muted-foreground">{value.margin}px</span>
          </div>
          <Slider
            id="qr-margin"
            value={[value.margin]}
            min={0}
            max={40}
            step={2}
            onValueChange={(next) => {
              const nextMargin = Array.isArray(next) ? next[0] : next;
              onChange({ ...value, margin: nextMargin ?? value.margin });
            }}
            aria-label="Margin"
          />
        </div>

        <div className="space-y-3 border-t pt-4">
          <div className="flex items-center justify-between">
            <Label>Logo</Label>
            {value.logo && (
              <Button type="button" variant="ghost" size="sm" disabled={isUploading} onClick={removeLogo}>
                <X className="size-3.5" aria-hidden="true" />
                Remove
              </Button>
            )}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="sr-only"
            id="qr-logo-upload"
            aria-describedby="qr-logo-hint"
            onChange={(event) => void handleLogoSelected(event.target.files?.[0])}
          />

          {!value.logo ? (
            <>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isValidatingLogo}
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="size-3.5" aria-hidden="true" />
                {isValidatingLogo ? "Checking image…" : "Upload logo"}
              </Button>
              <p id="qr-logo-hint" className="text-xs text-muted-foreground">
                {logoUploadHint}
              </p>
            </>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element -- transient local object URL, not an optimizable remote asset */}
                <img
                  src={value.logo.objectUrl}
                  alt="Selected logo preview"
                  className="size-12 rounded border object-contain"
                />
                <p className="text-xs text-muted-foreground">
                  {isUploading ? (
                    "Uploading…"
                  ) : (
                    <>
                      Error correction is set to at least &ldquo;
                      {ERROR_CORRECTION_OPTIONS.find((o) => o.value === MIN_ERROR_CORRECTION_WITH_LOGO)?.label}
                      &rdquo; while a logo is present.
                    </>
                  )}
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="qr-logo-size">Logo size</Label>
                  <span className="text-sm text-muted-foreground">
                    {Math.round(value.logo.sizeRatio * 100)}%
                  </span>
                </div>
                <Slider
                  id="qr-logo-size"
                  value={[value.logo.sizeRatio]}
                  min={MIN_LOGO_SIZE_RATIO}
                  max={MAX_LOGO_SIZE_RATIO}
                  step={0.01}
                  onValueChange={(next) => {
                    const nextRatio = Array.isArray(next) ? next[0] : next;
                    if (value.logo) {
                      onChange({
                        ...value,
                        logo: { ...value.logo, sizeRatio: nextRatio ?? value.logo.sizeRatio },
                      });
                    }
                  }}
                  aria-label="Logo size"
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="qr-logo-bg">White background behind logo</Label>
                <Switch
                  id="qr-logo-bg"
                  checked={value.logo.hideBackgroundDots}
                  onCheckedChange={(checked) =>
                    value.logo &&
                    onChange({ ...value, logo: { ...value.logo, hideBackgroundDots: checked } })
                  }
                />
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
