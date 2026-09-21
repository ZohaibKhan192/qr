"use client";

import { useState } from "react";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { SiteLogo } from "@/components/layout/site-logo";
import { NavLinks } from "./nav-links";
import { UserMenu } from "./user-menu";
import type { UserSummary } from "@/types/api";

export function DashboardTopbar({ user }: { user: UserSummary }) {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b bg-background px-4 sm:px-6">
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger
          render={
            <Button variant="ghost" size="icon" aria-label="Open navigation" className="md:hidden" />
          }
        >
          <Menu className="size-5" aria-hidden="true" />
        </SheetTrigger>
        <SheetContent side="left" className="w-64">
          <SheetHeader>
            <SheetTitle>
              <SiteLogo href="/dashboard" />
            </SheetTitle>
          </SheetHeader>
          <div className="px-2">
            <NavLinks onNavigate={() => setOpen(false)} />
          </div>
        </SheetContent>
      </Sheet>

      <span className="text-sm font-medium md:hidden">Dashboard</span>

      <div className="ml-auto">
        <UserMenu user={user} />
      </div>
    </header>
  );
}
