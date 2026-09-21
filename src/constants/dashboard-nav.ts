import type { LucideIcon } from "lucide-react";
import { LayoutDashboard, QrCode, PlusCircle, Settings } from "lucide-react";

export interface DashboardNavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Only match this exact path, not sub-paths (avoids "QR Codes" also lighting up on /dashboard/qr-codes/new). */
  exact?: boolean;
}

export const DASHBOARD_NAV: readonly DashboardNavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/dashboard/qr-codes", label: "QR Codes", icon: QrCode, exact: true },
  { href: "/dashboard/qr-codes/new", label: "Create QR", icon: PlusCircle },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
] as const;
