"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { QRMode } from "@/types/qr";

/**
 * Just the mode switcher. What happens when an anonymous visitor picks
 * Dynamic is owned by the caller (see qr-creator.tsx's `DynamicQrAuthGate`)
 * so there's exactly one explanation shown, not a duplicate hint here too.
 */
export function QRModeTabs() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const mode: QRMode = searchParams.get("mode") === "dynamic" ? "dynamic" : "static";

  function selectMode(nextMode: QRMode) {
    const params = new URLSearchParams(searchParams);
    params.set("mode", nextMode);
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  }

  return (
    <Tabs value={mode} onValueChange={(value) => selectMode(value as QRMode)}>
      <TabsList className="h-auto gap-0 rounded-xl border-none bg-secondary p-1">
        <TabsTrigger
          value="static"
          className="rounded-lg px-3 py-1.5 text-xs font-bold text-muted-foreground data-active:border-transparent data-active:bg-primary data-active:text-primary-foreground data-active:shadow-none"
        >
          Static - free
        </TabsTrigger>
        <TabsTrigger
          value="dynamic"
          className="rounded-lg px-3 py-1.5 text-xs font-bold text-muted-foreground data-active:border-transparent data-active:bg-accent data-active:text-accent-foreground data-active:shadow-none"
        >
          Dynamic
        </TabsTrigger>
      </TabsList>
    </Tabs>
  );
}
