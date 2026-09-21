import { CheckCircle2, CircleSlash } from "lucide-react";
import type { QrCode } from "@/types/api";

/**
 * Non-color status semantics (section 16 of the Sprint 6 brief): an icon and
 * a label communicate state, never color alone. The label text intentionally
 * matches the raw backend value ("active"/"disabled") — several Playwright
 * specs assert on that exact literal.
 */
export const QR_STATUS_META = {
  active: { label: "active", icon: CheckCircle2, badgeVariant: "secondary" as const },
  disabled: { label: "disabled", icon: CircleSlash, badgeVariant: "outline" as const },
} satisfies Record<QrCode["status"], { label: string; icon: typeof CheckCircle2; badgeVariant: "secondary" | "outline" }>;
