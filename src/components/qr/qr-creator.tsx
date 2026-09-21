"use client";

import { useMemo, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { QRTypeSelector } from "./qr-type-selector";
import { QRModeTabs } from "./qr-mode-tabs";
import { QRCodeForm } from "./qr-code-form";
import { QRPreview } from "./qr-preview";
import { CustomizationPanel } from "./customization-panel";
import { DynamicQrAuthGate } from "./dynamic-qr-auth-gate";
import { DynamicQrCreateForm } from "./dynamic-qr-create-form";
import { DynamicQrLimitReached } from "./dynamic-qr-limit-reached";
import { buildPayload } from "@/lib/qr/build-payload";
import { toContentInput } from "@/lib/qr/to-content-input";
import { DEFAULT_QR_FORM_STATE } from "@/lib/qr/form-state";
import { DEFAULT_CUSTOMIZATION } from "@/lib/qr/customization";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import type { QRMode, QRType } from "@/types/qr";
import type { UsageSummary } from "@/types/api";

/**
 * Foundation for the QR creation flow, wired to a real client-side
 * generator: type selection, static/dynamic mode, typed content forms per
 * type, live customization, and a real preview/download — all in-browser,
 * with no backend request and nothing persisted for anonymous static QR.
 *
 * `usage` only matters for the authenticated dynamic-QR branch — static QR
 * generation stays free, anonymous, and unlimited regardless of it.
 */
export function QRCreator({
  isAuthenticated,
  usage,
}: {
  isAuthenticated: boolean;
  usage?: UsageSummary | null;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const type = searchParams.get("type") as QRType | null;
  const mode: QRMode = searchParams.get("mode") === "dynamic" ? "dynamic" : "static";

  const [formState, setFormState] = useState(DEFAULT_QR_FORM_STATE);
  const [customization, setCustomization] = useState(DEFAULT_CUSTOMIZATION);
  const [touchedType, setTouchedType] = useState<QRType | null>(null);

  const payloadResult = useMemo(() => {
    if (mode !== "static" || !type) return null;
    return buildPayload(toContentInput(type, formState));
  }, [mode, type, formState]);

  // Avoid regenerating the QR on every keystroke for longer content.
  const debouncedPayloadResult = useDebouncedValue(payloadResult, 200);

  const payload = debouncedPayloadResult?.ok ? debouncedPayloadResult.payload : null;
  // Only surface a validation error once the visitor has actually typed
  // something for this type — an empty form shouldn't open with a red error.
  const contentError =
    touchedType === type && debouncedPayloadResult && !debouncedPayloadResult.ok
      ? debouncedPayloadResult.error
      : null;

  if (mode === "dynamic" && !isAuthenticated) {
    const nextPath = `${pathname}?mode=dynamic`;
    return (
      <div className="space-y-6">
        <QRModeTabs />
        <DynamicQrAuthGate nextPath={nextPath} />
      </div>
    );
  }

  if (mode === "dynamic") {
    const atLimit = usage != null && usage.usage.dynamicQrCodes >= usage.limits.dynamicQrCodes;

    // Dynamic QR only supports the URL type this sprint — the printed QR
    // always encodes the QRForge redirect URL, not the destination itself,
    // so there's nothing to preview client-side until the backend creates
    // the resource (see actions.ts, which redirects to the detail page on
    // success — that's where QRPreview/CustomizationPanel get reused).
    return (
      <div className="space-y-6">
        <QRModeTabs />
        <div className="max-w-xl space-y-3">
          {usage && (
            <p className="text-sm text-muted-foreground">
              Dynamic QR codes: {usage.usage.dynamicQrCodes} / {usage.limits.dynamicQrCodes} used
            </p>
          )}
          {atLimit ? (
            <DynamicQrLimitReached limit={usage.limits.dynamicQrCodes} />
          ) : (
            <DynamicQrCreateForm />
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
      <div className="space-y-6">
        <QRTypeSelector />
        <QRModeTabs />
        <QRCodeForm
          type={type}
          state={formState}
          onChange={(next) => {
            setFormState(next);
            setTouchedType(type);
          }}
        />
        {contentError && (
          <p role="alert" className="text-sm text-destructive">
            {contentError}
          </p>
        )}
        <CustomizationPanel value={customization} onChange={setCustomization} />
      </div>
      <div className="lg:sticky lg:top-20">
        <QRPreview payload={payload} customization={customization} type={type} />
      </div>
    </div>
  );
}
