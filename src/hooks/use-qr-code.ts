"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type QRCodeStylingType from "qr-code-styling";
import type { FileExtension } from "qr-code-styling";
import type { QRCustomization } from "@/lib/qr/customization";
import { clampLogoSizeRatio, resolveErrorCorrectionLevel } from "@/lib/qr/logo-safety";

const QR_RENDER_SIZE = 280;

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
  download: (extension: FileExtension, filename: string) => Promise<void>;
  copyPngToClipboard: () => Promise<boolean>;
  canCopyToClipboard: boolean;
}

/**
 * Owns the `qr-code-styling` instance's lifecycle. Loaded dynamically
 * (browser-only — the library touches `document`/canvas at construction
 * time) and re-`update()`d whenever the payload or customization changes.
 * `update()` synchronously throws when the payload exceeds the QR's
 * capacity at the chosen error-correction level, which is caught here and
 * turned into the user-facing capacity error rather than a silent failure.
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
          width: QR_RENDER_SIZE,
          height: QR_RENDER_SIZE,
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

      const hasLogo = customization.logo != null;
      const errorCorrectionLevel = resolveErrorCorrectionLevel(
        customization.errorCorrectionLevel,
        hasLogo,
      );

      try {
        instanceRef.current.update({
          data: payload,
          margin: customization.margin,
          // `typeNumber: 0` means "auto-select the smallest QR version that
          // fits" — leaving it unset does NOT behave the same way and
          // forces version 1 (21x21), which overflows almost immediately.
          qrOptions: { typeNumber: 0, errorCorrectionLevel },
          dotsOptions: { type: customization.dotsType, color: customization.foregroundColor },
          cornersSquareOptions: {
            type: customization.cornersSquareType,
            color: customization.foregroundColor,
          },
          cornersDotOptions: {
            type: customization.cornersDotType,
            color: customization.foregroundColor,
          },
          backgroundOptions: { color: customization.backgroundColor },
          // `image: ""` (not `undefined`) actually clears a previously-set
          // logo — `undefined` leaves the library's last value in place.
          // `imageOptions` must always be a real object: passing `undefined`
          // here breaks the library's internal options merge.
          image: customization.logo?.objectUrl ?? "",
          imageOptions: customization.logo
            ? {
                imageSize: clampLogoSizeRatio(customization.logo.sizeRatio),
                hideBackgroundDots: customization.logo.hideBackgroundDots,
                margin: 4,
              }
            : { hideBackgroundDots: false, imageSize: 0 },
        });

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

  const download = useCallback(
    async (extension: FileExtension, filename: string) => {
      if (!instanceRef.current || !isReady) return;
      await instanceRef.current.download({ name: filename, extension });
    },
    [isReady],
  );

  const copyPngToClipboard = useCallback(async (): Promise<boolean> => {
    if (!instanceRef.current || !isReady || !canCopyToClipboard) return false;
    try {
      const blob = await instanceRef.current.getRawData("png");
      if (!blob || !(blob instanceof Blob)) return false;
      await navigator.clipboard.write([new ClipboardItem({ [blob.type || "image/png"]: blob })]);
      return true;
    } catch {
      return false;
    }
  }, [isReady, canCopyToClipboard]);

  return { containerRef, error, isReady, download, copyPngToClipboard, canCopyToClipboard };
}
