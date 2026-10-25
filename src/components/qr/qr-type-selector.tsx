"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { cn } from "cn";
import { QR_TYPES } from "@/constants/qr-types";
import type { QRType } from "@/types/qr";

/**
 * The selected type lives in the URL (`?type=wifi`) so guide pages and the
 * footer can deep-link straight into a pre-selected generator. `replace`,
 * not `push`: flipping between types shouldn't fill the back-button history.
 */
export function QRTypeSelector({ value }: { value: QRType }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function selectType(type: QRType) {
    const params = new URLSearchParams(searchParams);
    params.set("type", type);
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  }

  return (
    <fieldset>
      <legend className="sr-only">QR code type</legend>
      <div className="flex flex-wrap gap-2">
        {QR_TYPES.map((qrType) => {
          const isSelected = value === qrType.value;
          return (
            <label key={qrType.value} className="cursor-pointer" title={qrType.description}>
              <input
                type="radio"
                name="qr-type"
                value={qrType.value}
                checked={isSelected}
                onChange={() => selectType(qrType.value)}
                className="peer sr-only"
              />
              <span
                className={cn(
                  "inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-semibold transition-all select-none",
                  "peer-focus-visible:ring-3 peer-focus-visible:ring-ring/50",
                  isSelected
                    ? "border-primary bg-primary text-primary-foreground shadow-[0_3px_0_var(--shadow-primary)]"
                    : "bg-background text-muted-foreground hover:-translate-y-0.5 hover:border-brand-accent/60 hover:text-foreground",
                )}
              >
                <qrType.icon
                  className={cn("size-4", isSelected ? "text-brand-highlight dark:text-primary-foreground" : "text-brand-accent")}
                  aria-hidden="true"
                />
                {qrType.shortLabel}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
