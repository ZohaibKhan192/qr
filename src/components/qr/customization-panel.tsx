"use client";

import { useRef, useState } from "react";
import { AlertTriangle, ArrowLeftRight, ImagePlus, Palette, Shapes, Sparkles, X } from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  COLOR_PRESETS,
  CORNER_DOT_TYPE_OPTIONS,
  CORNER_SQUARE_TYPE_OPTIONS,
  DOT_TYPE_OPTIONS,
  ERROR_CORRECTION_OPTIONS,
  createLogo,
  type ColorPreset,
  type QRCustomization,
} from "@/lib/qr/customization";
import {
  MAX_LOGO_SIZE_RATIO,
  MIN_LOGO_SIZE_RATIO,
  MIN_ERROR_CORRECTION_WITH_LOGO,
} from "@/lib/qr/logo-safety";
import { validateLogoFile } from "@/lib/qr/logo-validation";
import { checkScanContrast } from "@/lib/qr/contrast";
import { OptionGroup } from "./option-group";
import { DotGlyph, EyeDotGlyph, EyeFrameGlyph } from "./style-glyphs";

interface CustomizationPanelProps {
  value: QRCustomization;
  onChange: (next: QRCustomization) => void;
}

const TAB_TRIGGER_CLASS =
  "h-9 gap-2 rounded-lg px-3 font-semibold data-active:border-transparent data-active:bg-card data-active:shadow-sm";

export function CustomizationPanel({ value, onChange }: CustomizationPanelProps) {
  return (
    <Tabs defaultValue="colors">
      <TabsList className="h-auto w-full rounded-xl border-none bg-muted p-1 sm:w-fit">
        <TabsTrigger value="colors" className={TAB_TRIGGER_CLASS}>
          <Palette aria-hidden="true" />
          Colors
        </TabsTrigger>
        <TabsTrigger value="shape" className={TAB_TRIGGER_CLASS}>
          <Shapes aria-hidden="true" />
          Shape
        </TabsTrigger>
        <TabsTrigger value="logo" className={TAB_TRIGGER_CLASS}>
          <ImagePlus aria-hidden="true" />
          Logo
          {value.logo && <span className="size-1.5 rounded-full bg-brand-accent" aria-hidden="true" />}
        </TabsTrigger>
      </TabsList>

      <TabsContent value="colors" keepMounted className="pt-4">
        <ColorsTab value={value} onChange={onChange} />
      </TabsContent>
      <TabsContent value="shape" keepMounted className="pt-4">
        <ShapeTab value={value} onChange={onChange} />
      </TabsContent>
      <TabsContent value="logo" keepMounted className="pt-4">
        <LogoTab value={value} onChange={onChange} />
      </TabsContent>
    </Tabs>
  );
}

function isPresetActive(preset: ColorPreset, value: QRCustomization): boolean {
  return (
    preset.foregroundColor === value.foregroundColor &&
    preset.backgroundColor === value.backgroundColor &&
    preset.eyeColor === value.eyeColor
  );
}

