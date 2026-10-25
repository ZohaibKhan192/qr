"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type QRCodeStylingType from "qr-code-styling";
import type { FileExtension, Options } from "qr-code-styling";
import type { QRCustomization } from "@/lib/qr/customization";
import { clampLogoSizeRatio, resolveErrorCorrectionLevel } from "@/lib/qr/logo-safety";

/**
 * Customization values in px (margin, logo margin) are expressed at this
 * reference size and scaled to whatever size is actually rendered, so a
 * 2048px download looks exactly like the on-screen preview.
 */
const BASE_SIZE = 280;
/** Rendered at 2x and scaled down with CSS so the preview stays crisp on retina screens. */
const PREVIEW_SIZE = BASE_SIZE * 2;
const COPY_SIZE = 1024;

const CAPACITY_ERROR_MESSAGE =
  "This content is too long for the selected QR configuration. Try shortening the content, lowering the error correction level, or removing the logo.";

interface UseQrCodeArgs {
  /** The exact string to encode, or `null` when there's nothing valid to render yet. */
  payload: string | null;
  customization: QRCustomization;
}

interface UseQrCodeResult {
  containerRef: React.RefObject<HTMLDivElement | null>;
  error: string | null;
  isReady: boolean;
  /** `size` is the output edge length in px (an SVG gets it as its intrinsic width/height). */
  download: (extension: FileExtension, filename: string, size: number) => Promise<void>;
  copyPngToClipboard: () => Promise<boolean>;
  canCopyToClipboard: boolean;
}

function buildOptions(payload: string, customization: QRCustomization, size: number): Options {
  const scale = size / BASE_SIZE;
  const hasLogo = customization.logo != null;
  const errorCorrectionLevel = resolveErrorCorrectionLevel(customization.errorCorrectionLevel, hasLogo);

  return {
    width: size,
    height: size,
    data: payload,
    margin: Math.round(customization.margin * scale),
    // `typeNumber: 0` means "auto-select the smallest QR version that
    // fits" — leaving it unset does NOT behave the same way and forces
    // version 1 (21x21), which overflows almost immediately.
    qrOptions: { typeNumber: 0, errorCorrectionLevel },
    dotsOptions: { type: customization.dotsType, color: customization.foregroundColor },
    cornersSquareOptions: {
      type: customization.cornersSquareType,
      color: customization.eyeColor ?? customization.foregroundColor,
    },
    cornersDotOptions: {
      type: customization.cornersDotType,
      color: customization.eyeColor ?? customization.foregroundColor,
    },
    backgroundOptions: { color: customization.backgroundColor },
    // `image: ""` (not `undefined`) actually clears a previously-set logo —
    // `undefined` leaves the library's last value in place. `imageOptions`
    // must always be a real object: passing `undefined` here breaks the
    // library's internal options merge.
    image: customization.logo?.objectUrl ?? "",
    imageOptions: customization.logo
      ? {
          imageSize: clampLogoSizeRatio(customization.logo.sizeRatio),
          hideBackgroundDots: customization.logo.hideBackgroundDots,
          margin: Math.round(4 * scale),
        }
      : { hideBackgroundDots: false, imageSize: 0 },
  };
}

/**
 * Owns the `qr-code-styling` preview instance's lifecycle. Loaded
 * dynamically (browser-only — the library touches `document`/canvas at
 * construction time) and re-`update()`d whenever the payload or
 * customization changes. `update()` synchronously throws when the payload
 * exceeds the QR's capacity at the chosen error-correction level, which is
 * caught here and turned into the user-facing capacity error rather than a
 * silent failure.
 *
 * Downloads and copies use a separate, throwaway instance at the requested
 * size, so exporting never disturbs the on-screen preview.
 */
export function useQrCode({ payload, customization }: UseQrCodeArgs): UseQrCodeResult {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const instanceRef = useRef<QRCodeStylingType | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [canCopyToClipboard, setCanCopyToClipboard] = useState(false);

  useEffect(() => {
    // Feature detection against `window`/`navigator`, unavailable during
    // the server render — this can't be a lazy `useState` initializer.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCanCopyToClipboard(
      typeof window.ClipboardItem !== "undefined" && Boolean(navigator.clipboard?.write),
    );
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function render() {
      if (!instanceRef.current) {
        const { default: QRCodeStyling } = await import("qr-code-styling");
        if (cancelled) return;
        instanceRef.current = new QRCodeStyling({
          width: PREVIEW_SIZE,
          height: PREVIEW_SIZE,
          type: "canvas",
        });
        if (containerRef.current) {
          instanceRef.current.append(containerRef.current);
        }
      }

      if (!payload) {
        setIsReady(false);
        setError(null);
        return;
      }

      try {
        instanceRef.current.update(buildOptions(payload, customization, PREVIEW_SIZE));
        if (!cancelled) {
          setError(null);
          setIsReady(true);
        }
      } catch {
        if (!cancelled) {
          setIsReady(false);
          setError(CAPACITY_ERROR_MESSAGE);
        }
      }
    }

    void render();

    return () => {
      cancelled = true;
    };
  }, [payload, customization]);

  const createExportInstance = useCallback(
    async (extension: FileExtension, size: number) => {
      if (!payload) return null;
      const { default: QRCodeStyling } = await import("qr-code-styling");
      return new QRCodeStyling({
        ...buildOptions(payload, customization, size),
        type: extension === "svg" ? "svg" : "canvas",
      });
    },
    [payload, customization],
  );

  const download = useCallback(
    async (extension: FileExtension, filename: string, size: number) => {
      if (!isReady) return;
      const instance = await createExportInstance(extension, size);
      await instance?.download({ name: filename, extension });
    },
    [isReady, createExportInstance],
  );

  const copyPngToClipboard = useCallback(async (): Promise<boolean> => {
    if (!isReady || !canCopyToClipboard) return false;
    try {
      const instance = await createExportInstance("png", COPY_SIZE);
      const blob = await instance?.getRawData("png");
      if (!blob || !(blob instanceof Blob)) return false;
      await navigator.clipboard.write([new ClipboardItem({ [blob.type || "image/png"]: blob })]);
      return true;
    } catch {
      return false;
    }
  }, [isReady, canCopyToClipboard, createExportInstance]);

  return { containerRef, error, isReady, download, copyPngToClipboard, canCopyToClipboard };
}
