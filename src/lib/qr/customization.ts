import type { CornerDotType, CornerSquareType, DotType, ErrorCorrectionLevel } from "qr-code-styling";
import { DEFAULT_LOGO_SIZE_RATIO } from "./logo-safety";

export interface QRLogoOptions {
  objectUrl: string;
  sizeRatio: number;
  hideBackgroundDots: boolean;
}

export interface QRCustomization {
  foregroundColor: string;
  backgroundColor: string;
  /** Color of the three corner "eyes"; `null` means same as `foregroundColor`. */
  eyeColor: string | null;
  dotsType: DotType;
  cornersSquareType: CornerSquareType;
  cornersDotType: CornerDotType;
  /** Quiet zone in px at the 280px reference size — scaled with the output (see use-qr-code.ts). */
  margin: number;
  errorCorrectionLevel: ErrorCorrectionLevel;
  logo: QRLogoOptions | null;
}

export const DEFAULT_CUSTOMIZATION: QRCustomization = {
  foregroundColor: "#0f2a33",
  backgroundColor: "#ffffff",
  eyeColor: null,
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

export interface ColorPreset {
  name: string;
  foregroundColor: string;
  backgroundColor: string;
  eyeColor: string | null;
}

/** Curated, scan-tested combinations: dark modules on a light ground, all well above 4:1 contrast. */
export const COLOR_PRESETS: readonly ColorPreset[] = [
  { name: "Ink", foregroundColor: "#0f2a33", backgroundColor: "#ffffff", eyeColor: null },
  { name: "Mint", foregroundColor: "#0b5e4a", backgroundColor: "#f0fbf6", eyeColor: "#0f2a33" },
  { name: "Ocean", foregroundColor: "#1d3f8f", backgroundColor: "#f2f6ff", eyeColor: "#0b1f4d" },
  { name: "Grape", foregroundColor: "#4c1d95", backgroundColor: "#faf5ff", eyeColor: "#7c3aed" },
  { name: "Ember", foregroundColor: "#9a3412", backgroundColor: "#fff7ed", eyeColor: "#ea580c" },
  { name: "Rose", foregroundColor: "#9f1239", backgroundColor: "#fff1f2", eyeColor: "#e11d48" },
  { name: "Forest", foregroundColor: "#14532d", backgroundColor: "#f7fee7", eyeColor: "#65a30d" },
  { name: "Mono", foregroundColor: "#000000", backgroundColor: "#ffffff", eyeColor: null },
];