function ColorsTab({ value, onChange }: CustomizationPanelProps) {
  const verdict = checkScanContrast(value.foregroundColor, value.backgroundColor);

  return (
    <div className="space-y-5">
      <fieldset>
        <legend className="mb-2 text-sm font-semibold">Palettes</legend>
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
          {COLOR_PRESETS.map((preset) => {
            const active = isPresetActive(preset, value);
            return (
              <button
                key={preset.name}
                type="button"
                aria-pressed={active}
                title={preset.name}
                onClick={() =>
                  onChange({
                    ...value,
                    foregroundColor: preset.foregroundColor,
                    backgroundColor: preset.backgroundColor,
                    eyeColor: preset.eyeColor,
                  })
                }
                className={cn(
                  "group flex cursor-pointer flex-col items-center gap-1 rounded-xl border p-1.5 transition-all hover:-translate-y-0.5 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
                  active ? "border-brand-accent shadow-[inset_0_0_0_1px_var(--brand-accent)]" : "border-border",
                )}
              >
                <span
                  className="relative grid aspect-square w-full place-items-center rounded-lg border border-black/5"
                  style={{ backgroundColor: preset.backgroundColor }}
                >
                  <span
                    className="size-1/2 rounded-[4px] border-[3px]"
                    style={{ borderColor: preset.eyeColor ?? preset.foregroundColor }}
                  >
                    <span
                      className="m-auto mt-[3px] block size-1/3 rounded-[2px]"
                      style={{ backgroundColor: preset.foregroundColor }}
                    />
                  </span>
                </span>
                <span className="text-[11px] font-semibold text-muted-foreground">{preset.name}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_auto_1fr_1fr] sm:items-end">
        <ColorField
          id="qr-fg-color"
          label="Code"
          value={value.foregroundColor}
          onChange={(foregroundColor) => onChange({ ...value, foregroundColor })}
        />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Swap code and background colors"
          title="Swap colors"
          className="hidden sm:inline-flex"
          onClick={() =>
            onChange({
              ...value,
              foregroundColor: value.backgroundColor,
              backgroundColor: value.foregroundColor,
            })
          }
        >
          <ArrowLeftRight aria-hidden="true" />
        </Button>
        <ColorField
          id="qr-bg-color"
          label="Background"
          value={value.backgroundColor}
          onChange={(backgroundColor) => onChange({ ...value, backgroundColor })}
        />
        <ColorField
          id="qr-eye-color"
          label="Corner eyes"
          value={value.eyeColor ?? value.foregroundColor}
          onChange={(eyeColor) => onChange({ ...value, eyeColor })}
        />
      </div>

      {verdict.level !== "good" && (
        <p
          role="status"
          className={cn(
            "flex items-start gap-2 rounded-xl px-3 py-2.5 text-sm",
            verdict.level === "bad"
              ? "bg-destructive/10 text-destructive"
              : "bg-brand-warning/12 text-foreground",
          )}
        >
          <AlertTriangle
            className={cn("mt-0.5 size-4 shrink-0", verdict.level === "warn" && "text-brand-warning")}
            aria-hidden="true"
          />
          {verdict.message}
        </p>
      )}
    </div>
  );
}

function ColorField({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <label
        htmlFor={id}
        className="flex h-10 cursor-pointer items-center gap-2.5 rounded-xl border bg-background px-2 transition-colors hover:border-brand-accent/50"
      >
        <span className="relative size-6 shrink-0 overflow-hidden rounded-md border border-black/10" style={{ backgroundColor: value }}>
          <input
            id={id}
            type="color"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            className="absolute inset-0 size-full cursor-pointer opacity-0"
          />
        </span>
        <span className="font-mono text-xs text-muted-foreground uppercase">{value}</span>
      </label>
    </div>
  );
}

function ShapeTab({ value, onChange }: CustomizationPanelProps) {
  return (
    <div className="space-y-5">
      <OptionGroup
        name="qr-dots-type"
        legend="Pattern"
        value={value.dotsType}
        options={DOT_TYPE_OPTIONS.map((option) => ({ ...option, icon: <DotGlyph type={option.value} /> }))}
        onChange={(dotsType) => onChange({ ...value, dotsType })}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <OptionGroup
          name="qr-corner-square-type"
          legend="Eye frame"
          value={value.cornersSquareType}
          options={CORNER_SQUARE_TYPE_OPTIONS.map((option) => ({
            ...option,
            icon: <EyeFrameGlyph type={option.value} />,
          }))}
          onChange={(cornersSquareType) => onChange({ ...value, cornersSquareType })}
        />
        <OptionGroup
          name="qr-corner-dot-type"
          legend="Eye center"
          value={value.cornersDotType}
          options={CORNER_DOT_TYPE_OPTIONS.map((option) => ({
            ...option,
            icon: <EyeDotGlyph type={option.value} />,
          }))}
          onChange={(cornersDotType) => onChange({ ...value, cornersDotType })}
        />
      </div>

      <OptionGroup
        name="qr-error-correction"
        legend="Error correction (damage tolerance)"
        value={value.errorCorrectionLevel}
        options={ERROR_CORRECTION_OPTIONS}
        onChange={(errorCorrectionLevel) => onChange({ ...value, errorCorrectionLevel })}
      />

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label htmlFor="qr-margin">Margin (quiet zone)</Label>
          <span className="font-mono text-xs text-muted-foreground">{value.margin}px</span>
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
        {value.margin < 8 && (
          <p className="text-xs text-muted-foreground">
            Tip: keep some margin if the code will sit on a busy or colored design.
          </p>
        )}
      </div>
    </div>
  );
}

function LogoTab({ value, onChange }: CustomizationPanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isValidatingLogo, setIsValidatingLogo] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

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
  }

  function removeLogo() {
    if (value.logo) {
      URL.revokeObjectURL(value.logo.objectUrl);
    }
    onChange({ ...value, logo: null });
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  return (
    <div className="space-y-4">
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
        <label
          htmlFor="qr-logo-upload"
          onDragOver={(event) => {
            event.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setIsDragging(false);
            void handleLogoSelected(event.dataTransfer.files?.[0]);
          }}
          className={cn(
            "flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed px-4 py-8 text-center transition-colors",
            isDragging ? "border-brand-accent bg-brand-accent/5" : "hover:border-brand-accent/60 hover:bg-muted/50",
          )}
        >
          <span className="grid size-11 place-items-center rounded-xl bg-brand-accent/10 text-brand-accent">
            <ImagePlus className="size-5" aria-hidden="true" />
          </span>
          <span className="font-semibold">
            {isValidatingLogo ? "Checking image…" : "Upload logo"}
          </span>
          <span id="qr-logo-hint" className="text-xs text-muted-foreground">
            Drop an image or click to browse. PNG, JPEG, or WebP up to 5 MB - it never leaves
            your device.
          </span>
        </label>
      ) : (
        <div className="space-y-5">
          <div className="flex items-center gap-3 rounded-2xl border bg-muted/40 p-3">
            {/* eslint-disable-next-line @next/next/no-img-element -- transient local object URL, not an optimizable remote asset */}
            <img
              src={value.logo.objectUrl}
              alt="Selected logo preview"
              className="size-12 rounded-lg border bg-white object-contain p-1"
            />
            <p className="flex-1 text-xs text-muted-foreground">
              <Sparkles className="mr-1 inline size-3.5 text-brand-accent" aria-hidden="true" />
              Error correction is set to at least &ldquo;
              {ERROR_CORRECTION_OPTIONS.find((o) => o.value === MIN_ERROR_CORRECTION_WITH_LOGO)?.label}
              &rdquo; while a logo is present, so it stays scannable.
            </p>
            <Button type="button" variant="ghost" size="sm" onClick={removeLogo}>
              <X aria-hidden="true" />
              Remove
            </Button>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label htmlFor="qr-logo-size">Logo size</Label>
              <span className="font-mono text-xs text-muted-foreground">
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

          <div className="flex items-center justify-between gap-4">
            <Label htmlFor="qr-logo-bg">Clear the modules behind the logo</Label>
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
  );
}
