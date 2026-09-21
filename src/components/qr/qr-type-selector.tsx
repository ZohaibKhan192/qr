"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { cn } from "cn";
import { QR_TYPES } from "@/constants/qr-types";
import type { QRType } from "@/types/qr";

export function QRTypeSelector() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const selected = searchParams.get("type");

  function selectType(type: QRType) {
    const params = new URLSearchParams(searchParams);
    params.set("type", type);
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  }

  return (
    <div
      role="radiogroup"
      aria-label="QR code type"
      className="grid grid-cols-3 gap-2 sm:grid-cols-5"
    >
      {QR_TYPES.map((qrType) => {
        const isSelected = selected === qrType.value;
        return (
          <button
            key={qrType.value}
            type="button"
            role="radio"
            aria-checked={isSelected}
            title={qrType.description}
            onClick={() => selectType(qrType.value)}
            className={cn(
              "flex min-h-20 flex-col items-start justify-between rounded-2xl border-2 p-3 text-left font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              isSelected
                ? "border-brand-accent bg-brand-accent text-brand-accent-foreground shadow-[0_4px_0_var(--shadow-brand)]"
                : "border-primary/10 bg-card hover:-translate-y-0.5 hover:border-brand-accent/50",
            )}
          >
            <qrType.icon className="size-4" aria-hidden="true" />
            <span className="text-sm">{qrType.label}</span>
          </button>
        );
      })}
    </div>
  );
}
