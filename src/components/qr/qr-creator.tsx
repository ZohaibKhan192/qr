"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { cn } from "cn";
import { QRTypeSelector } from "./qr-type-selector";
import { QRCodeForm } from "./qr-code-form";
import { QRPreview } from "./qr-preview";
import { CustomizationPanel } from "./customization-panel";
import { buildPayload } from "@/lib/qr/build-payload";
import { toContentInput } from "@/lib/qr/to-content-input";
import { DEFAULT_QR_FORM_STATE } from "@/lib/qr/form-state";
import { DEFAULT_CUSTOMIZATION } from "@/lib/qr/customization";
import { DEFAULT_QR_TYPE, QR_TYPES, isQRType } from "@/constants/qr-types";
import { useDebouncedValue } from "@/hooks/use-debounced-value";

/**
 * The whole generator: pick a type, fill in content, style it, download.
 * Everything runs in the browser - there is no backend request and nothing
 * is persisted.
 *
 * Layout: on large screens the two input steps stack on the left with the
 * preview sticky on the right; on phones the preview sits between them so
 * people see their code right after typing, before scrolling into styling.
 */
export function QRCreator({ className }: { className?: string }) {
  const searchParams = useSearchParams();
  const requestedType = searchParams.get("type");
  const type = isQRType(requestedType) ? requestedType : DEFAULT_QR_TYPE;
  const definition = QR_TYPES.find((qrType) => qrType.value === type);

  const [formState, setFormState] = useState(DEFAULT_QR_FORM_STATE);
  const [customization, setCustomization] = useState(DEFAULT_CUSTOMIZATION);
  const [touchedType, setTouchedType] = useState<string | null>(null);

  const payloadResult = useMemo(() => buildPayload(toContentInput(type, formState)), [type, formState]);

  // Avoid regenerating the QR on every keystroke for longer content.
  const debouncedPayloadResult = useDebouncedValue(payloadResult, 200);

  const payload = debouncedPayloadResult.ok ? debouncedPayloadResult.payload : null;
  // Only surface a validation error once the visitor has actually typed
  // something for this type — an empty form shouldn't open with a red error.
  const contentError =
    touchedType === type && !debouncedPayloadResult.ok ? debouncedPayloadResult.error : null;

  return (
    <div
      className={cn(
        "grid gap-5 lg:grid-cols-[minmax(0,1fr)_380px] lg:grid-rows-[auto_1fr] lg:items-start",
        className,
      )}
    >
      <StudioStep step={1} title="Add your content" className="lg:col-start-1 lg:row-start-1">
        <QRTypeSelector value={type} />
        <div className="mt-5 rounded-2xl border bg-muted/30 p-4 sm:p-5">
          <p className="mb-4 flex items-center gap-2 text-sm text-muted-foreground">
            {definition && <definition.icon className="size-4 text-brand-accent" aria-hidden="true" />}
            {definition?.description}
          </p>
          <QRCodeForm
            type={type}
            state={formState}
            onChange={(next) => {
              setFormState(next);
              setTouchedType(type);
            }}
          />
          {contentError && (
            <p role="alert" className="mt-3 text-sm font-medium text-destructive">
              {contentError}
            </p>
          )}
        </div>
      </StudioStep>

      <div className="lg:sticky lg:top-24 lg:col-start-2 lg:row-span-2 lg:row-start-1">
        <QRPreview payload={payload} customization={customization} type={type} />
      </div>

      <StudioStep step={2} title="Make it yours" className="lg:col-start-1 lg:row-start-2">
        <CustomizationPanel value={customization} onChange={setCustomization} />
      </StudioStep>
    </div>
  );
}

function StudioStep({
  step,
  title,
  className,
  children,
}: {
  step: number;
  title: string;
  className?: string;
  children: React.ReactNode;
}) {
  const headingId = `studio-step-${step}`;
  return (
    <section
      aria-labelledby={headingId}
      className={cn("rounded-3xl border border-border/80 bg-card p-5 shadow-soft sm:p-6", className)}
    >
      <h2 id={headingId} className="mb-4 flex items-center gap-2.5 text-base font-bold">
        <span className="grid size-6 place-items-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
          {step}
        </span>
        {title}
      </h2>
      {children}
    </section>
  );
}
