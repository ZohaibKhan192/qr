"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Never claims "Copied" unless the copy actually succeeded (section 71) —
 * `navigator.clipboard` can be unavailable (non-HTTPS/older browser) or
 * reject (permissions), so both cases fall back to an honest error state.
 */
export function CopyUrlButton({ url }: { url: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  async function handleCopy() {
    try {
      if (!navigator.clipboard) throw new Error("Clipboard API unavailable");
      await navigator.clipboard.writeText(url);
      setState("copied");
    } catch {
      setState("failed");
    } finally {
      setTimeout(() => setState("idle"), 2000);
    }
  }

  return (
    <Button type="button" variant="outline" size="sm" onClick={() => void handleCopy()}>
      {state === "copied" ? <Check className="size-3.5" aria-hidden="true" /> : <Copy className="size-3.5" aria-hidden="true" />}
      {state === "copied" ? "Copied" : state === "failed" ? "Couldn't copy" : "Copy link"}
    </Button>
  );
}
