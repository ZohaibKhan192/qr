import { SiteLogo } from "@/components/layout/site-logo";
import { NavLinks } from "./nav-links";
import { cn } from "cn";

export function DashboardSidebar({ className }: { className?: string }) {
  return (
    <aside className={cn("w-64 shrink-0 border-r bg-muted/20 p-4", className)}>
      <div className="px-2 pb-6">
        <SiteLogo href="/dashboard" />
      </div>
      <NavLinks />
    </aside>
  );
}
