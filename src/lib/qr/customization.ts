import type { CornerDotType, CornerSquareType, DotType, ErrorCorrectionLevel } from "qr-code-styling";
import { DEFAULT_LOGO_SIZE_RATIO } from "./logo-safety";
import type { UpdateQrCustomizationInput } from "@/schemas/qr-code.schemas";
import type { QrCustomization } from "@/types/api";

export interface QRLogoOptions {
  objectUrl: string;
  sizeRatio: number;
  hideBackgroundDots: boolean;
}

export interface QRCustomization {
  foregroundColor: string;
  backgroundColor: string;
  dotsType: DotType;
  cornersSquareType: CornerSquareType;
  cornersDotType: CornerDotType;
  /** Quiet zone, in modules — matches `qr-code-styling`'s `margin` (px at render size). */
  margin: number;
  errorCorrectionLevel: ErrorCorrectionLevel;
  logo: QRLogoOptions | null;
}

export const DEFAULT_CUSTOMIZATION: QRCustomization = {
  foregroundColor: "#18181b",
  backgroundColor: "#ffffff",
  dotsType: "rounded",
  cornersSquareType: "extra-rounded",
  cornersDotType: "dot",
  margin: 12,
  errorCorrectionLevel: "M",
  logo: null,
};

export const DOT_TYPE_OPTIONS: { value: DotType; label: string }[] = [
  { value: "square", label: "Square" },
  { value: "dots", label: "Dots" },
  { value: "rounded", label: "Rounded" },
  { value: "classy", label: "Classy" },
  { value: "classy-rounded", label: "Classy rounded" },
  { value: "extra-rounded", label: "Extra rounded" },
];

export const CORNER_SQUARE_TYPE_OPTIONS: { value: CornerSquareType; label: string }[] = [
  { value: "square", label: "Square" },
  { value: "dot", label: "Circle" },
  { value: "extra-rounded", label: "Rounded" },
];

export const CORNER_DOT_TYPE_OPTIONS: { value: CornerDotType; label: string }[] = [
  { value: "square", label: "Square" },
  { value: "dot", label: "Circle" },
];

export const ERROR_CORRECTION_OPTIONS: { value: ErrorCorrectionLevel; label: string }[] = [
  { value: "L", label: "Low (7%)" },
  { value: "M", label: "Medium (15%)" },
  { value: "Q", label: "Quartile (25%)" },
  { value: "H", label: "High (30%)" },
];

export function createLogo(objectUrl: string): QRLogoOptions {
  return { objectUrl, sizeRatio: DEFAULT_LOGO_SIZE_RATIO, hideBackgroundDots: true };
}

/**
 * Maps a persisted dynamic-QR customization (Sprint 5's `GET
 * /v1/qr-codes/:id` response) into the renderer's local `QRCustomization`
 * shape. `null` (no customization saved yet) maps to `DEFAULT_CUSTOMIZATION`
 * — a brand-new dynamic QR looks the same as it always has, it just hasn't
 * been explicitly saved. A logo with no resolvable `logoUrl` (the asset was
 * deleted, or hasn't finished uploading) is treated as no logo.
 */
export function fromApiCustomization(api: QrCustomization | null | undefined): QRCustomization {
  if (!api) {
    return DEFAULT_CUSTOMIZATION;
  }
  return {
    foregroundColor: api.foregroundColor,
    backgroundColor: api.backgroundColor,
    dotsType: api.dotsType as DotType,
    cornersSquareType: api.cornersSquareType as CornerSquareType,
    cornersDotType: api.cornersDotType as CornerDotType,
    margin: api.margin,
    errorCorrectionLevel: api.errorCorrectionLevel as ErrorCorrectionLevel,
    logo:
      api.logoAssetId && api.logoUrl
        ? {
            objectUrl: api.logoUrl,
            sizeRatio: api.logoSizeRatio ?? DEFAULT_LOGO_SIZE_RATIO,
            hideBackgroundDots: api.hideBackgroundDots,
          }
        : null,
  };
}

/**
 * Maps the renderer's local `QRCustomization` state back into the API's
 * `PATCH .../customization` request shape. `logoAssetId` is threaded
 * through separately (not read off `customization.logo`, which only ever
 * holds a browser-local object URL or a temporary signed URL — never an
 * asset id) — `undefined` leaves the persisted logo untouched, `null`
 * clears it, and a string associates a newly-uploaded asset.
 */
export function toApiCustomizationPatch(
  customization: QRCustomization,
  logoAssetId: string | null | undefined,
): UpdateQrCustomizationInput {
  return {
    foregroundColor: customization.foregroundColor,
    backgroundColor: customization.backgroundColor,
    dotsType: customization.dotsType,
    // `qr-code-styling`'s own types allow a couple of corner values this
    // app's UI never actually offers (see CORNER_SQUARE_TYPE_OPTIONS/
    // CORNER_DOT_TYPE_OPTIONS above, which is all `CustomizationPanel`'s
    // `<Select>` can ever produce) — narrowed here to what the API schema
    // actually accepts.
    cornersSquareType: customization.cornersSquareType as UpdateQrCustomizationInput["cornersSquareType"],
    cornersDotType: customization.cornersDotType as UpdateQrCustomizationInput["cornersDotType"],
    margin: customization.margin,
    errorCorrectionLevel: customization.errorCorrectionLevel,
    logoAssetId,
    ...(customization.logo
      ? { logoSizeRatio: customization.logo.sizeRatio, hideBackgroundDots: customization.logo.hideBackgroundDots }
      : {}),
  };
}
