"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { cn } from "cn";
import { ADSENSE_CLIENT_ID, AD_SLOTS, type AdPlacement } from "@/config/ads";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

type AdShape = "horizontal" | "rectangle";

interface AdSlotProps {
  placement: AdPlacement;
  /** Reserves space up front so the page doesn't jump when the ad loads (CLS). */
  shape?: AdShape;
  className?: string;
}

const RESERVED_HEIGHT: Record<AdShape, string> = {
  horizontal: "min-h-[100px] sm:min-h-[90px]",
  rectangle: "min-h-[250px]",
};

/**
 * One responsive Google AdSense unit. Renders:
 * - the real `<ins class="adsbygoogle">` once a client id and this
 *   placement's slot id are configured;
 * - a dashed, labeled placeholder in development when they aren't, so the
 *   layout can be reviewed before AdSense approval;
 * - nothing at all in production when they aren't.
 */
export function AdSlot({ placement, shape = "horizontal", className }: AdSlotProps) {
  const slotId = AD_SLOTS[placement];
  const isConfigured = Boolean(ADSENSE_CLIENT_ID && slotId);

  if (!isConfigured) {
    if (process.env.NODE_ENV === "production") return null;
    return (
      <AdFrame className={className}>
        <div
          className={cn(
            "flex w-full items-center justify-center rounded-2xl border-2 border-dashed border-border bg-muted/40 text-center text-xs text-muted-foreground",
            RESERVED_HEIGHT[shape],
          )}
        >
          <span>
            Ad placement <code className="font-mono">{placement}</code> - set
            NEXT_PUBLIC_ADSENSE_* to show a real ad
          </span>
        </div>
      </AdFrame>
    );
  }

  return (
    <AdFrame className={className}>
      <AdUnit key={placement} clientId={ADSENSE_CLIENT_ID!} slotId={slotId!} shape={shape} />
    </AdFrame>
  );
}

function AdFrame({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <aside aria-label="Advertisement" className={cn("w-full", className)}>
      <p className="mb-1.5 text-center text-[10px] font-semibold tracking-[0.18em] text-muted-foreground/70 uppercase">
        Advertisement
      </p>
      {children}
    </aside>
  );
}

function AdUnit({ clientId, slotId, shape }: { clientId: string; slotId: string; shape: AdShape }) {
  const pathname = usePathname();
  const insRef = useRef<HTMLModElement>(null);

  useEffect(() => {
    // Client-side navigation keeps the layout mounted, so each new page
    // needs its own push; pushing twice into the same <ins> throws.
    const ins = insRef.current;
    if (!ins || ins.getAttribute("data-adsbygoogle-status")) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // Ad blockers and not-yet-approved sites end up here; the reserved
      // space just stays empty.
    }
  }, [pathname]);

  return (
    <ins
      key={pathname}
      ref={insRef}
      className={cn("adsbygoogle block w-full", RESERVED_HEIGHT[shape])}
      data-ad-client={clientId}
      data-ad-slot={slotId}
      data-ad-format={shape === "rectangle" ? "rectangle" : "auto"}
      data-full-width-responsive="true"
    />
  );
}
