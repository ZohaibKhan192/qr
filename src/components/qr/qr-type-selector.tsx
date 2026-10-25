"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { cn } from "cn";
import { QR_TYPES, type QRTypeDefinition } from "@/constants/qr-types";
import type { QRType } from "@/types/qr";

/** Shown as tabs; the rest go in the "More" menu. */
const PRIMARY_TYPES: readonly QRType[] = ["url", "text", "wifi", "vcard", "email", "whatsapp"];

/**
 * Underlined tabs for the code type, with less common types under "More".
 * The selected type lives in the URL (`?type=wifi`) so guide pages and the
 * footer can link straight to a pre-selected generator. `replace`, not
 * `push`: switching types shouldn't fill the back-button history.
 */
export function QRTypeSelector({ value }: { value: QRType }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const primary = QR_TYPES.filter((qrType) => PRIMARY_TYPES.includes(qrType.value));
  const secondary = QR_TYPES.filter((qrType) => !PRIMARY_TYPES.includes(qrType.value));
  const selectedSecondary = secondary.find((qrType) => qrType.value === value);

  useEffect(() => {
    if (!menuOpen) return;
    function onPointerDown(event: PointerEvent) {
      if (!menuRef.current?.contains(event.target as Node)) setMenuOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  function selectType(type: QRType) {
    setMenuOpen(false);
    const params = new URLSearchParams(searchParams);
    params.set("type", type);
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  }

  return (
    <fieldset className="border-b border-border">
      <legend className="sr-only">QR code type</legend>
      <div className="-mb-px flex flex-wrap items-end gap-x-5">
        {primary.map((qrType) => (
          <TypeTab key={qrType.value} qrType={qrType} selected={value === qrType.value} onSelect={selectType} />
        ))}

        <div ref={menuRef} className="relative">
          <button
            type="button"
            aria-haspopup="true"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
            className={cn(
              "flex cursor-pointer items-center gap-1.5 border-b-2 pb-2.5 text-[15px] transition-colors select-none focus-visible:rounded-sm focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none",
              selectedSecondary
                ? "border-primary font-medium text-link"
                : "border-transparent text-soft hover:text-foreground",
            )}
          >
            {selectedSecondary ? (
              <>
                <selectedSecondary.icon className="size-4" aria-hidden="true" />
                {selectedSecondary.shortLabel}
              </>
            ) : (
              "More"
            )}
            <ChevronDown className={cn("size-4 transition-transform", menuOpen && "rotate-180")} aria-hidden="true" />
          </button>

          {menuOpen && (
            <div className="absolute top-full left-0 z-20 mt-1 w-48 rounded-lg border border-border bg-card p-1 shadow-lg">
              {secondary.map((qrType) => (
                <label
                  key={qrType.value}
                  className={cn(
                    "flex cursor-pointer items-center gap-2.5 rounded-md px-3 py-2 text-sm hover:bg-subtle",
                    value === qrType.value ? "font-medium text-link" : "text-body",
                  )}
                >
                  <input
                    type="radio"
                    name="qr-type"
                    value={qrType.value}
                    checked={value === qrType.value}
                    onChange={() => selectType(qrType.value)}
                    className="sr-only"
                  />
                  <qrType.icon className="size-4" aria-hidden="true" />
                  {qrType.label}
                </label>
              ))}
            </div>
          )}
        </div>
      </div>
    </fieldset>
  );
}

function TypeTab({
  qrType,
  selected,
  onSelect,
}: {
  qrType: QRTypeDefinition;
  selected: boolean;
  onSelect: (type: QRType) => void;
}) {
  return (
    <label className="shrink-0 cursor-pointer" title={qrType.description}>
      <input
        type="radio"
        name="qr-type"
        value={qrType.value}
        checked={selected}
        onChange={() => onSelect(qrType.value)}
        className="peer sr-only"
      />
      <span
        className={cn(
          "flex items-center gap-1.5 border-b-2 pb-2.5 pt-1 text-[15px] transition-colors select-none",
          "peer-focus-visible:rounded-sm peer-focus-visible:ring-3 peer-focus-visible:ring-ring/40",
          selected ? "border-primary font-medium text-link" : "border-transparent text-soft hover:text-foreground",
        )}
      >
        <qrType.icon className="size-4" aria-hidden="true" />
        {qrType.shortLabel}
      </span>
    </label>
  );
}
